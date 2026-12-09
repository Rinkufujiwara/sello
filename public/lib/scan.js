// Read the passport's MRZ from a photo, in this browser. The photo is never sent or saved: it is drawn on a canvas in
// memory, read by Tesseract (WebAssembly, served from this site: public/vendor/ocr), and dropped. Nothing is filled in
// until the person sees the values and presses "入れる".
import { readMRZ } from './mrz.js?v=39';

export const MRZ_IDS = ['surname_roman', 'given_roman', 'sex', 'birth_date', 'pp_number', 'pp_expiry'];
const LABEL = { surname_roman: '姓（ローマ字）', given_roman: '名（ローマ字）', sex: '性別', birth_date: '生年月日', pp_number: '旅券番号', pp_expiry: '有効期間満了日' };
const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = String(text); return e; };
const btn = (text, cls = '') => { const b = el('button', cls, text); b.type = 'button'; return b; };

let workerP = null, n = 0;
async function worker() {
  if (!workerP) workerP = (async () => {
    const { createWorker } = (await import('/vendor/ocr/tesseract.esm.min.js')).default;
    const w = await createWorker('eng', 1, { workerPath: '/vendor/ocr/worker.min.js', corePath: '/vendor/ocr/', langPath: '/vendor/ocr/', workerBlobURL: false, gzip: true });
    await w.setParameters({ tessedit_char_whitelist: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789<', tessedit_pageseg_mode: '6' });
    return w;
  })().catch(e => { workerP = null; throw e; });
  return workerP;
}

// A region of the photo, grey and with more contrast, as a canvas
function region(bmp, top, contrast) {
  const scale = Math.min(1, 2000 / bmp.width), w = Math.round(bmp.width * scale), hAll = Math.round(bmp.height * scale);
  const y = Math.round(hAll * top), h = hAll - y;
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const g = c.getContext('2d', { willReadFrequently: true });
  g.drawImage(bmp, 0, -y, w, hAll);
  const img = g.getImageData(0, 0, w, h), d = img.data;
  for (let i = 0; i < d.length; i += 4) {
    const v = 0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2], k = !contrast ? v : v < 110 ? 0 : v > 170 ? 255 : (v - 110) * 255 / 60;
    d[i] = d[i + 1] = d[i + 2] = k;
  }
  g.putImageData(img, 0, 0);
  return c;
}
const wipeCanvas = c => { c.getContext('2d').clearRect(0, 0, c.width, c.height); c.width = c.height = 0; };

export async function readPassportPhoto(file) {
  const w = await worker();
  const bmp = await createImageBitmap(file, { imageOrientation: 'from-image' });
  let best = null;
  try {
    // the MRZ is at the bottom of the photo page: try the lower part first, then the whole photo
    for (const [top, contrast] of [[0.55, false], [0.55, true], [0.35, false], [0, false], [0, true]]) {
      const c = region(bmp, top, contrast);
      const { data } = await w.recognize(c);
      wipeCanvas(c);
      const r = readMRZ(data.text);
      if (r.ok) return r;
      if (!best || (r.fields && (!best.fields || r.errors.length < best.errors.length))) best = r;
    }
  } finally { bmp.close(); }
  return best;
}

// The button and dialogs. apply(fields) fills the answers.
export function scanButton(apply) {
  const wrap = el('div', 'scan-row');
  const b = btn('パスポートの写真から入れる', 'ghost small');
  const inp = el('input'); inp.type = 'file'; inp.accept = 'image/*'; inp.setAttribute('capture', 'environment'); inp.hidden = true;
  b.onclick = () => inp.click();
  inp.onchange = async () => {
    const f = inp.files[0]; inp.value = ''; if (!f) return;
    const d = el('dialog', 'gate'); document.body.append(d); d.addEventListener('close', () => d.remove());
    const col = el('div', 'a-col'); d.append(col);
    // the dialog is named by its title; when the content changes, the new title takes focus so it is read out
    const head = text => { const h = el('h2', 'a-title', text); h.id = `scan-h-${++n}`; h.tabIndex = -1; d.setAttribute('aria-labelledby', h.id); return h; };
    d.setAttribute('aria-busy', 'true');
    col.append(head('パスポートを読んでいます'), el('p', 'a-lead thinking', '写真はこの端末の中で読み、送りも保存もしません。初回は読み取りの部品（約10MB）を読み込みます。'));
    d.showModal();
    let r;
    try { r = await readPassportPhoto(f); } catch (e) { r = { ok: false, errors: ['読み取りの部品を読み込めませんでした。'] }; }
    col.replaceChildren(); d.removeAttribute('aria-busy');
    if (!r || !r.ok) {
      const h = head('読み取れませんでした'); col.append(h);
      const ul = el('ul', 'gate-notes'); for (const e of (r && r.errors) || []) ul.append(el('li', '', e));
      col.append(ul, el('p', 'a-lead', '顔写真のページの下にある2行（<< が並ぶ行）が、まっすぐ・大きく・影なく写るように撮り直してください。手で入れても大丈夫です。'));
      const row = el('div', 'a-row'), no = btn('閉じる'); no.onclick = () => d.close(); row.append(no); col.append(row);
      h.focus();
      return;
    }
    const h = head('読み取った内容');
    col.append(h, el('p', 'a-lead', '検査用の数字がすべて合いました。パスポートと見比べてから入れてください。'));
    const dl = el('dl', 'scan-list');
    for (const id of MRZ_IDS) if (r.fields[id]) dl.append(el('dt', '', LABEL[id]), el('dd', '', id === 'sex' ? (r.fields[id] === 'F' ? '女' : '男') : r.fields[id]));
    col.append(dl, el('p', 'a-hint', '発行年月日は MRZ にないので、手で入れます。'));
    const row = el('div', 'a-row'), no = btn('やめる', 'ghost'), go = btn('入れる');
    no.onclick = () => d.close(); go.onclick = () => { d.close(); apply(r.fields); };
    row.append(no, go); col.append(row);
    h.focus();
  };
  wrap.append(b, inp);
  return wrap;
}
