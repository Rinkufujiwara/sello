// Redrawn screens for the Austria "Residence Permit – Student" video, from what the official pages show (checked 2026-12-09):
//   oead.at/en/to-austria/entry-and-residence/residence-permit-student-no-mobility-programme
//     ("How to apply and procedure", "Checklist", "Costs"),
//   bmi.gv.at/312_EN/60a/start.aspx (Application forms; form B, explanation (19) "Stay Permit – Student").
//   Also read, not drawn: bmi.gv.at/312_EN/33/start.aspx, bmeia.gv.at/en/austrian-embassy-tokyo/ (+ settlement-and-residence).
//   Text shortened from the pages. Logos left out.

const CSS = `<style>
.oe { font-family: Arial, "Yu Gothic UI", sans-serif; color: #1a1a1a; background: #fff; min-height: 1100px; }
.oe .top { height: 62px; background: #fff; border-bottom: 4px solid #e2001a; display: flex; align-items: center; padding: 0 40px; font-weight: 700; font-size: 20px; gap: 18px; }
.oe .top small { font-weight: 400; font-size: 14px; color: #555; }
.oe .wrap { padding: 18px 40px; max-width: 1000px; }
.oe h1 { font-size: 32px; margin: 4px 0 12px; }
.oe h2 { font-size: 21px; margin: 14px 0 8px; padding: 8px 12px; background: #f2f2f2; border-left: 5px solid #e2001a; }
.oe p { font-size: 16px; line-height: 1.55; margin: 0 0 10px; } .oe ul { margin: 0 0 10px; padding-left: 22px; font-size: 16px; line-height: 1.6; }
.oe .box { background: #fbeef0; border-left: 5px solid #e2001a; padding: 10px 14px; margin: 10px 0; font-size: 16px; line-height: 1.5; }
.oe .fees { display: flex; gap: 14px; margin: 8px 0 10px; } .oe .fees div { flex: 1; border: 1px solid #ddd; padding: 10px 14px; font-size: 15px; } .oe .fees b { display: block; font-size: 24px; color: #e2001a; }
.bm { font-family: Arial, "Yu Gothic UI", sans-serif; color: #1a1a1a; background: #fff; min-height: 1100px; }
.bm .top { height: 62px; background: #c8102e; color: #fff; display: flex; align-items: center; padding: 0 40px; font-weight: 700; font-size: 18px; gap: 18px; }
.bm .top small { font-weight: 400; font-size: 14px; opacity: .9; }
.bm .wrap { padding: 18px 40px; max-width: 1000px; }
.bm h1 { font-size: 30px; margin: 4px 0 12px; }
.bm p { font-size: 16px; line-height: 1.55; margin: 0 0 10px; }
.bm .row { border: 1px solid #ddd; padding: 10px 14px; margin: 0 0 8px; font-size: 16px; } .bm .row b { display: inline-block; width: 34px; color: #c8102e; font-size: 20px; }
.bm .sub { margin: 4px 0 0 34px; padding-left: 12px; border-left: 3px solid #c8102e; font-size: 15px; line-height: 1.6; }
</style>`;

const OE_TOP = '<div class="top">OeAD <small>Agency for Education and Internationalisation</small></div>';
const BM_TOP = '<div class="top">Federal Ministry of the Interior <small>Republic of Austria</small></div>';

export const SCENES = {
  at_how: {
    url: 'https://oead.at/en/to-austria/entry-and-residence/residence-permit-student-no-mobility-programme',
    html: () => `${CSS}<div class="oe">${OE_TOP}<div class="wrap"><h1>Residence Permit – Student (no mobility programme)</h1>
      <h2>How to apply and procedure</h2>
      <p id="embassy">In most cases applicants still have to submit their application for a “Residence Permit – Student” at the competent Austrian representative authority (embassy, consulate with power to issue visa) in their country of residence and await the decision there. In case of a positive decision you can afterwards apply for a visa D to enter Austria.</p>
      <p id="visafree" class="box">Students, who are entitled to enter Austria without requiring a visa, may alternatively submit their application at the locally competent residence authority in Austria.</p>
      <p id="overstay">Please note that in those cases you are not permitted to overstay your visa-free stay. If the residence authority does not decide within the visa-free time period, you will have to await the decision in your country of residence.</p>
      <p id="timing">It is advisable to submit the application and all necessary documents at least three months before the planned entry. It is advisable to submit your initial application six months in advance, if possible. The decision period is 90 days, but is extended by a further 90 days if additional documents need to be submitted!</p>
      <p id="person">You have to submit your application in person.</p>
      </div></div>`,
  },
  at_check: {
    url: 'https://oead.at/en/to-austria/entry-and-residence/residence-permit-student-no-mobility-programme',
    html: () => `${CSS}<div class="oe">${OE_TOP}<div class="wrap"><h1>Residence Permit – Student (no mobility programme)</h1>
      <h2>Checklist</h2>
      <p id="form">You have to enclose photocopies of the following documents with your personally signed application form and additionally show only the originals:</p>
      <div id="funds" class="box"><p style="margin:0">Proof of sufficient financial means to cover the living costs [as of 2026]:</p>
      <div class="fees"><div>Students under 24 years of age<b>EUR 722.58/month</b></div><div>Students as of the age of 24<b>EUR 1,308.39/month</b></div></div>
      <p style="margin:0">You have to prove these funds for twelve months in advance.</p></div>
      <p id="rent">If the costs for accommodation exceed EUR 386.43/month [as of 2026], you have to prove additional funds.</p>
      <ul id="docs"><li>Valid passport · passport-sized photograph (3.5 x 4.5 cm)</li><li>Accommodation in Austria for a minimum of 3 months</li><li>Proof of health insurance covering all risks in Austria</li>
      <li>In case of first-time application additionally: police clearance certificate not older than 3 months · letter of admission of the Austrian higher education institution</li></ul>
      <h2>Costs</h2>
      <p id="fee" class="box">For applications one application fee of <b>EUR 218</b> applies. The complete fee must be paid when the application is submitted. The fee will not be refunded, even if the application is refused or withdrawn.</p>
      </div></div>`,
  },
  at_forms: {
    url: 'https://www.bmi.gv.at/312_EN/60a/start.aspx',
    html: () => `${CSS}<div class="bm">${BM_TOP}<div class="wrap"><h1>Application forms</h1>
      <div class="row"><b>A</b>Documentation for EEA citizens, Swiss citizens and their family members</div>
      <div class="row" id="formB"><b>B</b>Residence permits for third-country nationals
        <div class="sub" id="s19"><strong>(19) Stay Permit – Student</strong></div></div>
      <div class="row"><b>C</b>Application form Artikel 50 EUV</div>
      <div class="row"><b>D</b>Reissuance of a residence permit or documentation</div>
      </div></div>`,
  },
};
