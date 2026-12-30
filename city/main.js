import * as T from './three.min.js';
import * as W from './world.js';
import * as S from './shaders.js';
import * as M from './models.js';
import * as A from './audio.js';
import {Vehicle,CAR,JET} from './physics.js';
import {Traffic,COLORS,V as FLOW,green} from './traffic.js';

const {P,N,SIZE,LAND,RUNWAY,RAMP,hash,place,yawOf}=W;
const $=i=>document.getElementById(i),DEV=location.hash==='#dev';
const COLS=[['Искра','#e8292e',0],['Волна','#22b8e6',1],['Лайм','#9bd630',2],['Фламинго','#ff5fa8',0],['Солнце','#ffc21a',1],['Мята','#2ed3a0',2],['Апельсин','#ff7a1a',0],['Слива','#8e5bd8',1],['Небо','#2f6fe4',2],['Снежок','#f2f4f8',0],['Ночь','#3a4056',1],['Золото','#e0b23a',2]];
const load=(k,d)=>{try{return localStorage.getItem(k)??d}catch(e){return d}},save=(k,v)=>{try{localStorage.setItem(k,v)}catch(e){}};
let pick=+load('iskra-city-col',load('iskra-race-car','0'));if(!(pick>=0&&pick<COLS.length))pick=0;
let acro=load('iskra-city-acro','0')==='1',invert=load('iskra-city-inv','0')==='1',view=load('iskra-city-view','chase'),playing=false,clock=0;

let R;
try{R=new T.WebGLRenderer({canvas:$('c'),antialias:false,powerPreference:'high-performance'})}
catch(e){$('menu').querySelector('.top p').textContent='Этот браузер не поддерживает 3D-графику (WebGL). Открой страницу в свежем Chrome или Safari.';$('go').disabled=true;throw e}
R.toneMapping=T.ACESFilmicToneMapping;R.toneMappingExposure=1.12;R.autoClear=true;
const scene=new T.Scene(),cam=new T.PerspectiveCamera(66,1,0.4,9000);
const U={uT:{value:0},uG:{value:new T.Vector2()}};
const mat=(s,o={},u={})=>new T.ShaderMaterial({vertexShader:s.vs,fragmentShader:s.fs,uniforms:{...U,...u},...o});
const mesh=(g,m,p=scene)=>{const o=new T.Mesh(g,m);o.frustumCulled=false;p.add(o);return o};

const skyM=mesh(new T.SphereGeometry(1,32,20),mat(S.sky,{side:T.BackSide,depthWrite:false}));skyM.renderOrder=-10;
{const e=new T.Scene();e.add(new T.Mesh(new T.SphereGeometry(50,32,20),mat({vs:'varying vec3 vD;void main(){vD=position;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}',fs:S.sky.fs},{side:T.BackSide})));
 const b=(c,x,y,z,w,h)=>{const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({color:new T.Color(c).multiplyScalar(5),side:T.DoubleSide}));m.position.set(x,y,z);m.lookAt(0,0,0);e.add(m)};b('#ff5fb0',-20,7,4,3,16);b('#38d8ff',20,8,-3,3,16);b('#fff0dc',0,22,6,14,4);b('#ffb060',4,3,24,10,1.6);b('#6a7cff',-6,4,-24,14,2);
 const g=new T.PMREMGenerator(R);scene.environment=g.fromScene(e,0.02).texture;scene.environmentIntensity=1.0}
scene.add(new T.HemisphereLight('#8a78c8','#2a1a34',1.5));const moon=new T.DirectionalLight('#ffdfe8',2.1);moon.position.set(0.45,0.5,-0.7);scene.add(moon);

const land=mesh(new T.PlaneGeometry(1,1).rotateX(-Math.PI/2),mat(S.ground));land.scale.set(16000,1,16000);
const mx=new T.Matrix4(),q0=new T.Quaternion(),v0=new T.Vector3(),v1=new T.Vector3(),UP=new T.Vector3(0,1,0),cl=new T.Color();
{
  const n=W.boxes.length,g=new T.BoxGeometry(1,1,1).translate(0,0.5,0),a=new Float32Array(n*4),m=new T.InstancedMesh(g,mat(S.building),n);m.frustumCulled=false;
  W.boxes.forEach((b,i)=>{m.setMatrixAt(i,mx.compose(v0.set((b.x0+b.x1)/2,b.y0,(b.z0+b.z1)/2),q0.identity(),v1.set(b.x1-b.x0,b.y1-b.y0,b.z1-b.z0)));a.set([b.seed,b.kind,hash(Math.round(b.x0),Math.round(b.z0),3),b.y0],i*4)});
  g.setAttribute('aB',new T.InstancedBufferAttribute(a,4));scene.add(m);
}
const hexes=['#ff2e88','#12c8ff','#ff8a1e','#8a4dff','#20ff9a'];
{
  const c=document.createElement('canvas');c.width=512;c.height=512;const g=c.getContext('2d');g.fillStyle='#000';g.fillRect(0,0,512,512);
  const draw=()=>{g.fillStyle='#000';g.fillRect(0,0,512,512);W.BOARDS.forEach((t,i)=>{const y=i*64;g.strokeStyle='#0f0';g.lineWidth=4;g.strokeRect(8,y+7,496,50);g.fillStyle='#f00';g.font="38px 'Russo One',sans-serif";g.textAlign='center';g.textBaseline='middle';g.fillText(t,256,y+34)})};draw();
  const tx=new T.CanvasTexture(c);if(document.fonts)document.fonts.load("38px 'Russo One'",'Я').then(()=>{draw();tx.needsUpdate=true}).catch(()=>{});
  const L=[];for(const b of W.boxes){if(b.kind||b.y0>0||b.y1<14)continue;const h=hash(Math.round(b.x0),Math.round(b.z1),21);if(h>0.42)continue;const s=Math.floor(h*9.5)%4,w=Math.min(14,(s<2?b.z1-b.z0:b.x1-b.x0)*0.7),cx=(b.x0+b.x1)/2,cz=(b.z0+b.z1)/2;
    L.push({x:s===0?b.x1+0.35:s===1?b.x0-0.35:cx,z:s===2?b.z1+0.35:s===3?b.z0-0.35:cz,y:6.5+hash(Math.round(b.z0),2)*Math.min(14,b.y1-13),r:[Math.PI/2,-Math.PI/2,0,Math.PI][s],w,k:Math.floor(h*4000)%8,c:hexes[Math.floor(h*7000)%5]})}
  const pg=new T.PlaneGeometry(1,1),a=new Float32Array(L.length*4),m=new T.InstancedMesh(pg,mat(S.sign,{side:T.DoubleSide},{uM:{value:tx}}),L.length);m.frustumCulled=false;
  L.forEach((s,i)=>{m.setMatrixAt(i,mx.compose(v0.set(s.x,s.y,s.z),q0.setFromAxisAngle(UP,s.r),v1.set(s.w,s.w/7.2,1)));cl.set(s.c);a.set([cl.r,cl.g,cl.b,7-s.k],i*4)});pg.setAttribute('aS',new T.InstancedBufferAttribute(a,4));scene.add(m);
}

class Batch{
  constructor(g,m,max,color=false,dyn=false){this.g=g;this.max=max;this.x=new T.InstancedBufferAttribute(new Float32Array(max),1);g.setAttribute('aX',this.x);this.m=new T.InstancedMesh(g,m,max);this.m.frustumCulled=false;if(color){this.m.instanceColor=new T.InstancedBufferAttribute(new Float32Array(max*3).fill(1),3)}if(dyn)this.m.instanceMatrix.setUsage(T.DynamicDrawUsage);scene.add(this.m);this.n=0}
  begin(){this.n=0}
  put(x,y,z,yaw,s=1,c=null,ax=0,sx=0){if(this.n>=this.max)return;const i=this.n++,e=this.m.instanceMatrix.array,o=i*16,a=Math.cos(yaw)*s,b=Math.sin(yaw)*s;e[o]=a;e[o+1]=0;e[o+2]=-b;e[o+3]=0;e[o+4]=0;e[o+5]=s;e[o+6]=0;e[o+7]=0;e[o+8]=b;e[o+9]=0;e[o+10]=a;e[o+11]=0;e[o+12]=x;e[o+13]=y;e[o+14]=z;e[o+15]=1;this.tint(i,c);this.x.array[i]=ax}
  putM(m,c=null,ax=0){if(this.n>=this.max)return;const i=this.n++;this.m.instanceMatrix.array.set(m.elements,i*16);this.tint(i,c);this.x.array[i]=ax}
  tint(i,c){if(c&&this.m.instanceColor){this.m.instanceColor.array[i*3]=c.r;this.m.instanceColor.array[i*3+1]=c.g;this.m.instanceColor.array[i*3+2]=c.b}}
  end(){this.m.count=this.n;this.m.visible=this.n>0;const f=(a,k)=>{a.clearUpdateRanges();a.addUpdateRange(0,this.n*k);a.needsUpdate=true};f(this.m.instanceMatrix,16);f(this.x,1);if(this.m.instanceColor)f(this.m.instanceColor,3)}
}
const propM=mat(S.prop),TC=COLORS.map(c=>new T.Color(c));
const lamps=new Batch(M.lamp(),propM,1900),trees=new Batch(M.tree(),propM,2600),sigs=new Batch(M.signal(),propM,900),ramps=new Batch(M.ramp(RAMP.len,RAMP.h,RAMP.hw),propM,520),fans=new Batch(M.fan(),mat(S.prop,{defines:{HOP:1}}),900,true);
const pads=new Batch(new T.PlaneGeometry(RAMP.hw*2,W.PAD.len).rotateX(-Math.PI/2).rotateY(Math.PI).translate(0,0.03,W.PAD.len/2),mat(S.pad),720);
const cars=new Batch(M.sedan(),propM,1500,true,true),buses=new Batch(M.bus(),propM,260,true,true);
const pools=new Batch(new T.PlaneGeometry(5,18).rotateX(-Math.PI/2).rotateY(Math.PI).translate(0,0.05,3),mat(S.glowQ,{blending:T.AdditiveBlending,depthWrite:false,transparent:true}),420,false,true);
{const L=[];for(const b of [...Array(N*N).keys()].map(i=>W.block(i%N,Math.floor(i/N))))if(b.park)L.push(b);
 const g=new T.BoxGeometry(102,0.12,102),m=new T.InstancedMesh(M.part(g,'#12382f'),propM,L.length);m.geometry.setAttribute('aX',new T.InstancedBufferAttribute(new Float32Array(L.length),1));m.frustumCulled=false;L.forEach((b,i)=>m.setMatrixAt(i,mx.makeTranslation(b.cx,0.02,b.cz)));scene.add(m);
 const w=new T.InstancedMesh(new T.CylinderGeometry(19,19,0.1,40),new T.MeshStandardMaterial({color:'#0a2038',metalness:0.9,roughness:0.08}),L.length);w.frustumCulled=false;L.forEach((b,i)=>w.setMatrixAt(i,mx.makeTranslation(b.cx+12,0.06,b.cz-8)));scene.add(w)}

let cell='';
function props(x,z){
  const cx=Math.round(x/P),cz=Math.round(z/P),id=cx+','+cz;if(id===cell)return;cell=id;const K=6;
  for(const b of[lamps,trees,sigs,ramps,pads,fans])b.begin();
  for(let axis=0;axis<2;axis++){
    const ca=axis?cz:cx,cb=axis?cx:cz;
    for(let i=Math.max(0,cb-K);i<=Math.min(N,cb+K);i++)for(let k=Math.max(0,ca-K);k<Math.min(N,ca+K);k++){
      const g=W.seg(axis,i,k),far=Math.max(Math.abs(i-cb),Math.abs(k+0.5-ca));
      for(const d of[1,-1]){
        const yaw=yawOf(axis,d),at=(t,off)=>place(axis,i,d>0?k*P+t:(k+1)*P-t,d,off);
        for(const t of[35,70,105]){const q=at(t,14.6);lamps.put(q[0],0,q[1],yaw+Math.PI/2)}
        if(far<4.6)for(const t of[27,52,88,113]){const q=at(t,15.7);trees.put(q[0],0,q[1],t+i,0.8+hash(i,k,t,d)*0.5)}
        const r=g.ramp[d];
        if(r!==null){const q=at(r,RAMP.lat);ramps.put(q[0],0,q[1],yaw);if(far<3.6)for(let f=0;f<4;f++){const h=hash(axis*50+i,k,f,d);if(h<0.3)continue;const p=at(r-9+f*5.5+h*2,14.9+h*1.2);fans.put(p[0],0,p[1],yaw+Math.PI/2+h-0.5,0.95+h*0.35,TC[Math.floor(h*991)%12],h)}}
        {const q=at(g.pad[d],RAMP.lat);pads.put(q[0],0,q[1],yaw)}
        {const q=at(P+16.2,15.2);sigs.put(q[0],0,q[1],yaw+Math.PI,1,null,axis)}
      }
    }
  }
  for(let bz=cz-5;bz<cz+5;bz++)for(let bx=cx-5;bx<cx+5;bx++){const b=W.block(bx,bz);if(b&&b.park)for(let t=0;t<26;t++){const h=hash(bx,bz,t,5),g=hash(bx,bz,t,6),x=b.cx-46+h*92,z=b.cz-46+g*92;if(Math.hypot(x-b.cx-12,z-b.cz+8)<22)continue;trees.put(x,0,z,t,1+h*0.8)}}
  for(const b of[lamps,trees,sigs,ramps,pads,fans])b.end();
}

const linerG=M.liner(),liners=new Batch(linerG,propM,8,true,true),LC=['#e8292e','#1f9e8f','#ff7a1a','#8e5bd8','#2f6fe4'].map(c=>new T.Color(c));
const e0=[0,0,0],B=(f,u,p,s=1)=>{const x=[u[1]*f[2]-u[2]*f[1],u[2]*f[0]-u[0]*f[2],u[0]*f[1]-u[1]*f[0]];return mx.set(x[0]*s,u[0]*s,f[0]*s,p[0],x[1]*s,u[1]*s,f[1]*s,p[1],x[2]*s,u[2]*s,f[2]*s,p[2],0,0,0,1)};
function airliners(t){
  liners.begin();
  for(let i=0;i<4;i++){const r=1250+i*380,w=(i&1?-1:1)*78/r,a=t*w+i*1.9,c=Math.cos(a),s=Math.sin(a),d=Math.sign(w),f=[-s*d,0,c*d],b=0.16*d,u=[-c*Math.sin(b)*1,Math.cos(b),-s*Math.sin(b)];const l=Math.hypot(...u);liners.putM(B(f,u.map(v=>v/l),[SIZE/2+c*r,430+i*75,SIZE/2+s*r],1.7),LC[i])}
  for(let i=0;i<3;i++)liners.put(SIZE/2-330+i*75,3.6,SIZE+238,Math.PI,1,LC[i+2]);
  liners.put(SIZE/2+300,3.6,SIZE+236,Math.PI*0.9,1,LC[0]);liners.end();
}

const start=()=>{const q=place(1,12,17*P+30,-1,4.8);return new Vehicle(q[0],q[1],Math.PI)};
let me=start(),traffic=new Traffic();
const H=M.hero(COLS[pick][1]);scene.add(H);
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
function boom(x,y,z,k=1,hitCars=true){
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
  const d=me.d,L=[];let gx=me.x+d[0]*200,gz=me.z+d[2]*200;
  traffic.each(gx,gz,230,(axis,i,dir,l,s,h,key)=>{if(traffic.loose.has(key)||MIS.some(m=>m.on&&m.key===key))return;const q=place(axis,i,s,dir,(l+0.5)*W.LANE),x=q[0]-me.x,y=0.8-me.y,z=q[1]-me.z,r=Math.hypot(x,y,z),c=(x*d[0]+y*d[1]+z*d[2])/r;if(r<70||r>460||c<0.86)return;L.push({key,axis,i,dir,l,s,t:traffic.t,score:(1-c)*900+r*0.35+Math.random()*30})});
  return L.sort((a,b)=>a.score-b.score);
}
function clearShot(t){const x=t.x,z=t.z;for(let k=1;k<12;k++){const f=k/12,px=me.x+(x-me.x)*f,py=me.y+(1-me.y)*f,pz=me.z+(z-me.z)*f;let b=false;W.near(px,pz,0,q=>{if(py<q.y1&&py>q.y0)b=true});if(b)return false}return true}
function fire(){
  if(!playing||me.dead)return;if(me.mode!=='jet'){say('Сначала взлети!');return}
  if(!armed()||volley||reload<RELOAD)return;volley=VOLLEY;fireT=0;reload=0;say('Залп!');
}
const aim=t=>{const s=t.s+t.dir*FLOW*(traffic.t-t.t),q=place(t.axis,t.i,s,t.dir,(t.l+0.5)*W.LANE);return{x:q[0],y:0.8,z:q[1]}};
function arms(dt){
  if(!armed())volley=0;if(!volley)reload=Math.min(RELOAD,reload+dt);
  if(volley&&(fireT-=dt)<=0){
    const L=targets(),t=L.find(q=>clearShot(aim(q))),o=MIS.find(m=>!m.on),s=shot++&1?1:-1,x=me.axes(),r=[x.f[1]*x.u[2]-x.f[2]*x.u[1],x.f[2]*x.u[0]-x.f[0]*x.u[2],x.f[0]*x.u[1]-x.f[1]*x.u[0]];
    if(o){const v=me.speed+40;Object.assign(o,{on:true,age:0,t:t||null,key:t?t.key:-1,x:me.x+r[0]*s*2.4+x.u[0]*0.6,y:me.y+r[1]*s*2.4+x.u[1]*0.6,z:me.z+r[2]*s*2.4+x.u[2]*0.6,d:x.f.map((c,i)=>c+r[i]*s*0.1-x.u[i]*0.03),v});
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

const inp={x:0,y:0,gas:false,brake:false},keys=new Set(),tch={x:0,y:0,gas:false,brake:false};
const K=(...a)=>a.some(k=>keys.has(k));
function input(){
  const jet=me.mode==='jet'||(me.want&&me.wing>0.5),x=(K('ArrowRight','KeyD')?1:0)-(K('ArrowLeft','KeyA')?1:0),y=(K('ArrowUp','KeyW')?1:0)-(K('ArrowDown','KeyS')?1:0);
  inp.x=Math.max(-1,Math.min(1,x+tch.x));const br=K('ShiftLeft','ShiftRight','KeyX')||tch.brake,gs=K('Space')||tch.gas;
  if(jet){inp.y=Math.max(-1,Math.min(1,y+tch.y))*(invert?-1:1);inp.gas=gs;inp.brake=br}
  else{inp.y=0;inp.gas=gs||y>0;inp.brake=br||y<0}
  me.braking=inp.brake;
}
let sayT=0;function say(t,d=1.1){$('say').textContent=t;sayT=d}
function toggleFly(){if(!playing||me.dead)return;me.toggle()}
function recover(){const p=W.respawn(me.x,me.z);me.reset(p.x,p.z,p.yaw);me.events.length=0;snap=true;say('Снова в пути')}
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
    else if(e.t==='explode'){boom(e.x,e.y,e.z,1.5);say('Авария!',1.3);deadT=1.7}
    else if(e.t==='splash'){say('Плюх!',1.3);deadT=1.4;A.burst(900,200,0.8,0.3,'lowpass');for(let i=0;i<40;i++){const a=Math.random()*6.28,s=Math.random()*7;puff(e.x,0.2,e.z,Math.cos(a)*s,6+Math.random()*12,Math.sin(a)*s,1.2,0.5,1.4,[0.35,0.5,0.7],[0.08,0.14,0.2],0.3,0.6,-14)}}
  }
  for(const e of traffic.events.splice(0)){const d=Math.hypot(e.x-me.x,e.z-me.z);if(e.t==='honk')A.honk(Math.max(0.15,1-d/60));else{say('Бам!',0.6);A.beep(80,0.16,'triangle',0.16);A.burst(1500,150,0.3,0.22,'lowpass');quake=Math.max(quake,Math.min(0.5,e.v/50));for(let i=0;i<16;i++)puff(e.x,e.y,e.z,RND()*9,2+Math.random()*7,RND()*9,0.6,0.18,0.06,[8,6,2],[6,1.4,0.3],0,1,-16)}}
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
    ct.set(e[0]+cd.x*(8+cj*26),e[1]+cd.y*(8+cj*26)+(1-cj)*0.3,e[2]+cd.z*(8+cj*26));cam.near=0.4;
  }
  fov+=(F-fov)*ease(4);
  const s=quake*quake*(top?1.4:0.5)+me.stall*0.10;if(s>0.001)cp.add(v0.set(RND()*s,RND()*s,RND()*s));
  cam.position.copy(cp);cam.up.copy(cu);cam.lookAt(ct);const asp=cam.aspect;cam.fov=asp<1?Math.min(88,fov*(1.32-0.32*asp)):fov;cam.updateProjectionMatrix();cam.updateMatrixWorld();snap=false;
}
let camL=8;

const pose={},fw=new T.Vector3();
function drawTraffic(){
  cars.begin();buses.begin();pools.begin();cam.getWorldDirection(fw);
  const cx=cam.position.x,cz=cam.position.z,cy=cam.position.y,Rr=720,loose=traffic.loose;
  traffic.each(cx,cz,Rr,(axis,i,dir,l,s,h,key)=>{
    if(loose.size&&loose.has(key))return;const c=traffic.pose(axis,i,dir,l,s,h,key,pose),dx=c.x-cx,dz=c.z-cz,al=dx*fw.x-cy*fw.y+dz*fw.z,d=Math.hypot(dx,cy,dz);if(d>25&&al<d*0.35)return;
    const k=c.scale*Math.min(1,(Rr-Math.hypot(dx,dz))/70);if(k<=0.02)return;const Bt=c.big?buses:cars;
    if(c.pitch){const sp=Math.sin(c.pitch),cq=Math.cos(c.pitch),sy=Math.sin(c.yaw),cw=Math.cos(c.yaw);Bt.putM(B([sy*cq,sp,cw*cq],[-sy*sp,cq,-cw*sp],[c.x,c.y,c.z],k),TC[c.color])}else Bt.put(c.x,c.y,c.z,c.yaw,k,TC[c.color]);
    if(d<240)pools.put(c.x,0,c.z,c.yaw,k);
  });
  for(const c of loose.values()){q0.setFromAxisAngle(UP,c.yaw).multiply(q1.setFromAxisAngle(v0.set(1,0,0),c.pitch)).multiply(q1.setFromAxisAngle(v0.set(0,0,1),c.roll));const s=Math.min(1,(7-c.life)*2);v1.set(0,-0.6,0).applyQuaternion(q0);(c.big?buses:cars).putM(mx.compose(v0.set(c.x+v1.x,c.y+0.6+v1.y,c.z+v1.z),q0,v1.set(s,s,s)),TC[c.color])}
  cars.end();buses.end();pools.end();
}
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
  beam.visible=!me.dead&&w<0.4&&h<2&&view!=='cab';beam.position.set(me.x,g+0.07,me.z);beam.rotation.y=me.yaw;beam.scale.set(1.25,1,1.35);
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
const MC=document.createElement('canvas'),MS=900,MM=460,ext=SIZE+MM*2,m2=v=>(v+MM)/ext*MS;MC.width=MC.height=MS;
{const g=MC.getContext('2d'),k=MS/ext;g.fillStyle='#07182c';g.fillRect(0,0,MS,MS);g.fillStyle='#142433';g.fillRect(m2(LAND.x0),m2(LAND.z0),(LAND.x1-LAND.x0)*k,(LAND.z1-LAND.z0)*k);
 for(let z=0;z<N;z++)for(let x=0;x<N;x++){const b=W.block(x,z);let h=0;for(const q of b.list)h=Math.max(h,q.y1);g.fillStyle=b.park?'#1f7a55':b.tower?'#ffd23f':`hsl(${262+Math.min(60,h*0.35)} 55% ${22+Math.min(38,h*0.2)}%)`;g.fillRect(m2(x*P+18),m2(z*P+18),(P-36)*k,(P-36)*k)}
 g.fillStyle='#8d97ad';g.fillRect(m2(RUNWAY.x0),m2(RUNWAY.z-24),(RUNWAY.x1-RUNWAY.x0)*k,48*k);g.fillStyle='#fff';g.fillRect(m2(RUNWAY.x0+60),m2(RUNWAY.z)-0.5,(RUNWAY.x1-RUNWAY.x0-120)*k,1);g.fillStyle='#12c8ff';g.fillRect(m2(W.AIRPORT.x-90),m2(W.AIRPORT.z-14),180*k,28*k)}
const mc=$('map'),mg=mc.getContext('2d'),bigC=$('big').querySelector('canvas'),bg=bigC.getContext('2d');
function arrow(g,x,y,r){g.save();g.translate(x,y);g.rotate(Math.PI-me.yaw);g.beginPath();g.moveTo(0,-r);g.lineTo(r*0.72,r*0.8);g.lineTo(0,r*0.4);g.lineTo(-r*0.72,r*0.8);g.closePath();g.fillStyle=COLS[pick][1];g.strokeStyle='#fff';g.lineWidth=r*0.24;g.stroke();g.fill();g.restore()}
function minimap(){const w=mc.width,span=me.mode==='jet'?1500:900,k=MS/ext*span;mg.fillStyle='#07182c';mg.fillRect(0,0,w,w);mg.imageSmoothingEnabled=true;mg.drawImage(MC,m2(me.x)-k/2,m2(me.z)-k/2,k,k,0,0,w,w);arrow(mg,w/2,w/2,w*0.062)}
const BS=SIZE+470,BX=-235,BZ=-125;
function bigmap(){const w=bigC.width,q=MS/ext*BS;bg.imageSmoothingEnabled=true;bg.drawImage(MC,m2(BX),m2(BZ),q,q,0,0,w,w);const X=x=>(x-BX)/BS*w,Z=z=>(z-BZ)/BS*w;bg.font=`600 ${Math.max(Math.round(w*0.024),Math.round(w/bigC.clientWidth*11))}px Rubik,sans-serif`;bg.textBaseline='middle';bg.fillStyle='#fff';const L=(t,x,z,al)=>{bg.textAlign=al;bg.strokeStyle='#07101f';bg.lineWidth=w*0.008;bg.strokeText(t,X(x),Z(z));bg.fillText(t,X(x),Z(z))};L('Аэродром',W.AIRPORT.x-140,W.AIRPORT.z+12,'right');L('Телебашня',W.TOWER.x-70,W.TOWER.z,'right');L('Парк',17*P+30,9*P,'left');arrow(bg,X(me.x),Z(me.z),w*0.02)}
function openMap(o){$('big').hidden=!o;if(o){const s=Math.floor(Math.min(innerWidth-28,innerHeight-120,760)),r=Math.min(2,devicePixelRatio||1);bigC.style.width=bigC.style.height=s+'px';bigC.width=bigC.height=s*r;bigmap();keys.clear()}}
bigC.addEventListener('pointerdown',e=>{const r=bigC.getBoundingClientRect(),x=(e.clientX-r.left)/r.width*BS+BX,z=(e.clientY-r.top)/r.height*BS+BZ;
  if(x>RUNWAY.x0-60&&x<RUNWAY.x1+60&&z>SIZE+90&&z<LAND.z1){me.reset(RUNWAY.x0+60,RUNWAY.z,Math.PI/2)}else{const p=W.respawn(x,z);me.reset(p.x,p.z,p.yaw)}me.events.length=0;deadT=0;snap=true;openMap(false)});
$('bigx').addEventListener('click',()=>openMap(false));mc.addEventListener('click',()=>openMap(true));mc.addEventListener('keydown',e=>{if(e.code==='Enter')openMap(true)});

let txt={};const set=(id,k,v)=>{if(txt[id+k]===v)return;txt[id+k]=v;const e=$(id);if(k==='t')e.querySelector('b').textContent=v;else if(k==='h')e.hidden=v;else if(k==='T')e.firstChild.textContent=v;else if(k==='p')e.style.setProperty('--p',v);else e.classList.toggle(k,v)};
function hud(){
  const jet=me.mode==='jet';set('spd','t',Math.round(me.speed*3.6)+' км/ч');set('alt','h',!jet);if(jet)set('alt','t',Math.max(0,Math.round(me.y))+' м');
  set('fly','T',me.want||jet?'Посадка':'Взлёт');set('fly','on',!!(me.want||jet));set('gas','on',inp.gas);set('gas','nitro',me.nitro&&inp.gas);set('brk','on',inp.brake);
  set('fire','h',!jet);const p=armed()?Math.round(reload/RELOAD*50)*2:0;set('fire','p',p);set('fire','ready',p>=100);
  if(tch.on||matchTouch){const i=$('stick').firstElementChild,w=$('stick').clientWidth*0.32;i.style.transform=`translate(${(tch.x||inp.x)*w}px,${-(tch.y||0)*w}px)`}
}
const matchTouch=true;

let comp=null,bloom=null;
function quality(){
  dpr=Math.min(low>1?1:low?1.25:1.75,devicePixelRatio||1);R.setPixelRatio(dpr);R.setSize(Wd,Ht,false);
  if(comp){comp.dispose();comp=null}
  if(low<2){const rt=new T.WebGLRenderTarget(Wd*dpr,Ht*dpr,{type:T.HalfFloatType,samples:low?0:4});comp=new T.EffectComposer(R,rt);comp.setPixelRatio(dpr);comp.setSize(Wd,Ht);comp.addPass(new T.RenderPass(scene,cam));bloom=new T.UnrealBloomPass(new T.Vector2(Wd/2,Ht/2),0.42,0.6,0.86);comp.addPass(bloom);comp.addPass(new T.OutputPass())}
}
function resize(){Wd=innerWidth;Ht=innerHeight;const s=Math.min(2,devicePixelRatio||1);oc.width=Wd*s;oc.height=Ht*s;const m=$('map').clientWidth||150;mc.width=mc.height=m*s;cam.aspect=Wd/Ht;quality();if(!$('big').hidden)openMap(true)}
addEventListener('resize',resize);addEventListener('orientationchange',()=>setTimeout(resize,250));

const H1=1/120;let acc=0,last=0,slow=0,fr=0,demo=0;
function tick(dt){
  clock+=dt;U.uT.value=traffic.t;U.uG.value.set(green(0,traffic.t)?1:0,green(1,traffic.t)?1:0);
  if(playing&&$('big').hidden){
    input();me.acro=acro;acc+=dt;
    while(acc>=H1){acc-=H1;me.step(H1,inp);traffic.step(H1,me);if(me.events.length||traffic.events.length)events()}
    arms(dt);
    if(me.dead&&(deadT-=dt)<=0)recover();
    if(sayT>0&&(sayT-=dt)<=0)$('say').textContent='';
  }else if(!playing)traffic.t+=dt;
  props(me.x,me.z);airliners(clock);
  if(playing){camera(dt);H.visible=H.visible&&!me.dead}else{demo+=dt*0.05;const r=430;cam.position.set(TWx+Math.cos(demo)*r,150+Math.sin(demo*1.7)*30,TWz+Math.sin(demo)*r);cam.up.set(0,1,0);cam.lookAt(TWx,90,TWz);cam.fov=60;cam.near=1;cam.updateProjectionMatrix();cam.updateMatrixWorld();props(cam.position.x,cam.position.z)}
  hero(dt);trails(dt);effects(dt);drawTraffic();land.position.set(Math.round(cam.position.x/100)*100,0,Math.round(cam.position.z/100)*100);
  A.engine(me,dt,playing&&$('big').hidden&&!me.dead);
  if(comp)comp.render(dt);else R.render(scene,cam);
  overlay();if(playing){hud();if(++fr%3===0)minimap()}
}
const TWx=W.TOWER.x,TWz=W.TOWER.z+200;
function loop(t){
  const raw=t-last;last=t;
  if(playing&&low<2&&raw<200){slow=raw>25?slow+1:Math.max(0,slow-0.6);if(slow>80){slow=0;low++;quality()}}
  tick(Math.min(0.05,raw/1000||0.016));if(!DEV)requestAnimationFrame(loop);
}

const VN={chase:'сзади',cab:'из кабины',top:'сверху'},VS=Object.keys(VN);if(!VN[view])view='chase';
function setView(v){view=v;$('viewb').textContent='Вид: '+VN[v];save('iskra-city-view',v);snap=true}setView(view);
function mute(){A.snd.muted=!A.snd.muted;$('mute').textContent='Звук: '+(A.snd.muted?'выкл':'вкл')}
function labels(){$('mode').textContent=acro?'Полёт: пилотаж (петли и бочки)':'Полёт: простой (сам выравнивает)';$('inv').textContent=invert?'Штурвал: ↓ поднимает нос':'Штурвал: ↑ поднимает нос'}labels();
$('mode').addEventListener('click',()=>{acro=!acro;save('iskra-city-acro',acro?1:0);labels()});$('inv').addEventListener('click',()=>{invert=!invert;save('iskra-city-inv',invert?1:0);labels()});
$('pick').innerHTML=COLS.map((c,i)=>`<button type="button" style="background:${c[1]}" aria-label="${c[0]}" aria-pressed="${i===pick}">${c[0]}</button>`).join('');
[...$('pick').children].forEach((b,i)=>b.addEventListener('click',()=>{pick=i;save('iskra-city-col',i);[...$('pick').children].forEach((e,j)=>e.setAttribute('aria-pressed',j===i));H.userData.setColor(COLS[i][1])}));
let lock=null;async function awake(){try{if(navigator.wakeLock&&!lock){lock=await navigator.wakeLock.request('screen');lock.addEventListener('release',()=>{lock=null})}}catch(e){}}
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible'){if(playing)awake()}else{keys.clear();A.silence()}});
function go(){A.start(COLS[pick][2]);awake();playing=true;snap=true;$('menu').hidden=true;$('play').hidden=false;$('go').textContent='Продолжить';resize();if(document.activeElement)document.activeElement.blur()}
function menu(){playing=false;keys.clear();Object.assign(tch,{x:0,y:0,gas:false,brake:false});A.silence();$('menu').hidden=false;$('play').hidden=true;hudOn=true;overlay();$('go').focus()}
$('go').addEventListener('click',go);$('menub').addEventListener('click',menu);$('mute').addEventListener('click',mute);
const nextView=()=>setView(VS[(VS.indexOf(view)+1)%3]);$('viewb').addEventListener('click',nextView);
const GAME=new Set(['Space','ArrowUp','ArrowDown','ArrowLeft','ArrowRight','KeyW','KeyA','KeyS','KeyD','ShiftLeft','ShiftRight','KeyX']);
addEventListener('keydown',e=>{
  if(e.metaKey||e.ctrlKey||e.altKey)return;
  if(e.code==='KeyM'&&!e.repeat)mute();
  if(!playing){if(e.code==='Enter'&&(document.activeElement===document.body))go();return}
  if(e.code==='Escape'){if($('big').hidden)menu();else openMap(false);return}
  if(e.code==='KeyC'&&!e.repeat){openMap($('big').hidden);return}
  if(!$('big').hidden)return;
  if(GAME.has(e.code)){keys.add(e.code);e.preventDefault()}
  if(e.repeat)return;
  if(e.code==='KeyE')toggleFly();else if(e.code==='KeyF')fire();else if(e.code==='KeyV')nextView();else if(e.code==='KeyR'){deadT=0;recover()}
});
addEventListener('keyup',e=>keys.delete(e.code));addEventListener('blur',()=>{keys.clear();tch.gas=tch.brake=false;tch.x=tch.y=0});
const hold=(id,k)=>{const b=$(id);b.addEventListener('pointerdown',e=>{e.preventDefault();tch[k]=true;try{b.setPointerCapture(e.pointerId)}catch(_){}});for(const v of['pointerup','pointercancel','lostpointercapture'])b.addEventListener(v,()=>{tch[k]=false})};hold('gas','gas');hold('brk','brake');
$('fly').addEventListener('pointerdown',e=>{e.preventDefault();toggleFly()});$('fire').addEventListener('pointerdown',e=>{e.preventDefault();fire()});
{const s=$('stick'),mv=e=>{const r=s.getBoundingClientRect(),w=r.width*0.36;let x=(e.clientX-r.left-r.width/2)/w,y=-(e.clientY-r.top-r.height/2)/w;const l=Math.hypot(x,y);if(l>1){x/=l;y/=l}const c=v=>Math.abs(v)<0.12?0:Math.sign(v)*((Math.abs(v)-0.12)/0.88)**1.25;tch.x=c(x);tch.y=c(y)};
 s.addEventListener('pointerdown',e=>{e.preventDefault();tch.on=true;try{s.setPointerCapture(e.pointerId)}catch(_){}mv(e)});s.addEventListener('pointermove',e=>{if(tch.on)mv(e)});for(const v of['pointerup','pointercancel','lostpointercapture'])s.addEventListener(v,()=>{tch.on=false;tch.x=tch.y=0})}
document.addEventListener('contextmenu',e=>{if(playing)e.preventDefault()});document.addEventListener('gesturestart',e=>e.preventDefault());

resize();
if(DEV)window.DEV={tick,get me(){return me},traffic,keys,go,menu,setView,fire,toggleFly,MIS,R,cam,get low(){return low},set low(v){low=v;quality()},set acro(v){acro=v},PT,get reload(){return reload},snapCam(){snap=true},boom,cars,buses,setT(t){traffic.t=t}};
requestAnimationFrame(loop);
