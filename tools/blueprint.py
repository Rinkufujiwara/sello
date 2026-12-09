"""Form blueprints: where each answer goes on an official PDF.

    python tools/blueprint.py forms/specs/hu-visa-application.spec.json <official.pdf> [--render out-prefix --answers sample.json]

A spec (forms/specs/*.spec.json) is written by hand, against the official PDF:
  - acroform forms: {"field": "<PDF field name>", "value": "<template>"}, {"check": "<PDF field name>", "when": "<cond>"},
                     or {"radio": "<PDF field name>", "option": "<export value>", "when": "<cond>"}
  - flat forms (no fields): {"page": n, "anchor": "<words printed on the form>", "nth": 0, "put": "below|after|box|before",
                              "value": "<template>", "when": "<cond>", "dx": 0, "dy": 0, "size": 9}
    anchor is found in the PDF's own text; "box" ticks the square just left of the anchor;
    "bracket" writes X inside the first "[ ]" after the anchor on the same line (forms like Korea's).
    "context [target]" uses only the bracketed words' position, e.g. "scholarship? [yes]".
The tool resolves anchors to coordinates and writes public/forms/<id>.json, which the browser reads as a static file.
The blank PDF itself is never served: the student downloads it from source_url, and the browser checks its sha256. A missing anchor is an error: the form edition changed or the spec is wrong.

Templates: "{surname_roman|up}", "{birth_date|y}" (year), |m (month), |d (day), |dmy, plain text, or a mix.
Conditions: "sex=F", "marital=S|C", "insurance", "!insurance".
"""
import hashlib, json, os, re, sys, unicodedata
import pdfplumber

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
norm = lambda s: re.sub(r"[^a-z0-9]", "", unicodedata.normalize("NFKD", s).encode("ascii", "ignore").decode().lower())


def words_of(pdf_path):
    pages = []
    with pdfplumber.open(pdf_path) as pdf:
        for p in pdf.pages:
            ws = p.extract_words(use_text_flow=True)
            br = [(c["text"], c["x0"], c["top"], c["x1"], c["bottom"]) for c in p.chars if c["text"] in "[]［］"]
            pages.append({"w": p.width, "h": p.height, "words": [(norm(w["text"]), w["x0"], w["top"], w["x1"], w["bottom"]) for w in ws], "br": br})
    return pages


def find(page, anchor, nth=0):
    """Words of the anchor in order; "[...]" marks the words whose box is used, the rest is context.
    "scholarship? [yes]" is the yes that follows "scholarship?"."""
    raw = [t for t in anchor.split() if norm(t)]
    mark = [t.startswith("[") or t.endswith("]") for t in raw]
    if any(mark):
        a, b = mark.index(True), len(mark) - 1 - mark[::-1].index(True)
    else:
        a, b = 0, len(raw) - 1
    toks = [norm(t) for t in raw]
    ws = [w for w in page["words"] if w[0]]
    hits = []
    for i in range(len(ws) - len(toks) + 1):
        if all(ws[i + k][0] == toks[k] for k in range(len(toks))):
            run = ws[i + a:i + b + 1]
            hits.append((min(r[1] for r in run), min(r[2] for r in run), max(r[3] for r in run), max(r[4] for r in run)))
    return hits[nth] if len(hits) > nth else None


def acro_fields(pdf_path):
    from pypdf import PdfReader
    return set((PdfReader(pdf_path).get_fields() or {}).keys())


def needs_of(mapping):
    """The answers this form uses: every key in a template or a condition."""
    keys = set()
    for e in mapping:
        vals = e.get("value", "")
        for v in (vals if isinstance(vals, list) else [vals]):
            for expr in re.findall(r"\{([^}]+)\}", str(v)):
                if ":" in expr:
                    cond, expr = expr.split(":", 1)
                    keys.add(cond.lstrip("!").split("=")[0])
                keys.add(expr.split("|")[0])
        if e.get("when"):
            keys.add(e["when"].lstrip("!").split("=")[0])
    return sorted(keys)


def resolve(spec, pdf_path):
    pages = words_of(pdf_path) if spec.get("kind") == "overlay" else None
    fields = acro_fields(pdf_path) if spec.get("kind") == "acroform" else set()
    out, missing = [], []
    for e in spec["map"]:
        if "field" in e or "check" in e or "radio" in e:
            name = e.get("field") or e.get("check") or e.get("radio")
            if name not in fields:
                missing.append(f'field "{name}"'); continue
            out.append(e); continue
        pg = pages[e["page"]]
        hit = find(pg, e["anchor"], e.get("nth", 0))
        if not hit:
            missing.append(f'page {e["page"]}: "{e["anchor"]}" #{e.get("nth", 0)}'); continue
        x0, top, x1, bottom = hit
        size = e.get("size", 9)
        put = e.get("put", "after")
        if put == "after":
            x, base = x1 + 4, bottom - 1.5
        elif put == "below":
            x, base = x0, bottom + size + 2
        elif put == "box":
            x, base = x0 - 10.2, bottom - 1.2
        elif put == "before":
            x, base = x0 - 4, bottom - 1.5
        elif put == "bracket":
            line = lambda c: abs(c[4] - bottom) < 6
            lb = sorted([c for c in pg["br"] if c[0] in "[［" and c[1] >= x0 - 0.5 and line(c)], key=lambda c: c[1])
            rb = sorted([c for c in pg["br"] if c[0] in "]］" and lb and c[1] > lb[0][1] and line(c)], key=lambda c: c[1])
            if not lb or not rb:
                missing.append(f'page {e["page"]}: no "[ ]" after "{e["anchor"]}"'); continue
            x, base = (lb[0][3] + rb[0][1]) / 2 - 3, rb[0][4] - 1.2
        x += e.get("dx", 0); base += e.get("dy", 0)
        r = {k: v for k, v in e.items() if k in ("value", "when", "page", "max", "sep")}
        r.update({"x": round(x, 1), "y": round(pg["h"] - base, 1), "size": size if put != "box" else 10,
                  "align": "right" if put == "before" else "left"})
        if put == "bracket":
            r["size"] = e.get("size", 9); r["value"] = e.get("value", "X")
        if put == "box":
            r["value"] = "X"
        out.append(r)
    return out, missing


def main():
    spec_path, pdf_path = sys.argv[1], sys.argv[2]
    spec = json.load(open(spec_path, encoding="utf-8"))
    sha = hashlib.sha256(open(pdf_path, "rb").read()).hexdigest()
    if spec.get("sha256") and spec["sha256"] != sha:
        sys.exit(f"the official PDF changed (sha256 {sha[:12]}…): re-check the spec against the new edition")
    mapping, missing = resolve(spec, pdf_path)
    if missing:
        sys.exit("anchors not found:\n  " + "\n  ".join(missing))
    bp = {k: spec[k] for k in ("id", "title", "kind", "source_url", "pdf_url", "fetched_at") if k in spec}
    bp.update({"sha256": sha, "needs": needs_of(mapping), "map": mapping})
    dest = os.path.join(ROOT, "public", "forms", f'{spec["id"]}.json')
    os.makedirs(os.path.dirname(dest), exist_ok=True)
    json.dump(bp, open(dest, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    print(dest, len(mapping), "entries")


if __name__ == "__main__":
    main()
