# Discipline Challenge

A mobile-first **study & habit challenge tracker**. Pick a name, a length and a start date, log how long you studied each day, watch the calendar fill with colour, earn points and spend them on rewards you choose yourself.

**Persian + English** (right-to-left and left-to-right), installable as an app, works offline, and has **no backend, no tracking, no build step**: plain HTML, CSS and ES modules.

| Setup | Calendar | Log a day |
|:--:|:--:|:--:|
| <img src="docs/setup-en.jpg" width="230" alt="Setup screen"> | <img src="docs/calendar-en.jpg" width="230" alt="Calendar"> | <img src="docs/sheet-en.jpg" width="230" alt="Day sheet with exact minutes"> |

| Calendar (فارسی) | Study log | Rewards |
|:--:|:--:|:--:|
| <img src="docs/calendar-fa.jpg" width="230" alt="Persian calendar"> | <img src="docs/log-fa.jpg" width="230" alt="Persian study log"> | <img src="docs/rewards-fa.jpg" width="230" alt="Persian rewards"> |

## Features

- **Your own challenge**: custom title, 7 to 365 days, any start date (all editable later in ⚙️ Settings).
- **Colour-coded calendar**: each day takes the colour of how long you studied.
- **Exact minutes**: quick buttons (15 min … 4 h), ±15 min steppers, or type the exact number (Persian digits work too).
- **Several subjects per day**, each with its own note, shown as a tidy study log.
- **Points and rewards**: earn points from your study time, add rewards of your own (a game, a movie, a day out) and "buy" them when you have enough points. Undo is available.
- **No accidental taps**: tapping a day opens a sheet; nothing changes until you press *Save*. Future days are locked.
- **Backup & restore** (JSON) and **CSV export**.
- **Installable PWA** that works offline.
- **FA / EN toggle** with the right layout direction, digits and calendar (Jalali dates in Persian, Gregorian in English).

### Colours and points

| Study time that day | Colour | Points |
|---|---|:--:|
| nothing | grey | 0 |
| up to 30 min | yellow | 1 |
| up to 1.5 h | orange | 2 |
| up to 3 h | pink | 3 |
| over 3 h | violet | 5 |

Every **7 days in a row** adds **5 bonus points**. The rules live in [`js/stats.js`](js/stats.js) if you want to change them.

## Run it locally

The app uses ES modules, so open it through a small web server (double-clicking `index.html` will not work):

```bash
python3 -m http.server 8000      # then open http://localhost:8000
```

## Deploy on GitHub Pages

1. Create a repository and push these files to the `main` branch (the folder contents, with `index.html` at the top level).
2. **Settings → Pages → Build and deployment → Deploy from a branch → `main` / `/ (root)` → Save.**
3. After a minute it is live at `https://<your-username>.github.io/<repository>/`.

All paths are relative, so it works from any repository name. Open the site on your phone and choose **Add to Home Screen** to install it.

## Your data

Everything is stored in your browser's `localStorage`. Nothing is sent anywhere.

- Data does **not** sync between devices. Use **Settings → Download backup** and **Restore backup** to move it.
- Clearing site data deletes it. Download a backup now and then.
- The app asks the browser to keep the data persistent; the installed (home screen) version is the safest.

## Project structure

```
index.html              page skeleton (setup screen, app, two bottom sheets)
manifest.webmanifest    PWA manifest
service-worker.js       offline cache (network-first)
css/style.css           all styles (logical properties, so RTL/LTR just work)
js/
  app.js                entry point: wiring, navigation, service worker
  store.js              single source of truth: get() / replace() / commit()
  storage.js            localStorage, validation (sanitize), migration, backup, CSV
  stats.js              pure game rules: colour levels, points, streak bonus
  i18n.js               fa/en dictionaries, number/date/duration formatting
  ui.js                 render(): hero, calendar, log, rewards
  sheet.js              "log a day" bottom sheet
  setup.js, settings.js first-run screen and settings sheet
  forms.js              shared validation for the challenge fields
  feedback.js           toast and confetti
  utils.js              small DOM and date helpers
fonts/                  Vazirmatn (SIL Open Font License)
icons/                  app icons
tests/logic.test.mjs    unit tests for rules, storage, migration, i18n
```

**How it fits together:** modules change the state object from `store.js`, then call `commit(messageKey)`. `commit` saves to `localStorage` and notifies `app.js`, which calls `render()` and shows a toast. Anything read from storage or from an imported backup goes through `sanitize()` first, so the rest of the code can trust its shape. Text is only ever inserted with `textContent`.

**Adding a language:** add a dictionary and a `LOCALES` entry in `js/i18n.js`, then a button label in `index.html`. A unit test checks that no translation key is missing.

## Tests

```bash
npm test        # Node 20+, no dependencies
```

## Ideas for later

- Optional cloud sync (for example Firebase) so progress follows you between devices.
- Reminder notifications.
- Several challenges at once and a history of finished challenges.
- Custom colour thresholds / daily goal.

## Credits

Font: [Vazirmatn](https://github.com/rastikerdar/vazirmatn) by Saber Rastikerdar, licensed under the SIL Open Font License 1.1 (see `fonts/OFL.txt`).

---

<div dir="rtl">

## فارسی

**چالش انضباط** یک ردیاب چالش مطالعه و عادت است که روی موبایل بهترین کار را می‌کند. اسم چالش، تعداد روز و تاریخ شروع را خودت انتخاب می‌کنی، هر روز مدت مطالعه را ثبت می‌کنی، تقویم رنگی می‌شود، امتیاز می‌گیری و با امتیازها جایزه‌هایی که خودت تعریف کرده‌ای می‌خری.

### امکانات

- چالش دلخواه: اسم، ۷ تا ۳۶۵ روز و تاریخ شروع (بعداً از ⚙️ تنظیمات قابل تغییر است).
- تقویم رنگی بر اساس مدت مطالعهٔ هر روز.
- ثبت دقیق دقیقه: دکمه‌های سریع، ±۱۵ دقیقه یا تایپ عدد دقیق (ارقام فارسی هم قبول می‌شود).
- چند درس در هر روز، هر کدام با یادداشت خودش، در «دفتر مطالعه».
- امتیاز و جایزه: جایزهٔ دلخواه (بازی، فیلم، بیرون رفتن…) اضافه کن و وقتی امتیازش را داشتی بگیرش.
- جلوگیری از لمس اشتباهی: با زدن روی یک روز، پنل ثبت باز می‌شود و تا «ثبت» را نزنی چیزی تغییر نمی‌کند.
- پشتیبان‌گیری و بازیابی (JSON) و خروجی CSV.
- قابل نصب به‌صورت اپ (PWA) و کارکرد آفلاین.
- دکمهٔ **فا | EN** با جهت صفحه، ارقام و تاریخ مناسب (شمسی در فارسی، میلادی در انگلیسی).

### رنگ و امتیاز

| مدت مطالعه در آن روز | رنگ | امتیاز |
|---|---|:--:|
| بدون مطالعه | خاکستری | ۰ |
| تا ۳۰ دقیقه | زرد | ۱ |
| تا ۱٫۵ ساعت | نارنجی | ۲ |
| تا ۳ ساعت | صورتی | ۳ |
| بیشتر از ۳ ساعت | بنفش | ۵ |

هر ۷ روز پشت‌سرهم، ۵ امتیاز هدیه هم می‌گیری.

### اجرا و انتشار

برای اجرا روی کامپیوتر، پوشه را با یک وب‌سرور ساده باز کن (دابل‌کلیک روی `index.html` کار نمی‌کند):

```bash
python3 -m http.server 8000
```

برای انتشار روی GitHub Pages: فایل‌ها را در شاخهٔ `main` بگذار و از **Settings ← Pages** گزینهٔ `main` و `/ (root)` را انتخاب کن. بعد از چند دقیقه سایت در `https://نام‌کاربری.github.io/نام‌ریپو/` بالا می‌آید. روی گوشی «Add to Home Screen» را بزن تا مثل اپ نصب شود.

### دادهٔ تو

همه‌چیز فقط در مرورگر خودت ذخیره می‌شود و جایی فرستاده نمی‌شود. بین دستگاه‌ها هماهنگ نمی‌شود؛ برای انتقال یا نگه‌داری از **تنظیمات ← دانلود پشتیبان** استفاده کن و هر چند وقت یک بار پشتیبان بگیر.

</div>
