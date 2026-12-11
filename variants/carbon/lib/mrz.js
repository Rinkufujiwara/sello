// The machine-readable zone (MRZ) of a passport: the two lines of 44 characters at the bottom of the photo page
// (ICAO Doc 9303 Part 4, TD3). Pure functions, no I/O: the text comes from OCR that runs in this browser (lib/scan.js).
//
// OCR confuses letters and digits (O/0, I/1, S/5, B/8). Each field of the MRZ is known to be letters or digits, and the
// number, the date of birth, the expiry date and the whole line carry check digits. So we fix each character by the
// field's kind, and only accept the result when every check digit agrees: a wrong read is refused, not filled in.

const W = [7, 3, 1];
const val = ch => (ch === '<' ? 0 : /[0-9]/.test(ch) ? ch.charCodeAt(0) - 48 : ch.charCodeAt(0) - 55);
export const checkDigit = s => String([...s].reduce((sum, ch, i) => sum + val(ch) * W[i % 3], 0) % 10);

const TO_DIGIT = { O: '0', Q: '0', D: '0', U: '0', I: '1', L: '1', T: '1', Z: '2', S: '5', G: '6', B: '8' };
const TO_ALPHA = { 0: 'O', 1: 'I', 2: 'Z', 5: 'S', 6: 'G', 8: 'B' };
const digits = s => [...s].map(c => TO_DIGIT[c] || c).join('');
const alpha = s => [...s].map(c => TO_ALPHA[c] || c).join('');

// OCR text → the two lines, or null. Spaces are dropped, « and similar become <, lines are padded to 44.
export function findLines(text) {
  const lines = String(text || '').toUpperCase().split(/\r?\n/)
    .map(l => l.replace(/[«‹＜〈(\[{]/g, '<').replace(/[^A-Z0-9<]/g, ''))
    .filter(l => l.length >= 30);
  for (let i = 0; i < lines.length - 1; i++) {
    const a = lines[i], b = lines[i + 1];
    if (/^P[A-Z<]/.test(a) && /[<]{2}/.test(a)) return [a.padEnd(44, '<').slice(0, 44), b.padEnd(44, '<').slice(0, 44)];
  }
  return null;
}

const date = (s, future) => {
  if (!/^\d{6}$/.test(s)) return '';
  const yy = +s.slice(0, 2), mm = +s.slice(2, 4), dd = +s.slice(4, 6);
  if (mm < 1 || mm > 12 || dd < 1 || dd > 31) return '';
  const now = new Date().getFullYear() % 100;
  const year = future ? 2000 + yy : (yy > now ? 1900 + yy : 2000 + yy);
  return `${year}-${s.slice(2, 4)}-${s.slice(4, 6)}`;
};

// Two TD3 lines → { ok, fields, errors }. fields use Sello's answer ids.
export function parseTD3([l1, l2]) {
  const errors = [];
  if (!l1 || !l2 || l1.length !== 44 || l2.length !== 44) return { ok: false, errors: ['2行・44文字ずつが読めませんでした'] };
  if (l1[0] !== 'P') errors.push('パスポートの MRZ ではないようです');
  const state = alpha(l1.slice(2, 5));
  // the filler after the name is often read as K, C or L: drop a run of <, K, C and L that ends the line
  const name = alpha(l1.slice(5)).replace(/<[<KCL]*$/, '');
  const [sur, ...rest] = name.split('<<'), giv = rest.join('<');
  // line 2, fixed by the kind of each field
  const num = l2.slice(0, 9), numC = digits(l2[9]), nat = alpha(l2.slice(10, 13));
  const birth = digits(l2.slice(13, 19)), birthC = digits(l2[19]), sex = l2[20] === 'M' || l2[20] === 'F' ? l2[20] : (l2[20] === 'H' ? 'M' : '<');
  const exp = digits(l2.slice(21, 27)), expC = digits(l2[27]), allC = digits(l2[43]);
  const persC = /[KCL]/.test(l2[42]) ? '<' : digits(l2[42]);
  // A Japanese passport number is 2 letters and 7 digits; others are left as read
  const number = /^[A-Z0-9]{2}/.test(num) && (state === 'JPN' || nat === 'JPN') ? alpha(num.slice(0, 2)) + digits(num.slice(2)) : num;

  if (checkDigit(number) !== numC) errors.push('旅券番号の検査数字が合いません');
  if (checkDigit(birth) !== birthC) errors.push('生年月日の検査数字が合いません');
  if (checkDigit(exp) !== expC) errors.push('有効期限の検査数字が合いません');
  // the optional field (empty on Japanese passports) may have its < read as K, C or L, and letters and digits swapped:
  // try the other reading of each such character until both its own check digit and the whole line's agree
  const persOk = x => (persC === '<' || /^<+$/.test(x) ? (persC === '<' || persC === '0') : checkDigit(x) === persC);
  const head = number + numC + birth + birthC + exp + expC;
  const ALT = { K: '<', C: '<', L: '<', ...TO_DIGIT, ...TO_ALPHA, 7: 'Z' };
  const raw = l2.slice(28, 42).replace(/[^A-Z0-9<]/g, '<'), spots = [...raw].map((c, i) => (ALT[c] ? i : -1)).filter(i => i >= 0).slice(0, 12);
  let persFixed = raw;
  for (let mask = 0; mask < 1 << spots.length; mask++) {
    const x = [...raw]; spots.forEach((i, b) => { if (mask >> b & 1) x[i] = ALT[x[i]]; });
    const t = x.join('');
    if (persOk(t) && checkDigit(head + t + persC) === allC) { persFixed = t; break; }
  }
  if (!persOk(persFixed)) errors.push('任意記載欄の検査数字が合いません');
  const all = head + persFixed + persC;
  if (checkDigit(all) !== allC) errors.push('全体の検査数字が合いません');

  const birthDate = date(birth, false), expiry = date(exp, true);
  if (!birthDate) errors.push('生年月日が日付になりません');
  if (!expiry) errors.push('有効期限が日付になりません');
  const clean = s => s.replace(/<+/g, ' ').trim();
  const fields = {
    surname_roman: clean(sur), given_roman: clean(giv), pp_number: number.replace(/<+$/, ''),
    birth_date: birthDate, pp_expiry: expiry, ...(sex === 'M' || sex === 'F' ? { sex } : {}),
  };
  return { ok: errors.length === 0, fields, errors, state, nationality: nat };
}

export const readMRZ = text => { const l = findLines(text); return l ? parseTD3(l) : { ok: false, errors: ['MRZ（下の2行）が見つかりませんでした'] }; };
