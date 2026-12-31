import {BufferGeometry,BufferAttribute,CylinderGeometry,SphereGeometry,TorusGeometry,ConeGeometry,BoxGeometry,Matrix4} from './three.min.js';
import {part,box,merge,hull,ball} from './bodies.js';
import {LM} from './world.js';
const cyl=(r0,r1,h,x,y,z,col,e=0,n=24)=>part(new CylinderGeometry(r0,r1,h,n).translate(x,y+h/2,z),col,e);
const dome=(r,h,x,y,z,col,e=0,n=28)=>part(new SphereGeometry(r,n,12,0,Math.PI*2,0,Math.PI/2).scale(1,h/r,1).translate(x,y,z),col,e);
const ring=(r,t,x,y,z,col,e=0)=>part(new TorusGeometry(r,t,8,40).rotateX(Math.PI/2).translate(x,y,z),col,e);
const IVORY='#f7f2e6',GOLD='#ffcf4a',GLASS='#3f93bd';
const oct=(r0,r1,h,y,col,e=0)=>part(new CylinderGeometry(r1,r0,h,8).rotateY(Math.PI/8).translate(0,y+h/2,0),col,e);
const beam=(a,b,t,col,e)=>{const d=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],l=Math.hypot(...d);return part(new CylinderGeometry(t,t,l,6).rotateZ(-Math.atan2(Math.hypot(d[0],d[2]),d[1])).rotateY(-Math.atan2(d[2],d[0])).translate((a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2),col,e)};
const M={
 tower(){const a=[cyl(9,13,6,0,0,0,IVORY)];for(let k=0;k<12;k++)a.push(cyl(8.6-k*0.36,9-k*0.36,18,0,6+k*18,0,k&1?'#ff7a4a':'#f7f8fb'));
  a.push(cyl(18,9,8,0,190,0,'#3b6f9c'),cyl(18.4,18.4,3,0,198,0,'#ffd98a',1),cyl(15,18,7,0,201,0,'#f7f8fb'),ring(18.8,0.7,0,199.5,0,GOLD),cyl(1.2,3.4,70,0,222,0,'#ff7a4a',0,12));
  for(let k=0;k<5;k++){const t=k/5*6.283;a.push(part(new ConeGeometry(2.6,11,4).rotateZ(-t).translate(Math.sin(t)*6,292+Math.cos(t)*6,0),'#ffd23f',1))}a.push(ball(4.6,0,292,0,'#ffd23f',1));return a},
 needle(){const a=[box(74,24,74,0,12,0,IVORY),box(76,1.6,76,0,24.4,0,GOLD)],T=[[31,27,126,24],[27,21,120,150],[21,14,90,270],[14,6,44,360]];
  for(const[r0,r1,h,y]of T){a.push(oct(r0,r1,h,y,GLASS),oct(r1+1.6,r1+1.6,2.4,y+h-1.2,'#eef6fb'));const n=Math.round(h/9);for(let k=1;k<n;k++){const r=r0+(r1-r0)*k/n+0.35;a.push(oct(r,r,1.5,y+h*k/n,'#dcecf5'))}for(let k=0;k<8;k++){const t=k/8*6.283+Math.PI/8;a.push(beam([Math.sin(t)*(r0+0.3),y,Math.cos(t)*(r0+0.3)],[Math.sin(t)*(r1+0.3),y+h,Math.cos(t)*(r1+0.3)],0.8,'#ffffff'))}}
  a.push(cyl(0.3,1.8,50,0,404,0,'#ffffff',0,10),ball(2.4,0,456,0,'#ff5a7a',1));return a},
 wheel(){const a=[box(60,3,20,0,1.5,0,IVORY),box(61,0.8,21,0,3.2,0,'#ff5a7a')];for(const s of[-1,1]){a.push(beam([-19,2,s*9],[0,52,s*5],1.5,'#ffffff'),beam([19,2,s*9],[0,52,s*5],1.5,'#ffffff'),beam([-10,28,s*7],[10,28,s*7],0.8,'#ffd23f'))}a.push(part(new CylinderGeometry(2.4,2.4,13,16).rotateX(Math.PI/2).translate(0,52,0),'#ffd23f'));return a},
 square(){const a=[cyl(14,14.6,1.4,0,0,0,'#f0e8d8',0,40),cyl(13,13,0.1,0,1.4,0,'#4cc3ee',0,40),cyl(5,6,3,0,1.4,0,'#f0e8d8'),cyl(5.6,5.6,0.2,0,4.4,0,'#4cc3ee')];for(let i=0;i<10;i++){const t=i/10*6.283;a.push(beam([Math.sin(t)*2,4,Math.cos(t)*2],[Math.sin(t)*7,9,Math.cos(t)*7],0.28,'#c9f1ff'),beam([Math.sin(t)*7,9,Math.cos(t)*7],[Math.sin(t)*10.5,1.5,Math.cos(t)*10.5],0.28,'#c9f1ff'))}
  a.push(cyl(0.6,1,9,0,4.4,0,GOLD),ball(3.2,0,16,0,'#ffd23f',1));for(let i=0;i<8;i++){const t=i/8*6.283;a.push(part(new ConeGeometry(0.9,4.4,4).rotateZ(-t).translate(Math.sin(t)*4.8,16+Math.cos(t)*4.8,0),'#ff8a2a',1))}return a},
 stadium(){const a=[];for(let i=0;i<48;i++){const t=i/48*6.283,x=Math.sin(t),z=Math.cos(t),g=(w,h,d,y,r,c)=>part(new BoxGeometry(w,h,d).rotateY(t).translate(x*r*0.86,y,z*r),c);a.push(g(13.6,22,3,11,104,i&1?'#e8dcc0':IVORY),g(12.6,3,28,8,88,'#2f7fd0'),g(11.6,3,14,4,74,'#ffffff'),g(13.8,1,30,23,90,'#f7fafd'))}a.push(box(72,0.4,108,0,0.3,0,'#4bb23a'));for(let i=0;i<5;i++)a.push(box(72,0.42,10.8,0,0.31,-43+i*21.6,'#5cc548'));return a},
 circus(){const a=[cyl(34,35,9,0,0,0,'#ffffff',0,36),cyl(35.5,35.5,1.2,0,9,0,'#ff4d6d',0,36),dome(33,13,0,10,0,'#2f9be0',0,36),cyl(6,7,3,0,22,0,GOLD),dome(6,4,0,25,0,'#ff4d6d')];for(let i=0;i<18;i++){const t=i/18*6.283;a.push(box(5,6,0.6,Math.sin(t)*34.9,4,Math.cos(t)*34.9,i&1?'#ffc928':'#ff7ab0'))}return a}};
export function wheelRing(){const a=[],C=['#ff5a7a','#ffc928','#2ed3a0','#35b8ff','#a06bff','#ff8a2a'];for(const s of[-1,1]){a.push(part(new TorusGeometry(44,0.7,6,64).translate(0,0,s*3.4),'#ffffff'),part(new TorusGeometry(30,0.4,6,48).translate(0,0,s*3.4),'#ffffff'));for(let i=0;i<18;i++){const t=i/18*6.283;a.push(beam([0,0,s*3.4],[Math.cos(t)*44,Math.sin(t)*44,s*3.4],0.3,C[i%6]))}}
  for(let i=0;i<18;i++){const t=i/18*6.283,x=Math.cos(t)*44,y=Math.sin(t)*44;a.push(part(new CylinderGeometry(0.4,0.4,7,6).rotateX(Math.PI/2).translate(x,y,0),'#ffffff'),part(new SphereGeometry(3,12,8).translate(x*1.03,y*1.03,0),C[i%6]),part(new CylinderGeometry(3.05,3.05,1.6,12).rotateX(Math.PI/2).translate(x*1.03,y*1.03,0),'#eaf6ff'))}return merge(a)}
export function bridge(){
  const a=[],top=60,K=-1;for(const s of[-1,1]){for(const u of[-70,70]){a.push(box(3,66,3,u,31,s*15.6,'#ffffff',K),box(3.8,2,3.8,u,64.6,s*15.6,'#fff3d6'),ball(1.1,u,66.6,s*15.6,'#ffe08a',1))}
    const y=x=>{const q=Math.abs(x);return q<=70?14+(top-14)*(q/70)**2:top-(top-2)*((q-70)/62)**0.8};let p=null;for(let x=-132;x<=132;x+=11){const c=[x,y(x),s*15.6];if(p)a.push(beam(p,c,0.42,'#ffffff',K));p=c;const dk=7.4*Math.max(0,Math.min(1,(126-Math.abs(x))/70));if(c[1]>dk+1.5)a.push(box(0.22,c[1]-dk,0.22,x,(c[1]+dk)/2,s*15.6,'#f4f6fb'))}}
  for(const u of[-70,70])for(const h of[24,44,60])a.push(box(2.2,3,30,u,h,0,'#ffffff',K));return merge(a);
}
export function landmarks(){
  const out=[];for(const id in M){const l=LM[id],g=merge(M[id]()),m=new Matrix4().set(l.c,0,-l.s,l.x,0,1,0,0,l.s,0,l.c,l.z,0,0,0,1);g.applyMatrix4(m);out.push(g)}
  return merge(out);
}
