// Redrawn screens for the Taiwan visa application form video (checked 2026-11-29):
//   www.roc-taiwan.org/jp_ja/post/82621.html — "ビザ申請書の準備" (make it under General Visa Applications, 2-page PDF, sign)
//   www.roc-taiwan.org/jp_ja/post/117330.html — "交換留学" (updated 2026-10-30)
//   visawebapp.boca.gov.tw — Bureau of Consular Affairs: disclaimer, main menu, and the first step "Travel Details"
//     (the disclaimer was accepted with the user's OK; nothing was typed; the step ends with a verification code,
//      so the later steps are not drawn). Logos are left out.

const CSS = `<style>
.bo { font-family: Arial, "Microsoft JhengHei", sans-serif; color: #333; background: #fff; min-height: 1200px; font-size: 16px; }
.bo .bar { height: 46px; background: #ffa500; color: #fff; display: flex; align-items: center; justify-content: space-between; padding: 0 22px; font-weight: 700; }
.bo .logo { height: 70px; display: flex; align-items: center; padding: 0 22px; font-size: 26px; font-weight: 700; color: #333; border-bottom: 1px solid #ddd; }
.bo .main { padding: 18px 40px; }
.bo h1 { font-size: 28px; margin: 4px 0 18px; }
.bo .cards { display: grid; grid-template-columns: repeat(3, 1fr); gap: 30px; }
.bo .card { box-shadow: 0 2px 8px rgba(0,0,0,.2); }
.bo .card .top { height: 180px; display: grid; place-items: center; color: #fff; font-size: 28px; text-align: center; line-height: 1.25; }
.bo .card .bt { display: flex; justify-content: center; gap: 8px; padding: 12px; }
.bo .card .bt span { padding: 8px 14px; border-radius: 4px; color: #fff; font-size: 14px; }
.bo .att { border: 1px solid #f0ad4e; background: #fcf8e3; padding: 12px 16px; line-height: 1.7; margin-bottom: 14px; }
.bo .fr { display: flex; align-items: center; gap: 16px; padding: 10px 0; border-bottom: 1px solid #eee; }
.bo .fr b { width: 290px; } .bo .sel { width: 380px; height: 34px; border: 1px solid #aaa; display: flex; align-items: center; padding: 0 10px; color: #555; }
.bo .radio { display: inline-flex; align-items: center; gap: 6px; margin-right: 24px; } .bo .radio i { width: 14px; height: 14px; border: 1.5px solid #555; border-radius: 50%; display: inline-block; }
.bo .radio.on i { background: #337ab7; box-shadow: inset 0 0 0 3px #fff; border-color: #337ab7; }
.bo .cb { display: inline-flex; gap: 8px; align-items: center; } .bo .cb i { width: 16px; height: 16px; border: 1.5px solid #555; display: inline-block; }
.bo .cb.on i { background: #337ab7; border-color: #337ab7; box-shadow: inset 0 0 0 3px #fff; }
.bo .send { display: inline-block; background: #337ab7; color: #fff; padding: 9px 22px; border-radius: 4px; margin-top: 12px; }
/* TECO pages */
.te { font-family: "Yu Gothic UI", Meiryo, sans-serif; color: #222; background: #fff; min-height: 1200px; font-size: 16px; line-height: 1.7; }
.te .hdr { height: 66px; display: flex; align-items: center; padding: 0 30px; border-bottom: 3px solid #1b3a6b; font-weight: 700; font-size: 19px; color: #1b3a6b; }
.te .main { padding: 14px 34px; max-width: 1150px; }
.te h1 { font-size: 24px; margin: 4px 0 10px; } .te .date { font-size: 13px; color: #666; }
.te table { border-collapse: collapse; width: 100%; } .te td { border: 1px solid #ccc; padding: 6px 12px; vertical-align: top; }
.te td:first-child { width: 36px; text-align: center; } .te td:nth-child(2) { width: 310px; font-weight: 700; }
.te p { margin: 0 0 8px; }
</style>`;

const BAR = (t, lang) => `<div class="bar"><span>${t}</span><span>${lang}</span></div><div class="logo">外交部領事事務局 Bureau of Consular Affairs</div>`;
const TE = '<div class="hdr">台北駐日経済文化代表処</div>';

export const SCENES = {
  te_form: {
    url: 'https://www.roc-taiwan.org/jp_ja/post/82621.html',
    html: () => `${CSS}<div class="te">${TE}<div class="main"><h1>ビザ申請書の準備</h1>
      <p id="t1">ビザ申請書はこちらのHPのGeneral Visa Applicationsから作成してください。申請者情報のオンライン登録が完了すると、２枚つづりのPDF形式で申請書をダウンロードすることが出来ます。</p>
      <p id="t2">窓口で申請する前に必ずプリントアウトし、署名欄にサインをしてください。サインはパスポートの署名欄と同じものをサインするようにしてください。サインが一致しない場合はお受付が出来ません。</p></div></div>`,
  },
  bo_menu: {
    url: 'https://visawebapp.boca.gov.tw/BOCA_EVISA/home.do',
    html: () => `${CSS}<div class="bo">${BAR('Online Visa Application Form > Main Menu', 'English ▾')}<div class="main"><h1>Please choose one of the following</h1>
      <div class="cards"><div class="card" id="gv"><div class="top" style="background:#ffa500">General Visa<br>Applications</div><div class="bt"><span style="background:#5cb85c" id="new">New</span><span style="background:#f0ad4e">Edit | Print</span></div></div>
      <div class="card"><div class="top" style="background:#ffa07a">Foreign Labor<br>Visa<br>Applications</div><div class="bt"><span style="background:#5cb85c">New</span><span style="background:#f0ad4e">Edit | Print</span></div></div>
      <div class="card"><div class="top" style="background:#87cefa">eVisa<br>Applications</div><div class="bt"><span style="background:#5cb85c">New</span><span style="background:#f0ad4e">Edit | Status</span></div></div></div></div></div>`,
  },
  bo_travel: {
    url: 'https://visawebapp.boca.gov.tw/BOCA_EVISA/MRV01FORM.do',
    html: () => `${CSS}<div class="bo">${BAR('Online Visa Application Form > gVisa', 'English ▾')}<div class="main"><h1 style="font-size:24px">Travel Details</h1>
      <div class="att" id="att"><b>【Attention】</b> The name field must be in English. All other fields accept English or Chinese. Special characters are not allowed.<br>
      After filling out the visa application forms, please follow the instructions below:<br>Print out the visa application forms and sign. · Prepare the required documents in accordance with your visiting purpose. · <span id="days30">Submit the above documents to our overseas missions within 30 days.</span><br>
      <span class="cb" id="read"><i></i>I have read and understand the above information.</span></div>
      <div class="fr"><b>Nationality (Required)</b><span class="sel" id="nat">---Please Select---</span></div>
      <div class="fr"><b>Duration of Stay (Required)</b><span class="radio" id="d180"><i></i>1-180 days</span><span class="radio" id="dover"><i></i>above 180 days</span></div>
      <div class="fr"><b>Number of Entries (Required)</b><span class="radio"><i></i>Single</span><span class="radio"><i></i>Multiple</span></div>
      <div class="fr"><b>Purpose of Travel (Required)</b><span class="sel" id="purpose" style="width:520px">---Select---</span></div>
      <div class="fr" id="captcha"><b>Verification Code (Required)</b><span class="sel" style="width:160px"></span></div>
      <span class="send" id="send">Send</span></div></div>`,
  },
  te_docs: {
    url: 'https://www.roc-taiwan.org/jp_ja/post/117330.html',
    html: () => `${CSS}<div class="te">${TE}<div class="main"><h1>交換留学（6ヵ月以上）居留ビザ</h1><div class="date">発信日時：2026-08-19 (最終更新：2026-10-30)</div>
      <table id="docs"><tr><td>1</td><td>パスポート原本及びコピー</td><td>申請時に残存期限が６ヶ月以上必要です。</td></tr>
      <tr><td>2</td><td>ビザ申請書</td><td>（オンラインで作成し、印刷して署名）</td></tr>
      <tr id="photo"><td>3</td><td>証明写真2枚</td><td>3.5cm x4.5cm、申請日前６ヶ月以内。１枚は申請書に貼り、１枚は貼らずに提出。</td></tr>
      <tr><td>4</td><td>留学先の学校の入学許可書原本及びコピー</td><td>原本の提示後返却します。</td></tr>
      <tr id="med"><td>5</td><td>健康診断書</td><td>検査受けて３ヶ月以内のもの。病院のフルネーム印が必要です。</td></tr>
      <tr><td>7</td><td>現在所属する学校の在学証明書原本</td><td>発行日から3ヶ月以内の原本</td></tr>
      <tr><td>8</td><td>住民票</td><td>1ヶ月以内発行のものに限る。</td></tr>
      <tr id="fee"><td>10</td><td>申請費用</td><td>※現金のみ</td></tr></table>
      <p id="days" style="margin-top:8px">所要日数：約一週間。　<span id="nomail">◎郵送申請は不可。</span>　◎査証申請は本人または代理人が直接窓口にて申請すること。</p>
      <p id="before">◎就学などの来台目的の方は、必ず渡航前に目的に合ったビザを取得してください。ノービザで入国した場合には、台湾現地ではビザの切り替えが出来ません。</p></div></div>`,
  },
};
