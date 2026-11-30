// Redrawn screens for the Japanese passport "download application form" video, from what the official pages show
// (checked 2026-11-29):
//   www.mofa.go.jp/mofaj/toko/passport/download/top.html and howto.html — the four steps and the usage notes
//   www.ezairyu.mofa.go.jp/passport/ippanryoken — the notice page (注意事項) and input screen 1 (氏名等)
// Screens 2–4 were not opened (they need personal data), so the video shows them only by their step names.
// Text is kept as on the pages; the MOFA logo and the mascot are left out. Ids are cursor targets for jp-passport.json.

const CSS = `<style>
.mo { font-family: "Hiragino Kaku Gothic Pro", Meiryo, "Yu Gothic UI", sans-serif; color: #333; background: #fff; min-height: 1300px; font-size: 16px; }
.mo .site { height: 64px; display: flex; align-items: center; padding: 0 26px; border-bottom: 1px solid #ddd; font-weight: 700; font-size: 18px; }
.mo .hero { background: #8fd3f1; padding: 18px 26px 22px; text-align: center; }
.mo .hero h1 { margin: 0; font-size: 34px; color: #7a3e12; letter-spacing: .04em; }
.mo .cols { display: flex; gap: 20px; padding: 18px 26px; }
.mo .left { flex: 1; background: #fbe3d4; border-radius: 10px; padding: 16px 20px; font-size: 14px; line-height: 1.6; }
.mo .left b { display: block; color: #7a3e12; font-size: 22px; text-align: center; margin-bottom: 8px; }
.mo .flow { flex: 1; background: #e7f3d4; border-radius: 10px; padding: 14px 16px; }
.mo .flow h3 { margin: 0 0 10px; color: #2d5a1b; font-size: 20px; }
.mo .flow div { background: #2f5a1c; color: #fff; border-radius: 6px; padding: 8px 14px; margin-bottom: 8px; font-weight: 700; font-size: 15px; }
.mo .flow div small { display: block; font-size: 12px; opacity: .85; }
.mo .dl { margin: 6px 26px; border: 1px solid #ccc; }
.mo .dl div { display: flex; justify-content: space-between; align-items: center; padding: 12px 16px; border-top: 1px solid #e6e6e6; }
.mo .dl div span.b { background: #7a3e12; color: #fff; padding: 6px 14px; border-radius: 4px; font-size: 14px; font-weight: 700; }
/* the input site */
.ez { font-family: "Hiragino Kaku Gothic Pro", Meiryo, "Yu Gothic UI", sans-serif; color: #333; background: #fff; min-height: 1300px; padding: 0 70px; }
.ez h1 { text-align: center; font-size: 30px; margin: 22px 0 20px; }
.ez .tabs { display: grid; grid-template-columns: repeat(7, 1fr); border: 2px solid #bbb; }
.ez .tabs div { padding: 10px 4px; font-size: 12.5px; font-weight: 700; text-align: center; border-left: 1px solid #bbb; line-height: 1.35; display: grid; place-items: center; min-height: 52px; }
.ez .tabs div:first-child { border-left: 0; } .ez .tabs div.on { background: #0080c9; color: #fff; }
.ez .box { border: 1px solid #ddd; padding: 14px 16px; margin: 18px 0; line-height: 1.7; }
.ez .row { display: flex; border: 1px solid #ddd; margin: 14px 0; }
.ez .row .th { width: 170px; background: #e7effc; padding: 16px; font-weight: 700; font-size: 18px; display: flex; gap: 10px; align-items: flex-start; border-left: 5px solid #2a4a8a; }
.ez .req { background: #f00; color: #fff; font-size: 12px; padding: 1px 4px; font-weight: 700; }
.ez .row .td { flex: 1; padding: 12px 18px; }
.ez .in { display: block; height: 34px; width: 360px; border: 2px solid #e33; margin: 4px 0 10px; padding: 4px 8px; box-sizing: border-box; font-size: 17px; }
.ez .in.ok { border-color: #999; }
.ez .ex { font-size: 12px; color: #666; }
.ez .radio { display: inline-flex; align-items: center; gap: 6px; margin-right: 40px; }
.ez .radio i { width: 14px; height: 14px; border: 1.5px solid #555; border-radius: 50%; display: inline-block; }
.ez .radio.on i { background: #333; box-shadow: inset 0 0 0 3px #fff; }
.ez .btns { display: flex; justify-content: center; gap: 30px; margin: 20px 0; }
.ez .btn { padding: 12px 22px; border: 1px solid #666; background: #eee; font-family: Arial, sans-serif; }
.ez .btn.go { background: #0080c9; color: #fff; }
.ez .cb { display: inline-flex; align-items: center; gap: 8px; font-size: 18px; }
.ez .cb i { width: 18px; height: 18px; border: 1.5px solid #555; display: inline-block; }
.ez .cb.on i { background: #0080c9; border-color: #0080c9; box-shadow: inset 0 0 0 3px #fff; }
.ez ul { margin: 6px 0; padding-left: 22px; } .ez li { margin: 4px 0; line-height: 1.6; }
</style>`;

const TABS = (on) => `<div class="tabs" id="tabs">${['注意事項', '申請者入力欄１<br>(氏名等)', '申請者入力欄２<br>(現住所等)', '申請者入力欄３<br>(過去の旅券等)', '申請者入力欄４<br>(旅券面の氏名表記等)', 'ダウンロード<br>(印刷方法等)', '完了(申請方法等)']
  .map((t, k) => `<div class="${k === on ? 'on' : ''}" id="tab${k}">${t}</div>`).join('')}</div>`;

export const SCENES = {
  mofa_top: {
    url: 'https://www.mofa.go.jp/mofaj/toko/passport/download/top.html',
    html: () => `${CSS}<div class="mo"><div class="site">外務省</div><div class="hero"><h1>パスポート申請書ダウンロード</h1></div>
      <div class="cols"><div class="left" id="lead"><b>こんな時に便利！</b>ダウンロードによる申請書は、パスポート申請窓口で申請書を記入する時間がなく、あらかじめ自宅で記入したい方などのために、インターネット上でダウンロードできる申請書です。ダウンロードした申請書は、拡大・縮小せずに印刷して申請窓口へ提出してください。<br><span id="noe">（電子的な申請を行えるようにするものではありませんので、ご注意ください！）</span></div>
      <div class="flow" id="flow"><h3>パスポート申請までの流れ</h3>
        <div id="s1"><small>Step 1</small>ブラウザで必要事項を入力</div><div id="s2"><small>Step 2</small>プリンターで拡大・縮小せずに印刷</div>
        <div id="s3"><small>Step 3</small>直筆の署名を記入</div><div id="s4"><small>Step 4</small>パスポート申請窓口で申請</div></div></div>
      <div class="dl"><div id="dl1"><span>一般旅券発給申請書（10年・5年）<br><small>はじめてパスポートを申請する方・有効期限が切れた方・有効期限が1年未満になった方 など</small></span><span class="b" id="dlbtn">申請書ダウンロード</span></div>
      <div><span>一般旅券発給申請書(残存有効期間同一)</span><span class="b">申請書ダウンロード</span></div><div><span>紛失一般旅券等届出書</span><span class="b">申請書ダウンロード</span></div></div></div>`,
  },
  ez_notice: {
    url: 'https://www.ezairyu.mofa.go.jp/passport/ippanryoken',
    html: () => `${CSS}<div class="ez"><h1>一般旅券発給申請書用</h1>${TABS(0)}
      <div class="box" id="nonet">これは、申請書をご自宅等のパソコンやスマートフォン等で作成するためのものです。<br>作成したデータをメール等で送付して電子申請を行ったり、USBメモリ等でデータを窓口に持ち込んで申請を行うことはできません。</div>
      <div class="box">ダウンロード申請書を利用して申請書を作成するためには、以下の注意事項を申請者ご自身が必ずご確認いただき、すべての条項に同意していただくことが必要です。すべてご確認いただいた後、「同意する」にチェックを入れてください。</div>
      <div style="text-align:center;margin:18px 0"><span class="cb" id="agree"><i id="agree_i"></i>同意する</span></div>
      <div class="btns"><span class="btn go" id="next">次のページへ進む</span></div></div>`,
  },
  ez_in1: {
    url: 'https://www.ezairyu.mofa.go.jp/passport/ippanryoken',
    html: () => `${CSS}<div class="ez"><h1>一般旅券発給申請書用</h1>${TABS(1)}
      <p id="kind_note">申請する旅券の種別を選択してください（申請時の年齢に応じて選択してください。申請時に18歳以上の方は10年有効旅券、18歳未満の方は5年有効旅券のみ申請可能です。）。</p>
      <div class="row" id="kind_row"><div class="th">旅券種別 <span class="req">必須</span></div><div class="td"><span class="radio" id="r10"><i></i>成人（10年有効旅券）</span><span class="radio"><i></i>未成年（5年有効旅券）</span></div></div>
      <div class="row" id="name_row"><div class="th">氏名 <span class="req">必須</span></div><div class="td">
        <b>フリガナ</b><div>姓（全角カタカナ） <span class="ex">例 ガイム</span><span class="in ok" id="sei"></span></div>
        <div>名（全角カタカナ） <span class="ex">例 ハナコ</span><span class="in ok" id="mei"></span></div>
        <b>戸籍上に記載の氏名</b><div>姓 <span class="ex">例 外務</span><span class="in"></span></div>
        <b id="hep_l">ヘボン式ローマ字</b><div>姓 <span class="ex">例 GAIMU ※スペースの入力はできません</span><span class="in ok" id="sei_r"></span></div>
        <div>名 <span class="ex">例 HANAKO ※スペースの入力はできません</span><span class="in ok" id="mei_r"></span></div></div></div>
      </div>`,
  },
  ez_in1b: {
    url: 'https://www.ezairyu.mofa.go.jp/passport/ippanryoken',
    html: () => `${CSS}<div class="ez"><h1>一般旅券発給申請書用</h1>${TABS(1)}
      <div class="row"><div class="th">性別 <span class="req">必須</span></div><div class="td"><span class="radio"><i></i>男</span><span class="radio" id="f"><i></i>女</span></div></div>
      <div class="row"><div class="th">生年月日 <span class="req">必須</span></div><div class="td">西暦 <span class="in ok" id="bd" style="display:inline-block;width:280px"></span></div></div>
      <div class="row" id="honseki"><div class="th">本籍 <span class="req">必須</span></div><div class="td"><div id="honseki_note">本籍を戸籍謄本（戸籍全部事項証明書）に記載されているとおりに入力してください。<b>※住所とは異なります。</b></div>
        都道府県名<span class="in" style="width:200px"></span>市区郡以下 <span class="ex">例 千代田区霞が関2丁目2番</span><span class="in"></span></div></div>
      <div class="btns"><span class="btn">前のページへ戻る（修正）</span><span class="btn go" id="next">次のページへ進む</span></div></div>`,
  },
  ez_steps: {
    url: 'https://www.ezairyu.mofa.go.jp/passport/ippanryoken',
    html: () => `${CSS}<div class="ez"><h1>一般旅券発給申請書用</h1>${TABS(-1)}
      <div class="box" id="reqnote">「申請者入力欄」（1～4）に必要事項を入力してください。<span class="req">必須</span>項目を入力しない又は入力内容に誤りがある場合は、次の入力画面に進めません。必須項目以外の欄で、入力すべき内容が不明な場合には、空欄のまま印刷の上窓口までお持ちください。</div>
      <div class="box" id="dlnote">ダウンロード画面で「申請書ダウンロード」ボタンをクリックすると、入力内容が反映された申請書PDFがダウンロードされます。申請書PDFを印刷してください。</div></div>`,
  },
  ez_print: {
    url: 'https://www.ezairyu.mofa.go.jp/passport/ippanryoken',
    html: () => `${CSS}<div class="ez"><h1>一般旅券発給申請書用</h1>${TABS(5)}
      <div class="box"><b>【印刷方法】</b><ul>
        <li id="p1">ページサイズは実際のサイズに設定して拡大・縮小印刷はしないでください。</li>
        <li id="p2">申請書頁（3枚）を印刷してください。</li>
        <li id="p3">A4サイズ又はレターサイズの紙（未使用・白色）に片面印刷をしてください。（※日本国内ではレターサイズを受け付けておりません。）</li>
        <li id="p4">スマートフォンやタブレット、ブラウザのPDF表示機能で印刷した場合、縮小されて印刷されることがあります。</li></ul></div>
      <div class="box" id="sign"><b>印刷した申請書の以下の欄に手書きで署名・記入してください。</b><ul>
        <li>「所持人自署」欄（白い部分からはみ出さないように署名してください）　この署名はそのままパスポート（旅券）に転写されます。</li>
        <li>黒又は青の濃いインク（ボールペン、万年筆等）で記入してください。消せるインクは使用しないでください。</li>
        <li>折ったり、しわにしたり、濡らしたりしないでください。</li></ul></div></div>`,
  },
};
