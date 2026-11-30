// Redrawn screens for the Canada study permit video, from what the official pages show (checked 2026-11-29):
//   canada.ca …/study-permit/eligibility/study-without-permit.html, …/get-documents.html, …/apply.html (Outside Canada → Online),
//   canada.ca …/application/account.html (IRCC secure account) and clegc-gckey.gc.ca (Welcome to GCKey).
// Stopped at GCKey "Sign Up" (terms, username, password). Text as on the pages; the flag and wordmark are left out.

const CSS = `<style>
.cn { font-family: "Noto Sans", "Helvetica Neue", Arial, "Yu Gothic UI", sans-serif; color: #333; background: #fff; min-height: 1000px; }
.cn .gov { height: 54px; display: flex; align-items: center; padding: 0 30px; border-bottom: 1px solid #ddd; font-weight: 700; font-size: 15px; color: #222; gap: 24px; }
.cn .gov small { font-weight: 400; color: #555; }
.cn .wrap { padding: 14px 30px; max-width: 1000px; }
.cn h1 { font-family: Lato, "Noto Sans", Arial, sans-serif; font-size: 32px; margin: 4px 0 14px; padding-bottom: 6px; border-bottom: 3px solid #af3c43; display: inline-block; color: #333; }
.cn h2 { font-size: 22px; margin: 16px 0 8px; } .cn h3 { font-size: 18px; margin: 12px 0 6px; }
.cn p { font-size: 16px; line-height: 1.55; margin: 0 0 10px; } .cn ul { margin: 0 0 12px; padding-left: 22px; font-size: 16px; line-height: 1.55; }
.cn .det { border: 1px solid #ccc; border-radius: 4px; padding: 8px 14px; margin: 6px 0; font-size: 16px; } .cn .det b { color: #284162; }
.cn .num { display: flex; gap: 14px; margin: 10px 0; } .cn .num i { flex: none; width: 30px; height: 30px; border-radius: 50%; background: #26374a; color: #fff; font-style: normal; font-weight: 700; display: grid; place-items: center; }
.cn .num b { display: block; font-size: 17px; } .cn .num .tag { display: inline-block; font-size: 12px; font-weight: 700; padding: 1px 8px; margin-left: 8px; border-radius: 3px; background: #e1e4e7; color: #333; } .cn .num .tag.req { background: #26374a; color: #fff; }
.cn .radio { display: flex; align-items: center; gap: 10px; font-size: 16px; margin: 6px 0; } .cn .radio i { width: 22px; height: 22px; border-radius: 50%; border: 2px solid #333; position: relative; }
.cn .radio.on i::after { content: ''; position: absolute; inset: 4px; border-radius: 50%; background: #26374a; }
.cn .btn { display: inline-block; background: #26374a; color: #fff; font-size: 16px; padding: 9px 16px; border-radius: 4px; }
.cn .alert { border-left: 6px solid #ee7100; background: #fff7f0; padding: 10px 14px; margin: 10px 0; font-size: 15px; }
.gk { font-family: Arial, sans-serif; color: #333; background: #fff; min-height: 900px; }
.gk .nav { height: 40px; background: #26374a; color: #fff; display: flex; align-items: center; justify-content: space-around; font-size: 14px; }
.gk .bc { font-size: 13px; padding: 8px 30px; border-bottom: 1px solid #ddd; }
.gk h1 { font-size: 30px; margin: 14px 30px 12px; padding-bottom: 6px; border-bottom: 1px solid #af3c43; }
.gk .box { margin: 0 30px; border: 1px solid #ddd; display: flex; }
.gk .l { flex: 2; padding: 16px 24px; border-right: 1px solid #ddd; } .gk .r { flex: 1; padding: 16px 20px; font-size: 14px; }
.gk h2 { font-size: 20px; margin: 0 0 10px; } .gk label { display: block; font-size: 14px; margin: 8px 0 4px; } .gk label b { font-weight: 700; }
.gk .inp { display: block; height: 32px; border: 1px solid #aaa; padding: 6px 8px; font-size: 14px; width: 100%; }
.gk .btn { display: inline-block; background: #335075; color: #fff; padding: 8px 26px; font-size: 14px; margin-top: 14px; } .gk .btn.alt { background: #eaebed; color: #333; }
</style>`;

const GOV = '<div class="gov">Government of Canada <small>Gouvernement du Canada</small></div>';

export const SCENES = {
  cn_without: {
    url: 'https://www.canada.ca/en/immigration-refugees-citizenship/services/study-canada/study-permit/eligibility/study-without-permit.html',
    html: () => `${CSS}<div class="cn">${GOV}<div class="wrap"><h1>Who can study without a permit</h1>
      <p>Most foreign nationals need a study permit to study in Canada. The cases below are exceptions.</p>
      <div class="det" id="short"><b>▾ Short-term students</b><p style="margin:6px 0 0">You don’t need a study permit if you’re coming to Canada for a program that lasts 6 months or less.</p></div>
      <div class="det"><b>▸ Minor children in Canada</b></div><div class="det"><b>▸ Workers who can study without a study permit</b></div>
      <h2>Why you may still want to get a study permit</h2>
      <p id="work">If you don’t have a study permit, you can’t work while you’re studying in Canada. In this case, you need to apply for a work permit.</p>
      </div></div>`,
  },
  cn_docs: {
    url: 'https://www.canada.ca/en/immigration-refugees-citizenship/services/study-canada/study-permit/get-documents.html',
    html: () => `${CSS}<div class="cn">${GOV}<div class="wrap"><h1>Get the right documents</h1>
      <div class="num" id="d1"><i>1</i><div><b>Get your letter of acceptance <span class="tag req">Always required</span></b>Your school will give you a letter of acceptance. Upload this to your online application.</div></div>
      <div class="num" id="d2"><i>2</i><div><b>Apply for a provincial or territorial attestation letter <span class="tag">Needed in most cases</span></b>Get a provincial or territorial attestation letter (PAL/TAL) from your school.</div></div>
      <div class="num" id="d3"><i>3</i><div><b>Show proof of identity <span class="tag req">Always required</span></b>a copy of a valid passport or travel document · 2 recent passport size photos</div></div>
      <div class="num" id="d4"><i>4</i><div><b>Show proof of funds <span class="tag req">Always required</span></b>To support yourself and any family members coming with you, you must show proof of funds.</div></div>
      <div class="num" id="d5"><i>5</i><div><b>Write a letter of explanation <span class="tag">Recommended</span></b>You must explain why you want to study in Canada.</div></div>
      <div class="num" id="d6"><i>6</i><div><b>Get a medical exam <span class="tag">Check if needed</span></b>You may need a medical exam if you plan to stay in Canada for more than 6 months.</div></div>
      </div></div>`,
  },
  cn_apply: {
    url: 'https://www.canada.ca/en/immigration-refugees-citizenship/services/study-canada/study-permit/apply.html',
    html: () => `${CSS}<div class="cn">${GOV}<div class="wrap"><h1>How to apply</h1>
      <p id="online">If you’re applying for a study permit, you must apply online, whether you’re outside of Canada or already in Canada.</p>
      <p style="margin-top:8px">Where are you applying from? (required)</p><span class="radio" id="r_out"><i></i>Outside Canada</span><span class="radio"><i></i>Within Canada</span>
      <h2>Apply online from outside Canada</h2>
      <div id="need"><h3>Step 1: Make sure you have what you need</h3><p>To apply online, you’ll need: a scanner or camera to create electronic copies of your documents · a valid credit or debit card.</p></div>
      <div id="fees"><h3>Step 4: Know the fees you have to pay</h3><p>In most cases, your fees will include processing fees and biometrics. We’ll ask you to pay your fees at the end of your application.</p></div>
      <div id="eta"><h3>Step 5: Create your online account or sign in</h3><p>If you need an electronic travel authorization (eTA) or visa, we’ll issue it automatically at the same time as your study permit.</p></div>
      <span class="btn" id="cont">Continue to IRCC secure account</span>
      </div></div>`,
  },
  cn_account: {
    url: 'https://www.canada.ca/en/immigration-refugees-citizenship/services/application/account.html',
    html: () => `${CSS}<div class="cn">${GOV}<div class="wrap"><h1>IRCC secure account : Sign in</h1>
      <div class="alert" id="pal"><b>Study permit applicants</b><br>Most students must include a provincial attestation letter (PAL) from the province or territory where they plan to study with their study permit application. In most cases, if you apply without a PAL, your application will be returned with fees.</div>
      <h2>Sign in</h2>
      <div class="det" id="gck"><b>GCKey username and password</b><p style="margin:6px 0 0"><span class="btn" id="gckbtn">GCKey Sign-In</span></p></div>
      <div class="det"><b>Canadian Interac® Sign-In Partner</b><p style="margin:6px 0 0"><span class="btn">bank Sign-In</span></p></div>
      </div></div>`,
  },
  gk_welcome: {
    url: 'https://clegc-gckey.gc.ca/j/eng/l',
    html: () => `${CSS}<div class="gk"><div class="nav"><span>Definitions</span><span>Frequently Asked Questions (FAQ)</span><span>Help</span></div>
      <div class="bc">Home ➔ Sign In / Sign Up</div><h1>Welcome to GCKey</h1>
      <div class="box"><div class="l"><h2>Sign In</h2><label><b>Username: (required)</b></label><span class="inp"></span><label><b>Password: (required)</b></label><span class="inp"></span>
        <span class="btn">Sign In</span> <span class="btn alt">Clear All</span></div>
      <div class="r"><h2>Simple Secure Access</h2><p>A simple way to securely access Government of Canada online services.</p><p>One username.<br>One password.</p>
        <span class="btn" id="signup">Sign Up</span></div></div></div>`,
  },
};
