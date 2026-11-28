"""The filled-in sheet for one document, as a PDF (A4).

It lists every item of the official form in the form's order with the user's answer, ready to copy onto the form,
then the documents to bring and the findings of the check. Text uses IPAex Gothic, embedded as a subset, so
Japanese and Spanish accents show in every viewer. Values for the Spanish forms are printed in capitals, as the forms ask.
Nothing is stored: the PDF is built in memory and returned.
"""
from __future__ import annotations

import io
from pathlib import Path
from datetime import date

from reportlab.lib import colors
from reportlab.lib.pagesizes import A4
from reportlab.lib.units import mm
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.pdfgen import canvas

from . import forms
from .checks import check

FONT = Path(__file__).resolve().parent / "fonts" / "ipaexg.ttf"  # IPAex Gothic, IPA Font License v1.0
pdfmetrics.registerFont(TTFont("IPAexGothic", str(FONT)))  # embedded as a subset: only the glyphs used
JP = "IPAexGothic"
NAVY = colors.HexColor("#002a6b")
SUB = colors.HexColor("#5b6472")
LINE = colors.HexColor("#e3e6eb")
W, H = A4
M = 16 * mm


def value_for(f: forms.Field, doc: str, answers: dict) -> str:
    v = answers.get(f.id)
    if f.id in (answers.get("_skipped") or []) or v in (None, "", []):
        return ""
    if (f.id, doc) in forms.CHOICE_TEXT:
        return forms.CHOICE_TEXT[(f.id, doc)].get(v, str(v))
    if f.type == "date":
        try:
            d = date.fromisoformat(v)
            return f"{d.year}年{d.month}月{d.day}日" if doc == "passport" else d.strftime("%d/%m/%Y")
        except ValueError:
            return str(v)
    s = str(v).strip()
    if doc in ("visa", "tie") or f.type == "roman":
        s = s.upper()
    return s


def rows(doc: str, answers: dict) -> list[tuple[str, str]]:
    out = []
    if doc == "passport":
        out.append(("申請する旅券の種類", forms.passport_kind(answers)))
    for f in forms.relevant(answers):
        if doc in f.forms:
            out.append((f.forms[doc], value_for(f, doc, answers)))
    out += forms.FIXED.get(doc, [])
    return out


def _wrap(text: str, font: str, size: float, width: float) -> list[str]:
    lines, cur = [], ""
    for ch in str(text):
        if ch == "\n":
            lines.append(cur); cur = ""; continue
        if pdfmetrics.stringWidth(cur + ch, font, size) > width:
            cut = cur.rfind(" ")
            if cut > len(cur) * 0.6 and ch != " ":
                lines.append(cur[:cut]); cur = cur[cut + 1:] + ch
            else:
                lines.append(cur); cur = ch.lstrip()
        else:
            cur += ch
    lines.append(cur)
    return lines


def build(doc: str, answers: dict) -> bytes:
    info = forms.DOCS[doc]
    buf = io.BytesIO()
    c = canvas.Canvas(buf, pagesize=A4)
    c.setTitle(f"Sello - {info['short']}")
    y = H - M

    def page_break(need: float):
        nonlocal y
        if y - need < M + 10 * mm:
            footer(); c.showPage(); y = H - M

    def footer():
        c.setFont(JP, 7.5); c.setFillColor(SUB)
        c.drawString(M, M - 6 * mm, "Sello が作った記入シートです。公式の申請書ではありません。内容は公式の様式・窓口の案内で確かめてください。")
        c.drawRightString(W - M, M - 6 * mm, f"作成 {date.today().isoformat()}")

    c.setFillColor(NAVY); c.setFont(JP, 16)
    c.drawString(M, y - 6 * mm, f"記入シート：{info['name']}"); y -= 12 * mm
    c.setFillColor(SUB); c.setFont(JP, 9)
    for line in _wrap(f"公式様式：{info['official']}　／　提出先：{info['where']}", JP, 9, W - 2 * M):
        c.drawString(M, y, line); y -= 4.6 * mm
    lang_note = ("黒か青の濃いインクで、枠からはみ出さないように。修正液・消せるペンは使えません。"
                 if info["lang"] == "ja" else "MAYÚSCULAS, letra de imprenta, bolígrafo negro. ローマ字（大文字）で写してください。")
    c.drawString(M, y, lang_note); y -= 8 * mm

    # items
    col = 64 * mm
    c.setFont(JP, 10); c.setFillColor(NAVY); c.drawString(M, y, "申請書の項目"); y -= 3 * mm
    c.setStrokeColor(NAVY); c.setLineWidth(0.8); c.line(M, y, W - M, y); y -= 5.5 * mm
    for label, val in rows(doc, answers):
        lab_lines = _wrap(label, JP, 8.5, col - 4 * mm)
        val_lines = _wrap(val or "（未記入）", JP, 10.5, W - 2 * M - col)
        h = max(len(lab_lines) * 4.2, len(val_lines) * 5) * mm + 2.5 * mm
        page_break(h)
        c.setFillColor(SUB); c.setFont(JP, 8.5)
        for i, l in enumerate(lab_lines):
            c.drawString(M, y - i * 4.2 * mm, l)
        c.setFillColor(colors.black if val else colors.HexColor("#b3261e")); c.setFont(JP, 10.5)
        for i, l in enumerate(val_lines):
            c.drawString(M + col, y - i * 5 * mm, l)
        y -= h
        c.setStrokeColor(LINE); c.setLineWidth(0.4); c.line(M, y + 3.2 * mm, W - M, y + 3.2 * mm)

    # attachments
    y -= 4 * mm; page_break(20 * mm)
    c.setFont(JP, 10); c.setFillColor(NAVY); c.drawString(M, y, "そろえる書類"); y -= 3 * mm
    c.setStrokeColor(NAVY); c.line(M, y, W - M, y); y -= 5.5 * mm
    c.setFont(JP, 9.5); c.setFillColor(colors.black)
    for item in forms.attachments(doc, answers):
        lines = _wrap(item, JP, 9.5, W - 2 * M - 7 * mm)
        page_break(len(lines) * 4.8 * mm + 2 * mm)
        c.rect(M, y - 0.8 * mm, 3.2 * mm, 3.2 * mm)
        for i, l in enumerate(lines):
            c.drawString(M + 6 * mm, y - i * 4.8 * mm, l)
        y -= len(lines) * 4.8 * mm + 1.5 * mm

    # findings
    found = [x for x in check(answers) if not x["docs"] or doc in x["docs"]]
    if found:
        y -= 4 * mm; page_break(20 * mm)
        c.setFont(JP, 10); c.setFillColor(NAVY); c.drawString(M, y, "チェックの結果"); y -= 3 * mm
        c.setStrokeColor(NAVY); c.line(M, y, W - M, y); y -= 5.5 * mm
        mark = {"error": ("要修正", colors.HexColor("#b3261e")), "warn": ("確認", colors.HexColor("#9a5b00")),
                "info": ("参考", SUB)}
        for x in found:
            tag, colr = mark[x["level"]]
            lines = _wrap(x["msg"], JP, 9, W - 2 * M - 16 * mm)
            page_break(len(lines) * 4.6 * mm + 2 * mm)
            c.setFillColor(colr); c.setFont(JP, 8.5); c.drawString(M, y, tag)
            c.setFillColor(colors.black); c.setFont(JP, 9)
            for i, l in enumerate(lines):
                c.drawString(M + 16 * mm, y - i * 4.6 * mm, l)
            y -= len(lines) * 4.6 * mm + 1.5 * mm

    c.setFont(JP, 8); c.setFillColor(SUB)
    page_break(10 * mm)
    c.drawString(M, y - 4 * mm, f"公式の様式と案内：{info['url']}")
    footer()
    c.save()
    return buf.getvalue()

