// Menü-Knopf für schmale Bildschirme. Ohne JavaScript bleibt die Navigation sichtbar.

const knopf = document.querySelector('.menue-knopf');
const nav = document.getElementById('navigation');

if (knopf && nav) {
  const breit = window.matchMedia('(min-width: 64rem)');

  const setzen = (offen) => {
    knopf.setAttribute('aria-expanded', String(offen));
    knopf.querySelector('.knopf-text').textContent = offen ? 'Schließen' : 'Menü';
    nav.classList.toggle('offen', offen);
  };

  knopf.addEventListener('click', () => {
    const offen = knopf.getAttribute('aria-expanded') !== 'true';
    setzen(offen);
    if (offen) nav.querySelector('a')?.focus();
  });

  document.addEventListener('keydown', (ereignis) => {
    if (ereignis.key === 'Escape' && knopf.getAttribute('aria-expanded') === 'true') {
      setzen(false);
      knopf.focus();
    }
  });

  nav.addEventListener('click', (ereignis) => {
    if (ereignis.target.closest('a') && !breit.matches) setzen(false);
  });

  breit.addEventListener('change', () => setzen(false));
}
