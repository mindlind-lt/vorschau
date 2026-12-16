// Fluessiger Lack: Film als Textur, Wellen unter dem Zeiger, Umfaerben, Ablaufen. Ein Film fuer alle Flaechen.
const VS='#version 300 es\nin vec2 p;out vec2 u;void main(){u=p*.5+.5;gl_Position=vec4(p,0,1);}';
const WELLE=`uniform sampler2D t;uniform vec2 px;uniform vec4 m;uniform float asp;
void main(){vec2 s=texture(t,u).xy;float n=texture(t,u+vec2(px.x,0)).x+texture(t,u-vec2(px.x,0)).x+texture(t,u+vec2(0,px.y)).x+texture(t,u-vec2(0,px.y)).x;
float h=(n*.5-s.y)*.972;vec2 d=u-m.xy;d.x*=asp;h-=m.z*exp(-dot(d,d)*900.);o=vec4(h,s.x,0,1);}`;
const BILD=`uniform sampler2D t,f;uniform vec2 px;uniform vec4 k,c1,c2;uniform float asp,lauf,guss,rh,voll;
float hash(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float rausch(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*f*(f*(f*6.-15.)+10.);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}
// >0: dort liegt noch Lack
float decke(vec2 s){s.x+=.05*sin(s.y*5.+s.x*3.);return s.y*.75+rausch(s*vec2(2.6,.75)+3.7)*.62+rausch(s*vec2(6.5,1.7)+9.1)*.24+.02-lauf*1.68;}
float front(vec2 s){return guss*2.6-length((s-vec2(.62*asp,.36))*vec2(1.,1.1))-rausch(s*3.2+1.7)*.42-rausch(s*8.+4.)*.1;}
vec3 farbe(vec3 b,vec3 w,vec4 c){if(c.a<.5)return b;float L=dot(b,vec3(.3,.59,.11));float m=max(voll,smoothstep(.03,.105,w.r-w.g));
vec3 n=min(c.rgb*pow(L/.8,c.a),vec3(1));n+=(1.-n)*smoothstep(.86,.97,L)*.85;return mix(b,n,m);}
void main(){vec2 s=vec2(u.x*asp,1.-u.y);
vec2 n=vec2(texture(t,u+vec2(px.x,0)).x-texture(t,u-vec2(px.x,0)).x,texture(t,u+vec2(0,px.y)).x-texture(t,u-vec2(0,px.y)).x);
float h=1.,dick=1.;vec2 g=vec2(0);
if(lauf>0.){float e=.004;h=decke(s);g=vec2(decke(s+vec2(e,0))-h,decke(s+vec2(0,e))-h)/e;dick=smoothstep(0.,.16,h);}
float rand=(1.-dick)*step(.0001,lauf);vec2 neig=g*rand*.16;
vec2 w=vec2(u.x,1.-u.y);w.y-=lauf*.34*(1.-.35*rausch(vec2(s.x*3.,1.)));w.y=abs(w.y)/rh;
vec2 q=vec2(w.x,w.y)*k.xy+k.zw+vec2(-n.x,n.y)*.11-neig*.22;
vec3 b=texture(f,clamp(q,.001,.999)).rgb;vec2 a=vec2(.0035,.0062);
vec3 wb=(b+texture(f,q+a*vec2(1,0)).rgb+texture(f,q-a*vec2(1,0)).rgb+texture(f,q+a*vec2(0,1)).rgb+texture(f,q-a*vec2(0,1)).rgb)*.2;
vec3 col=farbe(b,wb,c1);
if(guss>0.){float fr=front(s);float e=.004;vec2 gg=vec2(front(s+vec2(e,0))-fr,front(s+vec2(0,e))-fr)/e;col=mix(col,farbe(b,wb,c2),smoothstep(0.,.012,fr));
float wulst=smoothstep(0.,.02,fr)*(1.-smoothstep(.02,.11,fr));float li=dot(normalize(gg+1e-4),normalize(vec2(1.,1.)));col+=wulst*max(li,0.)*.3;col*=1.-wulst*max(-li,0.)*.35;}
if(w.y>1.)col=vec3(.933,.914,.878);
float l=dot(n,normalize(vec2(-1.,1.)));col+=vec3(1.,.97,.94)*smoothstep(.02,.3,l)*.3;col-=vec3(.16,.2,.2)*smoothstep(.02,.35,-l)*.55;
// Wulst an der ablaufenden Kante: Licht von links oben
float ln=dot(normalize(g+1e-5),normalize(vec2(.55,.85)));float kante=rand*smoothstep(0.,.25,dick);
col+=kante*smoothstep(.2,1.,ln)*.16;col*=1.-kante*smoothstep(.0,1.,-ln)*.42;
col+=vec3(1)*smoothstep(.8,.98,ln)*smoothstep(.15,.4,dick)*(1.-smoothstep(.3,.55,dick))*.4*step(.0001,lauf);
float al=smoothstep(0.,.006,h);float schatten=lauf>0.?.34*smoothstep(-.07,0.,h):0.;al=max(al,0.);o=vec4(min(col,vec3(1))*al,al+(1.-al)*schatten);}`;
export function lack(c,film,still,opt){
  const g=c.getContext('webgl2',{antialias:false,alpha:true});if(!g||!g.getExtension('EXT_color_buffer_float'))return null;
  const prog=f=>{const P=g.createProgram();for(const[t,s]of[[g.VERTEX_SHADER,VS],[g.FRAGMENT_SHADER,'#version 300 es\nprecision highp float;in vec2 u;out vec4 o;'+f]]){const S=g.createShader(t);g.shaderSource(S,s);g.compileShader(S);if(!g.getShaderParameter(S,g.COMPILE_STATUS))throw Error(g.getShaderInfoLog(S));g.attachShader(P,S)}g.bindAttribLocation(P,0,'p');g.linkProgram(P);
    const U={},n=g.getProgramParameter(P,g.ACTIVE_UNIFORMS);for(let i=0;i<n;i++){const a=g.getActiveUniform(P,i).name;U[a]=g.getUniformLocation(P,a)}return{P,U}};
  const W=prog(WELLE),B=prog(BILD);
  g.bindBuffer(g.ARRAY_BUFFER,g.createBuffer());g.bufferData(g.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),g.STATIC_DRAW);g.enableVertexAttribArray(0);g.vertexAttribPointer(0,2,g.FLOAT,false,0,0);
  const tex=()=>{const t=g.createTexture();g.bindTexture(g.TEXTURE_2D,t);for(const[a,b]of[[g.TEXTURE_MIN_FILTER,g.LINEAR],[g.TEXTURE_MAG_FILTER,g.LINEAR],[g.TEXTURE_WRAP_S,g.CLAMP_TO_EDGE],[g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE]])g.texParameteri(g.TEXTURE_2D,a,b);return t};
  const ft=tex();let o,N,A=null,Z=null,asp,k,rh,w=0,h=0,da=false,zeit=-1,guss=0,start=0,naechste=null,i=0;const m=[.5,.5,0];let vor=null;
  const ziel=()=>{const t=tex();g.texImage2D(g.TEXTURE_2D,0,g.RGBA16F,N[0],N[1],0,g.RGBA,g.HALF_FLOAT,null);const f=g.createFramebuffer();g.bindFramebuffer(g.FRAMEBUFFER,f);g.framebufferTexture2D(g.FRAMEBUFFER,g.COLOR_ATTACHMENT0,g.TEXTURE_2D,t,0);return{t,f}};
  const frei=x=>{if(x){g.deleteTexture(x.t);g.deleteFramebuffer(x.f)}};
  const mass=()=>{w=c.offsetWidth;h=c.offsetHeight;if(!w||!h)return;const d=Math.min(devicePixelRatio||1,innerWidth<821?1.5:1.6);c.width=w*d;c.height=h*d;asp=w/h;N=[Math.max(16,Math.round(250*Math.sqrt(asp))),Math.max(16,Math.round(250/Math.sqrt(asp)))];frei(A);frei(Z);A=ziel();Z=ziel();
    o=opt(w,h);aus()};
  // schmaler Schirm: die Bluete waechst beim Ablaufen ueber die ganze Flaeche
  const aus=()=>{const z=Math.min(1,Math.max(0,(L.lauf-.06)/.24));rh=(o.rh||1)+(1-(o.rh||1))*z*z*(3-2*z);const r=asp/rh/(16/9);let x=r<1?r:1,y=r<1?1:1/r;x/=o.zoom||1;y/=o.zoom||1;k=[x,y,(1-x)*(o.ax??1),(1-y)*(o.ay??.5)]};
  const lade=q=>{g.activeTexture(g.TEXTURE1);g.bindTexture(g.TEXTURE_2D,ft);g.texImage2D(g.TEXTURE_2D,0,g.RGB,g.RGB,g.UNSIGNED_BYTE,q);da=true};
  const L={lauf:0,voll:0,c1:[0,0,0,0],c2:[0,0,0,0],tropfen:true,
    zeiger(x,y){const r=c.getBoundingClientRect();x=(x-r.left)/r.width;y=1-(y-r.top)/r.height;if(x<0||x>1||y<0||y>1){vor=null;return}if(vor)m[2]=Math.min(.3,Math.hypot(x-vor[0],y-vor[1])*7);vor=[x,y];m[0]=x;m[1]=y},
    faerbe(n,ruhig){if(ruhig){L.c1=n;guss=0;start=0;return}if(start){L.c1=L.c2;guss=0}L.c2=n;start=performance.now()},
    male(ruhig){if(c.offsetWidth!=w||c.offsetHeight!=h)mass();if(!A)return;if(o.rh)aus();
      if(film.readyState>2&&!ruhig){if(film.currentTime!=zeit){zeit=film.currentTime;lade(film)}}else if(!da&&still.complete&&still.naturalWidth)lade(still);if(!da)return;
      if(start){const u=Math.min(1,(performance.now()-start)/1700);guss=u*u*(3-2*u)*.9+u*.1;if(u==1){L.c1=L.c2;guss=0;start=0}}
      if(L.tropfen&&!ruhig&&++i%230==40&&m[2]<.01){m[0]=.7;m[1]=.6;m[2]=.3}
      g.useProgram(W.P);g.viewport(0,0,N[0],N[1]);g.uniform2f(W.U.px,1/N[0],1/N[1]);g.uniform1f(W.U.asp,asp);g.uniform1i(W.U.t,0);
      for(let j=0;j<2;j++){g.bindFramebuffer(g.FRAMEBUFFER,Z.f);g.activeTexture(g.TEXTURE0);g.bindTexture(g.TEXTURE_2D,A.t);g.uniform4f(W.U.m,m[0],m[1],m[2],0);g.drawArrays(g.TRIANGLES,0,3);[A,Z]=[Z,A];m[2]*=.4}
      const U=B.U;g.bindFramebuffer(g.FRAMEBUFFER,null);g.viewport(0,0,c.width,c.height);g.useProgram(B.P);g.activeTexture(g.TEXTURE0);g.bindTexture(g.TEXTURE_2D,A.t);g.activeTexture(g.TEXTURE1);g.bindTexture(g.TEXTURE_2D,ft);
      g.uniform1i(U.t,0);g.uniform1i(U.f,1);g.uniform2f(U.px,1/N[0],1/N[1]);g.uniform4f(U.k,...k);g.uniform4f(U.c1,...L.c1);g.uniform4f(U.c2,...L.c2);g.uniform1f(U.asp,asp);g.uniform1f(U.lauf,L.lauf);g.uniform1f(U.guss,guss);g.uniform1f(U.rh,rh);g.uniform1f(U.voll,L.voll);g.drawArrays(g.TRIANGLES,0,3)}};
  return L}
