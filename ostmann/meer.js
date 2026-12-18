// Lebendiges Wasser: Film und Uhrenbilder als Textur, Wellen unter dem Zeiger, Flug durch das Zifferblatt, Welle von Uhr zu Uhr
const VS = '#version 300 es\nin vec2 p;out vec2 u;void main(){u=p*.5+.5;gl_Position=vec4(p,0,1);}';
const WELLE = `uniform sampler2D t;uniform vec2 px;uniform vec4 m;uniform float asp;
void main(){vec2 s=texture(t,u).xy;float n=texture(t,u+vec2(px.x,0)).x+texture(t,u-vec2(px.x,0)).x+texture(t,u+vec2(0,px.y)).x+texture(t,u-vec2(0,px.y)).x;
float h=(n*.5-s.y)*.975;vec2 d=u-m.xy;d.x*=asp;h-=m.z*exp(-dot(d,d)*m.w);o=vec4(h,s.x,0,1);}`;
const BILD = `uniform sampler2D t,f,a,b,s;uniform vec2 px,ziel,wo,hell;uniform vec4 kf,ks,dial;uniform float asp,zeit,offen,w,blasen,wort,nass;
float hash(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float rausch(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}
vec2 rand(vec2 q){return clamp(vec2(1.-abs(1.-abs(q.x)),abs(q.y)),.001,.999);}
// Film auf dem Telefon: oberhalb des Bildes läuft der oberste Streifen weich aus
vec2 filmort(vec2 q){if(kf.w<0.&&q.y<.07)q.y=.07*exp((q.y-.07)/.07);return rand(q);}
const vec3 GRUND=vec3(.008,.051,.082);
// Blasen als kleine Linsen: Versatz in xy, Glanz in z
vec3 blase(vec2 p,float g,float v,float menge){p=vec2(p.x*asp,p.y)*g;p.y+=zeit*v*g;vec2 i=floor(p);vec3 r=vec3(0);float z=hash(i+g);
if(z<menge){float k=hash(i+7.1),gr=mix(.08,.3,k*k);vec2 c=.5+(vec2(hash(i+3.3),hash(i+5.7))-.5)*(.9-2.*gr);c.x+=sin(zeit*2.+z*40.)*.05;
vec2 n=(fract(p)-c)/gr;n.y*=1.+.25*k;n.x*=1.-.1*sin(zeit*5.+k*20.);float l=length(n);
if(l<1.){float e=smoothstep(1.,.86,l);r.xy=-n*l*l*gr/g*2.4*e;r.z=e*(pow(l,5.)*(.16+.5*max(0.,-n.y))+.95*smoothstep(.26,.05,length(n-vec2(-.36,-.46)))+.25*smoothstep(.3,.0,length(n-vec2(.3,.5))));}}return r;}
vec3 laden(vec2 p,float tausch){vec2 q=((p-ziel)/mix(.34,1.,offen)+ziel)*ks.xy+ks.zw;vec3 c=mix(texture(a,rand(q)).rgb,texture(b,rand(q)).rgb,tausch);
c=mix(c,GRUND,smoothstep(.86,1.,q.y));float d=hell.x>0.?mix(hell.x,1.,smoothstep(.12,.56,p.x)):mix(1.,-hell.x,smoothstep(.4,.62,p.y));return c*mix(1.,d,offen);}
void main(){vec2 s0=vec2(u.x,1.-u.y);
vec2 n=vec2(texture(t,u+vec2(px.x,0)).x-texture(t,u-vec2(px.x,0)).x,texture(t,u+vec2(0,px.y)).x-texture(t,u-vec2(0,px.y)).x);
vec2 d=vec2(-n.x,n.y)*.13;d/=1.+length(d)*28.;
d+=nass*.0011*vec2(sin(s0.y*11.+zeit*.9)+sin(s0.y*23.-zeit*1.3)*.5,sin(s0.x*9.*asp+zeit*.7));
float tausch=0.,glanz=0.,dichte=blasen;
if(w>0.){vec2 v=(s0-wo)*vec2(asp,1.);float l=length(v),fr=w*(asp+1.15)-l-rausch(s0*vec2(asp,1.)*4.+zeit*.3)*.16;tausch=smoothstep(0.,.025,fr);
float ring=smoothstep(-.03,.03,fr)*(1.-smoothstep(.04,.3,fr));vec2 di=normalize(v+1e-4)/vec2(asp,1.);d-=di*ring*.075*sin(clamp(fr*13.,0.,3.14));glanz+=smoothstep(.0,.03,fr)*(1.-smoothstep(.03,.075,fr))*.2;dichte=max(dichte,ring*.75);}
vec3 B=blase(s0,5.,.07,dichte*.45)+blase(s0+.37,11.,.1,dichte*.7)+blase(s0+.71,22.,.13,dichte*.8);d+=B.xy;
vec2 p=s0+d;vec3 col;
if(offen<1.){float Z=exp(2.35*pow(offen,1.25));vec2 ds=(dial.xy-kf.zw)/kf.xy,dm=mix(ds,ziel,smoothstep(0.,.75,offen));vec2 q=(ds+(p-dm)/Z)*kf.xy+kf.zw;
vec2 e=(q-dial.xy)*vec2(1.,.5625);float g=length(e)/dial.z;vec3 fi=vec3(0);float zug=.045*smoothstep(.05,.5,offen);
if(zug>0.){for(int i=0;i<8;i++)fi+=texture(f,filmort(dial.xy+(q-dial.xy)*(1.-zug*float(i)/8.*min(g,2.)))).rgb;fi/=8.;}else fi=texture(f,filmort(q)).rgb;
if(kf.w<0.&&q.y<.07){vec3 m=vec3(0);for(int i=0;i<8;i++)m+=texture(f,vec2(.22+.08*float(i),.012)).rgb;fi=mix(fi,m/8.,smoothstep(.07,-.06,q.y));}
// im Glas öffnet sich der Laden, von der Mitte her
float loch=(1.-smoothstep(.975,1.,g))*smoothstep(0.,.16,offen*3.4-.16-g*.55-rausch(e*70.+zeit*.4)*.5);
vec2 bieg=e/max(length(e),1e-4)*smoothstep(.72,1.,g)*.07*(1.-offen);vec3 la=loch>0.?laden(p-bieg,tausch):vec3(0);
la*=1.-.55*smoothstep(.8,1.,g)*(1.-offen);col=mix(fi,la,loch);}else col=laden(p,tausch);
float l=dot(n,normalize(vec2(-1.,1.)));col+=vec3(.8,.95,1.)*(smoothstep(.02,.3,l)*.28+glanz);col*=1.-.45*smoothstep(.02,.35,-l);
col+=vec3(.75,.92,1.)*B.z*.55;
if(wort>0.){float z=1.-wort;vec2 q=s0+(d-B.xy)*1.5+B.xy*.25+z*.09*vec2(rausch(s0*9.+zeit)-.5,rausch(s0*9.+40.-zeit)-.5)-vec2(0.,z*.05);float al=texture(s,q).a*wort*smoothstep(z*1.2-.2,z*1.2,rausch(s0*vec2(14.,7.))+.2);col=mix(col,vec3(.96,.98,.98),al);}
o=vec4(col,1);}`;

// Mitte und Größe des Zifferblatts im Film, gemessen mit quelle/verfolgen.py: Sekunde, x, y, Größe
const SPUR = [[3.6, .513, .549, .641], [4.3, .5125, .51, .667], [5, .5105, .5035, .7], [6.1, .508, .494, .76], [7.1, .5086, .4875, .817], [8.1, .508, .478, .879], [9, .508, .474, .93], [9.96, .504, .475, 1]];
export const GLAS = .099;
const spur = (t) => { let i = 1; while (i < SPUR.length - 1 && SPUR[i][0] < t) i++; const a = SPUR[i - 1], b = SPUR[i], k = Math.min(1, Math.max(0, (t - a[0]) / (b[0] - a[0]))); return [1, 2, 3].map((j) => a[j] + (b[j] - a[j]) * k); };

export function meer(c, film, bilder) {
  const g = c.getContext('webgl2', { antialias: false, alpha: false }); if (!g || !g.getExtension('EXT_color_buffer_float')) return null;
  const prog = (f) => { const P = g.createProgram(); for (const [t, s] of [[g.VERTEX_SHADER, VS], [g.FRAGMENT_SHADER, '#version 300 es\nprecision highp float;in vec2 u;out vec4 o;' + f]]) { const S = g.createShader(t); g.shaderSource(S, s); g.compileShader(S); if (!g.getShaderParameter(S, g.COMPILE_STATUS)) throw Error(g.getShaderInfoLog(S)); g.attachShader(P, S); } g.bindAttribLocation(P, 0, 'p'); g.linkProgram(P); const U = {}; for (let i = 0; i < g.getProgramParameter(P, g.ACTIVE_UNIFORMS); i++) { const a = g.getActiveUniform(P, i).name; U[a] = g.getUniformLocation(P, a); } return { P, U }; };
  const W = prog(WELLE), B = prog(BILD);
  g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW); g.enableVertexAttribArray(0); g.vertexAttribPointer(0, 2, g.FLOAT, false, 0, 0);
  const tex = () => { const t = g.createTexture(); g.bindTexture(g.TEXTURE_2D, t); for (const [a, b] of [[g.TEXTURE_MIN_FILTER, g.LINEAR], [g.TEXTURE_MAG_FILTER, g.LINEAR], [g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE], [g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE]]) g.texParameteri(g.TEXTURE_2D, a, b); return t; };
  const lade = (t, q) => { g.activeTexture(g.TEXTURE5); g.bindTexture(g.TEXTURE_2D, t); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, q); };
  const leer = new Uint8Array([2, 13, 21, 255]), punkt = () => { const t = tex(); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, 1, 1, 0, g.RGBA, g.UNSIGNED_BYTE, leer); return t; };
  g.activeTexture(g.TEXTURE5); const ft = punkt(), st = punkt(), uhr = bilder.map(punkt);
  bilder.forEach((src, i) => { const b = new Image(); b.src = src; b.decode().then(() => lade(uhr[i], b)).catch(() => {}); });
  let N, A, Z, asp = 1, gx = 0, gy = 0, alt = -1, vor = null, von = 0, nach = 0, start = 0, folgt = null; const m = [.5, .5, 0, 900];
  const flaeche = () => { const t = tex(); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA16F, N[0], N[1], 0, g.RGBA, g.HALF_FLOAT, null); const f = g.createFramebuffer(); g.bindFramebuffer(g.FRAMEBUFFER, f); g.framebufferTexture2D(g.FRAMEBUFFER, g.COLOR_ATTACHMENT0, g.TEXTURE_2D, t, 0); return { t, f }; };
  // zeigt das Bild so, dass sein Punkt (bx,by) bei (sx,sy) auf dem Schirm liegt
  const lege = (zoom, bx, by, sx, sy) => { const r = asp / (16 / 9), x = (r < 1 ? r : 1) / zoom, y = (r < 1 ? 1 : 1 / r) / zoom; return [x, y, bx - x * sx, by - y * sy]; };
  const M = {
    offen: 0, wort: 1, blasen: 0, schmal: false,
    mass() { gx = c.clientWidth; gy = c.clientHeight; asp = gx / gy; M.schmal = gx < 901; const d = Math.min(devicePixelRatio || 1, M.schmal ? 1.5 : 1.6); c.width = gx * d; c.height = gy * d; N = [Math.round(250 * Math.sqrt(asp)), Math.round(250 / Math.sqrt(asp))]; for (const x of [A, Z]) if (x) { g.deleteTexture(x.t); g.deleteFramebuffer(x.f); } g.activeTexture(g.TEXTURE5); A = flaeche(); Z = flaeche();
      if (M.schmal) { M.kf = lege(.84, .508, .475, .5, .625); const z = Math.min(.66, .9 * asp / .52 * .72); M.ziel = [.5, .345]; M.ks = lege(z, .49, .446, ...M.ziel); if (M.ks[3] < 0) { M.ks[3] = 0; M.ziel[1] = .446 / M.ks[1]; } M.hell = [-.3, 0]; }
      else { M.kf = lege(Math.min(1.02, Math.max(.86, 1.86 / asp)), .508, .475, .69, .48); M.ziel = [.69, .47]; M.ks = lege(Math.min(1.06, Math.max(.84, 1.88 / asp)), .486, .446, ...M.ziel); M.ks[3] = Math.max(0, Math.min(1 - M.ks[1], M.ks[3])); M.ziel[1] = (.446 - M.ks[3]) / M.ks[1]; M.hell = [.5, 0]; }
      M.schrift?.(); },
    // Überschrift als Textur, damit das Wasser sie bewegt
    schreibe(zeilen) { const k = document.createElement('canvas'), d = c.width / gx; k.width = c.width; k.height = c.height; const x = k.getContext('2d'); x.scale(d, d); x.fillStyle = '#fff'; x.textBaseline = 'alphabetic'; const R = c.getBoundingClientRect();
      for (const e of zeilen) { const r = e.getBoundingClientRect(), cs = getComputedStyle(e); x.font = `${cs.fontWeight} ${cs.fontSize} Archivo`; x.fontStretch = 'semi-expanded'; x.letterSpacing = cs.letterSpacing; const q = x.measureText(e.textContent), h = q.fontBoundingBoxAscent + q.fontBoundingBoxDescent; x.fillText(e.textContent, r.left - R.left, r.top - R.top + (r.height - h) / 2 + q.fontBoundingBoxAscent); } lade(st, k); },
    stoss(x, y, kraft, enge = 900) { m[0] = x; m[1] = 1 - y; m[2] = kraft; m[3] = enge; },
    zeiger(x, y) { const r = c.getBoundingClientRect(); x = (x - r.left) / r.width; y = (y - r.top) / r.height; if (x < 0 || x > 1 || y < 0 || y > 1) { vor = null; return; } if (vor && m[2] < .02) M.stoss(x, y, Math.min(.3, Math.hypot(x - vor[0], y - vor[1]) * 7)); vor = [x, y]; },
    zeige(i, x, y) { if (start) { folgt = [i, x, y]; return; } if (i === von) return; nach = i; M.wo = [x ?? M.ziel[0], y ?? M.ziel[1]]; start = performance.now(); M.stoss(...M.wo, .5, 500); },
    sofort(i) { von = nach = i; start = 0; folgt = null; },
    male(jetzt) { if (c.clientWidth !== gx || c.clientHeight !== gy) M.mass();
      if (M.offen < 1 && film.readyState > 1 && film.currentTime !== alt) { alt = film.currentTime; lade(ft, film); }
      let w = 0; if (start) { const k = Math.min(1, (jetzt - start) / 1500); w = k * (.55 + .45 * k); if (k === 1) { von = nach; start = 0; w = 0; if (folgt) { const f = folgt; folgt = null; M.zeige(...f); } } }
      g.useProgram(W.P); g.viewport(0, 0, N[0], N[1]); g.uniform2f(W.U.px, 1 / N[0], 1 / N[1]); g.uniform1f(W.U.asp, asp); g.uniform1i(W.U.t, 0);
      for (let j = 0; j < 2; j++) { g.bindFramebuffer(g.FRAMEBUFFER, Z.f); g.activeTexture(g.TEXTURE0); g.bindTexture(g.TEXTURE_2D, A.t); g.uniform4f(W.U.m, ...m); g.drawArrays(g.TRIANGLES, 0, 3); [A, Z] = [Z, A]; m[2] *= .4; }
      const U = B.U, [dx, dy, ds] = spur(film.currentTime); g.bindFramebuffer(g.FRAMEBUFFER, null); g.viewport(0, 0, c.width, c.height); g.useProgram(B.P);
      [A.t, ft, uhr[von], uhr[nach], st].forEach((t, i) => { g.activeTexture(g.TEXTURE0 + i); g.bindTexture(g.TEXTURE_2D, t); g.uniform1i([U.t, U.f, U.a, U.b, U.s][i], i); });
      g.uniform2f(U.px, 1 / N[0], 1 / N[1]); g.uniform4f(U.kf, ...M.kf); g.uniform4f(U.ks, ...M.ks); g.uniform2f(U.ziel, ...M.ziel); g.uniform2f(U.hell, ...M.hell); g.uniform2f(U.wo, ...(M.wo ?? M.ziel)); g.uniform4f(U.dial, dx, dy, GLAS * ds, 0);
      g.uniform1f(U.asp, asp); g.uniform1f(U.zeit, jetzt / 1000 % 600); g.uniform1f(U.offen, M.offen); g.uniform1f(U.w, w); g.uniform1f(U.blasen, M.blasen); g.uniform1f(U.wort, M.wort); g.uniform1f(U.nass, Math.min(1, Math.max(0, film.currentTime - 2.4)));
      g.drawArrays(g.TRIANGLES, 0, 3); },
  };
  M.mass(); return M;
}
