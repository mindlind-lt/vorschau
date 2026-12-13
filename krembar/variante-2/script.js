const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, touch = matchMedia('(pointer: coarse)').matches;
const clamp = v => Math.min(1, Math.max(0, v));

const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting || e.boundingClientRect.top < 0) { e.target.classList.add('is-in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' });
$$('[data-reveal]').forEach(el => { el.style.setProperty('--i', $$(':scope > [data-reveal]', el.parentElement).indexOf(el)); io.observe(el); });

// Schleifen laufen nur, solange man sie sieht und niemand sie angehalten hat
const pause = $('.pause');
let halted = calm;
const loops = $$('video[data-loop]'), seen = new Set();
const sync = () => loops.forEach(v => !halted && seen.has(v) ? v.play().catch(() => {}) : v.pause());
const vo = new IntersectionObserver(es => { es.forEach(e => e.isIntersecting ? seen.add(e.target) : seen.delete(e.target)); sync(); });
loops.forEach(v => vo.observe(v));
const label = () => { pause.setAttribute('aria-pressed', halted); $('span', pause).textContent = halted ? 'Video abspielen' : 'Video anhalten'; };
pause.addEventListener('click', () => { halted = !halted; label(); sync(); }); label();

// Küche: Abstand zur Mitte steuert Licht und Größe
const row = $('.teller'), plates = $$('li', row), names = $$('.namen button');
const prevDish = $('.zurueck'), nextDish = $('.weiter'), wrap = i => (i + plates.length) % plates.length;
let front = -1, goal = 1, rest;
const light = () => {
  const mid = row.getBoundingClientRect().left + row.clientWidth / 2;
  let best = 0, min = 9;
  plates.forEach((li, i) => {
    const r = li.getBoundingClientRect(), s = (r.left + r.width / 2 - mid) / r.width, d = Math.abs(s);
    li.style.setProperty('--d', clamp(d)); li.style.setProperty('--s', Math.sign(s) * clamp(d)); if (d < min) { min = d; best = i; }
  });
  // Schnelle Klicks zählen vom Ziel aus, nach dem Stillstand wieder vom Teller in der Mitte
  clearTimeout(rest); rest = setTimeout(() => { goal = front; }, 160);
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
let drag = null, dragged = false;
plates.forEach((li, i) => li.addEventListener('click', () => { if (!dragged && i !== front) go(i); }));
row.addEventListener('pointerdown', e => { dragged = false; if (e.pointerType === 'mouse') drag = { x: e.clientX, left: row.scrollLeft, moved: false }; });
addEventListener('pointermove', e => { if (!drag) return; const dx = e.clientX - drag.x; if (Math.abs(dx) > 4) { drag.moved = dragged = true; row.classList.add('zieht'); } if (drag.moved) row.scrollLeft = drag.left - dx * 1.4; });
addEventListener('pointerup', () => { if (drag?.moved) { go(front); setTimeout(() => row.classList.remove('zieht'), 450); } drag = null; });

// Scrollszenen
const hero = $('.hero'), buffet = $('.buffet'), ride = $('.fahrt'), price = $('.preis'), concert = $('.konzert');
if (calm) { /* Standbilder genügen */ }
else {
  buffet.classList.add('live');
  // Auf dem Telefon ruckelt das Spulen, darum läuft die Fahrt dort von selbst
  if (touch) { ride.loop = true; new IntersectionObserver(([e]) => e.isIntersecting ? ride.play().catch(() => {}) : ride.pause()).observe(ride); }
  // Als Blob geladen, damit das Spulen auch ohne Range-Anfragen des Servers klappt
  else new IntersectionObserver(([e], o) => { if (!e.isIntersecting) return; o.disconnect(); fetch(ride.currentSrc || $('source', ride).src).then(r => r.blob()).then(b => { ride.src = URL.createObjectURL(b); }).catch(() => {}); }, { rootMargin: '200% 0px' }).observe(buffet);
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
    if (!touch && ride.duration && Math.abs(target - now) > .0008) {
      now += (target - now) * .14;
      if (!ride.seeking) ride.currentTime = now * (ride.duration - .05);
    }
    requestAnimationFrame(seek);
  };
  const ask = () => { if (!queued) { queued = true; requestAnimationFrame(() => { queued = false; draw(); }); } };
  addEventListener('scroll', ask, { passive: true }); addEventListener('resize', ask); draw(); seek();
}

// Karaoke: Name und Lied stehen sofort auf der Bühne
const sName = $('#s-name'), sSong = $('#s-song'), stage = $('.name');
const show = () => {
  const n = sName.value.trim() || sName.placeholder;
  $('b', stage).textContent = n;
  stage.style.setProperty('--n', Math.max(4, n.length));
  $('span', stage).textContent = 'singt ' + (sSong.value.trim() || sSong.placeholder);
};
[sName, sSong].forEach(i => i.addEventListener('input', show)); show();

// Datum: nur Freitag und Samstag
const date = $('#b-date'), hint = $('#b-hint');
const iso = d => [d.getFullYear(), String(d.getMonth() + 1).padStart(2, '0'), String(d.getDate()).padStart(2, '0')].join('-');
const next = day => { const d = new Date(); d.setDate(d.getDate() + (day - d.getDay() + 7) % 7); return iso(d); };
date.min = iso(new Date());
const check = () => {
  const day = date.value ? new Date(date.value + 'T12:00').getDay() : -1;
  const bad = day >= 0 && day !== 5 && day !== 6;
  hint.textContent = day === 5 ? 'Ein Freitag: Karaoke.' : day === 6 ? 'Ein Samstag: Buffet und Live-Musik.' : bad ? 'Bitte wählen Sie einen Freitag oder Samstag.' : 'Freitag ist Karaoke, Samstag ist Buffet.';
  hint.classList.toggle('bad', bad);
  date.setCustomValidity(bad ? 'Bitte wählen Sie einen Freitag oder Samstag.' : '');
  return day;
};
date.addEventListener('input', check);
$('#song-form').addEventListener('submit', e => {
  e.preventDefault();
  $('#b-name').value ||= sName.value.trim(); $('#b-song').value = sSong.value.trim(); date.value = next(5); check();
  $('#reservieren').scrollIntoView(); $('#b-name').focus({ preventScroll: true });
});
$('#book-form').addEventListener('submit', e => {
  e.preventDefault();
  const day = check(), when = new Date(date.value + 'T12:00').toLocaleDateString('de-DE', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
  const song = $('#b-song').value.trim();
  const body = `Guten Tag,\n\nich möchte einen Tisch reservieren.\n\nAbend: ${when} (${day === 5 ? 'Karaoke' : 'Buffet'})\nGäste: ${$('#b-guests').value}\nName: ${$('#b-name').value.trim()}${song ? `\nLied: ${song}` : ''}\n\nBitte bestätigen Sie mir den Tisch.`;
  location.href = `mailto:info@event-brasserie.de?subject=${encodeURIComponent('Reservierung ' + when)}&body=${encodeURIComponent(body)}`;
});
