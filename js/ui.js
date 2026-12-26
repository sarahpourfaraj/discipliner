// Rendering. render() redraws everything from the state; it is cheap enough to call after every change.
import { $, addDays, el, iso, latinDigits, num, parse } from "./utils.js";
import { commit, get } from "./store.js";
import { applyStatic, dur, fmtDate, getLang, hm, nf, setLang, t, weekStart, weekdays } from "./i18n.js";
import { isLocked, level, POINTS, STREAK_BONUS, STREAK_EVERY, subjectTotals, summarize, todayIndex } from "./stats.js";
import { openDay } from "./sheet.js";
import { updateTimer } from "./timerui.js";
import { refreshSetup } from "./setup.js";
import { party } from "./feedback.js";

/** "New reward" form on the rewards page. */
export function initRewardForm() {
  $("addForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const name = $("rName").value.trim().slice(0, 60);
    const cost = num(latinDigits($("rCost").value), 999);
    if (!name || !cost) return;
    get().rewards.push({ key: "", emoji: $("rEmoji").value.trim().slice(0, 4) || "🎁", name, cost });
    e.target.reset();
    commit("rewardAdded");
  });
}

export function render() {
  const state = get();
  setLang(state.lang);
  applyStatic();
  document.querySelectorAll(".langBtn span").forEach((s) => s.classList.toggle("on", s.dataset.lang === getLang()));

  const started = !!state.challenge;
  $("setup").hidden = started;
  $("app").hidden = !started;
  $("nav").hidden = !started;
  if (!started) {
    document.title = t("pageTitle");
    refreshSetup(true);
    return;
  }

  const { challenge, days, claims } = state;
  const sum = summarize(days, claims);
  const today = todayIndex(challenge.start);
  const title = challenge.title || t("defaultTitle", { n: nf(challenge.total) });

  document.title = title;
  $("title").textContent = title;
  $("subtitle").textContent =
    today < 0
      ? t("startsIn", { d: nf(-today), raw: -today })
      : today >= challenge.total
        ? t("finished")
        : t("dayOf", { d: nf(today + 1), n: nf(challenge.total) });

  $("done").textContent = nf(sum.done);
  $("ofDays").textContent = t("ofDays", { n: nf(challenge.total) });
  $("ring").style.setProperty("--p", (sum.done / challenge.total) * 100);
  $("hours").textContent = nf(sum.minutes / 60);
  $("pointsTop").textContent = nf(sum.balance);
  $("balance").textContent = nf(sum.balance);

  renderCalendar(challenge, days, today);
  renderSubjectStats(days);
  renderLog(challenge, days);
  renderRewards(state, sum.balance);
  $("todayBtn").disabled = today < 0 || today >= challenge.total;
  updateTimer();
}

function renderSubjectStats(days) {
  const box = $("subjectStats"); // inside a <details>, so it stays collapsed until opened
  box.textContent = "";
  const totals = subjectTotals(days);
  $("statsBox").hidden = !totals.length;
  if (!totals.length) return;
  const top = totals[0].minutes;
  totals.forEach((s) => {
    const row = el("div", "stat");
    const line = el("div", "line");
    const name = el("span", "", s.name || t("untitled"));
    name.dir = "auto";
    const bar = el("div", "bar");
    const fill = el("i");
    fill.style.width = (s.minutes / top) * 100 + "%";
    bar.append(fill);
    line.append(name, el("span", "", dur(s.minutes)));
    row.append(line, bar);
    box.append(row);
  });
}

function renderCalendar(challenge, days, today) {
  const cal = $("cal");
  cal.textContent = "";
  weekdays().forEach((w) => cal.append(el("span", "wd", w)));
  const offset = (parse(challenge.start).getDay() - weekStart() + 7) % 7;
  for (let k = 0; k < offset; k++) cal.append(el("span"));

  days.forEach((d, i) => {
    const b = el("button", "day" + (i === today ? " today" : ""), nf(i + 1));
    const date = fmtDate(addDays(challenge.start, i));
    b.type = "button";
    b.dataset.l = level(d.minutes);
    b.disabled = isLocked(days, i, today);
    b.setAttribute("aria-label", t("dayAria", { d: nf(i + 1), date, dur: dur(d.minutes) }));
    b.onclick = () => openDay(i);
    cal.append(b);
  });
}

function renderLog(challenge, days) {
  const log = $("log");
  log.textContent = "";
  for (let i = days.length - 1; i >= 0; i--) {
    const d = days[i];
    if (!d.minutes && !d.items.length) continue;
    const entry = el("button", "entry");
    const badge = el("span", "badge", nf(i + 1));
    const body = el("span", "body");
    badge.dataset.l = level(d.minutes);
    body.append(el("small", "", `${fmtDate(addDays(challenge.start, i))} · ${dur(d.minutes)}`));
    d.items.forEach((e) => {
      const row = el("div", "subjRow");
      const tag = el("span", "tag", e.subject || t("untitled"));
      tag.dir = "auto";
      row.append(tag);
      if (e.minutes) {
        // separate little bubble, coloured like the calendar levels
        const time = el("span", "tbubble", hm(e.minutes));
        time.dataset.l = level(e.minutes);
        time.setAttribute("aria-label", dur(e.minutes));
        row.append(time);
      }
      body.append(row);
      if (e.note) {
        const note = el("p", "note", e.note);
        note.dir = "auto";
        body.append(note);
      }
    });
    entry.type = "button";
    entry.append(badge, body);
    entry.onclick = () => openDay(i);
    log.append(entry);
  }
  if (!log.children.length) log.append(el("div", "card empty", t("logEmpty")));
}

function renderRewards(state, balance) {
  // points guide
  const pts = $("pts");
  pts.textContent = "";
  for (let lv = 1; lv <= 4; lv++) {
    const tile = el("div");
    tile.dataset.l = lv;
    tile.append(el("b", "", `+${nf(POINTS[lv])}`), t(`lvl${lv}`));
    pts.append(tile);
  }
  $("bonusLine").textContent = t("bonusLine", { n: nf(STREAK_EVERY), b: nf(STREAK_BONUS) });

  // shop
  const list = $("rewards");
  list.textContent = "";
  state.rewards.forEach((r, i) => {
    const name = r.name || t(`reward.${r.key}`);
    const card = el("div", "card reward");
    const body = el("div", "body");
    const bar = el("div", "bar");
    const fill = el("i");
    fill.style.width = Math.max(0, Math.min(100, (balance / r.cost) * 100)) + "%";
    bar.append(fill);
    const title = el("b", "", name);
    title.dir = "auto";
    body.append(title, el("small", "", t("rewardCost", { c: nf(r.cost) })), bar);

    const get = el("button", "get", t("get"));
    get.type = "button";
    get.disabled = balance < r.cost;
    get.onclick = () => {
      if (!confirm(t("getConfirm", { name, c: nf(r.cost) }))) return;
      state.claims.unshift({ emoji: r.emoji, name, cost: r.cost, date: iso(new Date()) });
      commit("enjoy");
      party();
    };

    const del = el("button", "x", "✕");
    del.type = "button";
    del.setAttribute("aria-label", t("removeReward", { name }));
    del.onclick = () => {
      if (!confirm(t("removeConfirm", { name }))) return;
      state.rewards.splice(i, 1);
      commit("saved");
    };

    card.append(el("span", "emoji", r.emoji), body, get, del);
    list.append(card);
  });

  // history
  const claims = $("claims");
  claims.textContent = "";
  state.claims.forEach((c, i) => {
    const row = el("div", "reward");
    const label = el("div", "body", c.name);
    label.dir = "auto";
    const undo = el("button", "soft", t("undo"));
    undo.type = "button";
    undo.onclick = () => {
      if (!confirm(t("undoConfirm"))) return;
      state.claims.splice(i, 1);
      commit("refunded");
    };
    row.append(el("span", "emoji", c.emoji), label, undo);
    claims.append(row);
  });
  if (!state.claims.length) claims.append(el("div", "empty", t("claimedEmpty")));
}
