import {support,near,padAt,deckAt,deckWall,laneGuide,LAND,SX,SZ,SEA} from './world.js';

export const G=9.81;
const clamp=(v,a,b)=>v<a?a:v>b?b:v,dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const norm=a=>{const l=Math.hypot(a[0],a[1],a[2])||1;return[a[0]/l,a[1]/l,a[2]/l]};
const DECKM=7;
const wrap=a=>{while(a>Math.PI)a-=2*Math.PI;while(a<-Math.PI)a+=2*Math.PI;return a};

export const JET={vs:34,cruise:78,slow:46,max:150,ab:215,nMax:7,nMin:-2.5,alphaStall:0.29,ceiling:1400};
export const CAR={max:62,nitro:88,turbo:104,wheel:2.7,grip:21,bite:15,hold:44,spin:2.2};

export class Vehicle{
  constructor(x,z,yaw){this.events=[];this.acro=false;this.assist=true;this.kid=false;this.reset(x,z,yaw)}
  reset(x,z,yaw){
    Object.assign(this,{x,y:support(x,z,1),z,yaw,vx:0,vy:0,vz:0,pitch:0,roll:0,steer:0,mode:'car',phase:'',wing:0,want:0,wingV:0,ground:true,gas:0,nitro:false,gasT:0,turbo:0,
      n:1,p:0,alpha:0,stall:0,thrust:0,air:0,slip:0,px:0,py:0,dead:0,edge:false,scan:0,climb:0,yawV:0,drift:false,acc:0,lean:0,guide:null,gk:0,held:0});
    this.d=[Math.sin(yaw),0,Math.cos(yaw)];this.u=[0,1,0];
  }
  get speed(){return Math.hypot(this.vx,this.vy,this.vz)}
  get fwd(){return this.mode==='jet'?this.d:[Math.sin(this.yaw)*Math.cos(this.pitch),Math.sin(this.pitch),Math.cos(this.yaw)*Math.cos(this.pitch)]}
  get height(){return this.y-support(this.x,this.z,this.y)}
  emit(t,v){this.events.push({t,v,x:this.x,y:this.y,z:this.z})}
  toggle(){
    if(this.dead)return;
    if(this.want){this.want=0;if(this.mode==='jet')this.phase='land';this.emit('land')}
    else{this.want=1;this.phase=this.mode==='car'?'takeoff':'';this.emit('takeoff')}
  }
  step(dt,q){
    if(this.dead>0)return;
    this.gas=q.gas?1:0;this.gasT=q.gas?this.gasT+dt:0;this.nitro=this.gasT>=2;
    this.turbo=Math.max(0,this.turbo-dt);
    const rate=1/1.2,w=this.want&&!(this.mode==='jet'&&this.phase==='land')?1:this.mode==='jet'?(this.height<9?0:1):0;
    this.wing+=clamp(w-this.wing,-rate*dt,rate*dt);
    if(this.mode==='car')this.car(dt,q);else this.jet(dt,q);
    this.hit();
  }

  car(dt,q){
    const up=this.want===1,f=[Math.sin(this.yaw),Math.cos(this.yaw)],r=[-f[1],f[0]];
    let vf=this.vx*f[0]+this.vz*f[1],vl=this.vx*r[0]+this.vz*r[1];const av=Math.abs(vf),tg=clamp(q.x,-1,1);
    this.held=Math.abs(tg)>0.05?this.held+dt:0;
    const more=Math.abs(tg)>Math.abs(this.steer)&&tg*this.steer>=0,rate=more?1/(0.10+av*0.0018):1/0.075;
    this.steer+=clamp(tg-this.steer,-rate*dt,rate*dt);
    if(this.ground){
      const gas=q.gas||up,hand=!!q.hand,top=(this.turbo>0?CAR.turbo:this.nitro?CAR.nitro:CAR.max)*(this.kid?0.42:1);
      let a=0;
      if(gas&&!q.brake)a=(this.turbo>0?30:this.nitro?19:14)*(this.kid?0.75:1)*Math.max(-0.5,1-(vf/top)**2)*(hand?0.55:1);
      else if(q.brake)a=vf>0.6?-26:-9*Math.max(0,1-(vf/-15)**2);
      else a=-Math.sign(vf)*Math.min(av/dt,1.4+0.0022*vf*vf);
      if(hand&&!gas)a-=Math.sign(vf)*Math.min(av/dt,4);
      const bend=this.assist&&!hand&&vf>0?clamp((this.held-0.12)/0.3,0,1)*clamp((Math.abs(this.steer)-0.55)/0.35,0,1):0,ease=this.kid?14:24;
      if(bend>0&&vf>ease)a=Math.min(a,a+(-Math.min(this.kid?20:16,(vf-ease)*2.2)-a)*bend);
      vf+=a*dt;this.acc+=(a-this.acc)*Math.min(1,dt*7);
      const s=this.steer*(0.62+0.38*Math.abs(this.steer)),sp0=Math.hypot(vf,vl),slide=hand&&sp0>5,lim=slide?Math.min(2.7,0.9+34/Math.max(sp0,8)):Math.min(av*Math.tan(0.62)/CAR.wheel,(CAR.grip+CAR.bite*clamp(this.held/0.35,0,1))/Math.max(av,1),CAR.spin),beta=Math.atan2(vl,Math.max(av,1));
      let yr=-s*lim*(vf<0&&!slide?-1:1);
      if(this.drift&&!slide&&vf>4)yr-=beta*2.6*(1-Math.abs(this.steer)*0.6);
      else if(this.assist&&!hand&&!q.brake&&Math.abs(tg)<0.05&&vf>5){
        if(--this.gk<=0){this.gk=4;const g=laneGuide(this.x,this.z,this.yaw,vf,this.guide&&this.guide.e);this.guide=g?{e:g.e,yaw:g.yaw}:null}
        if(this.guide){const e=wrap(this.guide.yaw-this.yaw);if(Math.abs(e)<0.8)yr+=clamp(e*3.4,-lim*0.8,lim*0.8)*Math.min(1,(vf-5)/8)}
      }else{this.guide=null;this.gk=0}
      this.yawV+=(yr-this.yawV)*Math.min(1,dt/(0.04+av*0.0006));
      this.yaw+=this.yawV*dt;
      const c=Math.cos(this.yawV*dt),n=Math.sin(this.yawV*dt),tot=Math.hypot(vf,vl),nf=vf*c+vl*n,nl=vl*c-vf*n;
      vf=nf;const cap=(slide?8:this.drift?17:CAR.hold)*dt,want=Math.abs(nl)*Math.min(1,(slide?2.4:this.drift?5:11)*dt);
      vl=nl-Math.sign(nl)*Math.min(cap,want);
      const now=Math.hypot(vf,vl);if(now>0.5&&tot>now)vf+=Math.sign(vf)*(tot-now)*(slide?0.72:0.85);
      this.drift=slide?Math.abs(vl)>1.5||this.drift:this.drift&&Math.abs(vl)>1.6;
      this.slip=vl;
      const F=[Math.sin(this.yaw),Math.cos(this.yaw)],R=[-F[1],F[0]];
      this.vx=F[0]*vf+R[0]*vl;this.vz=F[1]*vf+R[1]*vl;
      const pad=padAt(this.x,this.z);
      if(pad&&vf>2&&F[0]*pad.dx+F[1]*pad.dz>0.3){if(this.turbo<0.9)this.emit('boost');this.turbo=1.5}
      this.roll+=(clamp(this.yawV*vf*0.0042+vl*0.006,-0.1,0.1)-this.roll)*Math.min(1,dt*7);
      this.lean+=(clamp(this.acc*0.0019,-0.05,0.032)-this.lean)*Math.min(1,dt*7);
    }else{
      this.yawV*=Math.exp(-dt*3);this.yaw+=(this.yawV-this.steer*0.7)*dt;this.slip=0;this.drift=false;this.guide=null;this.roll*=Math.exp(-dt*2.5);this.lean*=Math.exp(-dt*3);this.acc=0;
      const k=Math.exp(-dt*0.02);this.vx*=k;this.vz*=k;
    }
    const x0=this.x,z0=this.z,y0=this.y;
    this.x+=this.vx*dt;this.z+=this.vz*dt;
    let g=support(this.x,this.z,this.y);
    if((this.ground&&g>y0+0.5&&g<y0+2.1&&deckAt(this.x,this.z,y0+0.7)<g-0.01)||(this.y<DECKM&&deckWall(this.x,this.z,this.y,this.yaw))){
      this.x=x0;this.z=z0;this.vx*=-0.35;this.vz*=-0.35;g=support(x0,z0,this.y);if(Math.hypot(this.vx,this.vz)>1.5)this.emit('crash',12);
    }
    this.vy-=G*1.25*dt;let y=this.y+this.vy*dt;
    if(y<=g){
      const fall=-this.vy,slope=this.ground?Math.min((g-y0)/dt,Math.hypot(this.vx,this.vz)*0.24):0;
      if(!this.ground&&fall>4)this.emit('touch',fall);
      if(g===SEA){this.emit('splash');this.dead=1;return}
      y=g;this.vy=slope>0.2?slope:0;this.ground=true;this.air=0;
    }else if(y>g+0.06||this.vy-(g-y0)/dt>2.2){if(this.ground&&this.vy>3)this.emit('jump',this.vy);this.ground=false;this.air+=dt}
    else y=g;
    this.y=y;
    const hs=Math.hypot(this.vx,this.vz),tp=hs>2?Math.atan2(this.vy,hs)*(this.ground?1:0.55):0;
    this.pitch+=(tp-this.pitch)*Math.min(1,dt*(this.ground?16:2.5));
    if(up&&this.wing>=0.85&&(this.ground||this.want)){
      this.mode='jet';this.phase='takeoff';this.ground=false;this.d=norm([this.vx+f[0]*6,Math.max(0,this.vy),this.vz+f[1]*6]);this.u=[0,1,0];this.level();this.n=1;this.p=0;this.emit('liftoff');
    }
  }

  level(){const k=this.d[1];this.u=norm([-this.d[0]*k,1-k*k,-this.d[2]*k])}
  bank(){
    const d=this.d,u0=norm([-d[0]*d[1],1-d[1]*d[1],-d[2]*d[1]]),r0=cross(d,u0);
    return Math.atan2(dot(this.u,r0),dot(this.u,u0));
  }

  jet(dt,q){
    this.px+=(q.x-this.px)*Math.min(1,dt*9);this.py+=(q.y-this.py)*Math.min(1,dt*9);
    if(this.phase==='takeoff')return this.lift(dt,q);
    if(this.phase==='land')return this.descend(dt,q);
    let sx=this.px,sy=this.py;
    let v=Math.max(4,this.speed);const d=this.d;
    this.edge=this.x<LAND.x0||this.x>LAND.x1||this.z<LAND.z0||this.z>LAND.z1;
    const auto=this.edge||!this.acro,phi=this.bank(),gam=Math.asin(clamp(d[1],-1,1)),h=this.height;
    if(this.edge){
      const want=Math.atan2(SX/2-this.x,SZ/2-this.z),cur=Math.atan2(d[0],d[2]);sx=clamp(-wrap(want-cur)*1.6,-1,1);sy=Math.max(sy,0);
    }
    const aero=(v/JET.vs)**2,avail=Math.min(JET.nMax,aero);
    let nc,roll;
    if(auto){
      const top=avail>1.25?Math.acos(1/Math.min(avail*0.86,5)):0.38,bt=sx*Math.min(1.33,top);
      roll=clamp((bt-phi)*4.2,-3.4,3.4);
      let gt=sy*(sy>0?0.85:0.7);
      if(this.y>JET.ceiling-150)gt=Math.min(gt,(JET.ceiling-this.y)/260);
      const land=q.brake&&v<62;
      gt=Math.max(gt,-Math.asin(clamp((h-(land?-1.2:7))/(v*1.25),-1,1)));
      const w=this.wall(v);if(w)gt=Math.max(gt,w);
      const cp=Math.max(0.17,Math.cos(phi)),av=v*clamp((gt-gam)*2.1,-1.6,1.6)+G*Math.cos(gam);
      nc=Math.abs(phi)<1.45?Math.max(av/(G*cp),-2.2*Math.max(0,1-Math.abs(phi)/0.9)):1;
    }else{
      roll=sx*3.5;nc=this.u[1]+(sy>0?sy*(JET.nMax-1):sy*3.2);
    }
    this.stall+=((aero<1.02||(nc>aero*1.02&&aero<3)?1:0)-this.stall)*Math.min(1,dt*5);
    nc=clamp(nc,Math.max(JET.nMin,-aero*0.7),avail);
    this.n+=(nc-this.n)*Math.min(1,dt/0.11);
    const auth=clamp(aero/1.6,0.25,1);
    this.p+=(roll*auth-this.p)*Math.min(1,dt/0.13);
    const a=clamp(this.n/Math.max(aero,0.2),-0.7,1.1)*JET.alphaStall;this.alpha+=(a-this.alpha)*Math.min(1,dt*9);

    const target=q.brake?JET.slow:q.gas?(this.nitro?JET.ab:JET.max):JET.cruise;
    const drag=0.00062*v*v+2.4*this.n*this.n*(JET.vs/v)**2+(q.brake&&v>target?16:0)+(this.stall>0.5?2:0);
    const tmax=(q.gas?(this.nitro?48:34):q.brake?7:22)*clamp(1-(this.y-JET.ceiling)/500,0,1);
    const T=clamp((target-v)*1.1+drag+G*d[1],0,tmax);
    this.thrust+=(T/48-this.thrust)*Math.min(1,dt*4);
    v=Math.max(4,v+(T-drag-G*d[1])*dt);

    const r=cross(d,this.u),k=this.n*G/v*dt,g=G/v*dt;
    this.d=norm([d[0]+this.u[0]*k+d[0]*d[1]*g,d[1]+this.u[1]*k-(1-d[1]*d[1])*g,d[2]+this.u[2]*k+d[2]*d[1]*g]);
    const pr=this.p*dt;let u=[this.u[0]+r[0]*pr,this.u[1]+r[1]*pr,this.u[2]+r[2]*pr];
    const c=dot(u,this.d);this.u=norm([u[0]-this.d[0]*c,u[1]-this.d[1]*c,u[2]-this.d[2]*c]);
    this.move(v,dt);
  }
  wall(v){
    if(--this.scan>0)return this.climb;this.scan=6;this.climb=0;
    const d=this.d,l=Math.hypot(d[0],d[2])||1;
    for(let k=1;k<=9;k++){
      const s=v*0.25*k,x=this.x+d[0]*s,z=this.z+d[2]*s,y=this.y+d[1]*s;let t=0;
      near(x,z,3,b=>{if(y<b.y1+4&&y>b.y0-3)t=Math.max(t,b.y1+7)});
      if(t){const a=Math.atan2(t-this.y,s*l*0.9);if(a<1.15)this.climb=Math.max(this.climb,a)}
    }
    return this.climb;
  }
  move(v,dt){
    [this.vx,this.vy,this.vz]=[this.d[0]*v,this.d[1]*v,this.d[2]*v];
    this.x+=this.vx*dt;this.y+=this.vy*dt;this.z+=this.vz*dt;
    const f=Math.hypot(this.d[0],this.d[2]);if(f>0.05)this.yaw=Math.atan2(this.d[0],this.d[2]);
    this.floor();
  }
  floor(){
    const g=support(this.x,this.z,this.y+1.5);
    if(this.y>g+0.02)return;
    if(g===SEA){if(this.phase!=='takeoff'){this.boom('splash');return}this.y=g+0.1;this.vy=Math.max(0,this.vy);return}
    const sink=-this.vy,b=Math.abs(this.bank());this.y=g;
    if(this.phase==='takeoff'){this.vy=Math.max(0,this.vy);return}
    if(sink>17||b>1.1){this.boom('explode');return}
    this.touchdown(sink);
  }
  touchdown(sink){
    this.mode='car';this.phase='';this.want=0;this.ground=true;this.vy=0;this.yaw=Math.atan2(this.d[0],this.d[2]);
    this.pitch=0;this.roll=0;this.steer=0;this.alpha=0;this.n=1;this.stall=0;this.thrust=0;this.emit('touch',Math.max(3,sink));this.emit('landed');
  }
  lift(dt,q){
    const yv=-this.px*0.9;this.yaw+=yv*dt;const f=[Math.sin(this.yaw),Math.cos(this.yaw)];
    let vh=Math.max(0,this.vx*f[0]+this.vz*f[1]);const h=this.height;
    vh+=(vh<JET.cruise?24:-4)*dt;
    const vy=h<14?9:6;this.vy+=clamp(vy-this.vy,-14*dt,16*dt);
    this.vx=f[0]*vh;this.vz=f[1]*vh;this.x+=this.vx*dt;this.y+=this.vy*dt;this.z+=this.vz*dt;
    this.d=norm([f[0]*Math.max(vh,8),this.vy*0.8,f[1]*Math.max(vh,8)]);this.level();
    const r=cross(this.d,this.u),b=this.px*0.35;this.u=norm([this.u[0]+r[0]*b,this.u[1]+r[1]*b,this.u[2]+r[2]*b]);
    this.alpha+=(0.12-this.alpha)*Math.min(1,dt*3);this.thrust+=(0.9-this.thrust)*Math.min(1,dt*5);this.n=1;this.p=0;
    if(vh>JET.vs*1.35&&h>12){this.phase='';const v=Math.hypot(this.vx,this.vy,this.vz);this.d=[this.vx/v,this.vy/v,this.vz/v];const c=dot(this.u,this.d);this.u=norm([this.u[0]-this.d[0]*c,this.u[1]-this.d[1]*c,this.u[2]-this.d[2]*c]);this.emit('flying')}
    this.floor();
  }
  descend(dt,q){
    const yv=-this.px*1.1;this.yaw+=yv*dt;const f=[Math.sin(this.yaw),Math.cos(this.yaw)],h=this.height;
    let vh=Math.hypot(this.vx,this.vz);const vt=q.gas?46:q.brake?4:24;vh+=clamp(vt-vh,-20*dt,12*dt);
    const vy=-Math.min(30,2.4+Math.max(0,h-1)*0.75);this.vy+=clamp(vy-this.vy,-22*dt,34*dt);
    this.vx=f[0]*vh;this.vz=f[1]*vh;this.x+=this.vx*dt;this.y+=this.vy*dt;this.z+=this.vz*dt;
    const t=norm([f[0]*Math.max(vh,20),clamp(this.vy*0.25,-6,2),f[1]*Math.max(vh,20)]);
    const k=Math.min(1,dt*3);this.d=norm([this.d[0]+(t[0]-this.d[0])*k,this.d[1]+(t[1]-this.d[1])*k,this.d[2]+(t[2]-this.d[2])*k]);
    const b=this.px*0.3;const o=this.u;this.level();const r=cross(this.d,this.u),w=[this.u[0]+r[0]*b,this.u[1]+r[1]*b,this.u[2]+r[2]*b];this.u=norm([o[0]+(w[0]-o[0])*k,o[1]+(w[1]-o[1])*k,o[2]+(w[2]-o[2])*k]);
    this.alpha+=(0.1-this.alpha)*Math.min(1,dt*3);this.thrust+=(0.55-this.thrust)*Math.min(1,dt*3);this.stall=0;this.n=1;
    const g=support(this.x,this.z,this.y+1.5);
    if(this.y<=g+0.02){if(g===SEA){this.boom('splash');return}this.y=g;this.d=[f[0],0,f[1]];this.touchdown(Math.max(0,-this.vy))}
  }
  boom(t){if(this.dead)return;this.emit(this.kid&&t==='explode'?'oops':t);this.dead=1}

  hit(){
    if(this.dead)return;
    const jet=this.mode==='jet',R=jet?3.1:1.1,f=[Math.sin(this.yaw),Math.cos(this.yaw)],o=jet?[0]:[1.35,-1.35];
    for(const s of o){
      const cx=this.x+f[0]*s,cz=this.z+f[1]*s;
      let best=null;
      near(cx,cz,R,b=>{
        const lo=jet?this.y-0.6:this.y+0.7,hi=this.y+1.6;if(hi<b.y0||lo>=b.y1)return;
        if(!best||b.pen>best.pen)best={nx:b.nx,nz:b.nz,pen:b.pen};
      });
      if(!best)continue;
      this.x+=best.nx*(best.pen+0.01);this.z+=best.nz*(best.pen+0.01);
      const vn=this.vx*best.nx+this.vz*best.nz;if(vn>=0)continue;
      if(jet&&-vn>(this.acro?34:46)){this.boom('explode');return}
      const e=jet?1.12:1.12;this.vx-=best.nx*vn*e;this.vz-=best.nz*vn*e;
      if(jet){const v=Math.max(20,Math.hypot(this.vx,this.vy,this.vz));this.d=norm([this.vx,this.vy,this.vz]);const c=dot(this.u,this.d);this.u=norm([this.u[0]-this.d[0]*c,this.u[1]-this.d[1]*c,this.u[2]-this.d[2]*c]);this.vx=this.d[0]*v;this.vy=this.d[1]*v;this.vz=this.d[2]*v;this.yaw=Math.atan2(this.d[0],this.d[2])}
      else{this.yaw+=wrap(Math.atan2(this.vx,this.vz)-this.yaw)*(Math.hypot(this.vx,this.vz)>3&&this.vx*f[0]+this.vz*f[1]>0?0.14:0);this.yawV*=0.6}
      if(-vn>3)this.emit('crash',-vn);
    }
  }
  toss(vx,vy,vz){this.vx=vx;this.vy=vy;this.vz=vz;this.y+=0.3;this.ground=false;this.yawV=(Math.random()-0.5)*7;this.emit('tossed')}
  axes(){
    if(this.mode==='jet'){const c=Math.cos(this.alpha),s=Math.sin(this.alpha),d=this.d,u=this.u;return{f:[d[0]*c+u[0]*s,d[1]*c+u[1]*s,d[2]*c+u[2]*s],u:[u[0]*c-d[0]*s,u[1]*c-d[1]*s,u[2]*c-d[2]*s]}}
    const cy=Math.cos(this.yaw),sy=Math.sin(this.yaw),P=this.pitch+this.lean,cp=Math.cos(P),sp=Math.sin(P),f=[sy*cp,sp,cy*cp],u0=[-sy*sp,cp,-cy*sp],r=cross(f,u0),cr=Math.cos(this.roll),sr=Math.sin(this.roll);
    return{f,u:[u0[0]*cr+r[0]*sr,u0[1]*cr+r[1]*sr,u0[2]*cr+r[2]*sr]};
  }
}
