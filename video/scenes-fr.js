// Redrawn screens for the France (exchange student) video, built from what the official sites show (checked 2026-11-28):
//   www.japon.campusfrance.org — "ビザ申請前手続き：交換留学"
//   pastel.diplomatie.gouv.fr/etudesenfrance — "Dois-je candidater par Études en France ?"
//   etudesenfrance.diplomatie.gouv.fr/inscription — the sign-up form
// Text is kept as on the sites; logos and the Marianne are left out. Ids are cursor targets for fr-campus.json.
// Styles live here (not in stage.css) so this file stands on its own.

const drop = items => `<div class="drop">${items.map(x => `<div>${x}</div>`).join('')}</div>`;
const sel = (id, v, items, cls = '') => `<span class="sel ${cls}" id="${id}"><span class="v">${v}</span>${drop(items)}</span>`;

const CSS = `<style>
/* Campus France Japon */
.cf { font-family: Roboto, "Yu Gothic UI", "Hiragino Sans", sans-serif; color: #222; background: #fff; min-height: 900px; }
.cf .bar { height: 58px; display: flex; align-items: center; justify-content: space-between; border-bottom: 1px solid #e6e6e6; }
.cf .burger { width: 46px; height: 38px; margin-left: 24px; border: 3px solid #1d3d6e; border-radius: 4px; }
.cf .name { font-size: 15px; color: #1d3d6e; font-weight: 600; }
.cf .icons { display: flex; height: 100%; } .cf .icons i { width: 58px; background: #e1000f; border-left: 1px solid #fff; }
.cf .crumb { font-size: 12px; color: #999; padding: 8px 24px; background: #f4f4f4; }
.cf .hero { background: #63c36f; color: #fff; padding: 22px 28px 20px; }
.cf .hero h1 { margin: 0 0 6px; font-size: 34px; } .cf .hero small { font-size: 13px; font-weight: 700; }
.cf .body { padding: 16px 28px; font-size: 16px; line-height: 1.7; max-width: 980px; }
.cf .body p { margin: 0 0 10px; } .cf .body ul { margin: 0 0 12px; padding-left: 22px; }
.cf .body h3 { font-size: 19px; color: #1d3d6e; margin: 18px 0 6px; }
.cf .pay { color: #4c4c4c; font-weight: 700; }
/* Études en France */
.eef { font-family: Marianne, "Segoe UI", "Yu Gothic UI", Arial, sans-serif; color: #f2f2f2; background: #161616; min-height: 1100px; }
.eef .bar { height: 64px; display: flex; align-items: center; justify-content: space-between; padding: 0 28px; background: #1e1e1e; border-bottom: 1px solid #2c2c2c; }
.eef .brand { font-weight: 800; font-size: 15px; letter-spacing: .02em; line-height: 1.05; }
.eef .brand b { display: block; color: #8585f6; font-size: 17px; } .eef .brand b span { color: #e1000f; }
.eef .links { display: flex; gap: 26px; font-size: 14px; color: #8585f6; font-weight: 600; } .eef .links span.lang { color: #ddd; border: 1px solid #555; padding: 4px 10px; }
.eef .card { margin: 26px auto; width: 620px; border: 1px solid #555; padding: 22px 26px 24px; background: #1b1b1b; }
.eef .card.wide { width: 720px; background: #232323; border: 0; }
.eef h2 { margin: 0 0 14px; font-size: 30px; line-height: 1.2; }
.eef .q { font-size: 13.5px; color: #ddd; margin: 14px 0 6px; } .eef .hint { font-size: 11.5px; color: #aaa; margin: -2px 0 6px; }
.eef .sel { position: relative; display: block; width: 100%; padding: 9px 34px 9px 12px; background: #2a2a2a; border-bottom: 2px solid #ddd; font-size: 14.5px; color: #f2f2f2; }
.eef .sel::after { content: '⌄'; position: absolute; right: 12px; top: 5px; font-size: 16px; }
.eef .drop { position: absolute; left: 0; top: 100%; z-index: 5; background: #2a2a2a; border: 1px solid #666; box-shadow: 0 8px 20px rgba(0,0,0,.5); min-width: 100%; display: none; font-size: 14.5px; }
.eef .drop div { padding: 6px 12px; white-space: nowrap; } .eef .drop div.on { background: #8585f6; color: #111; }
.eef .sel.open .drop { display: block; }
.eef .radios { display: flex; gap: 30px; font-size: 14.5px; } .eef .radio { display: inline-flex; align-items: center; gap: 8px; }
.eef .radio i { width: 18px; height: 18px; border-radius: 50%; border: 2px solid #ddd; display: inline-block; position: relative; }
.eef .radio.on i::after { content: ''; position: absolute; inset: 3px; border-radius: 50%; background: #8585f6; }
.eef .res { margin-top: 18px; font-size: 22px; font-weight: 700; line-height: 1.3; opacity: 0; } .eef .res.on { opacity: 1; }
.eef .res small { display: block; font-size: 13px; font-weight: 400; color: #8585f6; margin-top: 8px; }
.eef .row { display: flex; gap: 18px; } .eef .row > div { flex: 1; }
.eef .inp { display: block; height: 38px; background: #2a2a2a; border-bottom: 2px solid #ddd; padding: 9px 12px; font-size: 15px; color: #fff; }
.eef .rules { font-size: 12.5px; color: #bbb; margin: 8px 0 0; line-height: 1.55; } .eef .rules b { color: #ddd; }
.eef .ck { display: flex; gap: 10px; align-items: flex-start; font-size: 13px; margin-top: 14px; line-height: 1.45; color: #ddd; }
.eef .ck i { flex: none; width: 18px; height: 18px; border: 2px solid #ddd; margin-top: 1px; position: relative; }
.eef .ck.on i { background: #8585f6; border-color: #8585f6; } .eef .ck.on i::after { content: '✓'; position: absolute; left: 2px; top: -3px; color: #111; font-size: 14px; font-weight: 800; }
.eef .go { display: inline-block; margin-top: 18px; background: #8585f6; color: #111; font-weight: 700; padding: 10px 26px; font-size: 15px; }
</style>`;

const CF_TOP = `<div class="bar"><span class="burger"></span><span class="name">Campus France Japon</span><span class="icons"><i></i><i></i><i></i></span></div>
  <div class="crumb">ホーム ＞ 記事 ＞ ビザ申請前手続き：交換留学</div>`;
const EEF_BAR = (signup = false) => `<div class="bar"><span class="brand">MINISTÈRE DE L'EUROPE<br>ET DES AFFAIRES ÉTRANGÈRES<b>ÉTUDES <span>EN FRANCE</span></b></span>
  <span class="links"><span id="inscr">${signup ? "S'inscrire" : "Je m'inscris"}</span><span>${signup ? 'Se connecter' : 'Je me connecte'}</span><span class="lang">${signup ? 'JA' : 'FR'}</span></span></div>`;

const RES = ['Aucun des pays et territoires listés ci-dessous', 'Inde', 'Indonésie', 'Irak', 'Iran', 'Israël', 'Japon', 'Jordanie', 'Kenya'];
const NAT = ['Aucun des pays et territoires listés ci-dessous', 'Allemagne', 'Andorre', 'Autriche', 'Belgique', 'Espagne', 'France', 'Hongrie'];
const ECF = ['Espace Campus France Iran', 'Espace Campus France Israël', 'Espace Campus France Japon', 'Espace Campus France Jordanie', 'Espace Campus France Kenya'];
const REG = ['10.Gunma', '11.Saitama', '12.Chiba', '13.Tokyo', '14.Kanagawa', '15.Nigata', '16.Toyama'];

export const SCENES = {
  cf_exchange: {
    url: 'https://www.japon.campusfrance.org/ja/titulaires-d-une-attestation-d-admission-etudiants-en-mobilite-encadree',
    html: () => `${CSS}<div class="cf">${CF_TOP}
      <div class="hero"><h1>ビザ申請前手続き：交換留学</h1><small>Mise à jour le 10 November 2026</small></div>
      <div class="body">
        <p>交換留学生のための手続きガイド。交換留学生は、"Etudes en France"の手続きが一部軽減されます。</p>
        <div id="cf_red"><p style="margin:0">交換留学生に対しては、手続きの一部が軽減されます。</p>
        <ul><li>Campus Franceの面接が免除となります。</li><li>手続き料金が15,600円に減額されます。</li></ul></div>
        <div id="cf_pay"><p>オンラインフォーム入力後、銀行振り込みにてお支払いいただきます。</p>
        <p class="pay">誤った金額を支払ってしまった、などいかなる理由であっても、返金には対応いたしかねます。</p>
        <p class="pay">お支払いの前に必ず、留学タイプと金額を確認の上、正しい金額を入金してください。</p></div>
        <div id="cf_who"><h3>交換留学生とみなされるのは？</h3>
        <p style="margin:0">次のいずれかに該当する場合、交換留学生とみなされます。</p>
        <ul><li>日本の大学とフランスの大学間で結ばれた協定に基づくプログラムで、交換留学生として留学する場合</li>
        <li>日本の大学とフランスの大学のダブル・ディグリー・プログラムで留学する場合</li>
        <li>海外大学とフランスの大学間の協定に基づくプログラムで留学する場合</li>
        <li>日本で在学中の学校のフランス校でカリキュラムを継続する場合</li></ul>
        <p id="cf_not">※ 日本で大学に在学したまま、あるいは休学して、個人的に1 年または1 学期間の留学を予定している方（認定留学・休学）は、交換留学生とはみなされません。ビザ申請前手続き（個人留学）をご参照下さい。</p></div>
        <h3>ビザ申請について</h3>
        <p id="cf_visa">ビザ申請に関する必要書類や手続き方法はフランス・ビザ公式ポータルサイト「France-Visas」にてご確認の上、予約ページからビザの予約をお取りください。</p>
      </div></div>`,
  },
  eef_home: {
    url: 'https://pastel.diplomatie.gouv.fr/etudesenfrance/dyn/public/login.html?ecf=JP&locale=fr_JP',
    html: () => `${CSS}<div class="eef">${EEF_BAR()}
      <div class="card"><h2>Dois-je candidater<br>par Études en France ?</h2>
        <div class="q">Je réside dans l’un des pays et territoires suivants :</div>${sel('res', 'Sélectionner l’une des options suivantes', RES)}
        <div class="q">Je suis ressortissant de l’un des pays suivants :</div>${sel('nat', 'Sélectionner l’une des options suivantes', NAT)}
        <div class="q">Je prépare ou je suis titulaire d’un baccalauréat français ou européen :</div>
        <div class="radios"><span class="radio" id="bac_o"><i></i>Oui</span><span class="radio" id="bac_n"><i></i>Non</span></div>
        <div class="q">Je souhaite candidater à l’une des formations suivantes : filières sélectives non universitaires (BTS, BTSA, CPGE, Écoles...) :</div>
        <div class="radios"><span class="radio" id="sel_o"><i></i>Oui</span><span class="radio" id="sel_n"><i></i>Non</span></div>
      </div></div>`,
  },
  eef_signup: {
    url: 'https://etudesenfrance.diplomatie.gouv.fr/inscription',
    html: () => `${CSS}<div class="eef">${EEF_BAR(true)}
      <div class="card wide"><h2>Vous êtes étudiant ? Inscrivez-vous à Études en France</h2>
        <div class="q" style="margin-top:0">Tous les champs dotés d'un * sont obligatoires.</div>
        <div class="row"><div><div class="q">Prénom*</div><span class="inp" id="prenom"></span></div><div><div class="q">Nom*</div><span class="inp" id="nom"></span></div></div>
        <div class="q">Espace Campus France de résidence*</div>${sel('ecf', 'Sélectionner une option', ECF)}
        <div class="q">Région de résidence*</div><div class="hint">Si votre région de résidence ne figure pas dans la liste ci-dessous, veuillez sélectionner la région la plus proche.</div>${sel('reg', 'Sélectionner une option', REG)}
        <div class="q">Adresse mail*</div><span class="inp" id="mail"></span>
        <div class="row"><div><div class="q">Mot de passe*</div><span class="inp" id="pwd"></span></div><div><div class="q">Confirmer le mot de passe*</div><span class="inp" id="pwd2"></span></div></div>
        <div class="rules" id="rules"><b>Votre mot de passe doit contenir :</b><br>12 caractères minimum · 1 minuscule · 1 majuscule · 1 chiffre · 1 caractère spécial (hors caractère alphabétique et numérique)</div>
        <div class="ck" id="cons"><i></i>J'accepte que les informations saisies soient exploitées dans le cadre de la procédure de candidature aux études en France.*</div>
        <div class="ck"><i></i>Je souhaite m'inscrire au réseau France Alumni.</div>
        <span class="go" id="go">S'inscrire</span>
      </div></div>`,
  },
};
