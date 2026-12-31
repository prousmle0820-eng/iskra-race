export function hash(a,b=0,c=0,d=0){
  let h=Math.imul(a|0,374761393)^Math.imul(b|0,668265263)^Math.imul(c|0,2147483629)^Math.imul(d|0,1274126177);
  h=Math.imul(h^(h>>>13),1274126177);h=Math.imul(h^(h>>>15),0x5bd1e995);return((h^(h>>>16))>>>0)/4294967296;
}
export const P=140,N=84,S=N*P,HW=13.5,EDGE=17;
const T0=HW+1,FLOOR=3.05,isBridge=j=>j%7===3;
export const RIVERS=[22,62];
const river=i=>RIVERS.some(r=>i===r||i===r+1);
const AREAS={park:[40,20,44,36,28],field:[72,12,75,15],stadium:[29,8,31,10]};
const SPOTS={square:[45,44],tower:[33,31],needle:[43,60],wheel:[25,55],circus:[55,26]};
const C=(i,j)=>[(i+0.5)*P,(j+0.5)*P],inA=(a,i,j)=>i>=a[0]&&i<a[2]&&j>=a[1]&&j<a[3];
const lm=(id,name)=>{const[x,z]=C(...SPOTS[id]);return{id,name,x,z,a:0}};
export const LM=[lm('square','Площадь Огней'),lm('tower','Звёздная башня'),lm('needle','Башня Облаков'),lm('wheel','Колесо обозрения'),lm('circus','Цирк'),{id:'stadium',name:'Стадион',x:30*P,z:9*P,a:0}];
export const FIELD=[73.5*P,13.5*P,190],PARKC=[42*P,28*P];

const cut=(a,line,k,v)=>{const[l0,l1,k0,k1]=v?[a[0],a[2],a[1],a[3]]:[a[1],a[3],a[0],a[2]];return line>l0&&line<l1&&k>=k0&&k<k1&&!(!v&&line===a[4])};
const areas=Object.values(AREAS);
const HX=(i,j)=>i>=0&&i<N&&!(river(i)&&!isBridge(j))&&!areas.some(a=>cut(a,j,i,false));
const VZ=(i,j)=>j>=0&&j<N&&!RIVERS.some(r=>i===r+1)&&!areas.some(a=>cut(a,i,j,true));

export const names=[],E=[],J=[];
const nm=new Map(),nid=n=>{if(!nm.has(n)){nm.set(n,names.length);names.push(n)}return nm.get(n)};
const AV={22:'Закатная набережная',24:'Солнечная набережная',62:'Лунная набережная',64:'Рассветная набережная',40:'Парковая авеню',45:'Проспект Небоскрёбов'};
const BN=[['Северный','Ледяной','Облачный','Зелёный','Парковый','Звёздный','Центральный','Радужный','Золотой','Красный','Морской','Южный'],['Снежный','Синий','Лесной','Птичий','Высокий','Весёлый','Большой','Солнечный','Серебряный','Оранжевый','Рыбацкий','Летний']];
export const BRIDGES=[];
{
  const id=new Int32Array((N+1)*(N+1)).fill(-1),K=(i,j)=>j*(N+1)+i;
  for(let j=0;j<=N;j++)for(let i=0;i<=N;i++){
    const w=HX(i-1,j),e=HX(i,j),n=VZ(i,j-1),s=VZ(i,j);if((w||e)+(n||s)<2)continue;
    const x=i*P,z=j*P,h=HW,t=T0,q=[];
    if(n)q.push([x-h,z-t],[x+h,z-t]);else q.push([x-h,z-h],[x+h,z-h]);if(e)q.push([x+t,z-h],[x+t,z+h]);else q.push([x+h,z-h],[x+h,z+h]);
    if(s)q.push([x+h,z+t],[x-h,z+t]);else q.push([x+h,z+h],[x-h,z+h]);if(w)q.push([x-t,z+h],[x-t,z-h]);else q.push([x-h,z+h],[x-h,z-h]);
    id[K(i,j)]=J.length;J.push({x,z,hull:q.filter((p,k)=>{const o=q[(k+1)%q.length];return p[0]!==o[0]||p[1]!==o[1]})});
  }
  const walk=(v,line)=>{let a=-1,p0=0;const name=v?AV[line]||`${line+1}-я авеню`:`${line+1}-я улица`;
    for(let k=0;k<=N;k++){const at=v?K(line,k):K(k,line),q=v?[line*P,k*P]:[k*P,line*P],before=v?VZ(line,k-1):HX(k-1,line);
      if(!before)a=-1;
      if(id[at]>=0){if(a>=0){const L=k*P-p0,r=v?-1:RIVERS.indexOf(p0/P),hump=[];let n=name;
          if(r>=0){hump.push([L/2,L/2-35]);n=BN[r][(line-3)/7]+' мост';BRIDGES.push({x:(p0+k*P)/2,z:line*P,k:BRIDGES.length})}
          E.push({a,b:id[at],cls:v?4:3,name:nid(n),ta:T0,tb:T0,hump,p:[v?[line*P,p0]:[p0,line*P],q]})}
        a=id[at];p0=k*P}}};
  for(let l=0;l<=N;l++){walk(false,l);walk(true,l)}
}

const polys=()=>({p:[],i:[],add(o){const b=this.p.length;this.p.push(...o);for(let k=2;k<o.length;k++)this.i.push(b,b+k-1,b+k)},rect(x0,z0,x1,z1){this.add([[x0,z0],[x1,z0],[x1,z1],[x0,z1]])},oval(x,z,a,b,n=36){this.add([...Array(n)].map((_,k)=>{const t=k/n*Math.PI*2,q=1+0.09*Math.sin(t*3+x);return[x+Math.cos(t)*a*q,z+Math.sin(t)*b*q]}))}});
export const LAND={x0:-90,x1:S+90,z0:-90,z1:S+470};
export const park=polys(),water=polys(),apron=polys(),sea=polys(),trees=[];
export const runway=[[S/2-1300,S+330,S/2+1300,S+330,30]];
export const taxi=[[[S/2-1250,S+235],[S/2+1250,S+235]],[[S/2-1250,S+235],[S/2-1250,S+330]],[[S/2+1250,S+235],[S/2+1250,S+330]],[[S/2,S+215],[S/2,S+330]]];
for(let k=-2;k<2;k++)apron.rect(S/2+k*210,S+95,S/2+k*210+210,S+225);
{const F=15000,L=LAND;sea.rect(-F,-F,S+F,L.z0);sea.rect(-F,L.z1,S+F,S+F);sea.rect(-F,L.z0,L.x0,L.z1);sea.rect(L.x1,L.z0,S+F,L.z1)}
for(const r of RIVERS)water.rect(r*P+19,LAND.z0,(r+2)*P-19,LAND.z1);
const lakes=[];
{const[a,b,c,d,m]=AREAS.park;for(const[z0,z1]of[[b,m],[m,d]]){park.rect(a*P+EDGE,z0*P+EDGE,c*P-EDGE,z1*P-EDGE);const x=(a+c)/2*P+(z0===b?55:-50),z=(z0+z1)/2*P;lakes.push([x,z,115,235]);water.oval(x,z,115,235)}
 const L=(c-a)*(d-b)*62;for(let k=0;k<L;k++){const x=a*P+24+hash(k,1,5)*((c-a)*P-48),z=b*P+24+hash(k,2,5)*((d-b)*P-48);if(Math.abs(z-m*P)<24||lakes.some(l=>Math.hypot((x-l[0])/l[2],(z-l[1])/l[3])<1.16))continue;trees.push([x,z])}}

const CORES=[[43.5*P,59*P,760,235],[46*P,44*P,700,255],[35*P,14*P,460,150],[52*P,74*P,430,130],[56*P,30*P,380,110],[11*P,42*P,560,175],[73*P,50*P,600,185],[10*P,70*P,420,120],[74*P,74*P,430,130],[9*P,12*P,400,110]];
export const base=[],upper=[];
const box=(L,x,z,w,d,a,y0,y1,kind,seed)=>L.push([x,z,w,d,a,y0,y1,kind,seed]);
function split(r,out,k,big){
  const w=r[2]-r[0],d=r[3]-r[1],m=Math.max(w,d);
  if(m<big||(m<big*1.8&&hash(k,r[0]*7,r[1]*7,7)<0.3)){out.push(r);return}
  const f=0.4+hash(k,r[0]*3,r[1]*5,9)*0.2;
  if(w>d){const q=r[0]+w*f;split([r[0],r[1],q-2.5,r[3]],out,k*2+1,big);split([q+2.5,r[1],r[2],r[3]],out,k*2+2,big)}
  else{const q=r[1]+d*f;split([r[0],r[1],r[2],q-2.5],out,k*2+1,big);split([r[0],q+2.5,r[2],r[3]],out,k*2+2,big)}
}
const fl=h=>Math.max(1,Math.round(h/FLOOR))*FLOOR;
function tower(x,z,w,d,h,s,t){
  const m=Math.min(w,d);
  if(t<0.32){const b=fl(h*0.3),c=fl(h*(0.72+0.2*s)),i=m*0.26;box(base,x,z,w,d,0,0,b,0,s);box(upper,x,z,w-i,d-i,0,b,c,0,s);box(upper,x,z,w-i*2,d-i*2,0,c,h,0,s);if(h>120&&s>0.35)box(upper,x,z,1.2,1.2,0,h,h*1.1+12,3,s)}
  else if(t<0.52){const b=fl(h*0.2),c=fl(h*0.76);box(base,x,z,w,d,0,0,b,0,s);let y=c,k=0.8;box(upper,x,z,w*k,d*k,0,b,c,0,s);for(let q=0;q<4;q++){k-=0.14;const y1=q===3?h:fl(y+(h-y)*0.42);if(y1<=y)continue;box(upper,x,z,w*k,d*k,0,y,y1,0,s);y=y1}box(upper,x,z,1.6,1.6,0,h,h*1.14+10,3,s)}
  else if(t<0.66&&m>24){const b=fl(12+s*14),q=m*0.7;box(base,x,z,w,d,0,0,b,0,s);box(upper,x,z,q,q,0,b,h,0,s);box(upper,x,z,q,q,Math.PI/4,b,fl(h*0.94),0,s);box(upper,x,z,q*0.55,q*0.55,Math.PI/8,h,h+7,2,s)}
  else if(t<0.78&&m>28&&h>105){const b=fl(14+s*10),n=9,q=m*0.72,g=s>0.5?0.09:-0.09;box(base,x,z,w,d,0,0,b,0,s);let y=b;for(let k=0;k<n;k++){const y1=k===n-1?h:fl(b+(h-b)*(k+1)/n);box(upper,x,z,q*(1-k*0.018),q*(1-k*0.018),((k*g)%(Math.PI/2)+Math.PI/2)%(Math.PI/2),y,y1,0,s);y=y1}box(upper,x,z,q*0.4,q*0.4,0,h,h+6,2,s)}
  else{const k=0.5+s*0.25;box(base,x,z,w,d,0,0,h,0,s);box(upper,x,z,w*k,d*k,0,h,h+4+s*h*0.06,2,s);if(h>120)box(upper,x,z,1.2,1.2,0,h,h*1.1+14,3,s)}
}
const taken=new Set(Object.values(SPOTS).map(q=>q.join()));
for(let j=0;j<N;j++)for(let i=0;i<N;i++){
  if(river(i)||areas.some(a=>inA(a,i,j))||taken.has(i+','+j))continue;
  const[cx,cz]=C(i,j),r=hash(i,j,1);let H=i>RIVERS[0]&&i<RIVERS[1]?42:10;for(const c of CORES)H+=c[3]*Math.exp(-((cx-c[0])**2+(cz-c[1])**2)/(c[2]*c[2]));
  if(r<0.045&&H<170){park.rect(cx-51,cz-51,cx+51,cz+51);water.oval(cx+12,cz-8,17,17,24);for(let t=0;t<22;t++){const x=cx-46+hash(i,j,t,5)*92,z=cz-46+hash(i,j,t,6)*92;if(Math.hypot(x-cx-12,z-cz+8)>22)trees.push([x,z])}continue}
  if(H>130&&r>0.7){const s=hash(i,j,31),s2=hash(i,j,32),h=fl(Math.min(335,120+(0.45+0.75*s2)*H)),b=fl(10+s*12);
    box(base,cx,cz,100,100,0,0,b,0,s2);const q=46+s*22,n=upper.length,m=base.length;tower(cx,cz,q,q*(0.8+s2*0.2),h-b,s,hash(i,j,33));for(const o of base.splice(m))upper.push(o);for(let k=n;k<upper.length;k++){upper[k][5]+=b;upper[k][6]+=b}continue}
  const out=[];split([-51,-51,51,51],out,i*31+j*977+1,H>150?52:H>75?42:33);
  for(const q of out){
    const a=Math.round(q[0]*8),b=Math.round(q[1]*8),s=hash(i,j,a,b),s2=hash(j,i,b,a+5);if(s2<0.03)continue;
    const m=1+s*2,x0=cx+q[0]+m,z0=cz+q[1]+m,x1=cx+q[2]-m,z1=cz+q[3]-m,w=x1-x0,d=z1-z0,x=(x0+x1)/2,z=(z0+z1)/2;
    const h=fl(Math.min(320,16+s*s*32+(0.3+0.95*s2*s2)*H));
    if(h>58&&Math.min(w,d)>18)tower(x,z,w,d,h,s,hash(a,b,i,j));else{box(base,x,z,w,d,0,0,h,0,s);if(h>30&&Math.min(w,d)>15)box(upper,x,z,w*0.35,d*0.35,0,h,h+4,2,s)}
  }
}
export const plain=base.length;
{const x=S/2,z=S+60;box(base,x,z,260,26,0,0,18.3,0,0.13);box(base,x+190,z,11,11,0,0,46,2,0.66);box(upper,x+190,z,22,22,0,46,53,0,0.9);box(upper,x+190,z,1,1,0,53,72,3,0.9)}
for(const r of RIVERS)for(const x of[r*P+18.4,(r+2)*P-18.4]){let z0=-EDGE;for(let j=0;j<=N;j++)if(isBridge(j)||j===N){const z1=j===N?S+EDGE:j*P-EDGE;box(upper,x,(z0+z1)/2,0.5,z1-z0,0,0,1.1,2,0.5);z0=j*P+EDGE}}
