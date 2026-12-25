// Persistence, validation and migration. Everything coming from localStorage or from an
// imported backup passes through sanitize(), so the rest of the app can trust the shape.
import { addDays, iso, isValidDate, num, str } from "./utils.js";

export const KEY = "discipline-tracker-v3";
const LEGACY_V2 = "discipline-challenge-30-v2"; // { start, days:[{minutes,subject,note}|{minutes,items}], rewards, claims }
const LEGACY_V1 = "discipline-challenge-30-v1"; // [minutes x 30]

export const MIN_DAYS = 7;
export const MAX_DAYS = 365;
export const DEFAULT_DAYS = 30;
export const REWARD_KEYS = ["game", "movie", "outing"];
const MAX_SUBJECTS = 10;

export const clampDays = (n) =>
  Math.min(MAX_DAYS, Math.max(MIN_DAYS, Math.round(Number(n)) || DEFAULT_DAYS));

export function detectLang() {
  try {
    return String(navigator.language || "").toLowerCase().startsWith("fa") ? "fa" : "en";
  } catch (_) {
    return "en";
  }
}

export const emptyDay = () => ({ minutes: 0, items: [] });

/** Built-in rewards have a key; their names come from the translations. */
export const defaultRewards = () => [
  { key: "game", emoji: "🎮", name: "", cost: 8 },
  { key: "movie", emoji: "🎬", name: "", cost: 15 },
  { key: "outing", emoji: "🌳", name: "", cost: 25 },
];

export const newState = (lang = detectLang()) => ({
  version: 3,
  lang,
  challenge: null, // { title, total, start } — null shows the setup screen
  days: [],
  rewards: defaultRewards(),
  claims: [],
});

/** Return exactly n days, keeping existing ones and padding with empty days. */
export const fitDays = (days, n) => Array.from({ length: n }, (_, i) => days[i] || emptyDay());

// ---------- cleaning ----------

const rawItems = (x) => (Array.isArray(x && x.items) ? x.items : [x || {}]); // oldest saves: one subject + note per day

/**
 * A day is { minutes, items: [{ subject, note, minutes }] } and minutes is always the sum of the items.
 * Older saves only had a day total: that total is moved onto the single subject, or onto an
 * untitled row, so no recorded time is ever lost.
 */
function cleanDay(x) {
  const raw = rawItems(x);
  const perSubject = raw.some((e) => e && e.minutes != null); // saved by a version that knows per-subject time
  let items = raw
    .map((e) => ({
      subject: str(e && e.subject, 60).trim(),
      note: str(e && e.note, 1000).trim(),
      minutes: perSubject ? num(e && e.minutes, 1440) : 0,
    }))
    .filter((e) => e.subject || e.note || e.minutes)
    .slice(0, MAX_SUBJECTS);

  if (!perSubject) {
    const total = num(x && x.minutes, 1440);
    if (total > 0) {
      if (items.length === 1) items[0].minutes = total;
      else if (items.length < MAX_SUBJECTS) items = [...items, { subject: "", note: "", minutes: total }];
      else items[0].minutes = total;
    }
  }
  return { minutes: Math.min(1440, items.reduce((s, e) => s + e.minutes, 0)), items };
}

function cleanReward(r) {
  const key = REWARD_KEYS.includes(r && r.key) ? r.key : "";
  const name = str(r && r.name, 60).trim();
  const cost = num(r && r.cost, 999);
  if (!cost || (!key && !name)) return null;
  return { key, emoji: str(r && r.emoji, 4) || "🎁", name, cost };
}

function cleanClaim(c) {
  const name = str(c && c.name, 60).trim();
  const cost = num(c && c.cost, 999);
  if (!name) return null;
  return { emoji: str(c && c.emoji, 4) || "🎁", name, cost, date: str(c && c.date, 10) };
}

function cleanChallenge(c) {
  if (!c || !isValidDate(c.start)) return null;
  return { title: str(c.title, 40).trim(), total: clampDays(c.total), start: c.start };
}

/** Validate any saved/imported object and return a clean state, or null if unusable. */
export function sanitize(raw) {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return null;
  const legacy = raw.version !== 3;
  if (legacy && !(isValidDate(raw.start) && Array.isArray(raw.days) && raw.days.length)) return null;

  const lang = raw.lang === "fa" || raw.lang === "en" ? raw.lang : legacy ? "fa" : detectLang();
  const state = newState(lang);
  if (Array.isArray(raw.rewards)) state.rewards = raw.rewards.map(cleanReward).filter(Boolean);
  if (Array.isArray(raw.claims)) state.claims = raw.claims.map(cleanClaim).filter(Boolean);

  if (legacy) {
    const total = clampDays(raw.days.length);
    state.challenge = { title: "30 Days of Discipline", total, start: raw.start };
    state.days = fitDays(raw.days.slice(0, total).map(cleanDay), total);
  } else {
    state.challenge = cleanChallenge(raw.challenge);
    state.days = state.challenge
      ? fitDays(Array.isArray(raw.days) ? raw.days.map(cleanDay) : [], state.challenge.total)
      : [];
  }
  return state;
}

/** Version 1 stored only an array of minutes; anchor the last logged day to today. */
function fromV1(arr) {
  let last = 0;
  arr.forEach((v, i) => {
    if (Number(v) > 0) last = i;
  });
  const start = iso(addDays(iso(new Date()), -last));
  return { start, days: arr.map((m) => ({ minutes: m })) };
}

// ---------- localStorage ----------

const read = (key) => {
  try {
    return JSON.parse(localStorage.getItem(key));
  } catch (_) {
    return null;
  }
};

export function load() {
  const current = sanitize(read(KEY));
  if (current) return current;
  const v2 = sanitize(read(LEGACY_V2));
  if (v2) return v2;
  const v1 = read(LEGACY_V1);
  const migrated = Array.isArray(v1) && v1.length === 30 ? sanitize(fromV1(v1)) : null;
  return migrated || newState();
}

/** Returns true when the data was stored. */
export function save(state) {
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
    return true;
  } catch (_) {
    return false;
  }
}

// ---------- import / export ----------

export const exportJSON = (state) => JSON.stringify(state, null, 2);

export function parseBackup(text) {
  try {
    const state = sanitize(JSON.parse(text));
    return state && state.challenge ? state : null;
  } catch (_) {
    return null;
  }
}

/** CSV with a UTF-8 BOM so Excel shows Persian correctly. Cells starting with = + - @ are neutralised. */
export function toCSV(state, header) {
  const cell = (s) => `"${(/^[=+\-@]/.test(s) ? "'" + s : s).replace(/"/g, '""')}"`;
  const { start } = state.challenge;
  const rows = state.days.map(
    (d, i) =>
      [
        i + 1,
        iso(addDays(start, i)),
        d.minutes,
        cell(d.items.map((e) => e.subject).join(" | ")),
        cell(d.items.map((e) => e.minutes).join(" | ")),
        cell(d.items.map((e) => e.note).join(" | ")),
      ].join(",")
  );
  return "﻿" + [header.join(","), ...rows].join("\n");
}
