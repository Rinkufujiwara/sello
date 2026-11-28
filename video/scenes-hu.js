// Redrawn: Konzinfo Booking, the Hungarian consulates' appointment site (konzinfobooking.mfa.gov.hu), as seen 2026-11-29.
// Text as on the site; no logos or coat of arms. Ids are cursor targets.

const STYLE = `<style>
.kb { font-family: "Segoe UI", Arial, sans-serif; color: #1f2933; background: #f4f6f8; min-height: 1400px; }
.kb .top { background: #fff; border-bottom: 3px solid #4a7a3a; padding: 12px 34px; display: flex; justify-content: space-between; align-items: center; }
.kb .top b { display: block; font-size: 20px; color: #2d4f22; } .kb .top small { color: #5b6472; font-size: 13px; }
.kb .lang { font-size: 13px; border: 1px solid #ccd; padding: 3px 10px; border-radius: 4px; }
.kb h1 { font-size: 24px; font-weight: 600; margin: 22px 34px 12px; }
.kb .card { background: #fff; margin: 0 34px 16px; padding: 16px 22px; border-radius: 6px; box-shadow: 0 1px 3px rgba(0,0,0,.08); }
.kb h2 { font-size: 15px; letter-spacing: .06em; color: #2d4f22; margin: 0 0 8px; }
.kb .info { font-size: 13px; line-height: 1.55; color: #3e4a56; margin: 0; }
.kb .steps { display: flex; gap: 10px; margin: 4px 0 14px; } .kb .steps i { width: 26px; height: 26px; border-radius: 50%; border: 2px solid #9db48f; display: inline-flex; align-items: center; justify-content: center; font-style: normal; font-size: 13px; color: #4a7a3a; }
.kb .steps i.on { background: #4a7a3a; color: #fff; border-color: #4a7a3a; }
.kb .f { margin: 10px 0; } .kb .f > b { display: block; font-size: 13.5px; margin-bottom: 5px; }
.kb .pick { position: relative; display: inline-block; min-width: 420px; padding: 8px 12px; border: 1px solid #b8c2cc; border-radius: 4px; background: #fff; font-size: 14px; color: #2d4f22; }
.kb .pick .drop { display: none; position: absolute; left: 0; top: 100%; z-index: 5; background: #fff; border: 1px solid #99a; box-shadow: 0 6px 18px rgba(0,0,0,.18); min-width: 100%; }
.kb .pick.open .drop { display: block; } .kb .pick .drop div { padding: 5px 10px; white-space: nowrap; font-size: 14px; color: #222; } .kb .pick .drop div.on { background: #4a7a3a; color: #fff; }
.kb .sel { font-size: 13px; color: #5b6472; margin-top: 6px; }
.kb .inp { display: inline-block; min-width: 420px; height: 34px; border: 1px solid #b8c2cc; border-radius: 4px; background: #fff; padding: 6px 10px; font-size: 15px; }
.kb .chk { display: flex; align-items: center; gap: 8px; font-size: 13.5px; margin: 8px 0; } .kb .chk i { width: 16px; height: 16px; border: 1.5px solid #556; border-radius: 3px; display: inline-block; position: relative; }
.kb .chk.on i { background: #4a7a3a; border-color: #4a7a3a; } .kb .chk.on i::after { content: '✓'; color: #fff; position: absolute; left: 2px; top: -3px; font-size: 13px; }
.kb .chk u { color: #2d5fa8; font-size: 12.5px; margin-left: 6px; }
.kb .go { display: inline-block; background: #4a7a3a; color: #fff; padding: 9px 20px; border-radius: 4px; font-size: 15px; margin-top: 8px; }
</style>`;

const drop = items => `<div class="drop">${items.map(x => `<div>${x}</div>`).join('')}</div>`;

export const SCENES = {
  kb_home: {
    url: 'https://konzinfobooking.mfa.gov.hu/',
    html: () => `${STYLE}<div class="kb">
      <div class="top"><div><small>Ministry of Foreign Affairs</small><b>Konzinfo Booking</b></div><span class="lang">English ▾</span></div>
      <h1>Online appointment booking for consular services</h1>
      <div class="card"><h2>IMPORTANT INFORMATION</h2>
        <p class="info" id="info">Please enter your personal data accurately, as it will be checked during the administration of your case. We will send a confirmation notice addressed to you by name, to the email address you specified. Please check your mailbox, including your spam folder.<br>
        Before your appointment, we will send you a reminder, in which we will ask you to validate your booking.<br>
        If you wish to change or delete your appointment, you can do so by clicking Modify booking or Cancel booking in the confirmation email, or directly from the reminder message.</p></div>
      <div class="card"><h2>I WISH TO BOOK AN APPOINTMENT</h2>
        <div class="steps"><i class="on">1</i><i>2</i><i>3</i><i>4</i></div>
        <div class="f"><b>Please select a Consulate</b><span class="pick" id="loc"><span class="v">Select location</span>${drop(['Italy - Rome', 'Japan - Tokyo', 'Jordan - Amman', 'Kazakhstan - Astana'])}</span></div>
        <div class="f"><b>Application</b><span class="pick" id="app" style="min-width:560px"><span class="v">Select type of application</span>${drop(['Simplified naturalisation', 'Stolen or lost passport, ID card', 'Visa application (long term; residence permit -D)', "Visa application (Schengen visa- type 'C')"])}</span></div>
        <div class="f"><b>Name</b><span class="inp" id="name"></span></div>
        <div class="f"><b>Date of birth</b><span class="inp" id="dob" style="min-width:200px"></span></div>
        <div class="f"><b>Phone number</b><span class="inp" id="tel"></span></div>
        <div class="f"><b>Email address</b><span class="inp" id="mail"></span></div>
        <div class="f"><b>Re-enter the email address</b><span class="inp" id="mail2"></span></div>
        <div class="chk" id="c1"><i></i>I have read and acknowledged the information related to the procedure on the Consulate's website.<u>Website of the Consulate</u></div>
        <div class="chk" id="c2"><i></i>I give my consent to the processing of my personal data related to my bookings.<u>Privacy Policy</u></div>
        <span class="go" id="date">Select date »</span>
      </div></div>`,
  },
};
