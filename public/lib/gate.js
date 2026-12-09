// The dialogs around saving: the first-use notice (how to save), unlocking, and a passphrase for a file.
import { deriveKey, newSalt, unseal, saltOf } from './store.js';

const MIN = 12;   // at 600,000 rounds, a short word could still be guessed by someone who has the device
const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = String(text); return e; };
const btn = (text, cls = '') => { const b = el('button', cls, text); b.type = 'button'; return b; };
function passField(label, auto) {
  const w = el('label', 'a-field'), i = el('input', 'in');
  i.type = 'password'; i.autocomplete = auto; i.minLength = MIN; i.spellcheck = false;
  w.append(el('span', 'lbl', label), i); return [w, i];
}
function dialog(closable) {
  const d = el('dialog', 'gate');
  d.addEventListener('cancel', e => { if (!closable) e.preventDefault(); });
  document.body.append(d); d.addEventListener('close', () => d.remove());
  return d;
}
const busy = (b, on, text) => { b.disabled = on; if (text) b.textContent = text; };

// First use: what Sello is, and how to keep the answers. legacy: answers saved before encryption (plain).
export function gateStart({ legacy = false, closable = false } = {}) {
  return new Promise(resolve => {
    const d = dialog(closable), box = el('div', 'a-col');
    box.append(el('h2', 'a-title', legacy ? '答えに鍵をかけます' : 'はじめに'));
    const notes = el('ul', 'gate-notes');
    for (const t of [
      'Sello は公的機関のサービスではありません。手順と条件は、各リンク先の公式ページが根拠です。申請の前に、公的機関の案内で確かめてください。',
      '答えはこの端末の外に送りません。申請書の記入とチェックも、このブラウザの中で行います。',
    ]) notes.append(el('li', '', t));
    if (legacy) notes.prepend(el('li', '', '前に入れた答えが、この端末に鍵なしで残っています。合言葉で鍵をかけるか、タブを閉じたら消えるようにします。'));
    const links = el('p', 'sub gate-links');
    const a1 = el('a', '', '利用規約'), a2 = el('a', '', 'プライバシーポリシー');
    a1.href = '/terms.html'; a2.href = '/privacy.html'; a1.target = a2.target = '_blank'; a1.rel = a2.rel = 'noopener';
    links.append(a1, document.createTextNode('・'), a2, document.createTextNode('。使い始めると、利用規約に同意したものとします。'));
    box.append(notes, links, el('h3', 'gate-h', '答えの保存のしかた'));

    const choose = el('div', 'gate-choose');
    const bLock = btn('合言葉で鍵をかけて、この端末に保存'), bSes = btn('保存しない（ページを閉じると消える。共用のパソコン向け）', 'ghost');
    choose.append(bLock, bSes);
    const form = el('div', 'a-col'); form.hidden = true;
    const [w1, p1] = passField(`合言葉（${MIN}文字以上）`, 'new-password'), [w2, p2] = passField('もう一度', 'new-password');
    const msg = el('p', 'a-miss'), row = el('div', 'a-row'), back = btn('戻る', 'ghost'), go = btn('保存を始める');
    form.append(w1, w2, el('p', 'a-hint', '短い単語より、いくつかの言葉をつないだ長い文が安全です。合言葉を忘れると、答えは開けません（Sello にも分かりません）。'), msg, row);
    row.append(back, go);
    box.append(choose, form); d.append(box); d.showModal();

    bLock.onclick = () => { choose.hidden = true; form.hidden = false; p1.focus(); };
    back.onclick = () => { form.hidden = true; choose.hidden = false; msg.textContent = ''; };
    bSes.onclick = () => { d.close(); resolve({ mode: 'session' }); };
    const submit = async () => {
      if (p1.value.length < MIN) { msg.textContent = `合言葉は${MIN}文字以上にしてください。`; return; }
      if (p1.value !== p2.value) { msg.textContent = '2つの合言葉が違います。'; return; }
      busy(go, true, '鍵を作っています…');
      const salt = newSalt(), key = await deriveKey(p1.value, salt);
      p1.value = p2.value = '';
      d.close(); resolve({ mode: 'locked', key, salt });
    };
    go.onclick = submit; p2.onkeydown = e => { if (e.key === 'Enter') submit(); };
  });
}

// Answers saved with a passphrase: open them. Resolves { data, key, salt } or { wiped: true }.
export function gateUnlock(box, onWipe) {
  return new Promise(resolve => {
    const d = dialog(false), col = el('div', 'a-col');
    const [w, p] = passField('合言葉', 'current-password');
    const msg = el('p', 'a-miss'), row = el('div', 'a-row'), go = btn('開く'), forgot = btn('合言葉を忘れた', 'ghost');
    row.append(forgot, go);
    col.append(el('h2', 'a-title', '答えを開きます'), el('p', 'a-lead', 'この端末の答えには、合言葉で鍵がかかっています。'), w, msg, row);
    d.append(col); d.showModal(); p.focus();
    const submit = async () => {
      busy(go, true, '開いています…'); msg.textContent = '';
      try {
        const salt = saltOf(box), key = await deriveKey(p.value, salt);
        const data = await unseal(key, box);
        p.value = ''; d.close(); resolve({ data, key, salt });
      } catch (_) { msg.textContent = '合言葉が違います。'; busy(go, false, '開く'); p.select(); }
    };
    go.onclick = submit; p.onkeydown = e => { if (e.key === 'Enter') submit(); };
    forgot.onclick = () => {
      if (!confirm('合言葉が分からないと、答えは開けません。この端末の答えを消して、最初から始めますか？')) return;
      onWipe(); d.close(); resolve({ wiped: true });
    };
  });
}

// A passphrase for a file (export when nothing is locked, or import). Resolves the passphrase or null.
export function askPass({ title, lead, confirm: twice = false }) {
  return new Promise(resolve => {
    const d = dialog(true), col = el('div', 'a-col');
    const [w1, p1] = passField(twice ? `合言葉（${MIN}文字以上）` : '合言葉', twice ? 'new-password' : 'current-password');
    const [w2, p2] = passField('もう一度', 'new-password');
    const msg = el('p', 'a-miss'), row = el('div', 'a-row'), no = btn('やめる', 'ghost'), go = btn('OK');
    row.append(no, go);
    col.append(el('h2', 'a-title', title), el('p', 'a-lead', lead), w1);
    if (twice) col.append(w2);
    col.append(msg, row); d.append(col); d.showModal(); p1.focus();
    let done = false;
    d.addEventListener('close', () => { if (!done) resolve(null); });
    const submit = () => {
      if (twice && p1.value.length < MIN) { msg.textContent = `合言葉は${MIN}文字以上にしてください。`; return; }
      if (twice && p1.value !== p2.value) { msg.textContent = '2つの合言葉が違います。'; return; }
      done = true; const v = p1.value; p1.value = p2.value = ''; d.close(); resolve(v);
    };
    no.onclick = () => d.close(); go.onclick = submit;
    (twice ? p2 : p1).onkeydown = e => { if (e.key === 'Enter') submit(); };
  });
}
