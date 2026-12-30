import {FIELD,support,at,laneOff,roadAt,respawn} from './world.js';
import {TOW} from './traffic.js';
const clamp=(v,a,b)=>v<a?a:v>b?b:v,wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
const pick=a=>a[Math.floor(Math.random()*a.length)];
export const WHO={ded:{name:'Дед Хлопок',pitch:0.55,rate:0.85},viu:{name:'Капитан Виу',pitch:1.25,rate:1.05},tow:{name:'Буксирыч',pitch:0.85,rate:1.0},guide:{name:'',pitch:1.15,rate:0.95}};
const LINES={
  wake:['Апчхи! Кто щекочет мой хлопок?','Ой, гости! А ну-ка догоню!','Хр-р... А? Кто тут катается?'],
  toss:['Оп-ля! Полетели!','Лови облачко!','Ух, как высоко!'],
  back:['Приезжай ещё! А я посплю.','Уф, набегался. Хр-р-р...'],
  chase:['Виу-виу! Водитель, притормози!','Виу-виу! Нужно ехать аккуратно!'],
  caught:['Молодец, что остановился! Езжай осторожно!','Вот и славно! Береги машинки!'],
  bye:['Ладно, езжай аккуратно!','Виу! До встречи!'],fly:['Ух ты, улетел! Красиво!'],
  tow:['Привет! Я Буксирыч! Кому помочь?','Крючок наготове! Хорошей дороги!','Би-бип! Какая красивая машинка!'],towHit:['Ой-ой! Ничего, я крепкий!']};

export class Actors{
  constructor(){this.events=[];this.trail=[];this.cop=null;this.hits=0;this.coolCop=0;this.towT=12;this.towTalk=0;this.t=0;
    this.ded={x:FIELD.x,z:FIELD.z,yaw:0.6,v:0,mode:'sleep',t:0,cool:0,lid:1,spin:0}}
  talk(who,k){this.events.push({t:'talk',who,text:pick(LINES[k])})}
  reset(){this.trail.length=0;if(this.cop)this.cop=null}
  hit(e){
    if(e.type===TOW){this.talk('tow','towHit');return}
    if(e.loose||this.cop||this.coolCop>0)return;this.hits++;if(this.hits>=3||Math.random()<0.35){this.hits=0;this.start()}
  }
  start(){
    let L=0,i=0;const T=this.trail;for(i=1;i<T.length&&L<55;i++)L+=Math.hypot(T[i].x-T[i-1].x,T[i].z-T[i-1].z);if(L<30){this.hits=3;return false}
    const q=T[i-1];this.cop={x:q.x,y:q.y,z:q.z,yaw:q.yaw,vx:0,vz:0,v:10,path:T.slice(0,i).reverse(),k:0,t:0,near:0,mode:'chase',fade:0,air:0,pitch:0};this.talk('viu','chase');return true;
  }
  step(dt,me,traffic,kid){
    this.t+=dt;this.coolCop=Math.max(0,this.coolCop-dt);const car=me.mode==='car'&&!me.dead;
    const T=this.trail,l=T[0];if(car&&(!l||Math.hypot(me.x-l.x,me.z-l.z)>2.5)){const p={x:me.x,y:me.y,z:me.z,yaw:me.yaw};T.unshift(p);if(T.length>60)T.pop();if(this.cop&&this.cop.mode==='chase')this.cop.path.push(p)}
    if(this.cop)this.police(dt,me,car);
    traffic.cop=this.cop&&this.cop.mode!=='gone'?this.cop:null;
    this.harvest(dt,me,car,kid);this.tow(dt,me,traffic,car);
  }
  police(dt,me,car){
    const c=this.cop;c.t+=dt;const d=Math.hypot(me.x-c.x,me.z-c.z),mv=Math.hypot(me.vx,me.vz);
    if(c.mode==='chase'){
      c.fade=Math.min(1,c.fade+dt*2);
      let rest=0;for(let i=c.k;i<c.path.length;i++){const a=i===c.k?c:c.path[i-1],b=c.path[i];rest+=Math.hypot(b.x-a.x,b.z-a.z);if(rest>200)break}
      const want=clamp(mv+(rest-9)*0.55,0,72);c.v+=clamp(want-c.v,-26*dt,15*dt);
      if(!car){c.air+=dt;if(c.air>2.5){this.talk('viu','fly');c.mode='leave';c.t=0}}else c.air=0;
      c.near=d<13&&mv<3?c.near+dt:0;
      if(c.near>1.1){this.talk('viu','caught');c.mode='leave';c.t=-2.2;c.v=0;this.events.push({t:'star',x:me.x,y:me.y+2,z:me.z})}
      else if(c.t>40||d>260){this.talk('viu','bye');c.mode='leave';c.t=0}
    }else{c.v=Math.max(0,c.v-14*dt);if(c.t>0.6){c.fade-=dt*1.2;if(c.fade<=0){this.cop=null;this.coolCop=25;return}}}
    let m=c.v*dt;while(m>0&&c.k<c.path.length){const p=c.path[c.k],x=p.x-c.x,z=p.z-c.z,r=Math.hypot(x,z);if(r<=m||r<0.01){c.x=p.x;c.z=p.z;c.y=p.y;m-=r;c.k++}else{c.x+=x/r*m;c.z+=z/r*m;c.y+=(p.y-c.y)*m/r;m=0}}
    if(c.k>80){c.path.splice(0,c.k);c.k=0}
    const n=c.path[Math.min(c.path.length-1,c.k+2)];if(n&&Math.hypot(n.x-c.x,n.z-c.z)>0.8){const a=Math.atan2(n.x-c.x,n.z-c.z);c.yaw+=wrap(a-c.yaw)*Math.min(1,dt*8)}
    c.vx=Math.sin(c.yaw)*c.v;c.vz=Math.cos(c.yaw)*c.v;
  }
  harvest(dt,me,car,kid){
    const h=this.ded;h.t+=dt;h.cool=Math.max(0,h.cool-dt);
    const inz=car&&me.y<8&&Math.hypot(me.x-FIELD.x,me.z-FIELD.z)<FIELD.r,dx=me.x-h.x,dz=me.z-h.z,d=Math.hypot(dx,dz);let tv=0,ta=h.yaw;
    if(h.mode==='sleep'){h.lid=Math.min(1,h.lid+dt);if(inz&&h.cool<=0){h.mode='wake';h.t=0;this.talk('ded','wake');this.events.push({t:'horn',x:h.x,z:h.z})}}
    else if(h.mode==='wake'){h.lid=Math.max(0,h.lid-dt*1.4);ta=Math.atan2(dx,dz);if(h.t>1.6)h.mode='chase'}
    else if(h.mode==='chase'){h.lid=0;ta=Math.atan2(dx,dz);tv=(kid?9:19)*Math.max(0.25,Math.cos(wrap(ta-h.yaw)));if(!inz){h.mode='back';h.cool=1.5;this.talk('ded','back')}
      else if(d<8.2&&h.cool<=0&&me.y<3){h.cool=3.2;const n=d||1;me.toss(dx/n*(kid?9:13),kid?7:9.5,dz/n*(kid?9:13));this.talk('ded','toss');this.events.push({t:'fluff',x:me.x,y:me.y+1,z:me.z,n:46});h.v=0}}
    else{const x=FIELD.x-h.x,z=FIELD.z-h.z,q=Math.hypot(x,z);h.lid=Math.min(0.45,h.lid+dt*0.3);if(inz&&h.cool<=0)h.mode='chase';else if(q<4)h.mode='sleep';else{ta=Math.atan2(x,z);tv=6*Math.max(0.2,Math.cos(wrap(ta-h.yaw)))}}
    const w=wrap(ta-h.yaw);h.yaw+=clamp(w*2.2,-0.95,0.95)*dt;h.v+=clamp(tv-h.v,-14*dt,6*dt);
    const nx=h.x+Math.sin(h.yaw)*h.v*dt,nz=h.z+Math.cos(h.yaw)*h.v*dt;if(Math.hypot(nx-FIELD.x,nz-FIELD.z)<FIELD.r-9){h.x=nx;h.z=nz}else h.v*=0.9;
    h.spin+=h.v*dt;
    if(me.y<8&&!me.dead){const R=me.mode==='jet'?8:5.4,X=me.x-h.x,Z=me.z-h.z,q=Math.hypot(X,Z);if(q<R&&q>0.01){const p=R-q,a=X/q,b=Z/q;me.x+=a*p;me.z+=b*p;const vn=me.vx*a+me.vz*b;if(vn<0){me.vx-=1.2*vn*a;me.vz-=1.2*vn*b}}}
  }
  tow(dt,me,traffic,car){
    this.towTalk=Math.max(0,this.towTalk-dt);const now=traffic.cars.find(c=>c.type===TOW);
    if(now){if(car&&this.towTalk<=0&&Math.hypot(now.x-me.x,now.z-me.z)<24){this.towTalk=22;this.talk('tow','tow');this.events.push({t:'bip',x:now.x,z:now.z})}return}
    if((this.towT-=dt)>0)return;this.towT=1;const f=[Math.sin(me.yaw),Math.cos(me.yaw)];let b=null;
    for(const c of traffic.cars){if(c.turn||c.e.minor||c.e.cls<2)continue;const x=c.x-me.x,z=c.z-me.z,d=Math.hypot(x,z),al=x*f[0]+z*f[1];if(d<150||d>420||al<d*0.6)continue;const q=d+(c.fx*f[0]+c.fz*f[1]>0?0:120);if(!b||q<b.q)b={q,c}}
    if(b){b.c.type=TOW;b.c.half=3.4;b.c.v0=Math.min(b.c.v0,11);this.towT=35+Math.random()*35}
  }
}
