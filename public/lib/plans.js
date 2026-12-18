// Everything a trip needs, before any form is filled: goals → the documents each goal needs → how to get each one.
//
//   goal      what you finally hold (a passport, a visa, a residence card), where and when you apply, how you book
//   item      one document for that goal: why it is needed, where it comes from, the steps (and booking) to get it,
//             what has to happen to it afterwards (apostille, sworn translation), and whether Sello fills it in
//   process   a step shared by several documents (apostille of a public or a private document, sworn translation)
//
// The same rule as catalog.js: every line carries an official source, and test/sello.test.js checks the domains.
// Spain (study) first. Checked in November 2026.
import { SOURCES as S, DOCS, routeOf } from './catalog.js';
import { MORE_PLANS } from './plans_more.js';

export const SRC = {
  ...S,
  hoja1: 'https://www.inclusion.gob.es/web/migraciones/w/estancia-por-estudios',
  stij: 'https://www.exteriores.gob.es/es/ServiciosAlCiudadano/Paginas/Buscador-STIJ.aspx',
  legalTrad: 'https://www.inclusion.gob.es/en/web/migraciones/w/61.-legalizacion-y-traduccion-de-documentos-para-la-tramitacion-de-procedimientos-en-materia-de-extranjeria-e-inmigracion',
  esCita: 'https://www.exteriores.gob.es/Embajadas/tokio/ja/Comunicacion/Noticias/Paginas/Articulos/20240708_NOT03.aspx',
  esOsaka: 'https://www.exteriores.gob.es/Embajadas/tokio/ja/Embajada/Paginas/Consulado-Osaka.aspx',
  esApost: 'https://www.exteriores.gob.es/Embajadas/tokio/ja/ServiciosConsulares/Paginas/Consular/Legalizacion-y-Apostilla-de-La-Haya.aspx',
  icp: 'https://icp.administracionelectronica.gob.es/icpplus/index.html',
  tasa012: 'https://sede.policia.gob.es/Tasa790_012/ImpresoRellenar',
  mofaApost: 'https://www.mofa.go.jp/mofaj/toko/page22_000548.html',
  mofaWhich: 'https://www.mofa.go.jp/mofaj/toko/page22_000549.html',
  mofaHow: 'https://www.mofa.go.jp/mofaj/toko/page22_000607.html',
  keishicho: 'https://www.keishicho.metro.tokyo.lg.jp/tetsuzuki/toko.html',
  osakaPolice: 'https://www.police.pref.osaka.lg.jp/tetsuduki/hanzaikeireki/index.html',
  koseki: 'https://www.moj.go.jp/MINJI/minji04_00082.html',
  conbini: 'https://www.lg-waps.go.jp/',
  jpDownload: 'https://www.mofa.go.jp/mofaj/toko/passport/download/top.html',
  huVisa: 'https://tokio.mfa.gov.hu/ja/ryugaku-visa',
  huApp: 'https://tokio.mfa.gov.hu/ja/ryugaku%20application',
  huBook: 'https://konzinfobooking.mfa.gov.hu/home',
  huEu: 'https://home-affairs.ec.europa.eu/policies/migration-and-asylum/eu-immigration-portal/student-hungary_en',
  huMofa: 'https://www.anzen.mofa.go.jp/info/pcsafetymeasure_168.html',
  rrnet: 'https://www.ezairyu.mofa.go.jp/RRnet/index.html',
  tabireg: 'https://www.ezairyu.mofa.go.jp/tabireg/index.html',
  anzen: 'https://www.anzen.mofa.go.jp/',
  zaigai: 'https://www.mofa.go.jp/mofaj/toko/senkyo/flow.html',
  mynaAbroad: 'https://www.digital.go.jp/news/e376e049-4756-46b6-807f-ec02fd62a0a3',
  mynaFaq: 'https://www.digital.go.jp/policies/mynumber_faq_03',
  osakaTenshutsu: 'https://www.city.osaka.lg.jp/shimin/page/0000369823.html',
  nenkinAbroad: 'https://www.nenkin.go.jp/service/kokunen/kanyu/20140627-02.html',
  nenkinStudent: 'https://www.nenkin.go.jp/service/kokunen/menjo/20150514.html',
  fuyouAbroad: 'https://www.nenkin.go.jp/service/kounen/tekiyo/hihokensha1/kyojuyoken.html',
  nuGuide: 'https://www.nihon-u.ac.jp/assets/202604148236591.pdf',
};

// ---------------------------------------------------------------- shared steps
export const PROCESSES = {
  apostille_public: {
    name: 'アポスティーユ（公文書）', short: 'アポスティーユ',
    what: [['日本の役所・警察などが出した公文書に、外務省が付ける証明。スペインはハーグ条約の締約国なので、これがあれば大使館の領事認証は要らない', SRC.esApost]],
    steps: [
      ['外務省（東京の本省か大阪分室）に、郵送か窓口で申請する。東京の窓口は2026年10月5日から予約制で、受け取りは郵送だけ（追跡できる返信用封筒を持って行く）', SRC.mofaHow],
      ['証明できるのは、発行日から3か月以内の原本だけ（コピーは不可）', SRC.mofaWhich],
    ],
  },
  apostille_private: {
    name: '公証＋アポスティーユ（私文書）', short: '公証→アポスティーユ',
    what: [['私立病院・大学病院や銀行が出した書類は私文書で、外務省は直接証明できない（国公立病院・赤十字病院の健康診断書は直接アポスティーユを受けられる）。公証役場で公証人の認証を受け、法務局長の押印証明を付けてから、外務省のアポスティーユを受ける', SRC.mofaWhich]],
    steps: [
      ['公証役場で公証人の認証を受ける（本人確認書類を持って行く）', SRC.mofaWhich],
      ['北海道（札幌法務局の管区）・宮城・東京・神奈川・静岡・愛知・大阪・福岡の公証役場では、法務局と外務省の証明まで一度に付けられる（ワンストップ）。それ以外の地域は法務局→外務省の順に申請', SRC.mofaHow],
    ],
  },
  translation: {
    name: 'スペイン語訳（宣誓翻訳）', short: 'スペイン語訳',
    what: [['日本の書類は、スペイン政府が認めた宣誓翻訳者（traductor jurado）がスペイン語に訳したものを付ける', SRC.hoja1]],
    steps: [['翻訳者はスペイン外務省の検索ページで探せる（言語：japonés）', SRC.stij]],
  },
};

// ---------------------------------------------------------------- Spain, study
const ES_STUDY = {
  route: 'es-study',
  goals: [
    {
      id: 'jp_passport', name: 'パスポート', short: '都道府県の窓口で。いちばん先に', when: a => a.c_need_passport === 'yes', phase: '出発の前（最初に）',
      first: ['書類（新規なら戸籍謄本と写真）をそろえ、住民登録のある都道府県のパスポート窓口に出す', SRC.jpPassport],
      video: { src: '/videos/jp-passport.mp4', title: '解説動画：ダウンロード申請書の作り方（約2分5秒）' },
      where: [['住民登録のある都道府県のパスポート窓口。マイナポータルの電子申請もある', SRC.jpPassport]],
      notes: [['犯罪経歴証明書にはパスポート番号が載るので、パスポートの切替は先に済ませる', SRC.osakaPolice]],
      items: [
        { id: 'jp_form', name: '一般旅券発給申請書', doc: 'jp_passport', need: [['18歳以上は10年用、18歳未満は5年用（2026年7月1日の申請から）', SRC.jpPassportForm]],
          get: [['窓口でもらうか、外務省のサイトで入力してダウンロードする（ダウンロード申請書）。Sello の記入シートを見ながら書ける', SRC.jpDownload]] },
        { id: 'koseki', name: '戸籍謄本', need: [['新規の申請に必要（発行6か月以内）。切替は戸籍の身分事項が変わったときだけ', SRC.jpPass5]],
          get: [['本籍地の市区町村、または広域交付で最寄りの市区町村の窓口。本人が顔写真つきの身分証明書を持って行く（郵送・代理は不可）', SRC.koseki]] },
        { id: 'jp_photo', name: 'パスポート用写真', get: [['駅や店の証明写真機で「パスポート」のサイズ（縦45×横35mm）を選んで撮る。写真店でも撮ってもらえる', SRC.jpPassportForm]], need: [['加工・修正した写真は使えない', SRC.jpPassportForm], ['規格（6か月以内に撮影、無地の背景、顔の大きさなど）は、外務省の「パスポート申請用写真の規格」', SRC.jpPassportForm]] },
        { id: 'jp_id', name: '本人確認書類', need: [['切替のときは持っているパスポートを出す', SRC.jpPassport]], get: [['新規なら、マイナンバーカードか運転免許証など顔写真つきの身分証明書を1点持って行く。切替なら今のパスポートを持って行く', SRC.jpPassport]] },
      ],
    },
    {
      id: 'es_visa', name: '留学ビザ', short: '授業の2か月前までに、大使館で本人が（予約制）', phase: '出発の前',
      first: ['東京の大使館にメールで予約する（下の「予約メールを作る」で文面ができる）', SRC.esCita],
      where: [['在日スペイン大使館（東京）の領事部に、本人か代理人が出す。大阪は名誉領事館で、ビザの申請は受け付けない', SRC.esOsaka]],
      deadline: [['授業が始まる日の2か月前までに申請する', SRC.hoja1], ['審査は申請の翌日から1か月が基本。ビザは通知から2か月以内に受け取る', SRC.hoja1]],
      booking: [
        ['東京の大使館は予約制。氏名、パスポート番号、手続き（visado nacional）、希望の曜日を書いて emb.tokio.sc@maec.es にメールする', SRC.esCita],
        ['予約は手続きごと・人数分。ビザの受け取りは月・火・木の 9:00〜9:30', SRC.esCita],
      ],
      items: [
        { id: 'es_form', name: 'ビザ申請書', doc: 'es_visa', need: [['全項目を書いて署名する。未成年は親が署名', SRC.esVisa]],
          get: [['Sello が公式の様式（PDF）に直接書き込む。印刷して署名する', SRC.esVisa]] },
        { id: 'es_photo', name: '写真', need: [['最近の、パスポートサイズのカラー写真。明るい背景・正面・顔を隠さない', SRC.esVisa]], get: [['証明写真機で「パスポート」のサイズを選んで撮る', SRC.esVisa]] },
        { id: 'es_passport', name: 'パスポート', need: [
          ['原本と、顔写真ページのコピー。滞在期間中有効で、空白ページが2つ以上。発行から10年を超えたものは不可', SRC.esVisa], ['有効期間は1年以上', SRC.hoja1]], get: [['原本を持って行く。顔写真のページはコンビニなどでコピーしておく', SRC.hoja1]] },
        { id: 'es_admission', name: '入学許可', need: [['受け入れ校の入学許可の原本とコピー。登録料・授業料を払ったことの証明も', SRC.hoja1]], get: [['受け入れ校から届いた入学許可の原本をコピーする。登録料・授業料を払ったなら、その振込の控えも', SRC.hoja1]],
          get: [['受け入れ校（スペインの大学など）が出す', SRC.esVisa]] },
        { id: 'es_funds', name: '残高証明書（滞在費の証明）', need: [['滞在中、毎月 IPREM の100%以上。滞在全期間の住まい代を前払いしていれば、その分は差し引ける', SRC.hoja1], ['IPREM の月額は600ユーロ（SEPE の表）', SRC.iprem]],
          get: [['銀行の窓口で残高証明書を出してもらう。自分の口座か、費用を出してくれる家族の口座のもの', SRC.esVisa], ['ほかの形でもよい：公式ページは書類の種類を決めていない。奨学金なら、金額と期間が分かる支給の証明も使える', SRC.esVisa], ['日本の書類なので、アポスティーユとスペイン語訳を付ける（下の「そのあと」）', SRC.esVisa]], after: ['apostille_private', 'translation'] },
        { id: 'es_insurance', name: '医療保険の証明', need: [['スペインで営業を認められた保険会社の保険で、スペインの公的医療と同じ範囲を補償するもの', SRC.hoja1]], get: [['条件に合う保険に入り、保険会社に加入の証明書を出してもらう', SRC.hoja1]] },
        { id: 'es_criminal', name: '無犯罪証明書', police: true, when: a => Number(a.c_stay_months) > 6 && a.c_age !== 'minor',
          need: [['180日を超える滞在の成人は、過去5年に住んだ国の証明書（日本では「犯罪経歴証明書」）', SRC.esVisa]],
          get: [
            ['住民登録のある都道府県の警察で申請する。指紋を取るので本人が行く。提出先によってはすぐ受理できないので、事前に電話で確認（東京は警視庁）', SRC.keishicho],
            ['証明書にパスポート番号が載る。パスポートを切り替えると使えなくなることがある', SRC.osakaPolice],
          ], booking: [['事前に電話で問い合わせる（警視庁の案内）。ほかの道府県は各警察のページ', SRC.keishicho]],
          after: ['apostille_public', 'translation'] },
        { id: 'es_medical', name: '健康診断書', when: a => Number(a.c_stay_months) > 6,
          need: [['180日を超える滞在は、国際保健規則（2005）の重大な疾病がないことを証明する医師の診断書', SRC.esVisa]],
          get: [['病院で書いてもらう。病院の書類は私文書なので、公証役場の認証を経てアポスティーユを付ける', SRC.mofaWhich]], after: ['apostille_private', 'translation'] },
        { id: 'es_residence', name: '住民票（住所の証明）', need: [['大使館（総領事館）の管轄区域に住んでいるか、通学していることの証明', SRC.esVisa]],
          get: [['住民票は市区町村の窓口、またはマイナンバーカードでコンビニ交付', SRC.conbini]] },
        { id: 'es_fee', name: '申請料', need: [['80ユーロ相当', SRC.esVisa]], get: [] },
        { id: 'es_minor', name: '親の同意書', when: a => a.c_age === 'minor',
          need: [['公証つきの親の同意書（スペインでの責任者を記載）、親の身分証明、親子関係の証明', SRC.esVisa]], get: [['親が同意書を作り、公証役場で公証を受ける。親の身分証明書のコピーと、親子関係が分かる戸籍謄本もそろえる', SRC.esVisa]], after: ['apostille_public', 'translation'] },
      ],
    },
    {
      id: 'es_tie', name: '外国人カード（TIE）', short: '入国から1か月以内に、住む県の警察で（予約制）', video: { src: '/videos/es-tie.mp4', title: '解説動画：TIE の予約と、手数料の払込書（約2分20秒）' }, when: a => !(Number(a.c_stay_months) > 0 && Number(a.c_stay_months) <= 6), phase: 'スペインに着いてから',
      first: ['スペインに着いたら、警察の予約サイト（Cita previa Extranjería）で TIE の予約を取る', SRC.icp],
      where: [['住む地域の外国人事務所（Oficina de Extranjería）または警察署に、本人が出す', S.esTie]],
      deadline: [['入国から1か月以内に申請する', SRC.hoja1]],
      booking: [
        ['オンラインの予約（Cita previa Extranjería）で、県（provincia）→ 事務所 → 手続き「POLICÍA-TOMA DE HUELLAS (EXPEDICIÓN DE TARJETA) INICIAL…」の順に選ぶ', SRC.icp],
        ['Cl@ve（スペインの電子ID）がなければ「Presentación sin Cl@ve」から。NIE・氏名・国籍は、割り当てられたものと完全に同じに書く（違うと受け付けられない）', SRC.icp],
        ['予約は1人に1つ。家族でも1つの予約にまとめられない', SRC.icp]],
      items: [
        { id: 'tie_form', name: '申請書 EX-17', doc: 'es_tie', need: [['TIE の申請書は EX-17', S.esTie]], get: [['Sello で答えると、公式の EX-17 に書き込んだ PDF ができる。印刷して日付と署名を手書きする', S.esTie]] },
        { id: 'tie_fee', name: '手数料の払込書（790-012）', need: [['手数料を払ったことの証明が要る', S.esTie],
          ['全体を印刷したもの（下の「Ejemplar para la Administración」の部分まで）。1枚ごとに番号があるので、コピーは使えない', SRC.icp]],
          get: [['警察のサイトで払込書（Modelo 790 código 012）を作って印刷する。初めての TIE は「TIE que documenta la primera concesión…」（2026年は16.08ユーロ）', SRC.tasa012], ['銀行・貯蓄銀行・信用組合で払う。口座がなくても払える', S.esTie]] },
        { id: 'tie_cita', name: '予約の控え', need: [['予約した控えを持って行く', SRC.icp]], get: [['予約サイトで予約すると出る控えを印刷する', SRC.icp]] },
        { id: 'tie_passport', name: 'パスポート（原本）', need: [['有効な原本。発行から10年以内のもの', SRC.icp]], get: [['ビザの付いたパスポートの原本を持って行く', SRC.icp]] },
        { id: 'tie_photo', name: '写真（32×26mm）', need: [['最近のカラー写真、32×26mm、白い無地の背景、正面、帽子・色の濃いメガネなし、写真用紙', SRC.icp]], get: [['証明写真機で撮り、32×26mm に切る（日本のパスポート用より小さい）', SRC.icp]] },
        { id: 'tie_padron', name: '住民登録の証明', need: [['住所を変えた場合は、3か月以内に出された住民登録の証明（原本とコピー）', SRC.icp]], get: [['住んでいる市役所（Ayuntamiento）で住民登録（empadronamiento）をして、証明書をもらう', SRC.icp]] },
      ],
    },
  ],
};

// ---------------------------------------------------------------- Hungary, study
const HU_STUDY = {
  route: 'hu-study',
  goals: [
    {
      id: 'hu_visa', name: '長期ビザ（D）', short: '出発の3か月前〜5週間前に、大使館で本人が（予約制）', phase: '出発の前',
      first: ['大使館の予約サイト（Konzinfo Booking）で、申請の日を予約する', SRC.huVisa],
      video: { src: '/videos/hu-booking.mp4', title: '解説動画：大使館の予約（Konzinfo Booking）' },
      where: [['90日を超える留学は長期ビザが必要。駐日ハンガリー大使館の窓口で申請する', SRC.huVisa]],
      deadline: [['出発の3か月前から5週間前まで（できれば2か月前まで）', SRC.huVisa], ['5週間を切ったら、ハンガリーで直接滞在許可を申請する', SRC.huVisa]],
      booking: [['大使館の予約サイト（Konzinfo Booking）で予約する。5〜8月は混むので早めに', SRC.huVisa],
        ['予約の確認・変更・取消の方法は、予約サイト（Konzinfo Booking）の案内で確かめる', SRC.huBook]],
      notes: [['日本語だけの書類には英訳を付ける（自分で訳してよい）', SRC.huVisa], ['日本国籍は申請料がかからない（かかるのは日本国籍以外）', SRC.huVisa],
        ['外務省も、90日を超える滞在は入国前に D ビザを取るよう強く勧めている', SRC.huMofa]],
      items: [
        { id: 'hu_form', name: '申請書と付属書 9.13', doc: 'hu_visa', need: [['署名はパスポートと同じに。手書きでも入力でもよい', SRC.huVisa], ['申請書と、留学用の付属書（Appendix 9.13）の2つ', SRC.huApp]],
          get: [['Sello で答えると、大使館の様式に書き込んだ PDF ができる。印刷して日付と署名を手書きする', SRC.huApp]] },
        { id: 'hu_passport', name: 'パスポート（原本）', need: [['残りの有効期間は、滞在期間＋6か月', SRC.huVisa]], get: [['原本を持って行く。残りの期間が足りなければ、先にパスポートを切り替える', SRC.huVisa]] },
        { id: 'hu_photo', name: '写真（3.5×4.5cm）', need: [['カラー、背景なし、6か月以内に撮ったもの1枚', SRC.huVisa]], get: [['証明写真機で、3.5×4.5cm（日本のパスポート用と同じ）を選んで撮る', SRC.huVisa]] },
        { id: 'hu_admission', name: '入学許可・推薦状', need: [['受け入れ校の入学許可証（または在学証明書）', SRC.huVisa], ['交換留学は、日本の大学の推薦状も', SRC.huVisa]], get: [['受け入れ校の入学許可証を用意する。交換留学なら、日大の留学の担当窓口に推薦状を頼む', SRC.huVisa]] },
        { id: 'hu_housing', name: '滞在先の証明', need: [['寮の入寮証明（具体的な住所つき）、賃貸契約書と所有者の登記書類など', SRC.huVisa]], get: [['寮なら、住所入りの入寮証明を寮に出してもらう。部屋を借りるなら、賃貸契約書と所有者の登記書類をもらう', SRC.huVisa]] },
        { id: 'hu_funds', name: '費用の証明', need: [['銀行残高証明書（英文か英訳つき。円建てでよい）、または奨学金の合格通知', SRC.huVisa],
          ['保護者名義の口座なら、名義人の英文の保証レターとパスポートのコピー', SRC.huVisa]], get: [['銀行の窓口で英文の残高証明書を出してもらう（円建てでよい）。奨学金なら合格通知を使う', SRC.huVisa]] },
        { id: 'hu_tuition', name: '授業料の送金控え（払っていれば）', need: [['すでに振り込んでいれば、その控え', SRC.huVisa]], get: [['振り込んだときの控え（送金の明細）を印刷する', SRC.huVisa]] },
        { id: 'hu_insurance', name: '海外旅行保険の証明', need: [['保険の期間は滞在期間と同じに（1年を超えるなら1年でよい）。短いと滞在許可も短くなる', SRC.huVisa]], get: [['海外旅行保険に滞在期間と同じ長さで入り、英文の付保証明をもらう', SRC.huVisa]] },
        { id: 'hu_return', name: 'レターパックプラス', need: [['ビザを郵送で受け取るときだけ（宛先を書いたもの）', SRC.huVisa]], get: [['郵便局でレターパックプラスを買い、自分の住所を書いて持って行く', SRC.huVisa]] },
        { id: 'hu_guarantee', name: '保証レター（英文）', doc: 'hu_guarantee', when: a => a.c_parent_account === 'parent',
          need: [['口座の名義が保護者なら、名義人が保証する英文のレターと、名義人のパスポートのコピー', SRC.huVisa], ['決まった様式はない。署名はパスポートと同じに', SRC.huVisa]],
          get: [['Sello で答えると、英文のレターができる。印刷して名義人が日付と署名を書く', SRC.huVisa]] },
        { id: 'hu_minor', name: '親の渡航同意書（英文）', doc: 'hu_consent', when: a => a.c_age === 'minor',
          need: [['18歳未満は両親（または親権者）の渡航同意書と、申請時の親の同伴', SRC.huVisa],
            ['両親の同意書が取れないとき（離婚・死別など）は、親権者が分かる戸籍謄本の原本と英訳（自分で訳してよい）', SRC.huVisa]],
          get: [['Sello で答えると、英文の同意書ができる。印刷して親が日付と署名を書く', SRC.huVisa]] },
      ],
    },
    {
      id: 'hu_rp', name: '滞在許可', short: '入国後30日以内に、移民局で（ビザだけでは長く住めない）', phase: 'ハンガリーに着いてから',
      first: ['着いたら、オンラインの Enter Hungary で申請する', SRC.huEu],
      video: { src: '/videos/hu-enter.mp4', title: '解説動画：着いてからの滞在許可の申請（約1分40秒）' },
      where: [['オンラインの Enter Hungary、または住む地域の外国人警察（NDGAP）の地方局', SRC.huEu]],
      deadline: [['入国後30日以内に、ビザを滞在許可証に切り替える', SRC.huVisa]],
      notes: [['大使館で D ビザを取った人は、申請済みの滞在許可を受け取る手続き。ビザなしで入国してハンガリーで申請するときの手数料は Enter Hungary で 24,000 フォリント、窓口で 39,000 フォリント', SRC.huEu]],
      items: [
        { id: 'hurp_purpose', name: '在学の証明', need: [['入学許可など、留学が目的であることの証明', SRC.huEu]], get: [['受け入れ校から在学証明（または入学許可）をもらう', SRC.huEu]] },
        { id: 'hurp_lang', name: '語学力の証明', need: [['授業を受けるのに必要な語学力の証明（語学の公式証明など）', SRC.huEu]], get: [['持っている語学試験の証明書（IELTS・TOEFL など）を用意する', SRC.huEu]] },
        { id: 'hurp_passport', name: 'パスポート', need: [['滞在期間中ずっと有効なもの', SRC.huEu]], get: [['パスポートの原本を用意する', SRC.huEu]] },
        { id: 'hurp_housing', name: '住まいの証明', need: [['住む所があることの証明', SRC.huEu]], get: [['寮の入寮証明か、部屋の賃貸契約書を用意する', SRC.huEu]] },
        { id: 'hurp_insurance', name: '医療保険', need: [['医療保険があることの証明', SRC.huEu]], get: [['医療保険の英文の証明書を用意する', SRC.huEu]] },
        { id: 'hurp_funds', name: '費用の証明', need: [['滞在と帰国の費用をまかなえることの証明', SRC.huEu]], get: [['銀行の英文の残高証明書を用意する', SRC.huEu]] },
      ],
    },
  ],
};


// Japan's side, for every country: what to file or decide in Japan before leaving (MOFA, the city office, pensions).
const months = a => Number(a.c_stay_months) || 0;
const JP_LEAVE = {
  id: 'jp_leave', name: '日本での届けと手続き', short: '在留届・住民票・年金・保険。出発の前に', phase: '出発の前', japan: true,
  first: a => months(a) >= 3 ? ['在留届をオンライン（ORRネット）で出し、市区町村の窓口で転出届と年金の手続きをする', SRC.rrnet] : ['たびレジに登録する', SRC.tabireg],
  where: [['届けは外務省（オンライン）と、住んでいる市区町村の窓口', SRC.zaigai]],
  notes: [['大学の留学の手続き（募集要項・誓約書・保険の加入）は、大学の案内に従う', SRC.nuGuide],
    ['行き先の危険レベルと安全情報は、外務省の海外安全ホームページで確かめる', SRC.anzen]],
  items: [
    { id: 'jp_zairyu', name: '在留届', when: a => months(a) >= 3,
      need: [['海外に3か月以上住む日本人は、在留届を出すことになっている（旅券法16条）。事件や災害のときの安否確認に使われる', SRC.rrnet]],
      get: [['オンライン（ORRネット）で出す。現地に着く90日前から出せて、現地の住所が決まっていなくてもよい', SRC.rrnet]] },
    { id: 'jp_tabireg', name: 'たびレジ', when: a => months(a) < 3,
      need: [['登録すると、旅先の大使館・総領事館から安全情報や緊急時の連絡が届く。家族のメールも登録できる', SRC.tabireg]], get: [] },
    { id: 'jp_tenshutsu', name: '海外への転出届（住民票）', when: a => months(a) >= 3,
      need: [['1年以上海外に住むなら、市区町村の窓口に転出届を出す（大阪市の案内。基準は市区町村の案内で同じかを見る）。出せるのは転出が決まってから出発の日まで', SRC.osakaTenshutsu],
        ['持ち物：本人確認書類、マイナンバーカード（または通知カード）、国民健康保険の資格確認書（ある人だけ）', SRC.osakaTenshutsu]],
      get: [['転出届を出すなら、同じときに在外選挙の登録（出国時申請）ができる。18歳以上で、その住所に3か月以上住んでいる人', SRC.zaigai],
        ['マイナンバーカードは海外でも使い続けられる（2024年5月27日から）。転出届と一緒にカードを窓口に出し、続けて使う手続きをする', SRC.mynaFaq]] },
    { id: 'jp_nenkin', name: '国民年金', when: a => months(a) >= 3,
      need: [['海外に住む間は加入の義務がなくなるが、日本国籍なら任意加入できる。これから転出するなら市区町村の窓口で申し出る', SRC.nenkinAbroad],
        ['任意加入すると、学生納付特例や免除は申請できない', SRC.nenkinAbroad]],
      get: [['転出しないで学生納付特例を使うときは、申請期間に海外への転出・転入があれば、申請書の備考欄に国名と日付を書く', SRC.nenkinStudent]] },
    { id: 'jp_fuyou', name: '健康保険の扶養', when: a => months(a) >= 3,
      need: [['親の健康保険の扶養に入っている学生は、留学中も「海外特例」で扶養に残れる。親の勤め先を通して届け出る', SRC.fuyouAbroad]],
      get: [['届けには、ビザ・学生証・在学証明書・入学証明書などの写しを付ける', SRC.fuyouAbroad]] },
  ],
};

export const PLANS = { ...MORE_PLANS, 'es-study': ES_STUDY, 'hu-study': HU_STUDY };
export const planFor = a => PLANS[`${a.c_country}-study`] || null;

// ---------------------------------------------------------------- dates: each step's deadline, from the user's own dates
const day = v => (/^\d{4}-\d{2}-\d{2}$/.test(String(v || '')) ? new Date(`${v}T00:00:00Z`) : null);
const plusMonths = (d, n) => { const x = new Date(d); x.setUTCMonth(x.getUTCMonth() + n); return x; };
const plusDays = (d, n) => new Date(+d + n * 864e5);
// due(a) → { date, why } or null. "why" says which official rule the date comes from.
const DUE = {
  es_visa: a => day(a.course_start) && { date: plusMonths(day(a.course_start), -2), why: '授業の2か月前' },
  es_tie: a => day(a.entry_date) && { date: plusMonths(day(a.entry_date), 1), why: '入国から1か月' },
  hu_visa: a => day(a.entry_date) && { date: plusDays(day(a.entry_date), -35), why: '出発の5週間前' },
  hu_rp: a => day(a.entry_date) && { date: plusDays(day(a.entry_date), 30), why: '入国から30日' },
};
export const dueOf = (g, a) => (DUE[g.id] ? DUE[g.id](a) || null : null);

// What to get, in order. The passport is always first: to apply for (when asked), or the one already held.
// Routes without a written plan get one built from catalog.js (its steps and needs, with their sources).
const PHASE = { form: '出発の前', paper: '出発の前', online: '出発の前', school: '出発の前', after: '着いてから' };
const POINTER = /の(ページ|案内|FAQ)|(ページ|案内)$/;   // a need that only points to a page goes to the notes
const shortName = t => String(t).split(/[：、（(。]/)[0].replace(/は$/, '').slice(0, 24);
export function goalsFor(a) {
  const r = routeOf(a);
  if (!r) return [];
  const p = planFor(a);
  let goals = p ? p.goals.filter(g => (!g.when || g.when(a)) && (g.stayOver == null || months(a) > g.stayOver) && (g.stayUpTo == null || months(a) <= g.stayUpTo)).map(g => ({ ...g, items: g.items.filter(i => (!i.when || i.when(a)) && (i.stayOver == null || months(a) > i.stayOver)) })) : [{
    id: r.id, name: r.visa, short: { form: '申請書を書いて出す', paper: '書類を窓口・郵送で出す', online: 'オンラインで申請', school: '学校を通して手続き', after: '入国してから現地で申請' }[r.method] || '',
    phase: PHASE[r.method] || '出発の前', where: r.steps, generic: true, video: r.video || null, first: r.steps[0],
    items: [
      ...r.docs.map(d => (d === 'sheet'
        ? { id: `${r.id}_sheet`, name: '申請の記入シート', doc: 'sheet', need: [['申請で聞かれる主な項目を、答えから作る（公式の申請書・申請画面に写す）', r.steps[0][1]]], get: [] }
        : { id: `${r.id}_${d}`, name: DOCS[d].name, doc: d, need: [[`公式の様式：${DOCS[d].official}`, r.steps[0][1]]],
          get: [['Sello で答えると、公式の様式に書き込んだ PDF ができる。印刷して日付と署名を手書きする', r.steps[0][1]]] })),
      ...r.needs.filter(([t]) => !POINTER.test(t)).map(([t, u], k) => ({ id: `${r.id}_n${k}`, name: shortName(t), need: [[t, u]], get: [] })),
    ],
    notes: r.needs.filter(([t]) => POINTER.test(t)),
  }];
  const leave = { ...JP_LEAVE, items: JP_LEAVE.items.filter(i => !i.when || i.when(a)) };
  const at = goals.findIndex(g => !/出発の前|いま/.test(g.phase || ''));
  goals.splice(at < 0 ? goals.length : at, 0, leave);
  if (!goals.some(g => g.id === 'jp_passport')) {
    // a new passport to apply for: the same goal as in the Spanish plan (it is not about the destination)
    const apply = a.c_need_passport === 'yes' && ES_STUDY.goals.find(g => g.id === 'jp_passport');
    if (apply) goals.unshift({ ...apply, items: apply.items.filter(i => !i.when || i.when(a)) });
    else goals.unshift({ id: 'jp_passport', name: 'パスポート', held: true, phase: 'いま', short: 'いまのパスポートを使う。有効期限が足りるか確認',
      where: [], items: [], notes: [['足りなければ「計画」でパスポートの申請も準備する', S.jpPassport]] });
  }
  return goals.map(g => (typeof g.first === 'function' ? { ...g, first: g.first(a) } : g));
}
export const allSources = () => {
  const out = [];
  const walk = x => { if (Array.isArray(x)) { if (x.length === 2 && typeof x[0] === 'string' && typeof x[1] === 'string' && /^https?:/.test(x[1])) out.push(x); else x.forEach(walk); } else if (x && typeof x === 'object') Object.values(x).forEach(walk); };
  walk(PLANS); walk(PROCESSES); walk(JP_LEAVE);
  return out;
};
