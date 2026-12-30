export const P=140,N=24,SIZE=N*P,ROAD=13,WALK=17,LANE=3.2,LANES=4;
export const LAND={x0:-90,x1:SIZE+90,z0:-90,z1:SIZE+320},SEA=-2.5;
export const RUNWAY={x0:SIZE/2-1000,x1:SIZE/2+1000,z:SIZE+185,hw:24};
export const RAMP={len:10,h:1.8,lat:6.4,hw:3.1},PAD={len:8};
export const BOARDS=['НЕОН','ЛАПША 24','ГАРАЖ №7','МЕХАНИК','КИБЕРЧАЙ','СКОРОСТЬ','ОТЕЛЬ','ИСКРА'];

export function hash(a,b=0,c=0,d=0){
  let h=Math.imul(a|0,374761393)^Math.imul(b|0,668265263)^Math.imul(c|0,2147483629)^Math.imul(d|0,1274126177);
  h=Math.imul(h^(h>>>13),1274126177);h=Math.imul(h^(h>>>15),0x5bd1e995);return((h^(h>>>16))>>>0)/4294967296;
}

const CENTERS=[[SIZE*0.5,SIZE*0.48,420,175],[SIZE*0.22,SIZE*0.25,260,110],[SIZE*0.78,SIZE*0.72,280,120]];
const PARK=new Set(['15,8','16,8','15,9','16,9']);
export const TOWER={x:12.5*P,z:9.5*P};

function split(r,out,k){
  const w=r[2]-r[0],d=r[3]-r[1],big=Math.max(w,d);
  if(big<34||(big<62&&hash(k,r[0],r[1],7)<0.35)){out.push(r);return}
  const f=0.38+hash(k,r[0]*3,r[1]*5,9)*0.24;
  if(w>d){const m=r[0]+w*f;split([r[0],r[1],m-2.5,r[3]],out,k*2+1);split([m+2.5,r[1],r[2],r[3]],out,k*2+2)}
  else{const m=r[1]+d*f;split([r[0],r[1],r[2],m-2.5],out,k*2+1);split([r[0],m+2.5,r[2],r[3]],out,k*2+2)}
}

const blocks=[];
export const boxes=[];
function add(list,x0,z0,x1,z1,y0,y1,seed,kind=0){const b={x0,z0,x1,z1,y0,y1,seed,kind};list.push(b);boxes.push(b)}
for(let bz=0;bz<N;bz++)for(let bx=0;bx<N;bx++){
  const list=[],id=bx+','+bz,cx=(bx+0.5)*P,cz=(bz+0.5)*P,r=hash(bx,bz,1);
  const tower=Math.abs(cx-TOWER.x)<1&&Math.abs(cz-TOWER.z)<1,park=!tower&&(PARK.has(id)||r<0.07);
  if(tower){add(list,cx-9,cz-9,cx+9,cz+9,0,120,0.31,2);add(list,cx-5,cz-5,cx+5,cz+5,120,230,0.31,2);add(list,cx-13,cz-13,cx+13,cz+13,196,208,0.77,2);add(list,cx-0.9,cz-0.9,cx+0.9,cz+0.9,230,300,0.5,2)}
  else if(!park){
    const out=[];split([-51,-51,51,51],out,bx*31+bz*977+1);
    for(const q of out){
      const s=hash(bx,bz,Math.round(q[0]),Math.round(q[1])),s2=hash(bz,bx,Math.round(q[1]),Math.round(q[0])+5);
      if(s2<0.05)continue;
      let H=0;for(const c of CENTERS)H+=c[3]*Math.exp(-((cx-c[0])**2+(cz-c[1])**2)/(c[2]*c[2]));
      let h=13+s*s*26+(0.25+0.95*s2*s2)*H;h=Math.round(h/3.4)*3.4;
      const m=1+s*2,x0=cx+q[0]+m,z0=cz+q[1]+m,x1=cx+q[2]-m,z1=cz+q[3]-m,w=x1-x0,d=z1-z0;
      if(h>62&&Math.min(w,d)>20){
        const b=Math.round(h*0.3/3.4)*3.4,t=h*(0.72+0.2*s),i1=Math.min(w,d)*0.13,i2=i1*2;
        add(list,x0,z0,x1,z1,0,b,s);add(list,x0+i1,z0+i1,x1-i1,z1-i1,b,t,s2);add(list,x0+i2,z0+i2,x1-i2,z1-i2,t,h,s);
        if(s2>0.6){const mx=(x0+x1)/2,mz=(z0+z1)/2;add(list,mx-0.6,mz-0.6,mx+0.6,mz+0.6,h,h+22,s,2)}
      }else add(list,x0,z0,x1,z1,0,h,s);
    }
  }
  blocks.push({bx,bz,cx,cz,park,tower,list});
}
export const block=(bx,bz)=>bx<0||bz<0||bx>=N||bz>=N?null:blocks[bz*N+bx];

export const PORTAL=60;
const outer=[];
for(let i=0;i<=N;i++)for(const s of[-PORTAL-9,SIZE+PORTAL+9]){
  add(outer,s-9,i*P-16,s+9,i*P+16,0,9,0.42,3);add(outer,i*P-16,s-9,i*P+16,s+9,0,9,0.42,3);
}
export const AIRPORT={x:SIZE/2,z:SIZE+268};
add(outer,AIRPORT.x-90,AIRPORT.z-14,AIRPORT.x+90,AIRPORT.z+14,0,17,0.13,0);
add(outer,AIRPORT.x+130,AIRPORT.z-6,AIRPORT.x+142,AIRPORT.z+6,0,46,0.66,2);
add(outer,AIRPORT.x+125,AIRPORT.z-11,AIRPORT.x+147,AIRPORT.z+11,46,53,0.9,0);

export function near(x,z,r,cb){
  const a=Math.floor((x-r)/P),b=Math.floor((x+r)/P),c=Math.floor((z-r)/P),d=Math.floor((z+r)/P);
  for(let bz=c;bz<=d;bz++)for(let bx=a;bx<=b;bx++){const k=block(bx,bz);if(k)for(const q of k.list)if(x+r>q.x0&&x-r<q.x1&&z+r>q.z0&&z-r<q.z1)cb(q)}
  if(x<r||z<r||x>SIZE-r||z>SIZE-r)for(const q of outer)if(x+r>q.x0&&x-r<q.x1&&z+r>q.z0&&z-r<q.z1)cb(q);
}

const segs=new Map();
export function seg(axis,i,k){
  if(i<0||i>N||k<0||k>=N)return null;
  const id=(axis*64+i)*64+k;let s=segs.get(id);
  if(!s){
    const both=hash(axis,i,k,3)<0.4,d=hash(axis,i,k,4)<0.5?1:-1,r=t=>({t:64+hash(axis,i,k,5+t)*22});
    s={axis,i,k,ramp:{1:null,'-1':null},pad:{}};
    for(const e of[1,-1]){if(both||e===d)s.ramp[e]=r(e).t;s.pad[e]=s.ramp[e]!==null?s.ramp[e]-24:44+hash(axis,i,k,9+e)*40}
    segs.set(id,s);
  }
  return s;
}

export function place(axis,i,s,dir,off){return axis===0?[s,i*P+dir*off]:[i*P-dir*off,s]}
export const yawOf=(axis,dir)=>axis===0?dir*Math.PI/2:dir>0?0:Math.PI;

export function onRoad(x,z){
  let best=null;
  const zi=Math.round(z/P),xi=Math.round(x/P),dz=z-zi*P,dx=x-xi*P;
  if(zi>=0&&zi<=N&&Math.abs(dz)<ROAD&&x>-PORTAL&&x<SIZE+PORTAL)best={axis:0,i:zi,s:x,lat:dz};
  if(xi>=0&&xi<=N&&Math.abs(dx)<ROAD&&z>-PORTAL&&z<SIZE+PORTAL&&(!best||Math.abs(dx)<Math.abs(dz)))best={axis:1,i:xi,s:z,lat:-dx};
  return best;
}
export function local(q){
  const dir=q.lat>=0?1:-1,k=Math.floor(q.s/P),g=seg(q.axis,q.i,k);
  return g&&{g,dir,off:Math.abs(q.lat),t:dir>0?q.s-k*P:(k+1)*P-q.s};
}
export function rampAt(x,z){
  const q=onRoad(x,z);if(!q)return 0;const l=local(q);if(!l)return 0;
  const t0=l.g.ramp[l.dir];if(t0===null)return 0;
  const t=l.t-t0;return t>=0&&t<=RAMP.len&&Math.abs(l.off-RAMP.lat)<=RAMP.hw?RAMP.h*t/RAMP.len:0;
}
export function padAt(x,z){
  const q=onRoad(x,z);if(!q)return 0;const l=local(q);if(!l)return 0;
  const t=l.t-l.g.pad[l.dir];return t>=0&&t<=PAD.len&&Math.abs(l.off-RAMP.lat)<=RAMP.hw?l.dir*(q.axis===0?1:2):0;
}
export function support(x,z,y){
  if(x<LAND.x0||x>LAND.x1||z<LAND.z0||z>LAND.z1)return SEA;
  let h=0;near(x,z,0.01,q=>{if(q.y1<=y+0.7&&q.y1>h)h=q.y1});
  return h>0?h:rampAt(x,z);
}
export function respawn(x,z){
  const c=v=>Math.max(1,Math.min(N-1,v)),xi=c(Math.round(x/P)),zi=c(Math.round(z/P)),k=Math.max(0,Math.min(N-1,Math.floor(z/P)));
  if(Math.abs(x-xi*P)<=Math.abs(z-zi*P)){const s=(k+1)*P-28,q=place(1,xi,s,-1,1.6);return{x:q[0],z:q[1],yaw:Math.PI}}
  const kx=Math.max(0,Math.min(N-1,Math.floor(x/P))),q=place(0,zi,kx*P+28,1,1.6);return{x:q[0],z:q[1],yaw:Math.PI/2};
}
