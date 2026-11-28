"""The three documents and every question behind them, as data.

One answer fills every document that needs it (the name in romaji is asked once and goes into the passport form,
the visa form and the EX-17). Each field says:

- which documents use it, and under which item of the official form;
- when it is relevant (`when`: a condition on other answers), so a minor gets the guardian questions and an adult does not;
- whether it is *context* (a coarse, non-identifying choice such as "18 or over" or "stay of 12 months").
  Only context values are ever shown to the AI. Everything else stays in the browser and in the PDF request.

Labels follow (item numbers change between editions, so only the headings are used) the official forms as published in 2026:
- 一般旅券発給申請書 (10年用・5年用, 令和5年3月様式), Ministry of Foreign Affairs of Japan
- Solicitud de visado nacional, Embajada de España en Tokio / Consulado General en Osaka
- EX-17 Solicitud de Tarjeta de Identidad de Extranjero (TIE), Ministerio de Inclusión
They are fill-in sheets in the forms' order, not the forms themselves: the user copies them onto the official form.
"""
from __future__ import annotations

from dataclasses import dataclass, field
from typing import Callable

DOCS = {
    "passport": {
        "name": "パスポート（一般旅券発給申請書）",
        "short": "パスポート",
        "official": "一般旅券発給申請書（10年用・5年用）",
        "where": "住民登録のある都道府県のパスポート窓口（またはマイナポータルの電子申請）",
        "url": "https://www.mofa.go.jp/mofaj/toko/passport/download/top.html",
        "lang": "ja",
    },
    "visa": {
        "name": "スペイン留学ビザ（Solicitud de visado nacional）",
        "short": "留学ビザ",
        "official": "Solicitud de visado nacional（スペイン国ビザ申請書）",
        "where": "在日スペイン大使館（東京）または在大阪スペイン総領事館。事前予約が必要",
        "url": "https://www.exteriores.gob.es/Embajadas/tokio/ja/ServiciosConsulares/Paginas/Consular/Visado-de-estudios.aspx",
        "lang": "es",
    },
    "tie": {
        "name": "外国人カード TIE（EX-17）",
        "short": "TIE（EX-17）",
        "official": "EX-17 Solicitud de Tarjeta de Identidad de Extranjero",
        "where": "住む県の外国人事務所（Oficina de Extranjería）または警察署。入国から1か月以内、事前予約（cita previa）",
        "url": "https://sede.policia.gob.es/portalCiudadano/_es/tramites_extranjeria_tramite_tarjetaestudiantesextranjeros_inicial_renovacion.php",
        "lang": "es",
    },
}

Cond = Callable[[dict], bool]


def has(doc: str) -> Cond:
    return lambda a: doc in (a.get("c_docs") or [])


def any_doc(*docs: str) -> Cond:
    return lambda a: any(d in (a.get("c_docs") or []) for d in docs)


def both(*conds: Cond) -> Cond:
    return lambda a: all(c(a) for c in conds)


minor: Cond = lambda a: a.get("c_age") == "minor"  # noqa: E731
holds_passport: Cond = lambda a: a.get("c_passport") in ("valid", "expired")  # noqa: E731
abroad_docs: Cond = any_doc("visa", "tie")


@dataclass
class Field:
    id: str
    label: str                       # the question, in Japanese
    group: str                       # questions in one group are asked together
    type: str = "text"               # text | kana | roman | date | choice | multi | number | email | tel | zip_jp | zip_es | nie
    forms: dict[str, str] = field(default_factory=dict)   # doc → "item no. official label"
    when: Cond = lambda a: True
    options: list[tuple[str, str]] = field(default_factory=list)  # (value, label)
    hint: str = ""
    context: bool = False            # a coarse choice the AI may see
    optional: bool = False
    default: str | None = None


F = Field
FIELDS: list[Field] = [
    # ---------------------------------------------------------------- context (the AI may see these values)
    F("c_docs", "準備したい書類はどれですか（複数可）", "start", "multi", context=True,
      options=[("passport", "パスポート"), ("visa", "スペイン留学ビザ"), ("tie", "TIE（現地の外国人カード）")]),
    F("c_age", "申請する日に、18歳以上ですか", "start", "choice", context=True,
      options=[("adult", "18歳以上"), ("minor", "18歳未満")]),
    F("c_passport", "いまパスポートを持っていますか", "start", "choice", context=True,
      options=[("valid", "有効なものがある"), ("expired", "期限切れのものがある"), ("none", "持ったことがない")]),
    F("c_stay_months", "スペインに滞在するのは何か月ですか", "plan", "number", when=abroad_docs, context=True,
      hint="授業の始まりから終わりまで。ビザと TIE の要否が変わります"),
    F("c_program", "スペインで何をしますか", "plan", "choice", when=abroad_docs, context=True,
      options=[("exchange", "交換留学"), ("degree", "学位をとる課程"), ("language", "語学学校"), ("other", "研修・その他")]),
    F("c_consulate", "ビザはどこで申請しますか", "plan", "choice", when=has("visa"), context=True,
      options=[("tokyo", "東京の大使館"), ("osaka", "大阪の総領事館")],
      hint="住民登録や通学先のある地域で決まります。西日本は大阪のことが多いので、予約前に確認を"),

    # ---------------------------------------------------------------- name
    F("surname_kanji", "姓（漢字・戸籍どおり）", "name", forms={"passport": "氏名（姓）"}, when=has("passport")),
    F("given_kanji", "名（漢字・戸籍どおり）", "name", forms={"passport": "氏名（名）"}, when=has("passport")),
    F("surname_kana", "姓（カタカナ）", "name", "kana", hint="ローマ字の確認に使います"),
    F("given_kana", "名（カタカナ）", "name", "kana"),
    F("surname_roman", "姓（ローマ字）", "name", "roman",
      forms={"passport": "ローマ字（姓）", "visa": "Apellido(s)", "tie": "1er Apellido"},
      hint="パスポートを持っているなら、パスポートの表記とまったく同じに"),
    F("given_roman", "名（ローマ字）", "name", "roman",
      forms={"passport": "ローマ字（名）", "visa": "Nombre(s)", "tie": "Nombre"}),
    F("surname_birth", "生まれたときの姓（ローマ字）。変わっていなければ空のまま", "name", "roman", optional=True,
      forms={"visa": "Apellido(s) de nacimiento"}, when=has("visa")),

    # ---------------------------------------------------------------- birth and status
    F("birth_date", "生年月日", "birth", "date",
      forms={"passport": "生年月日", "visa": "Fecha de nacimiento", "tie": "Fecha de nacimiento"}),
    F("sex", "性別（戸籍・パスポートの記載）", "birth", "choice", options=[("F", "女"), ("M", "男")],
      forms={"passport": "性別", "visa": "Sexo", "tie": "Sexo"}),
    F("birth_city", "生まれた市区町村（ローマ字）", "birth", "roman",
      forms={"visa": "Lugar de nacimiento", "tie": "Lugar de nacimiento"}, when=abroad_docs, hint="例：OSAKA"),
    F("marital", "婚姻の状況", "birth", "choice", when=abroad_docs,
      options=[("S", "独身"), ("C", "既婚"), ("V", "死別"), ("D", "離婚"), ("Sp", "別居")],
      forms={"visa": "Estado civil", "tie": "Estado civil"}),
    F("father_name", "父の名（ローマ字・名だけ）", "birth", "roman", when=has("tie"),
      forms={"tie": "Nombre del padre"}, optional=True),
    F("mother_name", "母の名（ローマ字・名だけ）", "birth", "roman", when=has("tie"),
      forms={"tie": "Nombre de la madre"}, optional=True),

    # ---------------------------------------------------------------- registry and address in Japan
    F("honseki_pref", "本籍の都道府県", "home", when=has("passport"), forms={"passport": "本籍（都道府県）"},
      hint="住所ではなく本籍。分からなければ戸籍謄本で確認"),
    F("postal_jp", "日本の住所の郵便番号", "home", "zip_jp", when=any_doc("passport", "visa"),
      forms={"passport": "現住所（郵便番号）"}),
    F("address_jp", "日本の住所（漢字・住民票どおり）", "home", when=has("passport"), forms={"passport": "現住所"}),
    F("address_jp_roman", "日本の住所（ローマ字）", "home", "roman", when=has("visa"),
      forms={"visa": "Domicilio postal del solicitante"}, hint="例：1-2-3 HONCHO, NAKA-KU, YOKOHAMA-SHI, KANAGAWA"),
    F("phone", "あなたの電話番号", "home", "tel",
      forms={"passport": "電話", "visa": "Teléfono", "tie": "Teléfono"}),
    F("email", "メールアドレス", "home", "email", when=abroad_docs,
      forms={"visa": "Correo electrónico", "tie": "E-mail"}),
    F("occupation", "いまの職業", "home", "choice", options=[("student", "学生"), ("employee", "会社員"), ("other", "その他")],
      forms={"passport": "職業", "visa": "Profesión actual"}, when=any_doc("passport", "visa")),
    F("school_jp", "日本で通う学校・勤め先（ローマ字）", "home", "roman", when=has("visa"),
      forms={"visa": "Empleador / centro de estudios"}, hint="例：UNIVERSITY OF TOKYO"),

    # ---------------------------------------------------------------- emergency contact (passport back)
    F("emg_name", "緊急連絡先の人の氏名", "emergency", when=has("passport"), forms={"passport": "裏面 緊急連絡先 氏名"}),
    F("emg_relation", "その人との関係（例：母）", "emergency", when=has("passport"), forms={"passport": "裏面 緊急連絡先 続柄"}),
    F("emg_address", "その人の住所", "emergency", when=has("passport"), forms={"passport": "裏面 緊急連絡先 住所"}),
    F("emg_phone", "その人の電話番号", "emergency", "tel", when=has("passport"), forms={"passport": "裏面 緊急連絡先 電話"}),

    # ---------------------------------------------------------------- passport you hold
    F("pp_number", "いまのパスポートの番号", "passport", when=holds_passport, hint="例：TR1234567（英字2字＋数字7桁）",
      forms={"passport": "裏面 最後の旅券の番号", "visa": "Número del documento de viaje", "tie": "Pasaporte"}),
    F("pp_issue", "そのパスポートの発行年月日", "passport", "date", when=holds_passport,
      forms={"passport": "裏面 最後の旅券の発行年月日", "visa": "Fecha de expedición"}),
    F("pp_expiry", "そのパスポートの有効期間満了日", "passport", "date", when=holds_passport,
      forms={"visa": "Válido hasta"}),
    F("pp_unreceived", "過去にパスポートを申請して、受け取らなかったことはありますか", "passport", "choice",
      when=has("passport"), options=[("no", "ない"), ("yes", "ある")], forms={"passport": "裏面 申請後に受領しなかったこと"}),
    F("pp_penalty", "裏面の「刑罰等関係」の質問に、ひとつでも「はい」がありますか", "passport", "choice",
      when=has("passport"), options=[("no", "ない"), ("yes", "ある")], forms={"passport": "裏面 刑罰等関係"},
      hint="執行猶予中、旅券法違反などの質問です"),

    # ---------------------------------------------------------------- guardian (minors)
    F("guardian_name", "法定代理人（親権者）の氏名", "guardian", when=minor,
      forms={"passport": "裏面 法定代理人署名", "visa": "Patria potestad / tutor legal"}),
    F("guardian_address", "法定代理人の住所（ローマ字）", "guardian", "roman", when=both(minor, has("visa")),
      forms={"visa": "Domicilio del representante"}),

    # ---------------------------------------------------------------- study in Spain
    F("school_es", "スペインの受け入れ校の名前", "school", "roman", when=abroad_docs,
      forms={"visa": "Centro de estudios: nombre"}, hint="合格通知・受け入れ証明書どおりに"),
    F("school_es_address", "受け入れ校の住所", "school", "roman", when=has("visa"),
      forms={"visa": "Centro de estudios: dirección"}),
    F("school_es_city", "受け入れ校のある市", "school", "roman", when=has("visa"),
      forms={"visa": "Centro de estudios: localidad"}, hint="例：CORDOBA"),
    F("course_start", "授業の始まる日", "school", "date", when=abroad_docs,
      forms={"visa": "Fecha de inicio de los estudios"}),
    F("course_end", "授業の終わる日", "school", "date", when=abroad_docs,
      forms={"visa": "Fecha de finalización"}),
    F("entry_date", "スペインに入国する予定日", "school", "date", when=abroad_docs,
      forms={"visa": "Fecha prevista de entrada", "tie": "Fecha de entrada en España"}),

    # ---------------------------------------------------------------- living in Spain
    F("es_street", "スペインでの住所（通り・番地・階）", "spain", "roman", when=abroad_docs,
      forms={"visa": "Domicilio en España", "tie": "Domicilio en España"}, hint="例：CALLE CRUZ CONDE 12, 3o B"),
    F("es_city", "その市町村", "spain", "roman", when=abroad_docs, forms={"visa": "Localidad", "tie": "Localidad"}),
    F("es_zip", "その郵便番号（5桁）", "spain", "zip_es", when=abroad_docs, forms={"visa": "C.P.", "tie": "C.P."}),
    F("es_province", "その県（provincia）", "spain", "roman", when=abroad_docs,
      forms={"visa": "Provincia", "tie": "Provincia"}),
    F("es_phone", "スペインの電話番号（あれば）", "spain", "tel", when=has("tie"), optional=True,
      forms={"tie": "Teléfono móvil"}),
    F("nie", "NIE（ビザに書かれた外国人番号）", "spain", "nie", when=has("tie"),
      forms={"tie": "N.I.E."}, hint="X・Y・Z の1字＋数字7桁＋英字1字。例：Y1234567X"),

    # ---------------------------------------------------------------- money and insurance (for the checks; not printed on the form)
    F("funds_monthly", "滞在中に使えるお金は、1か月あたり何ユーロですか", "money", "number", when=has("visa"),
      hint="残高証明・奨学金・仕送りの合計を月割りに。書類には印字せず、確認だけに使います"),
    F("insurance", "スペインで認められた医療保険（自己負担なし・全リスク補償）に入りますか", "money", "choice",
      when=has("visa"), options=[("yes", "入る・入った"), ("no", "まだ")]),
]

BY_ID = {f.id: f for f in FIELDS}
GROUPS = {
    "start": "はじめに", "plan": "留学の計画", "name": "名前", "birth": "生まれと身分", "home": "日本の住所と連絡先",
    "emergency": "緊急連絡先", "passport": "パスポート", "guardian": "法定代理人", "school": "受け入れ校と日程",
    "spain": "スペインでの住所", "money": "お金と保険",
}
GROUP_ORDER = list(GROUPS)

# Values that go on the form when the answer is a choice
CHOICE_TEXT = {
    ("sex", "passport"): {"F": "女", "M": "男"},
    ("sex", "visa"): {"F": "M (Mujer)", "M": "H (Hombre)"},
    ("sex", "tie"): {"F": "M", "M": "H"},
    ("marital", "visa"): {"S": "SOLTERO/A", "C": "CASADO/A", "V": "VIUDO/A", "D": "DIVORCIADO/A", "Sp": "SEPARADO/A"},
    ("marital", "tie"): {"S": "S", "C": "C", "V": "V", "D": "D", "Sp": "Sp"},
    ("occupation", "passport"): {"student": "学生", "employee": "会社員", "other": "その他"},
    ("occupation", "visa"): {"student": "ESTUDIANTE", "employee": "EMPLEADO/A", "other": "OTRA"},
    ("pp_unreceived", "passport"): {"no": "ない", "yes": "ある"},
    ("pp_penalty", "passport"): {"no": "いいえ（すべて）", "yes": "はい（窓口に相談）"},
}

# Fixed values printed on the forms
FIXED = {
    "visa": [
        ("País de nacimiento", "JAPÓN"),
        ("Nacionalidad actual / de nacimiento", "JAPONESA / JAPONESA"),
        ("Tipo de documento de viaje", "PASAPORTE ORDINARIO"),
        ("Expedido por", "MINISTRY OF FOREIGN AFFAIRS (JAPAN)"),
        ("Tipo de visado solicitado", "ESTUDIOS"),
        ("Número de entradas", "UNA (la TIE permite salir y volver)"),
    ],
    "tie": [
        ("País", "JAPÓN"),
        ("Nacionalidad", "JAPONESA"),
        ("Tipo de documento", "TARJETA INICIAL"),
        ("Motivo", "ESTANCIA POR ESTUDIOS"),
    ],
    "passport": [],
}


def relevant(answers: dict) -> list[Field]:
    """The fields that apply to these answers, in asking order."""
    return [f for f in FIELDS if f.when(answers)]


def is_done(f: Field, answers: dict) -> bool:
    v = answers.get(f.id)
    if f.id in (answers.get("_skipped") or []):
        return True
    if f.type == "multi":
        return bool(v)
    return v not in (None, "")


def pending(answers: dict) -> list[Field]:
    return [f for f in relevant(answers) if not is_done(f, answers)]


def progress(answers: dict) -> dict:
    docs = answers.get("c_docs") or []
    out = {}
    for d in docs:
        fs = [f for f in relevant(answers) if d in f.forms and not f.optional]  # optional ones do not hold a document back
        out[d] = {"done": sum(is_done(f, answers) for f in fs), "total": len(fs)}
    return out


def passport_kind(answers: dict) -> str:
    """From applications made on or after 1 July 2026: 10-year for 18 and over, 5-year under 18."""
    return "10年用（18歳以上）" if answers.get("c_age") != "minor" else "5年用（18歳未満）"


# Documents to bring, per document (shown in the app and printed on the PDF)
def attachments(doc: str, answers: dict) -> list[str]:
    months = _num(answers.get("c_stay_months"))
    adult = answers.get("c_age") != "minor"
    if doc == "passport":
        out = ["一般旅券発給申請書 " + passport_kind(answers) + " 1通", "戸籍謄本（6か月以内）1通"]
        out.append("パスポート用写真（縦45mm×横35mm、6か月以内）1枚")
        if answers.get("c_passport") in ("valid", "expired"):
            out.append("いま持っているパスポート（切替の場合は返納）")
        out.append("本人確認書類（マイナンバーカード・運転免許証など。初めての申請では必要な点数を窓口で確認）")
        if not adult:
            out.append("法定代理人（親権者）の署名（申請書裏面）")
        return out
    if doc == "visa":
        out = [
            "スペイン国ビザ申請書（本人の署名。未成年は親の署名）",
            "写真（パスポートサイズ・カラー・明るい背景）1枚",
            "パスポート原本と顔写真ページのコピー（滞在期間中有効・空白2ページ以上・発行10年以内）",
            "受け入れ校の入学許可・受け入れ証明（原本とコピー）",
            "滞在費の証明（月額 IPREM の100%＝600ユーロ×月数以上。原本とコピー）",
            "スペインで認められた医療保険の証明（原本とコピー）",
            "管轄区域に住んでいる（通学している）ことの証明（住民票など）",
            "ビザ申請料（80ユーロ相当）",
        ]
        if months is not None and months > 6 and adult:
            out.insert(6, "無犯罪証明書（過去5年の居住国。アポスティーユ＋スペイン語訳）")
        if months is not None and months > 6:
            out.insert(7, "健康診断書（国際保健規則2005の重大な疾病がないこと。アポスティーユ＋スペイン語訳）")
        if not adult:
            out += ["親の身分証明と親子関係の証明", "親の渡航同意書（公証・スペインでの責任者を記載）"]
        return out
    if doc == "tie":
        return [
            "EX-17（署名して2部：原本とコピー）",
            "パスポート原本とコピー（ビザのページも）",
            "写真（カラー・白背景）1枚",
            "手数料の支払い証明（Modelo 790 código 012）",
            "住所の証明（empadronamiento など。県によって異なるので予約時に確認）",
            "入国スタンプ、または入国を示す航空券",
            "予約の確認（cita previa）",
        ]
    return []


def _num(v):
    try:
        return float(v)
    except (TypeError, ValueError):
        return None
