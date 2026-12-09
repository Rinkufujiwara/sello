// POST /api/next — the next A2UI question card, chosen by fixed rules.
// Body: { context: { c_country, c_age, c_passport, c_need_passport, c_stay_months, ... }, status: { field id: "done" | "skipped" }, only?: [ids] }
// Only the coarse context answers and which questions are done reach this function. It calls no other service
// (no AI), stores nothing and does not log the body.
import { nextCard } from '../../public/lib/agent.js';

const MAX_BODY = 16 * 1024;
const HEADERS = { 'Cache-Control': 'no-store' };

export async function onRequestPost({ request }) {
  const raw = await request.text();
  if (raw.length > MAX_BODY) return Response.json({ error: 'too large' }, { status: 413, headers: HEADERS });
  let body;
  try { body = JSON.parse(raw || '{}'); } catch (_) { return Response.json({ error: 'bad json' }, { status: 400, headers: HEADERS }); }
  if (!body || typeof body !== 'object') return Response.json({ error: 'bad body' }, { status: 400, headers: HEADERS });
  const doc = typeof body.doc === 'string' && /^[a-z_]{1,20}$/.test(body.doc) ? body.doc : null;
  const res = await nextCard(body.context, body.status, { only: Array.isArray(body.only) ? body.only.slice(0, 5) : null, doc, follow: body.follow === true });
  return Response.json(res, { headers: HEADERS });
}
export const onRequest = () => Response.json({ error: 'POST only' }, { status: 405, headers: HEADERS });
