// Draws the frame at time t of a walk-through script. Deterministic: seek(t) rebuilds the scene and replays the
// actions up to t, so frames can be captured one by one (render.py).
//
// script = { title: {kicker, h1, p, dur}, steps: [{ scene, label, text, dur, actions: [...] }], end: {h1, items, dur} }
// actions: move{to} · click · open{on} · pick{on, text} · type{on, text} · check{on} · hl{on} · unhl · scroll{to} · wait{s}
import { SCENES as BASE } from './scenes.js';
let SCENES = BASE;  // a script may add its own scenes file: "scenes": "scenes-fr.js"

const $ = id => document.getElementById(id);
const ease = p => (p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2);
const LEN = { move: () => 0.9, click: () => 0.35, open: () => 0.45, pick: () => 0.55, type: a => 0.3 + 0.055 * a.text.length,
  check: () => 0.25, hl: () => 0.5, unhl: () => 0.2, scroll: () => 1.0, wait: a => a.s };
export const actionsLength = acts => acts.reduce((s, a) => s + LEN[a.do](a), 0);

let S = null;
window.load = async script => {
  S = script;
  SCENES = BASE;
  if (script.scenes) { const m = await import(`./${script.scenes}`); SCENES = { ...BASE, ...m.SCENES }; }
};

function rectOf(sel) {
  const e = document.querySelector(sel); if (!e) return null;
  const r = e.getBoundingClientRect();
  return { x: r.left, y: r.top, w: r.width, h: r.height };
}
function targetPoint(sel) {
  const r = rectOf(sel); if (!r) return null;
  return { x: r.x + Math.min(r.w / 2, 60), y: r.y + r.h / 2 };
}

// apply one action at progress p (0..1). state carries the cursor and the highlight.
function apply(a, p, st) {
  const P = ease(Math.min(1, Math.max(0, p)));
  if (a.do === 'move') {
    if (!a._from) a._from = { ...st.cur };
    const to = targetPoint(a.to) || st.cur;
    st.cur = { x: a._from.x + (to.x - a._from.x) * P, y: a._from.y + (to.y - a._from.y) * P };
    if (p >= 1) a._from = null;
  } else if (a.do === 'click') {
    st.ripple = p < 1 ? { x: st.cur.x, y: st.cur.y, p } : null;
  } else if (a.do === 'open') {
    document.querySelector(a.on).classList.toggle('open', p > 0.2);
  } else if (a.do === 'pick') {
    const sel = document.querySelector(a.on), opts = [...sel.querySelectorAll('.drop div')];
    const i = opts.findIndex(o => o.textContent === a.text);
    sel.classList.add('open');
    opts.forEach((o, k) => o.classList.toggle('on', k === i && p > 0.25));
    if (i >= 0) { const r = opts[i].getBoundingClientRect(); if (p < 0.7) st.cur = { x: r.left + 40, y: r.top + r.height / 2 }; }
    if (p >= 0.7) { sel.classList.remove('open'); sel.querySelector('.v').textContent = a.text; }
  } else if (a.do === 'type') {
    const e = document.querySelector(a.on); const n = Math.round(a.text.length * Math.min(1, Math.max(0, (p * (0.3 + 0.055 * a.text.length) - 0.15) / (0.055 * a.text.length))));
    e.textContent = a.text.slice(0, n) + (p < 1 ? '│' : '');
  } else if (a.do === 'check') {
    if (p > 0.3) document.querySelector(a.on).classList.add('on');
  } else if (a.do === 'hl') {
    st.hl = { sel: a.on, o: P };
  } else if (a.do === 'unhl') {
    st.hl = st.hl ? { ...st.hl, o: 1 - P } : null; if (p >= 1) st.hl = null;
  } else if (a.do === 'scroll') {
    if (a._from == null) a._from = $('viewport').scrollTop;
    $('viewport').scrollTop = a._from + (a.to - a._from) * P;
    if (p >= 1) a._from = null;
  }
}
function play(acts, t, st, full = false) {
  let at = 0.3;
  for (const a of acts) {
    const L = LEN[a.do](a);
    if (full || t >= at + L) apply(a, 1, st);
    else if (t > at) { apply(a, (t - at) / L, st); break; } else break;
    at += L;
  }
}

function drawTitle(c) {
  const box = $('title'); box.hidden = false;
  box.innerHTML = `${c.kicker ? `<div class="kicker">${c.kicker}</div>` : ''}<h1>${c.h1}</h1>${c.p ? `<p>${c.p}</p>` : ''}${c.items ? `<ul>${c.items.map(i => `<li>${i}</li>`).join('')}</ul>` : ''}`;
}

window.seek = t => {
  $('title').hidden = true; $('ripple').style.opacity = 0; $('hl').style.opacity = 0;
  if (t < S.title.dur) { drawTitle(S.title); return; }
  let at = S.title.dur, i = 0;
  for (; i < S.steps.length; i++) { if (t < at + S.steps[i].dur) break; at += S.steps[i].dur; }
  if (i >= S.steps.length) { drawTitle(S.end); return; }
  const step = S.steps[i], scene = SCENES[step.scene];
  $('url').textContent = scene.url;
  $('page').innerHTML = scene.html();
  $('viewport').scrollTop = 0;
  const st = { cur: { x: 1300, y: 640 }, hl: null, ripple: null };
  let j = i; while (j > 0 && S.steps[j - 1].scene === step.scene) j--;   // replay earlier steps of the same scene
  for (let k = j; k < i; k++) { play(S.steps[k].actions, 1e9, st, true); st.ripple = null; st.hl = null; }
  play(step.actions, t - at, st);
  const c = $('cursor'); c.style.transform = `translate(${st.cur.x - 6}px, ${st.cur.y - 4}px)`;
  if (st.ripple) { const r = $('ripple'); r.style.left = `${st.ripple.x}px`; r.style.top = `${st.ripple.y}px`; r.style.opacity = 1 - st.ripple.p; r.style.transform = `scale(${0.4 + st.ripple.p})`; }
  if (st.hl) { const r = rectOf(st.hl.sel); if (r) { const h = $('hl'); h.style.left = `${r.x - 10}px`; h.style.top = `${r.y - 8}px`; h.style.width = `${r.w + 20}px`; h.style.height = `${r.h + 16}px`; h.style.opacity = st.hl.o; } }
  $('step').textContent = step.label; $('text').textContent = step.text;
};
