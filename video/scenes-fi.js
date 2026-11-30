// Redrawn screens for the Finland residence permit for studies video, from what the official pages show (checked 2026-11-29):
//   migri.fi/en/residence-permit-application-for-studies, migri.fi/en/income-requirement-for-students,
//   enterfinland.fi/eServices (home) and /eServices/info/studypermit. Stopped at "Create a user account". Logos left out.

const CSS = `<style>
.mg { font-family: "Source Sans Pro", Arial, "Yu Gothic UI", sans-serif; color: #1a1a1a; background: #fff; min-height: 1100px; }
.mg .top { height: 62px; background: #002e6d; color: #fff; display: flex; align-items: center; padding: 0 40px; font-weight: 700; font-size: 18px; gap: 18px; }
.mg .top small { font-weight: 400; font-size: 14px; opacity: .85; }
.mg .wrap { padding: 18px 40px; max-width: 1000px; }
.mg h1 { font-size: 34px; margin: 4px 0 12px; color: #002e6d; }
.mg h2 { font-size: 22px; margin: 16px 0 8px; color: #002e6d; }
.mg p { font-size: 16px; line-height: 1.55; margin: 0 0 10px; } .mg ul { margin: 0 0 10px; padding-left: 22px; font-size: 16px; line-height: 1.6; }
.mg .fees { display: flex; gap: 14px; margin: 10px 0; } .mg .fees div { flex: 1; border: 1px solid #c9d3e3; padding: 10px 14px; font-size: 15px; } .mg .fees b { display: block; font-size: 24px; color: #002e6d; }
.mg .st { display: flex; gap: 12px; margin: 8px 0; font-size: 16px; align-items: center; } .mg .st i { flex: none; width: 30px; height: 30px; border-radius: 50%; background: #002e6d; color: #fff; font-style: normal; display: grid; place-items: center; font-weight: 700; }
.mg .box { background: #eef3fa; border-left: 5px solid #002e6d; padding: 10px 14px; margin: 10px 0; font-size: 16px; line-height: 1.5; }
.ef { font-family: "Source Sans Pro", Arial, sans-serif; color: #002e6d; background: #fff; min-height: 1100px; }
.ef .top { height: 60px; display: flex; align-items: center; justify-content: space-between; padding: 0 40px; font-size: 15px; color: #333; }
.ef .top b { font-family: Montserrat, Arial, sans-serif; font-size: 22px; color: #002e6d; }
.ef .band { height: 70px; background: repeating-linear-gradient(60deg, #002e6d 0 30px, #0a3a80 30px 60px); }
.ef .wrap { padding: 16px 40px; max-width: 1000px; }
.ef h1 { font-family: Montserrat, Arial, sans-serif; font-size: 32px; margin: 4px 0 12px; }
.ef p { font-size: 16px; line-height: 1.55; margin: 0 0 10px; color: #1a1a1a; } .ef ul { margin: 0 0 10px; padding-left: 22px; font-size: 16px; line-height: 1.6; color: #1a1a1a; }
.ef .card { display: inline-block; vertical-align: top; width: 280px; margin: 0 12px 12px 0; background: #002e6d; color: #fff; padding: 14px 16px; font-size: 15px; } .ef .card b { display: block; font-family: Montserrat, Arial, sans-serif; font-size: 18px; margin-bottom: 4px; }
.ef .card.lt { background: #e8eef7; color: #002e6d; }
.ef .st { display: flex; gap: 12px; margin: 8px 0; font-size: 16px; color: #1a1a1a; align-items: center; } .ef .st i { flex: none; width: 30px; height: 30px; border-radius: 50%; border: 2px solid #002e6d; color: #002e6d; font-style: normal; display: grid; place-items: center; font-weight: 700; }
.ef .act { display: flex; gap: 16px; margin-top: 14px; } .ef .act div { flex: 1; background: #002e6d; color: #d9d9d9; padding: 14px 16px; font-size: 15px; } .ef .act b { display: block; color: #fff; font-family: Montserrat, Arial, sans-serif; font-size: 19px; margin-bottom: 4px; }
</style>`;

const MG_TOP = '<div class="mg-top"></div><div class="top">Finnish Immigration Service <small>Maahanmuuttovirasto · Migri</small></div>';
const EF_TOP = '<div class="top"><span>English | Suomi | Svenska &nbsp;&nbsp;&nbsp; Login</span><b>EnterFinland</b></div><div class="band"></div>';

export const SCENES = {
  fi_overview: {
    url: 'https://migri.fi/en/residence-permit-application-for-studies',
    html: () => `${CSS}<div class="mg">${MG_TOP}<div class="wrap"><h1>Residence permit application for studies</h1>
      <p id="abroad" class="box">Apply for a first residence permit abroad. You can only apply for an extended permit in Finland.</p>
      <div class="fees" id="fee"><div>Electronic application fee<br>First permit<b>600 €</b></div><div>Paper application fee<br>First permit<b>750 €</b></div></div>
      <h2>This is what you should do</h2>
      <div id="steps"><div class="st"><i>1</i>Fill in the application and add your documents</div><div class="st"><i>2</i>Pay for your application</div>
      <div class="st"><i>3</i>Prove your identity</div><div class="st"><i>4</i>Wait for a decision. The Finnish Immigration Service will contact you if necessary.</div></div>
      <h2>Right to work when you have been granted a residence permit for studies</h2>
      <p id="work">You are allowed to work in paid employment in any field for an average of 30 hours per week.</p>
      </div></div>`,
  },
  fi_income: {
    url: 'https://migri.fi/en/income-requirement-for-students',
    html: () => `${CSS}<div class="mg">${MG_TOP}<div class="wrap"><h1>Income requirement for students</h1>
      <p>You need to have at least 800 euros per month at your disposal to be able to pay for your accommodation, food and other needs. In addition, you need to have enough money to pay the tuition fee if you have not yet paid it.</p>
      <div class="box" id="year"><p style="margin:0">If your studies</p><ul style="margin:4px 0 0"><li>take 1 year or longer, you must have <b>EUR 9,600</b> in your bank account when you submit the application.</li><li>take less than one year, you must have EUR 800 per month at your disposal.</li></ul></div>
      <p id="work1">When you apply for your first residence permit for studies, you cannot secure your income with work.</p>
      </div></div>`,
  },
  fi_ef_home: {
    url: 'https://enterfinland.fi/eServices',
    html: () => `${CSS}<div class="ef">${EF_TOP}<div class="wrap"><h1>Home page</h1>
      <p>Welcome to Enter Finland, the online service of the Finnish Immigration Service! Here you can apply for a residence permit or for Finnish citizenship online.</p>
      <div><span class="card" id="first"><b>First permit</b>When you do not have a residence permit and you plan to move to Finland.</span><span class="card lt"><b>Extended permit</b>When your current residence permit is about to expire.</span><span class="card lt"><b>Finnish citizenship</b>Apply for Finnish citizenship.</span></div>
      <h1 style="font-size:24px">Five steps and your application is ready</h1>
      <div id="five"><div class="st"><i>1</i>Create a user account or log in.</div><div class="st"><i>2</i>Choose the right application and fill in the form.</div>
      <div class="st"><i>3</i>Add attachments.</div><div class="st"><i>4</i>Pay the processing fee and submit the application.</div><div class="st"><i>5</i>Visit a service point.</div></div>
      </div></div>`,
  },
  fi_ef_study: {
    url: 'https://enterfinland.fi/eServices/info/studypermit',
    html: () => `${CSS}<div class="ef">${EF_TOP}<div class="wrap"><h1>Studying in Finland</h1>
      <div id="ready"><p><b>1 Get ready</b> — You must have at least:</p><ul><li>a valid passport</li><li>a certificate of acceptance from a Finnish educational institution</li><li>a clarification on income</li>
      <li>a clarification on tuition fee or scholarship, if applicable</li><li>a certificate of health insurance.</li></ul></div>
      <p id="visit"><b>4 Visit the selected authority to prove your identity</b> — If you are applying for a permit abroad, visit a Finnish embassy or consulate. Present the original copies of the attachments and have your fingerprints taken. Remember to take a passport photo with you.</p>
      <div class="act"><div id="create"><b>Create a user account</b>To create a new application you need to create a user account first.</div><div><b>Log in</b>You have already created a user account.</div></div>
      </div></div>`,
  },
};
