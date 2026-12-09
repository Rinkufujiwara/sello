// Every question, asked once, and the papers it fills.
//
// forms: { doc id: label on that paper }. when(v): a condition on the context (v.docs, v.route, v.age ...).
// context: a coarse choice the question server may see (country, 18 or over, passport, months). No answer value ever
// leaves the browser: the PDFs are filled here too.
import { COUNTRIES, COUNTRY_EN, routeOf } from './catalog.js';

// The documents for these answers: the route's papers, plus the passport application if asked for
export function docsFor(a) {
  const r = routeOf(a);
  if (!r) return [];
  const docs = [...r.docs];
  if (a.c_need_passport === 'yes') docs.unshift('jp_passport');
  if (r.id === 'es-study' && Number(a.c_stay_months) > 0 && Number(a.c_stay_months) <= 6) return docs.filter(d => d !== 'es_tie');
  // Hungary: the guarantee letter when the bank account is a parent's, the parents' consent under 18 (embassy's list)
  if (r.id === 'hu-study' && a.c_parent_account === 'parent') docs.push('hu_guarantee');
  if (r.id === 'hu-study' && a.c_age === 'minor') docs.push('hu_consent');
  return docs;
}
export function view(a) {
  const route = routeOf(a);
  return { ...a, c_purpose: 'study', route, docs: docsFor(a), minor: a.c_age === 'minor', study: true };
}
const has = d => v => v.docs.includes(d);
const any = (...ds) => v => ds.some(d => v.docs.includes(d));
const both = (...cs) => v => cs.every(c => c(v));
const holds = v => v.c_passport === 'valid' || v.c_passport === 'expired';
const routeSet = v => !!v.route;
const study = v => v.study && !!v.route;
const funds = v => !!(v.route && v.route.rules.funds);
const hu = has('hu_visa');
const kr = has('kr_visa');
const at = has('at_rp');
const ph = has('ph_visa');

const F = (id, label, group, type = 'text', o = {}) => ({ id, label, group, type, forms: {}, when: () => true, options: [], hint: '', context: false, optional: false, ...o });

export const FIELDS = [
  // ---------------------------------------------------------------- where and why (context: the AI may see these)
  F('c_country', 'どこの国に行きますか', 'start', 'choice', { context: true, options: Object.entries(COUNTRIES).map(([v, l]) => [v, l, COUNTRY_EN[v].split(' ')]) }),
  F('c_age', '申請する日に、18歳以上ですか', 'start', 'choice', { context: true, options: [['adult', '18歳以上'], ['minor', '18歳未満']] }),
  F('c_passport', 'いまパスポートを持っていますか', 'start', 'choice', { context: true, options: [['valid', '有効なものがある'], ['expired', '期限切れのものがある'], ['none', '持ったことがない']] }),
  F('c_need_passport', 'パスポートの申請（新規・切替）も準備しますか', 'plan', 'choice', { context: true, when: routeSet, options: [['yes', '準備する'], ['no', 'しない']],
    hint: '持っていない・期限切れ・残りが短いときは「準備する」' }),
  F('c_stay_months', '何か月滞在しますか', 'plan', 'number', { context: true, when: routeSet, hint: '授業や滞在の始まりから終わりまで' }),
  F('c_parent_account', '残高証明の口座は、だれの名義ですか', 'plan', 'choice', { context: true, when: v => v.route?.id === 'hu-study',
    options: [['self', '自分'], ['parent', '親など家族']], hint: '家族の名義なら、名義人の英文の保証レターも出します' }),
  F('c_consulate', 'スペインのビザはどこで申請しますか', 'plan', 'choice', { context: true, when: has('es_visa'), options: [['tokyo', '東京の大使館'], ['osaka', '大阪の総領事館']],
    hint: '住民登録や通学先のある地域で決まります。予約前に大使館の案内で確認を' }),

  // ---------------------------------------------------------------- name
  F('surname_kanji', '姓（漢字・戸籍どおり）', 'name', 'text', { when: any('jp_passport', 'kr_visa'), forms: { kr_visa: '1.2 漢字姓名', jp_passport: '氏名（姓）' } }),
  F('given_kanji', '名（漢字・戸籍どおり）', 'name', 'text', { when: any('jp_passport', 'kr_visa'), forms: { kr_visa: '1.2 漢字姓名', jp_passport: '氏名（名）' } }),
  F('surname_kana', '姓（カタカナ）', 'name', 'kana', { when: routeSet, hint: 'ローマ字の確認に使います' }),
  F('given_kana', '名（カタカナ）', 'name', 'kana', { when: routeSet }),
  F('surname_roman', '姓（ローマ字）', 'name', 'roman', { autocomplete: 'family-name', when: routeSet, suggest: { kind: 'name', from: ['surname_kana'] }, hint: 'パスポートを持っているなら、パスポートの表記とまったく同じに',
    forms: { ph_visa: 'Surname', at_rp: '8 surname(s)', kr_visa: '1.1 Family Name', jp_passport: 'ローマ字（姓）', es_visa: '1 Apellido(s)', es_tie: 'Primer apellido', sheet: 'Surname / Family name', hu_visa: 'surname (as shown in the passport)', hu_guarantee: 'applicant', hu_consent: 'child' } }),
  F('given_roman', '名（ローマ字）', 'name', 'roman', { autocomplete: 'given-name', when: routeSet, suggest: { kind: 'name', from: ['given_kana'] },
    forms: { ph_visa: 'First Name', at_rp: '9 first name', kr_visa: '1.1 Given Names', jp_passport: 'ローマ字（名）', es_visa: '3 Nombre(s)', es_tie: 'Nombre', sheet: 'Given name(s)', hu_visa: 'forename (as shown in the passport)', hu_guarantee: 'applicant', hu_consent: 'child' } }),
  F('surname_birth', '生まれたときの姓（ローマ字）。変わっていなければ空のまま', 'name', 'roman', { when: any('es_visa', 'hu_visa', 'kr_visa', 'at_rp'), optional: true,
    forms: { at_rp: '10 former surnames', kr_visa: '1.8 other names', es_visa: '2 Apellido(s) de nacimiento', hu_visa: 'surname at birth' } }),

  // ---------------------------------------------------------------- birth and status
  F('birth_date', '生年月日', 'birth', 'date', { autocomplete: 'bday', when: routeSet, forms: { ph_visa: 'Date of Birth', at_rp: '12 date of birth', kr_visa: '1.4 Date of Birth', jp_passport: '生年月日', es_visa: '4 Fecha de nacimiento', es_tie: 'Fecha de nacimiento', sheet: 'Date of birth', hu_visa: 'date of birth', hu_guarantee: 'date of birth', hu_consent: 'date of birth' } }),
  F('sex', '性別（戸籍・パスポートの記載）', 'birth', 'choice', { autocomplete: 'sex', when: routeSet, options: [['F', '女'], ['M', '男']],
    forms: { ph_visa: 'Gender', at_rp: '11 sex', kr_visa: '1.3 Sex', jp_passport: '性別', es_visa: '8 Sexo', es_tie: 'Sexo', sheet: 'Sex', hu_visa: 'sex' } }),
  F('birth_city', '生まれた市区町村（ローマ字）', 'birth', 'roman', { when: any('es_visa', 'es_tie', 'sheet', 'hu_visa', 'at_rp', 'ph_visa'), hint: '例：OSAKA',
    forms: { ph_visa: 'Place of Birth: City', at_rp: '14 place of birth', es_visa: '5 Lugar de nacimiento', es_tie: 'Lugar de nacimiento', sheet: 'Place of birth', hu_visa: 'place of birth (locality)' } }),
  F('marital', '婚姻の状況', 'birth', 'choice', { when: any('es_visa', 'es_tie', 'sheet', 'hu_visa', 'kr_visa', 'at_rp', 'ph_visa'), options: [['S', '独身'], ['C', '既婚'], ['V', '死別'], ['D', '離婚'], ['Sp', '別居']],
    forms: { ph_visa: 'Civil Status', at_rp: '15 marital status', kr_visa: '5.1 Marital Status', es_visa: '9 Estado civil', es_tie: 'Estado civil', sheet: 'Marital status', hu_visa: 'marital status' } }),
  F('education', '卒業した学校の段階（最終学歴）', 'birth', 'choice', { when: any('hu_visa', 'kr_visa', 'at_rp'),
    options: [['secondary', '高校'], ['tertiary', '大学（学士）'], ['college', '短大・専門学校'], ['master', '大学院'], ['primary', '中学校']],
    hint: '在学中の学校は数えない', forms: { at_rp: 'B highest completed school education', kr_visa: '6.1 highest degree', hu_visa: 'educational attainment' } }),
  F('father_name', '父の名（ローマ字・名だけ）', 'parents', 'roman', { when: has('es_tie'), optional: true, forms: { es_tie: 'Nombre del padre' } }),
  F('mother_name', '母の名（ローマ字・名だけ）', 'parents', 'roman', { when: has('es_tie'), optional: true, forms: { es_tie: 'Nombre de la madre' } }),
  F('mother_surname_birth', '母の生まれたときの姓（ローマ字）', 'parents', 'roman', { when: hu, hint: '結婚前の姓', forms: { hu_visa: "mother's surname at birth" } }),
  F('mother_given_birth', '母の名（ローマ字）', 'parents', 'roman', { when: hu, forms: { hu_visa: "mother's forename at birth" } }),

  // ---------------------------------------------------------------- Japan: registry, address, contact
  F('honseki_pref', '本籍の都道府県', 'home', 'text', { when: has('jp_passport'), forms: { jp_passport: '本籍（都道府県）' }, hint: '住所ではなく本籍。分からなければ戸籍謄本で確認' }),
  F('postal_jp', '日本の住所の郵便番号', 'home', 'zip_jp', { autocomplete: 'postal-code', when: routeSet, helps: ['es_visa', 'kr_visa', 'ph_visa', 'hu_visa'], forms: { at_rp: '25 postal code', jp_passport: '現住所（郵便番号）', sheet: 'Postcode (Japan)' } }),
  F('address_jp', '日本の住所（漢字・住民票どおり）', 'home', 'text', { when: any('jp_passport', 'es_visa', 'sheet', 'kr_visa', 'ph_visa', 'hu_visa', 'at_rp'), forms: { jp_passport: '現住所' }, helps: ['es_visa', 'sheet', 'kr_visa', 'ph_visa', 'hu_visa', 'at_rp'], hint: 'ローマ字の住所は、これと郵便番号から提案します' }),
  F('address_jp_roman', '日本の住所（ローマ字）', 'home', 'roman', { when: any('es_visa', 'sheet', 'kr_visa', 'ph_visa'), suggest: { kind: 'address', from: ['postal_jp', 'address_jp'] }, hint: '例：1-2-3 HONCHO, NAKA-KU, YOKOHAMA-SHI, KANAGAWA',
    forms: { ph_visa: "Applicant's Address", kr_visa: '4.1 Home Country Address', es_visa: '17 Domicilio postal', sheet: 'Home address' } }),
  F('phone', 'あなたの電話番号', 'home', 'tel', { autocomplete: 'tel', when: routeSet, forms: { ph_visa: 'Home Tel. No.', at_rp: '31 phone number', kr_visa: '4.3 Cell Phone No.', jp_passport: '電話', es_visa: '17 Teléfono', es_tie: 'Teléfono', sheet: 'Phone', hu_visa: 'Telephone number' } }),
  F('home_city', '日本の住所の市区町村（ローマ字）', 'home', 'roman', { when: any('hu_visa', 'at_rp'), suggest: { kind: 'address_city', from: ['postal_jp', 'address_jp'] }, hint: '例：OSAKA-SHI', forms: { at_rp: '27 location', hu_visa: 'Locality' } }),
  F('home_street', '日本の住所の町名と番地（ローマ字）', 'home', 'roman', { when: any('hu_visa', 'at_rp'), suggest: { kind: 'address_street', from: ['postal_jp', 'address_jp'] }, hint: '例：1-2-3 UMEDA, KITA-KU', forms: { at_rp: '26 street, house number', hu_visa: 'Name of the public place' } }),
  F('multi_nat', 'ほかの国の国籍もありますか', 'birth', 'choice', { when: kr, options: [['no', 'ない'], ['yes', 'ある']], hint: 'ある場合は、申請書のその欄に国名を書き足します', forms: { kr_visa: '1.9 more than one country' } }),
  F('children', '子どもはいますか', 'birth', 'choice', { when: any('kr_visa', 'ph_visa'), options: [['no', 'いない'], ['yes', 'いる']], hint: 'いる場合は、申請書のその欄に人数を書き足します', forms: { ph_visa: 'Names and Ages of Children', kr_visa: '5.3 children' } }),
  F('at_insurance', 'オーストリアで有効な医療保険（会社名・保険の名前）', 'money', 'roman', { when: at, hint: 'オーストリアで給付があり、すべての危険を補う保険', forms: { at_rp: '22 health insurance' } }),
  F('honseki', '本籍の都道府県（ローマ字）', 'home', 'roman', { suggest: { kind: 'pref', from: ['honseki_pref'] }, when: ph, hint: '例：OSAKA', forms: { ph_visa: "Applicant's Registered Domicile" } }),
  F('father_full', '父の氏名（ローマ字）', 'parents', 'roman', { same: [['mother_full', '母と同じ'], ['guardian_name', '親権者と同じ'], ['guardian2_name', 'もう1人の親権者と同じ'], ['family_name', 'お金を出す家族と同じ'], ['emg_name_roman', '緊急連絡先と同じ']], when: ph, hint: '例：FUJIWARA TARO', forms: { ph_visa: "Father's Name" } }),
  F('mother_full', '母の氏名（ローマ字）', 'parents', 'roman', { same: [['father_full', '父と同じ'], ['guardian_name', '親権者と同じ'], ['guardian2_name', 'もう1人の親権者と同じ'], ['family_name', 'お金を出す家族と同じ'], ['emg_name_roman', '緊急連絡先と同じ']], when: ph, hint: '例：FUJIWARA YOKO', forms: { ph_visa: "Mother's Name" } }),
  F('email', 'メールアドレス', 'home', 'email', { autocomplete: 'email', when: any('es_visa', 'es_tie', 'sheet', 'hu_visa', 'kr_visa', 'at_rp'), forms: { at_rp: '32 E-mail address', kr_visa: '4.4 E-mail', es_visa: '17 Correo electrónico', es_tie: 'E-mail', sheet: 'E-mail', hu_visa: 'Email address' } }),
  F('occupation', 'いまの職業', 'home', 'choice', { when: routeSet, options: [['student', '学生'], ['employee', '会社員'], ['other', 'その他']],
    forms: { ph_visa: 'Occupation', kr_visa: '7.1 Current personal circumstances', jp_passport: '職業', es_visa: '19 Profesión actual', sheet: 'Occupation', hu_visa: 'occupation before arriving in Hungary' } }),
  F('school_jp', '日本で通う学校・勤め先（ローマ字）', 'home', 'roman', { when: any('sheet', 'es_visa', 'kr_visa', 'ph_visa'), hint: '例：NIHON UNIVERSITY', forms: { ph_visa: 'Occupation (school / employer)', kr_visa: '7.2 a) Name of Company/Institute/School', sheet: 'Current school / employer' } }),

  // ---------------------------------------------------------------- emergency contact (passport application, back)
  F('emg_name', '緊急連絡先の人の氏名', 'emergency', 'text', { when: has('jp_passport'), forms: { jp_passport: '緊急連絡先 氏名' } }),
  F('emg_relation', 'その人との関係（例：母）', 'emergency', 'text', { when: has('jp_passport'), forms: { jp_passport: '緊急連絡先 続柄' } }),
  F('emg_address', 'その人の住所', 'emergency', 'text', { same: [['address_jp', '自分の住所と同じ']], when: has('jp_passport'), forms: { jp_passport: '緊急連絡先 住所' } }),
  F('emg_name_roman', '緊急連絡先の人の氏名（ローマ字）', 'emergency', 'roman', { same: [['father_full', '父と同じ'], ['mother_full', '母と同じ'], ['guardian_name', '親権者と同じ'], ['guardian2_name', 'もう1人の親権者と同じ'], ['family_name', 'お金を出す家族と同じ']], when: kr, hint: '日本にいて、一緒に行かない人', forms: { kr_visa: '4.5 a) Full Name in English' } }),
  F('emg_rel_en', 'その人との関係（英語で）', 'emergency', 'roman', { when: kr, hint: '例：FATHER、MOTHER', forms: { kr_visa: '4.5 d) Relationship' } }),
  F('emg_phone', 'その人の電話番号', 'emergency', 'tel', { same: [['guarantor_phone', 'お金を出す家族と同じ']], when: any('jp_passport', 'kr_visa'), forms: { kr_visa: '4.5 c) Telephone No.', jp_passport: '緊急連絡先 電話' } }),

  // ---------------------------------------------------------------- the passport you hold
  F('pp_number', 'いまのパスポートの番号', 'passport', 'text', { when: both(routeSet, holds), hint: '例：TR1234567（英字2字＋数字7桁）',
    forms: { ph_visa: 'Travel Document No.', kr_visa: '3.2 Passport No.', jp_passport: '最後の旅券の番号', es_visa: '13 Número del documento de viaje', es_tie: 'Pasaporte', sheet: 'Passport number', hu_visa: 'passport number', hu_guarantee: 'passport no.', hu_consent: 'passport no.' } }),
  F('pp_issue', 'そのパスポートの発行年月日', 'passport', 'date', { when: both(routeSet, holds),
    forms: { ph_visa: 'Date of Issue', kr_visa: '3.5 Date of Issue', jp_passport: '最後の旅券の発行年月日', es_visa: '14 Fecha de expedición', sheet: 'Passport issue date', hu_visa: 'date of issuance' } }),
  F('school_jp_address', 'その学校・勤め先の住所（ローマ字）', 'home', 'roman', { when: kr, forms: { kr_visa: '7.2 c) Address' } }),
  F('school_jp_phone', 'その学校・勤め先の電話番号', 'home', 'tel', { when: kr, optional: true, forms: { kr_visa: '7.2 d) Telephone No.' } }),
  F('pp_place', 'そのパスポートを申請した都道府県（ローマ字）', 'passport', 'roman', { when: both(any('hu_visa', 'kr_visa', 'ph_visa'), holds), optional: true, hint: '例：TOKYO', forms: { ph_visa: 'Place of Issue', kr_visa: '3.4 Place of Issue', hu_visa: 'place of issuance' } }),
  F('pp_expiry', 'そのパスポートの有効期間満了日', 'passport', 'date', { when: both(routeSet, holds), forms: { ph_visa: 'Valid Until', kr_visa: '3.6 Date of Expiry', es_visa: '15 Válido hasta', sheet: 'Passport expiry date', hu_visa: 'date of expiry' } }),
  F('pp_unreceived', '過去にパスポートを申請して、受け取らなかったことはありますか', 'passport', 'choice', { when: has('jp_passport'),
    options: [['no', 'ない'], ['yes', 'ある']], forms: { jp_passport: '申請後に受領しなかったこと' } }),
  F('pp_penalty', '申請書裏面の「刑罰等関係」の質問に、ひとつでも「はい」がありますか', 'passport', 'choice', { when: has('jp_passport'),
    options: [['no', 'ない'], ['yes', 'ある']], forms: { jp_passport: '刑罰等関係' } }),

  // ---------------------------------------------------------------- guardian (minors)
  F('guardian_name', '法定代理人（親権者）の氏名（ローマ字）', 'guardian', 'roman', { same: [['father_full', '父と同じ'], ['mother_full', '母と同じ'], ['guardian2_name', 'もう1人の親権者と同じ'], ['family_name', 'お金を出す家族と同じ'], ['emg_name_roman', '緊急連絡先と同じ']], when: v => v.minor && !!v.route,
    forms: { jp_passport: '法定代理人', es_visa: '10 Patria potestad / tutor legal', es_tie: 'Representante legal', sheet: 'Parent / legal guardian', hu_consent: 'parent 1' } }),
  F('guardian2_name', 'もう1人の親権者の氏名（ローマ字）', 'guardian', 'roman', { same: [['father_full', '父と同じ'], ['mother_full', '母と同じ'], ['guardian_name', '親権者と同じ'], ['family_name', 'お金を出す家族と同じ'], ['emg_name_roman', '緊急連絡先と同じ']], when: has('hu_consent'), optional: true,
    hint: '親権者が1人なら空のまま。そのときは親権者が分かる戸籍謄本と英訳も出します', forms: { hu_consent: 'parent 2' } }),

  // ---------------------------------------------------------------- the stay
  F('school_abroad', '受け入れ校の名前', 'school', 'roman', { when: study, hint: '入学許可・受け入れ証明どおりに',
    forms: { ph_visa: 'References: Name', kr_visa: '9.1 a) inviting organization', es_visa: 'Centro de estudios', sheet: 'School / university abroad', hu_visa: 'host education establishment', hu_guarantee: 'studies at', hu_consent: 'studies at' } }),
  F('school_abroad_address', '受け入れ校の住所（電話も分かれば）', 'school', 'roman', { when: both(study, any('es_visa', 'sheet', 'hu_visa', 'kr_visa', 'ph_visa')),
    forms: { ph_visa: 'References: Address', kr_visa: '9.1 d) Address', es_visa: 'Dirección del centro de estudios', sheet: 'School address', hu_visa: 'registered address of the establishment' } }),
  F('host_level', '受け入れ校で学ぶ課程', 'school', 'choice', { when: hu, options: [['ug', '学部（学士課程）'], ['other', '大学院などほかの課程'], ['further', '継続教育・職業訓練'], ['secondary', '高校']],
    forms: { hu_visa: 'attainment' } }),
  F('prev_school', '最後に卒業した学校の名前（ローマ字）', 'school', 'roman', { when: any('hu_visa', 'kr_visa'), hint: '例：OSAKA PREFECTURAL KITANO HIGH SCHOOL', forms: { kr_visa: '6.2 Name of School', hu_visa: 'previous educational establishment' } }),
  F('prev_school_address', 'その学校の住所（ローマ字）', 'school', 'roman', { when: any('hu_visa', 'kr_visa'), forms: { kr_visa: '6.3 Location of School', hu_visa: 'its registered address' } }),
  F('lang2', '日本語のほかに話せる言語（英語で）', 'school', 'roman', { when: hu, optional: true, hint: '例：ENGLISH', forms: { hu_visa: 'language' } }),
  F('lang2_level', 'そのレベル', 'school', 'roman', { when: v => hu(v) && !!v.lang2, hint: '例：B2、IELTS 6.5', forms: { hu_visa: 'level' } }),
  F('course_start', '授業が始まる日', 'school', 'date', { when: study, forms: { es_visa: 'Fecha de inicio de los estudios', sheet: 'Course start date' } }),
  F('course_end', '授業が終わる日', 'school', 'date', { when: study, forms: { es_visa: 'Fecha de finalización', sheet: 'Course end date', hu_visa: 'until when (residence permit)', hu_guarantee: 'to', hu_consent: 'to' } }),
  F('entry_date', '入国する予定日', 'school', 'date', { when: routeSet, forms: { kr_visa: '8.3 Intended Date of Entry', es_visa: '21 Fecha prevista de entrada', es_tie: 'Fecha de entrada en España', sheet: 'Intended date of arrival', hu_visa: 'date of entry', hu_guarantee: 'from', hu_consent: 'from' } }),
  F('entry_point', '入国する空港・国境（英語で）', 'school', 'roman', { when: hu, hint: '例：BUDAPEST AIRPORT', forms: { hu_visa: 'border crossing point' } }),
  F('transport', '帰国（または次の国へ）の交通手段', 'school', 'choice', { when: hu, options: [['air', '飛行機'], ['train', '鉄道'], ['bus', 'バス'], ['car', '車']], forms: { hu_visa: 'means of transport' } }),
  F('have_ticket', '帰りの航空券などは用意してありますか', 'school', 'choice', { when: hu, options: [['yes', 'ある'], ['no', 'まだ']], forms: { hu_visa: 'ticket(s)' } }),
  F('addr_abroad', '現地の住所（決まっていれば）', 'abroad', 'roman', { when: routeSet, optional: true, hint: '例：CALLE CRUZ CONDE 12, 3o B',
    forms: { es_visa: '23 Domicilio en España', es_tie: 'Domicilio en España', sheet: 'Address abroad' } }),
  F('es_city', 'その市町村', 'abroad', 'roman', { when: any('es_visa', 'es_tie'), forms: { es_visa: '23 Localidad', es_tie: 'Localidad' } }),
  F('es_zip', 'その郵便番号（5桁）', 'abroad', 'zip_es', { when: any('es_visa', 'es_tie'), forms: { es_visa: '23 C.P.', es_tie: 'C.P.' } }),
  F('es_province', 'その県（provincia）', 'abroad', 'roman', { when: any('es_visa', 'es_tie'), forms: { es_visa: '23 Provincia', es_tie: 'Provincia' } }),
  F('hu_zip', 'ハンガリーの住所の郵便番号（4桁）', 'abroad', 'text', { when: hu, hint: '寮や部屋の住所。例：1093', forms: { hu_visa: 'postal code' } }),
  F('hu_city', 'その市町村', 'abroad', 'roman', { when: hu, hint: '例：BUDAPEST', forms: { hu_visa: 'locality' } }),
  F('hu_street', '通りの名前', 'abroad', 'roman', { when: hu, hint: '例：FŐVÁM（utca・út・tér は次で）', forms: { hu_visa: 'name of the public place' } }),
  F('hu_street_type', '通りの種類', 'abroad', 'roman', { when: hu, hint: '例：UTCA、ÚT、TÉR', forms: { hu_visa: 'type of the public place' } }),
  F('hu_no', '番地', 'abroad', 'text', { when: hu, forms: { hu_visa: 'street number' } }),
  F('hu_floor', '階', 'abroad', 'text', { when: hu, optional: true, forms: { hu_visa: 'floor' } }),
  F('hu_door', '部屋の番号', 'abroad', 'text', { when: hu, optional: true, forms: { hu_visa: 'door' } }),
  F('housing_title', 'そこにはどういう立場で住みますか', 'abroad', 'choice', { when: hu, options: [['tenant', '借りる（寮・賃貸）'], ['family', '家族の家'], ['courtesy', '無償で住まわせてもらう'], ['owner', '自分の持ち家']],
    forms: { hu_visa: 'legal title of residence' } }),
  F('nie', 'NIE（ビザに書かれた外国人番号）', 'abroad', 'nie', { when: has('es_tie'), forms: { es_tie: 'N.I.E.' }, hint: 'X・Y・Z の1字＋数字7桁＋英字1字。例：Y1234567X' }),

  // ---------------------------------------------------------------- money and insurance (for the checks)
  F('funds', '使えるお金', 'money', 'number', { when: funds, label2: v => {
    const f = v.route.rules.funds; return `${f.per === 'month' ? '滞在中、1か月あたりに使えるお金' : '申請時に用意できるお金'}（${f.cur}）`; },
    hint: '残高証明・奨学金・仕送りの合計。書類には印字せず、条件の確認だけに使います' }),
  F('insurance', '滞在全期間をカバーする医療保険に入りますか', 'money', 'choice', { when: routeSet, options: [['yes', '入る・入った'], ['no', 'まだ']], forms: { hu_visa: 'full health insurance' } }),
  F('hu_funds', '滞在の費用として用意できるお金（ユーロ換算）', 'money', 'number', { when: hu, hint: '残高証明などと同じ額を、ユーロに直した数字', forms: { hu_visa: 'financial coverage / savings' } }),
  F('means_self', '滞在の費用を、自分で出しますか', 'money', 'choice', { when: hu, options: [['yes', 'はい'], ['no', 'いいえ']], forms: { hu_visa: 'means of subsistence: yourself' } }),
  F('means_family', '家族が出しますか', 'money', 'choice', { when: hu, options: [['yes', 'はい'], ['no', 'いいえ']], forms: { hu_visa: 'means of subsistence: family member' } }),
  F('at_zip', 'オーストリアで住む所の郵便番号', 'abroad', 'text', { when: at, hint: '例：1010', forms: { at_rp: '28 postal code' } }),
  F('at_street', 'その通り・番地・部屋番号', 'abroad', 'roman', { when: at, hint: '例：UNIVERSITÄTSRING 1/3', forms: { at_rp: '29 street, house number, door number' } }),
  F('at_city', 'その市町村', 'abroad', 'roman', { when: at, hint: '例：WIEN', forms: { at_rp: '30 location' } }),
  F('at_funds', '滞在の費用として用意できるお金（ユーロ）', 'money', 'number', { when: at, hint: '残高証明などと同じ額を、ユーロに直した数字', forms: { at_rp: '67 height (EUR)' } }),
  F('at_funds_source', 'そのお金はどこから（英語で）', 'money', 'roman', { when: at, hint: '例：SAVINGS、PARENTS\' INCOME', forms: { at_rp: '68 Where does the money come from' } }),
  F('at_funds_own', 'そのお金は自分だけのもので、だれとも分けませんか', 'money', 'choice', { when: at, options: [['yes', 'はい'], ['no', 'いいえ']], forms: { at_rp: '69 belongs only to me' } }),
  F('at_liability', '保証の責任表明書（Haftungserklärung）を出しますか', 'money', 'choice', { when: at, options: [['no', '出さない'], ['yes', '出す']], hint: '公証された保証人の書類。なければ「出さない」', forms: { at_rp: '72 declaration of liability' } }),
  F('at_rent', '毎月の家賃（ユーロ）', 'money', 'number', { when: at, optional: true, hint: '家賃がなければ空のまま', forms: { at_rp: '74 rental costs' } }),
  F('ph_port', 'フィリピンに入る空港（英語で）', 'abroad', 'roman', { when: ph, hint: '例：MANILA (NAIA)', forms: { ph_visa: 'Port of Entry' } }),
  F('ph_address', 'フィリピンで住む所の住所（寮も）', 'abroad', 'roman', { when: ph, forms: { ph_visa: 'Address in the Philippines' } }),
  F('kr_address', '韓国で住む所の住所（寮・ホテルも）', 'abroad', 'roman', { when: kr, hint: '例：YONSEI UNIVERSITY INTERNATIONAL HOUSE, 50 YONSEI-RO, SEODAEMUN-GU, SEOUL', forms: { kr_visa: '8.4 Address in Korea' } }),
  F('kr_phone', 'そこの電話番号', 'abroad', 'tel', { when: kr, optional: true, forms: { kr_visa: '8.5 Contact No. in Korea' } }),
  F('kr_cost_usd', '滞在の費用の見積もり（米ドル）', 'money', 'number', { when: kr, hint: '学費・寮費・生活費の合計を米ドルに直した数字', forms: { kr_visa: '10.1 Estimated travel costs' } }),
  F('kr_payer', '滞在の費用はだれが出しますか', 'money', 'choice', { when: kr, options: [['self', '自分'], ['family', '家族']], forms: { kr_visa: '10.2 Who will pay' } }),
  F('family_name', '出してくれる家族の氏名（ローマ字）', 'money', 'roman', { same: [['father_full', '父と同じ'], ['mother_full', '母と同じ'], ['guardian_name', '親権者と同じ'], ['guardian2_name', 'もう1人の親権者と同じ'], ['emg_name_roman', '緊急連絡先と同じ']], when: v => (hu(v) && (v.means_family === 'yes' || v.c_parent_account === 'parent')) || (kr(v) && v.kr_payer === 'family'),
    hint: '口座の名義人と同じに', forms: { kr_visa: '10.2 a) Name of Person', hu_visa: 'name of the family member', hu_guarantee: 'guarantor' } }),
  F('family_rel', 'その人との関係（英語で）', 'money', 'roman', { when: v => (hu(v) && (v.means_family === 'yes' || v.c_parent_account === 'parent')) || (kr(v) && v.kr_payer === 'family'), hint: '例：FATHER、MOTHER',
    forms: { kr_visa: '10.2 b) Relationship', hu_visa: 'degree of relationship', hu_guarantee: 'relationship' } }),
  F('guarantor_pp', 'その人のパスポート番号', 'money', 'text', { when: has('hu_guarantee'), hint: 'レターに添えるパスポートのコピーと同じもの', forms: { hu_guarantee: 'guarantor passport no.' } }),
  F('guarantor_address', 'その人の住所（ローマ字）', 'money', 'roman', { same: [['address_jp_roman', '自分の住所と同じ'], ['home_street+home_city', '自分の住所と同じ']], when: has('hu_guarantee'), hint: '例：1-2-3 UMEDA, KITA-KU, OSAKA-SHI, OSAKA', forms: { hu_guarantee: 'guarantor address' } }),
  F('guarantor_phone', 'その人の電話番号', 'money', 'tel', { same: [['emg_phone', '緊急連絡先と同じ'], ['phone', '自分の電話と同じ']], when: v => has('hu_guarantee')(v) || (kr(v) && v.kr_payer === 'family'), optional: true, forms: { kr_visa: '10.2 d) Contact No.', hu_guarantee: 'guarantor telephone' } }),
  F('scholarship', '奨学金で出しますか', 'money', 'choice', { when: hu, options: [['yes', 'はい'], ['no', 'いいえ']], forms: { hu_visa: 'means of subsistence: scholarship' } }),

  // ---------------------------------------------------------------- the form's own yes/no questions (printed as ticked)
  F('kr_visited', 'この5年に韓国へ行ったことがありますか', 'declare', 'choice', { when: kr, options: [['no', 'ない'], ['yes', 'ある']], hint: 'ある場合は、申請書の表に回数・目的・期間を書き足します', forms: { kr_visa: '8.6 travelled to Korea' } }),
  F('abroad_5y', 'この5年に韓国以外の外国へ行ったことがありますか', 'declare', 'choice', { when: kr, options: [['no', 'ない'], ['yes', 'ある']], hint: 'ある場合は、申請書の表に国・目的・期間を書き足します', forms: { kr_visa: '8.7 travelled outside' } }),
  F('kr_family', '韓国に住んでいる家族はいますか', 'declare', 'choice', { when: kr, options: [['no', 'いない'], ['yes', 'いる']], hint: 'いる場合は、申請書の表に書き足します（配偶者・子・親・兄弟）', forms: { kr_visa: '8.8 family in Korea' } }),
  F('kr_with_family', '家族と一緒に韓国へ行きますか', 'declare', 'choice', { when: kr, options: [['no', 'いいえ'], ['yes', 'はい']], hint: 'はいの場合は、申請書の表に書き足します', forms: { kr_visa: '8.9 travelling with family' } }),
  F('kr_invite', '招請する人・団体はいますか', 'declare', 'choice', { when: kr, options: [['no', 'いない'], ['school', '受け入れ校']], hint: '受け入れ校なら、学校名と住所を申請書に入れます', forms: { kr_visa: '9.1 inviting' } }),
  F('ph_visited', 'この2年にフィリピンへ行ったことがありますか', 'declare', 'choice', { when: ph, options: [['no', 'ない'], ['yes', 'ある']], hint: 'ある場合は、申請書のその欄に回数・日付・目的を書き足します', forms: { ph_visa: 'visited in the past 24 months' } }),
  F('ph_refused', 'フィリピンのビザや入国を断られたり、送還されたことがありますか', 'declare', 'choice', { when: ph, options: [['no', 'ない'], ['yes', 'ある']], hint: 'ある場合は、申請書のその欄に事情を書き足します', forms: { ph_visa: 'ever refused' } }),
  F('decl_crime', '有罪判決を受けたことがありますか', 'declare', 'choice', { when: hu, options: [['no', 'ない'], ['yes', 'ある']], hint: 'ある場合は、申請書のその欄に国・時期・内容を書き足します', forms: { hu_visa: 'sentenced for a crime' } }),
  F('decl_expelled', 'ハンガリーから退去させられたことがありますか', 'declare', 'choice', { when: hu, options: [['no', 'ない'], ['yes', 'ある']], forms: { hu_visa: 'expelled from Hungary' } }),
  F('schengen_permit', 'ほかのシェンゲン協定国の滞在許可を持っていますか', 'declare', 'choice', { when: hu, options: [['no', '持っていない'], ['yes', '持っている']], hint: '持っている場合は、申請書のその欄に種類・番号・期限を書き足します', forms: { hu_visa: 'residence permit in another Schengen State' } }),
  F('permit_refused', '滞在許可の申請を断られたことがありますか', 'declare', 'choice', { when: hu, options: [['no', 'ない'], ['yes', 'ある']], forms: { hu_visa: 'rejected application for a residence permit' } }),
  F('decl_disease', '申請書に挙げられた感染症（結核など）で治療が必要ですか', 'declare', 'choice', { when: hu, options: [['no', 'いいえ'], ['yes', 'はい']], forms: { hu_visa: 'contagious diseases' } }),
];

export const BY_ID = Object.fromEntries(FIELDS.map(f => [f.id, f]));
export const GROUPS = { start: 'はじめに', plan: '計画', name: '名前', birth: '生まれと身分', parents: '両親の名前', home: '日本の住所と連絡先', emergency: '緊急連絡先',
  passport: 'パスポート', guardian: '法定代理人', school: '学校と日程', abroad: '現地の住所', money: 'お金と保険', declare: '申請書の質問' };
export const labelOf = (f, v) => (f.label2 && v && v.route ? f.label2(v) : f.label);

export const relevant = a => { const v = view(a); return FIELDS.filter(f => f.when(v)); };
export function isDone(f, a, status = {}) {
  if (status[f.id] === 'skipped') return true;
  const x = a[f.id];
  return Array.isArray(x) ? x.length > 0 : x != null && x !== '';
}
export const pending = (a, status) => relevant(a).filter(f => !isDone(f, a, status));
// doc: the questions for one paper (the overview's "Sello で記入する"), plus helper questions without a paper.
// docs: the route's papers. A question that none of them uses (the checks still need it) comes with every paper.
export const forDoc = (f, doc, docs = null) => !doc || f.group === 'start' || f.group === 'plan' || !!f.forms[doc] || (f.helps || []).includes(doc)
  || (docs ? !Object.keys(f.forms).some(d => docs.includes(d)) : !Object.keys(f.forms).length);
export function progress(a, status) {
  const v = view(a), out = {};
  for (const d of v.docs) {
    const fs = relevant(a).filter(f => f.forms[d] && !f.optional);
    out[d] = { done: fs.filter(f => isDone(f, a, status)).length, total: fs.length };
  }
  return out;
}
export const passportKind = a => (a.c_age === 'minor' ? '5年用（18歳未満）' : '10年用（18歳以上）');
