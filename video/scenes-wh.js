// Redrawn screens for the working holiday online applications video (AU / NZ / CA / UK), from what the official pages show (checked 2026-11-29):
//   immi.homeaffairs.gov.au …/work-holiday-417, immigration.govt.nz/visas/japan-working-holiday-visa/,
//   canada.ca …/work-canada/iec.html, …/iec/eligibility/eligibility-by-country.html (Japan), …/iec/become-candidate.html,
//   gov.uk/youth-mobility (Overview, Eligibility). Each one stops before any personal details. Crests and logos are left out.

const CSS = `<style>
.pg { font-family: Arial, "Yu Gothic UI", sans-serif; color: #222; background: #fff; min-height: 1100px; }
.pg .top { height: 60px; display: flex; align-items: center; padding: 0 36px; font-weight: 700; font-size: 17px; color: #fff; gap: 16px; }
.pg .top small { font-weight: 400; font-size: 13px; opacity: .85; }
.pg .hero { padding: 16px 36px; color: #fff; } .pg .hero small { display: block; font-size: 14px; opacity: .85; } .pg .hero h1 { margin: 2px 0 4px; font-size: 32px; } .pg .hero p { margin: 0; font-size: 15px; }
.pg .wrap { padding: 14px 36px; max-width: 1040px; }
.pg h1.d { font-size: 32px; margin: 4px 0 12px; } .pg h2 { font-size: 21px; margin: 14px 0 6px; }
.pg p { font-size: 16px; line-height: 1.5; margin: 0 0 8px; } .pg ul { margin: 0 0 10px; padding-left: 22px; font-size: 15.5px; line-height: 1.55; }
.pg .facts { display: flex; gap: 14px; margin: 8px 0 12px; } .pg .facts div { flex: 1; background: #f3f5f8; border-top: 4px solid var(--c); padding: 10px 12px; font-size: 14.5px; } .pg .facts b { display: block; font-size: 22px; color: var(--c); }
.pg .box { border-left: 5px solid var(--c); background: #f6f7f9; padding: 10px 14px; margin: 8px 0; font-size: 15.5px; line-height: 1.5; }
.pg .btn { display: inline-block; background: var(--c); color: #fff; padding: 10px 20px; border-radius: 4px; font-size: 16px; font-weight: 700; }
.pg .num { display: flex; gap: 12px; margin: 8px 0; align-items: center; font-size: 16px; } .pg .num i { flex: none; width: 30px; height: 30px; border-radius: 50%; background: var(--c); color: #fff; font-style: normal; font-weight: 700; display: grid; place-items: center; }
.au { --c: #00698f; } .au .top, .au .hero { background: #00264d; }
.nz { --c: #00607a; } .nz .top { background: #0f2846; } .nz .hero { background: #12395f; }
.ca { --c: #26374a; } .ca .top { background: #fff; color: #222; border-bottom: 1px solid #ddd; } .ca h1.d { border-bottom: 3px solid #af3c43; display: inline-block; padding-bottom: 4px; }
.uk { --c: #00703c; font-family: Arial, sans-serif; } .uk .top { background: #1d70b8; } .uk .btn { border-radius: 0; box-shadow: 0 2px 0 #002d18; }
</style>`;

export const SCENES = {
  wh_au: {
    url: 'https://immi.homeaffairs.gov.au/visas/getting-a-visa/visa-listing/work-holiday-417',
    html: () => `${CSS}<div class="pg au"><div class="top">Department of Home Affairs · Immigration and citizenship</div>
      <div class="hero"><small>Subclass 417</small><h1>Working Holiday visa</h1><p>For young adults who want an extended holiday and to work here to fund it.</p></div><div class="wrap">
      <h2>First Working Holiday visa</h2>
      <div id="au_must"><ul><li>This visa lets people 18 to 30 years old (or 35 years old for some countries) have their first extended holiday in Australia</li>
      <li>You must apply online from outside Australia</li><li>You can work while you are here</li></ul></div>
      <div class="facts"><div>Stay<b>12 months</b></div><div id="au_cost">Cost<b>AUD840.00</b></div><div>Processing Time<b>around 3 months</b>average</div></div>
      <p class="box" id="au_wait">The average processing time is expected to be around three months. Do not book flights or make travel, work or study commitments until your visa has been granted.</p>
      </div></div>`,
  },
  wh_nz: {
    url: 'https://www.immigration.govt.nz/visas/japan-working-holiday-visa/',
    html: () => `${CSS}<div class="pg nz"><div class="top">Immigration New Zealand <small>Te Ratonga Manene</small></div>
      <div class="hero"><h1>Japan Working Holiday Visa</h1><p>Apply for this visa if you want to holiday, study and work in New Zealand. You must be aged 18 to 30 and a citizen of Japan.</p></div><div class="wrap">
      <div class="facts"><div>Length of stay<b>12 months</b>Up to</div><div id="nz_cost">Cost<b>NZD $770</b>From</div><div id="nz_time">Processing time<b>3 weeks</b>80% within</div><div>Age range<b>18 to 30</b>years</div></div>
      <div id="nz_must"><h2>To apply you must:</h2><ul><li>be a citizen of Japan and aged 18 to 30</li><li>have at least NZD $4,200 to cover your living expenses</li>
      <li>have plans to leave New Zealand at the end of your stay</li><li>not have had a working holiday visa for New Zealand before</li></ul></div>
      <p class="box" id="nz_docs">When you apply, you will need to provide your passport details. After you apply, we may contact you and ask for a medical examination, police certificates, proof of funds, medical insurance, or a ticket to leave New Zealand.</p>
      <span class="btn" id="nz_apply">Apply online</span>
      </div></div>`,
  },
  wh_ca: {
    url: 'https://www.canada.ca/en/immigration-refugees-citizenship/services/work-canada/iec.html',
    html: () => `${CSS}<div class="pg ca"><div class="top">Government of Canada <small>Gouvernement du Canada</small></div><div class="wrap">
      <h1 class="d">Work and Travel in Canada with International Experience Canada</h1>
      <div class="box" id="ca_jp"><b>Japan—Working Holiday</b><br>Japanese citizens can now participate in IEC twice for up to 12 months per participation.
      You must be between the ages of 18 and 30 (inclusive), prove you’re a resident of Japan when you apply, and have a minimum of CAN$2,500.</div>
      <h2>How IEC works</h2>
      <div id="ca_steps"><div class="num"><i>1</i>Create your IEC profile and get your invitation to apply</div><div class="num"><i>2</i>Submit your work permit application</div></div>
      <p class="box" id="ca_pool">To participate in IEC, your first step is to create and submit your profile in one or more IEC pools. After you submit your profile, you must wait for an Invitation to Apply (ITA) to apply for a work permit.</p>
      <div class="facts"><div id="ca_fee">Processing fees<b>$184.75</b>Additional fees may apply.</div><div>Current processing time<b>4 weeks</b>after you submit all documents and give biometrics</div></div>
      </div></div>`,
  },
  wh_uk: {
    url: 'https://www.gov.uk/youth-mobility',
    html: () => `${CSS}<div class="pg uk"><div class="top">GOV.UK</div><div class="wrap">
      <h1 class="d">Youth Mobility Scheme visa</h1>
      <div id="uk_who"><p>You can apply for a Youth Mobility Scheme visa if you:</p><ul><li>want to live and work in the UK for up to 2 years</li><li>are aged 18 to 30 or 18 to 35, depending on where you’re from</li><li>have £2,530 in savings</li></ul></div>
      <p class="box" id="uk_jp">You can apply for the visa if you’re aged 18 to 30 and from: Andorra, Iceland, <b>Japan</b>, Monaco, San Marino, Uruguay</p>
      <div class="facts"><div id="uk_fee">Application fee<b>£340</b></div><div>Healthcare surcharge<b>£776</b>usually, per year</div><div id="uk_when">Earliest you can apply<b>6 months</b>before you travel</div></div>
      <p id="uk_id">As part of your application, you’ll need to prove your identity and provide your documents. You’ll usually get a decision on your visa within 3 weeks.</p>
      <span class="btn" id="uk_start">Apply now</span>
      </div></div>`,
  },
};
