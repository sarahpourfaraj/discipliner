// Entry point: wires everything together.
import { $ } from "./utils.js";
import { commit, get, subscribe } from "./store.js";
import { t } from "./i18n.js";
import { initRewardForm, render } from "./ui.js";
import { initSheet, openDay } from "./sheet.js";
import { initTimer, updateTimer } from "./timerui.js";
import { initSettings } from "./settings.js";
import { initSetup } from "./setup.js";
import { toast } from "./feedback.js";
import { todayIndex } from "./stats.js";

// After every commit: re-render, then tell the person what happened.
subscribe((messageKey, saved) => {
  render();
  if (!saved) toast(t("saveFail"));
  else if (messageKey) toast(t(messageKey));
});

function initNavigation() {
  const buttons = document.querySelectorAll("nav button");
  buttons.forEach((b) => {
    b.onclick = () => {
      buttons.forEach((x) => x.classList.toggle("on", x === b));
      document.querySelectorAll(".page").forEach((p) => p.classList.toggle("on", p.id === `p-${b.dataset.page}`));
      scrollTo(0, 0);
      updateTimer();
    };
  });
}

function initLanguageToggle() {
  document.querySelectorAll(".langBtn").forEach((b) => {
    b.onclick = () => {
      get().lang = get().lang === "fa" ? "en" : "fa";
      commit();
    };
  });
}

function registerServiceWorker() {
  // Works on https:// and localhost only; silently skipped for file://.
  if ("serviceWorker" in navigator && location.protocol.startsWith("http")) {
    navigator.serviceWorker.register("service-worker.js").catch(() => {});
  }
}

initSheet();
initSettings();
initSetup();
initRewardForm();
initTimer();
initNavigation();
initLanguageToggle();

$("todayBtn").onclick = () => {
  const { challenge, days } = get();
  const i = todayIndex(challenge.start);
  if (i >= 0 && i < days.length) openDay(i);
};

// Re-render when the tab is shown again (a new day may have started).
document.addEventListener("visibilitychange", () => {
  if (!document.hidden) render();
});

commit(); // first save (also stores migrated data) + first render
document.documentElement.classList.add("ready");
window.__ready = true;
registerServiceWorker();
