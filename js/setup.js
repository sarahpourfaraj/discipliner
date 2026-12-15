// First-run screen: name the challenge, pick the length and the start date.
import { $, el, iso, latinDigits } from "./utils.js";
import { commit, get } from "./store.js";
import { fitDays } from "./storage.js";
import { digits, nf, t } from "./i18n.js";
import { readChallenge, updateTitlePlaceholder } from "./forms.js";

const PRESETS = [7, 14, 21, 30, 66, 100];

export function initSetup() {
  $("sStart").value = iso(new Date());
  $("sDays").addEventListener("input", () => refreshSetup(false));

  $("setupForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const challenge = readChallenge({ title: $("sTitle"), days: $("sDays"), start: $("sStart") }, $("sError"));
    if (!challenge) return;
    const state = get();
    state.challenge = challenge;
    state.days = fitDays([], challenge.total);
    // Ask the browser not to evict our data under storage pressure (best effort).
    try {
      navigator.storage && navigator.storage.persist && navigator.storage.persist();
    } catch (_) {}
    commit("started");
  });
}

const daysValue = () => Number(latinDigits($("sDays").value));

/**
 * Rebuild the language-dependent parts (presets, placeholder). With normalize=true the days field
 * is also rewritten in the current language's digits; never do that while the person is typing.
 */
export function refreshSetup(normalize = false) {
  if (normalize && /^[\d۰-۹٠-٩]+$/.test($("sDays").value.trim())) $("sDays").value = digits(daysValue());
  updateTitlePlaceholder($("sTitle"), $("sDays"));
  const box = $("presets");
  box.textContent = "";
  PRESETS.forEach((n) => {
    const b = el("button", daysValue() === n ? "on" : "", t("presetDays", { n: nf(n) }));
    b.type = "button";
    b.onclick = () => {
      $("sDays").value = digits(n);
      refreshSetup(true);
    };
    box.append(b);
  });
}
