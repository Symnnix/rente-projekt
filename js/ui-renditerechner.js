// Oberfläche des Renditerechners. Die Rechnung selbst steckt in renditerechner.js.

import { CONFIG } from './config.js';
import { berechneSparplan, sparrateFuerLuecke, kapitalverlauf } from './renditerechner.js';
import { euro, euroRund, zahl, leseZahl } from './format.js';
import { zeichneLinien } from './liniendiagramm.js';

const formular = document.getElementById('rd-formular');
if (formular) starte();

function starte() {
  const f = (id) => document.getElementById(id);
  const felder = {
    sparrate: f('rd-sparrate'),
    brutto: f('rd-brutto'),
    laufzeit: f('rd-laufzeit'),
    rendite: f('rd-rendite'),
    kosten: f('rd-kosten'),
    inflation: f('rd-inflation'),
    auszahl: f('rd-auszahl'),
  };
  const ausgabe = f('rd-ausgabe');
  const ansage = f('rd-ansage');
  const flaeche = f('rd-diagramm');
  const tabelle = f('rd-tabelle');
  const rueckwaerts = f('rd-rueckwaerts');
  const rueckwaertsText = f('rd-rueckwaerts-text');

  // Werte aus dem Rentenrechner (URL-Parameter)
  const parameter = new URLSearchParams(window.location.search);
  const luecke = Number(parameter.get('luecke'));
  const jahre = Number(parameter.get('jahre'));
  const hatLuecke = Number.isFinite(luecke) && luecke > 0 && luecke < 100000;
  if (Number.isFinite(jahre) && jahre >= 1 && jahre <= 70) {
    felder.laufzeit.value = String(Math.round(jahre));
  }
  rueckwaerts.hidden = !hatLuecke;

  f('rd-modell').addEventListener('click', () => {
    const brutto = leseZahl(felder.brutto);
    const fehler = f('rd-brutto-fehler');
    if (!(brutto > 0)) {
      felder.brutto.setAttribute('aria-invalid', 'true');
      fehler.hidden = false;
      felder.brutto.focus();
      return;
    }
    felder.brutto.setAttribute('aria-invalid', 'false');
    fehler.hidden = true;
    felder.sparrate.value = zahl(brutto * CONFIG.kapitalrenteBeitrag, 2).replace(/\./g, '');
    rechne();
  });

  formular.addEventListener('input', rechne);
  formular.addEventListener('submit', (e) => { e.preventDefault(); rechne(); });

  let letzteReihen = null;
  new ResizeObserver(() => {
    if (letzteReihen) zeichneLinien(flaeche, letzteReihen, beschreibung(letzteReihen));
  }).observe(flaeche);

  rechne();

  function pruefe(feld, wert, min, max) {
    const ok = wert !== null && !Number.isNaN(wert) && wert >= min && wert <= max;
    feld.setAttribute('aria-invalid', ok ? 'false' : 'true');
    const fehler = document.getElementById(feld.id + '-fehler');
    if (fehler) fehler.hidden = ok;
    return ok;
  }

  function rechne() {
    const sparrate = leseZahl(felder.sparrate);
    const laufzeit = leseZahl(felder.laufzeit);
    const rendite = Number(felder.rendite.value);
    const kosten = Number(felder.kosten.value);
    const inflation = leseZahl(felder.inflation);
    const auszahl = leseZahl(felder.auszahl);

    f('rd-rendite-wert').textContent = `${zahl(rendite, 1)} %`;
    f('rd-kosten-wert').textContent = `${zahl(kosten, 1)} %`;

    const gueltig = [
      pruefe(felder.sparrate, sparrate, 0, 100000),
      pruefe(felder.laufzeit, laufzeit, 1, 70),
      pruefe(felder.inflation, inflation, 0, 15),
      pruefe(felder.auszahl, auszahl, 1, 50),
    ].every(Boolean);

    if (!gueltig) {
      ausgabe.innerHTML = '<p class="hinweis hinweis-warnung">Bitte prüfe die rot markierten Felder. Dann erscheint hier dein Ergebnis.</p>';
      return;
    }

    const annahmen = {
      laufzeit: Math.round(laufzeit),
      rendite: rendite / 100,
      kosten: kosten / 100,
      inflation: inflation / 100,
      auszahldauer: auszahl,
    };
    const e = berechneSparplan({ sparrate, ...annahmen });

    ausgabe.innerHTML = `
      <p class="ergebnis-hauptzahl">
        <span class="titel">Zusätzliche Rente pro Monat</span>
        <span class="zahl">${euroRund(e.zusatzrente)}</span>
        <span class="zusatz">in heutiger Kaufkraft, ${zahl(auszahl, 0)} Jahre lang ausgezahlt</span>
      </p>
      <dl class="werte">
        <dt>Eingezahlt</dt><dd>${euro(e.eingezahlt)}</dd>
        <dt>Erträge</dt><dd>${euro(e.ertraege)}</dd>
        <dt class="betont">Endkapital</dt><dd class="betont">${euro(e.endkapital)}</dd>
        <dt>Endkapital in heutiger Kaufkraft</dt><dd>${euro(e.endkapitalHeute)}</dd>
        <dt>Monatliche Zusatzrente</dt><dd>${euro(e.zusatzrente)}</dd>
      </dl>`;

    if (hatLuecke) {
      const noetig = sparrateFuerLuecke({ luecke, ...annahmen });
      rueckwaertsText.innerHTML = `
        <p>Aus dem Rentenrechner: Dir fehlen im Alter ${euro(luecke)} im Monat. Bis zur Rente sind es ${Math.round(jahre)} Jahre.</p>
        <p>Mit den Annahmen unten müsstest du ab jetzt jeden Monat so viel sparen:</p>
        <span class="zahl">${euro(noetig)}</span>
        <p>Rendite ${zahl(rendite, 1)} %, Kosten ${zahl(kosten, 1)} %, Inflation ${zahl(inflation, 1)} %, Auszahlung über ${zahl(auszahl, 0)} Jahre. Ändere die Werte, und die Sparrate rechnet sich neu.</p>`;
    }

    // Diagramm: gleiche Sparrate und Kosten, Rendite 3, 5 und 7 Prozent
    const reihen = CONFIG.vergleichsRenditen.map((p) => ({
      name: `${p} %`,
      klasse: `linie-${p}`,
      werte: kapitalverlauf(sparrate, annahmen.laufzeit, p / 100, annahmen.kosten),
    }));
    letzteReihen = reihen;
    zeichneLinien(flaeche, reihen, beschreibung(reihen));
    tabelle.innerHTML = tabellenHtml(reihen);

    clearTimeout(rechne.timer);
    rechne.timer = setTimeout(() => {
      ansage.textContent = `Endkapital ${euroRund(e.endkapital)}, in heutiger Kaufkraft ${euroRund(e.endkapitalHeute)}. Zusatzrente ${euroRund(e.zusatzrente)} im Monat.`;
    }, 700);
  }
}

function beschreibung(reihen) {
  const jahre = reihen[0].werte.length - 1;
  const enden = reihen.map((r) => `${r.name} Rendite: ${euroRund(r.werte[jahre])}`).join(', ');
  return `Liniendiagramm: Kapital nach ${jahre} Jahren. ${enden}. Die Tabelle darunter enthält alle Werte.`;
}

function tabellenHtml(reihen) {
  const jahre = reihen[0].werte.length - 1;
  const schritt = jahre <= 10 ? 1 : 5;
  const zeilen = [];
  for (let j = schritt; j <= jahre; j += schritt) zeilen.push(j);
  if (zeilen[zeilen.length - 1] !== jahre) zeilen.push(jahre);
  return `
    <table class="datentabelle">
      <caption class="nur-screenreader">Kapital nach Jahren bei 3, 5 und 7 Prozent Rendite</caption>
      <thead><tr><th scope="col">Jahr</th>${reihen.map((r) => `<th scope="col">${r.name}</th>`).join('')}</tr></thead>
      <tbody>${zeilen.map((j) => `<tr><th scope="row">${j}</th>${reihen.map((r) => `<td>${euroRund(r.werte[j])}</td>`).join('')}</tr>`).join('')}</tbody>
    </table>`;
}
