// Redrawn screens for the Korea (D-2) embassy booking video (checked 2026-11-29):
//   overseas.mofa.go.kr/jp-ja/brd/m_1106/view.do?seq=758587 — "ビザ申請手続きのご案内" (the 5 stages)
//   jp.mofa.go.kr/jp-ja/brd/m_1106/view.do?seq=758602 — "【VISA訪問予約】2026年度下半期予約日時の案内" (dated 2026-06-06)
//   www.g4k.go.kr/ciph/0800/selectCIPH0801Deng.do — the booking site's Notice step (booking itself needs a login)
// Text is kept as on the pages; the emblem and logos are left out.

const CSS = `<style>
.kr { font-family: "Yu Gothic UI", Meiryo, "Malgun Gothic", sans-serif; color: #222; background: #fff; min-height: 1300px; font-size: 16px; line-height: 1.7; }
.kr .hdr { height: 66px; display: flex; align-items: center; padding: 0 30px; border-bottom: 3px solid #0f4c81; font-weight: 700; font-size: 20px; color: #0f4c81; }
.kr .main { padding: 14px 34px; max-width: 1150px; }
.kr h1 { font-size: 24px; margin: 6px 0 8px; } .kr .date { font-size: 13px; color: #666; }
.kr p { margin: 0 0 8px; }
.kr .flow { display: grid; grid-template-columns: repeat(5, 1fr); gap: 10px; margin: 10px 0; }
.kr .flow div { border: 2px solid #0f4c81; border-radius: 8px; padding: 10px; text-align: center; font-weight: 700; color: #0f4c81; }
.kr .flow div small { display: block; color: #333; font-weight: 400; font-size: 13px; margin-top: 4px; line-height: 1.5; }
.kr table { border-collapse: collapse; margin: 6px 0; } .kr td { border: 1px solid #ccc; padding: 6px 14px; }
.kr .note { background: #f4f7fb; padding: 10px 14px; border-left: 5px solid #0f4c81; }
.kr ul { margin: 4px 0 8px; padding-left: 22px; } .kr li { margin: 2px 0; }
/* g4k */
.g4 { font-family: "Segoe UI", "Malgun Gothic", Arial, sans-serif; color: #222; background: #fff; min-height: 1100px; font-size: 15px; }
.g4 .hdr { height: 64px; display: flex; align-items: center; padding: 0 30px; font-weight: 700; color: #2b4a9b; font-size: 18px; border-bottom: 1px solid #e3e3e3; }
.g4 .main { padding: 16px 40px; }
.g4 h1 { font-size: 24px; margin: 4px 0 14px; }
.g4 .steps { display: flex; gap: 8px; margin-bottom: 16px; }
.g4 .steps div { flex: 1; text-align: center; padding: 10px 6px; border-bottom: 4px solid #d5d9e2; color: #666; font-size: 14px; }
.g4 .steps div b { display: block; font-size: 18px; } .g4 .steps div.on { border-color: #2b4a9b; color: #2b4a9b; font-weight: 700; }
.g4 .box { background: #f6f8fc; padding: 14px 18px; line-height: 1.75; }
.g4 .btn { display: inline-block; background: #2b4a9b; color: #fff; padding: 11px 22px; font-weight: 700; margin-top: 14px; border-radius: 4px; }
</style>`;

const HDR = '<div class="hdr">駐日本国大韓民国大使館　ビザ(査証)</div>';

export const SCENES = {
  kr_flow: {
    url: 'https://overseas.mofa.go.kr/jp-ja/brd/m_1106/view.do?seq=758587',
    html: () => `${CSS}<div class="kr">${HDR}<div class="main"><h1>ビザ申請手続きのご案内</h1><div class="date">DATE 2024-05-15</div>
      <div class="flow" id="flow"><div id="s1">1.予約<small>個人申請／旅行会社利用</small></div><div id="s2">2.申請書及び必要書類の準備<small>手数料 *現金のみ</small></div>
      <div id="s3">3.訪問受付<small>領事館入口で予約事項を確認して入場</small></div><div id="s4">4.審査<small>約2週間程度</small></div><div id="s5">5.発給<small>訪問受領不要</small></div></div>
      <p id="own">*予約は必ず訪問者本人の名前で予約しなければならず、予約1件につき1人のみ受付可能(家族の場合のみ(住民票基準)、最大5人まで可能）</p>
      <p id="visit">▶︎3階の案内デスクで番号札を受け取ってから順番に受付(予約時間より30分以上早く来たり、遅れた場合は受付不可)</p>
      <p id="issue">＊︎印刷したVISA GRANT NOTICEとパスポートを持って韓国に入国</p></div></div>`,
  },
  kr_sched: {
    url: 'https://jp.mofa.go.kr/jp-ja/brd/m_1106/view.do?seq=758602',
    html: () => `${CSS}<div class="kr">${HDR}<div class="main"><h1>【VISA訪問予約】2026年度下半期予約日時の案内</h1><div class="date">DATE 2026-06-06</div>
      <p>※予約サイト: http://www.g4k.go.kr/en/main.do</p>
      <p id="thu"><b>※予約は二週に一回、木曜日の10時から開始します。</b></p>
      <table id="tbl"><tr><td><b>予約開始の日時</b></td><td><b>予約可能な日</b></td></tr>
      <tr><td>2026. 11. 26(木) 10時から</td><td>2026. 11. 30(月) ~ 12. 11(金)</td></tr>
      <tr id="next"><td>2026. 12. 10(木) 10時から</td><td>2026. 12. 14(月) ~ 12. 25(金)</td></tr>
      <tr><td>2026. 12. 24(木) 10時から</td><td>2026. 12. 28(月) ~ 2027. 1. 8(金)</td></tr></table></div></div>`,
  },
  kr_rules: {
    url: 'https://jp.mofa.go.kr/jp-ja/brd/m_1106/view.do?seq=758602',
    html: () => `${CSS}<div class="kr">${HDR}<div class="main"><h1>□注意事項</h1>
      <p class="note" id="slot">▷ 個人は必ず「個人申請」枠で予約すること<br>- 個人申請の中で、語学研修(D-4), 留学(D-2), は「語学研修、留学」枠で予約すること<br>- 1件の予約につき1名のみ受付可能です（申請者本人の名前で予約必要）</p>
      <p id="prep">▷ 書類は前もって準備してくること。書類作成などで予約時間より受付が遅れる場合は受付不可。</p>
      <p id="jumin">▷ ビザ申請者は 住民票を提出すること(管轄地域の確認)</p>
      <p id="weeks">▷ 査証申請から発給まで2週間かかる予定</p>
      <p id="air">▷ ビザを取得後、航空券を予約・購入すること</p>
      <p id="fee">▷ 審査手数料は払い戻し不可</p></div></div>`,
  },
  g4k: {
    url: 'https://www.g4k.go.kr/ciph/0800/selectCIPH0801Deng.do',
    html: () => `${CSS}<div class="g4"><div class="hdr">365 Overseas Korean Portal</div><div class="main"><h1>Reservation to Visit a Diplomatic Mission</h1>
      <div class="steps" id="steps">${['Notice', 'Select a Diplomatic Mission', 'Select the Date and Time', 'Reservation Details', 'Completed'].map((s, k) => `<div class="${k === 0 ? 'on' : ''}"><b>${k + 1}</b>${s}</div>`).join('')}</div>
      <div class="box"><div id="login">※ This service is available after logging in as a non-member or a member.</div>
      <div id="how">※ To use the reservation service<br>1. Log in to your account, either as a non-member or a registered member.<br>2. Choose the diplomatic mission<br>3. Choose the date, time, and any other relevant details.<br>4. Confirm your reservation.</div>
      <div id="bring">※ Documents to prepare for the visit<br>- ID(Identification)<br>- Online reservation receipt (Printout)<br>- Additional documents specific to the type of inquiry or service</div></div>
      <span class="btn" id="make">Make a Reservation</span></div></div>`,
  },
};
