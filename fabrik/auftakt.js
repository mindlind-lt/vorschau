// Weitere Auftakte zur Wahl: ?auftakt=anstrich | dosen | kugel. Darunter liegt immer das Saalbild, beim Scrollen wird es frei.
const VS='#version 300 es\nin vec2 p;out vec2 u;void main(){u=p*.5+.5;gl_Position=vec4(p,0,1);}';
const RAUSCH=`float hash(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float rausch(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}
`;
export const $=(s,e=document)=>e.querySelector(s),sanft=x=>(x=Math.min(1,Math.max(0,x)),x*x*(3-2*x)),spanne=(a,b,x)=>Math.min(1,Math.max(0,(x-a)/(b-a)));
export const bild=src=>new Promise((ja,nein)=>{const i=new Image();i.onload=()=>ja(i);i.onerror=nein;i.src=src});

export function buehne(c){
  const g=c.getContext('webgl2',{antialias:false,alpha:true});if(!g)return null;
  g.bindBuffer(g.ARRAY_BUFFER,g.createBuffer());g.bufferData(g.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),g.STATIC_DRAW);g.enableVertexAttribArray(0);g.vertexAttribPointer(0,2,g.FLOAT,false,0,0);
  const prog=f=>{const P=g.createProgram();for(const[t,s]of[[g.VERTEX_SHADER,VS],[g.FRAGMENT_SHADER,'#version 300 es\nprecision highp float;in vec2 u;out vec4 o;'+RAUSCH+f]]){const S=g.createShader(t);g.shaderSource(S,s);g.compileShader(S);if(!g.getShaderParameter(S,g.COMPILE_STATUS))throw Error(g.getShaderInfoLog(S));g.attachShader(P,S)}
    g.bindAttribLocation(P,0,'p');g.linkProgram(P);const U={};for(let i=0,n=g.getProgramParameter(P,g.ACTIVE_UNIFORMS);i<n;i++){const a=g.getActiveUniform(P,i).name;U[a.replace('[0]','')]=g.getUniformLocation(P,a)}return{P,U}};
  const tex=q=>{const t=g.createTexture();g.bindTexture(g.TEXTURE_2D,t);for(const[a,b]of[[g.TEXTURE_MIN_FILTER,g.LINEAR],[g.TEXTURE_MAG_FILTER,g.LINEAR],[g.TEXTURE_WRAP_S,g.CLAMP_TO_EDGE],[g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE]])g.texParameteri(g.TEXTURE_2D,a,b);if(q)g.texImage2D(g.TEXTURE_2D,0,g.RGB,g.RGB,g.UNSIGNED_BYTE,q);return t};
  return{g,prog,tex,lege:(e,t)=>{g.activeTexture(g.TEXTURE0+e);g.bindTexture(g.TEXTURE_2D,t)},male:()=>g.drawArrays(g.TRIANGLES,0,3)}}
// Ausschnitt wie object-fit:cover, damit Leinwand und Saalbild deckungsgleich liegen
export const ausschnitt=(asp,fx,fy)=>{const r=asp/(16/9),x=r<1?r:1,y=r<1?1:1/r;return[x,y,(1-x)*fx,(1-y)*fy]};

/* 1 Der Anstrich: ein Pinsel voller Lack holt den Festsaal aus der alten Werkstatt */
const PINSEL=`uniform sampler2D t;uniform vec4 zug;uniform float asp,breit,dt,kern;
void main(){vec4 a=texture(t,u);vec2 s=vec2(u.x*asp,1.-u.y);
if(breit>0.){vec2 b=zug.zw-zug.xy,q=s-zug.xy;float l=dot(b,b),k=l>1e-7?clamp(dot(q,b)/l,0.,1.):0.;vec2 n=l>1e-7?normalize(vec2(-b.y,b.x)):vec2(0,1);
float d=length(q-b*k),quer=dot(s,n),laengs=dot(s,vec2(n.y,-n.x));float haar=rausch(vec2(quer*95.,laengs*2.2))*.6+rausch(vec2(quer*31.,laengs*1.1+7.))*.4;
float r=smoothstep(breit,breit*.86,d+breit*.2*haar);if(r>a.x){a.z=haar;a.x=r;}
// Kern: nur hier trocknet der Lack zum Bild, am Rand und am Ende des Zuges bleibt er stehen
a.w=max(a.w,kern*smoothstep(breit*.86,breit*.76,d+breit*.44*rausch(vec2(quer*42.+3.,laengs*1.3))));}
a.y=min(1.,a.y+dt*step(.5,a.x));o=a;}`;
const ANSTRICH=`uniform sampler2D t,w;uniform vec4 k;uniform vec2 px;uniform float asp,lauf;
// Beim Scrollen streichen sechs Bahnen den Rest der Wand
vec3 bahn(vec2 s){float z=s.y*6.+(rausch(vec2(s.x*2.2,3.))-.5)*.5+(rausch(vec2(s.y*55.,s.x*1.6))-.5)*.16,r=floor(z),f=fract(z);float x=mod(r,2.)<.5?s.x/asp:1.-s.x/asp;float haar=rausch(vec2(s.y*95.,s.x*2.2));
float v=clamp(lauf*7.6-r*1.,0.,1.6)*1.0;float c=step(.0001,v)*smoothstep(0.,.02,v*1.25-x-haar*.09);return vec3(c,clamp((v*1.25-x)*1.6,0.,1.),haar);}
vec3 stand(vec2 q){vec4 a=texture(t,q);vec3 b=bahn(vec2(q.x*asp,1.-q.y));return b.x>a.x?vec3(b.x,max(b.y,a.y*step(.5,a.x)),b.z):a.xyz;}
float kern(vec2 q){return max(texture(t,q).w,smoothstep(.25,.5,bahn(vec2(q.x*asp,1.-q.y)).y));}
void main(){vec2 s=vec2(u.x*asp,1.-u.y);vec3 a=stand(u),r=stand(u+vec2(px.x,0)),h=stand(u+vec2(0,px.y));
float hoch=a.x*.7+a.z*.3*a.x;vec2 g=vec2(r.x*.7+r.z*.3*r.x-hoch,h.x*.7+h.z*.3*h.x-hoch);
vec3 alt=texture(w,vec2(u.x,1.-u.y)*k.xy+k.zw).rgb;
float li=dot(g,normalize(vec2(1.,-1.)));vec3 lack=vec3(.83,.60,.57)*(.93+a.z*.1);lack+=clamp(-li,0.,1.)*vec3(1.1,1.,.95)*.9;lack-=clamp(li,0.,1.)*vec3(.5,.55,.5)*.8;
lack+=smoothstep(.55,.9,rausch(s*vec2(2.1,5.)+a.z*.25))*.1;
float da=smoothstep(.42,.5,a.x);
float trocken=smoothstep(.16,.62,a.y*1.25-rausch(s*vec2(3.,7.)+2.)*.42)*kern(u);
float saum=1.-smoothstep(.5,.97,a.x);saum*=da;float deck=max(1.-trocken,saum*.95);
float schatten=(1.-da)*smoothstep(.0,.42,a.x)*.35;
vec3 c=mix(alt*(1.-schatten),lack,da);float al=mix(1.,deck,da);o=vec4(c*al,al);}`;

async function anstrich(B,c,werk,ruhig){
  const{g}=B;if(!g.getExtension('EXT_color_buffer_float'))return null;const S=B.prog(PINSEL),M=B.prog(ANSTRICH),wt=B.tex(werk);let A,Z,w=0,h=0,asp=1,N,alt=0,lauf=0;const zuege=[];
  const ziel=()=>{const t=B.tex();g.texImage2D(g.TEXTURE_2D,0,g.RGBA16F,N[0],N[1],0,g.RGBA,g.HALF_FLOAT,null);const f=g.createFramebuffer();g.bindFramebuffer(g.FRAMEBUFFER,f);g.framebufferTexture2D(g.FRAMEBUFFER,g.COLOR_ATTACHMENT0,g.TEXTURE_2D,t,0);g.clearColor(0,0,0,0);g.clear(g.COLOR_BUFFER_BIT);return{t,f}};
  const schritt=(z,breit,dt,kern=1)=>{g.bindFramebuffer(g.FRAMEBUFFER,Z.f);g.viewport(0,0,N[0],N[1]);g.useProgram(S.P);B.lege(0,A.t);g.uniform1i(S.U.t,0);g.uniform4f(S.U.zug,...z);g.uniform1f(S.U.asp,asp);g.uniform1f(S.U.breit,breit);g.uniform1f(S.U.dt,dt);g.uniform1f(S.U.kern,kern);B.male();[A,Z]=[Z,A]};
  // Vorgestrichen: vier Zuege von Hand, leicht schraeg, damit es nach Pinsel und nicht nach Vorhang aussieht
  const eigen=()=>innerWidth<821?[[1.15,.17,.3,.19],[.12,.36,1.15,.33],[1.15,.5,.42,.53]]:[[1.08,.23,.42,.27],[.31,.48,1.08,.43],[1.08,.66,.45,.71],[.6,.93,1.08,.88]];
  let spur=[],beginn=0;
  const mass=()=>{w=c.offsetWidth;h=c.offsetHeight;if(!w||!h)return;const d=Math.min(devicePixelRatio||1,1.6);c.width=w*d;c.height=h*d;asp=w/h;const n=560;N=[Math.round(n*Math.sqrt(asp)),Math.round(n/Math.sqrt(asp))];for(const x of[A,Z])if(x){g.deleteTexture(x.t);g.deleteFramebuffer(x.f)}A=ziel();Z=ziel();
    spur=eigen();if(beginn||ruhig){for(const z of spur)zieh(z,0,1,.15);schritt([0,0,0,0],0,1);spur=[]}};
  const punkt=(z,f)=>[(z[0]+(z[2]-z[0])*f)*asp,z[1]+(z[3]-z[1])*f+Math.sin(f*3.1)*.016];
  // Das linke Ende jedes Zuges bleibt Lack, nach rechts wird er zum Fest
  const zieh=(z,v,f,breit)=>{const n=Math.max(1,Math.ceil((f-v)*9));for(let i=0;i<n;i++){const a=punkt(z,v+(f-v)*i/n),b=punkt(z,v+(f-v)*(i+1)/n);schritt([...a,...b],breit,0,+(Math.min(a[0],b[0])/asp>Math.min(z[0],z[2])+(schmal()?.2:.1)))}};
  return{p(x){lauf=spanne(.02,.5,x)},
    strich(a,b){zuege.push([a[0]*asp,a[1],b[0]*asp,b[1]])},
    male(zeit){if(c.offsetWidth!=w||c.offsetHeight!=h)mass();if(!A)return;const dt=Math.min(.05,(zeit-alt)/1000);alt=zeit;
      if(spur.length){beginn||=zeit+500;spur.forEach((z,i)=>{const s=(zeit-beginn)/1000-i*.42,f=sanft(s/.85),v=z.f??0;if(f>v){zieh(z,v,f,.14+.015*Math.sin(i*2.));z.f=f}});if(spur.every(z=>z.f>=1))spur=[]}
      for(const z of zuege.splice(0,12))schritt(z,innerWidth<821?.075:.115,0);
      schritt([0,0,0,0],0,ruhig?1:dt*.62);
      g.bindFramebuffer(g.FRAMEBUFFER,null);g.viewport(0,0,c.width,c.height);g.useProgram(M.P);B.lege(0,A.t);B.lege(1,wt);const U=M.U;g.uniform1i(U.t,0);g.uniform1i(U.w,1);g.uniform4f(U.k,...ausschnitt(asp,FOKUS.anstrich(),.5));g.uniform2f(U.px,1/N[0],1/N[1]);g.uniform1f(U.asp,asp);g.uniform1f(U.lauf,lauf);B.male()}}}

/* 2 Die Dosen: ein Tropfen faellt, der Ring laeuft, aus der Dose wird ein Tisch. Kreise in Bildanteilen: x, y, Radius (an der Hoehe gemessen) */
const DOSEN=[['Bordeaux','bordeaux',.2205,.022,.178],['Salbei','salbei',.4485,.2525,.17],['Rosé','rose',.7145,.506,.264],['Sand','sand',.944,.118,.178],['Creme','',.5,.957,.188],['Bordeaux','bordeaux',.945,.935,.2]];
const KREISE=`uniform sampler2D a,b;uniform vec4 k;uniform vec3 c[6];uniform float t[6];uniform float zeit,lauf,asp;
void main(){vec2 q=vec2(u.x,1.-u.y)*k.xy+k.zw;q.y=1.-abs(1.-mod(q.y,2.));vec2 s=vec2(q.x*16./9.,q.y),v=vec2(0);float W=0.,m=0.,glanz=0.;vec3 tr=vec3(0);float ta=0.;
for(int i=0;i<6;i++){vec2 e=s-vec2(c[i].x*16./9.,c[i].y);float d=length(e)/c[i].z,w=exp(-9.*d);vec2 n=e/max(length(e),1e-4);float f=max(t[i],0.)*3.1;
float lag=(1.-smoothstep(.7,.78,d))*(1.-smoothstep(0.,.1,t[i]));v+=lag*.0034*vec2(sin(s.y*34.+zeit*.9+float(i)*2.),cos(s.x*31.-zeit*.75));
float ring=exp(-pow((d-f)/.085,2.))*step(.001,t[i])*(1.-smoothstep(1.5,2.6,f));float r2=exp(-pow((d-f+.26)/.06,2.))*step(.001,t[i])*(1.-smoothstep(.9,1.9,f));
v-=n*(ring*.026+r2*.011)*c[i].z*4.;glanz+=(ring+r2*.5)*dot(n,normalize(vec2(-1.,-1.)))*.3;
m+=w*(1.-smoothstep(f-.035,f+.005,d))*step(.001,t[i]);W+=w;
if(t[i]<0.&&t[i]>-1.){float g=1.+t[i],R=mix(.5,.085,g*g);float dd=d/R;if(dd<1.15){vec3 lk=texture(a,vec2(c[i].x,min(c[i].y+.02,.98))).rgb;float kugel=sqrt(max(0.,1.-dd*dd));vec2 hl=e/c[i].z/R+vec2(.36,.4);
vec3 tc=lk*(.72+.36*kugel)+smoothstep(.3,.12,length(hl))*.75+smoothstep(.75,1.,dd)*.07;float al=(1.-smoothstep(.96,1.02,dd))*smoothstep(0.,.18,g);tr=mix(tr,tc,al);ta=max(ta,al);}}}
m/=W;vec2 z=v/vec2(16./9.,1.);vec3 A=texture(a,q+z).rgb,Bb=texture(b,q+z).rgb;vec3 f=mix(A,Bb,clamp(m,0.,1.))+glanz;f=mix(f,tr,ta);
// Beim Scrollen: ein letzter grosser Ring gibt den Saal frei
vec2 e=s-vec2(c[2].x*16./9.,c[2].y);float d=length(e)+(rausch(s*5.)-.5)*.05*lauf,fr=lauf*2.1;float al=1.;if(lauf>0.){al=smoothstep(fr-.004,fr+.004,d);vec2 n=normalize(e);float ri=exp(-pow((d-fr-.035)/.03,2.));
vec3 lk=vec3(.86,.64,.61);float wulst=smoothstep(fr+.1,fr+.07,d)*al;f=mix(f,lk+ri*dot(n,normalize(vec2(-1.,-1.)))*.3+ri*.06,wulst);f*=1.-.25*smoothstep(fr+.17,fr+.1,d)*(1.-wulst);}
o=vec4(clamp(f,0.,1.)*al,al);}`;
async function dosen(B,c,vorn,hinten){const{g}=B,M=B.prog(KREISE),ta=B.tex(vorn),tb=B.tex(hinten);let w=0,h=0,asp=1,lauf=0,p=0;const t=DOSEN.map(()=>-1),ziel=DOSEN.map(()=>0),start=DOSEN.map(()=>0),von=DOSEN.map(()=>-1);
  const wechsel=(i,an=!ziel[i],warte=0)=>{if(ziel[i]==an)return;ziel[i]=+an;von[i]=an?Math.max(-1,t[i]<=0?-1:t[i]):t[i];start[i]=performance.now()+warte};
  return{t,ziel,wechsel,p(x){p=x;lauf=spanne(.3,.74,x)},k:()=>dosenK(w,h),
    male(zeit,ruhig){if(c.offsetWidth!=w||c.offsetHeight!=h){w=c.offsetWidth;h=c.offsetHeight;if(!w||!h)return;const d=Math.min(devicePixelRatio||1,1.6);c.width=w*d;c.height=h*d;asp=w/h}
      const jetzt=performance.now(),s=DOSEN.map((_,i)=>{const r=jetzt-start[i];if(start[i]&&r>0){if(ziel[i]){const tropf=von[i]<0?520:0;if(r<tropf&&!ruhig)t[i]=-1+r/tropf*.999;else{const x=ruhig?1:Math.min(1,(r-tropf)/2100);t[i]=Math.max(.0011,1-Math.pow(1-x,2.1))}}else{const x=ruhig?1:Math.min(1,r/900);t[i]=Math.max(0,von[i])*(1-sanft(x));if(x==1)t[i]=-1}}
        const q=spanne(.02+i*.025,.2+i*.025,p);return q>0?Math.max(t[i],1-Math.pow(1-q,1.8)):t[i]});
      const U=M.U;g.viewport(0,0,c.width,c.height);g.useProgram(M.P);B.lege(0,ta);B.lege(1,tb);g.uniform1i(U.a,0);g.uniform1i(U.b,1);g.uniform4f(U.k,...this.k());g.uniform3fv(U.c,DOSEN.flatMap(d=>d.slice(2)));g.uniform1fv(U.t,s);g.uniform1f(U.zeit,zeit/1000%600);g.uniform1f(U.lauf,lauf);g.uniform1f(U.asp,asp);B.male()}}}

export const schmal=()=>innerWidth<821;
const FOKUS={anstrich:()=>schmal()?.8:.5};
// Am Telefon liegt der Text auf eigener Flaeche unter dem Bild; darunter spiegelt der Shader den Boden
const dosenK=(w,h)=>{if(!schmal())return ausschnitt(w/h,0,.5);const v=Math.max(.3,1-$('.titel').offsetHeight/h),k=ausschnitt(w/(h*v),.87,.5),z=Math.min(1,.56/k[0]);k[0]*=z;k[1]*=z;k[2]=(1-k[0])*.87;k[3]=(1-k[1])*.45;k[1]/=v;return k};

/* Aufbau. Gibt eine Funktion zurueck, die den Scrollstand (0 bis 1) entgegennimmt */
export async function auftakt(art,{ruhig,maus,faerbe}){
  const klebt=$('.klebt'),titel=$('.titel'),saal=$('.saalbild img');let p=0,S=null;
  const c=document.createElement('canvas');c.setAttribute('aria-hidden','true');
  if(art=='kugel')return kugel(klebt,ruhig);
  const lauf=()=>{let an=true;new IntersectionObserver(e=>an=e.at(-1).isIntersecting).observe(klebt);if(ruhig){const m=()=>S.male(performance.now(),true);m();addEventListener('resize',m);return m}(function r(z){requestAnimationFrame(r);if(an)S.male(z||0)})();return()=>{}};
  if(art=='anstrich'){saal.src='b/kopf-fest.webp';saal.alt='Der Saal der Fabrik mit runden Tischen in Rosé, Kerzen und Kronleuchtern';
    const werk=await bild('b/kopf-werk.webp');await saal.decode().catch(()=>{});$('.saalbild').after(c);const B=buehne(c);S=B&&await anstrich(B,c,werk,ruhig);if(!S){c.remove();klebt.classList.add('steht');return()=>{}}
    const wink=document.createElement('p');wink.className='wink';wink.textContent=maus?'Streichen Sie mit der Maus weiter.':'Streichen Sie mit dem Finger weiter.';if(!ruhig)titel.append(wink);
    let vor=null,weg=0;const ort=e=>{const r=klebt.getBoundingClientRect();return[(e.clientX-r.left)/r.width,(e.clientY-r.top)/r.height]};
    if(!ruhig){klebt.addEventListener('pointermove',e=>{const o=ort(e);if(vor&&p<.3){S.strich(vor,o);weg+=Math.hypot(o[0]-vor[0],o[1]-vor[1]);if(weg>.3)wink.classList.add('weg')}vor=o});klebt.addEventListener('pointerdown',e=>vor=ort(e));for(const n of['pointerleave','pointerup','pointercancel'])klebt.addEventListener(n,()=>vor=null)}
    const m=lauf();klebt.classList.add('steht');return x=>{p=x;S.p(ruhig?0:x);m()}}
  // Dosen
  const[a,b]=await Promise.all([bild('b/kopf-dosen.webp'),bild('b/kopf-tische.webp')]);$('.saalbild').after(c);const B=buehne(c);S=B&&await dosen(B,c,a,b);if(!S){c.remove();b.className='ersatz';b.alt='';$('.saalbild').after(b);klebt.classList.add('steht');return()=>{}}
  const feld=document.createElement('div');feld.className='dosen';feld.setAttribute('role','group');feld.setAttribute('aria-label','Dosen öffnen');
  DOSEN.forEach(([name,farbe],i)=>{const k=document.createElement('button');k.type='button';k.setAttribute('aria-pressed','false');k.setAttribute('aria-label',`Aus der Dose ${name} wird ein gedeckter Tisch`);
    const um=an=>{S.wechsel(i,an);k.setAttribute('aria-pressed',!!S.ziel[i]);if(ruhig){S.male(performance.now(),true);S.male(performance.now(),true)}};let vorher=0;k.onfocus=()=>vorher=S.ziel[i];
    k.onpointerenter=()=>{vorher=S.ziel[i];if(maus&&!ruhig&&S.bereit){um(true);wink.classList.add('weg')}};k.onclick=()=>{um(!(S.ziel[i]&&vorher));vorher=S.ziel[i];if(farbe&&vorher)faerbe(farbe);wink.classList.add('weg')};feld.append(k)});
  const wink=document.createElement('p');wink.className='wink';wink.textContent=maus?'Fahren Sie über eine Dose.':'Tippen Sie auf eine Dose.';if(!ruhig)titel.append(wink);
  c.after(feld);const setze=()=>{const r=c.getBoundingClientRect(),k=dosenK(r.width,r.height),hoch=r.height/k[1];DOSEN.forEach((d,i)=>{const x=(d[2]-k[2])/k[0]*r.width,y=(d[3]-k[3])/k[1]*r.height,R=d[4]*hoch;feld.children[i].style.cssText=`left:${x-R}px;top:${y-R}px;width:${2*R}px;height:${2*R}px`;feld.children[i].hidden=x+R*.4<0||x-R*.4>r.width})};setze();addEventListener('resize',setze);document.fonts.ready.then(setze);
  const m=lauf();klebt.classList.add('steht');
  const oeffne=(i,w)=>{S.wechsel(i,true,w);feld.children[i].setAttribute('aria-pressed','true')};
  if(ruhig){oeffne(2,0);S.wechsel(2,true);m()}else{oeffne(2,900);oeffne(4,2300);setTimeout(()=>S.bereit=true,1200)}
  return x=>{p=x;S.p(ruhig?0:x);feld.style.visibility=x>.04&&!ruhig?'hidden':'visible';m()}}

/* 3 Die Kugel: der Lack laeuft einmal ab, danach dreht sich die blanke Kugel in einer nahtlosen Schleife. Beim Scrollen wachsen Lichtpunkte, bis der Saal frei ist */
function kugel(klebt,ruhig){const f=document.createElement('div');f.className='kugel';f.innerHTML='<img src="b/kopf-kugel.webp" alt="Spiegelkugel im Saal der Fabrik, von der roséfarbener Lack abläuft">';$('.saalbild').after(f);let sicht=true;
  if(!ruhig){const film=(src,loop)=>{const v=document.createElement('video');Object.assign(v,{muted:true,playsInline:true,preload:'auto',loop,src});v.setAttribute('aria-hidden','true');v.tabIndex=-1;v.onplaying=()=>v.classList.add('an');v.onerror=()=>v.remove();f.append(v);return v};
    const ab=film('b/kugel.mp4',false),dreh=film('b/kugel-dreh.mp4',true);let jetzt=ab;const los=()=>{if(sicht)jetzt.play().catch(()=>{})};
    ab.onended=()=>{jetzt=dreh;los()};los();addEventListener('pointerdown',los,{once:true,passive:true});
    new IntersectionObserver(e=>{sicht=e.at(-1).isIntersecting;if(sicht)los();else jetzt.pause()}).observe(klebt)}
  klebt.classList.add('steht');return x=>{const l=ruhig?0:sanft(spanne(.12,.62,x));f.style.setProperty('--loch',l);f.classList.toggle('offen',l>0);f.style.visibility=l==1?'hidden':'visible'}}
