// Stopwatch / countdown model. Pure functions only (no DOM), so it can be unit-tested.
//
// The clock never counts ticks. A timer stores when it was started and how much time it had
// collected before, so the elapsed time stays right when the phone locks, the tab sleeps or the
// page is closed and reopened.
//
// timer = { mode: "up" | "down", subject, day: "YYYY-MM-DD", startedAt: ms | null, accumulated: ms, target: ms }
//   startedAt === null means paused. target is only used by the countdown.
import { isValidDate, str } from "./utils.js";

export const TIMER_KEY = "discipline-timer-v1";
export const MAX_MS = 1440 * 60000; // one day: the most a single day can hold

const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
const ms = (v) => (Number.isFinite(Number(v)) ? Number(v) : 0);

export function createTimer({ mode, subject, day, target = 0, now }) {
  const down = mode === "down";
  return {
    mode: down ? "down" : "up",
    subject: str(subject, 60).trim(),
    day,
    startedAt: now,
    accumulated: 0,
    target: down ? clamp(Math.round(ms(target)), 60000, 720 * 60000) : 0,
  };
}

/** Validate a stored timer; null if unusable. */
export function sanitizeTimer(raw, now = Date.now()) {
  if (!raw || typeof raw !== "object" || !isValidDate(raw.day)) return null;
  const mode = raw.mode === "down" ? "down" : "up";
  const t = {
    mode,
    subject: str(raw.subject, 60).trim(),
    day: raw.day,
    startedAt: null,
    accumulated: clamp(Math.round(ms(raw.accumulated)), 0, MAX_MS),
    target: mode === "down" ? clamp(Math.round(ms(raw.target)), 60000, 720 * 60000) : 0,
  };
  if (raw.startedAt != null && ms(raw.startedAt) > 0) t.startedAt = Math.min(ms(raw.startedAt), now); // never in the future
  return t;
}

export const isRunning = (t) => t.startedAt != null;

/** Milliseconds studied so far (a countdown never counts past its target). */
export function elapsedMs(t, now = Date.now()) {
  const raw = t.accumulated + (t.startedAt != null ? Math.max(0, now - t.startedAt) : 0);
  return Math.min(raw, t.mode === "down" ? t.target : MAX_MS);
}

export const remainingMs = (t, now = Date.now()) => Math.max(0, t.target - elapsedMs(t, now));
export const isDone = (t, now = Date.now()) => t.mode === "down" && elapsedMs(t, now) >= t.target;

/** Stop the clock and keep what was collected. */
export const freeze = (t, now = Date.now()) => ({ ...t, accumulated: elapsedMs(t, now), startedAt: null });

/** Start the clock again after a pause. */
export const resume = (t, now = Date.now()) => (t.startedAt != null || isDone(t, now) ? t : { ...t, startedAt: now });

/** Whole minutes to log (30 s and above round up). */
export const minutesOf = (t, now = Date.now()) => Math.round(elapsedMs(t, now) / 60000);

/** "HH:MM:SS" as latin digits; the UI converts digits for the language. Countdown rounds up so it starts at the full time. */
export function clockParts(t, now = Date.now()) {
  const total = t.mode === "down" ? Math.ceil(remainingMs(t, now) / 1000) : Math.floor(elapsedMs(t, now) / 1000);
  return [Math.floor(total / 3600), Math.floor((total % 3600) / 60), total % 60];
}

// ---------- localStorage ----------

export function loadTimer() {
  try {
    return sanitizeTimer(JSON.parse(localStorage.getItem(TIMER_KEY)));
  } catch (_) {
    return null;
  }
}

export function saveTimer(t) {
  try {
    if (t) localStorage.setItem(TIMER_KEY, JSON.stringify(t));
    else localStorage.removeItem(TIMER_KEY);
  } catch (_) {}
}
