// Reine Rechenfunktionen für den Renditerechner. Kein Zugriff auf die Seite (DOM).
// Prozentwerte werden als Dezimalzahl übergeben (5 Prozent = 0.05).

import { CONFIG } from './config.js';

/** Monatszins aus Jahresrendite und jährlichen Kosten: (1 + Rendite - Kosten)^(1/12) - 1. */
export function monatszins(rendite, kosten) {
  return Math.pow(1 + rendite - kosten, 1 / 12) - 1;
}

/** Endkapital eines monatlichen Sparplans (Einzahlung am Monatsende). Bei r = 0 einfach Sparrate x n. */
export function endkapital(sparrate, r, monate) {
  if (monate <= 0) return 0;
  if (Math.abs(r) < 1e-12) return sparrate * monate;
  return sparrate * (Math.pow(1 + r, monate) - 1) / r;
}

/** Wert in heutiger Kaufkraft. */
export function kaufkraftHeute(betrag, inflation, jahre) {
  return betrag / Math.pow(1 + inflation, jahre);
}

/** Monatliche Auszahlung (Annuität) aus einem Kapital über eine Anzahl Jahre bei einem realen Jahreszins. */
export function monatsrenteAusKapital(kapital, auszahlJahre, realzinsJahr) {
  const m = Math.round(auszahlJahre * 12);
  if (m <= 0) return 0;
  const q = Math.pow(1 + realzinsJahr, 1 / 12) - 1;
  if (Math.abs(q) < 1e-12) return kapital / m;
  return kapital * q / (1 - Math.pow(1 + q, -m));
}

/** Kapital, das nötig ist, um eine bestimmte Monatsrente über die Auszahldauer zu zahlen (Umkehrung der Annuität). */
export function kapitalFuerMonatsrente(rente, auszahlJahre, realzinsJahr) {
  const m = Math.round(auszahlJahre * 12);
  if (m <= 0) return 0;
  const q = Math.pow(1 + realzinsJahr, 1 / 12) - 1;
  if (Math.abs(q) < 1e-12) return rente * m;
  return rente * (1 - Math.pow(1 + q, -m)) / q;
}

/**
 * Kompletter Renditerechner.
 * @param {object} e
 * @param {number} e.sparrate      Euro pro Monat
 * @param {number} e.laufzeit      Jahre
 * @param {number} e.rendite       z. B. 0.05
 * @param {number} e.kosten        z. B. 0.003
 * @param {number} e.inflation     z. B. 0.02
 * @param {number} e.auszahldauer  Jahre
 */
export function berechneSparplan(e, cfg = CONFIG) {
  const n = Math.round(e.laufzeit * 12);
  const r = monatszins(e.rendite, e.kosten);
  const kapital = endkapital(e.sparrate, r, n);
  const eingezahlt = e.sparrate * n;
  const real = kaufkraftHeute(kapital, e.inflation, e.laufzeit);
  const zusatzrente = monatsrenteAusKapital(real, e.auszahldauer, cfg.realzinsAuszahlung);
  return {
    monatszins: r,
    monate: n,
    eingezahlt,
    ertraege: kapital - eingezahlt,
    endkapital: kapital,
    endkapitalHeute: real,
    zusatzrente,
  };
}

/**
 * Rückwärtsrechnung: Welche monatliche Sparrate schließt eine Rentenlücke (in heutiger Kaufkraft)?
 * Gleiche Annahmen wie berechneSparplan.
 */
export function sparrateFuerLuecke({ luecke, laufzeit, rendite, kosten, inflation, auszahldauer }, cfg = CONFIG) {
  if (!(luecke > 0)) return 0;
  const n = Math.round(laufzeit * 12);
  if (n <= 0) return Infinity;
  const kapitalHeute = kapitalFuerMonatsrente(luecke, auszahldauer, cfg.realzinsAuszahlung);
  const kapitalNominal = kapitalHeute * Math.pow(1 + inflation, laufzeit);
  const r = monatszins(rendite, kosten);
  const proEuro = endkapital(1, r, n);
  return kapitalNominal / proEuro;
}

/** Kapitalverlauf Jahr für Jahr (Index 0 = Start) für das Liniendiagramm. */
export function kapitalverlauf(sparrate, laufzeit, rendite, kosten) {
  const r = monatszins(rendite, kosten);
  const werte = [];
  for (let j = 0; j <= laufzeit; j++) werte.push(endkapital(sparrate, r, j * 12));
  return werte;
}
