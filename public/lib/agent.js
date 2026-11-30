// The guide: which questions to ask next, and how to say them. Shared by the Pages Function (with Gemini)
// and the tests. The AI sees only the coarse context and the open questions' ids and labels, never an answer.
import { FIELDS, BY_ID, GROUPS, pending, progress, view, labelOf, forDoc } from './fields.js';
import { COUNTRIES, PURPOSES, ROUTE } from './catalog.js';
import { cardMessages } from './cards.js';

export const MAX_ASK = 6;
export const CONTEXT_IDS = FIELDS.filter(f => f.context).map(f => f.id);

export const INSTRUCTION = `You are the guide of Sello, an app that helps Japanese students and young people prepare the papers
for going abroad (study or working holiday): the Japanese passport application and the destination's visa or permit.
The app fills the papers from the user's answers.

You get the user's coarse situation (destination, purpose, 18 or over, months) and the questions still open.
Choose the next questions to ask, 1 to 6 of them.
- Ask first what decides other answers or deadlines (dates before addresses).
- Keep questions that belong together on one card (surname and given name; father's and mother's names; the passport's number and dates). Never split a section across two cards if it fits on one.
- Prefer the order of the list when nothing else matters. Never invent a question id.
Write in Japanese, plain and calm, for a 20-year-old:
- "title": 8 to 20 characters. "lead": one sentence (max 60 characters) on why these are asked now.
- "tips": for some questions, one short practical tip (max 50 characters), e.g. where to find the value.
  Do not state visa rules, amounts or deadlines in tips: those come from official pages, not from you.
Answer with JSON only: {"ask": ["id", ...], "title": "...", "lead": "...", "tips": {"id": "..."}}`;

// Keep only the coarse context answers, with allowed values. Anything else is dropped before the AI is called.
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

export function situation(ctx) {
  const v = view(ctx), out = { destination: COUNTRIES[ctx.c_country], purpose: PURPOSES[ctx.c_purpose] };
  if (v.route) out.visa = v.route.visa;
  if (ctx.c_age) out.age = ctx.c_age === 'minor' ? 'under 18' : '18 or over';
  if (ctx.c_stay_months) out.months = ctx.c_stay_months;
  out.papers = v.docs;
  return out;
}

// answers seen by the planner: the context values, and a placeholder for every other done question
const asAnswers = (ctx, status) => ({ ...ctx, ...Object.fromEntries(Object.entries(status).filter(([k, s]) => s === 'done' && !(k in ctx)).map(([k]) => [k, 'x'])) });

// follow: questions the browser found still open with the real answers (the planner sees only "answered", so a
// question that depends on an answer's value, like the family payer's name, is picked there), asked as a normal card
export async function nextCard(ctx, status, { only = null, ask = null, doc = null, follow = false } = {}) {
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
      a2ui: cardMessages(fs, { title: 'どこへ、何のために', lead: '行き先と目的から、要る書類と聞くことを決めます。', who: 'Sello · 案内役', view: v }) };
  }
  let plan = null;
  if (ask) {
    try { plan = await ask(INSTRUCTION, { situation: situation(ctx), open_questions: pend.slice(0, 30).map(f => ({ id: f.id, question: labelOf(f, v), section: GROUPS[f.group] })) }); }
    catch (_) { plan = null; }
  }
  const open = new Set(pend.map(f => f.id));
  let fs = [], engine = 'rules', title = '', lead = '', tips = {};
  if (plan && Array.isArray(plan.ask)) {
    const ids = [...new Set(plan.ask.filter(i => typeof i === 'string' && open.has(i)))].slice(0, MAX_ASK);
    if (ids.length) {
      engine = 'gemini'; fs = ids.map(i => BY_ID[i]);
      const clip = (s, n) => String(s || '').replace(/\s+/g, ' ').trim().slice(0, n);
      title = clip(plan.title, 24); lead = clip(plan.lead, 70);
      for (const [k, x] of Object.entries(plan.tips && typeof plan.tips === 'object' ? plan.tips : {})) if (ids.includes(k) && x) tips[k] = clip(x, 60);
    }
  }
  if (engine === 'rules') fs = pend.filter(f => f.group === pend[0].group).slice(0, MAX_ASK);
  return { done: false, engine, fields: fs.map(f => f.id), progress: prog,
    a2ui: cardMessages(fs, { title: title || GROUPS[fs[0].group], lead, tips, view: v, who: engine === 'gemini' ? 'Sello · 案内役（Gemini）' : 'Sello · 案内役' }) };
}
export { ROUTE };
