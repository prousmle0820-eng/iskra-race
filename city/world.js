import * as C from './metro.js';
export {hash,LAND,P,BRIDGES,PARKC} from './metro.js';
export const MAP=C;
export const SX=C.S,SZ=C.S,LANE=3.2,SEA=-2.5,WALK=3.4,DECK=6.4;
const LAND=C.LAND,hash=C.hash;
export const RAMP={len:10,h:1.8,hw:3.1},PAD={len:8};
export const BOARDS=['НЕОН','ЛАПША 24','ГАРАЖ №7','МЕХАНИК','КИБЕРЧАЙ','СКОРОСТЬ','ОТЕЛЬ','ИСКРА'];
export const RUNWAYS=C.runway.map(([x0,z0,x1,z1,hw])=>{const l=Math.hypot(x1-x0,z1-z0);return{x:(x0+x1)/2,z:(z0+z1)/2,c:(x1-x0)/l,s:(z1-z0)/l,hl:l/2,hw}});
export const RUNWAY={x:C.runway[0][0],z:C.runway[0][1],yaw:Math.atan2(RUNWAYS[0].c,RUNWAYS[0].s),c:RUNWAYS[0].c,s:RUNWAYS[0].s};
export const FIELD={x:C.FIELD[0],z:C.FIELD[1],r:C.FIELD[2]-8};
export const LM=Object.fromEntries(C.LM.map(l=>[l.id,{...l,c:Math.cos(l.a*Math.PI/180),s:Math.sin(l.a*Math.PI/180)}]));

const smooth=t=>t<=0?0:t>=1?1:t*t*(3-2*t);

class Cells{
  constructor(c,x0=-200,z0=-200,w=SX+400,h=SZ+800){this.c=c;this.x0=x0;this.z0=z0;this.nx=Math.ceil(w/c);this.nz=Math.ceil(h/c);this.L=[]}
  add(x0,z0,x1,z1,v){const f=(v,o,n)=>Math.max(0,Math.min(n-1,Math.floor((v-o)/this.c)));const a=f(x0,this.x0,this.nx),b=f(x1,this.x0,this.nx),c=f(z0,this.z0,this.nz),d=f(z1,this.z0,this.nz);for(let j=c;j<=d;j++)for(let i=a;i<=b;i++)this.L.push(j*this.nx+i,v)}
  done(){const n=this.nx*this.nz,L=this.L;this.st=new Uint32Array(n+1);for(let i=0;i<L.length;i+=2)this.st[L[i]+1]++;for(let i=0;i<n;i++)this.st[i+1]+=this.st[i];const p=this.st.slice();this.v=new Uint32Array(L.length/2);for(let i=0;i<L.length;i+=2)this.v[p[L[i]]++]=L[i+1];this.L=null;return this}
  cell(x,z){const i=Math.floor((x-this.x0)/this.c),j=Math.floor((z-this.z0)/this.c);return i<0||j<0||i>=this.nx||j>=this.nz?-1:j*this.nx+i}
  each(x0,z0,x1,z1,cb){const a=Math.max(0,Math.floor((x0-this.x0)/this.c)),b=Math.min(this.nx-1,Math.floor((x1-this.x0)/this.c)),c=Math.max(0,Math.floor((z0-this.z0)/this.c)),d=Math.min(this.nz-1,Math.floor((z1-this.z0)/this.c));for(let j=c;j<=d;j++)for(let i=a;i<=b;i++){const k=j*this.nx+i;for(let q=this.st[k];q<this.st[k+1];q++)cb(this.v[q])}}
}

function road(id,p,o){
  const n=p.length,x=new Float32Array(n),z=new Float32Array(n),L=new Float32Array(n),nx=new Float32Array(n),nz=new Float32Array(n);
  for(let i=0;i<n;i++){x[i]=p[i][0];z[i]=p[i][1];if(i)L[i]=L[i-1]+Math.hypot(x[i]-x[i-1],z[i]-z[i-1])}
  for(let i=0;i<n;i++){let ax=0,az=0,bx=0,bz=0;if(i){const l=L[i]-L[i-1]||1;ax=-(z[i]-z[i-1])/l;az=(x[i]-x[i-1])/l}if(i<n-1){const l=L[i+1]-L[i]||1;bx=-(z[i+1]-z[i])/l;bz=(x[i+1]-x[i])/l}
    if(!i){ax=bx;az=bz}if(i===n-1){bx=ax;bz=az}let mx=ax+bx,mz=az+bz;const l=Math.hypot(mx,mz)||1;mx/=l;mz/=l;const k=1/Math.max(0.6,mx*ax+mz*az);nx[i]=mx*k;nz[i]=mz*k}
  return{id,n,x,z,L,nx,nz,len:L[n-1],...o};
}
const dense=(p,hump)=>{if(!hump.length)return p;const o=[p[0]];let s=0;for(let i=1;i<p.length;i++){const a=p[i-1],b=p[i],l=Math.hypot(b[0]-a[0],b[1]-a[1]),k=Math.ceil(l/7);for(let j=1;j<=k;j++){const t=s+l*j/k;if(j===k||hump.some(h=>Math.abs(t-h[0])<h[1]+24))o.push([a[0]+(b[0]-a[0])*j/k,a[1]+(b[1]-a[1])*j/k])}s+=l}return o};
export const ROADS=[];
for(const e of C.E)ROADS.push(road(ROADS.length,dense(e.p,e.hump),{a:e.a,b:e.b,f:4,bk:4,cls:e.cls,name:e.name,ta:e.ta,tb:e.tb,hump:e.hump,ow:false,hw:C.HW,minor:false}));
export const MAIN=ROADS.length;
export const JUNC=C.J.map((j,i)=>({i,x:j.x,z:j.z,hull:j.hull,ends:[]}));
for(const e of ROADS){JUNC[e.a].ends.push(e);JUNC[e.b].ends.push(e)}
export const deckH=(e,s)=>{let h=0;for(const q of e.hump)h=Math.max(h,DECK*smooth((q[1]+14-Math.abs(s-q[0]))/q[1]));return h};

export const segE=[],segI=[];
const RC=new Cells(50),DC=new Cells(50);
for(const e of ROADS)for(let i=1;i<e.n;i++){const k=segE.length;segE.push(e);segI.push(i);const w=e.hw+1,x0=Math.min(e.x[i],e.x[i-1])-w,x1=Math.max(e.x[i],e.x[i-1])+w,z0=Math.min(e.z[i],e.z[i-1])-w,z1=Math.max(e.z[i],e.z[i-1])+w;RC.add(x0,z0,x1,z1,k);if(e.hump.length&&(deckH(e,e.L[i])>0||deckH(e,e.L[i-1])>0))DC.add(x0,z0,x1,z1,k)}
RC.done();DC.done();
export const eachSeg=(x,z,r,cb)=>RC.each(x-r,z-r,x+r,z+r,cb);
export function at(e,s,off,out){
  let a=0,b=e.n-1;s=s<0?0:s>e.len?e.len:s;while(b-a>1){const m=(a+b)>>1;if(e.L[m]<=s)a=m;else b=m}
  const l=e.L[b]-e.L[a]||1,t=(s-e.L[a])/l,x0=e.x[a]+e.nx[a]*off,z0=e.z[a]+e.nz[a]*off,x1=e.x[b]+e.nx[b]*off,z1=e.z[b]+e.nz[b]*off;
  out.x=x0+(x1-x0)*t;out.z=z0+(z1-z0)*t;const nx=e.nx[a]+(e.nx[b]-e.nx[a])*t,nz=e.nz[a]+(e.nz[b]-e.nz[a])*t,q=Math.hypot(nx,nz)||1;out.dx=nz/q;out.dz=-nx/q;return out;
}
export const laneOff=(e,d,l)=>e.ow?(l+0.5-e.f/2)*LANE:d*(l+0.5)*LANE;
const LQ={e:null,s:0,lat:0,d:0,dx:0,dz:0};
function segHit(k,x,z,o){const e=segE[k],i=segI[k],ax=e.x[i-1],az=e.z[i-1],dx=e.x[i]-ax,dz=e.z[i]-az,l=e.L[i]-e.L[i-1]||1;let t=((x-ax)*dx+(z-az)*dz)/(l*l);t=t<0?0:t>1?1:t;const px=ax+dx*t-x,pz=az+dz*t-z;o.e=e;o.d=Math.hypot(px,pz);o.s=e.L[i-1]+l*t;o.lat=(-(x-ax)*dz+(z-az)*dx)/l;o.dx=dx/l;o.dz=dz/l;return o}
export function roadAt(x,z,r=0,y=0,mainOnly=false){
  let best=null;const c=r?null:RC.cell(x,z),f=k=>{const e=segE[k];if(mainOnly&&e.minor)return;segHit(k,x,z,LQ);let v=LQ.d-e.hw;if(v>r)return;v+=e.minor?1:0;if(e.hump.length)v+=Math.abs(deckH(e,LQ.s)-y)*3;if(!best||v<best.v)best={v,e,s:LQ.s,lat:LQ.lat,d:LQ.d,dx:LQ.dx,dz:LQ.dz}};
  if(r)RC.each(x-r,z-r,x+r,z+r,f);else if(c>=0)for(let q=RC.st[c];q<RC.st[c+1];q++)f(RC.v[q]);
  return best;
}
export function deckAt(x,z,y){
  let h=0;const c=DC.cell(x,z);if(c<0)return 0;for(let q=DC.st[c];q<DC.st[c+1];q++){segHit(DC.v[q],x,z,LQ);if(LQ.d<=LQ.e.hw){const v=deckH(LQ.e,LQ.s);if(v<=y&&v>h)h=v}}return h;
}
export function deckWall(x,z,y,yaw){
  const hx=Math.sin(yaw),hz=Math.cos(yaw);
  const c=DC.cell(x,z);if(c<0)return false;for(let q=DC.st[c];q<DC.st[c+1];q++){segHit(DC.v[q],x,z,LQ);if(LQ.d<=LQ.e.hw){const v=deckH(LQ.e,LQ.s);if(v>y+0.7&&v<y+1.9&&Math.abs(LQ.dx*hx+LQ.dz*hz)<0.75)return true}}return false;
}

export const lanes=(e,d)=>d>0?e.f:e.bk;
export const RAMPS=[],PADS=[];
const QC=new Cells(40),o1={},o2={};
for(const e of ROADS){e.sites=[[],[]];for(const d of[1,-1]){
  const n=lanes(e,d);if(!n)continue;const t0=d>0?e.ta:e.tb,t1=e.len-(d>0?e.tb:e.ta),D=t1-t0,min=e.minor?110:78;if(D<min)continue;
  const cnt=Math.max(1,Math.round((D-60)/(e.minor?700:430))),span=(D-66)/cnt,l0=n>=3?1:0,l1=Math.min(n-1,l0+1),off=(laneOff(e,d,l0)+laneOff(e,d,l1))/2,hw=n>1?RAMP.hw:1.45;
  for(let k=0;k<cnt;k++){let best=null;for(let c=0;c<7;c++){const t=t0+31+span*(k+hash(e.id,k*8+c,d,11));const sa=d>0?t-27:e.len-t+27,sb=d>0?t+22:e.len-t-22;at(e,sa,off,o1);at(e,sb,off,o2);let bend=1-(o1.dx*o2.dx+o1.dz*o2.dz);if(deckH(e,sa)>0||deckH(e,sb)>0||deckH(e,(sa+sb)/2)>0)bend+=9;if(!best||bend<best.bend)best={t,bend};if(bend<0.0015)break}
    if(best.bend>0.03)continue;
    const jump=hash(e.id,k,3)<0.4||(hash(e.id,k,4)<0.5?1:-1)===d;for(const[L,back,K]of jump?[[RAMPS,0,RAMP.len],[PADS,24,PAD.len]]:[[PADS,24,PAD.len]]){at(e,d>0?best.t-back:e.len-best.t+back,off,o1);const q={x:o1.x,z:o1.z,dx:o1.dx*d,dz:o1.dz*d,hw,len:K,e,d,t:best.t-back,l0,l1};q.yaw=Math.atan2(q.dx,q.dz);L.push(q);const cx=q.x+q.dx*K/2,cz=q.z+q.dz*K/2;QC.add(cx-K/2-hw,cz-K/2-hw,cx+K/2+hw,cz+K/2+hw,L===RAMPS?(L.length-1)*2:(L.length-1)*2+1)}
    if(jump)e.sites[d>0?0:1].push({t:best.t,l0,l1});
  }}}
QC.done();
export function rampAt(x,z){const c=QC.cell(x,z);let h=0;if(c>=0)for(let i=QC.st[c];i<QC.st[c+1];i++){const v=QC.v[i];if(v&1)continue;const q=RAMPS[v>>1],dx=x-q.x,dz=z-q.z,t=dx*q.dx+dz*q.dz;if(t>=0&&t<=RAMP.len&&Math.abs(dx*q.dz-dz*q.dx)<=q.hw)h=Math.max(h,RAMP.h*t/RAMP.len)}return h}
export function padAt(x,z){const c=QC.cell(x,z);if(c>=0)for(let i=QC.st[c];i<QC.st[c+1];i++){const v=QC.v[i];if(!(v&1))continue;const q=PADS[v>>1],dx=x-q.x,dz=z-q.z,t=dx*q.dx+dz*q.dz;if(t>=0&&t<=PAD.len&&Math.abs(dx*q.dz-dz*q.dx)<=q.hw)return q}return null}

const SOLID={
  tower:[[0,0,18,18,0,120,0],[0,0,10,10,120,230,0],[0,0,28,28,194,210,0],[0,0,2,2,230,300,0]],
  needle:[[0,0,74,74,0,24,0],[0,0,50,50,24,150,0],[0,0,40,40,150,270,0],[0,0,28,28,270,360,0],[0,0,15,15,360,404,0],[0,0,2,2,404,456,0]],
  wheel:[[0,0,60,20,0,3,0],[-17,8,4,4,0,52,0],[17,8,4,4,0,52,0],[-17,-8,4,4,0,52,0],[17,-8,4,4,0,52,0]],
  square:[[0,0,17,17,0,1.6,0],[0,0,17,17,0,1.6,45],[0,0,3,3,1.6,20,0]],
  stadium:[[0,-88,176,26,0,24,0],[0,88,176,26,0,24,0],[-76,0,26,152,0,24,0],[76,0,26,152,0,24,0]],
  circus:[[0,0,62,62,0,10,0],[0,0,62,62,0,10,45],[0,0,44,44,10,20,0]]};
const extra=[];
for(const id in SOLID){const m=LM[id];for(const[u,v,w,d,y0,y1,r]of SOLID[id])extra.push([m.x+u*m.c-v*m.s,m.z+u*m.s+v*m.c,w,d,(m.a+r)*Math.PI/180,y0,y1,9,0.3])}
for(const b of C.BRIDGES){const e=ROADS.find(e=>e.hump.length&&Math.abs(e.x[0]+140-b.x)<1&&Math.abs(e.z[0]-b.z)<1);
  for(const v of[-1,1]){for(const u of[-70,70])extra.push([b.x+u,b.z+v*15.6,3,3,0,-2.5,64,9,0.3]);for(let q=17;q<263;q+=6)extra.push([b.x-140+q+3,b.z+v*13.7,6.2,0.4,0,deckH(e,q+3)-2,deckH(e,q+3)+1.2,9,0.3])}}
export const NB=C.plain;
const cap=C.base.length+C.upper.length+extra.length,F=()=>new Float32Array(cap);
export const B={x:F(),z:F(),hw:F(),hd:F(),c:F(),s:F(),y0:F(),y1:F(),seed:F(),kind:new Uint8Array(cap),n:0};
for(const L of[C.base,C.upper,extra])for(const[x,z,w,d,a,y0,y1,k,s]of L){const i=B.n++;B.x[i]=x;B.z[i]=z;B.hw[i]=w/2;B.hd[i]=d/2;B.c[i]=Math.cos(a);B.s[i]=Math.sin(a);B.y0[i]=y0;B.y1[i]=y1;B.kind[i]=k;B.seed[i]=s}
export const boxes=B;
const BC=new Cells(40);for(let i=0;i<B.n;i++){const rx=B.hw[i]*Math.abs(B.c[i])+B.hd[i]*Math.abs(B.s[i]),rz=B.hw[i]*Math.abs(B.s[i])+B.hd[i]*Math.abs(B.c[i]);BC.add(B.x[i]-rx,B.z[i]-rz,B.x[i]+rx,B.z[i]+rz,i)}BC.done();
const mark=new Int32Array(B.n);let stamp=0;const Q={i:0,y0:0,y1:0,d:0,nx:0,nz:0,pen:0};
export function near(x,z,r,cb){
  stamp++;BC.each(x-r,z-r,x+r,z+r,i=>{if(mark[i]===stamp)return;mark[i]=stamp;
    const dx=x-B.x[i],dz=z-B.z[i],c=B.c[i],s=B.s[i],u=dx*c+dz*s,v=-dx*s+dz*c,eu=Math.abs(u)-B.hw[i],ev=Math.abs(v)-B.hd[i];if(eu>r||ev>r)return;
    let nu,nv;Q.i=i;Q.y0=B.y0[i];Q.y1=B.y1[i];
    if(eu<=0&&ev<=0){Q.d=0;if(eu>ev){nu=Math.sign(u)||1;nv=0;Q.pen=-eu+r}else{nu=0;nv=Math.sign(v)||1;Q.pen=-ev+r}}
    else{const pu=Math.max(0,eu)*Math.sign(u),pv=Math.max(0,ev)*Math.sign(v),l=Math.hypot(pu,pv);if(l>r)return;Q.d=l;nu=pu/l;nv=pv/l;Q.pen=r-l}
    Q.nx=nu*c-nv*s;Q.nz=nu*s+nv*c;cb(Q)});
}

export const WATER=C.water;
const WC=new Cells(60);
for(let k=0;k<WATER.i.length;k+=3){const[a,b,c]=[0,1,2].map(q=>WATER.p[WATER.i[k+q]]);WC.add(Math.min(a[0],b[0],c[0]),Math.min(a[1],b[1],c[1]),Math.max(a[0],b[0],c[0]),Math.max(a[1],b[1],c[1]),k/3)}
WC.done();
const side=(a,b,x,z)=>(b[0]-a[0])*(z-a[1])-(b[1]-a[1])*(x-a[0]);
export function inWater(x,z){if(x<LAND.x0||x>LAND.x1||z<LAND.z0||z>LAND.z1)return true;const g=WC.cell(x,z);if(g<0)return false;
  for(let q=WC.st[g];q<WC.st[g+1];q++){const k=WC.v[q]*3,a=WATER.p[WATER.i[k]],b=WATER.p[WATER.i[k+1]],c=WATER.p[WATER.i[k+2]],s1=side(a,b,x,z),s2=side(b,c,x,z),s3=side(c,a,x,z);if((s1>=0&&s2>=0&&s3>=0)||(s1<=0&&s2<=0&&s3<=0))return true}return false}
export const HULLS=new Cells(60);JUNC.forEach((j,i)=>{if(j.hull.length){const xs=j.hull.map(p=>p[0]),zs=j.hull.map(p=>p[1]);HULLS.add(Math.min(...xs),Math.min(...zs),Math.max(...xs),Math.max(...zs),i)}});HULLS.done();
export function paved(x,z){if(roadAt(x,z))return true;const c=HULLS.cell(x,z);if(c>=0)for(let q=HULLS.st[c];q<HULLS.st[c+1];q++){const p=JUNC[HULLS.v[q]].hull;let f=false;for(let i=0,j=p.length-1;i<p.length;j=i++)if((p[i][1]>z)!==(p[j][1]>z)&&x<(p[j][0]-p[i][0])*(z-p[i][1])/(p[j][1]-p[i][1])+p[i][0])f=!f;if(f)return true}
  for(const r of RUNWAYS){const u=(x-r.x)*r.c+(z-r.z)*r.s,v=-(x-r.x)*r.s+(z-r.z)*r.c;if(Math.abs(u)<r.hl+30&&Math.abs(v)<r.hw)return true}return false}
export function support(x,z,y){
  let h=0;near(x,z,0.01,q=>{if(q.y1<=y+0.7&&q.y1>h)h=q.y1});
  h=Math.max(h,deckAt(x,z,y+0.7));if(h>0)return h;
  h=rampAt(x,z);return h>0?h:inWater(x,z)&&!paved(x,z)?SEA:0;
}
const o3={};
export function respawn(x,z){
  x=Math.max(40,Math.min(SX-40,x));z=Math.max(40,Math.min(SZ-40,z));let q=null;for(const r of[40,120,300,700,1600,4000]){q=roadAt(x,z,r,0,r>200);if(q&&q.e.len>30)break}
  const e=q.e,a=e.ta+6,b=e.len-e.tb-6;let s=b>a?Math.max(a,Math.min(b,q.s)):e.len/2;const d=e.ow||q.lat>=0?1:-1,n=lanes(e,d);
  for(let k=0;k<6&&deckH(e,s)>0;k++)s=Math.max(a,s-40);
  at(e,s,laneOff(e,d,n-1),o3);return{x:o3.x,z:o3.z,yaw:Math.atan2(o3.dx*d,o3.dz*d)};
}
const nt=C.trees.length;export const TREES={n:nt,x:Float32Array.from(C.trees,t=>t[0]),z:Float32Array.from(C.trees,t=>t[1])};
export const TC=new Cells(200);for(let i=0;i<nt;i++)TC.add(TREES.x[i],TREES.z[i],TREES.x[i],TREES.z[i],i);TC.done();
export const nameOf=e=>C.names[e.name];

const LT={yaw:0,e:null};
export function laneGuide(x,z,yaw,v,last){
  let best=null;RC.each(x-1,z-1,x+1,z+1,k=>{segHit(k,x,z,LQ);if(LQ.d>LQ.e.hw)return;let a=Math.atan2(LQ.dx,LQ.dz)-yaw;a=Math.atan2(Math.sin(a),Math.cos(a));let d=1;if(Math.abs(a)>Math.PI/2){d=-1;a=a>0?a-Math.PI:a+Math.PI}const q=Math.abs(a)*3+(LQ.e===last?-0.5:0)+(LQ.e.minor?0.3:0);if(Math.abs(a)<0.76&&(!best||q<best.q))best={q,e:LQ.e,d,s:LQ.s,lat:LQ.lat}});
  if(!best)return null;const{e,d,s,lat}=best;at(e,s+d*Math.min(26,2+v*0.28),0,o3);
  let c;if(e.ow){const i=Math.max(0,Math.min(e.f-1,Math.floor(lat/LANE+e.f/2)));c=(i+0.5-e.f/2)*LANE}else{const g=lat>=0?1:-1;c=g*(Math.min(e.f-1,Math.floor(Math.abs(lat)/LANE))+0.5)*LANE}
  const err=(c-lat)*d;LT.e=e;LT.yaw=Math.atan2(o3.dx*d,o3.dz*d)-Math.max(-0.13,Math.min(0.13,err*0.9/Math.max(9,v)));return LT;
}
