// Making the papers, in the browser. Nothing is uploaded.
//   official PDF forms (es_visa, hu_visa): the blank forms from /api/forms/<id>, filled from their blueprints
//   fill-in sheet (others): a new A4 PDF listing every item with the answer, the documents to bring and the findings
import { PDFDocument, rgb } from '../vendor/pdf-lib.esm.min.js';
import { BY_ID, relevant, view, passportKind } from './fields.js';
import { DOCS, ROUTE } from './catalog.js';
import { check } from './checks.js';
import { fillBlueprint } from './blueprint.js';

const dmy = s => (/^\d{4}-\d{2}-\d{2}$/.test(s || '') ? `${s.slice(8, 10)}/${s.slice(5, 7)}/${s.slice(0, 4)}` : s || '');
const jpDate = s => (/^\d{4}-\d{2}-\d{2}$/.test(s || '') ? `${+s.slice(0, 4)}年${+s.slice(5, 7)}月${+s.slice(8, 10)}日` : s || '');
const up = s => String(s ?? '').replace(/\s+/g, ' ').trim().toUpperCase();  // keep accents and º (the forms accept them)
const CHOICE = {
  'sex.jp_passport': { F: '女', M: '男' }, 'sex.es_tie': { F: 'M', M: 'H' }, 'sex.sheet': { F: 'F (Female)', M: 'M (Male)' },
  'marital.es_tie': { S: 'S', C: 'C', V: 'V', D: 'D', Sp: 'Sp' }, 'marital.sheet': { S: 'Single', C: 'Married', V: 'Widowed', D: 'Divorced', Sp: 'Separated' },
  'occupation.jp_passport': { student: '学生', employee: '会社員', other: 'その他' }, 'occupation.sheet': { student: 'Student', employee: 'Employee', other: 'Other' },
  'pp_unreceived.jp_passport': { no: 'ない', yes: 'ある' }, 'pp_penalty.jp_passport': { no: 'いいえ（すべて）', yes: 'はい（窓口に相談）' },
};

export function valueFor(f, doc, a, status = {}) {
  const x = a[f.id];
  if (status[f.id] === 'skipped' || x == null || x === '') return '';
  const map = CHOICE[`${f.id}.${doc}`];
  if (map) return map[x] || String(x);
  if (f.type === 'date') return doc === 'jp_passport' ? jpDate(x) : dmy(x);
  return doc === 'jp_passport' && f.type !== 'roman' ? String(x).trim() : up(x);
}

export function rows(doc, a, status) {
  const out = [];
  if (doc === 'jp_passport') out.push(['申請する旅券の種類', passportKind(a)]);
  for (const f of relevant(a)) if (f.forms[doc]) out.push([f.forms[doc], valueFor(f, doc, a, status)]);
  if (doc === 'es_tie') out.push(['País / Nacionalidad', 'JAPÓN / JAPONESA'], ['Tipo de documento', 'TARJETA INICIAL'], ['Motivo', 'ESTANCIA POR ESTUDIOS']);
  if (doc === 'sheet') out.push(['Nationality', 'JAPANESE'], ['Country of birth', 'JAPAN'], ['Passport issuing authority', 'MINISTRY OF FOREIGN AFFAIRS OF JAPAN']);
  return out;
}

// ---------------------------------------------------------------- official forms, from their blueprints
// DOCS[doc].forms lists the official PDFs (ids in the D1 register). Each is filled from its blueprint
// (/api/blueprints/<id>) and the pages are put together into one PDF. All of it happens here, in the browser.
export async function fillOfficial(doc, a, status = {}) {
  const ids = DOCS[doc].forms || [];
  const out = await PDFDocument.create();
  for (const id of ids) {
    const [bp, blank] = await Promise.all([fetch(`/api/blueprints/${id}`, { cache: 'no-cache' }), fetch(`/api/forms/${id}`)]);
    if (!bp.ok || !blank.ok) throw new Error(`form ${id} not available`);
    const bytes = await fillBlueprint(await bp.json(), await blank.arrayBuffer(), a, status, { fontkit: window.fontkit, fontBytes: await font() });
    if (ids.length === 1) return bytes;  // keep the form's own fields (acroform) untouched
    const src = await PDFDocument.load(bytes);
    for (const p of await out.copyPages(src, src.getPageIndices())) out.addPage(p);
  }
  return out.save();
}

// ---------------------------------------------------------------- the fill-in sheet
let fontBytes = null;
async function font() {
  if (!fontBytes) fontBytes = await (await fetch('/fonts/ipaexg.ttf')).arrayBuffer();
  return fontBytes;
}
function wrap(text, f, size, width) {
  const lines = []; let cur = '';
  for (const ch of String(text)) {
    if (f.widthOfTextAtSize(cur + ch, size) > width) {
      const cut = cur.lastIndexOf(' ');
      if (cut > cur.length * 0.6 && ch !== ' ') { lines.push(cur.slice(0, cut)); cur = cur.slice(cut + 1) + ch; } else { lines.push(cur); cur = ch.trimStart(); }
    } else cur += ch;
  }
  lines.push(cur);
  return lines;
}

export async function buildSheet(doc, a, status = {}, { attachments = [] } = {}) {
  const pdf = await PDFDocument.create();
  pdf.registerFontkit(window.fontkit);
  const f = await pdf.embedFont(await font(), { subset: true });
  const W = 595.28, H = 841.89, M = 46, navy = rgb(0, 0.165, 0.42), sub = rgb(0.36, 0.39, 0.45), red = rgb(0.7, 0.15, 0.12), line = rgb(0.89, 0.9, 0.92);
  const v = view(a), info = DOCS[doc], route = v.route;
  let page = pdf.addPage([W, H]), y = H - M;
  const footer = p => p.drawText('Sello が作った記入シートです。公式の申請書ではありません。内容は公式の案内で確かめてください。', { x: M, y: M - 22, size: 7, font: f, color: sub });
  const need = h => { if (y - h < M) { footer(page); page = pdf.addPage([W, H]); y = H - M; } };
  const text = (s, x, size, color = rgb(0, 0, 0)) => page.drawText(s, { x, y, size, font: f, color });

  const title = doc === 'sheet' && route ? `記入シート：${route.visa}（${({ study: '留学', wh: 'ワーキングホリデー' })[route.purpose]}）` : `記入シート：${info.name}`;
  for (const l of wrap(title, f, 15, W - 2 * M)) { text(l, M, 15, navy); y -= 20; }
  y -= 2;
  for (const l of wrap(`公式：${info.official}　／　提出先：${info.where}`, f, 8.5, W - 2 * M)) { text(l, M, 8.5, sub); y -= 12; }
  const note = info.lang === 'ja' ? '黒か青の濃いインクで、枠からはみ出さないように。修正液・消せるペンは使えません。'
    : 'ローマ字はすべて大文字で、パスポートの表記どおりに写してください。オンライン申請では、同じ見出しの欄に入れます。';
  for (const l of wrap(note, f, 8.5, W - 2 * M)) { text(l, M, 8.5, sub); y -= 12; }
  y -= 8;

  const section = s => { need(40); text(s, M, 10.5, navy); y -= 6; page.drawLine({ start: { x: M, y }, end: { x: W - M, y }, thickness: 0.8, color: navy }); y -= 15; };
  section('項目と答え');
  const col = 190;
  for (const [label, val] of rows(doc, a, status)) {
    const L = wrap(label, f, 8.5, col - 12), V = wrap(val || '（未記入）', f, 10.5, W - 2 * M - col);
    const h = Math.max(L.length * 12, V.length * 14) + 6;
    need(h);
    L.forEach((l, i) => page.drawText(l, { x: M, y: y - i * 12, size: 8.5, font: f, color: sub }));
    V.forEach((l, i) => page.drawText(l, { x: M + col, y: y - i * 14, size: 10.5, font: f, color: val ? rgb(0, 0, 0) : red }));
    y -= h;
    page.drawLine({ start: { x: M, y: y + 9 }, end: { x: W - M, y: y + 9 }, thickness: 0.4, color: line });
  }

  if (route && doc === 'sheet') {
    y -= 6; section('手順（公式の案内から）');
    for (const [t, src] of route.steps) {
      const L = wrap(`・${t}`, f, 9.5, W - 2 * M);
      need(L.length * 13 + 12);
      L.forEach(l => { text(l, M, 9.5); y -= 13; });
      text(src, M + 10, 7, sub); y -= 12;
    }
  }
  const atts = attachments.length ? attachments : route && doc === 'sheet' ? route.needs.map(([t, s]) => [t, s]) : [];
  if (atts.length) {
    y -= 6; section('そろえるもの');
    for (const [t, src] of atts) {
      const L = wrap(t, f, 9.5, W - 2 * M - 18);
      need(L.length * 13 + 14);
      page.drawRectangle({ x: M, y: y - 2, width: 9, height: 9, borderColor: navy, borderWidth: 0.8 });
      L.forEach(l => { page.drawText(l, { x: M + 16, y, size: 9.5, font: f }); y -= 13; });
      if (src) { text(src, M + 16, 7, sub); y -= 12; }
    }
  }
  const found = check(a, status).filter(x => !x.docs.length || x.docs.includes(doc));
  if (found.length) {
    y -= 6; section('チェックの結果');
    const tag = { error: ['要修正', red], warn: ['確認', rgb(0.6, 0.36, 0)], info: ['参考', sub] };
    for (const x of found) {
      const L = wrap(x.msg, f, 9, W - 2 * M - 46);
      need(L.length * 12 + 6);
      text(tag[x.level][0], M, 8.5, tag[x.level][1]);
      L.forEach((l, i) => page.drawText(l, { x: M + 46, y: y - i * 12, size: 9, font: f }));
      y -= L.length * 12 + 5;
    }
  }
  footer(page);
  return pdf.save();
}

export const usedRoute = a => ROUTE[`${a.c_country}-${a.c_purpose}`];
export { BY_ID };

// ---------------------------------------------------------------- letters with no official format (Hungary)
// The embassy asks for these but gives no form: an English letter from the answers, signed by hand after printing.
const longDate = s => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(s || '')) return '';
  const M = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  return `${+s.slice(8, 10)} ${M[+s.slice(5, 7) - 1]} ${s.slice(0, 4)}`;
};
export function letterText(doc, a) {
  const blank = '____________________';
  const v = x => up(x) || blank, d = x => longDate(x) || blank;
  const who = `${v(a.given_roman)} ${v(a.surname_roman)}`;
  const child = `${who} (date of birth: ${d(a.birth_date)}, passport no. ${v(a.pp_number)})`;
  const stay = `for studies at ${v(a.school_abroad)} from ${d(a.entry_date)} to ${d(a.course_end)}`;
  const to = ['To: Consular Section, Embassy of Hungary in Tokyo'];
  if (doc === 'hu_guarantee') return {
    title: 'LETTER OF GUARANTEE',
    to,
    body: [
      `I, ${v(a.family_name)}, the ${up(a.family_rel).toLowerCase() || blank} of ${child}, hereby guarantee that I will bear all expenses of ${who} during the stay in Hungary ${stay}, including tuition, accommodation, living costs, insurance and travel, and any costs in an emergency.`,
      'The funds are held in my bank account, as shown in the enclosed bank statement. A copy of my passport is enclosed.',
    ],
    sign: [[`Signature (as in my passport)`, ''], ['Name', v(a.family_name)], ['Passport no.', v(a.guarantor_pp)], ['Address', v(a.guarantor_address)],
      ...(a.guarantor_phone ? [['Telephone', String(a.guarantor_phone).trim()]] : [])],
  };
  const parents = [a.guardian_name, a.guardian2_name].filter(x => String(x || '').trim());
  const we = parents.length > 1 ? 'We' : 'I', our = parents.length > 1 ? 'our' : 'my';
  return {
    title: 'PARENTAL CONSENT',
    to,
    body: [
      `${we}, the undersigned ${parents.length > 1 ? 'parents' : 'parent / legal guardian'} of ${child}, hereby give ${our} consent for ${who} to travel to Hungary and to stay there ${stay}, and to apply for a Hungarian visa and residence permit for this purpose.`,
    ],
    sign: (parents.length ? parents : ['']).flatMap((p, i) => [[`Signature${parents.length > 1 ? ` (parent ${i + 1})` : ''}`, ''], ['Name', v(p)]]),
  };
}
export async function buildLetter(doc, a, { fontkit = globalThis.window?.fontkit, fontBytes: fb = null } = {}) {
  const pdf = await PDFDocument.create();
  pdf.registerFontkit(fontkit);
  const f = await pdf.embedFont(fb || await font(), { subset: true });
  const W = 595.28, H = 841.89, M = 64, L = letterText(doc, a);
  const page = pdf.addPage([W, H]);
  let y = H - M - 10;
  const text = (s, x, size) => page.drawText(s, { x, y, size, font: f, color: rgb(0, 0, 0) });
  text('Date: ____________________', W - M - f.widthOfTextAtSize('Date: ____________________', 10.5), 10.5); y -= 34;
  for (const l of L.to) { text(l, M, 10.5); y -= 15; }
  y -= 22;
  text(L.title, (W - f.widthOfTextAtSize(L.title, 14)) / 2, 14); y -= 34;
  for (const para of L.body) { for (const l of wrap(para, f, 11, W - 2 * M)) { text(l, M, 11); y -= 17; } y -= 10; }
  y -= 26;
  for (const [k, val] of L.sign) {
    if (!val) { y -= 18; text(`${k}:`, M, 10.5); page.drawLine({ start: { x: M + 170, y: y - 2 }, end: { x: W - M, y: y - 2 }, thickness: 0.6 }); y -= 26; continue; }
    text(`${k}:`, M, 10.5); for (const l of wrap(val, f, 10.5, W - 2 * M - 170)) { page.drawText(l, { x: M + 170, y, size: 10.5, font: f }); y -= 15; } y -= 5;
  }
  return pdf.save();
}
