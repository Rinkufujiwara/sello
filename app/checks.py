"""Checks for mistakes, by rule. No AI: the same answers always give the same findings.

Each finding: level (error = the form would likely be refused or the plan does not work; warn = check this;
info = something to know), the field to fix (or None), the documents it concerns, and a message in Japanese.
The rules come from the official pages (Embassy of Spain in Tokyo, study visa; Policía Nacional, TIE for students;
the prefectures' notes on the passport form).
"""
from __future__ import annotations

import re
from datetime import date, timedelta

from . import forms
from .hepburn import accepted, is_kana, to_katakana

IPREM_MONTH = 600  # euros, 2026 (unchanged since 2023; budgets not renewed)
NIE_LETTERS = "TRWAGMYFPDXBNJZSQVHLCKE"
PROVINCES = {
    "01": "ÁLAVA", "02": "ALBACETE", "03": "ALICANTE", "04": "ALMERÍA", "05": "ÁVILA", "06": "BADAJOZ",
    "07": "ILLES BALEARS", "08": "BARCELONA", "09": "BURGOS", "10": "CÁCERES", "11": "CÁDIZ", "12": "CASTELLÓN",
    "13": "CIUDAD REAL", "14": "CÓRDOBA", "15": "A CORUÑA", "16": "CUENCA", "17": "GIRONA", "18": "GRANADA",
    "19": "GUADALAJARA", "20": "GIPUZKOA", "21": "HUELVA", "22": "HUESCA", "23": "JAÉN", "24": "LEÓN",
    "25": "LLEIDA", "26": "LA RIOJA", "27": "LUGO", "28": "MADRID", "29": "MÁLAGA", "30": "MURCIA",
    "31": "NAVARRA", "32": "OURENSE", "33": "ASTURIAS", "34": "PALENCIA", "35": "LAS PALMAS", "36": "PONTEVEDRA",
    "37": "SALAMANCA", "38": "SANTA CRUZ DE TENERIFE", "39": "CANTABRIA", "40": "SEGOVIA", "41": "SEVILLA",
    "42": "SORIA", "43": "TARRAGONA", "44": "TERUEL", "45": "TOLEDO", "46": "VALENCIA", "47": "VALLADOLID",
    "48": "BIZKAIA", "49": "ZAMORA", "50": "ZARAGOZA", "51": "CEUTA", "52": "MELILLA",
}
PROVINCE_ALIASES = {"VIZCAYA": "48", "GUIPUZCOA": "20", "BALEARES": "07", "LA CORUNA": "15", "CORUNA": "15",
                    "ORENSE": "32", "GERONA": "17", "LERIDA": "25", "CASTELLON DE LA PLANA": "12", "ALAVA": "01",
                    "ARABA": "01", "TENERIFE": "38", "OVIEDO": "33", "SANTANDER": "39", "LOGRONO": "26",
                    "PAMPLONA": "31", "PALMA": "07", "MALLORCA": "07", "GRAN CANARIA": "35"}


def plain(s: str) -> str:
    import unicodedata
    s = unicodedata.normalize("NFKD", str(s or "")).encode("ascii", "ignore").decode()
    return re.sub(r"\s+", " ", s).strip().upper()


def nie_ok(v: str) -> bool:
    m = re.fullmatch(r"([XYZ])(\d{7})([A-Z])", (v or "").replace("-", "").replace(" ", "").upper())
    if not m:
        return False
    n = int("XYZ".index(m.group(1)).__str__() + m.group(2))
    return NIE_LETTERS[n % 23] == m.group(3)


def _d(v) -> date | None:
    try:
        return date.fromisoformat(str(v))
    except (TypeError, ValueError):
        return None


def jp(d: date) -> str:
    return f"{d.year}年{d.month}月{d.day}日"


def _age(born: date, on: date) -> int:
    return on.year - born.year - ((on.month, on.day) < (born.month, born.day))


def check(answers: dict, today: date | None = None) -> list[dict]:
    today = today or date.today()
    a = answers
    docs = a.get("c_docs") or []
    out: list[dict] = []

    def add(level, msg, field=None, docs_=None, code=""):
        out.append({"level": level, "msg": msg, "field": field, "docs": docs_ or [], "code": code})

    if not docs:
        add("error", "準備する書類をひとつ以上選んでください。", "c_docs", code="no_docs")
        return out

    # ---- missing answers
    for f in forms.relevant(a):
        if f.optional or f.context and f.type == "multi":
            continue
        if not forms.is_done(f, a):
            used = [d for d in docs if d in f.forms] or [d for d in docs if f.group in ("plan", "money")]
            add("error", f"未回答：{f.label}", f.id, used, "missing")
        elif f.id in (a.get("_skipped") or []) and f.forms and not f.optional:
            add("warn", f"後で書く：{f.label}（紙の申請書で空欄にしないでください）", f.id,
                [d for d in docs if d in f.forms], "skipped")

    # ---- formats
    for f in forms.relevant(a):
        v = a.get(f.id)
        if v in (None, "") or f.id in (a.get("_skipped") or []):
            continue
        s = str(v).strip()
        if f.type == "roman" and not re.fullmatch(r"[A-Za-z0-9ºª .,'/\-ÁÉÍÓÚÜÑáéíóúüñ]+", s):
            add("error", f"「{f.label}」はローマ字（英字・数字）で書いてください。スペインの書類は日本語の文字を受け付けません。", f.id,
                [d for d in docs if d in f.forms], "not_latin")
        if f.type == "kana" and not is_kana(s):
            add("warn", f"「{f.label}」はカタカナで入れてください（ローマ字の確認に使います）。", f.id, [], "not_kana")
        if f.type == "email" and not re.fullmatch(r"[^@\s]+@[^@\s]+\.[A-Za-z]{2,}", s):
            add("error", "メールアドレスの形が正しくありません。", f.id, [d for d in docs if d in f.forms], "email")
        if f.type == "tel" and not re.fullmatch(r"\+?[\d\- ()]{9,17}", s):
            add("warn", f"「{f.label}」は数字で、9〜15桁ほどのはずです。", f.id, [d for d in docs if d in f.forms], "tel")
        if f.type == "zip_jp" and not re.fullmatch(r"\d{3}-?\d{4}", s):
            add("error", "日本の郵便番号は7桁です（例：231-0021）。", f.id, [d for d in docs if d in f.forms], "zip_jp")
        if f.type == "zip_es" and not re.fullmatch(r"\d{5}", s):
            add("error", "スペインの郵便番号は5桁の数字です（例：14003）。", f.id, [d for d in docs if d in f.forms], "zip_es")
        if f.type == "nie" and not nie_ok(s):
            add("error", "NIE の形か最後の英字が合いません。X・Y・Z＋数字7桁＋英字1字で、最後の英字は番号から決まります。ビザの記載をもう一度見てください。",
                f.id, ["tie"], "nie")
        if f.type == "number":
            try:
                float(s)
            except ValueError:
                add("error", f"「{f.label}」は数字で入れてください。", f.id, [], "number")

    # ---- name: romaji follows the passport's Hepburn rules
    for part, kana_id, roman_id in (("姓", "surname_kana", "surname_roman"), ("名", "given_kana", "given_roman")):
        k, r = a.get(kana_id), plain(a.get(roman_id) or "").replace(" ", "")
        if k and r and is_kana(k):
            ok = accepted(k)
            if ok and r not in ok:
                best = sorted(ok, key=len)[0]
                if a.get("c_passport") == "valid":
                    add("warn", f"{part}のローマ字「{r}」は、カタカナ「{to_katakana(k)}」のヘボン式（{best}）と違います。"
                        "いまのパスポートの表記がこうなら、それに合わせるのが正しいです。違うなら直してください。", roman_id,
                        [d for d in docs if d != "passport"] or docs, "hepburn")
                else:
                    add("error", f"{part}のローマ字「{r}」は、パスポートのヘボン式では「{best}」です"
                        f"（長音の OH・OO・OU は申し出れば使えますが、以後変えられません）。", roman_id, docs, "hepburn")
    for rid in ("surname_roman", "given_roman"):
        r = a.get(rid) or ""
        if r and r != r.upper():
            add("info", "ローマ字の名前は、書類ではすべて大文字で書きます（PDF では大文字にしてあります）。", rid, [], "upper")

    # ---- dates
    born = _d(a.get("birth_date"))
    if born:
        if born >= today:
            add("error", "生年月日が今日より後になっています。", "birth_date", docs, "birth_future")
        else:
            age = _age(born, today)
            if a.get("c_age") == "adult" and age < 18:
                add("error", f"生年月日からは {age} 歳です。「18歳以上」と答えていますが、未成年の質問（法定代理人など）が必要です。", "c_age", docs, "age")
            if a.get("c_age") == "minor" and age >= 18:
                add("warn", f"生年月日からは {age} 歳です。「18歳未満」と答えています。", "c_age", docs, "age")

    issue, expiry = _d(a.get("pp_issue")), _d(a.get("pp_expiry"))
    start, end, entry = _d(a.get("course_start")), _d(a.get("course_end")), _d(a.get("entry_date"))
    if issue and expiry and issue >= expiry:
        add("error", "パスポートの発行日が満了日より後になっています。", "pp_issue", docs, "pp_dates")
    if issue and born and issue <= born:
        add("error", "パスポートの発行日が生年月日より前です。", "pp_issue", docs, "pp_dates")
    if issue and issue > today:
        add("error", "パスポートの発行日が未来の日付です。", "pp_issue", docs, "pp_dates")
    if expiry and a.get("c_passport") == "valid" and expiry < today:
        add("error", "パスポートは期限が切れています。「期限切れ」を選び、パスポートの申請も準備してください。", "c_passport", docs, "pp_expired")
    if start and end and start >= end:
        add("error", "授業の終わる日が、始まる日より前です。", "course_end", ["visa"], "course_dates")
    if entry and start and entry > start:
        add("warn", "入国予定日が授業の始まりより後です。オリエンテーションや住まい探しも考えて、余裕を。", "entry_date", ["visa"], "entry_late")
    if entry and start and (start - entry).days > 90:
        add("warn", "入国が授業の始まりより90日以上前です。ビザの有効期間の始まりに注意してください。", "entry_date", ["visa"], "entry_early")

    months = None
    try:
        months = float(a.get("c_stay_months")) if a.get("c_stay_months") not in (None, "") else None
    except ValueError:
        pass
    if start and end and months:
        real = (end - start).days / 30.4
        if abs(real - months) > 1.5:
            add("warn", f"授業の期間（約{real:.0f}か月）と、答えた滞在期間（{months:g}か月）が合いません。", "c_stay_months", ["visa", "tie"], "months")
            months = max(months, real)

    # ---- visa rules (Embassy of Spain in Tokyo, study visa)
    if "visa" in docs:
        if months is not None and months <= 3:
            add("warn", "90日以内の留学には留学ビザは要りません（日本国籍ならビザなしで入国できます）。", "c_stay_months", ["visa"], "no_visa_needed")
        if a.get("c_passport") == "none" or (a.get("c_passport") == "expired" and "passport" in docs):
            add("info", "ビザの申請書にはパスポートの番号と日付が要ります。新しいパスポートを受け取ったら、その番号を入れ直してください。", "pp_number", ["visa"], "pp_first")
        if a.get("c_passport") == "expired" and "passport" not in docs:
            add("error", "パスポートが期限切れです。ビザの前にパスポートを申請してください（書類に「パスポート」も加えられます）。", "c_docs", ["visa"], "need_passport")
        if expiry and end and expiry < end:
            add("error", f"パスポートの満了日（{jp(expiry)}）が、留学の終わり（{jp(end)}）より前です。ビザの条件は「滞在期間中有効」なので、先にパスポートを切り替えてください。", "pp_expiry", ["visa"], "pp_short")
        if issue and (today - issue).days > 3652:
            add("error", "発行から10年を超えたパスポートは、ビザ申請で受け付けられません。", "pp_issue", ["visa"], "pp_old")
        if entry and (entry - today).days < 45:
            add("warn", "入国まで45日を切っています。審査は申請の翌日から1か月が基本で、延びることもあります。すぐ予約を。", "entry_date", ["visa"], "visa_late")
        fm = a.get("funds_monthly")
        try:
            fm = float(fm) if fm not in (None, "") else None
        except ValueError:
            fm = None
        if fm is not None and fm < IPREM_MONTH:
            add("error", f"滞在費の目安に足りません。必要なのは月 {IPREM_MONTH} ユーロ（IPREM の100%）以上で、いまは月 {fm:g} ユーロです。"
                "滞在全期間の住まい代を前払いした証明があれば、その分を差し引けます。", "funds_monthly", ["visa"], "funds")
        if a.get("insurance") == "no":
            add("warn", "医療保険の証明は申請時に要ります。日本の海外旅行保険でも、スペインで認められた会社の、自己負担なし・全リスク補償の証明が必要です。", "insurance", ["visa"], "insurance")
        if months is not None and months > 6:
            if a.get("c_age") != "minor":
                add("info", "6か月を超える滞在なので、無犯罪証明書（アポスティーユとスペイン語訳つき）が必要です。取得に時間がかかるので早めに。", None, ["visa"], "criminal_record")
            add("info", "6か月を超える滞在なので、健康診断書（アポスティーユとスペイン語訳つき）が必要です。", None, ["visa"], "medical")
        if a.get("c_age") == "minor":
            add("info", "未成年なので、親の署名、親の身分証明と親子関係の証明、公証つきの渡航同意書が必要です。", "guardian_name", ["visa"], "minor_visa")

    # ---- TIE
    if months is not None:
        if "tie" in docs and months <= 6:
            add("warn", "6か月以内の留学なら、ビザが滞在全期間有効なので TIE は要りません。", "c_stay_months", ["tie"], "no_tie_needed")
        if "tie" not in docs and "visa" in docs and months > 6:
            add("info", "6か月を超える留学では、入国から1か月以内に TIE（外国人カード）の申請が必要です。書類に「TIE」も加えられます。", "c_docs", [], "tie_needed")
    if "tie" in docs and entry:
        limit = entry + timedelta(days=30)
        add("info", f"TIE は入国から1か月以内（予定どおりなら {jp(limit)}ごろまで）に申請します。予約（cita previa）が取りにくい県もあるので、入国前から見ておくと安心です。", "entry_date", ["tie"], "tie_deadline")

    # ---- Spanish address: postcode vs province
    z, prov = str(a.get("es_zip") or "").strip(), plain(a.get("es_province") or "")
    if re.fullmatch(r"\d{5}", z) and prov:
        code = z[:2]
        want = PROVINCES.get(code)
        got = next((c for c, n in PROVINCES.items() if plain(n) == prov), None) or PROVINCE_ALIASES.get(prov)
        if not want:
            add("error", f"郵便番号 {z} の最初の2桁（{code}）はスペインの県番号（01〜52）にありません。", "es_zip", ["visa", "tie"], "zip_province")
        elif got and got != code:
            add("error", f"郵便番号 {z} は {want} 県のものですが、県は {prov} になっています。", "es_province", ["visa", "tie"], "zip_province")
        elif not got:
            add("warn", f"県名「{prov}」が見つかりません。郵便番号からは {want} 県です。", "es_province", ["visa", "tie"], "province_unknown")

    # ---- passport application
    if "passport" in docs:
        if a.get("pp_penalty") == "yes":
            add("warn", "刑罰等関係で「はい」がある場合、窓口で事情を聞かれます。申請前に窓口へ相談してください。", "pp_penalty", ["passport"], "penalty")
        if a.get("pp_unreceived") == "yes":
            add("info", "過去に受け取らなかったことがあると、手数料が高くなることがあります。", "pp_unreceived", ["passport"], "unreceived")
        if a.get("c_passport") == "valid" and expiry and (expiry - today).days > 366:
            add("info", "いまのパスポートは1年以上残っています。切替はできますが、残りの期間は引き継がれません。", "pp_expiry", ["passport"], "early_renewal")

    order = {"error": 0, "warn": 1, "info": 2}
    out.sort(key=lambda x: order[x["level"]])
    return out
