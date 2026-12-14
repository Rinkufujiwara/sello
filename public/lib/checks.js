// Checks for mistakes, by rule (no AI). Runs in the browser: the answers never leave it.
// Each finding: { level: error | warn | info, msg, field, docs, code, src }. src is the official page the rule
// comes from, when the rule comes from a country's requirements.
import { BY_ID, relevant, isDone, view } from './fields.js';
import { accepted, isKana, toKatakana } from './hepburn.js';
import { SOURCES } from './catalog.js';

export const IPREM_MONTH = 600;
const NIE = 'TRWAGMYFPDXBNJZSQVHLCKE';
export const PROVINCES = {
  '01': 'ALAVA', '02': 'ALBACETE', '03': 'ALICANTE', '04': 'ALMERIA', '05': 'AVILA', '06': 'BADAJOZ', '07': 'ILLES BALEARS',
  '08': 'BARCELONA', '09': 'BURGOS', '10': 'CACERES', '11': 'CADIZ', '12': 'CASTELLON', '13': 'CIUDAD REAL', '14': 'CORDOBA',
  '15': 'A CORUNA', '16': 'CUENCA', '17': 'GIRONA', '18': 'GRANADA', '19': 'GUADALAJARA', '20': 'GIPUZKOA', '21': 'HUELVA',
  '22': 'HUESCA', '23': 'JAEN', '24': 'LEON', '25': 'LLEIDA', '26': 'LA RIOJA', '27': 'LUGO', '28': 'MADRID', '29': 'MALAGA',
  '30': 'MURCIA', '31': 'NAVARRA', '32': 'OURENSE', '33': 'ASTURIAS', '34': 'PALENCIA', '35': 'LAS PALMAS', '36': 'PONTEVEDRA',
  '37': 'SALAMANCA', '38': 'SANTA CRUZ DE TENERIFE', '39': 'CANTABRIA', '40': 'SEGOVIA', '41': 'SEVILLA', '42': 'SORIA',
  '43': 'TARRAGONA', '44': 'TERUEL', '45': 'TOLEDO', '46': 'VALENCIA', '47': 'VALLADOLID', '48': 'BIZKAIA', '49': 'ZAMORA',
  '50': 'ZARAGOZA', '51': 'CEUTA', '52': 'MELILLA',
};
const ALIAS = { VIZCAYA: '48', GUIPUZCOA: '20', BALEARES: '07', 'LA CORUNA': '15', CORUNA: '15', ORENSE: '32', GERONA: '17',
  LERIDA: '25', 'CASTELLON DE LA PLANA': '12', ARABA: '01', TENERIFE: '38', MALLORCA: '07' };

export const plain = s => String(s || '').normalize('NFKD').replace(/[̀-ͯ]/g, '').replace(/\s+/g, ' ').trim().toUpperCase();
export function nieOk(v) {
  const m = String(v || '').replace(/[-\s]/g, '').toUpperCase().match(/^([XYZ])(\d{7})([A-Z])$/);
  return !!m && NIE[Number('XYZ'.indexOf(m[1]) + m[2]) % 23] === m[3];
}
const day = s => (/^\d{4}-\d{2}-\d{2}$/.test(String(s || '')) ? new Date(`${s}T00:00:00Z`) : null);
const iso = d => d.toISOString().slice(0, 10);
export const jp = d => `${d.getUTCFullYear()}年${d.getUTCMonth() + 1}月${d.getUTCDate()}日`;
const addMonths = (d, n) => { const x = new Date(d); x.setUTCMonth(x.getUTCMonth() + n); return x; };
const ageOn = (born, on) => on.getUTCFullYear() - born.getUTCFullYear() - ((on.getUTCMonth() < born.getUTCMonth() || (on.getUTCMonth() === born.getUTCMonth() && on.getUTCDate() < born.getUTCDate())) ? 1 : 0);
const num = x => (x === '' || x == null || isNaN(Number(x)) ? null : Number(x));
const money = (n, cur) => `${cur === 'JPY' ? '' : cur + ' '}${n.toLocaleString('en-US')}${cur === 'JPY' ? '円' : ''}`;

export function check(a, status = {}, today = new Date()) {
  const t = new Date(Date.UTC(today.getFullYear(), today.getMonth(), today.getDate()));
  const v = view(a), r = v.route, docs = v.docs, out = [];
  const add = (level, msg, field = null, d = [], code = '', src = null) => out.push({ level, msg, field, docs: d, code, src });
  const usedIn = id => docs.filter(d => BY_ID[id] && BY_ID[id].forms[d]);
  if (!r) { add('error', '留学先の国を選んでください。', 'c_country', [], 'no_route'); return out; }

  // ---- missing and skipped
  for (const f of relevant(a)) {
    if (f.optional) continue;
    if (!isDone(f, a, status)) add('error', `未回答：${f.label}`, f.id, usedIn(f.id), 'missing');
    else if (status[f.id] === 'skipped' && Object.keys(f.forms).length) add('warn', `あとで書く：${f.label}（申請書では空欄にしないでください）`, f.id, usedIn(f.id), 'skipped');
    else if (status[f.id] === 'skipped' && f.context) add('warn', `あとで決める：${f.label}（決めると、計画と書類が変わることがあります）`, f.id, [], 'skipped_plan');
  }

  // ---- formats
  for (const f of relevant(a)) {
    const s = String(a[f.id] ?? '').trim();
    if (!s || status[f.id] === 'skipped') continue;
    const d = usedIn(f.id);
    if (f.type === 'roman' && !/^[\p{Script=Latin}0-9ºª .,'/()&\-]+$/u.test(s)) add('error', `「${f.label}」はローマ字（英字・数字）で書いてください。外国の申請書は日本語の文字を受け付けません。`, f.id, d, 'not_latin');
    if (f.type === 'kana' && !isKana(s)) add('warn', `「${f.label}」はカタカナで入れてください（ローマ字の確認に使います）。`, f.id, [], 'not_kana');
    if (f.type === 'email' && !/^[^@\s]+@[^@\s]+\.[A-Za-z]{2,}$/.test(s)) add('error', 'メールアドレスの形が正しくありません。', f.id, d, 'email');
    if (f.type === 'tel' && !/^\+?[\d\- ()]{9,17}$/.test(s)) add('warn', `「${f.label}」は数字で、9〜15桁ほどのはずです。`, f.id, d, 'tel');
    if (f.type === 'zip_jp' && !/^\d{3}-?\d{4}$/.test(s)) add('error', '日本の郵便番号は7桁です（例：231-0021）。', f.id, d, 'zip_jp');
    if (f.type === 'zip_es' && !/^\d{5}$/.test(s)) add('error', 'スペインの郵便番号は5桁の数字です（例：14003）。', f.id, d, 'zip_es');
    if (f.type === 'nie' && !nieOk(s)) add('error', 'NIE の形か最後の英字が合いません。X・Y・Z＋数字7桁＋英字1字で、最後の英字は番号から決まります。ビザの記載を見直してください。', f.id, d, 'nie');
    if (f.type === 'number' && num(s) == null) add('error', `「${f.label}」は数字で入れてください。`, f.id, [], 'number');
  }

  // ---- the name follows the passport's Hepburn rules
  for (const [part, k, rid] of [['姓', 'surname_kana', 'surname_roman'], ['名', 'given_kana', 'given_roman']]) {
    const kana = a[k], rom = plain(a[rid]).replace(/ /g, '');
    if (!kana || !rom || !isKana(kana)) continue;
    const ok = accepted(kana);
    if (ok.size && !ok.has(rom)) {
      const best = [...ok].sort((x, y) => x.length - y.length)[0];
      if (a.c_passport === 'valid') add('warn', `${part}のローマ字「${rom}」は、「${toKatakana(kana)}」のヘボン式（${best}）と違います。いまのパスポートの表記がこうなら、それに合わせるのが正しいです。違うなら直してください。`, rid, docs.filter(d => d !== 'jp_passport'), 'hepburn', SOURCES.jpPassportForm);
      else add('error', `${part}のローマ字「${rom}」は、パスポートのヘボン式では「${best}」です（長音の OH・OO・OU は申し出れば使えますが、以後変えられません）。`, rid, docs, 'hepburn', SOURCES.jpPassportForm);
    }
  }

  // ---- dates and age
  const born = day(a.birth_date), issue = day(a.pp_issue), expiry = day(a.pp_expiry);
  const start = day(a.course_start), end = day(a.course_end), entry = day(a.entry_date);
  const months = num(a.c_stay_months);
  const stayEnd = end || (entry && months ? addMonths(entry, months) : null);
  if (born) {
    if (born >= t) add('error', '生年月日が今日より後です。', 'birth_date', docs, 'birth_future');
    else {
      const age = ageOn(born, t);
      if (a.c_age === 'adult' && age < 18) add('error', `生年月日からは ${age} 歳です。「18歳以上」と答えていますが、未成年の質問（法定代理人など）が必要です。`, 'c_age', docs, 'age');
      if (a.c_age === 'minor' && age >= 18) add('warn', `生年月日からは ${age} 歳です。「18歳未満」と答えています。`, 'c_age', docs, 'age');
      const { ageMin, ageMax } = r.rules;
      if (ageMax != null && age > ageMax) add('error', `${r.visa}は ${ageMin ?? 18}〜${ageMax} 歳が対象です。生年月日からは ${age} 歳です。`, 'birth_date', docs, 'age_range', ROUTE_SRC(r, 'age'));
      if (ageMin != null && age < ageMin) add('error', `${r.visa}は ${ageMin} 歳以上が対象です。生年月日からは ${age} 歳です。`, 'birth_date', docs, 'age_range', ROUTE_SRC(r, 'age'));
    }
  }
  if (issue && expiry && issue >= expiry) add('error', 'パスポートの発行日が満了日より後になっています。', 'pp_issue', docs, 'pp_dates');
  if (issue && born && issue <= born) add('error', 'パスポートの発行日が生年月日より前です。', 'pp_issue', docs, 'pp_dates');
  if (issue && issue > t) add('error', 'パスポートの発行日が未来の日付です。', 'pp_issue', docs, 'pp_dates');
  if (expiry && a.c_passport === 'valid' && expiry < t) add('error', 'パスポートは期限が切れています。「期限切れ」を選び、パスポートの申請も準備してください。', 'c_passport', docs, 'pp_expired');
  if (start && end && start >= end) add('error', '授業の終わる日が、始まる日より前です。', 'course_end', docs, 'course_dates');
  if (entry && start && entry > start) add('warn', '入国予定日が授業の始まりより後です。', 'entry_date', docs, 'entry_late');
  if (start && end && months) {
    const real = (end - start) / 864e5 / 30.4;
    if (Math.abs(real - months) > 1.5) add('warn', `授業の期間（約${Math.round(real)}か月）と、答えた滞在期間（${months}か月）が合いません。`, 'c_stay_months', docs, 'months');
  }

  // ---- passport validity, by the route's rule
  const pr = r.rules.passport;
  if (a.c_passport !== 'valid' && a.c_need_passport !== 'yes') add('warn', 'いま有効なパスポートがないので、パスポートの申請も準備してください（「計画」の質問で「準備する」）。', 'c_need_passport', [], 'need_passport', SOURCES.jpPassport);
  if (expiry && pr) {
    let need = null, why = '';
    if (pr.rule === 'cover' && stayEnd) { need = stayEnd; why = '滞在期間中ずっと有効'; }
    if (pr.rule === 'plus3m' && stayEnd) { need = addMonths(stayEnd, 3); why = 'ビザの期限の3か月後まで有効'; }
    if (pr.rule === 'plus6m' && stayEnd) { need = addMonths(stayEnd, 6); why = '出国の時点で6か月以上の残り'; }
    if (pr.rule === 'six_at_apply') { need = addMonths(t, 6); why = '申請時に6か月以上の残り'; }
    if (need && expiry < need) add('error', `パスポートの満了日（${jp(expiry)}）では足りません。${r.visa}は「${why}」が条件で、${jp(need)}以降まで必要です。先にパスポートを切り替えてください。`, 'pp_expiry', docs, 'pp_short', pr.src);
    if (pr.maxAgeYears && issue && (t - issue) / 864e5 > pr.maxAgeYears * 365.25) add('error', `発行から${pr.maxAgeYears}年を超えたパスポートは受け付けられません。`, 'pp_issue', docs, 'pp_old', pr.src);
  }

  // ---- money, by the route's rule
  const fr = r.rules.funds, fv = num(a.funds);
  if (fr && fv != null && fv < fr.amount) {
    add('error', `資金が条件に足りません。${fr.per === 'month' ? '月' : ''} ${money(fr.amount, fr.cur)} 以上が必要で、いまは ${money(fv, fr.cur)} です。`, 'funds', docs, 'funds', fr.src);
  }
  if (a.insurance === 'no') add('warn', '滞在全期間をカバーする医療保険の証明は、多くの国で申請や入国の時に求められます。', 'insurance', docs, 'insurance');

  // ---- Spain: visa and TIE rules (Embassy of Spain in Tokyo)
  if (r.id === 'es-study') {
    if (months != null && months <= 3) add('warn', '90日以内の留学には留学ビザは要りません。', 'c_stay_months', docs, 'no_visa_needed', SOURCES.esVisa);
    if (months != null && months > 6) add('info', a.c_age === 'minor' ? '180日を超える滞在なので、健康診断書（アポスティーユとスペイン語訳つき）が必要です。取得に時間がかかるので早めに。' : '180日を超える滞在なので、無犯罪証明書と健康診断書（アポスティーユとスペイン語訳つき）が必要です。取得に時間がかかるので早めに。', null, ['es_visa'], 'certificates', SOURCES.esVisa);
    if (start && (start - t) / 864e5 < 61) add('warn', '留学ビザは、授業が始まる日の2か月前までに申請することになっています。入学日の都合などで例外が認められることもあるので、すぐ大使館に相談してください。', 'course_start', ['es_visa'], 'visa_two_months', 'https://www.inclusion.gob.es/web/migraciones/w/estancia-por-estudios');
    else if (start && (start - t) / 864e5 < 90) add('warn', `留学ビザは授業の2か月前（${jp(addMonths(start, -2))}）までに申請します。予約と書類の準備を急いでください。`, 'course_start', ['es_visa'], 'visa_two_months', 'https://www.inclusion.gob.es/web/migraciones/w/estancia-por-estudios');
    if (entry && (entry - t) / 864e5 < 45) add('warn', '入国まで45日を切っています。審査は申請の翌日から1か月が基本で、延びることもあります。', 'entry_date', ['es_visa'], 'visa_late', SOURCES.esVisa);
    if (docs.includes('es_tie') && entry) add('info', `TIE は入国から1か月以内（予定どおりなら ${jp(addMonths(entry, 1))}ごろまで）に申請します。`, null, ['es_tie'], 'tie_deadline', SOURCES.esVisa);
    if (a.c_age === 'minor') add('info', '未成年なので、親の署名、親の身分証明と親子関係の証明、公証つきの渡航同意書が必要です。', 'guardian_name', ['es_visa'], 'minor_visa', SOURCES.esVisa);
    const z = String(a.es_zip || '').trim(), prov = plain(a.es_province);
    if (/^\d{5}$/.test(z) && prov) {
      const want = PROVINCES[z.slice(0, 2)];
      const got = Object.keys(PROVINCES).find(c => PROVINCES[c] === prov) || ALIAS[prov];
      if (!want) add('error', `郵便番号 ${z} の最初の2桁はスペインの県番号（01〜52）にありません。`, 'es_zip', docs, 'zip_province');
      else if (got && got !== z.slice(0, 2)) add('error', `郵便番号 ${z} は ${want} 県のものですが、県は ${prov} になっています。`, 'es_province', docs, 'zip_province');
      else if (!got) add('warn', `県名「${prov}」が見つかりません。郵便番号からは ${want} 県です。`, 'es_province', docs, 'province_unknown');
    }
  }

  // a "yes" that the form wants details for, which Sello does not ask: the student writes them in by hand
  const byHand = [
    ['multi_nat', 'kr_visa', '「1.9 ほかの国籍」の欄に、国名', SOURCES.krForm],
    ['kr_visited', 'kr_visa', '韓国へ行った表に、回数・目的・期間', SOURCES.krForm],
    ['abroad_5y', 'kr_visa', '外国へ行った表に、国・目的・期間', SOURCES.krForm],
    ['kr_family', 'kr_visa', '韓国にいる家族の表に、氏名・関係など', SOURCES.krForm],
    ['kr_with_family', 'kr_visa', '一緒に行く家族の表に、氏名・関係など', SOURCES.krForm],
    ['children', 'kr_visa', '子どもの欄に、人数', SOURCES.krForm],
    ['children', 'ph_visa', '子どもの欄に、氏名と年齢', SOURCES.phEmb],
    ['ph_visited', 'ph_visa', 'フィリピンへ行った欄に、回数・日付・目的', SOURCES.phEmb],
    ['ph_refused', 'ph_visa', '断られた・送還された欄に、事情', SOURCES.phEmb],
    ['decl_crime', 'hu_visa', '有罪判決の欄に、国・時期・内容', SOURCES.huApp],
    ['schengen_permit', 'hu_visa', 'ほかのシェンゲン国の滞在許可の欄に、種類・番号・期限', SOURCES.huApp],
  ];
  if (docs.includes('hu_consent') && !String(a.guardian2_name || '').trim()) add('info', '親権者が1人のときは、親権者が分かる戸籍謄本と、その英訳も出します。', 'guardian2_name', ['hu_consent'], 'one_guardian', SOURCES.huApp);
  for (const [id, doc, where, src] of byHand)
    if (a[id] === 'yes' && docs.includes(doc)) add('info', `申請書の${where}を手で書き足してください。`, id, [doc], `hand_${id}`, src);

  if (docs.includes('jp_passport')) {
    if (a.pp_penalty === 'yes') add('warn', '「刑罰等関係」に「はい」がある場合、申請前に窓口へ相談してください。', 'pp_penalty', ['jp_passport'], 'penalty', SOURCES.jpPassportForm);
    if (a.pp_unreceived === 'yes') add('info', '過去に受け取らなかったことがあると、手数料が高くなることがあります。', 'pp_unreceived', ['jp_passport'], 'unreceived', SOURCES.jpPassportForm);
  }

  const order = { error: 0, warn: 1, info: 2 };
  return out.sort((x, y) => order[x.level] - order[y.level]);
}
const ROUTE_SRC = (r, kind) => {
  const n = (r.needs || []).find(([t]) => /歳/.test(t)) || (r.steps || []).find(([t]) => /歳/.test(t));
  return n ? n[1] : null;
};
export { iso };

// The same format rules, for one answer as it is given in a question card (before 次へ).
// hard: the answer cannot be right (it stops 次へ). soft: it is probably wrong; 次へ again keeps it
// (a name registered in hiragana in the koseki is right as typed).
const KANA_ONLY = /^[\p{Script=Hiragana}\p{Script=Katakana}ー・\s]+$/u;
export function formatProblem(f, value) {
  const s = String(value ?? '').trim();
  if (!s || typeof value !== 'string') return null;
  if (/_kanji$/.test(f.id)) {
    if (/[A-Za-zＡ-Ｚａ-ｚ0-9０-９]/.test(s)) return { hard: true, msg: '漢字で入れてください（戸籍どおり）' };
    if (KANA_ONLY.test(s)) return { hard: false, msg: '漢字で入れてください（戸籍どおり）。戸籍の名前がひらがな・カタカナなら、このまま「次へ」で進めます' };
  }
  if (f.type === 'kana' && !isKana(s)) return { hard: true, msg: 'カタカナで入れてください' };
  if (f.type === 'roman' && !/^[\p{Script=Latin}0-9ºª .,'/()&\-]+$/u.test(s)) return { hard: true, msg: 'ローマ字（英字）で入れてください' };
  if (f.type === 'email' && !/^[^@\s]+@[^@\s]+\.[A-Za-z]{2,}$/.test(s)) return { hard: true, msg: 'メールアドレスの形が正しくありません' };
  if (f.type === 'zip_jp' && !/^\d{3}-?\d{4}$/.test(s)) return { hard: true, msg: '郵便番号は7桁の数字です（例：231-0021）' };
  if (f.type === 'number' && num(s) == null) return { hard: true, msg: '数字で入れてください' };
  return null;
}
