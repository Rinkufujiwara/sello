// Redrawn screens for the UK Student visa video, from what the official pages show (checked 2026-11-29):
//   www.gov.uk/student-visa, /documents-you-must-provide, /apply-online
//   apply-to-visit-or-stay-in-the-uk.homeoffice.gov.uk (the sorting questions) and visas-immigration.service.gov.uk
//   (biometrics country, VAC check, the Student visa form's start page). Stopped before "Apply now" (account and e-mail).
// Text as on the pages; the crown and the royal arms are left out.

const CSS = `<style>
.gv { font-family: Arial, "Helvetica Neue", "Yu Gothic UI", sans-serif; color: #0b0c0c; background: #fff; min-height: 1000px; }
.gv .hd { height: 52px; background: #1d70b8; color: #fff; display: flex; align-items: center; gap: 40px; padding: 0 30px; font-weight: 700; font-size: 22px; }
.gv .hd span { font-size: 16px; font-weight: 700; }
.gv .beta { margin: 0 30px; padding: 8px 0; border-bottom: 1px solid #b1b4b6; font-size: 13px; } .gv .beta b { background: #1d70b8; color: #fff; padding: 1px 6px; margin-right: 8px; font-weight: 400; }
.gv .wrap { padding: 16px 30px; max-width: 980px; }
.gv .cap { color: #505a5f; font-size: 17px; margin: 0 0 2px; }
.gv h1 { font-size: 34px; margin: 0 0 14px; line-height: 1.15; } .gv h2 { font-size: 22px; margin: 18px 0 8px; }
.gv p { font-size: 16px; line-height: 1.5; margin: 0 0 10px; } .gv ul { margin: 0 0 12px; padding-left: 22px; font-size: 16px; line-height: 1.55; }
.gv .toc { display: flex; flex-wrap: wrap; gap: 4px 22px; font-size: 14px; color: #1d70b8; margin: 0 0 14px; } .gv .toc .on { color: #0b0c0c; font-weight: 700; }
.gv .start { display: inline-flex; align-items: center; gap: 10px; background: #00703c; color: #fff; font-weight: 700; font-size: 19px; padding: 9px 18px; box-shadow: 0 2px 0 #002d18; }
.gv .btn { display: inline-block; background: #00703c; color: #fff; font-size: 17px; padding: 8px 14px; box-shadow: 0 2px 0 #002d18; margin-top: 14px; }
.gv .radio { display: flex; align-items: center; gap: 12px; font-size: 17px; margin: 10px 0; }
.gv .radio i { width: 34px; height: 34px; border-radius: 50%; border: 2px solid #0b0c0c; position: relative; flex: none; }
.gv .radio.on i::after { content: ''; position: absolute; inset: 7px; border-radius: 50%; background: #0b0c0c; }
.gv .inp { display: block; width: 300px; height: 38px; border: 2px solid #0b0c0c; padding: 6px 8px; font-size: 18px; }
.gv .hint { color: #505a5f; font-size: 16px; margin: 0 0 8px; }
.gv .warn { display: flex; gap: 14px; font-weight: 700; font-size: 16px; margin: 6px 0 16px; } .gv .warn i { flex: none; width: 34px; height: 34px; border-radius: 50%; background: #0b0c0c; color: #fff; font-style: normal; display: grid; place-items: center; font-size: 22px; }
.gv .tag { border-left: 5px solid #b1b4b6; padding: 4px 12px; font-weight: 700; margin: 8px 0 12px; }
</style>`;

const HD = (svc = '') => `<div class="hd">GOV.UK${svc ? `<span>${svc}</span>` : ''}</div>`;
const TOC = on => `<div class="toc">${['Overview', 'Your course', 'Money you need', 'Knowledge of English', "Documents you'll need to apply", 'Apply online'].map(x => `<span class="${x === on ? 'on' : ''}">${x}</span>`).join('')}</div>`;

export const SCENES = {
  gv_overview: {
    url: 'https://www.gov.uk/student-visa',
    html: () => `${CSS}<div class="gv">${HD()}<div class="wrap"><h1>Student visa</h1>${TOC('Overview')}
      <div id="who"><p>You can apply for a Student visa to study in the UK if you’re 16 or over and you:</p>
      <ul><li>have been offered a place on a course by a licensed student sponsor</li><li>have enough money to support yourself and pay for your course</li><li>can speak, read, write and understand English</li></ul></div>
      <div id="when"><h2>When to apply</h2><p>Applying from outside the UK — The earliest you can apply for a visa is 6 months before you start your course.</p>
      <p>You’ll usually get a decision on your visa within 3 weeks, if you’re outside the UK.</p></div>
      <div id="fee"><h2>Fees</h2><p>It costs £558 to apply for a Student visa from outside the UK.</p><p>You’ll also have to pay the healthcare surcharge as part of your application.</p></div>
      </div></div>`,
  },
  gv_docs: {
    url: 'https://www.gov.uk/student-visa/documents-you-must-provide',
    html: () => `${CSS}<div class="gv">${HD()}<div class="wrap"><h1>Student visa</h1>${TOC("Documents you'll need to apply")}
      <h2>Documents you'll need to apply</h2>
      <div id="must"><p>When you apply for your Student visa you must provide:</p>
      <ul><li>a current passport or other valid travel documentation</li><li>a Confirmation of Acceptance for Studies (CAS) from your course provider</li></ul></div>
      <div id="may"><p>You may also need to provide:</p>
      <ul><li>proof you have enough money to support yourself and pay for your course</li><li>a valid ATAS certificate if your course and nationality require it</li><li>your tuberculosis test results</li></ul></div>
      </div></div>`,
  },
  gv_apply: {
    url: 'https://www.gov.uk/student-visa/apply-online',
    html: () => `${CSS}<div class="gv">${HD()}<div class="wrap"><h1>Student visa</h1>${TOC('Apply online')}
      <h2>Apply outside the UK</h2>
      <div id="id"><p>As part of your application, you’ll need to prove your identity. You’ll either:</p>
      <ul><li>use the ‘UK Immigration: ID Check’ app to scan your identity document - you’ll also create or sign into your UK Visas and Immigration (UKVI) account</li>
      <li>have your fingerprints and photo (biometric information) taken at a visa application centre</li></ul>
      <p>You’ll be told what you need to do when you apply.</p></div>
      <p id="save">Once you’ve started your application, you can save your form and complete it later.</p>
      <span class="start" id="startnow">Start now ›</span>
      </div></div>`,
  },
  uk_live: {
    url: 'https://apply-to-visit-or-stay-in-the-uk.homeoffice.gov.uk/sort/live-in-crown-dependency/student_out_uk',
    html: () => `${CSS}<div class="gv">${HD()}<div class="beta"><b>Beta</b>This is a new service</div><div class="wrap">
      <h1>Where are you planning to live?</h1>
      <span class="radio" id="r_gb"><i></i>England, Scotland, Wales or Northern Ireland</span><span class="radio"><i></i>Jersey, Guernsey or the Isle of Man</span>
      <span class="btn" id="cont">Continue</span></div></div>`,
  },
  uk_eea: {
    url: 'https://apply-to-visit-or-stay-in-the-uk.homeoffice.gov.uk/sort/has-eea-passport/student_out_uk',
    html: () => `${CSS}<div class="gv">${HD()}<div class="beta"><b>Beta</b>This is a new service</div><div class="wrap">
      <h1>Do you have a current EU, EEA or Swiss passport?</h1><p class="hint">The EEA includes the EU countries and Iceland, Liechtenstein and Norway</p>
      <div style="display:flex;gap:30px"><span class="radio"><i></i>Yes</span><span class="radio" id="r_no"><i></i>No</span></div>
      <span class="btn" id="cont">Continue</span></div></div>`,
  },
  uk_country: {
    url: 'https://visas-immigration.service.gov.uk/country-selection',
    html: () => `${CSS}<div class="gv">${HD('Visas and Immigration')}<div class="wrap">
      <h1>Select a country to provide your biometrics</h1>
      <p>To complete your application, you must provide your biometrics (fingerprints and a facial photograph) unless the route you are applying on does not require them. This usually means attending a visa application centre (VAC).</p>
      <p>You must choose the country where you want to provide your biometrics. This will usually be the country you are in now.</p>
      <p style="margin-top:16px">Country name</p><span class="inp" id="cty"></span>
      <span class="btn" id="next">Next</span></div></div>`,
  },
  uk_vac: {
    url: 'https://visas-immigration.service.gov.uk/vac-information-page/JPN',
    html: () => `${CSS}<div class="gv">${HD('Visas and Immigration')}<div class="wrap">
      <h1>Check available visa application centre locations</h1>
      <div class="warn" id="vfs"><i>!</i>To check the availability of services at your preferred application centre you can find more information by visiting the website of our commercial partner VFS Global who operates our centres around the world.</div>
      <p id="nochange">Once you have confirmed your location you will not be able to change it.</p>
      <div class="tag">Japan</div>
      <span class="radio" id="r_ok"><i></i>I have identified the location I will submit my application and provide my biometrics, if required for the permission I am applying for.</span>
      <span class="radio"><i></i>I want to choose a different location.</span>
      <span class="btn" id="next">Next</span></div></div>`,
  },
  uk_form: {
    url: 'https://visas-immigration.service.gov.uk/visa-type',
    html: () => `${CSS}<div class="gv">${HD('Visas and Immigration')}<div class="wrap">
      <h1>Student visa</h1>
      <p>Use this form to apply from outside the UK for a Student visa.</p>
      <p>You cannot add family members (‘dependants’) to this application. You must complete a separate form for your dependants.</p>
      <h2>Before you apply</h2>
      <p id="savelater">You will be able to save your application and come back to it at another time if you need to.</p>
      <p id="timeout">If you are inactive for 25 minutes you will be automatically logged out.</p>
      <h2>How we use your data</h2><p>The Home Office will use the personal information you provide to decide whether to grant your application.</p>
      <span class="start" id="applynow">Apply now</span></div></div>`,
  },
};
