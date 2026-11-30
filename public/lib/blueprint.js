// Filling an official PDF from its blueprint (public/forms/<id>.json, also stored in D1).
// The blueprint is made by tools/blueprint.py from a hand-written spec checked against the official PDF.
//   kind "acroform": entries {field, value} / {check, when}, written into the PDF's own fields
//   kind "overlay":  entries {page, x, y, size, align, value, when}, drawn on the flat page
// Runs in the browser (nothing is uploaded) and in node (tests).
import { PDFDocument, rgb } from '../vendor/pdf-lib.esm.min.js';

const dateParts = s => (/^\d{4}-\d{2}-\d{2}$/.test(s || '') ? [s.slice(0, 4), s.slice(5, 7), s.slice(8, 10)] : null);
const FILTERS = {
  up: s => String(s ?? '').replace(/\s+/g, ' ').trim().toUpperCase(),
  y: s => dateParts(s)?.[0] ?? '', m: s => dateParts(s)?.[1] ?? '', d: s => dateParts(s)?.[2] ?? '',
  dmy: s => (dateParts(s) ? dateParts(s).reverse().join('/') : s || ''),
  job: s => ({ student: 'STUDENT', employee: 'EMPLOYEE', other: '' })[s] ?? FILTERS.up(s),
  tr: s => ({ air: 'AIRPLANE', train: 'TRAIN', car: 'CAR', bus: 'BUS' })[s] ?? FILTERS.up(s),
  trim: s => String(s ?? '').trim(),
  es_job: s => ({ student: 'ESTUDIANTE', employee: 'EMPLEADO/A', other: '' })[s] ?? '',
  es_place: s => ({ tokyo: 'TOKIO', osaka: 'OSAKA' })[s] ?? '',
  // 01 APR 2023 (no day/month order to get wrong), and the age today from a date of birth
  dmon: s => { const p = dateParts(s); return p ? `${p[2]} ${['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'][+p[1] - 1]} ${p[0]}` : ''; },
  age: s => { const p = dateParts(s); if (!p) return ''; const t = new Date(); let n = t.getFullYear() - +p[0]; if (t.getMonth() + 1 < +p[1] || (t.getMonth() + 1 === +p[1] && t.getDate() < +p[2])) n--; return String(n); },
  // Spanish address in capitals: a floor typed as 3o is the ordinal 3º (the keyboard rarely has º); 2A stays, it may be a door
  es_addr: s => FILTERS.up(s).replace(/(\d)[OºoÓ](?=[\s,.]|$)/g, '$1º'),
  // NIE, e.g. Y1234567X: the form has three boxes (letter, seven digits, check letter)
  nie_l: s => FILTERS.up(s).replace(/[^A-Z0-9]/g, '').slice(0, 1), nie_n: s => FILTERS.up(s).replace(/[^A-Z0-9]/g, '').slice(1, -1),
  nie_c: s => FILTERS.up(s).replace(/[^A-Z0-9]/g, '').slice(-1),
};

// "sex=F", "marital=S|C", "insurance" (answered), "!insurance" (not answered)
export function holds(cond, a) {
  if (!cond) return true;
  if (cond.startsWith('!')) return !holds(cond.slice(1), a);
  const [k, v] = cond.split('=');
  const x = a[k];
  if (v === undefined) return x != null && x !== '' && x !== 'no';
  return v.split('|').includes(String(x ?? ''));
}

// "{surname_roman|up}", "{hu_funds} EUR", "{!surname_birth:surname_roman|up}" (only when the condition holds)
export function render(tpl, a, sep = ' ') {
  if (Array.isArray(tpl)) return tpl.map(t => render(t, a)).filter(Boolean).join(sep);
  let empty = true;
  const out = String(tpl ?? '').replace(/\{([^}]+)\}/g, (_, expr) => {
    let cond = null;
    const c = expr.indexOf(':');
    if (c > 0) { cond = expr.slice(0, c); expr = expr.slice(c + 1); }
    if (cond && !holds(cond, a)) return '';
    const [key, ...fs] = expr.split('|');
    let v = a[key] ?? '';
    for (const f of fs) v = FILTERS[f] ? FILTERS[f](v) : v;
    if (String(v) !== '') empty = false;
    return String(v);
  });
  return /\{/.test(String(tpl)) && empty ? '' : out;
}

// answers the person skipped count as empty
const visible = (a, status = {}) => new Proxy(a, { get: (o, k) => (status[k] === 'skipped' ? '' : o[k]) });

export async function fillBlueprint(bp, pdfBytes, answers, status = {}, { fontkit, fontBytes } = {}) {
  const a = visible(answers, status);
  const pdf = await PDFDocument.load(pdfBytes);
  if (bp.kind === 'acroform') {
    const form = pdf.getForm();
    for (const e of bp.map) {
      try {
        if (e.check) { const c = form.getCheckBox(e.check); holds(e.when, a) ? c.check() : c.uncheck(); continue; }
        // option: the widget's state number (/0, /1 ...); forms with /Opt name the choices there, in the same order
        if (e.radio) { if (holds(e.when, a)) { const r = form.getRadioGroup(e.radio), o = r.getOptions(); r.select(o.includes(e.option) ? e.option : o[Number(e.option)]); } continue; }
        if (!holds(e.when, a)) continue;
        const t = form.getTextField(e.field), val = render(e.value, a, e.sep);
        t.setText(val);
        if (e.size) t.setFontSize(e.size);
      } catch (_) { /* a field missing in this edition: the tests catch it before release */ }
    }
    return pdf.save();
  }
  pdf.registerFontkit(fontkit || globalThis.fontkit);
  const font = await pdf.embedFont(fontBytes, { subset: true });
  const pages = pdf.getPages(), ink = rgb(0.05, 0.1, 0.45);
  for (const e of bp.map) {
    if (!holds(e.when, a)) continue;
    const val = e.value === 'X' ? 'X' : render(e.value, a, e.sep);
    if (!val) continue;
    let size = e.size || 9, w = font.widthOfTextAtSize(val, size);
    if (e.max) while (w > e.max && size > 5) { size -= 0.5; w = font.widthOfTextAtSize(val, size); }
    pages[e.page].drawText(val, { x: e.align === 'right' ? e.x - w : e.x, y: e.y, size, font, color: ink });
  }
  return pdf.save();
}
