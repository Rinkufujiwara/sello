// node tools/try_blueprint.mjs <blueprint.json> <official.pdf> <answers.json> <out.pdf>
import { readFileSync, writeFileSync } from 'node:fs';
import { fillBlueprint } from '../public/lib/blueprint.js';
const mod = { exports: {} };
new Function('module', 'exports', readFileSync(new URL('../public/vendor/fontkit.umd.min.js', import.meta.url), 'utf8'))(mod, mod.exports);
const fontkit = mod.exports;
const [bp, pdf, ans, out] = process.argv.slice(2);
const bytes = await fillBlueprint(JSON.parse(readFileSync(bp, 'utf8')), readFileSync(pdf), JSON.parse(readFileSync(ans, 'utf8')), {},
  { fontkit, fontBytes: readFileSync(new URL('../public/fonts/ipaexg.ttf', import.meta.url)) });
writeFileSync(out, bytes); console.log(out, bytes.length);
