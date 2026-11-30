// Redrawn pages for the China (study, X1) visa video (checked 2026-11-29):
//   www.visaforchina.cn/TYO4_EN/tongzhigonggao/552373952832475169.html — "Online Chinese Visa Application Procedure"
//   pdf.visaforchina.cn/TYO4_EN/…/552373952811503640.html — "(X1) Long term study (more than 180 days)" (2026-08-26)
// Both are the Chinese Visa Application Service Center in Tokyo. The account and form screens need an account, so they
// are not drawn: only these official pages. Logos are left out.

const CSS = `<style>
.cv { font-family: Arial, "Microsoft YaHei", "Yu Gothic UI", sans-serif; color: #222; background: #fff; min-height: 1400px; font-size: 16px; line-height: 1.7; display: flex; }
.cv .side { width: 210px; background: #f5f7fb; padding: 18px 16px; font-size: 14px; color: #1f3c74; }
.cv .side b { display: block; margin: 10px 0 6px; } .cv .side div { padding: 5px 0; color: #444; }
.cv .body { flex: 1; }
.cv .top { height: 62px; display: flex; align-items: center; gap: 16px; padding: 0 26px; border-bottom: 1px solid #e3e3e3; font-weight: 700; color: #1f3c74; }
.cv .main { padding: 14px 30px; }
.cv h1 { font-size: 24px; margin: 4px 0 4px; } .cv .date { font-size: 13px; color: #888; margin-bottom: 8px; }
.cv h2 { font-size: 20px; color: #2b6cb0; text-align: center; margin: 14px 0 8px; }
.cv p { margin: 0 0 7px; } .cv .red { color: #d42; }
</style>`;

const SIDE = '<div class="side"><b>Visa Services</b><div>Home</div><div>Visa Category</div><div>News</div><b>Services for China</b></div>';
const frame = (title, date, inner) => `${CSS}<div class="cv">${SIDE}<div class="body"><div class="top">Chinese Visa Application Service Center · Tokyo</div><div class="main"><h1>${title}</h1><div class="date">${date}</div>${inner}</div></div></div>`;

export const SCENES = {
  cn_x1: {
    url: 'https://pdf.visaforchina.cn/TYO4_EN/qianzhengyewu/jichuzhishi/banliliucheng/552373952811503640.html',
    html: () => frame('(X1) Long term study (more than 180 days)', '2026-08-26', `
      <p id="x1">According to the notice from the Embassy of the People’s Republic of China in Japan, starting from June 30, 2025, applicants are required to complete the Online Visa Application Form and upload supporting documents through the website of the Chinese Visa Application Service Center in Tokyo.</p>
      <p id="x2">After the online review has been approved, applicants should bring the “Visa Application Certificate” to the Chinese Visa Application Service Center in Tokyo to submit their passport and other required documents and make the payment. <b>No appointment is required.</b></p>
      <p id="pp"><b>1. Passport:</b> valid for at least six months from the date of application and contain at least two blank visa pages, accompanied by a photocopy of the passport’s personal information page.</p>
      <p id="photo"><b>Photo:</b> taken within the last 6 months, frontal view, color, no hat, white background, 2-inch size (48mm × 33mm).</p>
      <p id="sup"><b>II. Supporting Documents</b> — 1. Admission Letter issued by a school or other entities in China. 2. “Confirmation Form for Study in China” (Form JW201 or JW202)</p>
      <p id="rp"><b>Kind reminder:</b> Holders of X1 Visa shall, within 30 days from the date of their entry, apply to the exit/entry administrations of public security organs … for foreigners’ residence permits.</p>`),
  },
  cn_step1: {
    url: 'https://www.visaforchina.cn/TYO4_EN/tongzhigonggao/552373952832475169.html',
    html: () => frame('Online Chinese Visa Application Procedure', '2026-08-26', `
      <h2>Application STEP 1: Online Submission</h2>
      <p id="loc">This website is for applicants who are applying for a Chinese visa in <span class="red">Tokyo</span>. Please make sure you have chosen the correct location.</p>
      <p id="s1">1. Create an account and sign in. (Check the top right corner of the page)</p>
      <p id="s2">2. Complete the Online Visa Application Form.</p>
      <p id="s3">3. Upload all supporting documents, including your passport(s), photo(s), and other required documents, then click the "Submit" button.</p>
      <p id="s4">4. On the "Confirm Payment" page, click "Submit" again, otherwise the status will remain "PENDING PAYMENT". Note: Online payment is not yet available.</p>
      <p id="s5">5. Wait for the online review to be approved. (Only after the online review has been approved should you submit your passport at the Chinese Visa Application Service Center in Tokyo.)</p>`),
  },
  cn_review: {
    url: 'https://www.visaforchina.cn/TYO4_EN/tongzhigonggao/552373952832475169.html',
    html: () => frame('Online Chinese Visa Application Procedure', '2026-08-26', `
      <p id="r0">Please log in to your personal account and check the status of your application: "Personal Centre" → "Visa" → "Completed".</p>
      <p id="r1">5.1 You might receive an email stating you should upload additional documents or make other modifications, and the status will be "To be modified" or "Supplementary documents to be provided".</p>
      <p id="r2">5.2 You might receive a confirmation email when the application has been approved online, and the status will be shown as “Online review completed”. Please print the attached "Visa Application Certificate" from the email and bring it.</p>
      <p id="r3">Note: Receiving an email stating that your online review has been approved does not mean your visa has been issued.</p>`),
  },
  cn_step2: {
    url: 'https://www.visaforchina.cn/TYO4_EN/tongzhigonggao/552373952832475169.html',
    html: () => frame('Online Chinese Visa Application Procedure', '2026-08-26', `
      <h2>Application STEP 2: Submit visa application documents and Payment at our center</h2>
      <p id="hours">Offline Submission after Online Approval (No Appointment Required) — Monday–Friday. Visa application and Payment: 9:00–15:00</p>
      <p id="bring">1) Visa Application Certificate (attached to the approval email). 2) Original current passport and old passport(s) issued within the last 5 years.</p>
      <p id="fp">Note：All applicants holding ordinary passports will be requested to have their fingerprints collected.</p>
      <p id="pay">2. Payment — in cash (Japanese yen) or by debit/credit card at the Visa Application Center.</p>
      <h2>Application STEP 3: Collection</h2>
      <p id="col">Collection is on the 4th working day for the Regular service. Please collect your passport by presenting the original Pick-up Form issued at the time of application submission.</p>`),
  },
};
