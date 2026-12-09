// Redrawn screens for the Hong Kong entry for study video, from what the official pages show (checked 2026-12-09):
//   https://www.immd.gov.hk/eng/services/visas/study.html,
//   https://www.immd.gov.hk/eng/forms/forms/id995a.html,
//   https://www.immd.gov.hk/pdforms/ID(E)996.pdf (Guidebook for Entry for Study in Hong Kong, ID(E) 996 (11/2025)).
// Text shortened from the pages; logos left out. No fee amount is shown because the study page and guidebook only point to the Fee Table.

const CSS = `<style>
.im { font-family: Arial, "Yu Gothic UI", sans-serif; color: #1a1a1a; background: #fff; min-height: 1100px; }
.im .top { height: 62px; background: #0b4f71; color: #fff; display: flex; align-items: center; padding: 0 40px; font-weight: 700; font-size: 18px; gap: 18px; }
.im .top small { font-weight: 400; font-size: 14px; opacity: .85; }
.im .crumb { padding: 10px 40px 0; font-size: 13px; color: #555; }
.im .wrap { padding: 12px 40px; max-width: 1000px; }
.im h1 { font-size: 30px; margin: 4px 0 12px; color: #0b4f71; }
.im h2 { font-size: 21px; margin: 16px 0 8px; color: #0b4f71; }
.im p { font-size: 16px; line-height: 1.55; margin: 0 0 10px; } .im ul { margin: 0 0 10px; padding-left: 22px; font-size: 16px; line-height: 1.6; }
.im .box { background: #eaf3f7; border-left: 5px solid #0b4f71; padding: 10px 14px; margin: 10px 0; font-size: 16px; line-height: 1.5; }
.im table { border-collapse: collapse; width: 100%; font-size: 15px; margin: 8px 0 12px; } .im td, .im th { border: 1px solid #c5d5de; padding: 8px 10px; text-align: left; vertical-align: top; } .im th { background: #eaf3f7; color: #0b4f71; }
.im .btn { display: inline-block; background: #0b4f71; color: #fff; padding: 10px 18px; font-weight: 700; font-size: 15px; margin: 4px 0 10px; }
.im .pdf { font-family: "Times New Roman", serif; }
</style>`;

const TOP = '<div class="top">Immigration Department <small>The Government of the Hong Kong Special Administrative Region</small></div>';

export const SCENES = {
  hk_study: {
    url: 'https://www.immd.gov.hk/eng/services/visas/study.html',
    html: () => `${CSS}<div class="im">${TOP}<div class="crumb">Home &gt; Visas &gt; Entry for Study</div><div class="wrap"><h1>Entry for Study</h1>
      <h2>Eligibility Criteria</h2>
      <p>An application for a visa/entry permit to enter the HKSAR for study may be favourably considered if:</p>
      <p id="exch" class="box">the applicant is admitted on exchange in full-time locally-accredited local or non-local programmes for not more than one year at undergraduate or above level</p>
      <h2>Application Procedures</h2>
      <p id="sponsor">The applicant should nominate a local sponsor. A local sponsor can either be the educational institution granting the acceptance or an individual.</p>
      <p id="forms" class="box">Applicant should complete application form <b>ID 995A</b>. Sponsor should complete application form <b>ID 995B</b>.</p>
      <div id="submit"><p><b>Online Submission</b> — Click here for online submission of application and uploading supporting documents.</p>
      <p><b>Other Means of Submission</b> — Completed application forms and all supporting documents can also be submitted by the applicant or the local sponsor by post directly or through the local sponsor in the HKSAR.</p></div>
      <p id="time"><b>Processing Time</b> — It normally takes six weeks to process a visa/entry permit application for study upon receipt of all the required documents.</p>
      </div></div>`,
  },
  hk_form: {
    url: 'https://www.immd.gov.hk/eng/forms/forms/id995a.html',
    html: () => `${CSS}<div class="im">${TOP}<div class="crumb">Home &gt; Forms &gt; Visas</div><div class="wrap"><h1>Application for Entry for Study in Hong Kong (to be completed by the applicant)</h1>
      <table><tr><th>Form No.</th><td>ID 995A</td></tr><tr><th>Language</th><td>Chinese and English</td></tr><tr><th>No. of pages</th><td>7</td></tr></table>
      <span class="btn" id="dl">Download Form (PDF, 1.57 MB)</span>
      <p id="guide" class="box">Please read the Guidebook for Entry for Study in Hong Kong [ID(E) 996] before completing the form.</p>
      <p id="mail"><b>Mailing address</b> — Receipt and Despatch Unit, Immigration Department, Ground Floor, Administration Tower, Immigration Headquarters, 61 Po Yap Road, Tseung Kwan O, New Territories</p>
      <p>Underpaid mail items will not be accepted by the Immigration Department.</p>
      </div></div>`,
  },
  hk_guide: {
    url: 'https://www.immd.gov.hk/pdforms/ID(E)996.pdf',
    html: () => `${CSS}<div class="im pdf"><div class="wrap"><p style="text-align:center;margin-top:16px">Immigration Department<br>Guidebook for Entry for Study in Hong Kong — ID(E) 996 (11/2025)</p>
      <h2>VIII. Checklist of Forms and Documents to be Submitted</h2>
      <div id="docs"><p><b>(A) by the Applicant</b></p><ul><li>Application for Entry for Study in Hong Kong (ID 995A)</li><li>The applicant's recent photograph (affixed on page 2 of ID 995A)</li>
      <li>Copy of the applicant's valid travel document</li><li>A letter of acceptance from the educational institution</li>
      <li id="money">Copy of proof of the applicant's financial support, e.g. bank statements [if the sponsor is the educational institution]</li></ul></div>
      <p id="trans" class="box">Where a document is not in Chinese or English, it must be accompanied by a Chinese or English translation certified as a true translation.</p>
      <h2>Payment of Fees</h2>
      <p id="pay">Upon approval of the applications, the notification of the application result issued by the ImmD will include a webpage link for payment. After payment, applicants can instantly download or print the "e-Visa" by themselves.</p>
      <h2>IV. Travel Documentation Requirement</h2>
      <p id="arrive" class="box">Upon immigration arrival clearance in the HKSAR, an "e-Visa" holder should present his/her valid travel document and the "e-Visa" saved on a personal mobile device or printed on a sheet of A4 white paper, and scan the encrypted QR code on the "e-Visa" with the optical reader at an immigration counter.</p>
      </div></div>`,
  },
};
