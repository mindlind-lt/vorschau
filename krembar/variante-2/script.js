// Seite startet immer oben: kein Sprung zum Anker aus der Adresse, keine alte Scrollposition
history.scrollRestoration = 'manual';
// Ausnahme: ein Link von einer anderen Seite dieser Website, zum Beispiel von /feiern/ zu /#reservieren
const vonInnen = performance.getEntriesByType('navigation')[0]?.type === 'navigate' && document.referrer.startsWith(location.origin + '/');
if (location.hash && !vonInnen) { history.replaceState(null, '', location.pathname + location.search); scrollTo(0, 0); }
else if (location.hash) addEventListener('load', () => document.getElementById(location.hash.slice(1))?.scrollIntoView({ behavior: 'instant' }));

const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, touch = matchMedia('(pointer: coarse)').matches;
const clamp = v => Math.min(1, Math.max(0, v));

const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting || e.boundingClientRect.top < 0) { e.target.classList.add('is-in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' });
$$('[data-reveal]').forEach(el => { el.style.setProperty('--i', $$(':scope > [data-reveal]', el.parentElement).indexOf(el)); io.observe(el); });

// Schleifen laufen nur, solange man sie sieht und niemand sie angehalten hat
const pause = $('.pause');
let halted = calm;
const loops = $$('video[data-loop]'), seen = new Set();
// Safari verweigert im Stromsparmodus den Start ohne Tippen. Dann läuft dieselbe Schleife als bewegtes Bild
const datei = (v, ende) => $('source', v).getAttribute('src').replace('.mp4', ende);
const ersatz = v => {
  if (v.ersatz) return;
  const b = v.ersatz = new Image();
  b.className = v.className; b.alt = v.getAttribute('aria-label'); b.style.display = 'none';
  b.onload = () => { b.bereit = true; sync(); }; b.onerror = () => { v.ersatz = null; };
  b.src = datei(v, '-lauf.webp'); v.after(b);
};
const sync = () => loops.forEach(v => {
  const an = !halted && seen.has(v), b = v.ersatz;
  if (b?.bereit) { b.style.display = an ? '' : 'none'; v.style.visibility = an ? 'hidden' : ''; }
  else if (an) v.play().catch(e => { if (e.name !== 'AbortError') ersatz(v); });
  else v.pause();
});
document.addEventListener('visibilitychange', () => { if (!document.hidden) sync(); });
const vo = new IntersectionObserver(es => { es.forEach(e => e.isIntersecting ? seen.add(e.target) : seen.delete(e.target)); sync(); });
loops.forEach(v => vo.observe(v));
const label = () => { pause.setAttribute('aria-pressed', halted); $('span', pause).textContent = halted ? 'Video abspielen' : 'Video anhalten'; };
pause.addEventListener('click', () => { halted = !halted; label(); sync(); }); label();

// Küche: Abstand zur Mitte steuert Licht und Größe
const row = $('.teller'), plates = $$('li', row), names = $$('.namen button');
const prevDish = $('.zurueck'), nextDish = $('.weiter'), wrap = i => (i + plates.length) % plates.length;
let front = -1, goal = 1, rest, drag = null, dragged = false;
const light = () => {
  const mid = row.getBoundingClientRect().left + row.clientWidth / 2;
  let best = 0, min = 9;
  plates.forEach((li, i) => {
    const r = li.getBoundingClientRect(), s = (r.left + r.width / 2 - mid) / r.width, d = Math.abs(s);
    li.style.setProperty('--d', clamp(d)); li.style.setProperty('--s', Math.sign(s) * clamp(d)); if (d < min) { min = d; best = i; }
  });
  // Schnelle Klicks zählen vom Ziel aus, nach dem Stillstand wieder vom Teller in der Mitte
  clearTimeout(rest); rest = setTimeout(() => { goal = front; if (!drag) row.classList.remove('zieht'); }, 160);
  if (best === front) return;
  front = best;
  names.forEach((b, i) => b.setAttribute('aria-pressed', i === best));
  plates.forEach((li, i) => li.classList.toggle('vorn', i === best));
  [[prevDish, -1], [nextDish, 1]].forEach(([b, o]) => {
    const n = names[wrap(best + o)].textContent;
    $('span', b).textContent = n; b.setAttribute('aria-label', b.dataset.w + ': ' + n);
  });
};
const serve = (i, behavior = calm ? 'auto' : 'smooth') => row.scrollTo({ left: plates[i].offsetLeft - row.offsetLeft - (row.clientWidth - plates[i].offsetWidth) / 2, behavior });
// Alle Teller laden, bevor der Abschnitt ins Bild kommt, sonst fehlen die Nachbarn am Rand
new IntersectionObserver(([e], o) => { if (e.isIntersecting) { o.disconnect(); $$('img', row).forEach(i => { i.loading = 'eager'; }); } }, { rootMargin: '150% 0px' }).observe(row);
const go = i => { goal = wrap(i); serve(goal); };
names.forEach((b, i) => b.addEventListener('click', () => go(i)));
prevDish.addEventListener('click', () => go(goal - 1));
nextDish.addEventListener('click', () => go(goal + 1));
row.addEventListener('keydown', e => { const o = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (o) { e.preventDefault(); go(goal + o); } });
row.addEventListener('scroll', light, { passive: true });
addEventListener('resize', light);
serve(1, 'instant'); light();
plates.forEach((li, i) => li.addEventListener('click', () => { if (!dragged && i !== front) go(i); }));
row.addEventListener('pointerdown', e => { dragged = false; drag = e.isPrimary && !e.button ? { x: e.clientX, y: e.clientY, left: row.scrollLeft, von: front, maus: e.pointerType === 'mouse', moved: false } : null; });
addEventListener('pointermove', e => {
  if (!drag) return;
  const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
  if (!drag.moved) {
    if (Math.hypot(dx, dy) < (drag.maus ? 4 : 6)) return;
    // Mit dem Finger blättert nur eine klar waagerechte Bewegung, im Zweifel scrollt die Seite
    if (!drag.maus && Math.abs(dx) < Math.abs(dy) * 1.5) { drag = null; return; }
    drag.moved = dragged = true; row.classList.add('zieht');
  }
  row.scrollLeft = drag.left - dx * (drag.maus ? 1.4 : 1);
});
// Sobald geblättert wird, bleibt die Seite stehen (Safari scrollt sonst mit)
row.addEventListener('touchmove', e => { if (drag?.moved && e.cancelable) e.preventDefault(); }, { passive: false });
const los = e => {
  const d = drag; drag = null;
  if (!d?.moved) return;
  // Ein kurzer Wisch reicht für den nächsten Teller
  const dx = e.clientX - d.x, weiter = !d.maus && e.type === 'pointerup' && front === d.von && Math.abs(dx) > 30 ? -Math.sign(dx) : 0;
  go(Math.min(plates.length - 1, Math.max(0, front + weiter))); light();
};
addEventListener('pointerup', los); addEventListener('pointercancel', los);

// Scrollszenen
const hero = $('.hero'), buffet = $('.buffet'), ride = $('.fahrt'), price = $('.preis'), concert = $('.konzert');
if (calm) { /* Standbilder genügen */ }
else {
  buffet.classList.add('live');
  const bald = laden => new IntersectionObserver(([e], o) => { if (e.isIntersecting) { o.disconnect(); laden(); } }, { rootMargin: '200% 0px' }).observe(buffet);
  let zeig;
  if (touch) {
    // Auf dem Telefon Einzelbilder statt Video: Spulen ruckelt dort, und im Stromsparmodus startet Safari keins
    const N = 120, da = [], bild = document.createElement('canvas'), stift = bild.getContext('2d');
    let steht = -1;
    bild.className = 'fahrt'; bild.setAttribute('role', 'img'); bild.setAttribute('aria-label', ride.getAttribute('aria-label'));
    bild.style.background = `url("${ride.poster}") 50% 100%/cover`;
    ride.replaceWith(bild);
    bald(() => {
      const art = innerWidth > innerHeight ? 'quer' : 'hoch';
      // Erst jedes achte Bild, dann die dazwischen: so fährt die Kamera schon, während der Rest lädt
      for (const [ab, schritt] of [[0, 8], [4, 8], [2, 4], [1, 2]]) for (let i = ab; i < N; i += schritt) {
        const b = new Image(); b.onload = () => { da[i] = b; }; b.src = datei(ride, `/${art}-${String(i).padStart(3, '0')}.webp`);
      }
    });
    zeig = p => {
      const soll = Math.round(p * (N - 1)); let i = -1;
      for (let d = 0; d < N && i < 0; d++) i = da[soll - d] ? soll - d : da[soll + d] ? soll + d : -1;
      if (i < 0 || i === steht) return;
      steht = i;
      if (bild.width !== da[i].naturalWidth) { bild.width = da[i].naturalWidth; bild.height = da[i].naturalHeight; }
      stift.drawImage(da[i], 0, 0);
    };
  } else {
    // Als Blob geladen, damit das Spulen auch ohne Range-Anfragen des Servers klappt
    bald(() => fetch($('source', ride).src).then(r => r.blob()).then(b => { ride.preload = 'auto'; ride.src = URL.createObjectURL(b); }).catch(() => { ride.preload = 'auto'; }));
    zeig = p => { const t = p * (ride.duration - .05); if (ride.duration && !ride.seeking && Math.abs(t - ride.currentTime) > .01) ride.currentTime = t; };
  }
  let target = 0, now = 0, queued = false;
  const ease = p => p * p * (3 - 2 * p);
  const draw = () => {
    hero.style.setProperty('--p', clamp(scrollY / hero.offsetHeight));
    const b = buffet.getBoundingClientRect(), p = clamp(-b.top / (b.height - innerHeight));
    target = clamp(p / .66);
    const c = clamp((p - .62) / .26);
    price.style.setProperty('--v', c > 0 ? 'visible' : 'hidden');
    price.style.setProperty('--u', ease(clamp(c / .7)));
    price.style.setProperty('--o', ease(clamp((c - .3) / .7)));
    const k = concert.getBoundingClientRect();
    concert.style.setProperty('--p', clamp((innerHeight - k.top) / (innerHeight + k.height)));
  };
  const seek = () => {
    if (Math.abs(target - now) > .0008) now += (target - now) * .14;
    zeig(now);
    requestAnimationFrame(seek);
  };
  const ask = () => { if (!queued) { queued = true; requestAnimationFrame(() => { queued = false; draw(); }); } };
  addEventListener('scroll', ask, { passive: true }); addEventListener('resize', ask); draw(); seek();
}

// Karaoke: Das Licht sucht aus, wer zuerst singt. Auf die Liste kommt man erst am Abend in der Bar
{
  const wer = $('#s-wer'), stage = $('.name'), los = $('#los-form');
  let dran = '', busy = false;
  const namen = () => {
    const t = wer.value.trim() || wer.placeholder, trenn = /\s*[,;&+]\s*|\s+und\s+/i;
    return [...new Set(t.split(trenn.test(t) ? trenn : /\s+/).map(n => n.trim().slice(0, 22)).filter(Boolean))];
  };
  const eins = a => a[Math.random() * a.length | 0];
  const zeig = (n, was) => { $('b', stage).textContent = n; stage.style.setProperty('--n', Math.max(4, n.length)); $('span', stage).textContent = was; };
  los.addEventListener('submit', async e => {
    e.preventDefault(); if (busy) return; busy = true;
    const alle = namen(), erster = eins(alle.filter(n => n !== dran)) || alle[0], zweiter = eins(alle.filter(n => n !== erster));
    if (!calm && alle.length > 1) {
      stage.setAttribute('aria-busy', 'true');
      for (let i = 0, k = alle.indexOf(erster) + 1; i < 11; i++) {
        zeig(alle[(k + i) % alle.length], '\u00a0');
        $('b', stage).animate({ translate: ['0 -.1em', '0 0'] }, { duration: 140, easing: 'ease-out' });
        await new Promise(r => setTimeout(r, 150 + i * i * 2.6));
      }
    }
    dran = erster; zeig(erster, zweiter ? `singt zuerst, ${zweiter} sucht das Lied aus` : 'singt zuerst'); stage.removeAttribute('aria-busy');
    if (!calm) {
      const o = { duration: 900, easing: 'cubic-bezier(.16,1,.3,1)' };
      $('b', stage).animate({ scale: ['.92', '1'] }, o); $$('.dunst').forEach(d => d.animate({ filter: ['brightness(1.9)', 'brightness(1)'] }, o));
    }
    $('button', los).textContent = 'Noch einmal'; busy = false;
  });
}
