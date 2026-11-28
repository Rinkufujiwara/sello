# Sello

**Study-abroad and working-holiday paperwork, by answering questions.**
Pick where you are going and why. Sello asks a few questions at a time, fills in the papers you need, checks them for mistakes, and shows every step of the procedure with a link to the official page it comes from.

**Live:** https://sello-b1z.pages.dev

- **Destinations:** 20 for study (every country in Nihon University's university-wide and College of Economics exchanges) and 9 for working holiday (Australia, New Zealand, Canada, UK, Ireland, Germany, France, Korea, Taiwan).
- **Papers:** the Japanese passport application, the official Spanish visa form (filled field by field), the EX-17 for the Spanish TIE, and an answer sheet for online applications.

---

## Why

Before going abroad, the paperwork is a passport form, a visa or permit in another language, and rules scattered over embassy pages, prefecture notes and immigration sites. The same name goes into every paper, in the passport's Hepburn romaji. The passport must outlast the stay, by a margin that differs per country. The money must reach a threshold that only some countries state. Each mistake costs a trip to the counter.

Sello asks each thing once, fills every paper that needs it, and checks the rules before you go. It also shows where each rule comes from, so you can confirm it yourself.

## What it does

| | |
|---|---|
| **Where and why first** | The first card asks the destination and the purpose (study or working holiday). That decides the papers, the questions and the rules. |
| **Question cards (A2UI)** | Questions arrive as [A2UI](https://a2ui.org) v0.9 cards: the server sends components (TextField, DateTimeInput, ChoicePicker, Button) and the browser draws them with its own parts. |
| **A guide that never sees your data** | Gemini picks and words the next questions from the coarse choices only (destination, purpose, 18 or over, months). It never receives a name, a date, a number or an address. Without it, the questions come in order. |
| **Official form, filled in the browser** | The Spanish national visa form (Embassy of Spain in Tokyo) is filled field by field with pdf-lib, checkboxes included. Other papers get an A4 answer sheet in the form's terms. |
| **Steps and sources** | Every step and requirement links to an official page: a government, an embassy, an immigration authority, or a public agency. What no official page states is not written; the route links to the page instead. A test enforces this. |
| **The check** | Rules, not AI. Each finding can link to the rule's source and has a "fix" button that reopens the question. |
| **Private by design** | Answers stay in localStorage. Checks and PDFs run in the browser. The server keeps nothing about anyone. |

### What the check catches

- Romaji that is not passport Hepburn (サンポ → SAMPO, サトウ → SATO; OH/OO/OU accepted for long O).
- A passport that will not last: "for the whole stay" (Spain), "3 months beyond the visa" (New Zealand), "6 months when leaving" (Ireland working holiday), "6 months at application" (Taiwan). Also passports older than 10 years (Spain).
- Money below the official threshold where one is stated: Spain (IPREM, €600 a month in 2026), New Zealand (NZD 4,200), UK Youth Mobility (£2,530), Ireland working holiday (¥500,000).
- Age outside 18–30 for working holidays that state it.
- Japanese characters in a foreign form; e-mail, phone and postcode formats; a Spanish postcode from another province; an NIE whose check letter does not match.
- Dates in the wrong order, an age that contradicts "18 or over", missing answers and answers left for later.

## How it works

```
Browser (public/, no build)                          Cloudflare Pages
  answers in localStorage
  lib/fields.js    every question, once
  lib/catalog.js   routes, steps, official sources
  lib/checks.js    the rules                        functions/api/next.js   next A2UI card
  lib/fill.js      pdf-lib: official form + sheet     ← { context, which are done }      Gemini (optional)
  ── POST /api/next ───────────────────────────────▶
  ── GET  /api/forms/es-visado-nacional ───────────▶ functions/api/forms/[id].js
                                                       D1  sello-catalog: register of forms (source URL, date, sha256)
                                                       KV  sello-forms:   the blank official PDFs
```

- **What can leave the browser is decided in code.** `/api/next` keeps only the context answers with allowed values (`cleanContext`) before the agent runs; a test checks that a name and a passport number never reach it. The agent returns question ids, a title, a lead and tips; unknown ids are dropped, and the card is built by `lib/cards.js`.
- **Official forms are public documents.** They are kept in Cloudflare (KV, with a register in D1 saying where and when each was downloaded and its hash). Only registered ids are served; nothing can be listed or uploaded through the site. Filled-in forms are made in the browser and never sent anywhere.
- **Headers.** Strict CSP (`connect-src 'self'`), no framing, no referrer.
- **Tests.** `npm test`: the official-sources rule for every route, Hepburn, NIE letters, Spain and New Zealand rules, money only where an official amount exists, the agent's input filtering and fallback, and filling the real Spanish form (with `SELLO_ES_FORM` pointing at the PDF).

## Sources

Each route's steps carry their own links in the app ("手順と根拠"). The main ones:
Embassy of Spain in Tokyo (study visa), SEPE (IPREM), Policía Nacional (TIE), U.S. Department of State, IRCC (Canada), GOV.UK, Home Affairs and Study Australia, Irish Immigration Service and the Embassy of Ireland in Japan, Auswärtiges Amt and city immigration offices, Campus France Japon and France-Visas, Hungary's OIF, OeAD and BMI (Austria), the Swiss FDFA, Migrationsverket, Migri, ICA Singapore, the Chinese Visa Application Service Center in Tokyo, Hong Kong ImmD, TECO in Japan, the Korean Embassy in Japan, the Thai MFA, the Philippine Embassy in Tokyo, Immigration New Zealand, Japan's Ministry of Foreign Affairs, and Nihon University's exchange pages for its partner lists.

## Run locally

```bash
npm install
npm test
npx wrangler pages dev public --port 8851
```

## Deploy

```bash
npx wrangler d1 migrations apply sello-catalog --remote
npx wrangler kv key put forms/es/solicitud-de-visado-nacional.pdf --path <pdf> --namespace-id <id> --remote
npx wrangler pages deploy public --project-name sello --branch main
npx wrangler pages secret put GEMINI_API_KEY --project-name sello   # optional
```

## Limits and next steps

- Filling the official PDF directly is done for the Spanish visa. The EX-17, Ireland's and France's working-holiday forms refused automated download, so they are answer sheets for now.
- Countries without an official amount for money are not checked for it; the app links to the page.
- Video walk-throughs of online booking steps for selected countries.

---

Built by Rinku Fujiwara. Design, implementation, tests and deployment were done with Claude Code.
The font in the answer sheets is IPAex Gothic (IPA Font License v1.0, `public/fonts/`).
