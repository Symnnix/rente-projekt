// Quiz: eine Frage nach der anderen, Antworten in zufälliger Reihenfolge.

import { FRAGEN } from './quiz-fragen.js';

const wurzel = document.getElementById('quiz');
if (wurzel) starte();

function mische(liste) {
  const kopie = [...liste];
  for (let i = kopie.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [kopie[i], kopie[j]] = [kopie[j], kopie[i]];
  }
  return kopie;
}

function starte() {
  const fortschrittText = document.getElementById('quiz-fortschritt-text');
  const band = document.getElementById('quiz-band');
  const inhalt = document.getElementById('quiz-inhalt');
  const buchstaben = ['A', 'B', 'C', 'D'];

  let nummer = 0;
  let punkte = 0;

  zeigeFrage();

  function setzeFortschritt(erledigt) {
    band.style.setProperty('--fortschritt', `${(erledigt / FRAGEN.length) * 100}%`);
    band.setAttribute('aria-valuenow', String(erledigt));
  }

  function zeigeFrage() {
    const f = FRAGEN[nummer];
    const antworten = mische(f.antworten.map((text, i) => ({ text, richtig: i === 0 })));
    fortschrittText.textContent = `Frage ${nummer + 1} von ${FRAGEN.length}`;
    setzeFortschritt(nummer);

    inhalt.innerHTML = `
      <h2 class="quiz-frage" id="quiz-frage" tabindex="-1">${f.frage}</h2>
      <ul class="antworten" aria-labelledby="quiz-frage">
        ${antworten.map((a, i) => `
          <li><button type="button" class="antwort" data-richtig="${a.richtig}">
            <span class="antwort-buchstabe" aria-hidden="true">${buchstaben[i]}</span>
            <span class="antwort-text">${a.text}</span>
            <span class="antwort-status"></span>
          </button></li>`).join('')}
      </ul>
      <div class="quiz-rueckmeldung" id="quiz-rueckmeldung" aria-live="polite"></div>
      <p class="quiz-weiter" hidden><button type="button" class="knopf" id="quiz-weiter">${nummer + 1 < FRAGEN.length ? 'Nächste Frage' : 'Ergebnis anzeigen'}</button></p>`;

    inhalt.querySelectorAll('.antwort').forEach((knopf) => {
      knopf.addEventListener('click', () => beantworte(knopf, f));
    });
    if (nummer > 0) inhalt.querySelector('#quiz-frage').focus();
  }

  function beantworte(gewaehlt, f) {
    const knoepfe = [...inhalt.querySelectorAll('.antwort')];
    const richtig = gewaehlt.dataset.richtig === 'true';
    if (richtig) punkte++;

    knoepfe.forEach((k) => {
      k.disabled = true;
      const status = k.querySelector('.antwort-status');
      if (k.dataset.richtig === 'true') {
        k.classList.add('richtig');
        status.textContent = 'Richtig';
      } else if (k === gewaehlt) {
        k.classList.add('falsch');
        status.textContent = 'Deine Wahl';
      } else {
        k.classList.add('ausgegraut');
      }
    });

    inhalt.querySelector('#quiz-rueckmeldung').innerHTML = `
      <div class="rueckmeldung ${richtig ? '' : 'falsch-ergebnis'}">
        <p class="urteil">${richtig ? 'Richtig!' : 'Leider falsch.'}</p>
        <p>${f.erklaerung}</p>
      </div>`;

    setzeFortschritt(nummer + 1);
    const weiter = inhalt.querySelector('.quiz-weiter');
    weiter.hidden = false;
    const knopf = inhalt.querySelector('#quiz-weiter');
    knopf.addEventListener('click', () => {
      nummer++;
      if (nummer < FRAGEN.length) zeigeFrage();
      else zeigeEnde();
    });
    knopf.focus();
  }

  function zeigeEnde() {
    fortschrittText.textContent = 'Geschafft';
    setzeFortschritt(FRAGEN.length);
    let satz;
    if (punkte === FRAGEN.length) satz = 'Alles richtig. Du kennst dich mit der Rente richtig gut aus.';
    else if (punkte >= 7) satz = 'Stark. Ein paar Details kannst du auf den Seiten Entwicklung und Aktuelle Situation nachlesen.';
    else if (punkte >= 4) satz = 'Ein guter Anfang. Auf der Seite Entwicklung findest du die meisten Antworten.';
    else satz = 'Schau dir den Zeitstrahl auf der Seite Entwicklung an und versuch es dann noch einmal.';

    inhalt.innerHTML = `
      <div class="quiz-ende">
        <h2 class="quiz-frage" id="quiz-frage" tabindex="-1">Dein Ergebnis</h2>
        <p class="quiz-punkte">${punkte} von ${FRAGEN.length}</p>
        <p>${satz}</p>
        <p><button type="button" class="knopf knopf-gross" id="quiz-neu">Nochmal spielen</button></p>
      </div>`;
    inhalt.querySelector('#quiz-frage').focus();
    inhalt.querySelector('#quiz-neu').addEventListener('click', () => {
      nummer = 0;
      punkte = 0;
      zeigeFrage();
      inhalt.querySelector('#quiz-frage').focus();
    });
  }
}
