// Reine Rechenfunktionen für den Rentenrechner. Kein Zugriff auf die Seite (DOM).
// Alle Beträge in heutiger Kaufkraft, alle Rechengrößen aus config.js.

import { CONFIG } from './config.js';

/**
 * Regelaltersgrenze nach § 235 SGB VI.
 * @param {number} geburtsjahr
 * @returns {{jahre: number, monate: number, inMonaten: number}}
 */
export function regelaltersgrenze(geburtsjahr) {
  let monate;
  if (geburtsjahr >= 1964) {
    monate = 67 * 12;
  } else if (geburtsjahr >= 1959) {
    monate = 66 * 12 + 2 * (geburtsjahr - 1958);
  } else if (geburtsjahr >= 1947) {
    monate = 65 * 12 + (geburtsjahr - 1946);
  } else {
    monate = 65 * 12;
  }
  return { jahre: Math.floor(monate / 12), monate: monate % 12, inMonaten: monate };
}

/**
 * Altersgrenze für die abschlagsfreie Rente nach 45 Jahren (§ 38, § 236b SGB VI), in Monaten.
 * Ab Jahrgang 1964: 65 Jahre. Jahrgänge 1953 bis 1963: 63 Jahre plus 2 Monate je Jahrgang nach 1952.
 */
export function altersgrenzeBesondersLangjaehrig(geburtsjahr) {
  if (geburtsjahr >= 1964) return 65 * 12;
  if (geburtsjahr >= 1953) return 63 * 12 + 2 * (geburtsjahr - 1952);
  return 63 * 12;
}

/** Beitragsjahre = Rentenalter - Einstiegsalter - Jahre ohne Beiträge, nie unter 0. */
export function beitragsjahre(rentenalterMonate, einstiegsalter, jahreOhneBeitraege) {
  return Math.max(0, rentenalterMonate / 12 - einstiegsalter - jahreOhneBeitraege);
}

/** Entgeltpunkte pro Jahr: Jahresbrutto (höchstens bis zur Beitragsbemessungsgrenze) geteilt durch das Durchschnittsentgelt. */
export function entgeltpunkteProJahr(bruttoMonat, cfg = CONFIG) {
  const jahresbrutto = Math.min(Math.max(0, bruttoMonat) * 12, cfg.beitragsbemessungsgrenzeJahr);
  return jahresbrutto / cfg.durchschnittsentgeltJahr;
}

/**
 * Zugangsfaktor nach § 77 SGB VI (vereinfacht).
 * @returns {{faktor: number, monateDifferenz: number, ohneAbschlag45: boolean}}
 */
export function zugangsfaktor({ rentenalterMonate, geburtsjahr, versicherungsjahre }, cfg = CONFIG) {
  const rag = regelaltersgrenze(geburtsjahr).inMonaten;
  const diff = rentenalterMonate - rag;
  if (diff >= 0) {
    return { faktor: 1 + diff * cfg.zuschlagProMonat, monateDifferenz: diff, ohneAbschlag45: false };
  }
  const grenze45 = altersgrenzeBesondersLangjaehrig(geburtsjahr);
  if (versicherungsjahre >= cfg.jahreBesondersLangjaehrig && rentenalterMonate >= grenze45) {
    return { faktor: 1, monateDifferenz: diff, ohneAbschlag45: true };
  }
  return { faktor: 1 + diff * cfg.abschlagProMonat, monateDifferenz: diff, ohneAbschlag45: false };
}

/** Bruttorente pro Monat. */
export function bruttorente(entgeltpunkte, faktor, rentenniveau, cfg = CONFIG) {
  return entgeltpunkte * faktor * cfg.aktuellerRentenwert * (rentenniveau / cfg.rentenniveauHaltelinie);
}

/** Beitragssatz, den Rentner selbst für Kranken- und Pflegeversicherung zahlen (in Prozent). */
export function kvPvSatz(kinder, cfg = CONFIG) {
  const kv = cfg.kvHalberBeitrag + cfg.kvZusatzbeitrag / 2;
  const pv = kinder > 0 ? cfg.pvMitKindern : cfg.pvOhneKinder;
  return kv + pv;
}

/**
 * Kompletter Rentenrechner.
 * @param {object} e Eingaben
 * @param {number} e.geburtsjahr
 * @param {number} e.einstiegsalter
 * @param {number} e.bruttoMonat
 * @param {number|null} e.nettoMonat  leer = null, dann Schätzung
 * @param {number} e.rentenalterMonate
 * @param {number} e.jahreOhneBeitraege
 * @param {number} e.kinder
 * @param {number} e.rentenniveau  in Prozent
 * @param {number} e.zielquote     in Prozent
 * @param {boolean} e.beamter
 * @param {number} [e.aktuellesJahr]
 */
export function berechneRente(e, cfg = CONFIG) {
  if (e.beamter) return { status: 'beamter' };

  const rag = regelaltersgrenze(e.geburtsjahr);
  const jahre = beitragsjahre(e.rentenalterMonate, e.einstiegsalter, e.jahreOhneBeitraege);
  // Vereinfachung: Versicherungsjahre = Beitragsjahre
  const versicherungsjahre = jahre;

  const rentenbeginnJahr = e.geburtsjahr + Math.floor(e.rentenalterMonate / 12);
  const basis = { regelaltersgrenze: rag, rentenbeginnJahr, beitragsjahre: jahre };

  if (e.rentenalterMonate < cfg.fruehesteRenteAlter * 12) {
    return { status: 'zufrueh', ...basis };
  }
  if (e.rentenalterMonate < rag.inMonaten && versicherungsjahre < cfg.mindestjahreFruehrente) {
    return { status: 'zuwenigJahre', ...basis };
  }

  const epJahr = entgeltpunkteProJahr(e.bruttoMonat, cfg);
  const entgeltpunkte = epJahr * jahre + cfg.entgeltpunkteProKind * Math.max(0, e.kinder);
  const zf = zugangsfaktor({ rentenalterMonate: e.rentenalterMonate, geburtsjahr: e.geburtsjahr, versicherungsjahre }, cfg);
  const brutto = bruttorente(entgeltpunkte, zf.faktor, e.rentenniveau, cfg);
  const satz = kvPvSatz(e.kinder, cfg);
  const nachKvPv = brutto * (1 - satz / 100);

  const nettoGeschaetzt = e.nettoMonat == null || !(e.nettoMonat > 0);
  const netto = nettoGeschaetzt ? e.bruttoMonat * cfg.nettoSchaetzQuote : e.nettoMonat;
  const ziel = (e.zielquote / 100) * netto;
  const luecke = ziel - nachKvPv;

  const aktuellesJahr = e.aktuellesJahr ?? new Date().getFullYear();

  return {
    status: 'ok',
    ...basis,
    entgeltpunkteProJahr: epJahr,
    entgeltpunkte,
    zugangsfaktor: zf.faktor,
    monateDifferenz: zf.monateDifferenz,
    ohneAbschlag45: zf.ohneAbschlag45,
    bruttorente: brutto,
    kvPvSatz: satz,
    renteNachKvPv: nachKvPv,
    netto,
    nettoGeschaetzt,
    ziel,
    luecke,
    keineLuecke: luecke <= 0,
    jahreBisRente: Math.max(0, rentenbeginnJahr - aktuellesJahr),
    vollSteuerpflichtig: rentenbeginnJahr >= cfg.vollsteuerpflichtigAb,
  };
}

/** Bruttomonatslohn bei Mindestlohn in Vollzeit (rund 2.531 Euro). */
export function mindestlohnMonat(cfg = CONFIG) {
  return Math.round((cfg.mindestlohnProStunde * cfg.stundenProWoche * 52 / 12) * 100) / 100;
}

/** Durchschnittsverdienst pro Monat (4.328,67 Euro). */
export function durchschnittMonat(cfg = CONFIG) {
  return Math.round((cfg.durchschnittsentgeltJahr / 12) * 100) / 100;
}
