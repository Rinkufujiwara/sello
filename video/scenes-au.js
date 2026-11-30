// Redrawn screens for the Australia Student visa (subclass 500) video, from what the official pages show (checked 2026-11-29):
//   immi.homeaffairs.gov.au/visas/getting-a-visa/visa-listing/student-500 (Overview, Step by step)
//   online.immi.gov.au/lusc/login and /lusc/register (Create an ImmiAccount). Stopped at the e-mail address field.
// Text as on the pages; the Commonwealth coat of arms is left out.

const CSS = `<style>
.ha { font-family: "Open Sans", Arial, "Yu Gothic UI", sans-serif; color: #313131; background: #fff; min-height: 1100px; }
.ha .top { height: 58px; background: #00264d; color: #fff; display: flex; align-items: center; padding: 0 30px; font-size: 14px; font-weight: 700; letter-spacing: .02em; }
.ha .hero { background: #002e5d; color: #fff; padding: 18px 30px; } .ha .hero h1 { margin: 0; font-size: 34px; } .ha .hero small { display: block; font-size: 15px; opacity: .85; margin-bottom: 4px; } .ha .hero p { margin: 6px 0 0; font-size: 15px; }
.ha .tabs { display: flex; gap: 0; border-bottom: 3px solid #00264d; margin: 0 30px; } .ha .tabs span { padding: 10px 16px; font-size: 14px; } .ha .tabs span.on { background: #00264d; color: #fff; font-weight: 700; }
.ha .wrap { padding: 12px 30px; max-width: 1020px; }
.ha .facts { display: flex; gap: 16px; margin: 8px 0 12px; } .ha .facts div { flex: 1; border-top: 4px solid #00698f; background: #f3f6f9; padding: 10px 12px; font-size: 14.5px; } .ha .facts b { display: block; font-size: 15px; margin-bottom: 4px; }
.ha h2 { font-size: 21px; margin: 14px 0 6px; color: #00264d; } .ha p { font-size: 15px; line-height: 1.55; margin: 0 0 8px; } .ha ul { margin: 0 0 10px; padding-left: 22px; font-size: 15px; line-height: 1.5; }
.ha .step { border-left: 4px solid #00698f; padding: 6px 14px; margin: 10px 0; } .ha .step b { display: block; font-size: 17px; color: #00264d; } .ha .step small { color: #00698f; font-weight: 700; }
.ia { font-family: Arial, sans-serif; color: #222; background: #fff; min-height: 900px; }
.ia .top { height: 72px; background: linear-gradient(90deg, #00264d, #1f5c99); color: #fff; display: flex; align-items: center; justify-content: flex-end; padding: 0 30px; font-size: 28px; }
.ia .bar { background: #1f3f6b; color: #fff; font-size: 13px; font-weight: 700; padding: 6px 30px; }
.ia .wrap { padding: 12px 30px; max-width: 1000px; }
.ia .info { border: 1px solid #7ec6e6; margin: 0 0 14px; } .ia .info b { display: block; background: #c6e7f5; padding: 5px 10px; font-size: 13px; } .ia .info p { padding: 6px 10px; margin: 0; font-size: 13.5px; }
.ia h2 { font-size: 17px; font-weight: 400; border-bottom: 1px solid #ccc; padding-bottom: 4px; margin: 14px 0 8px; }
.ia .row { display: flex; align-items: center; gap: 12px; margin: 6px 0; font-size: 13.5px; } .ia .row span { width: 140px; } .ia .inp { width: 320px; height: 26px; border: 1px solid #999; display: inline-block; padding: 3px 6px; font-size: 13.5px; }
.ia .bt { display: flex; justify-content: space-between; background: #eee; padding: 6px 10px; margin: 10px 0; } .ia .btn { border: 1px solid #b8352d; color: #b8352d; background: #fff; padding: 4px 12px; font-size: 13px; } .ia .btn.pri { background: #fff; }
.ia p { font-size: 13.5px; line-height: 1.5; margin: 0 0 6px; }
</style>`;

const HA_TOP = '<div class="top">Department of Home Affairs · Immigration and citizenship</div>';
const HERO = `<div class="hero"><small>Subclass 500</small><h1>Student visa</h1><p>Visit Australia to participate in a course of study.</p></div>`;
const TABS = on => `<div class="tabs">${['Overview', 'About this visa', 'Eligibility', 'Step by step', 'When you have this visa'].map(t => `<span class="${t === on ? 'on' : ''}">${t}</span>`).join('')}</div>`;
const IA_TOP = '<div class="top">ImmiAccount</div>';

export const SCENES = {
  au_overview: {
    url: 'https://immi.homeaffairs.gov.au/visas/getting-a-visa/visa-listing/student-500',
    html: () => `${CSS}<div class="ha">${HA_TOP}${HERO}${TABS('Overview')}<div class="wrap">
      <div class="facts"><div id="stay"><b>Stay</b>Up to 6 years and in line with your enrolment.</div><div id="cost"><b>Cost</b>From AUD2,500.00 (concessions apply in limited circumstances).</div><div><b>Processing times</b>Use the visa processing time guide tool.</div></div>
      <div id="can"><h2>With this visa you can</h2><ul><li>participate in an eligible course of study in Australia</li><li>travel in and out of Australia</li><li>work up to 48 hours a fortnight when your course of study or training is in session.</li></ul></div>
      <div id="must"><h2>You must</h2><ul><li>apply online</li><li>apply from outside Australia unless you hold an eligible visa and meet an exemption to apply in Australia</li>
      <li>be enrolled in a course of study in Australia and hold a valid Confirmation of Enrolment (CoE) when we decide your visa</li><li>hold Overseas Student Health Cover (OSHC), or fall in one of the exemption categories</li></ul></div>
      </div></div>`,
  },
  au_steps: {
    url: 'https://immi.homeaffairs.gov.au/visas/getting-a-visa/visa-listing/student-500#HowTo',
    html: () => `${CSS}<div class="ha">${HA_TOP}${HERO}${TABS('Step by step')}<div class="wrap">
      <div class="step" id="s1"><small>Step 1</small><b>Before you apply</b>Outside Australia: Apply for your visa with enough time before your course starts.</div>
      <div class="step" id="s2"><small>Step 2</small><b>Gather your documents</b>To see what you need to give us, use the Document Checklist Tool. Enter your country of passport and education provider to get an accurate document checklist.</div>
      <div class="step" id="s3"><small>Step 3</small><b>Apply for the visa</b>You must apply for this visa online. You should submit a complete and decision-ready application. The application form in ImmiAccount tells you what documents to attach.</div>
      <div class="step" id="s4"><small>Step 4</small><b>After you apply</b>Regularly log into your ImmiAccount to check for messages. You should avoid booking travel before your visa has been finalised.</div>
      <div class="step" id="s5"><small>Step 5</small><b>Visa outcome</b>We will not refund the application charge if we refuse your application.</div>
      </div></div>`,
  },
  ia_login: {
    url: 'https://online.immi.gov.au/lusc/login',
    html: () => `${CSS}<div class="ia">${IA_TOP}<div class="bar">Login</div><div class="wrap">
      <h2>Login to ImmiAccount</h2><p>Fields marked * must be completed.</p>
      <div class="row"><span>Username *</span><i class="inp"></i></div><div class="row"><span>Password *</span><i class="inp"></i></div>
      <div class="bt"><span class="btn">Cancel</span><span class="btn">Login</span></div>
      <h2>Create an ImmiAccount</h2><p>Create an ImmiAccount to access the Department of Home Affairs's online services.</p>
      <span class="btn pri" id="create">Create ImmiAccount</span></div></div>`,
  },
  ia_register: {
    url: 'https://online.immi.gov.au/lusc/register',
    html: () => `${CSS}<div class="ia">${IA_TOP}<div class="bar">Create an ImmiAccount</div><div class="wrap">
      <h2>Email address</h2>
      <div id="why"><p>Enter an email address to be used for account notifications - such as password resets.</p>
      <p>A verification code will be sent to this email address.</p><p>You will need to enter the verification code on the next screen.</p></div>
      <p>Fields marked * must be completed.</p>
      <div class="row"><span>Email address *</span><i class="inp" id="mail"></i></div>
      <div class="bt"><span class="btn">Cancel</span><span class="btn" id="send">Send verification code</span></div></div></div>`,
  },
};
