// Kopfzeile: beim Lesen weg, beim Zurückscrollen wieder da
const kopf = document.querySelector('.kopf'); let alt = scrollY;
addEventListener('scroll', () => { const y = Math.max(0, scrollY); if (Math.abs(y - alt) < 6) return; kopf.classList.toggle('kopf-weg', y > alt && y > 80); kopf.classList.toggle('kopf-fest', y > 80); alt = y; }, { passive: true });
