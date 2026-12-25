# Discipline Challenge

A mobile-first **study & habit challenge tracker**. Pick a name, a length and a start date, log how long you studied each day, watch the calendar fill with colour, earn points and spend them on rewards you choose yourself.

### 👉 [Open the live app](https://YOUR-USERNAME.github.io/REPO-NAME/)

Free, no account, no sign-up. **Persian + English**, works offline, installable on your phone.

| Setup | Stopwatch & calendar | Log a day |
|:--:|:--:|:--:|
| <img src="docs/setup-en.jpg" width="230" alt="Setup screen"> | <img src="docs/timer-en.jpg" width="230" alt="Stopwatch popup opened from the ⏱ button"> | <img src="docs/sheet-en.jpg" width="230" alt="Day sheet with minutes per subject"> |

| Time per subject | Timer (فارسی) | Rewards (فارسی) |
|:--:|:--:|:--:|
| <img src="docs/log-en.jpg" width="230" alt="Study log with time per subject"> | <img src="docs/timer-fa.jpg" width="230" alt="Persian stopwatch popup"> | <img src="docs/rewards-fa.jpg" width="230" alt="Persian rewards"> |

## Use it

1. Open the link above on your phone or computer. That's it, there is nothing to download.
2. **Install it like an app (optional):**
   - **Android / Chrome:** menu ⋮ → *Install app* (or *Add to Home screen*).
   - **iPhone / Safari:** Share button → *Add to Home Screen*.
3. Set your challenge (name, number of days, start date) and start logging.

**Your data stays on your device.** Everything is stored in your browser; nothing is uploaded and nobody else can see it. That also means:

- It does **not** sync between devices. Use ⚙️ **Settings → Download backup** and **Restore backup** to move it.
- Clearing your browser's site data deletes it, so download a backup now and then. The installed (home screen) version is the safest.

## Features

- **Your own challenge**: custom title, 7 to 365 days, any start date (editable later in ⚙️ Settings).
- **Colour-coded calendar**: each day takes the colour of how long you studied.
- **Stopwatch and countdown timer** (optional, in a popup behind the ⏱ button next to settings, so it never gets in the way if you prefer typing minutes by hand): start it for a subject, pause, resume, and press *Stop & save*. The minutes land in the day sheet and are only saved when you press *Save*. The timer keeps counting if you lock the phone or close the page, and a countdown beeps and vibrates when it ends (while the page is open).
- **Time per subject**: every subject has its own minutes (±15 steppers or type the exact number, Persian digits work too). The day total is their sum, and the study log has a collapsible *Time per subject* section with the total for each subject over the whole challenge.
- **Several subjects per day**, each with its own note, shown as a tidy study log.
- **Points and rewards**: earn points from your study time, add rewards of your own (a game, a movie, a day out) and "buy" them when you have enough points. Undo is available.
- **No accidental taps**: tapping a day opens a sheet; nothing changes until you press *Save*. Future days are locked.
- **Backup & restore** (JSON) and **CSV export**.
- **FA / EN toggle** with the right layout direction, digits and calendar (Jalali dates in Persian, Gregorian in English).

### Colours and points

| Study time that day | Colour | Points |
|---|---|:--:|
| nothing | grey | 0 |
| up to 30 min | yellow | 1 |
| up to 1.5 h | orange | 2 |
| up to 3 h | pink | 3 |
| over 3 h | violet | 5 |

Every **7 days in a row** adds **5 bonus points**.

## Get your own copy

Want to change the colours, the rules or the language, or host your own version? Pick one:

| Option | How | Good for |
|---|---|---|
| **Use this template** (recommended) | Click the green **Use this template → Create a new repository** button at the top of this page. | A clean copy under your account with any name, public or private. |
| **Fork** | Click **Fork** at the top right. | Keeping a link to this repository so you can send improvements back. |
| **Download ZIP** | **Code → Download ZIP**, unzip it, then in your own new repository use **Add file → Upload files** and drag in the *contents* of the folder (`index.html` must end up at the top level; include the hidden `.nojekyll` file if your system shows it). | No git knowledge needed. |

Then turn on GitHub Pages for your copy:

1. **Settings → Pages → Build and deployment → Deploy from a branch.**
2. Choose branch **`main`** and folder **`/ (root)`**, then **Save**.
3. After a minute your app is live at `https://<your-username>.github.io/<repository>/`.

All paths are relative, so it works under any repository name.

### Run it on your computer

The app uses ES modules, so open it through a small web server (double-clicking `index.html` will not work):

```bash
python3 -m http.server 8000      # then open http://localhost:8000
```

### Customise it

| I want to change… | Edit |
|---|---|
| colour thresholds, points, streak bonus | [`js/stats.js`](js/stats.js) |
| texts, or add a language | [`js/i18n.js`](js/i18n.js) |
| default rewards, limits (min/max days) | [`js/storage.js`](js/storage.js) |
| colours and look | the `:root` variables in [`css/style.css`](css/style.css) |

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
  sheet.js              "log a day" bottom sheet (minutes per subject)
  timer.js              stopwatch / countdown model (timestamps, pure functions)
  timerui.js            timer popup, floating pill, sound, wake lock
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
- Reminder notifications (needs a server for push) and Pomodoro cycles.
- Several challenges at once and a history of finished challenges.
- Custom colour thresholds / daily goal.

## Credits

Font: [Vazirmatn](https://github.com/rastikerdar/vazirmatn) by Saber Rastikerdar, licensed under the SIL Open Font License 1.1 (see `fonts/OFL.txt`).