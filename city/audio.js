export const ENG=[
  {n:'V8',cyl:8,red:7200,idle:800,f:[105,235,610],amp:[1,0.62,0.9,0.55,1,0.7,0.82,0.6],off:[0,0.12,0,-0.1,0,0.1,0,-0.12],lp:1500},
  {n:'V10',cyl:10,red:9000,idle:1000,f:[190,430,1050],amp:[1,0.86],off:[0,0.04],lp:2300},
  {n:'V12',cyl:12,red:9200,idle:950,f:[240,560,1350],amp:[1,0.93,0.97],off:[0],lp:2600}];
const GEARS=[15,27,40,54,69,86,120],BASE=4000;
function engineLoop(ctx,e){
  const sr=ctx.sampleRate,cyc=120/BASE,N=16,len=Math.round(sr*cyc*N),buf=ctx.createBuffer(1,len,sr),d=buf.getChannelData(0),pl=Math.round(sr*0.035);
  for(let c=0;c<N;c++)for(let i=0;i<e.cyl;i++){
    const t0=Math.round((c+(i+e.off[i%e.off.length])/e.cyl)*cyc*sr),a=e.amp[i%e.amp.length]*(0.93+Math.random()*0.14);
    for(let k=0;k<pl;k++){const t=k/sr,w=2*Math.PI*t;
      d[(t0+k+len)%len]+=a*(Math.exp(-t*110)*Math.sin(w*e.f[0])+0.7*Math.exp(-t*190)*Math.sin(w*e.f[1])+0.45*Math.exp(-t*330)*Math.sin(w*e.f[2])+0.22*Math.exp(-t*900)*(Math.random()*2-1))}
  }
  let m=0,pk=0;for(const v of d)m+=v/len;for(let i=0;i<len;i++){d[i]-=m;pk=Math.max(pk,Math.abs(d[i]))}for(let i=0;i<len;i++)d[i]/=pk;
  return buf;
}
function noiseBuf(ctx){const b=ctx.createBuffer(1,ctx.sampleRate,ctx.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;return b}
function makeEngine(ctx,type){
  const e=ENG[type],G=v=>{const n=ctx.createGain();n.gain.value=v;return n},loop=(b)=>{const n=ctx.createBufferSource();n.buffer=b;n.loop=true;n.start();return n};
  const src=loop(engineLoop(ctx,e)),drive=G(1.6),sh=ctx.createWaveShaper(),lp=ctx.createBiquadFilter(),bass=ctx.createBiquadFilter(),out=G(0),cmp=ctx.createDynamicsCompressor();
  const cv=new Float32Array(1025);for(let i=0;i<1025;i++)cv[i]=Math.tanh((i/512-1)*2.2);sh.curve=cv;
  lp.type='lowpass';lp.frequency.value=900;lp.Q.value=0.9;bass.type='lowshelf';bass.frequency.value=160;bass.gain.value=7;
  src.connect(drive).connect(sh).connect(lp).connect(bass).connect(out).connect(cmp).connect(ctx.destination);
  const nb=noiseBuf(ctx),ns=loop(nb),bp=ctx.createBiquadFilter(),air=G(0);bp.type='bandpass';bp.frequency.value=1800;bp.Q.value=0.7;ns.connect(bp).connect(air).connect(out);
  const wh=ctx.createOscillator(),wg=G(0);wh.type='sine';wh.frequency.value=2500;wh.start();wh.connect(wg).connect(out);
  const pop=v=>{const b=ctx.createBufferSource(),f=ctx.createBiquadFilter(),q=G(0),t=ctx.currentTime;b.buffer=nb;f.type='lowpass';f.frequency.value=900+Math.random()*900;q.gain.setValueAtTime(v,t);q.gain.exponentialRampToValueAtTime(0.001,t+0.09);b.connect(f).connect(q).connect(out);b.start(t,Math.random()*0.8,0.1)};
  return{type,src,pop,
    set(rp,load,boost,vol,t,wind){const k=rp/e.red;
      src.playbackRate.setTargetAtTime(rp/BASE,t,0.02);drive.gain.setTargetAtTime(wind==null?0.7+load*1.3:0,t,0.04);
      lp.frequency.setTargetAtTime(500+e.lp*k*(0.5+load)+load*900,t,0.04);
      air.gain.setTargetAtTime(wind==null?0.03+k*load*0.1+boost*0.22:wind*0.5+boost*0.35,t,0.08);wh.frequency.setTargetAtTime(1700+k*1500+boost*1300,t,0.15);wg.gain.setTargetAtTime(wind==null?boost*0.05+k*load*0.012:0,t,0.12);
      out.gain.setTargetAtTime(vol*(0.55+0.25*k+0.2*load),t,0.03)},
    stop(){for(const n of[src,ns,wh])n.stop();cmp.disconnect()}};
}

let ac=null,eng=null,NB=null,jet=null,gear=0,rpm=900,shiftT=0,wasGas=false;
export const snd={muted:false};
export function start(type){
  try{
    ac=ac||new(window.AudioContext||window.webkitAudioContext)();
    if(!eng||eng.type!==type){if(eng)eng.stop();eng=makeEngine(ac,type);gear=0;rpm=ENG[type].idle}
    if(!jet)jet=makeJet(ac);ac.resume();
  }catch(e){}
}
function makeJet(ctx){
  const G=v=>{const n=ctx.createGain();n.gain.value=v;return n},out=G(0),nb=noiseBuf(ctx),src=()=>{const n=ctx.createBufferSource();n.buffer=nb;n.loop=true;n.start();return n};
  const lp=ctx.createBiquadFilter(),lg=G(0.8),bp=ctx.createBiquadFilter(),bg=G(0),hs=ctx.createBiquadFilter(),hg=G(0),o1=ctx.createOscillator(),o2=ctx.createOscillator(),og=G(0);
  lp.type='lowpass';lp.frequency.value=300;src().connect(lp).connect(lg).connect(out);bp.type='bandpass';bp.frequency.value=900;bp.Q.value=0.6;src().connect(bp).connect(bg).connect(out);
  hs.type='highpass';hs.frequency.value=2500;src().connect(hs).connect(hg).connect(out);o1.connect(og);o2.connect(og);og.connect(out);o1.start();o2.start();out.connect(ctx.destination);
  return{set(on,th,v,n,stall,t){const k=Math.min(1,v/200);out.gain.setTargetAtTime(on?0.34:0,t,0.12);lp.frequency.setTargetAtTime(180+th*900,t,0.1);lg.gain.setTargetAtTime(0.35+th*1.2,t,0.08);
    bp.frequency.setTargetAtTime(500+k*1500,t,0.1);bg.gain.setTargetAtTime(k*k*0.55+stall*0.5,t,0.1);hg.gain.setTargetAtTime(Math.min(0.3,Math.max(0,Math.abs(n)-1.5)*0.05),t,0.1);
    o1.frequency.setTargetAtTime(900+th*1500+k*500,t,0.2);o2.frequency.setTargetAtTime(1350+th*2150+k*700,t,0.2);og.gain.setTargetAtTime(0.012+th*0.012,t,0.2)}};
}
export function beep(fr,d,type='square',v=0.06){
  if(!ac||snd.muted)return;
  try{const o=ac.createOscillator(),gg=ac.createGain(),t=ac.currentTime;o.type=type;o.frequency.value=fr;gg.gain.setValueAtTime(v,t);gg.gain.exponentialRampToValueAtTime(0.0001,t+d);o.connect(gg);gg.connect(ac.destination);o.start();o.stop(t+d)}catch(e){}
}
export function burst(f0,f1,d,v,type){
  if(!ac||snd.muted)return;
  try{NB=NB||noiseBuf(ac);const t=ac.currentTime,b=ac.createBufferSource(),f=ac.createBiquadFilter(),q=ac.createGain();b.buffer=NB;b.loop=true;f.type=type;f.frequency.setValueAtTime(f0,t);f.frequency.exponentialRampToValueAtTime(f1,t+d);q.gain.setValueAtTime(v,t);q.gain.exponentialRampToValueAtTime(0.0008,t+d);b.connect(f).connect(q).connect(ac.destination);b.start(t,Math.random()*0.5);b.stop(t+d)}catch(e){}
}
export function whoosh(){burst(700,3200,0.45,0.16,'bandpass')}
export function blast(v){
  burst(2600,90,1.1,0.42*v,'lowpass');if(!ac||snd.muted)return;
  try{const t=ac.currentTime,o=ac.createOscillator(),q=ac.createGain();o.type='sine';o.frequency.setValueAtTime(130,t);o.frequency.exponentialRampToValueAtTime(32,t+0.6);q.gain.setValueAtTime(0.4*v,t);q.gain.exponentialRampToValueAtTime(0.0008,t+0.75);o.connect(q).connect(ac.destination);o.start(t);o.stop(t+0.8)}catch(e){}
}
export const pop=v=>{if(eng&&!snd.muted)eng.pop(v)};
export function honk(v){beep(392,0.28,'sawtooth',0.05*v);beep(494,0.28,'sawtooth',0.04*v)}
export function engine(v,dt,on){
  if(!eng||!jet||!ac)return;
  const e=ENG[eng.type],t=ac.currentTime,car=v.mode==='car',gas=!!v.gas&&car,sp=Math.hypot(v.vx,v.vz),load=gas?1:0;on=on&&!snd.muted;shiftT-=dt;
  if(gear<GEARS.length-1&&sp>GEARS[gear]){gear++;shiftT=0.08;if(on&&gas)eng.pop(0.5)}else if(gear>0&&sp<GEARS[gear-1]*0.82)gear--;
  let want=Math.max(e.idle,Math.min(e.red,e.red*sp/GEARS[gear]));if(gas&&(!v.ground||sp<6))want=Math.max(want,e.red*(v.ground?0.55:0.92));
  rpm+=(want-rpm)*Math.min(1,dt*(shiftT>0?18:9));
  if(wasGas&&!gas&&sp>25&&on&&car)for(const d of[60,170,290])setTimeout(()=>pop(0.35),d);wasGas=gas;
  eng.set(rpm,load,v.turbo>0||v.nitro&&gas?1:0,on&&car?0.2*(1-v.wing*0.7):0,t);
  jet.set(on&&(!car||v.wing>0.25),car?0.5*v.wing:v.thrust,v.speed,v.n,v.stall,t);
}
export function silence(){if(ac&&eng&&jet){const t=ac.currentTime;eng.set(800,0,0,0,t);jet.set(false,0,0,1,0,t);siren(0,0)}}

export function chime(){[523,659,784,1047].forEach((f,i)=>setTimeout(()=>beep(f,0.5,'sine',0.07),i*80))}
export function tuba(){[98,82,110].forEach((f,i)=>setTimeout(()=>beep(f,0.45,'triangle',0.16),i*330))}
let sir=null;
export function siren(v,t){
  if(!ac||(!sir&&v<=0))return;if(!sir){const o=ac.createOscillator(),q=ac.createGain();o.type='triangle';q.gain.value=0;o.connect(q).connect(ac.destination);o.start();sir={o,q}}
  sir.o.frequency.setTargetAtTime(560+190*Math.sin(t*3.1),ac.currentTime,0.05);sir.q.gain.setTargetAtTime(snd.muted?0:v*0.045,ac.currentTime,0.15);
}
