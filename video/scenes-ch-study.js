// Redrawn screens for the Switzerland study (over 90 days, Japanese nationals) video, from what the official pages show (checked 2026-12-09):
//   https://www.schweiz-japan.eda.admin.ch/en/do-i-need-a-national-visa
//     (the old eda.admin.ch/countries/japan/... URL now redirects to the new site schweiz-japan.eda.admin.ch)
//   https://www.ch.ch/en/foreign-nationals-in-switzerland/entry-and-stay-in-switzerland/living-in-switzerland-without-gainful-employment/
//   https://www.ch.ch/en/foreign-nationals-in-switzerland/entry-and-stay-in-switzerland/permits-for-living-in-switzerland/
// Text shortened from the pages, no other wording added. Logos left out.

const CSS = `<style>
.ed { font-family: Arial, "Yu Gothic UI", sans-serif; color: #1a1a1a; background: #fff; min-height: 1100px; }
.ed .top { height: 60px; display: flex; align-items: center; justify-content: space-between; padding: 0 40px; border-bottom: 1px solid #ddd; font-size: 15px; }
.ed .top b { font-size: 18px; } .ed .top span { color: #555; }
.ed .bar { height: 6px; background: #d8232a; }
.ed .wrap { padding: 16px 40px; max-width: 1000px; }
.ed h1 { font-size: 32px; margin: 6px 0 12px; }
.ed h2 { font-size: 21px; margin: 16px 0 8px; }
.ed p { font-size: 16px; line-height: 1.55; margin: 0 0 8px; }
.ed .box { border-left: 5px solid #d8232a; background: #f6f6f6; padding: 10px 14px; margin: 8px 0; }
.ed .box p:last-child { margin: 0; }
.cc { font-family: Arial, "Yu Gothic UI", sans-serif; color: #1a1a1a; background: #fff; min-height: 1100px; }
.cc .top { height: 60px; display: flex; align-items: center; justify-content: space-between; padding: 0 40px; background: #fff; border-bottom: 4px solid #d8232a; font-size: 15px; }
.cc .top b { font-size: 22px; } .cc .top span { color: #555; }
.cc .crumb { padding: 10px 40px 0; font-size: 14px; color: #666; }
.cc .wrap { padding: 10px 40px; max-width: 1000px; }
.cc h1 { font-size: 32px; margin: 6px 0 12px; }
.cc h2 { font-size: 22px; margin: 16px 0 8px; }
.cc p { font-size: 16px; line-height: 1.55; margin: 0 0 8px; } .cc ul { margin: 0 0 8px; padding-left: 22px; font-size: 16px; line-height: 1.6; }
.cc .box { background: #f3f3f3; padding: 10px 14px; margin: 8px 0; }
.cc .box p:last-child, .cc .box ul:last-child { margin-bottom: 0; }
.cc .types { display: flex; gap: 12px; margin: 8px 0; } .cc .types div { flex: 1; border: 1px solid #ccc; padding: 10px 12px; font-size: 15px; } .cc .types b { display: block; font-size: 18px; }
</style>`;

const ED_TOP = '<div class="bar"></div><div class="top"><b>Embassy of Switzerland in Japan</b><span>Helpline FDFA · Contacts · EN</span></div>';
const CC_TOP = '<div class="top"><b>ch.ch</b><span>DE · FR · IT · RM · EN</span></div>';

export const SCENES = {
  ch_need: {
    url: 'https://www.schweiz-japan.eda.admin.ch/en/do-i-need-a-national-visa',
    html: () => `${CSS}<div class="ed">${ED_TOP}<div class="wrap"><h1>Do I need a national visa?</h1>
      <h2>For Japanese citizens – Stay for more than 90 days consecutive</h2>
      <p id="jp" class="box">Japanese citizens do not need a visa to enter Switzerland.</p>
      <p id="assure" class="box">However, you will need to apply for an “Assurance of authorization of staying permit” directly with the competent Office of Migration of the Canton of your future place of domicile before you enter Switzerland.</p>
      <p>Some cantons inform about necessary documents on their website where the application form can be downloaded.</p>
      <h2>Study in Switzerland</h2>
      <div id="student" class="box"><p>The future University in Switzerland has to submit the application for the assurance of a residence permit, to take up studies, directly with the Office of Migration of the Canton of the future study place in Switzerland.</p><p>The Embassy is not involved in this process.</p></div>
      <h2>Other nationalities</h2>
      <div id="reg" class="box"><p>If you are not obliged to hold a visa, you are allowed to enter Switzerland without visa.</p><p>However you are obliged to register within 14 days on arrival in Switzerland at the competent cantonal authority of your place of residence.</p></div>
      </div></div>`,
  },
  ch_study: {
    url: 'https://www.ch.ch/en/foreign-nationals-in-switzerland/entry-and-stay-in-switzerland/living-in-switzerland-without-gainful-employment/',
    html: () => `${CSS}<div class="cc">${CC_TOP}<div class="crumb">Foreign nationals in Switzerland › Entry and stay in Switzerland</div><div class="wrap"><h1>Living as a foreign national in Switzerland without work</h1>
      <h2>Citizens of non EU/EFTA countries</h2>
      <p>If you wish to settle in Switzerland without taking up gainful employment, you must apply for a residence permit from the cantonal immigration and employment market authorities before you arrive in Switzerland.</p>
      <div id="req" class="box"><p>Like citizens of EU/EFTA countries, you must:</p><ul><li>have sufficient financial resources to support yourself and not be dependent on social welfare assistance,</li><li>have adequate accident and health insurance.</li></ul></div>
      <div id="docs" class="box"><p>Students must also submit the following documents with their application for a residence permit:</p><ul><li>a personal study plan indicating the goal of their studies,</li><li>proof of admission to a recognised educational institution (matriculation certificate),</li><li>curriculum vitae,</li><li>confirmation that they will leave Switzerland at the end of their studies.</li></ul></div>
      </div></div>`,
  },
  ch_permit: {
    url: 'https://www.ch.ch/en/foreign-nationals-in-switzerland/entry-and-stay-in-switzerland/permits-for-living-in-switzerland/',
    html: () => `${CSS}<div class="cc">${CC_TOP}<div class="crumb">Foreign nationals in Switzerland › Entry and stay in Switzerland</div><div class="wrap"><h1>Permits for living in Switzerland</h1>
      <p id="three" class="box">All foreign nationals who remain in Switzerland for more than three months must obtain a permit.</p>
      <p>The rules are more restrictive for people from other countries (third countries).</p>
      <div class="types" id="b"><div><b>B permit</b>(residence permit)</div><div><b>C permit</b>(settlement permit)</div><div><b>L permit</b>(short-stay permit)</div></div>
      <p id="ask" class="box">If you need a permit to live in Switzerland, please contact the cantonal migration or employment authorities of your commune of residence.</p>
      </div></div>`,
  },
};
