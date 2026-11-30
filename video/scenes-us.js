// Redrawn screens for the USA student visa video (checked 2026-11-29):
//   ustraveldocs.com/jp/ja/step-2, step-3, step-4 — the U.S. Embassy in Japan's official visa information and booking
//     service (linked from jp.usembassy.gov/ja/visas-ja/): DS-160, the visa fee, booking the interview
//   www.fmjfee.com — DHS's I-901 SEVIS fee site: the "Applicant Validation" screen (nothing was entered)
//   www.ice.gov/sevis/i901/faq — the fee amount
// travel.state.gov sits behind a bot check that was not passed, and the booking site (usvisascheduling.com) needs a
// personal account, so neither is drawn. Logos and seals are left out.

const CSS = `<style>
.ut { font-family: "Segoe UI", "Yu Gothic UI", Meiryo, Arial, sans-serif; color: #222; background: #fff; min-height: 1300px; font-size: 16px; line-height: 1.7; }
.ut .hdr { height: 70px; display: flex; align-items: center; padding: 0 30px; background: #fff; border-bottom: 4px solid #b22234; font-weight: 700; font-size: 20px; color: #0a3161; }
.ut .main { padding: 14px 34px; max-width: 1150px; }
.ut h1 { font-size: 27px; color: #0a3161; margin: 6px 0 10px; } .ut h2 { font-size: 20px; color: #0a3161; margin: 16px 0 6px; }
.ut p { margin: 0 0 8px; } .ut ol, .ut ul { margin: 0 0 8px; padding-left: 26px; } .ut li { margin: 2px 0; }
.ut .warn { background: #fff4e5; border-left: 5px solid #e6a23c; padding: 8px 14px; }
.ut .fees { display: grid; grid-template-columns: 120px 1fr; border: 1px solid #ddd; margin: 8px 0; }
.ut .fees div { padding: 8px 12px; border-top: 1px solid #eee; } .ut .fees .amt { font-weight: 700; font-size: 22px; color: #0a3161; }
.ut .btn { display: inline-block; background: #0a3161; color: #fff; padding: 9px 18px; font-weight: 700; }
/* fmjfee.com */
.fm { font-family: Arial, sans-serif; color: #222; background: #fff; min-height: 1100px; font-size: 15px; }
.fm .gov { background: #112e51; color: #fff; font-size: 12px; padding: 4px 16px; }
.fm .bar { background: #1660c4; color: #fff; padding: 12px 30px; font-size: 14px; }
.fm .nav { display: flex; align-items: center; gap: 16px; padding: 12px 30px; border-bottom: 1px solid #ddd; }
.fm .nav .t { font-size: 26px; font-weight: 700; color: #1d3b6b; margin-right: auto; }
.fm .nav .b { background: #1e7b8a; color: #fff; padding: 10px 14px; font-weight: 700; font-size: 13px; }
.fm .main { padding: 18px 40px; }
.fm h2 { font-size: 20px; margin: 0 0 8px; }
.fm .row { display: flex; align-items: center; gap: 14px; margin: 10px 0; } .fm .row b { width: 140px; }
.fm .in { width: 280px; height: 30px; border: 1px solid #999; }
.fm .ins { background: #f2f2f2; padding: 12px 16px; margin-top: 16px; line-height: 1.6; }
</style>`;

const UT = '<div class="hdr">USTravelDocs — 在日米国大使館・領事館 ビザ情報</div>';

export const SCENES = {
  us_flow: {
    url: 'https://ustraveldocs.com/jp/ja/step-2',
    html: () => `${CSS}<div class="ut">${UT}<div class="main"><h1>申請書を完成させる</h1>
      <p>非移民ビザ面接が必要な方は、以下の手順でビザを申請してください。</p>
      <ol id="flow"><li>ステップ1:　ビザの種類を決める</li><li id="f2">ステップ2:　申請書を完成させる</li><li id="f3">ステップ3:　申請料金を支払う</li>
      <li id="f4">ステップ4:　面接予約を取る</li><li>ステップ5:　面接に出席する</li><li>ステップ6： パスポートを追跡する</li></ol></div></div>`,
  },
  us_ds160: {
    url: 'https://ustraveldocs.com/jp/ja/step-2/#ds160-info',
    html: () => `${CSS}<div class="ut">${UT}<div class="main"><h2>DS-160情報</h2>
      <p id="d1">全ての申請者(子供も含む)は、それぞれのビザ申請書を作成する必要があります。DS-160を入力し、大使館または領事館での面接前にオンラインで提出する必要があります。面接を予約するには、DS-160確認ページのバーコード番号が必要になります。</p>
      <p id="d7">DS160確認番号は、面接予約後に変更することはできません。</p>
      <p class="warn" id="d2">すべてのビザ申請者は、面接予定日の2営業日前の午前7時までに申請書DS-160をオンラインにて提出する必要があります。この期限を過ぎた場合、当日の面接は受けられませんのでご注意ください。</p>
      <h2>DS-160申請書記入に関するガイドライン</h2>
      <ul><li id="d3">DS-160フォームの冒頭で選択する面接申請先（公館）は、面接の予約を行う公館と同一でなければなりません。</li>
      <li id="d4">すべての質問には英語で答え、母国語で氏名を記入するよう要求される箇所を除き、英語の文字のみを使用して記入する必要があります。</li>
      <li id="d5">DS-160は20分間入力を停止すると、時間切れになりセッションは終了します。ウェブページの右上に表示される申請IDを書きとめてください。</li>
      <li id="d6">作成が完了したDS-160申請書には、英数字のバーコードの確認ページが作成されます。バーコードが印刷された確認ページは、大使館/領事館での面接に必要となります。</li></ul></div></div>`,
  },
  us_photo: {
    url: 'https://ustraveldocs.com/jp/ja/step-2/#photos-and-fingerprints',
    html: () => `${CSS}<div class="ut">${UT}<div class="main"><h2>写真要件</h2>
      <p id="p1">写真は申請者の現在の外見を反映させる必要があるため、６カ月以内に撮影されたものでなければなりません。アプリ等でデジタル加工を施したり、外見を変えるような加工をした写真は使用できません。</p>
      <h2>指紋</h2><p id="p2">ビザ申請者は、ビザ面接の一部として米国大使館または領事館で指紋を採取されます。</p></div></div>`,
  },
  fm_home: {
    url: 'https://www.fmjfee.com/i901fee/index.htm',
    html: () => `${CSS}<div class="fm"><div class="gov">Official Website of the Department of Homeland Security</div><div class="bar">(US) 1-703-603-3400　 fmjfee.sevis@ice.dhs.gov</div>
      <div class="nav"><span class="t">I-901 Fee</span><span class="b" id="pay">PAY I-901 FEE</span><span class="b">CHECK I-901 STATUS</span><span>HOME</span><span>NEWS</span><span>HELP</span></div>
      <div class="main"><h2>APPLICANT VALIDATION</h2><p id="exact">Enter the following information exactly as it appears on your Form I-20 or DS-2019.</p>
      <div class="row" id="sevis"><b>SEVIS ID *</b><span class="in"></span></div><div class="row"><b>Last Name *</b><span class="in"></span></div>
      <div class="row"><b>Given Name</b><span class="in"></span></div><div class="row"><b>Date of Birth *</b><span class="in" style="width:200px"></span></div>
      <div class="ins" id="ins"><b>Before Proceeding:</b> You must have a complete and accurate Form I-20 or DS-2019. If you do not have an I-20 or DS-2019 or if the information on the form is incorrect, contact your school official or program sponsor.</div></div></div>`,
  },
  ice_fee: {
    url: 'https://www.ice.gov/sevis/i901/faq',
    html: () => `${CSS}<div class="ut"><div class="hdr" style="border-color:#1d3b6b">I-901 SEVIS Fee Frequently Asked Questions | ICE</div><div class="main">
      <h2>How much is the I-901 SEVIS fee?</h2>
      <p id="amt">Generally, the rule levies a fee of $350. Some applicants for certain J-1 exchange visitor programs will pay a fee of $220, others a reduced fee of $35 and certain other applicants will be exempt from the fee.</p>
      <p id="before">Regulation requires all prospective F, M and J students to pay the I-901 SEVIS Fee before the Department of State issues a visa.</p></div></div>`,
  },
  us_fee: {
    url: 'https://ustraveldocs.com/jp/ja/step-3',
    html: () => `${CSS}<div class="ut">${UT}<div class="main"><h1>申請料金を支払う</h1>
      <p id="nr">ビザの申請者は、子どもを含み、非移民ビザの申請前に、返金不可、譲渡不可のビザ申請料を支払う必要があります。</p>
      <div class="fees" id="fee185"><div class="amt">$185</div><div>B 商用/観光 · F 学生 (学問) · J 交流訪問者 · M 学生・専門学生 ほか　Non-refundable</div></div>
      <p id="pm"><b>申請料金支払い方法</b>　デビット/クレジットカード（日本円）</p></div></div>`,
  },
  us_book: {
    url: 'https://ustraveldocs.com/jp/ja/step-4',
    html: () => `${CSS}<div class="ut">${UT}<div class="main"><h1>面接の予約をする</h1>
      <p id="b1">米国ビザ申請者は、ビザ面接に本人が直接、米国大使館または領事館に出向かなければなりません。オンライン上の本ウェブサイトにて面接の予約を行ってください。</p>
      <p id="b2">非移民ビザ申請者は渡米の予定日の少なくとも3ヶ月前に申請を行うことをお勧めします。お早めにお申し込みください。</p>
      <span class="btn" id="book">面接を予約する</span></div></div>`,
  },
};
