// Where you go and why → which papers, how to apply, and what the rules are.
//
// Rule for this file: every step and every requirement carries the URL of an official source (a government,
// an embassy or consulate, an immigration authority, or a public agency such as Campus France or OeAD).
// What no official page states is not written here; the route links to the official page instead.
// test/catalog.test.js checks that every source is on an official domain.
// Checked in November 2026. Rules change: the app tells the user to confirm on the linked page.

export const OFFICIAL = [
  'gob.es', 'go.jp', 'state.gov', 'dhs.gov', 'oesterreich.gv.at', 'www.ch.ch', 'finlandabroad.fi', 'dvv.fi', 'uscis.gov', 'ice.gov', 'service-public.gouv.fr', 'tcd.ie', 'ul.ie', 'gesetze-im-internet.de', 'thailand.go.th', 'thaiembassy.org', 'skatteverket.se', 'usembassy.gov','ustraveldocs.com', 'canada.ca', 'gov.uk', 'gov.au', 'ireland.ie',
  'irishimmigration.ie', 'dfa.ie', 'diplo.de', 'auswaertiges-amt.de', 'berlin.de', 'muenchen.de', 'gouv.fr',
  'campusfrance.org', 'oif.gov.hu', 'europa.eu', 'oead.at', 'bmi.gv.at', 'admin.ch', 'migrationsverket.se', 'migri.fi',
  'ica.gov.sg', 'visaforchina.cn', 'immd.gov.hk', 'roc-taiwan.org', 'mofa.go.kr', 'mfa.go.th', 'thaievisa.go.th',
  'philembassy.net', 'immigration.gov.ph', 'mfa.gov.hu', 'nihon-u.ac.jp', 'pref.aichi.jp', 'gov.cn', 'sepe.es', 'lg.jp',
];

const S = {
  esVisa: 'https://www.exteriores.gob.es/Embajadas/tokio/ja/ServiciosConsulares/Paginas/Consular/Visado-de-estudios.aspx',
  iprem: 'https://www.sepe.es/HomeSepe/en/prestaciones-desempleo/Cuantias-anuales.html',
  esTie: 'https://sede.policia.gob.es/portalCiudadano/_es/tramites_extranjeria_tramite_tarjetaestudiantesextranjeros_inicial_renovacion.php',
  esOsaka: 'https://www.exteriores.gob.es/Embajadas/tokio/ja/Embajada/Paginas/Consulado-Osaka.aspx',
  hoja1: 'https://www.inclusion.gob.es/web/migraciones/w/estancia-por-estudios',
  icp: 'https://icp.administracionelectronica.gob.es/icpplus/index.html',
  esCita: 'https://www.exteriores.gob.es/Embajadas/tokio/ja/Comunicacion/Noticias/Paginas/Articulos/20240708_NOT03.aspx',
  usVisa: 'https://travel.state.gov/content/travel/en/us-visas/study/student-visa.html',
  caStudy: 'https://www.canada.ca/en/immigration-refugees-citizenship/services/study-canada/study-permit/apply.html',
  caPal: 'https://www.canada.ca/en/immigration-refugees-citizenship/services/study-canada/study-permit/get-documents/provincial-attestation-letter.html',
  caNoPermit: 'https://www.canada.ca/en/immigration-refugees-citizenship/services/study-canada/study-permit/eligibility/study-without-permit.html',
  ukStudy: 'https://www.gov.uk/student-visa',
  ukMoney: 'https://www.gov.uk/student-visa/money',
  ukDocs: 'https://www.gov.uk/student-visa/documents-you-must-provide',
  ukApply: 'https://www.gov.uk/student-visa/apply',
  ukVisit: 'https://www.gov.uk/standard-visitor/visit-to-study',
  auStudyHA: 'https://immi.homeaffairs.gov.au/check-twice-submit-once-subsite/Pages/applying-student-visa.aspx',
  auStudySA: 'https://www.studyaustralia.gov.au/en/plan-your-move/your-guide-to-visas/student-visa-subclass-500',
  ieIrp: 'https://www.irishimmigration.ie/registering-your-immigration-permission/how-to-register-your-immigration-permission-for-the-first-time/required-documents/',
  deAA: 'https://www.auswaertiges-amt.de/de/service/fragenkatalog-node/08-studentenvisum-606218',
  deMuc: 'https://stadt.muenchen.de/service/info/studenten/1089339/',
  deBerAnm: 'https://service.berlin.de/dienstleistung/120686/',
  deBerTermin: 'https://service.berlin.de/terminvereinbarung/hinweise/',
  deBerAT: 'https://service.berlin.de/dienstleistung/305244/',
  frCampus: 'https://www.japon.campusfrance.org/',
  frEEFwhat: 'https://www.japon.campusfrance.org/ja/qu-est-ce-que-la-procedure-etudes-en-france',
  frEmb: 'https://jp.diplomatie.gouv.fr/ja/demander-un-visa',
  frVisas: 'https://france-visas.gouv.fr/',
  frExchange: 'https://www.japon.campusfrance.org/ja/titulaires-d-une-attestation-d-admission-etudiants-en-mobilite-encadree',
  frEEF: 'https://etudesenfrance.diplomatie.gouv.fr/inscription',
  huOif: 'https://oif.gov.hu/tajekoztato-a-hallgato-tanulo-tartozkodasa',
  huApp: 'https://tokio.mfa.gov.hu/ja/ryugaku%20application',
  huEu: 'https://home-affairs.ec.europa.eu/policies/migration-and-asylum/eu-immigration-portal/student-hungary_en',
  atOead: 'https://oead.at/en/to-austria/entry-and-residence/residence-permit-student-mobility-programme',
  atVisaFree: 'https://oead.at/en/to-austria/entry-and-residence/visa-c-or-visa-d',
  atBmi: 'https://bmi.gv.at/312_EN/33/start.aspx',
  chEda: 'https://www.schweiz-japan.eda.admin.ch/en/do-i-need-a-national-visa',
  seMig: 'https://www.migrationsverket.se/en/you-want-to-apply/study/higher-education/flikar/apply.html',
  seKnow: 'https://www.migrationsverket.se/en/you-want-to-apply/study/higher-education/flikar/important-to-know.html',
  fiMigri: 'https://migri.fi/en/residence-permit-for-studies',
  fiIncome: 'https://migri.fi/en/information-for-students',
  sgIca: 'https://www.ica.gov.sg/information-and-e-services/long-term-visit-and-study/student-s-pass/completion-of-formalities-and-issuance-of-student\'s-pass',
  sgApply: 'https://www.ica.gov.sg/information-and-e-services/long-term-visit-and-study/student-s-pass/student\'s-pass-application-renewal/institutes-of-higher-learning',
  cnCvasc: 'https://pdf.visaforchina.cn/TYO4_EN/qianzhengyewu/jichuzhishi/banliliucheng/552373952811503640.html',
  cnBj: 'https://english.beijing.gov.cn/studyinginbeijing/visaapplications/202306/t20230614_3134241.html',
  hkImmd: 'https://www.immd.gov.hk/eng/services/visas/study.html',
  hkForm: 'https://www.immd.gov.hk/eng/forms/forms/id995a.html',
  twTeco: 'https://www.roc-taiwan.org/jp_ja/post/25157.html',
  twExchange: 'https://www.roc-taiwan.org/jp_ja/post/117330.html',
  twRegular: 'https://www.roc-taiwan.org/jp_ja/post/117303.html',
  krArea: 'https://overseas.mofa.go.kr/jp-ja/wpge/m_20133/contents.do',
  krD2: 'https://overseas.mofa.go.kr/jp-ja/wpge/m_1111/contents.do',
  krKoen: 'https://jp.mofa.go.kr/jp-ja/brd/m_1106/view.do?seq=758605&page=1',
  krEmb: 'https://overseas.mofa.go.kr/jp-ja/brd/m_1106/view.do?seq=758587',
  thEd: 'https://image.mfa.go.th/mfa/0/YLjhuT4Hho/Consular_Service/Visa/9._JP_Non_ED_Visa.pdf',
  thEvisa: 'https://www.thaievisa.go.th/',
  phEmb: 'https://tokyo.philembassy.net/consular-section/services/visa/non-immigrant-visa-requirements/non-immigrant-visa-requirements-for-long-term-regular-academic-programs-9f/',
  phSsp: 'https://immigration.gov.ph/special-study-permit/',
krVisaGuide: 'https://overseas.mofa.go.kr/jp-fukuoka-ja/brd/m_20723/view.do?seq=2&page=1',
    krForm: 'https://overseas.mofa.go.kr/jp-ja/brd/m_1106/view.do?seq=758476&page=1',
  jpPassport: 'https://www.mofa.go.jp/mofaj/toko/passport/index.html',
  jpPass5: 'https://www.mofa.go.jp/mofaj/toko/passport/pass_5.html',
  jpPassportForm: 'https://www.pref.aichi.jp/site/passport/kinyurei.html',
  nuEnglish: 'https://www.nihon-u.ac.jp/international/study_abroad/english/',
  nuKorea: 'https://www.nihon-u.ac.jp/international/study_abroad/korea/',
  nuGerman: 'https://www.nihon-u.ac.jp/international/study_abroad/german/',
  nuFrance: 'https://www.nihon-u.ac.jp/international/study_abroad/france/',
  nuChinese: 'https://www.nihon-u.ac.jp/international/study_abroad/chinese/',
  nuEco: 'https://www.eco.nihon-u.ac.jp/studentlife/global/college_list/',
};
export const SOURCES = S;

export const COUNTRIES = {
  es: 'スペイン', us: 'アメリカ', ca: 'カナダ', uk: 'イギリス', ie: 'アイルランド', au: 'オーストラリア',
  de: 'ドイツ', fr: 'フランス', hu: 'ハンガリー', at: 'オーストリア', ch: 'スイス', se: 'スウェーデン', fi: 'フィンランド',
  sg: 'シンガポール', cn: '中国', hk: '香港', tw: '台湾', kr: '韓国', th: 'タイ', ph: 'フィリピン',
};
// English names, so the country box also finds "spain", "france" ...
export const COUNTRY_EN = { es: 'spain espana', us: 'united states usa america', ca: 'canada', uk: 'united kingdom uk britain england', ie: 'ireland',
  au: 'australia', de: 'germany deutschland', fr: 'france', hu: 'hungary', at: 'austria', ch: 'switzerland', se: 'sweden',
  fi: 'finland', sg: 'singapore', cn: 'china', hk: 'hong kong', tw: 'taiwan', kr: 'korea', th: 'thailand', ph: 'philippines' };
// Sello is for study abroad only (working holidays were removed on 2026-12-09)
export const PURPOSES = { study: '留学' };

// Nihon University partner universities (2026), from the university's and the College of Economics' pages
export const NU = {
  us: [['ワシントン州立大学ほか7校', S.nuEnglish]], ca: [['トロント大学', S.nuEnglish], ['マウントロイヤル大学（経済学部）', S.nuEco]],
  sg: [['ナンヤン理工大学', S.nuEnglish]], hk: [['香港教育大学', S.nuEnglish]], au: [['ニューカッスル大学', S.nuEnglish]],
  ie: [['メイヌース大学', S.nuEnglish]], uk: [['ロンドン大学SOAS', S.nuEnglish]], at: [['クレムス応用科学大学', S.nuEnglish]],
  ch: [['北西スイス応用科学・芸術大学', S.nuEnglish]], se: [['ストックホルム大学', S.nuEnglish]], fi: [['LUT大学', S.nuEnglish]],
  kr: [['慶熙大学校・延世大学校・高麗大学校', S.nuKorea]], de: [['マインツ大学・ベルリン自由大学', S.nuGerman], ['ボーフム大学（経済学部）', S.nuEco]],
  fr: [['アヴィニョン大学', S.nuFrance], ['INSEEC・SKEMA（経済学部）', S.nuEco]], cn: [['北京大学・山東大学・鄭州大学', S.nuChinese], ['対外経済貿易大学（経済学部）', S.nuEco]],
  tw: [['国立台湾大学・国立中興大学・国立政治大学', S.nuChinese]], es: [['コルドバ大学（経済学部）', S.nuEco]],
  hu: [['ブダペスト・コルビヌス大学（経済学部）', S.nuEco]], th: [['タマサート大学（経済学部）', S.nuEco]], ph: [['フィリピン大学ディリマン校（経済学部）', S.nuEco]],
};

// method: form = a PDF form filled here · online = the authority's website · school = the school starts it ·
//         after = enter, then apply in the country
// the day every step of every route was last read again against its official pages (a route may set its own `checked`)
export const CHECKED = '2026-12-18';
const R = (country, purpose, o) => ({ id: `${country}-${purpose}`, country, purpose, docs: [], rules: {}, checked: CHECKED, ...o });

export const ROUTES = [
  // ---------------------------------------------------------------- study
  R('es', 'study', {
    video: { src: '/videos/jp-apostille.mp4', title: '解説動画：外務省のアポスティーユ（約2分5秒）' },
    visa: '留学ビザ（visado de estudios）＋ 6か月超は TIE', method: 'form',
    steps: [
      ['90日を超える留学は、留学ビザが必要。在日スペイン大使館（東京）の領事部に予約して申請する（代理人も可）', S.esVisa],
      ['大阪のスペイン名誉領事館は、ビザの申請を受け付けない', S.esOsaka],
      ['6か月を超える留学では、ビザは90日分。入国から1か月以内に、県の外国人事務所か警察で TIE（外国人カード）を申請する', S.esVisa],
      ['TIE は EX-17 で申請し、手数料は Modelo 790 código 012', S.esTie],
    ],
    needs: [
      ['ビザ申請書（署名）、写真、パスポート（滞在期間中有効・空白2ページ・発行10年以内）', S.esVisa],
      ['受け入れ校の入学許可（原本とコピー）', S.esVisa],
      ['滞在費の証明：月額 IPREM の100%以上（留学期間の月数分）', S.esVisa],
      ['IPREM の月額は600ユーロ（SEPE の表）', S.iprem],
      ['スペインで営業を認められた保険会社の医療保険で、スペインの公的医療と同じリスクを補償するもの', S.esVisa],
      ['180日を超える滞在：健康診断書。成人はさらに無犯罪証明書（どちらもアポスティーユ＋スペイン語訳）', S.esVisa],
      ['学費に使うお金は、滞在費の証明に数えない', S.hoja1],
      ['ビザの受け取りは月・火・木の 9:00〜9:30（東京）', S.esCita],
      ['申請料（80ユーロ相当）', S.esVisa],
    ],
    rules: { passport: { rule: 'cover', maxAgeYears: 10, src: S.esVisa }, funds: { amount: 600, cur: 'EUR', per: 'month', src: S.esVisa }, visaFreeDays: 90 },
    docs: ['es_visa', 'es_tie'],
  }),
  R('us', 'study', {
    video: { src: '/videos/us-f1.mp4', title: '解説動画：DS-160 の入力から面接の予約まで（約2分5秒）' },
    visa: '学生ビザ（F-1 / J-1）', method: 'online',
    steps: [
      ['学校から I-20（F-1）または DS-2019（J-1）を受け取る', S.usVisa],
      ['SEVIS 費（I-901）を払う', S.usVisa],
      ['オンラインの DS-160 を出し、申請料を払って、大使館・領事館の面接を受ける', S.usVisa],
    ],
    needs: [['I-20 または DS-2019、パスポート、DS-160 の確認ページ、SEVIS の支払い証明、資金の証明', S.usVisa]],
    docs: ['sheet'],
  }),
  R('ca', 'study', {
    video: { src: '/videos/ca-study.mp4', title: '解説動画：スタディパーミットのオンライン申請（約1分30秒）' },
    visa: '学生許可（Study permit）', method: 'online',
    steps: [
      ['カナダの指定教育機関（DLI）の入学許可を受けてから申請する', S.caStudy],
      ['カナダ国外からの申請は、オンラインのアカウントで行う（申請・支払い・状況確認）', S.caStudy],
      ['許可が出ると、入国用の eTA またはビザも一緒に出る', S.caStudy],
    ],
    needs: [['入学許可書（Letter of acceptance）と、州の証明書（PAL/TAL）', S.caStudy],
      ['交換留学で、受け入れ校に学費を払わないなら、PAL/TAL は要らない。そのときは交換留学であることの証明を出す', S.caPal],
      ['生体情報（指紋・写真）の登録：CAD 85、求められてから30日以内', S.caStudy],
      ['6か月以内の課程は、多くの場合スタディパーミットが要らない（eTA で入国）', S.caNoPermit]],
    docs: ['sheet'],
  }),
  R('uk', 'study', {
    video: { src: '/videos/uk-student.mp4', title: '解説動画：学生ビザのオンライン申請（約1分35秒）' },
    visa: 'Student visa', method: 'online',
    steps: [
      ['学校から CAS を受け取ってから、gov.uk でオンライン申請する（授業開始の6か月前から）', S.ukDocs],
      ['申請後、ビザ申請センターで本人確認（アプリで済む場合もある）', S.ukApply],
      ['申請料 £558 と、医療の追加料金（IHS）がかかる。結果は国外からならふつう3週間以内', S.ukStudy],
    ],
    needs: [['日本国籍は、ふつう資金証明の提出は要らない（求められたら出す）。基準はロンドン月 £1,570、ほか月 £1,203（最大9か月分、28日間続けて保有）', S.ukMoney],
      ['6か月以内の課程は、学生ビザでなく訪問者（Standard Visitor）として学べる', S.ukVisit]],
    docs: ['sheet'],
  }),
  R('au', 'study', {
    video: { src: '/videos/au-student.mp4', title: '解説動画：サブクラス500を ImmiAccount で申請（約1分15秒）' },
    visa: 'Student visa（subclass 500）', method: 'online',
    steps: [
      ['学校に入学し、CoE（入学確認書）を受け取ってから申請する', S.auStudySA],
      ['ImmiAccount を作り、オンラインで申請する。CoE をアップロードする', S.auStudyHA],
    ],
    needs: [['CoE。18歳未満は、承認された福祉の手配（welfare arrangement）が要る', S.auStudySA],
      ['留学生用の医療保険（OSHC）。免除される場合を除く', S.auStudySA],
      ['英語以外の書類には英訳を付ける', S.auStudyHA]],
    docs: ['sheet'],
  }),
  R('ie', 'study', {
    video: { src: '/videos/ie-study.mp4', title: '解説動画：入国と在留許可（IRP）の登録（約1分46秒）' },
    visa: '入国後の在留登録（IRP）', method: 'after',
    steps: [['90日を超えて滞在するときは、入国後に移民局で登録し、在留許可（IRP）を受ける', S.ieIrp]],
    needs: [['登録に要る書類は移民局のページの一覧', S.ieIrp],
      ['登録料 €300。予約は入国後で、授業が始まってから', S.ieIrp],
      ['資金：8か月を超えるなら €10,000、8か月以下なら月 €833', S.ieIrp],
      ['課程が ILEP（認定課程の一覧）に載っていること。滞在中ずっと有効な民間の医療保険、住所の証明、学費の支払い証明', S.ieIrp]],
    docs: ['sheet'],
  }),
  R('de', 'study', {
    visa: '入国後の滞在許可（Aufenthaltserlaubnis）', method: 'after',
    steps: [
      ['日本国籍は、留学でもビザなしで入国できる', S.deAA],
      ['日本国籍の人は、入国から90日以内に、住む町の外国人局で滞在許可を申請する（ミュンヘン市の例）。大学などの入学許可が要る', S.deMuc],
      ['ベルリンでは、入居から14日以内に区の窓口（Bürgeramt）で住所を登録する。予約制で、手数料はかからない', S.deBerAnm],
      ['ベルリンの予約は「Vorzugstermine」の窓口も誰でも使える。空きは朝早くに増えることが多い', S.deBerTermin],
      ['ベルリンの滞在許可は、オンラインで申請する（手数料は先払い、初めての電子カードは100ユーロ）', S.deBerAT],
      ['ビザなしで入国して91日未満の初めての申請なら、結果が出るまで滞在でき、勉強も始められる（働くのはまだ不可）', S.deBerAT],
    ],
    needs: [['要る書類は町ごとに違う（例：ミュンヘン市のページ）', S.deMuc],
      ['ベルリンの住所登録：記入した登録用紙、パスポート、大家の入居証明（Wohnungsgeberbestätigung）。賃貸契約書では代わりにならない', S.deBerAnm],
      ['ベルリンの滞在許可：入学許可、月992ユーロの生活費（2026年）、ドイツの健康保険（外国の保険はふつう不可）、ベルリンに住む証明（住所登録の証明、または賃貸契約書＋大家の入居証明）', S.deBerAT],
      ['ミュンヘン：先に住所を登録する。お金の証明は、封鎖口座（11,904ユーロ以上）のほか、奨学金・保証の書類などでもよい。健康保険は1年以上有効なもの', S.deMuc]],
    docs: ['sheet'],
  }),
  R('fr', 'study', {
    visa: '長期学生ビザ', method: 'online',
    steps: [
      ['3か月以上の留学は、ビザ申請の前に Campus France の「Études en France」でオンライン手続きをする', S.frEEFwhat],
      ['その後、France-Visas でオンライン申請し、予約して住む地域を担当するビザセンターに書類を出す', S.frEmb],
    ],
    needs: [['要る書類は Campus France 日本の案内（交換留学は個人留学と別の手続き）', S.frCampus],
      ['交換留学生は Campus France の面接が免除。手続き料金は15,600円で、オンラインフォームの入力後に銀行振込（返金なし）', S.frExchange],
      ['「Études en France」の登録は公式サイトから', S.frEEF],
      ['自分で手配した留学（認定留学・休学）は交換留学に当たらない', S.frExchange]],
    video: [{ src: '/videos/fr-campus.mp4', title: '解説動画：Études en France の登録（約1分40秒）' },
      { src: '/videos/fr-visas.mp4', title: '解説動画：France-Visas での申請と大使館への提出（約2分20秒）' }],
    docs: ['sheet'],
  }),
  R('hu', 'study', {
    visa: '長期ビザ（D）→ 滞在許可', method: 'paper',
    steps: [
      ['90日を超える留学は、出発の3か月前〜5週間前に駐日ハンガリー大使館で長期ビザを申請する（予約制）', 'https://tokio.mfa.gov.hu/ja/ryugaku-visa'],
      ['入国後30日以内に、移民局でビザを滞在許可証に切り替える', 'https://tokio.mfa.gov.hu/ja/ryugaku-visa'],
      ['ビザ免除の国籍の人は、入国後にハンガリー国内で申請することもできる（Enter Hungary）', S.huEu],
    ],
    needs: [['要る書類と期限は外国人警察（OIF）のページ（ハンガリー語）', S.huOif]],
    docs: ['hu_visa'],
  }),
  R('at', 'study', {
    video: { src: '/videos/at-study.mp4', title: '解説動画：学生の滞在許可の申請（約1分46秒）' },
    visa: '滞在許可「Student」', method: 'online',
    steps: [['入国前に在日オーストリア大使館で滞在許可を申請する。日本国籍はビザなしで入国できるので、入国後にオーストリアの役所に申請することもできる', S.atOead],
      ['日本国籍は、オーストリアだけの滞在なら6か月までビザなしで滞在できる（1学期の交換留学は滞在許可が要らないことがある）', S.atVisaFree]],
    needs: [['要る書類は内務省（BMI）の案内', S.atBmi]],
    docs: ['at_rp'],
  }),
  R('ch', 'study', {
    video: { src: '/videos/ch-study.mp4', title: '解説動画：90日を超える留学の手続き（約1分28秒）' },
    visa: '滞在許可（州）', method: 'school',
    steps: [
      ['日本国籍はビザなしで入国できる。90日を超えるなら、入国前に滞在許可の保証（Assurance）が要る', S.chEda],
      ['滞在許可の保証は、スイスの大学が州の移民局に申請する。在日大使館は関わらない', S.chEda],
      ['着いたら、住む州・市町村の案内に従ってすぐ住民登録をする', S.chEda],
    ],
    needs: [], docs: ['sheet'],
  }),
  R('se', 'study', {
    video: { src: '/videos/se-study.mp4', title: '解説動画：移民庁の e サービスで滞在許可を申請（約1分20秒）' },
    visa: '在留許可（高等教育）', method: 'online',
    steps: [['交換留学も「高等教育」の在留許可で、移民庁の e-service からオンライン申請する', S.seMig]],
    needs: [['全期間の生活費の証明（月 SEK 10,656 以上、2026年の申請）。残高証明は許可開始日の4か月以内に発行されたもの', S.seKnow],
      ['日本国籍は申請料がかからない。1年未満の留学は医療保険が要る。3か月未満なら在留許可は申請しない', S.seKnow]],
    docs: ['sheet'],
  }),
  R('fi', 'study', {
    video: { src: '/videos/fi-study.mp4', title: '解説動画：Enter Finland で滞在許可を申請（約1分35秒）' },
    visa: '在留許可（学業）', method: 'online',
    steps: [['フィンランドの学校の受け入れを受けてから、Enter Finland でオンライン申請する', S.fiMigri]],
    needs: [['生活費（月800ユーロ、1年以上なら9,600ユーロ。学費があれば1年目の学費も）を申請時に口座に持っていること', S.fiMigri],
      ['申請料はオンライン €600。申請後、フィンランドの在外公館で本人確認を受ける。着いた時点で有効な民間の医療保険', S.fiMigri]],
    docs: ['sheet'],
  }),
  R('sg', 'study', {
    video: { src: '/videos/sg-student.mp4', title: '解説動画：SOLAR で学生パスを申請（約1分25秒）' },
    visa: 'Student\'s Pass', method: 'school',
    steps: [
      ['授業の2〜3か月前に、ICA のサイトでオンライン申請する（手数料 S$45、返金なし）。承認されると IPA レターが届く', S.sgApply],
      ['IPA は在留許可ではない。到着後に ICA で手続きを済ませて Student\'s Pass を受け取る', S.sgIca],
    ],
    needs: [], docs: ['sheet'],
  }),
  R('cn', 'study', {
    video: { src: '/videos/cn-x1.mp4', title: '解説動画：X1 ビザのオンライン申請（約2分）' },
    visa: '留学ビザ（180日超は X1、以内は X2）', method: 'online',
    steps: [
      ['2025年6月30日から、東京の中国ビザ申請サービスセンターのサイトでオンライン申請書を作り、書類をアップロードする', S.cnCvasc],
      ['審査が通ったら「Visa Application Certificate」を持ってセンターへ行き、パスポートを出して支払う（予約不要）', S.cnCvasc],
      ['X1 は入国後30日以内に居留許可へ切り替える', S.cnBj],
    ],
    needs: [['X1：入学通知書と JW201 または JW202 の原本とコピー', S.cnBj],
      ['パスポートは申請時に6か月以上の残りと空白2ページ。写真は48×33mm、6か月以内', S.cnCvasc]],
    docs: ['sheet'],
  }),
  R('hk', 'study', {
    video: { src: '/videos/hk-study.mp4', title: '解説動画：学生のビザ（入境許可）の申請（約1分42秒）' },
    visa: '学生ビザ／エントリーパーミット', method: 'school',
    steps: [['香港での留学には学生ビザ（エントリーパーミット）が必要。香港の保証人（ふつうは受け入れ校）を立て、本人か保証人が入境事務処に申請する。審査はふつう6週間', S.hkImmd],
      ['申請書は ID 995A（本人が書く）と ID 995B（保証人が書く）。オンラインでも出せる', S.hkImmd]],
    needs: [['ID 995A は入境事務処の記入欄つき PDF。記入シートを見ながら、PDF に直接入力できる（Sello からの書き込みは様式の保護のため対応外）', S.hkForm]],
    docs: ['sheet'],
  }),
  R('tw', 'study', {
    video: { src: '/videos/tw-form.mp4', title: '解説動画：ビザ申請書の作成と提出（約1分50秒）' },
    visa: '停留ビザ（180日以下）／居留ビザ', method: 'online',
    steps: [['ビザ申請書はウェブで作り、現住所を担当する代表処・弁事処に出す', S.twTeco]],
    needs: [['交換留学の書類（180日以下は停留ビザ、6か月以上は居留ビザ）', S.twExchange], ['正規留学の書類', S.twRegular],
      ['郵送の申請は不可。居留ビザで入国したら30日以内に居留証（ARC）を申請する', S.twExchange]],
    rules: { passport: { rule: 'six_at_apply', src: S.twTeco } },
    docs: ['sheet'],
  }),
  R('kr', 'study', {
    video: { src: '/videos/kr-d2.mp4', title: '解説動画：D-2 ビザの訪問予約（約1分45秒）' },
    visa: '留学ビザ（D-2）', method: 'online',
    steps: [['住んでいる都道府県を担当する大使館領事部・総領事館に予約して申請する（大使館は東京・千葉・埼玉・栃木・群馬・茨城）', S.krArea],
      ['予約は本人の名前で。審査は約2週間', S.krEmb],
      ['2026年7月22日から、日本国籍の留学ビザの問い合わせ先は KOEN（gks@koen.or.jp）', S.krKoen]],
    needs: [['アポスティーユが要るのは、日本と韓国以外で出た書類だけ（総領事館の案内）。日本で出た書類には要らない', S.krVisaGuide],
      ['査証発給申請書、パスポートとコピー、写真3.5×4.5cm、住民票（省略のないもの）、標準入学許可書（発行3か月以内、コピー可）', S.krD2],
      ['入国から90日以内に外国人登録をする', S.krD2]], docs: ['kr_visa'],
  }),
  R('th', 'study', {
    visa: 'Non-Immigrant ED', method: 'online',
    steps: [['タイの e-Visa サイトでオンライン申請し、手数料はクレジットカードで払う。住む地域を担当する大使館・総領事館の案内に従う（下の要件は在福岡総領事館の案内）', S.thEd],
      ['ビザでの滞在は3か月。それより長いときはタイで延長する', S.thEd]],
    needs: [['手数料11,000円、パスポート、写真（6か月以内）、住所の証明', S.thEd]],
    docs: ['sheet'],
  }),
  R('ph', 'study', {
    video: { src: '/videos/ph-study.mp4', title: '解説動画：学生ビザ 9(f) の申請（約1分39秒）' },
    visa: '学生ビザ 9(f)', method: 'school',
    steps: [['フィリピンの学校に入学を申し込み、学校が高等教育委員会（CHED）に送り、外務省を経て大使館がビザを出す', S.phEmb]],
    needs: [['FA Form No. 2、Undertaking for Visa、学校の入学許可（NOA）の原本とコピー', S.phEmb],
      ['日本の警察の犯罪経歴証明書（アポスティーユ付き）', S.phEmb],
      ['健康診断書（FA Form No. 11、胸部X線のCD付き、受診から6か月有効、アポスティーユ付き）', S.phEmb],
      ['パスポートは滞在期間＋6か月以上有効。写真は3か月以内', S.phEmb],
      ['学生ビザの対象にならない人は、入国管理局（マニラの本局）で特別就学許可（SSP）を取る。費用は PHP 5,240 と ID カード USD 50（2014年の表）', S.phSsp],
      ['1学期の交換留学がどちらになるかは、公式ページに書かれていない。受け入れ校に聞く', S.phEmb]],
    rules: { ageMin: 18 },
    docs: ['ph_visa'],
  }),
];

export const ROUTE = Object.fromEntries(ROUTES.map(r => [r.id, r]));
// The route for these answers. The purpose is always study.
export const routeOf = a => ROUTE[`${a && a.c_country}-study`] || null;

// The papers Sello can produce. unsupported: the official form could not be fetched, so Sello makes only a sheet to copy from.
export const OFF_NOTE = '公式の申請書を Sello では取得できなかったため、直接の記入は対応外です。記入シートを見ながら公式の様式に書き写してください。';
export const offline = (doc, route) => !!(DOCS[doc]?.unsupported || (doc === 'sheet' && route?.unsupported));
export const DOCS = {
  jp_passport: { name: 'パスポート（一般旅券発給申請書）', short: 'パスポート', kind: 'sheet', lang: 'ja',
    official: '一般旅券発給申請書（10年用・5年用）', where: '住民登録のある都道府県のパスポート窓口（またはマイナポータル）', src: S.jpPassportForm,
    needs: [['一般旅券発給申請書（18歳以上は10年用、18歳未満は5年用。2026年7月1日の申請から）', S.jpPassportForm],
      ['パスポート用写真。修正・加工したものは不可', S.jpPassportForm],
      ['持っているパスポート（切替のとき）', S.jpPassport],
      ['未成年は、申請書裏面に法定代理人の署名', S.jpPassportForm]] },
  es_visa: { name: 'スペイン国ビザ申請書（Solicitud de visado nacional）', short: 'スペインのビザ申請書', kind: 'pdf', lang: 'es',
    official: 'Solicitud de visado nacional（在日スペイン大使館の様式）', where: '在日スペイン大使館（東京）の領事部。予約制', src: S.esVisa, forms: ['es-visado-nacional'] },
  es_tie: { name: '外国人カード TIE（EX-17）', short: 'TIE（EX-17）', kind: 'pdf', lang: 'es', forms: ['es-tie-ex17'],
    official: 'EX-17 Solicitud de Tarjeta de Identidad de Extranjero', where: '住む県の外国人事務所または警察署。入国から1か月以内、予約制', src: S.esTie,
    needs: [['EX-17（記入・署名したもの）', S.esTie], ['パスポート', S.icp], ['手数料の支払い証明（Modelo 790 código 012）', S.esTie]] },
  hu_visa: { name: 'ハンガリー長期ビザ申請書＋付属書 9.13（留学）', short: 'ハンガリーのビザ申請書', kind: 'pdf', lang: 'en',
    official: 'Application form for a residence permit と Appendix no. 9.13（駐日ハンガリー大使館の様式）', where: '駐日ハンガリー大使館。予約制',
    src: S.huApp, forms: ['hu-visa-application', 'hu-visa-appendix'] },
  hu_guarantee: { name: '保証レター（英文）', short: '保証レター', kind: 'letter', lang: 'en',
    official: '決まった様式はない（大使館の案内）', where: '駐日ハンガリー大使館（ビザ申請と一緒に）' },
  hu_consent: { name: '親の渡航同意書（英文）', short: '渡航同意書', kind: 'letter', lang: 'en',
    official: '決まった様式はない（大使館の案内）', where: '駐日ハンガリー大使館（ビザ申請と一緒に）' },
  kr_visa: { name: '韓国の査証発給申請書', short: '査証発給申請書', kind: 'pdf', lang: 'en', forms: ['kr-visa-application'],
    official: '査証発給申請書（駐日韓国大使館）', where: '住む都道府県を担当する大使館領事部・総領事館（予約制）', src: S.krForm },
  at_rp: { name: 'オーストリアの滞在許可の申請書', short: '滞在許可の申請書', kind: 'pdf', lang: 'en', forms: ['at-residence-permit'],
    official: '滞在許可の申請書（内務省 BMI の様式 B、英語版）', where: '在日オーストリア大使館（入国前）、または入国後にオーストリアの役所', src: S.atOead },
  ph_visa: { name: 'フィリピンの査証申請書（FA Form No. 2）', short: 'FA Form No. 2', kind: 'pdf', lang: 'en', forms: ['ph-visa-application'],
    official: '非移民査証申請書 FA Form No. 2（在京フィリピン大使館）', where: '在京フィリピン大使館（学校・CHED を通した手続きのあと）', src: S.phEmb },
  sheet: { name: '申請の記入シート', short: '記入シート', kind: 'sheet', lang: 'en',
    official: '各国のオンライン申請・申請書', where: '行き先の国の案内のとおり' },
};
