// Katakana → romaji by the passport's Hepburn rules (外務省「ヘボン式ローマ字綴方表」).
//   ン before B, M, P → M (サンポ SAMPO) · ッ doubles the next consonant, T before CH (ハッチ HATCHI)
//   long vowels are not written: オウ, オオ → O; ウウ → U (サトウ SATO); ー is dropped
//   OH / OO / OU for long O are allowed if the holder asks (and never changes them again)
const BASE = {
  ア: 'A', イ: 'I', ウ: 'U', エ: 'E', オ: 'O', カ: 'KA', キ: 'KI', ク: 'KU', ケ: 'KE', コ: 'KO',
  サ: 'SA', シ: 'SHI', ス: 'SU', セ: 'SE', ソ: 'SO', タ: 'TA', チ: 'CHI', ツ: 'TSU', テ: 'TE', ト: 'TO',
  ナ: 'NA', ニ: 'NI', ヌ: 'NU', ネ: 'NE', ノ: 'NO', ハ: 'HA', ヒ: 'HI', フ: 'FU', ヘ: 'HE', ホ: 'HO',
  マ: 'MA', ミ: 'MI', ム: 'MU', メ: 'ME', モ: 'MO', ヤ: 'YA', ユ: 'YU', ヨ: 'YO',
  ラ: 'RA', リ: 'RI', ル: 'RU', レ: 'RE', ロ: 'RO', ワ: 'WA', ヰ: 'I', ヱ: 'E', ヲ: 'O',
  ガ: 'GA', ギ: 'GI', グ: 'GU', ゲ: 'GE', ゴ: 'GO', ザ: 'ZA', ジ: 'JI', ズ: 'ZU', ゼ: 'ZE', ゾ: 'ZO',
  ダ: 'DA', ヂ: 'JI', ヅ: 'ZU', デ: 'DE', ド: 'DO', バ: 'BA', ビ: 'BI', ブ: 'BU', ベ: 'BE', ボ: 'BO',
  パ: 'PA', ピ: 'PI', プ: 'PU', ペ: 'PE', ポ: 'PO', ヴ: 'BU', ァ: 'A', ィ: 'I', ゥ: 'U', ェ: 'E', ォ: 'O',
};
const DIGRAPH = {
  キャ: 'KYA', キュ: 'KYU', キョ: 'KYO', シャ: 'SHA', シュ: 'SHU', ショ: 'SHO', チャ: 'CHA', チュ: 'CHU', チョ: 'CHO',
  ニャ: 'NYA', ニュ: 'NYU', ニョ: 'NYO', ヒャ: 'HYA', ヒュ: 'HYU', ヒョ: 'HYO', ミャ: 'MYA', ミュ: 'MYU', ミョ: 'MYO',
  リャ: 'RYA', リュ: 'RYU', リョ: 'RYO', ギャ: 'GYA', ギュ: 'GYU', ギョ: 'GYO', ジャ: 'JA', ジュ: 'JU', ジョ: 'JO',
  ヂャ: 'JA', ヂュ: 'JU', ヂョ: 'JO', ビャ: 'BYA', ビュ: 'BYU', ビョ: 'BYO', ピャ: 'PYA', ピュ: 'PYU', ピョ: 'PYO',
  シェ: 'SHE', ジェ: 'JE', チェ: 'CHE', ティ: 'TEI', ディ: 'DEI', ファ: 'FA', フィ: 'FI', フェ: 'FE', フォ: 'FO',
  ウィ: 'UI', ウェ: 'UE', ウォ: 'UO', ヴァ: 'BA', ヴィ: 'BI', ヴェ: 'BE', ヴォ: 'BO',
};

export function toKatakana(s) {
  return String(s || '').normalize('NFKC').replace(/[ぁ-ゖ]/g, c => String.fromCharCode(c.charCodeAt(0) + 0x60)).replace(/[\s　]/g, '');
}
export const isKana = s => { const k = toKatakana(s); return k.length > 0 && /^[ァ-ヺー]+$/.test(k); };

function syllables(kana) {
  const out = [];
  for (let i = 0; i < kana.length;) {
    const two = kana.slice(i, i + 2);
    if (DIGRAPH[two]) { out.push(two); i += 2; } else { out.push(kana[i]); i += 1; }
  }
  return out;
}

// mode: drop (strict), h (OH for long O), keep (OO / OU as written)
function romanize_(kana, mode) {
  const syl = syllables(toKatakana(kana)), res = [];
  for (let i = 0; i < syl.length; i++) {
    const s = syl[i], nxt = syl[i + 1] || '';
    if (s === 'ー') continue;
    if (s === 'ッ') { const r = DIGRAPH[nxt] || BASE[nxt] || ''; if (r) res.push(r.startsWith('CH') ? 'T' : r[0]); continue; }
    if (s === 'ン') { const r = DIGRAPH[nxt] || BASE[nxt] || ''; res.push('BMP'.includes(r[0] || '-') ? 'M' : 'N'); continue; }
    const r = DIGRAPH[s] || BASE[s];
    if (r == null) return '';
    const prev = res[res.length - 1] || '';
    if ((s === 'ウ' || s === 'オ') && prev.endsWith('O') || s === 'ウ' && prev.endsWith('U')) {
      if (mode === 'drop') continue;
      if (mode === 'h') { if (prev.endsWith('O')) res.push('H'); continue; }
    }
    res.push(r);
  }
  return res.join('');
}
export const romanize = kana => romanize_(kana, 'drop');
export const accepted = kana => new Set(['drop', 'h', 'keep'].map(m => romanize_(kana, m)).filter(Boolean));
