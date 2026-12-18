// Sello's screen. Answers live only in this browser (lib/store.js: encrypted, or kept only for this tab). Sello is a static
// site: the next question, the checks and the PDFs are all worked out here, and no request carries anything about the user.
import { renderSurface, setInvalid, controlOf, rovingRadio } from './lib/a2ui.js?v=56';
import { FIELDS, BY_ID, GROUPS, view, progress, labelOf, pending, forDoc } from './lib/fields.js?v=56';
import { COUNTRIES, DOCS, NU, OFF_NOTE, offline, routeOf } from './lib/catalog.js?v=56';
import { check, formatProblem } from './lib/checks.js?v=56';
import { fillOfficial, buildSheet, buildLetter } from './lib/fill.js?v=56';
import { getBlanks, forgetBlanks } from './lib/blanks.js?v=56';
import { nextCard as chooseNext } from './lib/agent.js?v=56';
import { SAMPLE } from './sample.js?v=56';
import { PRIVATE } from './lib/private.js?v=56';
import { suggestAddress, suggestAddressParts, suggestName, suggestPref } from './lib/romaji.js?v=56';
import { goalsFor, planFor, PROCESSES, dueOf } from './lib/plans.js?v=56';
import { citaMail, DAYS, apostilleAsk } from './lib/mail.js?v=56';
import { vault, found, wipe, seal, unseal, deriveKey, newSalt, isBox, saltOf } from './lib/store.js?v=56';
import { gateStart, gateUnlock, askPass } from './lib/gate.js?v=56';
import { MRZ_IDS, scanButton } from './lib/scan.js?v=56';
import { POLICE, policeFor, prefOf, NPA_LIST } from './lib/police.js?v=56';
import { toKatakana } from './lib/hepburn.js?v=56';
import { tipsFor } from './lib/tips.js?v=56';

const $ = id => document.getElementById(id);
const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = String(text); return e; };
const METHOD = { form: '申請書（PDF・紙）で出す', paper: '書類を窓口・郵送で出す', online: 'オンラインで申請', school: '学校が手続きを始める', after: '入国してから現地で申請' };

const V = vault();
let S = normalize({ answers: {}, status: {} }), editing = null;
// Sello is for study abroad only: the purpose is always study. Answers saved when working holidays were offered
// keep everything except a destination that has no study route, which is asked again.
// Only known questions with plain values are kept: a file from elsewhere cannot add keys of its own (like __proto__).
function normalize(s) {
  const ok = v => typeof v === 'string' || typeof v === 'number' || typeof v === 'boolean' || (Array.isArray(v) && v.every(x => typeof x === 'string'));
  const answers = {}, status = {};
  for (const [k, v] of Object.entries(s.answers || {})) if (Object.hasOwn(BY_ID, k) && ok(v)) answers[k] = v;
  for (const [k, v] of Object.entries(s.status || {})) if (Object.hasOwn(BY_ID, k) && (v === 'done' || v === 'skipped')) status[k] = v;
  s = { answers, status };
  s.answers.c_purpose = 'study'; delete s.status.c_purpose;
  if (s.answers.c_country && !routeOf(s.answers)) { delete s.answers.c_country; delete s.status.c_country; }
  return s;
}
const save = () => V.save(S);

// ---------------------------------------------------------------- motion: screens hand over instead of jumping
// vt(fn) runs a DOM change inside a View Transition (a short cross-fade; the card frame and the tab underline move).
// Without the API, or with reduced motion, fn just runs. Nested calls join the running one. Resolves once the DOM is updated.
const still = matchMedia('(prefers-reduced-motion: reduce)');
let inVT = false, vtBusy = false;
// WebKit (Safari, and every browser on iPhone) crashed inside View Transitions in our tests, so there the plain path
// runs and CSS fades the new tab and card in instead (html.plain-motion). Same look, without the frame morph.
const ua = navigator.userAgent, webkit = /AppleWebKit/.test(ua) && !/(Chrome|Chromium|Edg)\//.test(ua);
const useVT = !!document.startViewTransition && !webkit;
if (!useVT) document.documentElement.classList.add('plain-motion');
function vt(fn) {
  if (inVT || !useVT || still.matches || document.hidden) { fn(); if (!inVT) growSoon(); return Promise.resolve(); }
  vtBusy = true;
  const t = document.startViewTransition(() => { inVT = true; try { fn(); } finally { inVT = false; } });
  // a transition that starts while another runs skips the older one: its promises reject (AbortError), which is fine
  t.ready.catch(() => {});
  t.finished.catch(() => {}).finally(() => { vtBusy = false; growBars(); });
  return t.updateCallbackDone.catch(() => {});
}
// progress bars grow from the width they had before the screen was redrawn
const barWas = new Map();
function bar(key, pct, cls = 'bar') {
  const b = el('div', cls), f = el('i'); f.style.width = `${barWas.get(key) ?? 0}%`; f.dataset.to = pct; f.dataset.key = key; b.append(f); return b;
}
// only bars on screen grow; one on a hidden tab waits, so it grows when that tab is opened
function growBars() { document.querySelectorAll('.bar i[data-to]').forEach(f => { if (!f.offsetParent) return; f.style.width = `${f.dataset.to}%`; barWas.set(f.dataset.key, +f.dataset.to); delete f.dataset.to; }); }
const growSoon = () => { if (!vtBusy) requestAnimationFrame(() => requestAnimationFrame(growBars)); };
const setCard = (...nodes) => { const w = el('div', 'card-in'); w.append(...nodes); $('card').replaceChildren(w); };
// a short message for screen readers (role=status): errors, waiting, copied, PDF, the check count, a task's state
function announce(text) { const s = $('sr-status'); s.textContent = ''; setTimeout(() => { s.textContent = text; }, 60); }
// a card's title: the second level under Sello; focus moves to it when a new card arrives
const cardTitle = text => { const h = el('h2', 'a-title', text); h.tabIndex = -1; return h; };
// after a redraw, focus goes back to the control that had it (the same data-focus-key), not to the page's top
const focusKey = () => { const a = document.activeElement; return a && a.dataset ? a.dataset.focusKey : null; };
function refocus(key) {
  if (!key) return;
  const a = document.activeElement;
  if (a && a !== document.body && a.isConnected && a.dataset.focusKey === key) return;
  const t = document.querySelector(`[data-focus-key="${CSS.escape(key)}"]`);
  if (t && t.offsetParent) t.focus({ preventScroll: true });
}
// the tab underline sits under the selected tab
function placeInk() {
  const on = document.querySelector('.tabs [aria-selected="true"]'), ink = document.querySelector('.tabs-ink');
  if (ink) ink.style.opacity = on && !on.hidden ? '1' : '0';
  if (on && !on.hidden && ink) { ink.style.width = `${on.offsetWidth}px`; ink.style.transform = `translate(${on.offsetLeft}px, ${on.offsetTop + on.offsetHeight - 2}px)`; }
  // on a narrow screen the tab row scrolls: keep the selected tab in view
  const row = on && on.parentElement;
  if (row && row.scrollWidth > row.clientWidth) {
    const l = on.offsetLeft - 16, r = on.offsetLeft + on.offsetWidth + 16 - row.clientWidth;
    if (row.scrollLeft > l) row.scrollLeft = l; else if (row.scrollLeft < r) row.scrollLeft = r;
  }
}
// a fold opened by hand fades its contents in (folds redrawn already open do not)
document.addEventListener('click', e => { const s = e.target.closest && e.target.closest('summary'); if (s && s.parentElement.tagName === 'DETAILS') s.parentElement.classList.add('opened'); }, true);
const ctx = () => Object.fromEntries(Object.entries(S.answers).filter(([k]) => k.startsWith('c_')));
const empty = x => x == null || x === '' || (Array.isArray(x) && !x.length);


// ---------------------------------------------------------------- the question card
// the cards shown in this flow, so 前へ can open the one before (answers kept; that card then saves and comes back)
let trail = [], pos = -1, goingBack = false;
const goBack = () => { if (pos < 1) return; pos -= 1; goingBack = true; nextCard(trail[pos].split(' ')); };
async function nextCard(only, follow = false) {
  const card = $('card');
  const back = goingBack; goingBack = false;
  // a quick answer goes straight to the next card; a slow one shows that Sello is working
  const wait = setTimeout(() => { announce('考えています…'); vt(() => setCard(el('div', 'a-who', 'Sello · 案内役'), el('p', 'a-lead thinking', only ? '質問を開いています…' : '次に聞くことを選んでいます…'))); }, 250);
  let res;
  // the next card is chosen here, in the browser, by fixed rules from the coarse choices only (lib/agent.js); nothing is sent
  try { res = await chooseNext(ctx(), S.status, { only, doc: S.focus || null, follow }); }
  catch (_) { clearTimeout(wait); vt(() => setCard(el('p', 'a-lead', 'つながりませんでした。少し待ってから、もう一度。'), retryBtn())); return; }
  finally { clearTimeout(wait); }
  if (res.done && !only) {
    // the rules see only which questions are answered; with the real answers, a follow-up may still be open
    const left = pending(S.answers, S.status).filter(f => forDoc(f, S.focus, view(S.answers).docs)).map(f => f.id);
    if (left.length) return nextCard(left.slice(0, 5), true);
  }
  if (res.done) { editing = null; await vt(() => { renderAll(); finished(); }); return focusCard(); }
  editing = only && !follow ? res.fields : null;
  // a card reached by 次へ (or 前へ) joins the trail; a card opened from elsewhere (a document, the check) does not
  const key = res.fields.join(' ');
  if (!back && !editing) { if (trail[pos] !== key) { trail = trail.slice(0, pos + 1); trail.push(key); pos = trail.length - 1; } }
  const canBack = (back || !editing) && pos > 0;
  await vt(() => {
  renderAll();
  setCard(renderSurface(res.a2ui, { prefill: S.answers, context: S.answers, suggest: suggestFor, onAction: (name, c) => act(name, c, res.fields) }));
  card.dataset.engine = res.engine || '';
  if (canBack) { const b = el('button', 'a-back', '前へ'); b.type = 'button'; b.onclick = goBack; card.querySelector('.a-row')?.prepend(b); }
  // a card that asks what the passport's MRZ holds can be filled from a photo (read on this device)
  if (res.fields.some(id => MRZ_IDS.includes(id)) && S.answers.c_passport !== 'none') card.querySelector('.a-col')?.insertBefore(scanButton(fromPassport), card.querySelector('.a-field'));
  });
  focusCard();
}
// each new card: focus its title, so keyboard and screen reader users start from the top of the card (after the transition)
function focusCard() {
  const h = document.querySelector('#card .a-title');
  if (!h || !h.offsetParent || document.querySelector('dialog[open]')) return;
  h.focus({ preventScroll: true });
  const r = h.getBoundingClientRect(); if (r.top < 0 || r.top > innerHeight - 80) h.scrollIntoView({ block: 'nearest' });
}
const suggestFor = async (spec, v) => (spec.kind === 'name' ? suggestName(v[spec.from[0]]) : spec.kind === 'pref' ? suggestPref(v[spec.from[0]]) : spec.kind === 'address' ? suggestAddress(v.postal_jp, v.address_jp)
  : spec.kind === 'address_street' || spec.kind === 'address_city' ? ((await suggestAddressParts(v.postal_jp, v.address_jp)) || {})[spec.kind === 'address_city' ? 'city' : 'street'] || '' : '');
function fromPassport(fields) {
  for (const [id, v] of Object.entries(fields)) if (v && BY_ID[id]) { S.answers[id] = v; S.status[id] = 'done'; }
  save(); renderAll(); nextCard(editing);
}
const retryBtn = () => { const b = el('button', '', 'もう一度'); b.type = 'button'; b.onclick = () => nextCard(editing); return b; };

function miss(text) {
  const msg = document.querySelector('#card .a-miss') || el('p', 'a-miss');
  msg.textContent = text; document.querySelector('#card .a-row').before(msg);
  announce(text);
}
// the fields left empty: each says so in words and with aria-invalid; focus goes to the first one
function markMissing(missing, text = '答えてください') {
  let first = null;
  document.querySelectorAll('#card .a-field').forEach(w => {
    const on = missing.includes(w.dataset.field);
    setInvalid(w, on ? text : null);
    if (on && !first) first = controlOf(w);
  });
  if (first && first.getAttribute('role') === 'combobox') first.dataset.quiet = '1';
  if (first) (first.getAttribute('role') === 'radiogroup' ? first.querySelector('[tabindex="0"]') || first.querySelector('button') : first).focus();
}
const softSeen = new Set();   // probable mistakes already shown once (次へ again keeps the answer)
// leaving a text field: say at once if it is in the wrong kind of letters (the same rule as 次へ)
document.getElementById('card').addEventListener('change', e => {
  const w = e.target.closest && e.target.closest('.a-field');
  if (!w || !BY_ID[w.dataset.field] || !('value' in e.target) || e.target.getAttribute('role') === 'combobox') return;
  const p = formatProblem(BY_ID[w.dataset.field], e.target.value);
  setInvalid(w, p ? p.msg : null);
});
function act(name, c, fields) {
  const vals = (c && c.answers) || {};
  if (name === 'answer') {
    const missing = fields.filter(id => !BY_ID[id].optional && empty(vals[id]));
    if (missing.length) {
      const v = view({ ...S.answers, ...vals }), names = missing.map(id => `「${labelOf(BY_ID[id], v)}」`).join('、');
      miss(`答えていない質問があります：${names}。分からなければ「あとで書く」「あとで決める」で先に進めます。`);
      return markMissing(missing);
    }
    markMissing([]);
    // answers in the wrong kind of letters (kana where the koseki kanji goes, hiragana where katakana goes):
    // each says what to write, in red under its label; a probable mistake lets 次へ again keep it
    const wrong = [];
    for (const id of fields) {
      const p = formatProblem(BY_ID[id], vals[id]), key = `${id}\u0000${String(vals[id] ?? '').trim()}`;
      if (p && (p.hard || !softSeen.has(key))) { wrong.push([id, p.msg]); if (!p.hard) softSeen.add(key); }
    }
    if (wrong.length) {
      miss(wrong.length === 1 ? wrong[0][1] : '赤字の質問を直してください');
      let first = null;
      document.querySelectorAll('#card .a-field').forEach(w => { const hit = wrong.find(([id]) => id === w.dataset.field); setInvalid(w, hit ? hit[1] : null); if (hit && !first) first = controlOf(w); });
      if (first) first.focus();
      return;
    }
    const country = vals.c_country ?? S.answers.c_country;
    if (fields.includes('c_country') && !routeOf({ c_country: country })) {
      const t = `${COUNTRIES[country] || 'その国'}への留学は、まだ入っていません。`;
      miss(t); return markMissing(['c_country'], t);
    }
    if (fields.includes('c_country')) S.goal = null;
    for (const id of fields) {
      const v = vals[id];
      S.answers[id] = typeof v === 'string' ? (BY_ID[id].type === 'kana' ? toKatakana(v.trim()) : v.trim()) : v;
      S.status[id] = empty(v) && BY_ID[id].optional ? 'skipped' : 'done';
    }
  } else if (name === 'later') {
    for (const id of (c.fields || fields)) {
      if (!empty(vals[id])) { S.answers[id] = vals[id]; S.status[id] = 'done'; } else S.status[id] = 'skipped';
    }
  }
  save();
  const was = editing; editing = null;
  if (was) renderAll();
  const planned = () => FIELDS.filter(f => (f.group === 'start' || f.group === 'plan') && f.when(view(S.answers))).every(f => S.status[f.id]);
  if (!was && goalsFor(S.answers).length && !S.focus && fields.some(id => ['start', 'plan'].includes(BY_ID[id].group)) && planned()) return vt(() => { renderAll(); pickFirst(); tab('home'); });
  nextCard();
}
// With a plan, the questions wait until a paper is chosen in the overview
function pickFirst() {
  const box = el('div', 'a-col');
  box.append(el('div', 'a-who', 'Sello · 案内役'), cardTitle('準備ができました'),
    el('p', 'a-lead', '「ホーム」に次にやること、「全体図」に道のり全体があります。'));
  const row = el('div', 'a-row'), b = el('button', '', 'ホームへ'); b.type = 'button'; b.onclick = () => tab('home');
  row.append(b); box.append(row); setCard(box);
}

function finished() {
  if (S.focus) {
    const d = S.focus, box = el('div', 'a-col');
    box.append(el('div', 'a-who', 'Sello · 案内役'), cardTitle(`${DOCS[d].short}の質問は終わりです`),
      el('p', 'a-lead', 'PDF をダウンロードして、内容を確かめてください。ほかの書類は全体図から。'));
    const row = el('div', 'a-row');
    const back = el('button', 'ghost', '全体図に戻る'); back.type = 'button'; back.onclick = () => { S.focus = null; save(); tab('plan'); };
    const dl = el('button', '', 'PDF をダウンロード'); dl.type = 'button'; dl.onclick = () => download(d, dl);
    row.append(back, dl); box.append(row); setCard(box); return;
  }
  if (goalsFor(S.answers).length) return pickFirst();
  const box = el('div', 'a-col');
  box.append(el('div', 'a-who', 'Sello · 案内役'), cardTitle('質問はここまでです'),
    el('p', 'a-lead', '「書類」の欄の「PDF」で書類をダウンロードできます。先に「チェック」で、まちがいがないか見てください。'));
  const row = el('div', 'a-row');
  const r = el('button', 'ghost', '手順と根拠'); r.type = 'button'; r.onclick = () => tab('route');
  const b = el('button', '', 'チェックを見る'); b.type = 'button'; b.onclick = () => tab('check');
  row.append(r, b); box.append(row);
  setCard(box);
}

// ---------------------------------------------------------------- documents and PDFs
function renderDocs(findings) {
  const box = $('docs'), v = view(S.answers), prog = progress(S.answers, S.status);
  box.replaceChildren();
  if (!v.route) { box.append(el('p', 'sub', '最初の質問で留学先を選びます。')); return; }
  for (const d of v.docs) {
    const info = DOCS[d], p = prog[d] || { done: 0, total: 0 };
    const errs = findings.filter(x => x.level === 'error' && x.docs.includes(d)).length;
    const row = el('div', 'doc'), head = el('div', 'doc-head');
    head.append(el('b', '', d === 'sheet' ? `${COUNTRIES[v.c_country]}・${info.short}` : info.short), el('span', 'sub', `${p.done} / ${p.total}`));
    const bar0 = bar(`doc-${d}`, p.total ? Math.round(p.done / p.total * 100) : 0);
    const foot = el('div', 'doc-foot');
    foot.append(el('span', errs ? 'st bad' : 'st ok', errs ? `要修正 ${errs}` : 'エラーなし'));
    const kind = el('span', 'sub', { pdf: '公式様式に記入', letter: '英文の手紙' }[info.kind] || '記入シート');
    const btn = el('button', 'ghost small', 'PDF'); btn.type = 'button'; btn.onclick = () => download(d, btn);
    btn.setAttribute('aria-label', `PDF：${d === 'sheet' ? `${COUNTRIES[v.c_country]}・${info.short}` : info.short}`); btn.dataset.focusKey = `pdf:${d}`;
    const right = el('div', 'doc-btns'); right.append(kind, btn);
    foot.append(right); row.append(head, bar0, foot);
    if (offline(d, v.route)) row.append(el('p', 'off-note', OFF_NOTE));
    box.append(row);
  }
}
async function download(doc, btn) {
  btn.disabled = true; const t = btn.textContent; btn.textContent = '作成中…'; announce('PDF を作成中です…');
  try {
    // an official form: the student brings the blank from the official page (or chooses the answer sheet instead)
    let blanks = null, as = doc;
    if (DOCS[doc].kind === 'pdf') {
      blanks = await getBlanks(DOCS[doc].forms, { title: DOCS[doc].name });
      if (!blanks) return;
      if (blanks === 'sheet') as = 'sheet';
    }
    const bytes = as !== doc ? await buildSheet(doc, S.answers, S.status, { attachments: DOCS[doc].needs || [] })
      : DOCS[doc].kind === 'pdf' ? await fillOfficial(doc, S.answers, S.status, blanks)
      : DOCS[doc].kind === 'letter' ? await buildLetter(doc, S.answers)
      : await buildSheet(doc, S.answers, S.status, { attachments: DOCS[doc].needs || [] });
    const a = el('a'); a.href = URL.createObjectURL(new Blob([bytes], { type: 'application/pdf' }));
    a.download = `sello-${doc === 'sheet' ? `${S.answers.c_country}-study` : doc}.pdf`;
    document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000);
    announce('PDF を作りました。');
  } catch (e) { alert('PDF を作れませんでした。もう一度試してください。'); console.error(e); }
  finally { btn.disabled = false; btn.textContent = t; }
}

// ---------------------------------------------------------------- the route: steps, requirements and their official sources
// links open a new tab, and say so; a bare ↗ is named by what it is the source of
function link(url, text, about) {
  const a = el('a', text === '↗' ? 'src arrow' : 'src', text || new URL(url).hostname.replace(/^www\./, '')); a.href = url; a.target = '_blank'; a.rel = 'noopener noreferrer';
  if (about) a.setAttribute('aria-label', `${about} の公式ページ（新しいタブ）`); else a.append(el('span', 'vh', '（新しいタブ）'));
  return a;
}
function renderRoute() {
  const box = $('route'), v = view(S.answers), r = v.route;
  box.replaceChildren();
  if (!r) { box.append(el('p', 'sub', '最初の質問で行き先を選ぶと、ここに手順と根拠が出ます。')); return; }
  box.append(el('p', 'kicker', `${COUNTRIES[r.country]}・留学`), el('h2', 'route-title', r.visa), el('p', 'sub', METHOD[r.method] || ''));
  const list = (title, items) => {
    if (!items.length) return;
    box.append(el('h3', 'route-h', title));
    const ol = el('ol', 'steps');
    for (const [t, src] of items) { const li = el('li'); li.append(el('span', '', t), document.createTextNode(' '), link(src, '↗', t)); ol.append(li); }
    box.append(ol);
  };
  box.append(...videoBoxes(r.video));
  list('手順', r.steps);
  list('条件と、そろえるもの', r.needs);
  for (const d of v.docs) if (DOCS[d].needs && d !== 'sheet') list(`${DOCS[d].short}で、そろえるもの`, DOCS[d].needs);
  const srcs = [...new Set([...r.steps, ...r.needs].map(([, s]) => s))];
  box.append(el('h3', 'route-h', '公式ページ'));
  const ul = el('ul', 'links'); for (const s of srcs) { const li = el('li'); li.append(link(s, s)); ul.append(li); } box.append(ul);
  if (r.purpose === 'study' && NU[r.country] && S.answers.c_kind !== 'self') {
    box.append(el('h3', 'route-h', '日本大学の協定校（2026年度）'));
    const u = el('ul', 'links'); for (const [n, s] of NU[r.country]) { const li = el('li'); li.append(el('span', '', `${n}　`), link(s, '募集ページ')); u.append(li); } box.append(u);
  }
  box.append(el('p', 'sub note', '手順・条件・金額は、公式ページに書いてあることだけを載せています。変わることがあるので、申請の前にリンク先で確かめてください。'));
  // when it was last confirmed, and a way to say it is wrong (the issue carries the route only, never an answer)
  const foot = el('p', 'sub note route-checked', `公式ページで確かめた日：${r.checked.replace(/-/g, '/')}　`);
  const q = new URLSearchParams({ title: `[${r.id}] 情報の誤り`,
    body: `ルート：${r.id}（${COUNTRIES[r.country]}）
確かめた日：${r.checked}

どの項目が：
公式ページでは：
公式ページの URL：

（氏名や旅券番号などの個人情報は書かないでください）` });
  foot.append(link(`https://github.com/Rinkufujiwara/sello/issues/new?${q}`, '誤りを報告'));
  box.append(foot);
}

// ---------------------------------------------------------------- the overview: goals → documents → how to get each
function lines(list, cls = 'pl-lines') {
  const ul = el('ul', cls), seen = new Set();
  for (const [t, u] of list || []) { const li = el('li'), tips = []; li.append(glossed(t, seen, tips), document.createTextNode(' '), link(u, '↗', t), ...tips); ul.append(li); }
  return ul;
}
// Words that are hard on first reading get a small "?" (once per list): pressing it shows a plain explanation under the line.
const GLOSS = {
  '住民登録のある都道府県': '住民票がある都道府県のことです。進学で今は別の県に住んでいても、住民票を移していなければ、元の県になります。',
  '証明写真機': 'ヒント：1回の撮影で、同じ写真が数枚出てきます。日本のパスポートの申請（45×35mm）とハンガリーのビザ（3.5×4.5cm）は同じ大きさで、スペインのビザは「パスポートのサイズ」とされているので、同じ写真が使えます。余った写真は捨てずに、留学先まで持っていきましょう（スペインの外国人カード TIE は 32×26mm で、大きさが違います）。',
  'アポスティーユ': '日本の役所が出した書類が本物であることを、外務省が証明するものです。外国に出す書類に付けます。',
};
let glossN = 0;
function glossed(text, seen, tips) {
  const span = el('span'); let rest = text;
  while (rest) {
    let hit = null;
    for (const w of Object.keys(GLOSS)) { const i = rest.indexOf(w); if (i >= 0 && !seen.has(w) && (!hit || i < hit.i)) hit = { w, i }; }
    if (!hit) { span.append(rest); break; }
    seen.add(hit.w);
    const id = `gloss-${++glossN}`, b = el('button', 'gloss', '?'); b.type = 'button';
    b.setAttribute('aria-label', `「${hit.w}」とは`); b.setAttribute('aria-expanded', 'false'); b.setAttribute('aria-controls', id);
    const tip = el('span', 'gloss-tip', GLOSS[hit.w]); tip.id = id; tip.hidden = true; tip.setAttribute('role', 'note');
    b.onclick = () => { const on = tip.hidden; tip.hidden = !on; b.setAttribute('aria-expanded', String(on)); };
    b.onkeydown = e => { if (e.key === 'Escape' && !tip.hidden) { e.stopPropagation(); tip.hidden = true; b.setAttribute('aria-expanded', 'false'); } };
    span.append(rest.slice(0, hit.i + hit.w.length), b); tips.push(tip); rest = rest.slice(hit.i + hit.w.length);
  }
  return span;
}
// ---------------------------------------------------------------- task state: 未着手 / 進行中 / 完了 (kept in this browser)
const ST = { todo: '未着手', doing: '進行中', done: '完了' };
const stOf = id => (S.st && S.st[id]) || (S.got && S.got[id] ? 'done' : 'todo');
const setSt = (id, v) => { S.st = { ...(S.st || {}), [id]: v }; if (S.got) delete S.got[id]; save(); };
const jpd = d => `${d.getUTCFullYear()}年${d.getUTCMonth() + 1}月${d.getUTCDate()}日`;
const daysTo = d => Math.ceil((d - Date.UTC(new Date().getFullYear(), new Date().getMonth(), new Date().getDate())) / 864e5);

// The goals with their state, deadline and whether the passport still lasts
function journey() {
  const goals = goalsFor(S.answers);
  const ppBad = check(S.answers, S.status).find(x => ['pp_short', 'pp_expired', 'pp_old'].includes(x.code));
  return goals.map(g => {
    if (g.held && ppBad) g = { ...g, held: false, short: '⚠ いまのパスポートでは足りません。切替が必要です' };
    const done = g.items.filter(i => stOf(i.id) === 'done').length;
    return { ...g, done, all: g.items.length, complete: g.held || (g.items.length > 0 && done === g.items.length), due: dueOf(g, S.answers) };
  });
}
// The next thing to do: the first unfinished step; in it, a task already started, else one that takes long
// (it needs an apostille or a translation, or a police appointment), else the first one not done
function nextTask(steps) {
  for (const g of steps) {
    if (g.complete) continue;
    const open = g.items.filter(i => stOf(i.id) !== 'done');
    const it = open.find(i => stOf(i.id) === 'doing') || open.find(i => (i.after && i.after.length) || i.police) || open[0];
    if (!it) continue;
    const slow = (it.after && it.after.length) || it.police;
    return { g, it, why: stOf(it.id) === 'doing' ? '始めたところから続けましょう。' : slow ? '証明や翻訳まで入れると時間がかかるので、先に始めます。' : `${g.name}に要るものです。` };
  }
  return null;
}

// ---------------------------------------------------------------- home: what to do next, and how far along
// how-to videos: one { src, title } or a list of them, each folded until opened
// under each video, its words as text (folded): what is said, part by part (public/videos/transcripts.json)
let txP = null;
const transcripts = () => (txP = txP || fetch('/videos/transcripts.json').then(r => (r.ok ? r.json() : {})).catch(() => { txP = null; return {}; }));
function transcriptBox(src) {
  const d = el('details', 'tx'), body = el('div');
  d.append(el('summary', '', '動画の内容（文字）'), body);
  d.addEventListener('toggle', async () => {
    if (!d.open || body.childElementCount) return;
    const t = (await transcripts())[src];
    if (!t) { body.append(el('p', 'sub', '文字の内容を読み込めませんでした。')); return; }
    if (t.intro) body.append(el('p', '', t.intro));
    const ol = el('ol');
    for (const s of t.steps) { const li = el('li'); if (s.label) li.append(el('b', '', `${s.label}：`)); li.append(document.createTextNode(s.say)); ol.append(li); }
    body.append(ol);
    if (t.end) body.append(el('p', '', t.end));
    if (t.items && t.items.length) { const ul = el('ul', 'sub'); for (const i of t.items) ul.append(el('li', '', i)); body.append(ul); }
  });
  return d;
}
const videoBoxes = v => [].concat(v || []).map(x => {
  const d = el('details', 'goal-more howto'), vs = el('summary', '', `▶ ${x.title.replace(/^解説動画：/, '動画：')}`);
  const vid = el('video'); vid.src = x.src; vid.controls = true; vid.preload = 'none'; vid.playsInline = true;
  vid.setAttribute('aria-label', x.title.replace(/^解説動画：/, '動画：'));
  if (CAPTIONED.has(x.src)) { const tr = el('track'); tr.kind = 'captions'; tr.srclang = 'ja'; tr.label = '日本語（語りの全文）'; tr.src = x.src.replace(/\.mp4$/, '.vtt'); vid.append(tr); }
  d.append(vs, vid, el('p', 'sub', `画面は公式の案内をもとに再構成。入力例は架空です。${CAPTIONED.has(x.src) ? '語りの全文の字幕は、プレーヤーの字幕ボタンで出せます。' : '手順の字幕は映像に入っています。'}`), transcriptBox(x.src)); return d;
});
// Videos with a caption track of the whole narration (video/build_captions.py). The step captions are also in the picture.
const CAPTIONED = new Set(['/videos/at-study.mp4', '/videos/au-student.mp4', '/videos/ca-study.mp4', '/videos/ch-study.mp4', '/videos/cn-x1.mp4', '/videos/es-tie.mp4', '/videos/fi-study.mp4', '/videos/fr-campus.mp4', '/videos/fr-visas.mp4', '/videos/hk-study.mp4', '/videos/hu-booking.mp4', '/videos/hu-enter.mp4', '/videos/ie-study.mp4', '/videos/jp-apostille.mp4', '/videos/jp-passport.mp4', '/videos/kr-d2.mp4', '/videos/ph-study.mp4', '/videos/se-study.mp4', '/videos/sello-intro.mp4', '/videos/sg-student.mp4', '/videos/tw-form.mp4', '/videos/uk-student.mp4', '/videos/us-f1.mp4']);
const INTRO = { src: '/videos/sello-intro.mp4', title: '解説動画：Sello の使い方（約1分7秒）' };

function renderHome() {
  const box = $('home'); box.replaceChildren();
  const steps = journey();
  if (!steps.length) {
    const c = el('div', 'h-next');
    c.append(el('p', 'kick', 'はじめに'), el('h2', '', '留学先を選びましょう'), el('p', '', '要る書類と、やる順番が分かります。'));
    const b = el('button', 'btn-w', '質問に答える'); b.type = 'button'; b.onclick = () => tab('ask'); c.append(b); box.append(c, ...(INTRO ? videoBoxes(INTRO) : [])); return;
  }
  const items = steps.flatMap(g => g.items), done = items.filter(i => stOf(i.id) === 'done').length;
  const pct = items.length ? Math.round(done / items.length * 100) : 0;
  const nx = nextTask(steps);
  const c = el('div', 'h-next');
  if (nx) {
    c.append(el('p', 'kick', '次にやること'), el('h2', '', nx.it.name), el('p', '', nx.why));
    const stats = el('div', 'h-stats');
    const up = steps.find(g => !g.complete && g.due && daysTo(g.due.date) >= 0);
    if (up) { const s1 = el('div'); s1.append(el('b', '', `${daysTo(up.due.date)}日`), el('span', '', `${up.name}の締切まで`)); stats.append(s1); }
    const s2 = el('div'); s2.append(el('b', '', `${nx.g.done} / ${nx.g.all}`), el('span', '', `${nx.g.name}の書類`)); stats.append(s2);
    c.append(stats);
    const b = el('button', 'btn-w', 'やり方を見る'); b.type = 'button';
    b.onclick = () => { S.open = nx.it.id; save(); tab('plan'); };
    c.append(b);
  } else {
    c.append(el('p', 'kick', 'すべて完了'), el('h2', '', 'そろいました'), el('p', '', '出す前に「チェック」で、もう一度確かめましょう。'));
  }
  box.append(c);
  const prog = el('section', 'h-prog');
  const head = el('div', 'h-prog-head'); head.append(el('b', '', '全体の進み具合'), el('span', 'sub', `${done} / ${items.length}（${pct}%）`));
  prog.append(head, bar('home', pct, 'bar big'));
  const ul = el('ul', 'h-steps');
  steps.forEach((g, n) => {
    const li = el('li', g.complete ? 'done' : ''), b = el('button'); b.type = 'button';
    const num = el('span', 'gnum small', g.complete ? '✓' : String(n + 1)); if (g.complete) num.append(el('span', 'vh', '完了'));
    b.append(num, el('span', 'h-name', g.name),
      el('span', 'sub', g.due ? `〜${jpd(g.due.date)}` : g.held ? 'OK' : g.all ? `${g.done} / ${g.all}` : ''));
    b.onclick = () => tab('plan');
    li.append(b); ul.append(li);
  });
  prog.append(ul); box.append(prog);
}

// ---------------------------------------------------------------- overview: the journey (numbered steps, tasks with state)
const lastPart = new Map();  // each step's line length when last drawn, so a change grows from there
function renderPlan() {
  // folds the user opened stay open when the overview is redrawn (a state change, the prefecture)
  const wasOpen = new Set([...document.querySelectorAll('#plan details[data-fold][open]')].map(d => d.dataset.fold)), k = focusKey();
  const box = $('plan'); box.replaceChildren();
  const steps = journey();
  if (!steps.length) { box.append(el('p', 'sub', '最初の質問で行き先を選ぶと、ここに道のりが出ます。')); return; }
  const r = view(S.answers).route;
  box.append(el('p', 'kick', `${r ? `${COUNTRIES[r.country]}・${S.answers.c_kind === 'self' ? '自分で手配する留学' : '留学'}` : ''}までの道のり`));
  if (r && S.answers.c_kind === 'self') {
    // what changes when the student arranges the study themself (exchange-only rules do not apply)
    const sb = el('section', 'self-note'), facts = PRIVATE[r.country] || [];
    sb.append(el('h2', '', '自分で手配する留学で変わること'));
    if (facts.length) sb.append(lines(facts));
    else sb.append(el('p', 'sub', `${COUNTRIES[r.country]}の、自分で手配する留学の条件は、Sello ではまだ公式ページで確かめられていません。下の道のりは交換留学のものです。受け入れ校と大使館の案内で確かめてください。`));
    box.append(sb);
  }
  steps.forEach((g, n) => {
    const st = el('section', 'a-step');
    // the green line toward the next step grows with this step's progress (an item in progress counts half)
    const part = g.complete ? 1 : g.all ? g.items.reduce((s, i) => s + ({ done: 1, doing: 0.5 }[stOf(i.id)] || 0), 0) / g.all : 0;
    const was = lastPart.get(g.id) ?? part; lastPart.set(g.id, part);
    st.style.setProperty('--p', String(was));
    if (was !== part) requestAnimationFrame(() => requestAnimationFrame(() => st.style.setProperty('--p', String(part))));
    st.append(el('span', `a-num${g.complete ? ' done' : ''}`, g.complete ? '✓' : String(n + 1)));
    const body = el('div', 'a-body');
    body.append(el('h2', '', g.name), el('p', 'when', g.due ? `${jpd(g.due.date)}までに（${g.due.why}）` : g.short || ''));
    if (g.due && g.short) body.append(el('p', 'sub a-short', g.short));
    // the one thing to do first, above everything else in the step
    if (g.first && !g.held && !g.complete) { const f = el('p', 'first-do'); const ic = el('b', 'first-ic'); ic.setAttribute('aria-hidden', 'true'); ic.textContent = '→'; f.append(ic, el('span', 'vh', 'まず：'), el('span', '', g.first[0]), document.createTextNode(' '), link(g.first[1], '↗', g.first[0])); body.append(f); }
    const meta = el('div', 'goal-meta');
    for (const [t, list] of [['出す所', g.where], ['期限', g.deadline], ['予約', g.booking], ['注意', g.notes]]) {
      if (list && list.length) { meta.append(el('div', 'k', t)); meta.append(lines(list)); }
    }
    if (meta.childNodes.length) { const more = el('details', 'goal-more'); more.dataset.fold = `more:${g.id}`; more.append(el('summary', '', '出す所・期限・予約'), meta); body.append(more); }
    body.append(...videoBoxes(g.video));
    if (g.id === 'es_visa') body.append(mailer());
    if (g.items.length) {
      const ul = el('ul', 'a-tasks');
      for (const it of g.items) ul.append(taskRow(it));
      body.append(ul);
    }
    st.append(body); box.append(st);
  });
  box.querySelectorAll('details[data-fold]').forEach(d => { if (wasOpen.has(d.dataset.fold)) d.open = true; });
  refocus(k);
  if (S.open) {
    const t = document.querySelector(`[data-task="${S.open}"]`);
    // the page opens at its top (where you are in the whole plan shows), then moves down to the task
    if (t) { t.open = true; openedTask = t.querySelector('summary'); window.scrollTo(0, 0);
      const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
      setTimeout(() => t.scrollIntoView({ block: 'start', behavior: calm ? 'auto' : 'smooth' }), calm ? 0 : 450); }
    S.open = null; save();
  }
}
let openedTask = null;
// Spain: the embassy's page asks for apostilles, but a student was told by the embassy that a student visa did not need
// them. Sello says so as experience, not as a rule, and makes the e-mail that asks (sent from the student's own mail app).
const ASK_APOSTILLE = { es_criminal: 'criminal', es_medical: 'medical', es_funds: 'funds' };
function askApostille(id) {
  const box = el('div', 'ask-note');
  const d = el('details', 'goal-more mailer'), sm = el('summary', '', '✉ 大使館に聞くメールを作る'); d.append(sm);
  const m = apostilleAsk(S.answers, Object.values(ASK_APOSTILLE));
  const pre = el('pre', 'mail-body'); pre.tabIndex = 0; pre.setAttribute('role', 'region'); pre.setAttribute('aria-label', 'メールの文面');
  const cut = m.body.indexOf('\n----\n'), es = el('span', '', m.body.slice(0, cut)); es.lang = 'es';
  const subj = el('span', '', m.subject); subj.lang = 'es';
  pre.append(`宛先：${m.to}\n件名：`, subj, '\n\n', es, m.body.slice(cut));
  const acts = el('div', 'a-row left'), open = el('a', 'btnlike', 'メールアプリで開く'); open.href = m.mailto;
  const copy = el('button', 'ghost', '本文をコピー'); copy.type = 'button';
  copy.onclick = async () => { try { await navigator.clipboard.writeText(m.body); copy.textContent = 'コピーしました'; } catch (_) { copy.textContent = 'コピーできませんでした'; } announce(copy.textContent); };
  acts.append(open, copy); d.append(pre, acts, el('p', 'sub', 'あなたのメールアプリから送ります。名前はメールの最後に入ります。'));
  box.append(d); return box;
}
// a tip from a student who went before: kept apart from the official lines, and says it is not official
function tipBox(t) {
  const box = el('aside', 'tip'); box.setAttribute('aria-label', '先輩の tips');
  box.append(el('div', 'tip-h', t.url ? '体験談（公式の情報ではありません）' : '先輩の tips（公式の情報ではありません）'), el('p', 'tip-t', t.text));
  const who = el('p', 'tip-who', `— ${t.who}${t.date ? `（${t.date}）` : ''}`);
  if (t.url) { const a = el('a', '', '記事を読む ↗'); a.href = t.url; a.target = '_blank'; a.rel = 'noopener noreferrer'; who.append(' ', a); }
  box.append(who);
  return box;
}
function taskRow(it) {
  const li = el('li'), d = el('details', `task st-${stOf(it.id)}`); d.dataset.task = it.id; d.dataset.fold = `task:${it.id}`;
  const sum = el('summary'); sum.dataset.focusKey = `task:${it.id}`;
  sum.append(el('span', 'task-name', it.name));
  const tags = el('span', 'item-tags');
  if (it.doc) tags.append(el('span', 'chip fill', 'Sello で記入'));
  if (it.booking || it.police) tags.append(el('span', 'chip', '予約'));
  for (const p of it.after || []) tags.append(el('span', 'chip', PROCESSES[p].short));
  sum.append(tags, el('span', `chip st ${stOf(it.id)}`, ST[stOf(it.id)]));
  d.append(sum);
  const body = el('div', 'item-body');
  // what to do first, then the rules to keep in mind
  for (const [t, list] of [['やること', it.get], ['予約', it.booking], ['注意', it.need]]) {
    if (list && list.length) { body.append(el('div', 'k', t)); body.append(lines(list)); }
  }
  if (it.doc && offline(it.doc, view(S.answers).route)) body.append(el('p', 'off-note', OFF_NOTE));
  if (it.police) body.append(policeBox());
  for (const t of tipsFor(it.id)) body.append(tipBox(t));
  if (ASK_APOSTILLE[it.id] && (it.after || []).some(p => p.startsWith('apostille'))) body.append(askApostille(it.id));
  for (const p of it.after || []) { const P = PROCESSES[p]; body.append(el('div', 'k', `そのあと：${P.name}`)); body.append(lines([...P.what, ...P.steps])); }
  const row = el('div', 'a-row left task-acts');
  if (it.doc) {
    const b = el('button', '', 'Sello で記入する'); b.type = 'button';
    b.onclick = () => { S.focus = it.doc; setSt(it.id, stOf(it.id) === 'done' ? 'done' : 'doing'); tab('ask'); nextCard(); };
    row.append(b);
  }
  const seg = el('div', 'choices st-seg'); seg.setAttribute('role', 'radiogroup'); seg.setAttribute('aria-label', `${it.name}の状態`);
  for (const [v, label] of Object.entries(ST)) {
    const b = el('button', stOf(it.id) === v ? 'on' : '', label); b.type = 'button'; b.setAttribute('role', 'radio'); b.setAttribute('aria-checked', String(stOf(it.id) === v));
    b.dataset.focusKey = `st:${it.id}:${v}`;
    b.onclick = () => { if (stOf(it.id) === v) return; setSt(it.id, v); S.open = it.id; vt(renderAll); announce(`${it.name}：${label}にしました`); };
    seg.append(b);
  }
  rovingRadio(seg);
  row.append(seg); body.append(row);
  d.append(body); li.append(d);
  return li;
}

// Which police to go to: the prefecture where you are registered (from the address, or chosen here)
function policeBox() {
  const box = el('div', 'police');
  const pref = S.pref || prefOf(S.answers.address_jp) || '';
  const sel = el('select', 'in'); sel.setAttribute('aria-label', '住民登録のある都道府県'); sel.dataset.focusKey = 'police';
  sel.append(Object.assign(el('option', '', '都道府県を選ぶ'), { value: '' }));
  for (const [p] of POLICE) { const o = el('option', '', p); o.value = p; sel.append(o); }
  sel.value = pref;
  sel.onchange = () => { S.pref = sel.value; save(); renderPlan(); };
  box.append(el('div', 'k', '申請する警察（住民登録のある都道府県）'), sel);
  const hit = policeFor(pref);
  if (hit) {
    const a = link(hit[3] || hit[2], `${hit[1]}「犯罪経歴証明書」のページを開く ↗`); a.className = 'src big'; a.dataset.focusKey = 'police-link';
    box.append(a);
    if (hit[4]) box.append(el('p', 'sub', `${hit[5] === '必ず' ? '行く前に必ず電話する' : hit[5] === 'できれば' ? '行く前に電話で確かめる' : '問い合わせ'}：${hit[4]}`));
  }
  const n = el('p', 'sub'); n.append(document.createTextNode('一覧の出典：'), link(NPA_LIST, '警察庁「都道府県警察本部リンク」 ↗')); box.append(n);
  return box;
}

// The embassy booking e-mail, ready to send from the user's own mail app
function mailer() {
  const box = el('details', 'goal-more mailer'), days = (S.mail && S.mail.days) || [];
  box.open = !!(S.mail && S.mail.open);
  box.ontoggle = () => { S.mail = { ...(S.mail || {}), open: box.open }; save(); };
  const sm = el('summary', '', '✉ 予約メールを作る（東京の大使館）'); sm.dataset.focusKey = 'mailer'; box.append(sm);
  const row = el('div', 'choices'); row.setAttribute('role', 'group'); row.setAttribute('aria-label', '希望の曜日');
  for (const [d, j] of DAYS) {
    const b = el('button', days.includes(d) ? 'on' : '', `${j}曜日`); b.type = 'button'; b.setAttribute('aria-pressed', String(days.includes(d))); b.dataset.focusKey = `day:${d}`;
    b.onclick = () => { const cur = (S.mail && S.mail.days) || []; S.mail = { open: true, days: cur.includes(d) ? cur.filter(x => x !== d) : [...cur, d] }; save(); vt(renderPlan); };
    row.append(b);
  }
  box.append(el('div', 'k', '希望の曜日（いくつでも）'), row);
  const m = citaMail(S.answers, days);
  // the e-mail is in Spanish, then the same in Japanese (after ----): the Spanish parts are marked lang=es. It scrolls, so it can take focus
  const pre = el('pre', 'mail-body'); pre.tabIndex = 0; pre.setAttribute('role', 'region'); pre.setAttribute('aria-label', 'メールの文面');
  const es = t => { const s = el('span', '', t); s.lang = 'es'; return s; };
  const cut = m.body.indexOf('\n----\n'), bodyEs = cut < 0 ? m.body : m.body.slice(0, cut), bodyJa = cut < 0 ? '' : m.body.slice(cut);
  pre.append(`宛先：${m.to}\n件名：`, es(m.subject), '\n\n', es(bodyEs), bodyJa);
  box.append(pre);
  if (m.missing.length) box.append(el('p', 'a-miss', `未入力：${m.missing.join('、')}`));
  const acts = el('div', 'a-row left');
  const open = el('a', 'btnlike', 'メールアプリで開く'); open.href = m.mailto;
  const copy = el('button', 'ghost', '本文をコピー'); copy.type = 'button';
  copy.onclick = async () => { try { await navigator.clipboard.writeText(m.body); copy.textContent = 'コピーしました'; } catch (_) { copy.textContent = 'コピーできませんでした'; } announce(copy.textContent); };
  acts.append(open, copy); box.append(acts);
  box.append(el('p', 'sub', 'あなたのメールアプリから送ります。予約は1人1通。'));
  return box;
}

// ---------------------------------------------------------------- the check
const LEVEL = { error: ['要修正', 'bad'], warn: ['確認', 'warn'], info: ['参考', 'info'] };
let lastErrs = null;
function renderFindings(findings) {
  const box = $('findings'), badge = $('badge'), v = view(S.answers);
  box.replaceChildren();
  if (!v.route) { box.append(el('p', 'sub', '質問に答えると、ここで誤りを確かめられます。')); badge.hidden = true; return; }
  const errs = findings.filter(x => x.level === 'error');
  badge.hidden = !errs.length; badge.replaceChildren(String(errs.length), el('span', 'vh', '件 要修正'));
  if (lastErrs != null && lastErrs !== errs.length) announce(errs.length ? `チェック：直したほうがよいところが ${errs.length} 件` : 'チェック：誤りはなくなりました');
  lastErrs = errs.length;
  box.append(el('p', 'lead-inline', errs.length ? `直したほうがよいところが ${errs.length} 件あります。` : '書類を止めるような誤りは見つかりませんでした。'));
  for (const x of findings) {
    const [tag, cls] = LEVEL[x.level], row = el('div', `finding ${cls}`);
    row.append(el('span', 'tag2', tag));
    const body = el('div', 'fbody'); body.append(el('p', '', x.msg));
    const meta = el('span', 'sub');
    if (x.docs.length) meta.append(document.createTextNode(x.docs.map(d => DOCS[d].short).join('・')));
    if (x.src) { if (x.docs.length) meta.append(document.createTextNode('　')); meta.append(link(x.src, '根拠 ↗')); }
    body.append(meta); row.append(body);
    if (x.field && x.level !== 'info' && BY_ID[x.field]) {
      const b = el('button', 'ghost small', '直す'); b.type = 'button'; b.setAttribute('aria-label', `直す：${labelOf(BY_ID[x.field], v)}`);
      b.onclick = () => { tab('ask'); nextCard([x.field]); }; row.append(b);
    }
    box.append(row);
  }
}

// ---------------------------------------------------------------- answers
function shown(f, v) {
  const x = S.answers[f.id];
  if (S.status[f.id] === 'skipped') return f.optional && empty(x) ? '（なし）' : f.context ? '（あとで決める）' : '（あとで書く）';
  if (empty(x)) return null;
  const labels = Object.fromEntries(f.options || []);
  return labels[x] || String(x);
}
function renderAnswers() {
  const box = $('answers'), v = view(S.answers); box.replaceChildren(); let any = false;
  for (const [g, gname] of Object.entries(GROUPS)) {
    const fs = FIELDS.filter(f => f.group === g && (S.status[f.id] || S.answers[f.id] != null) && f.when(v));
    if (!fs.length) continue; any = true;
    box.append(el('h2', '', gname));
    const list = el('div', 'alist');
    for (const f of fs) {
      const row = el('div', 'arow'), s = shown(f, v);
      row.append(el('span', 'k', labelOf(f, v)), el('span', s && !s.startsWith('（') ? 'v' : 'v none', s || '（未回答）'));
      const b = el('button', 'ghost small', '直す'); b.type = 'button'; b.setAttribute('aria-label', `直す：${labelOf(f, v)}`);
      b.onclick = () => { tab('ask'); nextCard([f.id]); };
      row.append(b); list.append(row);
    }
    box.append(list);
  }
  if (!any) box.append(el('p', 'sub', 'まだ答えはありません。'));
}

function renderAll() {
  const k = focusKey();
  const findings = view(S.answers).route ? check(S.answers, S.status) : [];
  renderDocs(findings); renderRoute(); renderHome(); renderPlan(); renderFindings(findings); renderAnswers(); growSoon();
  refocus(k);
}

// ---------------------------------------------------------------- tabs and buttons
// tabs (WAI-ARIA tabs): one tab stop for the row, arrow keys / Home / End move and open. When a tab is opened from a
// button inside a panel, that button is gone afterwards: focus goes to the opened task, or to the new panel
async function tab(name) {
  await vt(() => {
    document.querySelectorAll('.tabs [role=tab]').forEach(b => { const on = b.dataset.tab === name; b.setAttribute('aria-selected', String(on)); b.tabIndex = on ? 0 : -1; });
    document.querySelectorAll('[data-panel]').forEach(p => { p.hidden = p.dataset.panel !== name; });
    renderAll(); placeInk();
  });
  const a = document.activeElement, t = openedTask; openedTask = null;
  if (!a || a === document.body || !a.isConnected || a.closest('[hidden]')) {
    if (t && t.isConnected && t.offsetParent) t.focus({ preventScroll: true });
    else document.querySelector(`[data-panel="${name}"]`).focus({ preventScroll: true });
  }
}
document.querySelector('.tabs').append(Object.assign(el('span', 'tabs-ink'), { ariaHidden: 'true' }));
placeInk(); addEventListener('resize', placeInk); document.fonts && document.fonts.ready.then(placeInk);
// the questions are opened from the overview ("Sello で記入する"), not from a tab of their own
const TABS = [...document.querySelectorAll('.tabs [role=tab]:not([hidden])')];
$('btn-ask-back').onclick = () => { S.focus = null; save(); tab('plan'); };
document.querySelectorAll('.tabs [role=tab]').forEach(b => { b.onclick = () => tab(b.dataset.tab); });
document.querySelector('.tabs').addEventListener('keydown', e => {
  const i = TABS.indexOf(document.activeElement); if (i < 0) return;
  const to = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: TABS.length - 1 }[e.key];
  if (to == null) return;
  e.preventDefault();
  const b = TABS[(to + TABS.length) % TABS.length]; b.focus(); tab(b.dataset.tab);
});
// the header menu: Escape closes it and gives focus back to its button
const menu = document.querySelector('.menu');
menu.addEventListener('keydown', e => { if (e.key === 'Escape' && menu.open) { e.preventDefault(); menu.open = false; menu.querySelector('summary').focus(); } });
menu.addEventListener('focusout', e => { if (menu.open && e.relatedTarget && !menu.contains(e.relatedTarget)) menu.open = false; });
$('btn-import').onclick = () => $('file-import').click();
$('btn-sample').onclick = () => {
  if (Object.keys(S.answers).length && !confirm('いまの答えを消して、例（架空の学生）を読み込みますか？')) return;
  S = normalize({ answers: structuredClone(SAMPLE), status: Object.fromEntries(Object.entries(SAMPLE).map(([k, x]) => [k, x === '' ? 'skipped' : 'done'])) });
  save(); renderAll(); nextCard(); tab('home');
};
$('btn-reset').onclick = () => {
  if (!confirm('この端末にある Sello の答えを、すべて消します。よろしいですか？（「書き出す」で保存してからが安全です）')) return;
  wipe(); forgetBlanks(); leaving = true; location.reload();
};
// "Not saved" mode keeps the answers only in this page: leaving or reloading asks first
let leaving = false;
addEventListener('beforeunload', e => { if (!leaving && V.mode === 'session' && Object.keys(S.answers).length > 1) e.preventDefault(); });
// "保存のしかた": someone who chose not to save can put a password on later (the answers so far are kept)
const modeLabel = () => { $('btn-mode').textContent = V.mode === 'locked' ? '保存のしかたを変える' : 'パスワードをかけて保存する'; };
$('btn-mode').onclick = async () => {
  const r = await gateStart({ closable: true });
  if (!r) return;
  if (r.mode === 'locked') V.lock(r.key, r.salt); else { V.session(); }
  save(); renderAll(); modeLabel();
};
// The file is encrypted: with the passphrase in use (said so), or with one chosen now
$('btn-export').onclick = async () => {
  let key = V.key, salt = V.salt;
  if (key && !confirm('書き出すファイルは、この端末で使っているパスワードで暗号化します。別の端末で読み込むときも、同じパスワードを使います。書き出しますか？')) return;
  if (!key) {
    const pass = await askPass({ title: '書き出すファイルのパスワード', lead: 'ファイルは暗号化します。別の端末で読み込むときに、このパスワードを使います。', confirm: true });
    if (!pass) return;
    salt = newSalt(); key = await deriveKey(pass, salt);
  }
  const box = await seal(key, salt, { answers: S.answers, status: S.status });
  const a = el('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify(box)], { type: 'application/json' }));
  a.download = 'sello-answers.sello.json'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000);
};
$('file-import').onchange = async e => {
  const f = e.target.files[0]; e.target.value = ''; if (!f) return;
  if (f.size > 2e6) return alert('Sello で書き出したファイルではないようです。');
  let d;
  try { d = JSON.parse(await f.text()); } catch (_) { return alert('Sello で書き出したファイルではないようです。'); }
  if (isBox(d)) {
    const pass = await askPass({ title: 'ファイルを開きます', lead: '書き出したときのパスワードを入れてください。' });
    if (!pass) return;
    try { d = await unseal(await deriveKey(pass, saltOf(d)), d); } catch (_) { return alert('パスワードが違います。'); }
  } else if (!d || d.app !== 'sello' || typeof d.answers !== 'object') return alert('Sello で書き出したファイルではないようです。');
  if (Object.keys(S.answers).length > 1 && !confirm('いまの答えを、ファイルの答えに置き換えますか？（いまの答えは消えます）')) return;
  S = normalize({ answers: d.answers, status: d.status || {} }); save(); renderAll(); nextCard();
};

async function boot() {
  const has = found();
  if (has.locked) {
    const r = await gateUnlock(has.locked, wipe);
    if (r.data) { S = normalize({ answers: {}, status: {}, ...r.data }); V.lock(r.key, r.salt); }
  } else if (has.session) { S = normalize({ answers: {}, status: {}, ...has.session }); V.session(); }
  if (!V.mode) {
    if (has.legacy && has.legacy.answers) S = normalize({ answers: {}, status: {}, ...has.legacy });
    const r = await gateStart({ legacy: !!(has.legacy && has.legacy.answers) });
    if (r.mode === 'locked') V.lock(r.key, r.salt); else V.session();
    save();
  }
  modeLabel(); renderAll(); nextCard();
  if (view(S.answers).route) tab('home');
}
boot();
