// GET /api/forms — the register of official forms (no files, just where each came from and when).
export async function onRequestGet({ env }) {
  const { results } = await env.CATALOG.prepare('SELECT id, title, source_url, fetched_at, sha256, bytes FROM forms ORDER BY id').all();
  return Response.json({ forms: results }, { headers: { 'Cache-Control': 'public, max-age=3600' } });
}
