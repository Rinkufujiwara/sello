// Redrawn screens for the Singapore Student's Pass video, from what the official pages show (checked 2026-11-29):
//   ica.gov.sg …/student-s-pass/student's-pass-application-renewal/institutes-of-higher-learning,
//   eservices.ica.gov.sg/solar/index.xhtml (SOLAR, Apply for Student's Pass), and
//   ica.gov.sg …/completion-of-formalities-and-issuance-of-student's-pass. Stopped at the "Foreign Student" entry. Crest left out.

const CSS = `<style>
.ica { font-family: Inter, Arial, "Yu Gothic UI", sans-serif; color: #202020; background: #fff; min-height: 1100px; }
.ica .gov { font-size: 12px; background: #f0f0f0; padding: 4px 40px; color: #333; }
.ica .top { height: 70px; display: flex; align-items: center; padding: 0 40px; font-weight: 800; font-size: 30px; color: #1b1b4b; letter-spacing: .02em; }
.ica .bar { background: #8a1538; color: #fff; padding: 8px 40px; font-size: 14px; font-weight: 700; }
.ica .wrap { padding: 16px 40px; max-width: 1040px; }
.ica h1 { font-size: 32px; margin: 4px 0 10px; } .ica h2 { font-size: 21px; margin: 14px 0 6px; }
.ica p { font-size: 16px; line-height: 1.55; margin: 0 0 10px; } .ica ul { margin: 0 0 10px; padding-left: 22px; font-size: 15.5px; line-height: 1.55; }
.ica .facts { display: flex; gap: 14px; margin: 10px 0; } .ica .facts div { flex: 1; border: 1px solid #ddd; border-top: 4px solid #8a1538; padding: 10px 14px; font-size: 15px; } .ica .facts b { display: block; font-size: 22px; }
.ica .btn { display: inline-block; background: #8a1538; color: #fff; padding: 9px 20px; border-radius: 4px; font-size: 15px; }
.ica .panel { background: #f6f6f6; border: 1px solid #e3e3e3; padding: 12px 16px; margin: 10px 0; }
.ica .tiles { display: flex; gap: 12px; margin: 12px 0; } .ica .tiles div { flex: 1; border: 1px solid #ccc; border-radius: 6px; padding: 18px 10px; text-align: center; font-size: 15px; font-weight: 600; }
.ica .tiles div.main { border: 2px solid #8a1538; color: #8a1538; }
.ica .cols { display: flex; gap: 10px; } .ica .cols div { flex: 1; background: #f6f6f6; padding: 10px 12px; font-size: 14px; line-height: 1.45; } .ica .cols b { display: block; font-size: 15px; color: #8a1538; margin-bottom: 4px; }
</style>`;

const HEAD = '<div class="gov">A Singapore Government Agency Website</div><div class="top">ICA</div>';

export const SCENES = {
  sg_ihl: {
    url: "https://www.ica.gov.sg/information-and-e-services/long-term-visit-and-study/student-s-pass/student's-pass-application-renewal/institutes-of-higher-learning",
    html: () => `${CSS}<div class="ica">${HEAD}<div class="bar">Information and e-Services › Student’s Pass</div><div class="wrap"><h1>Institutes of Higher Learning</h1>
      <p>Apply for or renew a Student's Pass to pursue full-time studies at an approved Institute of Higher Learning in Singapore.</p>
      <div class="facts"><div id="time">Processing Time<b>1 week</b>2 weeks if Visa is required</div><div id="fee">Fees<b>S$45</b>non-refundable</div><div id="when">When to apply<b>2 to 3 months</b>before the course begins</div></div>
      <div id="docs"><h2>Documents Required</h2><ul><li>Your travel document biodata page and birth certificate (if applicable)</li>
      <li>Your personal information, including the list of countries/places you have previously resided in, your educational background, employment history and financial support</li>
      <li>Your residential address and contact details in Singapore · Your email address</li><li>Your recent, passport-sized digital colour photograph taken within the last 3 months</li></ul></div>
      <p id="trans">You will need to provide original documents and official translations (for documents in languages other than English).</p>
      <span class="btn" id="apply">Apply Online</span>
      </div></div>`,
  },
  sg_solar: {
    url: 'https://eservices.ica.gov.sg/solar/index.xhtml',
    html: () => `${CSS}<div class="ica">${HEAD}<div class="bar">ICA Website</div><div class="wrap"><h1>Apply for Student's Pass</h1>
      <p id="reg">This facility allows registered foreign students to apply for a Student's Pass to study in the Institutes of Higher Learning (IHLs) in Singapore.</p>
      <div class="panel" id="info"><h2 style="margin-top:0">Information Required</h2><ul><li>Applicant's passport details</li><li>Applicant's personal information, including educational background, employment history and financial support</li>
      <li>Applicant's residential address, email address and contact details in Singapore</li><li>Applicant's recent passport-sized colour photograph (taken within the last three months)</li>
      <li>VISA or Master Credit/Debit Card, American Express Card or Internet Banking Details.</li></ul></div>
      <div class="tiles"><div class="main" id="fs">Foreign Student</div><div>Payment</div><div>Update Information<br>(Travel Document)</div><div>Cancellation of<br>Student's Pass</div></div>
      </div></div>`,
  },
  sg_cof: {
    url: "https://www.ica.gov.sg/information-and-e-services/long-term-visit-and-study/student-s-pass/completion-of-formalities-and-issuance-of-student's-pass",
    html: () => `${CSS}<div class="ica">${HEAD}<div class="bar">Information and e-Services › Student’s Pass</div><div class="wrap"><h1>Completion of Formalities and Issuance of Student's Pass</h1>
      <p id="ipa">Once your Student’s Pass (STP) application receives In-Principle Approval (IPA), you must log in to the ICA e-Services to complete the required tasks. If you require a visa to enter Singapore, it will be automatically included in your IPA letter.</p>
      <div class="cols" id="proc"><div><b>Prepare</b>Meet all requirements stated in your IPA. Acknowledge the Terms &amp; Conditions. Complete a medical examination, if required.</div>
      <div id="travel"><b>Travel</b>Arrive in Singapore no more than 1 month before your course starts. Present your IPA letter at immigration.</div>
      <div><b>Make Appointment</b>Complete your Student's Pass formalities by appointment only.</div><div><b>Appointment Day</b>Biometric enrolment. Download your digital Student's Pass from the FileSG website.</div></div>
      <h2>Fees</h2><p id="issue">S$60 issuance fee for STP · S$30 for a Multiple Journey Visa (if applicable)</p>
      </div></div>`,
  },
};
