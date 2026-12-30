import {P,N,SIZE,LANE,LANES,RAMP,PORTAL,hash,seg,place,yawOf,support,near} from './world.js';

export const V=14,WINDOW=26,SLOTS=3,GAP=12.5,END=PORTAL+4;
const G=12.3,mod=(a,b)=>((a%b)+b)%b;
export const COLORS=['#e8292e','#22b8e6','#9bd630','#ff5fa8','#ffc21a','#2ed3a0','#ff7a1a','#8e5bd8','#2f6fe4','#f2f4f8','#3b4152','#e0b23a'];
export const phase=axis=>axis?P/2:0;
export const green=(axis,t)=>{const u=mod(V*t+phase(axis),P);return u<21||u>P-WINDOW-21};

export class Traffic{
  constructor(){this.t=0;this.loose=new Map();this.dodge=new Map();this.near=[];this.events=[]}
  each(px,pz,R,cb){
    const t=this.t,R2=R*R;
    for(let axis=0;axis<2;axis++){
      const pa=axis?pz:px,pb=axis?px:pz,i0=Math.max(0,Math.ceil((pb-R)/P)),i1=Math.min(N,Math.floor((pb+R)/P)),adv=V*t+phase(axis);
      for(let i=i0;i<=i1;i++){
        const db=i*P-pb,half=Math.sqrt(Math.max(0,R2-db*db)),s0=Math.max(-END,pa-half),s1=Math.min(SIZE+END,pa+half);
        for(const dir of[1,-1]){
          const w0=dir>0?s0:-s1,w1=dir>0?s1:-s0,m0=Math.floor((w0-adv-WINDOW)/P),m1=Math.ceil((w1-adv)/P);
          for(let m=m0;m<=m1;m++)for(let j=0;j<SLOTS;j++){
            const w=adv+m*P+j*GAP;if(w<w0||w>w1)continue;
            for(let l=0;l<LANES;l++){
              if((j+l+m&1)===1)continue;
              const h=hash(axis*64+i,m*2+(dir>0?1:0),j*8+l,17);if(h>0.8)continue;
              cb(axis,i,dir,l,dir*w,h,((axis*64+i)*8+l)*2e6+((m+20000)*4+j)*2+(dir>0?1:0));
            }
          }
        }
      }
    }
  }
  pose(axis,i,dir,l,s,h,key,out){
    let off=(l+0.5)*LANE,y=0,pitch=0;
    if(l===1||l===2){
      const k=Math.floor(s/P),g=seg(axis,i,k),t0=g&&g.ramp[dir];
      if(g&&t0!==null){const q=(dir>0?s-k*P:(k+1)*P-s)-t0;
        if(q>0&&q<RAMP.len){y=RAMP.h*q/RAMP.len;pitch=Math.atan(RAMP.h/RAMP.len)}
        else if(q>=RAMP.len&&q<RAMP.len+14){const d=q-RAMP.len,v=RAMP.h+RAMP.h/RAMP.len*d-0.5*G*(d/V)**2;if(v>0){y=v;pitch=Math.atan(RAMP.h/RAMP.len-G*d/V/V)*0.6}}}
    }
    const dg=this.dodge.get(key);if(dg)off+=dg.o;
    const p=place(axis,i,s,dir,off);
    out.x=p[0];out.y=y;out.z=p[1];out.yaw=yawOf(axis,dir)-(dg?dg.v*0.06:0);out.pitch=pitch;out.roll=0;out.big=l===3&&h<0.16;out.color=Math.floor(h*997)%COLORS.length;
    const edge=Math.min(s+END,SIZE+END-s);out.scale=Math.min(1,edge/6);out.key=key;return out;
  }
  step(dt,me){
    this.t+=dt;this.near.length=0;const jet=me.mode==='jet',mv=[me.vx,me.vz];
    if(me.y<30)this.each(me.x,me.z,60,(axis,i,dir,l,s,h,key)=>{
      if(this.loose.has(key))return;
      const c=this.pose(axis,i,dir,l,s,h,key,{});this.near.push(c);
      const f=[Math.sin(yawOf(axis,dir)),Math.cos(yawOf(axis,dir))],dx=me.x-c.x,dz=me.z-c.z,al=dx*f[0]+dz*f[1],la=-dx*f[1]+dz*f[0],close=V-(mv[0]*f[0]+mv[1]*f[1]);
      let g=this.dodge.get(key),want=0;
      if(me.y<3&&me.mode==='car'){
        const ahead=al>-5&&al<Math.max(18,close*1.7)&&close>-1;
        if(g&&g.side&&al>-7&&al<Math.max(24,close*2))want=g.side;
        else if(ahead&&Math.abs(la)<2.5){const base=(l+0.5)*LANE;want=la>0?-1:1;if(base+want*LANE<0.8)want=1;else if(base+want*LANE>LANES*LANE+1.5)want=-1}
      }
      if(want&&!g){g={o:0,v:0,side:want};this.dodge.set(key,g);this.events.push({t:'honk',x:c.x,z:c.z})}
      if(g){g.side=want;g.seen=this.t;const v=Math.max(-7,Math.min(7,(want*LANE-g.o)*3.2));g.v+=(v-g.v)*Math.min(1,dt*6);g.o+=g.v*dt;if(!want&&Math.abs(g.o)<0.03)this.dodge.delete(key)}
    });
    for(const[k,g]of this.dodge)if(this.t-g.seen>4)this.dodge.delete(k);
    if(!jet||me.y<3.5)this.collide(me);
    for(const[k,c]of this.loose){
      c.life+=dt;if(c.life>7){this.loose.delete(k);continue}
      if(c.rest)continue;
      c.vy-=G*dt;c.x+=c.vx*dt;c.y+=c.vy*dt;c.z+=c.vz*dt;c.yaw+=c.wy*dt;c.pitch+=c.wp*dt;c.roll+=c.wr*dt;
      const g=support(c.x,c.z,c.y);
      near(c.x,c.z,1.2,b=>{if(c.y+0.6>b.y1||c.y+1<b.y0)return;const m=[c.x-b.x0+1.2,b.x1-c.x+1.2,c.z-b.z0+1.2,b.z1-c.z+1.2],i=m.indexOf(Math.min(...m));
        if(i<2){c.x=i?b.x1+1.2:b.x0-1.2;c.vx*=-0.4}else{c.z=i>2?b.z1+1.2:b.z0-1.2;c.vz*=-0.4}});
      if(c.y<=g){c.y=g;const q=Math.exp(-dt*2.4);
        if(c.vy<-3){c.vy*=-0.36;c.wy*=0.6;c.wp*=0.5;c.wr*=0.5}else{c.vy=0;c.wp=c.wr=0;const r=v=>Math.round(v/(2*Math.PI))*2*Math.PI;c.pitch+=(r(c.pitch)-c.pitch)*Math.min(1,dt*7);c.roll+=(r(c.roll)-c.roll)*Math.min(1,dt*7)}
        c.vx*=q;c.vz*=q;c.wy*=q}
    }
  }
  free(c,vx,vy,vz,spin){
    const f=[Math.sin(c.yaw),Math.cos(c.yaw)];
    this.loose.set(c.key,{...c,vx:f[0]*V+vx,vy,vz:f[1]*V+vz,wy:spin,wp:spin*0.35,wr:spin*0.6,life:0});this.dodge.delete(c.key);
  }
  collide(me){
    const f=[Math.sin(me.yaw),Math.cos(me.yaw)];
    const test=(c,loose)=>{
      if(Math.abs(c.y-me.y)>1.5)return;
      const L=c.big?2.9:1.2,cf=[Math.sin(c.yaw),Math.cos(c.yaw)];if(Math.hypot(c.x-me.x,c.z-me.z)>L+4)return;
      for(const a of[1.25,-1.25])for(const b of c.big?[L,0,-L]:[L,-L]){
        const nx=c.x+cf[0]*b-me.x-f[0]*a,nz=c.z+cf[1]*b-me.z-f[1]*a,d=Math.hypot(nx,nz);if(d>2.05||d<1e-4)continue;
        const ux=nx/d,uz=nz/d,cvx=loose?c.vx:cf[0]*V,cvz=loose?c.vz:cf[1]*V,rel=(me.vx-cvx)*ux+(me.vz-cvz)*uz;
        if(rel<=0)return;
        const J=rel*(c.big?0.75:1.15),up=Math.min(9,1.5+rel*0.2);
        if(loose){c.vx+=ux*J;c.vz+=uz*J;c.vy=Math.max(c.vy,up*0.6);c.rest=0}
        else this.free(c,ux*J,up,uz*J,(ux*f[1]-uz*f[0]>0?1:-1)*(1+rel*0.09));
        const k=Math.min(rel*(c.big?0.6:0.28),30);me.vx-=ux*k;me.vz-=uz*k;
        if(rel>2)this.events.push({t:'bam',x:c.x,y:c.y+1.4,z:c.z,v:rel});
        return;
      }
    };
    for(const c of this.near)if(!this.loose.has(c.key))test(c,false);
    for(const c of this.loose.values())test(c,true);
  }
  blast(x,y,z,r){
    if(y>14)return 0;let n=0;
    this.each(x,z,r,(axis,i,dir,l,s,h,key)=>{
      if(this.loose.has(key))return;const c=this.pose(axis,i,dir,l,s,h,key,{}),dx=c.x-x,dz=c.z-z,d=Math.max(0.5,Math.hypot(dx,dz)),k=1-d/(r+3);
      this.free(c,dx/d*(6+12*k),6+10*k,dz/d*(6+12*k),(h>0.4?1:-1)*(2+4*k));n++;
    });
    return n;
  }
}
