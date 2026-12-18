import * as T from './vendor/three.module.min.js';
import { OrbitControls } from './vendor/jsm/OrbitControls.js';
import { RoundedBoxGeometry } from './vendor/jsm/RoundedBoxGeometry.js';

const TAU = Math.PI * 2, F = 'Archivo, sans-serif';
const pol = (r, a) => [Math.sin(a) * r, Math.cos(a) * r];   // Uhrzeigersinn ab 12 Uhr

function leinwand(n, malen) {
  const c = document.createElement('canvas'); c.width = c.height = n;
  const g = c.getContext('2d'); g.translate(n / 2, n / 2); malen(g, n / 2);
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t;
}
const form = (pts) => new T.Shape(pts.map((p) => new T.Vector2(...p)));
const pressen = (s, tiefe, fase = .06) => new T.ExtrudeGeometry(s, { depth: tiefe, bevelEnabled: fase > 0, bevelSize: fase, bevelThickness: fase, bevelSegments: 2, curveSegments: 48 });
const drehteil = (pts, n = 160) => new T.LatheGeometry(pts.map((p) => new T.Vector2(...p)), n).rotateX(Math.PI / 2);

// Studio: dunkler Raum, weiche Lichtflächen. Stahl lebt von harten Wechseln zwischen Hell und Schwarz.
export function studio(renderer) {
  const s = new T.Scene(); s.background = new T.Color(.05, .054, .06);
  // Lichtflächen mit weichem Verlauf, damit plane Flächen nicht einfarbig wirken
  const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'), v = g.createLinearGradient(0, 0, 128, 0);
  v.addColorStop(0, '#111'); v.addColorStop(.35, '#fff'); v.addColorStop(.6, '#fff'); v.addColorStop(1, '#222'); g.fillStyle = v; g.fillRect(0, 0, 128, 128); const vt = new T.CanvasTexture(c);
  const licht = (w, h, x, y, z, i, farbe = 0xffffff) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map: vt, color: new T.Color(farbe).multiplyScalar(i), side: T.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m); };
  licht(12, 5, 0, 8, 4, 5.5); licht(4, 12, -8, 1, 3, 8); licht(3, 11, 8, 2, 2, 7, 0xffead2); licht(3.2, 9, 4.2, 2, 8.5, 5); licht(4.5, 8, -4.5, 3, 8, 3.6);
  licht(10, 2.5, 0, -7, 5, 2.2); licht(9, 8, 2, 3, -9, 8, 0xe6ecf6); licht(3, 3, 1, -4, 9, .7);
  const p = new T.PMREMGenerator(renderer), t = p.fromScene(s, .025).texture; p.dispose(); return t;
}

function zifferblatt(u, R) {
  const hell = u.id === 'daytona', schrift = hell ? '#17191a' : '#f1efe8';
  return leinwand(2048, (g, h) => {
    const k = h / R;
    if (u.sonne) {
      const c = g.createConicGradient(0, 0, 0);
      for (let i = 0; i <= 8; i++) c.addColorStop(i / 8, i % 2 ? '#2f66b4' : '#0c2346');
      g.fillStyle = c;
    } else g.fillStyle = u.zb;
    g.fillRect(-h, -h, 2 * h, 2 * h);
    g.strokeStyle = schrift; g.fillStyle = schrift; g.textAlign = 'center'; g.textBaseline = 'middle';
    for (let i = 0; i < 60; i++) { const a = i / 60 * TAU, l = i % 5 ? .7 : 1.1; g.lineWidth = (i % 5 ? .1 : .2) * k; g.beginPath(); g.moveTo(...pol((R - .35) * k, a)); g.lineTo(...pol((R - .35 - l) * k, a)); g.stroke(); }
    g.font = `500 ${1.15 * k}px ${F}`;
    const [a, b] = { submariner: ['Submariner', '300 m'], gmt: ['GMT', 'Zweite Zeitzone'], datejust: ['Datejust', 'Automatik'], daytona: ['Daytona', ''], explorer: ['Explorer', 'Automatik'] }[u.id];
    if (!u.chrono) { g.fillText(a, 0, 4.6 * k); g.font = `400 ${.92 * k}px ${F}`; g.fillText(b, 0, 6 * k); }
    else { g.fillText(a, 0, -7 * k); }
    if (u.marken === 'ziffern') { g.font = `500 ${4.6 * k}px ${F}`; g.fillText('3', 10.1 * k, .2 * k); g.fillText('9', -10.1 * k, .2 * k); g.fillText('6', 0, 10.2 * k); }
    if (u.chrono) for (const [x, y, n] of [[5.9, 0, 30], [-5.9, 0, 12], [0, 5.9, 60]]) {
      g.save(); g.translate(x * k, y * k); g.lineWidth = .95 * k; g.strokeStyle = '#141617'; g.beginPath(); g.arc(0, 0, 3.15 * k, 0, TAU); g.stroke();
      g.strokeStyle = '#eeece6'; g.lineWidth = .11 * k;
      for (let i = 0; i < 12; i++) { const w = i / 12 * TAU; g.beginPath(); g.moveTo(...pol(2.8 * k, w)); g.lineTo(...pol(3.5 * k, w)); g.stroke(); }
      g.restore();
    }
    if (u.datum) { g.fillStyle = '#f4f2ec'; g.fillRect(8.7 * k, -1.35 * k, 3.5 * k, 2.7 * k); g.fillStyle = '#111'; g.font = `600 ${2.15 * k}px ${F}`; g.fillText(String(new Date().getDate()), 10.45 * k, .1 * k); }
  });
}

function luenettenbild(u, R) {
  return leinwand(2048, (g, h) => {
    const k = h / R, m = (R + 15.7) / 2;
    g.fillStyle = '#0a0b0c'; g.fillRect(-h, -h, 2 * h, 2 * h);
    if (u.lunette === 'gmt') { g.fillStyle = '#a3161f'; g.fillRect(-h, 0, 2 * h, h); g.fillStyle = '#16356f'; g.fillRect(-h, -h, 2 * h, h); g.save(); g.rotate(0); g.restore(); // Tag unten rot, Nacht oben blau
    }
    g.fillStyle = g.strokeStyle = '#dcdad4'; g.textAlign = 'center'; g.textBaseline = 'middle';
    const text = (s, a, gr) => { g.save(); g.rotate(a); g.translate(0, -m * k); g.font = `600 ${gr * k}px ${F}`; g.fillText(s, 0, .12 * k); g.restore(); };
    const strich = (a, b, l) => { g.save(); g.rotate(a); g.fillRect(-b / 2 * k, -(m + l / 2) * k, b * k, l * k); g.restore(); };
    const dreieck = () => { g.beginPath(); g.moveTo(-1.35 * k, -(m + 1.25) * k); g.lineTo(1.35 * k, -(m + 1.25) * k); g.lineTo(0, -(m - 1.25) * k); g.fill(); };
    if (u.lunette === 'taucher') { dreieck(); for (let i = 1; i < 12; i++) i % 2 ? strich(i / 12 * TAU, .75, 2.2) : text(String(i * 5), i / 12 * TAU, 2.7); for (let i = 1; i < 15; i++) if (i % 5) strich(i / 60 * TAU, .22, 1.5); }
    if (u.lunette === 'gmt') { dreieck(); for (let i = 1; i < 12; i++) text(String(i * 2), i / 12 * TAU, 2.5); for (let i = 0; i < 12; i++) { g.save(); g.rotate((i + .5) / 12 * TAU); g.beginPath(); g.arc(0, -m * k, .32 * k, 0, TAU); g.fill(); g.restore(); } }
    if (u.lunette === 'tachy') for (const v of [60, 65, 70, 75, 80, 90, 100, 110, 120, 140, 160, 180, 200, 240, 300, 400]) { text(String(v), 60 / v * TAU, 1.35); }
  });
}

// Gehäuseflanke als Loft von Horn zu Horn. Drei Geometrien: gebürstete Oberseite, polierte Fase, polierte Seite.
function flanke(s) {
  const N = 72, teile = [[], [], []], uv = [[], [], []];
  const q = (i) => {
    const y = -24 + 48 * i / N, t = Math.abs(y) / 24, f = Math.pow(Math.max(0, (t - .38) / .62), 1.75);
    const xo = 20.2 - 5.8 * Math.pow(t, 1.65), xi = 10.4, oben = 2.95 - 6.3 * f, unten = -4.3 - 2.6 * f, rund = t > .965 ? 1.2 * Math.pow((t - .965) / .035, 2) : 0;
    const fase = .55 + .9 * Math.pow(t, 2);
    return [[xi, oben - rund, y], [xo - fase, oben - rund, y], [xo, oben - fase * .8 - rund, y], [xo + .05, unten + .6, y], [xo - .9, unten, y], [xi, unten, y]].map(([x, z, yy]) => [x * s, yy, z]);
  };
  const legen = (k, a, b, c, d) => { const r = s > 0 ? [a, b, c, a, c, d] : [a, c, b, a, d, c]; for (const p of r) { teile[k].push(...p); uv[k].push(p[0] / 12, p[1] / 12); } };
  for (let i = 0; i < N; i++) { const A = q(i), B = q(i + 1); [0, 1, 2, 2, 2].forEach((k, e) => legen(k, A[e], A[e + 1], B[e + 1], B[e])); legen(2, A[5], A[0], B[0], B[5]); }
  for (const e of [0, N]) { const A = q(e); for (let n = 1; n < 5; n++) e ? legen(2, A[0], A[n], A[n + 1], A[n + 1]) : legen(2, A[0], A[n + 1], A[n], A[n]); }
  return teile.map((p, k) => { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv[k], 2)); g.computeVertexNormals(); return glatt(g); });
}
// Normalen nur über flache Kanten mitteln, harte Kanten bleiben scharf
function glatt(g, grenze = .9) {
  const p = g.attributes.position, n = g.attributes.normal, m = new Map(), key = (i) => [p.getX(i), p.getY(i), p.getZ(i)].map((v) => v.toFixed(2)).join();
  for (let i = 0; i < p.count; i++) { const k = key(i); m.has(k) ? m.get(k).push(i) : m.set(k, [i]); }
  const alt = n.clone(), a = new T.Vector3(), b = new T.Vector3(), c = new T.Vector3();
  for (let i = 0; i < p.count; i++) { a.fromBufferAttribute(alt, i); c.set(0, 0, 0); for (const j of m.get(key(i))) { b.fromBufferAttribute(alt, j); if (a.dot(b) > grenze) c.add(b); } c.normalize(); n.setXYZ(i, c.x, c.y, c.z); }
  return g;
}
let schliffBild;
const schliff = () => schliffBild ??= (() => {
  const c = document.createElement('canvas'); c.width = c.height = 512; const g = c.getContext('2d'); g.fillStyle = '#909090'; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 5200; i++) { const v = 90 + Math.random() * 130 | 0; g.fillStyle = `rgba(${v},${v},${v},.35)`; g.fillRect(Math.random() * 512, Math.random() * 640 - 128, .5 + Math.random(), 60 + Math.random() * 200); }
  const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = 8; return t;
})();

// Riffelung: alle Kanten laufen auf einen Punkt der Achse zu, dadurch ist jede Facette eben
function riffel(N = 72) {
  const p = [], ri = 16.1, ra = 20.1, punkt = (r, a, j, z) => [...pol(r, a), z ?? 11.9 - r * .385 + (j % 2 ? .42 : -.42) * r / 18];
  for (let j = 0; j < N * 2; j++) {
    const a = j / (N * 2) * TAU, b = (j + 1) / (N * 2) * TAU;
    const A = punkt(ri, a, j), B = punkt(ra, a, j), C = punkt(ra, b, j + 1), D = punkt(ri, b, j + 1), E = punkt(ra, a, j, 2.7), F2 = punkt(ra, b, j, 2.7);
    p.push(...A, ...C, ...B, ...A, ...D, ...C, ...B, ...F2, ...E, ...B, ...C, ...F2);
  }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.computeVertexNormals(); return g;
}

const zahnrad = (r, tiefe, n, zahn, loch) => {
  const s = form(Array.from({ length: n * 4 }, (_, i) => pol(r + ([0, 1, 1, 0][i % 4] ? zahn : 0), i / (n * 4) * TAU)));
  if (loch) s.holes.push(new T.Path().absarc(0, 0, loch, 0, TAU, true));
  return pressen(s, tiefe, .12);
};

export function baueUhr(u) {
  const G = new T.Group();
  const metall = (r, f = 0xd9dadb) => new T.MeshPhysicalMaterial({ color: f, metalness: 1, roughness: r, envMapIntensity: 1.15 });
  const poliert = metall(.07), matt = metall(.3, 0xb4b6b9), blank = metall(.05, 0xeeeeec);
  Object.assign(matt, { roughnessMap: schliff(), bumpMap: schliff(), bumpScale: .6, roughness: .5 });
  const leucht = new T.MeshStandardMaterial({ color: 0xf2f3e8, roughness: .6 });
  const add = (g, m, z = 0, zu = G) => { const o = new T.Mesh(g, m); o.position.z = z; o.castShadow = !m.transparent; o.receiveShadow = true; zu.add(o); return o; };

  for (const s of [1, -1]) flanke(s).forEach((g, k) => add(g, k ? poliert : matt));
  add(drehteil([[0, 2.9], [20.1, 2.9], [20.1, -4], [0, -4]]), poliert);
  if (['taucher', 'gmt', 'tachy'].includes(u.lunette)) for (const s of [1, -1]) { const k = add(new RoundedBoxGeometry(3.4, 4.6, 5, 5, 1.1), poliert, -.7); k.position.x = 20.5; k.position.y = s * 5.1; k.rotation.z = s * .22; }
  add(drehteil([[0, -6.6], [15.5, -6.5], [17.2, -5.6], [17.8, -3.8]]), poliert);
  add(zahnrad(16.7, 1.1, 90, .25), matt, -6);

  // Lünette
  const aussen = 19.2;
  if (u.lunette === 'riffel') { add(riffel(), new T.MeshPhysicalMaterial({ color: 0xf6f3ee, metalness: 1, roughness: .05, flatShading: true, envMapIntensity: 1.5 })); add(drehteil([[16.3, 5], [16.2, 6.1], [15.7, 6.35], [15.1, 6], [15.1, 3]]), poliert); }
  else if (u.lunette === 'glatt') add(drehteil([[20.6, 2.7], [20.4, 3.6], [19.2, 4.9], [17.2, 5.8], [15.5, 6], [15.2, 5.6], [15.2, 3]]), poliert);
  else {
    if (u.lunette === 'tachy') add(drehteil([[20.5, 2.7], [20.5, 4.2], [19.8, 5], [19.2, 5.1]]), poliert);
    else add(zahnrad(20, 1.7, 120, .3, 15.4), poliert, 3);
    const r = new T.RingGeometry(15.7, aussen, 160, 2), a = r.attributes.position;
    for (let i = 0; i < a.count; i++) a.setZ(i, 5.95 - (Math.hypot(a.getX(i), a.getY(i)) - 15.7) * .22);
    r.computeVertexNormals();
    add(r, new T.MeshPhysicalMaterial({ map: luenettenbild(u, aussen), roughness: .16, clearcoat: 1, clearcoatRoughness: .04, envMapIntensity: .7 }));
    add(drehteil([[15.75, 5.95], [15.4, 6.15], [15.1, 5.9], [15.1, 3]]), poliert);
  }

  // Zifferblatt und Stundenmarken
  const R = 15.1, zz = 3.3;
  add(new T.CircleGeometry(R, 128), new T.MeshPhysicalMaterial({ map: zifferblatt(u, R), roughness: u.sonne ? .32 : .5, metalness: u.sonne ? .55 : 0, clearcoat: .5, clearcoatRoughness: .2, envMapIntensity: .75 }), zz);
  for (let i = 0; i < 12; i++) {
    const a = i / 12 * TAU, o = new T.Group(); G.add(o); o.rotation.z = -a; o.position.z = zz;
    if (u.datum && i === 3) continue;
    if (u.marken === 'ziffern' && [3, 6, 9].includes(i)) continue;
    const balken = (b, l, y) => { add(new RoundedBoxGeometry(b, l, .5, 2, .12), blank, .25, o).position.y = y; add(new T.BoxGeometry(b * .5, l * .84, .06), leucht, .5, o).position.y = y; };
    if (u.marken !== 'stab' && i === 0) { const d = (s) => form([[-1.5 * s, 1.35 * s], [1.5 * s, 1.35 * s], [0, -1.6 * s]]); const m = add(pressen(d(1), .35), blank, .05, o); m.position.y = 11.6; add(pressen(d(.74), .04, 0), leucht, .48, o).position.y = 11.6; }
    else if (u.marken === 'punkte' && i % 3) { const m = add(new T.CylinderGeometry(1.3, 1.35, .5, 40).rotateX(Math.PI / 2), blank, .25, o); m.position.y = 11.4; add(new T.CircleGeometry(1.06, 40), leucht, .515, o).position.y = 11.4; }
    else if (u.marken === 'punkte') balken(1.5, 3.8, 10.7);
    else if (u.marken === 'ziffern') balken(1.1, 2.7, 11.5);
    else balken(u.chrono ? .8 : .85, u.chrono ? 1.9 : 3.5, u.chrono ? 12.1 : 11.2);
  }

  // Zeiger
  const Z = { }, dunkel = new T.MeshStandardMaterial({ color: 0x17191a, roughness: .4 });
  const zeiger = (name, z) => { const o = new T.Group(); o.position.z = zz + z; G.add(o); Z[name] = o; return o; };
  const stab = (o, b, l, hinten = 2.4) => { add(pressen(form([[-b / 2, -hinten], [b / 2, -hinten], [b / 2, l - .8], [0, l], [-b / 2, l - .8]]), .12), blank, 0, o); add(pressen(form([[-b * .24, 2.4], [b * .24, 2.4], [b * .24, l - 1.2], [-b * .24, l - 1.2]]), .03, 0), leucht, .2, o); };
  const std = zeiger('h', .75), min = zeiger('m', 1.15), sek = zeiger('s', 1.5);
  if (u.zeiger === 'mercedes') {
    add(pressen(form([[-.65, -2.4], [.65, -2.4], [.65, 5], [-.65, 5]]), .12), blank, 0, std);
    add(new T.CylinderGeometry(1.95, 1.95, .24, 48).rotateX(Math.PI / 2), blank, .06, std).position.y = 6.2;
    add(new T.CircleGeometry(1.6, 48), leucht, .2, std).position.y = 6.2;
    for (let i = 0; i < 3; i++) { const m = add(new T.BoxGeometry(.34, 1.7, .08), blank, .21, std); const [x, y] = pol(.85, i / 3 * TAU + Math.PI); m.position.x = x; m.position.y = 6.2 + y; m.rotation.z = -(i / 3 * TAU + Math.PI); }
    add(pressen(form([[-.75, 7.9], [.75, 7.9], [0, 9.6]]), .12), blank, 0, std);
  } else stab(std, 1.35, 8.8);
  stab(min, u.zeiger === 'mercedes' ? 1.55 : 1.2, 13);
  add(pressen(form([[-.13, -4.2], [.13, -4.2], [.08, 13.4], [-.08, 13.4]]), .06, 0), blank, 0, sek);
  if (u.zeiger === 'mercedes') { add(new T.CylinderGeometry(.75, .75, .16, 32).rotateX(Math.PI / 2), blank, .04, sek).position.y = 8.9; add(new T.CircleGeometry(.52, 32), leucht, .14, sek).position.y = 8.9; }
  if (u.gmt) { const rot = new T.MeshStandardMaterial({ color: 0xc81e24, roughness: .35 }), o = zeiger('g', .4); add(pressen(form([[-.18, 0], [.18, 0], [.18, 11], [-.18, 11]]), .06, 0), rot, 0, o); add(pressen(form([[-1.2, 10.8], [1.2, 10.8], [0, 13]]), .08, 0), rot, 0, o); }
  if (u.chrono) for (const [x, y, a] of [[5.9, 0, .4], [-5.9, 0, 2.1], [0, -5.9, 4]]) { const m = add(pressen(form([[-.16, -.8], [.16, -.8], [.06, 2.7], [-.06, 2.7]]), .04, 0), dunkel, zz + .2); m.position.x = x; m.position.y = y; m.rotation.z = -a; }
  add(new T.CylinderGeometry(.85, .85, 1.5, 40).rotateX(Math.PI / 2), blank, zz + 1.1);

  // Glas, Lupe, Krone
  const glas = new T.MeshPhysicalMaterial({ color: 0xffffff, transparent: true, opacity: .07, roughness: .02, metalness: 0, envMapIntensity: 1.1, depthWrite: false });
  add(drehteil([[0, 6.45], [13.6, 6.42], [14.8, 6.3], [15.1, 5.9]]), glas).renderOrder = 2;
  if (u.datum) { const l = add(new RoundedBoxGeometry(5.2, 4.2, .9, 6, .45), glas.clone(), 6.7); l.material.opacity = .13; l.position.x = 10.45; l.renderOrder = 3; }
  const krone = new T.Group(); krone.rotation.y = Math.PI / 2; krone.position.set(21, 0, -.6); G.add(krone);
  add(zahnrad(2.9, 3.2, 26, .3), poliert, 1, krone); add(new T.CylinderGeometry(2.1, 2.1, 2, 32).rotateX(Math.PI / 2), matt, .6, krone);
  if (u.chrono) for (const s of [1, -1]) { const a = s * .5, d = new T.Group(); d.position.set(Math.cos(a) * 20.4, Math.sin(a) * 20.4, -.6); d.rotation.set(0, Math.PI / 2, 0); d.rotation.order = 'ZYX'; d.rotation.z = a; G.add(d); add(new T.CylinderGeometry(1.5, 1.5, 3, 32).rotateX(Math.PI / 2), matt, 1, d); add(new T.CylinderGeometry(2, 2, 1.4, 40).rotateX(Math.PI / 2), poliert, 3, d); }

  // Band entlang einer flachen Schlaufe, Teilung nach Bogenlänge
  const bahn = (t) => { const c = Math.cos(t); return [27 * Math.sin(t), -24 + 24 * Math.sign(c) * Math.pow(Math.abs(c), .62)]; };
  const start = 40 * Math.PI / 180, proben = [], N = 1400; let lang = 0, vor = bahn(start);
  for (let i = 0; i <= N; i++) { const t = start + (TAU - 2 * start) * i / N, p = bahn(t); lang += Math.hypot(p[0] - vor[0], p[1] - vor[1]); proben.push([lang, ...p]); vor = p; }
  const bei = (s) => { let i = proben.findIndex((p) => p[0] >= s); if (i < 1) i = s <= 0 ? 1 : N; return proben[i]; };
  const jub = u.band === 'jubile', n = Math.round(lang / (jub ? 4.7 : 6.1)), h = lang / n;
  const spalten = jub ? [[-7.75, 4.5, 0, matt, 2.9], [-3.55, 3.5, .5, poliert, 3.2], [0, 3.5, .5, poliert, 3.2], [3.55, 3.5, .5, poliert, 3.2], [7.75, 4.5, 0, matt, 2.9]]
    : [[-7.2, 5.5, 0, matt, 3], [0, 8.6, .5, u.poliert ? poliert : matt, 3], [7.2, 5.5, 0, matt, 3]];
  const M = new T.Matrix4(), q = new T.Quaternion(), X = new T.Vector3(1, 0, 0);
  for (const [x, b, versatz, mat, dick] of spalten) {
    const inst = new T.InstancedMesh(new RoundedBoxGeometry(b - .12, h - .14, dick, 4, jub && versatz ? 1.1 : .55), mat, n);
    for (let i = 0; i < n; i++) {
      const s = Math.min(lang - .1, (i + .5 + versatz) * h), [, y, z] = bei(s), [, y2, z2] = bei(Math.min(lang, s + .6)), [, y1, z1] = bei(Math.max(0, s - .6));
      const w = 1 - .2 * Math.sin(Math.PI * Math.min(1, Math.max(0, s / lang)));
      q.setFromAxisAngle(X, Math.atan2(z2 - z1, y2 - y1));
      inst.setMatrixAt(i, M.compose(new T.Vector3(x * w, y, z), q, new T.Vector3(w, 1, 1)));
    }
    inst.castShadow = inst.receiveShadow = true; G.add(inst);
  }
  for (const s of [1, -1]) for (const [x, b, , mat] of spalten) { const a = add(new RoundedBoxGeometry(b - .06 + (Math.abs(x) > 5 ? .5 : 0), 8.4, 4, 4, .5), mat, -2.75); a.position.x = x * 1.02; a.position.y = s * 20.1; a.rotation.x = -s * .46; }
  G.scale.setScalar(u.d / 41);
  G.userData.stellen = (t = new Date()) => {
    const s = t.getSeconds() + t.getMilliseconds() / 1000, m = t.getMinutes() + s / 60, st = t.getHours() + m / 60;
    Z.h.rotation.z = -st / 12 * TAU; Z.m.rotation.z = -m / 60 * TAU; Z.s.rotation.z = u.chrono ? 0 : -Math.floor(s * 8) / 8 / 60 * TAU; if (Z.g) Z.g.rotation.z = -st / 24 * TAU;
  };
  return G;
}

export async function buehne(canvas, u, { abstand = 150, blick = [.5, .22] } = {}) {
  await Promise.all([document.fonts.load('600 20px Archivo'), document.fonts.load('400 20px Archivo')]);
  const ruhig = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const r = new T.WebGLRenderer({ canvas, antialias: true, alpha: true });
  r.toneMapping = T.ACESFilmicToneMapping; r.toneMappingExposure = 1.02; r.setPixelRatio(Math.min(devicePixelRatio, 2));
  const szene = new T.Scene(); szene.environment = studio(r);
  r.shadowMap.enabled = true; r.shadowMap.type = T.PCFSoftShadowMap;
  const sonne = new T.DirectionalLight(0xffffff, 2.2); sonne.position.set(-45, 70, 90); sonne.castShadow = true; sonne.shadow.mapSize.set(2048, 2048); Object.assign(sonne.shadow.camera, { left: -32, right: 32, top: 32, bottom: -32, near: 20, far: 220 }); sonne.shadow.bias = -.0008; sonne.shadow.normalBias = .04; sonne.shadow.radius = 3; szene.add(sonne);
  const kam = new T.PerspectiveCamera(26, 1, 1, 600), c = new OrbitControls(kam, canvas);
  c.target.set(0, 0, -9); c.enablePan = c.enableZoom = false; c.enableDamping = true; c.dampingFactor = .06; c.rotateSpeed = .8;
  c.minPolarAngle = .5; c.maxPolarAngle = 2.5; canvas.style.touchAction = 'pan-y';
  let uhr, alt, dreh = 0, sichtbar = true, zuletzt = 0, hand = false;
  c.addEventListener('start', () => { hand = true; canvas.dispatchEvent(new Event('gedreht')); });
  const ansicht = (a, b) => { const d = abstand * (kam.aspect < .9 ? 1.12 / Math.max(.6, kam.aspect) * .8 : 1); kam.position.set(Math.sin(a) * Math.cos(b) * d, Math.sin(b) * d, -9 + Math.cos(a) * Math.cos(b) * d); };
  const zeige = (n) => {
    if (uhr) { alt = uhr; szene.remove(alt); alt.traverse((o) => { o.geometry?.dispose(); if (o.material) { o.material.map?.dispose(); o.material.dispose(); } }); }
    uhr = baueUhr(n); szene.add(uhr); dreh = ruhig || !alt ? 0 : -2.6;
  };
  const groesse = () => { const w = canvas.clientWidth, h = canvas.clientHeight; if (!w || !h) return; r.setSize(w, h, false); kam.aspect = w / h; kam.updateProjectionMatrix(); if (!hand) ansicht(...blick); };
  new ResizeObserver(groesse).observe(canvas); groesse(); zeige(u);
  new IntersectionObserver(([e]) => { sichtbar = e.isIntersecting; }).observe(canvas);
  r.setAnimationLoop((t) => {
    if (!sichtbar) return; const dt = Math.min(.05, (t - zuletzt) / 1000); zuletzt = t;
    dreh *= Math.exp(-dt * 3.2); uhr.rotation.y = dreh + (ruhig || hand ? 0 : Math.sin(t / 2600) * .22);
    uhr.userData.stellen(); c.update(); r.render(szene, kam);
  });
  canvas.tabIndex = 0;
  canvas.addEventListener('keydown', (e) => { const a = { ArrowLeft: -.2, ArrowRight: .2 }[e.key]; if (!a) return; e.preventDefault(); hand = true; kam.position.sub(c.target).applyAxisAngle(new T.Vector3(0, 1, 0), a).add(c.target); });
  return { zeige, ansicht: (a, b) => { hand = true; ansicht(a, b); } };
}
