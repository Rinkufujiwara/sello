// Redrawn official pages for the Hungary "after arrival: residence permit" video (checked 2026-11-29):
//   tokio.mfa.gov.hu/ja/ryugaku-visa — Embassy of Hungary in Tokyo (the visa alone allows 30 days; switch within 30 days)
//   home-affairs.ec.europa.eu/…/student-hungary_en — EU Immigration Portal, "Student in Hungary" (dated 2025-09-18)
//   www.anzen.mofa.go.jp/info/pcsafetymeasure_168.html — MOFA overseas safety page for Hungary (updated 2025-11-27)
// Enter Hungary itself (enterhungary.gov.hu) did not load (its certificate does not match its address) and the
// immigration authority's pages (oif.gov.hu) refused access, so no Enter Hungary screen is drawn: only these pages.

const CSS = `<style>
.pg { font-family: "Segoe UI", "Yu Gothic UI", Meiryo, Arial, sans-serif; color: #222; background: #fff; min-height: 1200px; font-size: 16px; line-height: 1.7; }
.pg .hdr { height: 70px; display: flex; align-items: center; padding: 0 30px; font-weight: 700; font-size: 19px; border-bottom: 1px solid #ddd; }
.pg .main { padding: 14px 34px; max-width: 1120px; }
.pg h1 { font-size: 26px; margin: 6px 0 10px; } .pg h2 { font-size: 20px; margin: 16px 0 6px; } .pg h3 { font-size: 17px; margin: 12px 0 4px; }
.pg p { margin: 0 0 8px; } .pg ul { margin: 0 0 8px; padding-left: 22px; } .pg li { margin: 2px 0; }
.pg.hu .hdr { border-top: 6px solid #477050; } .pg.hu h1 { color: #477050; }
.pg.eu .hdr { background: #004494; color: #fff; } .pg.eu h1 { color: #004494; } .pg.eu .date { font-size: 13px; color: #555; }
.pg.mo .hdr { background: #0b5e9e; color: #fff; } .pg.mo h2 { border-left: 5px solid #0b5e9e; padding-left: 10px; }
</style>`;

export const SCENES = {
  hu_emb: {
    url: 'https://tokio.mfa.gov.hu/ja/ryugaku-visa',
    html: () => `${CSS}<div class="pg hu"><div class="hdr">駐日ハンガリー大使館</div><div class="main"><h1>留学ビザ</h1>
      <p id="e1">ハンガリーに留学目的で９０日間以上の滞在をする場合は長期ビザが必要となります。</p>
      <h3>※ご注意下さい</h3>
      <p id="e2">ハンガリーのビザはビザだけで長期滞在は出来ません。</p>
      <p id="e3">日本で発給されるビザはハンガリー入国後３０日以内に現地の移民局にて滞在許可証に切り替えをする必要があります。</p>
      <p id="e4">ビザの有効期間とは別に、入国後滞在が可能なのは３０日間ですのでご注意下さい。</p>
      <p id="e5">ご出発予定日までが５週間未満の場合はハンガリーで直接滞在許可証の申請を行って下さい。</p></div></div>`,
  },
  hu_mofa: {
    url: 'https://www.anzen.mofa.go.jp/info/pcsafetymeasure_168.html',
    html: () => `${CSS}<div class="pg mo"><div class="hdr">外務省 海外安全ホームページ</div><div class="main"><h1>ハンガリー　安全対策基礎データ</h1>
      <h2>査証、出入国審査等</h2>
      <p id="m1">短期滞在以外の目的で渡航する場合（就労や90日を超える滞在を目的とする場合）にはハンガリー入国前に駐日ハンガリー大使館で査証（Dタイプ・ビザ）を取得する必要があります。また、ハンガリー入国後は、30日以内に国家外国人対策局（Országos Idegenrendészeti Főigazgatóság）に滞在許可証（Residence Permit）を申請する必要があります。</p>
      <p id="m2">なお、実際には査証を取得せずにハンガリーに入国し、入国後に滞在許可証の申請手続を行うこともできるようですが、特にシェンゲン領域国を経由してハンガリーに入国する場合には、事前に査証を取得されることを強くおすすめします。</p></div></div>`,
  },
  eu_where: {
    url: 'https://home-affairs.ec.europa.eu/policies/migration-and-asylum/eu-immigration-portal/student-hungary_en',
    html: () => `${CSS}<div class="pg eu"><div class="hdr">European Commission — EU Immigration Portal</div><div class="main"><h1>Student in Hungary</h1><div class="date">18 SEPTEMBER 2025</div>
      <h2>Application submission within the territory of Hungary</h2>
      <p id="w1">If you are allowed to enter the territory of Hungary visa free due to your nationality, and you are not a holder of a residence permit, you may submit an application for a residence permit within the territory of Hungary during your legal stay as well.</p>
      <p>Application submission in Hungary is available:</p>
      <ul id="w2"><li>by electronic means via the electronic information system and procedure initiation platform of ‘Enter Hungary’, or</li>
      <li>in person, before the competent regional directorate of NDGAP as per your place of accommodation.</li></ul>
      <h2>Fees</h2>
      <p id="w3">The administrative service fee charged for the procedure is HUF 39,000 if submitted in Hungary in person, HUF 24.000 if submitted via the Enter Hungary platform.</p></div></div>`,
  },
  eu_docs: {
    url: 'https://home-affairs.ec.europa.eu/policies/migration-and-asylum/eu-immigration-portal/student-hungary_en',
    html: () => `${CSS}<div class="pg eu"><div class="hdr">European Commission — EU Immigration Portal</div><div class="main">
      <h2>Documents required</h2><p>You need to:</p>
      <ul id="docs"><li>demonstrate that the purpose of your stay is to pursue studies, e.g. by presenting an admission certificate issued by the receiving educational institution;</li>
      <li>demonstrate appropriate language skills;</li><li>present a travel document that will remain valid at least for the intended period of stay;</li>
      <li>demonstrate accommodation;</li><li>demonstrate health insurance;</li><li>demonstrate sufficient financial means for your intended stay that will also cover your return.</li></ul>
      <h2>Duration of validity of permits</h2>
      <p id="valid">The validity period of the residence permit for the purpose of studies is minimum 1 year, or if the course is less than 1 year, it is adjusted to its duration.</p>
      <p id="ext">Submission of applications for the extension of a residence permit for the purpose of studies is only available within the territory of Hungary, via the platform of Enter Hungary.</p>
      <h2>Employment during studies</h2>
      <p id="work">… may engage in employment during their study period for maximum thirty hours weekly.</p></div></div>`,
  },
};
