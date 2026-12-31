import { UHREN, euro, KONTAKT } from './daten.js';
const $ = (i) => document.getElementById(i), f = document.querySelector('form.formular'), art = f.dataset.art, danke = $('danke');
document.querySelectorAll('[data-test]').forEach((e) => e.hidden = !!KONTAKT);

// Bestellung: gewähltes Modell und Summe
const gewaehlt = () => UHREN.find((u) => u.id === f.elements.modell?.value);
if (f.elements.modell) {
  const m = new URLSearchParams(location.search).get('m'), wahl = UHREN.find((u) => u.id === m) ?? UHREN.find((u) => m && u.id.startsWith(m)); if (wahl) f.elements.modell.value = wahl.id;
  const kleine = document.querySelector('.nurmobil');
  const zeige = () => { const u = gewaehlt(); $('bild').src = `m/uhren/${u.id}-klein.webp`; $('bild').alt = u.name; $('titel').textContent = u.name; $('betrag').textContent = euro(u.preis); kleine.innerHTML = document.querySelector('aside dl').outerHTML.replace(' id="betrag"', ''); };
  zeige(); f.addEventListener('change', (e) => { if (e.target.name === 'modell') { zeige(); history.replaceState(null, '', '?m=' + e.target.value); } }); addEventListener('pageshow', zeige);
}

const TEXT = { name: 'Bitte tragen Sie Ihren Namen ein.', strasse: 'Bitte tragen Sie Straße und Hausnummer ein.', plz: 'Die Postleitzahl hat fünf Ziffern.', ort: 'Bitte tragen Sie den Ort ein.', email: 'Bitte prüfen Sie die E-Mail-Adresse, zum Beispiel name@beispiel.de.', telefon: 'Bitte tragen Sie eine Telefonnummer mit Vorwahl ein.', nachricht: 'Bitte schreiben Sie uns kurz, worum es geht.', nummer: 'Bitte nennen Sie Bestellnummer oder Modell.' };
const eingaben = [...f.querySelectorAll('.feld input,.feld textarea')];
const gut = (e) => { const w = e.value.trim(); return !!w && e.validity.valid && (e.name !== 'strasse' || /\d/.test(w)) && (e.name !== 'telefon' || w.replace(/\D/g, '').length > 5) && (e.name !== 'email' || /^\S+@\S+\.\S{2,}$/.test(w)); };
const pruefe = (e) => { const ok = gut(e), p = $(e.id + '-f'), h = $(e.id + '-h'); p.hidden = ok; p.textContent = ok ? '' : TEXT[e.name]; e.setAttribute('aria-invalid', !ok); const b = [h?.id, !ok && p.id].filter(Boolean).join(' '); b ? e.setAttribute('aria-describedby', b) : e.removeAttribute('aria-describedby'); return ok; };
// Leuchtpunkt am Feld und Adresszettel folgen der Eingabe
const zettel = $('zettel'), folge = () => { eingaben.forEach((e) => e.parentElement.classList.toggle('gut', gut(e))); if (!zettel) return;
  const w = (n) => f.elements[n].value.trim(), z = [[w('name'), 'Vor- und Nachname'], [w('strasse'), 'Straße und Hausnummer'], [[w('plz'), w('ort')].filter(Boolean).join(' '), 'Postleitzahl und Ort']];
  zettel.replaceChildren(...z.map(([t, leer]) => Object.assign(document.createElement('span'), { textContent: t || leer, className: t ? '' : 'leer' }))); };
f.addEventListener('input', folge); addEventListener('pageshow', folge); folge();
eingaben.forEach((e) => { e.addEventListener('blur', () => e.value && pruefe(e)); e.addEventListener('input', () => { if (e.getAttribute('aria-invalid') === 'true') pruefe(e); }); });

f.addEventListener('submit', (ev) => {
  ev.preventDefault(); if (f.elements.website.value) return;
  const falsch = eingaben.filter((e) => !pruefe(e)); $('fehlersumme').hidden = !falsch.length;
  if (falsch.length) { $('fehlersumme').textContent = falsch.length === 1 ? 'Ein Feld fehlt noch oder stimmt nicht.' : `${falsch.length} Felder fehlen noch oder stimmen nicht.`; falsch[0].focus(); return; }
  const u = gewaehlt(), zeilen = [u && `Uhr: ${u.name}, Referenz ${u.ref}, ${euro(u.preis)}`, ...eingaben.map((e) => `${f.querySelector(`label[for=${e.id}]`).textContent}: ${e.value.trim()}`)].filter(Boolean);
  // shortcut: Versand über das E-Mail-Programm, bis ein Server Bestellungen annimmt und bestätigt
  if (KONTAKT) location.href = `mailto:${KONTAKT}?subject=${encodeURIComponent(art + (u ? ' ' + u.name : ''))}&body=${encodeURIComponent(zeilen.join('\n'))}`;
  const h = document.createElement('h2'), p = document.createElement('p'), l = document.createElement('ul'), z = document.createElement('button');
  h.textContent = KONTAKT ? 'Fast fertig' : 'Test abgeschlossen'; p.textContent = KONTAKT ? 'Ihr E-Mail-Programm hat sich mit dem fertigen Text geöffnet. Bitte senden Sie die E-Mail ab.' : `Im echten Betrieb ginge jetzt Ihre ${art === 'Widerruf' ? 'Erklärung' : art} an uns. Heute wurde nichts gesendet und nichts gespeichert.`;
  l.append(...zeilen.map((t) => { const li = document.createElement('li'); li.textContent = t; return li; })); z.className = 'knopf'; z.type = 'button'; z.textContent = 'Angaben ändern';
  const teil = f.closest('.kasse') ?? f; z.onclick = () => { danke.hidden = true; teil.hidden = false; eingaben[0].focus(); };
  danke.replaceChildren(h, p, l, z); teil.hidden = true; danke.hidden = false; danke.scrollIntoView({ block: 'start', behavior: 'instant' }); danke.focus({ preventScroll: true });
});
