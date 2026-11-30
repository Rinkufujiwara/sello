// Romaji suggestions, made in the browser. The user can always change them.
//   names:   katakana → passport Hepburn (hepburn.js)
//   address: postcode + the kanji address → "1-2-3 UMEDA, KITA-KU, OSAKA-SHI, OSAKA"
//            prefecture, city and town in romaji come from Japan Post's official data (public/data/zip/<3 digits>.json);
//            the block numbers are carried over; a katakana building name is romanized; anything else is left for the user.
import { romanize, toKatakana } from './hepburn.js';

const cache = new Map();
async function shard(zip) {
  const k = zip.slice(0, 3);
  if (!cache.has(k)) cache.set(k, fetch(`/data/zip/${k}.json`).then(r => (r.ok ? r.json() : {})).catch(() => ({})));
  return cache.get(k);
}
const nfkc = s => String(s || '').normalize('NFKC').replace(/\s+/g, '');
// Japan Post writes long vowels (OOSAKA, CHUUOU); addresses abroad usually do not (OSAKA, CHUO)
const short = s => String(s || '').replace(/OU/g, 'O').replace(/OO/g, 'O').replace(/UU/g, 'U');
const SUFFIX = new Set(['SHI', 'KU', 'CHO', 'CHOU', 'MACHI', 'MURA', 'SON', 'GUN']);
function cityParts(cr) {
  const t = String(cr || '').split(/\s+/).filter(Boolean), out = [];
  for (let i = 0; i < t.length; i++) {
    if (SUFFIX.has(t[i + 1])) { out.push(`${short(t[i])}-${short(t[i + 1])}`); i++; } else out.push(short(t[i]));
  }
  return out.reverse(); // ward before city: KITA-KU, OSAKA-SHI
}
const pref = pr => short(String(pr || '').replace(/\s+(TO|FU|KEN)$/, ''));

export function blockAndBuilding(rest) {
  let s = nfkc(rest).replace(/[‐‑–—―ーｰ−－]/g, '-')
    .replace(/(\d)丁目/g, '$1-').replace(/(\d)番地?/g, '$1-').replace(/(\d)号/g, '$1').replace(/(\d)の(\d)/g, '$1-$2')
    .replace(/-+/g, '-');
  const m = s.match(/^[\d-]+/);
  const block = m ? m[0].replace(/^-|-$/g, '') : '';
  let building = m ? s.slice(m[0].length) : s;
  if (building) {
    const kata = toKatakana(building.replace(/[\d\-#号室]+$/, ''));
    const room = (building.match(/(\d+)(号室)?$/) || [])[1] || '';
    if (/^[ァ-ヺー]+$/.test(kata)) building = `${romanize(kata)}${room ? ` ${room}` : ''}`;
  }
  return { block, building };
}

export async function suggestAddress(zip, kanji) {
  const p = await suggestAddressParts(zip, kanji);
  return p ? [p.street, p.city].filter(Boolean).join(', ') : '';
}
// the same, split: street (building, block and town) and city (ward, city, prefecture), for forms with two boxes
export async function suggestAddressParts(zip, kanji) {
  const z = nfkc(zip).replace(/-/g, '');
  if (!/^\d{7}$/.test(z)) return null;
  const rows = (await shard(z))[z];
  if (!rows || !rows.length) return null;
  const addr = nfkc(kanji);
  // the row whose prefecture + city + town the kanji address starts with (the longest town wins)
  const fits = rows.map(r => ({ r, head: r[0] + r[1] + r[2], alt: r[1] + r[2] }))
    .filter(x => addr.startsWith(x.head) || addr.startsWith(x.alt)).sort((a, b) => b.head.length - a.head.length);
  const pick = fits[0] || (rows.length === 1 ? { r: rows[0], head: '' } : null);
  if (!pick) return null;
  const [pk, ck, tk, pr, cr, tr] = pick.r;
  let rest = '';
  if (addr.startsWith(pk + ck + tk)) rest = addr.slice((pk + ck + tk).length); else if (addr.startsWith(ck + tk)) rest = addr.slice((ck + tk).length);
  const { block, building } = blockAndBuilding(rest);
  const town = [block, tr ? short(tr) : ''].filter(Boolean).join(' ');   // 1-2-3 UMEDA
  return { street: [building, town].filter(Boolean).join(', '), city: [...cityParts(cr), pref(pr)].filter(Boolean).join(', ') };
}

export const suggestName = kana => (kana ? romanize(kana) : '');
