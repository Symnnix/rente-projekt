// Kleines Liniendiagramm als SVG, ohne fremde Bibliothek.
// Zeichnet mehrere Reihen über die Jahre, mit Beschriftung am Linienende,
// Fadenkreuz und Tooltip (Maus, Finger und Pfeiltasten).

import { euroRund } from './format.js';

const SVG = 'http://www.w3.org/2000/svg';

function el(name, attrs = {}, eltern) {
  const knoten = document.createElementNS(SVG, name);
  for (const [k, v] of Object.entries(attrs)) knoten.setAttribute(k, v);
  if (eltern) eltern.appendChild(knoten);
  return knoten;
}

function schoeneSchritte(max, anzahl = 4) {
  if (max <= 0) return { schritt: 1, oben: 1 };
  const roh = max / anzahl;
  const basis = 10 ** Math.floor(Math.log10(roh));
  const faktor = [1, 2, 2.5, 5, 10].find((f) => f * basis >= roh);
  const schritt = faktor * basis;
  return { schritt, oben: Math.ceil(max / schritt) * schritt };
}

function kurzEuro(wert) {
  if (wert >= 1e6) return `${(wert / 1e6).toLocaleString('de-DE', { maximumFractionDigits: 1 })} Mio. €`;
  if (wert >= 1e3) return `${(wert / 1e3).toLocaleString('de-DE', { maximumFractionDigits: 0 })} Tsd. €`;
  return `${Math.round(wert)} €`;
}

/**
 * @param {HTMLElement} flaeche   Container (position: relative)
 * @param {{name: string, klasse: string, werte: number[]}[]} reihen  werte[j] = Kapital nach j Jahren
 * @param {string} beschreibung  Text für Screenreader
 */
export function zeichneLinien(flaeche, reihen, beschreibung) {
  flaeche.innerHTML = '';
  const breite = Math.max(280, Math.round(flaeche.clientWidth || 600));
  const hoehe = breite < 480 ? 240 : 300;
  const rand = { oben: 14, rechts: 46, unten: 34, links: breite < 480 ? 62 : 74 };
  const innenB = breite - rand.links - rand.rechts;
  const innenH = hoehe - rand.oben - rand.unten;

  const jahre = reihen[0].werte.length - 1;
  const maxWert = Math.max(...reihen.flatMap((r) => r.werte));
  const { schritt, oben } = schoeneSchritte(maxWert);

  const x = (j) => rand.links + (jahre === 0 ? 0 : (j / jahre) * innenB);
  const y = (w) => rand.oben + innenH - (w / oben) * innenH;

  const svg = el('svg', {
    viewBox: `0 0 ${breite} ${hoehe}`,
    width: breite,
    height: hoehe,
    role: 'img',
    'aria-label': beschreibung,
    tabindex: '0',
  });

  // Gitter und y-Achse
  for (let w = 0; w <= oben + 1e-9; w += schritt) {
    el('line', { class: w === 0 ? 'achse' : 'gitter', x1: rand.links, x2: breite - rand.rechts, y1: y(w), y2: y(w) }, svg);
    const t = el('text', { class: 'achsen-text', x: rand.links - 8, y: y(w) + 4, 'text-anchor': 'end' }, svg);
    t.textContent = kurzEuro(w);
  }

  // x-Achse: Jahre
  const xSchritt = jahre <= 10 ? 2 : jahre <= 25 ? 5 : 10;
  for (let j = 0; j <= jahre; j += xSchritt) {
    const t = el('text', { class: 'achsen-text', x: x(j), y: hoehe - 12, 'text-anchor': 'middle' }, svg);
    t.textContent = String(j);
  }
  const xTitel = el('text', { class: 'achsen-text', x: breite - rand.rechts, y: hoehe - 0, 'text-anchor': 'end' }, svg);
  xTitel.textContent = 'Jahre';

  // Linien
  for (const r of reihen) {
    const d = r.werte.map((w, j) => `${j === 0 ? 'M' : 'L'}${x(j).toFixed(1)},${y(w).toFixed(1)}`).join(' ');
    el('path', { class: `linie ${r.klasse}`, d }, svg);
  }

  // Beschriftung am Linienende, ohne Überlappung
  const enden = reihen
    .map((r) => ({ name: r.name, y: y(r.werte[jahre]) }))
    .sort((a, b) => a.y - b.y);
  for (let i = 1; i < enden.length; i++) {
    if (enden[i].y - enden[i - 1].y < 15) enden[i].y = enden[i - 1].y + 15;
  }
  for (const e of enden) {
    const t = el('text', { class: 'linien-text', x: breite - rand.rechts + 6, y: e.y + 4 }, svg);
    t.textContent = e.name;
  }

  // Fadenkreuz und Punkte
  const kreuz = el('line', { class: 'fadenkreuz', y1: rand.oben, y2: rand.oben + innenH, visibility: 'hidden' }, svg);
  const punkte = reihen.map((r) => el('circle', { class: `punkt ${r.klasse.replace('linie', 'punkt')}`, r: 5, visibility: 'hidden' }, svg));

  flaeche.appendChild(svg);

  const tipp = document.createElement('div');
  tipp.className = 'diagramm-tooltip';
  tipp.hidden = true;
  flaeche.appendChild(tipp);

  let aktuell = jahre;

  function zeigeJahr(j) {
    aktuell = Math.max(0, Math.min(jahre, j));
    const px = x(aktuell);
    kreuz.setAttribute('x1', px);
    kreuz.setAttribute('x2', px);
    kreuz.setAttribute('visibility', 'visible');
    reihen.forEach((r, i) => {
      punkte[i].setAttribute('cx', px);
      punkte[i].setAttribute('cy', y(r.werte[aktuell]));
      punkte[i].setAttribute('visibility', 'visible');
    });
    const zeilen = [...reihen]
      .sort((a, b) => b.werte[aktuell] - a.werte[aktuell])
      .map((r) => `${r.name}: <b>${euroRund(r.werte[aktuell])}</b>`)
      .join('<br>');
    tipp.innerHTML = `Nach ${aktuell} ${aktuell === 1 ? 'Jahr' : 'Jahren'}<br>${zeilen}`;
    tipp.hidden = false;
    const tippB = tipp.offsetWidth;
    const links = Math.max(tippB / 2, Math.min(breite - tippB / 2, px));
    tipp.style.left = `${(links / breite) * 100}%`;
  }

  function verstecke() {
    kreuz.setAttribute('visibility', 'hidden');
    punkte.forEach((p) => p.setAttribute('visibility', 'hidden'));
    tipp.hidden = true;
  }

  function jahrAusEreignis(ereignis) {
    const box = svg.getBoundingClientRect();
    const px = ((ereignis.clientX - box.left) / box.width) * breite;
    return Math.round(((px - rand.links) / innenB) * jahre);
  }

  svg.addEventListener('pointermove', (e) => zeigeJahr(jahrAusEreignis(e)));
  svg.addEventListener('pointerdown', (e) => zeigeJahr(jahrAusEreignis(e)));
  svg.addEventListener('pointerleave', verstecke);
  svg.addEventListener('focus', () => zeigeJahr(aktuell));
  svg.addEventListener('blur', verstecke);
  svg.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight') { zeigeJahr(aktuell + 1); e.preventDefault(); }
    if (e.key === 'ArrowLeft') { zeigeJahr(aktuell - 1); e.preventDefault(); }
    if (e.key === 'Home') { zeigeJahr(0); e.preventDefault(); }
    if (e.key === 'End') { zeigeJahr(jahre); e.preventDefault(); }
  });
}
