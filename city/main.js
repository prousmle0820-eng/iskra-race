import * as T from './three.min.js';
import * as W from './world.js';
import * as S from './shaders.js';
import * as M from './models.js';
import * as BD from './bodies.js';
import * as A from './audio.js';
import {landmarks,bridge,wheelRing} from './landmarks.js';
import {Vehicle,CAR,JET} from './physics.js';
import {Traffic,COLORS,TYPES,junction} from './traffic.js';
import {Actors,WHO,DED,SQUAD} from './actors.js';

const {SX,SZ,ROADS,MAIN,RAMP,LANE,FIELD,LM,RUNWAY,hash,at,laneOff,lanes}=W;
const $=i=>document.getElementById(i),DEV=location.hash==='#dev';
const COLS=[['Искра','#e8292e',0],['Волна','#22b8e6',1],['Лайм','#9bd630',2],['Фламинго','#ff5fa8',0],['Солнце','#ffc21a',1],['Мята','#2ed3a0',2],['Апельсин','#ff7a1a',0],['Слива','#8e5bd8',1],['Небо','#2f6fe4',2],['Снежок','#f2f4f8',0],['Ночь','#3a4056',1],['Золото','#e0b23a',2]];
const load=(k,d)=>{try{return localStorage.getItem(k)??d}catch(e){return d}},save=(k,v)=>{try{localStorage.setItem(k,v)}catch(e){}};
let pick=+load('iskra-city-col',load('iskra-race-car','0'));if(!(pick>=0&&pick<COLS.length))pick=0;
let acro=load('iskra-city-acro','0')==='1',invert=load('iskra-city-inv','0')==='1',view=load('iskra-city-view','chase'),playing=false,clock=0,kid=load('iskra-city-kid','1')==='1',day=load('iskra-city-day','1')==='1',shape=load('iskra-city-shape','sport');if(!BD.SPEC[shape])shape='sport';

let R;
try{R=new T.WebGLRenderer({canvas:$('c'),antialias:false,stencil:true,powerPreference:'high-performance'})}
catch(e){$('menu').querySelector('.top p').textContent='Этот браузер не поддерживает 3D-графику (WebGL). Открой страницу в свежем Chrome или Safari.';$('go').disabled=true;throw e}
R.toneMapping=T.ACESFilmicToneMapping;R.toneMappingExposure=1.12;R.autoClear=true;
const scene=new T.Scene(),cam=new T.PerspectiveCamera(66,1,0.4,9000);
const U={uT:{value:0},uD:{value:1}};
const mat=(s,o={},u={})=>new T.ShaderMaterial({vertexShader:s.vs,fragmentShader:s.fs,uniforms:{...U,...u},...o});
const mesh=(g,m,p=scene)=>{const o=new T.Mesh(g,m);o.frustumCulled=false;p.add(o);return o};

const skyM=mesh(new T.SphereGeometry(1,32,20),mat(S.sky,{side:T.BackSide,depthWrite:false}));skyM.renderOrder=-10;
const envs={};
function envFor(d){if(envs[d])return envs[d];const e=new T.Scene(),u={uT:{value:0},uD:{value:d}};e.add(new T.Mesh(new T.SphereGeometry(50,32,20),mat({vs:'varying vec3 vD;void main(){vD=position;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}',fs:S.sky.fs},{side:T.BackSide},u)));
 const b=(c,x,y,z,w,h,k)=>{const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({color:new T.Color(c).multiplyScalar(k),side:T.DoubleSide}));m.position.set(x,y,z);m.lookAt(0,0,0);e.add(m)};
 if(d){b('#ffffff',0,24,6,18,8,4);b('#6f7a6a',0,-20,0,60,60,1)}else{b('#ff5fb0',-20,7,4,3,16,5);b('#38d8ff',20,8,-3,3,16,5);b('#fff0dc',0,22,6,14,4,5);b('#ffb060',4,3,24,10,1.6,5);b('#6a7cff',-6,4,-24,14,2,5)}
 const g=new T.PMREMGenerator(R);return envs[d]=g.fromScene(e,0.02).texture}
const hemi=new T.HemisphereLight('#8a78c8','#2a1a34',1.5),moon=new T.DirectionalLight('#ffdfe8',2.1);moon.position.set(0.463,0.514,-0.721);scene.add(hemi,moon);
let bloom=null;
function setDay(d){day=d;save('iskra-city-day',d?1:0);U.uD.value=d?1:0;scene.environment=envFor(d?1:0);scene.environmentIntensity=d?0.9:1;hemi.color.set(d?'#dcecff':'#8a78c8');hemi.groundColor.set(d?'#8f8468':'#2a1a34');hemi.intensity=d?1.5:1.5;moon.color.set(d?'#fff1d6':'#ffdfe8');moon.intensity=d?3:2.1;R.toneMappingExposure=d?1.12:1.12;if(bloom){bloom.strength=d?0.10:0.42;bloom.threshold=d?1.0:0.86}}

const land=mesh(new T.PlaneGeometry(1,1).rotateX(-Math.PI/2),mat(S.ground));land.scale.set(26000,1,26000);land.renderOrder=-9;
const mx=new T.Matrix4(),q0=new T.Quaternion(),v0=new T.Vector3(),v1=new T.Vector3(),UP=new T.Vector3(0,1,0),cl=new T.Color();
const flatM=(sh,pass,o={})=>mat(sh,{depthTest:false,depthWrite:false,side:T.DoubleSide,...o,defines:{PASS:pass}},{uW:{value:pass===0?W.WALK:0}});
function geo(at){const g=new T.BufferGeometry();for(const k in at){const[a,n]=at[k];g.setAttribute(k,new T.BufferAttribute(a instanceof Float32Array?a:new Float32Array(a),n))}return g}
{
  const p=[],n=[],k=[],ix=[],tri=(P,I,K)=>{const b=p.length/3;for(const q of P){p.push(q[0],0,q[1]);k.push(K)}for(const i of I)ix.push(b+i)};
  tri(W.MAP.sea.p,W.MAP.sea.i,1);tri(W.MAP.park.p,W.MAP.park.i,0);tri(W.WATER.p,W.WATER.i,1);tri(W.MAP.apron.p,W.MAP.apron.i,2);
  const g=geo({position:[p,3],aK:[k,1]});g.setIndex(ix);mesh(g,mat(S.area,{depthTest:false,depthWrite:false,side:T.DoubleSide})).renderOrder=-8;
}
const lit=JU=>junction(JU).lit;
{
  const mk=()=>({p:[],n:[],r:[],f:[],ix:[]}),F=mk(),D=mk();
  const add=(o,e,kind,y,keep)=>{const f=[e.f||0,e.ta||0,(e.len||0)-(e.tb||0),e.a>=0&&!e.minor?(lit(e.b)?1:0)+(lit(e.a)?2:0):0],b=o.p.length/3;for(let i=0;i<e.n;i++){for(const d of[-1,1]){o.p.push(e.x[i],y?W.deckH(e,e.L[i]):0,e.z[i]);o.n.push(e.nx[i],e.nz[i]);o.r.push(d,e.L[i],e.hw,kind);o.f.push(...f)}if(i&&(!keep||keep(i))){const a=b+i*2;o.ix.push(a-2,a-1,a,a-1,a+1,a)}}};
  const line=(p,hw)=>{const e={n:p.length,x:[],z:[],L:[0],nx:[],nz:[],hw,a:-1};p.forEach((q,i)=>{e.x.push(q[0]);e.z.push(q[1]);if(i)e.L.push(e.L[i-1]+Math.hypot(q[0]-p[i-1][0],q[1]-p[i-1][1]))});for(let i=0;i<p.length;i++){const a=p[Math.max(0,i-1)],b=p[Math.min(p.length-1,i+1)],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1;e.nx.push(-(b[1]-a[1])/l);e.nz.push((b[0]-a[0])/l)}return e};
  for(const t of W.MAP.taxi)add(F,line(t,11.5),5);
  for(let i=0;i<MAIN;i++){const e=ROADS[i],h=e.hump.length,up=i=>W.deckH(e,e.L[i])>0||W.deckH(e,e.L[i-1])>0;add(F,e,e.ow?2:1,false,h?i=>!up(i):null);if(h)add(D,e,e.ow?2:1,true,up)}
  for(const j of W.JUNC){const h=j.hull;if(h.length<3)continue;const b=F.p.length/3;for(const q of h){F.p.push(q[0],0,q[1]);F.n.push(0,0);F.r.push(0,0,40,5);F.f.push(0,0,0,0)}for(let i=1;i<h.length-1;i++)F.ix.push(b,b+i,b+i+1)}
  const G=o=>{const g=geo({position:[o.p,3],aN:[o.n,2],aR:[o.r,4],aF:[o.f,4]});g.setIndex(o.ix);return g},g=G(F);
  mesh(g,flatM(S.ribbon,0)).renderOrder=-7;mesh(g,flatM(S.ribbon,1)).renderOrder=-6;mesh(g,flatM(S.ribbon,2,{transparent:false,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor})).renderOrder=-5;
  if(D.ix.length)mesh(G(D),mat(S.ribbon,{side:T.DoubleSide,defines:{PASS:3}},{uW:{value:0}}));
}
const stat=(g,m)=>{g.setAttribute('aX',new T.InstancedBufferAttribute(new Float32Array(1),1));const o=new T.InstancedMesh(g,m,1);o.setMatrixAt(0,new T.Matrix4());o.frustumCulled=false;scene.add(o);return o};
const propM=mat(S.prop,{side:T.DoubleSide});
stat(landmarks(),propM);
const wheelM=stat(wheelRing(),propM);
{const n=W.BRIDGES.length,g=bridge(),m=new T.InstancedMesh(g,propM,n),C=['#ff6a4a','#2fb6a6','#ffb52e','#5a8df0','#e86aa6','#8fbf3f'].map(c=>new T.Color(c));g.setAttribute('aX',new T.InstancedBufferAttribute(new Float32Array(n),1));m.frustumCulled=false;W.BRIDGES.forEach((b,i)=>{m.setMatrixAt(i,new T.Matrix4().makeTranslation(b.x,0,b.z));m.setColorAt(i,C[b.k%6])});scene.add(m)}
{
  const v=[],quad=(a,b,c,d)=>v.push(...a,...b,...c,...b,...d,...c),pil=[],o={};
  for(let k=0;k<MAIN;k++){const e=ROADS[k];if(!e.hump.length)continue;
    for(let i=1;i<e.n;i++){const h0=W.deckH(e,e.L[i-1]),h1=W.deckH(e,e.L[i]);if(h0<=0&&h1<=0)continue;for(const d of[-1,1]){const P=(i,y)=>[e.x[i]+e.nx[i]*e.hw*d,y,e.z[i]+e.nz[i]*e.hw*d],lo=h=>h<2.4?0:h-1;quad(P(i-1,h0+0.55),P(i-1,lo(h0)),P(i,h1+0.55),P(i,lo(h1)))}
      if(h0>2.4||h1>2.4){const P=(i,d)=>[e.x[i]+e.nx[i]*e.hw*d,W.deckH(e,e.L[i])-0.95,e.z[i]+e.nz[i]*e.hw*d];quad(P(i-1,-1),P(i-1,1),P(i,-1),P(i,1))}}
    for(let q=14;q<e.len;q+=26){const h=W.deckH(e,q);if(h<3.2)continue;at(e,q,0,o);let clear=true;W.eachSeg(o.x,o.z,3,x=>{const r=W.segE[x];if(r===e)return;const i=W.segI[x],ax=r.x[i-1],az=r.z[i-1],dx=r.x[i]-ax,dz=r.z[i]-az,t=Math.max(0,Math.min(1,((o.x-ax)*dx+(o.z-az)*dz)/(dx*dx+dz*dz||1)));if(Math.hypot(ax+dx*t-o.x,az+dz*t-o.z)<r.hw+1.4)clear=false});if(clear)pil.push(new T.CylinderGeometry(1,1.1,h-0.9,10).translate(o.x,(h-0.9)/2,o.z))}}
  if(v.length){const g=geo({position:[v,3]});g.computeVertexNormals();stat(BD.merge([BD.part(g,'#d8d3c6'),...pil.map(p=>BD.part(p,'#c9c4b8'))]),propM)}
}
const CH=[];
{
  const B=W.boxes,m=new Map(),C=600;for(let i=0;i<B.n;i++){const k=Math.floor(B.x[i]/C)*64+Math.floor(B.z[i]/C);let q=m.get(k);if(!q)m.set(k,q={cx:(Math.floor(B.x[i]/C)+0.5)*C,cz:(Math.floor(B.z[i]/C)+0.5)*C,h:[],b:[],l:[]});(B.kind[i]===9?q.l:B.y1[i]<34?q.h:q.b).push(i)}
  const bg=new T.BoxGeometry(2,1,2).translate(0,0.5,0);
  const bm=mat(S.building,{side:T.DoubleSide}),sm=mat(S.cast,{transparent:false,depthTest:false,depthWrite:false,side:T.DoubleSide,blending:T.CustomBlending,blendSrc:204,blendDst:205,stencilWrite:true,stencilRef:1,stencilFunc:517,stencilZPass:7681});
  for(const q of m.values()){const mk=(L,g)=>{if(!L.length)return null;const G=new T.InstancedBufferGeometry();G.index=g.index;G.setAttribute('position',g.attributes.position);G.setAttribute('normal',g.attributes.normal);const a=new Float32Array(L.length*4),b=a.slice(),c=a.slice();L.forEach((i,n)=>{a.set([B.x[i],B.z[i],B.c[i],B.s[i]],n*4);b.set([B.hw[i],B.hd[i],B.y0[i],B.y1[i]],n*4);c.set([B.seed[i],B.kind[i],hash(Math.round(B.x[i]*4),Math.round(B.z[i]*4),3),0],n*4)});G.setAttribute('iA',new T.InstancedBufferAttribute(a,4));G.setAttribute('iB',new T.InstancedBufferAttribute(b,4));G.setAttribute('iC',new T.InstancedBufferAttribute(c,4));G.instanceCount=L.length;G.computeBoundingSphere=()=>{};G.boundingSphere=new T.Sphere(new T.Vector3(q.cx,60,q.cz),520);const o=new T.Mesh(G,bm);scene.add(o);const w=new T.Mesh(G,sm);w.renderOrder=-4;w.visible=false;scene.add(w);return{o,w}};q.H=mk(q.h,bg);q.B=mk(q.b,bg);const lm=mk(q.l,bg);if(lm){scene.remove(lm.o);q.L=lm.w}q.h=q.b=null;CH.push(q)}
}
function chunks(x,z){const k=low>1?0.62:low?0.8:1;for(const q of CH){const d=Math.hypot(q.cx-x,q.cz-z)-425,sh=day&&low<2&&d<900*k;if(q.H){q.H.o.visible=d<4200*k;q.H.w.visible=sh}if(q.L)q.L.visible=sh;if(q.B){q.B.o.visible=d<11000*k;q.B.w.visible=sh}}}
const hexes=['#ff4f8a','#12b8ff','#ff8a1e','#8a5dff','#22c98a'];
{
  const c=document.createElement('canvas');c.width=512;c.height=512;const g=c.getContext('2d');
  const draw=()=>{g.fillStyle='#000';g.fillRect(0,0,512,512);W.BOARDS.forEach((t,i)=>{const y=i*64;g.strokeStyle='#0f0';g.lineWidth=4;g.strokeRect(8,y+7,496,50);g.fillStyle='#f00';g.font="38px 'Russo One',sans-serif";g.textAlign='center';g.textBaseline='middle';g.fillText(t,256,y+34)})};draw();
  const tx=new T.CanvasTexture(c);if(document.fonts)document.fonts.load("38px 'Russo One'",'Я').then(()=>{draw();tx.needsUpdate=true}).catch(()=>{});
  const L=[],B=W.boxes;for(let i=0;i<W.NB;i++){if(B.y1[i]<14)continue;const hot=Math.hypot(B.x[i]-LM.square.x,B.z[i]-LM.square.z)<330;
    for(let q=0;q<(hot?6:1);q++){const h=hash(Math.round(B.x[i]),Math.round(B.z[i]),21,q);if(h>(hot?0.85:0.3))continue;const f=hot?q%4:Math.floor(h*2000)%4,d=f<2?B.hw[i]:B.hd[i],w=Math.min(hot?24:14,(f<2?B.hd[i]:B.hw[i])*1.5);if(w<6)continue;const sg=f&1?-1:1,nx=(f<2?B.c[i]:-B.s[i])*sg,nz=(f<2?B.s[i]:B.c[i])*sg;
      L.push({x:B.x[i]+nx*(d+0.3),z:B.z[i]+nz*(d+0.3),y:Math.min(B.y1[i]-2,q>3?22+h*12:6+h*22),r:Math.atan2(nx,nz),w,k:Math.floor(h*8000)%8,c:hexes[Math.floor(h*9000)%5]})}}
  const pg=new T.PlaneGeometry(1,1),a=new Float32Array(L.length*4),m=new T.InstancedMesh(pg,mat(S.sign,{side:T.DoubleSide},{uM:{value:tx}}),L.length);m.frustumCulled=false;
  L.forEach((s,i)=>{m.setMatrixAt(i,mx.compose(v0.set(s.x,s.y,s.z),q0.setFromAxisAngle(UP,s.r),v1.set(s.w,s.w/7.2,1)));cl.set(s.c);a.set([cl.r,cl.g,cl.b,7-s.k],i*4)});pg.setAttribute('aS',new T.InstancedBufferAttribute(a,4));scene.add(m);
}

class Batch{
  constructor(g,m,max,color=false,dyn=false){this.g=g;this.max=max;this.x=new T.InstancedBufferAttribute(new Float32Array(max),1);g.setAttribute('aX',this.x);this.m=new T.InstancedMesh(g,m,max);this.m.frustumCulled=false;if(color){this.m.instanceColor=new T.InstancedBufferAttribute(new Float32Array(max*3).fill(1),3)}if(dyn)this.m.instanceMatrix.setUsage(T.DynamicDrawUsage);scene.add(this.m);this.n=0}
  begin(){this.n=0}
  put(x,y,z,yaw,s=1,c=null,ax=0,sx=0){if(this.n>=this.max)return;const i=this.n++,e=this.m.instanceMatrix.array,o=i*16,a=Math.cos(yaw)*s,b=Math.sin(yaw)*s;{const w=sx||1;e[o]=a*w;e[o+1]=0;e[o+2]=-b*w}e[o+3]=0;e[o+4]=0;e[o+5]=s;e[o+6]=0;e[o+7]=0;e[o+8]=b;e[o+9]=0;e[o+10]=a;e[o+11]=0;e[o+12]=x;e[o+13]=y;e[o+14]=z;e[o+15]=1;this.tint(i,c);this.x.array[i]=ax}
  putM(m,c=null,ax=0){if(this.n>=this.max)return;const i=this.n++;this.m.instanceMatrix.array.set(m.elements,i*16);this.tint(i,c);this.x.array[i]=ax}
  tint(i,c){if(c&&this.m.instanceColor){this.m.instanceColor.array[i*3]=c.r;this.m.instanceColor.array[i*3+1]=c.g;this.m.instanceColor.array[i*3+2]=c.b}}
  end(){this.m.count=this.n;this.m.visible=this.n>0;const f=(a,k)=>{a.clearUpdateRanges();a.addUpdateRange(0,this.n*k);a.needsUpdate=true};f(this.m.instanceMatrix,16);f(this.x,1);if(this.m.instanceColor)f(this.m.instanceColor,3)}
}
const TC=COLORS.map(c=>new T.Color(c));
const lamps=new Batch(M.lamp(),propM,2400),trees=new Batch(M.tree(),mat(S.prop,{side:T.DoubleSide,defines:{SEE:1}}),6000),sigs=new Batch(M.signal(),propM,500,false,true),ramps=new Batch(M.ramp(RAMP.len,RAMP.h,1),propM,420),fans=new Batch(M.fan(),mat(S.prop,{defines:{HOP:1}}),700,true);
const pads=new Batch(new T.PlaneGeometry(2,W.PAD.len).rotateX(-Math.PI/2).rotateY(Math.PI).translate(0,0.03,W.PAD.len/2),mat(S.pad),420);
const HI=[],LO=[];TYPES.forEach((t,i)=>{const f=t==='tow'?()=>BD.tow():BD[t]?h=>BD[t](h):h=>BD.car(t,h);HI.push(new Batch(BD.merge(f(true)),propM,i===7?4:90,true,true));LO.push(i===7?HI[7]:new Batch(BD.merge(f(false)),propM,300,true,true))});
const pools=new Batch(new T.PlaneGeometry(5,18).rotateX(-Math.PI/2).rotateY(Math.PI).translate(0,0.05,3),mat(S.glowQ,{blending:T.AdditiveBlending,depthWrite:false,transparent:true}),420,false,true);
const blobs=new Batch(new T.PlaneGeometry(1,1).rotateX(-Math.PI/2),mat(S.blob,{depthWrite:false,transparent:true}),420,false,true);
const cops=new Batch(BD.merge(BD.patrol()),propM,SQUAD,false,true);
const HG=BD.harvester(),dedB=stat(HG.body,propM),dedH=stat(HG.head,propM),dedL=stat(HG.lids,propM);

let cell='',lights=[];const pO={};
function deco(e){
  if(e.deco)return e.deco;const d=e.deco={lamp:[],tree:[],ramp:[],pad:[],fan:[],sig:[]};
  if(!e.minor)for(const sd of[1,-1]){
    for(let s=18;s<e.len;s+=36){if(s<e.ta+1||s>e.len-e.tb-1||W.deckH(e,s)>0)continue;at(e,s,sd*(e.hw+0.9),pO);if(!W.roadAt(pO.x,pO.z))d.lamp.push([pO.x,pO.z,Math.atan2(pO.dz*sd,-pO.dx*sd)])}
    for(let s=9;s<e.len;s+=19){if(s<e.ta+3||s>e.len-e.tb-3||W.deckH(e,s)>0||hash(e.id,s,sd)<0.25)continue;at(e,s,sd*(e.hw+2.6),pO);if(W.roadAt(pO.x,pO.z,0.8)||W.inWater(pO.x,pO.z))continue;let ok=true;W.near(pO.x,pO.z,1.1,()=>{ok=false});if(ok)d.tree.push([pO.x,pO.z,s,0.7+hash(e.id,s,3)*0.5])}
    if(lanes(e,sd)&&e.cls>1){const j=junction(sd>0?e.b:e.a);if(j.lit){const a=j.app.find(a=>a.e===e&&a.d===sd),s=sd>0?e.len-e.tb+0.5:e.ta-0.5;if(a){at(e,s,sd*(e.hw+0.8),pO);d.sig.push([pO.x,pO.z,Math.atan2(pO.dx*sd,pO.dz*sd)+Math.PI,j,a.ph])}}}
  }
  return d;
}
for(const r of W.RAMPS){(r.e.rp=r.e.rp||[]).push(r)}for(const r of W.PADS){(r.e.pp=r.e.pp||[]).push(r)}
function props(x,z){
  const id=Math.round(x/90)+','+Math.round(z/90);if(id===cell)return;cell=id;const RR=low>1?380:560,E=new Set();W.eachSeg(x,z,RR,k=>E.add(W.segE[k]));lights=[];
  const all=[lamps,trees,sigs,ramps,pads,fans];for(const b of all)b.begin();const nr=(a,b,r=RR)=>Math.abs(a-x)<r&&Math.abs(b-z)<r;
  for(const e of E){const d=deco(e);for(const q of d.lamp)if(nr(q[0],q[1]))lamps.put(q[0],0,q[1],q[2]);for(const q of d.tree)if(nr(q[0],q[1],RR*0.85))trees.put(q[0],0,q[1],q[2],q[3]);
    for(const q of d.sig)if(nr(q[0],q[1])&&sigs.n<500){lights.push(q);sigs.put(q[0],0,q[1],q[2])}
    if(e.rp)for(const r of e.rp)if(nr(r.x,r.z)){ramps.put(r.x,0,r.z,r.yaw,1,null,0,r.hw);if(!e.minor&&nr(r.x,r.z,300))for(let f=0;f<3;f++){const h=hash(r.e.id,f,r.d,Math.round(r.t));at(e,(r.d>0?r.t:e.len-r.t)+f*4-4,r.d*(e.hw+2.3+h),pO);if(W.roadAt(pO.x,pO.z))continue;let ok=true;W.near(pO.x,pO.z,0.9,()=>{ok=false});if(ok)fans.put(pO.x,0,pO.z,Math.atan2(pO.dz*r.d,-pO.dx*r.d)+h-0.5,0.95+h*0.35,TC[Math.floor(h*991)%12],h)}}
    if(e.pp)for(const r of e.pp)if(nr(r.x,r.z))pads.put(r.x,0,r.z,r.yaw,1,null,0,r.hw)}
  W.TC.each(x-520,z-520,x+520,z+520,i=>{const h=hash(i,7);trees.put(W.TREES.x[i],0,W.TREES.z[i],i,0.9+h*0.8)});
  for(const b of all)b.end();
}

const linerG=M.liner(),liners=new Batch(linerG,propM,12,true,true),LC=['#e8292e','#1f9e8f','#ff7a1a','#8e5bd8','#2f6fe4'].map(c=>new T.Color(c));
const e0=[0,0,0],B=(f,u,p,s=1)=>{const x=[u[1]*f[2]-u[2]*f[1],u[2]*f[0]-u[0]*f[2],u[0]*f[1]-u[1]*f[0]];return mx.set(x[0]*s,u[0]*s,f[0]*s,p[0],x[1]*s,u[1]*s,f[1]*s,p[1],x[2]*s,u[2]*s,f[2]*s,p[2],0,0,0,1)};
const PARK=[];{const P=W.MAP.apron.p,I=W.MAP.apron.i;for(let k=0;k<I.length&&PARK.length<7;k+=3){const a=P[I[k]],b=P[I[k+1]],c=P[I[k+2]];for(const[u,v]of[[0.34,0.33],[0.6,0.2],[0.2,0.6]]){const x=a[0]*u+b[0]*v+c[0]*(1-u-v),z=a[1]*u+b[1]*v+c[1]*(1-u-v);if(PARK.some(q=>Math.hypot(q[0]-x,q[1]-z)<62))continue;let ok=true;W.near(x,z,24,()=>{ok=false});if(ok&&PARK.length<7)PARK.push([x,z])}}}
function airliners(t){
  liners.begin();
  for(let i=0;i<4;i++){const r=1500+i*600,w=(i&1?-1:1)*78/r,a=t*w+i*1.9,c=Math.cos(a),s=Math.sin(a),d=Math.sign(w),f=[-s*d,0,c*d],b=0.16*d,u=[-c*Math.sin(b)*1,Math.cos(b),-s*Math.sin(b)];const l=Math.hypot(...u);liners.putM(B(f,u.map(v=>v/l),[LM.square.x+c*r,520+i*75,LM.square.z+s*r],1.7),LC[i])}
  PARK.forEach((q,i)=>liners.put(q[0],3.6,q[1],RUNWAY.yaw+Math.PI/2,1,LC[i%5]));liners.end();
}

const start=()=>{const p=W.respawn(LM.square.x-70,LM.square.z+190);return new Vehicle(p.x,p.z,p.yaw)};
let me=start(),traffic=new Traffic(),actors=new Actors();
let H=M.hero(COLS[pick][1],shape);scene.add(H);
function setShape(k){shape=k;save('iskra-city-shape',k);scene.remove(H);H=M.hero(COLS[pick][1],k);scene.add(H)}
const blob=mesh(new T.PlaneGeometry(1,1).rotateX(-Math.PI/2),mat(S.shade,{transparent:true,depthWrite:false},{uA:{value:0.8}}));blob.renderOrder=1;
const beam=mesh(new T.PlaneGeometry(5,18).rotateX(-Math.PI/2).rotateY(Math.PI).translate(0,0,3),mat(S.beam,{blending:T.AdditiveBlending,depthWrite:false,transparent:true}));beam.renderOrder=2;

const PN=1400,PT=[];let ph=0;
const pg=new T.InstancedBufferGeometry();{const q=new T.PlaneGeometry(1,1);pg.index=q.index;pg.setAttribute('position',q.attributes.position)}
const iP=new T.InstancedBufferAttribute(new Float32Array(PN*4),4),iC=new T.InstancedBufferAttribute(new Float32Array(PN*4),4),iR=new T.InstancedBufferAttribute(new Float32Array(PN),1);for(const a of[iP,iC,iR])a.setUsage(T.DynamicDrawUsage);
pg.setAttribute('iP',iP);pg.setAttribute('iC',iC);pg.setAttribute('iR',iR);pg.instanceCount=0;
const pm=mesh(pg,mat(S.spark,{transparent:true,depthWrite:false,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor}));pm.renderOrder=5;
function puff(x,y,z,vx,vy,vz,life,s0,s1,c0,c1,a=0,drag=1,g=0){const p={x,y,z,vx,vy,vz,life,t:0,s0,s1,c0,c1,a,drag,g,r:Math.random()*6.28,wr:(Math.random()-0.5)*1.5};if(PT.length<PN)PT.push(p);else{PT[ph]=p;ph=(ph+1)%PN}}
const FIRE=[[9,6.5,3.6],[6,2.1,0.45],[2.2,0.35,0.3]],SM=[0.018,0.012,0.028],RND=()=>Math.random()*2-1;
const rings=[...Array(8)].map(()=>{const m=mesh(new T.PlaneGeometry(2,2).rotateX(-Math.PI/2),mat(S.ring,{blending:T.AdditiveBlending,transparent:true,depthWrite:false,side:T.DoubleSide},{uA:{value:0},uC:{value:new T.Color()}}));m.visible=false;m.renderOrder=3;return{m,t:9,k:1}});let ri=0,quake=0,flash=0;
const JOY=['#ff5fa8','#ffc928','#2ed3a0','#35b8ff','#a06bff','#ff8a2a'].map(c=>{const q=new T.Color(c);return[q.r*1.5,q.g*1.5,q.b*1.5]});
function confetti(x,y,z,n=40,k=1){for(let i=0;i<n;i++){const a=Math.random()*6.28,s=(3+Math.random()*11)*k,c=JOY[i%6];puff(x,y,z,Math.cos(a)*s,(5+Math.random()*13)*k,Math.sin(a)*s,1.2+Math.random()*0.9,0.42,0.30,c,c,0.9,1.4,-11)}}
function fluff(x,y,z,n=20){for(let i=0;i<n;i++){const a=Math.random()*6.28,s=1+Math.random()*6,w=day?1.0:0.35;puff(x+RND(),y,z+RND(),Math.cos(a)*s,1+Math.random()*5,Math.sin(a)*s,1.4+Math.random(),0.4,0.9,[w,w,w],[w*0.9,w*0.9,w],0.85,2,-1.5)}}
function boom(x,y,z,k=1,hitCars=true){
  if(kid){confetti(x,y+1,z,60,k*1.2);for(let i=0;i<10;i++)puff(x+RND()*2,y+1.5,z+RND()*2,RND()*5,2+Math.random()*4,RND()*5,0.9,1.5,4,day?[0.95,0.95,1]:[0.3,0.3,0.4],day?[0.8,0.85,0.95]:[0.1,0.1,0.16],0.6,2);if(hitCars)traffic.blast(x,y,z,8*k);A.chime();return}
  puff(x,y+2,z,0,0,0,0.16,9*k,15*k,[14,11,8],[3,1,0.4]);
  for(let i=0;i<24;i++){const a=Math.random()*6.28,s=(4+Math.random()*13)*k;puff(x+RND()*1.5,y+1+Math.random()*2,z+RND()*1.5,Math.cos(a)*s,(2+Math.random()*13)*k,Math.sin(a)*s,0.45+Math.random()*0.5,1.4*k,(3.4+Math.random()*3)*k,FIRE[i%3?0:1],FIRE[2],0.15,3.2,2)}
  for(let i=0;i<16;i++){const a=Math.random()*6.28,s=(2+Math.random()*6)*k;puff(x+RND()*2,y+2+Math.random()*3,z+RND()*2,Math.cos(a)*s,(4+Math.random()*7)*k,Math.sin(a)*s,1.3+Math.random()*1.1,2.2*k,(5+Math.random()*4)*k,[0.35,0.1,0.06],SM,0.72,1.6,2.4)}
  for(let i=0;i<34;i++){const a=Math.random()*6.28,s=(14+Math.random()*30)*k,c=[[7,5,1.4],[0.6,5,7],[7,1,3.4]][i%3];puff(x,y+1,z,Math.cos(a)*s,(8+Math.random()*26)*k,Math.sin(a)*s,0.5+Math.random()*0.7,0.28,0.1,c,c,0,0.9,-26)}
  for(const c of['#28d8ff','#ff2e88']){const r=rings[ri++%8];r.m.position.set(x,y+0.25,z);r.m.material.uniforms.uC.value.set(c).multiplyScalar(3);r.t=c==='#28d8ff'?0:-0.07;r.k=k;r.m.visible=true}
  if(hitCars)traffic.blast(x,y,z,9*k);
  const d=Math.hypot(x-me.x,y-me.y,z-me.z);quake=Math.max(quake,Math.min(1,60/(d+30)));A.blast(Math.min(1,160/(d+90)));
}
const TN=54,trailG=new T.BufferGeometry(),tp=new T.BufferAttribute(new Float32Array(TN*2*2*3),3),ta=new T.BufferAttribute(new Float32Array(TN*4),1);trailG.setAttribute('position',tp);trailG.setAttribute('aA',ta);
{const ix=[];for(let s=0;s<2;s++)for(let i=0;i<TN-1;i++){const a=(s*TN+i)*2;ix.push(a,a+1,a+2,a+1,a+3,a+2)}trailG.setIndex(ix)}
const trailM=mesh(trailG,mat(S.trail,{blending:T.AdditiveBlending,transparent:true,depthWrite:false,side:T.DoubleSide}));let TR=[[],[]],trT=0;

const MIS=[...Array(16)].map(()=>{const m=M.missile();m.visible=false;scene.add(m);return{m,on:false}});
const RELOAD=2,VOLLEY=4;let volley=0,fireT=0,reload=RELOAD,shot=0;
const armed=()=>me.mode==='jet'&&me.phase===''&&me.wing>0.95&&!me.dead;
function targets(){
  const d=me.d,L=[];for(const c of traffic.cars){if(MIS.some(m=>m.on&&m.t===c))continue;const x=c.x-me.x,y=0.8-me.y,z=c.z-me.z,r=Math.hypot(x,y,z),q=(x*d[0]+y*d[1]+z*d[2])/r;if(r<70||r>460||q<0.86)continue;L.push({c,score:(1-q)*900+r*0.35+Math.random()*30})}
  return L.sort((a,b)=>a.score-b.score).map(q=>q.c);
}
function clearShot(t){const x=t.x,z=t.z;for(let k=1;k<12;k++){const f=k/12,px=me.x+(x-me.x)*f,py=me.y+(1-me.y)*f,pz=me.z+(z-me.z)*f;let b=false;W.near(px,pz,0,q=>{if(py<q.y1&&py>q.y0)b=true});if(b)return false}return true}
function fire(){
  if(!playing||me.dead)return;if(me.mode!=='jet'){say('Сначала взлети!');return}
  if(!armed()||volley||reload<RELOAD)return;volley=VOLLEY;fireT=0;reload=0;say(kid?'Салют!':'Залп!');
}
const aim=c=>({x:c.x,y:c.y+0.8,z:c.z});
function arms(dt){
  if(!armed())volley=0;if(!volley)reload=Math.min(RELOAD,reload+dt);
  if(volley&&(fireT-=dt)<=0){
    const L=targets(),t=L.find(q=>clearShot(aim(q))),o=MIS.find(m=>!m.on),s=shot++&1?1:-1,x=me.axes(),r=[x.f[1]*x.u[2]-x.f[2]*x.u[1],x.f[2]*x.u[0]-x.f[0]*x.u[2],x.f[0]*x.u[1]-x.f[1]*x.u[0]];
    if(o){const v=me.speed+40;Object.assign(o,{on:true,age:0,t:t||null,x:me.x+r[0]*s*2.4+x.u[0]*0.6,y:me.y+r[1]*s*2.4+x.u[1]*0.6,z:me.z+r[2]*s*2.4+x.u[2]*0.6,d:x.f.map((c,i)=>c+r[i]*s*0.1-x.u[i]*0.03),v});
      if(!t){const g=me.d[1]<-0.03?Math.min(420,-me.y/me.d[1]):330;o.p={x:me.x+me.d[0]*g+RND()*18,y:me.d[1]<-0.03?0.5:me.y+me.d[1]*g,z:me.z+me.d[2]*g+RND()*18}}
      o.m.visible=true;A.whoosh()}
    fireT+=0.14;volley--;
  }
  for(const o of MIS){if(!o.on)continue;
    o.age+=dt;o.v=Math.min(330,o.v+260*dt);const p=o.t?aim(o.t):o.p,x=p.x-o.x,y=p.y-o.y,z=p.z-o.z,l=Math.hypot(x,y,z)||1,k=Math.min(1,dt*(1.2+o.age*7));
    const d=[o.d[0]+(x/l-o.d[0])*k,o.d[1]+(y/l-o.d[1])*k,o.d[2]+(z/l-o.d[2])*k],n=Math.hypot(...d);o.d=d.map(c=>c/n);
    const s=o.v*dt;o.x+=o.d[0]*s;o.y+=o.d[1]*s;o.z+=o.d[2]*s;
    let hit=l<s+2.5||o.y<0.3||o.age>4;W.near(o.x,o.z,0.2,b=>{if(o.y<b.y1&&o.y>b.y0)hit=true});
    if(hit){o.on=false;o.m.visible=false;boom(o.x,Math.max(0,o.y),o.z,1);continue}
    o.m.matrixAutoUpdate=false;o.m.matrix.copy(B(o.d,norm3([-o.d[0]*o.d[1],1-o.d[1]**2+1e-4,-o.d[2]*o.d[1]]),[o.x,o.y,o.z],1.5));
    puff(o.x-o.d[0]*1.6,o.y-o.d[1]*1.6,o.z-o.d[2]*1.6,RND(),RND(),RND(),0.16,0.7,0.3,[9,5,2],[3,0.5,0.2]);puff(o.x-o.d[0]*2,o.y-o.d[1]*2,o.z-o.d[2]*2,RND(),RND()+0.6,RND(),0.9,0.4,1.7,[0.22,0.16,0.26],[0.05,0.04,0.08],0.4,1);
  }
}
const norm3=a=>{const l=Math.hypot(...a)||1;return a.map(v=>v/l)};

const inp={x:0,y:0,gas:false,brake:false,hand:false},keys=new Set(),tch={x:0,y:0,gas:false,brake:false};
const K=(...a)=>a.some(k=>keys.has(k));
function input(){
  const jet=me.mode==='jet'||(me.want&&me.wing>0.5),x=(K('ArrowRight','KeyD')?1:0)-(K('ArrowLeft','KeyA')?1:0),y=(K('ArrowUp','KeyW')?1:0)-(K('ArrowDown','KeyS')?1:0);
  inp.x=Math.max(-1,Math.min(1,x+tch.x));const br=K('ShiftLeft','ShiftRight','KeyX')||tch.brake,gs=K('Space')||tch.gas;
  if(jet){inp.y=Math.max(-1,Math.min(1,y+tch.y))*(invert?-1:1);inp.gas=gs;inp.brake=br;inp.hand=false}
  else{inp.y=0;inp.gas=gs||y>0;const kb=K('ShiftLeft','ShiftRight','KeyX');inp.hand=kb||tch.brake&&Math.abs(inp.x)>0.45&&me.speed>9;inp.brake=y<0||tch.brake&&!inp.hand}
  me.braking=inp.brake||inp.hand;
}
let sayT=0;function say(t,d=1.1){$('say').textContent=t;sayT=d}
function toggleFly(){if(!playing||me.dead)return;me.toggle()}
let voice=null;const pickV=()=>{try{voice=speechSynthesis.getVoices().find(v=>/^ru/i.test(v.lang))||null}catch(e){}};if('speechSynthesis'in window){pickV();try{speechSynthesis.addEventListener('voiceschanged',pickV)}catch(e){}}
function speak(who,text){const w=WHO[who];$('talk').hidden=false;$('talk').className=who;$('talk').firstElementChild.textContent=w.name;$('talk').lastElementChild.textContent=text;talkT=3.6;if(A.snd.muted||!voice)return;try{const u=new SpeechSynthesisUtterance(text);u.voice=voice;u.lang='ru-RU';u.pitch=w.pitch;u.rate=w.rate;u.volume=0.8;speechSynthesis.cancel();speechSynthesis.speak(u)}catch(e){}}
let talkT=0;
function recover(){actors.reset();const p=W.respawn(me.x,me.z);me.reset(p.x,p.z,p.yaw);me.events.length=0;snap=true;say(kid?'Поехали!':'Снова в пути')}
let deadT=0,crashT=0;
function events(){
  for(const e of me.events.splice(0)){
    if(e.t==='takeoff'){say('Трансформация!');[0,170,340,520,700].forEach((t,i)=>setTimeout(()=>{if(playing){A.pop(0.5);A.beep(150+i*55,0.1,'square',0.05)}},t));setTimeout(()=>{if(playing)A.burst(200,2200,0.9,0.22,'bandpass')},900)}
    else if(e.t==='land'){say('Посадка');A.beep(390,0.25,'triangle',0.1)}
    else if(e.t==='liftoff'){A.burst(2400,300,0.9,0.25,'lowpass');for(let i=0;i<26;i++){const a=i/26*6.28;puff(me.x,me.y+0.3,me.z,Math.cos(a)*13,0.6,Math.sin(a)*13,1,1,4,[0.08,0.06,0.11],[0.03,0.02,0.05],0.35,2)}}
    else if(e.t==='landed'){if(!me.dead)say('Приехали!',0.8);for(const s of[-1,1])for(let i=0;i<7;i++)puff(me.x+s,me.y+0.2,me.z,RND()*2,1+Math.random(),RND()*2,0.9,0.5,2.4,[0.10,0.08,0.13],[0.03,0.02,0.05],0.4,1.5)}
    else if(e.t==='boost'){say('Ускорение!',0.7);A.burst(300,2600,0.6,0.2,'bandpass')}
    else if(e.t==='jump'){if(e.v>5)say('Прыжок!',0.8);A.beep(300,0.2,'triangle',0.1)}
    else if(e.t==='touch'){A.beep(70,0.18,'triangle',0.16);if(e.v>8){quake=Math.max(quake,Math.min(0.5,e.v/50));for(let i=0;i<12;i++)puff(me.x+RND(),me.y+0.2,me.z+RND(),RND()*5,2+Math.random()*3,RND()*5,0.5,0.14,0.05,[7,4,1.2],[5,1,0.2],0,1,-14)}}
    else if(e.t==='crash'){if(clock-crashT>0.35){crashT=clock;A.beep(80,0.2,'square',0.12);A.burst(1800,200,0.25,0.2,'lowpass');quake=Math.max(quake,Math.min(0.7,e.v/40));for(let i=0;i<14;i++)puff(me.x+RND(),me.y+0.8,me.z+RND(),RND()*8,2+Math.random()*6,RND()*8,0.5,0.16,0.05,[8,5,1.6],[6,1.4,0.3],0,1,-16)}}
    else if(e.t==='oops'){boom(e.x,e.y,e.z,1,false);say('Ой! Ещё разок!',1.2);deadT=1}
    else if(e.t==='tossed'){A.beep(260,0.35,'sine',0.12)}
    else if(e.t==='explode'){boom(e.x,e.y,e.z,1.5);say('Авария!',1.3);deadT=1.7}
    else if(e.t==='splash'){say('Плюх!',1.3);deadT=1.4;A.burst(900,200,0.8,0.3,'lowpass');for(let i=0;i<40;i++){const a=Math.random()*6.28,s=Math.random()*7;puff(e.x,0.2,e.z,Math.cos(a)*s,6+Math.random()*12,Math.sin(a)*s,1.2,0.5,1.4,[0.35,0.5,0.7],[0.08,0.14,0.2],0.3,0.6,-14)}}
  }
  for(const e of traffic.events.splice(0)){const d=Math.hypot(e.x-me.x,e.z-me.z);if(e.t==='honk')A.honk(Math.max(0.15,1-d/60));else{say('Бам!',0.6);A.beep(80,0.16,'triangle',0.16);A.burst(1500,150,0.3,0.22,'lowpass');actors.hit(e);if(kid)confetti(e.x,e.y,e.z,14,0.7);else quake=Math.max(quake,Math.min(0.5,e.v/50));if(!kid)for(let i=0;i<16;i++)puff(e.x,e.y,e.z,RND()*9,2+Math.random()*7,RND()*9,0.6,0.18,0.06,[8,6,2],[6,1.4,0.3],0,1,-16)}}
  for(const e of actors.events.splice(0)){if(e.t==='talk')speak(e.who,e.text);else if(e.t==='fluff')fluff(e.x,e.y,e.z,e.n);else if(e.t==='star'){confetti(e.x,e.y,e.z,46,0.8);A.chime()}else if(e.t==='horn')A.tuba();else if(e.t==='bip')A.honk(0.5)}
}

const cp=new T.Vector3(),cu=new T.Vector3(0,1,0),cd=new T.Vector3(0,0,-1),ct=new T.Vector3();let snap=true,fov=66,cj=0;
function camera(dt){
  const x=me.axes(),jet=me.mode==='jet',w=me.wing,sp=me.speed,ease=k=>snap?1:1-Math.exp(-dt*k);
  cj+=((jet?1:0)-cj)*ease(2.4);
  const top=view==='top',cab=view==='cab';H.visible=!me.dead&&!cab;
  let F=66+Math.min(16,sp*0.09)+(me.turbo>0?5:0);
  if(cab){
    const b=M.smooth(0,0.6,w),e=[0,1.18+0.75*b,0.35+2.2*b],r=[x.u[1]*x.f[2]-x.u[2]*x.f[1],x.u[2]*x.f[0]-x.u[0]*x.f[2],x.u[0]*x.f[1]-x.u[1]*x.f[0]];
    cp.set(me.x+x.u[0]*e[1]+x.f[0]*e[2],me.y+x.u[1]*e[1]+x.f[1]*e[2],me.z+x.u[2]*e[1]+x.f[2]*e[2]);cu.set(...x.u);ct.copy(cp).add(v0.set(...x.f));F+=6;
    cam.near=0.2;
  }else if(top){
    const k=ease(4);cd.lerp(v0.set(Math.sin(me.yaw),0,Math.cos(me.yaw)),k).normalize();const h=(jet?95:46)+Math.min(70,sp*0.55),y=me.y+h;ct.set(me.x+cd.x*h*0.16,me.y,me.z+cd.z*h*0.16);cp.set(me.x-cd.x*h*0.10,y,me.z-cd.z*h*0.10);cu.copy(cd);F=58;cam.near=2;
  }else{
    const back=jet?me.d:[Math.sin(me.yaw),0,Math.cos(me.yaw)],vh=Math.hypot(me.vx,me.vz);
    v0.set(back[0],jet?back[1]*0.9:0,back[2]);if(!jet&&vh>6){const f=(me.vx*back[0]+me.vz*back[2])/vh;if(f>0.2)v0.lerp(v1.set(me.vx/vh,0,me.vz/vh),0.45)}
    if(!jet&&me.vx*back[0]+me.vz*back[2]<-3)v0.multiplyScalar(-1);
    cd.lerp(v0,ease(jet?5.2:6)).normalize();
    v1.set(0,1,0);if(jet)v1.lerp(v0.set(...me.u),me.acro&&me.phase===''?0.85:0.42);cu.lerp(v1,ease(5)).normalize();
    const D=7.4+9.6*cj+Math.min(3.5,sp*0.03)+Math.sin(Math.PI*w)*2,Hh=2.7+2.5*cj,e=[me.x,me.y+1.1+cj*0.5,me.z];
    let L=D;const at=l=>v0.set(e[0]-cd.x*l+cu.x*Hh*l/D,e[1]-cd.y*l+cu.y*Hh*l/D,e[2]-cd.z*l+cu.z*Hh*l/D);
    for(let k=1;k<=8;k++){const l=D*k/8,q=at(l);let b=false;W.near(q.x,q.z,0.5,o=>{if(q.y<o.y1+0.4&&q.y>o.y0-0.4)b=true});if(b){L=Math.max(2.2,l-D/8);break}}
    camL+=(L-camL)*(snap||L<camL?1:ease(3));cp.copy(at(camL));cp.y=Math.max(cp.y,me.dead?1.5:W.support(cp.x,cp.z,cp.y)+0.9);
    look+=((jet?0:-(me.yawV||0)*Math.min(1,sp/14))-look)*ease(3);const LX=cd.z*look*2.4,LZ=-cd.x*look*2.4;ct.set(e[0]+cd.x*(8+cj*26)-LX,e[1]+cd.y*(8+cj*26)+(1-cj)*0.3,e[2]+cd.z*(8+cj*26)-LZ);cam.near=0.4;
  }
  fov+=(F-fov)*ease(4);
  const s=kid?0:quake*quake*(top?1.4:0.5)+me.stall*0.10;if(s>0.001)cp.add(v0.set(RND()*s,RND()*s,RND()*s));
  cam.position.copy(cp);cam.up.copy(cu);cam.lookAt(ct);const asp=cam.aspect;cam.fov=asp<1?Math.min(88,fov*(1.32-0.32*asp)):fov;cam.updateProjectionMatrix();cam.updateMatrixWorld();snap=false;
}
let camL=8,look=0;

const pose={},fw=new T.Vector3();
function drawTraffic(){
  for(const b of HI)b.begin();for(const b of LO)if(b!==HI[7])b.begin();pools.begin();blobs.begin();cam.getWorldDirection(fw);
  const cx=cam.position.x,cz=cam.position.z,cy=cam.position.y,nearD=low>1?45:low?75:120;
  for(const c of traffic.cars){
    const dx=c.x-cx,dz=c.z-cz,al=dx*fw.x-cy*fw.y+dz*fw.z,h=Math.hypot(dx,dz),d=Math.hypot(h,cy);if(d>25&&al<d*0.35)continue;
    const k=c.scale*Math.min(1,Math.max(0,(traffic.R+40-h)/70));if(k<=0.02)continue;const Bt=(d<nearD?HI:LO)[c.type];
    if(c.pitch){const sp=Math.sin(c.pitch),cq=Math.cos(c.pitch),sy=Math.sin(c.yaw),cw=Math.cos(c.yaw);Bt.putM(B([sy*cq,sp,cw*cq],[-sy*sp,cq,-cw*sp],[c.x,c.y,c.z],k),c.type===4?TAXI:TC[c.color])}else Bt.put(c.x,c.y,c.z,c.yaw,k,c.type===4?TAXI:TC[c.color]);
    if(!day&&d<240)pools.put(c.x,c.y>2?c.y:0,c.z,c.yaw,k);else if(day&&d<260){const gy=(c.e.hump.length?W.deckH(c.e,c.d>0?c.t:c.e.len-c.t):0)+0.05;blobs.putM(mx.set(Math.cos(c.yaw)*2.5*k,0,Math.sin(c.yaw)*c.half*2.3*k,c.x,0,1,0,gy,-Math.sin(c.yaw)*2.5*k,0,Math.cos(c.yaw)*c.half*2.3*k,c.z,0,0,0,1))}
  }
  for(const c of traffic.loose.values()){q0.setFromAxisAngle(UP,c.yaw).multiply(q1.setFromAxisAngle(v0.set(1,0,0),c.pitch)).multiply(q1.setFromAxisAngle(v0.set(0,0,1),c.roll));const s=Math.min(1,(7-c.life)*2);v1.set(0,-0.6,0).applyQuaternion(q0);HI[c.type].putM(mx.compose(v0.set(c.x+v1.x,c.y+0.6+v1.y,c.z+v1.z),q0,v1.set(s,s,s)),c.type===4?TAXI:TC[c.color])}
  for(const b of HI)b.end();for(const b of LO)if(b!==HI[7])b.end();pools.end();blobs.end();
  for(let i=0;i<lights.length;i++)sigs.x.array[i]=traffic.green(lights[i][3],lights[i][4])?1:0;if(lights.length){sigs.x.clearUpdateRanges();sigs.x.addUpdateRange(0,lights.length);sigs.x.needsUpdate=true}
}
const TAXI=new T.Color('#ffd21f');
const setI=(o,m)=>{o.setMatrixAt(0,m);o.instanceMatrix.needsUpdate=true};
function drawActors(dt){
  cops.begin();for(const c of actors.cops)if(c.fade>0)cops.putM(B([Math.sin(c.yaw),0,Math.cos(c.yaw)],[0,1,0],[c.x,Math.max(c.y,W.support(c.x,c.z,c.y+0.5)),c.z],c.fade));cops.end();
  const h=actors.ded,f=[Math.sin(h.yaw),0,Math.cos(h.yaw)],br=h.mode==='sleep'?Math.sin(clock*1.6)*0.10:Math.abs(Math.sin(h.spin*0.9))*0.16,far=Math.hypot(h.x-me.x,h.z-me.z)>2600;for(const o of[dedB,dedH,dedL])o.visible=!far;if(far)return;
  setI(dedB,B(f,[0,1,0],[h.x,br,h.z],DED));setI(dedH,B(f,[0,1,0],[h.x,br*0.5+(h.mode==='chase'?Math.abs(Math.sin(clock*5))*0.25:0),h.z],DED));
  const lt=1-h.lid;setI(dedL,B(f,[0,1,0],[h.x-f[0]*lt*2.2*DED,br,h.z-f[2]*lt*2.2*DED],DED));
  if(h.mode==='sleep'){if((zT-=dt)<0){zT=1.5;puff(h.x+f[0]*5*DED,6.4*DED,h.z+f[2]*5*DED,RND()*0.3,1.8,RND()*0.3,2.8,0.7,2.6,day?[1,1,1]:[0.3,0.3,0.4],day?[0.9,0.95,1]:[0.1,0.1,0.15],0.7,0.4)}}
  else if(h.v>2&&(zT-=dt)<0){zT=0.07;fluff(h.x+f[0]*6*DED,1,h.z+f[2]*6*DED,2)}
  if(playing&&me.mode==='car'&&me.ground&&me.speed>5&&Math.hypot(me.x-FIELD.x,me.z-FIELD.z)<FIELD.r&&(fT-=dt)<0){fT=0.09;fluff(me.x,me.y+0.3,me.z,1)}
}
let zT=0,fT=0;
const q1=new T.Quaternion();

function effects(dt){
  let n=0;for(let i=PT.length-1;i>=0;i--){const p=PT[i];p.t+=dt;if(p.t>=p.life){PT[i]=PT[PT.length-1];PT.pop();if(ph>=PT.length)ph=0;continue}const q=Math.exp(-dt*p.drag);p.vx*=q;p.vz*=q;p.vy=p.vy*q+p.g*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;if(p.y<0.05){p.y=0.05;p.vy*=-0.4}p.r+=p.wr*dt}
  const ca=cam.position;
  for(const p of PT){const k=p.t/p.life,s=p.s0+(p.s1-p.s0)*Math.sqrt(k),nr=Math.max(0,Math.min(1,(Math.hypot(p.x-ca.x,p.y-ca.y,p.z-ca.z)-s*0.6-(me.mode==='jet'?9:3))/12)),f=(1-k)*(s<0.5?1:nr);iP.array.set([p.x,p.y,p.z,s],n*4);for(let j=0;j<3;j++)iC.array[n*4+j]=(p.c0[j]+(p.c1[j]-p.c0[j])*k)*f;iC.array[n*4+3]=p.a*f;iR.array[n]=p.r;n++}
  pg.instanceCount=n;pm.visible=n>0;for(const a of[iP,iC,iR]){a.clearUpdateRanges();a.addUpdateRange(0,n*a.itemSize);a.needsUpdate=true}
  for(const r of rings){if(!r.m.visible)continue;r.t+=dt;const k=r.t/0.75;if(k>=1){r.m.visible=false;continue}const s=(2+30*(1-(1-Math.max(0,k))**2.4))*r.k;r.m.scale.set(s,1,s);r.m.material.uniforms.uA.value=(1-Math.max(0,k))**1.5*Math.min(1,cam.position.distanceTo(r.m.position)/30)}
  quake=Math.max(0,quake-dt*1.6);
}
function trails(dt){
  const on=me.mode==='jet'&&me.wing>0.9&&!me.dead,x=me.axes(),r=[x.f[1]*x.u[2]-x.f[2]*x.u[1],x.f[2]*x.u[0]-x.f[0]*x.u[2],x.f[0]*x.u[1]-x.f[1]*x.u[0]];trT+=dt;
  if(trT>1/40){trT=0;for(let s=0;s<2;s++){const k=(s?1:-1)*4.95,a=on?Math.min(0.75,Math.max(0,Math.abs(me.n)-1.6)*0.2+(me.nitro?0.32:0)+0.05):0;TR[s].unshift({p:[me.x+r[0]*k+x.u[0]*1.02-x.f[0]*2.6,me.y+r[1]*k+x.u[1]*1.02-x.f[1]*2.6,me.z+r[2]*k+x.u[2]*1.02-x.f[2]*2.6],r:[r[0]*0.03+x.u[0]*0.02,r[1]*0.03+x.u[1]*0.02,r[2]*0.03+x.u[2]*0.02],a});if(TR[s].length>TN)TR[s].pop()}}
  for(let s=0;s<2;s++)for(let i=0;i<TN;i++){const q=TR[s][Math.min(i,TR[s].length-1)]||{p:e0,r:e0,a:0},o=(s*TN+i)*6,w=1+i*0.07;for(let j=0;j<3;j++){tp.array[o+j]=q.p[j]+q.r[j]*w;tp.array[o+3+j]=q.p[j]-q.r[j]*w}ta.array[(s*TN+i)*2]=ta.array[(s*TN+i)*2+1]=q.a*0.7*(1-i/TN)**1.4*Math.max(0,Math.min(1,(Math.hypot(q.p[0]-cam.position.x,q.p[1]-cam.position.y,q.p[2]-cam.position.z)-5)/12))}
  tp.needsUpdate=ta.needsUpdate=true;trailM.visible=TR[0].some(q=>q.a>0);
  if(playing&&!me.dead&&me.mode==='car'&&me.ground&&Math.abs(me.slip)>2.6)for(const s of[-1,1])puff(me.x-Math.sin(me.yaw)*1.4+Math.cos(me.yaw)*s*0.9,me.y+0.15,me.z-Math.cos(me.yaw)*1.4-Math.sin(me.yaw)*s*0.9,RND(),0.7,RND(),0.8,0.4,1.9,[0.09,0.07,0.12],[0.02,0.015,0.03],0.22,1);
}
function hero(dt){
  const x=me.axes();H.matrixAutoUpdate=false;H.matrix.copy(B(x.f,x.u,[me.x,me.y,me.z],1.06));H.userData.update(me,dt,clock,volley?volley:reload>=RELOAD?4:Math.floor(reload/RELOAD*4));
  const g=W.support(me.x,me.z,me.y+1),h=me.y-g,k=Math.max(0,1-h/90),w=me.wing;blob.visible=!me.dead&&k>0;blob.position.set(me.x,g+0.04,me.z);blob.rotation.y=me.yaw;blob.scale.set((2.9+7*w)*(1+h*0.02),1,(5.6+9*w)*(1+h*0.02));blob.material.uniforms.uA.value=0.85*k;
  beam.visible=!day&&!me.dead&&w<0.4&&h<2&&view!=='cab';beam.position.set(me.x,g+0.07,me.z);beam.rotation.y=me.yaw;beam.scale.set(1.25,1,1.35);
}

const oc=$('o'),og=oc.getContext('2d');let Wd=1,Ht=1,dpr=1,low=0;
function project(d){v0.copy(cam.position).add(v1.set(d[0]*900,d[1]*900,d[2]*900)).project(cam);return[(v0.x*0.5+0.5)*Wd,(-v0.y*0.5+0.5)*Ht,v0.z<1]}
let hudOn=false;
function overlay(){
  const on=playing&&me.mode==='jet'&&!me.dead&&view!=='top';if(!on){if(hudOn){og.clearRect(0,0,oc.width,oc.height);hudOn=false}return}hudOn=true;
  const s=Math.min(2,devicePixelRatio||1);og.setTransform(s,0,0,s,0,0);og.clearRect(0,0,Wd,Ht);
  const c=me.stall>0.5?'#ff5a5a':'#7dffb8',q=project(me.d);og.strokeStyle=c;og.fillStyle=c;og.lineWidth=2;og.shadowColor=c;og.shadowBlur=6;
  if(q[2]){const[x,y]=q;og.beginPath();og.arc(x,y,9,0,7);og.moveTo(x-9,y);og.lineTo(x-24,y);og.moveTo(x+9,y);og.lineTo(x+24,y);og.moveTo(x,y-9);og.lineTo(x,y-18);og.stroke()}
  const hd=Math.hypot(me.d[0],me.d[2]);if(hd>0.2&&view!=='top'){
    og.globalAlpha=0.7;og.lineWidth=1.6;og.font="600 12px Rubik,sans-serif";og.textBaseline='middle';
    const yaw=Math.atan2(me.d[0],me.d[2]),pt=(a,y)=>{const e=yaw+y;return project([Math.sin(e)*Math.cos(a),Math.sin(a),Math.cos(e)*Math.cos(a)])};
    for(let a=-60;a<=60;a+=15){const r=a*Math.PI/180;if(Math.abs(r-Math.asin(me.d[1]))>0.42)continue;const wd=a?0.085:0.2;for(const sg of[-1,1]){const p1=pt(r,sg*0.05),p2=pt(r,sg*wd);if(!p1[2]||!p2[2])continue;og.setLineDash(a<0?[5,4]:[]);og.beginPath();og.moveTo(p1[0],p1[1]);og.lineTo(p2[0],p2[1]);og.stroke();if(a&&sg<0)og.fillText(a+'°',p2[0]+4,p2[1]-9)}}
    og.setLineDash([]);og.globalAlpha=1;
  }
  const cx=Wd/2,ph2=me.bank();og.textAlign='center';
  if(me.stall>0.5&&Math.floor(clock*5)%2){og.font="24px 'Russo One',sans-serif";og.fillText('Мало скорости: газ!',cx,Ht*0.62)}
  else if(me.edge){og.font="20px 'Russo One',sans-serif";og.fillText('Край карты, разворачиваюсь',cx,Ht*0.62)}
  og.textAlign='left';og.shadowBlur=0;
}
function mapDraw(g,x0,z0,span,w,detail){
  const k=w/span,X=x=>(x-x0)*k,Z=z=>(z-z0)*k;g.fillStyle='#58bfe6';g.fillRect(0,0,w,w);g.fillStyle='#e9e2d0';g.fillRect(X(W.LAND.x0),Z(W.LAND.z0),(W.LAND.x1-W.LAND.x0)*k,(W.LAND.z1-W.LAND.z0)*k);
  const tri=(P,I,c)=>{g.fillStyle=c;g.beginPath();for(let i=0;i<I.length;i+=3){const a=P[I[i]],b=P[I[i+1]],q=P[I[i+2]];if(Math.min(a[0],b[0],q[0])>x0+span||Math.max(a[0],b[0],q[0])<x0||Math.min(a[1],b[1],q[1])>z0+span||Math.max(a[1],b[1],q[1])<z0)continue;g.moveTo(X(a[0]),Z(a[1]));g.lineTo(X(b[0]),Z(b[1]));g.lineTo(X(q[0]),Z(q[1]));g.closePath()}g.fill()};
  tri(PK,W.MAP.park.i,'#9ed67a');g.lineCap='round';g.lineJoin='round';const path=e=>{g.moveTo(X(e.x[0]),Z(e.z[0]));for(let i=1;i<e.n;i++)g.lineTo(X(e.x[i]),Z(e.z[i]))},out=e=>{let a=1e9,b=-1e9,c=1e9,d=-1e9;for(let i=0;i<e.n;i++){a=Math.min(a,e.x[i]);b=Math.max(b,e.x[i]);c=Math.min(c,e.z[i]);d=Math.max(d,e.z[i])}return a>x0+span||b<x0||c>z0+span||d<z0};
  tri(W.WATER.p,W.WATER.i,'#58bfe6');
  if(detail){const B=W.boxes;g.fillStyle='#cbbfa6';g.beginPath();for(let i=0;i<W.NB;i++){const x=B.x[i],z=B.z[i];if(x<x0||z<z0||x>x0+span||z>z0+span)continue;const a=B.c[i]*B.hw[i],b=B.s[i]*B.hw[i],c=-B.s[i]*B.hd[i],d=B.c[i]*B.hd[i];g.moveTo(X(x+a+c),Z(z+b+d));g.lineTo(X(x-a+c),Z(z-b+d));g.lineTo(X(x-a-c),Z(z-b-d));g.lineTo(X(x+a-c),Z(z+b-d));g.closePath()}g.fill()}
  g.fillStyle='#fff7df';g.strokeStyle='#ffb020';g.lineWidth=Math.max(2,6*k);g.beginPath();g.arc(X(FIELD.x),Z(FIELD.z),FIELD.r*k,0,7);g.fill();g.stroke();
  g.lineCap='butt';g.strokeStyle='#8c95a8';for(const r of W.RUNWAYS){g.lineWidth=Math.max(3,r.hw*2*k);g.beginPath();g.moveTo(X(r.x-r.c*r.hl),Z(r.z-r.s*r.hl));g.lineTo(X(r.x+r.c*r.hl),Z(r.z+r.s*r.hl));g.stroke()}g.lineCap='round';
  for(const[a,b,c,m]of[[1,3,'#ffffff',2.0],[4,5,'#ffc24a',2.8]]){g.strokeStyle=c;for(const hw of detail?[4,8,20]:[20]){g.beginPath();let n=0;for(let i=0;i<MAIN;i++){const e=ROADS[i];if(e.cls<a||e.cls>b||(detail&&(e.hw>hw||(hw===8&&e.hw<=4)||(hw===20&&e.hw<=8)))||out(e))continue;path(e);n++}g.lineWidth=detail?Math.max(m,2*(hw===20?9:hw===8?6.5:3)*k):m*w/1400;if(n)g.stroke()}}
}
const PK=W.MAP.park.p,TILE=document.createElement('canvas'),TS=2400,TW=1024;TILE.width=TILE.height=TW;let tx=1e9,tz=1e9;
const mc=$('map'),mg=mc.getContext('2d'),bigC=$('big').querySelector('canvas'),bg=bigC.getContext('2d');
function arrow(g,x,y,r){g.save();g.translate(x,y);g.rotate(Math.PI-me.yaw);g.beginPath();g.moveTo(0,-r);g.lineTo(r*0.72,r*0.8);g.lineTo(0,r*0.4);g.lineTo(-r*0.72,r*0.8);g.closePath();g.fillStyle=COLS[pick][1];g.strokeStyle='#fff';g.lineWidth=r*0.5;g.stroke();g.strokeStyle='#1b2233';g.lineWidth=r*0.2;g.stroke();g.fill();g.restore()}
function minimap(){const w=mc.width,span=me.mode==='jet'?1500:800;if(Math.hypot(me.x-tx-TS/2,me.z-tz-TS/2)>420){tx=me.x-TS/2;tz=me.z-TS/2;mapDraw(TILE.getContext('2d'),tx,tz,TS,TW,true)}const k=TW/TS;mg.fillStyle='#58bfe6';mg.fillRect(0,0,w,w);mg.imageSmoothingEnabled=true;mg.drawImage(TILE,(me.x-tx-span/2)*k,(me.z-tz-span/2)*k,span*k,span*k,0,0,w,w);
  const P=(x,z,c)=>{const a=(x-me.x)/span*w+w/2,b=(z-me.z)/span*w+w/2;if(a<0||b<0||a>w||b>w)return;mg.beginPath();mg.arc(a,b,w*0.035,0,7);mg.fillStyle=c;mg.fill();mg.lineWidth=w*0.012;mg.strokeStyle='#fff';mg.stroke()};
  {const h=actors.ded,x=h.x-me.x,z=h.z-me.z,d=Math.hypot(x,z),k=d<1400?Math.min(1,span*0.44/Math.max(Math.abs(x),Math.abs(z),1)):1;P(me.x+x*k,me.z+z*k,'#59b7e8')}const t=traffic.cars.find(c=>c.type===7);if(t)P(t.x,t.z,'#ff8a1c');for(const c of actors.cops)P(c.x,c.z,Math.floor(clock*2+c.i*0.5)&1?'#ff3040':'#2a7bff');arrow(mg,w/2,w/2,w*0.07)}
const BS=SX+640,BX=-320,BZ=-130;let BM=null;
const PLACES=[...Object.values(LM).map(l=>({n:l.name,x:l.x,z:l.z})),{n:'Аэропорт',x:RUNWAY.x+RUNWAY.c*1300,z:RUNWAY.z+RUNWAY.s*1300,run:1},{n:'Большой парк',x:W.PARKC[0],z:W.PARKC[1]},{n:'Хлопковое поле',x:FIELD.x,z:FIELD.z,field:1}];
function bigmap(){const w=bigC.width;if(!BM||BM.width!==w){BM=document.createElement('canvas');BM.width=BM.height=w;mapDraw(BM.getContext('2d'),BX,BZ,BS,w,false)}bg.drawImage(BM,0,0);const X=x=>(x-BX)/BS*w,Z=z=>(z-BZ)/BS*w,f=Math.max(Math.round(w*0.019),Math.round(w/(bigC.clientWidth||w)*10.5)),used=[];bg.font=`600 ${f}px Rubik,sans-serif`;bg.textBaseline='middle';
  for(const p of PLACES){const x=X(p.x),y=Z(p.z);bg.beginPath();bg.arc(x,y,f*0.42,0,7);bg.fillStyle='#ff4d6d';bg.fill();bg.lineWidth=f*0.16;bg.strokeStyle='#fff';bg.stroke();const tw=bg.measureText(p.n).width;let best=null;for(const[a,b]of[[f*0.7,0],[-f*0.7-tw,0],[-tw/2,f*1.05],[-tw/2,-f*1.05]]){const r=[x+a,y+b-f*0.6,x+a+tw,y+b+f*0.6];const o=used.filter(q=>r[0]<q[2]&&r[2]>q[0]&&r[1]<q[3]&&r[3]>q[1]).length+(r[0]<2||r[2]>w-2?3:0);if(!best||o<best.o)best={o,r,a,b}}used.push(best.r,[x-f*0.4,y-f*0.4,x+f*0.4,y+f*0.4]);bg.textAlign='left';bg.lineWidth=f*0.32;bg.strokeStyle='#ffffff';bg.strokeText(p.n,x+best.a,y+best.b);bg.fillStyle='#1b2233';bg.fillText(p.n,x+best.a,y+best.b)}
  arrow(bg,X(me.x),Z(me.z),w*0.02)}
function openMap(o){$('big').hidden=!o;if(o){const s=Math.floor(Math.min(innerWidth-28,innerHeight-120,860)),r=Math.min(2,devicePixelRatio||1);bigC.style.width=bigC.style.height=s+'px';bigC.width=bigC.height=s*r;bigmap();keys.clear()}}
function jump(x,z){const p=PLACES.map(p=>({p,d:Math.hypot(p.x-x,p.z-z)})).sort((a,b)=>a.d-b.d)[0];if(Math.hypot(FIELD.x-x,FIELD.z-z)<FIELD.r){p.d=0;p.p=PLACES.find(q=>q.field)}if(p.d<420&&p.p.run)me.reset(RUNWAY.x+RUNWAY.c*80,RUNWAY.z+RUNWAY.s*80,RUNWAY.yaw);else if(p.d<420&&p.p.field){const h=actors.ded;me.reset(h.x+Math.sin(h.yaw)*95,h.z+Math.cos(h.yaw)*95,h.yaw+Math.PI)}else{const q=p.d<420?W.respawn(p.p.x,p.p.z):W.respawn(x,z);me.reset(q.x,q.z,q.yaw)}me.events.length=0;deadT=0;snap=true;traffic.reset();actors.reset()}
bigC.addEventListener('pointerdown',e=>{const r=bigC.getBoundingClientRect();jump((e.clientX-r.left)/r.width*BS+BX,(e.clientY-r.top)/r.height*BS+BZ);openMap(false)});
$('bigx').addEventListener('click',()=>openMap(false));mc.addEventListener('click',()=>openMap(true));mc.addEventListener('keydown',e=>{if(e.code==='Enter')openMap(true)});
let seenP=new Map(),plT=0,rdN='';
function places(){for(const p of Object.values(LM)){const d=Math.hypot(p.x-me.x,p.z-me.z);if(d<(p.id==='needle'||p.id==='tower'?260:190)&&clock-(seenP.get(p.id)??-1e9)>240&&talkT<=0){seenP.set(p.id,clock);speak('guide','Смотри, это '+p.name+'!');break}}
  const r=me.y<9?W.roadAt(me.x,me.z,12,me.y):null,n=r?W.nameOf(r.e):me.mode==='jet'?'Над городом':Math.hypot(me.x-FIELD.x,me.z-FIELD.z)<FIELD.r?'Хлопковое поле':'';if(n&&n!==rdN){rdN=n;$('st').lastElementChild.textContent=n}$('st').hidden=!rdN}

let txt={};const set=(id,k,v)=>{if(txt[id+k]===v)return;txt[id+k]=v;const e=$(id);if(k==='t')e.querySelector('b').textContent=v;else if(k==='h')e.hidden=v;else if(k==='T')e.firstChild.textContent=v;else if(k==='p')e.style.setProperty('--p',v);else e.classList.toggle(k,v)};
function hud(){
  const jet=me.mode==='jet';set('spd','t',Math.round(me.speed*3.6)+' км/ч');set('alt','h',!jet);if(jet)set('alt','t',Math.max(0,Math.round(me.y))+' м');
  set('fly','T',me.want||jet?'Сесть':'Взлёт');set('fly','on',!!(me.want||jet));set('gas','on',inp.gas);set('gas','nitro',me.nitro&&inp.gas);set('brk','on',inp.brake);
  set('fire','h',!jet);const p=armed()?Math.round(reload/RELOAD*50)*2:0;set('fire','p',p);set('fire','ready',p>=100);
  if(tch.on||matchTouch){const i=$('stick').firstElementChild,w=$('stick').clientWidth*0.32;i.style.transform=`translate(${(tch.x||inp.x)*w}px,${-(tch.y||0)*w}px)`}
}
const matchTouch=true;

let comp=null;
function quality(){
  dpr=Math.min(low>1?1:low?1.25:1.75,devicePixelRatio||1);R.setPixelRatio(dpr);R.setSize(Wd,Ht,false);
  if(comp){comp.dispose();comp=null}
  if(low<2){const rt=new T.WebGLRenderTarget(Wd*dpr,Ht*dpr,{type:T.HalfFloatType,samples:low?0:4,stencilBuffer:true});comp=new T.EffectComposer(R,rt);comp.setPixelRatio(dpr);comp.setSize(Wd,Ht);comp.addPass(new T.RenderPass(scene,cam));bloom=new T.UnrealBloomPass(new T.Vector2(Wd/2,Ht/2),0.42,0.6,0.86);setDay(day);comp.addPass(bloom);comp.addPass(new T.OutputPass())}
}
function resize(){Wd=innerWidth;Ht=innerHeight;const s=Math.min(2,devicePixelRatio||1);oc.width=Wd*s;oc.height=Ht*s;const m=$('map').clientWidth||150;mc.width=mc.height=m*s;cam.aspect=Wd/Ht;quality();if(!$('big').hidden)openMap(true)}
addEventListener('resize',resize);addEventListener('orientationchange',()=>setTimeout(resize,250));

const H1=1/120;let acc=0,last=0,slow=0,fr=0,demo=0;
function tick(dt){
  clock+=dt;U.uT.value=traffic.t;
  if(playing&&$('big').hidden){
    input();me.acro=acro&&!kid;me.kid=kid;acc+=dt;playT+=dt;if(kid)stuckT=inp.gas&&me.mode==='car'&&!me.dead&&me.speed<1.2?stuckT+dt:0;if(stuckT>2.2){stuckT=0;recover()}if((plT-=dt)<0){plT=0.5;places()}if(talkT>0&&(talkT-=dt)<=0)$('talk').hidden=true;A.siren(actors.squad&&actors.squad.mode==='chase'?Math.max(0,...actors.cops.map(c=>1-Math.hypot(c.x-me.x,c.z-me.z)/160)):0,clock);if(playT>1200){playT=0;menu();speak('guide','Пора немного отдохнуть! Посмотри в окошко, а потом поедем дальше.');$('rest').hidden=false}
    while(acc>=H1){acc-=H1;me.step(H1,inp);traffic.step(H1,me);actors.step(H1,me,traffic,kid);if(me.events.length||traffic.events.length||actors.events.length)events()}
    arms(dt);
    if(me.dead&&(deadT-=dt)<=0)recover();
    if(sayT>0&&(sayT-=dt)<=0)$('say').textContent='';
  }else if(!playing){traffic.step(dt,GHOST);A.siren(0,0)}
  if(playing)props(me.x,me.z);airliners(clock);chunks(cam.position.x,cam.position.z);
  if(playing){camera(dt);H.visible=H.visible&&!me.dead}else{H.visible=true;demo+=dt*0.05;const r=1150;cam.position.set(TWx+Math.cos(demo*0.5+2.6)*r,430+Math.sin(demo*0.8)*40,TWz+Math.sin(demo*0.5+2.6)*r);cam.up.set(0,1,0);cam.lookAt(TWx,120,TWz);cam.fov=60;cam.near=1;cam.updateProjectionMatrix();cam.updateMatrixWorld();props(cam.position.x,cam.position.z)}
  setI(wheelM,mx.makeRotationZ(clock*0.12).setPosition(LM.wheel.x,52,LM.wheel.z));hero(dt);trails(dt);effects(dt);drawTraffic();drawActors(dt);land.position.set(Math.round(cam.position.x/100)*100,0,Math.round(cam.position.z/100)*100);
  A.engine(me,dt,playing&&$('big').hidden&&!me.dead);
  if(comp)comp.render(dt);else R.render(scene,cam);
  overlay();if(playing){hud();if(++fr%3===0)minimap()}
}
const TWx=LM.square.x,TWz=LM.square.z,GHOST={mode:'jet',x:TWx,z:TWz,y:200,vx:0,vz:0,yaw:0};let playT=0,stuckT=0;
function loop(t){
  const raw=t-last;last=t;
  if(playing&&low<2&&raw<200){slow=raw>25?slow+1:Math.max(0,slow-0.6);if(slow>80){slow=0;low++;quality()}}
  tick(Math.min(0.05,raw/1000||0.016));if(!DEV)requestAnimationFrame(loop);
}

const VN={chase:'сзади',cab:'из кабины',top:'сверху'},VS=Object.keys(VN);if(!VN[view])view='chase';
function setView(v){view=v;$('viewb').textContent='Вид: '+VN[v];save('iskra-city-view',v);snap=true}setView(view);
function mute(){A.snd.muted=!A.snd.muted;$('mute').textContent='Звук: '+(A.snd.muted?'выкл':'вкл')}
function labels(){$('kid').textContent=kid?'Режим: малыш (спокойно и мягко)':'Режим: гонщик (быстро)';$('dayb').textContent=day?'Сейчас: день':'Сейчас: ночь';$('mode').textContent=acro?'Полёт: пилотаж (петли и бочки)':'Полёт: простой (сам выравнивает)';$('mode').hidden=kid;$('inv').hidden=kid;$('inv').textContent=invert?'Штурвал: ↓ поднимает нос':'Штурвал: ↑ поднимает нос';$('fire').firstChild.textContent=kid?'Салют':'Залп'}labels();
$('kid').addEventListener('click',()=>{kid=!kid;save('iskra-city-kid',kid?1:0);labels()});$('dayb').addEventListener('click',()=>{setDay(!day);labels()});
$('shape').innerHTML=M.SHAPES.map(([k,n])=>`<button type="button" data-k="${k}" aria-pressed="${k===shape}">${n}</button>`).join('');[...$('shape').children].forEach(b=>b.addEventListener('click',()=>{setShape(b.dataset.k);[...$('shape').children].forEach(e=>e.setAttribute('aria-pressed',e===b))}));
$('mode').addEventListener('click',()=>{acro=!acro;save('iskra-city-acro',acro?1:0);labels()});$('inv').addEventListener('click',()=>{invert=!invert;save('iskra-city-inv',invert?1:0);labels()});
$('pick').innerHTML=COLS.map((c,i)=>`<button type="button" style="background:${c[1]}" aria-label="${c[0]}" aria-pressed="${i===pick}">${c[0]}</button>`).join('');
[...$('pick').children].forEach((b,i)=>b.addEventListener('click',()=>{pick=i;save('iskra-city-col',i);[...$('pick').children].forEach((e,j)=>e.setAttribute('aria-pressed',j===i));H.userData.setColor(COLS[i][1])}));
let lock=null;async function awake(){try{if(navigator.wakeLock&&!lock){lock=await navigator.wakeLock.request('screen');lock.addEventListener('release',()=>{lock=null})}}catch(e){}}
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible'){if(playing)awake()}else{keys.clear();A.silence()}});
function go(){A.start(COLS[pick][2]);awake();playing=true;snap=true;$('menu').hidden=true;$('rest').hidden=true;$('play').hidden=false;$('go').textContent='Продолжить';resize();if(document.activeElement)document.activeElement.blur()}
function menu(){playing=false;keys.clear();Object.assign(tch,{x:0,y:0,gas:false,brake:false});A.silence();$('menu').hidden=false;$('play').hidden=true;hudOn=true;overlay();$('go').focus()}
$('go').addEventListener('click',go);$('menub').addEventListener('click',menu);$('mute').addEventListener('click',mute);
const nextView=()=>setView(VS[(VS.indexOf(view)+1)%3]);$('viewb').addEventListener('click',nextView);
const GAME=new Set(['Space','ArrowUp','ArrowDown','ArrowLeft','ArrowRight','KeyW','KeyA','KeyS','KeyD','ShiftLeft','ShiftRight','KeyX']);
addEventListener('keydown',e=>{
  if(e.key==='Meta'&&playing&&$('big').hidden){if(!e.repeat){metaT=performance.now();fire()}return}
  if(e.ctrlKey||e.altKey||e.metaKey&&!(playing&&GAME.has(e.code)))return;
  if(e.code==='KeyM'&&!e.repeat)mute();
  if(!playing){if(e.code==='Enter'&&(document.activeElement===document.body))go();return}
  if(e.code==='Escape'){if($('big').hidden)menu();else openMap(false);return}
  if(e.code==='KeyC'&&!e.repeat){openMap($('big').hidden);return}
  if(!$('big').hidden)return;
  if(GAME.has(e.code)){keys.add(e.code);e.preventDefault()}
  if(e.repeat)return;
  if(e.code==='KeyE')toggleFly();else if(e.code==='KeyF')fire();else if(e.code==='KeyV')nextView();else if(e.code==='KeyR'){deadT=0;recover()}
});
// macOS не присылает keyup клавиш, отпущенных при зажатом Command
let metaT=0;addEventListener('keyup',e=>{keys.delete(e.code);if(e.key==='Meta'&&performance.now()-metaT>450)keys.clear()});addEventListener('blur',()=>{keys.clear();tch.gas=tch.brake=false;tch.x=tch.y=0});
const hold=(id,k)=>{const b=$(id);b.addEventListener('pointerdown',e=>{e.preventDefault();tch[k]=true;try{b.setPointerCapture(e.pointerId)}catch(_){}});for(const v of['pointerup','pointercancel','lostpointercapture'])b.addEventListener(v,()=>{tch[k]=false})};hold('gas','gas');hold('brk','brake');
$('fly').addEventListener('pointerdown',e=>{e.preventDefault();toggleFly()});$('fire').addEventListener('pointerdown',e=>{e.preventDefault();fire()});
{const s=$('stick'),mv=e=>{const r=s.getBoundingClientRect(),w=r.width*0.36;let x=(e.clientX-r.left-r.width/2)/w,y=-(e.clientY-r.top-r.height/2)/w;const l=Math.hypot(x,y);if(l>1){x/=l;y/=l}const c=v=>Math.abs(v)<0.12?0:Math.sign(v)*((Math.abs(v)-0.12)/0.88)**1.25;tch.x=c(x);tch.y=c(y)};
 s.addEventListener('pointerdown',e=>{e.preventDefault();tch.on=true;try{s.setPointerCapture(e.pointerId)}catch(_){}mv(e)});s.addEventListener('pointermove',e=>{if(tch.on)mv(e)});for(const v of['pointerup','pointercancel','lostpointercapture'])s.addEventListener(v,()=>{tch.on=false;tch.x=tch.y=0})}
document.addEventListener('contextmenu',e=>{if(playing)e.preventDefault()});document.addEventListener('gesturestart',e=>e.preventDefault());

setDay(day);resize();$('go').disabled=false;$('go').textContent='Поехали!';
if(DEV)window.DEV={tick,shot(...a){cam.position.set(a[0],a[1],a[2]);cam.up.set(0,1,0);cam.lookAt(a[3],a[4],a[5]);cam.fov=a[6]||45;cam.near=0.3;cam.updateProjectionMatrix();cam.updateMatrixWorld();H.visible=true;drawTraffic();drawActors(0);chunks(cam.position.x,cam.position.z);if(comp)comp.render(0.01);else R.render(scene,cam)},get me(){return me},traffic,keys,go,menu,setView,fire,toggleFly,MIS,R,cam,get low(){return low},set low(v){low=v;quality()},set acro(v){acro=v},PT,get reload(){return reload},snapCam(){snap=true},boom,HI,LO,actors,W,jump,setDay,setShape,H:()=>H,set kid(v){kid=v;labels()},get kid(){return kid},speak,scene,T};
requestAnimationFrame(loop);
