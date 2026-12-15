// Reservierungsanfrage. Öffnungstage und Uhrzeiten stehen in zeiten.json, anfrage.php prüft dieselbe Datei
{
  const cfg = JSON.parse($('#res-zeiten').textContent);
  const form = $('#book-form'), info = $('#b-hint'), song = $('#b-song'), wish = $('#b-wish'), guests = $('#b-guests');
  const cal = $('#kalender'), times = $('#uhrzeiten'), fDate = $('#b-date'), fTime = $('#b-time');
  const send = $('.senden', form), panne = $('#b-panne'), danke = $('#b-danke'), extra = $('#b-extra');
  let datum = '', zeit = '', lied = '', busy = false, since = Date.now();

  // Datum als JJJJ-MM-TT, gerechnet wird mittags, damit die Zeitumstellung keinen Tag verschiebt
  const iso = d => [d.getFullYear(), String(d.getMonth() + 1).padStart(2, '0'), String(d.getDate()).padStart(2, '0')].join('-');
  const day = s => new Date(s + 'T12:00');
  const plus = (s, n) => { const d = day(s); d.setDate(d.getDate() + n); return iso(d); };
  const fmt = (s, o) => day(s).toLocaleDateString('de-DE', o);
  const lang = s => fmt(s, { weekday: 'long', day: 'numeric', month: 'long' });
  const today = () => iso(new Date());
  const last = () => { const d = new Date(); d.setMonth(d.getMonth() + cfg.monate); return iso(d); };
  const min = t => t.split(':').reduce((h, m) => h * 60 + +m, 0);
  // Ein Abend kann über Mitternacht gehen (bis 02:00): Zeiten danach gehören noch zum gewählten Tag
  const abend = (s, t) => { const v = min(cfg.tage[day(s).getDay()].von); return min(t) < v ? min(t) + 1440 : min(t); };
  const slots = s => {
    const t = cfg.tage[day(s).getDay()], out = [];
    if (t?.von && t?.bis) for (let m = min(t.von), end = abend(s, t.bis) > m ? abend(s, t.bis) : m; m < end; m += t.schritt) out.push(String((m / 60 | 0) % 24).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0'));
    return out;
  };
  const vorbei = (s, t) => s === today() && abend(s, t) <= new Date().getHours() * 60 + new Date().getMinutes();
  const uhr = (s, t) => t + ' Uhr' + (abend(s, t) >= 1440 ? ' (nach Mitternacht)' : '');
  const frei = s => {
    if (s < today() || s > last() || !cfg.tage[day(s).getDay()] || cfg.geschlossen.includes(s)) return false;
    const z = slots(s);
    return !z.length || z.some(t => !vorbei(s, t));
  };
  const art = s => ({ 5: 'fr', 6: 'sa' })[day(s).getDay()];

  // Klappfenster: auf dem Rechner unter dem Feld, auf dem Telefon als Blatt von unten (CSS)
  const place = (box, field) => {
    const r = field.getBoundingClientRect(), h = box.offsetHeight, up = r.bottom + h + 16 > innerHeight && r.top > h + 16;
    box.style.top = scrollY + (up ? r.top - h - 8 : r.bottom + 8) + 'px';
    box.style.left = Math.max(12, Math.min(r.left, form.getBoundingClientRect().right - box.offsetWidth)) + 'px';
  };
  [[cal, fDate], [times, fTime]].forEach(([box, field]) => {
    box.addEventListener('toggle', e => field.setAttribute('aria-expanded', e.newState === 'open'));
    addEventListener('resize', () => { if (box.matches(':popover-open')) place(box, field); });
  });

  // Kalender
  let cursor = '';
  const month = focus => {
    const first = cursor.slice(0, 8) + '01', body = $('tbody', cal);
    $('#kal-titel').textContent = fmt(first, { month: 'long', year: 'numeric' });
    $('[data-monat="-1"]', cal).disabled = first <= today();
    $('[data-monat="1"]', cal).disabled = first.slice(0, 7) >= last().slice(0, 7);
    let s = plus(first, -((day(first).getDay() + 6) % 7));
    body.replaceChildren();
    for (let w = 0; w < 6; w++) {
      const tr = body.insertRow();
      for (let i = 0; i < 7; i++, s = plus(s, 1)) {
        const td = tr.insertCell();
        if (s.slice(0, 7) !== first.slice(0, 7)) continue;
        const b = document.createElement('button'), ok = frei(s), k = art(s);
        b.type = 'button'; b.dataset.tag = s; b.textContent = +s.slice(8); b.tabIndex = s === cursor ? 0 : -1;
        if (ok) b.className = k; else b.setAttribute('aria-disabled', 'true');
        if (s === today()) b.setAttribute('aria-current', 'date');
        if (s === datum) td.setAttribute('aria-selected', 'true');
        b.setAttribute('aria-label', lang(s) + (ok ? k === 'fr' ? ', Karaoke' : ', Buffet' : ', nicht buchbar'));
        td.append(b);
      }
    }
    if (focus) $(`[data-tag="${cursor}"]`, cal).focus();
  };
  const move = (s, focus) => { cursor = s < today() ? today() : s > last() ? last() : s; month(focus); };
  const shift = n => { const d = day(cursor), t = d.getDate(); d.setDate(1); d.setMonth(d.getMonth() + n); d.setDate(Math.min(t, new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate())); return iso(d); };
  const firstFree = () => { let s = today(); while (!frei(s) && s < last()) s = plus(s, 1); return s; };
  cal.addEventListener('beforetoggle', e => { if (e.newState === 'open') { cursor = datum || firstFree(); month(); } });
  cal.addEventListener('toggle', e => { if (e.newState === 'open') { place(cal, fDate); $(`[data-tag="${cursor}"]`, cal).focus({ preventScroll: true }); } });
  cal.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.monat) return move(shift(+b.dataset.monat));
    if (b.getAttribute('aria-disabled')) return;
    setDate(b.dataset.tag); cal.hidePopover(); fDate.focus({ preventScroll: true });
  });
  cal.addEventListener('keydown', e => {
    if (!e.target.dataset.tag) return;
    const wd = (day(cursor).getDay() + 6) % 7;
    const to = { ArrowLeft: () => plus(cursor, -1), ArrowRight: () => plus(cursor, 1), ArrowUp: () => plus(cursor, -7), ArrowDown: () => plus(cursor, 7), Home: () => plus(cursor, -wd), End: () => plus(cursor, 6 - wd), PageUp: () => shift(-1), PageDown: () => shift(1) }[e.key];
    if (to) { e.preventDefault(); move(to(), true); }
  });

  // Uhrzeit
  times.addEventListener('beforetoggle', e => {
    if (e.newState !== 'open') return;
    $('#zeit-titel').textContent = lang(datum);
    $('.zeiten', times).replaceChildren(...slots(datum).flatMap(t => {
      const b = document.createElement('button'), nacht = abend(datum, t) === 1440 ? [Object.assign(document.createElement('span'), { textContent: 'Nach Mitternacht' })] : [];
      b.type = 'button'; b.textContent = t; b.disabled = vorbei(datum, t); b.setAttribute('aria-pressed', t === zeit);
      if (abend(datum, t) >= 1440) b.setAttribute('aria-label', t + ' Uhr, nach Mitternacht');
      return [...nacht, b];
    }));
  });
  times.addEventListener('toggle', e => { if (e.newState === 'open') { place(times, fTime); ($('[aria-pressed=true]', times) || $('.zeiten button:enabled', times))?.focus({ preventScroll: true }); } });
  times.addEventListener('click', e => {
    const b = e.target.closest('.zeiten button'); if (!b) return;
    zeit = b.textContent; showTime(); fehler('zeit'); times.hidePopover(); fTime.focus({ preventScroll: true });
  });
  const wert = (el, text, leer) => { el.textContent = text; el.classList.toggle('leer', leer); };
  const showTime = () => {
    const z = datum ? slots(datum) : [];
    if (!z.includes(zeit) || vorbei(datum, zeit)) zeit = '';
    fTime.disabled = !z.length;
    wert($('#b-time-wert'), zeit ? zeit + ' Uhr' : z.length ? 'Zeit wählen' : datum ? 'Auf Anfrage' : 'Zuerst Datum', !zeit);
  };

  // Ein Datum stellt den Rest der Maske auf Karaoke oder Buffet um
  const setDate = s => {
    datum = s;
    const fr = !!s && art(s) === 'fr', sa = !!s && art(s) === 'sa', off = !!s && !slots(s).length;
    wert($('#b-date-wert'), s ? fmt(s, { weekday: 'short', day: 'numeric', month: 'short' }) : 'Tag wählen', !s);
    showTime(); fehler('datum'); fehler('zeit');
    info.className = 'abendinfo ' + (fr ? 'fr' : sa ? 'sa' : '');
    info.innerHTML = fr || sa ? `<svg aria-hidden="true"><use href="#i-${fr ? 'mikro' : 'teller'}"/></svg><span></span>` : '<span></span>';
    $('span', info).textContent = fr ? 'Karaoke, Essen bestellen Sie am Tisch.' + (off ? ' Uhrzeit nach Absprache.' : '')
      : sa ? 'Buffet von 19 bis 2 Uhr nachts, 45 € pro Person, mit Dessert und Live-Musik.' : 'Freitag ist Karaoke, Samstag ist Buffet.';
    // Ein Lied gibt es nur am Karaoke-Abend, beim Zurückwechseln steht es wieder da
    if (fr) song.value ||= lied; else { lied = song.value || lied; song.value = ''; }
    song.disabled = !fr; song.placeholder = fr ? 'Titel oder Interpret' : 'Nur freitags';
  };

  // Personen
  const count = () => parseInt(guests.value, 10) || 0;
  const setGuests = n => {
    guests.value = Math.max(1, Math.min(cfg.maxPersonen, n));
    $('[data-um="-1"]', form).disabled = count() <= 1; $('[data-um="1"]', form).disabled = count() >= cfg.maxPersonen;
  };
  $$('[data-um]', form).forEach(b => b.addEventListener('click', () => { setGuests(count() + +b.dataset.um); fehler('personen'); }));
  guests.addEventListener('input', () => { guests.value = guests.value.replace(/\D/g, ''); });
  guests.addEventListener('change', () => setGuests(count()));
  guests.addEventListener('keydown', e => { const n = { ArrowUp: 1, ArrowDown: -1 }[e.key]; if (n) { e.preventDefault(); setGuests(count() + n); } });

  // Zusatzfelder
  const open = on => { extra.classList.toggle('offen', on); $('.extra-auf', extra).setAttribute('aria-expanded', on); $('.extra-inhalt', extra).inert = !on; };
  $('.extra-auf', extra).addEventListener('click', () => open(!extra.classList.contains('offen')));

  // Prüfen: Meldung erst beim Absenden, danach verschwindet sie beim Tippen
  const control = f => $(`[data-f="${f}"] :is(input,textarea,button.box)`, form);
  const fehler = (f, text = '') => {
    const box = $(`[data-f="${f}"]`, form); if (!box) return;
    box.classList.toggle('falsch', !!text); $('.err', box).textContent = text;
    if (text) control(f).setAttribute('aria-invalid', 'true'); else control(f).removeAttribute('aria-invalid');
  };
  const pruefen = () => {
    const v = form.elements, mail = v.email.value.trim(), tel = v.telefon.value.trim(), e = {};
    if (!datum || !frei(datum)) e.datum = 'Bitte wählen Sie einen Tag.';
    if (datum && slots(datum).length && !zeit) e.zeit = 'Bitte wählen Sie eine Uhrzeit.';
    if (v.name.value.trim().length < 2) e.name = 'Bitte tragen Sie Ihren Namen ein.';
    if (count() < 1) e.personen = 'Für wie viele Personen?';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(mail)) e.email = mail ? 'Diese E-Mail-Adresse ist unvollständig.' : 'Bitte tragen Sie Ihre E-Mail-Adresse ein.';
    if (tel && tel.replace(/\D/g, '').length < 6) e.telefon = 'Diese Nummer ist zu kurz.';
    return e;
  };
  const zeigen = e => {
    ['datum', 'zeit', 'name', 'personen', 'email', 'telefon', 'lied', 'wunsch'].forEach(f => fehler(f, e[f]));
    const f = Object.keys(e).find(control);
    if (e.lied || e.wunsch) open(true);
    if (f) control(f).focus();
  };
  form.addEventListener('input', e => { const f = e.target.closest('[data-f]'); if (f) fehler(f.dataset.f); });

  // Senden
  const laden = on => { busy = on; form.classList.toggle('laedt', on); form.setAttribute('aria-busy', on); send.setAttribute('aria-disabled', on); $('span', send).textContent = on ? 'Wird gesendet …' : 'Reservierung anfragen'; };
  const pech = text => {
    panne.innerHTML = '<strong></strong><span></span>';
    $('strong', panne).textContent = text;
    $('span', panne).innerHTML = 'Ihre Angaben stehen noch hier. Oder rufen Sie uns an: <a href="tel:+4921313666772">02131 3666772</a>';
    panne.hidden = false;
  };
  form.addEventListener('submit', async ev => {
    ev.preventDefault();
    if (busy) return;
    panne.hidden = true;
    const e = pruefen(); zeigen(e);
    if (Object.keys(e).length) return;
    // GitHub Pages hat kein PHP: In der Vorschau verlassen die Angaben den Browser nicht
    if (location.hostname.endsWith('.github.io')) return pech('Das ist eine Vorschau. Hier wird noch nichts gesendet.');
    const v = form.elements, data = {
      datum, zeit, personen: count(), name: v.name.value.trim(), email: v.email.value.trim(), telefon: v.telefon.value.trim(),
      lied: song.disabled ? '' : song.value.trim(), wunsch: wish.value.trim(), adresse2: v.adresse2.value, dauer: Date.now() - since,
    };
    laden(true);
    try {
      const r = await fetch(form.action, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(data), signal: AbortSignal.timeout(25000) });
      const a = await r.json().catch(() => ({}));
      if (r.ok && a.ok === true) fertig(data, a.bestaetigung);
      else if (r.status === 422 && a.fehler) zeigen(a.fehler);
      else pech(a.meldung || 'Die Anfrage ist nicht angekommen. Bitte versuchen Sie es noch einmal.');
    } catch { pech('Keine Verbindung. Bitte versuchen Sie es noch einmal.'); }
    laden(false);
  });
  const fertig = (d, post) => {
    $('#b-danke-was').textContent = `${lang(d.datum)}${d.zeit ? ', ' + uhr(d.datum, d.zeit) : ''}, ${d.personen === 1 ? 'eine Person' : d.personen + ' Personen'}. Ihr Tisch ist noch nicht fest: Wir prüfen den Abend und melden uns bei Ihnen.`;
    $('#b-danke-post').textContent = post ? `Eine Eingangsbestätigung geht an ${d.email}.` : `Die Eingangsbestätigung an ${d.email} konnten wir nicht senden. Ihre Anfrage haben wir trotzdem.`;
    danke.style.minHeight = innerWidth > 820 ? form.offsetHeight + 'px' : '';
    form.hidden = true; danke.hidden = false; danke.focus({ preventScroll: true });
    if (danke.getBoundingClientRect().top < 0) danke.scrollIntoView({ block: 'center' });
  };
  $('#b-neu').addEventListener('click', () => {
    setDate(''); wish.value = lied = ''; open(false); since = Date.now();
    danke.hidden = true; form.hidden = false; fDate.focus();
  });

  // Die Karaoke-Bühne weiter oben füllt die Maske vor
  $('#song-form').addEventListener('submit', e => {
    e.preventDefault();
    let s = today(); while (s < last() && !(art(s) === 'fr' && frei(s))) s = plus(s, 1);
    danke.hidden = true; form.hidden = false;
    $('#b-name').value ||= sName.value.trim(); setDate(s); song.value = sSong.value.trim(); if (song.value) open(true);
    $('#reservieren').scrollIntoView(); $('#b-name').focus({ preventScroll: true });
  });

  setDate(''); setGuests(2);
}
