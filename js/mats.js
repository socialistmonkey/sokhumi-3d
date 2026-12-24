// One patched standard material family: ground, buildings/props, instanced things. All share light, lamp glow and haze.
import * as THREE from '../lib/three.module.js';
import {X0,Z0} from './core.js';
export const U={uT:{value:0},uNight:{value:0},uSun:{value:new THREE.Vector3(0,1,0)},uHaze:{value:new THREE.Color(.6,.7,.8)},uHazeS:{value:new THREE.Color(1,.8,.6)},uHD:{value:9500},
 uDet:{value:null},uNor:{value:null},uGround:{value:null},uMask:{value:null},uLamp:{value:null},uTiles:{value:null},uCam:{value:new THREE.Vector3()},uNoise:{value:null},uWet:{value:0},uBL:{value:new THREE.Vector4()},uBD:{value:new THREE.Vector3(0,0,-1)}};
export const SC=[3,1.6,2.4,2.2,2.3,1.8,2,2.7,1.9,2.2,2.6,2.7,2.6,2.2,2,1.1,1.1,3];
const COMMON=`
uniform float uT,uNight,uHD;uniform vec4 uBL;uniform vec3 uBD;uniform vec3 uSun,uHaze,uHazeS,uCam;uniform mediump sampler2DArray uDet,uNor;uniform sampler2D uGround,uMask,uLamp,uTiles,uNoise;varying vec3 vW;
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
   .replace('#include <emissivemap_fragment>',`totalEmissiveRadiance+=gE;if(uBL.w>.01){vec3 bv=vW-uBL.xyz;float bl=length(bv)+.01,bc=dot(bv/bl,uBD);totalEmissiveRadiance+=diffuseColor.rgb*vec3(1.,.84,.6)*uBL.w*(smoothstep(.80,.985,bc)*7./(6.+bl*bl*.055)+.16/(1.+bl*bl*.08));}`)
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
  {float q1=texture2D(uNoise,p/5.3).r+.35*(texture2D(uNoise,p/.9).b-.5),q2=texture2D(uNoise,p/3.7+.37).g+.3*(texture2D(uNoise,p/.7).r-.5);float qk=min(abs(q1-.5),abs(q2-.47));near=mix(near,mix(vec3(.05,.07,.02),vec3(.02),n1),(1.-smoothstep(.006,.03,qk))*max(m.b,m.r*.5)*.8);near=mix(near,vec3(.13,.095,.05)*f*2.,max(m.b,m.r)*smoothstep(.55,.7,texture2D(uNoise,p/15.).g)*.75);}
  c=mix(base*(.8+.4*n1),near,nr*.88);gR=.95;gN=vec3(texture(uNor,vec3(p/2.2,3.)).xy*2.-1.,0.).xzy;gNs=.35*nr;
 }else{int k=int(vL+.5);float dl=k==0?0.:k==1||k==5?2.:k==2?5.:k==3?1.:k==4?1.:0.;float sc=k==2?1.8:k==3||k==4?1.6:k==0?3.:2.4;
  vec2 q=k==3||k==4?p:p+vec2(n2,n1)*.3;vec3 d=texture(uDet,vec3(q/sc,dl)).rgb*2.;
  vec3 t=k==0?mix(vec3(.105,.104,.103),vec3(.15,.147,.14),n1):k==1||k==5?mix(vec3(.27,.235,.185),vec3(.2,.19,.165),n1):k==2?vec3(.23,.2,.17):k==3?vec3(.31,.295,.265):k==4?vec3(.36,.335,.3):vec3(.62,.61,.58);
  if(k==0){float pt=smoothstep(.62,.66,texture2D(uNoise,p/23.+.7).g);t=mix(t,vec3(.075),pt*.55);t=mix(t,vec3(.17,.15,.12),smoothstep(.45,.75,texture2D(uNoise,p/14.).b)*.6);float cr=texture(uDet,vec3(p/3.,0.)).r;gR=.82;}
  if(k==3||k==4)t*=(.62+.3*n2)*(.75+.4*texture2D(uNoise,p/6.).b);
  if(k==6){float w=texture2D(uNoise,p/1.7).b;d=vec3(1.);if(w<.52)discard;t*=.5+.25*n1;gR=.7;}
  if(k==7){t=vec3(.36,.35,.33);d=texture(uDet,vec3(vec2(vW.x+vW.z,vW.y)/2.,7.)).rgb*2.;}
  c=t*mix(vec3(1.),d,nr);c=mix(c,base*(k==6?2.:1.),.25*(1.-nr));gN=vec3(texture(uNor,vec3(q/sc,dl)).xy*2.-1.,0.).xzy;gNs=(k==6?0.:.6)*nr;
  if(k!=6&&k!=7){float w1=texture2D(uNoise,p/5.3).r+.35*(texture2D(uNoise,p/.9).b-.5),w2=texture2D(uNoise,p/3.7+.37).g+.3*(texture2D(uNoise,p/.7).r-.5),zn=texture2D(uNoise,p/61.).b;
   float ck=min(abs(w1-.5),abs(w2-.47));float cr=1.-smoothstep(.004,.016+.02*zn,ck);float gz=smoothstep(.40,.7,zn);float md=clamp(nr*1.3,0.,1.);
   c=mix(c,vec3(.022,.02,.017),cr*md*.85);float gr=(1.-smoothstep(.01,.05+.06*zn,ck))*gz;vec3 gg=mix(vec3(.05,.08,.02),vec3(.13,.13,.05),n1)*texture(uDet,vec3(p/1.7,3.)).rgb*2.4;c=mix(c,gg,gr*.8*md);
   float lv=smoothstep(.55,.68,texture2D(uNoise,p/17.+.61).r+.4*(texture2D(uNoise,p/1.3).b-.5));c=mix(c,vec3(.16,.105,.05)*texture(uDet,vec3(p/1.5,4.)).rgb*2.2,lv*.72*(1.-smoothstep(30.,160.,dist)*.7));
   if(k==0){float po=smoothstep(.70,.73,texture2D(uNoise,p/8.7+.13).g+.12*(texture2D(uNoise,p/.8).b-.5));c=mix(c,vec3(.11,.09,.068)*texture(uDet,vec3(p/1.4,5.)).rgb*2.,po);gR=mix(gR,.95,max(po,lv));}
   if(k==3||k==4)c=mix(c,gg,smoothstep(.56,.72,texture2D(uNoise,p/11.+.2).b+.3*(texture2D(uNoise,p/1.1).g-.5))*.75*(1.-smoothstep(25.,140.,dist)*.75));}}
 diffuseColor.rgb=c;`;
export const ground=patch(std({polygonOffset:true,polygonOffsetFactor:1,polygonOffsetUnits:1}),{key:'gr',vp:'attribute float aL;varying float vL;',v:'vL=aL;',fp:'varying float vL;',f:GF});
export const street=patch(std({}),{key:'gr',vp:'attribute float aL;varying float vL;',v:'vL=aL;',fp:'varying float vL;',f:GF});
export const farGround=patch(std({}),{key:'fg',f:`vec2 t=floor((vW.xz-vec2(${X0}.,${Z0}.))/200.);if(texelFetch(uTiles,ivec2(t),0).r>.5)discard;
 vec3 b=pow(texture2D(uGround,wuv(vW.xz)).rgb,vec3(2.2));float n=texture2D(uNoise,vW.xz/90.).r;b*=.8+.4*n;diffuseColor.rgb=b;gR=.96;`});
// ---------- buildings, fences, props in merged meshes. aS=(kind,floors,seed,flags) aF=(u,v,len,hgt)
const BF=`
 #define RT(o) vec2(o.x*.83+o.y*.56,o.y*.83-o.x*.56)
 #define IVY(v,o) smoothstep(.0,.05,v+(texture2D(uNoise,RT(o)*.193).b-.5)*.26+(texture2D(uNoise,RT(o.yx)*.61).r-.5)*.16)
 int K=int(vS.x+.5);vec3 N=normalize(vN0);vec3 Tn=normalize(vec3(N.z,0.,-N.x)+vec3(1e-4,0.,0.)),Bn=cross(N,Tn);float dist=length(vW-cameraPosition);float nr=1.-smoothstep(45.,260.,dist);
 vec3 tint=pow(vTi,vec3(2.2));vec3 c=tint;float seed=vS.z;
 if(K>=20&&K<40){float sc=2.2;int l=K-20;if(l==1)sc=1.6;if(l==15||l==16)sc=1.1;vec2 q=vF.xy/sc;vec3 d=texture(uDet,vec3(q,float(l))).rgb*2.;c=tint*mix(vec3(1.),d,mix(.35,1.,nr)*(l==6?.32:1.));float g=texture2D(uNoise,vW.xz/11.+vW.y*.05).r;c*=l==6?.95+.12*g:.78+.42*g;gN=Tn*(texture(uNor,vec3(q,float(l))).x*2.-1.)+Bn*(texture(uNor,vec3(q,float(l))).y*2.-1.);gNs=.8*nr;gR=l==14||l==11?.6:.88;
  float ga=texture2D(uNoise,vW.xz*.017+vW.y*.004).g,gb=texture2D(uNoise,vec2(vF.x*.23+vW.z*.05,vW.y*.031)).b,gc=texture2D(uNoise,vW.xz*.21+vW.y*.17).r;
  if(N.y>.35&&(l==10||l==11||l==12||l==14)){float rs=texture2D(uNoise,vF.xy*.06+seed*7.).r;c=mix(c,vec3(.20,.085,.04)*(.6+.8*gc),smoothstep(.45,.68,rs)*(l==10||l==12?.25:.75));c=mix(c,vec3(.075,.10,.03)*(.6+.8*gc),smoothstep(.52,.7,ga+.25*(gc-.5))*.8);
   float ho=texture2D(uNoise,vF.xy*.085+seed*13.).g+.14*(texture2D(uNoise,vF.xy*.5).b-.5)+.10*fract(seed*5.3);float hm=smoothstep(.715,.725,ho);vec2 rf=abs(fract(vF.xy/vec2(.75,2.1))-.5)*2.;c=mix(c,mix(vec3(.012,.011,.010),vec3(.10,.065,.04),max(step(.84,rf.x),step(.94,rf.y))),hm);gNs*=1.-hm;gR=mix(gR,1.,hm);c*=1.-.45*smoothstep(.68,.715,ho)*(1.-hm);}
  else if(N.y>.35){c=mix(c,vec3(.10,.11,.045)*(.5+gc),smoothstep(.5,.68,ga+.3*(gc-.5))*.7);c*=.72+.3*gc;}
  else if(abs(N.y)<.3&&l!=0){c*=mix(vec3(1.),vec3(.46,.42,.36),smoothstep(.42,.74,gb)*.8);c=mix(c,vec3(.045,.043,.038),smoothstep(.60,.80,ga*.55+gb*.5)*.55);c=mix(c,vec3(.055,.085,.022)*(.5+1.1*gc),IVY(ga-.775,vec2(vF.x+vW.z,vW.y))*.92);}}
 else if(K==40){vec2 q=vF.xy;float b=step(.1,abs(fract(q.x/.13)-.5)*2.-.0);float bar=1.-smoothstep(.15,.21,abs(fract(q.x/.14)-.5)*2.);float rail=step(vF.w-.07,q.y)+step(q.y,.07);float far=smoothstep(25.,60.,dist);if(max(bar,rail)<.5&&(far<.5||h21(floor(gl_FragCoord.xy))> .2))discard;gR=.55;}
 else if(K==41){float r=sin(vF.x*42.);c*=.86+.14*r;gN=Tn*cos(vF.x*42.);gNs=.5*nr;float g=texture2D(uNoise,vec2(vF.x*.13+seed,vF.y*.3)).r;c=mix(c,vec3(.13,.06,.03),smoothstep(.46,.68,g)*.85);gR=.65;gM=.15;}
 else if(K==42){vec2 q=vec2(vF.x/ .75,vF.y/vF.w);float fr=max(step(.92,abs(fract(q.x)-.5)*2.),max(step(.95,q.y),step(q.y,.42)*0.+step(abs(q.y-.42),.02)));float gl=(1.-fr)*step(.42,q.y);vec3 R=reflect(normalize(vW-cameraPosition),N);c=mix(tint,vec3(.035,.045,.05),gl);gR=mix(.8,.12,gl);vec2 ce=vec2(floor(q.x),floor(vW.y/2.8));float hw=h21(ce+seed*91.);float g1=texture2D(uNoise,vec2(vF.x*.35,vW.y*.06)).b;if(hw<.5){c=mix(c,vec3(.008),gl);gR=1.;}else c=mix(c,vec3(.13,.125,.11),gl*.55);c=mix(c,vec3(.16,.075,.035),(1.-gl)*smoothstep(.42,.7,g1)*.8);}
 else if(K==43){vec2 q=vF.xy/vF.zw;float pn=step(.8,abs(fract(q.x*2.)-.5)*2.)+step(.86,abs(fract(q.y*3.)-.5)*2.);c*=1.-.25*clamp(pn,0.,1.);gR=.5;}
 else if(K==44){vec2 q=vF.xy;vec2 g=abs(fract(vec2(q.x+q.y,q.x-q.y)/.11)-.5)*2.;float w=max(g.x,g.y);float fr=step(vF.w-.05,q.y)+step(q.y,.05);float far=smoothstep(12.,40.,dist);if(max(step(.8,w),fr)<.5&&(far<.5||h21(floor(gl_FragCoord.xy))>.3))discard;gR=.6;}
 else if(K==45){c*=.35;gR=.6;}
 else if(K==46){gR=.16;gM=.75;}
 else if(K==47){gR=.12;}
 else if(K==48){vec2 q=abs(fract(vF.xy/1.4)-.5)*2.;c=mix(vec3(.04,.055,.06),tint,step(.9,max(q.x,q.y)));gR=.1;gM=.3;}
 else if(K==49){int T=int(vS.w+.5);float L=vF.z,hh=vF.w,ar=vS.y>1.5?L*.5:0.;vec2 q=vec2(vF.x-L*.5,vF.y);float i1=min(min(q.x+L*.5,L*.5-q.x),min(q.y,hh-q.y));if(ar>0.&&q.y>hh-ar)i1=min(i1,ar-length(vec2(q.x,q.y-hh+ar)));if(i1<0.)discard;
  vec3 V=normalize(cameraPosition-vW);vec3 vt=vec3(dot(V,Tn),V.y,max(dot(V,N),.12));float dp=.05+seed;vec2 r=q-vt.xy/vt.z*dp;float i2=min(min(r.x+L*.5,L*.5-r.x),min(r.y,hh-r.y));if(ar>0.&&r.y>hh-ar)i2=min(i2,ar-length(vec2(r.x,r.y-hh+ar)));
  gNs=0.;float aa=fwidth(vF.x)+fwidth(vF.y)+1e-4;float rh=h21(floor(vW.xz*.7)+floor(vW.y*.4));
  if(i2<0.){c=tint*(r.y<0.?.95:.5+.25*clamp(1.+i2,0.,1.));gR=.9;}
  else if(T==0){c=mix(vec3(.012,.011,.01),vec3(.07,.06,.045),smoothstep(0.,hh,r.y)*step(.5,rh));gR=1.;}
  else if(T==2||T==3||T==6){vec2 g=T==3?abs(fract(r/vec2(.62,.62))-.5)*2.:abs(fract(vec2(r.x*1.15+r.y,r.x*1.15-r.y)/(T==6?1.05:.42))-.5)*2.;float w=T==6?.72:.8;float b=smoothstep(w-aa*1.5,w+aa*1.5,max(g.x,g.y));if(T==6){float hd=abs(r.x)/(L*.46)+max(hh*.62-r.y,0.)/(hh*.42);b*=step(1.,hd);b=max(b,(1.-smoothstep(.0,.05,abs(hd-1.)))*step(r.y,hh*.66));}b=max(b,1.-smoothstep(.06,.09,i2));c=mix(vec3(.02,.026,.03),vec3(.62,.61,.57),b);gR=mix(.1,.8,b);if(rh<.6)c=mix(vec3(.01),c*.6,b);}
  else if(T==4){vec2 g=abs(fract(vec2((r.x/L+.5)*2.,r.y/.9))-.5)*2.;c=vec3(.15,.075,.035)*(1.-.45*step(.78,max(g.x,g.y)));gR=.5;}
  else{float n=max(1.,floor(L/.75));float mu=(.5-abs(fract((r.x/L+.5)*n)-.5))*L/n;float f=min(min(i2,mu*1.5),abs(r.y-hh*.72)*1.3);float fr=1.-smoothstep(.055-aa,.055+aa,f);float cu=step(.5,rh)*step(.55,abs(r.x/L)*2.+.1*sin(r.y*3.));c=mix(mix(vec3(.018,.022,.026),vec3(.3,.28,.24)*(.6+.4*sin(r.x*38.)),cu*.5),T==1?vec3(.17,.085,.04):vec3(.7,.7,.67),fr);gR=mix(.06,.6,fr);c=mix(rh<.62?vec3(.008):mix(c,vec3(.12,.115,.10),.6),c*.55,fr);gR=mix(rh<.62?1.:.35,.7,fr);}}
 else if(K==50||K==52){float bh=K==50?.62:.9,bw=K==50?1.3:1.5;float ro=floor(vF.y/bh);vec2 q=vec2(fract(vF.x/bw+.5*mod(ro,2.)),fract(vF.y/bh));vec2 e=(.5-abs(q-.5))*vec2(bw,bh);float ed=min(e.x,e.y);float id=h21(vec2(floor(vF.x/bw+.5*mod(ro,2.)),ro)+seed*50.);vec2 tq=vF.xy/2.3;vec3 d=texture(uDet,vec3(tq,13.)).rgb*2.;c=tint*mix(vec3(1.),d,nr*.7);c*=.86+.24*id;
  if(K==50){c*=mix(1.,.36+.64*smoothstep(.015,.075,ed),mix(.45,1.,nr));gN=(Tn*sign(q.x-.5)*step(e.x,e.y)+Bn*sign(q.y-.5)*step(e.y,e.x))*(1.-smoothstep(.04,.14,ed));gNs=.8*nr;}else c*=1.-.18*(1.-smoothstep(.0,.03,ed))*nr;
  if(vS.w>.5){float n1=texture2D(uNoise,vec2(vF.x*.045+seed*3.,vF.y*.007)).r,n2=texture2D(uNoise,vec2(vF.x*.2,vF.y*.03+seed)).b;c=mix(c,vec3(.27,.085,.05),.62*smoothstep(.5,.8,n1)*smoothstep(4.,30.,vF.y));c=mix(c,vec3(.05,.042,.036),.55*smoothstep(.52,.85,n2));}gR=.93;}
 else if(K==51){float a=atan(vN0.z,vN0.x)/6.2832*20.,b=asin(clamp(vN0.y,-1.,1.))/1.5708*7.;vec2 g=abs(fract(vec2(a+b,a-b)*.5)-.5)*2.;c*=1.-.6*smoothstep(.84,.95,max(g.x,g.y));gR=.2;gM=.8;}
 else if(K==53){float n=texture2D(uNoise,vec2(vF.x*.06+.2,vF.y*.018)).r,n2=texture2D(uNoise,vec2(vF.x*.2,vF.y*.11)).b,sd=.5+.5*dot(N.xz,vec2(.9,.43));float ru=smoothstep(.5,.78,n+.4*sd-.014*vF.y);vec3 d=texture(uDet,vec3(vF.xy/2.4,14.)).rgb*2.;c=mix(tint*(.88+.2*n2),vec3(.40,.15,.055)*mix(vec3(1.),d,.6*nr),ru);c*=1.-.35*(1.-smoothstep(0.,.05,abs(fract(vF.y/2.6)-.5)*.0+min(fract(vF.y/2.6),1.-fract(vF.y/2.6))))*nr;gR=.75;}
 else if(K<20){
  float len=vF.z,hg=vF.w,fl=max(vS.y,1.);int flg=int(vS.w+.5);bool front=(flg&1)==1,shop=(flg&2)==2,arch=(flg&4)==4;float fh=hg/fl;
  float pitch=K==0?2.7:K==1?2.45:K==2?3.:K==3?3.2:K==4?2.9:K==5?4.6:K==7?2.7:3.6;vec2 ws=K==0?vec2(1.25,1.45):K==1?vec2(1.1,1.95):K==2?vec2(fract(seed*11.3)<.34?2.35:1.6,1.45):K==3?vec2(1.9,1.8):K==4?vec2(1.8,1.9):K==5?vec2(3.2,1.3):K==7?vec2(1.15,1.6):vec2(2.9,2.4);if(K==7&&flg>=8){pitch=3.37;ws=vec2(1.75,1.9);}float sill=K==5?fh-2.1:K==8?.35:K==1||K==4?.95:.85;
  float nb=max(1.,floor((len-.7)/pitch));float bw=len/nb;float fi=floor(vF.y/fh),bi=floor(vF.x/bw);vec2 cell=vec2(bi,fi);vec2 q=vec2((fract(vF.x/bw)-.5)*bw,vF.y-fi*fh);float rh=h21(cell+seed*317.);
  bool gf=fi<.5;bool door=front&&gf&&abs(bi-floor(nb*fract(seed*7.3)))<.5&&K!=5;
  if(shop&&gf&&front){ws=vec2(bw-.7,min(fh-1.,2.6));sill=.35;}
  if(door&&!(shop)){ws=vec2(1.15,2.25);sill=0.;}
  ws.x=min(ws.x,bw-.5);ws.y=min(ws.y,fh-sill-.35);
  bool has=len>1.9&&vF.y>0.&&vF.y<hg&&ws.y>.4&&K!=6&&!(K==5&&rh<.25)&&!(K==0&&rh<.12&&!door);
  float ar=arch&&!gf?ws.x*.5:0.;vec2 w0=vec2(-ws.x*.5,sill),w1=vec2(ws.x*.5,sill+ws.y);float aa=max(fwidth(vF.x),fwidth(vF.y))*.75+1e-4;
  // wall
  float lay=K==2?(seed<.45?7.:8.):K==5?(seed<.4?8.:7.):K==7?13.:K==1?(seed>.93?8.:6.):K==3?6.:(seed>.86?8.:6.);vec2 tq=vF.xy/(lay==8.?1.9:2.6)+seed*3.;vec3 d=texture(uDet,vec3(tq,lay)).rgb*2.;c=tint*mix(vec3(1.),d,nr*(K==7?1.:lay==6.?.75:1.));gN=(Tn*(texture(uNor,vec3(tq,lay)).x*2.-1.)+Bn*(texture(uNor,vec3(tq,lay)).y*2.-1.));gNs=.5*nr;
  float st=texture2D(uNoise,vec2(vF.x*.09+seed*5.,vF.y*.012+seed)).r,st2=texture2D(uNoise,vec2(vF.x*.31,vF.y*.04+seed*9.)).b;float age=K==7?1.:K==2?1.:K==3?.7:K==5?1.:.95;float sev=fract(seed*13.7)*.6;bool bk=K==1&&fract(seed*3.31)<.46,stn=K==1&&!bk&&fract(seed*9.1)<.16;
  
  if(bk){float oc=step(.5,fract(seed*21.));vec3 bc=mix(vec3(.27,.115,.070),vec3(.38,.255,.145),oc);vec3 bd=texture(uDet,vec3(vF.xy/1.9,13.)).rgb*2.;c=bc*mix(vec3(1.),bd,nr*.9);float bn=fract(vF.y/.74);float bs=step(.74,bn)*step(.3,fract(seed*37.));c=mix(c,vec3(.47,.42,.33)*mix(vec3(1.),d,nr*.5),bs*.85);gN=(Tn*(texture(uNor,vec3(vF.xy/1.9,13.)).x*2.-1.)+Bn*(texture(uNor,vec3(vF.xy/1.9,13.)).y*2.-1.));gNs=.7*nr;}
  if(stn){c=vec3(.50,.43,.32)*mix(vec3(1.),texture(uDet,vec3(vF.xy/2.4,9.)).rgb*2.,mix(.5,1.,nr));gNs=.8*nr;}
  float pn=texture2D(uNoise,vF.xy*vec2(.045,.06)+seed*17.).r*.72+texture2D(uNoise,vF.xy*.31+seed*3.).b*.28;
  if(!bk&&!stn&&K!=7&&K!=6){float th=.635-.10*sev-.05*(1.-smoothstep(0.,1.6,vF.y))-(K==3?-.05:0.)+(K==2?.03:0.);float ls=smoothstep(th,th+.012+aa*.12,pn),eg=smoothstep(th-.035,th,pn)*(1.-ls);
   vec3 under=K==2||K==3||K==5?vec3(.27,.25,.22)*texture(uDet,vec3(vF.xy/2.4,8.)).rgb*2.:mix(vec3(.33,.15,.09),vec3(.34,.29,.22),step(.55,fract(seed*7.7)))*texture(uDet,vec3(vF.xy/1.9,13.)).rgb*2.;c=mix(c*(1.-.35*eg),under*.9,ls);}
  c*=1.-age*.42*smoothstep(.48,.85,st)*smoothstep(-.2,1.,vF.y/hg);c*=1.-age*.45*smoothstep(.45,.85,st2);
  c=mix(c,vec3(.05,.048,.042),age*.6*smoothstep(.50,.82,st2*.6+st*.5)*smoothstep(-.1,.9,vF.y/hg));if(K==2||K==5||K==3)c=mix(c,vec3(.24,.10,.045),.5*smoothstep(.62,.8,texture2D(uNoise,vec2(vF.x*.42+seed,vF.y*.022)).r));
  if(K!=0&&K!=6&&nr>.02){float cl=smoothstep(.52,.72,texture2D(uNoise,vF.xy*.035+seed*23.).g+.12*sev);vec2 bq=vF.xy/.42,bcz=floor(bq);float bh=h21(bcz+seed*61.);vec2 bo=fract(bq)-.5-.5*(vec2(bh,fract(bh*57.))-.5);float br=mix(.05,.17,fract(bh*91.));float bdz=length(bo);float on=step(bh,.24*cl)*nr;c=mix(c,c*1.25+.03,on*(1.-smoothstep(br,br*1.9,bdz))*.7);c=mix(c,vec3(.045,.04,.035),on*(1.-smoothstep(br*.55,br*.8,bdz)));}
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
     else if(door&&sev>.45){c=sev>.72?vec3(.012):vec3(.17,.115,.07)*(.65+.5*h11(floor(r.y/.19)+seed*40.))*(1.-.6*step(.86,abs(fract(r.y/.19)-.5)*2.));gR=1.;gNs=0.;}
     else if(door){vec2 pq=abs(fract((r-w0)/vec2(.575,.75))-.5)*2.;vec3 dc=mix(vec3(.13,.07,.035),vec3(.07,.085,.09),step(.5,fract(seed*13.)));c=dc*(1.-.4*step(.8,max(pq.x,pq.y)));gR=.5;gNs=0.;}
     else{float fw=K==5?.05:.065;float nm=K==1?2.:K==5?4.:shop&&gf?2.:rh<.5?2.:3.;float mu=(.5-abs(fract((r.x-w0.x)/ws.x*nm)-.5))*ws.x/nm;float tm=K==1||K==4?abs(r.y-(w0.y+ws.y*.68)):9.;float f=min(min(in2,mu*1.6),tm*1.3);float fr=1.-smoothstep(fw*.7-aa,fw*.7+aa,f);
       vec3 fc=K==3||fract(seed*5.7)>.45?vec3(.7,.7,.68):vec3(.17,.09,.045);
       float cu=h21(cell*3.1+seed*77.);float cur=step(.45,cu)*step(.5,abs((r.x-w0.x)/ws.x-.5)*2.+.25*sin(r.y*3.)*.2);vec3 inn=mix(vec3(.018,.021,.024),vec3(.3,.28,.24)*(.6+.4*sin(r.x*40.)),cur*.55);if(cu>.9)inn=vec3(.3,.29,.26);
       float ws_=h21(cell*2.3+seed*191.)-.14*sev-(shop&&gf?.08:0.)+.13;fc*=.62+.4*st2;
       vec2 wp=(r-w0)/ws;float sh=texture2D(uNoise,r*.55+cell*.37+seed).b+.55*max(abs(wp.x-.5),abs(wp.y-.5));
       if(ws_<.33){inn=mix(vec3(.010,.009,.008),vec3(.10,.11,.105),step(.80,sh));gR=step(.80,sh)>.5?.12:1.;}
       else if(ws_<.45){fr*=step(in2,.03);inn=mix(vec3(.008),vec3(.035,.03,.025),wp.y);gR=1.;}
       else if(ws_<.54){float pl=floor(r.y/.21),ph=h11(pl+cell.x*7.+cell.y*13.+seed*50.);float gap=step(.9,abs(fract(r.y/.21)-.5)*2.);inn=ph<.14?vec3(.012):mix(vec3(.20,.145,.09),vec3(.24,.22,.19),ph)*(.7+.5*texture2D(uNoise,vec2(r.x*.12,r.y*1.7)).r)*(1.-.75*gap);gR=.95;fr*=.0;}
       else if(ws_<.61){inn=mix(vec3(.36,.17,.11),vec3(.33,.31,.28),step(.5,fract(seed*17.)))*texture(uDet,vec3(vF.xy/1.9,13.)).rgb*1.8;fr*=0.;gR=.95;}
       else{inn=mix(inn,vec3(.15,.14,.12),.35+.4*st2);gR=.28;}
       c=mix(inn,fc,fr);gNs=0.;gR=mix(gR,.75,fr);gM=0.;}
   }}
  if(K!=6){float dt=hg-vF.y;float sm=texture2D(uNoise,vec2(vF.x*.05+seed*2.,vF.y*.03)).g;float iv=texture2D(uNoise,vec2(vF.x*.055+seed*31.,seed*7.)).r-.785+.12*sev-.045*max(vF.y-hg*(.25+.6*fract(seed*41.)),0.)+.22*(sm-.5);float hz=texture2D(uNoise,vec2(vF.x*.09+seed*11.,.3)).r-.775-.05*dt+.05*sev;iv=max(iv,hz);
   float im=IVY(iv,vF.xy);float lf=texture2D(uNoise,RT(vF.xy)*.87).b*.6+texture2D(uNoise,vF.yx*1.31).r*.4,l3=texture2D(uNoise,vF.xy*.33).r;vec3 ic=mix(vec3(.028,.05,.012),vec3(.125,.17,.04),smoothstep(.3,.72,lf*.5+l3*.5));{vec2 iq=RT(vF.xy)/.8;vec3 it=texture(uDet,vec3(iq,4.)).rgb;float il=dot(it,vec3(.33));ic*=mix(1.,clamp(il*3.4-.35,.15,2.4),nr);}if(im>.4){c=mix(c*.45,ic,im);gN=(Tn*(lf-.5)+Bn*(l3-.5))*2.;gNs=.9*nr;gR=.85;}}
  if(K==7){float so=smoothstep(.5,.8,texture2D(uNoise,vF.xy*.07+seed*3.).g+.12*(vF.y/hg));c=mix(c,vec3(.03,.028,.025),so*.55);if(flg>=8)c=mix(c,vec3(.30,.09,.05),.5*smoothstep(.5,.85,texture2D(uNoise,vec2(vF.x*.05+.3,vF.y*.008)).r)*smoothstep(8.,30.,vF.y));else c=mix(c,vec3(.07,.12,.03),smoothstep(.6,.72,texture2D(uNoise,vec2(vF.x*.11,vF.y*.05)+seed).b+.18*(1.-vF.y/hg))*.85);}
 }
 diffuseColor.rgb=c;`;
export const build=patch(std({}),{key:'bd',vp:'attribute vec4 aF,aS;attribute vec3 aT;varying vec4 vF;varying vec3 vTi,vN0;flat varying vec4 vS;',v:'vF=aF;vS=vec4(aS.x,aS.y,aS.z/255.,aS.w);vTi=aT;vN0=normal;',fp:'varying vec4 vF;varying vec3 vTi,vN0;flat varying vec4 vS;',f:BF,lamp:'exp(-max(vW.y-texture2D(uLamp,wuv(vW.xz)).g*255.*1.3-3.5,0.)*.16)'});
export const buildD=patch(std({side:THREE.DoubleSide}),{key:'bdd',vp:'attribute vec4 aF,aS;attribute vec3 aT;varying vec4 vF;varying vec3 vTi,vN0;flat varying vec4 vS;',v:'vF=aF;vS=vec4(aS.x,aS.y,aS.z/255.,aS.w);vTi=aT;vN0=normal;',fp:'varying vec4 vF;varying vec3 vTi,vN0;flat varying vec4 vS;',f:BF});
// ---------- small vertex-coloured instanced props (cars, lamps, people)
export const prop=(key,ex={})=>patch(std({vertexColors:true}),{key:'pr'+key,vp:'attribute float aK;varying float vK;varying vec3 vR,vO;'+(ex.vp||''),v:'vK=aK;vR=color;vO=position;'+(ex.v||''),fp:'varying float vK;varying vec3 vR,vO;',f:`int k=int(vK+.5);if(k!=6&&min(vR.r,min(vR.g,vR.b))<.97)diffuseColor.rgb=vR;if(k==1){diffuseColor.rgb=vec3(.095,.115,.12);gR=.06;gM=.7;}else if(k==2){gE=vec3(1.,.8,.5)*uNight*3.;gR=.3;}else if(k==3){float du=texture2D(uNoise,vW.xz*.23+vO.yz*.31).r;float dm=(1.-smoothstep(.15,.75,vO.y))*.45+.10*du;diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.17,.15,.12),dm*(.5+.7*du));gR=.2+.4*dm;gM=.2;}else if(k==7){diffuseColor.rgb*=.75;gR=.08;gM=.35;}else if(k==8){gR=.12;gE=vR*.06;}else if(k==9)gR=.62;else if(k==4){gE=vec3(1.,.05,.02)*uNight*.9;gR=.3;}else if(k==5){gR=.35;gM=.8;}else if(k==6){diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*.75,texture2D(uNoise,vW.xz*.3).r);gR=.9;}else gR=.8;`,...(ex.o||{})});

// ---------- wrecked cars: rust, dust, moss, broken panes; the inside of the shell is visible through the empty windows
export const wreck=(T=0)=>patch(std({vertexColors:true,side:THREE.DoubleSide}),{key:'wreck'+T,vp:'attribute float aK;varying float vK;varying vec3 vR,vO,vI;',v:'vK=aK;vR=color;vO=position;vI=instanceMatrix[3].xyz;',fp:'varying float vK;varying vec3 vR,vO,vI;',f:`int k=int(vK+.5);float id=h21(floor(vI.xz*3.)),id2=h21(floor(vI.zx*5.)+7.);vec3 N=normalize(cross(dFdx(vW),dFdy(vW)));float up=abs(N.y);bool burnt=id<${T?'.09':'.24'};
 vec2 o1=vec2(vO.z*.23+vO.x*.17,vO.y*.31+vO.x*.11)+id*7.;float a=texture2D(uNoise,o1).r,b=texture2D(uNoise,o1*3.1+.4).b,g=texture2D(uNoise,vO.xz*.55+id2*5.).g;
 vec3 rust=mix(vec3(.055,.022,.012),vec3(.185,.072,.030),b*.75+.25*g),c=diffuseColor.rgb;if(min(vR.r,min(vR.g,vR.b))<.97)c=vR;gR=.8;
 if(k==1){float pane=h21(vec2(floor(vO.z*1.15+20.),sign(vO.x)*step(.45,abs(vO.x))+3.)+floor(vI.xz));vec2 hp=vec2(fract(vO.z*1.15+20.)-.5,(vO.y-1.15)*1.6)-.22*(vec2(id,id2)-.5);float hr=length(hp),ha=atan(hp.y,hp.x)*2.07+1.3*sin(hr*9.+id*9.);float web=max(step(.94,abs(fract(ha)-.5)*2.+.02/(hr+.1)-.05),step(.95,abs(fract(hr*7.+.12*sin(ha*6.28))-.5)*2.)*step(hr,.33));if(burnt||pane<.55){float sh=texture2D(uNoise,vO.zy*.7+id).r;if(burnt||sh<.66)discard;}
  c=mix(vec3(.10,.105,.10),vec3(.34,.34,.32),web*step(.72,pane)*.7);gR=.35;gM=.1;}
 else if(k==3){float l=dot(c,vec3(.3,.6,.1));c=mix(vec3(l),c,.62)*.62+.02;c=mix(c,vec3(.20,.175,.14),.35+.25*g);float r=a*.65+b*.35+.10*(1.-smoothstep(.2,.8,vO.y))+.05*up*step(.9,vO.y)+.10*(id2-.5);${T?`vec2 o2=vec2(vO.z*.071+vO.x*.37+id*3.,vO.y*.19+id2*3.),o3=vec2(vO.z*.63+id2*5.,vO.y*.05);float p1=texture2D(uNoise,o2).g*.55+texture2D(uNoise,o2*2.7+.3).r*.3+texture2D(uNoise,o2*9.).b*.15,dr=texture2D(uNoise,o3).b;
  float ed=smoothstep(3.0,3.75,vO.y)*.10+(1.-smoothstep(1.05,1.6,vO.y))*.12;c*=.75+.5*texture2D(uNoise,o3*.7).r;c=mix(c,rust*.9,.75*smoothstep(.50,.72,dr+ed*1.3-.06));c=mix(c,rust,smoothstep(.585,.625,p1+ed+.09*(id2-.5)));c=mix(c,c*.35,.6*smoothstep(.55,.8,texture2D(uNoise,o3*1.9+.5).r));`:`c=mix(c,rust,smoothstep(.47,.57,r));`}if(burnt)c=mix(rust*1.05,vec3(.03,.028,.026),smoothstep(.45,.62,b+.18*(a-.5)));gR=.85;}
 else if(k==5){c=mix(vec3(.16,.15,.14),rust,smoothstep(.35,.6,a));gR=.8;}
 else if(k==2||k==4||k==7||k==8){c=mix(c*.35,vec3(.02),step(.45,id2));gR=.6;}
 else{c=mix(c*.8,vec3(.13,.11,.085),.35);if(burnt)c=mix(c,rust*.7,.5);gR=.95;}
 if(!gl_FrontFacing&&k!=1){c=mix(vec3(.030,.027,.024),rust*.35,b);gR=1.;}
 else{float mo=smoothstep(.52,.66,g*.6+a*.4)*smoothstep(.55,.9,up);if(k!=1||up>.5)c=mix(c,vec3(.07,.095,.028)*(.6+b),mo*(burnt?.35:.75));c=mix(c,vec3(.12,.10,.075),(1.-smoothstep(.12,.5,vO.y+.2*(b-.5)))*.75);}
 diffuseColor.rgb=c;`});
