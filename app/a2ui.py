"""Question cards as A2UI v0.9 messages (basic catalog), built from the fixed field types.

The browser draws only these components with its own parts: Column, Row, Text, TextField, DateTimeInput,
ChoicePicker (single and multiple), Button. Answers go to the data model under /answers/<field id>; the browser
puts the user's earlier answers into the model itself, so the server never needs them.
"""
from __future__ import annotations

from . import forms

VERSION = "v0.9"
CATALOG = "https://a2ui.org/specification/v0_9/basic_catalog.json"
MIME = "application/json+a2ui"

TEXT_KIND = {"number": "number", "email": "shortText", "tel": "shortText"}
PLACEHOLDER = {"kana": "カタカナで", "roman": "ローマ字（大文字）で", "zip_jp": "例：231-0021", "zip_es": "例：14003",
               "email": "name@example.com", "tel": "例：090-1234-5678", "nie": "例：Y1234567X", "number": "数字で"}


def _field(f: forms.Field, tip: str) -> list[dict]:
    path = {"path": f"/answers/{f.id}"}
    comps: list[dict] = []
    if f.type in ("choice", "multi"):
        comps.append({"id": f"f_{f.id}", "component": "ChoicePicker", "label": f.label,
                      "variant": "multipleSelection" if f.type == "multi" else "mutuallyExclusive",
                      "options": [{"label": lab, "value": val} for val, lab in f.options], "value": path})
    elif f.type == "date":
        comps.append({"id": f"f_{f.id}", "component": "DateTimeInput", "label": f.label,
                      "enableDate": True, "enableTime": False, "value": path})
    else:
        comps.append({"id": f"f_{f.id}", "component": "TextField", "label": f.label,
                      "textFieldType": TEXT_KIND.get(f.type, "shortText"),
                      "placeholder": PLACEHOLDER.get(f.type, ""), "value": path})
    note = tip or f.hint
    if note:
        comps.append({"id": f"h_{f.id}", "component": "Text", "text": note, "variant": "caption"})
    return comps


def card_messages(fields: list[forms.Field], *, title: str, lead: str, tips: dict, who: str,
                  editing: bool = False, surface_id: str = "sello-q") -> list[dict]:
    children, comps = ["who", "title"], []
    if lead:
        children.append("lead")
        comps.append({"id": "lead", "component": "Text", "text": lead, "variant": "body"})
    for f in fields:
        part = _field(f, tips.get(f.id, ""))
        children += [c["id"] for c in part]
        comps += part
    children.append("actions")
    skippable = [f.id for f in fields if f.group != "start"]
    buttons = ["send"]
    if skippable and not editing:
        buttons.insert(0, "later")
        comps += [{"id": "later", "component": "Button", "child": "later_t", "variant": "borderless",
                   "action": {"event": {"name": "later", "context": {"fields": skippable}}}},
                  {"id": "later_t", "component": "Text", "text": "あとで書く"}]
    comps += [
        {"id": "root", "component": "Column", "children": children},
        {"id": "who", "component": "Text", "text": who, "variant": "caption"},
        {"id": "title", "component": "Text", "text": title, "variant": "h3"},
        {"id": "actions", "component": "Row", "children": buttons},
        {"id": "send", "component": "Button", "child": "send_t", "variant": "primary",
         "action": {"event": {"name": "answer", "context": {"answers": {"path": "/answers"},
                                                            "fields": [f.id for f in fields]}}}},
        {"id": "send_t", "component": "Text", "text": "保存する" if editing else "次へ"},
    ]
    m = lambda body: {"version": VERSION, **body}  # noqa: E731
    return [
        m({"createSurface": {"surfaceId": surface_id, "catalogId": CATALOG}}),
        m({"updateComponents": {"surfaceId": surface_id, "components": comps}}),
        m({"updateDataModel": {"surfaceId": surface_id, "path": "/",
                               "value": {"answers": {f.id: ([] if f.type == "multi" else "") for f in fields}}}}),
    ]
