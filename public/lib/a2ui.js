// A small A2UI v0.9 renderer (basic catalog) for Sello's question cards.
//
// The server sends A2UI messages (createSurface → updateComponents → updateDataModel), never HTML. Only these
// components are drawn, each with Sello's own parts; anything else is skipped, and every string goes in as text:
//   Column · Row · Text (caption | h3 | body) · TextField · DateTimeInput (date) · ChoicePicker (single | multiple) · Button
// prefill: values to put into the data model before drawing (the user's earlier answers, kept in this browser).
// onAction(name, context, model) is called when a Button fires; context values with { path } are read from the model.

// paths come from cards and saved answers: a segment like __proto__ must never reach the object's prototype
const BAD = new Set(['__proto__', 'prototype', 'constructor']);
const keysOf = path => { const ks = String(path || '').split('/').filter(Boolean); return ks.some(k => BAD.has(k)) ? null : ks; };
const get = (obj, path) => (keysOf(path) || []).reduce((o, k) => (o != null && Object.hasOwn(o, k) ? o[k] : undefined), keysOf(path) ? obj : undefined);
function set(obj, path, v) {
  const keys = keysOf(path); if (!keys || !keys.length) return; let o = obj;
  for (const k of keys.slice(0, -1)) o = o[k] = (Object.hasOwn(o, k) && o[k] && typeof o[k] === 'object') ? o[k] : {};
  o[keys[keys.length - 1]] = v;
}
const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = String(text); return e; };
// a field Sello just filled in ("same as", a suggestion) glows once, so the eye finds it
const flash = inp => { inp.classList.remove('flash'); void inp.offsetWidth; inp.classList.add('flash'); inp.addEventListener('animationend', () => inp.classList.remove('flash'), { once: true }); };
const str = v => (v && typeof v === 'object' && 'literalString' in v ? v.literalString : v == null ? '' : String(v));
let uid = 0;

export function readSurface(messages) {
  const s = { surfaceId: '', components: new Map(), model: {} };
  for (const m of messages || []) {
    if (!m || typeof m !== 'object') continue;
    if (m.createSurface) s.surfaceId = m.createSurface.surfaceId;
    if (m.updateComponents) for (const c of m.updateComponents.components || []) if (c && c.id) s.components.set(c.id, c);
    if (m.updateDataModel) {
      const { path, value } = m.updateDataModel;
      if (!path || path === '/') s.model = structuredClone(value || {}); else set(s.model, path, structuredClone(value));
    }
  }
  return s;
}


// A long list (e.g. the country): a text box that narrows the candidates as you type (hiragana, katakana or English).
const kata = s => String(s || '').normalize('NFKC').toLowerCase().replace(/[ぁ-ゖ]/g, ch => String.fromCharCode(ch.charCodeAt(0) + 0x60));
export function renderSurface(messages, { onAction, prefill = {}, context = {}, suggest = null } = {}) {
  const s = readSurface(messages), model = s.model;
  for (const [k, v] of Object.entries(prefill)) if (get(model, `/answers/${k}`) !== undefined && v != null) set(model, `/answers/${k}`, structuredClone(v));
  const root = el('div', 'a2ui');

  const fieldBox = (c, cls) => {
    const wrap = el('div', 'a-field ' + (cls || ''));
    const path = c.value && c.value.path;
    if (path) wrap.dataset.field = path.split('/').pop();
    return wrap;
  };
  function combo(c, wrap, gid, path) {
    const lab = el('label', 'lbl', str(c.label)); lab.htmlFor = gid; wrap.appendChild(lab);
    const box = el('div', 'cb'), inp = el('input', 'in'), list = el('ul', 'cb-list');
    const lid = `${gid}-list`; list.id = lid; list.setAttribute('role', 'listbox'); list.hidden = true;
    inp.id = gid; inp.type = 'text'; inp.autocomplete = 'off'; inp.placeholder = '入力して絞り込む（例：すぺ、spain）';
    inp.setAttribute('role', 'combobox'); inp.setAttribute('aria-controls', lid); inp.setAttribute('aria-expanded', 'false'); inp.setAttribute('aria-autocomplete', 'list');
    const opts = (c.options || []).map(o => ({ value: o.value, label: str(o.label), keys: kata([str(o.label), o.value, ...(o.keywords || [])].join(' ')) }));
    const chosen = opts.find(o => o.value === get(model, path)); if (chosen) inp.value = chosen.label;
    let shown = [], active = -1;
    const open = on => { list.hidden = !on; inp.setAttribute('aria-expanded', String(on)); };
    const pick = o => { inp.value = o.label; set(model, path, o.value); wrap.classList.remove('bad'); open(false); };
    const paint = () => list.querySelectorAll('li').forEach((li, i) => { li.classList.toggle('active', i === active); li.setAttribute('aria-selected', String(i === active)); if (i === active) li.scrollIntoView({ block: 'nearest' }); });
    const fill = () => {
      const q = kata(inp.value.trim()), cur = opts.find(o => o.value === get(model, path));
      const starts = o => o.keys.split(' ').some(k => k.startsWith(q));
      shown = !q || (cur && cur.label === inp.value) ? opts : [...opts.filter(starts), ...opts.filter(o => !starts(o) && o.keys.includes(q))];
      list.replaceChildren(); active = shown.length ? 0 : -1;
      if (!shown.length) list.appendChild(el('li', 'cb-none', '見つかりません'));
      shown.forEach((o, i) => { const li = el('li', '', o.label); li.setAttribute('role', 'option'); li.id = `${lid}-${i}`; li.onmousedown = e => { e.preventDefault(); pick(o); }; list.appendChild(li); });
      paint(); open(true);
    };
    inp.onfocus = fill; inp.onclick = fill;
    inp.oninput = () => { set(model, path, ''); fill(); const exact = opts.find(o => o.label === inp.value.trim()); if (exact) set(model, path, exact.value); };
    inp.onkeydown = e => {
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); if (list.hidden) fill(); active = Math.max(0, Math.min(shown.length - 1, active + (e.key === 'ArrowDown' ? 1 : -1))); paint(); }
      else if (e.key === 'Enter' && !list.hidden && shown[active]) { e.preventDefault(); pick(shown[active]); }
      else if (e.key === 'Escape') open(false);
    };
    inp.onblur = () => { open(false); const cur = opts.find(o => o.value === get(model, path)); inp.value = cur ? cur.label : (shown.length === 1 ? (pick(shown[0]), shown[0].label) : inp.value); };
    box.append(inp, list); wrap.appendChild(box); return wrap;
  }
  const labelFor = (wrap, c, id) => { if (c.label) { const l = el('label', 'lbl', str(c.label)); if (id) l.htmlFor = id; wrap.appendChild(l); } };

  function draw(id, depth = 0) {
    const c = s.components.get(id); if (!c || depth > 6) return null;
    switch (c.component) {
      case 'Column': case 'Row': {
        const box = el('div', c.component === 'Row' ? 'a-row' : 'a-col');
        for (const k of c.children || []) { const n = draw(k, depth + 1); if (n) box.appendChild(n); }
        return box;
      }
      case 'Text': {
        const v = c.variant;
        if (v === 'h3') return el('h3', 'a-title', str(c.text));
        if (v === 'caption') return el('div', c.id === 'who' ? 'a-who' : 'a-hint', str(c.text));
        return el('p', 'a-lead', str(c.text));
      }
      case 'ChoicePicker': {
        const wrap = fieldBox(c);
        const multi = c.variant === 'multipleSelection', path = c.value && c.value.path;
        const gid = `a2ui-${++uid}`;
        if (!multi && c.displayStyle === 'dropdown') return combo(c, wrap, gid, path);
        const head = el('div', 'lbl', str(c.label)); head.id = gid; wrap.appendChild(head);
        const seg = el('div', 'choices'); seg.setAttribute('role', multi ? 'group' : 'radiogroup'); seg.setAttribute('aria-labelledby', gid);
        const cur = () => { const v = get(model, path); return multi ? (Array.isArray(v) ? v : []) : v; };
        const paint = () => seg.querySelectorAll('button').forEach(b => {
          const on = multi ? cur().includes(b.dataset.value) : cur() === b.dataset.value;
          b.classList.toggle('on', on); b.setAttribute(multi ? 'aria-pressed' : 'aria-checked', String(on));
        });
        for (const o of (c.options || []).slice(0, 40)) {
          const b = el('button', '', str(o.label)); b.type = 'button'; b.dataset.value = o.value;
          if (!multi) b.setAttribute('role', 'radio');
          b.onclick = () => {
            if (multi) { const v = cur(); set(model, path, v.includes(o.value) ? v.filter(x => x !== o.value) : [...v, o.value]); }
            else set(model, path, o.value);
            wrap.classList.remove('bad'); paint();
          };
          seg.appendChild(b);
        }
        paint(); wrap.appendChild(seg); return wrap;
      }
      case 'DateTimeInput': {
        const wrap = fieldBox(c, 'a-date'), iid = `a2ui-${++uid}`;
        labelFor(wrap, c, iid);
        const inp = el('input', 'in'); inp.type = 'date'; inp.id = iid; inp.value = get(model, c.value && c.value.path) || '';
        inp.min = '1920-01-01'; inp.max = '2045-12-31';
        inp.onchange = () => { set(model, c.value && c.value.path, inp.value); wrap.classList.remove('bad'); };
        wrap.appendChild(inp); return wrap;
      }
      case 'TextField': {
        const wrap = fieldBox(c), iid = `a2ui-${++uid}`;
        labelFor(wrap, c, iid);
        const inp = el('input', 'in'); inp.id = iid; inp.maxLength = 200;
        inp.type = c.textFieldType === 'number' ? 'number' : 'text';
        if (c.textFieldType === 'number') inp.inputMode = 'decimal';
        inp.placeholder = str(c.placeholder); inp.value = get(model, c.value && c.value.path) ?? '';
        inp.autocomplete = 'off';
        inp.oninput = () => { set(model, c.value && c.value.path, inp.value); wrap.classList.remove('bad'); if (sug) sug.mine = inp.value !== sug.last; };
        wrap.appendChild(inp);
        // Sello extension: a suggested value (romaji from katakana, or from the postcode and kanji address). It never
        // overwrites what the user typed; the note says it is a suggestion and can be changed.
        let sug = null;
        if (c.suggest && suggest) {
          const note = el('div', 'a-sug'); note.hidden = true; wrap.appendChild(note);
          sug = { spec: c.suggest, inp, note, path: c.value.path, last: '', mine: !!inp.value };
          suggesters.push(sug);
        }
        // Sello extension: "same as" buttons — copy an answer already given (father's name into the guardian's, one's
        // own address into the guarantor's). Shown only for answers that exist; the value is copied, never linked.
        if (Array.isArray(c.same) && c.same.length) {
          const row = el('div', 'a-same'); wrap.appendChild(row);
          const fill = () => {
            const vals = { answers: { ...(context || {}), ...(model.answers || {}) } };
            row.replaceChildren();
            for (const o of c.same) {
              const v = (o.paths || []).map(p => String(get(vals, p) ?? '').trim()).filter(Boolean).join(', ');
              if (!v || v === inp.value.trim()) continue;
              const b = el('button', 'ghost small', `${str(o.label)}：${v}`); b.type = 'button';
              b.onclick = () => { inp.value = v; flash(inp); set(model, c.value.path, v); wrap.classList.remove('bad'); if (sug) sug.mine = true; fill(); };
              row.appendChild(b);
            }
            row.hidden = !row.childElementCount;
          };
          samers.push(fill);
        }
        return wrap;
      }
      case 'Button': {
        const label = s.components.get(c.child);
        const b = el('button', c.variant === 'primary' ? '' : 'ghost', label ? str(label.text) : ''); b.type = 'button';
        b.onclick = () => {
          const ev = (c.action && c.action.event) || {}, ctx = {};
          for (const [k, v] of Object.entries(ev.context || {})) ctx[k] = v && typeof v === 'object' && !Array.isArray(v) && 'path' in v ? structuredClone(get(model, v.path)) : v;
          onAction && onAction(String(ev.name || ''), ctx, model, root);
        };
        return b;
      }
      default: return null;
    }
  }
  const suggesters = [], samers = [];
  async function runSuggest() {
    for (const g of suggesters) {
      const vals = { ...context, ...(model.answers || {}) };
      const v = await suggest(g.spec, vals);
      if (!v || g.mine) continue;
      if (v !== g.inp.value) flash(g.inp);
      g.last = v; g.inp.value = v; set(model, g.path, v);
      g.note.textContent = g.spec.kind === 'pref' ? '本籍の都道府県から提案しました。違っていたら直してください。' : g.spec.kind === 'address' ? '郵便番号と住所から提案しました。違っていたら直してください。' : 'カタカナから提案しました（パスポートのヘボン式）。違っていたら直してください。';
      g.note.hidden = false;
    }
  }
  root.addEventListener('input', e => { if (!suggesters.some(g => g.inp === e.target)) runSuggest(); samers.forEach(f => f()); });
  const tree = draw('root');
  if (tree) root.appendChild(tree);
  if (suggesters.length) runSuggest();
  samers.forEach(f => f());
  return root;
}
