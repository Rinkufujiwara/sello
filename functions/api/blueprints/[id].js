// GET /api/blueprints/:id — where each answer goes on an official form (D1 table blueprints).
// Only the layout of a public form: the answers never come here, the PDF is filled in the browser.
export async function onRequestGet({ params, env }) {
  const id = String(params.id || '');
  if (!/^[a-z0-9-]{1,60}$/.test(id)) return new Response('not found', { status: 404 });
  const row = await env.CATALOG.prepare(
    'SELECT b.body, b.pdf_sha256 FROM blueprints b JOIN forms f ON f.id = b.form_id WHERE b.form_id = ? AND f.sha256 = b.pdf_sha256',
  ).bind(id).first();
  if (!row) return new Response('not found', { status: 404 });
  return new Response(row.body, { headers: {
    'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'public, max-age=3600', ETag: `"${row.pdf_sha256}"`,
  } });
}
