// Oberfläche des Rentenrechners. Die Rechnung selbst steckt in rentenrechner.js.

import { CONFIG } from './config.js';
import { berechneRente, regelaltersgrenze, mindestlohnMonat, durchschnittMonat } from './rentenrechner.js';
import { euro, euroRund, zahl, alterText, leseZahl } from './format.js';

const formular = document.getElementById('rr-formular');
const ausgabe = document.getElementById('rr-ausgabe');
const ansage = document.getElementById('rr-ansage');
let ansageTimer;

if (formular && ausgabe) starte();

function starte() {
  const f = (id) => document.getElementById(id);
  const felder = {
    geburtsjahr: f('rr-geburtsjahr'),
    einstieg: f('rr-einstieg'),
    brutto: f('rr-brutto'),
    netto: f('rr-netto'),
    rentenalter: f('rr-rentenalter'),
    luecken: f('rr-luecken'),
    kinder: f('rr-kinder'),
    niveauEigen: f('rr-niveau-eigen'),
    zielquote: f('rr-zielquote'),
    beamter: f('rr-beamter'),
  };
  const rentenalterWert = f('rr-rentenalter-wert');
  const niveauEigenWert = f('rr-niveau-eigen-wert');
  const niveauEigenFeld = f('rr-niveau-eigen-feld');
  const zielquoteWert = f('rr-zielquote-wert');
  const ragHinweis = f('rr-rag-hinweis');

  let rentenalterVonHand = false;

  // Schnellauswahl Bruttogehalt
  formular.querySelectorAll('[data-brutto]').forEach((knopf) => {
    knopf.addEventListener('click', () => {
      const wert = knopf.dataset.brutto === 'mindestlohn' ? mindestlohnMonat() : durchschnittMonat();
      felder.brutto.value = zahl(wert, 2).replace(/\./g, '');
      rechne();
    });
  });

  felder.rentenalter.addEventListener('input', () => { rentenalterVonHand = true; });
  felder.geburtsjahr.addEventListener('input', () => {
    const jahr = leseZahl(felder.geburtsjahr);
    if (!rentenalterVonHand && jahr >= 1950 && jahr <= 2015) {
      felder.rentenalter.value = String(regelaltersgrenze(Math.round(jahr)).inMonaten);
    }
  });

  formular.addEventListener('input', rechne);
  formular.addEventListener('change', rechne);
  formular.addEventListener('submit', (e) => { e.preventDefault(); rechne(); });

  // Startwert des Rentenalters: Regelaltersgrenze des Start-Geburtsjahrs
  felder.rentenalter.value = String(regelaltersgrenze(Number(felder.geburtsjahr.value) || 2007).inMonaten);
  rechne();

  function pruefe(feld, wert, min, max, pflicht = true) {
    const fehlerEl = document.getElementById(feld.id + '-fehler');
    let ok = true;
    if (wert === null) ok = !pflicht;
    else if (Number.isNaN(wert) || wert < min || wert > max) ok = false;
    feld.setAttribute('aria-invalid', ok ? 'false' : 'true');
    if (fehlerEl) fehlerEl.hidden = ok;
    return ok;
  }

  function rechne() {
    const geburtsjahr = leseZahl(felder.geburtsjahr);
    const einstieg = leseZahl(felder.einstieg);
    const brutto = leseZahl(felder.brutto);
    const netto = leseZahl(felder.netto);
    const luecken = leseZahl(felder.luecken);
    const kinder = leseZahl(felder.kinder);
    const rentenalterMonate = Number(felder.rentenalter.value);
    const zielquote = Number(felder.zielquote.value);

    const auswahl = formular.querySelector('input[name="rr-niveau"]:checked')?.value ?? '48';
    niveauEigenFeld.hidden = auswahl !== 'eigen';
    const rentenniveau = auswahl === 'eigen' ? Number(felder.niveauEigen.value) : Number(auswahl);

    // Anzeigen neben den Reglern
    rentenalterWert.textContent = alterText(rentenalterMonate);
    niveauEigenWert.textContent = `${zahl(Number(felder.niveauEigen.value), 1)} %`;
    zielquoteWert.textContent = `${zielquote} %`;

    const gueltig = [
      pruefe(felder.geburtsjahr, geburtsjahr, 1950, 2015),
      pruefe(felder.einstieg, einstieg, 14, 50),
      pruefe(felder.brutto, brutto, 0, 100000),
      pruefe(felder.netto, netto, 1, 100000, false),
      pruefe(felder.luecken, luecken, 0, 40),
      pruefe(felder.kinder, kinder, 0, 15),
    ].every(Boolean);

    if (gueltig) {
      const rag = regelaltersgrenze(Math.round(geburtsjahr));
      ragHinweis.textContent = `Deine Regelaltersgrenze: ${alterText(rag.inMonaten)}.`;
    }

    if (!gueltig) {
      ausgabe.innerHTML = `<p class="hinweis hinweis-warnung">Bitte prüfe die rot markierten Felder. Dann erscheint hier dein Ergebnis.</p>`;
      sage('Bitte prüfe die rot markierten Felder.');
      return;
    }

    const e = berechneRente({
      geburtsjahr: Math.round(geburtsjahr),
      einstiegsalter: einstieg,
      bruttoMonat: brutto,
      nettoMonat: netto,
      rentenalterMonate,
      jahreOhneBeitraege: luecken,
      kinder: Math.round(kinder),
      rentenniveau,
      zielquote,
      beamter: felder.beamter.checked,
    });

    ausgabe.innerHTML = zeige(e, { rentenniveau, zielquote });

    if (e.status === 'ok') {
      sage(e.keineLuecke
        ? `Nach dieser Rechnung bleibt keine Lücke. Rente nach Kranken- und Pflegeversicherung: ${euroRund(e.renteNachKvPv)} im Monat.`
        : `Rentenlücke: ${euroRund(e.luecke)} im Monat. Rente nach Kranken- und Pflegeversicherung: ${euroRund(e.renteNachKvPv)}.`);
    } else if (e.status === 'beamter') {
      sage('Für Beamtinnen und Beamte gilt der Rechner nicht.');
    } else {
      sage('Mit diesen Angaben ist eine frühere Rente nicht möglich. Hinweis im Ergebnis beachten.');
    }
  }
}

function sage(text) {
  if (!ansage) return;
  clearTimeout(ansageTimer);
  ansageTimer = setTimeout(() => { ansage.textContent = text; }, 700);
}

function zeige(e, { rentenniveau, zielquote }) {
  if (e.status === 'beamter') {
    return `
      <div class="hinweis hinweis-warnung">
        <p><strong>Dieser Rechner gilt nicht für dich.</strong></p>
        <p>Beamtinnen und Beamte zahlen nicht in die gesetzliche Rentenversicherung ein. Sie bekommen später eine Pension nach eigenen Regeln. Deshalb können wir hier nichts ausrechnen.</p>
      </div>`;
  }

  if (e.status === 'zuwenigJahre' || e.status === 'zufrueh') {
    return `
      <div class="hinweis hinweis-warnung">
        <p><strong>So früh geht es nicht.</strong></p>
        <p>Vor der Regelaltersgrenze kannst du frühestens mit ${CONFIG.fruehesteRenteAlter} in Rente gehen, und nur mit mindestens ${CONFIG.mindestjahreFruehrente} Versicherungsjahren. Mit deinen Angaben kommst du auf ${zahl(e.beitragsjahre, 1)} Jahre.</p>
        <p>Schieb den Regler auf deine Regelaltersgrenze (${alterText(e.regelaltersgrenze.inMonaten)}) oder später.</p>
      </div>`;
  }

  const luecke = Math.max(0, e.luecke);
  const max = Math.max(e.netto, e.renteNachKvPv, 1);
  const anteil = (w) => `${Math.max(0, Math.min(100, (w / max) * 100)).toFixed(1)}%`;

  const hinweise = [];
  if (e.nettoGeschaetzt) {
    hinweise.push(`<div class="hinweis hinweis-warnung"><p>Du hast kein Netto eingegeben. Wir rechnen deshalb mit 65 Prozent vom Brutto (${euro(e.netto)}), und das ist <strong>nur eine grobe Schätzung</strong>. Trag dein echtes Netto ein, dann wird die Lücke genauer.</p></div>`);
  }
  if (e.ohneAbschlag45) {
    hinweise.push(`<div class="hinweis"><p>Du hast mindestens ${CONFIG.jahreBesondersLangjaehrig} Versicherungsjahre. Nach geltendem Recht gehst du deshalb ab 65 ohne Abschlag in Rente.</p><p>Die Alterssicherungskommission der Bundesregierung hat empfohlen, diese Regel abzuschaffen. Im Gesetzentwurf des Arbeitsministeriums vom 27. November 2026 bleibt sie erhalten. Ab 2029 sollen dann aber nur noch Zeiten aus Arbeit, Pflege und Kindererziehung zählen.</p></div>`);
  } else if (e.monateDifferenz < 0) {
    const abschlag = -e.monateDifferenz * CONFIG.abschlagProMonat * 100;
    hinweise.push(`<div class="hinweis"><p>Du gehst ${-e.monateDifferenz} Monate vor deiner Regelaltersgrenze in Rente. Pro Monat werden 0,3 Prozent abgezogen, insgesamt also ${zahl(abschlag, 1)} Prozent, und zwar für die ganze Rentenzeit.</p></div>`);
  } else if (e.monateDifferenz > 0) {
    const zuschlag = e.monateDifferenz * CONFIG.zuschlagProMonat * 100;
    hinweise.push(`<div class="hinweis"><p>Du arbeitest ${e.monateDifferenz} Monate länger als bis zur Regelaltersgrenze. Pro Monat gibt es 0,5 Prozent mehr Rente, insgesamt ${zahl(zuschlag, 1)} Prozent.</p></div>`);
  }
  hinweise.push(`<div class="hinweis"><p>Steuern sind nicht eingerechnet. Renten, die ${CONFIG.vollsteuerpflichtigAb} oder später beginnen, sind voll steuerpflichtig.${e.vollSteuerpflichtig ? ' Das betrifft deinen Rentenbeginn.' : ''}</p></div>`);

  const sparLink = e.keineLuecke
    ? `<a class="knopf knopf-hell" href="reformvorschlaege.html#renditerechner">Zum Renditerechner</a>`
    : `<a class="knopf knopf-gross" href="reformvorschlaege.html?luecke=${luecke.toFixed(2)}&amp;jahre=${Math.max(1, e.jahreBisRente)}#renditerechner">Wie viel müsste ich sparen, um die Lücke zu schließen?</a>`;

  return `
    <p class="ergebnis-hauptzahl">
      <span class="titel">${e.keineLuecke ? 'Deine Rentenlücke' : 'Deine Rentenlücke pro Monat'}</span>
      <span class="zahl">${e.keineLuecke ? 'Keine Lücke' : euroRund(luecke)}</span>
      <span class="zusatz">${e.keineLuecke
        ? 'Nach dieser Rechnung bleibt keine Lücke. Deine Rente liegt über deinem Ziel.'
        : `So viel fehlt dir im Monat bis zu deinem Ziel von ${zielquote} Prozent deines heutigen Nettos.`}</span>
    </p>
    <dl class="werte">
      <dt>Regelaltersgrenze</dt><dd>${alterText(e.regelaltersgrenze.inMonaten)}</dd>
      <dt>Rentenbeginn</dt><dd>etwa ${e.rentenbeginnJahr}</dd>
      <dt>Beitragsjahre</dt><dd>${zahl(e.beitragsjahre, e.beitragsjahre % 1 ? 1 : 0)}</dd>
      <dt>Entgeltpunkte</dt><dd>${zahl(e.entgeltpunkte, 2)}</dd>
      <dt>Bruttorente</dt><dd>${euro(e.bruttorente)}</dd>
      <dt>Rente nach Kranken- und Pflegeversicherung</dt><dd>${euro(e.renteNachKvPv)}</dd>
      <dt>Ziel (${zielquote} % von ${euro(e.netto)} netto)</dt><dd>${euro(e.ziel)}</dd>
      <dt class="betont">Lücke</dt><dd class="betont">${e.keineLuecke ? 'keine' : euro(luecke)}</dd>
    </dl>

    <figure class="ergebnis-balken">
      <figcaption>Netto heute, Rente und Lücke im Vergleich</figcaption>
      <div class="eb-zeile">
        <div class="eb-kopf"><span>Netto heute</span><strong>${euroRund(e.netto)}</strong></div>
        <div class="eb-spur" aria-hidden="true"><div class="eb-balken eb-netto" style="--anteil:${anteil(e.netto)}"></div></div>
      </div>
      <div class="eb-zeile">
        <div class="eb-kopf"><span>Rente nach Kranken- und Pflegeversicherung</span><strong>${euroRund(e.renteNachKvPv)}</strong></div>
        <div class="eb-spur" aria-hidden="true"><div class="eb-balken eb-rente" style="--anteil:${anteil(e.renteNachKvPv)}"></div></div>
      </div>
      <div class="eb-zeile">
        <div class="eb-kopf"><span>Lücke zum Ziel</span><strong>${e.keineLuecke ? 'keine' : euroRund(luecke)}</strong></div>
        <div class="eb-spur" aria-hidden="true"><div class="eb-balken eb-luecke" style="--anteil:${anteil(luecke)}"></div></div>
      </div>
    </figure>

    ${hinweise.join('')}

    <div class="ergebnis-aktion">${sparLink}</div>

    <div class="annahmen">
      <p>Wir nehmen an, dass dein Gehalt genauso schnell wächst wie die Durchschnittslöhne. Deshalb rechnen wir alles mit heutigen Werten und in heutiger Kaufkraft.</p>
      <p>Gerechnet mit: aktueller Rentenwert ${euro(CONFIG.aktuellerRentenwert)} (bis 30. Juni 2027), Durchschnittsentgelt ${euroRund(CONFIG.durchschnittsentgeltJahr)} und Beitragsbemessungsgrenze ${euroRund(CONFIG.beitragsbemessungsgrenzeJahr)} im Jahr (Werte 2026), Rentenniveau ${zahl(rentenniveau, 1)} Prozent. Abzug für Kranken- und Pflegeversicherung: ${zahl(e.kvPvSatz, 2)} Prozent.</p>
      <p>Vereinfacht: Versicherungsjahre sind hier deine Beitragsjahre, und jedes Kind bringt 3 Entgeltpunkte.</p>
    </div>`;
}
