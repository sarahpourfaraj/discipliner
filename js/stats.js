// Pure game rules: colour levels, points, streak bonus. No DOM, easy to unit-test.
import { dayDiff, iso } from "./utils.js";

/** Points earned for each colour level (0 = nothing logged). */
export const POINTS = [0, 1, 2, 3, 5];
/** Every STREAK_EVERY consecutive study days earns STREAK_BONUS extra points. */
export const STREAK_EVERY = 7;
export const STREAK_BONUS = 5;

/**
 * Colour level for a day's minutes.
 * 0: nothing · 1: up to 30 min · 2: up to 1.5 h · 3: up to 3 h · 4: more than 3 h
 */
export const level = (m) => (m <= 0 ? 0 : m <= 30 ? 1 : m <= 90 ? 2 : m <= 180 ? 3 : 4);

export const hasData = (d) => d.minutes > 0 || d.items.length > 0;

/** Index (0-based) of today inside the challenge. <0 = not started, >=total = finished. */
export const todayIndex = (start, now = new Date()) => dayDiff(start, iso(now));

/** Future days stay locked until they arrive (unless they already hold data). */
export const isLocked = (days, i, today) => i > today && !hasData(days[i]);

/** Totals, points earned, points spent and the spendable balance. */
export function summarize(days, claims = []) {
  let run = 0;
  let done = 0;
  let minutes = 0;
  let earned = 0;
  for (const d of days) {
    if (d.minutes > 0) {
      run++;
      done++;
      if (run % STREAK_EVERY === 0) earned += STREAK_BONUS;
    } else {
      run = 0;
    }
    earned += POINTS[level(d.minutes)];
    minutes += d.minutes;
  }
  const spent = claims.reduce((sum, c) => sum + c.cost, 0);
  return { done, minutes, earned, spent, balance: earned - spent };
}
