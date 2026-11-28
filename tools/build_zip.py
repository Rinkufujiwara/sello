"""Japan Post's romaji address data (KEN_ALL_ROME.CSV) → public/data/zip/<first 3 digits>.json.

Source: 日本郵便「住所の郵便番号（ローマ字）」 https://www.post.japanpost.jp/service/search/zipcode/download/roman-zip.html
Each shard: { "5300001": [[pref, city, town, PREF, CITY, TOWN], ...] } (kanji, then Japan Post's romaji).
The browser fetches only the shard for the first three digits it needs; the address itself never leaves the browser.
Run: python tools/build_zip.py <path to KEN_ALL_ROME.CSV>
"""
import csv, json, os, re, sys, unicodedata
from collections import defaultdict

src, out = sys.argv[1], os.path.join(os.path.dirname(__file__), "..", "public", "data", "zip")
os.makedirs(out, exist_ok=True)
shards = defaultdict(lambda: defaultdict(list))
SKIP = {"以下に掲載がない場合"}
with open(src, encoding="cp932", newline="") as f:
    for zipc, pk, ck, tk, pr, cr, tr in csv.reader(f):
        tk = re.sub(r"（.*", "", unicodedata.normalize("NFKC", tk)).strip()
        tr = re.sub(r"\(.*", "", tr).strip()
        if tk in SKIP or "の次に番地がくる場合" in tk or "一円" in tk:
            tk, tr = "", ""
        ck = unicodedata.normalize("NFKC", ck).replace(" ", "")
        row = [pk, ck, tk, pr, cr, tr]
        if row not in shards[zipc[:3]][zipc]:
            shards[zipc[:3]][zipc].append(row)
for k, d in shards.items():
    with open(os.path.join(out, f"{k}.json"), "w", encoding="utf-8") as f:
        json.dump(d, f, ensure_ascii=False, separators=(",", ":"))
print(len(shards), "shards")
