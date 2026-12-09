// The blank official forms. Sello does not hand out the governments' PDFs: the student downloads each one from its
// official page and drops it here. Sello checks it is the edition its map was made for (sha256), then fills it in
// this browser. Kept in memory for this tab only; nothing is uploaded.
const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = String(text); return e; };
const btn = (text, cls = '') => { const b = el('button', cls, text); b.type = 'button'; return b; };
const have = new Map();        // form id → ArrayBuffer of the checked blank
const maps = new Map();        // form id → blueprint (where each answer goes, with source_url, sha256, fetched_at)

export async function blueprint(id) {
  if (!maps.has(id)) {
    const r = await fetch(`/forms/${encodeURIComponent(id)}.json`, { cache: 'no-cache' });
    if (!r.ok) throw new Error(`form ${id} not available`);
    maps.set(id, await r.json());
  }
  return maps.get(id);
}

const hex = buf => [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, '0')).join('');
async function sha256(buf) { return hex(await crypto.subtle.digest('SHA-256', buf)); }
const ymd = s => String(s || '').replace(/-/g, '/');

// Asks for every blank in ids that this tab does not have yet.
// Resolves to a Map id → ArrayBuffer, or to null if the student closes the dialog or chooses the answer sheet instead.
export async function getBlanks(ids, { title = '公式の申請書' } = {}) {
  const bps = await Promise.all(ids.map(blueprint));
  if (ids.every(id => have.has(id))) return new Map(ids.map(id => [id, have.get(id)]));
  return new Promise(resolve => {
    const d = el('dialog', 'gate blanks'), box = el('div', 'a-col');
    let result = null;
    d.addEventListener('close', () => { d.remove(); resolve(result); });
    const h = el('h2', 'a-title', title); h.id = `blanks-h-${Date.now()}`; d.setAttribute('aria-labelledby', h.id);
    box.append(h,
      el('p', 'sub', '申請書は、公式ページから取った PDF にそのまま書き込みます。下のリンクから PDF を保存し、ここに入れてください。PDF はこのブラウザの中で記入し、どこにも送りません。'));
    const rows = el('ol', 'blank-list');
    const go = btn('記入する'), sheet = btn('回答シートにする', 'ghost'), cancel = btn('閉じる', 'ghost');
    const ready = () => { go.disabled = !ids.every(id => have.has(id)); };
    bps.forEach((bp, i) => {
      const id = ids[i], li = el('li', 'blank-row');
      const a = el('a', 'src', bp.pdf_url ? '公式の PDF を開く ↗' : '公式ページを開く（PDF はページの中）↗'); a.href = bp.pdf_url || bp.source_url; a.target = '_blank'; a.rel = 'noopener noreferrer';
      a.setAttribute('aria-label', `${bp.title}：${bp.pdf_url ? '公式の PDF' : '公式ページ'}を開く（新しいタブ）`);
      const pick = el('label', 'blank-pick'), input = el('input'); input.type = 'file'; input.accept = 'application/pdf,.pdf';
      pick.append(el('span', '', '保存した PDF を選ぶ'), input);
      const msg = el('p', 'a-hint', have.has(id) ? '入れてあります。' : `Sello が対応している版：${ymd(bp.fetched_at)} に公式ページから取ったもの`);
      msg.setAttribute('role', 'status'); msg.id = `blanks-m-${i}-${Date.now()}`; input.setAttribute('aria-describedby', msg.id);
      const take = async file => {
        if (!file) return;
        const buf = await file.arrayBuffer();
        if (await sha256(buf) !== bp.sha256) {
          li.classList.add('bad'); input.setAttribute('aria-invalid', 'true');
          msg.textContent = `この PDF は、Sello が対応している版（${ymd(bp.fetched_at)}）と違います。上のリンクから取り直してください。公式の様式が新しくなっていたら、回答シートで準備できます。`;
          return;
        }
        have.set(id, buf); li.classList.remove('bad'); li.classList.add('ok'); input.removeAttribute('aria-invalid');
        msg.textContent = '確かめました。対応している版です。'; ready();
      };
      input.onchange = () => take(input.files[0]);
      li.addEventListener('dragover', e => { e.preventDefault(); li.classList.add('over'); });
      li.addEventListener('dragleave', () => li.classList.remove('over'));
      li.addEventListener('drop', e => { e.preventDefault(); li.classList.remove('over'); take(e.dataTransfer.files[0]); });
      li.append(el('b', '', bp.title), a, pick, msg);
      if (have.has(id)) li.classList.add('ok');
      rows.append(li);
    });
    const row = el('div', 'a-row');
    row.append(cancel, sheet, go);
    box.append(rows, row); d.append(box); document.body.append(d); d.showModal(); ready();
    go.onclick = () => { result = new Map(ids.map(id => [id, have.get(id)])); d.close(); };
    sheet.onclick = () => { result = 'sheet'; d.close(); };
    cancel.onclick = () => d.close();
  });
}

export const forgetBlanks = () => have.clear();
