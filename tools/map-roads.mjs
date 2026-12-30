import fs from 'fs';
export const LAT0=41.375,LON0=69.17,KZ=111200,KX=111320*Math.cos(41.31*Math.PI/180);
export const SX=Math.round((69.345-LON0)*KX),SZ=Math.round((LAT0-41.245)*KZ);
export const X=lon=>(lon-LON0)*KX,Z=lat=>(LAT0-lat)*KZ;
export const LANE=3.2;
const CLS={trunk:5,primary:4,secondary:3,tertiary:2};
export const load=(dir,f)=>JSON.parse(fs.readFileSync(dir+'/'+f+'.json')).elements;

export function simplify(p,eps){
  if(p.length<3)return p;const keep=new Uint8Array(p.length);keep[0]=keep[p.length-1]=1;
  const st=[[0,p.length-1]];while(st.length){const[a,b]=st.pop();let m=0,mi=-1;const dx=p[b][0]-p[a][0],dz=p[b][1]-p[a][1],l=Math.hypot(dx,dz);
    for(let i=a+1;i<b;i++){const ex=p[i][0]-p[a][0],ez=p[i][1]-p[a][1],t=l?Math.max(0,Math.min(1,(ex*dx+ez*dz)/(l*l))):0,d=Math.hypot(ex-dx*t,ez-dz*t);if(d>m){m=d;mi=i}}
    if(m>eps){keep[mi]=1;st.push([a,mi],[mi,b])}}
  return p.filter((_,i)=>keep[i]);
}
export const plen=p=>{let L=0;for(let i=1;i<p.length;i++)L+=Math.hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]);return L};
const inside=p=>p[0]>=0&&p[0]<=SX&&p[1]>=0&&p[1]<=SZ;
export function clip(p,ids){
  const out=[];let cur=null;
  for(let i=0;i<p.length;i++){const a=inside(p[i]);
    if(i&&a!==inside(p[i-1])){let lo=0,hi=1;const A=p[i-1],B=p[i],at=t=>[A[0]+(B[0]-A[0])*t,A[1]+(B[1]-A[1])*t],s=inside(A);for(let k=0;k<24;k++){const m=(lo+hi)/2;if(inside(at(m))===s)lo=m;else hi=m}const q=at(s?lo:hi),id='e'+ids[i-1]+'_'+ids[i];
      if(a){cur=[[q],[id]]}else{cur[0].push(q);cur[1].push(id);out.push(cur);cur=null}}
    if(a){cur=cur||[[],[]];cur[0].push(p[i]);cur[1].push(ids[i])}}
  if(cur)out.push(cur);return out.filter(c=>c[0].length>1);
}
export function at(p,s){for(let i=1;i<p.length;i++){const dx=p[i][0]-p[i-1][0],dz=p[i][1]-p[i-1][1],l=Math.hypot(dx,dz)||1e-9;if(s<=l||i===p.length-1){const t=Math.min(1,s/l);return[p[i-1][0]+dx*t,p[i-1][1]+dz*t,dx/l,dz/l]}s-=l}}
export class Grid{constructor(c){this.c=c;this.m=new Map()}add(x0,z0,x1,z1,v){for(let a=Math.floor(x0/this.c);a<=Math.floor(x1/this.c);a++)for(let b=Math.floor(z0/this.c);b<=Math.floor(z1/this.c);b++){const k=a*4096+b;let l=this.m.get(k);if(!l)this.m.set(k,l=[]);l.push(v)}}
  q(x0,z0,x1,z1){const s=new Set();for(let a=Math.floor(x0/this.c);a<=Math.floor(x1/this.c);a++)for(let b=Math.floor(z0/this.c);b<=Math.floor(z1/this.c);b++){const l=this.m.get(a*4096+b);if(l)for(const v of l)s.add(v)}return s}}

export function buildRoads(dir){
  const raw=load(dir,'roads'),ways=[];
  for(const w of raw){const t=w.tags;if(t.area==='yes')continue;const link=t.highway.endsWith('_link'),cls=link?1:CLS[t.highway],round=t.junction==='roundabout'||t.junction==='circular';
    let ow=t.oneway==='yes'||t.oneway==='-1'||round,n=parseInt(t.lanes)||0,p=w.geometry.map(g=>[X(g.lon),Z(g.lat)]),ids=w.nodes.slice();
    if(t.oneway==='-1'){p.reverse();ids.reverse()}
    let f,b;if(ow){f=link?Math.min(2,Math.max(1,n)):Math.min(5,Math.max(2,n||(cls>=4?3:2)));b=0}else{f=b=link?1:Math.min(4,Math.max(2,Math.round((n||4)/2)))}
    for(const[q,i]of clip(p,ids))ways.push({p:q,ids:i,cls,link,round,ow,f,b,name:t['name:ru']||t.name||'',br:(t.bridge&&t.bridge!=='no')?1:t.tunnel&&t.tunnel!=='no'?-1:0,layer:+t.layer||0});
  }
  const g=new Grid(60);ways.forEach((w,k)=>{for(let i=1;i<w.p.length;i++){const a=w.p[i-1],b=w.p[i];g.add(Math.min(a[0],b[0]),Math.min(a[1],b[1]),Math.max(a[0],b[0]),Math.max(a[1],b[1]),k*1024+i)}});
  let conv=0;const pair=ways.map(w=>{if(!w.ow||w.link||w.round)return 1;const L=plen(w.p);let hit=0,n=0;for(let s=Math.min(5,L/2);s<L;s+=20){n++;const[x,z,dx,dz]=at(w.p,s);let ok=false;for(const v of g.q(x-70,z-70,x+70,z+70)){const o=ways[Math.floor(v/1024)],i=v%1024;if(!o.ow||o===w)continue;const A=o.p[i-1],B=o.p[i],ex=B[0]-A[0],ez=B[1]-A[1],l=Math.hypot(ex,ez)||1;if((ex*dx+ez*dz)/l>-0.8)continue;const t=Math.max(0,Math.min(1,((x-A[0])*ex+(z-A[1])*ez)/(l*l)));if(Math.hypot(A[0]+ex*t-x,A[1]+ez*t-z)<70){ok=true;break}}if(ok)hit++}return hit/n});
  const byName=new Map();ways.forEach((w,i)=>{if(w.ow&&!w.link&&!w.round&&w.name){const k=w.name;const q=byName.get(k)||[0,0];const L=plen(w.p);q[0]+=pair[i]*L;q[1]+=L;byName.set(k,q)}});
  ways.forEach((w,i)=>{if(!w.ow||w.link||w.round)return;const q=w.name&&byName.get(w.name);const r=q&&q[1]>300?0.5*pair[i]+0.5*q[0]/q[1]:pair[i];if(r<0.4){w.ow=false;w.b=w.f=Math.max(2,Math.ceil(w.f/2));conv++}});
  const deg=new Map(),ndPos=new Map();
  for(const w of ways)w.ids.forEach((id,i)=>{deg.set(id,(deg.get(id)||0)+(i&&i<w.ids.length-1?2:1));ndPos.set(id,w.p[i])});
  let E=[];
  for(const w of ways){let s=0;const used=id=>{return deg.get(id)>2};for(let i=1;i<w.ids.length;i++)if(i===w.ids.length-1||used(w.ids[i])){E.push({...w,p:w.p.slice(s,i+1),ids:undefined,a:w.ids[s],b_:w.ids[i],len:0,brs:w.br?[[0,1,w.br]]:[]});s=i}}
  for(const e of E){e.len=plen(e.p);e.brs=e.brs.map(q=>[0,e.len,q[2]]);e.names={[e.name]:e.len}}
  const inc=new Map(),ad=(n,e)=>{let l=inc.get(n);if(!l)inc.set(n,l=new Set());l.add(e)};for(const e of E){ad(e.a,e);ad(e.b_,e)}
  let merged=0;for(const[n,l]of inc){if(l.size!==2)continue;let[e,h]=[...l];if(e.a===e.b_||h.a===h.b_||e.ow!==h.ow||e.link!==h.link)continue;
    if(e.ow){if(e.b_!==n)[e,h]=[h,e];if(e.b_!==n||h.a!==n)continue}
    else{if(e.b_!==n){if(e.a!==n)continue;e.p.reverse();[e.a,e.b_]=[e.b_,e.a];e.brs=e.brs.map(q=>[e.len-q[1],e.len-q[0],q[2]])}if(h.a!==n){h.p.reverse();[h.a,h.b_]=[h.b_,h.a];h.brs=h.brs.map(q=>[h.len-q[1],h.len-q[0],q[2]])}}
    if(e.a===h.b_)continue;
    if(h.len>e.len){e.f=h.f;e.b=h.b;e.cls=h.cls}
    e.brs.push(...h.brs.map(q=>[q[0]+e.len,q[1]+e.len,q[2]]));e.p.push(...h.p.slice(1));e.len+=h.len;e.round=e.round||h.round;for(const k in h.names)e.names[k]=(e.names[k]||0)+h.names[k];e.b_=h.b_;h.dead=true;
    inc.get(h.b_).delete(h);inc.get(h.b_).add(e);l.clear();merged++}
  E=E.filter(e=>!e.dead);for(const e of E){const k=Object.entries(e.names).filter(x=>x[0]).sort((a,b)=>b[1]-a[1])[0];e.name=k?k[0]:'';e.p=simplify(e.p,0.4);const L=plen(e.p);e.brs=e.brs.map(q=>[q[0]*L/e.len,q[1]*L/e.len,q[2]]);e.len=L}
  return{E,ndPos,conv,merged,ways};
}
export function crossings(E){
  const g=new Grid(50),S=[];E.forEach((e,k)=>{let s=0;for(let i=1;i<e.p.length;i++){const a=e.p[i-1],b=e.p[i],l=Math.hypot(b[0]-a[0],b[1]-a[1]);const id=S.push({k,a,b,s,l})-1;g.add(Math.min(a[0],b[0]),Math.min(a[1],b[1]),Math.max(a[0],b[0]),Math.max(a[1],b[1]),id);s+=l}});
  const out=[],seen=new Set();for(const l of g.m.values())for(let i=0;i<l.length;i++)for(let j=i+1;j<l.length;j++){const A=S[l[i]],B=S[l[j]];if(A.k===B.k)continue;const id=Math.min(l[i],l[j])*1e6+Math.max(l[i],l[j]);if(seen.has(id))continue;seen.add(id);
    const rx=A.b[0]-A.a[0],rz=A.b[1]-A.a[1],qx=B.b[0]-B.a[0],qz=B.b[1]-B.a[1],d=rx*qz-rz*qx;if(Math.abs(d)<1e-6)continue;const ex=B.a[0]-A.a[0],ez=B.a[1]-A.a[1],t=(ex*qz-ez*qx)/d,u=(ex*rz-ez*rx)/d;if(t<=0||t>=1||u<=0||u>=1)continue;
    const sa=A.s+t*A.l,sb=B.s+u*B.l;out.push({e:A.k,h:B.k,sa,sb,x:A.a[0]+rx*t,z:A.a[1]+rz*t})}
  return out;
}
