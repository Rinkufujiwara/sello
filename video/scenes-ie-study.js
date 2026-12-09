// Redrawn screens for the Ireland study (Japanese nationals, non-EEA) video, from what the official pages show (checked 2026-12-09):
//   irishimmigration.ie/coming-to-study-in-ireland/study-in-ireland-travel-path/ (incl. "Visa & Non-Visa Required Nationalities": Japan – No)
//   irishimmigration.ie/at-the-border/entry-for-non-eu-non-eea-non-swiss-and-non-uk-nationals/
//   irishimmigration.ie/registering-your-immigration-permission/how-to-register-your-immigration-permission-for-the-first-time/information-on-registering-your-immigration-permission-for-the-first-time/
//   irishimmigration.ie/burgh-quay-appointments/
//   irishimmigration.ie/registering-your-immigration-permission/how-to-register-your-immigration-permission-for-the-first-time/required-documents/ (Stamp 2, Registration fees)
// Stopped before logging in to the Customer Service account. Logos left out.

const CSS = `<style>
.isd { font-family: Lato, Arial, "Yu Gothic UI", sans-serif; color: #1a1a1a; background: #fff; min-height: 1100px; }
.isd .top { height: 62px; background: #004d44; color: #fff; display: flex; align-items: center; padding: 0 40px; font-weight: 700; font-size: 18px; gap: 18px; }
.isd .top small { font-weight: 400; font-size: 14px; opacity: .85; }
.isd .crumb { padding: 10px 40px; font-size: 14px; color: #555; background: #f1f5f4; }
.isd .wrap { padding: 16px 40px; max-width: 1000px; }
.isd h1 { font-size: 32px; margin: 4px 0 12px; color: #004d44; line-height: 1.2; }
.isd h2 { font-size: 21px; margin: 16px 0 8px; color: #004d44; }
.isd p { font-size: 16px; line-height: 1.55; margin: 0 0 10px; } .isd ul { margin: 0 0 10px; padding-left: 22px; font-size: 16px; line-height: 1.6; }
.isd .box { background: #eaf3f1; border-left: 5px solid #004d44; padding: 10px 14px; margin: 10px 0; font-size: 16px; line-height: 1.5; }
.isd .q { margin: 12px 0 4px; font-weight: 700; font-size: 16px; }
.isd .sel { position: relative; display: inline-block; min-width: 420px; padding: 8px 34px 8px 12px; border: 1px solid #889; font-size: 15px; background: #fff; }
.isd .sel::after { content: '▾'; position: absolute; right: 12px; top: 7px; }
.isd .drop { display: none; position: absolute; left: 0; top: 100%; z-index: 5; background: #fff; border: 1px solid #889; box-shadow: 0 6px 18px rgba(0,0,0,.18); min-width: 100%; }
.isd .drop div { padding: 6px 12px; white-space: nowrap; } .isd .drop div.on { background: #004d44; color: #fff; }
.isd .sel.open .drop { display: block; }
.isd table { border-collapse: collapse; font-size: 15px; margin: 6px 0 10px; } .isd td, .isd th { border-bottom: 1px solid #ccd; padding: 6px 14px; text-align: left; }
.isd .two { display: flex; gap: 16px; } .isd .two > div { flex: 1; }
.isd .btn { display: inline-block; background: #004d44; color: #fff; padding: 10px 20px; font-size: 16px; }
</style>`;

const TOP = '<div class="top">Immigration Service Delivery <small>Department of Justice, Home Affairs and Migration</small></div>';
const drop = items => `<div class="drop">${items.map(x => `<div>${x}</div>`).join('')}</div>`;

export const SCENES = {
  ie_path: {
    url: 'https://www.irishimmigration.ie/coming-to-study-in-ireland/study-in-ireland-travel-path/',
    html: () => `${CSS}<div class="isd">${TOP}<div class="crumb">Home › Coming to study in Ireland › Study in Ireland – Travel Path</div><div class="wrap"><h1>Study in Ireland – Travel Path</h1>
      <ul id="need"><li>If you want to study in Ireland and are a non-EEA/non Swiss national, you will need to have a letter of enrolment and have paid your fees</li>
      <li>Depending on your nationality, you may also require a visa</li>
      <li>If you are planning to stay longer than 90 days you will also have to register.</li></ul>
      <p class="q">What would you like to do?</p>
      <span class="sel" id="what"><span class="v">Please select one of the below options.</span>${drop(['I want to do a degree programme', 'I want to do a PhD', 'I want to do a diploma', 'I want to do a language course'])}</span>
      <p class="q">Are you from a visa required or non-visa required country?</p>
      <span class="sel" id="visa"><span class="v">Please select one of the below options.</span>${drop(['Visa Required Country', 'Non-Visa Required Country'])}</span>
      <div class="box" id="japan"><b>Visa &amp; Non-Visa Required Nationalities</b>
        <table><tr><th>Nationality</th><th>Do you require a Visa?</th></tr><tr><td>Japan</td><td>No</td></tr></table></div>
      <p id="present" class="box">You can travel to Ireland, you must present your passport, letter of enrolment and other relevant documents to the Irish Immigration Officer.</p>
      </div></div>`,
  },
  ie_border: {
    url: 'https://www.irishimmigration.ie/at-the-border/entry-for-non-eu-non-eea-non-swiss-and-non-uk-nationals/',
    html: () => `${CSS}<div class="isd">${TOP}<div class="crumb">Home › At the border</div><div class="wrap"><h1>Entry for non-EU, non-EEA, non-Swiss and non-UK nationals</h1>
      <h2>What documents will need?</h2>
      <div id="docs"><p>You must be able to present to the Immigration Officer any documents necessary to explain the purpose of your visit. At a minimum, this includes:</p>
      <ul><li>Your passport</li><li>Visa (if necessary)</li><li>Boarding card.</li></ul></div>
      <div id="useful"><p>Other useful documents may include:</p>
      <ul><li>A travel itinerary</li><li>Proof of sufficient funds</li><li>Proof of health insurance that covers the duration of your intended stay</li><li>Details of your accommodation</li><li>Invitations or letters that help to explain the purpose of your visit.</li></ul></div>
      <h2>What happens if you are allowed to enter?</h2>
      <p id="stamp" class="box">The immigration officer will place a stamp in your passport which sets out the duration and conditions of your stay in the State. The duration of stay permitted is at the discretion of the immigration officer, up to a maximum of 3 months.</p>
      </div></div>`,
  },
  ie_reg_info: {
    url: 'https://www.irishimmigration.ie/registering-your-immigration-permission/how-to-register-your-immigration-permission-for-the-first-time/information-on-registering-your-immigration-permission-for-the-first-time/',
    html: () => `${CSS}<div class="isd">${TOP}<div class="crumb">Home › Registering your immigration permission › First time</div><div class="wrap"><h1>Information on registering your immigration permission for the first time</h1>
      <h2>What does registration mean?</h2>
      <p id="within90" class="box">You must register your permission within 90 days of arriving in Ireland.</p>
      <p id="seek">If you cannot get an appointment within this period do not worry, as we will not cancel your permission or expect you to leave the country while you are waiting to register. However, please note that you must be able to demonstrate that you have sought an appointment within this 90 day period.</p>
      <h2>How do I register my permission?</h2>
      <p id="office">Our Registration Office is located at: 13-14 Burgh Quay, Dublin 2, D02 XK70.</p>
      <p>During your registration appointment, you will:</p>
      <ul id="visit"><li>Have your documents reviewed.</li><li>Have your photograph and fingerprints taken.</li><li>Pay a fee if necessary.</li></ul>
      <h2>What happens next?</h2>
      <p id="card">We will post your IRP card to the address you give us. You should receive it within 10 working days.</p>
      </div></div>`,
  },
  ie_booking: {
    url: 'https://www.irishimmigration.ie/burgh-quay-appointments/',
    html: () => `${CSS}<div class="isd">${TOP}<div class="crumb">Home › Burgh Quay appointments</div><div class="wrap"><h1>Immigration Service Delivery Registration Office Appointment Booking System</h1>
      <p>13-14 Burgh Quay, Dublin 2, D02 XK70</p>
      <h2>First-time registration</h2>
      <p id="first">If you reside in the Republic of Ireland and wish to register a permission for the first time, please register for or log into your personal Customer Service account.</p>
      <p id="third" class="box">Any third party operator offering an appointment booking service for a fee is not operating on behalf of the Immigration Service and does not have an appointment to offer you.</p>
      <p id="over16">Please note – Appointments for individuals who are over sixteen years of age must be made by the individual who is to be registered.</p>
      <span class="btn" id="account">Customer Service account</span>
      </div></div>`,
  },
  ie_docs: {
    url: 'https://www.irishimmigration.ie/registering-your-immigration-permission/how-to-register-your-immigration-permission-for-the-first-time/required-documents/',
    html: () => `${CSS}<div class="isd">${TOP}<div class="crumb">Home › Registering your immigration permission › Required Documents</div><div class="wrap"><h1>Required Documents</h1>
      <p id="after" class="box">Please register for or log into your personal Customer Service account to book an appointment. Please note that appointments can only be made after your arrival in Ireland.</p>
      <div class="two"><div id="all"><h2>First Time Registrations</h2><ul><li>Original documents including private medical insurance with the required cover</li><li>Proof of address</li><li>The corresponding landing stamp to the permission you wish to register</li></ul></div>
      <div id="degree"><h2>Stamp 2 – degree student</h2><ul><li>The biometric page of your current valid passport(s)</li><li>A letter from your college/school dated on or after the date your course commenced</li><li>Proof that you have paid college/university fees</li><li>Private Medical Insurance … valid for 12 months, or if less than 12 months – for the duration of your stay. Please bring an original Policy document.</li></ul></div></div>
      <div id="funds" class="box">If you did not need a visa to come to Ireland, you must also prove that you can support yourself financially. You do this by showing at the time of arrival in the state you had direct access to:
        <ul style="margin:4px 0 0"><li>€10,000 for courses resulting in residence of greater than 8 months</li><li>€833 per month or €6,665 (in total) for courses resulting in residence of 8 months or less.</li></ul></div>
      <h2>Registration fees</h2>
      <p id="fee">The amount of <b>€300</b> is prescribed (S.I. No. 421/2025). You can pay this fee by credit or debit card only.</p>
      </div></div>`,
  },
};
