# Sello

**Study-abroad paperwork, by answering questions.**
Sello asks a Japanese student going to Spain a few questions at a time, fills in the papers they need, and checks them for mistakes: the **Japanese passport application**, the **Spanish student visa application** (Solicitud de visado nacional) and, after arrival, the **TIE application** (EX-17).

**Live:** https://sello-1048912442846.europe-west1.run.app
**API docs:** https://sello-1048912442846.europe-west1.run.app/docs

![Question card, documents and check](docs/img/overview.png)

---

## Why

Before an exchange year in Spain, the paperwork is three forms in two languages and a list of rules spread over an embassy page, a prefecture's notes and a police site. The same name goes into all three forms, but in romaji by the passport's Hepburn rules; the passport must cover the whole stay and be under ten years old; the money must reach the IPREM; the postcode must belong to the province you wrote; the TIE must be requested within a month of arrival. Each mistake costs a trip to the counter or a week.

Sello asks each thing once, fills every form that needs it, and checks the rules before you go.

## What it does

| | |
|---|---|
| **Question cards (A2UI)** | The questions come as [A2UI](https://a2ui.org) v0.9 cards: the server sends components (TextField, DateTimeInput, ChoicePicker, Button) and the browser draws them with its own parts. A minor gets the guardian questions; a 5-month stay does not get the TIE ones. |
| **A guide that never sees your data** | Gemini decides which questions to ask next and how to say them, from the coarse choices only (which documents, 18 or over, months of stay, kind of study). It never receives a name, a date, a number or an address. If it is slow or off, the next questions come in the forms' order. |
| **Fill-in sheets (PDF)** | For each document, every item of the official form in the form's order with your answer (capitals for the Spanish forms), the documents to bring, and the check's findings. You copy them onto the official form. |
| **The check** | Rules, not AI. Errors, things to check, and things to know, each with a "fix" button that reopens the question. |
| **Private by design** | Answers stay in the browser's localStorage. The server keeps nothing. JSON export/import moves them between devices. |

### What the check catches

- Romaji that is not passport Hepburn (サンポ → SAMPO, サトウ → SATO; OH/OO/OU accepted as the allowed long-vowel spellings). An error before the first passport, a warning when the existing passport spells it otherwise.
- Japanese characters in a Spanish form; e-mail, phone and postcode formats.
- A passport that expires before the course ends, or was issued more than ten years ago (both refused for the visa).
- Money below 100% of the IPREM (600 € a month in 2026).
- A Spanish postcode whose first two digits are another province.
- An NIE whose check letter does not match its number.
- Dates in the wrong order, an age that contradicts "18 or over", entry after the course starts, less than 45 days before entry.
- Stay length rules: no study visa for 90 days or less; criminal record and medical certificates above 6 months; TIE needed above 6 months and not below.
- Missing answers and answers left for later.

## How it works

```
Browser (static/, no build)                       Cloud Run (app/, FastAPI)
  answers in localStorage
  ── POST /api/next  {context, which are done} ─▶  agent.py   Gemini picks and words the next questions
  ◀─ A2UI card ──────────────────────────────────  a2ui.py    card built from fixed field types
  ── POST /api/check {answers} ──────────────────▶  checks.py  rules (hepburn.py, NIE, provinces, visa rules)
  ── POST /api/pdf   {doc, answers} ─────────────▶  pdf.py     reportlab, IPAex Gothic embedded
                                                    forms.py   the three forms and every question, as data
```

- **One answer, every form.** `forms.py` lists each question once with the documents and form items it fills, and when it applies (a condition on the context answers). The romaji surname goes to the passport form, the visa form and the EX-17.
- **What the AI may see is decided in code.** `/api/next` drops anything that is not a context answer before the agent runs, and a test checks that a name and a passport number never reach it. The agent's answer is only a list of question ids, a title, a lead sentence and tips; unknown ids are dropped, and the card is built by `a2ui.py`, so the model never writes UI.
- **Stateless.** No database, no logs of requests. Body size limit 64 KB, strict CSP, `no-store` on the API.
- **Tests.** 41 pytest cases: Hepburn (ン before B/M/P, ッ, long vowels), NIE check letters, each check rule, the agent's input and output filtering, the fallback, the PDF endpoint.

## Sources

- Embassy of Spain in Tokyo, [study visa](https://www.exteriores.gob.es/Embajadas/tokio/ja/ServiciosConsulares/Paginas/Consular/Visado-de-estudios.aspx) (documents, passport validity, IPREM, certificates above 180 days, fee, TIE within a month).
- Aichi Prefecture, [notes on the passport application form](https://www.pref.aichi.jp/site/passport/kinyurei.html) (10-year form for 18 and over, 5-year below, from 1 July 2026; Hepburn and long vowels; legal representative).
- Policía Nacional, [TIE for students](https://sede.policia.gob.es/portalCiudadano/_es/tramites_extranjeria_tramite_tarjetaestudiantesextranjeros_inicial_renovacion.php).
- IPREM 2026: 600 € a month (unchanged since 2023).

Labels on the sheets follow the forms' headings. Item numbers change between editions, so they are not printed.

## Run locally

```bash
pip install -r requirements.txt pytest
python -m pytest -q
python -m uvicorn app.main:app --port 8850
# open http://localhost:8850  (without GEMINI_API_KEY the questions come in the forms' order)
```

## Deploy

```bash
gcloud run deploy sello --source . --region europe-west1 \
  --allow-unauthenticated --min-instances 0 --max-instances 2 --memory 512Mi \
  --set-secrets GEMINI_API_KEY=<secret>:latest
```

## Limits and next steps

- The sheets are copied onto the official forms by hand. Filling the official PDFs directly is the next step.
- Spain only, and Japanese nationals only. Other countries would be more entries in `forms.py` and their rules in `checks.py`.
- Whether you apply in Tokyo or Osaka depends on where you live; Sello asks, but does not decide it.

---

Built by Rinku Fujiwara. Design, implementation, tests and deployment were done with Claude Code.
The font is IPAex Gothic (IPA Font License v1.0, see `app/fonts/`).
