// The "log a day" bottom sheet. Nothing is written to the state until Save is pressed,
// so a stray tap on the calendar can never change a day by accident.
import { $, addDays, el, latinDigits, num } from "./utils.js";
import { commit, get } from "./store.js";
import { digits, dur, fmtDate, nf, t } from "./i18n.js";
import { level } from "./stats.js";
import { party } from "./feedback.js";

const QUICK = [0, 15, 30, 60, 90, 120, 180, 240];
const MAX_SUBJECTS = 10;
let current = 0;
let draft = 0; // minutes being edited

function showDraft(keepInput = false) {
  if (!keepInput) $("minInput").value = draft ? digits(draft) : "";
  $("durText").textContent = dur(draft);
  $("durDot").dataset.l = level(draft);
  [...$("times").children].forEach((b) => b.classList.toggle("on", Number(b.dataset.m) === draft));
}

function setDraft(minutes, keepInput = false) {
  draft = num(minutes, 1440);
  showDraft(keepInput);
}

function addRow(entry = { subject: "", note: "" }) {
  const box = el("div", "subj");
  const top = el("div", "top");
  const name = el("input");
  const remove = el("button", "x", "✕");
  const note = el("textarea");

  name.maxLength = 60;
  name.value = entry.subject;
  name.placeholder = t("subjectPh");
  name.setAttribute("list", "subjects");
  name.setAttribute("aria-label", t("subjectName"));
  name.dir = "auto";

  note.rows = 2;
  note.maxLength = 1000;
  note.value = entry.note;
  note.placeholder = t("notePh");
  note.setAttribute("aria-label", t("subjectNote"));
  note.dir = "auto";

  remove.type = "button";
  remove.setAttribute("aria-label", t("removeSubject"));
  remove.onclick = () => {
    box.remove();
    if (!$("items").children.length) addRow();
    $("addSubject").disabled = false;
  };

  top.append(name, remove);
  box.append(top, note);
  $("items").append(box);
  $("addSubject").disabled = $("items").children.length >= MAX_SUBJECTS;
}

export function openDay(index) {
  const { challenge, days } = get();
  const day = days[index];
  current = index;

  $("sheetTitle").textContent = t("dayTitle", { d: nf(index + 1), date: fmtDate(addDays(challenge.start, index)) });

  // quick-pick buttons (rebuilt so labels follow the current language)
  $("times").textContent = "";
  QUICK.forEach((m) => {
    const b = el("button", "", t(m ? `q${m}` : "none"));
    b.type = "button";
    b.dataset.m = m;
    b.dataset.l = level(m);
    b.onclick = () => setDraft(m);
    $("times").append(b);
  });

  // subjects typed on other days become suggestions
  $("subjects").textContent = "";
  new Set(days.flatMap((d) => d.items.map((e) => e.subject)).filter(Boolean)).forEach((v) => {
    const o = el("option");
    o.value = v;
    $("subjects").append(o);
  });

  $("items").textContent = "";
  (day.items.length ? day.items : [undefined]).forEach((e) => addRow(e));
  setDraft(day.minutes);
  $("sheet").showModal();
  $("closeBtn").focus();
}

export function initSheet() {
  $("minus").onclick = () => setDraft(draft - 15);
  $("plus").onclick = () => setDraft(draft + 15);
  // typing: update the preview but don't rewrite the field under the user's fingers
  $("minInput").addEventListener("input", () => setDraft(latinDigits($("minInput").value).replace(/\D/g, ""), true));
  $("minInput").addEventListener("change", () => showDraft());
  $("addSubject").onclick = () => {
    addRow();
    $("items").lastChild.querySelector("input").focus();
  };
  $("closeBtn").onclick = () => $("sheet").close();

  $("saveBtn").onclick = () => {
    const state = get();
    const before = state.days[current];
    if (before.minutes && !draft && !confirm(t("clearConfirm"))) return;

    const items = [...$("items").children]
      .map((row) => ({
        subject: row.querySelector("input").value.trim().slice(0, 60),
        note: row.querySelector("textarea").value.trim().slice(0, 1000),
      }))
      .filter((e) => e.subject || e.note);

    const leveledUp = level(draft) > level(before.minutes);
    state.days[current] = { minutes: draft, items };
    $("sheet").close();
    commit("saved");
    if (leveledUp) party();
  };
}
