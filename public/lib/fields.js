// Every question, asked once, and the papers it fills.
//
// forms: { doc id: label on that paper }. when(v): a condition on the context (v.docs, v.route, v.age ...).
// context: a coarse choice the AI may see (country, purpose, 18 or over, months). Nothing else ever leaves the browser,
// except to nobody: the PDFs are filled here too.
import { ROUTE, COUNTRIES, COUNTRY_EN, PURPOSES } from './catalog.js';

// The documents for these answers: the route's papers, plus the passport application if asked for
export function docsFor(a) {
  const r = ROUTE[`${a.c_country}-${a.c_purpose}`];
  if (!r) return [];
  const docs = [...r.docs];
  if (a.c_need_passport === 'yes') docs.unshift('jp_passport');
  if (r.id === 'es-study' && Number(a.c_stay_months) > 0 && Number(a.c_stay_months) <= 6) return docs.filter(d => d !== 'es_tie');
  return docs;
}
export function view(a) {
  const route = ROUTE[`${a.c_country}-${a.c_purpose}`] || null;
  return { ...a, route, docs: docsFor(a), minor: a.c_age === 'minor', study: a.c_purpose === 'study' };
}
const has = d => v => v.docs.includes(d);
const any = (...ds) => v => ds.some(d => v.docs.includes(d));
const both = (...cs) => v => cs.every(c => c(v));
const holds = v => v.c_passport === 'valid' || v.c_passport === 'expired';
const routeSet = v => !!v.route;
const study = v => v.study && !!v.route;
const funds = v => !!(v.route && v.route.rules.funds);

const F = (id, label, group, type = 'text', o = {}) => ({ id, label, group, type, forms: {}, when: () => true, options: [], hint: '', context: false, optional: false, ...o });

export const FIELDS = [
  // ---------------------------------------------------------------- where and why (context: the AI may see these)
  F('c_country', 'どこの国に行きますか', 'start', 'choice', { context: true, options: Object.entries(COUNTRIES).map(([v, l]) => [v, l, COUNTRY_EN[v].split(' ')]) }),
  F('c_purpose', '何のために行きますか', 'start', 'choice', { context: true, options: Object.entries(PURPOSES).map(([v, l]) => [v, l]) }),
  F('c_age', '申請する日に、18歳以上ですか', 'start', 'choice', { context: true, options: [['adult', '18歳以上'], ['minor', '18歳未満']] }),
  F('c_passport', 'いまパスポートを持っていますか', 'start', 'choice', { context: true, options: [['valid', '有効なものがある'], ['expired', '期限切れのものがある'], ['none', '持ったことがない']] }),
  F('c_need_passport', 'パスポートの申請（新規・切替）も準備しますか', 'plan', 'choice', { context: true, when: routeSet, options: [['yes', '準備する'], ['no', 'しない']],
    hint: '持っていない・期限切れ・残りが短いときは「準備する」' }),
  F('c_stay_months', '何か月滞在しますか', 'plan', 'number', { context: true, when: routeSet, hint: '授業や滞在の始まりから終わりまで' }),
  F('c_consulate', 'スペインのビザはどこで申請しますか', 'plan', 'choice', { context: true, when: has('es_visa'), options: [['tokyo', '東京の大使館'], ['osaka', '大阪の総領事館']],
    hint: '住民登録や通学先のある地域で決まります。予約前に大使館の案内で確認を' }),

  // ---------------------------------------------------------------- name
  F('surname_kanji', '姓（漢字・戸籍どおり）', 'name', 'text', { when: has('jp_passport'), forms: { jp_passport: '氏名（姓）' } }),
  F('given_kanji', '名（漢字・戸籍どおり）', 'name', 'text', { when: has('jp_passport'), forms: { jp_passport: '氏名（名）' } }),
  F('surname_kana', '姓（カタカナ）', 'name', 'kana', { when: routeSet, hint: 'ローマ字の確認に使います' }),
  F('given_kana', '名（カタカナ）', 'name', 'kana', { when: routeSet }),
  F('surname_roman', '姓（ローマ字）', 'name', 'roman', { when: routeSet, suggest: { kind: 'name', from: ['surname_kana'] }, hint: 'パスポートを持っているなら、パスポートの表記とまったく同じに',
    forms: { jp_passport: 'ローマ字（姓）', es_visa: '1 Apellido(s)', es_tie: 'Primer apellido', sheet: 'Surname / Family name' } }),
  F('given_roman', '名（ローマ字）', 'name', 'roman', { when: routeSet, suggest: { kind: 'name', from: ['given_kana'] },
    forms: { jp_passport: 'ローマ字（名）', es_visa: '3 Nombre(s)', es_tie: 'Nombre', sheet: 'Given name(s)' } }),
  F('surname_birth', '生まれたときの姓（ローマ字）。変わっていなければ空のまま', 'name', 'roman', { when: has('es_visa'), optional: true,
    forms: { es_visa: '2 Apellido(s) de nacimiento' } }),

  // ---------------------------------------------------------------- birth and status
  F('birth_date', '生年月日', 'birth', 'date', { when: routeSet, forms: { jp_passport: '生年月日', es_visa: '4 Fecha de nacimiento', es_tie: 'Fecha de nacimiento', sheet: 'Date of birth' } }),
  F('sex', '性別（戸籍・パスポートの記載）', 'birth', 'choice', { when: routeSet, options: [['F', '女'], ['M', '男']],
    forms: { jp_passport: '性別', es_visa: '8 Sexo', es_tie: 'Sexo', sheet: 'Sex' } }),
  F('birth_city', '生まれた市区町村（ローマ字）', 'birth', 'roman', { when: any('es_visa', 'es_tie', 'sheet'), hint: '例：OSAKA',
    forms: { es_visa: '5 Lugar de nacimiento', es_tie: 'Lugar de nacimiento', sheet: 'Place of birth' } }),
  F('marital', '婚姻の状況', 'birth', 'choice', { when: any('es_visa', 'es_tie', 'sheet'), options: [['S', '独身'], ['C', '既婚'], ['V', '死別'], ['D', '離婚'], ['Sp', '別居']],
    forms: { es_visa: '9 Estado civil', es_tie: 'Estado civil', sheet: 'Marital status' } }),
  F('father_name', '父の名（ローマ字・名だけ）', 'parents', 'roman', { when: has('es_tie'), optional: true, forms: { es_tie: 'Nombre del padre' } }),
  F('mother_name', '母の名（ローマ字・名だけ）', 'parents', 'roman', { when: has('es_tie'), optional: true, forms: { es_tie: 'Nombre de la madre' } }),

  // ---------------------------------------------------------------- Japan: registry, address, contact
  F('honseki_pref', '本籍の都道府県', 'home', 'text', { when: has('jp_passport'), forms: { jp_passport: '本籍（都道府県）' }, hint: '住所ではなく本籍。分からなければ戸籍謄本で確認' }),
  F('postal_jp', '日本の住所の郵便番号', 'home', 'zip_jp', { when: routeSet, helps: ['es_visa'], forms: { jp_passport: '現住所（郵便番号）', sheet: 'Postcode (Japan)' } }),
  F('address_jp', '日本の住所（漢字・住民票どおり）', 'home', 'text', { when: any('jp_passport', 'es_visa', 'sheet'), forms: { jp_passport: '現住所' }, helps: ['es_visa', 'sheet'], hint: 'ローマ字の住所は、これと郵便番号から提案します' }),
  F('address_jp_roman', '日本の住所（ローマ字）', 'home', 'roman', { when: any('es_visa', 'sheet'), suggest: { kind: 'address', from: ['postal_jp', 'address_jp'] }, hint: '例：1-2-3 HONCHO, NAKA-KU, YOKOHAMA-SHI, KANAGAWA',
    forms: { es_visa: '17 Domicilio postal', sheet: 'Home address' } }),
  F('phone', 'あなたの電話番号', 'home', 'tel', { when: routeSet, forms: { jp_passport: '電話', es_visa: '17 Teléfono', es_tie: 'Teléfono', sheet: 'Phone' } }),
  F('email', 'メールアドレス', 'home', 'email', { when: any('es_visa', 'es_tie', 'sheet'), forms: { es_visa: '17 Correo electrónico', es_tie: 'E-mail', sheet: 'E-mail' } }),
  F('occupation', 'いまの職業', 'home', 'choice', { when: routeSet, options: [['student', '学生'], ['employee', '会社員'], ['other', 'その他']],
    forms: { jp_passport: '職業', es_visa: '19 Profesión actual', sheet: 'Occupation' } }),
  F('school_jp', '日本で通う学校・勤め先（ローマ字）', 'home', 'roman', { when: any('sheet', 'es_visa'), hint: '例：NIHON UNIVERSITY', forms: { sheet: 'Current school / employer' } }),

  // ---------------------------------------------------------------- emergency contact (passport application, back)
  F('emg_name', '緊急連絡先の人の氏名', 'emergency', 'text', { when: has('jp_passport'), forms: { jp_passport: '緊急連絡先 氏名' } }),
  F('emg_relation', 'その人との関係（例：母）', 'emergency', 'text', { when: has('jp_passport'), forms: { jp_passport: '緊急連絡先 続柄' } }),
  F('emg_address', 'その人の住所', 'emergency', 'text', { when: has('jp_passport'), forms: { jp_passport: '緊急連絡先 住所' } }),
  F('emg_phone', 'その人の電話番号', 'emergency', 'tel', { when: has('jp_passport'), forms: { jp_passport: '緊急連絡先 電話' } }),

  // ---------------------------------------------------------------- the passport you hold
  F('pp_number', 'いまのパスポートの番号', 'passport', 'text', { when: both(routeSet, holds), hint: '例：TR1234567（英字2字＋数字7桁）',
    forms: { jp_passport: '最後の旅券の番号', es_visa: '13 Número del documento de viaje', es_tie: 'Pasaporte', sheet: 'Passport number' } }),
  F('pp_issue', 'そのパスポートの発行年月日', 'passport', 'date', { when: both(routeSet, holds),
    forms: { jp_passport: '最後の旅券の発行年月日', es_visa: '14 Fecha de expedición', sheet: 'Passport issue date' } }),
  F('pp_expiry', 'そのパスポートの有効期間満了日', 'passport', 'date', { when: both(routeSet, holds), forms: { es_visa: '15 Válido hasta', sheet: 'Passport expiry date' } }),
  F('pp_unreceived', '過去にパスポートを申請して、受け取らなかったことはありますか', 'passport', 'choice', { when: has('jp_passport'),
    options: [['no', 'ない'], ['yes', 'ある']], forms: { jp_passport: '申請後に受領しなかったこと' } }),
  F('pp_penalty', '申請書裏面の「刑罰等関係」の質問に、ひとつでも「はい」がありますか', 'passport', 'choice', { when: has('jp_passport'),
    options: [['no', 'ない'], ['yes', 'ある']], forms: { jp_passport: '刑罰等関係' } }),

  // ---------------------------------------------------------------- guardian (minors)
  F('guardian_name', '法定代理人（親権者）の氏名（ローマ字）', 'guardian', 'roman', { when: v => v.minor && !!v.route,
    forms: { jp_passport: '法定代理人', es_visa: '10 Patria potestad / tutor legal', sheet: 'Parent / legal guardian' } }),

  // ---------------------------------------------------------------- the stay
  F('school_abroad', '受け入れ校の名前', 'school', 'roman', { when: study, hint: '入学許可・受け入れ証明どおりに',
    forms: { es_visa: 'Centro de estudios', sheet: 'School / university abroad' } }),
  F('school_abroad_address', '受け入れ校の住所（電話も分かれば）', 'school', 'roman', { when: both(study, any('es_visa', 'sheet')),
    forms: { es_visa: 'Dirección del centro de estudios', sheet: 'School address' } }),
  F('course_start', '授業が始まる日', 'school', 'date', { when: study, forms: { es_visa: 'Fecha de inicio de los estudios', sheet: 'Course start date' } }),
  F('course_end', '授業が終わる日', 'school', 'date', { when: study, forms: { es_visa: 'Fecha de finalización', sheet: 'Course end date' } }),
  F('entry_date', '入国する予定日', 'school', 'date', { when: routeSet, forms: { es_visa: '21 Fecha prevista de entrada', es_tie: 'Fecha de entrada en España', sheet: 'Intended date of arrival' } }),
  F('leave_date', '出国する予定日', 'school', 'date', { when: v => !!v.route && !v.study, forms: { sheet: 'Intended date of departure' } }),
  F('addr_abroad', '現地の住所（決まっていれば）', 'abroad', 'roman', { when: routeSet, optional: true, hint: '例：CALLE CRUZ CONDE 12, 3o B',
    forms: { es_visa: '23 Domicilio en España', es_tie: 'Domicilio en España', sheet: 'Address abroad' } }),
  F('es_city', 'その市町村', 'abroad', 'roman', { when: any('es_visa', 'es_tie'), forms: { es_visa: '23 Localidad', es_tie: 'Localidad' } }),
  F('es_zip', 'その郵便番号（5桁）', 'abroad', 'zip_es', { when: any('es_visa', 'es_tie'), forms: { es_visa: '23 C.P.', es_tie: 'C.P.' } }),
  F('es_province', 'その県（provincia）', 'abroad', 'roman', { when: any('es_visa', 'es_tie'), forms: { es_visa: '23 Provincia', es_tie: 'Provincia' } }),
  F('nie', 'NIE（ビザに書かれた外国人番号）', 'abroad', 'nie', { when: has('es_tie'), forms: { es_tie: 'N.I.E.' }, hint: 'X・Y・Z の1字＋数字7桁＋英字1字。例：Y1234567X' }),

  // ---------------------------------------------------------------- money and insurance (for the checks)
  F('funds', '使えるお金', 'money', 'number', { when: funds, label2: v => {
    const f = v.route.rules.funds; return `${f.per === 'month' ? '滞在中、1か月あたりに使えるお金' : '申請時に用意できるお金'}（${f.cur}）`; },
    hint: '残高証明・奨学金・仕送りの合計。書類には印字せず、条件の確認だけに使います' }),
  F('insurance', '滞在全期間をカバーする医療保険に入りますか', 'money', 'choice', { when: routeSet, options: [['yes', '入る・入った'], ['no', 'まだ']] }),
];

export const BY_ID = Object.fromEntries(FIELDS.map(f => [f.id, f]));
export const GROUPS = { start: 'はじめに', plan: '計画', name: '名前', birth: '生まれと身分', parents: '両親の名前', home: '日本の住所と連絡先', emergency: '緊急連絡先',
  passport: 'パスポート', guardian: '法定代理人', school: '学校と日程', abroad: '現地の住所', money: 'お金と保険' };
export const labelOf = (f, v) => (f.label2 && v && v.route ? f.label2(v) : f.label);

export const relevant = a => { const v = view(a); return FIELDS.filter(f => f.when(v)); };
export function isDone(f, a, status = {}) {
  if (status[f.id] === 'skipped') return true;
  const x = a[f.id];
  return Array.isArray(x) ? x.length > 0 : x != null && x !== '';
}
export const pending = (a, status) => relevant(a).filter(f => !isDone(f, a, status));
export function progress(a, status) {
  const v = view(a), out = {};
  for (const d of v.docs) {
    const fs = relevant(a).filter(f => f.forms[d] && !f.optional);
    out[d] = { done: fs.filter(f => isDone(f, a, status)).length, total: fs.length };
  }
  return out;
}
export const passportKind = a => (a.c_age === 'minor' ? '5年用（18歳未満）' : '10年用（18歳以上）');
