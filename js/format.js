// Zahlen deutsch formatieren und Eingaben lesen.

const euroFormat = new Intl.NumberFormat('de-DE', { style: 'currency', currency: 'EUR' });
const euroGanz = new Intl.NumberFormat('de-DE', { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 });

export const euro = (wert) => euroFormat.format(wert);
export const euroRund = (wert) => euroGanz.format(wert);

export function zahl(wert, nachkomma = 0) {
  return new Intl.NumberFormat('de-DE', {
    minimumFractionDigits: nachkomma,
    maximumFractionDigits: nachkomma,
  }).format(wert);
}

export const prozent = (wert, nachkomma = 1) => `${zahl(wert, nachkomma)} %`;

/** Alter aus Monaten lesbar machen: "67 Jahre" oder "66 Jahre und 4 Monate". */
export function alterText(monateGesamt) {
  const jahre = Math.floor(monateGesamt / 12);
  const monate = Math.round(monateGesamt % 12);
  if (monate === 0) return `${jahre} Jahre`;
  return `${jahre} Jahre und ${monate} ${monate === 1 ? 'Monat' : 'Monate'}`;
}

/** Eingabefeld als Zahl lesen. Komma oder Punkt als Dezimaltrennzeichen. Leer = null. */
export function leseZahl(feld) {
  const text = String(feld.value).trim().replace(/\s/g, '');
  if (text === '') return null;
  // "4.328,67" oder "4328,67" oder "4328.67"
  let normal = text;
  if (normal.includes(',')) normal = normal.replace(/\./g, '').replace(',', '.');
  const wert = Number(normal);
  return Number.isFinite(wert) ? wert : NaN;
}

/** Für Eingabefelder vom Typ number: Wert ohne Tausenderpunkte setzen. */
export function setzeZahl(feld, wert, nachkomma = 2) {
  feld.value = String(Math.round(wert * 10 ** nachkomma) / 10 ** nachkomma);
}
