# WeChat Zodiac · Chinese Horoscope

A responsive, WeChat-inspired Chinese zodiac app built with **Angular 22**, **standalone
components**, **signals** and **services**. It combines a live clock, real weather, a Chinese
horoscope quote, Wu Xing (five elements), Yin/Yang force, Chinese cinema, and a shareable social
fortune card.

**Live demo:** <https://kura-jinn.github.io/wechat-zodiac/>  
**Repository:** <https://github.com/kura-Jinn/wechat-zodiac>

> 本命生肖 · 五行 · 阴阳 · 每日签文 · 吉运电影

---

## Features

| Requirement                             | Where it lives                                                                               |
| --------------------------------------- | -------------------------------------------------------------------------------------------- |
| Chinese UI with Chinese characters      | Every view — nav, cards, chat bubbles, seals                                                 |
| Responsive layout                       | Mobile-first CSS, 840 px two-column layout, floating dock                                    |
| New Angular (v22, standalone + signals) | `src/app/**`                                                                                 |
| Services with signals                   | `Clock`, `Weather`, `Horoscope`, `Movies`, `Share`, `Theme`, `DragonFx`                      |
| WeChat visual language                  | Sticky capsule nav, grouped cell list, chat canvas, 朋友圈 share sheet                       |
| Live date & time                        | `Clock` service → `HeaderBar` (updates every second, plus 时辰)                              |
| Main weather condition                  | `Weather` service → Open-Meteo current weather, city picker, geolocation                     |
| Random horoscope quote                  | `Horoscope` service → `QuoteBubble` (draw again, luck + focus badges)                        |
| Zodiac animal + element + force         | `Horoscope` computes from the birthday                                                       |
| Animal for every year                   | `ZodiacYears` → `Horoscope.zodiacYears()` (12-year chart, online-verified data)              |
| Shareable social link                   | `Share` service → `?bday=YYYY-MM-DD&q=N`, X / WhatsApp / Telegram / native share             |
| Movie service                           | `Movies` service → 10 Chinese films sorted by the user's element, filter, Shenron easter egg |
| Subscription, rent & buy                | `MovieOffers` sheet → Cinema Pass, SD/HD rental ($9.99/$12.99) and purchase ($21.99/$25.99)  |
| Netflix/Disney+-style browsing          | Hero billboard, horizontal rows, Top 10 ranking, continue watching, My List                  |
| Search & lookup                         | Search by title (English/中文), genre, year, tagline, element or poster symbol               |
| English-first bilingual UI              | All labels are English with the Chinese name underneath                                      |
| Static hosting                          | `.github/workflows/deploy.yml` for GitHub Pages                                              |

---

## Quick start

Requirements: **Node.js 22+** and npm.

```bash
npm install
npm start          # http://localhost:4200
npm test           # Vitest unit tests
npm run build      # production bundle in dist/wechat-zodiac/browser
```

There are no API keys. Weather comes from the free
[Open-Meteo](https://open-meteo.com/) API.

---

## Project structure

```text
src/
├── index.html                     # zh-CN document, fonts, social meta
├── styles.css                     # Liquid Glass design tokens + themes
└── app/
    ├── app.ts / app.html / app.css  # shell, tab routing, layout
    ├── app.config.ts                # providers: router + HttpClient
    ├── components/
    │   ├── header-bar/              # WeChat nav, live clock, weather, theme switch
    │   ├── birthday-card/           # birthday input, zodiac, element, force, traits
    │   ├── zodiac-years/            # one animal per year + source links
    │   ├── quote-bubble/            # WeChat chat-style daily fortune
    │   ├── share-sheet/             # deep link + social actions + preview
    │   ├── movie-list/              # cinema shell: search, hero billboard, rows, footer
    │   ├── movie-row/               # horizontal Netflix-style carousel with arrows
    │   ├── movie-card/              # poster card, rank badge, My List + Shenron tools
    │   ├── movie-offers/            # subscription + rent/buy bottom sheet
    │   └── dragon-overlay/          # Shenron flight easter egg
    └── services/
        ├── clock.ts                 # interval → signal<Date> → computed time/date/时辰
        ├── weather.ts               # HttpClient → Open-Meteo → weather signals
        ├── horoscope.ts             # zodiac math, quotes, localStorage persistence
        ├── movies.ts                # movie data + element sorting/filtering
        ├── share.ts                 # URL state, captions, native/clipboard sharing
        ├── theme.ts                 # violet / midnight theme + persistence
        └── dragon-fx.ts             # click coordinates → dragon flight state
```

---

## Architecture: the flow (service → component → view → back)

The app follows one predictable loop for every feature:

```text
                 inject()                 signal() / computed()              template
  UI event  ──────────────▶  Component  ──────────────────────▶  Service  ──────────▶  View
     ▲                          │                                   │                    │
     │                          └──────────── action ───────────────┘                    │
     └─────────────────────────  reactive update (signal)  ◀─────────────────────────────┘
```

### 1. Birthday → zodiac card

1. `birthday-card.html` binds `<input type="date">` to `onBirthdayChange()`.
2. The component calls `horoscope.setBirthday(value)` (the **terug / back** step).
3. `Horoscope` writes `_birthday`, derives `profile` with `computed()`:
   - lunar year (Lunar New Year boundary table, 1930–2035),
   - animal (`(lunarYear - 1900) % 12`),
   - Wu Xing element from the heavenly stem,
   - Yin/Yang force from year parity.
4. Every template reading `horoscope.profile()` re-renders automatically. No manual subscriptions.

### 2. Year chart → animal per year

1. `Horoscope.zodiacYears()` builds a full 12-year cycle anchored to the current lunar year.
2. Each entry carries the animal character, English name, Wu Xing element and Yin/Yang force.
3. `ZodiacYears` renders one button per year; the current year gets a gold “今 · Now” badge.
4. Clicking a year calls `horoscope.setBirthday('YYYY-07-01')`, so the whole card updates for that
   animal. Year/animal pairs are checked against
   [timeanddate.com](https://www.timeanddate.com/calendar/chinese-zodiac-signs.html) and
   [zodiacrune.com](https://zodiacrune.com/zodiac/years/).

### 3. Quote → WeChat chat bubble

1. `QuoteBubble` reads `horoscope.currentQuote()`.
2. “再抽一签” calls `horoscope.drawRandomQuote()`.
3. `_quoteIndex` changes → `currentQuote` recomputes → the chat bubble and the share link update.

### 4. Weather → header strip

1. `HeaderBar.ngOnInit()` loads the default city.
2. `Weather.loadCity()` calls Open-Meteo through `HttpClient` and writes temperature/condition
   signals.
3. The template reads `weather.loading()`, `weather.temperature()`, `weather.icon()`, etc.
4. City dropdown and geolocation button call back into the service.

### 5. Movie → Shenron

1. `MovieList` reads `movies.movies()`, already sorted so the user's element comes first.
2. Clicking a tile calls `movies.selectMovie(id)` **and** `dragonFx.launchFromEvent(event, …)`.
3. The overlay component renders `dragonFx.flights()` with CSS custom properties for the flight path.

### 6. Cinema store → subscription, rent, buy

1. Clicking a poster opens the `MovieOffers` sheet; the hero and card `▶` buttons do the same.
2. `Movies.openWatchOptions(id)` resets the choice to Rent + HD.
3. Rent/Buy and SD/HD are signals, so the price recomputes instantly (default rent + HD = $12.99).
4. Checkout records a demo entitlement in `Movies.library()`, and the poster shows `RENTED` or
   `OWNED`.
5. The Cinema Pass subscription unlocks “Watch with Cinema Pass” in the same sheet.

### 7. Streaming-style browsing and search

1. `Movies.rows()` builds Continue Watching, Top 10, “Because you're a …”, My List, Wuxia & Myth,
   Fantasy Worlds, Award Winners and Timeless Classics.
2. `MovieRow` renders each row as a horizontal, swipeable carousel with smooth arrow controls.
3. `MovieCard` shows the poster, element pin, Top-10 rank outline, and a hover panel with the
   English title, Chinese title, year, rating, genre, element, tagline and rent/buy prices.
   Quick actions cover **My List** and **Shenron**.
4. The search box calls `Movies.setSearchQuery()`. `searchResults()` matches against Chinese and
   English titles, genre, year, tagline, element and poster character.
5. My List is persisted in `localStorage` under `wx-zodiac-my-list`.

### 8. Share → deep link

1. `Share.shareUrl` is a `computed()` over the birthday and quote signals:
   `https://host/?bday=1998-05-14&q=2`.
2. `App.ngOnInit()` calls `share.syncFromUrl()`.
3. If `?bday=` is present, it calls `horoscope.setBirthday()`; `?q=` sets the quote index.
4. Birthday and quote are also persisted to `localStorage`, so a normal refresh keeps the card.
5. A friend opening the link sees a “来自好友分享” banner and the exact same fortune card.

---

## Manual setup, refinement and concepts

This project was intentionally built in two layers, matching the assignment’s “manual setup +
agent refinement” workflow:

### Manual / configuration layer

- Angular CLI project initialisation, `angular.json`, `tsconfig*.json`, Prettier, VS Code files.
- `app.config.ts` providers (`provideRouter`, `provideHttpClient`).
- CSS design system: colour tokens, Liquid Glass surfaces, WeChat navigation patterns.
- Data modelling: 12 animals, 5 elements, Yin/Yang forces, quotes, 10 films.
- Test setup with Vitest and Angular’s `TestBed`.

### Agent refinement layer

- Split the shell into focused standalone components.
- Moved all state into signal-based services and replaced manual change detection with `computed()`.
- Added lunar-year boundary handling, persistence, URL deep-linking, accessibility labels and
  responsive breakpoints.
- Added unit tests for the zodiac math, element sorting, drag(on) overlay, theme and services.

### Concepts to understand

- **Signal**: a reactive value (`signal()`), **computed**: a derived value that recalculates lazily,
  **effect**: a side effect (used by `Theme` to update the DOM and `<meta theme-color>`).
- **Service**: a singleton class provided at root via Angular 22’s `@Service()` decorator.
- **Dependency injection**: components call `inject(Service)` instead of constructing it.
- **Standalone component**: no `NgModule`; components import what they use directly.
- **SSR safety**: services guard `typeof window` / `document`, so the same code can run on a server.
- **Pure functions for domain logic**: `computeLunarYear()` is deterministic and easy to test.

---

## Zodiac calculation details

- **Animal**: 1900 was a Rat year, so `(lunarYear - 1900) % 12` selects from Rat → Pig.
- **Lunar year**: January/February birthdays before that year’s Lunar New Year belong to the
  previous year. Accurate dates for 1930–2035 are stored in `LUNAR_NEW_YEAR_MD`.
- **Element (五行)**: derived from the year’s heavenly stem — `0/1 Metal`, `2/3 Water`,
  `4/5 Wood`, `6/7 Fire`, `8/9 Earth`.
- **Force (阴阳)**: even lunar years are Yang, odd years are Yin.
- Example: `1998-05-14` → 阳土虎 (Yang Earth Tiger).
- Edge case: `2000-01-20` → lunar year 1999 → 阴土兔 (Yin Earth Rabbit).

This is the popular year-based system. A full BaZi reading also uses month, day and hour pillars;
the UI keeps the year pillar so it stays fast and understandable.

### Animal per year (online-verified chart)

`Horoscope.zodiacYears()` returns a complete 12-year cycle anchored to the current lunar year. Each
row contains the year, animal character and name, element, and Yin/Yang force. The current year is
marked with a gold “今 · Now” badge. Clicking any row loads that year into the main birthday card.

The year → animal pairs were checked against
[timeanddate.com](https://www.timeanddate.com/calendar/chinese-zodiac-signs.html) and
[zodiacrune.com](https://zodiacrune.com/zodiac/years/) (2020 = Rat, 2021 = Ox, …, 2026 = Horse,
2027 = Goat). Element/force values follow the standard 60-year stem/branch cycle. The chart is
embedded rather than fetched at runtime, so it works offline and cannot be rate-limited.

---

## Movie pricing

The prices live in `MOVIE_PRICING` and `CINEMA_PASS` in `src/app/services/movies.ts`:

| Option | SD     | HD     |
| ------ | ------ | ------ |
| Rent   | $9.99  | $12.99 |
| Buy    | $21.99 | $25.99 |

- **Cinema Pass subscription:** `$14.99 / month` for unlimited HD streaming (one constant — change
  `CINEMA_PASS.monthly` to reprice it).
- Checkout is a **demo**: it records the selected entitlement in memory and never charges a card.
- The default sheet selection is **Rent · HD = $12.99**; switching to Buy and/or SD updates the
  total immediately through signals.

## Share link format

```text
https://<your-domain>/?bday=1998-05-14&q=2
```

- `bday` must match `YYYY-MM-DD`; invalid values are ignored.
- `q` is the quote index within that animal's four quotes.
- `Share.shareCaption()` builds the Chinese + English social caption.
- `Share.nativeShare()` uses the Web Share API when available (mobile) and falls back to clipboard.
- X, WhatsApp and Telegram use their official share intent URLs.

Because state is in the URL, the link is fully static and works on GitHub Pages, Netlify, Vercel or
any plain file host.

---

## Deployment (GitHub Pages)

> **Manual deploy only.** This workflow no longer runs on every push. Ask before triggering a
> deployment, then run **Actions → Deploy Angular App to GitHub Pages → Run workflow**.

The workflow in `.github/workflows/deploy.yml`:

1. installs dependencies with `npm ci`,
2. builds with `--base-href "/<repository-name>/"`,
3. copies `index.html` to `404.html` for SPA routing,
4. uploads and deploys the artifact to GitHub Pages.

### One-time setup

```bash
# from this folder, after creating an empty repo on github.com
git remote add origin git@github.com:<your-user>/<your-repo>.git
git add .
git commit -m "Build WeChat Zodiac app"
git push -u origin main
```

Then open **Settings → Pages → Build and deployment** and choose **GitHub Actions**. Trigger the
workflow manually from the **Actions** tab (after asking) to publish the site at:

```text
https://<your-user>.github.io/<your-repo>/
```

Static hosting alternatives: `npm run build` and upload `dist/wechat-zodiac/browser` to Netlify,
Cloudflare Pages, Vercel or any static server. No server-side code is required.

> If the app is hosted at a custom domain or a user page (`<user>.github.io`), change the
> `--base-href` in the workflow to `/`.

---

## Scripts

| Command                          | Purpose                         |
| -------------------------------- | ------------------------------- |
| `npm start`                      | Dev server with live reload     |
| `npm run build`                  | Optimised production build      |
| `npm test`                       | Unit tests (Vitest)             |
| `npm run watch`                  | Development build in watch mode |
| `npx ng generate component name` | Scaffold a component            |

---

## Notes

- The date input supports 1930–2035 because the Lunar New Year table covers that range.
- Weather falls back to an offline “微风晴 / Mild & Clear” state if the network or geolocation fails.
- Posters in `public/posters` are illustrative assets; replace them with licensed artwork before
  commercial use.
- `prefers-reduced-motion` is respected by the dragon/overlay animations.
