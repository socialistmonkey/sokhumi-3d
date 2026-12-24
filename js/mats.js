// One patched standard material family: ground, buildings/props, instanced things. All share light, lamp glow and haze.
import * as THREE from '../lib/three.module.js';
import {X0,Z0} from './core.js';
export const U={uT:{value:0},uNight:{value:0},uSun:{value:new THREE.Vector3(0,1,0)},uHaze:{value:new THREE.Color(.6,.7,.8)},uHazeS:{value:new THREE.Color(1,.8,.6)},uHD:{value:9500},
 uDet:{value:null},uNor:{value:null},uGround:{value:null},uMask:{value:null},uLamp:{value:null},uTiles:{value:null},uCam:{value:new THREE.Vector3()},uNoise:{value:null},uWet:{value:0}};
export const SC=[3,1.6,2.4,2.2,2.3,1.8,2,2.7,1.9,2.2,2.6,2.7,2.6,2.2,2,1.1,1.1,3];
const COMMON=`
uniform float uT,uNight,uHD;uniform vec3 uSun,uHaze,uHazeS,uCam;uniform mediump sampler2DArray uDet,uNor;uniform sampler2D uGround,uMask,uLamp,uTiles,uNoise;varying vec3 vW;
vec2 wuv(vec2 p){return vec2((p.x-(${X0}.))/10000.,(p.y-(${Z0}.))/6400.);}
float h11(float p){p=fract(p*.1031);p*=p+33.33;p*=p+p;return fract(p);}
float h21(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
vec3 haze(vec3 c){vec3 d=vW-cameraPosition;float r=length(d);d/=max(r,.01);float hh=max(vW.y+cameraPosition.y,0.)*.5;float f=1.-exp(-pow(r/uHD,1.15)*mix(1.,.45,smoothstep(0.,900.,hh)));float s=pow(max(dot(d,uSun),0.),6.);return mix(c,mix(uHaze,uHazeS,s*.6),clamp(f,0.,1.));}
`;
const GLOB=`vec3 gN=vec3(0.);float gNs=0.,gR=.9,gM=0.;vec3 gE=vec3(0.);\n`;
export function patch(m,o={}){m.onBeforeCompile=s=>{Object.assign(s.uniforms,U,o.uniforms||{});
  s.vertexShader='varying vec3 vW;uniform vec3 uCam;uniform float uT;\n'+(o.vp||'')+'\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n'+(o.v||'')).replace('#include <project_vertex>',`#include <project_vertex>
  {vec4 q=vec4(transformed,1.);
  #ifdef USE_INSTANCING
  q=instanceMatrix*q;
  #endif
  vW=(modelMatrix*q).xyz;}
  `+(o.v2||''));
  s.fragmentShader=COMMON+GLOB+(o.fp||'')+'\n'+s.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\n{'+(o.f||'')+'}')
   .replace('#include <roughnessmap_fragment>','float roughnessFactor=gR;').replace('#include <metalnessmap_fragment>','float metalnessFactor=gM;')
   .replace('#include <normal_fragment_maps>','if(gNs>0.)normal=normalize(normal+(viewMatrix*vec4(gN,0.)).xyz*gNs);'+(o.n||''))
   .replace('#include <emissivemap_fragment>',`totalEmissiveRadiance+=gE;{float lp=texture2D(uLamp,wuv(vW.xz)).r;totalEmissiveRadiance+=diffuseColor.rgb*vec3(1.,.72,.42)*lp*uNight*1.5*${o.lamp??'1.'};}`)
   .replace('#include <tonemapping_fragment>','gl_FragColor.rgb=haze(gl_FragColor.rgb);\n#include <tonemapping_fragment>')};
  m.customProgramCacheKey=()=>o.key||'x';return m}
const std=o=>new THREE.MeshStandardMaterial({roughness:.9,metalness:0,envMapIntensity:.9,...o});
// ---------- ground: terrain (aL<0) and street layers
const GF=`
 vec2 p=vW.xz;vec3 base=pow(texture2D(uGround,wuv(p)).rgb,vec3(2.2));float dist=length(vW-cameraPosition);float nr=1.-smoothstep(60.,420.,dist);
 float n1=texture2D(uNoise,p/37.).r,n2=texture2D(uNoise,p/210.+.3).g;vec3 c;
 if(vL<-.5){vec3 m=texture2D(uMask,wuv(p)).rgb;
  float ng=texture2D(uNoise,p/9.).b;m.r=smoothstep(.35,.75,m.r+(ng-.5)*.7);m.g=smoothstep(.3,.7,m.g+(ng-.5)*.4);m.b=smoothstep(.3,.6,m.b+(ng-.5)*.25);
  vec3 g=texture(uDet,vec3(p/2.2,3.)).rgb,g2=texture(uDet,vec3(p.yx/5.7,3.)).rgb,f=texture(uDet,vec3(p/2.3,4.)).rgb,y=texture(uDet,vec3(p/2.4,2.)).rgb,b=texture(uDet,vec3(p/1.8,5.)).rgb;
  vec3 gc=mix(vec3(.105,.165,.045),vec3(.17,.19,.075),n1)*g*g2*4.;vec3 fc=vec3(.085,.078,.042)*f*2.2;vec3 yc=mix(vec3(.25,.225,.18),vec3(.19,.185,.165),n1)*y*2.;vec3 bc=vec3(.34,.325,.3)*b*2.;
  vec3 near=mix(gc,fc,m.g);near=mix(near,yc,m.r);near=mix(near,bc,m.b);
  float wet=1.-smoothstep(.0,.55,vW.y);near*=1.-.45*wet*step(vW.y,.6);
  float lb=dot(base,vec3(.33)),ln=max(dot(near,vec3(.33)),.01);near=mix(near,near*clamp(lb/ln,.55,1.6),.45);
  c=mix(base*(.8+.4*n1),near,nr*.88);gR=.95;gN=vec3(texture(uNor,vec3(p/2.2,3.)).xy*2.-1.,0.).xzy;gNs=.35*nr;
 }else{int k=int(vL+.5);float dl=k==0?0.:k==1||k==5?2.:k==2?5.:k==3?1.:k==4?1.:0.;float sc=k==2?1.8:k==3||k==4?1.6:k==0?3.:2.4;
  vec2 q=k==3||k==4?p:p+vec2(n2,n1)*.3;vec3 d=texture(uDet,vec3(q/sc,dl)).rgb*2.;
  vec3 t=k==0?mix(vec3(.105,.104,.103),vec3(.15,.147,.14),n1):k==1||k==5?mix(vec3(.27,.235,.185),vec3(.2,.19,.165),n1):k==2?vec3(.23,.2,.17):k==3?vec3(.31,.295,.265):k==4?vec3(.36,.335,.3):vec3(.62,.61,.58);
  if(k==0){float pt=smoothstep(.62,.66,texture2D(uNoise,p/23.+.7).g);t=mix(t,vec3(.075),pt*.55);float cr=texture(uDet,vec3(p/3.,0.)).r;gR=.82;}
  if(k==3||k==4)t*=.85+.3*n2;
  if(k==6){float w=texture2D(uNoise,p/1.7).b;d=vec3(1.);if(w<.33)discard;t*=.75+.25*n1;gR=.7;}
  if(k==7){t=vec3(.36,.35,.33);d=texture(uDet,vec3(vec2(vW.x+vW.z,vW.y)/2.,7.)).rgb*2.;}
  c=t*mix(vec3(1.),d,nr);c=mix(c,base*(k==6?2.:1.),.25*(1.-nr));gN=vec3(texture(uNor,vec3(q/sc,dl)).xy*2.-1.,0.).xzy;gNs=(k==6?0.:.6)*nr;}
 diffuseColor.rgb=c;`;
export const ground=patch(std({polygonOffset:true,polygonOffsetFactor:1,polygonOffsetUnits:1}),{key:'gr',vp:'attribute float aL;varying float vL;',v:'vL=aL;',fp:'varying float vL;',f:GF});
export const street=patch(std({}),{key:'gr',vp:'attribute float aL;varying float vL;',v:'vL=aL;',fp:'varying float vL;',f:GF});
export const farGround=patch(std({}),{key:'fg',f:`vec2 t=floor((vW.xz-vec2(${X0}.,${Z0}.))/200.);if(texelFetch(uTiles,ivec2(t),0).r>.5)discard;
 vec3 b=pow(texture2D(uGround,wuv(vW.xz)).rgb,vec3(2.2));float n=texture2D(uNoise,vW.xz/90.).r;b*=.8+.4*n;diffuseColor.rgb=b;gR=.96;`});
// ---------- buildings, fences, props in merged meshes. aS=(kind,floors,seed,flags) aF=(u,v,len,hgt)
const BF=`
 int K=int(vS.x+.5);vec3 N=normalize(vN0);vec3 Tn=normalize(vec3(N.z,0.,-N.x)+vec3(1e-4,0.,0.)),Bn=cross(N,Tn);float dist=length(vW-cameraPosition);float nr=1.-smoothstep(45.,260.,dist);
 vec3 tint=pow(vTi,vec3(2.2));vec3 c=tint;float seed=vS.z;
 if(K>=20&&K<40){float sc=2.2;int l=K-20;if(l==1)sc=1.6;if(l==15||l==16)sc=1.1;vec2 q=vF.xy/sc;vec3 d=texture(uDet,vec3(q,float(l))).rgb*2.;c=tint*mix(vec3(1.),d,mix(.35,1.,nr)*(l==6?.32:1.));float g=texture2D(uNoise,vW.xz/11.+vW.y*.05).r;c*=l==6?.95+.12*g:.78+.42*g;gN=Tn*(texture(uNor,vec3(q,float(l))).x*2.-1.)+Bn*(texture(uNor,vec3(q,float(l))).y*2.-1.);gNs=.8*nr;gR=l==14||l==11?.6:.88;}
 else if(K==40){vec2 q=vF.xy;float b=step(.1,abs(fract(q.x/.13)-.5)*2.-.0);float bar=1.-smoothstep(.15,.21,abs(fract(q.x/.14)-.5)*2.);float rail=step(vF.w-.07,q.y)+step(q.y,.07);float far=smoothstep(25.,60.,dist);if(max(bar,rail)<.5&&(far<.5||h21(floor(gl_FragCoord.xy))> .2))discard;gR=.55;}
 else if(K==41){float r=sin(vF.x*42.);c*=.86+.14*r;gN=Tn*cos(vF.x*42.);gNs=.5*nr;float g=texture2D(uNoise,vec2(vF.x*.13+seed,vF.y*.3)).r;c=mix(c,vec3(.13,.06,.03),smoothstep(.62,.8,g)*.6);gR=.5;gM=.2;}
 else if(K==42){vec2 q=vec2(vF.x/ .75,vF.y/vF.w);float fr=max(step(.92,abs(fract(q.x)-.5)*2.),max(step(.95,q.y),step(q.y,.42)*0.+step(abs(q.y-.42),.02)));float gl=(1.-fr)*step(.42,q.y);vec3 R=reflect(normalize(vW-cameraPosition),N);c=mix(tint,vec3(.035,.045,.05),gl);gR=mix(.8,.12,gl);float lit=step(.62,h21(vec2(seed*91.,floor(vW.y/2.8))))*uNight;gE=gl*lit*vec3(1.,.68,.34)*.55;}
 else if(K==43){vec2 q=vF.xy/vF.zw;float pn=step(.8,abs(fract(q.x*2.)-.5)*2.)+step(.86,abs(fract(q.y*3.)-.5)*2.);c*=1.-.25*clamp(pn,0.,1.);gR=.5;}
 else if(K==44){vec2 q=vF.xy;vec2 g=abs(fract(vec2(q.x+q.y,q.x-q.y)/.11)-.5)*2.;float w=max(g.x,g.y);float fr=step(vF.w-.05,q.y)+step(q.y,.05);float far=smoothstep(12.,40.,dist);if(max(step(.8,w),fr)<.5&&(far<.5||h21(floor(gl_FragCoord.xy))>.3))discard;gR=.6;}
 else if(K==45){gE=tint*uNight*2.2;gR=.3;}
 else if(K==46){gR=.16;gM=.75;}
 else if(K==47){gR=.12;}
 else if(K==48){vec2 q=abs(fract(vF.xy/1.4)-.5)*2.;c=mix(vec3(.04,.055,.06),tint,step(.9,max(q.x,q.y)));gR=.1;gM=.3;}
 else if(K==49){int T=int(vS.w+.5);float L=vF.z,hh=vF.w,ar=vS.y>1.5?L*.5:0.;vec2 q=vec2(vF.x-L*.5,vF.y);float i1=min(min(q.x+L*.5,L*.5-q.x),min(q.y,hh-q.y));if(ar>0.&&q.y>hh-ar)i1=min(i1,ar-length(vec2(q.x,q.y-hh+ar)));if(i1<0.)discard;
  vec3 V=normalize(cameraPosition-vW);vec3 vt=vec3(dot(V,Tn),V.y,max(dot(V,N),.12));float dp=.05+seed;vec2 r=q-vt.xy/vt.z*dp;float i2=min(min(r.x+L*.5,L*.5-r.x),min(r.y,hh-r.y));if(ar>0.&&r.y>hh-ar)i2=min(i2,ar-length(vec2(r.x,r.y-hh+ar)));
  gNs=0.;float aa=fwidth(vF.x)+fwidth(vF.y)+1e-4;float rh=h21(floor(vW.xz*.7)+floor(vW.y*.4));
  if(i2<0.){c=tint*(r.y<0.?.95:.5+.25*clamp(1.+i2,0.,1.));gR=.9;}
  else if(T==0){c=mix(vec3(.012,.011,.01),vec3(.07,.06,.045),smoothstep(0.,hh,r.y)*step(.5,rh));gR=1.;}
  else if(T==2||T==3||T==6){vec2 g=T==3?abs(fract(r/vec2(.62,.62))-.5)*2.:abs(fract(vec2(r.x*1.15+r.y,r.x*1.15-r.y)/(T==6?1.05:.42))-.5)*2.;float w=T==6?.72:.8;float b=smoothstep(w-aa*1.5,w+aa*1.5,max(g.x,g.y));if(T==6){float hd=abs(r.x)/(L*.46)+max(hh*.62-r.y,0.)/(hh*.42);b*=step(1.,hd);b=max(b,(1.-smoothstep(.0,.05,abs(hd-1.)))*step(r.y,hh*.66));}b=max(b,1.-smoothstep(.06,.09,i2));c=mix(vec3(.02,.026,.03),vec3(.62,.61,.57),b);gR=mix(.1,.8,b);gE=(1.-b)*uNight*vec3(1.,.66,.3)*.32*step(.35,rh);}
  else if(T==4){vec2 g=abs(fract(vec2((r.x/L+.5)*2.,r.y/.9))-.5)*2.;c=vec3(.15,.075,.035)*(1.-.45*step(.78,max(g.x,g.y)));gR=.5;}
  else{float n=max(1.,floor(L/.75));float mu=(.5-abs(fract((r.x/L+.5)*n)-.5))*L/n;float f=min(min(i2,mu*1.5),abs(r.y-hh*.72)*1.3);float fr=1.-smoothstep(.055-aa,.055+aa,f);float cu=step(.5,rh)*step(.55,abs(r.x/L)*2.+.1*sin(r.y*3.));c=mix(mix(vec3(.018,.022,.026),vec3(.3,.28,.24)*(.6+.4*sin(r.x*38.)),cu*.5),T==1?vec3(.17,.085,.04):vec3(.7,.7,.67),fr);gR=mix(.06,.6,fr);gE=(1.-fr)*uNight*step(.52,h21(floor(vW.xz*.45)+floor(vW.y*.3)))*mix(vec3(1.,.62,.28),vec3(.95,.9,.75),rh)*.55;}}
 else if(K==50||K==52){float bh=K==50?.62:.9,bw=K==50?1.3:1.5;float ro=floor(vF.y/bh);vec2 q=vec2(fract(vF.x/bw+.5*mod(ro,2.)),fract(vF.y/bh));vec2 e=(.5-abs(q-.5))*vec2(bw,bh);float ed=min(e.x,e.y);float id=h21(vec2(floor(vF.x/bw+.5*mod(ro,2.)),ro)+seed*50.);vec2 tq=vF.xy/2.3;vec3 d=texture(uDet,vec3(tq,13.)).rgb*2.;c=tint*mix(vec3(1.),d,nr*.7);c*=.86+.24*id;
  if(K==50){c*=mix(1.,.36+.64*smoothstep(.015,.075,ed),mix(.45,1.,nr));gN=(Tn*sign(q.x-.5)*step(e.x,e.y)+Bn*sign(q.y-.5)*step(e.y,e.x))*(1.-smoothstep(.04,.14,ed));gNs=.8*nr;}else c*=1.-.18*(1.-smoothstep(.0,.03,ed))*nr;
  if(vS.w>.5){float n1=texture2D(uNoise,vec2(vF.x*.045+seed*3.,vF.y*.007)).r,n2=texture2D(uNoise,vec2(vF.x*.2,vF.y*.03+seed)).b;c=mix(c,vec3(.27,.085,.05),.62*smoothstep(.5,.8,n1)*smoothstep(4.,30.,vF.y));c=mix(c,vec3(.05,.042,.036),.55*smoothstep(.52,.85,n2));}gR=.93;}
 else if(K==51){float a=atan(vN0.z,vN0.x)/6.2832*20.,b=asin(clamp(vN0.y,-1.,1.))/1.5708*7.;vec2 g=abs(fract(vec2(a+b,a-b)*.5)-.5)*2.;c*=1.-.6*smoothstep(.84,.95,max(g.x,g.y));gR=.2;gM=.8;}
 else if(K==53){float n=texture2D(uNoise,vec2(vF.x*.06+.2,vF.y*.018)).r,n2=texture2D(uNoise,vec2(vF.x*.2,vF.y*.11)).b,sd=.5+.5*dot(N.xz,vec2(.9,.43));float ru=smoothstep(.5,.78,n+.4*sd-.014*vF.y);vec3 d=texture(uDet,vec3(vF.xy/2.4,14.)).rgb*2.;c=mix(tint*(.88+.2*n2),vec3(.40,.15,.055)*mix(vec3(1.),d,.6*nr),ru);c*=1.-.35*(1.-smoothstep(0.,.05,abs(fract(vF.y/2.6)-.5)*.0+min(fract(vF.y/2.6),1.-fract(vF.y/2.6))))*nr;gR=.75;}
 else if(K<20){
  float len=vF.z,hg=vF.w,fl=max(vS.y,1.);int flg=int(vS.w+.5);bool front=(flg&1)==1,shop=(flg&2)==2,arch=(flg&4)==4;float fh=hg/fl;
  float pitch=K==0?2.7:K==1?2.45:K==2?3.:K==3?3.2:K==4?2.9:K==5?4.6:K==7?2.7:3.6;vec2 ws=K==0?vec2(1.25,1.45):K==1?vec2(1.1,1.95):K==2?vec2(1.6,1.45):K==3?vec2(1.9,1.8):K==4?vec2(1.8,1.9):K==5?vec2(3.2,1.3):K==7?vec2(1.15,1.6):vec2(2.9,2.4);if(K==7&&flg>=8){pitch=3.37;ws=vec2(1.75,1.9);}float sill=K==5?fh-2.1:K==8?.35:K==1||K==4?.95:.85;
  float nb=max(1.,floor((len-.7)/pitch));float bw=len/nb;float fi=floor(vF.y/fh),bi=floor(vF.x/bw);vec2 cell=vec2(bi,fi);vec2 q=vec2((fract(vF.x/bw)-.5)*bw,vF.y-fi*fh);float rh=h21(cell+seed*317.);
  bool gf=fi<.5;bool door=front&&gf&&abs(bi-floor(nb*fract(seed*7.3)))<.5&&K!=5;
  if(shop&&gf&&front){ws=vec2(bw-.7,min(fh-1.,2.6));sill=.35;}
  if(door&&!(shop)){ws=vec2(1.15,2.25);sill=0.;}
  ws.x=min(ws.x,bw-.5);ws.y=min(ws.y,fh-sill-.35);
  bool has=len>1.9&&vF.y>0.&&vF.y<hg&&ws.y>.4&&K!=6&&!(K==5&&rh<.25)&&!(K==0&&rh<.12&&!door);
  float ar=arch&&!gf?ws.x*.5:0.;vec2 w0=vec2(-ws.x*.5,sill),w1=vec2(ws.x*.5,sill+ws.y);float aa=max(fwidth(vF.x),fwidth(vF.y))*.75+1e-4;
  // wall
  float lay=K==2?(seed<.45?7.:8.):K==5?(seed<.4?8.:7.):K==7?13.:K==1?(seed>.93?8.:6.):K==3?6.:(seed>.86?8.:6.);vec2 tq=vF.xy/(lay==8.?1.9:2.6)+seed*3.;vec3 d=texture(uDet,vec3(tq,lay)).rgb*2.;c=tint*mix(vec3(1.),d,nr*(K==7?1.:lay==6.?.75:1.));gN=(Tn*(texture(uNor,vec3(tq,lay)).x*2.-1.)+Bn*(texture(uNor,vec3(tq,lay)).y*2.-1.));gNs=.5*nr;
  float st=texture2D(uNoise,vec2(vF.x*.09+seed*5.,vF.y*.012+seed)).r,st2=texture2D(uNoise,vec2(vF.x*.31,vF.y*.04+seed*9.)).b;float age=K==7?1.:K==2?.75:K==3?.18:K==5?.8:.45;
  c*=1.-age*.42*smoothstep(.48,.85,st)*smoothstep(-.2,1.,vF.y/hg);c*=1.-age*.25*smoothstep(.55,.9,st2);
  c=mix(c,c*vec3(.55,.54,.5),(1.-smoothstep(0.,.9,vF.y+st*.5))*.75);if(vF.y<.02)c=vec3(.16,.155,.145)*mix(vec3(1.),texture(uDet,vec3(tq,9.)).rgb*2.,nr);
  if(K==2){float j=max(1.-smoothstep(.0,.025+aa,abs(vF.y-fi*fh)),1.-smoothstep(0.,.02+aa,abs(abs(q.x)-bw*.5)));c*=1.-.45*j*nr;c*=.93+.14*h21(cell*1.7+seed);}
  if(K==1||K==4){float bd=1.-smoothstep(.10,.14,abs(vF.y-fi*fh-.0));if(fi>.5)c=mix(c,vec3(.62,.6,.56)*(.85+.15*st),bd*.8);float pil=step(bw*.5-.18,abs(q.x))*step(.35,seed);c*=1.+.10*pil;}
  if(has){vec2 lo=q-w0,hi=w1-q;float ins=min(min(lo.x,hi.x),min(lo.y,hi.y));if(ar>0.&&q.y>w1.y-ar)ins=min(ins,ar-length(vec2(q.x,q.y-(w1.y-ar))));
   if(ins<0.){float tr=K==1||K==4?.15:K==0?.09:.0;if(tr>0.)c=mix(c,vec3(.66,.64,.6)*(.8+.3*st),(1.-smoothstep(tr-aa,tr+aa,-ins))*(K==0?.7:.9));
     if(!door){float us=step(q.y,w0.y)*step(abs(q.x),ws.x*.5+.08);c*=1.-us*.35*exp(-(w0.y-q.y)*1.6)*(.4+st2);if(w0.y-q.y>0.&&w0.y-q.y<.07&&abs(q.x)<ws.x*.5+.1)c=vec3(.5,.49,.46);}
   }else{ // recess with true parallax, no loop
     vec3 V=normalize(cameraPosition-vW);vec3 vt=vec3(dot(V,Tn),dot(V,vec3(0.,1.,0.)),max(dot(V,N),.12));float dp=K==7?.42:door?.22:.2;vec2 r=q-vt.xy/vt.z*dp;vec2 l2=r-w0,h2=w1-r;float in2=min(min(l2.x,h2.x),min(l2.y,h2.y));if(ar>0.&&r.y>w1.y-ar)in2=min(in2,ar-length(vec2(r.x,r.y-(w1.y-ar))));
     if(in2<0.&&dist<220.){float t=clamp(-in2/dp*.6,0.,1.);c=tint*(.62-.3*t)*(h2.y<0.?.5:l2.y<0.?1.25:1.);gNs=0.;}
     else if(K==7){vec3 dk=mix(vec3(.012),vec3(.05,.045,.035),smoothstep(w0.y,w1.y,r.y));c=dk;gR=1.;gNs=0.;}
     else if(door){vec2 pq=abs(fract((r-w0)/vec2(.575,.75))-.5)*2.;vec3 dc=mix(vec3(.13,.07,.035),vec3(.07,.085,.09),step(.5,fract(seed*13.)));c=dc*(1.-.4*step(.8,max(pq.x,pq.y)));gR=.5;gNs=0.;}
     else{float fw=K==5?.05:.065;float nm=K==1?2.:K==5?4.:shop&&gf?2.:rh<.5?2.:3.;float mu=(.5-abs(fract((r.x-w0.x)/ws.x*nm)-.5))*ws.x/nm;float tm=K==1||K==4?abs(r.y-(w0.y+ws.y*.68)):9.;float f=min(min(in2,mu*1.6),tm*1.3);float fr=1.-smoothstep(fw*.7-aa,fw*.7+aa,f);
       vec3 fc=K==3||fract(seed*5.7)>.45?vec3(.7,.7,.68):vec3(.17,.09,.045);
       float cu=h21(cell*3.1+seed*77.);float cur=step(.45,cu)*step(.5,abs((r.x-w0.x)/ws.x-.5)*2.+.25*sin(r.y*3.)*.2);vec3 inn=mix(vec3(.018,.021,.024),vec3(.3,.28,.24)*(.6+.4*sin(r.x*40.)),cur*.55);if(cu>.9)inn=vec3(.3,.29,.26);
       bool brk=K==5&&rh>.8;if(brk)inn=vec3(.01);
       c=mix(inn,fc,fr);gNs=0.;gR=mix(brk?.9:.06,.6,fr);gM=0.;
       float lit=step(shop&&gf?.25:K==5||K==4?.86:.6,h21(cell*1.3+seed*51.+.5));vec3 wc=mix(vec3(1.,.62,.28),vec3(.95,.9,.75),step(.7,cu));gE=(1.-fr)*lit*uNight*wc*(.35+.55*cu)*(.6+.5*smoothstep(w0.y,w1.y,r.y))*(1.-.45*cur);}
   }}
  if(K==7){float so=smoothstep(.5,.8,texture2D(uNoise,vF.xy*.07+seed*3.).g+.12*(vF.y/hg));c=mix(c,vec3(.03,.028,.025),so*.55);if(flg>=8)c=mix(c,vec3(.30,.09,.05),.5*smoothstep(.5,.85,texture2D(uNoise,vec2(vF.x*.05+.3,vF.y*.008)).r)*smoothstep(8.,30.,vF.y));else c=mix(c,vec3(.07,.12,.03),smoothstep(.6,.72,texture2D(uNoise,vec2(vF.x*.11,vF.y*.05)+seed).b+.18*(1.-vF.y/hg))*.85);}
 }
 diffuseColor.rgb=c;`;
export const build=patch(std({}),{key:'bd',vp:'attribute vec4 aF,aS;attribute vec3 aT;varying vec4 vF;varying vec3 vTi,vN0;flat varying vec4 vS;',v:'vF=aF;vS=vec4(aS.x,aS.y,aS.z/255.,aS.w);vTi=aT;vN0=normal;',fp:'varying vec4 vF;varying vec3 vTi,vN0;flat varying vec4 vS;',f:BF,lamp:'exp(-max(vW.y-texture2D(uLamp,wuv(vW.xz)).g*255.*1.3-3.5,0.)*.16)'});
export const buildD=patch(std({side:THREE.DoubleSide}),{key:'bdd',vp:'attribute vec4 aF,aS;attribute vec3 aT;varying vec4 vF;varying vec3 vTi,vN0;flat varying vec4 vS;',v:'vF=aF;vS=vec4(aS.x,aS.y,aS.z/255.,aS.w);vTi=aT;vN0=normal;',fp:'varying vec4 vF;varying vec3 vTi,vN0;flat varying vec4 vS;',f:BF});
// ---------- small vertex-coloured instanced props (cars, lamps, people)
export const prop=(key,ex={})=>patch(std({vertexColors:true}),{key:'pr'+key,vp:'attribute float aK;varying float vK;varying vec3 vR,vO;'+(ex.vp||''),v:'vK=aK;vR=color;vO=position;'+(ex.v||''),fp:'varying float vK;varying vec3 vR,vO;',f:`int k=int(vK+.5);if(k!=6&&min(vR.r,min(vR.g,vR.b))<.97)diffuseColor.rgb=vR;if(k==1){diffuseColor.rgb=vec3(.095,.115,.12);gR=.06;gM=.7;}else if(k==2){gE=vec3(1.,.8,.5)*uNight*3.;gR=.3;}else if(k==3){float du=texture2D(uNoise,vW.xz*.23+vO.yz*.31).r;float dm=(1.-smoothstep(.15,.75,vO.y))*.45+.10*du;diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.17,.15,.12),dm*(.5+.7*du));gR=.2+.4*dm;gM=.2;}else if(k==7){diffuseColor.rgb*=.75;gR=.08;gM=.35;}else if(k==8){gR=.12;gE=vR*.06;}else if(k==9)gR=.62;else if(k==4){gE=vec3(1.,.05,.02)*uNight*.9;gR=.3;}else if(k==5){gR=.35;gM=.8;}else if(k==6){diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*.75,texture2D(uNoise,vW.xz*.3).r);gR=.9;}else gR=.8;`,...(ex.o||{})});
