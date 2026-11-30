// POST /api/next — the next A2UI question card.
// Body: { context: { c_country, c_purpose, c_age, ... }, status: { field id: "done" | "skipped" }, only?: [ids] }
// Only the coarse context answers and which questions are done reach this function (and Gemini). Nothing is stored.
import { nextCard } from '../../public/lib/agent.js';

const MAX_BODY = 16 * 1024;

async function gemini(env, instruction, payload) {
  const model = env.SELLO_MODEL || 'gemini-2.5-flash';
  const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
    method: 'POST', signal: AbortSignal.timeout(12000),
    headers: { 'Content-Type': 'application/json', 'x-goog-api-key': env.GEMINI_API_KEY },
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: instruction }] },
      contents: [{ role: 'user', parts: [{ text: JSON.stringify(payload) }] }],
      generationConfig: { temperature: 0.3, responseMimeType: 'application/json', thinkingConfig: { thinkingBudget: 0 } },
    }),
  });
  if (!r.ok) return null;
  const d = await r.json();
  const text = (((d.candidates || [])[0] || {}).content || { parts: [] }).parts.map(p => p.text || '').join('');
  const m = text.match(/\{[\s\S]*\}/);
  return m ? JSON.parse(m[0]) : null;
}

export async function onRequestPost({ request, env }) {
  const raw = await request.text();
  if (raw.length > MAX_BODY) return Response.json({ error: 'too large' }, { status: 413 });
  let body;
  try { body = JSON.parse(raw || '{}'); } catch (_) { return Response.json({ error: 'bad json' }, { status: 400 }); }
  const ask = env.GEMINI_API_KEY ? (instruction, payload) => gemini(env, instruction, payload) : null;
  const doc = typeof body.doc === 'string' && /^[a-z_]{1,20}$/.test(body.doc) ? body.doc : null;
  const res = await nextCard(body.context, body.status, { only: Array.isArray(body.only) ? body.only.slice(0, 5) : null, ask, doc, follow: body.follow === true });
  return Response.json(res, { headers: { 'Cache-Control': 'no-store' } });
}
export const onRequest = () => Response.json({ error: 'POST only' }, { status: 405 });
