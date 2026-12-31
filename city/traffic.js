import {ROADS,JUNC,RAMP,LANE,SEA,hash,at,laneOff,lanes,deckH,eachSeg,segE,segI,support,near} from './world.js';

export const V=14;
const G=12.3,AI=1/30,wrap=a=>{while(a>Math.PI)a-=2*Math.PI;while(a<-Math.PI)a+=2*Math.PI;return a};
export const COLORS=['#e8292e','#22b8e6','#9bd630','#ff5fa8','#ffc21a','#2ed3a0','#ff7a1a','#8e5bd8','#2f6fe4','#f2f4f8','#3b4152','#e0b23a'];
export const TYPES=['sedan','hatch','suv','van','taxi','truck','bus','tow'];
const HALF=[2.3,2.0,2.4,2.0,2.3,3.6,4.9,3.4],PICK=[[0.34,0],[0.52,1],[0.7,2],[0.81,3],[0.9,4],[0.955,5],[1.01,6]];
export const TOW=7,isBig=t=>t>=5;
const o={},tEnd=(e,d)=>e.len-(d>0?e.tb:e.ta),tBeg=(e,d)=>d>0?e.ta:e.tb,cruise=e=>e.minor?8.5:e.cls>=4?16.5:e.cls===1?11:14;
const key=(e,d,l)=>(e.id*2+(d>0?1:0))*8+l;
const pt=(e,d,l,t,r)=>{at(e,d>0?t:e.len-t,laneOff(e,d,l),r);r.dx*=d;r.dz*=d;return r};

export function junction(i){
  const j=JUNC[i];if(j.app)return j;const app=[],out=[];
  for(const e of new Set(j.ends))for(const d of[1,-1]){if(!lanes(e,d))continue;const a=d>0?e.a:e.b,b=d>0?e.b:e.a,k=(lanes(e,d)-1)>>1;if(b===i){const p=pt(e,d,k,tEnd(e,d),{});app.push({e,d,h:Math.atan2(p.dx,p.dz),x:p.x,z:p.z})}if(a===i){const p=pt(e,d,k,tBeg(e,d),{});out.push({e,d,h:Math.atan2(p.dx,p.dz)})}}
  let n=0;app.sort((a,b)=>b.e.cls-a.e.cls);
  for(const a of app){if(a.ph!==undefined)continue;a.ph=n;let best=null;for(const b of app)if(b.ph===undefined&&b.e!==a.e){const w=Math.abs(wrap(a.h-b.h));if(w>2.5&&(!best||w>best.w))best={w,b}}if(best){best.b.ph=n;best.b.op=a;a.op=best.b}n++}
  for(const a of app){const all=out.map(q=>({e:q.e,d:q.d,ang:wrap(q.h-a.h)})),noU=all.filter(q=>!(q.e===a.e)&&Math.abs(q.ang)<2.6),ok=noU.filter(q=>!(a.op&&q.ang>0.6));a.exits=ok.length?ok:noU.length?noU:all;for(const q of a.exits)q.w=(q.e.cls+1)*(Math.abs(q.ang)<0.6?2.2:1)*lanes(q.e,q.d)}
  j.app=app;j.phases=n;j.lit=n>1&&app.some(a=>a.e.cls>1);return j;
}
export const exitsOf=(e,d)=>{const i=d>0?e.b:e.a;if(i<0)return null;const j=junction(i);return j.app.find(a=>a.e===e&&a.d===d)};

export class Traffic{
  constructor(R=640,max=660){this.t=0;this.R=R;this.max=max;this.cars=[];this.loose=new Map();this.near=[];this.events=[];this.sig=new Map();this.slots=new Map();this.id=1;this.acc=1;this.scan=0;this.cops=[];this.want=0;this.towT=18;this.first=true;this.lq=new Map()}
  reset(){this.cars.length=0;this.slots.clear();this.first=true;this.scan=0}
  green(j,ph){const s=this.sig.get(j);return s?s.ph===ph&&s.go:j.phases<2||ph===Math.floor(this.t/9+j.i)%j.phases}

  spawn(e,d,l,t,type,seed){
    const h=seed??Math.random();if(type===undefined){type=PICK.find(p=>h<p[0])[1];if(e.minor&&isBig(type))type=0}
    const c={id:this.id++,key:0,e,d,l,t,v:cruise(e)*0.8,v0:cruise(e)*(0.86+0.28*((h*37)%1)),x:0,y:0,z:0,yaw:0,pitch:0,roll:0,o:0,ov:0,side:0,type,half:HALF[type],color:Math.floor(h*997)%COLORS.length,scale:1,age:0,turn:null,nx:null,y0:0};
    c.key=c.id;this.place(c);this.cars.push(c);return c;
  }
  place(c){
    if(c.turn){const q=c.turn,u=Math.min(1,Math.max(0,q.q/q.len)),w=1-u,a=w*w*w,b=3*w*w*u,k=3*w*u*u,m=u*u*u,P=q.p;c.x=a*P[0]+b*P[2]+k*P[4]+m*P[6];c.z=a*P[1]+b*P[3]+k*P[5]+m*P[7];
      const dx=w*w*(P[2]-P[0])+2*w*u*(P[4]-P[2])+u*u*(P[6]-P[4]),dz=w*w*(P[3]-P[1])+2*w*u*(P[5]-P[3])+u*u*(P[7]-P[5]);c.yaw=Math.atan2(dx,dz);c.fx=Math.sin(c.yaw);c.fz=Math.cos(c.yaw);c.x-=c.fz*c.o;c.z+=c.fx*c.o;c.y=0;c.pitch=0;return}
    const e=c.e,s=c.d>0?c.t:e.len-c.t;at(e,s,laneOff(e,c.d,c.l)+c.d*c.o,o);c.x=o.x;c.z=o.z;c.fx=o.dx*c.d;c.fz=o.dz*c.d;c.yaw=Math.atan2(c.fx,c.fz)-c.ov*0.06;c.y=0;c.pitch=0;
    if(e.hump.length){c.y=deckH(e,s);if(c.y>0.01)c.pitch=Math.atan((deckH(e,s+2*c.d)-deckH(e,s-2*c.d))/4)}
    for(const r of e.sites[c.d>0?0:1]){if(c.l<r.l0||c.l>r.l1)continue;const q=c.t-r.t,v=Math.max(5,c.v);if(q<=0||q>30)continue;if(q<RAMP.len){c.y=RAMP.h*q/RAMP.len;c.pitch=Math.atan(RAMP.h/RAMP.len)}else{const f=q-RAMP.len,h=RAMP.h+RAMP.h/RAMP.len*f-0.5*G*(f/v)**2;if(h>0){c.y=h;c.pitch=Math.atan(RAMP.h/RAMP.len-G*f/v/v)*0.6}}}
  }
  populate(px,pz){
    const R=this.R,seen=new Set(),slots=this.slots;for(const s of slots.values())s.seen=false;let want=0;const ring=[];
    eachSeg(px,pz,R,k=>{if(seen.has(k))return;seen.add(k);const e=segE[k],i=segI[k],gap=120;
      for(let q=Math.ceil(e.L[i-1]/gap-0.5);(q+0.5)*gap<e.L[i];q++){const s=(q+0.5)*gap;if(s<e.L[i-1])continue;const u=(s-e.L[i-1])/(e.L[i]-e.L[i-1]||1),dist=Math.hypot(e.x[i-1]+(e.x[i]-e.x[i-1])*u-px,e.z[i-1]+(e.z[i]-e.z[i-1])*u-pz);if(dist>R)continue;
        for(const d of[1,-1])for(let l=0;l<lanes(e,d);l++){const h=hash(e.id,q,l*2+(d>0?1:0),17);if(h>0.66)continue;const t=(d>0?s:e.len-s)+(h-0.4)*gap*0.6;if(t<tBeg(e,d)+4||t>tEnd(e,d)-6)continue;want++;
          const id=(e.id*4096+q)*16+l*2+(d>0?1:0),had=slots.get(id);if(had){had.seen=true;if(dist>R*0.72)ring.push([e,d,l,t])}else{slots.set(id,{seen:true});if(this.first||dist>R*0.72)this.put(e,d,l,t,this.first?(h*1.25*31)%1:undefined)}}}});
    for(const[k,s]of slots)if(!s.seen)slots.delete(k);
    this.want=Math.min(this.max,want);this.first=false;
    for(let n=Math.min(14,this.want-this.cars.length);n>0&&ring.length;n--){const r=ring.splice(Math.floor(Math.random()*ring.length),1)[0];this.put(...r)}
  }
  put(e,d,l,t,seed){
    if(this.cars.length>=this.max)return;const q=this.lq.get(key(e,d,l));if(q)for(const c of q)if(Math.abs(c.t-t)<c.half+9)return;
    const c=this.spawn(e,d,l,t,undefined,seed);if(!this.first&&!c.e.minor)c.age=0;let g=this.lq.get(key(e,d,l));if(!g)this.lq.set(key(e,d,l),g=[]);g.push(c);
  }
  choose(c){
    const a=exitsOf(c.e,c.d);if(!a||!a.exits.length){c.nx=0;return}
    const n=lanes(c.e,c.d),go=a.exits.some(q=>Math.abs(q.ang)<=0.6),lf=a.exits.some(q=>q.ang>0.6),rt=a.exits.some(q=>q.ang<-0.6);
    let X=a.exits.filter(q=>Math.abs(q.ang)<=0.6||(q.ang<0?c.l===n-1||!go&&(c.l>=n/2||!lf):c.l===0||!go&&(c.l<n/2||!rt)));if(!X.length)X=a.exits;
    let W=0;for(const q of X)W+=q.w;let r=Math.random()*W,q=X[0];for(const k of X){r-=k.w;if(r<=0){q=k;break}}
    const m=lanes(q.e,q.d);let l=q.ang<-0.6?m-1-(n-1-c.l):c.l+(m>n&&q.ang<=0.6?Math.floor(Math.random()*(m-n+1)):0);l=Math.max(0,Math.min(m-1,l));
    c.nx={e:q.e,d:q.d,l,ang:q.ang,j:junction(c.d>0?c.e.b:c.e.a),ph:a.ph};
  }
  lights(){
    const act=new Map();for(const c of this.cars){const j=c.turn?c.turn.j:c.nx&&c.nx.j;if(!j||j.phases<2)continue;let a=act.get(j);if(!a)act.set(j,a={in:0,w:new Uint8Array(j.phases)});if(c.turn)a.in++;else if(tEnd(c.e,c.d)-c.t<34)a.w[c.nx.ph]=1}
    for(const[j,a]of act){let s=this.sig.get(j);if(!s)this.sig.set(j,s={ph:Math.floor(hash(j.i,5)*j.phases),go:true,t:this.t-hash(j.i,6)*5,seen:0});s.seen=this.t;const T=this.t-s.t,other=a.w.some((v,i)=>v&&i!==s.ph);
      if(s.go){if(other&&(T>(a.w[s.ph]?8:2))){s.go=false;s.t=this.t}}
      else if((a.in===0&&T>0.4)||T>8){for(let k=1;k<=j.phases;k++){const p=(s.ph+k)%j.phases;if(a.w[p]){s.ph=p;break}}s.go=true;s.t=this.t}}
    for(const[j,s]of this.sig)if(this.t-s.seen>25)this.sig.delete(j);
  }
  think(dt,me){
    const lq=this.lq;lq.clear();const add=(k,c)=>{let q=lq.get(k);if(!q)lq.set(k,q=[]);q.push(c)};
    for(const c of this.cars){if(c.turn){const n=c.nx;c.vt=tBeg(n.e,n.d)-(c.turn.len-c.turn.q);add(key(n.e,n.d,n.l),c)}else{c.vt=c.t;add(key(c.e,c.d,c.l),c)}}
    for(const q of lq.values())q.sort((a,b)=>a.vt-b.vt);
    this.lights();
    const P=me.mode==='car'&&!me.dead?me:null,cops=this.cops;this.near.length=0;
    for(const c of this.cars){
      const q=c.turn?lq.get(key(c.nx.e,c.nx.d,c.nx.l)):lq.get(key(c.e,c.d,c.l)),i=q.indexOf(c),L=q[i+1];
      let v0=c.turn?(Math.abs(c.nx.ang)>0.6?8.5:13):c.v0,gap=1e3,lv=0;
      if(L){gap=L.vt-c.vt-L.half-c.half;lv=L.v}
      if(!c.turn){
        const D=tEnd(c.e,c.d)-c.t-c.half;
        if(D<70){if(c.nx===null)this.choose(c);
          if(c.nx){if(Math.abs(c.nx.ang)>0.6)v0=Math.min(v0,Math.sqrt(64+2*2.6*Math.max(0,D)));
            const g=this.green(c.nx.j,c.nx.ph),tq=lq.get(key(c.nx.e,c.nx.d,c.nx.l)),b=tBeg(c.nx.e,c.nx.d);let room=true;if(tq)for(const r of tq)if(r!==c&&r.vt-r.half<b+c.half*2+3&&r.v<4){room=false;break}
            const go=g&&room;if(!go&&(D>c.v*c.v/17||D>0&&c.v<5)){if(D-0.5<gap){gap=D-0.5;lv=0}}
            if(go&&!L&&tq&&tq.length){const r=tq[0],w=r.vt-r.half-b+D;if(w<gap){gap=w;lv=r.v}}}}
      }
      if(P&&Math.abs(P.y-c.y)<3){const dx=P.x-c.x,dz=P.z-c.z,R2=dx*dx+dz*dz;if(R2<4900){const al=dx*c.fx+dz*c.fz,la=-dx*c.fz+dz*c.fx,pv=P.vx*c.fx+P.vz*c.fz,close=c.v-pv,base=la+c.o;
        let want=0;const ahead=al>-5&&al<Math.max(17,close*1.8+8)&&close>-1;
        if(c.side&&al>-8&&al<Math.max(26,close*2+8))want=c.side;else if(ahead&&Math.abs(base)<2.3&&!c.turn){const n=lanes(c.e,c.d),free=l=>{if(l<0||l>=n)return false;const k=lq.get(key(c.e,c.d,l));if(k)for(const r of k)if(Math.abs(r.vt-c.vt)<r.half+c.half+7)return false;return true};const pr=base>0?-1:1;want=free(c.l+pr)?pr:free(c.l-pr)?-pr:c.e.minor&&base<0?1:0;if(!c.honk){c.honk=4;this.events.push({t:'honk',x:c.x,z:c.z})}}
        c.side=want;if(al>0&&al<70&&Math.abs(la)<2.35&&al-c.half-2.2<gap){gap=al-c.half-2.2;lv=Math.max(0,pv)}}else c.side=0}
      else c.side=0;
      if(!c.side)for(const cop of cops){const dx=cop.x-c.x,dz=cop.z-c.z,al=dx*c.fx+dz*c.fz;if(al<5&&al>-45&&Math.abs(-dx*c.fz+dz*c.fx)<3){c.side=c.l<lanes(c.e,c.d)-1?1:-1;break}}
      if(c.honk)c.honk=Math.max(0,c.honk-dt);
      const eff=gap-2,vs=eff<=0?0:Math.sqrt(2*4.2*eff+lv*lv),target=Math.min(v0,vs);c.a=Math.max(-22,Math.min(4.6*(1-c.v/v0*0.4),(target-c.v)*8));
    }
  }
  step(dt,me){
    this.t+=dt;this.scan-=dt;if(this.scan<=0){this.scan=0.25;this.populate(me.x,me.z)}
    if((this.acc+=dt)>=AI){this.think(this.acc,me);this.acc=0}
    const R2=(this.R+60)**2;this.near.length=0;
    for(let i=this.cars.length-1;i>=0;i--){const c=this.cars[i];c.age+=dt;c.v=Math.max(0,c.v+(c.a||0)*dt);const m=c.v*dt;
      const w=Math.max(-7,Math.min(7,(c.side*LANE-c.o)*3.2));c.ov+=(w-c.ov)*Math.min(1,dt*6);if(c.side||c.o||c.ov){c.o+=c.ov*dt;if(!c.side&&Math.abs(c.o)<0.02&&Math.abs(c.ov)<0.05)c.o=c.ov=0}
      let dead=false;
      if(c.turn){c.turn.q+=m;if(c.turn.q>=c.turn.len){const n=c.nx;c.e=n.e;c.d=n.d;c.l=n.l;c.t=tBeg(n.e,n.d)+c.turn.q-c.turn.len;c.turn=null;c.nx=null;c.v0=cruise(c.e)*(0.86+0.28*((c.id*0.618)%1))}}
      else{c.t+=m;const E=tEnd(c.e,c.d);if(c.t>=E){if(c.nx===null)this.choose(c);if(!c.nx)dead=true;else{const n=c.nx,a=pt(c.e,c.d,c.l,E,{}),b=pt(n.e,n.d,n.l,tBeg(n.e,n.d),{}),D=Math.hypot(b.x-a.x,b.z-a.z),k=D*(Math.abs(n.ang)>2?0.65:0.38),p=[a.x,a.z,a.x+a.dx*k,a.z+a.dz*k,b.x-b.dx*k,b.z-b.dz*k,b.x,b.z];let len=0,X=a.x,Z=a.z;for(let u=1;u<=8;u++){const w=u/8,q=1-w,x=q*q*q*p[0]+3*q*q*w*p[2]+3*q*w*w*p[4]+w*w*w*p[6],z=q*q*q*p[1]+3*q*q*w*p[3]+3*q*w*w*p[5]+w*w*w*p[7];len+=Math.hypot(x-X,z-Z);X=x;Z=z}c.turn={p,len:Math.max(0.5,len),q:c.t-E,j:n.j}}}
        c.scale=c.nx===0||c.e.minor?Math.min(1,Math.max(0.02,(E-c.t)/6)):1}
      if(c.age<0.6)c.scale=Math.min(c.scale,c.age/0.6+0.02);
      if(!dead){this.place(c);const dx=c.x-me.x,dz=c.z-me.z,d2=dx*dx+dz*dz;if(d2>R2)dead=true;else if(d2<3600)this.near.push(c)}
      if(dead){this.cars[i]=this.cars[this.cars.length-1];this.cars.pop()}}
    if(me.mode!=='jet'||me.y<3.5)this.collide(me);
    for(const c of this.cops)if(c.fade>0.5)this.collide(c,true);
    for(const[k,c]of this.loose){
      c.life+=dt;if(c.life>7){this.loose.delete(k);continue}
      if(c.rest)continue;
      c.vy-=G*dt;c.x+=c.vx*dt;c.y+=c.vy*dt;c.z+=c.vz*dt;c.yaw+=c.wy*dt;c.pitch+=c.wp*dt;c.roll+=c.wr*dt;
      const g=support(c.x,c.z,c.y);
      near(c.x,c.z,1.2,b=>{if(c.y+0.6>b.y1||c.y+1<b.y0)return;c.x+=b.nx*b.pen;c.z+=b.nz*b.pen;const vn=c.vx*b.nx+c.vz*b.nz;if(vn<0){c.vx-=1.4*vn*b.nx;c.vz-=1.4*vn*b.nz}});
      if(c.y<=g){if(g===SEA){c.life=Math.max(c.life,6.6);continue}c.y=g;const q=Math.exp(-dt*2.4);
        if(c.vy<-3){c.vy*=-0.36;c.wy*=0.6;c.wp*=0.5;c.wr*=0.5}else{c.vy=0;c.wp=c.wr=0;const r=v=>Math.round(v/(2*Math.PI))*2*Math.PI;c.pitch+=(r(c.pitch)-c.pitch)*Math.min(1,dt*7);c.roll+=(r(c.roll)-c.roll)*Math.min(1,dt*7)}
        c.vx*=q;c.vz*=q;c.wy*=q}
    }
  }
  free(c,vx,vy,vz,spin){
    const i=this.cars.indexOf(c);if(i<0)return;this.cars[i]=this.cars[this.cars.length-1];this.cars.pop();const n=this.near.indexOf(c);if(n>=0)this.near.splice(n,1);
    this.loose.set(c.key,{key:c.key,type:c.type,color:c.color,x:c.x,y:c.y,z:c.z,yaw:c.yaw,pitch:c.pitch,roll:0,vx:c.fx*c.v+vx,vy,vz:c.fz*c.v+vz,wy:spin,wp:spin*0.35,wr:spin*0.6,life:0});
  }
  collide(me,quiet=false){
    const f=[Math.sin(me.yaw),Math.cos(me.yaw)];
    const test=(c,loose)=>{
      if(Math.abs(c.y-me.y)>1.5)return;const big=isBig(c.type);
      const L=HALF[c.type]-1.05,cf=[Math.sin(c.yaw),Math.cos(c.yaw)];if(Math.hypot(c.x-me.x,c.z-me.z)>L+4)return;
      for(const a of[1.25,-1.25])for(const b of big?[L,L/3,-L/3,-L]:[L,-L]){
        const nx=c.x+cf[0]*b-me.x-f[0]*a,nz=c.z+cf[1]*b-me.z-f[1]*a,d=Math.hypot(nx,nz);if(d>2.05||d<1e-4)continue;
        const ux=nx/d,uz=nz/d,cvx=loose?c.vx:cf[0]*c.v,cvz=loose?c.vz:cf[1]*c.v,rel=(me.vx-cvx)*ux+(me.vz-cvz)*uz;
        if(rel<=0)return;
        const J=rel*(big?0.75:1.15),up=Math.min(9,1.5+rel*0.2);
        if(loose){c.vx+=ux*J;c.vz+=uz*J;c.vy=Math.max(c.vy,up*0.6)}
        else this.free(c,ux*J,up,uz*J,(ux*f[1]-uz*f[0]>0?1:-1)*(1+rel*0.09));
        if(!quiet){const k=Math.min(rel*(big?0.6:0.28),30);me.vx-=ux*k;me.vz-=uz*k;if(rel>2)this.events.push({t:'bam',x:c.x,y:c.y+1.4,z:c.z,v:rel,type:c.type,loose})}
        return;
      }
    };
    for(const c of[...this.near])test(c,false);
    for(const c of this.loose.values())test(c,true);
  }
  blast(x,y,z,r){
    if(y>14)return 0;let n=0;
    for(const c of[...this.cars]){const dx=c.x-x,dz=c.z-z,q=Math.hypot(dx,dz);if(q>r)continue;const d=Math.max(0.5,q),k=1-d/(r+3);this.free(c,dx/d*(6+12*k),6+10*k,dz/d*(6+12*k),(c.id&1?1:-1)*(2+4*k));n++}
    return n;
  }
}
