// Auftakte rund ums Feiern, ohne Lack: ?auftakt=gedeck | anlass | licht
import{$,sanft,spanne,bild,buehne,ausschnitt,schmal}from'./auftakt.js?v=4';
const el=(t,k,e={})=>Object.assign(document.createElement(t),{className:k},e);
const misch=(a,b,q)=>a+(b-a)*q,klemm=(a,x,b)=>Math.max(a,Math.min(b,x));

/* 1 Das Gedeck: der leere Saal deckt sich selbst ein, beim Scrollen fuellt er den Bildschirm und es wird Abend */
function gedeck({klebt,titel,ruhig}){
  const f=el('div','gedeck'),b=el('div','passt');f.append(b);b.innerHTML='<img src="b/kopf-fest.webp" alt="Der Saal der Fabrik mit runden Tischen in Rosé, Blumen und Kerzen"><img class="abends" src="b/kopf-abend.webp" alt="">';$('.saalbild').after(f);
  const mass=()=>f.style.setProperty('--ab',titel.offsetTop+titel.offsetHeight+(schmal()?24:Math.round(innerHeight*.045))+'px');mass();addEventListener('resize',mass);document.fonts.ready.then(mass);
  if(!ruhig){const v=el('video','',{muted:true,playsInline:true,preload:'auto',poster:'b/kopf-leer.webp',src:'b/eindecken.mp4',tabIndex:-1}),nochmal=el('button','wink weblink weg',{type:'button',textContent:'Noch einmal eindecken'});
    v.setAttribute('aria-hidden','true');b.firstChild.after(v);titel.append(nochmal);
    const fertig=()=>{v.classList.add('weg');nochmal.classList.remove('weg')},los=()=>{v.currentTime=0;v.classList.remove('weg');nochmal.classList.add('weg');v.play().catch(fertig)};
    v.onended=fertig;v.onerror=fertig;nochmal.onclick=los;setTimeout(los,900)}
  klebt.classList.add('steht');
  return p=>{if(ruhig)return;const n=spanne(.27,.56,p);f.style.setProperty('--q',sanft(spanne(.02,.25,p)));f.style.setProperty('--n',n);f.classList.toggle('abend-an',n>0)}}

/* 2 Der Anlass: vier Feste stehen nebeneinander im selben Saal, das gewaehlte macht sich breit. x, y = Bildmitte der Figuren */
const ANLAESSE=[['Hochzeit','hochzeit',.21,.62,'Vom Sektempfang bis zum letzten Tanz.','Ein Brautpaar geht Hand in Hand in den festlich gedeckten Saal'],
  ['Firmenfeier','firma',.33,.6,'Bühne, Licht und Ton sind schon im Saal.','Ein Redner auf der Bühne vor den Gästen einer Firmenfeier'],
  ['Geburtstag','geburtstag',.575,.64,'Ab etwa 30 Gästen, mit Buffet oder Menü.','Eine Frau in Bordeaux vor der Geburtstagstorte'],
  ['Jubiläum','tanz',.78,.62,'Bis zu 250 Gäste am Tisch, danach wird getanzt.','Ein Paar tanzt unter der Discokugel']];
function anlass({klebt,titel,ruhig,maus,waehle}){
  const f=el('div','feste');f.setAttribute('role','group');f.setAttribute('aria-label','Anlass wählen');let offen=-1,p=0,ruhe;
  const T=ANLAESSE.map(([name,datei,,,satz,alt],i)=>{const t=el('button','fest',{type:'button'});t.style.setProperty('--i',i);t.innerHTML=`<img src="b/fest-${datei}.webp" alt="${alt}"><span class="name"><b>${name}</b><small>${satz}</small></span>`;f.append(t);return t});
  const stelle=()=>{const w=f.clientWidth,h=f.clientHeight,s=schmal(),oben=s?titel.offsetTop+titel.offsetHeight+22:0,lang=s?h-oben:w,auf=offen<0?.25:s?.49:.52,zu=offen<0?.25:(1-auf)/3,q=ruhig?0:sanft(spanne(.03,.3,p)),S=Math.max(w,h*16/9),S0=s?Math.max(w,auf*lang*16/9*1.02):S;let a=0;
    f.classList.toggle('scrollt',q>0);
    T.forEach((t,i)=>{const[, ,cx,cy]=ANLAESSE[i],g=(i==offen?auf:zu)*lang;let r=s?[0,oben+a,w,g]:[a,0,g,h];a+=g;const voll=q>0&&i==Math.max(0,offen);if(voll)r=[misch(r[0],0,q),misch(r[1],0,q),misch(r[2],w,q),misch(r[3],h,q)];
      const B=voll?misch(S0,S,q):S0,H=B*9/16;t.style.cssText=`--i:${i};left:${r[0]}px;top:${r[1]}px;width:${r[2]+(s?0:1)}px;height:${r[3]+(s?1:0)}px;z-index:${voll?2:1};visibility:${q==1&&!voll?'hidden':'visible'}`;
      t.firstChild.style.cssText=`width:${S}px;height:${S*9/16}px;transform:translate(${klemm(r[2]-B,r[2]/2-cx*B,0)}px,${klemm(r[3]-H,r[3]/2-(s&&r[3]<130?.45:cy)*H,0)}px) scale(${B/S})`;t.lastChild.style.opacity=1-spanne(0,.4,q)})};
  const oeffne=i=>{if(i==offen)return;offen=i;T.forEach((t,j)=>{t.classList.toggle('an',i==j);t.setAttribute('aria-pressed',i==j)});const n=ANLAESSE[i][0];$('.knopf',titel).textContent=n+' anfragen';waehle(n);stelle()};
  T.forEach((t,i)=>{t.setAttribute('aria-pressed',false);t.onclick=()=>{clearTimeout(start);oeffne(i)};if(maus){t.onpointerenter=()=>{clearTimeout(ruhe);if(p<.03)ruhe=setTimeout(()=>{clearTimeout(start);oeffne(i)},130)};t.onpointerleave=()=>clearTimeout(ruhe)}});
  $('.saalbild').after(f);stelle();addEventListener('resize',()=>{f.classList.add('scrollt');stelle()});document.fonts.ready.then(stelle);
  const start=setTimeout(()=>oeffne(0),ruhig?0:1900);klebt.classList.add('steht');
  return x=>{p=x;if(x>.03&&offen<0){clearTimeout(start);oeffne(0)}stelle()}}

/* 3 Das Licht: der Saal am spaeten Abend, jede Lampe und jede Kerze laesst sich anzuenden, beim Scrollen beginnt der Tanz. x, y, Reichweite */
const LAMPEN=[[.506,.093,.34],[.556,.53,.22],[.708,.26,.26],[.22,.53,.24],[.757,.55,.26],[.247,.313,.24],[.435,.368,.2],[.934,.545,.22],[.795,.298,.22],[.044,.545,.2],[.446,.556,.18]];
const LICHT=`uniform sampler2D a,b;uniform vec4 k;uniform vec3 L[11];uniform float s[11];uniform vec3 hand;uniform float zeit,alle,tanz;
// Scheinwerfer im Foto: x, y, Winkel am Anfang und am Ende (0 = senkrecht nach unten), dazu die Lichtfarbe
const vec4 S[4]=vec4[4](vec4(.588,.242,-.75,.62),vec4(.17,.16,.95,.12),vec4(.883,.01,-.95,-.3),vec4(.366,.114,.85,-.15));
const vec3 F[4]=vec3[4](vec3(.86,.8,1.),vec3(.95,.36,.72),vec3(.62,.42,1.),vec3(1.,.5,.6));
void main(){vec2 q=vec2(u.x,1.-u.y)*k.xy+k.zw,e=vec2(q.x*16./9.,q.y);vec3 A=texture(a,q).rgb;float rest=1.;vec3 schein=vec3(0);
for(int i=0;i<11;i++){float f=s[i]*(.965+.035*sin(zeit*(5.+float(i)*.7)+float(i)*4.)*sin(zeit*2.3+float(i)));float d=length(e-vec2(L[i].x*16./9.,L[i].y));rest*=1.-min(1.,f*exp(-d*d/(L[i].z*L[i].z))*1.15);schein+=f*exp(-d*17.)*vec3(1.,.7,.38)*.2;}
float h=hand.z*exp(-pow(length(e-hand.xy)/.19,2.));rest*=1.-h*.5;
float m=mix(1.-rest,1.,alle);
float y=dot(A,vec3(.3,.55,.15));vec3 D=mix(vec3(y),A,.45)*vec3(.15,.175,.27);D=mix(D,A*.85,smoothstep(.02,.14,A.b-A.r)*.9);
vec3 c=mix(D,A,m)+schein*(1.-alle*.6)+h*vec3(.09,.055,.02);
// Der Saal wird dunkel, dann gehen die Scheinwerfer unter der Decke an: in ihren Kegeln wird schon getanzt
if(tanz>0.){c*=1.-.8*smoothstep(0.,.2,tanz);vec3 T=texture(b,q).rgb,dunst=vec3(0);float hell=.05,voll=smoothstep(.6,1.,tanz);
for(int i=0;i<4;i++){vec2 v=e-vec2(S[i].x*16./9.,S[i].y);float r=length(v),an=smoothstep(0.,.07,tanz-.08-float(i)*.1);
float w=mix(S[i].z,S[i].w,smoothstep(.2,.85,tanz))+.035*sin(zeit*.9+float(i)*2.1),b2=.13+.9*smoothstep(.55,1.,tanz),d=abs(atan(v.x,v.y)-w);
float kegel=an*(1.-smoothstep(b2*.45,b2+.07,d))*smoothstep(0.,.05,r);hell+=kegel*(1.15-.25*r);dunst+=F[i]*an*(kegel*exp(-r*1.7)*.42+exp(-r*26.)*.9);}
T=T*mix(min(hell,1.12),1.,voll)+dunst*(1.-voll);c=mix(c,T,smoothstep(.06,.2,tanz));}
o=vec4(c,1);}`;
async function licht({klebt,titel,ruhig,maus}){
  const a=await bild('b/kopf-abend.webp'),c=el('canvas','');c.setAttribute('aria-hidden','true');$('.saalbild').after(c);const B=buehne(c);
  if(!B){c.remove();a.className='ersatz';a.alt='Der Saal am Abend bei Kerzenlicht';$('.saalbild').after(a);klebt.classList.add('steht');return()=>{}}
  const{g}=B,M=B.prog(LICHT),ta=B.tex(a),an=LAMPEN.map(()=>0),s=LAMPEN.map(()=>0);let w=0,h=0,k=[1,1,0,0],p=0,hand=[0,0,0],ziel=0,sicht=true,tb=null;
  // Der Saal steht sofort, das Tanzbild kommt nach
  bild('b/fest-tanz.webp').then(b=>tb=B.tex(b)).catch(()=>{});
  const zuende=i=>{an[i]||=performance.now()};if(ruhig)an.fill(1);
  const male=z=>{if(c.offsetWidth!=w||c.offsetHeight!=h){w=c.offsetWidth;h=c.offsetHeight;if(!w||!h)return;const d=Math.min(devicePixelRatio||1,1.6);c.width=w*d;c.height=h*d;}
    const tanz=ruhig||!tb?0:schmal()?spanne(.06,.7,p):spanne(.1,.52,p);k=ausschnitt(w/h,schmal()?misch(.51,.9,sanft(tanz)):.6,.5);
    const jetzt=performance.now();for(let i=0;i<11;i++){const t=(jetzt-an[i])/1000;s[i]=Math.max(an[i]?ruhig?1:1-Math.exp(-3.2*t)+.5*Math.exp(-7*t)*Math.min(1,t*20):0,spanne(.02+i*.018,.06+i*.018,p))}
    hand[2]+=(ziel-hand[2])*.08;const alle=sanft(spanne(.55,1,s.reduce((x,y)=>x+Math.min(1,y),0)/11)),U=M.U;g.viewport(0,0,c.width,c.height);g.useProgram(M.P);B.lege(0,ta);B.lege(1,tb||ta);g.uniform1i(U.a,0);g.uniform1i(U.b,1);g.uniform4f(U.k,...k);g.uniform3fv(U.L,LAMPEN.flat());g.uniform1fv(U.s,s);g.uniform3f(U.hand,...hand);g.uniform1f(U.zeit,ruhig?0:z/1000%600);g.uniform1f(U.alle,alle);g.uniform1f(U.tanz,tanz);B.male()};
  if(ruhig){male(0);addEventListener('resize',()=>male(0));klebt.classList.add('steht');return()=>{}}
  const wink=el('p','wink',{textContent:maus?'Fahren Sie über Kronleuchter und Kerzen.':'Nach unten scrollen, dann wird getanzt'});titel.append(wink);
  const ort=e=>{const r=c.getBoundingClientRect();return[((e.clientX-r.left)/r.width*k[0]+k[2])*16/9,(e.clientY-r.top)/r.height*k[1]+k[3]]};
  const nah=(e,weit)=>{const o=ort(e);hand[0]=o[0];hand[1]=o[1];ziel=1;let i=-1,d=weit;LAMPEN.forEach((l,j)=>{const x=Math.hypot(o[0]-l[0]*16/9,o[1]-l[1]);if(!an[j]&&x<d){d=x;i=j}});if(i>=0){zuende(i);if(maus&&an.every(Boolean))wink.classList.add('weg')}};
  klebt.addEventListener('pointermove',e=>nah(e,.085));klebt.addEventListener('pointerdown',e=>nah(e,.2));for(const n of['pointerleave','pointerup','pointercancel'])klebt.addEventListener(n,e=>{if(n!='pointerup'||e.pointerType!='mouse')ziel=0});
  if(maus)[0,1,3,2].forEach((i,n)=>setTimeout(()=>zuende(i),900+n*750));else{wink.classList.add('pfeil');LAMPEN.forEach((l,i)=>setTimeout(()=>zuende(i),500+i*230))}
  new IntersectionObserver(e=>sicht=e.at(-1).isIntersecting).observe(klebt);// Am Telefon reicht fuer das Kerzenflackern jedes zweite Bild, beim Scrollen laeuft jedes
  let n=0,davor=-1;(function r(z){requestAnimationFrame(r);if(sicht&&(maus||p!=davor||++n%2)){davor=p;male(z||0)}})();klebt.classList.add('steht');return x=>p=x}

export const auftakt=(art,o)=>({gedeck,anlass,licht})[art]({klebt:$('.klebt'),titel:$('.titel'),...o});
