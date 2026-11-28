"""Katakana → romaji by the passport's Hepburn rules (旅券法施行規則 / 外務省「ヘボン式ローマ字綴方表」).

Passport rules that differ from everyday romaji:
- ン before B, M, P is written M (サンポ → SAMPO, ナンバ → NAMBA).
- ッ doubles the next consonant; before CH it is T (ハッチ → HATCHI).
- Long vowels are not written: オウ, オオ → O; ウウ → U (サトウ → SATO, オオノ → ONO, ユウコ → YUKO).
  Exceptions allowed if the holder asks and never changes them again: OH / OO / OU (SATOH, OHNO).
- Long-vowel mark ー is dropped.
The check accepts the strict form and those long-vowel variants.
"""
from __future__ import annotations

import unicodedata

BASE = {
    "ア": "A", "イ": "I", "ウ": "U", "エ": "E", "オ": "O",
    "カ": "KA", "キ": "KI", "ク": "KU", "ケ": "KE", "コ": "KO",
    "サ": "SA", "シ": "SHI", "ス": "SU", "セ": "SE", "ソ": "SO",
    "タ": "TA", "チ": "CHI", "ツ": "TSU", "テ": "TE", "ト": "TO",
    "ナ": "NA", "ニ": "NI", "ヌ": "NU", "ネ": "NE", "ノ": "NO",
    "ハ": "HA", "ヒ": "HI", "フ": "FU", "ヘ": "HE", "ホ": "HO",
    "マ": "MA", "ミ": "MI", "ム": "MU", "メ": "ME", "モ": "MO",
    "ヤ": "YA", "ユ": "YU", "ヨ": "YO",
    "ラ": "RA", "リ": "RI", "ル": "RU", "レ": "RE", "ロ": "RO",
    "ワ": "WA", "ヰ": "I", "ヱ": "E", "ヲ": "O",
    "ガ": "GA", "ギ": "GI", "グ": "GU", "ゲ": "GE", "ゴ": "GO",
    "ザ": "ZA", "ジ": "JI", "ズ": "ZU", "ゼ": "ZE", "ゾ": "ZO",
    "ダ": "DA", "ヂ": "JI", "ヅ": "ZU", "デ": "DE", "ド": "DO",
    "バ": "BA", "ビ": "BI", "ブ": "BU", "ベ": "BE", "ボ": "BO",
    "パ": "PA", "ピ": "PI", "プ": "PU", "ペ": "PE", "ポ": "PO",
    "ヴ": "BU",
    "ァ": "A", "ィ": "I", "ゥ": "U", "ェ": "E", "ォ": "O",
}
DIGRAPH = {
    "キャ": "KYA", "キュ": "KYU", "キョ": "KYO", "シャ": "SHA", "シュ": "SHU", "ショ": "SHO",
    "チャ": "CHA", "チュ": "CHU", "チョ": "CHO", "ニャ": "NYA", "ニュ": "NYU", "ニョ": "NYO",
    "ヒャ": "HYA", "ヒュ": "HYU", "ヒョ": "HYO", "ミャ": "MYA", "ミュ": "MYU", "ミョ": "MYO",
    "リャ": "RYA", "リュ": "RYU", "リョ": "RYO", "ギャ": "GYA", "ギュ": "GYU", "ギョ": "GYO",
    "ジャ": "JA", "ジュ": "JU", "ジョ": "JO", "ヂャ": "JA", "ヂュ": "JU", "ヂョ": "JO",
    "ビャ": "BYA", "ビュ": "BYU", "ビョ": "BYO", "ピャ": "PYA", "ピュ": "PYU", "ピョ": "PYO",
    "シェ": "SHE", "ジェ": "JE", "チェ": "CHE", "ティ": "TEI", "ディ": "DEI", "ファ": "FA", "フィ": "FI",
    "フェ": "FE", "フォ": "FO", "ウィ": "UI", "ウェ": "UE", "ウォ": "UO", "ヴァ": "BA", "ヴィ": "BI",
    "ヴェ": "BE", "ヴォ": "BO",
}


def to_katakana(s: str) -> str:
    s = unicodedata.normalize("NFKC", s or "")
    return "".join(chr(ord(c) + 0x60) if "ぁ" <= c <= "ゖ" else c for c in s).replace(" ", "").replace("　", "")


def _syllables(kana: str) -> list[str]:
    out, i = [], 0
    while i < len(kana):
        two = kana[i:i + 2]
        if two in DIGRAPH:
            out.append(two); i += 2
        else:
            out.append(kana[i]); i += 1
    return out


def _romanize(kana: str, long_vowels: str = "drop") -> str:
    """long_vowels: drop (strict passport), h (OH), keep (OO / OU as written)."""
    syl = _syllables(to_katakana(kana))
    res: list[str] = []
    for i, s in enumerate(syl):
        nxt = syl[i + 1] if i + 1 < len(syl) else ""
        if s == "ー":
            continue
        if s == "ッ":
            r = DIGRAPH.get(nxt) or BASE.get(nxt, "")
            if r:
                res.append("T" if r.startswith("CH") else r[0])
            continue
        if s == "ン":
            r = DIGRAPH.get(nxt) or BASE.get(nxt, "")
            res.append("M" if r[:1] in ("B", "M", "P") else "N")
            continue
        r = DIGRAPH.get(s) or BASE.get(s)
        if r is None:
            return ""  # not kana: cannot check
        prev = res[-1] if res else ""
        # a long vowel: O + U/O, U + U
        if s in ("ウ", "オ") and prev.endswith("O") or s == "ウ" and prev.endswith("U"):
            if long_vowels == "drop":
                continue
            if long_vowels == "h":
                if prev.endswith("O"):
                    res.append("H")
                continue  # UH is not a passport spelling
        res.append(r)
    return "".join(res)


def romanize(kana: str) -> str:
    return _romanize(kana, "drop")


def accepted(kana: str) -> set[str]:
    """Every spelling the passport office accepts for this kana: strict, and OH / OO / OU for long vowels."""
    return {x for x in (_romanize(kana, m) for m in ("drop", "h", "keep")) if x}


def is_kana(s: str) -> bool:
    k = to_katakana(s)
    return bool(k) and all("ァ" <= c <= "ヺ" or c == "ー" for c in k)


__all__ = ["romanize", "accepted", "is_kana", "to_katakana"]
