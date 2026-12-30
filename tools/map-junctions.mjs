import{LANE,Grid,simplify,plen,at,crossings}from'./map-roads.mjs';
export const halfW=e=>e.ow?e.f*LANE/2+0.6:e.f*LANE+0.7;
export function cut(p,s){const a=[],b=[];let L=0,done=false;for(let i=0;i<p.length;i++){if(i){const l=Math.hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]);if(!done&&L+l>=s){const t=(s-L)/(l||1),q=[p[i-1][0]+(p[i][0]-p[i-1][0])*t,p[i-1][1]+(p[i][1]-p[i-1][1])*t];a.push(q);b.push(q);done=true}L+=l}(done?b:a).push(p[i])}return[a,b]}
export function junctions({E,ndPos}){
  const lv=(e,s)=>{const b=e.brs.find(q=>s>=q[0]-3&&s<=q[1]+3);return b?b[2]:0};
  for(const e of E)e.hump=[];
  const share=(e,h)=>[e.a,e.b_].some(n=>n===h.a||n===h.b_);
  const C=crossings(E),splits=new Map();let nx=0,fly=0;
  const near=(e,s)=>Math.min(s,e.len-s);
  for(const c of C){const e=E[c.e],h=E[c.h];if(share(e,h)&&(near(e,c.sa)<6||near(h,c.sb)<6))continue;
    const a=lv(e,c.sa),b=lv(h,c.sb),up=a>b?e:b>a?h:null,s=up===e?c.sa:c.sb;
    if(up&&near(up,s)>=78){up.hump.push([s,Math.min(125,near(up,s)-16)]);fly++;continue}
    const id='x'+nx++;ndPos.set(id,[c.x,c.z]);for(const[k,q]of[[c.e,c.sa],[c.h,c.sb]]){let l=splits.get(k);if(!l)splits.set(k,l=[]);l.push([q,id])}}
  const O=[];E.forEach((e,k)=>{const l=splits.get(k);if(!l){O.push(e);return}l.sort((a,b)=>a[0]-b[0]);let p=e.p,off=0,a=e.a;for(const[s,id]of l){const[q,r]=cut(p,s-off),len=plen(q);if(q.length>1)O.push({...e,p:q,a,b_:id,len,hump:e.hump.filter(m=>m[0]>off&&m[0]<s).map(m=>[m[0]-off,Math.min(m[1],m[0]-off-14,s-m[0]-14)]).filter(m=>m[1]>50)});p=r;a=id;off=s}O.push({...e,p,a,b_:e.b_,len:plen(p),hump:e.hump.filter(m=>m[0]>off).map(m=>[m[0]-off,Math.min(m[1],m[0]-off-14,e.len-m[0]-14)]).filter(m=>m[1]>50)})});
  E=O.filter(e=>e.len>0.3);
  const par=new Map(),find=n=>{let r=n;while(par.has(r)&&par.get(r)!==r)r=par.get(r);while(par.get(n)!==r&&par.has(n)){const q=par.get(n);par.set(n,r);n=q}return r},box=new Map();
  const bx=n=>{let b=box.get(n);if(!b){const p=ndPos.get(n);box.set(n,b=[p[0],p[1],p[0],p[1]])}return b};
  const uni=(a,b,lim)=>{a=find(a);b=find(b);if(a===b)return true;const A=bx(a),B=bx(b),m=[Math.min(A[0],B[0]),Math.min(A[1],B[1]),Math.max(A[2],B[2]),Math.max(A[3],B[3])];if(Math.hypot(m[2]-m[0],m[3]-m[1])>lim)return false;par.set(a,b);par.set(b,b);box.set(b,m);return true};
  for(const e of[...E].sort((a,b)=>a.len-b.len))if(e.len<30&&!e.hump.length)uni(e.a,e.b_,70);
  const seg=e=>{const r=[];for(let i=1;i<e.p.length;i++)r.push([e.p[i-1],e.p[i]]);return r},rev=p=>p.slice().reverse();
  const dseg=(x,z,a,b)=>{const ex=b[0]-a[0],ez=b[1]-a[1],t=Math.max(0,Math.min(1,((x-a[0])*ex+(z-a[1])*ez)/(ex*ex+ez*ez||1)));return Math.hypot(a[0]+ex*t-x,a[1]+ez*t-z)};
  let J;
  for(let pass=0;pass<4;pass++){
    J=new Map();const add=(n,q)=>{let j=J.get(n);if(!j)J.set(n,j={ends:[],inner:[]});q.in?j.inner.push(q.e):j.ends.push(q)};
    for(const e of E){const a=find(e.a),b=find(e.b_);e.ja=a;e.jb=b;e.inner=a===b&&e.len<90;if(e.inner)add(a,{e,in:1});else{add(a,{e,end:0});add(b,{e,end:1})}}
    for(const j of J.values()){const all=[...j.ends.map(q=>q.e),...j.inner];
      for(const q of j.ends){const p=q.end?rev(q.e.p):q.e.p,hw=halfW(q.e),L=q.e.len,oth=[];for(const o of new Set(all)){if(o===q.e)continue;const w=halfW(o);for(const[a,b]of seg(o))oth.push([a,b,w])}
        let t=1,ok=0;const cap=Math.min(48,L*0.45);if(oth.length)for(let s=0.5;s<cap;s+=1){const[x,z,dx,dz]=at(p,s);let hit=false;for(const o of oth){if(dseg(x,z,o[0],o[1])<o[2]+0.2||dseg(x-dz*hw,z+dx*hw,o[0],o[1])<o[2]||dseg(x+dz*hw,z-dx*hw,o[0],o[1])<o[2]){hit=true;break}}if(hit){ok=0;t=s+1}else if(++ok>4)break}
        const two=j.ends.length+j.inner.length<=2;q.t=Math.min(cap,j.ends.length===1&&!j.inner.length?0:two?Math.min(t,3):t+1);if(q.end)q.e.tb=q.t;else q.e.ta=q.t}}
    let n=0;for(const e of E)if(!e.inner&&e.len-e.ta-e.tb<14&&!e.hump.length&&find(e.a)!==find(e.b_)&&uni(e.a,e.b_,80))n++;
    if(!n)break;
  }
  const hull=P=>{P=P.slice().sort((a,b)=>a[0]-b[0]||a[1]-b[1]);const f=P=>{const r=[];for(const p of P){while(r.length>1&&(r.at(-1)[0]-r.at(-2)[0])*(p[1]-r.at(-2)[1])-(r.at(-1)[1]-r.at(-2)[1])*(p[0]-r.at(-2)[0])<=0)r.pop();r.push(p)}r.pop();return r};return[...f(P),...f(P.reverse())]};
  const list=[],idx=new Map();for(const[n,j]of J){const P=[];for(const q of j.ends){const[x,z,dx,dz]=at(q.end?rev(q.e.p):q.e.p,q.t),w=halfW(q.e);P.push([x-dz*w,z+dx*w],[x+dz*w,z-dx*w])}for(const e of j.inner)for(const p of e.p)P.push(p);
    const cx=P.reduce((s,p)=>s+p[0],0)/P.length,cz=P.reduce((s,p)=>s+p[1],0)/P.length;idx.set(n,list.length);list.push({x:cx,z:cz,n:j.ends.length,hull:j.ends.length+j.inner.length>2&&P.length>4?hull(P):[]})}
  return{E:E.map(e=>({...e,p:simplify(e.p,0.4),ja:idx.get(e.ja),jb:idx.get(e.jb)})),J:list,fly,nx};
}
