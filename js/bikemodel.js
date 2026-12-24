// City bicycle and its rider, built in code at real dimensions (metres; y up, -z forward, ground at y=0).
// The bars and front wheel turn together; arms and legs are posed every frame, so hands hold the grips and feet follow the pedals.
import * as THREE from '../lib/three.module.js';
import {prop} from './mats.js';
const V=THREE.Vector3,v=(x,y,z)=>new V(x,y,z),PI=Math.PI,UP=v(0,1,0);
const S=[.58,.59,.6],AL=[.42,.43,.44],K=[.014,.014,.016],RB=[.02,.02,.022],RED=[.5,.045,.03],CR=[.72,.66,.52],TAN=[.24,.1,.045],SK=[.52,.29,.2],SH=[.07,.14,.22],CU=[.05,.1,.16],JN=[.035,.045,.07],SO=[.5,.48,.43],GL=[.03,.032,.036];
// key points
export const R=.34,HUBF=v(0,R,-.70),HUBR=v(0,R,.36),BB=v(0,.285,-.075),HT=v(0,.875,-.475),HB=v(0,.75,-.518),ST=v(0,.80,.095),SAD=v(0,.965,.15),CRANK=.17,PEDX=.115;
const TILT=Math.atan2(HT.z-HB.z,HT.y-HB.y),SHO=[.185,1.385,.185],HIP=[.085,1.01,.13];
let steer,front,rear,crank,ped=[],arm=[],leg=[],shoe=[],rig;const grip=[];
function merge(L){const p=[],n=[],c=[],k=[],ix=[];for(const[g,col,kk]of L){const b=p.length/3,P=g.attributes.position,N=g.attributes.normal;for(let i=0;i<P.count;i++){p.push(P.getX(i),P.getY(i),P.getZ(i));n.push(N.getX(i),N.getY(i),N.getZ(i));c.push(...col);k.push(kk)}if(g.index)for(let i=0;i<g.index.count;i++)ix.push(b+g.index.getX(i));else for(let i=0;i<P.count;i++)ix.push(b+i)}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(n,3));g.setAttribute('color',new THREE.Float32BufferAttribute(c,3));g.setAttribute('aK',new THREE.Float32BufferAttribute(k,1));g.setIndex(ix);return g}
class Kit{constructor(o=v(0,0,0),tilt=0){this.L=[];this.o=o;this.q=new THREE.Quaternion().setFromAxisAngle(v(1,0,0),-tilt)}
 // points are given in bike space and moved into this part's own frame
 w(p){return p.clone().sub(this.o).applyQuaternion(this.q)}
 put(g,c,k=0,local=0){if(!local){g.translate(-this.o.x,-this.o.y,-this.o.z);g.applyQuaternion(this.q)}this.L.push([g,c,k])}
 tube(a,b,r,c,k=5,n=10,r1=r){const d=b.clone().sub(a),g=new THREE.CylinderGeometry(r1,r,d.length(),n);g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(UP,d.normalize()));g.translate((a.x+b.x)/2,(a.y+b.y)/2,(a.z+b.z)/2);this.put(g,c,k)}
 path(P,r,c,k=5,n=8,seg=24){this.put(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(P,false,'centripetal'),seg,r,n),c,k)}
 ball(p,r,c,k=5,sx=1,sy=1,sz=1,rx=0){const g=new THREE.SphereGeometry(r,14,10);g.scale(sx,sy,sz);g.rotateX(rx);g.translate(p.x,p.y,p.z);this.put(g,c,k)}
 box(p,x,y,z,c,k=0,rx=0){const g=new THREE.BoxGeometry(x,y,z);g.rotateX(rx);g.translate(p.x,p.y,p.z);this.put(g,c,k)}
 // band around a wheel hub from angle a0 to a1 (0 = forward, 90 = top), curved across like a mudguard
 guard(h,r,wd,a0,a1,c){const N=26,M=6,g=new THREE.BufferGeometry(),p=[],n=[],ix=[];for(const f of[1,-1])for(let i=0;i<=N;i++){const a=(a0+(a1-a0)*i/N)*PI/180;for(let j=0;j<=M;j++){const t=(j/M*2-1)*1.25,rr=r-.018*(1-Math.cos(t))+(f>0?.0015:0);p.push(h.x+Math.sin(t)*wd,h.y+Math.sin(a)*rr,h.z-Math.cos(a)*rr);n.push(Math.sin(t)*f*.8,Math.sin(a)*Math.cos(t)*f,-Math.cos(a)*Math.cos(t)*f)}}const q=(N+1)*(M+1);for(let f=0;f<2;f++)for(let i=0;i<N;i++)for(let j=0;j<M;j++){const a=f*q+i*(M+1)+j,b=a+1,d=a+M+1,e=d+1;f?ix.push(a,d,b,b,d,e):ix.push(a,b,d,b,e,d)}g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(n,3));g.setIndex(ix);this.put(g,c,9)}
 mesh(m){const M=new THREE.Mesh(merge(this.L),m);M.castShadow=true;M.receiveShadow=true;return M}}
function wheelMesh(m,back){const k=new Kit(),tor=(r,t,c,q,n,s)=>{const g=new THREE.TorusGeometry(r,t,n,s);g.rotateY(PI/2);k.put(g,c,q)};tor(R-.019,.019,RB,0,10,56);tor(R-.021,.0165,CR,0,6,56);
 const rim=new THREE.CylinderGeometry(R-.036,R-.036,.024,48,1,true);rim.rotateZ(PI/2);k.put(rim,S,5);tor(R-.043,.0095,S,5,6,48);
 const hw=back?.05:.036;k.tube(v(-hw,0,0),v(hw,0,0),.013,S,5,12);for(const s of[-1,1])k.tube(v(s*(hw-.006),0,0),v(s*(hw-.002),0,0),.027,S,5,16);
 for(let i=0;i<32;i++){const a=i/32*2*PI,s=i%2?1:-1,b=a+(i%4<2?1:-1)*1.15;k.tube(v(s*(hw-.004),Math.cos(b)*.024,Math.sin(b)*.024),v(s*.003,Math.cos(a)*(R-.045),Math.sin(a)*(R-.045)),.0011,S,5,3)}
 k.tube(v(0,R-.05,0),v(0,R-.085,0),.003,K,0,6);for(const a of[1.4,1.4+PI])k.box(v(0,Math.cos(a)*.2,Math.sin(a)*.2),.012,.035,.075,[.9,.32,.03],8,-a+PI/2);
 if(back)k.tube(v(.052,0,0),v(.062,0,0),.036,AL,5,18);return k.mesh(m)}
// limb between two joints: smooth profile along +y, unit placed by pose()
function limb(m,L,pr,c,k=6,extra){const P=pr.map(([r,t])=>new THREE.Vector2(r,t*L)),K0=new Kit();K0.put(new THREE.LatheGeometry(new THREE.SplineCurve(P).getPoints(12).map(p=>new THREE.Vector2(Math.max(.0005,p.x),p.y)),16),c,k);if(extra)extra(K0,L);const M=K0.mesh(m);M.userData.L=L;return M}
const q0=new THREE.Quaternion(),d0=v(0,0,0),e1=v(0,0,0),e2=v(0,0,0),e3=v(0,0,0),B=new THREE.Matrix4();
// put a limb from a to b, with its front (-z) turned towards the pole direction
function lay(M,a,b,pole){d0.copy(b).sub(a).normalize();e3.copy(pole).addScaledVector(d0,-pole.dot(d0)).normalize().negate();e1.crossVectors(d0,e3);B.makeBasis(e1,d0,e3);M.quaternion.setFromRotationMatrix(B);M.position.copy(a)}
function joint(a,b,l0,l1,pole,out){d0.copy(b).sub(a);const D=Math.min(d0.length(),(l0+l1)*.9995);d0.normalize();const x=(l0*l0-l1*l1+D*D)/(2*D),h=Math.sqrt(Math.max(0,l0*l0-x*x));e2.copy(pole).addScaledVector(d0,-pole.dot(d0)).normalize();return out.copy(a).addScaledVector(d0,x).addScaledVector(e2,h)}
export function buildBike(group){rig=group;const m=prop('b');
 // ---- frame
 const f=new Kit();{const p=(a,b,t)=>a.clone().lerp(b,t);f.tube(HB,HT,.0195,RED,7,16);f.tube(p(HB,HT,-.08),p(HB,HT,.03),.0235,S,5,16);f.tube(p(HB,HT,.95),p(HB,HT,1.06),.0235,S,5,16);const seat=BB.clone().lerp(ST,1);f.tube(BB,seat,.0155,RED,7,14);f.tube(p(HB,HT,.78),p(BB,ST,.93),.0145,RED,7,14);f.tube(p(HB,HT,.2),BB,.0175,RED,7,14);f.tube(v(-.038,BB.y,BB.z),v(.038,BB.y,BB.z),.023,RED,7,16);
  for(const s of[-1,1]){const dr=v(s*.063,HUBR.y,HUBR.z);f.path([v(s*.022,BB.y,BB.z+.01),v(s*.03,BB.y+.01,BB.z+.09),v(s*.052,HUBR.y-.02,HUBR.z-.17),dr],.0095,RED,7,8,14);f.path([v(s*.012,ST.y-.035,ST.z-.004),v(s*.034,.72,.165),v(s*.058,.46,.3),dr],.0078,RED,7,8,14);f.tube(v(s*.056,HUBR.y,HUBR.z),v(s*.074,HUBR.y,HUBR.z),.0095,S,5,8)}
  f.tube(ST.clone().lerp(BB,.045),ST.clone().lerp(BB,-.025),.0195,S,5,14);f.tube(ST,v(0,.925,ST.z+.041),.0128,S,5,14);
  // cream pinstripes, saddle on rails
  for(const t of[.16,.84])f.tube(p(p(HB,HT,.2),BB,t),p(p(HB,HT,.2),BB,t+.012),.0181,CR,7,14);
  f.path([v(-.02,.925,.02),v(-.022,.935,.07),v(-.045,.94,.2),v(-.04,.96,.235)],.0035,S,5,6,10);f.path([v(.02,.925,.02),v(.022,.935,.07),v(.045,.94,.2),v(.04,.96,.235)],.0035,S,5,6,10);
  {const N=14,M=10,g=new THREE.BufferGeometry(),P=[],I=[];for(let i=0;i<=N;i++){const t=i/N,z=-.0+t*.265,w=.024+.062*Math.pow(Math.max(0,(t-.32)/.68),1.35)*(t>.93?1-(t-.93)*4:1)+.004*Math.sin(t*PI),y=.955+.016*t*t+(t<.08?-.02*(1-t/.08):0);for(let j=0;j<=M;j++){const a=(j/M*2-1)*1.75;P.push(Math.sin(a)*w/Math.sin(PI/2),y+.026*Math.cos(a)-(Math.abs(a)>1.2?.012:0),z)}}for(let i=0;i<N;i++)for(let j=0;j<M;j++){const a=i*(M+1)+j,b=a+1,c=a+M+1;I.push(a,c,b,b,c,c+1)}g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setIndex(I);g.computeVertexNormals();f.put(g,TAN,9);f.ball(v(0,.957,.258),.05,TAN,9,1.5,.42,.32)}
  // guards, rack, lamp, chain, bottle, stand
  f.guard(HUBR,R+.022,.028,18,196,RED);for(const s of[-1,1]){f.tube(v(s*.066,HUBR.y,HUBR.z),v(s*.026,HUBR.y+.12,HUBR.z+.335),.0022,S,5,5);f.tube(v(s*.066,HUBR.y+.01,HUBR.z),v(s*.055,.735,.33),.0045,K,0,6);f.path([v(s*.05,.735,.15),v(s*.058,.735,.2),v(s*.058,.735,.47),v(s*.03,.735,.52)],.005,K,0,6,14)}for(const z of[.2,.28,.36,.44,.51])f.tube(v(-.056,.735,z),v(.056,.735,z),.004,K,0,6);for(const x of[-.02,.02])f.tube(v(x,.737,.2),v(x,.737,.51),.0035,K,0,6);f.tube(v(-.05,.735,.15),v(.05,.735,.15),.004,K,0,6);
  f.box(v(0,.715,.53),.075,.034,.02,[.5,.02,.02],4);
  {const cr=.09,rr=.034,x=.058;for(const q of[1,-1])f.tube(v(x,BB.y+cr*q,BB.z),v(x,HUBR.y+rr*q,HUBR.z),.0038,[.1,.1,.105],5,5);for(const[c,r,a,b]of[[BB,cr,PI/2,PI*1.5],[HUBR,rr,-PI/2,PI/2]]){const P=[];for(let i=0;i<=8;i++){const t=a+(b-a)*i/8;P.push(v(x,c.y+Math.sin(t)*r,c.z+Math.cos(t)*r))}f.path(P,.0038,[.1,.1,.105],5,5,16)}}
  {const a=p(HB,BB,.42),b=p(HB,BB,.74),n=v(0,.8,.6).multiplyScalar(.056);f.tube(a.clone().add(n),b.clone().add(n),.034,[.62,.66,.68],0,18);f.tube(a.clone().add(n).lerp(b.clone().add(n),-.02),a.clone().add(n).lerp(b.clone().add(n),-.2),.02,K,0,14);f.tube(p(a,b,.45).add(n),p(a,b,.52).add(n),.0355,K,0,18);f.tube(b.clone(),b.clone().add(n.clone().multiplyScalar(1.4)),.012,K,0,8)}
  f.tube(v(-.045,BB.y-.02,BB.z+.06),v(-.075,.2,.215),.008,K,0,8);
  f.path([v(.012,.9,-.545),v(.02,.8,-.49),v(.02,.7,-.4),v(.017,.52,-.24)],.0025,K,0,5,14)}
 rig.add(f.mesh(m));
 // ---- steering assembly, turning about the head tube
 const base=new THREE.Group();base.position.copy(HT);base.rotation.x=TILT;rig.add(base);steer=new THREE.Group();base.add(steer);const k=new Kit(HT,TILT);
 {const C=v(0,1.1,-.52);k.tube(HT.clone().add(v(0,.01,.003)),v(0,1.085,-.405),.0112,S,5,14);k.tube(v(0,1.08,-.406),C,.0125,S,5,14);k.ball(v(0,1.083,-.404),.0165,S,5,1,.9,1);k.tube(v(-.022,C.y,C.z),v(.022,C.y,C.z),.0195,S,5,16);
  const H1=[v(0,1.1,-.52),v(.06,1.103,-.523),v(.13,1.135,-.522),v(.2,1.158,-.5),v(.255,1.16,-.445),v(.285,1.153,-.37),v(.303,1.147,-.295)];k.path([...H1.slice(1).reverse().map(p=>v(-p.x,p.y,p.z)),...H1],.0112,S,5,12,72);
  for(const s of[-1,1]){const a=v(s*.272,1.157,-.408),b=v(s*.304,1.1465,-.29);k.tube(a,b,.0165,[.05,.022,.012],0,16);k.ball(b,.0172,[.05,.022,.012],0,1,1,.6);k.tube(a,a.clone().lerp(b,-.05),.0178,S,5,16);grip[s<0?0:1]=[a.clone().lerp(b,.52),b.clone().sub(a).normalize()];
   // brake lever with clamp and cable
   k.tube(v(s*.247,1.16,-.462),v(s*.258,1.16,-.44),.0165,K,0,14);k.path([v(s*.25,1.152,-.465),v(s*.288,1.143,-.47),v(s*.318,1.128,-.42),v(s*.336,1.118,-.335)],.0048,S,5,8,14);k.path([v(s*.25,1.152,-.468),v(s*.19,1.15,-.575),v(s*.07,1.08,-.6),v(s*.018,.94,-.56),v(s*.012,.86,-.55)],.0026,K,0,6,22)}
  // bell and headlamp
  const bell=new THREE.SphereGeometry(.026,18,9,0,PI*2,0,PI/2);bell.translate(-.105,1.142,-.522);k.put(bell,S,5);k.tube(v(-.105,1.13,-.522),v(-.105,1.143,-.522),.0275,S,5,18);k.path([v(-.08,1.14,-.51),v(-.07,1.146,-.49),v(-.075,1.147,-.475)],.003,K,0,6,6);
  k.tube(v(0,.99,-.5),v(0,.985,-.585),.03,S,5,18,.04);k.ball(v(0,.991,-.5),.03,S,5,1,1,.5);k.tube(v(0,.985,-.585),v(0,.9848,-.589),.037,[.9,.88,.8],2,18);k.tube(v(0,.985,-.52),v(0,.9,-.49),.006,K,0,8);
  // fork, front guard
  k.tube(HB.clone().lerp(HT,-.08),HB.clone().lerp(HT,-.28),.017,S,5,14);k.ball(v(0,.722,-.528),.024,RED,7,1.9,.75,.9);for(const s of[-1,1]){k.path([v(s*.036,.728,-.526),v(s*.045,.6,-.57),v(s*.05,.45,-.622),v(s*.05,HUBF.y,HUBF.z)],.0125,RED,7,10,16);k.tube(v(s*.043,R,HUBF.z),v(s*.062,R,HUBF.z),.009,S,5,8);k.tube(v(s*.054,R,HUBF.z),v(s*.026,R-.115,HUBF.z+.335),.0022,S,5,5)}k.guard(HUBF,R+.022,.028,62,202,RED);
  k.path([v(-.03,.71,-.56),v(-.04,.672,-.555),v(-.03,.655,-.553)],.007,S,5,6,6);k.path([v(.03,.71,-.56),v(.04,.672,-.555),v(.03,.655,-.553)],.007,S,5,6,6)}
 // hands closed round the grips
 for(const s of[-1,1]){const[g,ax]=grip[s<0?0:1],X=ax.clone().multiplyScalar(1),Y=v(0,1,0).addScaledVector(X,-X.y).normalize(),Z=v(0,0,0).crossVectors(X,Y),T=new THREE.Matrix4().makeBasis(X,Y,Z).setPosition(g),h=(G,c,q)=>{G.applyMatrix4(T);k.put(G,c,q)},o=s; // X along the grip to the rider, Y up, Z sideways
  const F=-o*1; // fingers go over the outer side
  for(let i=0;i<4;i++){const r=.0235,th=[.0088,.0096,.0096,.009][3-i],P=[];for(let j=0;j<=7;j++){const a=(100-j*33)*PI/180;P.push(v(-.036+i*.0205,Math.sin(a)*r*(j<2?1.12:1),F*-Math.cos(a)*r*(j<3?1.1:1)))}h(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(P),14,th,8),SK,0);const tip=new THREE.SphereGeometry(th,8,6);tip.translate(P[7].x,P[7].y,P[7].z);h(tip,SK,0);const kn=new THREE.SphereGeometry(th*1.18,8,6);kn.translate(P[1].x,P[1].y,P[1].z);h(kn,GL,6)}
  const pm=new THREE.SphereGeometry(1,16,12);pm.scale(.047,.0195,.036);pm.rotateX(F*-.35);pm.translate(.002,.0265,F*.013);h(pm,GL,6);const cu=new THREE.SphereGeometry(1,14,10);cu.scale(.034,.022,.027);cu.translate(.036,.027,F*.02);h(cu,GL,6);
  h(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([v(-.002,.02,F*.032),v(-.03,.006,F*.034),v(-.048,-.014,F*.022),v(-.05,-.024,F*.002)]),10,.0098,8),SK,0);const tt=new THREE.SphereGeometry(.0098,8,6);tt.translate(-.05,-.024,F*.002);h(tt,SK,0);
  const wr=v(.062,.034,F*.024).applyMatrix4(T);grip[s<0?0:1]=k.w(wr)}
 steer.add(k.mesh(m));front=wheelMesh(m,0);front.position.copy(k.w(HUBF));front.quaternion.identity();steer.add(front);rear=wheelMesh(m,1);rear.position.copy(HUBR);rig.add(rear);
 // ---- cranks and pedals
 {const c=new Kit(),x=.058;const ring=new THREE.TorusGeometry(.086,.0045,6,44);ring.rotateY(PI/2);ring.translate(x,0,0);c.put(ring,S,5);const r2=new THREE.TorusGeometry(.066,.0035,5,36);r2.rotateY(PI/2);r2.translate(x,0,0);c.put(r2,S,5);for(let i=0;i<5;i++){const a=i/5*2*PI;c.tube(v(x,0,0),v(x,Math.cos(a)*.085,Math.sin(a)*.085),.0065,S,5,6)}for(let i=0;i<40;i++){const a=i/40*2*PI,g=new THREE.BoxGeometry(.003,.007,.006);g.rotateX(a);g.translate(x,Math.cos(a)*.092,Math.sin(a)*.092);c.put(g,S,5)}
  c.tube(v(-.075,0,0),v(.075,0,0),.011,S,5,12);for(const s of[-1,1]){c.tube(v(s*.072,0,0),v(s*.078,0,s*CRANK),.0125,AL,5,10,.0095);c.ball(v(s*.072,0,0),.016,AL,5,.7,1,1);c.tube(v(s*.074,0,s*CRANK),v(s*.16,0,s*CRANK),.0045,S,5,8)}crank=c.mesh(m);crank.position.copy(BB);rig.add(crank);
  for(const s of[-1,1]){const p=new Kit();for(const z of[-.04,.04]){p.box(v(0,0,z),.085,.018,.009,K,0);p.box(v(0,0,z*1.13),.04,.011,.002,[.95,.4,.03],8)}for(const xx of[-.04,.04])p.box(v(xx,0,0),.007,.014,.08,AL,5);p.tube(v(-.04,0,0),v(.04,0,0),.009,K,0,10);const M=p.mesh(m);ped.push(M);rig.add(M)}}
 // ---- rider: jacket, jeans, shoes. No head is drawn, only its shadow
 {const t=new Kit(),g=new THREE.BufferGeometry(),P=[],I=[],Q=[[.985,.13,.02,.02],[.99,.13,.12,.09],[1.015,.135,.158,.12],[1.06,.145,.152,.112],[1.16,.17,.16,.112],[1.27,.19,.178,.112],[1.35,.198,.182,.1],[1.405,.2,.15,.078],[1.435,.198,.085,.058],[1.455,.194,.055,.052]],N=24;for(const[y,z,a,b]of Q)for(let i=0;i<=N;i++){const q=i/N*2*PI,c=Math.cos(q),s=Math.sin(q);P.push(Math.sign(c)*Math.pow(Math.abs(c),.85)*a,y,z+Math.sign(s)*Math.pow(Math.abs(s),.85)*b)}for(let j=0;j<Q.length-1;j++)for(let i=0;i<N;i++){const a=j*(N+1)+i,b=a+N+1;I.push(a,b,a+1,a+1,b,b+1)}g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setIndex(I);g.computeVertexNormals();t.put(g,SH,6);
  const co=new THREE.TorusGeometry(.056,.011,8,22);co.rotateX(PI/2);co.translate(0,1.455,.194);t.put(co,CU,6);const nk=new THREE.CylinderGeometry(.05,.05,.03,14);nk.translate(0,1.455,.194);t.put(nk,[.03,.05,.08],6);t.tube(v(0,1.0,.012),v(0,1.17,.053),.002,S,5,6);t.tube(v(0,1.17,.053),v(0,1.39,.102),.002,S,5,6);t.ball(v(0,1.02,.142),.158,JN,6,1.06,.42,.92);const M=t.mesh(m);rig.add(M)}
 for(const s of[-1,1]){const u=limb(m,.3,[[.03,-.16],[.06,-.08],[.066,.08],[.056,.5],[.051,.9],[.04,1.06],[.001,1.12]],SH),w=limb(m,.265,[[.001,-.17],[.036,-.13],[.05,0],[.047,.3],[.038,.75],[.0355,.86]],SH,6,(q,L)=>{const c=new THREE.CylinderGeometry(.0375,.0385,.034,18);c.translate(0,L*.86,0);q.put(c,CU,6);const h=new THREE.LatheGeometry([[.0345,.8],[.029,.93],[.027,1.06],[.02,1.14]].map(([r,t])=>new THREE.Vector2(r,t*L)),14);q.put(h,SK,0)});
  arm.push([u,w]);const th=limb(m,.455,[[.05,-.13],[.084,-.04],[.088,.14],[.076,.5],[.062,.9],[.052,1.06],[.001,1.13]],JN),sh=limb(m,.44,[[.001,-.12],[.045,-.08],[.057,.02],[.06,.25],[.05,.6],[.046,.9],[.0445,.955]],JN,6,(q,L)=>{const c=new THREE.CylinderGeometry(.0465,.0475,.03,18);c.translate(0,L*.94,0);q.put(c,[.06,.075,.11],6);const a=new THREE.CylinderGeometry(.034,.036,.09,14);a.translate(0,L*1.0,0);q.put(a,[.7,.69,.66],6)});leg.push([th,sh]);
  // shoe: origin at the ankle, sole .085 below, toe forward
  const o=new Kit(),st=(rows,c,q)=>{const P=[],I=[],N=16;for(const[z,w,y0,y1]of rows)for(let i=0;i<=N;i++){const a=i/N*2*PI,cc=Math.cos(a),ss=Math.sin(a);P.push(Math.sign(cc)*Math.pow(Math.abs(cc),.6)*w,(y0+y1)/2+Math.sign(ss)*Math.pow(Math.abs(ss),.6)*(y1-y0)/2,z)}for(let j=0;j<rows.length-1;j++)for(let i=0;i<N;i++){const a=j*(N+1)+i,b=a+N+1;I.push(a,a+1,b,b,a+1,b+1)}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setIndex(I);g.computeVertexNormals();o.put(g,c,q)};
  st([[.082,.004,-.03,-.02],[.078,.026,-.075,.012],[.05,.037,-.075,.03],[0,.039,-.075,.034],[-.05,.042,-.075,.006],[-.1,.047,-.075,-.022],[-.15,.045,-.075,-.034],[-.18,.032,-.074,-.046],[-.192,.004,-.065,-.055]],[.12,.05,.028],9);st([[.088,.004,-.088,-.072],[.084,.03,-.09,-.07],[.04,.039,-.09,-.07],[-.04,.042,-.09,-.07],[-.11,.05,-.09,-.07],[-.16,.045,-.09,-.07],[-.195,.026,-.089,-.068],[-.2,.004,-.084,-.074]],SO,0);for(let i=0;i<4;i++)o.tube(v(-.022,.018-i*.0095,-.028-i*.019),v(.022,.018-i*.0095,-.028-i*.019),.0028,SO,0,5);const F=o.mesh(m);shoe.push(F);rig.add(u,w,th,sh,F)}
 const hd=new THREE.Mesh(new THREE.SphereGeometry(.105,12,10),new THREE.MeshBasicMaterial({colorWrite:false,depthWrite:false}));hd.scale.set(.85,1.2,1);hd.position.set(0,1.62,.13);hd.castShadow=true;hd.frustumCulled=false;rig.add(hd);
 rig.traverse(o=>{if(o.isMesh)o.frustumCulled=false})}
const A=v(0,0,0),W=v(0,0,0),J=v(0,0,0),PO=v(0,0,0),AN=v(0,0,0);let foot=1;
// st: steering angle, roll: wheel turn since last frame, ck: crank angle, idle: 1 when stopped with one foot down
export function poseBike(st,roll,ck,idle,groundL,dt){steer.rotation.y=st;front.rotation.x-=roll;rear.rotation.x-=roll;
 foot+=((idle?1:0)-foot)*(1-Math.exp(-dt*7));crank.rotation.x=-ck;steer.updateMatrix();steer.parent.updateMatrix();
 for(let i=0;i<2;i++){const s=i?1:-1;
  W.copy(grip[i]).applyMatrix4(steer.matrix).applyMatrix4(steer.parent.matrix);A.set(SHO[0]*s,SHO[1],SHO[2]);PO.set(s*.75,-1,.35);joint(A,W,.3,.275,PO,J);PO.set(s*.3,1,-.3);lay(arm[i][0],A,J,PO);lay(arm[i][1],J,W,PO);
  // pedal: right crank arm points +z at angle 0
  const py=BB.y+Math.sin(ck)*CRANK*s,pz=BB.z+Math.cos(ck)*CRANK*s;ped[i].position.set(s*PEDX,py,pz);const tip=.14+.2*Math.cos(ck+(s<0?PI:0)-1.2);AN.set(s*.112,py+.1+.012*tip,pz+.085);let toe=tip*.7;
  if(!i&&foot>.002){const k=foot*foot*(3-2*foot);AN.x+=(-.235-AN.x)*k;AN.y+=(groundL+.09-AN.y)*k+Math.sin(k*PI)*.05;AN.z+=(-.03-AN.z)*k;toe*=1-k}
  ped[i].rotation.x=-tip*.7;A.set(HIP[0]*s,HIP[1],HIP[2]);PO.set(s*.12,.25,-1);joint(A,AN,.455,.45,PO,J);PO.set(0,0,-1);lay(leg[i][0],A,J,PO);lay(leg[i][1],J,AN,PO);shoe[i].position.copy(AN);shoe[i].rotation.set(-toe,-s*.07,0)}}
