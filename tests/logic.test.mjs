import test from "node:test";
import assert from "node:assert/strict";
import { level, summarize, isLocked, todayIndex } from "../js/stats.js";
import { sanitize, fitDays, clampDays, parseBackup, toCSV, newState, defaultRewards } from "../js/storage.js";
import { dayDiff, addDays, iso, isValidDate } from "../js/utils.js";
import { setLang, t, nf, dur } from "../js/i18n.js";

const day = (minutes, items = []) => ({ minutes, items });

test("colour level boundaries", () => {
  assert.deepEqual([0, 1, 30, 31, 90, 91, 180, 181].map(level), [0, 1, 1, 2, 2, 3, 3, 4]);
});

test("summarize: points, hours and the 7-day streak bonus", () => {
  const days = Array.from({ length: 7 }, () => day(20)); // 7 days x 1 point + 5 bonus
  assert.equal(summarize(days).earned, 12);
  const broken = [...days.slice(0, 3), day(0), ...days.slice(4)];
  assert.equal(summarize(broken).earned, 6); // streak broken, no bonus
  assert.equal(summarize([day(200), day(60)]).minutes, 260);
  assert.equal(summarize([day(200)], [{ cost: 3 }]).balance, 2);
});

test("future days are locked unless they hold data", () => {
  const days = [day(0), day(0), day(10)];
  assert.equal(isLocked(days, 1, 0), true);
  assert.equal(isLocked(days, 2, 0), false);
  assert.equal(isLocked(days, 0, 0), false);
});

test("date helpers", () => {
  assert.equal(dayDiff("2026-12-01", "2026-12-15"), 14);
  assert.equal(iso(addDays("2026-12-31", 1)), "2027-01-01");
  assert.equal(isValidDate("2026-02-30"), false);
  assert.equal(todayIndex("2026-12-10", new Date(2026, 11, 15)), 5);
});

test("clampDays and fitDays", () => {
  assert.equal(clampDays(3), 7);
  assert.equal(clampDays(9999), 365);
  assert.equal(clampDays("abc"), 30);
  const days = fitDays([day(5)], 10);
  assert.equal(days.length, 10);
  assert.equal(days[0].minutes, 5);
  assert.equal(fitDays(days, 7).length, 7);
});

test("sanitize rejects garbage and clamps values", () => {
  assert.equal(sanitize(null), null);
  assert.equal(sanitize([1, 2, 3]), null);
  assert.equal(sanitize({ start: "nope", days: [] }), null);
  const s = sanitize({
    version: 3,
    lang: "en",
    challenge: { title: "x".repeat(100), total: 9999, start: "2026-12-01" },
    days: [{ minutes: 99999, items: [{ subject: "Math", note: "" }, { subject: "", note: "" }] }],
    rewards: [{ name: "", cost: 0 }, { name: "Cinema", cost: 10 }],
    claims: [{ name: "", cost: 5 }],
  });
  assert.equal(s.challenge.total, 365);
  assert.equal(s.challenge.title.length, 40);
  assert.equal(s.days.length, 365);
  assert.equal(s.days[0].minutes, 1440);
  assert.equal(s.days[0].items.length, 1); // empty subject row dropped
  assert.equal(s.rewards.length, 1);
  assert.equal(s.claims.length, 0);
});

test("migrates the old 30-day save (one subject + note per day)", () => {
  const old = {
    start: "2026-12-01",
    days: Array.from({ length: 30 }, (_, i) => ({ minutes: i === 0 ? 45 : 0, subject: i === 0 ? "Math" : "", note: i === 0 ? "ch 3" : "" })),
    rewards: [{ emoji: "🎮", name: "Game", cost: 8 }],
    claims: [],
  };
  const s = sanitize(old);
  assert.equal(s.challenge.total, 30);
  assert.equal(s.challenge.start, "2026-12-01");
  assert.equal(s.lang, "fa");
  assert.deepEqual(s.days[0].items, [{ subject: "Math", note: "ch 3" }]);
  assert.equal(s.rewards[0].name, "Game");
});

test("backup round-trip and invalid files", () => {
  const s = newState("en");
  s.challenge = { title: "T", total: 7, start: "2026-12-01" };
  s.days = fitDays([day(30, [{ subject: "A", note: "b" }])], 7);
  assert.deepEqual(parseBackup(JSON.stringify(s)), s);
  assert.equal(parseBackup("not json"), null);
  assert.equal(parseBackup(JSON.stringify(newState())), null); // no challenge yet
});

test("CSV neutralises formulas and escapes quotes", () => {
  const s = newState("en");
  s.challenge = { title: "", total: 7, start: "2026-12-01" };
  s.days = fitDays([day(10, [{ subject: '=HYPERLINK("x")', note: 'say "hi"' }])], 7);
  const csv = toCSV(s, ["a", "b", "c", "d", "e"]);
  assert.ok(csv.startsWith("﻿a,b,c,d,e\n"));
  assert.ok(csv.includes(`"'=HYPERLINK(""x"")"`));
  assert.ok(csv.includes(`"say ""hi"""`));
});

test("translations: both languages define every English key", async () => {
  const src = await import("node:fs").then((fs) => fs.readFileSync(new URL("../js/i18n.js", import.meta.url), "utf8"));
  const block = (name) => src.split(`const ${name} = {`)[1].split("\n};")[0];
  const keys = (b) => [...b.matchAll(/^\s{2}"?([\w.]+)"?:/gm)].map((m) => m[1]).sort();
  assert.deepEqual(keys(block("fa")), keys(block("en")));
});

test("i18n formatting", () => {
  setLang("en");
  assert.equal(dur(72), "1 h 12 min");
  assert.equal(dur(45), "45 min");
  assert.equal(dur(0), "No study");
  assert.equal(t("dayOf", { d: 3, n: 30 }), "Day 3 of 30");
  setLang("fa");
  assert.equal(nf(12), "۱۲");
  assert.equal(dur(72), "۱ ساعت و ۱۲ دقیقه");
  assert.equal(t("dayOf", { d: nf(3), n: nf(30) }), "روز ۳ از ۳۰");
  setLang("en");
  assert.equal(defaultRewards().length, 3);
});
