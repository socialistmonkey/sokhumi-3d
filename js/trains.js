// Abandoned rolling stock: generic Soviet-style shapes without badges, left on the real tracks. Faces -z, y=0 is the rail head.
import * as THREE from '../lib/three.module.js';
import {D,H,X0,Z0,rnd,lerp} from './core.js';
import {buildingAt} from './tiles.js';
import {lay} from './mesh.js';
const W=[255,255,255],BL=[24,23,22],FR=[58,52,46],ST=[70,54,42],SEAT=[84,58,38];
let PBc,LO=0; // LO: light version for the distance
class TB{constructor(){this.b=new PBc()}
 q(P,out,c,k=3){const b=this.b,v=P.map(p=>new THREE.Vector3(...p)),n=v[1].clone().sub(v[0]).cross(v[2].clone().sub(v[0]));if(n.lengthSq()<1e-9)n.copy(v[2]).sub(v[0]).cross(v[3].clone().sub(v[0]));n.normalize();const f=n.x*out[0]+n.y*out[1]+n.z*out[2]<0;if(f)n.negate();const i=b.p.length/3;for(const p of P){b.p.push(...p);b.n.push(n.x,n.y,n.z);b.c.push(c[0]*c[0]/65025,c[1]*c[1]/65025,c[2]*c[2]/65025);b.k.push(k)}f?b.i.push(i,i+2,i+1,i,i+3,i+2):b.i.push(i,i+1,i+2,i,i+2,i+3)}
 box(...a){this.b.box(...a);return this}cyl(...a){this.b.cyl(...a);return this}
 // side wall with window openings [z0,z1]; k 1 = pane, 0 = open doorway
 side(s,x,z0,z1,y0,y1,wy0,wy1,op,c,c2=c){const r=(a,b,l,h,cc,k=3)=>b-a>.01&&this.q([[s*x,l,a],[s*x,l,b],[s*x,h,b],[s*x,h,a]],[s,0,0],cc,k);let z=z0;
  for(const[a,b,k=1]of op){r(z,a,y0,y1,c);if(k){r(a,b,y0,wy0,c);r(a,b,wy0,wy1,W,1);r(a,b,wy1,y1,c)}else r(a,b,wy1+.05,y1,c);z=b}r(z,z1,y0,y1,c);
  if(c2!==c)for(const[a,b,k]of[...op.map((o,i)=>[i?op[i-1][1]:z0,o[0],1]),[op.length?op[op.length-1][1]:z0,z1,1],...op.filter(o=>o[2]!==0)])this.q([[s*(x+.012),y0+.1,a],[s*(x+.012),y0+.1,b],[s*(x+.012),wy0-.12,b],[s*(x+.012),wy0-.12,a]],[s,0,0],c2,3)}
 roof(hw,y,rise,z0,z1,c,ends=1,N=LO?4:8){const p=i=>{const a=Math.PI*(1-i/N);return[Math.cos(a)*hw,y+Math.pow(Math.sin(a),.75)*rise]};for(let i=0;i<N;i++){const a=p(i),b=p(i+1);this.q([[...a,z0],[...b,z0],[...b,z1],[...a,z1]],[(a[0]+b[0])/2,1.2,0],c);if(ends)for(const[z,o]of[[z0,-1],[z1,1]])this.q([[0,y,z],[...a,z],[...b,z],[0,y,z]],[0,0,o],c)}}
 bogie(z,wb=2.4,r=.475){if(LO){this.box(0,.55,z,2.1,.75,wb+.9,BL,9);return}for(const s of[-1,1]){this.box(s*1.0,.62,z,.14,.24,wb+1.1,FR,9).box(s*1.02,.5,z,.2,.3,.7,BL,9);for(const e of[-1,1]){this.cyl(s*.76,r,z+e*wb/2,r,r,.13,ST,5,14,0,Math.PI/2);this.cyl(s*.84,r,z+e*wb/2,.14,.14,.3,FR,9,8,0,Math.PI/2)}}for(const e of[-1,1])this.cyl(0,r,z+e*wb/2,.07,.07,1.5,FR,5,6,0,Math.PI/2);this.box(0,.72,z,2.1,.2,.5,BL,9)}
 ends(L,y=1.05){for(const e of[-1,1])this.box(0,y,e*(L/2+.22),.26,.3,.5,ST,5)}
 geo(){return this.b.geo()}}
function coach(kind){// 0 suburban head car, 1 suburban middle car, 2 long-distance sleeper
 const t=new TB(),L=kind===2?23.6:19.6,hw=kind===2?1.53:1.72,y0=1.05,y1=3.55,z1=L/2,cab=kind===0,z0=cab?-L/2+1.5:-L/2,op=[],c2=kind===2?[70,86,74]:[150,44,36];
 if(kind===2){op.push([z0+.35,z0+1.05,0]);for(let i=0;i<11;i++)op.push([z0+2.1+i*1.8,z0+3.15+i*1.8]);op.push([z1-1.05,z1-.35,0])}
 else{const a=cab?z0+1.3:z0+1.2;op.push([a,a+1.25,0]);const b=z1-2.45,n=8,w=(b-a-1.65)/n;for(let i=0;i<n;i++)op.push([a+1.55+i*w,a+1.55+i*w+w-.42]);op.push([b,b+1.25,0])}
 for(const s of[1,-1]){t.side(s,hw,z0,z1,y0,y1,1.95,2.85,op,W,c2);if(kind===2&&!LO)for(let i=0;i<4;i++)t.box(s*(hw+.012),1.2+i*.19,0,.03,.045,L-2.4,W,3)}
 t.roof(hw,y1,.72,z0,z1,[128,128,122],!cab);t.box(0,y0-.06,0,hw*2-.06,.12,L-.1,BL,9);
 for(const e of cab?[1]:[1,-1]){const z=e*L/2,o=[0,0,e];t.q([[-hw,y0,z],[-.5,y0,z],[-.5,y1,z],[-hw,y1,z]],o,W);t.q([[.5,y0,z],[hw,y0,z],[hw,y1,z],[.5,y1,z]],o,W);t.q([[-.5,3.05,z],[.5,3.05,z],[.5,y1,z],[-.5,y1,z]],o,W);for(const s of[-1,1])t.box(s*.56,2.05,z+e*.14,.1,2.1,.3,BL,9)}
 if(cab){const a=-L/2+1.5,f=-L/2,w=hw*.86;for(const s of[1,-1]){t.q([[s*hw,y0,a],[s*w,y0,f],[s*w,2.15,f],[s*hw,2.15,a]],[s,0,-.2],c2);t.q([[s*hw,2.15,a],[s*w,2.15,f],[s*w*.97,3.1,f+.42],[s*hw,3.1,a]],[s,0,-.2],W,1);t.q([[s*hw,3.1,a],[s*w*.97,3.1,f+.42],[s*w*.9,y1+.2,f+.75],[s*hw,y1,a]],[s,.2,-.2],W);t.q([[s*.06,2.2,f],[s*w,2.2,f],[s*w*.97,3.1,f+.42],[s*.06,3.1,f+.42]],[0,.2,-1],W,1);t.box(s*w*.72,1.55,f-.02,.34,.24,.1,[190,186,170],7);t.box(s*w*.72,1.28,f-.02,.2,.14,.08,[120,20,16],8)}
  t.q([[-w,y0,f],[w,y0,f],[w,2.2,f],[-w,2.2,f]],[0,0,-1],c2);t.q([[-.06,2.2,f],[.06,2.2,f],[.06,3.1,f+.42],[-.06,3.1,f+.42]],[0,0,-1],W);t.q([[-w*.97,3.1,f+.42],[w*.97,3.1,f+.42],[w*.9,y1+.2,f+.75],[-w*.9,y1+.2,f+.75]],[0,.3,-1],W);t.q([[-w*.9,y1+.2,f+.75],[w*.9,y1+.2,f+.75],[hw*.75,y1+.6,a],[-hw*.75,y1+.6,a]],[0,1,-.3],[128,128,122]);for(const s of[1,-1])t.q([[s*w*.9,y1+.2,f+.75],[s*hw,y1,a],[s*hw*.75,y1+.6,a],[s*hw*.75,y1+.6,a]],[s,1,-.2],[128,128,122]);
  t.box(0,y1+.42,f+.95,.5,.34,.5,W,3);t.box(0,.72,f+.1,2.5,.55,.12,[120,34,28],3);t.box(0,2,a+.35,hw*1.9,1.8,.05,[96,86,70],9)}
 if(LO);else if(kind===2){for(let i=0;i<9;i++){t.box(.35,2.3,z0+2+i*2.4,2.1,2.3,.05,[104,78,54],9);t.box(.6,1.55,z0+2.35+i*2.4,1.7,.14,.6,SEAT,9)}}else for(let i=0;i<9;i++)for(const s of[1,-1])t.box(s*.95,1.6,-6+i*1.6,1.15,.85,.12,SEAT,9,0,.12);
 for(const[x,z,l]of[[.85,-1.6,2.6],[-.85,1.2,3.2],[.8,2.3,1.6]])t.box(x,.72,z,.75,.55,l,FR,9);
 if(kind===1){for(const s of[-1,1]){t.box(s*.62,4.42,3,.04,.05,2.4,ST,5,0,.12);t.box(s*.5,4.52,1.1,.04,.05,1.8,ST,5,0,-.2)}t.box(0,4.62,.35,1.7,.05,.22,ST,5)}else for(let i=0;i<4;i++)t.box(0,4.27,-5+i*3.4,.5,.16,.7,[110,108,102],3);
 const bg=L/2-3.4;t.bogie(-bg);t.bogie(bg);t.ends(L,.95);return[t.geo(),L+1,hw,bg]}
function loco(){const t=new TB(),L=13.6,hw=1.56,y0=1.35,y1=3.7;const op=[[-L/2+.9,-L/2+1.6],[-L/2+1.9,-L/2+2.55,0],[-1.6,-.9],[1.2,1.9],[4,4.7]];
 for(const s of[1,-1]){t.side(s,hw,-L/2,L/2,y0,y1,2.45,3.2,op,W,[168,150,70]);for(let i=0;i<4;i++)t.box(s*(hw+.02),2.75,-3.2+i*.42+(i>1?5:0),.04,.75,.3,FR,9);t.box(s*1.42,1.75,-L/2-.62,.04,1,.04,ST,5);t.box(s*1.1,2.15,-L/2-.62,.68,.04,.04,ST,5)}
 for(const e of[-1,1]){const z=e*L/2,o=[0,0,e];t.q([[-hw,y0,z],[hw,y0,z],[hw,2.4,z],[-hw,2.4,z]],o,W);t.q([[-hw,3.25,z],[hw,3.25,z],[hw,y1,z],[-hw,y1,z]],o,W);if(e<0){for(const s of[-1,1]){t.q([[s*.12,2.4,z],[s*1.2,2.4,z],[s*1.2,3.25,z],[s*.12,3.25,z]],o,W,1);t.box(s*1.38,2.82,z,.36,.86,.05,W,3);t.box(s*1.05,1.75,z-.06,.32,.32,.14,[180,176,160],7)}t.box(0,2.82,z,.24,.86,.05,W,3);t.box(0,1.75,z-.03,1.4,.1,.05,[168,150,70],3)}else t.q([[-hw,2.4,z],[hw,2.4,z],[hw,3.25,z],[-hw,3.25,z]],o,W)}
 t.roof(hw,y1,.42,-L/2,L/2,W);t.box(0,y0-.12,0,3,.24,L+1.4,FR,9);t.cyl(0,4.35,-L/2+.55,.24,.24,.5,[70,68,62],9,10,Math.PI/2);t.box(0,4.25,1.2,1.3,.35,5,[120,118,110],3);for(const s of[-1,1])t.box(s*.6,4.62,1.4,.05,.05,2.6,ST,5,0,.16);t.box(0,4.9,2.7,1.8,.06,.25,ST,5);
 t.bogie(-3.3,3);t.bogie(3.3,3);t.ends(L+1.2,.95);for(const s of[-1,1])for(const e of[-1,1])t.box(s*1.05,.72,e*(L/2+.5),.75,.7,.08,[150,40,30],3);return[t.geo(),L+2,hw,3.3]}
function box(open){const t=new TB(),L=13.9,hw=1.5,y0=1.2,y1=3.75;for(const s of[1,-1]){const o=open||s>0;t.side(s,hw,-L/2,L/2,y0,y1,y0,y1-.12,o?[[-1.1,1.1,0]]:[],W);if(o)t.box(s*(hw+.07),2.45,2.3,.06,2.4,2.3,W,3);for(let i=0;i<=10;i++){const z=-L/2+i*L/10;if(!LO&&Math.abs(z)>1.3)t.box(s*(hw+.03),2.47,z,.08,2.5,.09,W,3)}for(const e of[-1,1])t.box(s*(hw+.01),3.2,e*4.9,.05,.4,.7,FR,9)}
 for(const e of[-1,1]){t.q([[-hw,y0,e*L/2],[hw,y0,e*L/2],[hw,y1,e*L/2],[-hw,y1,e*L/2]],[0,0,e],W);for(const x of[-.75,.75])t.box(x,2.47,e*(L/2+.03),.09,2.5,.08,W,3)}
 t.roof(hw+.04,y1,.55,-L/2-.05,L/2+.05,[134,126,116]);t.box(0,y0-.1,0,2.9,.2,L,[66,50,38],9);t.box(.4,1.4,-3,1.2,.35,1.6,[110,86,58],0,.4);t.box(-.5,1.36,3.6,1,.25,1,[96,84,70],0,.9);t.bogie(-4.9,1.85);t.bogie(4.9,1.85);t.ends(L);return[t.geo(),L+1.1,hw,4.9]}
function gondola(){const t=new TB(),L=12.9,hw=1.52,y0=1.2,y1=3.15;for(const s of[1,-1]){t.side(s,hw,-L/2,L/2,y0,y1,y0,y1,[],W);for(let i=0;i<=8;i+=LO?4:1)t.box(s*(hw+.05),2.15,-L/2+i*L/8,.12,1.95,.13,W,3);t.box(s*(hw+.04),y1,0,.14,.12,L+.1,W,3)}for(const e of[-1,1]){t.q([[-hw,y0,e*L/2],[hw,y0,e*L/2],[hw,y1,e*L/2],[-hw,y1,e*L/2]],[0,0,e],W);t.box(0,2.3,e*(L/2+.04),3,.12,.1,W,3);t.box(0,y1,e*(L/2+.03),3.1,.12,.12,W,3)}
 t.box(0,y0-.05,0,3,.2,L,[52,44,36],9);const r=rnd(77);for(let i=0;i<(LO?6:16);i++)t.box((r()-.5)*2.2,1.45+r()*.35,(r()-.5)*11,.5+r()*.9,.3+r()*.4,.6+r()*1.2,[[92,80,64],[70,78,42],[110,96,80]][i%3],0,r()*3,r()*.5-.25,r()*.5-.25);t.bogie(-4.3,1.85);t.bogie(4.3,1.85);t.ends(L);return[t.geo(),L+1.1,hw,4.3]}
function tank(){const t=new TB(),L=11.2;t.cyl(0,2.72,0,1.42,1.42,L-1.1,W,3,LO?10:20,Math.PI/2);for(const e of[-1,1]){t.b.sph(0,2.72,e*(L/2-.55),1.41,W,3,[1,1,.22]);t.box(0,1.5,e*3.9,2.5,.5,.35,FR,9)}t.cyl(0,4.3,0,.62,.62,.5,W,3,12);t.box(0,4.2,0,.9,.05,3.4,ST,5);for(const s of[-1,1]){for(const z of[-.9,.9]){}t.box(s*1.46,2.75,.6,.05,3,.05,ST,5);t.box(s*1.46,2.75,1.05,.05,3,.05,ST,5);for(let i=0;i<(LO?0:8);i++)t.box(s*1.46,1.45+i*.37,.82,.04,.04,.45,ST,5);t.box(s*.9,1.15,0,.2,.26,L+.3,FR,9)}for(const z of LO?[]:[-3,-1,1,3])t.cyl(0,2.72,z,1.445,1.445,.09,FR,5,20,Math.PI/2);t.box(0,1.15,0,2.4,.14,1.4,FR,9);t.bogie(-3.9,1.85);t.bogie(3.9,1.85);t.ends(L+.6);return[t.geo(),L+1.6,1.5,3.9]}
const col=c=>new THREE.Color().setRGB((c[0]/255)**2.2,(c[1]/255)**2.2,(c[2]/255)**2.2);
const CG=[[74,104,78],[62,88,100],[92,108,72],[120,96,60]].map(col),CF=[[112,66,48],[96,74,58],[88,92,88],[124,82,56],[74,86,96]].map(col),CT=[[150,146,134],[64,62,60],[122,112,88]].map(col),CL=[[70,98,72],[58,80,92]].map(col);
const cells=new Map(),key=(i,j)=>i+j*4096;let N=0;
// solid boxes for the rider
export function trainHit(x,z,r=.45){for(const c of cells.get(key(Math.floor(x/16),Math.floor(z/16)))||[]){const dx=x-c[0],dz=z-c[1],f=dx*c[2]+dz*c[3],l=-dx*c[3]+dz*c[2],pf=c[4]+r-Math.abs(f),pl=c[5]+r-Math.abs(l);if(pf>0&&pl>0){const nx=pf<pl?c[2]*Math.sign(f||1):-c[3]*Math.sign(l||1),nz=pf<pl?c[3]*Math.sign(f||1):c[2]*Math.sign(l||1),d=Math.min(pf,pl);return[x+nx*d,z+nz*d,nx,nz]}}return null}
const solid=(x,z,dx,dz,hl,hw)=>{const R=Math.hypot(hl,hw)+1;for(let j=Math.floor((z-R)/16);j<=Math.floor((z+R)/16);j++)for(let i=Math.floor((x-R)/16);i<=Math.floor((x+R)/16);i++){const k=key(i,j);(cells.get(k)||cells.set(k,[]).get(k)).push([x,z,dx,dz,hl,hw])}};
export function initTrains({PB,Pool,mat,plain,pts,st,decks,q}){PBc=PB;const r=rnd(1993),R=D.p.rails.map(pts),mk=()=>[coach(0),coach(1),coach(2),loco(),box(0),box(1),gondola(),tank()],defs=mk();LO=1;const far=mk(),n0=q>1?75:45,P=defs.map((d,i)=>{const a=new Pool(far[i][0],mat,90,q>1?430:280,0,n0),b=new Pool(d[0],mat,16,n0);b.b=a.b;return a});LO=0;
 // streets and paths stay passable at level crossings
 const road=new Set();for(const n of D.nav)for(let i=0;i<n.Q.length-1;i++){const a=n.Q[i],b=n.Q[i+1],l=Math.hypot(b[0]-a[0],b[1]-a[1]);for(let s=0;s<=l;s+=2)road.add(key(Math.round(lerp(a[0],b[0],s/(l||1))/4),Math.round(lerp(a[1],b[1],s/(l||1))/4)))}
 const isRoad=(x,z)=>{const i=Math.round(x/4),j=Math.round(z/4);for(let b=-1;b<2;b++)for(let a=-1;a<2;a++)if(road.has(key(i+a,j+b)))return true;return false};
 const used=new Map();const busy=(x,z,w)=>{const i=Math.floor(x/6),j=Math.floor(z/6);for(let b=-1;b<2;b++)for(let a=-1;a<2;a++)for(const e of used.get(key(i+a,j+b))||[])if((e[0]-x)**2+(e[1]-z)**2<w*w)return true;return false},mark=(x,z)=>{const k=key(Math.floor(x/6),Math.floor(z/6));(used.get(k)||used.set(k,[]).get(k)).push([x,z])};
 const V=THREE.Vector3,up=new V(0,1,0);
 for(let ti=0;ti<R.length;ti++){const Q=R[ti],S=[0];for(let i=1;i<Q.length;i++)S.push(S[i-1]+Math.hypot(Q[i][0]-Q[i-1][0],Q[i][1]-Q[i-1][1]));const len=S[S.length-1];if(len<40)continue;
  const at=s=>{let i=1;while(i<S.length-1&&S[i]<s)i++;const u=(s-S[i-1])/((S[i]-S[i-1])||1);return[lerp(Q[i-1][0],Q[i][0],u),lerp(Q[i-1][1],Q[i][1],u)]};
  const yard=Q[0][0]>-3300&&Q[0][0]<-1000&&Q[0][1]>-300;let s=6+r()*(yard?40:160);
  while(s<len-16){const k=r(),set=[];const g=CG[r()*4|0];
   if(k<.36){set.push([0,g,1]);const n=1+(r()*4|0);for(let i=0;i<n;i++)set.push([1,g,1]);if(r()<.7)set.push([0,g,-1])}
   else if(k<.6){if(r()<.6)set.push([3,CL[r()*2|0],1],[3,CL[r()*2|0],-1]);const n=2+(r()*5|0),c=CG[r()*3|0];for(let i=0;i<n;i++)set.push([2,r()<.8?c:CG[r()*4|0],1])}
   else if(k<.92){if(r()<.3)set.push([3,CL[r()*2|0],1]);const n=3+(r()*7|0),t=r();for(let i=0;i<n;i++){const v=t<.4?7:r()*4|0;const T=v===7?7:4+v;set.push([T,T===7?CT[r()*3|0]:CF[r()*5|0],r()<.5?1:-1])}}
   else set.push([[1,2,4,6,7][r()*5|0],CF[r()*5|0],1]);
   let off=0;for(const[T,c,d]of set){const[,L,hw,bg]=defs[T];const m=s+L/2;s+=L+(r()<.12?1+r()*7:.05);if(s>len-3)break;const a=at(m-bg),b=at(m+bg),x=(a[0]+b[0])/2,z=(a[1]+b[1])/2;let dx=b[0]-a[0],dz=b[1]-a[1];const l=Math.hypot(dx,dz)||1;dx/=l;dz/=l;
    let ok=x>X0+20&&x<X0+9980;const pr=[];for(let e=-L/2+.8;ok&&e<=L/2-.7;e+=2.2){const px=x+dx*e,pz=z+dz*e;if(busy(px,pz,3.5)||isRoad(px,pz)||buildingAt(px,pz)>=0||buildingAt(px-dz*2,pz+dx*2)>=0||buildingAt(px+dz*2,pz-dx*2)>=0)ok=false;pr.push([px,pz])}if(!ok){off=0;continue}
    for(const p of pr)mark(...p);
    // some have jumped the track, some lean
    const der=r()<.07,ya=H(a[0],a[1]),yb=H(b[0],b[1]),yaw=Math.atan2(-dx*d,-dz*d)+(der?(r()-.5)*.09:0),pit=Math.atan2(yb-ya,l)*d,roll=der?(r()-.5)*.24:(r()-.5)*.018;const M=new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(pit,yaw,roll,'YXZ')).setPosition(x,(ya+yb)/2+(der?.12:.29),z);
    const kk=((x-X0)/100|0)+((z-Z0)/100|0)*100,pb=P[T].b;(pb.get(kk)||pb.set(kk,[]).get(kk)).push([M,c]);solid(x,z,dx,dz,L/2-.35,hw+(der?.2:0));N++}
   s+=yard?6+r()*r()*110:60+r()*420}}
 D.trains=N;
 // ---- station platforms between the first tracks, with the skeleton of a canopy
 const U=[.988,-.151],nn=[.151,.988],O=[-1505.5,-275.4],dist=(i,a)=>{for(let k=0;k<R[i].length-1;k++){const[p,e]=[R[i][k],R[i][k+1]].map(v=>[(v[0]-O[0])*U[0]+(v[1]-O[1])*U[1],(v[0]-O[0])*nn[0]+(v[1]-O[1])*nn[1]]);if((p[0]-a)*(e[0]-a)<=0&&p[0]!==e[0])return lerp(p[1],e[1],(a-p[0])/(e[0]-p[0]))}return null},pt=(a,b)=>[O[0]+U[0]*a+nn[0]*b,O[1]+U[1]*a+nn[1]*b];
 const cc=[164,158,146],con=lay(17),rr=rnd(51);const can=[];
 for(const[lo,hi]of[[a=>dist(0,a)-8.6,a=>dist(0,a)-1.75],[a=>dist(0,a)+1.75,a=>dist(11,a)-1.75]])for(let a=-140;a<140;a+=10){const g=[lo(a),hi(a),lo(a+10),hi(a+10)];if(g.some(v=>v===null||isNaN(v)))continue;const A=pt(a,g[0]),B=pt(a+10,g[2]),C=pt(a+10,g[3]),E=pt(a,g[1]),h=Math.max(H(...A),H(...B),H(...C),H(...E),H(...pt(a+5,(g[0]+g[1])/2)))+.62;
  const F=[A,E,C,B];st.poly(F,h,lay(rr()<.7?1:17,9),cc,1);for(let i=0;i<4;i++){const p=F[i],e=F[(i+1)%4];for(const[u,w]of[[p,e],[e,p]])st.wall(u[0],u[1],w[0],w[1],h-1.8,h-1.8,h,h,h,con,[136,128,116],1.8)}
  decks.push({poly:F,y:h,low:1});
  if(a>=-90&&a<90){const mid=(g[0]+g[1])/2;if(rr()<.86)for(const o of[-1.5,1.5]){const p=pt(a+5,mid+o);st.box(p[0],h,p[1],...U,.11,.11,3.5,lay(11),[104,84,68]);solid(p[0],p[1],...U,.12,.12)}{const p=pt(a+5,mid);st.box(p[0],h+3.5,p[1],...nn,2.7,.08,.18,lay(11),[104,84,68])}
   if(rr()<.52){const p=pt(a+10,mid),s=rr()<.25?.5:1;st.box(p[0]+nn[0]*(s-1)*-1.2,h+3.7,p[1]+nn[1]*(s-1)*-1.2,...U,4.95,2.7*s,.09,lay(11),[150,132,110],{bot:1})}
   for(const o of[-2.4,2.4]){const p=pt(a+10,mid+o);if(rr()<.8)st.box(p[0],h+3.6,p[1],...U,5,.05,.1,lay(11),[96,78,62])}
   if(rr()<.4){const p=pt(a+5+rr()*3,mid+rr()-.5);st.box(p[0],h+.42,p[1],...U,1.1,.24,.07,lay(15),[116,88,62],{bot:1});for(const e of[-.8,.8])st.box(p[0]+U[0]*e,h,p[1]+U[1]*e,...U,.05,.2,.42,con,[110,104,96])}}}
 // catenary masts, wires long gone
 {const b=new PB();b.box(0,4,0,.26,8.6,.26,[120,116,106],0);b.box(0,7.2,-1.5,.07,.07,3.1,[84,62,46],5,0,.06);b.box(0,6.7,-1.1,.05,.05,2.3,[84,62,46],5,0,-.34);b.cyl(0,7.3,-2.9,.07,.07,.3,[150,90,60],7,6);const p=new Pool(b.geo(),plain,140,420);
  for(const i of[8,2,9,47,51,28,43,44,54,61,65,67,68,73,74,75,77,78,82,84,87,88]){const Q=R[i];if(!Q)continue;let c=20;for(let k=0;k<Q.length-1;k++){const a=Q[k],e=Q[k+1],l=Math.hypot(e[0]-a[0],e[1]-a[1]);if(l<.1)continue;const ux=(e[0]-a[0])/l,uz=(e[1]-a[1])/l;for(;c<l;c+=52){const x=a[0]+ux*c-uz*3,z=a[1]+uz*c+ux*3;if(r()<.8&&!busy(x,z,2.2)&&!isRoad(x,z)&&buildingAt(x,z)<0){let near=false;for(const o of R)for(let j=0;j<o.length-1&&!near;j++){const A=o[j],B=o[j+1],vx=B[0]-A[0],vz=B[1]-A[1],t=Math.max(0,Math.min(1,((x-A[0])*vx+(z-A[1])*vz)/(vx*vx+vz*vz||1)));if((A[0]+vx*t-x)**2+(A[1]+vz*t-z)**2<4)near=true}if(!near){p.add(x,z,Math.atan2(-uz,ux),null,1,0,0,null,r()<.15?r()*.25:0);solid(x,z,ux,uz,.15,.15)}}}c-=l}}}}
