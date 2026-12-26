// Translations (Persian / English) and locale-aware formatting.
// To add a language: add a dictionary below, a LOCALES entry, and a button label in index.html.

const LOCALES = {
  fa: { tag: "fa-IR", dir: "rtl", weekStart: 6, weekdays: ["ش", "ی", "د", "س", "چ", "پ", "ج"] },
  en: { tag: "en-US", dir: "ltr", weekStart: 1, weekdays: ["M", "T", "W", "T", "F", "S", "S"] },
};

const en = {
  pageTitle: "Discipline Challenge",
  defaultTitle: "{n} Days of Discipline",
  dayOf: "Day {d} of {n}",
  startsIn: (p) => `Starts in ${p.d} ${p.raw === 1 ? "day" : "days"}`,
  finished: "Challenge complete 🎉",
  ofDays: "of {n} days",
  hoursStudied: "⏱ Hours studied",
  points: "⭐ Points",
  langLabel: "Language",
  settings: "Settings",

  navCal: "📅 Calendar",
  navLog: "📚 Study log",
  navGift: "🎁 Rewards",

  calendar: "Calendar",
  lvl1: "Up to 30 min",
  lvl2: "Up to 1.5 h",
  lvl3: "Up to 3 h",
  lvl4: "Over 3 h",
  logToday: "✏️ Log today",
  dayAria: "Day {d}, {date}, {dur}",
  noStudy: "No study",
  min: "min",
  hour: "h",
  minutesWord: "minutes",

  // day sheet
  dayTitle: "Day {d} · {date}",
  close: "Close ✕",
  minusAria: "15 minutes less",
  plusAria: "15 minutes more",
  whichSubjects: "What did you study?",
  subjectPh: "Subject, e.g. Math",
  notePh: "Chapter, pages, notes…",
  addSubject: "+ Add subject",
  removeSubject: "Remove this subject",
  subjectName: "Subject name",
  subjectNote: "What you studied",
  save: "Save ✓",
  clearConfirm: "Clear this day's study time?",

  totalLabel: "Total study time",
  subjectMinutes: "Minutes for this subject",
  subjectStats: "Time per subject",
  timerTitle: "Study timer",
  modeUp: "⏱ Stopwatch",
  modeDown: "⏳ Countdown",
  timerSubjectPh: "What are you studying?",
  timerSubjectAria: "Subject for the timer",
  timerMinutesAria: "Countdown minutes",
  timerMinutesError: "Enter countdown minutes between 1 and 720.",
  timerStart: "▶ Start",
  timerPause: "⏸ Pause",
  timerResume: "▶ Resume",
  timerStop: "⏹ Stop & save",
  timerReset: "Reset",
  timerResetConfirm: "Discard this timer without saving?",
  stateRunning: "Studying…",
  statePaused: "Paused",
  stateDone: "Time's up! 🎉",
  timerDone: "Time's up! Great focus 🎉",
  timerTooShort: "Under a minute, nothing to save.",
  timerLong: "That's a long session. Check the time before saving.",
  timerInactive: "The timer works on the days of your challenge.",
  timerOpen: "Open the timer",
  // log
  logEmpty: "Nothing logged yet. Log today from the calendar 📖",
  untitled: "Untitled",

  // rewards
  spendable: "Spendable points",
  howPoints: "How do I earn points?",
  bonusLine: "🎉 Every {n} days in a row: +{b} bonus points",
  rewardCost: "{c} points",
  get: "Get it",
  getConfirm: "Get “{name}” for {c} points?",
  removeReward: "Remove {name}",
  removeConfirm: "Remove “{name}”?",
  newReward: "New reward",
  rewardNamePh: "e.g. Go to the cinema",
  rewardNameAria: "Reward name",
  rewardEmojiAria: "Emoji",
  rewardCostPh: "Points needed",
  rewardCostAria: "Points needed",
  addReward: "Add",
  claimed: "Rewards you've earned",
  claimedEmpty: "Your first reward is waiting ✨",
  undo: "Undo",
  undoConfirm: "Cancel this reward and get the points back?",
  "reward.game": "One hour of gaming",
  "reward.movie": "Watch a movie",
  "reward.outing": "Go out",

  // setup
  setupTitle: "Start your challenge",
  setupIntro: "Discipline is built one day at a time. Set up your challenge.",
  fTitle: "Challenge name",
  fDays: "Number of days",
  fStart: "Start date",
  presetDays: "{n} days",
  startBtn: "Start challenge 🚀",
  daysError: "Enter a number of days between {min} and {max}.",
  dateError: "Pick a valid start date.",

  // settings
  settingsTitle: "Settings",
  challengeSection: "Challenge",
  saveChanges: "Save changes",
  shrinkConfirm: "Reducing the challenge to {n} days will delete {k} logged day(s). Continue?",
  dataSection: "Your data",
  backup: "Download backup",
  restore: "Restore backup",
  csv: "Export CSV",
  dataHint:
    "Everything is stored only in this browser. Download a backup now and then to keep it safe or to move to another device.",
  newChallenge: "Start a new challenge",
  newConfirm: "Delete all days, rewards and points and start over? Download a backup first if you want to keep them.",
  restoreConfirm: "Replace your current data with this backup?",
  csvHeader: ["Day", "Date", "Minutes", "Subjects", "Subject minutes", "Notes"],

  // toasts
  saved: "Saved ✓",
  saveFail: "Couldn't save! Browser storage is unavailable.",
  started: "Let's go! 🚀",
  enjoy: "Enjoy! 🎉",
  refunded: "Points refunded",
  rewardAdded: "Reward added 🎁",
  restored: "Backup restored ✓",
  badFile: "This backup file isn't valid.",
  reset: "Fresh start ✨",
};

const fa = {
  pageTitle: "چالش انضباط",
  defaultTitle: "{n} روز انضباط",
  dayOf: "روز {d} از {n}",
  startsIn: (p) => `${p.d} روز دیگر شروع می‌شود`,
  finished: "چالش تمام شد 🎉",
  ofDays: "از {n} روز",
  hoursStudied: "⏱ ساعت مطالعه",
  points: "⭐ امتیاز",
  langLabel: "زبان",
  settings: "تنظیمات",

  navCal: "📅 تقویم",
  navLog: "📚 دفتر مطالعه",
  navGift: "🎁 جایزه‌ها",

  calendar: "تقویم",
  lvl1: "تا ۳۰ دقیقه",
  lvl2: "تا ۱٫۵ ساعت",
  lvl3: "تا ۳ ساعت",
  lvl4: "بیشتر از ۳ ساعت",
  logToday: "✏️ ثبت مطالعهٔ امروز",
  dayAria: "روز {d}، {date}، {dur}",
  noStudy: "بدون مطالعه",
  min: "دقیقه",
  hour: "ساعت",
  minutesWord: "دقیقه",

  dayTitle: "روز {d} · {date}",
  close: "بستن ✕",
  minusAria: "۱۵ دقیقه کمتر",
  plusAria: "۱۵ دقیقه بیشتر",
  whichSubjects: "چه درس‌هایی خواندی؟",
  subjectPh: "اسم درس، مثلاً ریاضی",
  notePh: "فصل، صفحه، نکته‌ها…",
  addSubject: "+ درس دیگه",
  removeSubject: "حذف این درس",
  subjectName: "اسم درس",
  subjectNote: "چی خواندی",
  save: "ثبت ✓",
  clearConfirm: "زمان مطالعهٔ این روز پاک شود؟",

  totalLabel: "مجموع مطالعه",
  subjectMinutes: "دقیقهٔ این درس",
  subjectStats: "زمان هر درس",
  timerTitle: "تایمر مطالعه",
  modeUp: "⏱ استاپ‌واچ",
  modeDown: "⏳ تایمر معکوس",
  timerSubjectPh: "چی می‌خونی؟",
  timerSubjectAria: "درس برای تایمر",
  timerMinutesAria: "دقیقهٔ تایمر معکوس",
  timerMinutesError: "دقیقهٔ تایمر باید بین ۱ تا ۷۲۰ باشد.",
  timerStart: "▶ شروع",
  timerPause: "⏸ توقف",
  timerResume: "▶ ادامه",
  timerStop: "⏹ پایان و ثبت",
  timerReset: "صفر کردن",
  timerResetConfirm: "تایمر بدون ثبت پاک شود؟",
  stateRunning: "در حال مطالعه…",
  statePaused: "متوقف شده",
  stateDone: "تمام شد! 🎉",
  timerDone: "تمام شد! آفرین به تمرکزت 🎉",
  timerTooShort: "کمتر از یک دقیقه بود، چیزی ثبت نشد.",
  timerLong: "جلسهٔ طولانیه؛ قبل از ثبت زمان را بررسی کن.",
  timerInactive: "تایمر فقط در روزهای چالش کار می‌کند.",
  timerOpen: "باز کردن تایمر",
  logEmpty: "هنوز چیزی ثبت نشده. از تقویم، امروز را ثبت کن 📖",
  untitled: "بدون نام",

  spendable: "امتیاز قابل خرج",
  howPoints: "چطور امتیاز بگیرم؟",
  bonusLine: "🎉 هر {n} روز پشت‌سرهم، {b} امتیاز هدیه",
  rewardCost: "{c} امتیاز",
  get: "بگیر",
  getConfirm: "«{name}» را با {c} امتیاز می‌گیری؟",
  removeReward: "حذف {name}",
  removeConfirm: "«{name}» حذف شود؟",
  newReward: "جایزهٔ جدید",
  rewardNamePh: "مثلاً: سینما رفتن",
  rewardNameAria: "اسم جایزه",
  rewardEmojiAria: "ایموجی",
  rewardCostPh: "چند امتیاز؟",
  rewardCostAria: "امتیاز لازم",
  addReward: "اضافه کن",
  claimed: "جایزه‌هایی که گرفتی",
  claimedEmpty: "اولین جایزه‌ات منتظرته ✨",
  undo: "برگردان",
  undoConfirm: "این خرید لغو شود و امتیازش برگردد؟",
  "reward.game": "یک ساعت بازی",
  "reward.movie": "دیدن یک فیلم",
  "reward.outing": "بیرون رفتن",

  setupTitle: "چالشت رو شروع کن",
  setupIntro: "انضباط روز به روز ساخته می‌شه. چالشت رو تنظیم کن.",
  fTitle: "اسم چالش",
  fDays: "تعداد روز",
  fStart: "تاریخ شروع",
  presetDays: "{n} روز",
  startBtn: "شروع چالش 🚀",
  daysError: "تعداد روز باید عددی بین {min} تا {max} باشد.",
  dateError: "یک تاریخ شروع معتبر انتخاب کن.",

  settingsTitle: "تنظیمات",
  challengeSection: "چالش",
  saveChanges: "ذخیرهٔ تغییرات",
  shrinkConfirm: "با کم کردن چالش به {n} روز، {k} روز ثبت‌شده پاک می‌شود. ادامه بدهم؟",
  dataSection: "اطلاعات تو",
  backup: "دانلود پشتیبان",
  restore: "بازیابی پشتیبان",
  csv: "خروجی CSV",
  dataHint:
    "همه‌چیز فقط در همین مرورگر ذخیره می‌شود. هر چند وقت یک بار پشتیبان بگیر تا چیزی از دست نرود یا بتوانی به دستگاه دیگر ببری.",
  newChallenge: "شروع چالش جدید",
  newConfirm: "همهٔ روزها، جایزه‌ها و امتیازها پاک شوند و از اول شروع کنی؟ اگر می‌خواهی نگه داری اول پشتیبان بگیر.",
  restoreConfirm: "اطلاعات فعلی با این پشتیبان جایگزین شود؟",
  csvHeader: ["روز", "تاریخ", "دقیقه", "درس‌ها", "دقیقهٔ هر درس", "یادداشت‌ها"],

  saved: "ذخیره شد ✓",
  saveFail: "ذخیره نشد! حافظهٔ مرورگر در دسترس نیست.",
  started: "بزن بریم! 🚀",
  enjoy: "نوش جانت! 🎉",
  refunded: "امتیاز برگشت",
  rewardAdded: "جایزه اضافه شد 🎁",
  restored: "پشتیبان بازیابی شد ✓",
  badFile: "این فایل پشتیبان معتبر نیست.",
  reset: "شروع تازه ✨",
};

const DICTS = { fa, en };
let lang = "en";

export const getLang = () => lang;
export const isRTL = () => LOCALES[lang].dir === "rtl";
export const weekdays = () => LOCALES[lang].weekdays;
export const weekStart = () => LOCALES[lang].weekStart;

export function setLang(next) {
  lang = DICTS[next] ? next : "en";
}

/** Translate a key. Values may contain {placeholders}; params are substituted as text. */
export function t(key, params = {}) {
  const value = DICTS[lang][key] ?? en[key] ?? key;
  if (typeof value === "function") return value(params);
  if (typeof value !== "string") return value; // arrays (csvHeader)
  return value.replace(/\{(\w+)\}/g, (_, name) => (params[name] != null ? params[name] : `{${name}}`));
}

/** Locale number: Persian digits in fa, Latin in en. */
export const nf = (n) =>
  Number(n).toLocaleString(LOCALES[lang].tag, { maximumFractionDigits: 1 });

/** Digits only (no thousands separator) for input fields. */
export const digits = (n) => Number(n).toLocaleString(LOCALES[lang].tag, { useGrouping: false });

/** Locale date. fa-IR uses the Persian (Jalali) calendar, en-US the Gregorian one. */
export const fmtDate = (date, opts = { weekday: "long", day: "numeric", month: "long" }) =>
  date.toLocaleDateString(LOCALES[lang].tag, opts);

/** Human duration: "45 min", "1 h 12 min" / "۴۵ دقیقه", "۱ ساعت و ۱۲ دقیقه". */
export function dur(minutes) {
  const m = Math.max(0, Math.round(minutes));
  if (m === 0) return t("noStudy");
  const h = Math.floor(m / 60);
  const rest = m % 60;
  if (h === 0) return `${nf(rest)} ${t("min")}`;
  if (rest === 0) return `${nf(h)} ${t("hour")}`;
  return lang === "fa"
    ? `${nf(h)} ${t("hour")} و ${nf(rest)} ${t("min")}`
    : `${nf(h)} ${t("hour")} ${nf(rest)} ${t("min")}`;
}

/** Compact clock style duration: 74 -> "1:14" / "۱:۱۴" (hours:minutes). */
export function hm(minutes) {
  const m = Math.max(0, Math.round(minutes));
  return `${nf(Math.floor(m / 60))}:${nf(m % 60).padStart(2, nf(0))}`;
}

/** Apply translations to static markup: data-i18n, data-i18n-ph, data-i18n-aria. */
export function applyStatic(root = document) {
  const params = { min: nf(7), max: nf(365) };
  root.querySelectorAll("[data-i18n]").forEach((n) => (n.textContent = t(n.dataset.i18n, params)));
  root.querySelectorAll("[data-i18n-ph]").forEach((n) => n.setAttribute("placeholder", t(n.dataset.i18nPh)));
  root.querySelectorAll("[data-i18n-aria]").forEach((n) => n.setAttribute("aria-label", t(n.dataset.i18nAria)));
  const html = document.documentElement;
  html.lang = lang;
  html.dir = LOCALES[lang].dir;
}
