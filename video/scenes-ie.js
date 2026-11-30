// Redrawn screens for the Ireland working holiday + IRP video, from what the official pages show (checked 2026-11-29):
//   ireland.ie/en/japan/tokyo/services/visas/working-holiday-programme/ (Embassy of Ireland, Japan; dates and PDF list)
//   irishimmigration.ie …/how-to-register-your-immigration-permission-for-the-first-time/required-documents/
// The application steps follow the embassy's "How to make an application" guide, as already cited in Sello's catalog (S.ieWH).
// The harp logo is left out.

const CSS = `<style>
.ie { font-family: "Source Sans 3", Arial, "Yu Gothic UI", sans-serif; color: #1d1d1b; background: #fff; min-height: 1100px; }
.ie .top { height: 64px; background: #004d44; color: #fff; display: flex; align-items: center; padding: 0 40px; font-size: 20px; font-weight: 700; gap: 16px; }
.ie .top small { font-size: 14px; font-weight: 400; opacity: .85; }
.ie .wrap { padding: 18px 40px; max-width: 1000px; }
.ie h1 { font-size: 36px; margin: 4px 0 12px; color: #004d44; } .ie h2 { font-size: 22px; margin: 16px 0 8px; color: #004d44; }
.ie p { font-size: 16px; line-height: 1.55; margin: 0 0 10px; }
.ie .pdf { display: flex; justify-content: space-between; border-bottom: 1px solid #ddd; padding: 9px 4px; font-size: 16px; } .ie .pdf span { color: #555; font-size: 14px; }
.ie .pdf b { color: #004d44; }
.ie .date { border-left: 5px solid #004d44; background: #eef5f3; padding: 10px 14px; margin: 8px 0; font-size: 15.5px; line-height: 1.5; }
.isd { font-family: Arial, sans-serif; color: #222; background: #fff; min-height: 1100px; }
.isd .top { height: 66px; background: #1b365d; color: #fff; display: flex; align-items: center; padding: 0 40px; font-size: 19px; font-weight: 700; }
.isd .wrap { padding: 18px 40px; max-width: 1000px; }
.isd h1 { font-size: 32px; margin: 4px 0 12px; color: #1b365d; } .isd h2 { font-size: 21px; margin: 14px 0 6px; color: #1b365d; }
.isd p { font-size: 16px; line-height: 1.55; margin: 0 0 10px; } .isd ul { margin: 0 0 10px; padding-left: 22px; font-size: 15.5px; line-height: 1.55; }
.isd .box { background: #f1f4f8; padding: 12px 16px; margin: 10px 0; }
</style>`;

export const SCENES = {
  ie_wh: {
    url: 'https://www.ireland.ie/en/japan/tokyo/services/visas/working-holiday-programme/',
    html: () => `${CSS}<div class="ie"><div class="top">Ireland.ie <small>Embassy of Ireland, Japan</small></div><div class="wrap"><h1>Working Holiday Programme</h1>
      <p id="about">The Working Holiday Programme is an initiative by the Irish and Japanese Governments and enables young Japanese people to take extended holidays in Ireland for up to a year, and to work to supplement their travel.</p>
      <div id="pdfs"><div class="pdf" id="howto"><b>How to make an application in Japanese 申請のご案内（和文）</b><span>pdf 845.6 KB</span></div>
      <div class="pdf" id="form"><b>Application Form 申請書 ＊最終頁に和訳付</b><span>pdf 1.1 MB</span></div>
      <div class="pdf"><b>Working Holiday Guide ワーキングホリデーガイド</b><span>pdf 5.9 MB</span></div>
      <div class="pdf"><b>Frequently Asked Questions (FAQ) よくある質問</b><span>pdf 141.8 KB</span></div></div>
      <h2>2026 Application Dates</h2>
      <div id="dates"><div class="date">First application period (for applicants that wish to travel to Ireland before 30th September 2026): Thursday 15 January to Friday 6 February 2026</div>
      <div class="date">Second application period (for applicants that wish to travel to Ireland after 1st October 2026 and before 20th March 2027): Wednesday 15 to Friday 31 July 2026</div></div>
      </div></div>`,
  },
  ie_irp: {
    url: 'https://www.irishimmigration.ie/registering-your-immigration-permission/how-to-register-your-immigration-permission-for-the-first-time/required-documents/',
    html: () => `${CSS}<div class="isd"><div class="top">Immigration Service Delivery</div><div class="wrap"><h1>Required Documents</h1>
      <p id="who">If you are from a country outside the European Union or Switzerland and come to Ireland to work, study, live or join family for more than 90 days, you must register your immigration permission.</p>
      <p id="appt">Please register for or log into your personal Customer Service account to book an appointment. Please note that appointments can only be made after your arrival in Ireland.</p>
      <div class="box" id="docs"><h2 style="margin-top:0">First Time Registrations</h2><ul><li>Original documents including private medical insurance with the required cover, if applicable.</li><li>Proof of address</li>
      <li>The corresponding landing stamp to the permission you wish to register</li></ul></div>
      <h2>Registration fees</h2><p id="fee">The amount of €300 is prescribed. You can pay this fee by credit or debit card only.</p>
      </div></div>`,
  },
};
