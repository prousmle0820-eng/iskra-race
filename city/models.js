import * as T from './three.min.js';
const {BufferGeometry,BufferAttribute,BoxGeometry,CylinderGeometry,SphereGeometry,Group,Mesh,MeshStandardMaterial,ShaderMaterial,Color,AdditiveBlending,DoubleSide,ConeGeometry,mergeGeometries}=T;
import * as S from './shaders.js';

export const smooth=(a,b,x)=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t)};

import {part,hull,wheelG,SPEC,section,stations,region,pch,HALF} from './bodies.js';
export {part};
const box=(w,h,d,x,y,z,col,e)=>part(new BoxGeometry(w,h,d).translate(x,y,z),col,e);
const cyl=(r0,r1,h,n,x,y,z,col,e)=>part(new CylinderGeometry(r0,r1,h,n).translate(x,y,z),col,e);
const wheel=(x,z,r)=>part(new CylinderGeometry(r,r,0.24,10).rotateZ(Math.PI/2).translate(x,r,z),'#15161c');
const PAINT='#ffffff';
export const lamp=()=>mergeGeometries([cyl(0.07,0.11,7,6,0,3.5,0,'#9aa0ab'),box(0.1,0.1,2.6,0,7,1.2,'#9aa0ab'),box(0.34,0.1,1.1,0,6.95,2.2,'#e6f0ff',3)]);
export const tree=()=>mergeGeometries([cyl(0.12,0.18,2.2,5,0,1.1,0,'#7a5a3c'),part(new SphereGeometry(1.5,10,7).scale(1,1.15,1).translate(0,3.3,0),'#5cb83a'),part(new SphereGeometry(1.0,9,6).translate(0.7,4.3,0.3),'#7fce4c')]);
export const signal=()=>mergeGeometries([cyl(0.09,0.12,6,6,0,3,0,'#9aa0ab'),box(5.4,0.1,0.1,2.6,5.9,0,'#9aa0ab'),
  ...[1.2,4.6].flatMap(x=>[box(0.5,1.2,0.3,x,5.4,0,'#0d0f18'),part(new SphereGeometry(0.17,7,5).translate(x,5.72,0.16),'#ff1020',6),part(new SphereGeometry(0.17,7,5).translate(x,5.1,0.16),'#10ff70',7)])]);
export function ramp(len,h,hw){
  const g=hull([[0,hw,hw,0,0.02],[len,hw,hw,0,h]]),a=[part(g,'#c2410c')];
  for(let i=0;i<3;i++){const z=1.5+i*2.8,y=h*z/len+0.03,k=h/len,v=[];
    const Q=(x0,z0,x1,z1,w)=>{const p=(x,zz)=>[x,h*zz/len+0.03,zz];v.push(...p(x0,z0),...p(x1,z1+w),...p(x1,z1),...p(x0,z0),...p(x0,z0+w),...p(x1,z1+w))};
    Q(-hw*0.75,z,0,z+1.1,0.8);Q(0,z+1.1,hw*0.75,z,0.8);
    const c=new BufferGeometry();c.setAttribute('position',new BufferAttribute(new Float32Array(v),3));c.setAttribute('normal',new BufferAttribute(new Float32Array(v.length).map((_,q)=>q%3===1?1:0),3));a.push(part(c,'#ff8a1e',1.7))}
  a.push(box(hw*2,0.16,0.22,0,h-0.02,len-0.1,'#ffd23f',1.6));
  for(const s of[-1,1])a.push(part(hull([[0,0.06,0.06,0,0.06],[len,0.06,0.06,0,h+0.06]]).translate(s*hw,0,0),'#ff2e88',1.6));
  return mergeGeometries(a.map(q=>{q.deleteAttribute('uv');return q}));
}
export const fan=()=>mergeGeometries([
  part(hull([[-0.75,0.72,0.62,0.35,1.95],[0.7,0.72,0.62,0.35,1.95],[0.85,0.64,0.54,0.45,1.8]]),PAINT,-1),
  box(1.0,0.12,1.2,0,2.0,0,'#ffffff'),box(0.42,0.44,0.06,-0.28,1.45,0.84,'#ffffff',0.9),box(0.42,0.44,0.06,0.28,1.45,0.84,'#ffffff',0.9),
  box(0.17,0.22,0.06,-0.24,1.42,0.89,'#101018'),box(0.17,0.22,0.06,0.24,1.42,0.89,'#101018'),box(0.6,0.14,0.06,0,0.92,0.86,'#ff3a5e',0.8),
  wheel(-0.62,0.45,0.28),wheel(0.62,0.45,0.28),wheel(-0.62,-0.45,0.28),wheel(0.62,-0.45,0.28),
  part(new CylinderGeometry(0.03,0.03,1.4,4).translate(0.95,1.9,0.1),'#cfd6ea'),box(0.7,0.42,0.03,1.32,2.4,0.1,'#ffd23f',0.9)]);
export function liner(){return mergeGeometries([
  part(new CylinderGeometry(2.4,2.4,34,14).rotateX(Math.PI/2),'#dfe4f2'),part(new SphereGeometry(2.4,14,8).scale(1,1,1.9).translate(0,0,17),'#dfe4f2'),part(new ConeGeometry(2.4,9,14).rotateX(-Math.PI/2).translate(0,0.5,-21.4),'#dfe4f2'),
  part(hull([[-7,17,17,-1,-0.7],[-4.5,17,17,-1,-0.7]]),'#aab3cc'),part(hull([[-7,17,17,-1.1,-0.6],[6,2,2,-1.3,-0.5]]),'#b9c2da'),
  part(hull([[-25,6.5,6.5,0.8,1.1],[-20,1,1,0.7,1.2]]),'#b9c2da'),part(hull([[-26,0.2,0.2,1,9],[-24,0.2,0.2,1,9],[-17,0.2,0.2,1,2]]),PAINT,-1),
  part(new CylinderGeometry(1.2,1,4.6,10).rotateX(Math.PI/2).translate(6.4,-2.3,0),PAINT,-1),part(new CylinderGeometry(1.2,1,4.6,10).rotateX(Math.PI/2).translate(-6.4,-2.3,0),PAINT,-1),
  box(4.86,0.55,26,0,0.7,-1,'#ffe2ac',1.0),box(4.84,0.5,30,0,-0.4,-1,PAINT,-1),
  box(0.5,0.4,0.5,16.6,-0.8,-6,'#20ff70',4),box(0.5,0.4,0.5,-16.6,-0.8,-6,'#ff2030',4),box(0.5,0.5,0.5,0,2.6,0,'#ff2030',4)])}

const RN=28;
const JB={z:[-5.2,-4.9,-4,-2.6,-1,0.6,2.2,3.8,5.2,6.4,7.4],w:[0.92,1.0,1.18,1.34,1.38,1.2,0.78,0.6,0.44,0.25,0.03],b:[0.78,0.7,0.6,0.5,0.45,0.47,0.62,0.75,0.86,0.98,1.12],t:[1.38,1.44,1.52,1.62,1.68,1.66,1.62,1.56,1.44,1.3,1.15],e:[3,3,2.8,2.7,2.7,2.6,2.3,2.1,2,2,2]};
function morph(S){
  const Z=stations(S,true),C=Z.map(z=>section(S,z)),n=Z.length,N=26,cnt=n*N,car=new Float32Array(cnt*3),jet=new Float32Array(cnt*3),pos=new Float32Array(cnt*3),col=new Float32Array(cnt*3),ix=[[],[],[]];
  for(let i=0;i<n;i++){const u=i/(n-1),jz=-5.2+12.6*u,q=k=>pch(JB.z,JB[k],jz),W=q('w'),b=q('b'),t=q('t'),e=2/q('e');
    for(let j=0;j<N;j++){const k=j<HALF?j:26-j,sg=j<HALF?1:-1,p=C[i].P[k],o=(i*N+j)*3,a=-Math.PI/2+k/13*Math.PI,c=Math.cos(a),y=Math.sin(a);
      car.set([p[0]*sg,p[1],Z[i]],o);jet.set([sg*Math.max(0,c)**e*W,(b+t)/2+Math.sign(y)*Math.abs(y)**e*(t-b)/2,jz],o);
      const st=k===11||k===12;col.set(st?[1.5,1.5,1.5]:[1,1,1],o)}}
  for(let i=0;i<n-1;i++)for(let j=0;j<N;j++){const m=(j+1)%N,a=i*N+j,b=i*N+m,c=a+N,d=b+N,k=j<13?j:25-j;ix[region(S,C[i],C[i+1],Z[i],Z[i+1],k)].push(a,b,c,c,b,d)}
  const e=(n-1)*N;for(let j=1;j<N-1;j++)ix[0].push(0,j+1,j,e,e+j,e+j+1);
  const g=new BufferGeometry(),all=ix[0].concat(ix[1],ix[2]);g.setAttribute('position',new BufferAttribute(pos,3));g.setAttribute('color',new BufferAttribute(col,3));g.setIndex(all);let o=0;ix.forEach((I,k)=>{g.addGroup(o,I.length,k);o+=I.length});
  g.userData.set=w=>{for(let i=0;i<cnt*3;i++)pos[i]=car[i]+(jet[i]-car[i])*w;g.attributes.position.needsUpdate=true;g.computeVertexNormals();g.boundingSphere=null};g.userData.set(0);return g;
}
const CAB={
 car:{z:[-0.6,-0.4,-0.2,0,0.1,0.2,0.3,0.4],w:[0.1,0.3,0.3,0.3,0.3,0.3,0.3,0.1],b:[0.5,0.5,0.5,0.5,0.5,0.5,0.5,0.5],t:[0.6,0.6,0.6,0.6,0.6,0.6,0.6,0.6],e:[2.6,2.8,3,3,3,2.8,2.6,2.4]},
 jet:{z:[0.2,0.8,1.5,2.2,2.9,3.6,4.2,4.6],w:[0.08,0.3,0.43,0.47,0.45,0.36,0.2,0.05],b:[1.5,1.45,1.42,1.4,1.4,1.38,1.36,1.36],t:[1.6,1.86,2.08,2.16,2.1,1.9,1.62,1.45],e:[2,2,2,2,2,2,2,2]}};
function loft(D,stripe){
  const n=D.car.z.length,g=new BufferGeometry(),pos=new Float32Array((n*(RN+1)+2)*3),col=new Float32Array((n*(RN+1)+2)*3).fill(1),ix=[];
  for(let i=0;i<n-1;i++)for(let k=0;k<RN;k++){const a=i*(RN+1)+k,b=a+RN+1;ix.push(a,a+1,b,b,a+1,b+1)}
  const A=n*(RN+1);for(let k=0;k<RN;k++){ix.push(A,k+1,k);const o=(n-1)*(RN+1);ix.push(A+1,o+k,o+k+1)}
  g.setIndex(ix);g.setAttribute('position',new BufferAttribute(pos,3));g.setAttribute('color',new BufferAttribute(col,3));
  const L=(a,b,w)=>a+(b-a)*w;
  g.userData.set=w=>{
    for(let i=0;i<n;i++){const q=k=>L(D.car[k][i],D.jet[k][i],w),z=q('z'),W=q('w'),b=q('b'),t=q('t'),e=q('e'),cy=(b+t)/2,hy=(t-b)/2;
      for(let k=0;k<=RN;k++){const a=k/RN*2*Math.PI,c=Math.cos(a),s=Math.sin(a),p=2/e,x=Math.sign(c)*Math.abs(c)**p*W,y=cy+Math.sign(s)*Math.abs(s)**p*hy,o=(i*(RN+1)+k)*3;
        pos[o]=x;pos[o+1]=y;pos[o+2]=z;
        if(stripe){const top=s>0.3&&Math.abs(x)>0.1*W&&Math.abs(x)<0.34*W,v=top?[1.6,1.6,1.6]:s<-0.55?[0.12,0.12,0.16]:[1,1,1];col.set(v,o)}}
      if(i===0)pos.set([0,cy,z],A*3);if(i===n-1)pos.set([0,cy,z],A*3+3)}
    g.attributes.position.needsUpdate=true;g.attributes.color.needsUpdate=true;g.computeVertexNormals();
    const N=g.attributes.normal;for(let i=0;i<n;i++){const a=i*(RN+1),b=a+RN,x=N.getX(a)+N.getX(b),y=N.getY(a)+N.getY(b),z=N.getZ(a)+N.getZ(b),l=Math.hypot(x,y,z)||1;N.setXYZ(a,x/l,y/l,z/l);N.setXYZ(b,x/l,y/l,z/l)}
    g.boundingSphere=null;
  };
  g.userData.set(0);return g;
}
function slab(p,t=1){
  const v=[],n=p.length,A=p.map(q=>[q[0],q[2]*t,q[1]]),B=p.map(q=>[q[0],-q[2]*t,q[1]]);
  const tri=(a,b,c)=>v.push(...a,...b,...c);
  for(let i=1;i<n-1;i++){tri(A[0],A[i],A[i+1]);tri(B[0],B[i+1],B[i])}
  for(let i=0;i<n;i++){const j=(i+1)%n;tri(A[i],B[i],B[j]);tri(A[i],B[j],A[j])}
  const g=new BufferGeometry();g.setAttribute('position',new BufferAttribute(new Float32Array(v),3));g.computeVertexNormals();return g;
}
const flip=(p,s)=>p.map(q=>[q[0]*s,...q.slice(1)]);

export const SHAPES=[['sport','Спорткар'],['jeep','Джип'],['retro','Ретро']];
export function hero(col,shape='sport'){
  const D=SPEC[shape],G=new Group(),M=(o)=>new MeshStandardMaterial(o);
  const paint=M({color:col,metalness:0.35,roughness:0.26,vertexColors:true}),skin=M({color:col,metalness:0.35,roughness:0.32,side:DoubleSide}),glass=M({color:'#0c1a28',metalness:0.85,roughness:0.05,emissive:'#0b2740',emissiveIntensity:0.25}),dark=M({color:'#1a1d27',metalness:0.5,roughness:0.55,side:DoubleSide}),steel=M({color:'#c3cadb',metalness:0.9,roughness:0.25,side:DoubleSide}),white=M({color:'#f2f5fc',metalness:0.1,roughness:0.4,side:DoubleSide}),tire=M({color:'#15161b',metalness:0,roughness:0.9});
  const lit=(c,k)=>M({color:'#000',emissive:c,emissiveIntensity:k,side:DoubleSide});
  const cyan=lit('#28d8ff',1.6),red=lit('#ff1830',1.6),head=lit('#fff0d4',2.2),green=lit('#20ff70',2);
  const add=(g,m,p=G)=>{const o=new Mesh(g,m);o.frustumCulled=false;p.add(o);return o},B=(w,h,d,x,y,z,m,p)=>{const o=add(new BoxGeometry(w,h,d),m,p);o.position.set(x,y,z);return o};
  const body=add(morph(D),[paint,glass,dark]),cab=add(loft(CAB),glass);
  const car=new Group(),jet=new Group();G.add(car,jet);
  const at=(k,z)=>pch(D.z,D[k],z),zf=D.z.at(-1),zb=D.z[0],wf=at('w',zf-0.12),yf=at('b',zf-0.15),wb=at('w',zb+0.06),yr=at('b',zb+0.1),lamps=new Group();car.add(lamps);
  for(const s of[-1,1]){
    const a=add(new SphereGeometry(0.17,16,10).scale(shape==='sport'?1.45:1.12,shape==='sport'?0.62:1.12,0.8),head,lamps);a.position.set(s*(wf-0.2),yf-0.13,zf-0.10);const ri=add(new T.TorusGeometry(0.18,0.025,8,20).scale(shape==='sport'?1.45:1.12,shape==='sport'?0.62:1.12,1),steel,lamps);ri.position.set(s*(wf-0.2),yf-0.13,zf-0.03);
    B(0.42,0.12,0.07,s*(wb-0.23),yr-0.17,zb-0.01,red,lamps);
    const mz=shape==='jeep'?0.62:0.55;B(0.17,0.13,0.12,s*(at('w',mz)+0.10),at('b',mz)+0.11,mz,skin,lamps);B(0.10,0.03,0.05,s*(at('w',mz)-0.0),at('b',mz)+0.06,mz,dark,lamps);
    for(const q of[...D.pil,0.5]){const y0=D.sill+0.08,y1=at('b',q)-0.05;B(0.01,y1-y0,0.016,s*(at('w',q)+0.001),(y0+y1)/2,q,dark,lamps)}for(const q of D.pil)B(0.03,0.035,0.16,s*(at('w',q-0.2)+0.012),at('b',q-0.2)-0.13,q+(q<-1?0.5:0.22),steel,lamps);
    const t=add(new CylinderGeometry(0.055,0.055,0.16,12).rotateX(Math.PI/2),steel,lamps);t.position.set(s*0.5,D.sill+0.10,zb-0.03);
  }
  B(wf*1.0,0.14,0.05,0,D.sill+0.17,zf-0.03,dark,lamps);B(0.5,0.12,0.02,0,D.sill+0.17,zf+0.005,white,lamps);B(0.5,0.12,0.02,0,yr-0.36,zb-0.015,white,lamps);B(1.3,0.13,0.2,0,D.sill+0.07,zb+0.08,dark,lamps);
  const sp=new Group();car.add(sp);
  if(shape==='sport'){B(1.84,0.05,0.40,0,1.24,-1.98,skin,sp);for(const s of[-1,1]){B(0.05,0.34,0.2,s*0.62,1.07,-1.94,dark,sp);B(0.04,0.18,0.44,s*0.93,1.24,-1.98,skin,sp);B(0.04,0.10,1.5,s*0.985,0.27,0,dark,sp)}}
  if(shape==='jeep'){B(1.46,0.05,1.7,0,1.98,-0.55,dark,sp);for(const s of[-1,1]){B(0.06,0.06,1.8,s*0.72,2.05,-0.55,steel,sp);B(0.10,0.08,1.55,s*1.04,0.46,0,dark,sp);B(0.08,0.52,0.08,s*0.45,0.78,2.14,steel,sp)}B(1.5,0.10,0.10,0,1.0,2.16,steel,sp);B(1.86,0.18,0.2,0,0.56,2.08,dark,sp);const w=add(new CylinderGeometry(0.42,0.42,0.24,22).rotateX(Math.PI/2),tire,sp);w.position.set(0,1.05,-2.26);const h=add(new CylinderGeometry(0.25,0.25,0.26,16).rotateX(Math.PI/2),skin,sp);h.position.set(0,1.05,-2.27);for(const x of[-0.45,-0.15,0.15,0.45]){const l=add(new SphereGeometry(0.10,10,8),head,sp);l.position.set(x,2.08,0.28)}}
  if(shape==='retro'){B(1.86,0.12,0.14,0,0.46,2.32,steel,sp);B(1.8,0.12,0.14,0,0.50,-2.45,steel,sp);for(let i=0;i<4;i++)B(1.0,0.025,0.04,0,0.58+i*0.055,2.33,steel,sp);for(const s of[-1,1]){const f=add(slab([[0,0.35,0.05],[0.24,-0.75,0.035],[0.02,-0.85,0.05]]),skin,sp);f.rotation.z=Math.PI/2;f.position.set(s*0.84,0.90,-1.55);B(0.012,0.05,3.3,s*0.975,0.66,0,steel,sp)}}
  const wheels=[];for(const[x,z]of[[1,D.fz],[-1,D.fz],[1,D.rz],[-1,D.rz]]){const w=new Group(),s=new Group(),X=x*(at('w',z)-D.ww*0.42);w.position.set(X,D.wr,z);w.add(s);add(new CylinderGeometry(D.wr,D.wr,D.ww,28).rotateZ(Math.PI/2),tire,s);for(const e of[-1,1]){const t=add(new T.TorusGeometry(D.wr*0.86,D.wr*0.12,8,26).rotateY(Math.PI/2),tire,s);t.position.x=e*D.ww*0.42;const r=add(new T.TorusGeometry(D.wr*0.66,D.wr*0.05,8,24).rotateY(Math.PI/2),steel,s);r.position.x=e*(D.ww*0.5+0.005)}
    const n=shape==='retro'?8:5;for(let i=0;i<n;i++){const r=add(new BoxGeometry(D.ww+0.02,D.wr*0.62,D.wr*0.16).translate(0,D.wr*0.33,0),steel,s);r.rotation.x=i*2*Math.PI/n}add(new CylinderGeometry(D.wr*0.16,D.wr*0.16,D.ww+0.06,10).rotateZ(Math.PI/2),skin,s);G.add(w);wheels.push({w,s,x:X,z,r:D.wr,front:z>0})}
  const wings=[],ail=[],stab=[],fins=[],rud=[],pyl=[];
  for(const s of[-1,1]){
    const w=new Group();w.position.set(s*0.95,1.02,0);jet.add(w);
    add(slab(flip([[0,3.6,0.05],[0.55,1.3,0.09],[4.0,-1.9,0.035],[4.0,-2.75,0.03],[0,-3.1,0.12]],s)),skin,w);
    add(slab(flip([[0.58,1.38,0.03],[4.06,-1.86,0.03],[4.06,-2.02,0.03],[0.58,1.14,0.03]],s),1.7),cyan,w);
    const a=new Group();a.position.set(s*1.9,0,-2.93);w.add(a);add(slab(flip([[-0.9,0.05,0.05],[1.7,0.18,0.03],[1.7,-0.32,0.015],[-0.9,-0.62,0.02]],s)),white,a);ail.push({a,s});
    const tip=add(new BoxGeometry(0.1,0.1,1.9),dark,w);tip.position.set(s*4.05,0,-2.2);add(new BoxGeometry(0.13,0.13,0.2),s>0?red:green,w).position.set(s*4.05,0,-1.2);
    wings.push({w,s});
    const t=new Group();t.position.set(s*0.98,1.12,-4.4);jet.add(t);add(slab(flip([[0,0.9,0.07],[1.9,-0.75,0.03],[1.9,-1.35,0.02],[0,-1.05,0.06]],s)),skin,t);stab.push({t,s});
    const f=new Group();f.position.set(s*0.82,1.45,-3.3);jet.add(f);const fr=new Group();f.add(fr);
    add(slab([[0,1.35,0.07],[2.15,-0.75,0.03],[2.15,-1.35,0.02],[0,-0.95,0.06]]),skin,fr);add(slab([[2.1,-0.68,0.03],[2.24,-0.8,0.03],[2.24,-1.4,0.03],[2.1,-1.35,0.03]],1.6),cyan,fr);
    const r=new Group();r.position.set(0,0,-0.98);fr.add(r);add(slab([[0.2,0,0.045],[1.9,-0.3,0.03],[1.9,-0.72,0.012],[0.2,-0.52,0.015]]),white,r);
    fins.push({f:fr,s});rud.push(r);
    const it=new Group();it.position.set(s*1.12,0.86,1.35);jet.add(it);add(new BoxGeometry(0.56,0.72,2.6),skin,it).position.z=-0.9;const m=add(new BoxGeometry(0.44,0.58,0.05),lit('#000814',0),it);m.position.z=0.41;add(new BoxGeometry(0.62,0.05,0.12),cyan,it).position.set(0,0.37,0.38);pyl.push(it);
  }
  const noz=[],flames=[];
  for(const s of[-1,1]){const n=new Group();n.position.set(s*0.48,1.06,-5.0);jet.add(n);add(new CylinderGeometry(0.47,0.38,0.95,18,1,true).rotateX(-Math.PI/2),steel,n).position.z=-0.3;
    const gl=add(new CylinderGeometry(0.36,0.36,0.04,16).rotateX(Math.PI/2),lit('#ff6a2a',1.1),n);gl.position.z=-0.35;
    const fm=new ShaderMaterial({vertexShader:S.flame.vs,fragmentShader:S.flame.fs,uniforms:{uT:{value:0},uK:{value:0}},blending:AdditiveBlending,depthWrite:false,transparent:true});
    const c=add(new CylinderGeometry(0.02,0.34,1,14,6,true).rotateX(-Math.PI/2).translate(0,0,-0.5),fm,n);c.position.z=-0.72;const c2=add(new CylinderGeometry(0.01,0.17,1,10,4,true).rotateX(-Math.PI/2).translate(0,0,-0.5),fm,n);c2.position.z=-0.72;c2.scale.set(1,1,0.6);
    noz.push({n,gl});flames.push({c,c2,m:fm})}
  const rack=[];for(const s of[-1,1])for(const x of[1.9,2.9]){const m=missile(false);m.position.set(s*x,0.78,-0.9-(x-1.9)*0.8);jet.add(m);rack.push(m)}
  let last=-1;
  G.userData={paint,skin,setColor(c){paint.color.set(c);skin.color.set(c)},
   update(v,dt,t,ready){
    const w=v.wing,b=smooth(0,0.62,w);
    if(Math.abs(w-last)>0.0005){last=w;body.geometry.userData.set(b);body.material[1]=b<0.2?glass:paint;body.material[2]=b<0.4?dark:paint;cab.geometry.userData.set(b);cab.visible=b>0.05;
      car.visible=w<0.5;const k=1-smooth(0,0.42,w);car.scale.set(1,k,1);sp.position.y=(1-k)*0.4;car.position.z=-b*0.8;
      jet.visible=w>0.12;const o=smooth(0.3,0.85,w),n=smooth(0.18,0.6,w),fi=smooth(0.45,0.95,w);
      for(const q of wings){q.w.scale.set(Math.max(0.02,o),1,0.45+0.55*o);q.w.position.set(q.s*(0.3+0.65*b),0.55+0.47*b,0)}
      for(const q of stab){q.t.scale.set(Math.max(0.02,fi),1,0.4+0.6*fi);q.t.position.z=-4.4*b-1.2*(1-b)}
      for(const q of fins){q.f.parent.position.set(q.s*(0.4+0.42*b),0.6+0.85*b,-3.3*b-1*(1-b));q.f.scale.set(Math.max(0.02,fi),1,1);q.f.rotation.z=Math.PI/2-q.s*0.36*fi}
      for(const q of pyl)q.scale.setScalar(Math.max(0.01,n));
      for(const q of noz){q.n.scale.setScalar(Math.max(0.01,n));q.n.position.set(q.n.position.x,0.5+0.56*b,-2.2-2.8*b)}
      const r=1-smooth(0.5,0.88,w);for(const q of wheels){q.w.scale.setScalar(Math.max(0.001,r));q.w.position.set(q.x*(0.7+0.3*r),q.r+(1-r)*0.6,q.z*(1+b*0.5));q.w.visible=r>0.01}
    }
    const vf=v.mode==='car'?v.vx*Math.sin(v.yaw)+v.vz*Math.cos(v.yaw):0;
    for(const q of wheels){q.s.rotation.x+=vf/q.r*dt;q.w.rotation.y=q.front?-v.steer*0.5/(1+Math.abs(vf)*0.03):0}
    const e=v.px||0,p=v.py||0;
    for(const q of ail)q.a.rotation.x=-p*0.22-q.s*e*0.4;
    for(const q of stab)q.t.rotation.x=-p*0.3-q.s*e*0.12;
    for(const r of rud)r.rotation.y=-e*0.3;
    const th=v.mode==='jet'?v.thrust:v.want?0.6*smooth(0.4,1,w):0,ab=v.mode==='jet'&&v.gas?1:0;
    for(const f of flames){f.m.uniforms.uT.value=t;f.m.uniforms.uK.value=Math.min(1.1,0.18+th*0.75);const l=(0.6+th*4.2+(ab&&v.nitro?1.6:0))*(0.93+Math.random()*0.14);f.c.scale.set(1,1,l);f.c2.scale.set(1,1,l*0.62)}
    red.emissiveIntensity=v.mode==='car'&&v.braking?3.0:0.9;
    rack.forEach((m,i)=>{m.visible=w>0.9&&i<ready});
   }};
  return G;
}
export function missile(live=true){
  const g=new Group(),m=(c,e)=>new MeshStandardMaterial({color:e?'#000':c,emissive:e?c:'#000',emissiveIntensity:e||0,roughness:0.4,metalness:0.3});
  const a=new Mesh(new CylinderGeometry(0.1,0.1,1.7,8).rotateX(Math.PI/2),m('#eef1fa'));g.add(a);const n=new Mesh(new ConeGeometry(0.1,0.36,8).rotateX(Math.PI/2),m('#ff3a4a'));n.position.z=1.03;g.add(n);
  for(const r of[0,1]){const f=new Mesh(new BoxGeometry(r?0.02:0.5,r?0.5:0.02,0.26),m('#4a5068'));f.position.z=-0.7;g.add(f)}
  if(live){const e=new Mesh(new SphereGeometry(0.16,8,6),m('#ffb040',6));e.position.z=-0.95;g.add(e)}
  return g;
}
