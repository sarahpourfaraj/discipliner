// Settings sheet: edit the challenge, back up / restore data, start over.
import { $, download, iso } from "./utils.js";
import { commit, get, replace } from "./store.js";
import { exportJSON, fitDays, newState, parseBackup, toCSV } from "./storage.js";
import { hasData } from "./stats.js";
import { clearTimer } from "./timerui.js";
import { digits, nf, t } from "./i18n.js";
import { readChallenge, updateTitlePlaceholder } from "./forms.js";

export function openSettings() {
  const { challenge } = get();
  $("eTitle").value = challenge.title;
  $("eDays").value = digits(challenge.total);
  $("eStart").value = challenge.start;
  $("eError").textContent = "";
  updateTitlePlaceholder($("eTitle"), $("eDays"));
  $("settings").showModal();
}

export function initSettings() {
  $("settingsBtn").onclick = openSettings;
  $("settingsClose").onclick = () => $("settings").close();
  $("eDays").addEventListener("input", () => updateTitlePlaceholder($("eTitle"), $("eDays")));

  $("settingsForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const next = readChallenge({ title: $("eTitle"), days: $("eDays"), start: $("eStart") }, $("eError"));
    if (!next) return;
    const state = get();
    // Shortening the challenge drops the last days; warn if any of them hold data.
    const lost = state.days.slice(next.total).filter(hasData).length;
    if (lost && !confirm(t("shrinkConfirm", { n: nf(next.total), k: nf(lost) }))) return;
    state.challenge = next;
    state.days = fitDays(state.days, next.total);
    $("settings").close();
    commit("saved");
  });

  $("backupBtn").onclick = () =>
    download(`discipline-backup-${iso(new Date())}.json`, exportJSON(get()), "application/json");

  $("csvBtn").onclick = () =>
    download("discipline-report.csv", toCSV(get(), t("csvHeader")), "text/csv;charset=utf-8");

  $("restoreBtn").onclick = () => $("fileInput").click();
  $("fileInput").onchange = async (e) => {
    const file = e.target.files[0];
    e.target.value = "";
    if (!file) return;
    const restored = parseBackup(await file.text());
    if (!restored) return commit("badFile");
    if (!confirm(t("restoreConfirm"))) return;
    restored.lang = get().lang; // keep the language the person is using right now
    replace(restored);
    clearTimer();
    $("settings").close();
    commit("restored");
  };

  $("resetBtn").onclick = () => {
    if (!confirm(t("newConfirm"))) return;
    replace(newState(get().lang));
    clearTimer();
    $("settings").close();
    commit("reset");
  };
}
