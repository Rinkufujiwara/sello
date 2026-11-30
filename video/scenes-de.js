// Redrawn screens for the Germany (Berlin) video, built from what the official pages show (checked 2026-11-29):
//   service.berlin.de/dienstleistung/120686/  — Wohnsitz anmelden (registering the address), with the location list
//   service.berlin.de/terminvereinbarung/hinweise/ — the official booking FAQ (blue = free, red = full, white = not yet open)
//   service.berlin.de/dienstleistung/305244/  — Aufenthaltserlaubnis zum Studium beantragen
//   liste-antraege-bc01.bda.service.berlin.de/…/LEA/Aufenthaltserlaubnis_Studium — the online application (start page, step list)
// The booking calendar was under maintenance when checked, so it is drawn from the FAQ's description, not copied.
// Text is kept as on the pages; the Berlin logo and the bear are left out. Ids are cursor targets for de-berlin.json.

const CSS = `<style>
.sb { font-family: Arial, sans-serif; color: #000; background: #fff; min-height: 1200px; font-size: 16px; line-height: 1.5; }
.sb .top { height: 62px; display: flex; align-items: center; padding: 0 28px; border-bottom: 1px solid #e3e3e3; font-weight: 700; font-size: 17px; }
.sb .crumb { font-size: 13px; color: #555; padding: 10px 28px; background: #f3f3f3; }
.sb .main { padding: 18px 28px 0; max-width: 1060px; }
.sb h1 { font-size: 27px; margin: 6px 0 14px; }
.sb h2 { font-size: 22px; margin: 22px 0 10px; padding-left: 12px; border-left: 7px solid #ff4f4f; }
.sb p { margin: 0 0 10px; } .sb ol, .sb ul { margin: 0 0 12px; padding-left: 24px; } .sb li { margin: 4px 0; }
.sb .note { background: #fdf6e3; padding: 10px 14px; }
.sb .loc { border: 1px solid #ddd; margin-top: 4px; }
.sb .loc div { display: flex; align-items: center; gap: 10px; padding: 9px 12px; background: #f6f6f6; border-top: 1px solid #fff; }
.sb .loc div.grp { background: #e2e2e2; font-weight: 700; }
.sb .cb { width: 16px; height: 16px; border: 1.5px solid #666; border-radius: 2px; background: #fff; flex: none; display: inline-block; }
.sb .on .cb, .sb .cb.on { background: #165be0; border-color: #165be0; box-shadow: inset 0 0 0 3px #fff; }
.sb .book { display: inline-block; margin-top: 14px; padding: 10px 16px; border: 1.5px solid #000; font-weight: 700; }
.sb .online { position: absolute; left: 0; right: 0; top: 498px; height: 64px; background: #0b1f3f; display: flex; align-items: center; justify-content: center; }
.sb .online span { border: 1px solid #fff; color: #fff; font-weight: 700; padding: 10px 260px; }
.sb .cal { display: grid; grid-template-columns: repeat(7, 74px); gap: 6px; margin-top: 10px; }
.sb .cal b { text-align: center; font-size: 14px; color: #333; }
.sb .cal i { height: 50px; display: grid; place-items: center; font-style: normal; border: 1px solid #ccc; background: #fff; color: #888; }
.sb .cal i.free { background: #165be0; color: #fff; border-color: #165be0; font-weight: 700; }
.sb .cal i.full { background: #d93a3a; color: #fff; border-color: #d93a3a; }
.sb .cal i.past { background: #eee; color: #bbb; }
.sb .month { display: flex; align-items: center; gap: 22px; font-weight: 700; font-size: 20px; margin-top: 6px; }
.sb .month span { color: #165be0; }
.sb .key { display: flex; gap: 22px; margin-top: 14px; font-size: 14px; } .sb .key i { display: inline-block; width: 16px; height: 16px; margin-right: 6px; vertical-align: -3px; border: 1px solid #ccc; }
/* the LEA online application (intelliForm) */
.lea { font-family: Arial, sans-serif; color: #000; background: #fff; min-height: 900px; font-size: 14px; }
.lea .top { height: 92px; border-bottom: 1px solid #e3e3e3; padding: 18px 28px; box-sizing: border-box; font-size: 19px; line-height: 1.2; }
.lea .top b { display: block; }
.lea .wrap { display: flex; gap: 40px; padding: 26px 28px; }
.lea .form { flex: 1; }
.lea h1 { color: #b5121b; font-size: 22px; font-weight: 700; margin: 8px 0 22px; }
.lea h2 { color: #b5121b; font-size: 17px; margin: 0 0 10px; }
.lea p { margin: 0 0 9px; line-height: 1.5; }
.lea .btns { display: flex; justify-content: space-between; margin-top: 26px; }
.lea .btn { padding: 9px 18px; border: 1px solid #ccc; color: #1c2a5a; } .lea .btn.go { background: #1c2a5a; color: #fff; border-color: #1c2a5a; font-weight: 700; }
.lea .steps { width: 300px; border-left: 1px solid #ddd; }
.lea .steps div { display: flex; justify-content: space-between; align-items: center; padding: 14px 16px; border-bottom: 1px solid #eee; font-size: 13px; }
.lea .steps div i { width: 15px; height: 15px; border: 1.5px solid #333; border-radius: 50%; }
.lea .steps div.cur { font-weight: 700; } .lea .steps div.cur i { background: #000; }
</style>`;

const TOP = '<div class="top">ServicePortal Berlin</div>';
const loc = (rows) => `<div class="loc">${rows.map(([t, grp, id], k) => `<div class="${grp ? 'grp' : ''}"${id ? ` id="${id}"` : ''}><span class="cb" id="cb${k}"></span>${t}</div>`).join('')}</div>`;

// a month as in the FAQ: blue = free, red = booked out, white = not opened yet (illustrative days)
function month() {
  const days = []; const lead = 3;   // the 1st falls on a Thursday
  for (let k = 0; k < lead; k++) days.push('<i class="past"></i>');
  const free = new Set([12, 13, 19, 26, 27]), full = new Set([5, 6, 7, 8, 14, 15, 20, 21, 22]);   // weekends stay plain: the Bürgerämter are closed
  for (let d = 1; d <= 31; d++) {
    const cls = d < 4 ? 'past' : free.has(d) ? 'free' : full.has(d) ? 'full' : '';
    days.push(`<i class="${cls}"${d === 12 ? ' id="free1"' : ''}>${d}</i>`);
  }
  return `<div class="cal">${['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So'].map(x => `<b>${x}</b>`).join('')}${days.join('')}</div>`;
}

export const SCENES = {
  sb_anmelden: {
    url: 'https://service.berlin.de/dienstleistung/120686/',
    html: () => `${CSS}<div class="sb">${TOP}<div class="crumb">ServicePortal Berlin › Dienstleistungen › Meldewesen und Ordnung</div><div class="main">
      <h1 id="h">Wohnsitz - Alleinige Wohnung oder Hauptwohnung anmelden</h1>
      <p id="frist">Wenn Sie eine Wohnung als alleinige Wohnung oder Hauptwohnung in Berlin bezogen haben, müssen Sie sich <b>innerhalb von 14 Tagen nach Ihrem Einzug</b> anmelden.</p>
      <h2>Verfahrensablauf</h2>
      <p>Sie können die Anmeldung online erledigen oder vor Ort im Bürgeramt.</p>
      <p id="eid"><b>Online-Anmeldung</b> — Sie benötigen ein BundID-Konto sowie einen Personalausweis oder eine Unionsbürgerkarte (eID-Karte), jeweils mit aktivierter Online-Ausweisfunktion (eID), und Ihre PIN.</p>
      <div id="vorort"><p><b>Anmeldung vor Ort im Bürgeramt</b></p>
      <ol><li>Vereinbaren Sie einen Termin im Bürgeramt und erscheinen Sie persönlich oder in Vertretung.</li>
      <li>Bringen Sie zum Termin das ausgefüllte Anmelde-Formular mit und die erforderlichen Unterlagen.</li>
      <li>Nach Prüfung der Unterlagen erhalten Sie sofort die Meldebestätigung.</li></ol></div>
      </div></div>`,
  },
  sb_standorte: {
    url: 'https://service.berlin.de/dienstleistung/120686/',
    html: () => `${CSS}<div class="sb">${TOP}<div class="main">
      <h2>Für Sie zuständig</h2>
      <p>Bitte wählen Sie für eine Terminvereinbarung einen Standort aus</p>
      <div style="display:flex;align-items:center;gap:10px;margin:6px 0" id="alle"><span class="cb" id="alle_cb"></span>Alle Standorte auswählen</div>
      ${loc([['Bezirksamt Charlottenburg-Wilmersdorf', 1], ['Bürgeramt Heerstraße'], ['Bürgeramt Hohenzollerndamm'], ['Bürgeramt Wilmersdorfer Straße'],
        ['Bezirksamt Friedrichshain-Kreuzberg', 1], ['Bürgeramt Biesdorf - Center - Vorzugstermine', 0, 'vorzug']])}
      <span class="book" id="book">An diesem Standort einen Termin buchen →</span>
      </div></div>`,
  },
  sb_kalender: {
    url: 'https://service.berlin.de/terminvereinbarung/termin/all/120686/',
    html: () => `${CSS}<div class="sb">${TOP}<div class="crumb">ServicePortal Berlin › Terminvereinbarung</div><div class="main">
      <h1 style="font-size:23px">Terminvereinbarung — Wohnsitz anmelden</h1>
      <div class="month"><span>‹</span><span style="color:#000">Kalendermonat</span><span id="next">›</span></div>
      <div id="cal">${month()}</div>
      <div class="key" id="key"><span><i style="background:#165be0;border-color:#165be0"></i>frei</span><span><i style="background:#d93a3a;border-color:#d93a3a"></i>ausgebucht</span><span><i></i>noch nicht freigegeben</span></div>
      </div></div>`,
  },
  sb_unterlagen: {
    url: 'https://service.berlin.de/dienstleistung/120686/',
    html: () => `${CSS}<div class="sb">${TOP}<div class="main">
      <h2>Erforderliche Unterlagen</h2>
      <p id="u1"><b>Anmeldung der alleinigen Wohnung oder der Hauptwohnung</b><br>Stellen Sie den Antrag online oder mit ausgefülltem Anmelde-Formular vor Ort im Bürgeramt.</p>
      <p id="u2"><b>Identitätsnachweis</b><br>Für die Anmeldung vor Ort: … Nationalpass oder Passersatzpapiere oder Reisepass ggf. zusammen mit dem eAT, für ausländische Staatsangehörige.</p>
      <p id="u3"><b>Wohnungsgeberbestätigung (Einzugsbestätigung des Wohnungsgebers/Vermietenden)</b><br>Die Vorlage eines Mietvertrages ersetzt nicht die Wohnungsgeberbestätigung.</p>
      <h2>Gebühren</h2><p id="u4">keine</p>
      </div></div>`,
  },
  sb_studium: {
    url: 'https://service.berlin.de/dienstleistung/305244/',
    html: () => `${CSS}<div class="sb" style="position:relative">${TOP}<div class="crumb">ServicePortal Berlin › Dienstleistungen › Migration und Integration</div><div class="main">
      <h1>Aufenthaltserlaubnis zum Studium beantragen</h1>
      <h2>Verfahrensablauf</h2>
      <ol id="ablauf"><li id="a1">Stellen Sie den Online-Antrag „Aufenthaltserlaubnis zu Sprach- und Studienzwecken“</li>
      <li id="a2">Nachdem Sie den Online-Antrag gestellt haben, wird das LEA den Antrag prüfen und sich schnellstmöglich bei Ihnen melden.</li>
      <li id="a3">Wenn Ihr Antrag positiv geprüft wurde, erhalten Sie einen Termin zur Vorsprache.</li></ol>
      </div><div class="online"><span id="online">Jetzt online erledigen →</span></div></div>`,
  },
  sb_voraus: {
    url: 'https://service.berlin.de/dienstleistung/305244/',
    html: () => `${CSS}<div class="sb">${TOP}<div class="main">
      <h2>Voraussetzungen</h2>
      <p id="v1"><b>Studienplatz</b> — Immatrikulation oder bedingte Zulassung zum Studium</p>
      <p id="v2"><b>Gesicherter Lebensunterhalt</b> — monatlich 992,00 Euro (aktueller Wert für das Jahr 2026)</p>
      <p id="v3"><b>Ausreichende Krankenversicherung</b> — in Deutschland krankenversichert; eine ausländische Krankenversicherung genügt grundsätzlich nicht</p>
      <p id="v4"><b>Hauptwohnsitz in Berlin</b> — ein Zweit-Wohnsitz in Berlin reicht nicht aus</p>
      <p id="v5"><b>Aktuelle E-Mail-Adresse</b> — bitte kontrollieren Sie regelmäßig auch Ihren Spam-Ordner</p>
      </div></div>`,
  },
  lea_start: {
    url: 'https://liste-antraege-bc01.bda.service.berlin.de/intelliform/forms/default/bda/LEA/Aufenthaltserlaubnis_Studium/index',
    html: () => `${CSS}<div class="lea"><div class="top">ServicePortal<b>Berlin</b></div><div class="wrap"><div class="form">
      <h1>Aufenthaltserlaubnis zu Sprach- und Studienzwecken</h1>
      <h2>Start</h2>
      <p>Klicken Sie auf → Starten, um das Formular Schritt für Schritt online auszufüllen.</p>
      <p>Sie können Ihr Anliegen anschließend online einreichen.</p>
      <p id="pay">Beim Einreichen ist eine Online-Bezahlung erforderlich.</p>
      <p id="pdf">Sie erhalten ein fertig ausgefülltes Dokument als PDF-Dokument für Ihre Unterlagen.</p>
      <div class="btns"><span class="btn">Abbrechen</span><span class="btn go" id="start">→ Starten</span></div>
      </div></div></div>`,
  },
  lea_steps: {
    url: 'https://liste-antraege-bc01.bda.service.berlin.de/intelliform/assistants/…/LEA/aufenthaltserlaubnis_studium/dialog',
    html: () => `${CSS}<div class="lea"><div class="top">ServicePortal<b>Berlin</b></div><div class="wrap"><div class="form">
      <h1>Aufenthaltserlaubnis zu Sprach- und Studienzwecken</h1>
      <h2>Datenschutz</h2><p>* Pflichtfelder</p>
      <p>Bitte beachten Sie die Datenschutzerklärung.</p>
      <div class="btns"><span class="btn">Zurück</span><span class="btn go">Weiter</span></div>
      </div><div class="steps" id="steps">${['Datenschutz', 'Bezugsperson', 'Persönliche Angaben', 'Angaben zum Partner', 'Angaben zu Kindern', 'Weitere Angaben', 'Abschliessende Erklärungen', 'Gebühren', 'Wichtige Hinweise']
        .map((s, k) => `<div class="${k === 0 ? 'cur' : ''}"${s === 'Gebühren' ? ' id="st_fee"' : ''}>${s}<i></i></div>`).join('')}</div></div></div>`,
  },
  sb_gebuehren: {
    url: 'https://service.berlin.de/dienstleistung/305244/',
    html: () => `${CSS}<div class="sb">${TOP}<div class="main">
      <h2>Gebühren</h2>
      <p id="g0">Die Gebühr muss vor dem Absenden des Online-Antrags bezahlt werden (Kreditkarte, PayPal).</p>
      <ul><li id="g1">56,00 Euro: bei erstmaliger Ausstellung der Aufenthaltserlaubnis als Etikett</li>
      <li id="g2">100,00 Euro: bei erstmaliger Ausstellung der Aufenthaltserlaubnis als elektronischer Aufenthaltstitel</li></ul>
      <h2>Durchschnittliche Bearbeitungszeit</h2>
      <p id="g3">Bei Ausstellung als elektronischer Aufenthaltstitel (eAT) dauert es 4 bis 6 Wochen, bis dieser abgeholt werden kann.</p>
      <h2>Verfahrensablauf</h2>
      <p id="g4">Folgende Dateiformate sind zugelassen: PDF, JPG, JPEG, und PNG. Die Gesamtgröße Ihrer Dateien darf 100 MB nicht überschreiten. Eine einzelne Datei darf maximal 7 MB groß sein.</p>
      </div></div>`,
  },
  sb_41: {
    url: 'https://service.berlin.de/dienstleistung/305244/',
    html: () => `${CSS}<div class="sb">${TOP}<div class="main">
      <h2>Verfahrensablauf</h2>
      <p id="p41">Für Angehörige der nach § 41 Aufenthaltsverordnung begünstigten Staaten gilt: Sie sind vor weniger als 91 Tagen eingereist und beantragen nun erstmals eine Aufenthaltserlaubnis? Dann gilt Ihr Aufenthalt in Deutschland bis zur Entscheidung über Ihren Antrag als erlaubt. Sie können dadurch bereits das Studium oder die studienvorbereitenden Maßnahmen beginnen. <span id="work">Die Aufnahme einer Erwerbstätigkeit ist jedoch noch nicht gestattet.</span></p>
      <p id="save">Bitte speichern Sie sich die Bestätigung Ihres Antrages deshalb unbedingt ab und drucken es zudem auch nach Möglichkeit aus.</p>
      </div></div>`,
  },
};
