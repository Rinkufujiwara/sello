// GET /api/forms/:id — an official blank form, kept in Workers KV (namespace sello-forms).
// The register of forms lives in D1 (table forms): id, title, source URL, when it was fetched, its sha256.
// Only ids in the register are served; nothing can be listed or written from here. These are public government
// forms, not anyone's data: filled-in forms are made in the browser and never come back to the server.
export async function onRequestGet({ params, env }) {
  const id = String(params.id || '');
  if (!/^[a-z0-9-]{1,60}$/.test(id)) return new Response('not found', { status: 404 });
  const row = await env.CATALOG.prepare('SELECT r2_key, sha256, source_url, fetched_at FROM forms WHERE id = ?').bind(id).first();
  if (!row) return new Response('not found', { status: 404 });
  const obj = await env.FORMS.get(row.r2_key, 'arrayBuffer');
  if (!obj) return new Response('not found', { status: 404 });
  return new Response(obj, { headers: {
    'Content-Type': 'application/pdf', 'Cache-Control': 'public, max-age=86400', ETag: `"${row.sha256}"`,
    'X-Source-URL': row.source_url, 'X-Fetched-At': row.fetched_at,
  } });
}
export async function onRequestHead(ctx) { const r = await onRequestGet(ctx); return new Response(null, { status: r.status, headers: r.headers }); }
