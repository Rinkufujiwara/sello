"""The guide: decides which questions to ask next and how to say them, and sends them as an A2UI card.

What the AI sees: the coarse context answers (which documents, 18 or over, passport held or not, months of stay,
kind of study, which consulate) and the list of questions still open (ids, labels, groups). It never sees a name,
a date, an address or any other answer: those stay in the browser. The browser sends only which questions are done.

What the AI decides: the next 1–5 questions (it may group related ones across sections, put urgent ones first,
or bring forward what decides other answers), a title and one lead sentence for the card, and a short tip per question.
What it cannot do: ask anything that is not in forms.FIELDS, or skip a question. The card itself is built here from
the fixed field types, so the agent never writes UI or HTML. If Gemini is slow, off, or answers badly, the next
questions come in the form's order ("rules"), so the app always works.
"""
from __future__ import annotations

import json
import os
import re

import httpx

from . import forms
from .a2ui import card_messages

MODEL = os.environ.get("SELLO_MODEL", "gemini-2.5-flash")
KEY = os.environ.get("GEMINI_API_KEY") or os.environ.get("GOOGLE_API_KEY")
MAX_ASK = 5

INSTRUCTION = """You are the guide of Sello, an app that helps Japanese students prepare the papers for studying in Spain:
a Japanese passport application, a Spanish student visa application (Solicitud de visado nacional), and the
TIE application (EX-17) after arrival. The app fills the forms from the user's answers.

You get the user's coarse situation and the questions still open. Choose the next questions to ask, 1 to 5 of them.
- Ask what decides other answers or deadlines first (e.g. dates of the course before the address in Spain).
- Keep questions that belong together on one card (surname and given name, the passport's number and dates).
- Prefer the order of the list when nothing else matters. Never invent a question id.
Write in Japanese, plain and calm, for a 20-year-old student:
- "title": 8 to 20 characters, what this card is about.
- "lead": one sentence (max 60 characters) on why these are asked now, tied to the user's situation.
- "tips": for some questions, one short practical tip (max 50 characters), e.g. where to find the value.
Answer with JSON only: {"ask": ["id", ...], "title": "...", "lead": "...", "tips": {"id": "..."}}"""


def _situation(context: dict) -> dict:
    names = {f.id: f for f in forms.FIELDS if f.context}
    out = {}
    for k, v in context.items():
        f = names.get(k)
        if not f or v in (None, "", []):
            continue
        if f.type in ("choice", "multi"):
            labels = dict(f.options)
            out[f.label] = [labels.get(x, x) for x in v] if isinstance(v, list) else labels.get(v, v)
        else:
            out[f.label] = v
    return out


def _rules_pick(pend: list[forms.Field]) -> list[forms.Field]:
    g = pend[0].group
    return [f for f in pend if f.group == g][:MAX_ASK]


async def _ask_gemini(context: dict, pend: list[forms.Field]) -> dict | None:
    if not KEY:
        return None
    docs = context.get("c_docs") or []
    payload = {
        "situation": _situation(context),
        "documents": [forms.DOCS[d]["short"] for d in docs if d in forms.DOCS],
        "open_questions": [
            {"id": f.id, "question": f.label, "section": forms.GROUPS[f.group],
             "used_in": [forms.DOCS[d]["short"] for d in f.forms if d in docs]}
            for f in pend[:30]
        ],
    }
    body = {
        "systemInstruction": {"parts": [{"text": INSTRUCTION}]},
        "contents": [{"role": "user", "parts": [{"text": json.dumps(payload, ensure_ascii=False)}]}],
        "generationConfig": {"temperature": 0.3, "responseMimeType": "application/json",
                             "thinkingConfig": {"thinkingBudget": 0}},
    }
    url = f"https://generativelanguage.googleapis.com/v1beta/models/{MODEL}:generateContent"
    try:
        async with httpx.AsyncClient(timeout=12) as c:
            r = await c.post(url, json=body, headers={"x-goog-api-key": KEY})
        if r.status_code != 200:
            return None
        text = "".join(p.get("text", "") for p in r.json()["candidates"][0]["content"]["parts"])
        m = re.search(r"\{.*\}", text, re.S)
        return json.loads(m.group(0)) if m else None
    except Exception:  # noqa: BLE001 - any failure means: use the rules
        return None


def _clip(s, n: int) -> str:
    return re.sub(r"\s+", " ", str(s or "")).strip()[:n]


async def next_card(context: dict, status: dict, only: list[str] | None = None, use_ai: bool = True) -> dict:
    """context: the c_* answers. status: {field_id: "done" | "skipped"}. only: ids to ask again (editing)."""
    view = {**context, **{k: "x" for k, v in status.items() if v == "done" and k not in context},
            "_skipped": [k for k, v in status.items() if v == "skipped"]}
    prog = forms.progress(view)

    if only:
        fields = [forms.BY_ID[i] for i in only if i in forms.BY_ID and forms.BY_ID[i].when(view)][:MAX_ASK]
        if not fields:
            return {"done": True, "progress": prog}
        title = "直す" if len(fields) == 1 else forms.GROUPS[fields[0].group]
        return {"done": False, "engine": "edit", "fields": [f.id for f in fields], "progress": prog,
                "a2ui": card_messages(fields, title=title, lead="", tips={}, who="Sello · 回答を直す", editing=True)}

    pend = forms.pending(view)
    if not pend:
        return {"done": True, "progress": prog}

    # The first card (which documents, age, passport) is fixed: nothing to decide yet.
    if pend[0].group == "start":
        fields = [f for f in pend if f.group == "start"]
        return {"done": False, "engine": "rules", "fields": [f.id for f in fields], "progress": prog,
                "a2ui": card_messages(fields, title="はじめに", lead="準備する書類と、あなたの状況から、聞くことを決めます。",
                                      tips={}, who="Sello · 案内役")}

    plan = await _ask_gemini(context, pend) if use_ai else None
    engine, tips, title, lead = "rules", {}, "", ""
    open_ids = {f.id for f in pend}
    if plan and isinstance(plan.get("ask"), list):
        ids = [i for i in plan["ask"] if isinstance(i, str) and i in open_ids]
        ids = list(dict.fromkeys(ids))[:MAX_ASK]
        if ids:
            engine = "gemini"
            fields = [forms.BY_ID[i] for i in ids]
            title, lead = _clip(plan.get("title"), 24), _clip(plan.get("lead"), 70)
            raw = plan.get("tips") if isinstance(plan.get("tips"), dict) else {}
            tips = {k: _clip(v, 60) for k, v in raw.items() if k in ids and v}
    if engine == "rules":
        fields = _rules_pick(pend)
    title = title or forms.GROUPS[fields[0].group]
    who = "Sello · 案内役（Gemini）" if engine == "gemini" else "Sello · 案内役"
    return {"done": False, "engine": engine, "fields": [f.id for f in fields], "progress": prog,
            "a2ui": card_messages(fields, title=title, lead=lead, tips=tips, who=who)}
