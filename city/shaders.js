import {P,N,SIZE,LAND,RUNWAY} from './world.js';
import {V,GAP} from './traffic.js';
const f=v=>Number(v).toFixed(3);
export const COMMON=`
vec3 skyCol(vec3 d){float h=d.y;vec3 c=mix(vec3(.30,.075,.28),vec3(.045,.028,.13),smoothstep(-.02,.30,h));c=mix(c,vec3(.008,.009,.036),smoothstep(.2,.85,h));return c+vec3(.42,.13,.10)*exp(-abs(h)*16.)*.42;}
vec3 fogIt(vec3 c,vec3 w){vec3 v=w-cameraPosition;float d=length(v),k=1.-exp(-pow(d*.00043,1.45));return mix(c,skyCol(vec3(v.x,max(v.y,0.),v.z)/d)*.92,k);}
float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),q=fract(p);q=q*q*(3.-2.*q);return mix(mix(h21(i),h21(i+vec2(1,0)),q.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),q.x),q.y);}
`;
const END=`
#include <tonemapping_fragment>
#include <colorspace_fragment>
`;
export const sky={
vs:`varying vec3 vD;void main(){vD=position;vec4 p=projectionMatrix*mat4(mat3(viewMatrix))*vec4(position,1.);gl_Position=p.xyww;}`,
fs:`varying vec3 vD;uniform float uT;${COMMON}
void main(){vec3 d=normalize(vD),c=skyCol(d);
 vec3 m=normalize(vec3(.45,.30,-.84));float a=dot(d,m);
 vec2 q=vec2(dot(d,normalize(cross(m,vec3(0,1,0)))),d.y-m.y);
 float disc=smoothstep(.9962,.9966,a),cr=vn(q*46.)*.5+vn(q*110.)*.3;
 c+=vec3(.55,.2,.35)*pow(max(a,0.),90.)*.5+vec3(.3,.12,.3)*pow(max(a,0.),12.)*.18;
 c=mix(c,vec3(1.0,.86,.80)*(.75+.35*cr),disc);
 if(d.y>0.){vec2 g=d.xz/(d.y+.35)*90.;vec2 id=floor(g);float s=h21(id),r=length(fract(g)-.5);c+=(1.-disc)*step(.985,s)*smoothstep(.18,.0,r)*vec3(.8,.85,1.)*smoothstep(.1,.5,d.y)*(.6+.4*sin(uT*2.+s*900.));
  vec2 w=d.xz/(d.y+.12)*1.5+vec2(uT*.004,0.);float n=vn(w)*.55+vn(w*2.3)*.3+vn(w*5.)*.15;c=mix(c,mix(vec3(.20,.06,.20),vec3(.03,.02,.08),smoothstep(.05,.4,d.y)),smoothstep(.52,.8,n)*.55*smoothstep(.02,.12,d.y));}
 gl_FragColor=vec4(c,1.);${END}}`};

export const ground={
vs:`varying vec3 vW;void main(){vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`,
fs:`varying vec3 vW;uniform float uT;uniform vec2 uG;${COMMON}
const float S=${f(SIZE)};
float ln(float x,float w){float a=fwidth(x)*.75+1e-4;return (1.-smoothstep(w-a,w+a,abs(x)))*min(1.,w/a*1.2);}
float inr(float x,float a,float b){return step(a,x)*step(x,b);}
vec3 road(float la,float s,float dc,vec2 dirv,float ph,float dist,vec3 neon,inout float em){
 float a=abs(la);vec3 c=vec3(0.);
 float clear=smoothstep(17.,17.4,dc);
 float dash=step(mod(s,9.),4.);dash=mix(dash,.45,smoothstep(120.,320.,dist));
 float l=0.;for(int i=1;i<4;i++)l+=ln(a-3.2*float(i),.09)*dash;
 c+=vec3(.17,.22,.27)*(l+ln(a-12.75,.10))*clear;
 c+=vec3(.34,.20,.03)*(ln(a-.28,.09))*clear;
 return c;}
void main(){
 vec2 p=vW.xz;vec3 v=vW-cameraPosition;float dist=length(v);vec3 vd=v/dist;
 vec3 c;float wet=0.;vec3 em=vec3(0.);
 bool land=p.x>${f(LAND.x0)}&&p.x<${f(LAND.x1)}&&p.y>${f(LAND.z0)}&&p.y<${f(LAND.z1)};
 if(!land){
  vec2 q=p*.05;float t=uT*.35;vec2 g=vec2(vn(q+t)-vn(q+t+vec2(.6,0)),vn(q*1.3-t)-vn(q*1.3-t+vec2(0,.6)))*.35*exp(-dist*.0006);
  vec3 n=normalize(vec3(g.x,1.,g.y)),r=reflect(vd,n);r.y=abs(r.y);float fr=.05+.95*pow(1.-max(dot(-vd,n),0.),4.);
  c=vec3(.006,.012,.03)+skyCol(r)*fr+vec3(1.,.75,.65)*pow(max(dot(r,normalize(vec3(.45,.30,-.84))),0.),260.)*1.2;
  vec2 e=max(vec2(${f(LAND.x0)},${f(LAND.z0)})-p,p-vec2(${f(LAND.x1)},${f(LAND.z1)}));float sd=max(e.x,e.y);c+=vec3(.1,.55,.7)*exp(-sd*.35)*(.5+.3*sin(uT+p.x*.1+p.y*.1));
 }else{
  vec2 ne=floor(p/140.+.5),dl=p-ne*140.,ad=abs(dl);
  bool r1=ne.x>=0.&&ne.x<=${f(N)}&&p.y>-61.&&p.y<S+61.,r0=ne.y>=0.&&ne.y<=${f(N)}&&p.x>-61.&&p.x<S+61.;
  float a1=r1?ad.x:99.,a0=r0?ad.y:99.,mn=min(a0,a1);
  float n1=vn(p*.35),n2=vn(p*3.);
  if(mn<13.){
   c=vec3(.021,.023,.034)*(.75+.5*n1)*(.85+.3*mix(n2,.5,smoothstep(30.,120.,dist)));wet=.55+.45*smoothstep(.35,.75,vn(p*.09));
   float e=0.;
   if(a1<13.&&a0>=13.)c+=road(-dl.x,p.y,a0,vec2(0,1),0.,dist,vec3(1),e);
   if(a0<13.&&a1>=13.)c+=road(dl.y,p.x,a1,vec2(1,0),0.,dist,vec3(1),e);
   float far=smoothstep(140.,420.,dist);
   if(a1<12.8&&a0>13.4&&a0<16.8)c+=vec3(.13,.15,.18)*mix(step(.5,fract(p.x/1.6)),.5,far);
   if(a0<12.8&&a1>13.4&&a1<16.8)c+=vec3(.13,.15,.18)*mix(step(.5,fract(p.y/1.6)),.5,far);
   if(a1<12.7&&a0<19.2&&a0>18.4&&dl.x*dl.y>0.)c+=vec3(.14,.16,.19);
   if(a0<12.7&&a1<19.2&&a1>18.4&&dl.x*dl.y<0.)c+=vec3(.14,.16,.19);
   if(!(a1<17.&&a0<17.)){float k=a1<a0?ln(a1-12.93,.09):0.,k0=a0<=a1?ln(a0-12.93,.09):0.;em+=vec3(1.,.09,.42)*k*1.5+vec3(.05,.75,1.)*k0*1.4;}
   float fz=smoothstep(520.,700.,dist);
   if(fz>0.){
    float along=a1<a0?p.y:p.x,la=a1<a0?-dl.x:dl.y,ph=a1<a0?70.:0.,sd=la>0.?1.:-1.;
    float u=mod(sd*along-${f(V)}*uT-ph,140.),j=floor(u/${f(GAP)}+.5);
    if(j<3.){float du=u-j*${f(GAP)};vec2 dv=(a1<a0?vec2(0,1):vec2(1,0))*sd;float toC=dot(dv,-normalize(v.xz));
     em+=mix(vec3(1.,.10,.06),vec3(1.,.92,.8),step(0.,toC))*exp(-du*du*.18)*.55*fz;}
   }
  }else if(mn<17.){vec2 t=abs(fract(p*.5)-.5);float g=max(ln(.5-t.x,.03),ln(.5-t.y,.03));c=vec3(.026,.026,.038)*(.8+.4*n1)-g*.02*exp(-dist*.02);wet=.35;}
  else if(p.x>0.&&p.x<S&&p.y>0.&&p.y<S){vec2 t=abs(fract(p*.2)-.5);float g=max(ln(.5-t.x,.05),ln(.5-t.y,.05));c=vec3(.030,.030,.048)*(.7+.6*n1)+vec3(.02,.03,.06)*g*exp(-dist*.01);wet=.2;}
  else{
   c=mix(vec3(.010,.022,.022),vec3(.016,.034,.030),vn(p*.06))*(.7+.6*n2*exp(-dist*.02)+.2);
   float rx=p.x-${f((RUNWAY.x0+RUNWAY.x1)/2)},rz=p.y-${f(RUNWAY.z)},hx=${f((RUNWAY.x1-RUNWAY.x0)/2)};float ax=abs(rx),az=abs(rz);
   if(ax<hx+30.&&az<${f(RUNWAY.hw)}){c=vec3(.030,.032,.042)*(.8+.4*n1);wet=.4;
    c+=vec3(.55,.58,.62)*(ln(rz,.45)*step(fract(rx/60.),.5)*step(ax,hx-110.)+ln(az-21.5,.4)*step(ax,hx));
    if(ax>hx-60.&&ax<hx-20.&&az<20.)c+=vec3(.5,.53,.57)*step(.5,fract(az/3.6));
    if(ax>hx-330.&&ax<hx-280.&&az>5.&&az<12.)c+=vec3(.5,.53,.57);
   }
   vec2 lq=vec2(mod(rx+15.,30.)-15.,az-23.);if(ax<hx+16.)em+=mix(vec3(1.,.85,.55),vec3(.2,1.,.45),step(hx-15.,ax))*exp(-dot(lq,lq)*(.6/(1.+dist*.004)))*2.2;
   if(p.y>S+209.&&ax<430.&&p.y<S+252.){c=vec3(.034,.035,.046)*(.8+.4*n1);wet=.35;float tq=ln(p.y-S-230.,.18);c+=vec3(.7,.5,.08)*tq;}
  }
  if(mn<26.){
   float l1=exp(-(pow(a1-10.5,2.)+pow(mod(p.y+17.5,35.)-17.5,2.))/85.)*step(a1,26.),l0=exp(-(pow(a0-10.5,2.)+pow(mod(p.x+17.5,35.)-17.5,2.))/85.)*step(a0,26.);
   float lp=min(1.2,l1+l0);c*=1.+1.7*lp;em+=(vec3(.026,.012,.030)*l1+vec3(.010,.020,.036)*l0);
  }
  if(wet>0.){vec3 r=reflect(vd,vec3(0,1,0));float fr=pow(1.-max(-vd.y,0.),5.);c+=skyCol(vec3(r.x,abs(r.y)*.7,r.z))*fr*wet*.6;}
 }
 gl_FragColor=vec4(fogIt(c+em,vW),1.);${END}}`};

export const building={
vs:`attribute vec4 aB;varying vec3 vW,vN,vL;varying vec4 vB;varying vec3 vS;
void main(){vS=vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz));vec4 w=instanceMatrix*vec4(position,1.);vW=w.xyz;vN=normal;vL=position*vS;vB=aB;gl_Position=projectionMatrix*viewMatrix*w;}`,
fs:`varying vec3 vW,vN,vL;varying vec4 vB;varying vec3 vS;uniform float uT;${COMMON}
vec3 neon(float s){return s<.25?vec3(1.,.09,.42):s<.5?vec3(.04,.75,1.):s<.7?vec3(.55,.16,1.):s<.85?vec3(1.,.42,.08):vec3(.1,1.,.62);}
void main(){
 vec3 n=vN;float dist=length(vW-cameraPosition);float sd=vB.x;vec3 ac=neon(vB.z);vec3 c;
 float top=vS.y-vL.y;
 vec3 base=mix(vec3(.009,.010,.022),vec3(.020,.012,.034),sd);
 if(vB.y>1.5&&vB.y<2.5){
  c=base*1.4+ac*(.9*step(.86,fract(vL.y/8.)));if(n.y>.5)c=base;
 }else if(vB.y>2.5){
  c=vec3(.02,.02,.035);vec2 e=vec2(abs(abs(n.x)>.5?vL.z:vL.x),vL.y);float hw=abs(n.x)>.5?vS.z*.5:vS.x*.5;
  if(hw>10.){float hole=step(e.x,13.2)*step(e.y,6.6);c=mix(c,vec3(.002),hole);float fr=max(abs(e.x-13.5)-.18,e.y-6.9),ft=max(abs(e.y-6.9)-.18,e.x-13.5);c+=vec3(.05,.75,1.)*1.6*step(min(fr,ft),0.);}
 }else if(n.y>.5){
  vec2 e=vec2(vS.x*.5-abs(vL.x),vS.z*.5-abs(vL.z));float m=min(e.x,e.y);c=base*(.8+.5*vn(vW.xz*.4));c+=vec3(.05)*step(m,.8);
  vec2 q=vW.xz*.16;vec2 g=abs(fract(q)-.5);if(h21(floor(q)+sd)>.72&&m>2.)c=mix(c,vec3(.06,.06,.09),step(max(g.x,g.y),.36));
  if(vS.x>24.&&vS.z>24.&&sd>.72&&vS.y>40.){float r=length(vL.xz);c+=ac*.8*step(abs(r-7.),.35);if(abs(vL.x)<2.6&&abs(vL.z)<3.4&&(abs(abs(vL.x)-2.2)<.4||abs(vL.z)<.4))c+=vec3(.6);}
 }else{
  float u=(abs(n.x)>.5?vL.z:vL.x),w=abs(n.x)>.5?vS.z:vS.x,y=vL.y+vB.w;
  vec2 sz=sd<.33?vec2(3.0,3.4):sd<.66?vec2(4.6,3.4):vec2(2.1,3.4);
  vec2 g=vec2((u+w*.5)/sz.x,y/sz.y),id=floor(g),q=fract(g);
  float face=dot(n,vec3(1.3,0.,2.7));float r=h21(id+vec2(sd*91.+face,sd*37.)),r2=h21(id.yx*1.7+sd*13.+face);
  vec2 fw=fwidth(g);float aa=clamp(max(fw.x,fw.y)*1.3,0.,1.);
  vec2 mg=sd<.33?vec2(.18,.2):sd<.66?vec2(.06,.26):vec2(.24,.10);
  vec2 b=smoothstep(mg-fw,mg+fw,q)*(1.-smoothstep(1.-mg-fw,1.-mg+fw,q));float win=b.x*b.y;
  float fl=h21(vec2(id.y,sd*77.));float p=.30+.28*step(.7,fl);
  float lit=step(1.-p,r);
  vec3 wc=r2<.55?vec3(1.,.62,.28):r2<.8?vec3(.35,.72,1.):r2<.92?vec3(1.,.35,.65):vec3(.85,.9,1.);
  float br=lit*(.25+.85*r2);
  vec3 near=mix(base,vec3(.006,.010,.022)+wc*br*(.55+.55*q.y),win);
  vec3 mean=mix(base,mix(vec3(.62,.44,.36),vec3(.4,.5,.75),sd)*p*.62,(1.-2.*mg.x)*(1.-2.*mg.y));
  c=mix(near,mean,smoothstep(.35,1.1,aa));
  vec3 vd=normalize(vW-cameraPosition),rf=reflect(vd,n);float fr=pow(1.-abs(dot(vd,n)),3.);c+=skyCol(vec3(rf.x,abs(rf.y),rf.z))*fr*.5*mix(win,.5,aa);
  if(vB.w<.5&&vL.y<4.2){float s=h21(vec2(floor((u+w*.5)/7.),sd*31.+face));vec3 sc=neon(s);float sh=step(.12,fract((u+w*.5)/7.))*step(.5,vL.y)*step(vL.y,3.5);c=base+sc*sh*.20*step(.25,s)+vec3(1.,.7,.4)*sh*.05;c+=sc*ln2(vL.y-3.9)*1.2;}
  c+=ac*exp(-max(0.,vL.y)*.09)*.05*step(vB.w,.5);
  float edge=w*.5-abs(u);
  if(sd>.45)c+=ac*1.5*step(top,.55);
  if(vB.z>.55&&vS.y>30.)c+=ac*1.2*step(edge,.28);
  if(sd<.2&&vS.y>50.)c+=ac*.9*step(abs(u),.22);
 }
 if(vB.y<1.5)c+=vec3(.02,.012,.03)*max(0.,dot(n,normalize(vec3(.45,.30,-.84))));
 gl_FragColor=vec4(fogIt(c,vW),1.);${END}}`.replace('vec3 neon(float s)','float ln2(float x){return step(abs(x),.12);}\nvec3 neon(float s)')};

export const prop={
vs:`attribute vec4 aC;attribute float aX;varying vec3 vC,vW,vN;varying float vE,vX;uniform float uT,uHop;
void main(){vec3 q=position;
#ifdef HOP
 q.y+=abs(sin(uT*5.+aX*40.))*.35;
#endif
 vec4 w=instanceMatrix*vec4(q,1.);vW=w.xyz;vN=normalize(mat3(instanceMatrix)*normal);vX=aX;
 vC=aC.rgb;vE=aC.a;
#ifdef USE_INSTANCING_COLOR
 if(aC.a<0.)vC=instanceColor*aC.rgb;
#endif
 gl_Position=projectionMatrix*viewMatrix*w;}`,
fs:`varying vec3 vC,vW,vN;varying float vE,vX;uniform float uT;uniform vec2 uG;${COMMON}
void main(){vec3 n=normalize(vN),c=vC;float e=max(vE,0.);
 if(e>5.){float g=vX<.5?uG.x:uG.y;bool gr=e>6.5;float on=gr?g:1.-g;c=(gr?vec3(.05,1.,.45):vec3(1.,.06,.08))*(on*2.4+.03);}
 else if(e>0.)c=vC*e;
 else{float hemi=.5+.5*n.y,m=max(0.,dot(n,normalize(vec3(.45,.45,-.7))));vec3 vd=normalize(vW-cameraPosition),r=reflect(vd,n);
  c=vC*(mix(vec3(.10,.05,.12),vec3(.34,.24,.42),hemi)+vec3(.62,.50,.58)*m)+skyCol(vec3(r.x,abs(r.y),r.z))*(.06+.5*pow(1.-abs(dot(vd,n)),4.));}
 gl_FragColor=vec4(fogIt(c,vW),1.);${END}}`};

export const pad={
vs:`varying vec2 vU;varying vec3 vW;void main(){vU=uv;vec4 w=instanceMatrix*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`,
fs:`varying vec2 vU;varying vec3 vW;uniform float uT;${COMMON}
void main(){float x=abs(vU.x-.5)*2.,y=vU.y*3.-uT*2.4+x*.8;float a=smoothstep(.42,.5,fract(y))*step(fract(y),.93)*step(x,.86);float e=step(.93,x);
 vec3 c=vec3(.01,.05,.08)+vec3(.05,.85,1.)*(a*1.35+e*1.2);gl_FragColor=vec4(fogIt(c,vW),1.);${END}}`};

export const glowQ={
vs:`varying vec2 vU;varying vec3 vW;void main(){vU=uv;vec4 w=instanceMatrix*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`,
fs:`varying vec2 vU;varying vec3 vW;void main(){float z=vU.y*18.-6.,x=(vU.x-.5)*5.;
 float h=z>2.?exp(-pow((z-6.)/3.6,2.))*exp(-x*x/(.5+.18*z)):0.,r=z<0.?exp(-pow((z+2.6)/1.3,2.))*exp(-x*x*.9):0.;
 float d=length(vW-cameraPosition);vec3 c=(vec3(1.,.85,.65)*h*.30+vec3(1.,.05,.08)*r*.13)*exp(-d*.0035);gl_FragColor=vec4(c,1.);${END}}`};

export const sign={
vs:`attribute vec4 aS;varying vec2 vU;varying vec3 vW,vC;void main(){vU=vec2(uv.x,(uv.y+aS.w)/8.);vC=aS.xyz;vec4 w=instanceMatrix*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`,
fs:`varying vec2 vU;varying vec3 vW,vC;uniform sampler2D uM;uniform float uT;${COMMON}
void main(){vec4 t=texture2D(uM,vU);float fl=.9+.1*sin(uT*30.+vW.x)*step(.93,fract(uT*.21+vW.x*.13));vec3 c=vec3(.012,.012,.03)+vC*t.r*1.7*fl+vC*t.g*.5;gl_FragColor=vec4(fogIt(c,vW),1.);${END}}`};

export const spark={
vs:`attribute vec4 iP;attribute vec4 iC;attribute float iR;varying vec2 vU;varying vec4 vC;varying float vR;
void main(){vU=position.xy*2.;vC=iC;vR=iR;vec4 m=viewMatrix*vec4(iP.xyz,1.);float c=cos(iR),s=sin(iR);m.xy+=mat2(c,s,-s,c)*position.xy*iP.w*2.;gl_Position=projectionMatrix*m;}`,
fs:`varying vec2 vU;varying vec4 vC;varying float vR;${COMMON}
void main(){float r=length(vU);float n=vn(vU*2.2+vR*7.)*.6+vn(vU*5.+vR*3.)*.4;float a=smoothstep(1.,.15,r+(n-.5)*.7*step(.001,vC.a+abs(vR)));if(a<=0.)discard;gl_FragColor=vec4(vC.rgb*a,vC.a*a);${END.replace('#include <tonemapping_fragment>','')}}`};

export const flame={
vs:`varying vec3 vP;void main(){vP=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
fs:`varying vec3 vP;uniform float uT,uK;void main(){float z=-vP.z;float d=.6+.4*sin(z*13.-uT*50.);float a=pow(1.-clamp(z,0.,1.),1.6);vec3 c=mix(vec3(.25,.4,1.),vec3(1.,.72,.9),a)*a*(.7+d*.7)*uK*1.5;gl_FragColor=vec4(c,1.);${END}}`};

export const ring={
vs:`varying vec2 vU;void main(){vU=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
fs:`varying vec2 vU;uniform float uA;uniform vec3 uC;void main(){float r=length(vU);float k=exp(-pow((r-.86)/.05,2.))+.35*exp(-pow((r-.62)/.09,2.));gl_FragColor=vec4(uC*k*uA*step(r,1.),1.);${END}}`};

export const shade={vs:ring.vs,fs:`varying vec2 vU;uniform float uA;void main(){float r=length(vU);gl_FragColor=vec4(0.,0.,0.,smoothstep(1.,.25,r)*uA);}`};
export const trail={vs:`attribute float aA;varying float vA;void main(){vA=aA;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}`,fs:`varying float vA;void main(){gl_FragColor=vec4(vec3(.75,.9,1.)*vA,1.);${END}}`};
export const beam={vs:glowQ.vs.replace('instanceMatrix','modelMatrix'),fs:glowQ.fs};
