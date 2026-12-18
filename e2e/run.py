"""End-to-end test suite for Sello (https://sello.rinkufujiwara.com).

Drives the real site in Playwright (chromium / webkit / firefox): for each of the 20 study routes it starts a fresh
browser context, chooses session storage, picks the destination, answers every A2UI question card with test data,
fills every paper from the overview ("Sello で記入する"), downloads every PDF (card button and side panel), checks the
PDFs with pypdf, visits every tab, reads the check tab, loads the explainer videos, and records console errors, failed
requests, uncaught exceptions, alerts, cards that could not be answered and the time taken.

Extra scenarios: encrypted export and import, the reset ("この端末から全部消す"), passphrase mode (lock, reload, unlock),
the mobile viewport 375x812, and the explainer video (HTTP status, metadata, playback).

Usage:
  py -3 e2e/run.py                               # chromium, all 20 routes + extras, against the live site
  py -3 e2e/run.py --browser webkit --routes es,us,kr,ph
  py -3 e2e/run.py --browser all --routes es     # chromium + webkit + firefox
  py -3 e2e/run.py --base http://127.0.0.1:8851  # a local `npm run dev`
  py -3 e2e/run.py --report-only                 # rebuild REPORT.md from the results-*.json files
Writes e2e/results-<browser>.json, e2e/REPORT.md and the downloaded files under e2e/artifacts/<browser>/.
"""
from __future__ import annotations

import argparse
import datetime as dt
import io
import json
import os
import re
import sys
import time
import hashlib
import traceback
import urllib.request
from pathlib import Path

from playwright.sync_api import sync_playwright, Page, BrowserContext, TimeoutError as PWTimeout

try:
    from pypdf import PdfReader
except ImportError:  # pragma: no cover
    PdfReader = None

HERE = Path(__file__).resolve().parent
ROUTES = ['es', 'us', 'ca', 'uk', 'au', 'ie', 'de', 'fr', 'hu', 'at', 'ch', 'se', 'fi', 'sg', 'cn', 'hk', 'tw', 'kr', 'th', 'ph']
COUNTRY_JA = {
    'es': 'スペイン', 'us': 'アメリカ', 'ca': 'カナダ', 'uk': 'イギリス', 'ie': 'アイルランド', 'au': 'オーストラリア',
    'de': 'ドイツ', 'fr': 'フランス', 'hu': 'ハンガリー', 'at': 'オーストリア', 'ch': 'スイス', 'se': 'スウェーデン', 'fi': 'フィンランド',
    'sg': 'シンガポール', 'cn': '中国', 'hk': '香港', 'tw': '台湾', 'kr': '韓国', 'th': 'タイ', 'ph': 'フィリピン',
}
# routes that also prepare the Japanese passport application (c_need_passport = yes), so that paper is tested too
NEED_PASSPORT = {'es', 'us', 'kr'}
PASS = 'sello-e2e-passphrase-01'
FORM_IDS = ['es-visado-nacional', 'es-tie-ex17', 'hu-visa-application', 'hu-visa-appendix', 'kr-visa-application',
            'at-residence-permit', 'ph-visa-application']
BLANKS_DIR = HERE / '.blanks'
# A blank comes from pdf_url (the PDF itself) or source_url when that is the PDF. Hungary and Korea publish theirs only
# behind links on a page that change: put the official PDF in e2e/.blanks/<id>.pdf by hand once (its sha256 is checked).
BLANKS: dict = {'mode': 'legacy', 'by_title': {}, 'files': {}, 'source': {}}


def _get(url: str, timeout: int = 60) -> bytes:
    req = urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0 (sello-e2e)'})
    with urllib.request.urlopen(req, timeout=timeout) as r:
        return r.read()


def prepare_blanks(base: str):
    """Static build: each official form's blueprint is /forms/<id>.json with source_url and sha256. Fetch every blank
    PDF once (pdf_url, else source_url), check its sha256 and cache it under e2e/.blanks/."""
    try:
        json.loads(_get(f'{base}/forms/{FORM_IDS[0]}.json'))
    except Exception:
        BLANKS['mode'] = 'legacy'  # the site still fills forms server-side (/api/forms): no dialog
        return
    BLANKS['mode'] = 'dialog'
    BLANKS_DIR.mkdir(exist_ok=True)
    for fid in FORM_IDS:
        bp = json.loads(_get(f'{base}/forms/{fid}.json'))
        BLANKS['by_title'][bp['title']] = fid
        path = BLANKS_DIR / f'{fid}.pdf'
        if path.exists() and hashlib.sha256(path.read_bytes()).hexdigest() == bp['sha256']:
            BLANKS['files'][fid] = path; BLANKS['source'].setdefault(fid, 'cache'); continue
        for src in (bp.get('pdf_url'), bp.get('source_url')):
            try:
                data = _get(src)
            except Exception as e:
                BLANKS['source'][fid + ' ' + str(src)[:60]] = f'error {e}'[:120]; continue
            if data.startswith(b'%PDF') and hashlib.sha256(data).hexdigest() == bp['sha256']:
                path.write_bytes(data); BLANKS['files'][fid] = path; BLANKS['source'][fid] = src; break
            BLANKS['source'][fid + ' ' + str(src)[:60]] = 'not the PDF Sello expects (HTML page or another edition)'

# ------------------------------------------------------------------ test data (a made-up student)
DATA = {
    'c_kind': 'exchange', 'c_age': 'adult', 'c_passport': 'valid', 'c_stay_months': '10', 'c_parent_account': 'parent', 'c_consulate': 'tokyo',
    'surname_kanji': '山田', 'given_kanji': '太郎', 'surname_kana': 'ヤマダ', 'given_kana': 'タロウ',
    'surname_roman': 'YAMADA', 'given_roman': 'TARO', 'surname_birth': '',
    'birth_date': '2000-01-01', 'sex': 'M', 'birth_city': 'TOKYO', 'marital': 'S', 'education': 'secondary',
    'father_name': 'ICHIRO', 'mother_name': 'HANAKO', 'mother_surname_birth': 'SUZUKI', 'mother_given_birth': 'HANAKO',
    'honseki_pref': '東京都', 'postal_jp': '160-0023', 'address_jp': '東京都新宿区西新宿2-8-1',
    'address_jp_roman': '2-8-1 NISHISHINJUKU, SHINJUKU-KU, TOKYO', 'phone': '090-1234-5678',
    'home_city': 'SHINJUKU-KU, TOKYO', 'home_street': '2-8-1 NISHISHINJUKU', 'multi_nat': 'no', 'children': 'no',
    'at_insurance': 'OEGK STUDENT INSURANCE', 'honseki': 'TOKYO', 'father_full': 'YAMADA ICHIRO', 'mother_full': 'YAMADA HANAKO',
    'email': 'taro.yamada@example.com', 'occupation': 'student', 'school_jp': 'NIHON UNIVERSITY',
    'emg_name': '山田花子', 'emg_relation': '母', 'emg_address': '東京都新宿区西新宿2-8-1', 'emg_name_roman': 'YAMADA HANAKO',
    'emg_rel_en': 'MOTHER', 'emg_phone': '090-8765-4321',
    'pp_number': 'TZ1234567', 'pp_issue': '2025-01-15', 'pp_expiry': '2035-01-15', 'pp_place': 'TOKYO',
    'school_jp_address': '1-8-14 KUDANMINAMI, CHIYODA-KU, TOKYO', 'school_jp_phone': '03-5275-8110',
    'pp_unreceived': 'no', 'pp_penalty': 'no',
    'guardian_name': 'YAMADA ICHIRO', 'guardian2_name': 'YAMADA HANAKO',
    'school_abroad': 'TEST UNIVERSITY', 'school_abroad_address': '1 UNIVERSITY AVENUE, TEST CITY', 'host_level': 'ug',
    'prev_school': 'TOKYO METROPOLITAN TEST HIGH SCHOOL', 'prev_school_address': '1-1 TEST, SHINJUKU-KU, TOKYO',
    'lang2': 'ENGLISH', 'lang2_level': 'B2', 'course_start': '2027-09-13', 'course_end': '2028-06-30', 'entry_date': '2027-09-01',
    'entry_point': 'BUDAPEST AIRPORT', 'transport': 'air', 'have_ticket': 'yes',
    'addr_abroad': 'CALLE MAYOR 1, 2o A', 'es_city': 'MADRID', 'es_zip': '28013', 'es_province': 'MADRID',
    'hu_zip': '1093', 'hu_city': 'BUDAPEST', 'hu_street': 'FOVAM', 'hu_street_type': 'TER', 'hu_no': '8', 'hu_floor': '2', 'hu_door': '5',
    'housing_title': 'tenant', 'nie': 'Y1234567X',
    'funds': '30000', 'insurance': 'yes', 'hu_funds': '12000', 'means_self': 'yes', 'means_family': 'yes',
    'at_zip': '1010', 'at_street': 'UNIVERSITAETSRING 1/3', 'at_city': 'WIEN', 'at_funds': '15000', 'at_funds_source': 'SAVINGS',
    'at_funds_own': 'yes', 'at_liability': 'no', 'at_rent': '500',
    'ph_port': 'MANILA (NAIA)', 'ph_address': '1 TEST STREET, MANILA', 'kr_address': '50 YONSEI-RO, SEODAEMUN-GU, SEOUL',
    'kr_phone': '02-1234-5678', 'kr_cost_usd': '15000', 'kr_payer': 'family', 'family_name': 'YAMADA ICHIRO', 'family_rel': 'FATHER',
    'guarantor_pp': 'TZ7654321', 'guarantor_address': '2-8-1 NISHISHINJUKU, SHINJUKU-KU, TOKYO', 'guarantor_phone': '090-1111-2222',
    'scholarship': 'no', 'kr_visited': 'no', 'abroad_5y': 'no', 'kr_family': 'no', 'kr_with_family': 'no', 'kr_invite': 'school',
    'ph_visited': 'no', 'ph_refused': 'no', 'decl_crime': 'no', 'decl_expelled': 'no', 'schengen_permit': 'no',
    'permit_refused': 'no', 'decl_disease': 'no',
}
# strings that must never leave the browser (checked in every request body and URL)
PII = ['YAMADA', 'TZ1234567', '山田', 'ヤマダ', '090-1234-5678', 'taro.yamada', '西新宿', '2000-01-01', 'NISHISHINJUKU']


NO_VT = {'on': False}


def new_ctx(browser, **opts):
    """A new context; with --no-view-transitions the View Transitions API is hidden, so the app takes its plain path
    (the same one it takes under prefers-reduced-motion). Used for WebKit, whose renderer crashes in the transitions."""
    ctx = browser.new_context(**opts)
    if NO_VT['on']:
        ctx.add_init_script('Object.defineProperty(Document.prototype, "startViewTransition", {value: undefined, configurable: true});')
    return ctx


def now() -> str:
    return dt.datetime.now().isoformat(timespec='seconds')


# ------------------------------------------------------------------ a recorder attached to each page
class Recorder:
    def __init__(self, base: str):
        self.base = base
        self.console_errors: list[str] = []
        self.cf_injected: list[str] = []
        self.console_warnings: list[str] = []
        self.page_errors: list[str] = []
        self.failed_requests: list[dict] = []
        self.bad_responses: list[dict] = []
        self.dialogs: list[str] = []
        self.pii_leaks: list[dict] = []
        self.api_calls = 0

    def attach(self, page: Page, auto_accept: bool = True):
        page.on('console', self._console)
        page.on('pageerror', lambda e: self.page_errors.append(str(e)[:500]))
        page.on('requestfailed', self._failed)
        page.on('response', self._response)
        page.on('request', self._request)
        if auto_accept:
            page.on('dialog', self._dialog)

    def _console(self, msg):
        t = msg.type
        text = msg.text[:500]
        if t == 'error':
            # Cloudflare's edge sometimes adds its own scripts (Web Analytics beacon, e-mail decoder under /cdn-cgi/)
            # and a sampled Report-Only policy (script monitor). Sello's CSP refusing them is the intended result, so
            # they are kept apart (log.cf_injected) and do not fail the run; anything else still does.
            if (text.startswith('[Report Only]') or 'static.cloudflareinsights.com' in text or '/cdn-cgi/' in text) \
                    and 'Refused to' in text:
                self.cf_injected.append(text)
            else:
                self.console_errors.append(text)
        elif t == 'warning':
            self.console_warnings.append(text)

    def _failed(self, req):
        f = req.failure or ''
        if req.url.startswith('blob:') or req.url.startswith('data:'):
            return
        self.failed_requests.append({'url': req.url[:200], 'method': req.method, 'failure': str(f)[:200], 'type': req.resource_type})

    def _response(self, res):
        if res.status >= 400:
            self.bad_responses.append({'url': res.url[:200], 'status': res.status})

    def _request(self, req):
        if '/api/next' in req.url:
            self.api_calls += 1
        body = ''
        try:
            body = req.post_data or ''
        except Exception:
            body = ''
        blob = req.url + ' ' + body
        for p in PII:
            if p in blob:
                self.pii_leaks.append({'url': req.url[:200], 'found': p})

    def _dialog(self, d):
        self.dialogs.append(f'{d.type}: {d.message[:200]}')
        try:
            d.accept()
        except Exception:
            pass

    def real_failures(self):
        # an aborted media preload or a navigation-cancelled fetch is not a failure of the app
        return [f for f in self.failed_requests if not ('ERR_ABORTED' in f['failure'] or 'NS_BINDING_ABORTED' in f['failure']
                                                         or 'cancelled' in f['failure'].lower() or f['type'] == 'media')]

    def dump(self):
        return {
            'console_errors': self.console_errors, 'cf_injected': self.cf_injected[:20], 'console_warnings': self.console_warnings[:20], 'page_errors': self.page_errors,
            'failed_requests': self.failed_requests, 'bad_responses': self.bad_responses, 'dialogs': self.dialogs,
            'pii_leaks': self.pii_leaks, 'api_next_calls': self.api_calls,
        }


# ------------------------------------------------------------------ helpers on the page
def start_session(page: Page, base: str):
    page.goto(base + '/', wait_until='domcontentloaded')
    page.wait_for_selector('dialog.gate[open]', timeout=20000)
    page.get_by_role('button', name=re.compile('保存しない')).click()
    page.wait_for_selector('dialog.gate', state='detached', timeout=10000)
    wait_card(page)


def card_sig(page: Page) -> str:
    try:
        return page.eval_on_selector('#card', 'e => e.innerText')
    except Exception:
        return ''


def wait_card(page: Page, before: str | None = None, timeout: float = 25.0):
    """Wait until the card shows something other than `before` and is not 'thinking'."""
    end = time.time() + timeout
    while time.time() < end:
        s = card_sig(page)
        thinking = page.query_selector('#card .thinking') is not None
        if s and not thinking and (before is None or s != before):
            page.wait_for_timeout(150)
            return True
        if before is not None and page.query_selector('#card .a-miss'):
            return True
        page.wait_for_timeout(120)
    return False


def card_fields(page: Page) -> list[dict]:
    return page.eval_on_selector_all('#card .a-field', '''ws => ws.map(w => {
      const id = w.dataset.field || '';
      const combo = w.querySelector('input[role=combobox]');
      const choices = [...w.querySelectorAll('.choices button')].map(b => b.dataset.value);
      const inp = w.querySelector('input');
      const kind = combo ? 'combo' : choices.length ? (w.querySelector('[role=group]') ? 'multi' : 'choice')
                 : inp && inp.type === 'date' ? 'date' : inp && inp.type === 'number' ? 'number' : inp ? 'text' : 'unknown';
      return { id, kind, options: choices, value: inp ? inp.value : '', label: (w.querySelector('.lbl') || {}).textContent || '' };
    })''')


def card_title(page: Page) -> str:
    t = page.query_selector('#card .a-title')
    return t.inner_text() if t else ''


FALLBACK = {'date': '2027-09-01', 'number': '1000', 'text': 'TEST'}


def fill_field(page: Page, f: dict, route: str, log: list) -> bool:
    """Put a value into one field. Returns False when no value could be given."""
    fid, kind = f['id'], f['kind']
    sel = f'#card .a-field[data-field="{fid}"]'
    if fid == 'c_country':
        want = route
    elif fid == 'c_need_passport':
        want = 'yes' if route in NEED_PASSPORT else 'no'
    elif fid in DATA:
        want = DATA[fid]
    else:
        want = None
    if kind == 'combo':
        label = COUNTRY_JA.get(want, '') if fid == 'c_country' else ''
        inp = page.locator(f'{sel} input[role=combobox]')
        inp.click()
        if label:
            inp.fill(label)
            page.wait_for_timeout(100)
            opt = page.locator(f'{sel} li[role=option]', has_text=re.compile('^' + re.escape(label) + '$'))
            if opt.count():
                opt.first.dispatch_event('mousedown')
            else:
                inp.press('Enter')
        else:
            log.append(f'{fid}: no test value for dropdown, picked the first option')
            page.locator(f'{sel} li[role=option]').first.dispatch_event('mousedown')
        return True
    if kind in ('choice', 'multi'):
        if want is None or want not in f['options']:
            log.append(f'{fid}: test value {want!r} not among options {f["options"]}, picked the first')
            want = f['options'][0] if f['options'] else None
        if want is None:
            return False
        page.locator(f'{sel} .choices button[data-value="{want}"]').click()
        return True
    if kind in ('date', 'number', 'text'):
        if want is None:
            log.append(f'{fid}: no test value, used a fallback ({kind})')
            want = FALLBACK[kind]
        if want == '':
            return True  # optional, left empty on purpose
        page.locator(f'{sel} input').first.fill(str(want))
        return True
    log.append(f'{fid}: unknown field kind {kind}')
    return False


END_TITLES = re.compile('準備ができました|質問はここまでです|の質問は終わりです')


def answer_cards(page: Page, route: str, res: dict, max_cards: int = 60) -> str:
    """Answer cards until an end card. Returns the end card's title."""
    seen: dict[str, int] = {}
    for _ in range(max_cards):
        wait_card(page)
        title = card_title(page)
        if END_TITLES.search(title):
            return title
        if page.query_selector('#card .a-field') is None:
            # e.g. "つながりませんでした" with a retry button
            txt = card_sig(page)
            res['issues'].append({'kind': 'card-without-fields', 'detail': txt[:200]})
            retry = page.get_by_role('button', name='もう一度')
            if retry.count():
                retry.first.click(); continue
            return title
        fields = card_fields(page)
        key = ','.join(f['id'] for f in fields)
        seen[key] = seen.get(key, 0) + 1
        res['cards'].append({'title': title, 'fields': [f['id'] for f in fields]})
        if seen[key] > 2:
            res['issues'].append({'kind': 'card-repeats', 'detail': f'card {key} shown {seen[key]} times; using あとで書く'})
            later(page, res, fields, 'repeat')
            continue
        for f in fields:
            try:
                fill_field(page, f, route, res['fallbacks'])
            except Exception as e:
                res['issues'].append({'kind': 'fill-error', 'detail': f'{f["id"]}: {e}'[:300]})
        before = card_sig(page)
        page.locator('#card .a-row button:not(.ghost)').last.click()
        wait_card(page, before)
        miss = page.query_selector('#card .a-miss')
        if miss and miss.is_visible() and card_sig(page) and key == ','.join(x['id'] for x in card_fields(page)):
            bad = page.eval_on_selector_all('#card .a-field.bad', 'ws => ws.map(w => w.dataset.field)')
            res['issues'].append({'kind': 'validation', 'detail': f'{title}: {miss.inner_text()[:120]} bad={bad}'})
            later(page, res, fields, 'validation')
    res['issues'].append({'kind': 'too-many-cards', 'detail': f'stopped after {max_cards} cards'})
    return card_title(page)


def later(page: Page, res: dict, fields: list, why: str):
    b = page.locator('#card button', has_text=re.compile('あとで(書く|決める)'))
    if b.count():
        before = card_sig(page)
        b.first.click(); wait_card(page, before)
        res['unanswered'].append({'fields': [f['id'] for f in fields], 'why': why})
    else:
        res['unanswered'].append({'fields': [f['id'] for f in fields], 'why': why + ' (no あとで書く button)'})
        raise RuntimeError(f'card {[f["id"] for f in fields]} cannot be answered and has no あとで書く')


def tab(page: Page, name: str):
    if name == 'ask':  # no visible tab: the questions open from the overview
        page.evaluate("document.querySelector('.tabs [data-tab=ask]').click()")
    else:
        page.locator(f'.tabs [data-tab="{name}"]').click()
    page.wait_for_selector(f'[data-panel="{name}"]:not([hidden])', timeout=8000)
    page.wait_for_timeout(250)


# ------------------------------------------------------------------ PDFs
def verify_pdf(path: Path, expect: list[str]) -> dict:
    out = {'file': str(path.relative_to(HERE)), 'bytes': path.stat().st_size, 'ok': False}
    data = path.read_bytes()
    if not data:
        out['error'] = 'empty file'; return out
    if not data.startswith(b'%PDF'):
        out['error'] = 'not a PDF (header ' + repr(data[:8]) + ')'; return out
    try:
        r = PdfReader(io.BytesIO(data))
        out['pages'] = len(r.pages)
        text = ''
        for p in r.pages:
            try:
                text += (p.extract_text() or '') + '\n'
            except Exception as e:
                out.setdefault('text_errors', []).append(str(e)[:100])
        fields = {}
        try:
            fields = r.get_fields() or {}
        except Exception as e:
            out['field_error'] = str(e)[:150]
        vals = []
        for k, v in fields.items():
            val = v.get('/V') if isinstance(v, dict) else None
            if val not in (None, '', '/Off'):
                vals.append(str(val))
        out['acro_fields'] = len(fields)
        out['acro_filled'] = len(vals)
        hay = text + '\n' + '\n'.join(vals)
        out['found'] = {e: (e in hay) for e in expect}
        out['unfilled_marks'] = text.count('（未記入）')
        out['text_chars'] = len(text)
        out['ok'] = all(out['found'].values())
        if not out['ok']:
            out['error'] = 'expected text not found: ' + ', '.join(k for k, v in out['found'].items() if not v)
            out['text_sample'] = text[:300]
    except Exception as e:
        out['error'] = f'pypdf could not open: {e}'[:300]
    return out


def download_from(page: Page, click, folder: Path, res: dict, label: str, expect: list[str]):
    folder.mkdir(parents=True, exist_ok=True)
    t0 = time.time()
    try:
        with page.expect_download(timeout=90000) as dl:
            click()
            handle_blanks(page, res, label)
        d = dl.value
        name = d.suggested_filename or f'{label}.pdf'
        p = folder / f'{label}__{name}'
        d.save_as(p)
        info = verify_pdf(p, expect)
        info.update({'label': label, 'suggested': name, 'seconds': round(time.time() - t0, 1)})
    except Exception as e:
        info = {'label': label, 'ok': False, 'error': f'no download: {e}'[:300], 'seconds': round(time.time() - t0, 1)}
    res['pdfs'].append(info)
    return info


def handle_blanks(page: Page, res: dict, label: str, choose: str = '記入する'):
    """If the official-form dialog opens, give it the cached blanks (first a wrong file once per route) and press 記入する."""
    dlg = page.locator('dialog.blanks[open]')
    try:
        dlg.wait_for(timeout=4000)
    except PWTimeout:
        return False
    rows = dlg.locator('li')
    info = {'label': label, 'forms': []}
    # CI has no copy of the blanks that sit behind changing links (Hungary, Korea): with E2E_SHEET_IF_NO_BLANK=1 those
    # papers are made as the answer sheet instead, and the run notes it (the official fill is tested where the blank is)
    if choose == '記入する' and os.environ.get('E2E_SHEET_IF_NO_BLANK'):
        titles = [rows.nth(i).locator('b').first.inner_text().strip() for i in range(rows.count())]
        missing = [t for t in titles if BLANKS['by_title'].get(t) not in BLANKS['files']]
        if missing:
            res.setdefault('notes', []).append(f'{label}: no blank on this machine for {missing}; made the answer sheet')
            choose = '回答シートにする'
    for i in range(rows.count()):
        row = rows.nth(i)
        title = row.locator('b').first.inner_text().strip()
        fid = BLANKS['by_title'].get(title)
        info['forms'].append(fid or title)
        inp = row.locator('input[type=file]')
        if choose != '記入する':
            continue
        if not res.get('_wrong_tried'):
            res['_wrong_tried'] = True
            wrong = HERE / '.blanks' / '_not-the-form.pdf'
            wrong.parent.mkdir(exist_ok=True)
            wrong.write_bytes(b'%PDF-1.4\n% not the official form\n%%EOF\n')
            inp.set_input_files(str(wrong))
            try:
                row.get_by_text(re.compile('違います')).wait_for(timeout=5000)
                info['wrong_file_refused'] = True
            except PWTimeout:
                info['wrong_file_refused'] = False
                res['issues'].append({'kind': 'blank-wrong-file-accepted', 'detail': f'{title}: a PDF with another sha256 was not refused'})
        if not fid or fid not in BLANKS['files']:
            res['issues'].append({'kind': 'blank-missing', 'detail': f'no cached blank for "{title}" ({BLANKS["source"]})'[:300]})
            continue
        inp.set_input_files(str(BLANKS['files'][fid]))
        try:
            row.get_by_text(re.compile('確かめました')).wait_for(timeout=10000)
        except PWTimeout:
            res['issues'].append({'kind': 'blank-not-accepted', 'detail': f'{title}: the official blank (sha256 ok) was not accepted: ' + row.inner_text()[:150]})
    btn = dlg.get_by_role('button', name=choose)
    if choose == '記入する' and not btn.is_enabled():
        res['issues'].append({'kind': 'blank-fill-disabled', 'detail': f'{label}: 記入する stays disabled'})
        dlg.get_by_role('button', name='閉じる').click()
    else:
        btn.click()
    res.setdefault('blank_dialogs', []).append(info)
    return True


def expect_for(filename: str) -> list[str]:
    # every paper carries the applicant's romanised name (the passport application carries both scripts)
    return ['YAMADA', 'TARO']


# ------------------------------------------------------------------ video
def check_videos(page: Page, ctx: BrowserContext, base: str, res: dict, play: bool = False):
    tab(page, 'route')
    srcs = page.eval_on_selector_all('[data-panel="route"] details.howto video', 'vs => vs.map(v => v.getAttribute("src"))')
    for i, src in enumerate(srcs):
        info = {'src': src}
        try:
            r = ctx.request.get(base + src, headers={'Range': 'bytes=0-1023'})
            info['http'] = r.status
            info['type'] = r.headers.get('content-type', '')
        except Exception as e:
            info['http_error'] = str(e)[:200]
        try:
            page.locator('[data-panel="route"] details.howto summary').nth(i).click()
            meta = page.evaluate('''async ([i, play]) => {
              const v = document.querySelectorAll('[data-panel="route"] details.howto video')[i];
              v.muted = true; v.preload = 'metadata';
              if (v.readyState < 1) { v.load(); await new Promise((ok, no) => { const t = setTimeout(() => no(new Error('timeout ' + (v.error ? v.error.code : ''))), 20000);
                v.addEventListener('loadedmetadata', () => { clearTimeout(t); ok(); }, { once: true });
                v.addEventListener('error', () => { clearTimeout(t); no(new Error('media error ' + (v.error && v.error.code))); }, { once: true }); }); }
              const out = { duration: v.duration, w: v.videoWidth, h: v.videoHeight, readyState: v.readyState };
              if (play) { try { await v.play(); await new Promise(r => setTimeout(r, 1500)); out.played = v.currentTime; v.pause(); } catch (e) { out.playError = String(e); } }
              return out; }''', [i, play])
            info.update(meta)
            info['ok'] = info.get('http') in (200, 206) and (meta.get('duration') or 0) > 0 and (not play or (meta.get('played') or 0) > 0)
        except Exception as e:
            info['ok'] = False
            info['error'] = str(e)[:200]
        res['videos'].append(info)


# ------------------------------------------------------------------ one route
def run_route(browser, base: str, bname: str, route: str, mobile: bool = False) -> dict:
    label = route + ('-mobile' if mobile else '')
    res = {'route': route, 'browser': bname, 'mobile': mobile, 'started': now(), 'cards': [], 'fallbacks': [], 'unanswered': [],
           'pdfs': [], 'tabs': {}, 'check': {}, 'videos': [], 'issues': [], 'docs': []}
    t0 = time.time()
    opts = {'accept_downloads': True, 'locale': 'ja-JP', 'timezone_id': 'Asia/Tokyo'}
    if mobile:
        opts.update({'viewport': {'width': 375, 'height': 812}, 'has_touch': True})
        if bname == 'chromium':
            opts.update({'is_mobile': True, 'device_scale_factor': 3})
    else:
        opts['viewport'] = {'width': 1280, 'height': 900}
    ctx = new_ctx(browser, **opts)
    page = ctx.new_page()
    page.set_default_timeout(20000)
    rec = Recorder(base); rec.attach(page)
    folder = HERE / 'artifacts' / bname / label
    try:
        start_session(page, base)
        end = answer_cards(page, route, res)
        res['first_end'] = end
        # the papers, from the overview
        tab(page, 'plan')
        tasks = page.eval_on_selector_all('details.task', '''ds => ds.filter(d => [...d.querySelectorAll('button')].some(b => b.textContent.includes('Sello で記入する'))).map(d => d.dataset.task)''')
        res['tasks_with_paper'] = tasks
        if not tasks:
            res['issues'].append({'kind': 'no-paper-task', 'detail': 'no task with "Sello で記入する" in 全体図'})
        for tid in tasks:
            tab(page, 'plan')
            d = page.locator(f'details.task[data-task="{tid}"]')
            if not d.evaluate('d => d.open'):
                d.locator('summary').click()
            before = card_sig(page)
            d.get_by_role('button', name='Sello で記入する').click()
            page.wait_for_selector('[data-panel="ask"]:not([hidden])', timeout=8000)
            wait_card(page, before)
            end = answer_cards(page, route, res)
            if 'の質問は終わりです' not in end:
                res['issues'].append({'kind': 'paper-not-finished', 'detail': f'{tid}: last card "{end}"'})
                continue
            download_from(page, lambda: page.get_by_role('button', name='PDF をダウンロード').click(), folder, res, f'card-{tid}', expect_for(tid))
            page.get_by_role('button', name='全体図に戻る').click()
            page.wait_for_timeout(300)
        # the side panel: every paper offered
        docs = page.eval_on_selector_all('#docs .doc', 'ds => ds.map(d => ({ name: d.querySelector(".doc-head b").textContent, prog: d.querySelector(".doc-head .sub").textContent, st: (d.querySelector(".st") || {}).textContent }))')
        res['docs'] = docs
        for i, dd in enumerate(docs):
            btn = page.locator('#docs .doc').nth(i).get_by_role('button', name='PDF')
            download_from(page, lambda b=btn: b.click(), folder, res, f'panel-{i}', expect_for(dd['name']))
            prog = dd['prog'].split('/')
            if len(prog) == 2 and prog[0].strip() != prog[1].strip():
                res['issues'].append({'kind': 'doc-progress-incomplete', 'detail': f'{dd["name"]}: {dd["prog"]} after answering every card'})
        # every tab
        for name in ['home', 'plan', 'ask', 'route', 'check', 'list']:
            try:
                tab(page, name)
                info = page.evaluate('''n => { const p = document.querySelector(`[data-panel="${n}"]`); const de = document.documentElement;
                  return { chars: p.innerText.trim().length, overflowX: de.scrollWidth > de.clientWidth + 1, scrollWidth: de.scrollWidth, clientWidth: de.clientWidth }; }''', name)
                res['tabs'][name] = info
                if info['chars'] < 10:
                    res['issues'].append({'kind': 'empty-tab', 'detail': f'{name} shows {info["chars"]} chars'})
                if info['overflowX']:
                    res['issues'].append({'kind': 'horizontal-overflow', 'detail': f'tab {name}: page {info["scrollWidth"]}px wide in a {info["clientWidth"]}px viewport'})
            except Exception as e:
                res['tabs'][name] = {'error': str(e)[:200]}
                res['issues'].append({'kind': 'tab-error', 'detail': f'{name}: {e}'[:200]})
        # the check
        tab(page, 'check')
        res['check'] = page.evaluate('''() => ({ lead: (document.querySelector('#findings .lead-inline') || {}).textContent || '',
          error: [...document.querySelectorAll('#findings .finding.bad p')].map(p => p.textContent),
          warn: [...document.querySelectorAll('#findings .finding.warn p')].map(p => p.textContent),
          info: document.querySelectorAll('#findings .finding.info').length })''')
        # every relevant question was answered with test data, so "未回答" in the check means a question no card asked
        for msg in res['check']['error']:
            if msg.startswith('未回答'):
                res['issues'].append({'kind': 'never-asked', 'detail': f'check says "{msg}" although every card was answered (no card asked it)'})
            else:
                res['issues'].append({'kind': 'check-rejects-test-data', 'detail': f'check flags valid test data: "{msg}"'})
        # answers list shows the name
        tab(page, 'list')
        if 'YAMADA' not in page.inner_text('[data-panel="list"]'):
            res['issues'].append({'kind': 'answers-missing-name', 'detail': '答えの一覧 does not show YAMADA'})
        skipped = page.eval_on_selector_all('#answers .arow', 'rs => rs.filter(r => /あとで(書く|決める)|未回答/.test(r.querySelector(".v").textContent)).map(r => r.querySelector(".k").textContent + " = " + r.querySelector(".v").textContent)')
        res['answers_skipped_or_empty'] = skipped
        # videos (HTTP + metadata)
        check_videos(page, ctx, base, res, play=False)
        if mobile:
            res['mobile_checks'] = mobile_checks(page)
    except Exception as e:
        res['issues'].append({'kind': 'exception', 'detail': f'{type(e).__name__}: {e}'[:600], 'trace': traceback.format_exc()[-1500:]})
        try:
            folder.mkdir(parents=True, exist_ok=True)
            page.screenshot(path=str(folder / 'failure.png'), full_page=True)
            res['screenshot'] = str((folder / 'failure.png').relative_to(HERE))
        except Exception:
            pass
    res['seconds'] = round(time.time() - t0, 1)
    res['log'] = rec.dump()
    ctx.close()
    res['pass'] = verdict(res)
    return res


def mobile_checks(page: Page) -> dict:
    out = {}
    out['tabs_row'] = page.evaluate('''() => { const r = document.querySelector('.tabs'); return { scrollWidth: r.scrollWidth, clientWidth: r.clientWidth }; }''')
    out['small_tap_targets'] = page.evaluate('''() => [...document.querySelectorAll('button, a, summary')].filter(b => b.offsetParent)
       .map(b => { const r = b.getBoundingClientRect(); return { t: (b.textContent || '').trim().slice(0, 20), w: Math.round(r.width), h: Math.round(r.height) }; })
       .filter(x => x.h > 0 && x.h < 32 && x.t).slice(0, 15)''')
    return out


def verdict(res: dict) -> bool:
    log = res['log']
    bad = (log['page_errors'] or log['console_errors'] or [r for r in log['bad_responses']] or log['pii_leaks']
           or any(not p.get('ok') for p in res['pdfs']) or not res['pdfs']
           or [i for i in res['issues'] if i['kind'] not in ('horizontal-overflow',)]
           or any(not v.get('ok') for v in res['videos'])
           or [d for d in log['dialogs'] if 'PDF を作れません' in d])
    return not bad


# ------------------------------------------------------------------ extra scenarios
def extra_export_import_reset(browser, base: str, bname: str) -> dict:
    res = {'name': 'export-import-reset', 'browser': bname, 'steps': [], 'issues': []}
    t0 = time.time()
    folder = HERE / 'artifacts' / bname / 'extras'
    folder.mkdir(parents=True, exist_ok=True)
    ctx = new_ctx(browser, accept_downloads=True, locale='ja-JP')
    page = ctx.new_page(); rec = Recorder(base); rec.attach(page)
    sub = {'cards': [], 'fallbacks': [], 'unanswered': [], 'issues': []}
    try:
        start_session(page, base)
        answer_cards(page, 'us', sub)
        # one paper's worth of answers so the file carries the name
        tab(page, 'plan')
        tid = page.eval_on_selector_all('details.task', 'ds => ds.filter(d => d.textContent.includes("Sello で記入する")).map(d => d.dataset.task)')[0]
        d = page.locator(f'details.task[data-task="{tid}"]'); d.locator('summary').click()
        d.get_by_role('button', name='Sello で記入する').click()
        answer_cards(page, 'us', sub)
        res['steps'].append('answered the US route')
        # export
        page.locator('details.menu summary').click()
        with page.expect_download(timeout=30000) as dl:
            page.get_by_role('button', name=re.compile('書き出す')).click()
            page.wait_for_selector('dialog.gate[open]')
            pw = page.locator('dialog.gate input[type=password]')
            pw.nth(0).fill(PASS); pw.nth(1).fill(PASS)
            page.locator('dialog.gate').get_by_role('button', name='OK').click()
        f = folder / 'sello-answers.sello.json'
        dl.value.save_as(f)
        raw = f.read_text(encoding='utf-8')
        box = json.loads(raw)
        res['export'] = {'bytes': len(raw), 'keys': sorted(box.keys()), 'iter': box.get('iter'), 'suggested': dl.value.suggested_filename}
        leaks = [p for p in PII if p in raw]
        if leaks:
            res['issues'].append({'kind': 'export-plaintext', 'detail': f'exported file contains {leaks}'})
        if not (box.get('app') == 'sello' and box.get('ct') and box.get('iv') and box.get('salt')):
            res['issues'].append({'kind': 'export-format', 'detail': f'unexpected keys {sorted(box.keys())}'})
        res['steps'].append('exported an encrypted file')
        # export a second time: the first passphrase is not kept, so a dialog must appear again
        # (session mode has no key) - just record whether it does
        # reset
        page.locator('details.menu summary').click() if not page.locator('details.menu').evaluate('d => d.open') else None
        page.get_by_role('button', name='この端末から全部消す').click()
        page.wait_for_selector('dialog.gate[open]', timeout=20000)
        store = page.evaluate('() => ({ ls: Object.keys(localStorage).filter(k => k.startsWith("sello")), ss: Object.keys(sessionStorage).filter(k => k.startsWith("sello")) })')
        res['after_reset_storage'] = store
        if store['ls'] or store['ss']:
            res['issues'].append({'kind': 'reset-left-data', 'detail': str(store)})
        if not any('全部消' in x or 'すべて消' in x for x in rec.dialogs):
            res['issues'].append({'kind': 'reset-no-confirm', 'detail': 'no confirm() before wiping'})
        page.get_by_role('button', name=re.compile('保存しない')).click()
        wait_card(page)
        if page.locator('#card .a-field[data-field="c_country"]').count() == 0:
            res['issues'].append({'kind': 'reset-not-fresh', 'detail': 'after reset the first card is not the country card: ' + card_title(page)})
        res['steps'].append('reset wiped the answers and showed the first-use dialog')
        # import with a wrong passphrase, then the right one (same tab, now empty)
        page.locator('#file-import').set_input_files(str(f))
        page.wait_for_selector('dialog.gate[open]')
        page.locator('dialog.gate input[type=password]').first.fill('wrong-passphrase')
        n_dialogs = len(rec.dialogs)
        page.locator('dialog.gate').get_by_role('button', name='OK').click()
        page.wait_for_timeout(4000)
        wrong = rec.dialogs[n_dialogs:]
        res['wrong_pass_message'] = wrong
        if not any('パスワードが違います' in x for x in wrong):
            res['issues'].append({'kind': 'import-wrong-pass', 'detail': f'no "パスワードが違います" alert, got {wrong}'})
        page.locator('#file-import').set_input_files(str(f))
        page.wait_for_selector('dialog.gate[open]')
        page.locator('dialog.gate input[type=password]').first.fill(PASS)
        page.locator('dialog.gate').get_by_role('button', name='OK').click()
        page.wait_for_selector('dialog.gate', state='detached', timeout=30000)
        page.wait_for_timeout(1500)
        tab(page, 'list')
        txt = page.inner_text('[data-panel="list"]')
        if 'YAMADA' not in txt or 'アメリカ' not in txt:
            res['issues'].append({'kind': 'import-lost-data', 'detail': '答えの一覧 after import: ' + txt[:200]})
        res['steps'].append('imported the file back (wrong passphrase refused, right one restored the answers)')
        # import a file that is not Sello's
        junk = folder / 'not-sello.json'; junk.write_text('{"hello": 1}', encoding='utf-8')
        n_dialogs = len(rec.dialogs)
        page.locator('#file-import').set_input_files(str(junk)); page.wait_for_timeout(1000)
        res['junk_import_message'] = rec.dialogs[n_dialogs:]
        if not any('Sello で書き出したファイルではない' in x for x in rec.dialogs[n_dialogs:]):
            res['issues'].append({'kind': 'import-junk', 'detail': f'no warning for a non-Sello file, got {rec.dialogs[n_dialogs:]}'})
    except Exception as e:
        res['issues'].append({'kind': 'exception', 'detail': f'{type(e).__name__}: {e}'[:600], 'trace': traceback.format_exc()[-1200:]})
        try: page.screenshot(path=str(folder / 'export-failure.png'), full_page=True)
        except Exception: pass
    res['log'] = rec.dump(); res['sub_issues'] = sub['issues']
    res['seconds'] = round(time.time() - t0, 1)
    ctx.close()
    res['pass'] = not res['issues'] and not res['log']['page_errors'] and not res['log']['console_errors'] and not res['log']['pii_leaks']
    return res


def extra_passphrase(browser, base: str, bname: str) -> dict:
    res = {'name': 'passphrase-mode', 'browser': bname, 'steps': [], 'issues': []}
    t0 = time.time()
    ctx = new_ctx(browser, locale='ja-JP')
    page = ctx.new_page(); rec = Recorder(base); rec.attach(page)
    folder = HERE / 'artifacts' / bname / 'extras'; folder.mkdir(parents=True, exist_ok=True)
    sub = {'cards': [], 'fallbacks': [], 'unanswered': [], 'issues': []}
    try:
        page.goto(base + '/')
        page.wait_for_selector('dialog.gate[open]')
        page.get_by_role('button', name=re.compile('パスワードをかけて')).click()
        pw = page.locator('dialog.gate input[type=password]')
        # too short is refused
        pw.nth(0).fill('short'); pw.nth(1).fill('short')
        page.get_by_role('button', name='保存を始める').click()
        page.wait_for_timeout(300)
        if '文字以上' not in page.inner_text('dialog.gate'):
            res['issues'].append({'kind': 'short-pass-accepted', 'detail': 'no "…文字以上" message for a 5-char passphrase'})
        pw.nth(0).fill(PASS); pw.nth(1).fill(PASS)
        page.get_by_role('button', name='保存を始める').click()
        page.wait_for_selector('dialog.gate', state='detached', timeout=30000)
        res['steps'].append('created a passphrase')
        wait_card(page)
        answer_cards(page, 'kr', sub)
        page.wait_for_timeout(3000)  # the encrypted save runs after each answer (PBKDF2 key already derived)
        stored = page.evaluate('() => ({ v3: localStorage.getItem("sello.v3"), v3s: sessionStorage.getItem("sello.v3s"), last: localStorage.getItem("sello.last") })')
        if not stored['v3']:
            res['issues'].append({'kind': 'locked-not-saved', 'detail': 'localStorage sello.v3 is empty after answering'})
        else:
            leaks = [p for p in PII + ['韓国', '"kr"'] if p in stored['v3']]
            if leaks:
                res['issues'].append({'kind': 'locked-plaintext', 'detail': f'sello.v3 contains {leaks}'})
        if stored['v3s']:
            res['issues'].append({'kind': 'locked-also-session', 'detail': 'sessionStorage copy exists in locked mode'})
        res['steps'].append('answered the start cards (Korea); localStorage holds ciphertext only')
        page.reload()
        page.wait_for_selector('dialog.gate[open]', timeout=20000)
        if '答えを開きます' not in page.inner_text('dialog.gate'):
            res['issues'].append({'kind': 'no-unlock-dialog', 'detail': page.inner_text('dialog.gate')[:200]})
        page.locator('dialog.gate input[type=password]').fill('wrong-passphrase-xx')
        page.get_by_role('button', name='開く').click()
        page.wait_for_function('() => /パスワードが違います/.test(document.querySelector("dialog.gate")?.innerText || "")', timeout=30000)
        res['steps'].append('reload asked for the passphrase; a wrong one was refused')
        page.locator('dialog.gate input[type=password]').fill(PASS)
        page.get_by_role('button', name='開く').click()
        page.wait_for_selector('dialog.gate', state='detached', timeout=30000)
        page.wait_for_timeout(1500)
        tab(page, 'list')
        txt = page.inner_text('[data-panel="list"]')
        if '韓国' not in txt:
            res['issues'].append({'kind': 'unlock-lost-data', 'detail': '答えの一覧 after unlock: ' + txt[:200]})
        res['steps'].append('the right passphrase restored the answers')
        # "保存のしかた": switch to session mode; the encrypted copy must go
        page.locator('details.menu summary').click()
        page.get_by_role('button', name='保存のしかた').click()
        page.wait_for_selector('dialog.gate[open]')
        page.get_by_role('button', name=re.compile('保存しない')).click()
        page.wait_for_timeout(800)
        st = page.evaluate('() => ({ v3: !!localStorage.getItem("sello.v3"), v3s: !!sessionStorage.getItem("sello.v3s") })')
        res['after_switch_to_session'] = st
        if st['v3']:  # the newer build keeps nothing at all in 保存しない mode (memory only), the older one uses sessionStorage
            res['issues'].append({'kind': 'mode-switch', 'detail': f'after switching to 保存しない: {st}'})
        res['steps'].append('switching to 保存しない removed the encrypted copy')
    except Exception as e:
        res['issues'].append({'kind': 'exception', 'detail': f'{type(e).__name__}: {e}'[:600], 'trace': traceback.format_exc()[-1200:]})
        try: page.screenshot(path=str(folder / 'passphrase-failure.png'), full_page=True)
        except Exception: pass
    res['log'] = rec.dump(); res['sub_issues'] = sub['issues']
    res['seconds'] = round(time.time() - t0, 1)
    ctx.close()
    res['pass'] = not res['issues'] and not res['log']['page_errors'] and not res['log']['console_errors']
    return res


def extra_video(browser, base: str, bname: str) -> dict:
    """The intro video on the home tab (before any answer) and a route video, played for a moment."""
    res = {'name': 'video', 'browser': bname, 'videos': [], 'issues': []}
    t0 = time.time()
    ctx = new_ctx(browser, locale='ja-JP')
    page = ctx.new_page(); rec = Recorder(base); rec.attach(page)
    sub = {'cards': [], 'fallbacks': [], 'unanswered': [], 'issues': []}
    try:
        start_session(page, base)
        tab(page, 'home')
        n = page.locator('[data-panel="home"] details.howto').count()
        if n:
            src = page.locator('[data-panel="home"] details.howto video').first.get_attribute('src')
            r = ctx.request.get(base + src, headers={'Range': 'bytes=0-1023'})
            page.locator('[data-panel="home"] details.howto summary').first.click()
            meta = page.evaluate('''async () => { const v = document.querySelector('[data-panel="home"] details.howto video'); v.muted = true;
              try { await v.play(); await new Promise(r => setTimeout(r, 2000)); } catch (e) { return { playError: String(e), err: v.error && v.error.code }; }
              const o = { duration: v.duration, played: v.currentTime, w: v.videoWidth, h: v.videoHeight }; v.pause(); return o; }''')
            info = {'where': 'home (intro)', 'src': src, 'http': r.status, 'type': r.headers.get('content-type', ''), **meta}
            info['ok'] = r.status in (200, 206) and (meta.get('played') or 0) > 0
            res['videos'].append(info)
        else:
            res['issues'].append({'kind': 'no-intro-video', 'detail': 'home tab has no video before answering'})
        tab(page, 'ask')
        answer_cards(page, 'us', sub)
        sub2 = {'videos': []}
        check_videos(page, ctx, base, sub2, play=True)
        for v in sub2['videos']:
            v['where'] = 'route tab (us)'
        res['videos'] += sub2['videos']
        for v in res['videos']:
            if not v.get('ok'):
                res['issues'].append({'kind': 'video', 'detail': json.dumps(v, ensure_ascii=False)[:300]})
    except Exception as e:
        res['issues'].append({'kind': 'exception', 'detail': f'{type(e).__name__}: {e}'[:600]})
    res['log'] = rec.dump(); res['seconds'] = round(time.time() - t0, 1)
    ctx.close()
    res['pass'] = not res['issues'] and not res['log']['page_errors']
    return res


def extra_sheet_and_leave(browser, base: str, bname: str) -> dict:
    """回答シートにする in the official-form dialog, then leaving the page in 保存しない mode (beforeunload)."""
    res = {'name': 'answer-sheet-and-leave', 'browser': bname, 'issues': [], 'pdfs': []}
    t0 = time.time()
    ctx = new_ctx(browser, accept_downloads=True, locale='ja-JP')
    page = ctx.new_page(); rec = Recorder(base); rec.attach(page)
    folder = HERE / 'artifacts' / bname / 'extras'
    sub = {'cards': [], 'fallbacks': [], 'unanswered': [], 'issues': []}
    try:
        start_session(page, base)
        answer_cards(page, 'kr', sub)
        if BLANKS['mode'] == 'dialog':
            btn = page.locator('#docs').get_by_role('button', name='PDF').last
            folder.mkdir(parents=True, exist_ok=True)
            with page.expect_download(timeout=60000) as dl:
                btn.click()
                if not handle_blanks(page, res, 'sheet-choice', choose='回答シートにする'):
                    res['issues'].append({'kind': 'no-blanks-dialog', 'detail': 'PDF on the Korean form opened no dialog'})
            f = folder / f'answer-sheet__{dl.value.suggested_filename}'; dl.value.save_as(f)
            info = verify_pdf(f, []); res['pdfs'].append(info)
            if not info.get('ok'):
                res['issues'].append({'kind': 'answer-sheet-pdf', 'detail': str(info.get('error'))})
        n = len(rec.dialogs)
        page.reload(wait_until='domcontentloaded')
        page.wait_for_timeout(1500)
        res['dialogs_on_reload'] = rec.dialogs[n:]
        res['beforeunload_asked'] = any(d.startswith('beforeunload') for d in rec.dialogs[n:])
    except Exception as e:
        res['issues'].append({'kind': 'exception', 'detail': f'{type(e).__name__}: {e}'[:600]})
    res['log'] = rec.dump(); res['seconds'] = round(time.time() - t0, 1)
    ctx.close()
    res['pass'] = not res['issues'] and not res['log']['page_errors'] and not res['log']['console_errors']
    return res


def extra_privacy_and_404(browser, base: str, bname: str) -> dict:
    res = {'name': 'static-pages', 'browser': bname, 'pages': [], 'issues': []}
    ctx = new_ctx(browser, locale='ja-JP')
    page = ctx.new_page(); rec = Recorder(base); rec.attach(page)
    for p in ['/privacy.html', '/terms.html', '/icon.svg']:
        r = page.goto(base + p)
        res['pages'].append({'path': p, 'status': r.status if r else None})
        if not r or r.status not in (200, 304):
            res['issues'].append({'kind': 'static', 'detail': f'{p} -> {r.status if r else None}'})
    res['log'] = rec.dump(); ctx.close()
    res['pass'] = not res['issues'] and not res['log']['page_errors'] and not res['log']['console_errors']
    return res


# ------------------------------------------------------------------ report
def write_report():
    files = sorted(HERE.glob('results-*.json'))
    allres = {f.stem.split('-', 1)[1]: json.loads(f.read_text(encoding='utf-8')) for f in files}
    L = ['# Sello E2E report', '', f'Generated {now()} from {", ".join(f.name for f in files)}.', '']
    if not allres:
        (HERE / 'REPORT.md').write_text('\n'.join(L + ['No results yet.']), encoding='utf-8'); return
    fnd = HERE / 'findings.md'
    if fnd.exists():
        L += [fnd.read_text(encoding='utf-8').rstrip(), '']
    L += ['## Runs', '']
    for b, d in allres.items():
        L.append(f"- `{b}`: {d.get('base')} — {d.get('browser')} {d.get('version', '')}, blanks: {d.get('blanks', {}).get('mode', 'legacy')}"
                 + (', View Transitions hidden' if d.get('no_view_transitions') else '') + f", {d.get('started', '')}")
    L += ['', '## Route x browser', '']
    browsers = list(allres)
    L.append('| route | ' + ' | '.join(browsers) + ' |')
    L.append('|---|' + '---|' * len(browsers))
    for r in ROUTES + [r + '-mobile' for r in ROUTES]:
        cells, anyc = [], False
        for b in browsers:
            hit = [x for x in allres[b]['routes'] if x['route'] + ('-mobile' if x['mobile'] else '') == r]
            if hit:
                anyc = True; x = hit[0]
                npdf = sum(1 for p in x['pdfs'] if p.get('ok'))
                cells.append(f"{'PASS' if x['pass'] else 'FAIL'} ({x['seconds']}s, {npdf}/{len(x['pdfs'])} PDF)")
            else:
                cells.append('-')
        if anyc:
            L.append(f'| {r} | ' + ' | '.join(cells) + ' |')
    L += ['', '## Extra scenarios', '', '| scenario | ' + ' | '.join(browsers) + ' |', '|---|' + '---|' * len(browsers)]
    names = []
    for b in browsers:
        for e in allres[b].get('extras', []):
            if e['name'] not in names: names.append(e['name'])
    for n in names:
        cells = []
        for b in browsers:
            hit = [e for e in allres[b].get('extras', []) if e['name'] == n]
            cells.append(('PASS' if hit[0]['pass'] else 'FAIL') if hit else '-')
        L.append(f'| {n} | ' + ' | '.join(cells) + ' |')
    L += ['', '## Problems found (per run)', '']
    for b in browsers:
        for x in allres[b]['routes']:
            name = x['route'] + ('-mobile' if x['mobile'] else '')
            probs = []
            lg = x['log']
            for i in x['issues']: probs.append(f"{i['kind']}: {i['detail']}")
            for p in x['pdfs']:
                if not p.get('ok'): probs.append(f"PDF {p.get('label')}: {p.get('error')}")
            for v in x['videos']:
                if not v.get('ok'): probs.append(f"video {v.get('src')}: {v.get('error') or v}")
            for e in lg['page_errors']: probs.append('uncaught: ' + e)
            for e in lg['console_errors']: probs.append('console: ' + e)
            for e in lg['bad_responses']: probs.append(f"HTTP {e['status']}: {e['url']}")
            for e in [f for f in lg['failed_requests'] if not ('ABORTED' in f['failure'] or f['type'] == 'media')]: probs.append(f"request failed: {e['url']} {e['failure']}")
            for e in lg['pii_leaks']: probs.append(f"PII in request: {e}")
            for e in lg['dialogs']:
                if 'PDF' in e: probs.append('alert: ' + e)
            if x['unanswered']: probs.append(f"cards left with あとで書く: {x['unanswered']}")
            if probs:
                L.append(f'### {b} / {name}')
                L += [f'- {p}' for p in dict.fromkeys(probs)]
                L.append('')
        for e in allres[b].get('extras', []):
            probs = [f"{i['kind']}: {i['detail']}" for i in e['issues']] + ['uncaught: ' + x for x in e['log']['page_errors']] + ['console: ' + x for x in e['log']['console_errors']]
            if probs:
                L.append(f"### {b} / extra: {e['name']}")
                L += [f'- {p}' for p in dict.fromkeys(probs)]
                L.append('')
    L += ['## Check tab (errors flagged by Sello itself with the test data)', '']
    b0 = browsers[0]
    for x in allres[b0]['routes']:
        c = x.get('check') or {}
        L.append(f"- {x['route']}{'-mobile' if x['mobile'] else ''}: {c.get('lead', '').strip()} errors={len(c.get('error', []))} warn={len(c.get('warn', []))} info={c.get('info', 0)}"
                 + (f" — {'; '.join(c.get('error', []))[:300]}" if c.get('error') else ''))
    L += ['', '## Timing (seconds per route)', '']
    for b in browsers:
        ts = [x['seconds'] for x in allres[b]['routes']]
        if ts: L.append(f'- {b}: total {round(sum(ts), 1)}, mean {round(sum(ts) / len(ts), 1)}, max {max(ts)}')
    L += ['', '## Fallback values used (no test value for a field)', '']
    fb = {}
    for b in browsers:
        for x in allres[b]['routes']:
            for f in x['fallbacks']: fb.setdefault(f, set()).add(x['route'])
    L += [f'- {k} ({", ".join(sorted(v))})' for k, v in fb.items()] or ['- none']
    (HERE / 'REPORT.md').write_text('\n'.join(L) + '\n', encoding='utf-8')


# ------------------------------------------------------------------ main
def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument('base', nargs='?', default='https://sello.rinkufujiwara.com')
    ap.add_argument('--browser', default='chromium', help='chromium | webkit | firefox | all')
    ap.add_argument('--routes', default=','.join(ROUTES))
    ap.add_argument('--no-extras', action='store_true')
    ap.add_argument('--no-mobile', action='store_true')
    ap.add_argument('--mobile-routes', default='es,ph')
    ap.add_argument('--headed', action='store_true')
    ap.add_argument('--report-only', action='store_true')
    ap.add_argument('--no-view-transitions', action='store_true', help='hide document.startViewTransition (WebKit crash workaround)')
    ap.add_argument('--tag', default='', help='suffix for results-<browser>-<tag>.json, e.g. live or local')
    a = ap.parse_args()
    if a.report_only:
        write_report(); print('wrote', HERE / 'REPORT.md'); return
    base = a.base.rstrip('/')
    routes = [r.strip() for r in a.routes.split(',') if r.strip()]
    browsers = ['chromium', 'webkit', 'firefox'] if a.browser == 'all' else [a.browser]
    rc = 0
    NO_VT['on'] = a.no_view_transitions
    prepare_blanks(base)
    print('blanks:', BLANKS['mode'], json.dumps(BLANKS['source'], ensure_ascii=False)[:600], flush=True)
    with sync_playwright() as pw:
        for bname in browsers:
            out = {'base': base, 'browser': bname, 'tag': a.tag, 'no_view_transitions': a.no_view_transitions, 'started': now(), 'routes': [], 'extras': [], 'blanks': {'mode': BLANKS['mode'], 'source': BLANKS['source']}}
            browser = getattr(pw, bname).launch(headless=not a.headed)
            out['version'] = browser.version
            path = HERE / f"results-{bname}{'-' + a.tag if a.tag else ''}.json"
            for r in routes:
                x = run_route(browser, base, bname, r)
                out['routes'].append(x)
                print(f"[{bname}] {r:3} {'PASS' if x['pass'] else 'FAIL'} {x['seconds']:6.1f}s pdfs={sum(1 for p in x['pdfs'] if p.get('ok'))}/{len(x['pdfs'])} "
                      f"issues={len(x['issues'])} console={len(x['log']['console_errors'])} uncaught={len(x['log']['page_errors'])}", flush=True)
                path.write_text(json.dumps(out, ensure_ascii=False, indent=1), encoding='utf-8')
            if not a.no_mobile:
                for r in [m for m in a.mobile_routes.split(',') if m]:
                    x = run_route(browser, base, bname, r, mobile=True)
                    out['routes'].append(x)
                    print(f"[{bname}] {r}-mobile {'PASS' if x['pass'] else 'FAIL'} {x['seconds']}s issues={len(x['issues'])}", flush=True)
            if not a.no_extras:
                for fn in (extra_export_import_reset, extra_passphrase, extra_video, extra_sheet_and_leave, extra_privacy_and_404):
                    e = fn(browser, base, bname)
                    out['extras'].append(e)
                    print(f"[{bname}] extra {e['name']}: {'PASS' if e['pass'] else 'FAIL'} {e['issues'][:3]}", flush=True)
            out['finished'] = now()
            path.write_text(json.dumps(out, ensure_ascii=False, indent=1), encoding='utf-8')
            browser.close()
            if not all(x['pass'] for x in out['routes']) or not all(e['pass'] for e in out['extras']):
                rc = 1
    write_report()
    print('wrote', HERE / 'REPORT.md')
    sys.exit(rc)


if __name__ == '__main__':
    main()
