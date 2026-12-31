import { meer } from './meer.js';
const $ = (i) => document.getElementById(i), R = document.documentElement, ruhig = matchMedia('(prefers-reduced-motion:reduce)').matches;
const film = $('film'), sektion = $('meer'), wort = document.querySelector('.wort'), uhren = document.querySelector('.uhren');
const grenze = (x) => Math.min(1, Math.max(0, x)), stufe = (a, b, x) => { x = grenze((x - a) / (b - a)); return x * x * (3 - 2 * x); };
const zieh = (ist, soll, tempo, dt) => Math.abs(soll - ist) < .0004 ? soll : ist + (soll - ist) * (1 - Math.exp(-tempo * dt)); // gleich schnell bei 60 und 120 Bildern
let M = null;
if (!ruhig) { await document.fonts.load('500 40px Archivo').catch(() => {}); try { M = meer($('wasser'), film, 'm/anfang.webp', 'm/wasser.webp'); } catch (e) { console.error(e); } }
if (M) { M.schrift = () => M.schreibe([...document.querySelectorAll('.wort h1 span')]); M.mass(); } else { R.classList.remove('gl'); $('wasser').remove(); }

if (M) {
  let p = 0, sicht = true, getroffen = false, vorher = performance.now(), gesperrt = false, wartet = 0;
  const los = () => film.play().then(() => { gesperrt = false; }, (e) => { if (e.name === 'NotAllowedError') gesperrt = true; });
  los(); new IntersectionObserver(([e]) => sicht = e.isIntersecting).observe(sektion);
  (function bild(t) { requestAnimationFrame(bild); const dt = Math.min(.1, Math.max(0, (t - vorher) / 1000)); vorher = t;
    // Weiter unten auf der Seite: Sturz gilt als gesehen, die Uhren müssen beim Zurückscrollen schon da sein
    if (!sicht) { if (scrollY > sektion.offsetTop) { p = 1; uhren.classList.add('da'); if (film.readyState > 0 && film.currentTime < 3.6) film.currentTime = 5; } return; }
    const soll = grenze((scrollY - sektion.offsetTop) / (sektion.offsetHeight - innerHeight));
    // Wer früh scrollt, sieht den Sturz schneller zu Ende. Durch das Glas geht es erst, wenn die Uhr im Wasser ist
    const z = film.currentTime; wartet = soll > .4 && z < 3.6 ? wartet + dt : 0; // langsames Netz: höchstens 2,5 s warten
    const bereit = z >= 3.6 || wartet > 2.5 || gesperrt;
    film.playbackRate = soll > .02 && !bereit ? 4 : 1; p = zieh(p, bereit ? soll : Math.min(soll, .07), 8, dt);
    if (soll < .6 && film.paused && !film.ended && !gesperrt) los();
    if (z < 1) getroffen = false; else if (!getroffen && z > 1.62) { getroffen = true; M.stoss(M.schmal ? .5 : .67, M.schmal ? .74 : .66, .5, 420); }
    M.offen = p > .97 ? 1 : grenze((p - .07) / .9); M.offen = M.offen * .5 + stufe(0, 1, M.offen) * .5;
    M.wort = 1 - stufe(.03, .2, p); M.blasen = Math.max(.1 * stufe(3.5, 6, z), Math.sin(Math.PI * M.offen) ** 2 * .7);
    const w = 1 - stufe(.02, .12, p); wort.style.cssText = `opacity:${w};visibility:${w ? 'visible' : 'hidden'}`; uhren.classList.toggle('da', p > .72);
    M.male(t); })(vorher);
  addEventListener('pointermove', (e) => sicht && M.offen < .5 && M.zeiger(e.clientX, e.clientY), { passive: true });
  addEventListener('pointerdown', () => { if (film.paused && !film.ended) los(); }, { passive: true });

  // Bezahlen: der Sturz läuft rückwärts, gesteuert vom Scrollen. Als Blob geladen, damit jedes Bild sofort da ist
  const z = $('bezahlen'), v = $('hoch'), schritte = [...z.querySelectorAll('li')]; let nah = false, q = 0, davor = 0;
  new IntersectionObserver(async ([e], o) => { if (!e.isIntersecting) return; o.disconnect();
    const src = M.schmal ? 'm/auftauchen-klein.mp4?3' : 'm/auftauchen.mp4?3';
    try { const r = await fetch(src); if (!r.ok) throw Error(r.status); v.src = URL.createObjectURL(await r.blob()); } catch { v.src = src; }
    v.play().then(() => v.pause()).catch(() => {}); // Safari zeigt sonst kein Bild
  }, { rootMargin: '200%' }).observe(z);
  new IntersectionObserver(([e]) => nah = e.isIntersecting).observe(z);
  const WEG = [[0, 0], [.34, 3.2], [.6, 5], [.82, 6.9], [.92, 7.4], [1, 7.4]], zeit = (p) => { let i = 1; while (i < WEG.length - 1 && WEG[i][0] < p) i++; const a = WEG[i - 1], b = WEG[i]; return a[1] + (b[1] - a[1]) * (p - a[0]) / (b[0] - a[0]); };
  (function auf(t) { requestAnimationFrame(auf); const dt = Math.min(.1, Math.max(0, (t - davor) / 1000)); davor = t; if (!nah) return;
    const r = z.getBoundingClientRect(); q = zieh(q, grenze(-r.top / (r.height - innerHeight)), 10, dt);
    const n = q < .34 ? 0 : q < .78 ? 1 : 2; schritte.forEach((e, i) => { e.classList.toggle('an', i === n); e.classList.toggle('war', i < n); });
    const f = stufe(.62, .9, q); v.style.transform = M.schmal ? '' : `scale(${1.3 - .2 * f})`; v.style.objectPosition = `50% ${50 - 45 * f}%`; v.style.transformOrigin = `0 ${40 - 40 * f}%`;
    const s = zeit(q); if (v.readyState > 1 && !v.seeking && Math.abs(v.currentTime - s) > .02) v.currentTime = s; })(0);
}
