// The "log a day" bottom sheet. Nothing is written to the state until Save is pressed,
// so a stray tap on the calendar can never change a day by accident.
// Each subject row has its own minutes; the day total is their sum.
import { $, addDays, el, latinDigits, num } from "./utils.js";
import { commit, get } from "./store.js";
import { digits, dur, fmtDate, nf, t } from "./i18n.js";
import { knownSubjects, level, subjectKey } from "./stats.js";
import { party } from "./feedback.js";

const MAX_SUBJECTS = 10;
const MAX_DAY = 1440;
let current = 0;
let onSaved = null; // called after a successful save (the timer uses it to clear itself)

const rows = () => [...$("items").children];
const rowMinutes = (row) => Number(row.dataset.m) || 0;
const total = () => rows().reduce((sum, r) => sum + rowMinutes(r), 0);

function updateTotal() {
  const sum = total();
  $("totalText").textContent = dur(sum);
  $("totalCard").dataset.l = level(sum);
}

/** Set one row's minutes, never letting the day go past 24 hours. */
function setRow(row, minutes, keepInput = false) {
  const room = MAX_DAY - (total() - rowMinutes(row));
  const m = Math.min(num(minutes, MAX_DAY), room);
  row.dataset.m = m;
  if (!keepInput) row.querySelector(".mrow input").value = m ? digits(m) : "";
  updateTotal();
}

function addRow(entry = { subject: "", note: "", minutes: 0 }) {
  const box = el("div", "subj");
  const top = el("div", "top");
  const name = el("input");
  const remove = el("button", "x", "✕");
  const mrow = el("div", "mrow");
  const minus = el("button", "", "−");
  const mins = el("input");
  const plus = el("button", "", "+");
  const note = el("textarea");

  name.maxLength = 60;
  name.value = entry.subject;
  name.placeholder = t("subjectPh");
  name.setAttribute("list", "subjects");
  name.setAttribute("aria-label", t("subjectName"));

  mins.inputMode = "numeric";
  mins.autocomplete = "off";
  mins.maxLength = 4;
  mins.placeholder = "0";
  mins.setAttribute("aria-label", t("subjectMinutes"));
  minus.type = plus.type = "button";
  minus.setAttribute("aria-label", t("minusAria"));
  plus.setAttribute("aria-label", t("plusAria"));
  minus.onclick = () => setRow(box, rowMinutes(box) - 15);
  plus.onclick = () => setRow(box, rowMinutes(box) + 15);
  // typing: update the total but don't rewrite the field under the user's fingers
  mins.addEventListener("input", () => setRow(box, latinDigits(mins.value).replace(/\D/g, ""), true));
  mins.addEventListener("change", () => setRow(box, rowMinutes(box)));
  mrow.append(minus, mins, plus, el("small", "", t("minutesWord")));

  note.rows = 2;
  note.maxLength = 1000;
  note.value = entry.note;
  note.placeholder = t("notePh");
  note.setAttribute("aria-label", t("subjectNote"));

  remove.type = "button";
  remove.setAttribute("aria-label", t("removeSubject"));
  remove.onclick = () => {
    box.remove();
    if (!rows().length) addRow();
    $("addSubject").disabled = rows().length >= MAX_SUBJECTS;
    updateTotal();
  };

  top.append(name, remove);
  box.append(top, mrow, note);
  $("items").append(box);
  setRow(box, entry.minutes);
  $("addSubject").disabled = rows().length >= MAX_SUBJECTS;
  return box;
}

/** Add minutes (from the timer) to the row of that subject, reusing an empty row or making a new one. */
function addPrefill({ subject, minutes }) {
  const key = subjectKey(subject);
  const same = rows().find((r) => subjectKey(r.querySelector(".top input").value) === key && (key || rowMinutes(r) || !r.querySelector("textarea").value));
  const blank = rows().find((r) => !r.querySelector(".top input").value.trim() && !r.querySelector("textarea").value.trim() && !rowMinutes(r));
  let row = same || blank;
  if (!row) row = rows().length < MAX_SUBJECTS ? addRow() : rows()[0];
  if (!same && blank === row) row.querySelector(".top input").value = subject;
  setRow(row, rowMinutes(row) + minutes);
}

/**
 * Open the sheet for a day index. options.prefill = { subject, minutes } adds timer minutes
 * (still unsaved until Save); options.onSaved runs after a successful save.
 */
export function openDay(index, options = {}) {
  const { challenge, days } = get();
  const day = days[index];
  current = index;
  onSaved = options.onSaved || null;

  $("sheetTitle").textContent = t("dayTitle", { d: nf(index + 1), date: fmtDate(addDays(challenge.start, index)) });

  // subjects typed on other days become suggestions
  $("subjects").textContent = "";
  knownSubjects(days).forEach((v) => {
    const o = el("option");
    o.value = v;
    $("subjects").append(o);
  });

  $("items").textContent = "";
  (day.items.length ? day.items : [undefined]).forEach((e) => addRow(e));
  if (options.prefill) addPrefill(options.prefill);
  updateTotal();
  $("sheet").showModal();
  $("closeBtn").focus();
}

export function initSheet() {
  $("addSubject").onclick = () => {
    addRow().querySelector(".top input").focus();
  };
  $("closeBtn").onclick = () => $("sheet").close();
  $("sheet").addEventListener("close", () => {
    onSaved = null;
  });

  $("saveBtn").onclick = () => {
    const state = get();
    const before = state.days[current];
    const sum = total();
    if (before.minutes && !sum && !confirm(t("clearConfirm"))) return;

    const items = rows()
      .map((row) => ({
        subject: row.querySelector(".top input").value.trim().slice(0, 60),
        note: row.querySelector("textarea").value.trim().slice(0, 1000),
        minutes: rowMinutes(row),
      }))
      .filter((e) => e.subject || e.note || e.minutes);

    const leveledUp = level(sum) > level(before.minutes);
    const done = onSaved;
    state.days[current] = { minutes: sum, items };
    $("sheet").close();
    commit("saved");
    if (done) done();
    if (leveledUp) party();
  };
}
