// Study timer UI: stopwatch (counts up) and countdown, with pause / resume / stop & save / reset.
// Stopping never saves by itself: it opens the day sheet with the minutes filled in, and the timer
// is only cleared once you press Save there. Closing the sheet leaves the timer paused.
import { $, dayDiff, el, iso, latinDigits } from "./utils.js";
import { get } from "./store.js";
import { digits, dur, nf, t } from "./i18n.js";
import { knownSubjects, todayIndex } from "./stats.js";
import { toast } from "./feedback.js";
import { openDay } from "./sheet.js";
import {
  clockParts, createTimer, elapsedMs, freeze, isDone, isRunning, loadTimer, minutesOf, resume, saveTimer,
} from "./timer.js";

const PRESETS = [15, 25, 45, 60];
let timer = loadTimer();
let mode = "up";
let audio = null;
let wake = null;

const two = (n) => nf(Math.floor(n / 10)) + nf(n % 10);
const clock = (parts) => parts.map(two).join(":");
const active = () => {
  const { challenge, days } = get();
  if (!challenge) return false;
  const i = todayIndex(challenge.start);
  return i >= 0 && i < days.length;
};

function persist() {
  saveTimer(timer);
}

/** Drop the timer (after saving, or on reset / new challenge). */
export function clearTimer() {
  timer = null;
  persist();
  releaseWake();
  updateTimer();
}

// ---------- sound, vibration, screen wake lock (all best effort) ----------

function unlockAudio() {
  try {
    audio = audio || new (window.AudioContext || window.webkitAudioContext)();
    if (audio.resume) audio.resume();
  } catch (_) {}
}

function alertDone() {
  try {
    if (audio) {
      [0, 0.35, 0.7].forEach((d) => {
        const o = audio.createOscillator();
        const g = audio.createGain();
        o.frequency.value = 880;
        g.gain.value = 0.15;
        o.connect(g);
        g.connect(audio.destination);
        o.start(audio.currentTime + d);
        o.stop(audio.currentTime + d + 0.2);
      });
    }
    if (navigator.vibrate) navigator.vibrate([300, 150, 300, 150, 300]);
  } catch (_) {}
  toast(t("timerDone"));
}

async function holdScreen() {
  try {
    if (navigator.wakeLock && !wake) {
      wake = await navigator.wakeLock.request("screen");
      wake.addEventListener("release", () => (wake = null));
    }
  } catch (_) {}
}

function releaseWake() {
  try {
    if (wake) wake.release();
  } catch (_) {}
  wake = null;
}

// ---------- actions ----------

function start() {
  if (!active()) return;
  let target = 0;
  if (mode === "down") {
    const m = Number(latinDigits($("tMinutes").value).trim() || NaN);
    if (!Number.isInteger(m) || m < 1 || m > 720) {
      $("tError").textContent = t("timerMinutesError");
      $("tMinutes").focus();
      return;
    }
    target = m * 60000;
  }
  $("tError").textContent = "";
  timer = createTimer({ mode, subject: $("tSubject").value, day: iso(new Date()), target, now: Date.now() });
  persist();
  unlockAudio();
  holdScreen();
  updateTimer();
}

function pause() {
  timer = freeze(timer);
  persist();
  releaseWake();
  updateTimer();
}

function play() {
  timer = resume(timer);
  persist();
  holdScreen();
  updateTimer();
}

/** The countdown reached its target while the page was open (or was reopened after it). */
function finish() {
  timer = freeze(timer);
  persist();
  releaseWake();
  alertDone();
  updateTimer();
}

function stop() {
  const now = Date.now();
  timer = freeze(timer, now);
  persist();
  releaseWake();
  const minutes = minutesOf(timer, now);
  $("timerDialog").close();
  if (!minutes) {
    toast(t("timerTooShort"));
    clearTimer();
    return;
  }
  const { challenge, days } = get();
  let index = dayDiff(challenge.start, timer.day);
  if (index < 0 || index >= days.length) index = Math.min(days.length - 1, Math.max(0, todayIndex(challenge.start)));
  if (minutes > 240) toast(t("timerLong"));
  openDay(index, { prefill: { subject: timer.subject, minutes }, onSaved: clearTimer });
  updateTimer();
}

function reset() {
  if (confirm(t("timerResetConfirm"))) clearTimer();
}

// ---------- rendering ----------

function button(cls, key, handler) {
  const b = el("button", cls, t(key));
  b.type = "button";
  b.onclick = handler;
  return b;
}

/** Preset chips follow the language and highlight the typed value. Never touches the Start/Stop buttons. */
function renderPresets() {
  const typed = Number(latinDigits($("tMinutes").value));
  if (document.activeElement !== $("tMinutes") && /^\d+$/.test(latinDigits($("tMinutes").value).trim())) $("tMinutes").value = digits(typed);
  $("tPresets").textContent = "";
  PRESETS.forEach((m) => {
    const b = el("button", typed === m ? "on" : "", `${nf(m)} ${t("min")}`);
    b.type = "button";
    b.onclick = () => {
      $("tMinutes").value = digits(m);
      renderPresets();
      showClock();
    };
    $("tPresets").append(b);
  });
}

/** Called often (every second, and after every render). Cheap: only touches what changed. */
export function updateTimer() {
  const state = get();
  const card = $("timerCard");
  const pill = $("timerPill");
  if (!state.challenge) {
    pill.hidden = true;
    return;
  }

  // suggestions + presets follow the current language
  $("timerSubjects").textContent = "";
  knownSubjects(state.days).forEach((v) => {
    const o = el("option");
    o.value = v;
    $("timerSubjects").append(o);
  });
  renderPresets();
  card.querySelectorAll(".tabs button").forEach((b) => b.classList.toggle("on", b.dataset.mode === mode));
  $("tDownOpts").hidden = mode !== "down";

  const ready = active();
  const now = Date.now();
  $("timerSetup").hidden = !!timer;
  $("tHint").hidden = ready || !!timer;
  card.classList.toggle("timerOn", !!timer);
  card.classList.toggle("done", !!timer && isDone(timer, now));

  const box = $("tBtns");
  box.textContent = "";
  if (!timer) {
    const go = button("big", "timerStart", start);
    go.disabled = !ready;
    box.append(go);
  } else if (isRunning(timer)) {
    box.append(button("big", "timerPause", pause), button("big stop", "timerStop", stop));
  } else if (isDone(timer, now)) {
    box.append(button("big stop", "timerStop", stop), button("soft", "timerReset", reset));
  } else {
    box.append(button("big", "timerResume", play), button("big stop", "timerStop", stop), button("soft", "timerReset", reset));
  }
  showClock();

  // floating reminder on the other pages
  pill.hidden = !timer || $("timerDialog").open;
  $("timerBtn").classList.toggle("run", !!timer);
  pill.classList.toggle("run", !!timer && isRunning(timer));
  $("pillSubject").textContent = timer ? timer.subject : "";
}

/** The part that changes every second. */
function showClock() {
  const idle = [0, 0, 0];
  const now = Date.now();
  let parts = idle;
  if (timer) {
    parts = clockParts(timer, now);
    $("tState").textContent = (timer.subject ? `${timer.subject} · ` : "") +
      (isDone(timer, now) ? t("stateDone") : isRunning(timer) ? t("stateRunning") : t("statePaused"));
  } else {
    $("tState").textContent = mode === "up" ? "" : dur(Number(latinDigits($("tMinutes").value)) || 0);
    if (mode === "down") parts = [Math.floor((Number(latinDigits($("tMinutes").value)) || 0) / 60), (Number(latinDigits($("tMinutes").value)) || 0) % 60, 0];
  }
  $("tDisplay").textContent = clock(parts);
  $("pillTime").textContent = clock(timer ? clockParts(timer, now) : idle);
}

function tick() {
  if (!timer) return;
  if (isRunning(timer) && isDone(timer)) {
    finish();
    return;
  }
  showClock();
}

function openTimer() {
  $("tError").textContent = "";
  $("timerDialog").showModal();
  updateTimer();
}

export function initTimer() {
  $("timerCard").querySelectorAll(".tabs button").forEach((b) => {
    b.onclick = () => {
      mode = b.dataset.mode;
      updateTimer();
    };
  });
  $("tMinutes").addEventListener("input", showClock);
  // not updateTimer(): rebuilding the buttons on blur would swallow the tap on Start
  $("tMinutes").addEventListener("change", () => {
    renderPresets();
    showClock();
  });
  $("timerBtn").onclick = openTimer;
  $("timerPill").onclick = openTimer;
  $("timerClose").onclick = () => $("timerDialog").close();
  $("timerDialog").addEventListener("close", updateTimer);
  document.addEventListener("pointerdown", unlockAudio, { once: true });
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) return;
    if (timer && isRunning(timer)) holdScreen();
    tick();
    updateTimer();
  });
  setInterval(tick, 1000);
}
