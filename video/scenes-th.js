// Redrawn screens for the Thailand e-Visa (Non-Immigrant ED) video, from what the official site shows (checked 2026-11-29):
//   thaievisa.go.th (How to apply online, visa category), /visa/non-immigrant-ed (To study, Bachelor's degree or higher),
//   /sign-up (Create Account). Stopped at the empty sign-up form. Emblem left out.

const CSS = `<style>
.th { font-family: Kanit, "Noto Sans Thai", Arial, "Yu Gothic UI", sans-serif; color: #2b2b2b; background: #f4f6fa; min-height: 1100px; }
.th .top { height: 62px; background: linear-gradient(90deg, #0b3d7a, #1565c0); color: #fff; display: flex; align-items: center; justify-content: space-between; padding: 0 36px; }
.th .top b { font-size: 18px; } .th .top b em { font-style: normal; color: #f3c74a; } .th .top small { display: block; font-size: 11px; font-weight: 400; opacity: .85; }
.th .top nav { display: flex; gap: 22px; font-size: 14px; align-items: center; } .th .top nav span.ca { background: #0d47a1; padding: 7px 12px; border-radius: 4px; }
.th .wrap { padding: 18px 36px; max-width: 1060px; }
.th h1 { font-size: 30px; margin: 4px 0 12px; color: #0b3d7a; } .th h2 { font-size: 20px; margin: 12px 0 8px; color: #0b3d7a; }
.th p { font-size: 16px; line-height: 1.5; margin: 0 0 10px; }
.th .steps { display: flex; gap: 10px; } .th .steps div { flex: 1; background: #fff; border-radius: 8px; padding: 14px 10px; text-align: center; font-size: 15px; box-shadow: 0 1px 4px rgba(0,0,0,.08); }
.th .steps i { display: grid; place-items: center; width: 34px; height: 34px; margin: 0 auto 8px; border-radius: 50%; background: #1565c0; color: #fff; font-style: normal; font-weight: 700; }
.th .cats { display: grid; grid-template-columns: repeat(4, 1fr); gap: 10px; margin-top: 10px; } .th .cats div { background: #fff; border-radius: 8px; padding: 12px; font-size: 14px; box-shadow: 0 1px 4px rgba(0,0,0,.08); } .th .cats b { display: block; font-size: 15px; color: #0b3d7a; }
.th .cats div.on { outline: 2px solid #1565c0; }
.th .note { font-size: 14px; color: #555; margin-top: 12px; }
.th .acc { background: #fff; border-radius: 8px; margin: 8px 0; padding: 12px 16px; box-shadow: 0 1px 4px rgba(0,0,0,.08); font-size: 15px; } .th .acc > b { color: #0b3d7a; font-size: 16px; }
.th ol { margin: 6px 0; padding-left: 22px; font-size: 15px; line-height: 1.55; }
.th .ent { display: flex; gap: 20px; font-size: 15px; } .th .ent b { display: block; font-size: 20px; color: #0b3d7a; }
.th .form { background: #fff; border-radius: 10px; padding: 18px 22px; max-width: 760px; box-shadow: 0 1px 6px rgba(0,0,0,.1); }
.th .grid2 { display: grid; grid-template-columns: 1fr 1fr; gap: 10px 16px; } .th .inp { border: 1px solid #c5ccd8; border-radius: 6px; height: 40px; padding: 9px 12px; font-size: 14px; color: #888; }
.th .tab { display: inline-block; background: #1565c0; color: #fff; padding: 6px 14px; border-radius: 4px; font-size: 14px; margin-bottom: 10px; }
.th .btn { display: inline-block; background: #1565c0; color: #fff; padding: 10px 28px; border-radius: 6px; font-size: 15px; margin-top: 12px; }
.th ul { margin: 6px 0; padding-left: 20px; font-size: 14px; line-height: 1.5; }
</style>`;

const TOP = `<div class="top"><b>THAI E-VISA <em>OFFICIAL WEBSITE</em><small>Ministry of Foreign Affairs of the Kingdom of Thailand</small></b>
  <nav><span>Language</span><span>User Manual</span><span>Sign In</span><span class="ca" id="ca">Create Account</span></nav></div>`;

export const SCENES = {
  th_home: {
    url: 'https://www.thaievisa.go.th/',
    html: () => `${CSS}<div class="th">${TOP}<div class="wrap"><h1>How to apply online</h1>
      <div class="steps" id="steps"><div><i>1</i>Create an account</div><div><i>2</i>Fill in an application form</div><div><i>3</i>Upload supporting documents</div>
      <div><i>4</i>Pay visa fee</div><div><i>5</i>Wait for the visa to be processed</div><div><i>6</i>e-Visa confirmation document sent by email</div></div>
      <h2>Visa Category</h2>
      <div class="cats"><div><b>Tourist Visas</b>Tourism, MICE, Medical treatment</div><div><b>Work &amp; Business Visas</b>Employment or Business</div><div class="on" id="study"><b>Studying Visas</b>Study visit and training</div><div><b>Long-Term Resident Visas</b>10 years visa for long term residents</div></div>
      <p class="note" id="note">*All applications are subject to approval and the Royal Thai Embassy or Consulate-General may request for an interview or additional documents. Please also note that the visa fees are non-refundable.</p>
      </div></div>`,
  },
  th_ed: {
    url: 'https://www.thaievisa.go.th/visa/non-immigrant-ed',
    html: () => `${CSS}<div class="th">${TOP}<div class="wrap"><h1>Studying Visas</h1>
      <div class="acc"><b>▸ To study (elementary to secondary level)</b></div>
      <div class="acc" id="ba"><b>▾ To study (Bachelor's degree or higher)</b>
        <p style="margin:8px 0 4px" id="check">Please check the relevant embassy/consulate's website for specifically required documents.</p>
        <ol id="docs"><li>Biodata page of Passport or Travel Document</li><li>Photograph taken within the last six months</li>
        <li>Document indicating current location (e.g., valid visa, proof of payment of airline tickets or accommodation, etc.)</li>
        <li>Financial evidence covering tuition fees and living expenses (e.g., bank statements for the last three months, sponsor letter)</li>
        <li>Letter from University</li><li>Letter confirming enrollment details from University signed by an authorized person</li></ol>
        <div class="ent" id="ent"><div>Number of Entries<b>Single</b></div><div>Validity of Visa<b>3 Months</b></div></div></div>
      <div class="acc"><b>▸ To study a short course (Thai or English language)</b></div><div class="acc" id="ex"><b>▸ Internship (Curricular internship) or Exchange student</b></div>
      </div></div>`,
  },
  th_signup: {
    url: 'https://www.thaievisa.go.th/sign-up',
    html: () => `${CSS}<div class="th">${TOP}<div class="wrap"><h1>Create Account</h1><p>Select account type to start using Thai E-Visa service</p>
      <div class="form"><span class="tab">INDIVIDUAL</span>
        <div class="grid2" id="fields"><span class="inp">First Name *</span><span class="inp">Family Name *</span><span class="inp">Nationality *</span><span class="inp">Contact No.*</span>
        <span class="inp" style="grid-column:1/3">E-mail *</span><span class="inp">Password *</span><span class="inp">Confirm password *</span></div>
        <div id="pw"><p style="margin:10px 0 0;font-size:14px">Password must :</p><ul><li>Be a minimum of 8 characters.</li><li>Include at least one lowercase letters (a-z)</li><li>Include at least one uppercase letters (A-Z)</li><li>Include at least one number (0-9)</li></ul></div>
        <span class="btn" id="create">Create Account</span></div>
      </div></div>`,
  },
};
