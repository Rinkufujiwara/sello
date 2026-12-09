// The words of each explainer video, as text (WCAG 1.2.3 / JIS X 8341-3: a text alternative for the narration).
// Reads the narration scripts in video/*.json and writes public/videos/transcripts.json, keyed by the video's src.
// Only videos that are published (public/videos/<id>.mp4) are written. Run: node tools/build_transcripts.mjs
import { readFileSync, readdirSync, writeFileSync, existsSync } from 'node:fs';

const root = new URL('../', import.meta.url);
const out = {};
// the narration spells the name as it is said (セージョ); the text writes it as on screen
const text = s => String(s || '').trim().replace(/セージョ/g, 'Sello');
for (const f of readdirSync(new URL('video/', root)).filter(f => f.endsWith('.json')).sort()) {
  const j = JSON.parse(readFileSync(new URL(`video/${f}`, root), 'utf8'));
  if (!j.id || !j.steps) continue;
  const src = `/videos/${j.id}.mp4`;
  if (!existsSync(new URL(`public${src}`, root))) continue;
  // steps with the same label in a row are one part of the video: their narration is joined
  const steps = [];
  for (const s of j.steps) {
    const say = text(s.say); if (!say) continue;
    const last = steps[steps.length - 1];
    if (last && last.label === (s.label || '')) last.say += say; else steps.push({ label: s.label || '', say });
  }
  out[src] = {
    title: (j.title && j.title.h1) || '',
    intro: text(j.title && j.title.say),
    steps,
    end: text(j.end && j.end.say),
    // what the last screen shows (the official pages), without the credit line
    items: ((j.end && j.end.items) || []).filter(x => !/^Voice:/i.test(x)),
  };
}
writeFileSync(new URL('public/videos/transcripts.json', root), JSON.stringify(out, null, 1) + '\n');
console.log(`transcripts: ${Object.keys(out).length} videos`);
