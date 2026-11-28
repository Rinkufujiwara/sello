from datetime import date

import pytest
from fastapi.testclient import TestClient

from app import agent, forms
from app.checks import check, nie_ok
from app.hepburn import accepted, romanize
from app.main import app
from tests.sample import SAMPLE

client = TestClient(app)
TODAY = date(2027, 6, 1)


def codes(a, today=TODAY):
    return {x["code"] for x in check(a, today)}


# ---------------------------------------------------------------- Hepburn (passport rules)
@pytest.mark.parametrize("kana,roman", [
    ("サトウ", "SATO"), ("オオノ", "ONO"), ("ユウコ", "YUKO"), ("サンポ", "SAMPO"), ("シンバシ", "SHIMBASHI"),
    ("ナンバ", "NAMBA"), ("ケンタ", "KENTA"), ("ハッチ", "HATCHI"), ("ハットリ", "HATTORI"), ("イッペイ", "IPPEI"),
    ("ジュンイチロウ", "JUNICHIRO"), ("キョウコ", "KYOKO"), ("ちひろ", "CHIHIRO"), ("ツヨシ", "TSUYOSHI"),
    ("フジ", "FUJI"), ("ヂ", "JI"), ("リョウ", "RYO"), ("メーコ", "MEKO"),
])
def test_hepburn(kana, roman):
    assert romanize(kana) == roman


def test_long_vowel_variants():
    assert accepted("サトウ") == {"SATO", "SATOH", "SATOU"}
    assert "OHNO" in accepted("オオノ") and "OONO" in accepted("オオノ")
    assert "YUHKO" not in accepted("ユウコ")


def test_nie_check_letter():
    assert nie_ok("X1234567L") and nie_ok("Y1234567X") and nie_ok("y-1234567-x")
    assert not nie_ok("Y1234567A") and not nie_ok("A1234567L") and not nie_ok("Y123456X")


# ---------------------------------------------------------------- checks
def test_sample_has_no_errors():
    assert not [x for x in check(SAMPLE, TODAY) if x["level"] == "error"]


def test_wrong_romaji_is_an_error_without_a_passport():
    a = {**SAMPLE, "c_passport": "none", "surname_roman": "SATOU"}
    assert "hepburn" not in codes(a)  # OU is an accepted long-vowel spelling
    a["surname_roman"] = "SATTO"
    f = [x for x in check(a, TODAY) if x["code"] == "hepburn"]
    assert f and f[0]["level"] == "error" and "SATO" in f[0]["msg"]


def test_wrong_romaji_is_only_a_warning_with_a_passport():
    a = {**SAMPLE, "surname_roman": "SATTO"}
    assert [x["level"] for x in check(a, TODAY) if x["code"] == "hepburn"] == ["warn"]


def test_japanese_letters_in_a_spanish_form():
    assert "not_latin" in codes({**SAMPLE, "es_city": "コルドバ"})


def test_passport_must_cover_the_stay():
    assert "pp_short" in codes({**SAMPLE, "pp_expiry": "2028-01-01"})
    assert "pp_old" in codes({**SAMPLE, "pp_issue": "2017-01-01", "pp_expiry": "2029-01-01"}, date(2027, 6, 1))


def test_funds_below_iprem():
    assert "funds" in codes({**SAMPLE, "funds_monthly": 450})
    assert "funds" not in codes({**SAMPLE, "funds_monthly": 600})


def test_postcode_against_province():
    assert "zip_province" in codes({**SAMPLE, "es_zip": "28013"})          # Madrid code, Córdoba province
    assert "zip_province" not in codes({**SAMPLE, "es_zip": "14003", "es_province": "Córdoba"})
    assert "zip_province" in codes({**SAMPLE, "es_zip": "99001"})


def test_dates():
    assert "course_dates" in codes({**SAMPLE, "course_end": "2027-09-01"})
    assert "pp_dates" in codes({**SAMPLE, "pp_issue": "2033-01-01"})
    assert "age" in codes({**SAMPLE, "birth_date": "2012-01-01"})
    assert "visa_late" in codes(SAMPLE, date(2027, 8, 1))


def test_stay_length_rules():
    short = {**SAMPLE, "c_stay_months": 5, "course_end": "2028-02-10"}
    c = codes(short)
    assert "no_tie_needed" in c and "criminal_record" not in c
    assert {"criminal_record", "medical", "tie_deadline"} <= codes(SAMPLE)
    assert "tie_needed" in codes({**SAMPLE, "c_docs": ["visa"]})


def test_missing_and_skipped():
    a = {k: v for k, v in SAMPLE.items() if k != "email"}
    assert "missing" in codes(a)
    a["_skipped"] = ["email"]
    c = codes(a)
    assert "missing" not in c and "skipped" in c


def test_minor_gets_guardian_questions():
    ids = {f.id for f in forms.relevant({**SAMPLE, "c_age": "minor"})}
    assert "guardian_name" in ids and "guardian_name" not in {f.id for f in forms.relevant(SAMPLE)}


def test_passport_kind():
    assert forms.passport_kind({"c_age": "minor"}).startswith("5年")
    assert forms.passport_kind({"c_age": "adult"}).startswith("10年")


# ---------------------------------------------------------------- the agent never sees personal values
def test_only_context_reaches_the_ai(monkeypatch):
    seen = {}

    async def fake(context, pend):
        seen["context"], seen["ids"] = context, [f.id for f in pend]
        return {"ask": ["course_start", "course_end", "nope"], "title": "日程", "lead": "先に日程を。", "tips": {"course_start": "合格通知に"}}

    monkeypatch.setattr(agent, "_ask_gemini", fake)
    status = {k: "done" for k in ("c_docs", "c_age", "c_passport", "c_stay_months", "c_program", "c_consulate")}
    r = client.post("/api/next", json={
        "context": {"c_docs": ["visa"], "c_age": "adult", "c_passport": "valid", "c_stay_months": 10,
                    "c_program": "exchange", "c_consulate": "tokyo", "surname_roman": "SATO", "pp_number": "TR1"},
        "status": status}).json()
    assert set(seen["context"]) <= {f.id for f in forms.FIELDS if f.context}
    assert "SATO" not in str(seen) and "TR1" not in str(seen)
    assert r["engine"] == "gemini" and r["fields"] == ["course_start", "course_end"]  # an unknown id is dropped
    comps = r["a2ui"][1]["updateComponents"]["components"]
    assert {c["component"] for c in comps} <= {"Column", "Row", "Text", "TextField", "DateTimeInput", "ChoicePicker", "Button"}
    assert any(c.get("text") == "合格通知に" for c in comps)


def test_rules_when_the_ai_fails(monkeypatch):
    async def none(context, pend):
        return None

    monkeypatch.setattr(agent, "_ask_gemini", none)
    r = client.post("/api/next", json={"context": {"c_docs": ["passport"], "c_age": "adult", "c_passport": "none"},
                                       "status": {"c_docs": "done", "c_age": "done", "c_passport": "done"}}).json()
    assert r["engine"] == "rules" and r["fields"][0] == "surname_kanji"


def test_first_card_and_edit_card():
    r = client.post("/api/next", json={}).json()
    assert r["fields"] == ["c_docs", "c_age", "c_passport"]
    r = client.post("/api/next", json={"context": {"c_docs": ["visa"]}, "only": ["email"]}).json()
    assert r["engine"] == "edit" and r["fields"] == ["email"]


# ---------------------------------------------------------------- check and PDF endpoints
def test_check_endpoint():
    r = client.post("/api/check", json={"answers": {**SAMPLE, "es_zip": "28013"}}).json()
    assert any(x["code"] == "zip_province" for x in r["findings"])
    assert r["progress"]["visa"]["done"] == r["progress"]["visa"]["total"]


@pytest.mark.parametrize("doc", ["passport", "visa", "tie"])
def test_pdf(doc):
    r = client.post("/api/pdf", json={"doc": doc, "answers": SAMPLE})
    assert r.status_code == 200 and r.content[:5] == b"%PDF-" and len(r.content) > 5000


def test_pdf_rejects_unselected_document():
    assert client.post("/api/pdf", json={"doc": "tie", "answers": {**SAMPLE, "c_docs": ["visa"]}}).status_code == 422


def test_body_limit():
    r = client.post("/api/check", content=b"x" * 70000, headers={"content-type": "application/json"})
    assert r.status_code == 413
