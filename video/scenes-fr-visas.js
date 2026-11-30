// Redrawn screens for the France-Visas (student visa) video, from what the official pages show (checked 2026-11-29):
//   france-visas.gouv.fr/la-demarche — the five steps and what to have before starting
//   france-visas.gouv.fr/faq — "Comment créer un compte France-Visas ?" and the long-stay visa validation (VLS-TS)
//   france-visas.gouv.fr/japon — applying in Japan: Embassy of France in Tokyo, appointment, fee, what to bring
//   consulat.gouv.fr/ambassade-de-france-a-tokyo/rendez-vous?name=Visa — the booking welcome page (then a robot check)
// The application form itself (application-form.france-visas.gouv.fr) opens a sign-in page that did not render for
// automated viewing, so the account step is shown from the FAQ's own words. Logos and the Marianne are left out.

const CSS = `<style>
.fv { font-family: Marianne, "Segoe UI", Arial, sans-serif; color: #161616; background: #fff; min-height: 1300px; font-size: 16px; line-height: 1.6; }
.fv .hdr { height: 82px; display: flex; align-items: center; gap: 26px; padding: 0 26px; border-bottom: 1px solid #ddd; }
.fv .hdr .gov { font-weight: 800; font-size: 13px; line-height: 1.1; letter-spacing: .02em; }
.fv .hdr .nm b { display: block; font-size: 19px; font-weight: 700; } .fv .hdr .nm span { font-size: 14px; }
.fv .hdr .r { margin-left: auto; color: #000091; font-size: 14px; display: flex; gap: 22px; }
.fv .nav { display: flex; gap: 42px; padding: 12px 26px; font-size: 15px; border-bottom: 1px solid #ddd; box-shadow: 0 2px 4px rgba(0,0,0,.05); }
.fv .hero { background: #f6f3ee; text-align: center; padding: 14px 20px 12px; }
.fv .hero h1 { margin: 0 0 2px; font-size: 32px; font-weight: 700; } .fv .hero p { margin: 0; font-size: 18px; }
.fv .main { padding: 18px 40px; max-width: 1150px; }
.fv .step { display: flex; gap: 22px; padding: 4px 0 4px 26px; border-left: 3px solid #009081; margin-left: 12px; }
.fv #steps { padding-top: 8px; } .fv #steps .step { padding: 9px 0 9px 26px; align-items: center; } .fv #steps .badge { margin: 0 14px 0 0; } .fv #steps h2 { display: inline; font-size: 19px; margin: 0; }
.fv .badge { display: inline-block; background: #b8fec9; color: #18753c; font-size: 12px; font-weight: 700; padding: 1px 8px; border-radius: 4px; margin-bottom: 4px; }
.fv h2 { font-size: 24px; margin: 4px 0 6px; } .fv h3 { font-size: 20px; margin: 14px 0 6px; }
.fv ul { margin: 4px 0 10px; padding-left: 22px; } .fv li { margin: 3px 0; }
.fv .btn { display: inline-block; background: #000091; color: #fff; padding: 9px 18px; font-weight: 600; }
.fv .q { font-weight: 700; font-size: 19px; color: #000091; margin: 10px 0 4px; }
.fv .note { background: #eef3ff; padding: 10px 14px; border-left: 4px solid #000091; }
/* consulat.gouv.fr booking */
.rdv { font-family: Marianne, "Segoe UI", Arial, sans-serif; color: #1e1e1e; background: #f3f6fb; min-height: 1100px; font-size: 16px; }
.rdv .hdr { height: 92px; background: #fff; display: flex; align-items: center; padding: 0 30px; gap: 40px; box-shadow: 0 2px 6px rgba(0,0,0,.08); }
.rdv .hdr .gov { font-weight: 800; font-size: 12px; line-height: 1.1; } .rdv .hdr .t { font-size: 19px; font-weight: 600; color: #333; }
.rdv .card { background: #fff; margin: 18px 30px; padding: 20px 26px; line-height: 1.7; }
.rdv .card h2 { margin: 0 0 6px; font-size: 20px; }
.rdv .robot { display: inline-flex; align-items: center; gap: 10px; border: 1px solid #bbb; padding: 10px 16px; margin: 12px 0; background: #fafafa; }
.rdv .robot i { width: 20px; height: 20px; border: 2px solid #555; display: inline-block; }
.rdv .btn { display: inline-block; background: #000091; color: #fff; padding: 10px 20px; font-weight: 600; }
</style>`;

const HDR = `<div class="hdr"><div class="gov">GOUVERNEMENT</div><div class="nm"><b>France-Visas</b><span>Le site officiel des visas pour la France</span></div><div class="r"><span>Questions fréquentes</span><span>Suivre une demande</span></div></div>
  <div class="nav"><span>S'informer</span><span>Ma situation</span><span>Demande de visa</span><span>Actualités</span></div>`;

export const SCENES = {
  fv_steps: {
    url: 'https://france-visas.gouv.fr/la-demarche',
    html: () => `${CSS}<div class="fv">${HDR}<div class="hero"><h1>La démarche d'obtention de visa</h1><p>5 étapes pour réaliser votre demande</p></div><div class="main" id="steps">
      ${[['1', "Je m'informe sur ma situation"], ['2', 'Je complète ma demande en ligne'], ['3', 'Je prends mon rendez-vous'], ['4', 'Je dépose mon dossier lors de mon rendez-vous'], ['5', 'Je suis ma demande et récupère mon visa']]
        .map(([n, t]) => `<div class="step" id="e${n}"><div><span class="badge">ETAPE ${n}</span><h2>${t}</h2></div></div>`).join('')}</div></div>`,
  },
  fv_before: {
    url: 'https://france-visas.gouv.fr/la-demarche',
    html: () => `${CSS}<div class="fv">${HDR}<div class="main"><span class="badge">ETAPE 2</span><h2>Je complète ma demande en ligne</h2>
      <p>Veuillez vous assurer de disposer des éléments suivants :</p>
      <div id="pp"><b>Un document de voyage (original + copie) :</b><ul><li>En bon état</li><li>Délivré depuis moins de 10 ans</li><li>Contenant au moins deux pages vierges</li>
      <li>En cas de long séjour, supérieure d'au moins 3 mois à la date d'expiration du visa sollicité</li></ul></div>
      <p id="photo"><b>Deux photos d'identité récentes au format OACI</b></p>
      <p id="docs"><b>Les justificatifs (originaux + copies) adaptés à votre situation personnelle et au motif de votre voyage</b></p>
      <p id="lang">Attention : les documents rédigés dans des langues autres que le français ou l'anglais pourront vous être demandés traduits en français.</p>
      <span class="btn" id="start">Réaliser une demande de visa</span></div></div>`,
  },
  fv_account: {
    url: 'https://france-visas.gouv.fr/faq',
    html: () => `${CSS}<div class="fv">${HDR}<div class="main"><h2>Questions fréquentes — Gestion du compte</h2>
      <div class="q">Comment créer un compte France-Visas ?</div>
      <p id="a1">Rendez vous à l'espace "Mon compte" ou au démarrage de la demande de visa en ligne puis complétez les champs avec votre nom, prénom et adresse email valide (votre adresse email ne doit pas dépasser les 70 caractères) ainsi que la langue de préférence du portail.</p>
      <p id="a2">Vous recevrez au bout de quelques minutes un premier email contenant un lien d'activation de votre compte France-Visas, puis un second email avec votre mot de passe provisoire à changer lors de votre première connexion.</p>
      <p id="a3">J'avais un compte France-Visas mais je n'arrive plus à m'y connecter : pourquoi ? — Un compte France-Visas est supprimé au bout d'un an s'il est inactif.</p>
      <div class="note" id="scan"><b>Numérisation</b> — L'application France-Visas offre aux étudiants la possibilité de déposer les copies numériques de l'ensemble des pièces justificatives sollicitées, dès la saisie en ligne de leur demande de visa.</div>
      </div></div>`,
  },
  fv_japon: {
    url: 'https://france-visas.gouv.fr/japon',
    html: () => `${CSS}<div class="fv">${HDR}<div class="main"><h2>Japon — Déposer votre dossier à l'Ambassade de France au Japon</h2>
      <p id="j1">Pour tout séjour supérieur à 90 jours, il est nécessaire de déposer une demande de visa de long séjour. Pour les demandes de visa de long séjour, prévoyez un délai de 1 mois entre le dépôt de votre dossier et la date prévue de votre départ.</p>
      <p id="j6">Le dépôt d'une demande est possible à partir de 6 mois avant la date de départ.</p>
      <p id="j2"><b>Dépôt des dossiers</b> — Passeports ordinaires (sur rendez-vous uniquement) : lundi – vendredi 09:00-11:30</p>
      <p id="j3"><b>Prise de rendez-vous</b> — Cette procédure s'effectue uniquement par internet, sans frais pour le demandeur. Le récépissé de confirmation du rendez-vous doit être imprimé afin de le présenter à l'entrée du bureau des visas.</p>
      <span class="btn" id="rdv">Prendre un rendez-vous</span></div></div>`,
  },
  rdv_home: {
    url: 'https://consulat.gouv.fr/ambassade-de-france-a-tokyo/rendez-vous?name=Visa',
    html: () => `${CSS}<div class="rdv"><div class="hdr"><div class="gov">MINISTÈRE<br>DE L'EUROPE<br>ET DES AFFAIRES<br>ÉTRANGÈRES</div><div class="t">Ambassade de France au Japon</div></div>
      <div class="card"><h2>Bienvenue</h2><p>sur le service de prise de rendez-vous auprès des services consulaires français.</p>
      <p>Prise de rendez-vous de groupe · Une demande de rendez-vous unique pour deux services différents · Affichage des places disponibles en temps réel</p>
      <div class="robot" id="robot"><i></i>Je ne suis pas un robot 🤖 *</div><br><span class="btn" id="acc">Accéder aux services</span></div></div>`,
  },
  fv_bring: {
    url: 'https://france-visas.gouv.fr/japon',
    html: () => `${CSS}<div class="fv">${HDR}<div class="main"><h3>Informations pratiques et Contrôles de sécurité</h3>
      <p>Les éléments suivants doivent être réunis avant votre visite au service des visas :</p>
      <ul id="list"><li>Votre confirmation de rendez-vous ;</li><li>Votre passeport en cours de validité avec au moins deux pages vierges ;</li>
      <li>Le formulaire de demande, dûment renseigné, daté et signé, sur lequel vous apposerez une photographie d'identité récente ;</li>
      <li>Les justificatifs figurant sur la liste du visa que vous sollicitez, assemblés dans l'ordre de la liste et cochés sur cette même liste ;</li>
      <li id="copies">Les pièces ci-dessus doivent être fournies en double exemplaire : un premier dossier constitué des originaux, le second constitué de photocopies au format A4.</li>
      <li id="trad">Les documents japonais devront être traduits en français ou en anglais.</li>
      <li id="cash">Le montant en espèces (Yens japonais) des frais de visa. Le service des visas ne rend pas la monnaie.</li></ul>
      <p id="lp"><b>Collecte des passeports</b> — Le passeport vous sera adressé par voie postale, au moyen de l'enveloppe « Letter Pack Plus » que vous aurez remise lors du dépôt de votre demande de visa.</p></div></div>`,
  },
  fv_vlsts: {
    url: 'https://france-visas.gouv.fr/faq',
    html: () => `${CSS}<div class="fv">${HDR}<div class="main"><div class="q">J'ai un visa de long séjour. Quelles démarches devrais-je effectuer à mon arrivée en France ?</div>
      <p id="v1">Si vous êtes titulaire d'un visa de long séjour valant titre de séjour, vous devez valider votre visa dans les 3 mois suivant votre arrivée en France, en vous rendant sur le lien suivant : https://administration-etrangers-en-france.interieur.gouv.fr/.</p>
      <p id="v2">Vous aurez besoin : d'une adresse électronique valide, des informations figurant sur votre visa, de communiquer votre date d'entrée en France, de votre adresse de résidence en France, de votre carte de paiement pour payer en ligne la taxe.</p>
      <p id="v3">Si vous n'avez pas effectué cette démarche dans les 3 mois, vous ne serez plus en séjour régulier sur le territoire français.</p></div></div>`,
  },
};
