// Shared validation for the challenge fields (used by the setup screen and by settings).
import { MAX_DAYS, MIN_DAYS } from "./storage.js";
import { iso, isValidDate, latinDigits } from "./utils.js";
import { nf, t } from "./i18n.js";

/**
 * Read { title, total, start } from three inputs. On invalid input, writes a message to
 * errorEl, focuses the bad field and returns null.
 */
export function readChallenge({ title, days, start }, errorEl) {
  const total = Number(latinDigits(days.value).trim() || NaN);
  if (!Number.isInteger(total) || total < MIN_DAYS || total > MAX_DAYS) {
    errorEl.textContent = t("daysError", { min: nf(MIN_DAYS), max: nf(MAX_DAYS) });
    days.focus();
    return null;
  }
  const startDate = start.value || iso(new Date());
  if (!isValidDate(startDate)) {
    errorEl.textContent = t("dateError");
    start.focus();
    return null;
  }
  errorEl.textContent = "";
  return { title: title.value.trim().slice(0, 40), total, start: startDate };
}

/** Show the translated default title ("30 Days of Discipline") as the placeholder. */
export function updateTitlePlaceholder(titleInput, daysInput) {
  const n = Number(latinDigits(daysInput.value).trim() || NaN);
  const total = Number.isInteger(n) && n >= MIN_DAYS && n <= MAX_DAYS ? n : 30;
  titleInput.placeholder = t("defaultTitle", { n: nf(total) });
}
