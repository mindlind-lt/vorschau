const $ = (i) => document.getElementById(i), u = JSON.parse($('d3').textContent);
// 3D erst auf Wunsch laden
let b; const schau = $('schau'), winkel = document.querySelectorAll('.sicht [data-a]'), knopf = $('drehen');
const zeige = (an) => { schau.classList.toggle('dreid', an); knopf.hidden = an; $('zurueck').hidden = !an; winkel.forEach((k) => k.hidden = !an); };
knopf.onclick = async () => { knopf.disabled = true; knopf.textContent = 'Wird geladen';
  try { b ??= await (await import('./uhr3d.js')).buehne($('uhr'), u, { abstand: 176 }); zeige(true); $('uhr').focus({ preventScroll: true }); knopf.textContent = 'Uhr in 3D drehen'; } catch (e) { console.error(e); knopf.textContent = '3D geht hier leider nicht'; return; }
  knopf.disabled = false; };
$('zurueck').onclick = () => { zeige(false); knopf.focus(); };
$('uhr').addEventListener('gedreht', () => schau.classList.add('fertig'), { once: true });
winkel.forEach((k) => k.onclick = () => b.ansicht(...k.dataset.a.split(',').map(Number)));
