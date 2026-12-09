# Sello end-to-end tests

`run.py` drives the real site in a browser with Python Playwright and checks what a student would do, from the
first-use dialog to the downloaded PDFs. It only reads the site: it does not deploy, and it never sends test data
anywhere except the site under test.

## Run

```
py -3 -m pip install playwright pypdf          # once
py -3 -m playwright install chromium webkit firefox   # once

py -3 e2e/run.py                                # chromium, all 20 routes + mobile + extras, live site
py -3 e2e/run.py --browser webkit --routes es,us,kr,ph
py -3 e2e/run.py --browser firefox --routes es,us,kr,ph
py -3 e2e/run.py --browser all --routes es      # chromium, webkit and firefox
py -3 e2e/run.py http://127.0.0.1:8851          # a local `npm run dev` instead of https://sello-b1z.pages.dev
py -3 e2e/run.py --routes hu --no-extras --no-mobile --headed   # watch one route
py -3 e2e/run.py --report-only                  # rebuild REPORT.md from the results-*.json files
py -3 e2e/run.py http://localhost:8856 --tag local   # results go to results-<browser>-local.json
```

### Official blank forms (static build)

When the site serves `/forms/<id>.json` (the static build), a PDF button on an official form (es_visa, es_tie,
hu_visa, kr_visa, at_rp, ph_visa) opens a dialog asking for the blank PDF the student saved from the official page.
Before the run, `run.py` fetches each blank once and caches it in `e2e/.blanks/<id>.pdf` (git-ignored): first from
the blueprint's `source_url`, and when that is a web page rather than the PDF (Hungary, Austria, Korea, the
Philippines), from the earlier deployment's `https://sello-b1z.pages.dev/api/forms/<id>`. Each file must match the
blueprint's `sha256`. In the dialog the suite first gives a wrong PDF once per route (it must be refused with
「…と違います」), then the right blank with `set_input_files`, waits for 「確かめました」 and presses 記入する.
Against a deployment that still fills forms server-side (`/api/forms`), no dialog appears and nothing is fetched.

Options: `--routes` (comma list of es us ca uk au ie de fr hu at ch se fi sg cn hk tw kr th ph),
`--mobile-routes` (default `es,ph`), `--no-mobile`, `--no-extras`, `--headed`.
The exit code is 1 when any route or scenario fails.

Output:

- `e2e/results-<browser>[-<tag>].json` — everything recorded, per route and per scenario
- `e2e/REPORT.md` — route × browser table, the problems per run, the check tab per route, timing
- `e2e/artifacts/<browser>/<route>/` — every downloaded PDF (and `failure.png` when a run breaks);
  `e2e/artifacts/<browser>/extras/` — the exported answers file

A chromium run of all 20 routes with the extras takes about 12 minutes against the live site.

## What one route run does

Each route runs in a new browser context (no storage carried over), 1280×900, `ja-JP`, Asia/Tokyo.

1. Opens the site, waits for the first-use dialog and picks 保存しない (sessionStorage in the older build, memory only in the static build).
2. Answers every A2UI card with the test student in `DATA` (TARO YAMADA, born 2000-01-01, passport TZ1234567
   valid to 2035-01-15, 東京都新宿区西新宿2-8-1, Test University, course 2027-09-13 to 2028-06-30 …).
   The country is typed into the dropdown. `c_need_passport` is "yes" for es, us and kr so the Japanese passport
   application is tested too; Hungary uses a parent's bank account, so the guarantee letter appears.
   A field with no test value gets the first option or a fallback, and is listed under "fallbacks".
   あとで書く is used only when a card refuses an answer or repeats.
3. Opens 全体図 and, for every task with "Sello で記入する", answers that paper's cards to
   "…の質問は終わりです" and downloads the PDF from the card.
4. Downloads every paper in the side panel (書類 → PDF) and checks each progress count is complete.
5. Checks each PDF: downloaded, non-empty, starts with `%PDF`, opens in pypdf, and the text or the form fields
   contain YAMADA and TARO. Counts AcroForm fields filled and "（未記入）" marks.
6. Visits ホーム, 全体図, 質問, 手順と根拠, チェック, 答えの一覧; each must show content and not scroll sideways.
7. Reads the check tab. With complete test data, an "未回答：…" error means a question no card asked.
8. Checks 答えの一覧 shows the name.
9. For every explainer video on 手順と根拠: HTTP status of the file (range request), then loads its metadata in the
   page (duration, size).

Recorded per run: console errors and warnings, uncaught exceptions, failed requests (aborted media preloads are
kept but not counted), HTTP responses ≥ 400, alerts/confirms, any request whose URL or body carries the test
student's personal data (name, passport number, phone, address, birth date), cards, fallbacks, cards left with
あとで書く, and the time taken.

## Extra scenarios (per browser)

- **export-import-reset** — answers the US route, exports with a passphrase (file must be `{app, v, iter, salt, iv, ct}`
  with no plaintext personal data), uses この端末から全部消す (confirm, storage emptied, first-use dialog again),
  imports with a wrong passphrase (must be refused), with the right one (answers back), and imports a non-Sello file.
- **passphrase-mode** — a too-short passphrase is refused, a passphrase is created, the Korea start cards are
  answered, localStorage `sello.v3` holds ciphertext only, reload asks for the passphrase, a wrong one is refused,
  the right one restores the answers, then 保存のしかた → 保存しない removes the encrypted copy.
- **video** — the intro video on ホーム and the US route video: HTTP 200/206, metadata, plays for 1.5–2 s (muted).
- **answer-sheet-and-leave** — on Korea, PDF → 回答シートにする gives an answer sheet PDF; then a reload in
  保存しない mode records whether the page asks before leaving (beforeunload; the suite accepts the dialog).
- **static-pages** — privacy.html, terms.html, icon.svg return 200.
- **mobile** — the es and ph routes again at 375×812 (touch; on chromium also `isMobile`), with the same checks
  plus page width per tab, the tab row and small tap targets.

## Not covered

- The passport photo scan (MRZ from a camera/photo, `lib/scan.js`) — needs an image of a passport.
- 例で試す, the status buttons (未着手/進行中/完了), the embassy e-mail builder and the police prefecture picker are
  not exercised beyond being rendered.
- Whether the filled PDFs are *correct* field by field (only that the name lands); the unit tests in `test/`
  check the blueprints.
- Minor routes (under 18), the expired/no-passport paths, Spain ≤ 6 months (no TIE) and Hungary with own funds
  are not separate runs; change `DATA` / `NEED_PASSPORT` to try them.
- The 90-day idle wipe.
