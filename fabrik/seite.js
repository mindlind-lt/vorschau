import{lack}from'./lack.js?v=4';
const R=document.documentElement,$=(s,e=document)=>e.querySelector(s),$$=(s,e=document)=>[...e.querySelectorAll(s)],ruhig=matchMedia('(prefers-reduced-motion:reduce)').matches,maus=matchMedia('(hover:hover) and (pointer:fine)').matches;
const schmal=matchMedia('(max-width:820px)'),auftakt=$('.auftakt'),klebt=$('.klebt'),titel=$('.titel'),saaltitel=$('.saaltext'),kopf=$('.kopf'),film=$('#film');
if(!ruhig)R.classList.add('js');else{film.removeAttribute('autoplay');film.pause()}
requestAnimationFrame(()=>requestAnimationFrame(()=>klebt.classList.add('los')));
const io=(f,o)=>new IntersectionObserver((es,ob)=>es.forEach(e=>{if(e.isIntersecting){f(e.target);ob.unobserve(e.target)}}),o);
const druecke=(knoepfe,b)=>knoepfe.forEach(x=>x.setAttribute('aria-pressed',x==b));

// Was der Gast waehlt, gilt auf der ganzen Seite und steht am Ende in der Einladung
const W={anlass:'Hochzeit',datum:null,gaeste:120,form:'tisch',essen:'serviert',farbe:'rose'};
const FARBEN={rose:{name:'Rosé',f:'#D9ACA4',gl:[.85,.66,.63,1.6],alt:'Runder Tisch mit roséfarbenem Leinen, Rosen und Kerzen im Saal der Fabrik',text:'Gartenrosen, Ranunkeln und ein paar dunkle Blüten auf roséfarbenem Leinen.'},
  salbei:{name:'Salbei',f:'#9AAA8E',gl:[.56,.63,.51,1.7],alt:'Derselbe Tisch in Salbeigrün mit weißen Blüten und Eukalyptus',text:'Weiße Blüten und Eukalyptus auf salbeigrünem Leinen.'},
  bordeaux:{name:'Bordeaux',f:'#6A1F2E',gl:[.42,.082,.15,2.6],alt:'Derselbe Tisch in Bordeaux mit dunkelroten Blüten',text:'Dunkelrote Blüten auf schwerem Leinen in Bordeaux.'},
  sand:{name:'Sand',f:'#D5BC99',gl:[.79,.655,.486,1.6],alt:'Derselbe Tisch in Sandtönen mit Trockenblumen',text:'Trockenblumen und Gräser auf sandfarbenem Leinen.'}};
const ANLASS={Hochzeit:'eine Hochzeit',Geburtstag:'einen Geburtstag',Verlobung:'eine Verlobung',Jubiläum:'ein Jubiläum',Firmenfeier:'eine Firmenfeier',Weihnachtsfeier:'eine Weihnachtsfeier',Tagung:'eine Tagung',Modenschau:'eine Modenschau','Anderer Anlass':'eine Veranstaltung'};
const FORM={tisch:'an runden Tischen',stehend:'im Stehen',reihen:'in Stuhlreihen'},FORMNAME={tisch:'Runde Tische',stehend:'Stehend',reihen:'Stuhlreihen'},MAX={tisch:250,reihen:250,stehend:400};
const ESSEN={serviert:'Essen am Tisch serviert',buffet:'ein Buffet',leer:'nur den Saal'},ESSENNAME={serviert:'Am Tisch serviert',buffet:'Mit Buffet',leer:'Nur der Saal'};
const tagtext=d=>new Date(d+'T12:00').toLocaleDateString('de-DE',{day:'numeric',month:'long',year:'numeric'});
const wort=n=>$(`.wort[data-feld=${n}]`);
function schreibe(){const T={anlass:ANLASS[W.anlass],datum:W.datum=='offen'?'zu einem noch offenen Termin':W.datum?'am '+tagtext(W.datum):'Datum wählen',gaeste:W.gaeste+' Gästen',form:FORM[W.form],essen:ESSEN[W.essen],farbe:W.farbe?FARBEN[W.farbe].name:'noch offen'};
  for(const n in T){const b=wort(n);if(b.textContent!=T[n]){b.textContent=T[n];b.classList.remove('neu');void b.offsetWidth;b.classList.add('neu')}}
  wort('datum').classList.toggle('offen',!W.datum);wort('farbe').classList.toggle('ohne',!W.farbe)}

// Lackflaechen: Auftakt und Fuss
const still=new Image();still.src='b/rose.webp';
const SICHT={auftakt:(w,h)=>w<821?{rh:(h-(w<600?368:424))/h,ax:.86}:{ax:1},fuss:()=>({zoom:1.45,ax:.92,ay:.5})};
const flaechen={};
const ART=R.dataset.auftakt;let neuerAuftakt=null;if(ART)$('canvas[data-lack=auftakt]').remove();
// Auftakte rund ums Feiern (feste.js): eigene Texte, kein Lack auf der ganzen Seite
const FEST={gedeck:['Sie laden ein,','wir decken ein.','Festsaal in Neuss mit 600\u00a0m² für Hochzeiten, Firmenfeiern und private Feste. Tische, Dekoration und Essen kommen auf Wunsch von uns.'],
  anlass:['Was','feiern Sie?','Festsaal in Neuss: 600\u00a0m² für Hochzeiten, Firmenfeiern und private Feste mit 30 bis 400\u00a0Gästen.'],
  licht:['Der Abend','gehört Ihnen.','600\u00a0m² Festsaal in Neuss für Hochzeiten, Firmenfeiern und private Feste mit 30 bis 400\u00a0Gästen.']}[R.dataset.fest];
if(FEST){$$('h1 span').forEach((e,i)=>e.textContent=FEST[i]+' ');$('.titel p').textContent=FEST[2];$('.saaltext p').textContent='Säulen, Kronleuchter und große Fenster, alles auf einer Ebene im ersten Obergeschoss eines Backsteinbaus. Seit 2015 wird hier gefeiert und getanzt.';
  $('meta[name=description]').content='Festsaal in Neuss: 600 m² für Hochzeiten, Firmenfeiern und private Feste mit 30 bis 400 Gästen. Mit Buffet, Menü oder nur der Saal.';
  $$('canvas[data-lack]').forEach(c=>c.remove());film.pause();film.removeAttribute('src');film.removeAttribute('poster');R.classList.add('betextet')}
for(const c of $$('canvas[data-lack]')){const n=c.dataset.lack;try{const l=lack(c,film,still,SICHT[n]);if(l)flaechen[n]={l,c,an:false}}catch(e){console.error(e)}if(!flaechen[n])c.remove()}
if(flaechen.auftakt)R.classList.add('gl');
if(flaechen.fuss){const l=flaechen.fuss.l;l.voll=1;l.c1=FARBEN.rose.gl;l.tropfen=false}
const sehen=new IntersectionObserver(es=>es.forEach(e=>{const f=Object.values(flaechen).find(f=>f.c==e.target);f.an=e.isIntersecting;if(ruhig&&f.an)setTimeout(malen,60)}),{rootMargin:'10%'});
Object.values(flaechen).forEach(f=>sehen.observe(f.c));
const malen=()=>{for(const f of Object.values(flaechen))if(f.an)f.l.male(ruhig)};
if(ruhig){still.onload=()=>setTimeout(malen,50);addEventListener('scroll',()=>requestAnimationFrame(malen),{passive:true})}else(function lauf(){requestAnimationFrame(lauf);malen()})();
addEventListener('pointermove',e=>{if(!ruhig)for(const f of Object.values(flaechen))if(f.an)f.l.zeiger(e.clientX,e.clientY)},{passive:true});
addEventListener('pointerdown',()=>{if(!ruhig&&!FEST&&film.paused)film.play().catch(()=>{})},{passive:true});

// Beim Scrollen: Lack laeuft ab, der Hochzeitstag vergeht
const abend=$('.abend'),szenen=$$('#abendbild>*'),stunden=$$('.stunden li');
// Am Rechner schaltet eine Geste genau eine Stunde weiter, auf Touchgeraeten wischt man durch die Bilder.
// Solange der Block klebt, sieht man die Scrollposition nicht. Darum darf sie auf den Ruhepunkt der Stunde springen.
const streifen=matchMedia('(max-width:820px),(hover:none) and (pointer:coarse)'),abendbild=$('#abendbild'),rad={zeit:-1e4,schritt:0,weg:0,fertig:true,drin:false,raus:0,spitze:0,tief:0,liste:[]};
const lage=()=>{const r=abend.getBoundingClientRect(),raum=r.height-innerHeight;return{oben:scrollY+r.top,raum,p:-r.top/raum}},innen=p=>p>0&&p<1;
const springe=y=>scrollTo({top:y,behavior:'instant'}),rast=(l,k)=>l.oben+l.raum*(k+.5)/4;
function zeige(k){if(k==stunde)return;stunde=k;stunden.forEach((li,i)=>{li.classList.toggle('an',i==k);$('a',li).toggleAttribute('aria-current',i==k)});szenen.forEach((b,i)=>b.classList.toggle('an',i<=k))}
stunden.forEach((li,k)=>$('a',li).onclick=e=>{e.preventDefault();if(streifen.matches)return abendbild.scrollTo({left:szenen[k].offsetLeft,behavior:ruhig?'instant':'smooth'});
  const l=lage();scrollTo({top:rast(l,k),behavior:innen(l.p)||ruhig?'instant':'smooth'});zeige(k)});
abendbild.addEventListener('scroll',()=>{if(streifen.matches)zeige(Math.min(3,Math.round(abendbild.scrollLeft/(szenen[1].offsetLeft||1))))},{passive:true});
// Neue Geste: kurze Pause davor, oder der Schwung nimmt wieder zu statt auszulaufen
addEventListener('wheel',e=>{if(streifen.matches||e.ctrlKey||Math.abs(e.deltaX)>Math.abs(e.deltaY))return;
  const t=e.timeStamp,d=e.deltaY*(e.deltaMode==1?16:1),pause=t-rad.zeit>140;rad.zeit=t;
  rad.liste=rad.liste.filter(x=>t-x[0]<300);rad.liste.push([t,Math.abs(d)]);
  const summe=(a,b)=>rad.liste.reduce((s,x)=>t-x[0]>=a&&t-x[0]<b?s+x[1]:s,0),jetzt=summe(0,150);
  if(jetzt>=rad.spitze)rad.spitze=rad.tief=jetzt;else rad.tief=Math.min(rad.tief,jetzt);
  const neu=pause||jetzt>30&&(t-rad.schritt>600&&jetzt>=summe(150,300)*.9||t-rad.schritt>250&&rad.tief<rad.spitze*.6&&jetzt>rad.tief*1.5);
  if(neu){rad.weg=0;rad.fertig=false;rad.raus=0}else if(rad.raus)return;
  const l=lage();if(!innen(l.p)){rad.drin=false;return}
  rad.drin=true;if(rad.fertig)return;rad.weg+=d;if(Math.abs(rad.weg)<10)return;
  const k=stunde+Math.sign(rad.weg);rad.fertig=true;rad.schritt=t;rad.spitze=rad.tief=0;
  if(k<0||k>3){// Dieselbe Geste fuehrt gleich bis zum Nachbarblock
    rad.drin=false;rad.raus=1;const z=k<0?l.oben-1:l.oben+l.raum+1;springe(z);scrollTo({top:k<0?z-innerHeight:z+innerHeight-1,behavior:ruhig?'instant':'smooth'})}else{zeige(k);springe(rast(l,k))}},{passive:true,capture:true});
// Auch die Nachbarn bremsen, sonst rollt der restliche Schwung ueber ihren Anfang hinweg
for(const b of[abend.previousElementSibling,abend,abend.nextElementSibling])b.addEventListener('wheel',e=>{if((rad.drin||rad.raus)&&e.cancelable&&!e.ctrlKey&&Math.abs(e.deltaX)<=Math.abs(e.deltaY))e.preventDefault()},{passive:false});
let alt=scrollY,stunde=0,warInnen=false;const stufe=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x)};
function scrolle(){const y=scrollY;
  if(!ruhig){const weg=auftakt.offsetHeight-klebt.offsetHeight,p=Math.min(1,Math.max(0,y/weg));
    if(flaechen.auftakt){flaechen.auftakt.l.lauf=Math.min(1,Math.max(0,(p-.04)/.74));flaechen.auftakt.l.tropfen=p<.02}else $('.still').style.opacity=1-stufe(.1,.6,p);
    neuerAuftakt?.(p);klebt.style.setProperty('--p',p);const t=stufe(.03,.15,p),s=stufe(.56,.74,p);
    if(R.dataset.fest=='licht'&&schmal.matches){// Am Telefon laeuft die Schrift mit dem Finger, nur das Bild bleibt stehen
      titel.style.cssText=`opacity:${1-stufe(.36,.56,p)};transform:translateY(${-p*weg}px);visibility:${p>.56?'hidden':'visible'}`;saaltitel.style.cssText=`transform:translateY(${(1-p)*weg}px)`}
    else{titel.style.cssText=`opacity:${1-t};transform:translateY(${-t*5}rem);visibility:${t==1?'hidden':'visible'}`;saaltitel.style.cssText=`opacity:${s};transform:translateY(${(1-s)*3}rem);visibility:${s?'visible':'hidden'}`}}
  if(!streifen.matches){const l=lage(),in_=innen(l.p),amRad=performance.now()-rad.zeit<200;
    if(in_&&!warInnen&&amRad){rad.drin=rad.fertig=true;rad.schritt=performance.now();zeige(y>alt?0:3)}
    warInnen=in_;if(in_&&amRad&&rad.drin){kopf.classList.add('weg');const z=rast(l,stunde);if(Math.abs(y-z)>1)springe(z);alt=z;return}
    zeige(Math.min(3,Math.max(0,Math.floor(l.p*4))))}
  kopf.classList.toggle('weg',y>alt&&y>60);kopf.classList.toggle('fest',y>innerHeight*.3&&y<alt||y>innerHeight*.3&&kopf.classList.contains('fest'));if(y<innerHeight*.12)kopf.classList.remove('fest');alt=y}
addEventListener('scroll',scrolle,{passive:true});addEventListener('resize',scrolle);scrolle();
if(ART)import(FEST?'./feste.js?v=4':'./auftakt.js?v=4').then(m=>m.auftakt(ART,{ruhig,maus,faerbe:n=>faerbe(n),waehle:a=>{W.anlass=a;schreibe()}})).then(f=>{neuerAuftakt=f;scrolle()}).catch(e=>{console.error(e);klebt.classList.add('steht')});

// Bild austauschen: das neue legt sich mit einer Maske ueber das alte
function lege(wo,src,alt,art,gilt){const i=new Image();i.src=src;i.alt=alt;i.className=ruhig?'':art;i.decode().catch(()=>{}).then(()=>{if(!gilt())return;wo.append(i);const weg=()=>{while(wo.firstElementChild!=i)wo.firstElementChild.remove();i.className=''};ruhig?weg():i.onanimationend=weg})}
const vorab=(wo,bilder)=>io(()=>bilder.forEach(b=>new Image().src=b),{rootMargin:'80%'}).observe($(wo));
vorab('.farbe',Object.keys(FARBEN).map(n=>`b/tisch-${n}.webp`));

// Farbe: der Tisch zieht sich um, Einladung, Saalmodell und Fuss ziehen mit
let tischfarbe='rose',modell=null;
function faerbe(n){W.farbe=n;schreibe();if(!n)return;const F=FARBEN[n];druecke($$('[data-farbe]'),$(`[data-farbe=${n}]`));$('#farbtext').textContent=F.text;R.style.setProperty('--lack',F.f);if(FEST)$('.fuss .gross').style.backgroundImage=`url(b/tisch-${n}.webp)`;flaechen.fuss?.l.faerbe(F.gl,ruhig);modell?.farbe(n);if(ruhig)requestAnimationFrame(malen);
  if(n!=tischfarbe){tischfarbe=n;lege($('#tischbild'),`b/tisch-${n}.webp`,F.alt,'guss',()=>tischfarbe==n)}}
R.style.setProperty('--lack',FARBEN.rose.f);
$$('[data-farbe]').forEach(b=>b.onclick=()=>faerbe(b.dataset.farbe));

// Stimmen
const ZITATE=['„Absolut verblüffend, was hier das Team mit Deko und Raumgestaltung auf die Beine stellt. Das eine Mal war es eine Hochzeit und das andere Mal ein Firmenevent: nicht wieder zu erkennen!“','„War sehr lecker, hatten eine Geburtstag Party - sehr gut.“','„Das Essen war sensationell - kreativ, frisch und auf den Punkt zubereitet.“','„Der gesamte Ablauf hat perfekt funktioniert.“'];
$$('[data-z]').forEach((b,i,a)=>b.onclick=()=>{if(b.getAttribute('aria-pressed')=='true')return;druecke(a,b);const p=$('#zitat');p.textContent=ZITATE[b.dataset.z];p.classList.remove('kommt');void p.offsetWidth;p.classList.add('kommt')});

// Platz fuer das laengste Zitat freihalten, sonst springt die Seite beim Umschalten
const zitathoehe=()=>{const p=$('#zitat'),k=p.cloneNode();k.removeAttribute('id');k.style.cssText='position:absolute;visibility:hidden;width:'+p.offsetWidth+'px';p.after(k);p.style.minHeight=Math.max(...ZITATE.map(z=>(k.textContent=z,k.offsetHeight)))+'px';k.remove()};
document.fonts.ready.then(zitathoehe);let zitatbreite=innerWidth;addEventListener('resize',()=>{if(innerWidth!=zitatbreite){zitatbreite=innerWidth;zitathoehe()}});

// Auftritte
const rein=io(e=>e.classList.add('auf'),{threshold:.12,rootMargin:'0px 0px -6%'});$$('.da,.bild').forEach(e=>rein.observe(e));
const spiel=new IntersectionObserver(es=>es.forEach(e=>{if(ruhig)return;e.isIntersecting?e.target.play().catch(()=>{}):e.target.pause()}));$$('[data-film]').forEach(v=>spiel.observe(v));

// Tafel: die Gaeste stossen genau einmal an, danach bleibt das Bild ruhig liegen
const E=$('.essen'),T=$('.tisch'),V='b/tafel-',K=$$('[data-w]');
// Der Film laedt schon vor dem Block und startet, wenn der Tisch zu sehen ist. Am Telefon reicht der mittlere Ausschnitt
if(!ruhig)io(()=>{const hoch=innerWidth<600,a=Object.assign(document.createElement('video'),{src:hoch?'b/toast-hoch.mp4':'b/toast.mp4',muted:true,playsInline:true,preload:'auto',className:'lage'+(hoch?' mitte':'')}),auf=()=>E.classList.add('auf');a.ontimeupdate=()=>{if(a.currentTime>2.7)auf()};
  T.firstElementChild.after(a);a.onended=()=>{if(a.isConnected)gedeckt(W.essen)};
  io(()=>{if(!a.isConnected)return auf();a.play().catch(()=>{a.remove();gedeckt(W.essen);auf()});setTimeout(auf,4200)},{threshold:.55}).observe($('.platz'))},{rootMargin:'100%'}).observe($('.feld'));
function decke(n){const b=K.find(b=>b.dataset.w==n);W.essen=n;schreibe();if(b.getAttribute('aria-pressed')=='true')return;druecke(K,b);E.classList.add('auf');gedeckt(n)}
function gedeckt(n){
  const i=new Image();i.src=`${V}${n}.webp`;i.alt='';i.className='lage'+(ruhig?'':' licht');i.decode().catch(()=>{}).then(()=>{if(W.essen!=n)return;T.append(i);const weg=()=>{$$('.lage',T).forEach(x=>{if(x!=i&&i.compareDocumentPosition(x)&2)x.remove()});i.classList.remove('licht')};ruhig?weg():i.onanimationend=weg})}
K.forEach(b=>b.onclick=()=>decke(b.dataset.w));if(ruhig)gedeckt(W.essen);

// Anlaesse: derselbe Saal wird umgebaut
const FESTE={tagung:{t:'Tagung oder Kongress',p:'Morgens Vorträge mit Bühne und Ton, abends Buffet und DJ. Bestuhlung und Technik richten wir nach Ihrem Programm ein.',o:'Stuhlreihen vor der Bühne',a:'Tagung',k:'Tagung anfragen',form:'reihen',n:150,alt:'Der Saal mit Stuhlreihen und Leinwand'},
  weihnacht:{t:'Weihnachtsfeier',p:'Lange Tafeln, Kerzen und ein Menü oder Buffet von Gusto Niederrhein. Später ist Platz zum Tanzen.',o:'Bis zu 250 Gäste am Tisch',a:'Weihnachtsfeier',k:'Weihnachtsfeier anfragen',form:'tisch',n:180,alt:'Der Saal am Abend mit langen gedeckten Tafeln und Lichterketten'},
  mode:{t:'Modenschau',p:'Der Laufsteg führt zwischen den Säulen durch den Saal. Scheinwerfer und Musikanlage sind schon da.',o:'Stuhlreihen am Laufsteg',a:'Modenschau',k:'Modenschau anfragen',form:'reihen',n:200,alt:'Der Saal mit weißem Laufsteg und Stuhlreihen'},
  geburtstag:{t:'Geburtstag',p:'Für runde Geburtstage, bei denen alle kommen. Mit Buffet, Theke und freier Tanzfläche unter der Discokugel.',o:'Ab etwa 30, im Stehen bis zu 400 Gäste',a:'Geburtstag',k:'Geburtstag anfragen',form:'stehend',n:100,alt:'Der Saal mit Ballons an den Säulen und freier Tanzfläche'}};
vorab('.anlaesse',Object.keys(FESTE).map(n=>`b/anlass-${n}.webp`));
let fest='tagung';const A=$$('[data-a]');
function feiere(n){if(n==fest)return;fest=n;const F=FESTE[n];druecke(A,A.find(b=>b.dataset.a==n));$('#anlasstitel').textContent=F.t;$('#anlasstext').textContent=F.p;$('#anlassplatz').textContent=F.o;$('#anlassanfrage').textContent=F.k;lege($('#anlassbild'),`b/anlass-${n}.webp`,F.alt,'licht',()=>fest==n)}
let ruhe;A.forEach(b=>{b.onclick=()=>feiere(b.dataset.a);if(maus){b.onpointerenter=()=>{clearTimeout(ruhe);ruhe=setTimeout(()=>feiere(b.dataset.a),140)};b.onpointerleave=()=>clearTimeout(ruhe)}});
let wisch=null;const AB=$('#anlassbild');AB.addEventListener('touchstart',e=>wisch=[e.touches[0].clientX,e.touches[0].clientY],{passive:true});
AB.addEventListener('touchend',e=>{if(!wisch)return;const dx=e.changedTouches[0].clientX-wisch[0],dy=e.changedTouches[0].clientY-wisch[1];wisch=null;if(Math.abs(dx)<45||Math.abs(dx)<Math.abs(dy)*1.4)return;const N=Object.keys(FESTE);feiere(N[(N.indexOf(fest)+(dx<0?1:N.length-1))%N.length])},{passive:true});
const uebernimm=()=>{const F=FESTE[fest];W.anlass=F.a;stelle(F.form,F.n)};$('#anlassanfrage').onclick=uebernimm;$('#anlasssaal').onclick=uebernimm;
$$('[data-anlass]').forEach(a=>a.addEventListener('click',()=>{W.anlass=a.dataset.anlass;schreibe()}));

// Saalmodell
const S=$('.saal'),regler=$('#saalregler'),FK=$$('[data-form]');
function stelle(form,n){const zuviel=n>MAX[form];if(zuviel)form='stehend';W.form=form;W.gaeste=Math.max(30,Math.min(400,n));n=W.gaeste;
  regler.value=n;regler.style.setProperty('--s',(n-30)/3.7+'%');$('#saalzahl').textContent=n;druecke(FK,FK.find(b=>b.dataset.form==form));$('#saalanfrage').textContent=`Mit ${n} Gästen anfragen`;
  $('#saaltext').textContent=form=='tisch'?(n==250?'Der Saal ist voll. Mit mehr Gästen wird es ein Fest im Stehen.':`${Math.ceil(n/10)} Tische mit bis zu zehn Plätzen. Das Buffet steht an der Fensterseite.`):form=='reihen'?'Alle Stühle stehen zur Bühne. So sehen auch die hinteren Reihen, wer spricht.':n>250?'Mit mehr als 250 Gästen feiern Sie im Stehen, an Stehtischen im ganzen Saal.':'Stehtische im ganzen Saal, viel Platz zum Reden und Tanzen.';
  schreibe();modell?.zeige(form,n)}
regler.oninput=()=>stelle(W.form,+regler.value);FK.forEach(b=>b.onclick=()=>stelle(b.dataset.form,Math.min(W.gaeste,MAX[b.dataset.form])));
io(async()=>{try{const{saal}=await import('./raum.js?v=4');modell=saal($('#raum'),{ruhig,schilder:$$('.schilder i')});const lage=()=>modell.versatz(innerWidth>820?-.13:0,innerWidth>820?-.035:0);lage();addEventListener('resize',lage);modell.zeige(W.form,W.gaeste);modell.farbe(W.farbe||'rose')}
  catch(e){console.error(e);$('.modell').innerHTML='<img class="ersatz" src="b/saalmodell.webp" alt="Modell des Saals mit runden Tischen, Theke, Tanzfläche und Bühne">';$('.blicke').hidden=true;$('.drehen').hidden=true}},{rootMargin:'120%'}).observe(S);
$('#raum').addEventListener('pointerdown',()=>S.classList.add('gedreht'));
$('#abendlicht').onclick=e=>{const an=S.classList.toggle('nacht');e.currentTarget.setAttribute('aria-pressed',an);modell?.abend(an)};
$('#augenhoehe').onclick=e=>{const an=S.classList.toggle('drin');e.currentTarget.setAttribute('aria-pressed',an);e.currentTarget.textContent=an?'Von oben ansehen':'In den Saal gehen';modell?.auge(an)};
stelle('tisch',120);

// Bilderband mit der Maus ziehen
const band=$('.band');let zug=null;band.onpointerdown=e=>{if(e.pointerType=='mouse'){zug=[e.clientX,band.scrollLeft];band.setPointerCapture(e.pointerId);band.classList.add('zieht')}};
band.onpointermove=e=>{if(zug)band.scrollLeft=zug[1]-(e.clientX-zug[0])};band.onpointerup=band.onpointercancel=()=>{zug=null;band.classList.remove('zieht')};

// Menue
// Spruenge auf der Seite lassen die Adresse sauber, sonst landet jedes Neuladen wieder am Sprungziel
document.addEventListener('click',e=>{const a=e.target.closest?.('a[href^="#"]');if(!a||e.defaultPrevented||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;e.preventDefault();
  const z=document.getElementById(a.hash.slice(1));if(!z)return scrollTo({top:0});z.scrollIntoView();z.tabIndex=-1;z.style.outline='none';z.focus({preventScroll:true})});
const M=$('#menue');$('.menue').onclick=()=>M.showModal();M.onclick=e=>{if(e.target.closest('a,.knopfzu'))M.close()};

// Einladung: jedes markierte Wort oeffnet seine Auswahl
const D=$('#wahlkarte'),iso=d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;let am=null,monat;
const knopf=(text,an,f,farbe)=>{const b=document.createElement('button');b.type='button';b.setAttribute('aria-pressed',an);if(farbe){const i=document.createElement('i');i.style.setProperty('--f',farbe);b.append(i)}b.append(text);b.onclick=f;return b};
const fertig=()=>{schreibe();D.close()};
function liste(werte,ist,f){const o=document.createElement('div');o.className='optionen';for(const[k,t,c]of werte)o.append(knopf(t,k===ist,()=>{f(k);fertig()},c));D.replaceChildren(o)}
function kalender(fokus){const heute=iso(new Date()),j=monat.getFullYear(),m=monat.getMonth(),k=document.createElement('div');k.className='monat';
  const blatt=(d,n)=>{const b=knopf('',false,()=>{monat=new Date(j,m+d,1);kalender(d<0?'v':'n')});b.removeAttribute('aria-pressed');b.setAttribute('aria-label',n);return b},v=blatt(-1,'Voriger Monat'),n=blatt(1,'Nächster Monat'),t=document.createElement('span');
  t.textContent=monat.toLocaleDateString('de-DE',{month:'long',year:'numeric'});t.setAttribute('aria-live','polite');v.disabled=iso(new Date(j,m,0))<heute;k.append(v,t,n);
  const g=document.createElement('div');g.className='tage';for(const w of['Mo','Di','Mi','Do','Fr','Sa','So'])g.append(Object.assign(document.createElement('span'),{textContent:w}));
  for(let d=1;d<=new Date(j,m+1,0).getDate();d++){const x=iso(new Date(j,m,d)),b=knopf(String(d),W.datum==x,()=>{W.datum=x;fertig()});b.setAttribute('aria-label',tagtext(x));b.disabled=x<heute;if(d==1)b.style.gridColumnStart=(new Date(j,m,1).getDay()+6)%7+1;g.append(b)}
  const o=knopf('Der Termin ist noch offen',false,()=>{W.datum='offen';fertig()});o.className='weblink';o.removeAttribute('aria-pressed');D.replaceChildren(k,g,o);(fokus=='v'&&!v.disabled?v:fokus?n:$('[aria-pressed=true]',g)||n).focus()}
const KARTE={anlass:()=>liste(Object.keys(ANLASS).map(a=>[a,a]),W.anlass,a=>W.anlass=a),essen:()=>liste(Object.entries(ESSENNAME),W.essen,n=>decke(n)),form:()=>liste(Object.entries(FORMNAME),W.form,f=>stelle(f,Math.min(W.gaeste,MAX[f]))),
  farbe:()=>liste([...Object.entries(FARBEN).map(([k,F])=>[k,F.name,F.f]),[null,'Noch offen','#eadfd2']],W.farbe,faerbe),
  datum(){const d=W.datum&&W.datum!='offen'?new Date(W.datum+'T12:00'):new Date();monat=new Date(d.getFullYear(),d.getMonth(),1);kalender()},
  gaeste(){const g=document.createElement('div');g.className='mengen';g.innerHTML='<div class="zahl"><output for="menge"></output><label for="menge">Gäste</label></div><input id="menge" type="range" min="30" max="400" step="10"><button type="button" class="knopf">Übernehmen</button>';const i=$('input',g),z=()=>{$('output',g).textContent=i.value;i.style.setProperty('--s',(i.value-30)/3.7+'%')};i.value=W.gaeste;z();i.oninput=()=>{z();stelle(W.form,+i.value)};$('button',g).onclick=fertig;D.replaceChildren(g)}};
$$('.wort').forEach(b=>b.onclick=()=>{am=b;b.setAttribute('aria-expanded',true);D.setAttribute('aria-label',{anlass:'Anlass',datum:'Datum',gaeste:'Gästezahl',form:'Bestuhlung',essen:'Essen',farbe:'Farbe'}[b.dataset.feld]+' wählen');D.style.cssText='';D.showModal();KARTE[b.dataset.feld]();
  if(innerWidth>820){const r=b.getBoundingClientRect(),w=D.offsetWidth,h=D.offsetHeight,u=r.bottom+10;D.style.left=Math.max(16,Math.min(innerWidth-w-16,r.left+r.width/2-w/2))+'px';D.style.top=(u+h<innerHeight-16?u:r.top-h-10>16?r.top-h-10:Math.max(16,innerHeight-h-16))+'px'}});
D.addEventListener('close',()=>{am?.setAttribute('aria-expanded',false);am?.focus({preventScroll:true})});D.addEventListener('click',e=>{if(e.target==D){const r=D.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)D.close()}});

// Abschluss: Karte in den Umschlag, Lacksiegel darauf
// shortcut: oeffnet nur eine fertige Nachricht (WhatsApp oder E-Mail), vor dem Start an den echten Versand anschliessen.
const form=$('#form'),fehler=$('#fehler'),danach=$('.danach');
form.addEventListener('input',e=>{e.target.removeAttribute('aria-invalid');fehler.textContent=''});
form.onsubmit=e=>{e.preventDefault();const name=$('#name').value.trim(),kontakt=$('#kontakt').value.trim(),text=$('#text').value.trim();
  if(!W.datum){fehler.textContent='Bitte wählen Sie noch ein Datum oder lassen Sie den Termin offen.';wort('datum').focus();return}
  const f=[[$('#name'),name,'Bitte tragen Sie Ihren Namen ein.'],[$('#kontakt'),/@.+\.|(\d\D*){6}/.test(kontakt),'Bitte tragen Sie eine E-Mail-Adresse oder Telefonnummer ein.']].filter(x=>{x[1]?x[0].removeAttribute('aria-invalid'):x[0].setAttribute('aria-invalid',true);return!x[1]});
  if(f.length){fehler.textContent=f[0][2];f[0][0].focus();return}
  const tag=W.datum=='offen'?'noch offen':tagtext(W.datum),z=[`Anlass: ${W.anlass}`,`Wunschdatum: ${tag}`,`Gäste: etwa ${W.gaeste}`,`Bestuhlung: ${FORMNAME[W.form]}`,`Essen: ${ESSENNAME[W.essen]}`,`Farbe: ${W.farbe?FARBEN[W.farbe].name:'noch offen'}`,`Name: ${name}`,`Kontakt: ${kontakt}`];if(text)z.push('',text);
  $('#wa').href=`https://wa.me/491784159243?text=${encodeURIComponent(['Guten Tag, ich möchte in der Fabrik feiern.','',...z].join('\n'))}`;
  $('#mail').href=`mailto:info@fabrik-eventlocation.de?subject=${encodeURIComponent(`Anfrage ${W.anlass}, ${tag}`)}&body=${encodeURIComponent(z.join('\r\n'))}`;
  danach.hidden=false;form.classList.add('zu');danach.focus({preventScroll:true});form.scrollIntoView({block:form.offsetHeight>innerHeight-80?'start':'center',behavior:ruhig?'auto':'smooth'})};
$('#zurueck').onclick=()=>{form.classList.remove('zu');danach.hidden=true;wort('anlass').focus()};
