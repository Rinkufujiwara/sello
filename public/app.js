// Sello's screen. Answers live only in this browser (localStorage). The only request that carries anything
// about the user is /api/next, and it carries only the coarse context choices and which questions are done.
// Checks and PDFs run here.
import { renderSurface } from './lib/a2ui.js?v=12';
import { FIELDS, BY_ID, GROUPS, view, progress, labelOf } from './lib/fields.js?v=12';
import { COUNTRIES, PURPOSES, DOCS, NU, ROUTE } from './lib/catalog.js?v=12';
import { check } from './lib/checks.js?v=12';
import { fillSpanishVisa, buildSheet } from './lib/fill.js?v=12';
import { SAMPLE } from './sample.js?v=12';
import { suggestAddress, suggestName } from './lib/romaji.js?v=12';
import { goalsFor, planFor, PROCESSES } from './lib/plans.js?v=12';
import { citaMail, DAYS } from './lib/mail.js?v=12';

const KEY = 'sello.v2';
const $ = id => document.getElementById(id);
const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = String(text); return e; };
const METHOD = { form: '申請書（PDF・紙）で出す', paper: '書類を窓口・郵送で出す', online: 'オンラインで申請', school: '学校が手続きを始める', after: '入国してから現地で申請' };

let S = load(), editing = null;
function load() {
  try { const s = JSON.parse(localStorage.getItem(KEY) || 'null'); if (s && s.answers) return s; } catch (_) {}
  return { answers: {}, status: {} };
}
const save = () => localStorage.setItem(KEY, JSON.stringify(S));
const ctx = () => Object.fromEntries(Object.entries(S.answers).filter(([k]) => k.startsWith('c_')));
const empty = x => x == null || x === '' || (Array.isArray(x) && !x.length);

async function api(path, body) {
  const r = await fetch(path, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
  if (!r.ok) throw new Error(`${path} ${r.status}`);
  return r.json();
}

// ---------------------------------------------------------------- the question card
async function nextCard(only) {
  const card = $('card');
  card.replaceChildren(el('div', 'a-who', 'Sello · 案内役'), el('p', 'a-lead thinking', only ? '質問を開いています…' : '次に聞くことを選んでいます…'));
  let res;
  try { res = await api('/api/next', { context: ctx(), status: S.status, only, doc: S.focus || null }); }
  catch (_) { card.replaceChildren(el('p', 'a-lead', 'つながりませんでした。少し待ってから、もう一度。'), retryBtn()); return; }
  renderAll();
  if (res.done) { editing = null; return finished(); }
  editing = only ? res.fields : null;
  card.replaceChildren(renderSurface(res.a2ui, { prefill: S.answers, context: S.answers, suggest: suggestFor, onAction: (name, c) => act(name, c, res.fields) }));
  card.dataset.engine = res.engine || '';
  const first = card.querySelector('input'); if (first && !matchMedia('(pointer: coarse)').matches) first.focus();
}
const suggestFor = async (spec, v) => (spec.kind === 'name' ? suggestName(v[spec.from[0]]) : spec.kind === 'address' ? suggestAddress(v.postal_jp, v.address_jp) : '');
const retryBtn = () => { const b = el('button', '', 'もう一度'); b.type = 'button'; b.onclick = () => nextCard(editing); return b; };

function miss(text) {
  const msg = document.querySelector('#card .a-miss') || el('p', 'a-miss');
  msg.textContent = text; document.querySelector('#card .a-row').before(msg);
}
function act(name, c, fields) {
  const vals = (c && c.answers) || {};
  if (name === 'answer') {
    const missing = fields.filter(id => !BY_ID[id].optional && empty(vals[id]));
    document.querySelectorAll('#card .a-field').forEach(w => w.classList.toggle('bad', missing.includes(w.dataset.field)));
    if (missing.length) return miss('赤い枠の質問に答えてください。分からなければ「あとで書く」で先に進めます。');
    const country = vals.c_country ?? S.answers.c_country, purpose = vals.c_purpose ?? S.answers.c_purpose;
    if (fields.includes('c_country') || fields.includes('c_purpose')) {
      if (!ROUTE[`${country}-${purpose}`]) {
        const ok = Object.keys(PURPOSES).filter(p => ROUTE[`${country}-${p}`]).map(p => PURPOSES[p]);
        return miss(`${COUNTRIES[country]}の${PURPOSES[purpose]}は、まだ入っていません。${ok.length ? `${COUNTRIES[country]}は「${ok.join('・')}」を選べます。` : ''}`);
      }
    }
    for (const id of fields) {
      const v = vals[id];
      S.answers[id] = typeof v === 'string' ? v.trim() : v;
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
  if (!was && planFor(S.answers) && !S.focus && fields.some(id => ['start', 'plan'].includes(BY_ID[id].group)) && planned()) { renderAll(); pickFirst(); return tab('plan'); }
  nextCard();
}
// With a plan, the questions wait until a paper is chosen in the overview
function pickFirst() {
  const box = el('div', 'a-col');
  box.append(el('div', 'a-who', 'Sello · 案内役'), el('h3', 'a-title', '次は、全体図で書類を確認'),
    el('p', 'a-lead', '要る書類と取り方を「全体図」にまとめました。'));
  const row = el('div', 'a-row'), b = el('button', '', '全体図を見る'); b.type = 'button'; b.onclick = () => tab('plan');
  row.append(b); box.append(row); $('card').replaceChildren(box);
}

function finished() {
  if (S.focus) {
    const d = S.focus, box = el('div', 'a-col');
    box.append(el('div', 'a-who', 'Sello · 案内役'), el('h3', 'a-title', `${DOCS[d].short}の質問は終わりです`),
      el('p', 'a-lead', 'PDF をダウンロードして、内容を確かめてください。ほかの書類は全体図から。'));
    const row = el('div', 'a-row');
    const back = el('button', 'ghost', '全体図に戻る'); back.type = 'button'; back.onclick = () => { S.focus = null; save(); tab('plan'); };
    const dl = el('button', '', 'PDF をダウンロード'); dl.type = 'button'; dl.onclick = () => download(d, dl);
    row.append(back, dl); box.append(row); $('card').replaceChildren(box); return;
  }
  if (planFor(S.answers)) return pickFirst();
  const box = el('div', 'a-col');
  box.append(el('div', 'a-who', 'Sello · 案内役'), el('h3', 'a-title', '質問はここまでです'),
    el('p', 'a-lead', '右の「PDF」で書類をダウンロードできます。先に「チェック」で、まちがいがないか見てください。'));
  const row = el('div', 'a-row');
  const r = el('button', 'ghost', '手順と根拠'); r.type = 'button'; r.onclick = () => tab('route');
  const b = el('button', '', 'チェックを見る'); b.type = 'button'; b.onclick = () => tab('check');
  row.append(r, b); box.append(row);
  $('card').replaceChildren(box);
}

// ---------------------------------------------------------------- documents and PDFs
function renderDocs(findings) {
  const box = $('docs'), v = view(S.answers), prog = progress(S.answers, S.status);
  box.replaceChildren();
  if (!v.route) { box.append(el('p', 'sub', '最初の質問で、行き先と目的を選びます。')); return; }
  for (const d of v.docs) {
    const info = DOCS[d], p = prog[d] || { done: 0, total: 0 };
    const errs = findings.filter(x => x.level === 'error' && x.docs.includes(d)).length;
    const row = el('div', 'doc'), head = el('div', 'doc-head');
    head.append(el('b', '', d === 'sheet' ? `${COUNTRIES[v.c_country]}・${info.short}` : info.short), el('span', 'sub', `${p.done} / ${p.total}`));
    const bar = el('div', 'bar'), fill = el('i'); fill.style.width = `${p.total ? Math.round(p.done / p.total * 100) : 0}%`; bar.append(fill);
    const foot = el('div', 'doc-foot');
    foot.append(el('span', errs ? 'st bad' : 'st ok', errs ? `要修正 ${errs}` : 'エラーなし'));
    const kind = el('span', 'sub', info.kind === 'pdf' ? '公式様式に記入' : '記入シート');
    const btn = el('button', 'ghost small', 'PDF'); btn.type = 'button'; btn.onclick = () => download(d, btn);
    const right = el('div', 'doc-btns'); right.append(kind, btn);
    foot.append(right); row.append(head, bar, foot); box.append(row);
  }
}
async function download(doc, btn) {
  btn.disabled = true; const t = btn.textContent; btn.textContent = '作成中…';
  try {
    const bytes = doc === 'es_visa' ? await fillSpanishVisa(S.answers, S.status)
      : await buildSheet(doc, S.answers, S.status, { attachments: DOCS[doc].needs || [] });
    const a = el('a'); a.href = URL.createObjectURL(new Blob([bytes], { type: 'application/pdf' }));
    a.download = `sello-${doc === 'sheet' ? `${S.answers.c_country}-${S.answers.c_purpose}` : doc}.pdf`;
    document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  } catch (e) { alert('PDF を作れませんでした。もう一度試してください。'); console.error(e); }
  finally { btn.disabled = false; btn.textContent = t; }
}

// ---------------------------------------------------------------- the route: steps, requirements and their official sources
function link(url, text) { const a = el('a', 'src', text || new URL(url).hostname.replace(/^www\./, '')); a.href = url; a.target = '_blank'; a.rel = 'noopener noreferrer'; return a; }
function renderRoute() {
  const box = $('route'), v = view(S.answers), r = v.route;
  box.replaceChildren();
  if (!r) { box.append(el('p', 'sub', '最初の質問で、行き先と目的を選ぶと、ここに手順と根拠が出ます。')); return; }
  box.append(el('p', 'kicker', `${COUNTRIES[r.country]}・${PURPOSES[r.purpose]}`), el('h2', 'route-title', r.visa), el('p', 'sub', METHOD[r.method] || ''));
  const list = (title, items) => {
    if (!items.length) return;
    box.append(el('h3', 'route-h', title));
    const ol = el('ol', 'steps');
    for (const [t, src] of items) { const li = el('li'); li.append(el('span', '', t), document.createTextNode(' '), link(src, '↗')); ol.append(li); }
    box.append(ol);
  };
  if (r.video) {
    const d = el('details', 'goal-more howto'), vs = el('summary', '', `▶ ${r.video.title.replace(/^解説動画：/, '動画：')}`);
    const vid = el('video'); vid.src = r.video.src; vid.controls = true; vid.preload = 'none'; vid.playsInline = true;
    d.append(vs, vid, el('p', 'sub', '画面は公式の案内をもとに再構成。入力例は架空です。')); box.append(d);
  }
  list('手順', r.steps);
  list('条件と、そろえるもの', r.needs);
  for (const d of v.docs) if (DOCS[d].needs && d !== 'sheet') list(`${DOCS[d].short}で、そろえるもの`, DOCS[d].needs);
  const srcs = [...new Set([...r.steps, ...r.needs].map(([, s]) => s))];
  box.append(el('h3', 'route-h', '公式ページ'));
  const ul = el('ul', 'links'); for (const s of srcs) { const li = el('li'); li.append(link(s, s)); ul.append(li); } box.append(ul);
  if (r.purpose === 'study' && NU[r.country]) {
    box.append(el('h3', 'route-h', '日本大学の協定校（2026年度）'));
    const u = el('ul', 'links'); for (const [n, s] of NU[r.country]) { const li = el('li'); li.append(el('span', '', `${n}　`), link(s, '募集ページ')); u.append(li); } box.append(u);
  }
  box.append(el('p', 'sub note', '手順と条件は、公式ページに書いてあることだけを載せています。書いていないこと（金額など）は載せず、リンク先で確かめてもらう形にしています。'));
}

// ---------------------------------------------------------------- the overview: goals → documents → how to get each
function lines(list, cls = 'pl-lines') {
  const ul = el('ul', cls);
  for (const [t, u] of list || []) { const li = el('li'); li.append(el('span', '', t), document.createTextNode(' '), link(u, '↗')); ul.append(li); }
  return ul;
}
function renderPlan() {
  const box = $('plan'); box.replaceChildren();
  const goals = goalsFor(S.answers), got = S.got || {};
  if (!goals.length) {
    box.append(el('p', 'sub', view(S.answers).route ? 'この行き先の全体図はまだ準備中です。「手順と根拠」を見てください。（いまはスペインの留学から作っています）' : '最初の質問で、行き先と目的を選ぶと、ここに要る書類の全体が出ます。'));
    return;
  }
  for (const g of goals) {
    const sec = el('section', 'goal'), done = g.items.filter(i => got[i.id]).length;
    const head = el('div', 'goal-head');
    head.append(el('h2', '', g.name), el('span', 'goal-phase', g.phase), el('span', 'sub goal-count', `${done} / ${g.items.length}`));
    sec.append(head);
    if (g.short) sec.append(el('p', 'goal-short', g.short));
    const more = el('details', 'goal-more'), ms = el('summary', '', '出す所・期限・予約');
    const meta = el('div', 'goal-meta');
    for (const [k, list] of [['出す所', g.where], ['期限', g.deadline], ['予約', g.booking], ['注意', g.notes]]) {
      if (list && list.length) { meta.append(el('div', 'k', k)); meta.append(lines(list)); }
    }
    more.append(ms, meta); sec.append(more);
    if (g.video) {
      const d = el('details', 'goal-more howto'), vs = el('summary', '', `▶ ${g.video.title.replace(/^解説動画：/, '動画：')}`);
      const vid = el('video'); vid.src = g.video.src; vid.controls = true; vid.preload = 'none'; vid.playsInline = true;
      d.append(vs, vid, el('p', 'sub', '画面は公式の案内をもとに再構成。入力例は架空です。')); sec.append(d);
    }
    if (g.id === 'es_visa' && S.answers.c_consulate !== 'osaka') sec.append(mailer());
    const items = el('div', 'items');
    for (const it of g.items) {
      const row = el('details', `item${got[it.id] ? ' got' : ''}`), sum = el('summary');
      const cb = el('input'); cb.type = 'checkbox'; cb.checked = !!got[it.id]; cb.title = 'そろった';
      cb.onclick = e => e.stopPropagation();
      cb.onchange = () => { S.got = { ...(S.got || {}), [it.id]: cb.checked }; save(); renderPlan(); };
      sum.append(cb, el('span', 'item-name', it.name));
      const tags = el('span', 'item-tags');
      if (it.doc) tags.append(el('span', 'chip fill', 'Sello で記入'));
      if (it.booking) tags.append(el('span', 'chip', '予約'));
      for (const p of it.after || []) tags.append(el('span', 'chip', PROCESSES[p].short));
      sum.append(tags); row.append(sum);
      const body = el('div', 'item-body');
      for (const [k, list] of [['何が要るか', it.need], ['取り方', it.get], ['予約', it.booking]]) {
        if (list && list.length) { body.append(el('div', 'k', k)); body.append(lines(list)); }
      }
      for (const p of it.after || []) { const P = PROCESSES[p]; body.append(el('div', 'k', `そのあと：${P.name}`)); body.append(lines([...P.what, ...P.steps])); }
      if (it.doc) {
        const b = el('button', '', 'Sello で記入する'); b.type = 'button';
        b.onclick = () => { S.focus = it.doc; save(); tab('ask'); nextCard(); };
        const r = el('div', 'a-row left'); r.append(b); body.append(r);
      }
      row.append(body); items.append(row);
    }
    sec.append(items); box.append(sec);
  }
}

// The embassy booking e-mail, ready to send from the user's own mail app
function mailer() {
  const box = el('details', 'goal-more mailer'), days = (S.mail && S.mail.days) || [];
  box.open = !!(S.mail && S.mail.open);
  box.ontoggle = () => { S.mail = { ...(S.mail || {}), open: box.open }; save(); };
  box.append(el('summary', '', '✉ 予約メールを作る（東京の大使館）'));
  const row = el('div', 'choices'); row.setAttribute('role', 'group'); row.setAttribute('aria-label', '希望の曜日');
  for (const [d, j] of DAYS) {
    const b = el('button', days.includes(d) ? 'on' : '', `${j}曜日`); b.type = 'button'; b.setAttribute('aria-pressed', String(days.includes(d)));
    b.onclick = () => { const cur = (S.mail && S.mail.days) || []; S.mail = { open: true, days: cur.includes(d) ? cur.filter(x => x !== d) : [...cur, d] }; save(); renderPlan(); };
    row.append(b);
  }
  box.append(el('div', 'k', '希望の曜日（いくつでも）'), row);
  const m = citaMail(S.answers, days);
  const pre = el('pre', 'mail-body'); pre.textContent = `宛先：${m.to}\n件名：${m.subject}\n\n${m.body}`;
  box.append(pre);
  if (m.missing.length) box.append(el('p', 'a-miss', `未入力：${m.missing.join('、')}`));
  const acts = el('div', 'a-row left');
  const open = el('a', 'btnlike', 'メールアプリで開く'); open.href = m.mailto;
  const copy = el('button', 'ghost', '本文をコピー'); copy.type = 'button';
  copy.onclick = async () => { try { await navigator.clipboard.writeText(m.body); copy.textContent = 'コピーしました'; } catch (_) { copy.textContent = 'コピーできませんでした'; } };
  acts.append(open, copy); box.append(acts);
  box.append(el('p', 'sub', 'あなたのメールアプリから送ります。予約は1人1通。'));
  return box;
}

// ---------------------------------------------------------------- the check
const LEVEL = { error: ['要修正', 'bad'], warn: ['確認', 'warn'], info: ['参考', 'info'] };
function renderFindings(findings) {
  const box = $('findings'), badge = $('badge'), v = view(S.answers);
  box.replaceChildren();
  if (!v.route) { box.append(el('p', 'sub', '質問に答えると、ここで誤りを確かめられます。')); badge.hidden = true; return; }
  const errs = findings.filter(x => x.level === 'error');
  badge.hidden = !errs.length; badge.textContent = errs.length;
  box.append(el('p', 'lead-inline', errs.length ? `直したほうがよいところが ${errs.length} 件あります。` : '書類を止めるような誤りは見つかりませんでした。'));
  for (const x of findings) {
    const [tag, cls] = LEVEL[x.level], row = el('div', `finding ${cls}`);
    row.append(el('span', 'tag2', tag));
    const body = el('div', 'fbody'); body.append(el('p', '', x.msg));
    const meta = el('span', 'sub');
    if (x.docs.length) meta.append(document.createTextNode(x.docs.map(d => DOCS[d].short).join('・')));
    if (x.src) { if (x.docs.length) meta.append(document.createTextNode('　')); meta.append(link(x.src, '根拠 ↗')); }
    body.append(meta); row.append(body);
    if (x.field && x.level !== 'info' && BY_ID[x.field]) { const b = el('button', 'ghost small', '直す'); b.type = 'button'; b.onclick = () => { tab('ask'); nextCard([x.field]); }; row.append(b); }
    box.append(row);
  }
}

// ---------------------------------------------------------------- answers
function shown(f, v) {
  const x = S.answers[f.id];
  if (S.status[f.id] === 'skipped') return f.optional && empty(x) ? '（なし）' : '（あとで書く）';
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
      const b = el('button', 'ghost small', '直す'); b.type = 'button'; b.onclick = () => { tab('ask'); nextCard([f.id]); };
      row.append(b); list.append(row);
    }
    box.append(list);
  }
  if (!any) box.append(el('p', 'sub', 'まだ答えはありません。'));
}

function renderAll() {
  const findings = view(S.answers).route ? check(S.answers, S.status) : [];
  renderDocs(findings); renderRoute(); renderPlan(); renderFindings(findings); renderAnswers();
}

// ---------------------------------------------------------------- tabs and buttons
function tab(name) {
  document.querySelectorAll('.tabs [role=tab]').forEach(b => b.setAttribute('aria-selected', String(b.dataset.tab === name)));
  document.querySelectorAll('[data-panel]').forEach(p => { p.hidden = p.dataset.panel !== name; });
  renderAll();
}
document.querySelectorAll('.tabs [role=tab]').forEach(b => { b.onclick = () => tab(b.dataset.tab); });
$('btn-sample').onclick = () => {
  if (Object.keys(S.answers).length && !confirm('いまの答えを消して、例（架空の学生）を読み込みますか？')) return;
  S = { answers: structuredClone(SAMPLE), status: Object.fromEntries(Object.entries(SAMPLE).map(([k, x]) => [k, x === '' ? 'skipped' : 'done'])) };
  save(); renderAll(); nextCard();
};
$('btn-reset').onclick = () => {
  if (!confirm('答えをすべて消します。よろしいですか？（「書き出す」で保存してからが安全です）')) return;
  S = { answers: {}, status: {} }; save(); renderAll(); tab('ask'); nextCard();
};
$('btn-export').onclick = () => {
  const blob = new Blob([JSON.stringify({ app: 'sello', version: 2, ...S }, null, 2)], { type: 'application/json' });
  const a = el('a'); a.href = URL.createObjectURL(blob); a.download = 'sello-answers.json'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000);
};
$('file-import').onchange = async e => {
  const f = e.target.files[0]; if (!f) return;
  try {
    const d = JSON.parse(await f.text());
    if (!d || d.app !== 'sello' || typeof d.answers !== 'object') throw new Error();
    S = { answers: d.answers, status: d.status || {} }; save(); renderAll(); nextCard();
  } catch (_) { alert('Sello で書き出したファイルではないようです。'); }
  e.target.value = '';
};

renderAll(); nextCard();
