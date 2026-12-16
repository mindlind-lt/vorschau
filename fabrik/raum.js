// Der Saal als Modell. Masse aus dem Innenraumplan des Kunden (31,22 x 19,02 m, Stand 15.03.2023).
// shortcut: Raumhoehe nach Fotos geschaetzt, ersetzen sobald der Kunde sie nennt.
import{Scene,PerspectiveCamera,WebGLRenderer,Group,Mesh,InstancedMesh,BoxGeometry,PlaneGeometry,CylinderGeometry,SphereGeometry,CapsuleGeometry,IcosahedronGeometry,TorusGeometry,LatheGeometry,Vector2,MeshStandardMaterial,MeshBasicMaterial,DirectionalLight,HemisphereLight,PointLight,Color,Vector3,Object3D,CanvasTexture,SRGBColorSpace,ACESFilmicToneMapping,PCFShadowMap,PMREMGenerator,DoubleSide,RoomEnvironment,mergeGeometries}from'./dreid.js';

const H=4.1,X0=-15.2,X1=15.2,Z0=-9.1,Z1=9.1,SX=[-9.39,-3.38,2.63,8.63],SZ=[-4.5,-.03,4.45];
export const PLATZ={tisch:{min:30,max:250},reihen:{min:30,max:250},stehend:{min:30,max:400}};
export const TUCH={rose:'#d3a59c',salbei:'#8fa286',bordeaux:'#6d1b2b',sand:'#d3b48a'};
const BLUME={rose:'#f2cfc0',salbei:'#f3ead9',bordeaux:'#a32236',sand:'#d8a67e'};
const KLEID=['#5a1923','#c99a8c','#e6c8be','#8d9c80','#33262a','#f3ece0','#b98f5e','#463a40','#a4505a','#2c2a33'];
const HAAR=['#2b1c17','#4a3022','#7a5233','#b98f5e','#1c1413','#8d8279'];
const HAUT=['#e8c1a4','#d7a583','#b27c58','#8a5a3d','#f0cfb6'];
let saat=7;const zufall=()=>(saat=(saat*16807)%2147483647)/2147483647;

// --- Sitzordnungen ---
function tische(){const r=[];
  for(const z of[-6.75,-2.26,2.2,6])for(const x of[-6.38,-.38,5.63])for(const d of[-1.42,1.42]){
    if(z==6&&x>4)continue;                       // Lager
    r.push([x+d,z])}
  r.push([-11.5,-6.75],[10.4,-6.75],[13.2,-6.75],[-11.2,-2.26],[-11.2,2.2],[-11.2,6]);
  const mitte=[4,-1];return r.sort((a,b)=>Math.hypot(a[0]-mitte[0],(a[1]-mitte[1])*1.3)-Math.hypot(b[0]-mitte[0],(b[1]-mitte[1])*1.3))}
function reihen(){const r=[];
  for(let x=9.3;x>-12.5;x-=1.02)for(const[a,b]of[[-3.75,-.75],[.7,3.75],[-7.9,-5.2],[5.2,6.6]]){
    if(a>5&&x>3.8)continue;
    for(let z=a;z<=b+.01;z+=.6)r.push([x,z])}
  return r.sort((a,b)=>Math.round((b[0]-a[0])*10)/10+(Math.abs(a[1])-Math.abs(b[1]))*.35)}
function stehend(){const r=[],steh=[];saat=11;
  const frei=(x,z,d)=>x>-12.4&&x<14.4&&z>-8.2&&z<(x<-1.6&&x>-7?6.9:8.2)&&!(x>4&&x<11&&z>4)&&!SX.some(a=>SZ.some(b=>Math.hypot(a-x,b-z)<.75))&&!(x>12.6&&Math.abs(z)<2.6)&&r.every(p=>Math.hypot(p[0]-x,p[1]-z)>d);
  for(let n=0;n<9000&&steh.length<26;n++){const x=-12+zufall()*25,z=-8+zufall()*16;if(frei(x,z,0)&&frei(x+.7,z,0)&&frei(x-.7,z,0)&&frei(x,z+.7,0)&&frei(x,z-.7,0)&&steh.every(p=>Math.hypot(p[0]-x,p[1]-z)>3.3))steh.push([x,z])}
  steh.sort((a,b)=>Math.hypot(a[0]-3,a[1])-Math.hypot(b[0]-3,b[1]));
  const gruppen=steh.map(([x,z])=>{const g=[],k=4+Math.floor(zufall()*3),s=zufall()*6;for(let i=0;i<k;i++){const w=s+i/k*6.283,R=.74+zufall()*.12,px=x+Math.cos(w)*R,pz=z+Math.sin(w)*R;if(frei(px,pz,.45)){g.push([px,pz,w+Math.PI]);r.push(g[g.length-1])}}return g});
  for(let n=0;n<60000&&r.length<400;n++){const x=-12+zufall()*26,z=-8+zufall()*16;if(!frei(x,z,.5))continue;
    const k=2+Math.floor(zufall()*3),s=zufall()*6;for(let i=0;i<k&&r.length<400;i++){const w=s+i/k*6.283,px=x+Math.cos(w)*.42,pz=z+Math.sin(w)*.42;if(frei(px,pz,.46))r.push([px,pz,w+Math.PI])}}
  return{leute:r,tische:steh}}

// --- Formen ---
const roh=g=>{const n=g.index?g.toNonIndexed():g;n.deleteAttribute('uv');return n};
const kasten=(w,h,d,x=0,y=0,z=0)=>roh(new BoxGeometry(w,h,d)).translate(x,y,z);
function tuchform(r,h){const g=new CylinderGeometry(r,r*1.13,h,72,6,true),p=g.attributes.position;
  for(let i=0;i<p.count;i++){const y=p.getY(i),t=(h/2-y)/h,a=Math.atan2(p.getZ(i),p.getX(i)),f=1+t*.055*Math.sin(a*14)+t*.02*Math.sin(a*5+1);p.setX(i,p.getX(i)*f);p.setZ(i,p.getZ(i)*f)}g.computeVertexNormals();
  const d=new CylinderGeometry(r,r,.012,72);const m=mergeGeometries([roh(g).translate(0,h/2,0),roh(d).translate(0,h,0)]);return m}
function stuhlform(){const l=new CapsuleGeometry(.2,.3,6,14);l.scale(1,1,.2);
  const s=mergeGeometries([roh(new CylinderGeometry(.23,.27,.46,18)).translate(0,.23,0),roh(l).translate(0,.68,-.2)]);return s}
const gast=sitz=>{const u=sitz?[[.0,.46],[.17,.47],[.175,.6],[.135,.76],[.165,.95],[.15,1.06],[.06,1.13],[.045,1.2],[0,1.2]]:[[0,0],[.15,.01],[.155,.2],[.14,.62],[.16,.86],[.125,1.05],[.165,1.28],[.15,1.38],[.06,1.45],[.045,1.52],[0,1.52]];
  const k=new LatheGeometry(u.map(([x,y])=>new Vector2(x,y)),16);k.scale(1.08,1,.74);return roh(k)};
function boden(){const c=document.createElement('canvas');c.width=2048;c.height=1228;const g=c.getContext('2d');g.fillStyle='#bcb4a8';g.fillRect(0,0,2048,1228);saat=3;
  for(let i=0;i<420;i++){const x=zufall()*2048,y=zufall()*1228,r=40+zufall()*190,v=zufall(),f=g.createRadialGradient(x,y,0,x,y,r);f.addColorStop(0,v>.5?'rgba(236,230,220,.16)':'rgba(120,108,98,.13)');f.addColorStop(1,'rgba(160,150,140,0)');g.fillStyle=f;g.fillRect(x-r,y-r,r*2,r*2)}
  for(let i=0;i<260;i++){let x=zufall()*2048,y=zufall()*1228,w=zufall()*6.28;g.strokeStyle=`rgba(86,74,68,${.05+zufall()*.16})`;g.lineWidth=.6+zufall()*1.8;g.beginPath();g.moveTo(x,y);for(let k=0;k<16;k++){w+=(zufall()-.5)*1.1;x+=Math.cos(w)*16;y+=Math.sin(w)*16;g.lineTo(x,y)}g.stroke()}
  const t=new CanvasTexture(c);t.colorSpace=SRGBColorSpace;t.anisotropy=8;return t}
function himmel(){const c=document.createElement('canvas');c.width=4;c.height=128;const g=c.getContext('2d'),f=g.createLinearGradient(0,0,0,128);f.addColorStop(0,'#fff');f.addColorStop(1,'#efe9de');g.fillStyle=f;g.fillRect(0,0,4,128);const t=new CanvasTexture(c);t.colorSpace=SRGBColorSpace;return t}

export function saal(canvas,{ruhig=false,schilder=[]}={}){
  const R=new WebGLRenderer({canvas,antialias:true,alpha:true,powerPreference:'high-performance'});
  R.toneMapping=ACESFilmicToneMapping;R.toneMappingExposure=1.06;R.shadowMap.enabled=true;R.shadowMap.type=PCFShadowMap;
  const S=new Scene(),K=new PerspectiveCamera(32,1,.1,140),pm=new PMREMGenerator(R);S.environment=pm.fromScene(new RoomEnvironment(),.04).texture;S.environmentIntensity=.5;
  const mat=(c,o={})=>new MeshStandardMaterial({color:c,roughness:.85,metalness:0,...o});
  const M={wand:mat('#f1ebe1'),kante:mat('#d9cfc1'),sockel:mat('#3a2a2c'),boden:mat('#d2c8bc',{map:boden(),roughness:.42,envMapIntensity:.7}),glas:new MeshBasicMaterial({map:himmel(),color:'#fff'}),rahmen:mat('#fbf8f2',{roughness:.5}),stahl:mat('#b9b6b1',{metalness:.85,roughness:.32}),schwarz:mat('#26201f',{roughness:.55}),holz:mat('#7b5338',{roughness:.6}),
    tuch:mat(TUCH.rose,{roughness:.95,side:DoubleSide}),weiss:mat('#f7f2ea',{roughness:.9}),blume:mat(BLUME.rose,{roughness:.9}),blatt:mat('#5f7257',{roughness:.9}),kerze:mat('#fff3dc',{emissive:'#ffb65c',emissiveIntensity:.9}),messing:mat('#c7a15c',{metalness:.9,roughness:.3}),kristall:mat('#fff1d8',{emissive:'#ffc987',emissiveIntensity:.8,roughness:.2}),spiegel:mat('#f2f2f2',{metalness:1,roughness:.12,flatShading:true}),buehne:mat('#4a121c',{roughness:.7}),leinwand:mat('#fff',{emissive:'#fff4e6',emissiveIntensity:.55}),person:mat('#fff',{roughness:.9}),kopf:mat('#fff',{roughness:.75})};
  const haus=new Group();S.add(haus);
  const neu=(g,m,x=0,y=0,z=0,o=haus,schatten=true)=>{const n=new Mesh(g,m);n.position.set(x,y,z);n.castShadow=schatten;n.receiveShadow=true;o.add(n);return n};

  // Boden, Sockelplatte, Vorraum am Eingang
  const b=neu(new PlaneGeometry(X1-X0,Z1-Z0),M.boden,0,0,0,haus,false);b.rotation.x=-Math.PI/2;
  neu(new BoxGeometry(31.22,.34,19.02),M.kante,0,-.175,0,haus,false);neu(new BoxGeometry(5.4,.3,5.2),M.kante,-1.7,-.18,11.9,haus,false);
  // Waende: jede Seite ist eine Gruppe und sinkt, wenn man von aussen darauf schaut
  const seiten={};const seite=(n,nx,nz)=>{const g=new Group();haus.add(g);seiten[n]={g,nx,nz,h:1};return g};
  const hi=seite('hinten',0,-1),li=seite('links',-1,0),re=seite('rechts',1,0),vo=seite('vorn',0,1);
  // Fensterwand: elf Pfeiler, dazwischen zwoelf Fenster
  const pf=[335,432,529,626,723,820,916,1013,1110,1207,1304].map((x,i)=>[(x-822)/38.46,i%2?.98:.42]);
  neu(new BoxGeometry(31.22,1.15,.42),M.wand,0,.575,Z0-.2,hi);neu(new BoxGeometry(31.22,.6,.42),M.wand,0,H-.3,Z0-.2,hi);
  const grenzen=[[X0-.4,.8],...pf,[X1+.4,.8]];
  for(const[x,w]of pf)neu(new BoxGeometry(w,H,.62),M.wand,x,H/2,Z0-.05,hi);
  for(const s of[-1,1])neu(new BoxGeometry(.5,H,.42),M.wand,s*15.36,H/2,Z0-.2,hi);
  const fr=[];for(let i=0;i<grenzen.length-1;i++){const a=grenzen[i][0]+grenzen[i][1]/2,e=grenzen[i+1][0]-grenzen[i+1][1]/2,w=e-a,x=(a+e)/2,h=H-1.75,y=1.15+h/2;
    neu(new PlaneGeometry(w,h),M.glas,x,y,Z0-.3,hi,false);
    fr.push(kasten(w,.07,.08,x,1.19,Z0-.22),kasten(w,.07,.08,x,H-.63,Z0-.22),kasten(w,.06,.07,x,y+.35,Z0-.22));for(const t of[-.5,-.25,0,.25,.5])fr.push(kasten(t?(Math.abs(t)>.4?.08:.03):.08,h,.07,x+t*w*.98,y,Z0-.22));for(const q of[-.55,-.1])fr.push(kasten(w,.03,.05,x,y+q,Z0-.22))}
  neu(mergeGeometries(fr),M.rahmen,0,0,0,hi);
  for(const[g,x]of[[li,X0-.2],[re,X1+.2]]){neu(new BoxGeometry(.42,H,19.02),M.wand,x,H/2,0,g);for(const z of SZ)neu(new BoxGeometry(.62,H,1.05),M.wand,x-Math.sign(x)*.05,H/2,z,g)}
  for(const[a,e]of[[-15.6,-1.5],[.28,12.6],[14,15.6]])neu(new BoxGeometry(e-a,H,.42),M.wand,(a+e)/2,H/2,Z1+.2,vo);
  for(const x of[-1.72,.48])neu(new BoxGeometry(.4,H,1.8),M.wand,x,H/2,8.2,vo);
  neu(new BoxGeometry(5.85,H,4.4),M.wand,7.45,H/2,6.9,vo);                       // Lager
  neu(new BoxGeometry(5.1,1.9,.08),M.kante,-4.35,.95,7.45,vo);neu(new CylinderGeometry(.03,.03,4.8,10).rotateZ(Math.PI/2),M.stahl,-4.35,1.62,8.1,vo); // Garderobe
  // Theke und Spuelkueche
  neu(new BoxGeometry(.75,1.08,9.9),M.schwarz,-13.2,.54,1.3);neu(new BoxGeometry(.95,.07,10.1),M.holz,-13.2,1.11,1.3);neu(new BoxGeometry(.42,2.1,9.4),M.schwarz,-14.9,1.05,1.3);
  const fl=[];saat=5;for(const y of[1.3,1.72,2.1])for(let z=-3;z<5.7;z+=.17)if(zufall()>.22)fl.push(roh(new CylinderGeometry(.034,.04,.26,7)).translate(-14.75,y,z));
  neu(mergeGeometries(fl),mat('#c9a98a',{roughness:.2,metalness:.2}));
  neu(new BoxGeometry(1.25,2.3,3.7),M.kante,14.55,1.15,5.6,re);
  // Saeulen mit dunklem Sockel, Unterzuege, Traversen, Rohre
  for(const x of SX)for(const z of SZ){neu(new BoxGeometry(.8,H,.8),M.wand,x,H/2,z);neu(new BoxGeometry(.84,.2,.84),M.sockel,x,.1,z)}
  const decke=new Group();S.add(decke);const dm=mat('#efe8dc');
  const d0=neu(new PlaneGeometry(31,19),dm,0,H+.5,0,decke,false);d0.rotation.x=Math.PI/2;
  for(const z of SZ)neu(new BoxGeometry(30.4,.5,.7),dm,0,H+.25,z,decke,false);for(let x=-14.4;x<15;x+=1.2)neu(new BoxGeometry(.16,.3,18.2),dm,x,H+.34,0,decke,false);
  const tr=[];for(const z of[-2.26,2.2]){for(const[y,q]of[[0,.13],[0,-.13],[-.24,0]])tr.push(roh(new CylinderGeometry(.022,.022,24,6).rotateZ(Math.PI/2)).translate(2.6,H-.15+y,z+q));for(let x=-9.2;x<14.4;x+=.4)for(const q of[-.13,.13]){const g=new CylinderGeometry(.012,.012,.36,5);g.rotateZ(x*10%8<4?.75:-.75);tr.push(roh(g).translate(x,H-.27,z+q*.55))}}
  neu(mergeGeometries(tr),M.stahl);
  for(const z of[-6.9,6.9])neu(new CylinderGeometry(.2,.2,29.6,20).rotateZ(Math.PI/2),M.stahl,0,H-.2,z,z>0?vo:hi);
  const sp=[];for(const z of[-2.26,2.2])for(let x=-8;x<14;x+=3.1)sp.push(kasten(.2,.3,.24,x,H-.62,z),kasten(.28,.06,.1,x,H-.43,z));neu(mergeGeometries(sp),M.schwarz);
  // Kronleuchter und Spiegelkugeln
  const kr=[];for(const[x,z]of[[-6.4,-2.26],[-.4,-2.26],[5.6,-2.26],[-6.4,2.2],[-.4,2.2],[5.6,2.2],[-.4,-6.7],[5.6,-6.7]]){for(const[r,y,n]of[[.46,0,12],[.28,.24,8],[.2,-.2,8]])for(let i=0;i<n;i++){const w=i/n*6.283;kr.push(roh(new SphereGeometry(.052,8,6)).translate(x+Math.cos(w)*r,H-.95+y,z+Math.sin(w)*r))}kr.push(roh(new TorusGeometry(.46,.016,6,28).rotateX(Math.PI/2)).translate(x,H-1,z),roh(new CylinderGeometry(.01,.01,.75,5)).translate(x,H-.45,z))}
  neu(mergeGeometries(kr),M.kristall,0,0,0,haus,false);
  const kugeln=[[11.6,0,.46],[-3.4,-6.7,.28],[2.6,2.2,.3]].map(([x,z,r])=>neu(new IcosahedronGeometry(r,4),M.spiegel,x,H-.95,z));
  // Buehne mit Leinwand am Kopfende
  const bu=new Group();haus.add(bu);neu(new BoxGeometry(2.5,.4,5.2),M.buehne,13.9,.2,0,bu);neu(new BoxGeometry(.06,2.1,3.7),M.leinwand,15,2,0,re);
  for(const z of[-2.9,2.9])neu(new BoxGeometry(.5,1.5,.5),M.schwarz,14.2,.75,z,bu);
  const pult=neu(new BoxGeometry(.4,1.1,.6),M.holz,13.3,.95,1.5,bu);
  // Buffet an der Fensterseite
  const bf=new Group();haus.add(bf);neu(new BoxGeometry(5.2,.9,.85),M.weiss,10.9,.45,-8.25,bf);const bs=[];saat=9;for(let x=8.6;x<13.3;x+=.52)bs.push(roh(new CylinderGeometry(.2,.17,.1,18)).translate(x,.96+(zufall()>.6?.14:0),-8.25));neu(mergeGeometries(bs),M.messing,0,0,0,bf);

  // Licht
  const hemi=new HemisphereLight('#fffaf2','#b8a898',1.25);S.add(hemi);
  const sonne=new DirectionalLight('#ffe9cb',3.3);sonne.position.set(-9,15,-19);sonne.castShadow=true;sonne.shadow.mapSize.set(2048,2048);Object.assign(sonne.shadow.camera,{left:-19,right:19,top:14,bottom:-14,near:4,far:48});sonne.shadow.bias=-.0006;sonne.shadow.normalBias=.03;sonne.shadow.radius=4;S.add(sonne,sonne.target);
  const fuell=new DirectionalLight('#fff3e6',.75);fuell.position.set(8,14,16);S.add(fuell);
  const lampen=[[-6.4,0],[0,-2.4],[5.6,1.6],[11.6,0]].map(([x,z])=>{const l=new PointLight('#ffbf78',0,15,1.5);l.position.set(x,H-1.1,z);S.add(l);return l});

  // --- Moebel und Gaeste als Instanzen mit eigener Groesse, damit sie einzeln auftauchen ---
  const O=new Object3D(),schar=[];
  function viele(geo,m,n,{farben,schatten=true}={}){const i=new InstancedMesh(geo,m,n);i.castShadow=schatten;i.receiveShadow=true;i.frustumCulled=false;haus.add(i);
    const s={i,n,ist:new Float32Array(n),soll:new Float32Array(n),warte:new Float32Array(n),ort:Array.from({length:n},()=>[0,0,0,1]),wach:true};
    if(farben){const c=new Color();for(let k=0;k<n;k++)i.setColorAt(k,c.set(farben[Math.floor(zufall()*farben.length)]))}schar.push(s);return s}
  saat=21;
  const tisch=viele(tuchform(.82,.75),M.tuch,30),deko=viele(mergeGeometries([0,1,2,3,4,5,6].map(i=>roh(new IcosahedronGeometry(i?.1:.14,1)).translate(i?Math.cos(i*1.05)*.15:0,i?.83:.93,i?Math.sin(i*1.05)*.15:0))),M.blume,30),
    gruen=viele(mergeGeometries([0,1,2,3,4,5,6,7].map(i=>{const g=new SphereGeometry(.11,8,6);g.scale(1.5,.35,.6);g.rotateY(-i*.785);return roh(g).translate(Math.cos(i*.785)*.28,.8,Math.sin(i*.785)*.28)})),M.blatt,30),
    kerzen=viele(mergeGeometries([0,1,2].map(i=>roh(new CylinderGeometry(.013,.013,.3,8)).translate(Math.cos(i*2.1+.5)*.4,.9,Math.sin(i*2.1+.5)*.4))),M.kerze,30,{schatten:false}),
    teller=viele(mergeGeometries(Array.from({length:10},(_,i)=>roh(new CylinderGeometry(.125,.105,.018,20)).translate(Math.cos(i*.6283)*.65,.766,Math.sin(i*.6283)*.65))),M.weiss,30,{schatten:false}),
    stuhl=viele(stuhlform(),M.weiss,250),sitzK=viele(gast(true),M.person,250,{farben:KLEID}),sitzH=viele(roh(new SphereGeometry(.108,14,10)).translate(0,1.26,.01),M.kopf,250,{farben:HAUT}),sitzF=viele(roh(new SphereGeometry(.12,14,10,0,6.3,0,1.75)).translate(0,1.285,-.02),M.kopf,250,{farben:HAAR}),
    stehT=viele(tuchform(.33,1.08),M.tuch,26),stehD=viele(roh(new IcosahedronGeometry(.1,1)).translate(0,1.18,0),M.blume,26),
    stehK=viele(gast(false),M.person,400,{farben:KLEID}),stehH=viele(roh(new SphereGeometry(.108,14,10)).translate(0,1.55,.01),M.kopf,400,{farben:HAUT}),stehF=viele(roh(new SphereGeometry(.12,14,10,0,6.3,0,1.75)).translate(0,1.575,-.02),M.kopf,400,{farben:HAAR});
  const TI=tische(),RE=reihen(),ST=stehend();
  const tischteile=[tisch,deko,gruen,kerzen,teller],sitz=[stuhl,sitzK,sitzH,sitzF],steh=[stehK,stehH,stehF];
  const setze=(s,k,x,z,w,g=1)=>{s.ort[k][0]=x;s.ort[k][1]=z;s.ort[k][2]=w;s.ort[k][3]=g};
  let form='tisch',zahl=120,umbau=0;
  const leer=()=>schar.forEach(s=>s.soll.fill(0));
  function stelle(){leer();saat=33;
    if(form=='tisch'){const n=Math.ceil(zahl/10);for(let t=0;t<n;t++){const[x,z]=TI[t];tischteile.forEach(s=>{setze(s,t,x,z,t*.7);s.soll[t]=1});
        const g=Math.round(zahl/n*(t+1))-Math.round(zahl/n*t);for(let i=0;i<g;i++){const k=Math.round(zahl/n*t)+i,w=i/g*6.283+t*.7;sitz.forEach(s=>{setze(s,k,x+Math.cos(w)*1.13,z+Math.sin(w)*1.13,-w-Math.PI/2);s.soll[k]=1})}}}
    else if(form=='reihen'){for(let k=0;k<zahl;k++){const[x,z]=RE[k];sitz.forEach(s=>{setze(s,k,x,z,Math.PI/2);s.soll[k]=1})}}
    else{ST.leute.slice(0,zahl).forEach(([x,z,w],k)=>steh.forEach(s=>{setze(s,k,x,z,-w+Math.PI/2,.93+(k*37%11)/80);s.soll[k]=1}));
      ST.tische.forEach(([x,z],t)=>{if(ST.leute.slice(0,zahl).filter(p=>Math.hypot(p[0]-x,p[1]-z)<.95).length>1)[stehT,stehD].forEach(s=>{setze(s,t,x,z,t);s.soll[t]=1})})}
    schar.forEach(s=>{for(let k=0;k<s.n;k++)if(s.soll[k]!=s.ist[k])s.warte[k]=ruhig?0:Math.min(.5,(k%40)*.012);s.wach=true});
    bf.visible=form!='reihen';pult.visible=form=='reihen';wecke()}
  function wachse(dt){let l=false;for(const s of schar){if(!s.wach)continue;let w=false;for(let k=0;k<s.n;k++){if(s.ist[k]!=s.soll[k]){w=true;if(s.warte[k]>0)s.warte[k]-=dt;else{const d=s.soll[k]-s.ist[k];s.ist[k]=ruhig||Math.abs(d)<.012?s.soll[k]:s.ist[k]+d*Math.min(1,dt*9)}}
        const[x,z,r,g]=s.ort[k],q=s.ist[k];O.position.set(x,0,z);O.rotation.set(0,r,0);O.scale.set(g*(.4+.6*q)*(q>0),g*q,g*(.4+.6*q)*(q>0));if(!q)O.scale.setScalar(0);O.updateMatrix();s.i.setMatrixAt(k,O.matrix)}
      s.i.instanceMatrix.needsUpdate=true;s.wach=w;l=l||w}return l}

  // --- Kamera ---
  const ziel=new Vector3(0,.5,.2),b0={w:.42,n:.74,r:40},ist={...b0},soll={...b0};let auge=0,augeSoll=0,breit=1,hoch=1,versatz=0,hebung=0;
  const A=new Vector3(),B=new Vector3(),blick=new Vector3(),blickA=new Vector3();
  let gier=0,gierSoll=0;
  function kamera(){const e=auge*auge*(3-2*auge);
    A.set(Math.sin(ist.w)*Math.cos(ist.n),Math.sin(ist.n),Math.cos(ist.w)*Math.cos(ist.n)).multiplyScalar(ist.r).add(ziel);
    B.set(13.4,1.85,2.2);blickA.set(B.x-Math.cos(gier+.05)*10,1.5,B.z+Math.sin(gier+.05)*10);
    K.position.lerpVectors(A,B,e);blick.lerpVectors(ziel,blickA,e);K.fov=32+e*(breit/hoch<1?42:26);K.lookAt(blick);
    if(versatz||hebung)K.setViewOffset(breit,hoch,versatz*breit*(1-e*.35),hebung*hoch*(1-e),breit,hoch);else K.clearViewOffset();K.updateProjectionMatrix();
    decke.visible=K.position.y<H;
    for(const n in seiten){const s=seiten[n],aus=(s.nx?K.position.x*s.nx-15.6:K.position.z*s.nz-9.5)>0&&e<.5;s.hs=aus?(n=='hinten'?.28:.09):1}}
  const schildPos={theke:[-13.4,1.5,1.3],eingang:[-.6,.6,9.3],garderobe:[-4.3,1.2,7.6],tanz:[11.4,.1,0]};
  const v=new Vector3();function beschrifte(){for(const el of schilder){const p=schildPos[el.dataset.ort];v.set(...p).project(K);el.style.transform=`translate(${((v.x+1)/2*breit).toFixed(1)}px,${((1-v.y)/2*hoch).toFixed(1)}px) translate(-50%,-50%)`;el.style.opacity=auge>.1?0:1}}

  let abend=0,abendSoll=0;const cTag=new Color('#ffffff'),cNacht=new Color('#16233c');
  function stimmung(){const e=abend;hemi.intensity=.62-.4*e;hemi.color.set('#fffaf2').lerp(new Color('#ffcf9c'),e);sonne.intensity=3.5*(1-e)+.1*e;fuell.intensity=.5-.36*e;S.environmentIntensity=.34-.24*e;M.glas.color.lerpColors(cTag,cNacht,e);
    M.kristall.emissiveIntensity=.8+3.6*e;M.kerze.emissiveIntensity=.9+4*e;lampen.forEach(l=>l.intensity=(46-26*auge)*e);R.toneMappingExposure=.98+.14*e;M.leinwand.emissiveIntensity=.55+.35*e}
  const tF=new Color(TUCH.rose),bF=new Color(BLUME.rose);

  let raf=0,sicht=false,t0=0,rest=0;
  function wecke(){rest=20;if(!raf&&sicht)raf=requestAnimationFrame(bild)}
  function bild(t){raf=0;const dt=Math.min(.05,(t-t0)/1000||.016);t0=t;let l=wachse(dt);
    const zu=(a,b,f)=>ruhig||Math.abs(b-a)<.0006?b:a+(b-a)*Math.min(1,dt*f);
    for(const k of['w','n','r']){const a=ist[k];ist[k]=zu(a,soll[k],6);l=l||a!=ist[k]}
    const vorher=auge+abend+gier;auge=ruhig?augeSoll:auge+Math.sign(augeSoll-auge)*Math.min(Math.abs(augeSoll-auge),dt*.62);abend=zu(abend,abendSoll,2.6);gier=zu(gier,gierSoll,6);l=l||vorher!=auge+abend+gier;
    if(!M.tuch.color.equals(tF)){M.tuch.color.lerp(tF,ruhig?1:Math.min(1,dt*5));M.blume.color.lerp(bF,ruhig?1:Math.min(1,dt*5));if(Math.abs(M.tuch.color.r-tF.r)+Math.abs(M.tuch.color.g-tF.g)+Math.abs(M.tuch.color.b-tF.b)<.004){M.tuch.color.copy(tF);M.blume.color.copy(bF)}l=true}
    kamera();stimmung();for(const n in seiten){const s=seiten[n],a=s.h;s.h=zu(a,s.hs,5);s.g.scale.y=s.h;s.g.children.forEach(m=>{if(m.material==M.stahl)m.visible=s.h>.5});l=l||a!=s.h}
    if(abend>.2&&!ruhig){kugeln.forEach((k,i)=>k.rotation.y=t/4000*(i%2?1:-1));l=true}
    R.render(S,K);beschrifte();if(l)rest=3;if(sicht&&rest-->0)raf=requestAnimationFrame(bild)}
  function mass(){const r=canvas.parentElement.getBoundingClientRect();breit=Math.round(r.width);hoch=Math.round(r.height);if(!breit||!hoch)return;R.setPixelRatio(Math.min(devicePixelRatio||1,breit<800?2:1.75));R.setSize(breit,hoch,false);K.aspect=breit/hoch;
    const schmal=breit/hoch<1.15;if(schmal&&soll.w==.42){soll.w=ist.w=1.02;soll.n=ist.n=.86}soll.r=b0.r=schmal?Math.min(70,47/Math.max(.62,breit/hoch)):breit/hoch<1.5?58:52;ist.r=soll.r;wecke()}
  new ResizeObserver(mass).observe(canvas.parentElement);
  new IntersectionObserver(e=>{sicht=e[e.length-1].isIntersecting;if(sicht)wecke()},{rootMargin:'80px'}).observe(canvas);
  // Drehen mit Maus, Finger und Pfeiltasten
  let zug=null;canvas.addEventListener('pointerdown',e=>{zug=[e.clientX,e.clientY];canvas.setPointerCapture(e.pointerId);canvas.classList.add('zieht')});
  canvas.addEventListener('pointermove',e=>{if(!zug)return;const dx=(e.clientX-zug[0])/breit,dy=(e.clientY-zug[1])/hoch;zug=[e.clientX,e.clientY];drehe(-dx*3.2,e.pointerType=='mouse'?dy*1.4:0)});
  for(const n of['pointerup','pointercancel'])canvas.addEventListener(n,()=>{zug=null;canvas.classList.remove('zieht')});
  canvas.addEventListener('keydown',e=>{const d={ArrowLeft:[.16,0],ArrowRight:[-.16,0],ArrowUp:[0,.08],ArrowDown:[0,-.08]}[e.key];if(d){e.preventDefault();drehe(...d)}});
  function drehe(a,n){if(augeSoll)gierSoll=Math.max(-1.1,Math.min(1.1,gierSoll-a*.6));else{soll.w+=a;soll.n=Math.max(.36,Math.min(1.35,soll.n+n))}wecke()}
  stelle();
  return{zeige(f,n){if(f==form&&n==zahl)return;form=f;zahl=Math.max(PLATZ[f].min,Math.min(PLATZ[f].max,n));stelle()},farbe(n){if(TUCH[n]){tF.set(TUCH[n]);bF.set(BLUME[n]);wecke()}},abend(x){abendSoll=x?1:0;wecke()},auge(x){augeSoll=x?1:0;gierSoll=0;wecke()},versatz(x,y=0){versatz=x;hebung=y;wecke()},
    stand:()=>({form,zahl,tische:TI.length,reihen:RE.length,stehend:ST.leute.length,drei:R.info.render.triangles,w:ist.w,n:ist.n}),drehe}}
