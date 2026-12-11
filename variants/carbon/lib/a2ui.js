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

// ---------------------------------------------------------------- accessibility helpers
// aria-describedby is a list of ids: add or drop one
export function describe(node, id, on = true) {
  if (!node || !id) return;
  const ids = (node.getAttribute('aria-describedby') || '').split(/\s+/).filter(x => x && x !== id);
  if (on) ids.push(id);
  if (ids.length) node.setAttribute('aria-describedby', ids.join(' ')); else node.removeAttribute('aria-describedby');
}
// a field's own control (input, combobox or the group of choices) carries data-ctl
export const controlOf = wrap => wrap && wrap.querySelector('[data-ctl]');
// mark a field as missing or wrong: aria-invalid on its control, and the message as text linked to it (not colour only);
// msg null clears it
export function setInvalid(wrap, msg) {
  if (!wrap) return;
  const ctl = controlOf(wrap); let err = wrap.querySelector(':scope > .a-err');
  if (!msg) {
    wrap.classList.remove('bad');
    if (ctl) { ctl.removeAttribute('aria-invalid'); if (err) describe(ctl, err.id, false); }
    if (err) err.remove();
    return;
  }
  wrap.classList.add('bad');
  if (!err) { err = el('p', 'a-err'); err.id = `a2ui-err-${++uid}`; const lab = wrap.querySelector(':scope > .lbl'); lab ? lab.after(err) : wrap.prepend(err); }
  err.textContent = msg;
  if (ctl) { ctl.setAttribute('aria-invalid', 'true'); describe(ctl, err.id, true); }
}
const clear = wrap => setInvalid(wrap, null);
// one choice among buttons (role=radio): one tab stop, arrow keys move and choose (WAI-ARIA radio group)
export function rovingRadio(group) {
  const items = () => [...group.querySelectorAll('[role=radio]')];
  const sync = () => { const all = items(), on = all.find(b => b.getAttribute('aria-checked') === 'true') || all[0]; all.forEach(b => { b.tabIndex = b === on ? 0 : -1; }); };
  group.addEventListener('keydown', e => {
    const all = items(), i = all.indexOf(document.activeElement); if (i < 0) return;
    const to = { ArrowRight: i + 1, ArrowDown: i + 1, ArrowLeft: i - 1, ArrowUp: i - 1, Home: 0, End: all.length - 1 }[e.key];
    if (to == null) return;
    e.preventDefault();
    const b = all[(to + all.length) % all.length]; b.focus(); b.click();
  });
  sync();
  return sync;
}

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

  // the text under a field (a hint) is linked to it; ids are unique to this surface
  const pid = `a2ui-${++uid}`, tid = id => `${pid}-${id}`;
  const opt = (lab, c) => { if (c.optional) lab.appendChild(el('span', 'opt', '（任意）')); };
  // control: the input or group that is the field; marks it required, links its hint, and names it for error messages
  const ctl = (node, c) => {
    node.dataset.ctl = '';
    if (!c.optional) node.setAttribute('aria-required', 'true');
    for (const h of [].concat(c.describedBy || [])) if (s.components.has(h)) describe(node, tid(h));
    return node;
  };
  const fieldBox = (c, cls) => {
    const wrap = el('div', 'a-field ' + (cls || ''));
    const path = c.value && c.value.path;
    if (path) wrap.dataset.field = path.split('/').pop();
    return wrap;
  };
  function combo(c, wrap, gid, path) {
    const lab = el('label', 'lbl', str(c.label)); lab.htmlFor = gid; lab.id = `${gid}-lbl`; opt(lab, c); wrap.appendChild(lab);
    const box = el('div', 'cb'), inp = el('input', 'in'), list = el('ul', 'cb-list');
    const lid = `${gid}-list`; list.id = lid; list.setAttribute('role', 'listbox'); list.setAttribute('aria-labelledby', lab.id); list.hidden = true;
    ctl(inp, c);
    inp.id = gid; inp.type = 'text'; inp.autocomplete = 'off'; inp.placeholder = '入力して絞り込む（例：すぺ、spain）';
    inp.setAttribute('role', 'combobox'); inp.setAttribute('aria-controls', lid); inp.setAttribute('aria-expanded', 'false'); inp.setAttribute('aria-autocomplete', 'list');
    const opts = (c.options || []).map(o => ({ value: o.value, label: str(o.label), keys: kata([str(o.label), o.value, ...(o.keywords || [])].join(' ')) }));
    const chosen = opts.find(o => o.value === get(model, path)); if (chosen) inp.value = chosen.label;
    let shown = [], active = -1;
    // the option the arrow keys are on is told to screen readers with aria-activedescendant (focus stays in the box)
    const open = on => { list.hidden = !on; inp.setAttribute('aria-expanded', String(on)); if (!on) inp.removeAttribute('aria-activedescendant'); };
    const pick = o => { inp.value = o.label; set(model, path, o.value); clear(wrap); open(false); };
    const paint = () => {
      list.querySelectorAll('li[role=option]:not([aria-disabled])').forEach((li, i) => { li.classList.toggle('active', i === active); li.setAttribute('aria-selected', String(i === active)); if (i === active) li.scrollIntoView({ block: 'nearest' }); });
      if (active >= 0 && !list.hidden) inp.setAttribute('aria-activedescendant', `${lid}-${active}`); else inp.removeAttribute('aria-activedescendant');
    };
    const fill = () => {
      const q = kata(inp.value.trim()), cur = opts.find(o => o.value === get(model, path));
      const starts = o => o.keys.split(' ').some(k => k.startsWith(q));
      shown = !q || (cur && cur.label === inp.value) ? opts : [...opts.filter(starts), ...opts.filter(o => !starts(o) && o.keys.includes(q))];
      list.replaceChildren(); active = shown.length ? 0 : -1;
      if (!shown.length) { const none = el('li', 'cb-none', '見つかりません'); none.setAttribute('role', 'option'); none.setAttribute('aria-disabled', 'true'); none.id = `${lid}-none`; list.appendChild(none); }
      shown.forEach((o, i) => { const li = el('li', '', o.label); li.setAttribute('role', 'option'); li.id = `${lid}-${i}`; li.onmousedown = e => e.preventDefault(); li.onclick = () => pick(o); list.appendChild(li); });
      open(true); paint();
      if (!shown.length) inp.setAttribute('aria-activedescendant', `${lid}-none`);
    };
    // focus moved here by Sello (a missing answer) does not open the list over the messages; typing or a click does
    inp.onfocus = () => { if (inp.dataset.quiet) delete inp.dataset.quiet; else fill(); }; inp.onclick = fill;
    inp.oninput = () => { set(model, path, ''); fill(); const exact = opts.find(o => o.label === inp.value.trim()); if (exact) set(model, path, exact.value); };
    inp.onkeydown = e => {
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); if (list.hidden) fill(); active = Math.max(0, Math.min(shown.length - 1, active + (e.key === 'ArrowDown' ? 1 : -1))); paint(); }
      else if (e.key === 'Enter' && !list.hidden && shown[active]) { e.preventDefault(); pick(shown[active]); }
      else if (e.key === 'Escape') open(false);
    };
    inp.onblur = () => { open(false); const cur = opts.find(o => o.value === get(model, path)); inp.value = cur ? cur.label : (shown.length === 1 ? (pick(shown[0]), shown[0].label) : inp.value); };
    box.append(inp, list); wrap.appendChild(box); return wrap;
  }
  const labelFor = (wrap, c, id) => { if (c.label) { const l = el('label', 'lbl', str(c.label)); if (id) l.htmlFor = id; opt(l, c); wrap.appendChild(l); } };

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
        // the card's title is the page's second level (h1 is Sello); it takes focus when a new card arrives
        if (v === 'h3') { const h = el('h2', 'a-title', str(c.text)); h.tabIndex = -1; return h; }
        if (v === 'caption') { const t = el('div', c.id === 'who' ? 'a-who' : 'a-hint', str(c.text)); t.id = tid(c.id); return t; }
        return el('p', 'a-lead', str(c.text));
      }
      case 'ChoicePicker': {
        const wrap = fieldBox(c);
        const multi = c.variant === 'multipleSelection', path = c.value && c.value.path;
        const gid = `a2ui-${++uid}`;
        if (!multi && c.displayStyle === 'dropdown') return combo(c, wrap, gid, path);
        const head = el('div', 'lbl', str(c.label)); head.id = gid; opt(head, c); wrap.appendChild(head);
        const seg = el('div', 'choices'); seg.setAttribute('role', multi ? 'group' : 'radiogroup'); seg.setAttribute('aria-labelledby', gid);
        ctl(seg, c);
        const cur = () => { const v = get(model, path); return multi ? (Array.isArray(v) ? v : []) : v; };
        let sync = null;
        const paint = () => {
          seg.querySelectorAll('button').forEach(b => {
            const on = multi ? cur().includes(b.dataset.value) : cur() === b.dataset.value;
            b.classList.toggle('on', on); b.setAttribute(multi ? 'aria-pressed' : 'aria-checked', String(on));
          });
          if (sync) sync();
        };
        for (const o of (c.options || []).slice(0, 40)) {
          const b = el('button', '', str(o.label)); b.type = 'button'; b.dataset.value = o.value;
          if (!multi) b.setAttribute('role', 'radio');
          b.onclick = () => {
            if (multi) { const v = cur(); set(model, path, v.includes(o.value) ? v.filter(x => x !== o.value) : [...v, o.value]); }
            else set(model, path, o.value);
            clear(wrap); paint();
          };
          seg.appendChild(b);
        }
        if (!multi) sync = rovingRadio(seg);
        paint(); wrap.appendChild(seg); return wrap;
      }
      case 'DateTimeInput': {
        const wrap = fieldBox(c, 'a-date'), iid = `a2ui-${++uid}`;
        labelFor(wrap, c, iid);
        const inp = el('input', 'in'); inp.type = 'date'; inp.id = iid; inp.value = get(model, c.value && c.value.path) || '';
        inp.min = '1920-01-01'; inp.max = '2045-12-31'; ctl(inp, c);
        if (c.autocomplete) inp.autocomplete = c.autocomplete;
        inp.onchange = () => { set(model, c.value && c.value.path, inp.value); clear(wrap); };
        wrap.appendChild(inp); return wrap;
      }
      case 'TextField': {
        const wrap = fieldBox(c), iid = `a2ui-${++uid}`;
        labelFor(wrap, c, iid);
        const inp = el('input', 'in'); inp.id = iid; inp.maxLength = 200;
        // Sello extension: inputType (tel / email) and an autocomplete token, only where the answer is the user's own
        inp.type = c.textFieldType === 'number' ? 'number' : ['tel', 'email'].includes(c.inputType) ? c.inputType : 'text';
        if (c.textFieldType === 'number') inp.inputMode = 'decimal';
        inp.placeholder = str(c.placeholder); inp.value = get(model, c.value && c.value.path) ?? '';
        inp.autocomplete = c.autocomplete || 'off'; ctl(inp, c);
        inp.oninput = () => { set(model, c.value && c.value.path, inp.value); clear(wrap); if (sug) sug.mine = inp.value !== sug.last; };
        wrap.appendChild(inp);
        // Sello extension: a suggested value (romaji from katakana, or from the postcode and kanji address). It never
        // overwrites what the user typed; the note says it is a suggestion and can be changed.
        let sug = null;
        if (c.suggest && suggest) {
          const note = el('div', 'a-sug'); note.hidden = true; note.id = `${iid}-sug`; note.setAttribute('role', 'status'); wrap.appendChild(note);
          describe(inp, note.id);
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
              b.onclick = () => { inp.value = v; flash(inp); set(model, c.value.path, v); clear(wrap); if (sug) sug.mine = true; fill(); };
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
