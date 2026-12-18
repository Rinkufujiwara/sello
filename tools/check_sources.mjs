// Checks every official page Sello cites: is it still there, and has its text changed since it was last confirmed?
//   node tools/check_sources.mjs            report only (exit 1 if a page is gone)
//   node tools/check_sources.mjs --update   also record today's state in sources.lock.json (after a person has read the changes)
//   node tools/check_sources.mjs --md out.md  write the report as Markdown (used by the monthly GitHub Action)
// A changed page is not an error: it means "someone should read this page again and compare it with Sello".
import { readFileSync, writeFileSync, readdirSync, existsSync } from 'node:fs';
import { createHash } from 'node:crypto';

const ROOT = new URL('..', import.meta.url);
const LOCK = new URL('sources.lock.json', ROOT);
const args = process.argv.slice(2);
const UPDATE = args.includes('--update');
const MD = args.includes('--md') ? args[args.indexOf('--md') + 1] : null;

// every https URL written in the site's code and pages
function collect() {
  const files = [
    ...readdirSync(new URL('public/lib/', ROOT)).filter(f => f.endsWith('.js')).map(f => `public/lib/${f}`),
    ...readdirSync(new URL('public/', ROOT)).filter(f => f.endsWith('.html')).map(f => `public/${f}`),
  ];
  const where = new Map();
  for (const f of files) {
    const text = readFileSync(new URL(f, ROOT), 'utf8');
    // a URL inside a single-quoted JS string may hold an escaped apostrophe (student\'s-pass)
    for (const m of text.matchAll(/https:\/\/(?:[^'"`\s)<>\\]|\\'|'(?=s-))+/g)) {
      const url = m[0].replace(/\\'/g, "'").replace(/[.,;]+$/, '');
      if (/^https:\/\/(github\.com|a2ui\.org|sello-b1z\.pages\.dev|sello\.rinkufujiwara\.com)/.test(url)) continue;
      if (!where.has(url)) where.set(url, new Set());
      where.get(url).add(f);
    }
  }
  return where;
}

// the page's readable text, so that a changed script or tracking tag does not count as a change
function textOf(html) {
  return html
    .replace(/<script[\s\S]*?<\/script>/gi, ' ').replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<!--[\s\S]*?-->/g, ' ').replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;|&#160;/g, ' ').replace(/&[a-z]+;|&#\d+;/gi, ' ')
    .replace(/\s+/g, ' ').trim();
}

async function check(url) {
  const ctl = new AbortController();
  const t = setTimeout(() => ctl.abort(), 30000);
  try {
    const r = await fetch(url, { redirect: 'follow', signal: ctl.signal,
      headers: { 'user-agent': 'Mozilla/5.0 (compatible; sello-source-check; +https://github.com/Rinkufujiwara/sello)', 'accept-language': 'en,ja;q=0.8' } });
    const type = r.headers.get('content-type') || '';
    const buf = Buffer.from(await r.arrayBuffer());
    const body = /pdf/.test(type) ? buf : Buffer.from(textOf(buf.toString('utf8')));
    return { status: r.status, final: r.url !== url ? r.url : undefined,
      hash: createHash('sha256').update(body).digest('hex').slice(0, 16), size: body.length };
  } catch (e) {
    return { status: 0, error: String(e.name === 'AbortError' ? 'timeout' : e.message) };
  } finally { clearTimeout(t); }
}

const where = collect();
const lock = existsSync(LOCK) ? JSON.parse(readFileSync(LOCK, 'utf8')) : {};
const today = new Date().toISOString().slice(0, 10);
const urls = [...where.keys()].sort();
const out = { gone: [], blocked: [], moved: [], changed: [], same: [], new: [] };
// Sites that answer 404 to every page but draw the page in the browser (checked by hand 2026-12-18)
const JS_ONLY = ['https://ustraveldocs.com/'];

// a few at a time, to be polite to the sites
for (let i = 0; i < urls.length; i += 6) {
  const part = urls.slice(i, i + 6);
  const res = await Promise.all(part.map(check));
  part.forEach((url, k) => {
    const now = res[k], was = lock[url];
    const row = { url, files: [...where.get(url)], now, was };
    if (JS_ONLY.some(h => url.startsWith(h))) out.blocked.push(row);
    else if (now.status === 404 || now.status === 410) out.gone.push(row);
    else if (now.status === 0 || now.status >= 400) out.blocked.push(row);   // 403/5xx/timeouts: often bot protection, read by hand
    else if (!was) out.new.push(row);
    else if (now.final && now.final !== was.final) out.moved.push(row);
    else if (now.hash !== was.hash) out.changed.push(row);
    else out.same.push(row);
    if (UPDATE && now.status && now.status < 400) lock[url] = { status: now.status, final: now.final, hash: now.hash, confirmed: today };
  });
}

if (UPDATE) {
  for (const url of Object.keys(lock)) if (!where.has(url)) delete lock[url];   // no longer cited
  const sorted = Object.fromEntries(Object.keys(lock).sort().map(k => [k, lock[k]]));
  writeFileSync(LOCK, JSON.stringify(sorted, null, 2) + '\n');
}

const label = { gone: 'なくなったページ（404）', moved: '移転したページ', changed: '本文が変わったページ（読み直して Sello と比べる）',
  blocked: '読めなかったページ（ボット対策や一時的な不調のことが多い。ブラウザで開いて確かめる）', new: 'まだ記録のないページ' };
let md = `# 公式ページの確認 ${today}\n\n全 ${urls.length} ページ：変わらず ${out.same.length}、変更 ${out.changed.length}、移転 ${out.moved.length}、なくなった ${out.gone.length}、読めない ${out.blocked.length}、未記録 ${out.new.length}\n`;
for (const k of ['gone', 'moved', 'changed', 'blocked', 'new']) {
  if (!out[k].length) continue;
  md += `\n## ${label[k]}\n\n`;
  for (const r of out[k]) {
    md += `- ${r.url}\n  - 使っている場所：${r.files.join('、')}\n`;
    if (r.now.final) md += `  - 移転先：${r.now.final}\n`;
    if (r.now.status !== 200) md += `  - 状態：${r.now.status || r.now.error}\n`;
    if (r.was?.confirmed) md += `  - 前回の確認：${r.was.confirmed}\n`;
  }
}
md += `\n確認して Sello を直したら（または直す必要がないと分かったら）、\`node tools/check_sources.mjs --update\` で今日の状態を記録する。\n`;
if (MD) writeFileSync(MD, md); else console.log(md);
process.exit(out.gone.length ? 1 : 0);
