// Sello's screen. Answers live only in this browser (localStorage). The server gets:
//   /api/next  — the coarse context answers (c_*) and which questions are done → the next A2UI question card
//   /api/check — the answers, to check them by rule (nothing is stored)
//   /api/pdf   — the answers, to build one document's fill-in sheet (nothing is stored)
import { renderSurface } from './a2ui.js?v=1';
import { SAMPLE } from './sample.js?v=1';

const KEY = 'sello.v1';
const $ = id => document.getElementById(id);
const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = String(text); return e; };

let S = load();
let META = null;          // /api/forms: docs, groups, fields
let editing = null;       // field ids being edited (a card opened from the list or a finding)
let lastCheck = null;

function load() {
  try { const s = JSON.parse(localStorage.getItem(KEY) || 'null'); if (s && s.answers) return s; } catch (_) {}
  return { answers: {}, status: {} };
}
const save = () => localStorage.setItem(KEY, JSON.stringify(S));
const ctx = () => Object.fromEntries(Object.entries(S.answers).filter(([k]) => k.startsWith('c_')));
const skipped = () => Object.entries(S.status).filter(([, v]) => v === 'skipped').map(([k]) => k);
const payload = () => ({ ...S.answers, _skipped: skipped() });
const field = id => META.fields.find(f => f.id === id);

async function api(path, body, as = 'json') {
  const r = await fetch(path, { method: body ? 'POST' : 'GET', headers: body ? { 'Content-Type': 'application/json' } : {}, body: body ? JSON.stringify(body) : undefined });
  if (!r.ok) throw new Error(`${path} ${r.status}`);
  return as === 'blob' ? r.blob() : r.json();
}

// ---------------------------------------------------------------- the question card
async function nextCard(only) {
  const card = $('card');
  card.classList.add('busy');
  card.replaceChildren(el('div', 'a-who', 'Sello · 案内役'), el('p', 'a-lead thinking', only ? '質問を開いています…' : '次に聞くことを選んでいます…'));
  let res;
  try { res = await api('/api/next', { context: ctx(), status: S.status, only }); }
  catch (_) { card.classList.remove('busy'); card.replaceChildren(el('p', 'a-lead', 'つながりませんでした。少し待ってから、もう一度。'), retryBtn()); return; }
  card.classList.remove('busy');
  renderDocs(res.progress);
  if (res.done) { editing = null; return finished(); }
  editing = only ? res.fields : null;
  const ui = renderSurface(res.a2ui, { prefill: S.answers, onAction: (name, c) => act(name, c, res.fields) });
  card.replaceChildren(ui);
  if (res.engine) card.dataset.engine = res.engine;
  const first = card.querySelector('input, .choices button'); if (first && !matchMedia('(pointer: coarse)').matches) first.focus();
}
const retryBtn = () => { const b = el('button', '', 'もう一度'); b.type = 'button'; b.onclick = () => nextCard(editing); return b; };

function act(name, c, fields) {
  const vals = (c && c.answers) || {};
  if (name === 'answer') {
    const missing = fields.filter(id => { const f = field(id), v = vals[id]; return !f.optional && (v == null || v === '' || (Array.isArray(v) && !v.length)); });
    document.querySelectorAll('#card .a-field').forEach(w => w.classList.toggle('bad', missing.includes(w.dataset.field)));
    if (missing.length) {
      const msg = document.querySelector('#card .a-miss') || el('p', 'a-miss');
      msg.textContent = '赤い枠の質問に答えてください。分からなければ「あとで書く」で先に進めます。';
      document.querySelector('#card .a-row').before(msg);
      return;
    }
    for (const id of fields) {
      const v = vals[id], f = field(id);
      const empty = v == null || v === '' || (Array.isArray(v) && !v.length);
      S.answers[id] = typeof v === 'string' ? v.trim() : v;
      S.status[id] = empty && f.optional ? 'skipped' : 'done';
    }
  } else if (name === 'later') {
    for (const id of (c.fields || fields)) {
      const v = vals[id];
      if (v != null && v !== '' && !(Array.isArray(v) && !v.length)) { S.answers[id] = v; S.status[id] = 'done'; }
      else S.status[id] = 'skipped';
    }
  }
  save();
  const wasEditing = editing; editing = null;
  if (wasEditing) { refreshCheck(); renderAnswers(); }
  nextCard();
}

function finished() {
  const card = $('card');
  const box = el('div', 'a-col');
  box.append(el('div', 'a-who', 'Sello · 案内役'), el('h3', 'a-title', '質問はここまでです'),
    el('p', 'a-lead', '右の「PDF」で記入シートをダウンロードできます。先に「チェック」で、まちがいがないか見てください。'));
  const row = el('div', 'a-row');
  const b = el('button', '', 'チェックを見る'); b.type = 'button'; b.onclick = () => tab('check');
  const l = el('button', 'ghost', '答えの一覧'); l.type = 'button'; l.onclick = () => tab('list');
  row.append(l, b); box.append(row);
  card.replaceChildren(box);
  refreshCheck();
}

// ---------------------------------------------------------------- documents, progress and PDFs
function renderDocs(progress) {
  const box = $('docs'), docs = S.answers.c_docs || [];
  box.replaceChildren();
  if (!docs.length) { box.append(el('p', 'sub', '最初の質問で、準備する書類を選びます。')); return; }
  for (const d of docs) {
    const info = META.docs[d], p = (progress || {})[d] || { done: 0, total: 0 };
    const errs = lastCheck ? lastCheck.findings.filter(x => x.level === 'error' && x.docs.includes(d)).length : null;
    const row = el('div', 'doc');
    const head = el('div', 'doc-head');
    head.append(el('b', '', info.short), el('span', 'sub', `${p.done} / ${p.total}`));
    const bar = el('div', 'bar'); const fill = el('i'); fill.style.width = `${p.total ? Math.round(p.done / p.total * 100) : 0}%`; bar.append(fill);
    const foot = el('div', 'doc-foot');
    const state = errs == null ? '' : errs ? `要修正 ${errs}` : 'エラーなし';
    foot.append(el('span', errs ? 'st bad' : 'st ok', state));
    const btn = el('button', 'ghost small', 'PDF'); btn.type = 'button'; btn.onclick = () => downloadPdf(d, btn);
    foot.append(btn);
    row.append(head, bar, foot);
    box.append(row);
  }
}

async function downloadPdf(doc, btn) {
  btn.disabled = true; const t = btn.textContent; btn.textContent = '作成中…';
  try {
    const blob = await api('/api/pdf', { doc, answers: payload() }, 'blob');
    const a = el('a'); a.href = URL.createObjectURL(blob); a.download = `sello-${doc}.pdf`; document.body.append(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  } catch (_) { alert('PDF を作れませんでした。もう一度試してください。'); }
  finally { btn.disabled = false; btn.textContent = t; }
}

// ---------------------------------------------------------------- the check
const LEVEL = { error: ['要修正', 'bad'], warn: ['確認', 'warn'], info: ['参考', 'info'] };
async function refreshCheck() {
  if (!(S.answers.c_docs || []).length) { lastCheck = null; renderFindings(); return; }
  try { lastCheck = await api('/api/check', { answers: payload() }); } catch (_) { return; }
  renderFindings(); renderDocs(lastCheck.progress);
}
function renderFindings() {
  const box = $('findings'); box.replaceChildren();
  const badge = $('badge');
  if (!lastCheck) { box.append(el('p', 'sub', '質問に答えると、ここで誤りを確かめられます。')); badge.hidden = true; return; }
  const errs = lastCheck.findings.filter(x => x.level === 'error');
  badge.hidden = !errs.length; badge.textContent = errs.length;
  const sum = el('p', 'lead-inline', errs.length ? `直したほうがよいところが ${errs.length} 件あります。` : '書類を止めるような誤りは見つかりませんでした。');
  box.append(sum);
  const docsName = d => META.docs[d] ? META.docs[d].short : d;
  for (const x of lastCheck.findings) {
    const [tag, cls] = LEVEL[x.level];
    const row = el('div', `finding ${cls}`);
    row.append(el('span', 'tag2', tag));
    const body = el('div', 'fbody');
    body.append(el('p', '', x.msg));
    if (x.docs && x.docs.length) body.append(el('span', 'sub', x.docs.map(docsName).join('・')));
    row.append(body);
    if (x.field && x.level !== 'info' && field(x.field)) { const b = el('button', 'ghost small', '直す'); b.type = 'button'; b.onclick = () => { tab('ask'); nextCard([x.field]); }; row.append(b); }
    box.append(row);
  }
  const docs = S.answers.c_docs || [];
  if (docs.length) {
    box.append(el('h2', '', 'そろえる書類'));
    for (const d of docs) {
      const g = el('div', 'attach'); g.append(el('b', '', docsName(d)));
      const ul = el('ul'); for (const t of lastCheck.attachments[d] || []) ul.append(el('li', '', t));
      g.append(ul); box.append(g);
    }
  }
}

// ---------------------------------------------------------------- the answers list
function shown(f) {
  const v = S.answers[f.id];
  if (S.status[f.id] === 'skipped') return f.optional && (v == null || v === '') ? '（なし）' : '（あとで書く）';
  if (v == null || v === '' || (Array.isArray(v) && !v.length)) return null;
  const labels = Object.fromEntries(f.options || []);
  return Array.isArray(v) ? v.map(x => labels[x] || x).join('・') : labels[v] || String(v);
}
function renderAnswers() {
  const box = $('answers'); box.replaceChildren();
  let any = false;
  for (const [g, gname] of Object.entries(META.groups)) {
    const fs = META.fields.filter(f => f.group === g && (S.status[f.id] || S.answers[f.id] != null));
    if (!fs.length) continue; any = true;
    box.append(el('h2', '', gname));
    const dl = el('div', 'alist');
    for (const f of fs) {
      const row = el('div', 'arow');
      const v = shown(f);
      row.append(el('span', 'k', f.label), el('span', v && !v.startsWith('（') ? 'v' : 'v none', v || '（未回答）'));
      const b = el('button', 'ghost small', '直す'); b.type = 'button'; b.onclick = () => { tab('ask'); nextCard([f.id]); };
      row.append(b); dl.append(row);
    }
    box.append(dl);
  }
  if (!any) box.append(el('p', 'sub', 'まだ答えはありません。'));
}

// ---------------------------------------------------------------- tabs and buttons
function tab(name) {
  document.querySelectorAll('.tabs [role=tab]').forEach(b => b.setAttribute('aria-selected', String(b.dataset.tab === name)));
  document.querySelectorAll('[data-panel]').forEach(p => { p.hidden = p.dataset.panel !== name; });
  if (name === 'check') refreshCheck();
  if (name === 'list') renderAnswers();
}
document.querySelectorAll('.tabs [role=tab]').forEach(b => { b.onclick = () => tab(b.dataset.tab); });

$('btn-sample').onclick = () => {
  if (Object.keys(S.answers).length && !confirm('いまの答えを消して、例（架空の学生）を読み込みますか？')) return;
  S = { answers: structuredClone(SAMPLE), status: Object.fromEntries(Object.entries(SAMPLE).map(([k, v]) => [k, v === '' ? 'skipped' : 'done'])) };
  save(); renderAnswers(); nextCard(); refreshCheck();
};
$('btn-reset').onclick = () => {
  if (!confirm('答えをすべて消します。よろしいですか？（「書き出す」で保存してからが安全です）')) return;
  S = { answers: {}, status: {} }; save(); lastCheck = null; renderFindings(); renderAnswers(); tab('ask'); nextCard();
};
$('btn-export').onclick = () => {
  const blob = new Blob([JSON.stringify({ app: 'sello', version: 1, ...S }, null, 2)], { type: 'application/json' });
  const a = el('a'); a.href = URL.createObjectURL(blob); a.download = 'sello-answers.json'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000);
};
$('file-import').onchange = async e => {
  const f = e.target.files[0]; if (!f) return;
  try {
    const d = JSON.parse(await f.text());
    if (!d || d.app !== 'sello' || typeof d.answers !== 'object') throw new Error();
    S = { answers: d.answers, status: d.status || {} }; save(); renderAnswers(); nextCard(); refreshCheck();
  } catch (_) { alert('Sello で書き出したファイルではないようです。'); }
  e.target.value = '';
};

// ---------------------------------------------------------------- start
(async () => {
  try { META = await api('/api/forms'); } catch (_) { $('card').replaceChildren(el('p', 'a-lead', 'サーバーにつながりませんでした。'), retryBtn()); return; }
  renderDocs(); renderFindings(); nextCard();
  if ((S.answers.c_docs || []).length) refreshCheck();
})();
