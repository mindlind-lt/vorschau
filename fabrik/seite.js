import{lack}from'./lack.js';
const R=document.documentElement,$=(s,e=document)=>e.querySelector(s),$$=(s,e=document)=>[...e.querySelectorAll(s)],ruhig=matchMedia('(prefers-reduced-motion:reduce)').matches;
const auftakt=$('.auftakt'),klebt=$('.klebt'),titel=$('.titel'),saaltext=$('.saaltext'),kopf=$('.kopf'),film=$('#film');
if(!ruhig)R.classList.add('js');else{film.removeAttribute('autoplay');film.pause()}
requestAnimationFrame(()=>requestAnimationFrame(()=>klebt.classList.add('los')));

// Lackflaechen
const FARBEN={salbei:{gl:[.56,.63,.51,1.7],f:'#9AAA8E',a:'#3d0f18',alt:'Tisch mit Eukalyptus, Kerzen und silbernem Leuchter'},bordeaux:{gl:[.42,.082,.15,2.6],f:'#5A1923',a:'#F9F6F0',alt:'Tisch mit roten Hortensien, schwarzem Läufer und schwarzen Servietten'},sand:{gl:[.79,.655,.486,1.6],f:'#D5BC99',a:'#3d0f18',alt:'Runder Tisch mit Leinen unter einem Gesteck aus Pampasgras'}};
const still=new Image();still.src='b/rose.webp';
const SICHT={auftakt:(w,h)=>w<821?{rh:(h-(w<600?368:424))/h,ax:.86}:{ax:1},farbe:()=>({ax:.96}),fuss:()=>({zoom:1.45,ax:.92,ay:.5})};
const flaechen={};
for(const c of $$('canvas[data-lack]')){const n=c.dataset.lack;try{const l=lack(c,film,still,SICHT[n]);if(l){flaechen[n]={l,c,an:false}}}catch(e){console.error(e)}if(!flaechen[n])c.remove()}
if(flaechen.auftakt)R.classList.add('gl');
if(flaechen.farbe)flaechen.farbe.l.tropfen=!ruhig;
if(flaechen.fuss){flaechen.fuss.l.voll=1;flaechen.fuss.l.c1=FARBEN.salbei.gl;flaechen.fuss.l.tropfen=false}
const sehen=new IntersectionObserver(es=>es.forEach(e=>{const f=Object.values(flaechen).find(f=>f.c==e.target);f.an=e.isIntersecting;if(ruhig&&f.an)setTimeout(malen,60)}),{rootMargin:'10%'});
Object.values(flaechen).forEach(f=>sehen.observe(f.c));
const malen=()=>{for(const f of Object.values(flaechen))if(f.an)f.l.male(ruhig)};
if(ruhig){still.onload=()=>setTimeout(malen,50);addEventListener('scroll',()=>requestAnimationFrame(malen),{passive:true})}else(function lauf(){requestAnimationFrame(lauf);malen()})();
addEventListener('pointermove',e=>{if(!ruhig)for(const f of Object.values(flaechen))if(f.an)f.l.zeiger(e.clientX,e.clientY)},{passive:true});
addEventListener('pointerdown',()=>{if(!ruhig&&film.paused)film.play().catch(()=>{})},{passive:true});

// Ablaufen beim Scrollen
let alt=scrollY;const stufe=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x)};
function scrolle(){const y=scrollY;
  if(!ruhig){const p=Math.min(1,Math.max(0,y/(auftakt.offsetHeight-innerHeight)));
    if(flaechen.auftakt){flaechen.auftakt.l.lauf=Math.min(1,Math.max(0,(p-.04)/.74));flaechen.auftakt.l.tropfen=p<.02}else $('.still').style.opacity=1-stufe(.1,.6,p);
    klebt.style.setProperty('--p',p);const t=stufe(.03,.15,p),s=stufe(.56,.74,p);
    titel.style.cssText=`opacity:${1-t};transform:translateY(${-t*5}rem);visibility:${t==1?'hidden':'visible'}`;saaltext.style.cssText=`opacity:${s};transform:translateY(${(1-s)*3}rem);visibility:${s?'visible':'hidden'}`}
  kopf.classList.toggle('weg',y>alt&&y>60);kopf.classList.toggle('fest',y>innerHeight*.3&&y<alt||y>innerHeight*.3&&kopf.classList.contains('fest'));if(y<innerHeight*.12)kopf.classList.remove('fest');alt=y}
addEventListener('scroll',scrolle,{passive:true});addEventListener('resize',scrolle);scrolle();

// Farbkarte: Lack, Tisch, Seite und Anfrage bekommen dieselbe Farbe
let farbe='salbei',gegossen=false;
for(const n in FARBEN)new Image().src=`b/${n}.webp`;
function faerbe(n,vonForm){const F=FARBEN[n];if(!F)return;
  if(n!=farbe){const i=new Image();i.src=`b/${n}.webp`;i.alt=F.alt;i.className=ruhig?'':'neu';const T=$('#tischbild');i.decode().catch(()=>{}).then(()=>{if(farbe!=n)return;T.append(i);const weg=()=>{while(T.firstElementChild!=i)T.firstElementChild.remove();i.className=''};ruhig?weg():i.onanimationend=weg})}
  farbe=n;$$('[data-farbe]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.farbe==n));R.style.setProperty('--lack',F.f);R.style.setProperty('--auf',F.a);R.classList.toggle('b',n=='bordeaux');
  flaechen.farbe?.l.faerbe(F.gl,ruhig);flaechen.fuss?.l.faerbe(F.gl,ruhig);if(!vonForm)$(`[name=farbe][value=${n}]`).checked=true;if(ruhig)requestAnimationFrame(malen)}
$$('[data-farbe]').forEach(b=>b.onclick=()=>faerbe(b.dataset.farbe));
$$('[name=farbe]').forEach(r=>r.onchange=()=>faerbe(r.value,true));

// Auftritte
const io=(f,o)=>new IntersectionObserver((es,ob)=>es.forEach(e=>{if(e.isIntersecting){f(e.target);ob.unobserve(e.target)}}),o);
const rein=io(e=>e.classList.add('auf'),{threshold:.12,rootMargin:'0px 0px -6%'});$$('.da,.bild').forEach(e=>rein.observe(e));
if(flaechen.farbe)io(()=>{if(!gegossen){gegossen=true;if(farbe=='salbei')flaechen.farbe.l.faerbe(FARBEN.salbei.gl,ruhig);if(ruhig)malen()}},{threshold:.35}).observe($('.paar'));
const spiel=new IntersectionObserver(es=>es.forEach(e=>{if(ruhig)return;e.isIntersecting?e.target.play().catch(()=>{}):e.target.pause()}));$$('[data-film]').forEach(v=>spiel.observe(v));

// Tafel: zwei Gaeste stossen an, dann erscheint die Karte
const E=$('.essen'),T=$('.tisch'),V='m/',K=$$('[data-w]');
const filmchen=(n,s)=>Object.assign(document.createElement('video'),{src:`${V}${n}.mp4`,muted:true,playsInline:true,loop:s,preload:'auto',className:'lage'});
if(!ruhig)io(()=>{const a=filmchen('tafel',false),r=filmchen('tafel-ruhe',true),auf=()=>E.classList.add('auf');a.poster=V+'tafel.webp';a.ontimeupdate=()=>{if(a.currentTime>2.75)auf()};
  a.onended=()=>{if(a.isConnected)r.play().then(()=>a.remove()).catch(()=>{})};T.firstElementChild.after(r,a);a.play().catch(()=>{a.remove();r.remove();auf()});setTimeout(auf,4200)},{threshold:.45}).observe($('.feld'));
function decke(n){const b=K.find(b=>b.dataset.w==n);if(b.getAttribute('aria-pressed')=='true')return;K.forEach(x=>x.setAttribute('aria-pressed',x==b));E.classList.add('auf');
  const i=new Image();i.src=`${V}${n}.webp`;i.alt='';i.className='lage'+(ruhig?'':' oben');i.decode().catch(()=>{}).then(()=>{if(b.getAttribute('aria-pressed')!='true')return;T.append(i);const weg=()=>{$$('.lage',T).forEach(x=>{if(x!=i&&i.compareDocumentPosition(x)&2)x.remove()});i.classList.remove('oben')};ruhig?weg():i.onanimationend=weg})}
const WORT={leer:'Nur der Saal',buffet:'Mit Buffet',serviert:'Am Tisch serviert'};
K.forEach(b=>b.onclick=()=>{decke(b.dataset.w);$(`[name=essen][value="${WORT[b.dataset.w]}"]`).checked=true});

// Grundriss: zwoelf Saeulen und die Wandpfeiler
$('#saeulen').innerHTML=[338,510,682].flatMap(y=>[461,692,923,1154].map(x=>[x-14,y-14,28,28])).concat([335,529,723,916,1110,1304].map(x=>[x-8,145,16,30]),[432,626,820,1013,1207].map(x=>[x-19,145,38,30]),[[222,318,29,40],[1381,318,36,40],[1377,490,36,40],[409,847,40,30],[603,847,40,30]]).map(([x,y,w,h])=>`<rect x="${x}" y="${y}" width="${w}" height="${h}"/>`).join('');

// Bilderband mit der Maus ziehen
const band=$('.band');let zug=null;band.onpointerdown=e=>{if(e.pointerType=='mouse'){zug=[e.clientX,band.scrollLeft];band.setPointerCapture(e.pointerId);band.classList.add('zieht')}};
band.onpointermove=e=>{if(zug)band.scrollLeft=zug[1]-(e.clientX-zug[0])};band.onpointerup=band.onpointercancel=()=>{zug=null;band.classList.remove('zieht')};

// Menue und Anfrage
const M=$('#menue');$('.menue').onclick=()=>M.showModal();M.onclick=e=>{if(e.target.closest('a,.knopfzu'))M.close()};
$$('[data-anlass]').forEach(a=>a.addEventListener('click',()=>$('#anlass').value=a.dataset.anlass));
const form=$('#form'),aus=$('output');form.gaeste.oninput=()=>aus.value=form.gaeste.value;aus.value=form.gaeste.value;
const heute=new Date();form.datum.min=new Date(heute-heute.getTimezoneOffset()*6e4).toISOString().slice(0,10);
form.onsubmit=e=>{e.preventDefault();const d=new FormData(form),tag=d.get('datum').split('-').reverse().join('.'),f=d.get('farbe');
  const z=[`Wunschdatum: ${tag}`,`Anlass: ${d.get('anlass')}`,`Gäste: etwa ${d.get('gaeste')}`,`Essen: ${d.get('essen')}`,`Farbe: ${f=='offen'?'noch offen':f[0].toUpperCase()+f.slice(1)}`,`Name: ${d.get('name')}`];if(d.get('text').trim())z.push('',d.get('text').trim());
  location.href=`mailto:info@fabrik-eventlocation.de?subject=${encodeURIComponent(`Anfrage ${d.get('anlass')} am ${tag}`)}&body=${encodeURIComponent(z.join('\r\n'))}`};
