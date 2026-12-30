import {BufferGeometry,BufferAttribute,BoxGeometry,CylinderGeometry,SphereGeometry,TorusGeometry,mergeGeometries,Color} from './three.min.js';

export function part(g,col,e=0){
  if(g.index)g=g.toNonIndexed();for(const k of Object.keys(g.attributes))if(k!=='position'&&k!=='normal')g.deleteAttribute(k);const n=g.attributes.position.count,c=new Color(col),a=new Float32Array(n*4);
  for(let i=0;i<n;i++)a.set([c.r,c.g,c.b,e],i*4);g.setAttribute('aC',new BufferAttribute(a,4));return g;
}
export const box=(w,h,d,x,y,z,col,e)=>part(new BoxGeometry(w,h,d).translate(x,y,z),col,e);
export const ball=(r,x,y,z,col,e,sx=1,sy=1,sz=1,n=12)=>part(new SphereGeometry(r,n,Math.max(6,n>>1)).scale(sx,sy,sz).translate(x,y,z),col,e);
export const disc=(r,h,x,y,z,col,e,n=16)=>part(new CylinderGeometry(r,r,h,n).rotateX(Math.PI/2).translate(x,y,z),col,e);
export function wheelG(x,z,r,w=0.26,hi=true,rim='#c9d0de'){const s=Math.sign(x)||1,a=[part(new CylinderGeometry(r,r,w,hi?18:9).rotateZ(Math.PI/2).translate(x,r,z),'#17181d')];if(hi){a.push(part(new CylinderGeometry(r*0.64,r*0.60,0.05,12).rotateZ(-s*Math.PI/2).translate(x+s*w*0.5,r,z),rim),part(new CylinderGeometry(r*0.2,r*0.2,0.07,8).rotateZ(Math.PI/2).translate(x+s*w*0.52,r,z),'#3a3f4c'))}return a}

export const SPEC={
 sport:{z:[-2.24,-2.1,-1.7,-1.1,-0.45,0.2,0.75,1.15,1.65,2.02,2.2],w:[0.80,0.92,1.0,0.97,0.93,0.92,0.94,0.97,0.96,0.86,0.70],b:[0.74,0.88,0.95,0.92,0.87,0.85,0.82,0.79,0.71,0.60,0.50],
  r:[0,0,0.05,0.30,0.42,0.42,0.20,0,0,0,0],rw:[0.6,0.6,0.62,0.62,0.63,0.62,0.68,0.7,0.6,0.6,0.5],sill:0.22,wr:0.36,fz:1.38,rz:-1.36,ww:0.30,pil:[-0.62],crown:0.05},
 jeep:{z:[-2.15,-2.05,-1.9,-1.2,-0.4,0.35,0.62,0.95,1.5,1.95,2.08],w:[0.90,0.98,1.0,1.0,1.0,1.0,1.0,0.99,0.98,0.94,0.86],b:[1.02,1.16,1.18,1.18,1.18,1.17,1.16,1.14,1.12,1.06,0.92],
  r:[0,0.50,0.66,0.72,0.73,0.72,0.42,0,0,0,0],rw:[0.8,0.82,0.83,0.84,0.84,0.83,0.84,0.8,0.8,0.8,0.7],sill:0.42,wr:0.46,fz:1.32,rz:-1.3,ww:0.32,pil:[-1.12,-0.1],crown:0.03},
 retro:{z:[-2.45,-2.3,-1.9,-1.25,-0.7,0.1,0.55,0.95,1.6,2.15,2.32],w:[0.78,0.90,0.97,0.98,0.96,0.95,0.96,0.97,0.97,0.92,0.80],b:[0.82,0.92,0.94,0.94,0.93,0.92,0.91,0.90,0.89,0.84,0.72],
  r:[0,0,0,0.20,0.46,0.47,0.24,0,0,0,0],rw:[0.6,0.6,0.62,0.66,0.66,0.66,0.72,0.7,0.6,0.6,0.5],sill:0.27,wr:0.36,fz:1.45,rz:-1.42,ww:0.26,pil:[-0.32],crown:0.06},
 sedan:{z:[-2.25,-2.12,-1.75,-1.2,-0.55,0.25,0.75,1.2,1.7,2.08,2.24],w:[0.76,0.86,0.91,0.92,0.92,0.92,0.92,0.92,0.90,0.83,0.70],b:[0.80,0.93,0.97,0.96,0.94,0.92,0.90,0.87,0.80,0.70,0.58],
  r:[0,0,0.02,0.34,0.49,0.49,0.26,0,0,0,0],rw:[0.6,0.6,0.62,0.64,0.65,0.64,0.7,0.7,0.6,0.6,0.5],sill:0.25,wr:0.33,fz:1.38,rz:-1.38,ww:0.22,pil:[-0.32],crown:0.05},
 hatch:{z:[-1.95,-1.88,-1.6,-1.0,-0.4,0.25,0.72,1.1,1.5,1.82,1.94],w:[0.80,0.86,0.89,0.90,0.90,0.90,0.90,0.90,0.88,0.80,0.68],b:[0.84,0.96,1.0,0.99,0.97,0.95,0.93,0.89,0.82,0.70,0.58],
  r:[0,0.22,0.46,0.55,0.56,0.54,0.28,0,0,0,0],rw:[0.6,0.62,0.63,0.64,0.65,0.64,0.7,0.7,0.6,0.6,0.5],sill:0.25,wr:0.32,fz:1.2,rz:-1.2,ww:0.22,pil:[-0.35],crown:0.05},
 suv:{z:[-2.3,-2.2,-1.95,-1.2,-0.45,0.35,0.85,1.25,1.75,2.15,2.3],w:[0.86,0.94,0.97,0.98,0.98,0.98,0.98,0.97,0.96,0.90,0.78],b:[0.98,1.10,1.12,1.10,1.08,1.07,1.05,1.03,0.97,0.86,0.72],
  r:[0,0.30,0.54,0.62,0.64,0.62,0.30,0,0,0,0],rw:[0.68,0.7,0.72,0.73,0.74,0.73,0.78,0.76,0.7,0.7,0.6],sill:0.34,wr:0.39,fz:1.42,rz:-1.42,ww:0.25,pil:[-1.2,-0.28],crown:0.05},
 van:{z:[-1.95,-1.9,-1.75,-1.1,-0.3,0.5,1.0,1.4,1.72,1.88,1.95],w:[0.80,0.84,0.86,0.87,0.87,0.87,0.87,0.86,0.84,0.80,0.72],b:[0.98,1.02,1.03,1.03,1.02,1.01,1.0,0.99,0.92,0.80,0.66],
  r:[0,0.60,0.72,0.76,0.77,0.76,0.70,0.36,0.02,0,0],rw:[0.68,0.7,0.71,0.72,0.72,0.72,0.72,0.74,0.7,0.6,0.5],sill:0.28,wr:0.29,fz:1.24,rz:-1.24,ww:0.2,pil:[-1.0,-0.05,0.86],crown:0.04}};
const lerp=(a,b,t)=>a+(b-a)*t;
export function pch(X,Y,x){
  const n=X.length;if(x<=X[0])return Y[0];if(x>=X[n-1])return Y[n-1];let i=0;while(x>X[i+1])i++;const h=X[i+1]-X[i],t=(x-X[i])/h,d=k=>(Y[k+1]-Y[k])/(X[k+1]-X[k]),m=k=>{if(k===0)return d(0);if(k===n-1)return d(n-2);const a=d(k-1),b=d(k);return a*b<=0?0:2*a*b/(a+b)};
  const t2=t*t,t3=t2*t;return(2*t3-3*t2+1)*Y[i]+(t3-2*t2+t)*h*m(i)+(3*t2-2*t3)*Y[i+1]+(t3-t2)*h*m(i+1);
}
export const HALF=14;
export function section(S,z,arch=true){
  const W0=pch(S.z,S.w,z),yb=pch(S.z,S.b,z),r=Math.max(0,pch(S.z,S.r,z)),rw=pch(S.z,S.rw,z);let sill=S.sill,W=W0;
  const ends=Math.min(1,Math.min(z-S.z[0],S.z[S.z.length-1]-z)/0.3);sill+=(1-ends)*0.12;
  if(arch)for(const c of[S.fz,S.rz]){const R=S.wr*1.17,d=Math.abs(z-c);if(d<R)sill=Math.max(sill,S.wr+Math.sqrt(R*R-d*d));if(d<R*1.5)W+=0.035*(1-(d/(R*1.5))**2)}
  sill=Math.min(sill,yb-0.07);const h=yb-sill,g=Math.min(1,r/0.12),P=[],rx=lerp(W*0.80,rw,g),ry=yb+r;
  P.push([0,sill],[W*0.86,sill],[W*0.985,sill+0.03],[W,sill+h*0.42],[W*0.992,sill+h*0.72],[W*0.95,yb-0.035],[W*0.90,yb+0.004]);
  P.push([lerp(W*0.80,W*0.875,g),yb+0.018*(1-g)+0.012]);
  P.push([lerp(W*0.70,lerp(W*0.875,rx,0.93),g),lerp(yb+0.028,ry-0.055,g)]);
  const c=S.crown;for(const[q,k]of[[0.90,0.25],[0.72,0.6],[0.42,0.88],[0.16,0.98],[0,1]])P.push([lerp(W*0.72,rx,g)*q,ry+c*k*lerp(0.7,1,g)]);
  return{P,r,yb,sill,W};
}
export function stations(S,hi){
  const a=S.z[0],b=S.z[S.z.length-1],Z=new Set();const n=hi?26:9;for(let i=0;i<=n;i++)Z.add(+(a+(b-a)*i/n).toFixed(3));
  if(hi){for(const c of[S.fz,S.rz]){const R=S.wr*1.17;for(const k of[-1.001,-0.97,-0.85,-0.6,-0.3,0,0.3,0.6,0.85,0.97,1.001])Z.add(+(c+R*k).toFixed(3))}for(const p of S.pil){Z.add(+(p-0.05).toFixed(3));Z.add(+(p+0.05).toFixed(3))}Z.add(+(a+0.04).toFixed(3));Z.add(+(b-0.04).toFixed(3))}
  const L=[...Z].sort((x,y)=>x-y);return L.filter((z,i)=>!i||z-L[i-1]>0.012);
}
export function region(S,A,B,za,zb,j){
  if(j===0)return 2;const zm=(za+zb)/2,r=Math.min(A.r,B.r),R=Math.max(A.r,B.r),sl=Math.abs(A.r+A.yb-B.r-B.yb)/Math.max(0.01,zb-za);
  if(j===7&&r>0.13&&!S.pil.some(p=>Math.abs(zm-p)<0.05))return 1;
  if(j>=9&&R>0.09&&sl>0.30)return 1;return 0;
}
export function shell(S,hi){
  const Z=stations(S,hi),C=Z.map(z=>section(S,z,hi)),v=[],g=[[],[],[]],V=(i,j)=>{const k=j<HALF?j:26-j,p=C[i].P[k],s=j<HALF?1:-1;return[p[0]*s,p[1],Z[i]]};
  const N=26,pos=[],ix=[[],[],[]];for(let i=0;i<Z.length;i++)for(let j=0;j<N;j++)pos.push(...V(i,j));
  for(let i=0;i<Z.length-1;i++)for(let j=0;j<N;j++){const n=(j+1)%N,a=i*N+j,b=i*N+n,c=a+N,d=b+N,k=j<13?j:25-j,q=region(S,C[i],C[i+1],Z[i],Z[i+1],k);ix[q].push(a,b,c,c,b,d)}
  const e=(Z.length-1)*N;for(let j=1;j<N-1;j++){ix[0].push(0,j+1,j);ix[0].push(e,e+j,e+j+1)}
  const all=new BufferGeometry();all.setAttribute('position',new BufferAttribute(new Float32Array(pos),3));all.setIndex(ix[0].concat(ix[1],ix[2]));all.computeVertexNormals();const nr=all.attributes.normal;
  return ix.map(I=>{const p=new Float32Array(I.length*3),n=new Float32Array(I.length*3);I.forEach((q,i)=>{for(let k=0;k<3;k++){p[i*3+k]=pos[q*3+k];n[i*3+k]=nr.array[q*3+k]}});const o=new BufferGeometry();o.setAttribute('position',new BufferAttribute(p,3));o.setAttribute('normal',new BufferAttribute(n,3));return o});
}
const PAINT='#ffffff';
export function car(name,hi=true){
  const S=SPEC[name],[p,g,d]=shell(S,hi),a=[part(p,PAINT,-1),part(g,'#16222f'),part(d,'#101116')],zf=S.z.at(-1),zb=S.z[0],yf=pch(S.z,S.b,zf-0.15),yr=pch(S.z,S.b,zb+0.1),wf=pch(S.z,S.w,zf-0.12),wb=pch(S.z,S.w,zb+0.06);
  for(const x of[-1,1])for(const z of[S.fz,S.rz])a.push(...wheelG(x*(pch(S.z,S.w,z)-S.ww*0.42),z,S.wr,S.ww,hi));
  for(const x of[-1,1]){
    a.push(hi?ball(0.17,x*(wf-0.2),yf-0.13,zf-0.10,'#fff4dc',2.2,1.15,0.72,0.8,10):box(0.34,0.16,0.1,x*(wf-0.2),yf-0.13,zf-0.02,'#fff4dc',2.2));
    a.push(box(0.36,0.13,0.07,x*(wb-0.2),yr-0.16,zb-0.005,'#ff2030',1.8));
    if(hi){a.push(box(0.15,0.12,0.10,x*(pch(S.z,S.w,0.62)+0.07),pch(S.z,S.b,0.62)+0.09,0.62,PAINT,-1));for(const q of S.pil)a.push(box(0.012,0.4*(S.b[4]-S.sill)/0.62,0.018,x*(pch(S.z,S.w,q)+0.002),S.sill+(S.b[4]-S.sill)*0.56,q,'#20222a'),box(0.03,0.035,0.15,x*(pch(S.z,S.w,q-0.2)+0.008),S.b[4]-0.12,q-0.2,'#d6dbe6'))}
  }
  if(hi)a.push(box(wf*1.05,0.15,0.06,0,S.sill+0.16,zf-0.035,'#15171d'),box(0.5,0.12,0.03,0,S.sill+0.17,zf+0.005,'#f4f6fb'),box(0.5,0.12,0.03,0,yr-0.34,zb-0.02,'#f4f6fb'),box(wb*1.4,0.13,0.08,0,S.sill+0.12,zb+0.02,'#22252e'));
  return a;
}
export const merge=a=>mergeGeometries(a.map(g=>{for(const k of Object.keys(g.attributes))if(!['position','normal','aC'].includes(k))g.deleteAttribute(k);return g.index?g.toNonIndexed():g}));
export function hull(rows){
  const v=[];const q=(a,b,c,d)=>v.push(...a,...b,...c,...a,...c,...d);
  const R=rows.map(([z,w0,w1,y0,y1])=>[[-w0,y0,z],[w0,y0,z],[w1,y1,z],[-w1,y1,z]]);
  for(let i=0;i<R.length-1;i++)for(let k=0;k<4;k++){const n=(k+1)%4;q(R[i][k],R[i][n],R[i+1][n],R[i+1][k])}
  q(R[0][0],R[0][3],R[0][2],R[0][1]);const e=R[R.length-1];q(e[0],e[1],e[2],e[3]);
  const g=new BufferGeometry();g.setAttribute('position',new BufferAttribute(new Float32Array(v),3));g.computeVertexNormals();return g;
}
export function taxi(hi){return[...car('sedan',hi),box(0.62,0.16,0.2,0,1.52,-0.15,'#ffd21f',1.1),...(hi?[-1,1].flatMap(x=>[...Array(9)].map((_,i)=>box(0.012,0.09,0.13,x*0.927,0.70+(i&1)*0.09,-0.9+i*0.2,'#16171c'))):[])]}
export function truck(hi){const a=[
  part(hull([[1.7,1.12,1.10,0.55,1.7],[3.2,1.12,1.08,0.5,1.7],[3.5,1.02,0.98,0.55,1.5]]),PAINT,-1),part(hull([[1.72,1.08,0.98,1.7,2.5],[2.5,1.08,0.98,1.7,2.55],[3.2,1.06,0.94,1.68,1.8]]),'#16222f'),part(hull([[1.7,1.0,0.94,2.48,2.62],[2.55,1.0,0.92,2.52,2.64]]),PAINT,-1),
  box(2.36,2.3,5.0,0,2.05,-1.0,'#f3efe4'),box(2.4,0.34,5.02,0,1.55,-1.0,PAINT,-1),box(1.7,0.22,6.6,0,0.75,-0.1,'#22252e')];
  for(const z of[2.55,-1.7,-2.75])for(const x of[-1,1])a.push(...wheelG(x*1.0,z,0.46,0.3,hi));for(const x of[-1,1])a.push(hi?ball(0.17,x*0.76,0.98,3.46,'#fff4dc',2.2,1.1,1,0.6,10):box(0.3,0.26,0.1,x*0.76,0.98,3.48,'#fff4dc',2.2),box(0.26,0.2,0.05,x*0.95,0.85,-3.52,'#ff2030',1.8));return a}
export function bus(hi){const a=[
  part(hull([[-4.85,1.18,1.16,0.42,1.35],[-4.7,1.25,1.25,0.36,1.35],[4.6,1.25,1.25,0.36,1.35],[4.85,1.16,1.14,0.42,1.35]]),PAINT,-1),part(hull([[-4.8,1.14,1.08,1.35,2.6],[4.3,1.24,1.16,1.35,2.6],[4.8,1.12,1.02,1.35,2.45]]),'#1a2836'),part(hull([[-4.82,1.18,1.0,2.55,2.95],[4.35,1.2,1.02,2.55,2.95],[4.8,1.08,0.9,2.42,2.7]]),'#f6f4ec'),box(1.6,0.28,0.08,0,2.62,4.72,'#ffb02a',1.5),box(2.53,0.1,9.2,0,1.33,0,'#f6f4ec')];
  if(hi)for(const x of[-1,1])for(let i=0;i<6;i++)a.push(box(0.05,1.2,0.10,x*1.2,1.97,-3.6+i*1.45,'#f6f4ec'));
  for(const z of[3.0,-2.9])for(const x of[-1,1])a.push(...wheelG(x*1.12,z,0.48,0.3,hi));for(const x of[-1,1])a.push(hi?ball(0.2,x*0.84,0.82,4.8,'#fff4dc',2.2,1.1,0.8,0.5,10):box(0.36,0.24,0.1,x*0.84,0.82,4.84,'#fff4dc',2.2),box(0.2,0.5,0.06,x*0.98,1.1,-4.86,'#ff2030',1.8));return a}
// «Буксирыч»: оранжево-фиолетовый эвакуатор с глазами-фарами
const eye=(x,y,z,r,look=0,lid=null)=>[disc(r*1.22,0.10,x,y,z,'#e8ecf5'),ball(r,x,y,z+0.03,'#ffffff',0,1,1,0.42,16),ball(r*0.56,x+look,y,z+r*0.30,'#5a3d1a',0,1,1,0.42,12),ball(r*0.30,x+look,y,z+r*0.46,'#0c0d12',0,1,1,0.42,10),ball(r*0.13,x+look+r*0.16,y+r*0.2,z+r*0.60,'#ffffff',1,1,1,0.5,8),...(lid?[part(new SphereGeometry(r*1.10,16,8,0,Math.PI*2,0,Math.PI*lid.a).scale(1,1,0.55).rotateX(0.35).translate(x,y,z+0.03),lid.c)]:[])];
export {eye};
export function tow(){const O='#ff8a1c',Y='#ffd21f',U='#6a3fd0',a=[
  part(new SphereGeometry(1.18,18,10).scale(0.98,0.82,0.86).translate(0,1.42,1.92),O),box(2.2,0.95,1.7,0,1.05,1.75,O),part(hull([[1.2,0.98,0.86,1.55,2.3],[1.9,1.0,0.86,1.55,2.36],[2.72,0.92,0.72,1.5,1.98]]),'#16222f'),part(new SphereGeometry(0.98,16,6,0,Math.PI*2,0,Math.PI/2).scale(1,0.34,0.86).translate(0,2.26,1.72),O),
  box(2.3,0.34,4.3,0,0.92,-1.2,U),box(2.34,0.1,4.34,0,1.12,-1.2,Y),box(0.34,0.34,2.9,0,1.75,-1.7,Y),box(0.4,1.0,0.4,0,1.45,-0.35,U),part(new BoxGeometry(0.26,0.26,2.3).rotateX(0.5).translate(0,2.2,-2.4),Y),part(new CylinderGeometry(0.03,0.03,1.0,6).translate(0,2.15,-3.36),'#30343f'),part(new TorusGeometry(0.17,0.055,8,14,4.4).rotateZ(2.2).translate(0,1.52,-3.36),'#ff3d55'),
  box(2.36,0.26,0.24,0,0.62,2.78,Y),part(new TorusGeometry(0.42,0.055,8,18,Math.PI).rotateZ(Math.PI).translate(0,1.02,2.78),'#7a2410'),disc(0.14,0.12,0,1.25,2.88,'#ff5a4a')];
  for(const x of[-1,1]){a.push(...eye(x*0.58,1.42,2.72,0.32),...wheelG(x*0.98,1.8,0.44,0.32,true,Y),...wheelG(x*0.98,-2.2,0.44,0.32,true,Y),ball(0.19,x*0.44,2.72,1.7,'#ffb020',x>0?4.3:4.6,1,0.8,1,10),box(0.24,0.16,0.05,x*0.9,0.95,-3.38,'#ff2030',1.8))}return a}
// «Капитан Виу»: бело-бирюзовый патрульный внедорожник
export function patrol(){const a=car('suv',true).map((g,i)=>{if(g.attributes.aC.array[3]<0){const c=new Color('#f4f8ff');for(let k=0;k<g.attributes.aC.count;k++)g.attributes.aC.setXYZW(k,c.r,c.g,c.b,0)}return g});
  a.push(box(0.03,0.26,2.5,0.992,0.78,-0.1,'#00a99a'),box(0.03,0.26,2.5,-0.992,0.78,-0.1,'#00a99a'),box(1.3,0.10,0.34,0,1.78,-0.1,'#20242e'),box(0.52,0.17,0.3,0.36,1.9,-0.1,'#ff3040',4.6),box(0.52,0.17,0.3,-0.36,1.9,-0.1,'#2a7bff',4.6),box(0.22,0.17,0.3,0,1.9,-0.1,'#ffffff',1.2),
   part(new TorusGeometry(0.24,0.04,6,14,Math.PI*0.8).rotateZ(Math.PI*1.1).translate(0,0.80,2.29),'#0b5c55'),box(1.72,0.12,0.16,0,0.42,2.32,'#00a99a'));
  for(const x of[-1,1])a.push(...eye(x*0.52,0.93,2.2,0.235),part(new BoxGeometry(0.46,0.075,0.09).rotateZ(-x*0.16).translate(x*0.52,1.20,2.24),'#0b5c55'));return a}
// «Дед Хлопок»: великан — хлопкоуборочный комбайн с ватными усами
export function harvester(){const C='#59b7e8',K='#fff3d6',Y='#ffc928',W='#ffffff',cot=(x,y,z,r)=>ball(r,x,y,z,W,0,1,0.86,1,10),body=[
  box(6.4,2.6,8.6,0,3.0,-0.6,C),part(hull([[3.4,3.3,3.1,1.7,4.3],[5.1,2.9,2.5,1.9,3.9]]),C),box(6.6,0.4,8.8,0,1.75,-0.6,K),box(6.9,3.0,5.6,0,5.8,-2.3,K),box(6.5,2.2,5.8,0,5.8,-2.3,'#cfe8f5'),box(3.6,1.9,2.2,0,5.3,2.1,'#16222f'),box(3.9,0.35,2.5,0,6.4,2.1,Y),box(0.34,2.3,0.34,2.6,7.4,0.9,'#5a6272')];
  for(let i=0;i<34;i++){const a=i*2.4,r=0.6+(i%5)*0.55;body.push(cot(Math.cos(a)*r*1.05,7.3+((i*37)%10)*0.09-r*0.12,-2.3+Math.sin(a)*r*0.8,0.85+((i*13)%7)*0.06))}
  const head=[box(9.2,0.5,0.8,0,1.5,5.7,Y)];for(let i=0;i<6;i++){const x=-3.9+i*1.56;head.push(part(new SphereGeometry(0.62,12,8).scale(0.9,0.62,2.3).translate(x,0.95,6.6),i&1?Y:'#ff8a5c'))}
  const face=[];for(const s of[-1,1])face.push(...eye(s*1.25,4.75,4.55,0.92),cot(s*1.25,6.05,4.75,0.34),cot(s*0.78,5.95,4.8,0.28),cot(s*1.72,5.95,4.7,0.28),box(1.5,1.9,1.2,s*1.25,4.4,3.85,C),cot(s*0.45,2.55,5.15,0.46),cot(s*1.05,2.42,5.05,0.42),cot(s*1.6,2.52,4.9,0.33),cot(s*2.05,2.72,4.7,0.24));face.push(ball(0.42,0,3.05,5.15,'#ff8a5c'));
  const lids=[-1,1].map(s=>part(new SphereGeometry(1.05,18,10).scale(1,1,0.55).translate(s*1.25,4.75,4.60),C));
  const wh=[];for(const s of[-1,1]){wh.push(...wheelG(s*3.5,2.4,1.55,1.1,true,Y),...wheelG(s*3.3,-3.7,1.05,0.8,true,Y))}
  return{body:merge([...body,...face,...wh]),head:merge(head),lids:merge(lids)}}
