"""HTTP layer. Stateless: nothing a user sends is stored or logged.

  POST /api/next   which questions to ask next, as an A2UI card. Gets only the coarse context and which
                   questions are done; the AI (Gemini) sees no personal values.
  POST /api/check  findings for the answers, by rule (no AI).
  POST /api/pdf    the filled-in sheet for one document (no AI).
"""
from __future__ import annotations

import re
from pathlib import Path
from typing import Any

from fastapi import FastAPI, HTTPException, Request
from fastapi.responses import FileResponse, JSONResponse, Response
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel, Field

from . import __version__, forms, pdf
from .agent import next_card
from .checks import check

MAX_BODY = 64 * 1024
STATIC = Path(__file__).resolve().parent.parent / "static"

app = FastAPI(title="Sello API", version=__version__,
              description="Fills the papers for studying in Spain (Japanese passport, Spanish student visa, TIE) "
                          "from answers to an A2UI question card, and checks them. Stateless.")


@app.middleware("http")
async def limits_and_headers(request: Request, call_next):
    if request.method == "POST":
        size = request.headers.get("content-length")
        if size is not None and int(size) > MAX_BODY:
            return JSONResponse({"detail": "request body too large"}, status_code=413)
    response = await call_next(request)
    response.headers["X-Content-Type-Options"] = "nosniff"
    response.headers["Referrer-Policy"] = "no-referrer"
    if not request.url.path.startswith(("/docs", "/redoc")):
        response.headers["Content-Security-Policy"] = (
            "default-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; script-src 'self'; "
            "object-src 'none'; frame-ancestors 'none'")
    if request.url.path.startswith("/api/"):
        response.headers["Cache-Control"] = "no-store"
    return response


CTX = {f.id for f in forms.FIELDS if f.context}


class NextRequest(BaseModel):
    context: dict[str, Any] = Field(default_factory=dict)
    status: dict[str, str] = Field(default_factory=dict)
    only: list[str] | None = None


class Answers(BaseModel):
    answers: dict[str, Any]


class PdfRequest(Answers):
    doc: str


def _clean_context(ctx: dict) -> dict:
    out = {}
    for k, v in ctx.items():
        if k not in CTX:
            continue  # anything that is not a coarse context answer is dropped before it can reach the AI
        f = forms.BY_ID[k]
        allowed = {val for val, _ in f.options}
        if f.type == "multi":
            out[k] = [x for x in (v or []) if x in allowed] if isinstance(v, list) else []
        elif f.type == "choice":
            if v in allowed:
                out[k] = v
        elif f.type == "number":
            try:
                out[k] = max(0, min(120, round(float(v), 1)))
            except (TypeError, ValueError):
                pass
    return out


def _clean_answers(a: dict) -> dict:
    out = {}
    for k, v in a.items():
        if k == "_skipped" and isinstance(v, list):
            out[k] = [x for x in v if x in forms.BY_ID]
        elif k in forms.BY_ID:
            out[k] = [str(x)[:40] for x in v][:5] if isinstance(v, list) else str(v)[:200] if v is not None else None
    out.update(_clean_context({k: a.get(k) for k in CTX if k in a}))
    return out


@app.get("/api/health")
def health():
    return {"ok": True, "version": __version__}


@app.get("/api/forms")
def form_list():
    return {"docs": forms.DOCS, "groups": forms.GROUPS,
            "fields": [{"id": f.id, "label": f.label, "group": f.group, "type": f.type, "optional": f.optional,
                        "context": f.context, "forms": f.forms, "options": f.options} for f in forms.FIELDS]}


@app.post("/api/next")
async def api_next(req: NextRequest):
    status = {k: v for k, v in req.status.items() if k in forms.BY_ID and v in ("done", "skipped")}
    return await next_card(_clean_context(req.context), status, req.only)


@app.post("/api/check")
def api_check(req: Answers):
    a = _clean_answers(req.answers)
    return {"findings": check(a), "progress": forms.progress(a),
            "attachments": {d: forms.attachments(d, a) for d in a.get("c_docs") or []}}


@app.post("/api/pdf")
def api_pdf(req: PdfRequest):
    a = _clean_answers(req.answers)
    if req.doc not in forms.DOCS or req.doc not in (a.get("c_docs") or []):
        raise HTTPException(422, "unknown document")
    name = re.sub(r"[^a-z]", "", req.doc)
    return Response(pdf.build(req.doc, a), media_type="application/pdf",
                    headers={"Content-Disposition": f'attachment; filename="sello-{name}.pdf"'})


@app.get("/", include_in_schema=False)
def index():
    return FileResponse(STATIC / "index.html")


app.mount("/static", StaticFiles(directory=STATIC), name="static")
