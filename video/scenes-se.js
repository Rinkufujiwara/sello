// Redrawn screens for the Sweden residence permit for studies video, from what the official pages show (checked 2026-11-29):
//   migrationsverket.se/en/you-want-to-apply/study/higher-education.html (requirements, maintenance, decision time, cost)
//   …/higher-education/flikar/apply.html (Apply tab, e-service). Stopped at "To the e-service" (login). Logo left out.

const CSS = `<style>
.mv { font-family: Inter, Arial, "Yu Gothic UI", sans-serif; color: #000; background: #fff; min-height: 1100px; }
.mv .top { height: 64px; border-bottom: 1px solid #ddd; display: flex; align-items: center; padding: 0 40px; font-weight: 700; font-size: 18px; gap: 30px; }
.mv .top small { font-weight: 400; font-size: 14px; color: #444; }
.mv .wrap { padding: 18px 40px; max-width: 1000px; }
.mv h1 { font-size: 36px; margin: 4px 0 12px; line-height: 1.2; }
.mv h2 { font-size: 22px; margin: 16px 0 8px; }
.mv p { font-size: 16px; line-height: 1.55; margin: 0 0 10px; }
.mv .tabs { display: flex; gap: 6px; margin: 0 0 14px; } .mv .tabs span { padding: 9px 16px; font-size: 15px; border: 1px solid #1f1f1f; border-radius: 22px; } .mv .tabs span.on { background: #1f1f1f; color: #fff; }
.mv .acc { border-top: 1px solid #ccc; padding: 10px 0; font-size: 16px; } .mv .acc b { display: block; font-size: 17px; } .mv .acc p { margin: 6px 0 0; }
.mv .box { background: #f2f2ee; padding: 12px 16px; margin: 10px 0; font-size: 16px; line-height: 1.5; }
.mv ul { margin: 0 0 10px; padding-left: 22px; font-size: 16px; line-height: 1.6; }
.mv .btn { display: inline-block; background: #1f1f1f; color: #fff; padding: 11px 22px; border-radius: 24px; font-size: 16px; }
.mv .big { font-size: 30px; font-weight: 700; }
</style>`;

const TOP = '<div class="top">Swedish Migration Agency <small>Migrationsverket</small></div>';
const H1 = '<h1>Apply for a residence permit for studies at higher education</h1>';
const TABS = on => `<div class="tabs">${['About the permit', 'Important to know', 'Apply'].map(t => `<span class="${t === on ? 'on' : ''}">${t}</span>`).join('')}</div>`;

export const SCENES = {
  se_overview: {
    url: 'https://www.migrationsverket.se/en/you-want-to-apply/study/higher-education.html',
    html: () => `${CSS}<div class="mv">${TOP}<div class="wrap">${H1}${TABS('About the permit')}
      <p id="before" class="box">The residence permit must be issued before you travel to Sweden.</p>
      <div class="acc" id="short"><b>I will be studying in Sweden for less than three months</b><p>If you will be studying in Sweden for less than three months, you should not apply for a residence permit.</p></div>
      <div class="acc" id="reqs"><b>Requirements to get a residence permit</b>
        <ul><li>You must have a valid passport</li><li>You must be admitted to full-time studies</li><li>You must have paid any tuition fees before applying</li>
        <li>You must have, or have applied for, a comprehensive health insurance policy</li><li>You must be able to support yourself financially</li></ul></div>
      </div></div>`,
  },
  se_money: {
    url: 'https://www.migrationsverket.se/en/you-want-to-apply/study/higher-education.html#svid10_2cd2e409193b84c506a293ef',
    html: () => `${CSS}<div class="mv">${TOP}<div class="wrap">${H1}${TABS('About the permit')}
      <div class="acc" id="maint"><b>What does the requirement to be able to support yourself financially mean?</b>
        <p>You must show that you have funds available through your own bank assets, scholarship, student grants or loans, a sponsor, or income from employment.</p>
        <p class="box">The maintenance requirement is <b style="display:inline">at least SEK 10,656 per month</b>, if you applied in 2026.</p></div>
      <div class="acc" id="time"><b>How long must I wait for a decision?</b><p>75% of recently decided cases have been decided within:</p><p class="big">3 months</p></div>
      <div class="acc" id="cost"><b>What does it cost to apply?</b><p>Adults: SEK 1,500 · You will not receive a refund if your application is rejected.</p>
        <p id="jp">The following people pay no fee to apply: … <b style="display:inline">Japanese citizens</b> …</p></div>
      </div></div>`,
  },
  se_prepare: {
    url: 'https://www.migrationsverket.se/en/you-want-to-apply/study/higher-education.html#svid10_2cd2e409193b84c506a2f468',
    html: () => `${CSS}<div class="mv">${TOP}<div class="wrap">${H1}${TABS('Important to know')}
      <div class="acc" id="trans"><b>Translate documents</b><p>All submitted documents should be in Swedish or English. If you have translated your documents, the translation should be certified.</p></div>
      <div class="acc" id="emb"><b>Plan which embassy to visit to present your passport or be interviewed</b><p>You may need to present your passport or be interviewed at an embassy or a consulate-general before you can receive a decision. In the application, you must therefore state which embassy you want to visit.</p></div>
      </div></div>`,
  },
  se_apply: {
    url: 'https://www.migrationsverket.se/en/you-want-to-apply/study/higher-education/flikar/apply.html',
    html: () => `${CSS}<div class="mv">${TOP}<div class="wrap">${H1}${TABS('Apply')}
      <h2>Apply online</h2>
      <div id="need"><p>To apply online, you must:</p><ul><li>be 18 years of age or older</li><li>have a valid e-mail address</li>
      <li>be able to pay the application fee with a Visa or Mastercard card</li><li>be able to scan or photograph the documents you need to attach</li></ul></div>
      <p id="terms">By logging in you accept the terms of use.</p>
      <span class="btn" id="go">To the e-service</span>
      </div></div>`,
  },
};
