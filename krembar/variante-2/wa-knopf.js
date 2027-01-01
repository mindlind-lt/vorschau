// Der feste WhatsApp-Knopf macht Platz, wo schon einer steht: Kopf, erster Bildschirm und Anfrage
{
  const fest = document.querySelector('.wa-fest'), da = new Set();
  fest.classList.add('weg');
  const io = new IntersectionObserver(es => { es.forEach(e => da[e.isIntersecting ? 'add' : 'delete'](e.target)); fest.classList.toggle('weg', da.size > 0); }, { rootMargin: '0px 0px -15% 0px' });
  document.querySelectorAll('.top,.hero,.feier-start,.tisch,.feier-ende').forEach(el => io.observe(el));
}
