// Redrawn screens for the Philippines student visa 9(f) video, from what the official pages show (checked 2026-12-09):
//   tokyo.philembassy.net/consular-section/services/visa/non-immigrant-visa-requirements/non-immigrant-visa-requirements-for-long-term-regular-academic-programs-9f/
//   tokyo.philembassy.net/consular-section/services/visa/visa-application-process/
//   tokyo.philembassy.net/consular-section/ (Business Hours), tokyo.philembassy.net/consular-section/services/visa/ (Visa)
//   tokyo.philembassy.net/docs/Schedule-of-Fees.pdf (Schedule of Service Fees, effective 01 October 2024)
// Requirement texts shortened. Seal and logos left out.

const CSS = `<style>
.pe { font-family: Arial, "Yu Gothic UI", sans-serif; color: #222; background: #fff; min-height: 1100px; }
.pe .top { height: 62px; background: #0038a8; color: #fff; display: flex; align-items: center; padding: 0 40px; font-weight: 700; font-size: 19px; gap: 16px; border-bottom: 5px solid #ce1126; }
.pe .top small { font-weight: 400; font-size: 14px; opacity: .85; }
.pe .crumb { padding: 10px 40px 0; font-size: 13px; color: #666; }
.pe .wrap { padding: 10px 40px 18px; max-width: 1040px; }
.pe h1 { font-size: 26px; margin: 4px 0 12px; color: #0038a8; } .pe h2 { font-size: 19px; margin: 14px 0 8px; color: #0038a8; }
.pe p { font-size: 16px; line-height: 1.55; margin: 0 0 10px; }
.pe ol { margin: 0 0 10px; padding-left: 26px; font-size: 16px; line-height: 1.5; } .pe ol li { margin: 0 0 8px; padding: 2px 4px; }
.pe .box { background: #f3f6fc; border-left: 5px solid #0038a8; padding: 10px 14px; margin: 10px 0; font-size: 16px; line-height: 1.55; }
.pe .warn { background: #fff4f4; border-left: 5px solid #ce1126; padding: 10px 14px; margin: 10px 0; font-size: 16px; line-height: 1.55; }
.pe table { border-collapse: collapse; font-size: 15px; margin: 8px 0 12px; } .pe td { border: 1px solid #c8d0de; padding: 8px 12px; vertical-align: top; }
.pe tr.h td { background: #eef2fa; font-weight: 700; }
.pf { font-family: "Times New Roman", serif; color: #111; background: #fff; min-height: 1100px; padding: 26px 60px; }
.pf .hd { text-align: center; margin-bottom: 14px; } .pf .hd b { display: block; font-size: 18px; } .pf .hd small { font-size: 14px; }
.pf .row { display: flex; justify-content: space-between; font-size: 16px; padding: 5px 8px; border-bottom: 1px dotted #bbb; max-width: 820px; }
.pf .sec { font-weight: 700; font-size: 16px; margin: 12px 0 4px; }
</style>`;

const TOP = '<div class="top">Philippine Embassy <small>Tokyo, Japan · Consular Section</small></div>';
const REQ = 'Non-Immigrant Visa Requirements for Long-term Regular Academic Programs / 9(F)';

export const SCENES = {
  ph_9f_flow: {
    url: 'https://tokyo.philembassy.net/consular-section/services/visa/non-immigrant-visa-requirements/non-immigrant-visa-requirements-for-long-term-regular-academic-programs-9f/',
    html: () => `${CSS}<div class="pe">${TOP}<div class="crumb">Home » Consular Section » Services » Visa</div><div class="wrap"><h1>${REQ}</h1>
      <p class="box" id="apply">The student applicant must directly apply for admission to his/her Philippine educational institution of interest. The accepting Philippine school shall forward the application package to the Commission on Higher Education (CHED) for approval. Once approved, the application package shall be endorsed by CHED to the Department of Foreign Affairs (DFA). The DFA will inform the Philippine Embassy for issuance of the student visa. The Philippine Embassy shall then notify the student accordingly.</p>
      <p>The Philippine Embassy does not endorse applications for admission to any school in the Philippines. Please refer to the admitting school authorities for specific details of their foreign student admission programs.</p>
      </div></div>`,
  },
  ph_9f_a: {
    url: 'https://tokyo.philembassy.net/consular-section/services/visa/non-immigrant-visa-requirements/non-immigrant-visa-requirements-for-long-term-regular-academic-programs-9f/',
    html: () => `${CSS}<div class="pe">${TOP}<div class="crumb">Home » Consular Section » Services » Visa</div><div class="wrap"><h1>${REQ}</h1>
      <h2>BASIC REQUIREMENTS</h2><ol>
      <li id="passport">Original passport and photocopy of its data page. The passport must be valid for at least six (6) months beyond the intended period of stay in the Philippines;</li>
      <li id="form">Duly accomplished FA Form No. 2 (Affix signature as shown in the passport);</li>
      <li id="photo">Passport-size color photograph, taken within the last 3 months (Note: Photo should have a white or off-white background, neutral facial expression, no eyeglasses/accessories);</li>
      <li id="undertaking">Duly accomplished Undertaking for Visa;</li>
      <li id="noa">Original and photocopy of the accepting Philippine school's Notice of Admission (NOA);</li>
      </ol></div></div>`,
  },
  ph_9f_b: {
    url: 'https://tokyo.philembassy.net/consular-section/services/visa/non-immigrant-visa-requirements/non-immigrant-visa-requirements-for-long-term-regular-academic-programs-9f/',
    html: () => `${CSS}<div class="pe">${TOP}<div class="crumb">Home » Consular Section » Services » Visa</div><div class="wrap"><h1>${REQ}</h1>
      <h2>BASIC REQUIREMENTS</h2><ol start="6">
      <li id="cae">Original and photocopy of the Certificate of Admission and Eligibility (CAE) issued by the Commission on Higher Education (CHED), if enrolled in courses/programs where restrictions exist due to shortage of facilities (i.e. medicine, dentistry).</li>
      <li id="police">Police clearance issued by the Japanese police authorities. Must bear Apostille certification;</li>
      <li id="medical">Original and copy of Medical Certificate (FA Form No. 11) accomplished by a General Practitioner, with x-ray results with CD, laboratory reports, etc. Acceptable within six (6) months from the date of examination. Must bear Apostille certification.</li>
      <li id="letterpack">Self-addressed ¥600 Letterpack.</li>
      </ol></div></div>`,
  },
  ph_process: {
    url: 'https://tokyo.philembassy.net/consular-section/services/visa/visa-application-process/',
    html: () => `${CSS}<div class="pe">${TOP}<div class="crumb">Home » Consular Section » Services » Visa » Visa Application Process</div><div class="wrap"><h1>Visa Application Process</h1>
      <h2>Applications In-Person or Through an Authorized Representative or By Mail</h2>
      <p>As a general rule, visa applicants are required to appear in person at the Consular Section of the Philippine Embassy for interview, evaluation, and assessment of their visa applications.</p>
      <p class="box" id="appt"><b>For In Person Application:</b> Please secure an appointment at tokyopeconsularappointment.setmore.com when submitting visa applications.</p>
      <p class="warn" id="prior">Note: Foreign nationals whose visa applications require verification and prior approval from the Philippine Government should submit their visa application in person.</p>
      <h2>Processing Fees</h2>
      <p>Applicable visa fees are non-refundable and vary per category of visa being applied for.</p>
      </div></div>`,
  },
  ph_hours: {
    url: 'https://tokyo.philembassy.net/consular-section/',
    html: () => `${CSS}<div class="pe">${TOP}<div class="crumb">Home » Consular Section</div><div class="wrap"><h1>Business Hours</h1>
      <p>The Consular Section of the Philippine Embassy in Tokyo is OPEN from Monday to Friday. The Consular Section is CLOSED on Saturday and Sunday.</p>
      <table><tr class="h"><td>Consular Transaction</td><td>Acceptance of Application</td><td>Releasing of Documents</td></tr>
      <tr><td>Passports</td><td rowspan="4" id="accept">Monday – Friday<br>09:00 AM – 05:00 PM<br><small>*Acceptance of applicants for all services will be until 04:30PM.</small></td><td>By Mail only</td></tr>
      <tr id="visarow"><td><b>Visa</b></td><td><b>By Mail only</b></td></tr>
      <tr><td>Notarial Services</td><td>By Mail only</td></tr>
      <tr><td>Civil Registration</td><td>By Mail only</td></tr></table>
      </div></div>`,
  },
  ph_fees: {
    url: 'https://tokyo.philembassy.net/docs/Schedule-of-Fees.pdf',
    html: () => `${CSS}<div class="pf"><div class="hd"><small>Citizen's Charter</small><b>SCHEDULE OF SERVICE FEES UNDER D.O. 07-00</b><small>New Collection Rate @ USD1.00 = JPY150 Effective 01 October 2024</small></div>
      <div class="sec">Visa</div>
      <div class="row"><span>Transit Visa, not more than 72 hours of stay (9b) — Visa Free Nationals</span><span>¥ 3,000.00</span></div>
      <div class="row"><span>Treaty Trader/Investor Visa (9d)</span><span>¥ 60,000.00</span></div>
      <div class="row" id="fee9f"><span><b>Student Visa (9f)</b></span><span><b>¥ 37,500.00</b></span></div>
      <div class="row"><span>Pre-Arranged Employment (9g)</span><span>¥ 60,000.00</span></div>
      <div class="row"><span>Volunteer/Special Non-Immigrant 47(a)(2)</span><span>¥ 60,000.00</span></div>
      </div>`,
  },
  ph_visa: {
    url: 'https://tokyo.philembassy.net/consular-section/services/visa/',
    html: () => `${CSS}<div class="pe">${TOP}<div class="crumb">Home » Consular Section » Services » Visa</div><div class="wrap"><h1>Visa</h1>
      <p>General Information · Visa-Free Entry for Temporary Visits · Visa Application Process · Non-Immigrant Visa Requirements · Non-Quota Immigrant Visa</p>
      <h2>VISA UNIT BUSINESS HOURS:</h2><p>Click here for Consular Business Hours page.</p>
      <div class="warn" id="reminder"><b>IMPORTANT REMINDER:</b><br>Applications with incomplete requirements will not be accepted. Approved visa will be released after five working days.</div>
      </div></div>`,
  },
};
