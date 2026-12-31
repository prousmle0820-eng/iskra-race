import {RUNWAYS,FIELD,SX,SZ} from './world.js';
import {V} from './traffic.js';
const f=v=>Number(v).toFixed(3);
export const COMMON=`
uniform float uD;
const vec3 SUN=vec3(.463,.514,-.721);
vec3 skyCol(vec3 d){float h=d.y;vec3 c=mix(vec3(.30,.075,.28),vec3(.045,.028,.13),smoothstep(-.02,.30,h));c=mix(c,vec3(.008,.009,.036),smoothstep(.2,.85,h));c+=vec3(.42,.13,.10)*exp(-abs(h)*16.)*.42;
 vec3 y=mix(vec3(.42,.68,.92),vec3(.06,.27,.78),smoothstep(-.02,.50,h));return mix(c,y,uD);}
vec3 fogIt(vec3 c,vec3 w){vec3 v=w-cameraPosition;float d=length(v),k=1.-exp(-pow(d*mix(.00040,.00015,uD),1.45));return mix(c,skyCol(vec3(v.x,max(v.y,0.),v.z)/d)*.94,k);}
vec3 sunLit(vec3 c,vec3 n){c=max(vec3(0.),mix(vec3(dot(c,vec3(.3,.6,.1))),c,1.18));c*=c*.3+.72;return c*(mix(vec3(.26,.25,.24),vec3(.30,.38,.52),.5+.5*n.y)+vec3(1.18,1.04,.82)*max(0.,dot(n,SUN)));}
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
 if(uD<.5){vec3 m=normalize(vec3(.45,.30,-.84));float a=dot(d,m);
 vec2 q=vec2(dot(d,normalize(cross(m,vec3(0,1,0)))),d.y-m.y);
 float disc=smoothstep(.9962,.9966,a),cr=vn(q*46.)*.5+vn(q*110.)*.3;
 c+=vec3(.55,.2,.35)*pow(max(a,0.),90.)*.5+vec3(.3,.12,.3)*pow(max(a,0.),12.)*.18;
 c=mix(c,vec3(1.0,.86,.80)*(.75+.35*cr),disc);
 if(d.y>0.){vec2 g=d.xz/(d.y+.35)*90.;vec2 id=floor(g);float s=h21(id),r=length(fract(g)-.5);c+=(1.-disc)*step(.985,s)*smoothstep(.18,.0,r)*vec3(.8,.85,1.)*smoothstep(.1,.5,d.y)*(.8+.2*sin(uT*1.2+s*900.));
  vec2 w=d.xz/(d.y+.12)*1.5+vec2(uT*.004,0.);float n=vn(w)*.55+vn(w*2.3)*.3+vn(w*5.)*.15;c=mix(c,mix(vec3(.20,.06,.20),vec3(.03,.02,.08),smoothstep(.05,.4,d.y)),smoothstep(.52,.8,n)*.55*smoothstep(.02,.12,d.y));}
 }else{float a=max(dot(d,SUN),0.);c+=vec3(1.,.85,.5)*(pow(a,700.)*2.2+pow(a,14.)*.14);
 if(d.y>0.){vec2 w=d.xz/(d.y+.16)*1.1+vec2(uT*.003,0.);float n=vn(w)*.55+vn(w*2.1+3.)*.3+vn(w*4.7)*.15,n2=vn(w+vec2(.12,-.18))*.55+vn(w*2.1+3.2)*.3+.07;c=mix(c,mix(vec3(.80,.86,.95),vec3(1.05),clamp((n-n2)*3.+.6,0.,1.)),smoothstep(.54,.72,n)*.9*smoothstep(.03,.16,d.y));}}
 gl_FragColor=vec4(c,1.);${END}}`};

export const ground={
vs:`varying vec3 vW;void main(){vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`,
fs:`varying vec3 vW;uniform float uT;${COMMON}
float ln(float x,float w){float a=fwidth(x)*.75+1e-4;return (1.-smoothstep(w-a,w+a,abs(x)))*min(1.,w/a*1.2);}
void main(){
 vec2 p=vW.xz;vec3 v=vW-cameraPosition;float dist=length(v),fd=exp(-dist*.004);
 float n1=vn(p*.02),n2=vn(p*.35),n3=mix(.5,vn(p*2.7),fd);
 vec3 dayC=mix(vec3(.36,.47,.17),vec3(.50,.47,.30),smoothstep(.42,.68,n1))*(.78+.3*n2+.16*n3);
 vec3 nightC=mix(vec3(.016,.026,.026),vec3(.030,.026,.036),n1)*(.7+.4*n2+.3*n3);
 bool inside=p.x>0.&&p.y>0.&&p.x<${f(SX)}&&p.y<${f(SZ)};
 if(inside&&max(abs(p.x-${f(FIELD.x)}),abs(p.y-${f(FIELD.z)}))>195.){vec2 t=abs(fract(p*.25)-.5);float g=max(ln(.5-t.x,.012),ln(.5-t.y,.012))*exp(-dist*.02);dayC=vec3(.57,.545,.50)*(.86+.12*n1+.10*n2)*(1.-g*.18);nightC=vec3(.028,.028,.042)*(.8+.3*n1+.2*n2)*(1.-g*.2);}
 vec3 em=vec3(0.);
 vec2 fq=p-vec2(${f(FIELD.x)},${f(FIELD.z)});float fr=length(fq);
 if(fr<${f(FIELD.r+3)}){float row=fract(fq.x/3.2);float bush=smoothstep(.5,.28,abs(row-.5));vec2 c=vec2(floor(fq.x/3.2)*1.7+fq.x*1.6,fq.y*1.6);float puff=smoothstep(.62,.35,length(fract(c)-.5)*1.9)*step(.45,h21(floor(c)))*bush;puff=mix(.22*bush,puff,smoothstep(160.,50.,dist));
  dayC=mix(mix(vec3(.42,.29,.17),vec3(.22,.42,.12),bush),vec3(.98,.97,.92),puff)*(.9+.15*n2);nightC=mix(mix(vec3(.03,.02,.02),vec3(.012,.04,.02),bush),vec3(.20,.20,.25),puff);
  float edge=ln(fr-${f(FIELD.r)},.9);dayC=mix(dayC,vec3(1.,.72,.12),edge*step(.5,fract(atan(fq.y,fq.x)*26.)));}
 ${RUNWAYS.map(r=>`{vec2 q=p-vec2(${f(r.x)},${f(r.z)});float rx=q.x*${f(r.c)}+q.y*${f(r.s)},rz=-q.x*${f(r.s)}+q.y*${f(r.c)},ax=abs(rx),az=abs(rz);
  if(ax<${f(r.hl+30)}&&az<${f(r.hw)}){vec3 a=mix(vec3(.030,.032,.042),vec3(.26,.27,.29),uD)*(.85+.3*n2);float m=ln(rz,.45)*step(fract(rx/60.),.5)*step(ax,${f(r.hl-110)})+ln(az-${f(r.hw-2.5)},.45)*step(ax,${f(r.hl)});
   if(ax>${f(r.hl-60)}&&ax<${f(r.hl-20)}&&az<${f(r.hw-4)})m+=step(.5,fract(az/3.6));if(ax>${f(r.hl-330)}&&ax<${f(r.hl-280)}&&az>5.&&az<12.)m+=1.;m=min(m,1.);dayC=mix(a,vec3(.95),m);nightC=a+vec3(.5,.53,.57)*m;}
  vec2 lq=vec2(mod(rx+15.,30.)-15.,az-${f(r.hw-1)});if(ax<${f(r.hl+16)})em+=mix(vec3(1.,.85,.55),vec3(.2,1.,.45),step(${f(r.hl-15)},ax))*exp(-dot(lq,lq)*(.6/(1.+dist*.004)))*2.2;}`).join('\n')}
 vec3 c=uD>.5?sunLit(dayC,vec3(0,1,0))*.82:nightC+em;
 gl_FragColor=vec4(fogIt(c,vW),1.);${END}}`};

export const area={
vs:`attribute float aK;varying float vK;varying vec3 vW;void main(){vK=aK;vec4 w=vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`,
fs:`varying float vK;varying vec3 vW;uniform float uT;${COMMON}
void main(){vec2 p=vW.xz;vec3 v=vW-cameraPosition;float dist=length(v),fd=exp(-dist*.004);vec3 vd=v/dist,c;
 if(vK<.5){float n=vn(p*.05),m=mix(.5,vn(p*1.9),fd);c=uD>.5?sunLit(mix(vec3(.20,.50,.12),vec3(.34,.58,.16),n)*(.82+.3*m),vec3(0,1,0))*.82:mix(vec3(.010,.05,.032),vec3(.018,.07,.045),n)*(.7+.5*m);}
 else if(vK<1.5){vec2 q=p*.16;float t=uT*.5;vec2 g=vec2(vn(q+t)-vn(q+t+vec2(.6,0)),vn(q*1.3-t)-vn(q*1.3-t+vec2(0,.6)))*.30*exp(-dist*.003);vec3 n=normalize(vec3(g.x,1.,g.y)),r=reflect(vd,n);r.y=abs(r.y);float fr=.06+.7*pow(1.-max(dot(-vd,n),0.),4.);
  c=mix(vec3(.006,.03,.05),vec3(.05,.38,.52),uD)+skyCol(r)*fr+vec3(1.,.9,.7)*pow(max(dot(r,SUN),0.),180.)*uD;}
 else c=uD>.5?sunLit(vec3(.42,.43,.44),vec3(0,1,0))*.8:vec3(.034,.035,.046);
 gl_FragColor=vec4(fogIt(c,vW),1.);${END}}`};

export const ribbon={
vs:`attribute vec2 aN;attribute vec4 aR;attribute vec4 aF;uniform float uW;varying vec3 vW;varying vec4 vR,vF;varying float vL;varying vec2 vQ;
void main(){vQ=vec2(aN.y,-aN.x);float x=aR.w<.5?.3:aR.w<2.5?1.:0.;vL=aR.x*(aR.z+uW*x);vec4 w=vec4(position.x+aN.x*vL,position.y,position.z+aN.y*vL,1.);vW=w.xyz;vR=aR;vF=aF;gl_Position=projectionMatrix*viewMatrix*w;}`,
fs:`varying vec3 vW;varying vec4 vR,vF;varying float vL;varying vec2 vQ;uniform float uT;${COMMON}
float ln(float x,float w){float a=fwidth(x)*.75+1e-4;return (1.-smoothstep(w-a,w+a,abs(x)))*min(1.,w/a*1.2);}
void main(){vec2 p=vW.xz;vec3 v=vW-cameraPosition;float dist=length(v);vec3 vd=v/dist;float hw=vR.z,k=vR.w,s=vR.y,a=abs(vL);vec3 c=vec3(0.),em=vec3(0.);float al=1.;
 float ls=k>.5?exp(-(pow(a-hw+1.5,2.)+pow(mod(s,36.)-18.,2.))/70.):0.;ls*=1.-uD;
 vec3 pav=mix(vec3(.030,.030,.044),vec3(.66,.61,.54),uD),asp=mix(vec3(.022,.024,.035),k<.5?vec3(.31,.31,.33):vec3(.235,.245,.275),uD);
 float n1=vn(p*.35),n2=mix(.5,vn(p*3.),smoothstep(120.,20.,dist));
 #if PASS==0
  vec2 t=abs(fract(p*.5)-.5);float g=max(ln(.5-t.x,.03),ln(.5-t.y,.03))*exp(-dist*.03);c=pav*(.88+.2*n1)*(1.-g*.16);if(k<.5)c=mix(mix(vec3(.02,.024,.03),vec3(.55,.50,.40),uD),c,.3)*(.9+.2*n1);
  c=uD>.5?sunLit(c,vec3(0,1,0))*.8:c*(1.+1.4*ls);
 #else
  #if PASS!=2
   if(k>3.5&&k<4.5){vec2 q=vec2(a,s);float sl=step(.45,fract(s/1.3));c=mix(vec3(.3,.27,.25),vec3(.18,.13,.1),sl*exp(-dist*.02));c=mix(c,vec3(.7,.72,.75),ln(a-.76,.06));c*=mix(.12,1.,uD);}
   else c=asp*(.86+.18*n1+.12*n2);
   if(uD>.5)c=sunLit(c,vec3(0,1,0))*.82;else{c*=1.+1.7*ls;c+=vec3(.020,.014,.030)*ls;float fr=pow(1.-max(-vd.y,0.),5.);c+=skyCol(vec3(vd.x,abs(vd.y)*.7,vd.z))*fr*(.4+.5*smoothstep(.35,.75,vn(p*.09)));}
  #endif
  #if PASS>=2
   #if PASS==2
    al=0.;
   #endif
   if(k>.5&&k<2.5){
    float e0=s-vF.y,e1=vF.z-s;bool in_=e0>0.&&e1>0.;
    if(in_){
     float m=0.,y=0.;float dash=step(mod(s,9.),4.);dash=mix(dash,.45,smoothstep(120.,320.,dist));
     float q=k<1.5?a/3.2:(vL/3.2+vF.x*.5),i=floor(q+.5);if(i>.5&&i<vF.x-.5)m=max(m,ln((q-i)*3.2,.085)*dash);
     if(k<1.5)y=ln(a-.26,.085);
     m=max(m,ln(a-hw+.32,.08));
     bool fwd=k>1.5||vL>0.;float es=fwd?e1:e0,eo=fwd?e0:e1;bool lb=mod(vF.w,2.)>.5,la=vF.w>1.5,j1=fwd?lb:la;
     if(la||lb){float zf=smoothstep(140.,60.,dist);
      if(lb&&e1<5.2&&e1>1.4||la&&e0<5.2&&e0>1.4)m=max(m,mix(.42,step(.5,fract(vL/1.1)),zf));
      if(j1&&es<6.9&&es>6.3&&(k>1.5||a>.4))m=1.;
      if(j1&&es<30.&&es>6.9)m=max(m,ln((q-i)*3.2,.085)*step(.5,i)*step(i,vF.x-.5)*step(es,30.));}
     m=min(m,1.);
     #if PASS==2
      if(uD>.5){c=mix(vec3(.93),vec3(1.,.70,.08),step(m,y)*step(.01,y));al=max(m,y)*.92;c=sunLit(c,vec3(0,1,0))*.78;}
      else{c=vec3(.17,.22,.27)*m+vec3(.34,.20,.03)*y;al=0.;}
     #else
      if(uD>.5)c=mix(c,sunLit(mix(vec3(.93),vec3(1.,.70,.08),step(m,y)*step(.01,y)),vec3(0,1,0))*.78,max(m,y)*.92);else c+=vec3(.17,.22,.27)*m+vec3(.34,.20,.03)*y;
     #endif
     if(uD<.5)em+=(vF.x>2.5?vec3(1.,.09,.42):vec3(.05,.75,1.))*ln(a-hw+.12,.09)*1.4;
     float fz=smoothstep(520.,680.,dist)*(1.-uD);
     if(fz>0.){float sd=k>1.5?1.:sign(vL),u=mod(s*sd-${f(V)}*uT+floor(q)*23.7,58.)-29.;float toC=-sd*dot(vQ,v.xz);em+=mix(vec3(1.,.92,.8),vec3(1.,.10,.06),step(0.,toC))*exp(-u*u*.12)*.6*fz;}
    }
   }
   if(k<.5&&uD<.5)em+=vec3(.02,.03,.05)*ln(a-hw+.1,.07);
   #if PASS==2
    if(al<=0.&&dot(c+em,vec3(1.))<=0.)discard;
   #endif
  #endif
 #endif
 #if PASS==2
  float fk=exp(-pow(dist*mix(.00040,.00015,uD),1.45));if(uD>.5)c=fogIt(c,vW)*al;else c=(c+em)*fk;gl_FragColor=vec4(c,al);
 #else
  gl_FragColor=vec4(fogIt(c+em,vW),1.);
 #endif
 ${END}}`};

export const building={
vs:`attribute vec4 iA,iB,iC;varying vec3 vW,vN,vL,vS;varying vec4 vB;
void main(){vS=vec3(iB.x*2.,iB.w-iB.z,iB.y*2.);vec3 q=vec3(position.x*iB.x,position.y*vS.y,position.z*iB.y);vec4 w=vec4(iA.x+q.x*iA.z-q.z*iA.w,iB.z+q.y,iA.y+q.x*iA.w+q.z*iA.z,1.);
 vec3 n=normalize(normal/max(vS,vec3(.1)));vN=vec3(n.x*iA.z-n.z*iA.w,n.y,n.x*iA.w+n.z*iA.z);vL=q;vW=w.xyz;vB=vec4(iC.xyz,iB.z);gl_Position=projectionMatrix*viewMatrix*w;}`,
fs:`varying vec3 vW,vN,vL,vS;varying vec4 vB;uniform float uT;${COMMON}
vec3 neon(float s){return s<.25?vec3(1.,.09,.42):s<.5?vec3(.04,.75,1.):s<.7?vec3(.55,.16,1.):s<.85?vec3(1.,.42,.08):vec3(.1,1.,.62);}
vec3 wall(float s){return s<.16?vec3(.93,.86,.72):s<.32?vec3(.90,.70,.52):s<.46?vec3(.80,.88,.90):s<.60?vec3(.95,.93,.88):s<.72?vec3(.70,.84,.76):s<.86?vec3(.94,.78,.62):vec3(.76,.80,.90);}
void main(){
 vec3 n=normalize(vN);float dist=length(vW-cameraPosition);float sd=vB.x;vec3 ac=neon(vB.z);vec3 c,d;
 float top=vS.y-vL.y;bool sx=abs(vL.x)/vS.x>abs(vL.z)/vS.z;
 vec3 base=mix(vec3(.009,.010,.022),vec3(.020,.012,.034),sd);vec3 wl=wall(vB.z);
 vec3 vd=normalize(vW-cameraPosition);
 if(vB.y>.5&&vB.y<1.5){
  if(n.y>.2){vec3 rf=vB.z<.4?vec3(.66,.27,.17):vB.z<.65?vec3(.55,.33,.24):vB.z<.82?vec3(.24,.42,.56):vec3(.42,.45,.46);float st=mix(1.,.86+.2*step(.5,fract(vL.y*2.2)),smoothstep(90.,30.,dist));d=rf*st;c=vec3(.028,.018,.036)*(.7+.6*sd);}
  else{float u=sx?vL.z:vL.x,w=sx?vS.z:vS.x;vec2 g=vec2(u/3.4+.5,vL.y/2.9);vec2 q=abs(fract(g)-.5);float aa=clamp(max(fwidth(g.x),fwidth(g.y))*1.5,0.,1.);float win=step(q.x,.17)*step(q.y,.22)*step(abs(u),w*.5-.8);
   float r=h21(floor(g)+sd*77.);d=mix(wl,mix(vec3(.20,.34,.46),wl,aa),win);c=base*1.4+vec3(1.,.62,.28)*win*step(.45,r)*(.35+.5*r)*(1.-aa*.6)+vec3(.05,.03,.02)*aa;}
 }else if(vB.y>1.5){d=vec3(.72,.76,.82);c=base*1.4+ac*(.9*step(.86,fract(vL.y/8.)))*step(vB.y,2.5);if(vB.y>2.5){float bl=.5+.5*sin(uT*2.);c=vec3(.02)+vec3(1.,.05,.08)*bl*smoothstep(3.,0.,top)*2.;d=mix(vec3(.9,.25,.2),vec3(.95),step(.5,fract(vL.y/6.)));}
 }else if(n.y>.5){
  float m=min(vS.x*.5-abs(vL.x),vS.z*.5-abs(vL.z));c=base*(.8+.5*vn(vW.xz*.4))+vec3(.05)*step(m,.8);d=mix(vec3(.62,.62,.60),wl*.95,step(m,.7))*(.85+.2*vn(vW.xz*.5));
  vec2 q=vL.xz*.16;vec2 g=abs(fract(q)-.5);if(h21(floor(q)+sd)>.76&&m>2.){float bx=step(max(g.x,g.y),.34);c=mix(c,vec3(.06,.06,.09),bx);d=mix(d,vec3(.80,.82,.84),bx);}
 }else{
  float u=sx?vL.z:vL.x,w=sx?vS.z:vS.x,y=vL.y+vB.w;bool glass=vS.y>44.&&vB.z>.35;
  vec2 sz=sd<.33?vec2(3.0,3.05):sd<.66?vec2(4.2,3.05):vec2(2.4,3.05);
  vec2 g=vec2((u+w*.5)/sz.x,y/sz.y),id=floor(g),q=fract(g);
  float face=dot(n,vec3(1.3,0.,2.7));float r=h21(id+vec2(sd*91.+face,sd*37.)),r2=h21(id.yx*1.7+sd*13.+face);
  vec2 fw=fwidth(g);float aa=clamp(max(fw.x,fw.y)*1.3,0.,1.);
  vec2 mg=sd<.33?vec2(.20,.22):sd<.66?vec2(.10,.26):vec2(.24,.16);if(glass)mg=vec2(.05,.08);
  vec2 b=smoothstep(mg-fw,mg+fw,q)*(1.-smoothstep(1.-mg-fw,1.-mg+fw,q));float win=b.x*b.y,wa=(1.-2.*mg.x)*(1.-2.*mg.y);
  float p=.34;float lit=step(1.-p,r);
  vec3 wc=r2<.55?vec3(1.,.62,.28):r2<.8?vec3(.35,.72,1.):r2<.92?vec3(1.,.35,.65):vec3(.85,.9,1.);
  float br=lit*(.25+.85*r2);vec3 rf=reflect(vd,n);vec3 sk=skyCol(vec3(rf.x,abs(rf.y),rf.z));
  vec3 near=mix(base,vec3(.006,.010,.022)+wc*br*(.55+.55*q.y),win),mean=mix(base,mix(vec3(.62,.44,.36),vec3(.4,.5,.75),sd)*p*.62,wa);
  float wf=mix(win,wa,smoothstep(.35,1.1,aa));c=mix(near,mean,smoothstep(.35,1.1,aa));
  float fr=pow(1.-abs(dot(vd,n)),3.);c+=skyCol(vec3(rf.x,abs(rf.y),rf.z))*fr*.4*(1.-uD);
  vec3 wn=glass?mix(vec3(.16,.40,.56),vec3(.20,.50,.52),vB.z):vec3(.20,.32,.42);wn*=.8+.35*r2*(1.-aa);d=mix(wl*(glass?.9:1.),wn,wf);
  if(!glass&&sd>.33&&sd<.66&&q.y<.24&&aa<.8)d=mix(d,wl*.80,b.x);
  if(vB.w<.5&&vL.y<3.6){float s=h21(vec2(floor((u+w*.5)/7.),sd*31.+face));vec3 sc=neon(s);float sh=step(.12,fract((u+w*.5)/7.))*step(.5,vL.y)*step(vL.y,2.8);c=base+sc*sh*.20*step(.25,s)+vec3(1.,.7,.4)*sh*.05;c+=sc*step(abs(vL.y-3.2),.14)*1.1*step(.35,sd);
   if(sd>.35&&w>18.){d=mix(wl*.8,vec3(.22,.35,.45),sh);d=mix(d,mix(vec3(1.),sc,.62),step(2.8,vL.y)*step(.3,s));}}
  c+=ac*exp(-max(0.,vL.y)*.09)*.05*step(vB.w,.5);
  float edge=w*.5-abs(u);if(sd>.6&&vS.y>12.)c+=ac*1.3*step(top,.45);if(vB.z>.55&&vS.y>40.)c+=ac*1.2*step(edge,.28);
  d*=mix(1.,.72,exp(-max(0.,y)*.45));
  if(uD>.5){vec3 o=sunLit(d,n)*.84;o=mix(o,o*.45+sk*.62,wf*(glass?.62:.30)*(.45+.55*fr));gl_FragColor=vec4(fogIt(o,vW),1.);${END} return;}
 }
 if(uD>.5)c=sunLit(d,n)*.84;else if(vB.y<1.5)c+=vec3(.02,.012,.03)*max(0.,dot(n,normalize(vec3(.45,.30,-.84))));
 gl_FragColor=vec4(fogIt(c,vW),1.);${END}}`};
export const cast={
vs:`attribute vec4 iA,iB,iC;varying vec3 vW;void main(){vec3 q=vec3(position.x*iB.x,mix(iB.z,iB.w,position.y),position.z*iB.y);vec2 w=vec2(iA.x+q.x*iA.z-q.z*iA.w,iA.y+q.x*iA.w+q.z*iA.z)-vec2(.463,-.721)/.514*min(q.y,90.);vW=vec3(w.x,0.,w.y);gl_Position=projectionMatrix*viewMatrix*vec4(vW,1.);}`,
fs:`varying vec3 vW;${COMMON}void main(){float d=length(vW-cameraPosition);gl_FragColor=vec4(.015,.03,.10,.58*smoothstep(1300.,700.,d));}`};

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
fs:`varying vec3 vC,vW,vN;varying float vE,vX;uniform float uT;${COMMON}
void main(){
#ifdef SEE
 {float q=smoothstep(9.,17.,length(vW-cameraPosition));if(q<1.&&fract(52.9829189*fract(dot(floor(gl_FragCoord.xy),vec2(.06711056,.00583715))))>=q*.92+.06)discard;}
#endif
 vec3 n=normalize(vN),c=vC;float e=max(vE,0.);
 if(e>5.){float g=vX;bool gr=e>6.5;float on=gr?g:1.-g;c=(gr?vec3(.05,1.,.45):vec3(1.,.06,.08))*(on*2.4+.03);}
 else if(e>4.){float b=.5+.5*sin(uT*(e>4.5?9.:7.));bool q=vC.b>vC.r;c=vC*(.35+2.6*(q?b:1.-b));}
 else if(e>0.)c=uD>.5?vC*min(e,1.15):vC*e;
 else if(uD>.5){vec3 vd=normalize(vW-cameraPosition),r=reflect(vd,n);c=sunLit(vC,n)*.88+skyCol(vec3(r.x,abs(r.y),r.z))*(.05+.35*pow(1.-abs(dot(vd,n)),4.));}
 else{float hemi=.5+.5*n.y,m=max(0.,dot(n,normalize(vec3(.45,.45,-.7))));vec3 vd=normalize(vW-cameraPosition),r=reflect(vd,n);
  c=vC*(mix(vec3(.10,.05,.12),vec3(.34,.24,.42),hemi)+vec3(.62,.50,.58)*m)+skyCol(vec3(r.x,abs(r.y),r.z))*(.06+.5*pow(1.-abs(dot(vd,n)),4.));}
 gl_FragColor=vec4(fogIt(c,vW),1.);${END}}`};

export const pad={
vs:`varying vec2 vU;varying vec3 vW;void main(){vU=uv;vec4 w=instanceMatrix*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`,
fs:`varying vec2 vU;varying vec3 vW;uniform float uT;${COMMON}
void main(){float x=abs(vU.x-.5)*2.,y=vU.y*3.-uT*2.4+x*.8;float a=smoothstep(.42,.5,fract(y))*step(fract(y),.93)*step(x,.86);float e=step(.93,x);
 vec3 c=mix(vec3(.01,.05,.08)+vec3(.05,.85,1.)*(a*1.35+e*1.2),mix(vec3(.05,.30,.62),vec3(.35,1.,1.),max(a,e)),uD);gl_FragColor=vec4(fogIt(c,vW),1.);${END}}`};

export const glowQ={
vs:`varying vec2 vU;varying vec3 vW;void main(){vU=uv;vec4 w=instanceMatrix*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`,
fs:`varying vec2 vU;varying vec3 vW;void main(){float z=vU.y*18.-6.,x=(vU.x-.5)*5.;
 float h=z>2.?exp(-pow((z-6.)/3.6,2.))*exp(-x*x/(.5+.18*z)):0.,r=z<0.?exp(-pow((z+2.6)/1.3,2.))*exp(-x*x*.9):0.;
 float d=length(vW-cameraPosition);vec3 c=(vec3(1.,.85,.65)*h*.30+vec3(1.,.05,.08)*r*.13)*exp(-d*.0035);gl_FragColor=vec4(c,1.);${END}}`};

export const sign={
vs:`attribute vec4 aS;varying vec2 vU;varying vec3 vW,vC;void main(){vU=vec2(uv.x,(uv.y+aS.w)/8.);vC=aS.xyz;vec4 w=instanceMatrix*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`,
fs:`varying vec2 vU;varying vec3 vW,vC;uniform sampler2D uM;uniform float uT;${COMMON}
void main(){vec4 t=texture2D(uM,vU);vec3 c=mix(vec3(.012,.012,.03)+vC*t.r*1.7+vC*t.g*.5,mix(vC*.75,vec3(1.),max(t.r,t.g)),uD);gl_FragColor=vec4(fogIt(c,vW),1.);${END}}`};

export const spark={
vs:`attribute vec4 iP;attribute vec4 iC;attribute float iR;varying vec2 vU;varying vec4 vC;varying float vR;
void main(){vU=position.xy*2.;vC=iC;vR=iR;vec4 m=viewMatrix*vec4(iP.xyz,1.);float c=cos(iR),s=sin(iR);m.xy+=mat2(c,s,-s,c)*position.xy*iP.w*2.;gl_Position=projectionMatrix*m;}`,
fs:`varying vec2 vU;varying vec4 vC;varying float vR;${COMMON}
void main(){float r=length(vU);float n=vn(vU*2.2+vR*7.)*.6+vn(vU*5.+vR*3.)*.4;float a=smoothstep(1.,.15,r+(n-.5)*.7*step(.001,vC.a+abs(vR)));if(a<=0.)discard;gl_FragColor=vec4(vC.rgb*a,vC.a*a);${END.replace('#include <tonemapping_fragment>','')}}`};

export const blob={
vs:`varying vec2 vU;void main(){vU=uv*2.-1.;gl_Position=projectionMatrix*viewMatrix*instanceMatrix*vec4(position,1.);}`,
fs:`varying vec2 vU;void main(){vec2 a=abs(vU);gl_FragColor=vec4(.01,.02,.05,.55*smoothstep(1.,.55,a.x)*smoothstep(1.,.75,a.y));}`};
export const flame={
vs:`varying vec3 vP;void main(){vP=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
fs:`varying vec3 vP;uniform float uT,uK;void main(){float z=-vP.z;float d=.6+.4*sin(z*13.-uT*50.);float a=pow(1.-clamp(z,0.,1.),1.6);vec3 c=mix(vec3(.25,.4,1.),vec3(1.,.72,.9),a)*a*(.7+d*.7)*uK*1.5;gl_FragColor=vec4(c,1.);${END}}`};

export const ring={
vs:`varying vec2 vU;void main(){vU=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
fs:`varying vec2 vU;uniform float uA;uniform vec3 uC;void main(){float r=length(vU);float k=exp(-pow((r-.86)/.05,2.))+.35*exp(-pow((r-.62)/.09,2.));gl_FragColor=vec4(uC*k*uA*step(r,1.),1.);${END}}`};

export const shade={vs:ring.vs,fs:`varying vec2 vU;uniform float uA;void main(){float r=length(vU);gl_FragColor=vec4(0.,0.,0.,smoothstep(1.,.25,r)*uA);}`};
export const trail={vs:`attribute float aA;varying float vA;void main(){vA=aA;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}`,fs:`varying float vA;void main(){gl_FragColor=vec4(vec3(.75,.9,1.)*vA,1.);${END}}`};
export const beam={vs:glowQ.vs.replace('instanceMatrix','modelMatrix'),fs:glowQ.fs};
