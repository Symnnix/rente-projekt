// Tests für die Rechenfunktionen. Aufruf im Projektordner: node --test
import { test } from 'node:test';
import assert from 'node:assert/strict';

import { CONFIG } from '../js/config.js';
import {
  regelaltersgrenze, berechneRente, zugangsfaktor, entgeltpunkteProJahr,
  mindestlohnMonat, durchschnittMonat,
} from '../js/rentenrechner.js';
import {
  monatszins, endkapital, berechneSparplan, sparrateFuerLuecke, monatsrenteAusKapital, kaufkraftHeute,
} from '../js/renditerechner.js';

const standard = {
  geburtsjahr: 1990,
  einstiegsalter: 22,
  bruttoMonat: 4328.67,
  nettoMonat: null,
  rentenalterMonate: 67 * 12,
  jahreOhneBeitraege: 0,
  kinder: 0,
  rentenniveau: 48,
  zielquote: 80,
  beamter: false,
  aktuellesJahr: 2026,
};

test('Kontrollwert: Standardrente ab 1. Juli 2026 = 45,0 Entgeltpunkte und 1.913,40 Euro', () => {
  const e = berechneRente(standard);
  assert.equal(e.status, 'ok');
  assert.equal(e.entgeltpunkte.toFixed(1), '45.0');
  assert.equal(e.bruttorente.toFixed(2), '1913.40');
  assert.equal(e.beitragsjahre, 45);
  assert.equal(e.zugangsfaktor, 1);
});

test('Regelaltersgrenze für die Jahrgänge 1958, 1960 und 2007', () => {
  assert.deepEqual(regelaltersgrenze(1958), { jahre: 66, monate: 0, inMonaten: 792 });
  assert.deepEqual(regelaltersgrenze(1960), { jahre: 66, monate: 4, inMonaten: 796 });
  assert.deepEqual(regelaltersgrenze(2007), { jahre: 67, monate: 0, inMonaten: 804 });
});

test('Regelaltersgrenze an den Übergängen (1947, 1963, 1964)', () => {
  assert.equal(regelaltersgrenze(1947).inMonaten, 65 * 12 + 1);
  assert.equal(regelaltersgrenze(1963).inMonaten, 66 * 12 + 10);
  assert.equal(regelaltersgrenze(1964).inMonaten, 67 * 12);
});

test('Endkapital: Formel gegen Rechnung Monat für Monat und gegen Wert von Hand', () => {
  // 100 Euro im Monat, 10 Jahre, 5 Prozent Rendite, 0,3 Prozent Kosten
  const r = monatszins(0.05, 0.003);
  assert.ok(Math.abs(r - (Math.pow(1.047, 1 / 12) - 1)) < 1e-15);
  let vonHand = 0;
  for (let m = 0; m < 120; m++) vonHand = vonHand * (1 + r) + 100;
  const formel = endkapital(100, r, 120);
  assert.ok(Math.abs(formel - vonHand) < 1e-6);
  // 1,047^10 = 1,58295; (1,58295 - 1) / 0,0038347 * 100 = rund 15.202 Euro
  assert.equal(formel.toFixed(2), '15201.76');
});

test('Sparrate 0 ergibt kein Kapital und keine Zusatzrente', () => {
  const e = berechneSparplan({ sparrate: 0, laufzeit: 45, rendite: 0.05, kosten: 0.003, inflation: 0.02, auszahldauer: 20 });
  assert.equal(e.endkapital, 0);
  assert.equal(e.eingezahlt, 0);
  assert.equal(e.zusatzrente, 0);
});

test('Rendite 0 (ohne Kosten) ergibt genau die eingezahlte Summe', () => {
  const e = berechneSparplan({ sparrate: 50, laufzeit: 10, rendite: 0, kosten: 0, inflation: 0, auszahldauer: 20 });
  assert.equal(e.endkapital, 50 * 120);
  assert.equal(e.ertraege, 0);
  assert.equal(e.endkapitalHeute, 6000);
});

test('Abschlag bei Rente mit 63 (Jahrgang 2007, 40 Versicherungsjahre): 48 Monate x 0,3 Prozent', () => {
  const zf = zugangsfaktor({ rentenalterMonate: 63 * 12, geburtsjahr: 2007, versicherungsjahre: 40 });
  assert.equal(zf.monateDifferenz, -48);
  assert.ok(Math.abs(zf.faktor - 0.856) < 1e-12);
});

test('Zuschlag bei Rente mit 70: 36 Monate x 0,5 Prozent', () => {
  const zf = zugangsfaktor({ rentenalterMonate: 70 * 12, geburtsjahr: 2007, versicherungsjahre: 50 });
  assert.ok(Math.abs(zf.faktor - 1.18) < 1e-12);
});

test('45 Versicherungsjahre: ab 65 ohne Abschlag (Jahrgang ab 1964)', () => {
  const e = berechneRente({ ...standard, geburtsjahr: 2007, einstiegsalter: 18, rentenalterMonate: 65 * 12 });
  assert.equal(e.beitragsjahre, 47);
  assert.equal(e.ohneAbschlag45, true);
  assert.equal(e.zugangsfaktor, 1);
});

test('Weniger als 35 Jahre und früher als Regelaltersgrenze: Hinweis statt Ergebnis', () => {
  const e = berechneRente({ ...standard, einstiegsalter: 30, rentenalterMonate: 63 * 12 });
  assert.equal(e.status, 'zuwenigJahre');
});

test('Beitragsbemessungsgrenze begrenzt die Entgeltpunkte', () => {
  const ep = entgeltpunkteProJahr(20000);
  assert.ok(Math.abs(ep - CONFIG.beitragsbemessungsgrenzeJahr / CONFIG.durchschnittsentgeltJahr) < 1e-12);
});

test('Beamtinnen und Beamte bekommen kein Ergebnis', () => {
  assert.equal(berechneRente({ ...standard, beamter: true }).status, 'beamter');
});

test('Netto-Schätzung mit 65 Prozent und Abzug für Kranken- und Pflegeversicherung', () => {
  const e = berechneRente(standard);
  assert.equal(e.nettoGeschaetzt, true);
  assert.ok(Math.abs(e.netto - 4328.67 * 0.65) < 1e-9);
  // ohne Kinder: 7,3 + 1,45 + 4,2 = 12,95 Prozent
  assert.ok(Math.abs(e.kvPvSatz - 12.95) < 1e-12);
  assert.ok(Math.abs(e.renteNachKvPv - e.bruttorente * (1 - 0.1295)) < 1e-9);
});

test('Keine Lücke, wenn die Rente über dem Ziel liegt', () => {
  const e = berechneRente({ ...standard, nettoMonat: 1000, zielquote: 60 });
  assert.equal(e.keineLuecke, true);
});

test('Schnellauswahl: Mindestlohn rund 2.531 Euro, Durchschnitt 4.328,67 Euro', () => {
  assert.equal(Math.round(mindestlohnMonat()), 2531);
  assert.equal(durchschnittMonat(), 4328.67);
});

test('Rückwärtsrechnung: die berechnete Sparrate schließt die Lücke wieder genau', () => {
  const annahmen = { laufzeit: 45, rendite: 0.05, kosten: 0.003, inflation: 0.02, auszahldauer: 20 };
  const rate = sparrateFuerLuecke({ luecke: 500, ...annahmen });
  const e = berechneSparplan({ sparrate: rate, ...annahmen });
  assert.ok(Math.abs(e.zusatzrente - 500) < 1e-6);
});

test('Annuität und Kaufkraft: Grenzfälle', () => {
  assert.equal(monatsrenteAusKapital(2400, 20, 0), 10);
  assert.equal(kaufkraftHeute(100, 0, 30), 100);
});
