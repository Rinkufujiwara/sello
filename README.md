# Sello

**Study-abroad paperwork, by answering questions.**
Pick where you are going. Sello asks a few questions at a time, fills in the papers you need, checks them for mistakes, and shows every step of the procedure with a link to the official page it comes from.

**Live:** https://sello.rinkufujiwara.com (the old https://sello-b1z.pages.dev moves here)

- **Destinations:** 20 for study: every country in Nihon University's university-wide and College of Economics exchanges. (Working holidays were removed on 2026-12-09; Sello is for study abroad only.)
- **Papers:** the Japanese passport application; official forms filled on the PDF itself for Spain (national visa, EX-17 for the TIE), Hungary (residence permit and appendix), Korea (visa), the Philippines (visa) and Austria (residence permit); an answer sheet for everything else and for online applications.

---

## Why

Before going abroad, the paperwork is a passport form, a visa or permit in another language, and rules scattered over embassy pages, prefecture notes and immigration sites. The same name goes into every paper, in the passport's Hepburn romaji. The passport must outlast the stay, by a margin that differs per country. The money must reach a threshold that only some countries state. Each mistake costs a trip to the counter.

Sello asks each thing once, fills every paper that needs it, and checks the rules before you go. It also shows where each rule comes from, so you can confirm it yourself.

## What it does

| | |
|---|---|
| **Where first** | The first card asks the destination. That decides the papers, the questions and the rules. |
| **Question cards (A2UI)** | Questions arrive as [A2UI](https://a2ui.org) v0.9 cards: the rule engine (`lib/agent.js`) emits components (TextField, DateTimeInput, ChoicePicker, Button) and the page draws them with its own parts. Both run in the browser. |
| **No AI, no server code** | The next questions are picked in the browser by fixed rules. Sello is a static site: no server code, no database, no AI call, so no answer reaches any server. |
| **Official form, filled in the browser** | Sello does not hand out governments' PDFs. The student downloads the blank form from its official page and drops it in; Sello checks its sha256 against the edition its map was made for, then fills it with pdf-lib, checkboxes included. If the edition differs, it offers the answer sheet instead. Other papers get an A4 answer sheet in the form's terms. |
| **Steps and sources** | Every step and requirement links to an official page: a government, an embassy, an immigration authority, or a public agency. What no official page states is not written; the route links to the page instead. A test enforces this. |
| **The check** | Rules, not AI. Each finding can link to the rule's source and has a "fix" button that reopens the question. |
| **Private by design** | Answers stay in this browser, encrypted with a passphrase (PBKDF2-SHA256 600,000 rounds → AES-GCM 256) in localStorage, or, on a shared computer, in the page's memory only (gone when the page is closed or reloaded). Opening Sello after 90 days unused deletes them. Exported files are encrypted too. Checks and PDFs run in the browser. Nothing about anyone is sent or kept. |

### What the check catches

- Romaji that is not passport Hepburn (サンポ → SAMPO, サトウ → SATO; OH/OO/OU accepted for long O).
- A passport that will not last, by the destination's own rule (for example "for the whole stay" in Spain). Also passports older than 10 years (Spain).
- Money below the official threshold where one is stated: Spain (IPREM, €600 a month in 2026).
- Japanese characters in a foreign form; e-mail, phone and postcode formats; a Spanish postcode from another province; an NIE whose check letter does not match.
- Dates in the wrong order, an age that contradicts "18 or over", missing answers and answers left for later.

## How it works

```
Browser (public/, no build; everything runs here)     Cloudflare Pages (static files only)
  lib/store.js     answers: AES-GCM in localStorage,    the app (HTML, CSS, JS, fonts, vendor)
                   or memory only                       forms/<id>.json   field maps
  lib/fields.js    every question, once                                   (source_url, sha256, fetched_at)
  lib/agent.js     next A2UI card, by fixed rules       data/zip/         postcode data
  lib/catalog.js   routes, steps, official sources      videos/           walk-throughs
  lib/checks.js    the rules
  lib/blanks.js    the student's official PDF, sha256    no Functions, no D1, no KV
  lib/fill.js      pdf-lib: official form + sheet
  ── GET static files only ────────────────────────────▶
  ◀── official blank PDF: the student downloads it from the government's page
```

- **Nothing leaves the browser.** The site is static files. The only requests are same-origin GETs for the app, the field maps, the postcode data and the videos (`connect-src 'self'`). A test checks that every `fetch` is same-origin and that no code calls an outside API.
- **Official forms are not served.** `public/forms/<id>.json` says where each answer goes and records the official `source_url`, the date the PDF was fetched (`fetched_at`) and its `sha256`. The student downloads the blank from `source_url`; Sello fills it only if the hash matches, and otherwise offers the answer sheet. `tools/blueprint.py` writes these files from `forms/specs/<id>.spec.json` and the official PDF. Filled-in forms are made in the browser and never sent anywhere.
- **Official pages are watched.** On the 1st of every month a GitHub Action (`.github/workflows/sources.yml`, `tools/check_sources.mjs`, `sources.lock.json`) opens every official link Sello cites and opens an issue when one is gone, moved or changed. Dependabot (`.github/dependabot.yml`) keeps the pinned actions up to date.
- **Headers** (`public/_headers`). Strict CSP with no `unsafe-inline` (`script-src 'self'`, `style-src 'self'`, `connect-src 'self'`), no framing, no referrer, HSTS, the page not cached.
- **Third-party files** are pinned by hash in `vendor.lock.json`; a test checks them.
- **Tests.** `npm test`: the official-sources rule for every route, Hepburn, NIE letters, Spain rules, money only where an official amount exists, input filtering, encryption, no outside calls, headers, pinned files, and, with `SELLO_FORMS_DIR` pointing at a folder of the official PDFs (`<form id>.pdf`), that each is the recorded edition and fills.

## Sources

Each route's steps carry their own links in the app ("手順と根拠"). The main ones:
Embassy of Spain in Tokyo (study visa), SEPE (IPREM), Policía Nacional (TIE), U.S. Department of State, IRCC (Canada), GOV.UK, Home Affairs and Study Australia, Irish Immigration Service and the Embassy of Ireland in Japan, Auswärtiges Amt and city immigration offices, Campus France Japon and France-Visas, Hungary's OIF, OeAD and BMI (Austria), the Swiss FDFA, Migrationsverket, Migri, ICA Singapore, the Chinese Visa Application Service Center in Tokyo, Hong Kong ImmD, TECO in Japan, the Korean Embassy in Japan, the Thai MFA, the Philippine Embassy in Tokyo, Japan's Ministry of Foreign Affairs, and Nihon University's exchange pages for its partner lists.

## Run locally

```bash
npm install
npm test
npm run dev        # wrangler pages dev public --port 8851
```

## Deploy

```bash
npm test
npm run deploy     # wrangler pages deploy public --project-name sello --branch main
```

Nothing else to set up: no database, no storage, no secrets. Any static web server can host `public/` instead, as long as it sends the headers in `public/_headers`. Security reports: `SECURITY.md` and `public/.well-known/security.txt`.

## Limits and next steps

- Official PDFs are filled for seven forms (`public/forms/`). Other papers use the answer sheet.
- Countries without an official amount for money are not checked for it; the app links to the page.
- Video walk-throughs of online booking steps for selected countries.

---

Built by Rinku Fujiwara. Design, implementation, tests and deployment were done with Claude Code.
The font in the answer sheets is IPAex Gothic (IPA Font License v1.0, `public/fonts/`).
