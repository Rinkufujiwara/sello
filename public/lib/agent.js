// The guide: which questions to ask next, by fixed rules (no AI). Shared by the Pages Function and the tests.
// The server sees only the coarse context (country, 18 or over, passport, months) and which questions are
// answered, never an answer's value. Sello calls no AI service: the Gemini API terms require users to be 18
// or over, and Sello is used by students under 18 too (security notes, 2026-12-06).
import { FIELDS, BY_ID, GROUPS, pending, progress, view, forDoc } from './fields.js';
import { ROUTE } from './catalog.js';
import { cardMessages } from './cards.js';

export const MAX_ASK = 6;
export const CONTEXT_IDS = FIELDS.filter(f => f.context).map(f => f.id);

// Keep only the coarse context answers, with allowed values. Anything else is dropped.
export function cleanContext(ctx = {}) {
  const out = {};
  for (const id of CONTEXT_IDS) {
    const f = BY_ID[id], x = ctx[id];
    if (f.type === 'choice' && f.options.some(([v]) => v === x)) out[id] = x;
    if (f.type === 'number' && x !== '' && x != null && !isNaN(Number(x))) out[id] = Math.max(0, Math.min(120, Math.round(Number(x) * 10) / 10));
  }
  return out;
}
export function cleanStatus(st = {}) {
  const out = {};
  for (const [k, x] of Object.entries(st || {})) if (BY_ID[k] && (x === 'done' || x === 'skipped')) out[k] = x;
  return out;
}

// answers seen by the planner: the context values, and a placeholder for every other done question
const asAnswers = (ctx, status) => ({ ...ctx, ...Object.fromEntries(Object.entries(status).filter(([k, s]) => s === 'done' && !(k in ctx)).map(([k]) => [k, 'x'])) });

// follow: questions the browser found still open with the real answers (the planner sees only "answered", so a
// question that depends on an answer's value, like the family payer's name, is picked there), asked as a normal card
export async function nextCard(ctx, status, { only = null, doc = null, follow = false } = {}) {
  ctx = cleanContext(ctx); status = cleanStatus(status);
  const a = asAnswers(ctx, status), v = view(a), prog = progress(a, status);
  if (only && only.length) {
    const fs = only.map(id => BY_ID[id]).filter(f => f && (f.group === 'start' || FIELDS.includes(f))).slice(0, MAX_ASK);
    if (!fs.length) return { done: true, progress: prog };
    return { done: false, engine: 'edit', fields: fs.map(f => f.id), progress: prog,
      a2ui: follow ? cardMessages(fs, { title: GROUPS[fs[0].group], who: 'Sello · 案内役', view: v })
        : cardMessages(fs, { title: fs.length === 1 ? '直す' : GROUPS[fs[0].group], who: 'Sello · 回答を直す', editing: true, view: v }) };
  }
  if (doc && !v.docs.includes(doc)) doc = null;
  const pend = pending(a, status).filter(f => forDoc(f, doc));
  if (!pend.length) return { done: true, progress: prog };
  if (pend[0].group === 'start') {
    const fs = FIELDS.filter(f => f.group === 'start');
    return { done: false, engine: 'rules', fields: fs.map(f => f.id), progress: prog,
      a2ui: cardMessages(fs, { title: 'どこへ留学しますか', lead: '行き先から、要る書類と聞くことを決めます。', who: 'Sello · 案内役', view: v }) };
  }
  const fs = pend.filter(f => f.group === pend[0].group).slice(0, MAX_ASK);
  return { done: false, engine: 'rules', fields: fs.map(f => f.id), progress: prog,
    a2ui: cardMessages(fs, { title: GROUPS[fs[0].group], view: v, who: 'Sello · 案内役' }) };
}
export { ROUTE };
