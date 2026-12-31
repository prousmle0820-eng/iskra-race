import {FIELD,support,near} from './world.js';
import {TOW} from './traffic.js';
const clamp=(v,a,b)=>v<a?a:v>b?b:v,wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
const pick=a=>a[Math.floor(Math.random()*a.length)];
export const DED=1.9,SQUAD=6;
const POST=[[1,4.8],[1,-4.8],[9.5,0],[16,4],[16,-4],[23,0]],CRUMB=2.5;
export const WHO={ded:{name:'Дед Хлопок',pitch:0.55,rate:0.85},viu:{name:'Капитан Виу',pitch:1.25,rate:1.05},tow:{name:'Буксирыч',pitch:0.85,rate:1.0},guide:{name:'',pitch:1.15,rate:0.95}};
const LINES={
  wake:['Апчхи! Кто щекочет мой хлопок?','Ой, гости! А ну-ка догоню!','Хр-р... А? Кто тут катается?'],
  toss:['Оп-ля! Полетели!','Лови облачко!','Ух, как высоко!'],
  back:['Приезжай ещё! А я посплю.','Уф, набегался. Хр-р-р...'],
  chase:['Виу-виу! Команда, за мной!','Виу-виу! Водитель, притормози!','Виу-виу! Нужно ехать аккуратно!'],
  more:['Виу! Ещё машинка едет на помощь!','Виу-виу! Нас теперь больше!'],
  caught:['Молодец, что остановился! Езжай осторожно!','Вот и славно! Береги машинки!'],
  bye:['Ладно, езжай аккуратно!','Виу! До встречи!'],fly:['Ух ты, улетел! Красиво!'],
  tow:['Привет! Я Буксирыч! Кому помочь?','Крючок наготове! Хорошей дороги!','Би-бип! Какая красивая машинка!'],towHit:['Ой-ой! Ничего, я крепкий!']};

export class Actors{
  constructor(){this.events=[];this.trail=[];this.L=0;this.cops=[];this.squad=null;this.hits=0;this.coolCop=0;this.towT=12;this.towTalk=0;this.t=0;
    this.ded={x:FIELD.x,z:FIELD.z,yaw:-Math.PI/2,v:0,mode:'sleep',t:0,cool:0,lid:1,spin:0}}
  talk(who,k){this.events.push({t:'talk',who,text:pick(LINES[k])})}
  reset(){this.trail.length=0;this.L=0;this.cops.length=0;this.squad=null}
  hit(e){
    if(e.type===TOW){this.talk('tow','towHit');return}
    if(e.loose)return;
    if(this.squad){if(this.squad.mode==='chase'&&this.cops.length<SQUAD&&this.squad.t-this.squad.last>2){this.squad.last=this.squad.t;this.join(this.L-60);this.talk('viu','more')}return}
    if(this.coolCop>0)return;this.hits++;if(this.hits>=3||Math.random()<0.35){this.hits=0;this.start()}
  }
  start(){
    const T=this.trail;if(!T.length||this.L-T[0].L<30){this.hits=3;return false}
    this.squad={mode:'chase',t:0,near:0,air:0,last:0};for(let i=0;i<4;i++)this.join(this.L-48-i*7);this.talk('viu','chase');return true;
  }
  join(s){
    const i=this.cops.length,q=this.point(Math.max(this.trail[0].L,s));this.cops.push({i,s:Math.max(this.trail[0].L,s),lat:i?Math.sign(POST[i][1]||1)*3:0,x:q.x,y:q.y,z:q.z,yaw:q.yaw,h:q.yaw,vx:0,vz:0,v:12,fade:0,duck:0});
  }
  mark(me){
    const T=this.trail,l=T[T.length-1],d=l?Math.hypot(me.x-l.x,me.z-l.z):CRUMB;if(l&&d<CRUMB)return;
    if(d>30)T.length=0;this.L+=T.length?d:0;
    const yaw=l&&T.length?Math.atan2(me.x-l.x,me.z-l.z):me.yaw,cx=-Math.cos(yaw),cz=Math.sin(yaw),room=k=>{for(const w of[4.8,3.2,1.6]){const x=me.x+cx*w*k,z=me.z+cz*w*k;let ok=support(x,z,me.y)>-1;if(ok)near(x,z,1.3,b=>{if(b.y1>me.y+0.4&&b.y0<me.y+1.5)ok=false});if(ok)return w}return 0};
    T.push({x:me.x,y:me.y,z:me.z,yaw,L:this.L,r:room(1),l:room(-1)});if(T.length>110)T.shift();
  }
  point(s,me){
    const T=this.trail;let a=0,b=T.length-1;if(s>=T[b].L){const p=T[b];if(!me)return p;const d=Math.hypot(me.x-p.x,me.z-p.z),k=d>0.01?Math.min(1,(s-p.L)/d):0;return{x:p.x+(me.x-p.x)*k,y:p.y+(me.y-p.y)*k,z:p.z+(me.z-p.z)*k,yaw:d>1?Math.atan2(me.x-p.x,me.z-p.z):p.yaw,r:p.r,l:p.l}}
    if(s<=T[0].L)return T[0];while(b-a>1){const m=(a+b)>>1;if(T[m].L<=s)a=m;else b=m}
    const p=T[a],q=T[b],k=(s-p.L)/(q.L-p.L||1);return{x:p.x+(q.x-p.x)*k,y:p.y+(q.y-p.y)*k,z:p.z+(q.z-p.z)*k,yaw:q.yaw,r:Math.min(p.r,q.r),l:Math.min(p.l,q.l)};
  }
  step(dt,me,traffic,kid){
    this.t+=dt;this.coolCop=Math.max(0,this.coolCop-dt);const car=me.mode==='car'&&!me.dead;
    if(car&&(!this.squad||this.squad.mode==='chase'))this.mark(me);
    if(this.squad)this.police(dt,me,traffic,car);
    traffic.cops=this.cops;
    this.harvest(dt,me,car,kid);this.tow(dt,me,traffic,car);
  }
  police(dt,me,traffic,car){
    const S=this.squad,C=this.cops,mv=Math.hypot(me.vx,me.vz),last=this.trail[this.trail.length-1];S.t+=dt;
    const head=this.L+(car&&S.mode==='chase'?Math.min(CRUMB,Math.hypot(me.x-last.x,me.z-last.z)):0);let dn=1e9;for(const c of C)dn=Math.min(dn,Math.hypot(me.x-c.x,me.z-c.z));
    if(S.mode==='chase'){
      if(!car){S.air+=dt;if(S.air>2.5){this.talk('viu','fly');S.mode='leave';S.t=0}}else S.air=0;
      S.near=dn<13&&mv<3?S.near+dt:0;
      if(S.near>1.1){this.talk('viu','caught');S.mode='leave';S.t=-2.2;this.events.push({t:'star',x:me.x,y:me.y+2,z:me.z})}
      else if(S.t>45||dn>260){this.talk('viu','bye');S.mode='leave';S.t=0}
    }else if(S.t>1.5){this.cops.length=0;this.squad=null;this.coolCop=20;return}
    for(const c of C){
      const post=POST[c.i],sd=Math.sign(post[1]),p0=this.point(c.s,me);let back=post[0],lat=Math.abs(post[1]);
      const room=sd>0?p0.r:p0.l;if(lat>room){lat=room;if(back<6)back=9+c.i*7}
      if((c.duck-=dt)<=0){const f=[Math.sin(c.h),Math.cos(c.h)];for(const q of traffic.near){const x=q.x-c.x,z=q.z-c.z,al=x*f[0]+z*f[1];if(al>-3&&al<9+c.v*0.7&&Math.abs(z*f[0]-x*f[1])<2.6&&Math.abs(q.y-c.y)<2){c.duck=0.7;break}}}
      if(c.duck>0&&sd){lat=0;back=Math.max(back,11+c.i*6)}
      if(S.mode==='chase'){c.fade=Math.min(1,c.fade+dt*2);c.v=Math.max(0,c.v+clamp(clamp(mv+(head-c.s-back)*0.7,0,74)-c.v,-30*dt,17*dt))}
      else{c.v=Math.max(0,c.v-16*dt);if(S.t>0.6)c.fade=Math.max(0,c.fade-dt*1.2)}
      const lim=Math.max(c.s,head-Math.max(0,5.6-Math.abs(c.lat)*1.6));c.s=Math.max(this.trail[0].L,Math.min(lim,c.s+c.v*dt));
      const p=this.point(c.s,me);c.h+=wrap((c.s>head-3&&car&&mv>4?me.yaw:p.yaw)-c.h)*Math.min(1,dt*7);
      const g=clamp((sd*lat-c.lat)*2.2,-1,1)*Math.min(5,1+c.v*0.4);c.lat+=g*dt;
      let x=p.x-Math.cos(c.h)*c.lat,z=p.z+Math.sin(c.h)*c.lat;const push=(o,r)=>{const u=x-o.x,w=z-o.z,d=Math.hypot(u,w);if(d<r){if(d<0.05){x+=Math.cos(c.h)*r;z-=Math.sin(c.h)*r}else{x=o.x+u/d*r;z=o.z+w/d*r}}};
      if(car&&Math.abs(me.y-p.y)<2)push(me,3.6);for(const o of C)if(o.i<c.i)push(o,3.8);
      near(x,z,1.1,b=>{if(b.y1>p.y+0.4&&b.y0<p.y+1.5){x+=b.nx*b.pen;z+=b.nz*b.pen}});
      const ux=x-c.x,uz=z-c.z,ud=Math.hypot(ux,uz),k=Math.min(1,(c.v+14)*1.25*dt/(ud||1));c.x+=ux*k;c.z+=uz*k;c.y=p.y;c.yaw=c.h-Math.atan2(g,Math.max(6,c.v));c.vx=Math.sin(c.yaw)*c.v;c.vz=Math.cos(c.yaw)*c.v;
    }
  }
  harvest(dt,me,car,kid){
    const h=this.ded;h.t+=dt;h.cool=Math.max(0,h.cool-dt);
    const inz=car&&me.y<8&&Math.hypot(me.x-FIELD.x,me.z-FIELD.z)<FIELD.r,dx=me.x-h.x,dz=me.z-h.z,d=Math.hypot(dx,dz);let tv=0,ta=h.yaw;
    if(h.mode==='sleep'){h.lid=Math.min(1,h.lid+dt);if(inz&&h.cool<=0){h.mode='wake';h.t=0;this.talk('ded','wake');this.events.push({t:'horn',x:h.x,z:h.z})}}
    else if(h.mode==='wake'){h.lid=Math.max(0,h.lid-dt*1.4);ta=Math.atan2(dx,dz);if(h.t>1.6)h.mode='chase'}
    else if(h.mode==='chase'){h.lid=0;ta=Math.atan2(dx,dz);tv=((kid?9:19)+clamp((d-45)*0.3,0,kid?17:22))*Math.max(0.25,Math.cos(wrap(ta-h.yaw)));if(!inz){h.mode='back';h.cool=1.5;this.talk('ded','back')}
      else if(d<8.2*DED&&h.cool<=0&&me.y<3){h.cool=5;const n=d||1;me.toss(dx/n*(kid?9:13),kid?7:9.5,dz/n*(kid?9:13));this.talk('ded','toss');this.events.push({t:'fluff',x:me.x,y:me.y+1,z:me.z,n:46});h.v=0}}
    else{const x=FIELD.x-h.x,z=FIELD.z-h.z,q=Math.hypot(x,z);h.lid=Math.min(0.45,h.lid+dt*0.3);if(inz&&h.cool<=0)h.mode='chase';else if(q<8)h.mode='sleep';else{ta=Math.atan2(x,z);tv=(6+clamp(q*0.05,0,14))*Math.max(0.2,Math.cos(wrap(ta-h.yaw)))}}
    const w=wrap(ta-h.yaw);h.yaw+=clamp(w*2.2,-0.95,0.95)*dt;h.v+=clamp(tv-h.v,-14*dt,6*dt);
    const nx=h.x+Math.sin(h.yaw)*h.v*dt,nz=h.z+Math.cos(h.yaw)*h.v*dt;if(Math.hypot(nx-FIELD.x,nz-FIELD.z)<FIELD.r-16){h.x=nx;h.z=nz}else h.v*=0.9;
    h.spin+=h.v*dt;
    if(me.y<8&&!me.dead){const R=me.mode==='jet'?8*DED:5.4*DED,X=me.x-h.x,Z=me.z-h.z,q=Math.hypot(X,Z);if(q<R&&q>0.01){const p=R-q,a=X/q,b=Z/q;me.x+=a*p;me.z+=b*p;const vn=me.vx*a+me.vz*b;if(vn<0){me.vx-=1.2*vn*a;me.vz-=1.2*vn*b}}}
  }
  tow(dt,me,traffic,car){
    this.towTalk=Math.max(0,this.towTalk-dt);const now=traffic.cars.find(c=>c.type===TOW);
    if(now){if(car&&this.towTalk<=0&&Math.hypot(now.x-me.x,now.z-me.z)<24){this.towTalk=22;this.talk('tow','tow');this.events.push({t:'bip',x:now.x,z:now.z})}return}
    if((this.towT-=dt)>0)return;this.towT=1;const f=[Math.sin(me.yaw),Math.cos(me.yaw)];let b=null;
    for(const c of traffic.cars){if(c.turn||c.e.minor||c.e.cls<2)continue;const x=c.x-me.x,z=c.z-me.z,d=Math.hypot(x,z),al=x*f[0]+z*f[1];if(d<150||d>420||al<d*0.6)continue;const q=d+(c.fx*f[0]+c.fz*f[1]>0?0:120);if(!b||q<b.q)b={q,c}}
    if(b){b.c.type=TOW;b.c.half=3.4;b.c.v0=Math.min(b.c.v0,11);this.towT=35+Math.random()*35}
  }
}
