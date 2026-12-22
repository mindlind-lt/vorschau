import { UHREN, euro } from './daten.js'; import { meer } from './meer.js';
const $ = (i) => document.getElementById(i), R = document.documentElement, ruhig = matchMedia('(prefers-reduced-motion:reduce)').matches;
const film = $('film'), sektion = $('meer'), wort = document.querySelector('.wort'), laden = $('laden'), modell = document.querySelector('.modell'), kopf = document.querySelector('.kopf');
const stufe = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
let M = null, jetzt = -1, uhr;
await document.fonts.load('500 40px Archivo');
if (!ruhig) try { M = meer($('wasser'), film, UHREN.map((u) => `m/${u.id}.webp`)); } catch (e) { console.error(e); }
if (M) { M.schrift = () => M.schreibe([...document.querySelectorAll('.wort h1 span')]); M.mass(); } else { R.classList.remove('gl'); $('wasser').remove(); }

// Modell: Text, Preis und Uhr wechseln zusammen
const fuelle = (u) => { $('name').textContent = u.name; $('satz').textContent = u.satz; $('preis').textContent = euro(u.preis); $('ansehen').href = 'uhr.html?m=' + u.id; $('ansehen').textContent = u.name.replace('Cosmograph ', '') + ' ansehen'; laden.style.setProperty('--bild', `url(m/${u.id}.webp)`); };
function setze(i, x, y) { if (i === jetzt) return; const erst = jetzt < 0; jetzt = i; const u = UHREN[i]; [...$('wahl').children].forEach((k, j) => k.setAttribute('aria-pressed', j === i));
  if (erst || !M) { fuelle(u); M?.sofort(i); return; } M.offen < 1 ? M.sofort(i) : M.zeige(i, x, y); modell.classList.add('wechsel'); clearTimeout(uhr); uhr = setTimeout(() => { fuelle(u); modell.classList.remove('wechsel'); }, 330); }
const TIEFE = 1.9, oben = (i) => sektion.offsetTop + innerHeight * (TIEFE + i * .8 + .06);
let klick = null;
$('wahl').append(...UHREN.map((u, i) => { const k = document.createElement('button'); k.textContent = u.name.replace(/Cosmograph |-Master II| Date$| \d+$/g, ''); k.setAttribute('aria-label', u.name); k.onclick = (e) => { if (!M) return setze(i); klick = e.clientX ? [e.clientX / innerWidth, e.clientY / innerHeight] : null; scrollTo({ top: oben(i), behavior: 'instant' }); }; return k; }));
setze(0); $('preis2').textContent = euro(UHREN[0].preis); // im Film taucht die Submariner auf

if (M) {
  let p = 0, sicht = true, getroffen = false; film.play().catch(() => {});
  new IntersectionObserver(([e]) => sicht = e.isIntersecting).observe(sektion);
  const ziel = () => (scrollY - sektion.offsetTop) / innerHeight;
  (function bild(t) { requestAnimationFrame(bild); if (!sicht) return;
    const y = ziel(), soll = Math.min(1, Math.max(0, y / TIEFE)); p += (soll - p) * (Math.abs(soll - p) > .0005 ? .11 : 1);
    if (p > .015 && film.currentTime < 3.6) { film.currentTime = 3.6; M.stoss(.6, .5, .4, 400); getroffen = true; }
    if (p < .6 && film.paused && !film.ended) film.play().catch(() => {});
    if (film.currentTime < 1) getroffen = false;
    if (!getroffen && film.currentTime > 1.62) { getroffen = true; M.stoss(M.schmal ? .5 : .69, M.schmal ? .74 : .66, .55, 420); }
    M.offen = p > .985 ? 1 : stufe(0, 1, (p - .07) / .9) * .5 + Math.max(0, (p - .07) / .915) * .5;
    M.wort = 1 - stufe(.03, .2, p); M.blasen = Math.max(.1 * stufe(3.5, 6, film.currentTime), Math.sin(Math.PI * Math.min(1, M.offen)) ** 2 * .85);
    const w = 1 - stufe(.02, .12, p); wort.style.cssText = `opacity:${w};visibility:${w ? 'visible' : 'hidden'}`; laden.classList.toggle('da', p > .93);
    if (y > TIEFE - .2) { const i = Math.min(4, Math.max(0, Math.floor((y - TIEFE) / .8))); if (i !== jetzt) { setze(i, ...(klick ?? [])); klick = null; } }
    M.male(t ?? performance.now()); })(performance.now());
  addEventListener('pointermove', (e) => sicht && M.zeiger(e.clientX, e.clientY), { passive: true });
  addEventListener('pointerdown', () => film.paused && !film.ended && film.play().catch(() => {}), { passive: true });

  // Bezahlen: der Sturz läuft rückwärts, gesteuert vom Scrollen. Als Blob geladen, damit jedes Bild sofort da ist
  const z = $('bezahlen'), v = $('hoch'), schritte = [...z.querySelectorAll('li')]; let nah = false, q = 0;
  new IntersectionObserver(async ([e], o) => { if (!e.isIntersecting) return; o.disconnect(); v.src = URL.createObjectURL(await (await fetch(M.schmal ? 'm/auftauchen-klein.mp4?3' : 'm/auftauchen.mp4?3')).blob()); v.load(); }, { rootMargin: '250%' }).observe(z);
  new IntersectionObserver(([e]) => nah = e.isIntersecting).observe(z);
  const WEG = [[0, 0], [.34, 3.2], [.6, 5], [.82, 6.9], [.94, 7.4], [1, 7.4]], zeit = (p) => { let i = 1; while (i < WEG.length - 1 && WEG[i][0] < p) i++; const a = WEG[i - 1], b = WEG[i]; return a[1] + (b[1] - a[1]) * (p - a[0]) / (b[0] - a[0]); };
  (function auf() { requestAnimationFrame(auf); if (!nah) return; const r = z.getBoundingClientRect(), s = Math.min(1, Math.max(0, -r.top / (r.height - innerHeight))); q += (s - q) * .14;
    const n = q < .34 ? 0 : q < .8 ? 1 : 2; schritte.forEach((e, i) => { e.classList.toggle('an', i === n); e.classList.toggle('war', i < n); });
    const f = stufe(.62, .9, q); v.style.transform = M.schmal ? '' : `scale(${1.3 - .2 * f})`; v.style.objectPosition = `50% ${50 - 45 * f}%`; v.style.transformOrigin = `0 ${40 - 40 * f}%`;
    const t = zeit(q); if (v.readyState > 1 && !v.seeking && Math.abs(v.currentTime - t) > .02) v.currentTime = t; })();
}
let alt = scrollY; addEventListener('scroll', () => { kopf.classList.toggle('weg', scrollY > alt && scrollY > 80); alt = scrollY; }, { passive: true });
