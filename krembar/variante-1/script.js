// Seite startet immer oben: kein Sprung zum Anker aus der Adresse, keine alte Scrollposition
history.scrollRestoration = 'manual';
if (location.hash) { history.replaceState(null, '', location.pathname + location.search); scrollTo(0, 0); }

const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

// Auftritt: einmal beim Hereinscrollen, Geschwister leicht versetzt
const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting || e.boundingClientRect.top < 0) { e.target.classList.add('is-in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' });
$$('[data-reveal]').forEach(el => { el.style.setProperty('--i', $$(':scope > [data-reveal]', el.parentElement).indexOf(el)); io.observe(el); });

// Küche: ein Teller auf einmal
const dishes = $$('.dish');
const serve = d => dishes.forEach(x => { x.classList.toggle('is-on', x === d); $('button', x).setAttribute('aria-pressed', x === d); });
dishes.forEach(d => { const b = $('button', d); b.addEventListener('click', () => serve(d)); b.addEventListener('focus', () => serve(d)); b.addEventListener('pointerenter', e => e.pointerType === 'mouse' && serve(d)); });

// Scrollszenen: der Kreis öffnet sich, das Kabel zieht sich durch
const scene = $('.opening'), cable = $('.cable'), coupon = $('.coupon');
if (!calm) {
  scene.classList.add('live');
  const clamp = v => Math.min(1, Math.max(0, v));
  const draw = () => {
    const s = scene.getBoundingClientRect(), p = clamp(-s.top / (s.height - innerHeight) * 1.25), e = p * p * (3 - 2 * p);
    const small = Math.min(innerWidth, innerHeight) * .3, full = Math.hypot(innerWidth, innerHeight) / 2 + 4;
    scene.style.setProperty('--r', small + (full - small) * e + 'px');
    const c = cable.getBoundingClientRect();
    cable.style.setProperty('--p', clamp((innerHeight * .95 - c.top) / (c.height + innerHeight * .25)));
  };
  let queued = false;
  const ask = () => { if (!queued) { queued = true; requestAnimationFrame(() => { queued = false; draw(); }); } };
  addEventListener('scroll', ask, { passive: true }); addEventListener('resize', ask); draw();
}
const cut = () => coupon.style.setProperty('--cut', $('.coupon-a').offsetHeight + 'px'); cut(); addEventListener('resize', cut);

// Karaoke-Anzeige
const sName = $('#s-name'), sSong = $('#s-song'), singer = $('.singer');
const show = () => {
  const n = sName.value.trim() || sName.placeholder;
  $$('span', singer).forEach(s => s.textContent = n);
  singer.style.setProperty('--n', Math.max(4, n.length));
  $('.song').textContent = sSong.value.trim() || sSong.placeholder;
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
