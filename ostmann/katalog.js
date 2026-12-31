// Filter, Suche und Sortierung. Stand steht in der Adresse, damit Zurück und Teilen funktionieren
const $ = (i) => document.getElementById(i), ware = JSON.parse($('ware').textContent), karten = [...document.querySelectorAll('#karten .karte')], form = $('filterform'), kreuze = [...form.elements].filter((e) => e.type === 'checkbox'), q = $('q'), sort = $('sortierung');
const GRUPPEN = [...new Set(kreuze.map((k) => k.name))], klar = (t) => t.toLowerCase().replaceAll('ß', 'ss').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/(\d)\s+mm\b/g, '$1mm').replace(/([aou])e/g, '$1');
for (const w of Object.values(ware)) w.t = klar(w.t);
const an = (g) => kreuze.filter((k) => k.name === g && k.checked).map((k) => k.value);
function zeige(merken = true) {
  const wahl = Object.fromEntries(GRUPPEN.map((g) => [g, an(g)])), worte = klar(q.value).split(/\s+/).filter(Boolean);
  const passt = (w, ohne) => worte.every((x) => w.t.includes(x)) && GRUPPEN.every((g) => g === ohne || !wahl[g].length || wahl[g].includes(w[g]));
  let n = 0; for (const k of karten) { k.hidden = !passt(ware[k.dataset.id]); n += !k.hidden; }
  // Zahl hinter jedem Filter: so viele Uhren kämen heraus, wenn man ihn ankreuzt
  for (const g of GRUPPEN) { const zahl = {}; for (const w of Object.values(ware)) if (passt(w, g)) zahl[w[g]] = (zahl[w[g]] ?? 0) + 1; for (const k of kreuze) if (k.name === g) { const z = zahl[k.value] ?? 0; k.parentElement.querySelector('b').textContent = z; k.disabled = !z && !k.checked; } }
  const p = (k) => ware[k.dataset.id].p; $('karten').append(...(sort.value ? [...karten].sort((a, b) => sort.value === 'auf' ? p(a) - p(b) : p(b) - p(a)) : karten));
  stelle(); $('anzahl').textContent = n === 1 ? '1 Uhr' : `${n} Uhren`; $('leer').hidden = !!n;
  const aktiv = kreuze.filter((k) => k.checked); $('aktiv').textContent = aktiv.length ? `(${aktiv.length})` : '';
  $('gewaehlt').replaceChildren(...aktiv.map((k) => { const b = document.createElement('button'); b.type = 'button'; b.setAttribute('aria-label', `Filter ${k.value} entfernen`); b.append(k.value); b.insertAdjacentHTML('beforeend', '<svg viewBox="0 0 12 12" aria-hidden="true"><path d="m1 1 10 10M11 1 1 11"/></svg>'); b.onclick = () => { k.checked = false; zeige(); $('anzahl').tabIndex = -1; $('anzahl').focus({ preventScroll: true }); }; return b; }),
    ...(aktiv.length > 1 ? [Object.assign(document.createElement('button'), { type: 'button', className: 'weg-alle', textContent: 'Alle entfernen', onclick: leeren })] : []));
  if (merken) { const u = new URLSearchParams(); if (q.value.trim()) u.set('q', q.value.trim()); for (const k of aktiv) u.append(k.name, k.value); if (sort.value) u.set('sortierung', sort.value); history.replaceState(history.state, '', u.size ? '?' + u : location.pathname); }
}
// Rhythmus im Raster: nach festem Muster läuft eine Karte über zwei Spalten und bekommt das breite Foto
const MUSTER = { 2: [5, 0], 3: [10, 0, 6], 4: [14, 0, 9] };
function stelle() {
  const n = +getComputedStyle($('karten')).getPropertyValue('--n'), [takt, ...plaetze] = MUSTER[n], da = [...$('karten').children].filter((k) => !k.hidden);
  da.forEach((k, i) => { const b = da.length > n && plaetze.includes(i % takt) && da.length - i > n - 2, im = k.querySelector('img'), src = `m/uhren/${k.dataset.id}${b ? '' : '-klein'}.webp`; k.classList.toggle('breit', b); if (im.getAttribute('src') !== src) im.src = src; });
}
function leeren() { kreuze.forEach((k) => k.checked = false); q.value = ''; zeige(); }
function lies() { const u = new URLSearchParams(location.search); kreuze.forEach((k) => k.checked = u.getAll(k.name).includes(k.value)); q.value = u.get('q') ?? ''; sort.value = ['auf', 'ab'].includes(u.get('sortierung')) ? u.get('sortierung') : ''; zeige(false); const r = document.querySelector('.regal'), l = r.querySelector('label:has(:checked)'); if (l) r.scrollLeft = l.offsetLeft - (r.clientWidth - l.offsetWidth) / 2; }
document.addEventListener('change', (e) => { if (!kreuze.includes(e.target)) return; zeige(); if (!schmal.matches && $('katalog').getBoundingClientRect().top < 0) $('katalog').scrollIntoView({ behavior: 'instant' }); }); q.addEventListener('input', () => zeige()); sort.addEventListener('change', () => zeige()); $('suche').addEventListener('submit', (e) => { e.preventDefault(); q.blur(); }); $('alles').onclick = leeren;
const schmal = matchMedia('(max-width:900px)'), klappe = () => $('filter').open = !schmal.matches; schmal.addEventListener('change', klappe); for (const m of [schmal, matchMedia('(min-width:1700px)')]) m.addEventListener('change', stelle); klappe(); lies();
