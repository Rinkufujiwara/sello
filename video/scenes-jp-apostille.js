// Redrawn screens for the MOFA apostille video, from what the official pages show (checked 2026-11-29):
//   www.mofa.go.jp/mofaj/toko/todoke/shomei/index.html (dated 2026-09-18) — booking needed at the Tokyo counter from 2026-10-05
//   www.mofa.go.jp/mofaj/toko/page22_000608.html — 申請方法・必要書類 (post and counter)
//   mofashomeijp.rsvsys.jp — the booking site: top page, the week calendar, and the details screen (name, e-mail)
// Nothing was typed on the booking site. Text is kept as on the pages; the MOFA logo is left out.

const CSS = `<style>
.mf { font-family: "Hiragino Kaku Gothic Pro", Meiryo, "Yu Gothic UI", sans-serif; color: #222; background: #fff; min-height: 1200px; font-size: 16px; line-height: 1.7; }
.mf .site { height: 64px; display: flex; align-items: center; padding: 0 30px; border-bottom: 1px solid #ddd; font-weight: 700; font-size: 20px; letter-spacing: .1em; }
.mf .crumb { font-size: 12px; color: #666; padding: 8px 30px; }
.mf .main { padding: 6px 30px; max-width: 1080px; }
.mf h1 { font-size: 25px; margin: 8px 0 4px; border-bottom: 3px solid #1b4f8a; padding-bottom: 6px; }
.mf .date { font-size: 13px; color: #555; text-align: right; }
.mf h2 { font-size: 19px; margin: 18px 0 8px; padding: 6px 12px; background: #eef3f9; border-left: 6px solid #1b4f8a; }
.mf p { margin: 0 0 8px; } .mf ul { margin: 0 0 10px; padding-left: 24px; } .mf li { margin: 3px 0; }
.mf .alert { color: #c00; }
/* the booking site */
.rv { font-family: "Hiragino Kaku Gothic Pro", Meiryo, "Yu Gothic UI", sans-serif; color: #222; background: #fff; min-height: 1100px; font-size: 16px; }
.rv .site { height: 76px; display: flex; align-items: center; padding: 0 30px; box-shadow: 0 2px 6px rgba(0,0,0,.08); font-weight: 700; font-size: 20px; letter-spacing: .1em; }
.rv .main { padding: 20px 50px; }
.rv h1 { text-align: center; font-size: 22px; margin: 0 0 14px; padding-top: 16px; border-top: 4px solid #1a96d6; line-height: 1.6; }
.rv .red { color: #d0312d; line-height: 1.8; }
.rv h2 { font-size: 18px; border-left: 4px solid #1a96d6; padding-left: 10px; margin: 18px 0 8px; }
.rv .btn { display: inline-block; background: #1a96d6; color: #fff; padding: 10px 22px; border-radius: 4px; font-weight: 700; }
.rv .wk { display: grid; grid-template-columns: 90px repeat(7, 1fr); border: 1px solid #ccc; margin-top: 10px; }
.rv .wk div { height: 54px; border-left: 1px solid #ddd; border-top: 1px solid #ddd; display: grid; place-items: center; font-size: 15px; }
.rv .wk .hd { background: #f4f4f4; font-weight: 700; height: 52px; line-height: 1.2; text-align: center; }
.rv .wk .off { background: #e4e4e4; } .rv .wk .no { background: #e4e4e4; color: #777; font-size: 26px; }
.rv .wk .ok::after { content: ''; width: 18px; height: 18px; border: 3px solid #d0312d; border-radius: 50%; }
.rv .sun { color: #d0312d; } .rv .sat { color: #1a96d6; }
.rv .nav { display: flex; justify-content: center; align-items: center; gap: 30px; font-size: 20px; margin: 6px 0; }
.rv .key { display: flex; gap: 22px; font-size: 13px; }
.rv .fm { max-width: 760px; margin: 0 auto; }
.rv .fl { display: flex; align-items: center; gap: 14px; border-bottom: 1px solid #e5e5e5; padding: 14px 0; }
.rv .fl b { width: 300px; } .rv .req { background: #d0312d; color: #fff; font-size: 12px; padding: 1px 6px; border-radius: 2px; }
.rv .in { flex: 1; height: 36px; border: 1px solid #bbb; border-radius: 3px; }
</style>`;

const SITE = '<div class="site">外務省</div>';

function week() {
  const days = [['11/29', '(日)', 'sun'], ['11/30', '(月)'], ['12/01', '(火)'], ['12/02', '(水)'], ['12/03', '(木)'], ['12/04', '(金)'], ['12/05', '(土)', 'sat']];
  // as seen on the site: weekends closed; some slots taken (✕), the rest free (〇)
  const taken = { '14:00': [1, 2, 3], '14:30': [1, 2], '15:00': [1], '15:30': [1] };
  let h = '<div class="hd"></div>' + days.map(([d, w, c]) => `<div class="hd ${c || ''}">${d}<br>${w}</div>`).join('');
  for (const t of ['14:00', '14:30', '15:00', '15:30']) {
    h += `<div>${t}</div>`;
    days.forEach((_, k) => {
      const cls = k === 0 || k === 6 ? 'off' : taken[t].includes(k) ? 'no' : 'ok';
      h += `<div class="${cls}"${t === '14:00' && k === 5 ? ' id="slot"' : ''}>${cls === 'no' ? '✕' : ''}</div>`;
    });
  }
  return `<div class="wk" id="week">${h}</div>`;
}

export const SCENES = {
  mf_shomei: {
    url: 'https://www.mofa.go.jp/mofaj/toko/todoke/shomei/index.html',
    html: () => `${CSS}<div class="mf">${SITE}<div class="crumb">トップページ > 海外渡航・滞在 > 証明（公印確認・アポスティーユ）・在外公館における証明</div><div class="main">
      <h1>証明（公印確認・アポスティーユ）・在外公館における証明</h1><div class="date">令和8年9月18日</div>
      <h2>外務省（日本国内）における証明（公印確認・アポスティーユ）</h2>
      <p id="two">郵送での申請及び窓口での申請を受け付けておりますが、<span id="rsv">令和8年10月5日以降の外務省（東京）での窓口申請についてはオンライン予約が必要となり、オンライン予約がない場合は申請できません</span>ので、こちら（窓口予約について）から予約をお願いいたします。<span id="mail">また、交付は郵送のみとなるため、追跡可能な返信用封筒（レターパック等）を必ずご持参ください。</span></p>
      <h2>申請手続きガイド</h2><ul><li>1　証明できる書類</li><li>2　申請の流れ</li><li id="methods">3　申請方法・必要書類</li><li>4　申請前のチェックシート</li></ul>
      <h2>申請書・委任状のダウンロード</h2><p id="forms">公印確認・アポスティーユの申請書、委任状はこちらからダウンロードできます。</p>
      </div></div>`,
  },
  mf_post: {
    url: 'https://www.mofa.go.jp/mofaj/toko/page22_000608.html',
    html: () => `${CSS}<div class="mf">${SITE}<div class="main">
      <h1>申請手続きガイド　3　申請方法・必要書類</h1>
      <p id="free">郵送での申請、窓口での申請、いずれも手数料は無料です。</p>
      <h2>郵送での申請（外務本省・大阪分室共通）</h2>
      <p><b>同封いただくもの</b></p><ul id="encl"><li>証明が必要な公文書（発行日より3か月以内の原本）</li><li>申請書（公印確認またはアポスティーユ）</li><li>委任状（代理人の方による申請のみ）</li><li>追跡可能な返信用封筒（レターパック等、返送先要記入）</li></ul>
      <p id="days">申請書類に不備がなく、追加的な確認が必要でなければ、原則受領した3開庁日後に証明済み書類を郵便で返却します（例：月曜日受け付けたものは木曜日発送）。</p>
      <p id="tel">書類に不備があった場合には電話でご連絡しますので、申請書には必ず日中連絡が可能な電話番号を明記してください。</p>
      <p id="abroad">海外からの郵送による申請は受け付けておりません。手続き後の書類の郵送先は日本国内に限ります。</p>
      </div></div>`,
  },
  rv_top: {
    url: 'https://mofashomeijp.rsvsys.jp/',
    html: () => `${CSS}<div class="rv">${SITE.replace('site', 'site')}<div class="main">
      <h1>窓口予約について /<br>Booking an Appointment at the Service desk</h1>
      <div class="red"><div id="r1">※メールアドレスがなければ、窓口予約をすることができません。</div>
      <div id="r2">※交付につきましては郵送のみとなりますので、窓口申請の際には申請書類とともに返送宛先を記載した追跡可能な返信用封筒（レターパック等）をご持参ください。</div>
      <div id="r3">※4週間先までの予約が可能です。</div><div id="r4">※一度に複数の申請がある場合でも、1つの予約枠をご利用ください。</div></div>
      <h2>予約から申請までの流れ / Procedural flow</h2>
      <p>1.事前予約　予約日時を選択してください。「〇：Available」と表示された時間付のみが選択可能です。</p>
      <span class="btn" id="book">予約する / Book an Appointment</span>
      </div></div>`,
  },
  rv_cal: {
    url: 'https://mofashomeijp.rsvsys.jp/reservations/calendar',
    html: () => `${CSS}<div class="rv">${SITE}<div class="main">
      <p><b>予約日時を選択 / Select the date and time.</b></p>
      <div class="nav"><span>« ‹</span><b>2026年 <span style="font-size:28px">11月29日</span> (日)</b><span>› »</span></div>
      <div class="key" id="key"><span><span style="color:#d0312d">◯</span> Available</span><span>✕ Not available</span></div>
      ${week()}</div></div>`,
  },
  rv_info: {
    url: 'https://mofashomeijp.rsvsys.jp/reservations/user/guest',
    html: () => `${CSS}<div class="rv">${SITE}<div class="main"><div class="fm">
      <h1 style="border:0">証明申請予約情報 / Appointment information</h1>
      <div class="fl" id="f_name"><b><span class="req">必須</span> 氏名 / Name</b><span class="in"></span></div>
      <div class="fl" id="f_mail"><b><span class="req">必須</span> メールアドレス / E-mail</b><span class="in"></span></div>
      <div class="fl"><b><span class="req">必須</span> メールアドレス（確認）/ Confirm E-mail</b><span class="in"></span></div>
      <div style="text-align:center;margin-top:20px"><span class="btn" style="background:#888">戻る / Back</span>　<span class="btn" id="next">次へ / Next</span></div>
      </div></div></div>`,
  },
  mf_counter: {
    url: 'https://www.mofa.go.jp/mofaj/toko/page22_000608.html',
    html: () => `${CSS}<div class="mf">${SITE}<div class="main">
      <h2>外務本省（東京）の窓口での申請</h2>
      <p id="hours">窓口での申請も受け付けておりますが（14時00分～16時00分（除く休日及び祝祭日））、令和8年10月5日以降の外務省（東京）での窓口申請についてはオンライン予約が必要となり、オンライン予約がない場合は申請できません。</p>
      <p id="email">予約が完了すると予約完了画面が表示され、入力いただいたメールアドレスに予約番号が記載された予約完了メールが届きます。</p>
      <p><b>申請に必要なもの</b></p><ul id="bring"><li>証明が必要な公文書（発行日より3か月以内の原本）</li><li>申請書（公印確認またはアポスティーユ）</li><li>身分証明書（運転免許証、マイナンバーカード、パスポート、在留カードなど、公的機関が発行する顔写真付きの身分証明書）</li><li>追跡可能な返信用封筒（レターパック等、返送先要記入）</li><li>窓口申請のためのオンライン予約完了メール</li></ul>
      <p id="osaka"><b>大阪分室の窓口</b>　窓口での申請のための予約は必要ありません。</p>
      </div></div>`,
  },
};
