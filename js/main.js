import * as THREE from '../lib/three.module.js';
import {D,H,load,ll,unll,X0,X1,Z0,Z1,clamp,lerp,sstep} from './core.js';
import {U} from './mats.js';
import * as env from './env.js';
import * as tiles from './tiles.js';
import * as trees from './trees.js';
import * as props from './props.js';
import {initBike,bike,stepBike,look,keys,teleport,setFly} from './bike.js';
import {initUI,updateUI,msg} from './ui.js';
import {put} from './i18n.js';
import {initNotes,updateNotes} from './history.js';import {initSmoke,setMemorial,updateMemorial,mem} from './memorial.js';import {EN} from './en.js';
import {initAudio,updateAudio} from './audio.js';
import {initLandmarks,updateLandmarks,PLACES,TRI} from './landmarks.js';
const $=i=>document.getElementById(i),url=new URLSearchParams(location.search),mobile=matchMedia('(pointer:coarse)').matches;
export const Q={q:url.has('q')?+url.get('q'):mobile?0:2,R:0};Q.R=[260,400,480][Q.q];
const ren=new THREE.WebGLRenderer({canvas:$('c'),antialias:true,powerPreference:'high-performance',reversedDepthBuffer:!mobile});ren.shadowMap.enabled=Q.q>0;ren.shadowMap.type=THREE.PCFShadowMap;ren.toneMapping=THREE.ACESFilmicToneMapping;let pr=Math.min(devicePixelRatio,mobile?1.4:1.5);ren.setPixelRatio(pr);ren.info.autoReset=false;
const scene=new THREE.Scene(),cam=new THREE.PerspectiveCamera(68,1,.12,60000);
const size=()=>{ren.setSize(innerWidth,innerHeight,false);cam.aspect=innerWidth/innerHeight;cam.fov=innerWidth<innerHeight?78:66;cam.updateProjectionMatrix()};addEventListener('resize',size);size();
const img=u=>new Promise((r,j)=>{const i=new Image();i.onload=()=>r(i);i.onerror=()=>j(Error(u));i.src=u});
async function arr(u){const i=await img(u),n=i.height/i.width,s=i.width,c=document.createElement('canvas');c.width=s;c.height=i.height;const g=c.getContext('2d',{willReadFrequently:true});g.drawImage(i,0,0);const d=new Uint8Array(g.getImageData(0,0,s,i.height).data.buffer);const t=new THREE.DataArrayTexture(d,s,s,n);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.generateMipmaps=true;t.minFilter=THREE.LinearMipmapLinearFilter;t.magFilter=THREE.LinearFilter;t.anisotropy=mobile?2:8;t.needsUpdate=true;return t}
export const T={hr:+(url.get('t')||10.2),cl:+(url.get('cl')||.8)};export const applyTime=()=>env.setTime(T.hr,ren,scene,T.cl);
let mode='intro';export const play=(fly)=>{mode='play';applyTime();$('start').classList.add('off');document.body.classList.remove('intro');$('hud').hidden=false;setFly(fly);initAudio();$('c').focus()};
// the memorial mode keeps its own light and gives the old one back
let kept=null;export function memorial(v){if(v===mem)return;const go=()=>{if(v){kept=[T.hr,T.cl];T.hr=16.7;T.cl=.75;if(mode==='intro')play(false);setFly(false);teleport(...ll(41.0197,43.0031),-14)}else if(kept){[T.hr,T.cl]=kept;kept=null}setMemorial(v);applyTime();$('veil').classList.remove('s')};$('veil').classList.add('s');setTimeout(go,900)}
export const goTo=(x,z,h,label)=>{teleport(x,z,h);tiles.updateTiles(bike.x,bike.z,Q.R,true);if(label)msg(label)};
// opening view: a slow drift past the burnt-out Government House
function introCam(){const p=ll(41.0191,43.0033),q=ll(41.0189,43.0046),s=Math.sin(U.uT.value*.02)*12,dx=q[0]-p[0],dz=q[1]-p[1],l=Math.hypot(dx,dz),x=p[0]-dz/l*s,z=p[1]+dx/l*s;cam.position.set(x,H(x,z)+2.2,z);cam.lookAt(q[0],H(q[0],q[1])+25,q[1])}
async function boot(){
 const pg=p=>{$('ld').firstChild.style.width=(p*92)+'%';put($('lt'),'იტვირთება '+Math.round(p*100)+'%')};
 const [,gi,mi,det,nor]=await Promise.all([load(pg),img('data/ground.webp'),img('data/mask.png'),arr('data/detail.jpg'),arr('data/normal.jpg')]);
 put($('lt'),'ქალაქი შენდება');await new Promise(r=>setTimeout(r));
 const tx=(i,a=1)=>{const t=new THREE.Texture(i);t.flipY=false;t.generateMipmaps=true;t.minFilter=THREE.LinearMipmapLinearFilter;t.anisotropy=a;t.needsUpdate=true;return t};
 U.uGround.value=tx(gi,8);U.uMask.value=tx(mi);U.uDet.value=det;U.uNor.value=nor;U.uNoise.value=env.noiseTex();props.setMask(mi);D.gimg=gi;
 env.initEnv(scene,ren,Q.q);tiles.initCollide();initLandmarks(scene,tiles.skip);tiles.initTiles(scene);props.initProps(scene,Q.q);U.uLamp.value=env.lampMap(D.p.lamps);trees.initTrees(scene,ren,!mobile);if(url.has('auto'))applyTime();else env.setTime(16.4,ren,scene,.75);
 let at=url.get('at')?.split(',').map(Number);if(!at||at.length<2||at.some(isNaN))at=[41.0197,43.0031,0];const[x,z]=ll(at[0],at[1]);initBike(scene,cam,$('c'));teleport(x,z,at[2]||0,!url.get('at'));
 if(url.has('y')){bike.fly=true;bike.fy=+url.get('y');bike.pitch=+(url.get('p')||0)*Math.PI/180}
 tiles.queueChunks(bike.x,bike.z);tiles.updateTiles(bike.x,bike.z,Q.R);initUI();initNotes(EN,matchMedia('(max-width:700px),(max-height:500px)').matches);initSmoke(scene);$('m27').onclick=$('nM').onclick=()=>memorial(true);$('mX').onclick=()=>memorial(false);
 const N=()=>{const n=tiles.nearLeft();if(url.has('auto')?n>0:n>14){tiles.work(24);$('ld').firstChild.style.width='96%';requestAnimationFrame(N)}else{$('ld').firstChild.style.width='100%';put($('lt'),'მზადაა');$('start').classList.add('rdy');$('ride').disabled=$('fly').disabled=$('m27').disabled=false;$('ride').onclick=()=>play(false);$('fly').onclick=()=>play(true);if(url.has('auto')){mode='play';document.body.classList.remove('intro');$('start').hidden=true;$('hud').hidden=url.get('auto')==='0'}window.READY=1;last=performance.now();requestAnimationFrame(frame)}};N()}
let last=0,acc=0,fr=0,slow=0;const st={fps:0,ms:0,calls:0,tris:0};window.STAT=st;window.G={cam,scene,ren,bike,T,applyTime,goTo,U,tiles,trees,Q,D,H,ll,PLACES,TRI};
function frame(now){requestAnimationFrame(frame);let dt=Math.min((now-last)/1000,.1);last=now;U.uT.value+=dt;
 if(mode==='intro'){introCam()}else stepBike(dt,cam);
 {const s=Math.sin(bike.h),c=Math.cos(bike.h);U.uBL.value.set(bike.x+s*.55,bike.y+.85,bike.z-c*.55,mode==='play'&&!bike.fly?U.uNight.value*1.5:0);U.uBD.value.set(s,-.1,-c).normalize()}
 const p=cam.position,hh=p.y-H(p.x,p.z);U.uCam.value.copy(p);if(hh>220)U.uCam.value.set(1e6,0,1e6);
 tiles.updateTiles(p.x,p.z,hh>260?120:Q.R);tiles.work(mode==='intro'?9:4.5);trees.updateTrees(p.x,p.z,Q.q?9000:3500);props.updateProps(p.x,p.z,dt,hh,U.uNight.value);if(!(st.k=(st.k||0)+1&15))for(const c of D.chunks)if(c.mesh)c.mesh.visible=hh>30||c.L.length>25||Math.hypot(c.cx-p.x,c.cz-p.z)<2400;updateLandmarks(p,dt);
 if(Q.q){const f=mode==='intro'?new THREE.Vector3(0,0,-160):new THREE.Vector3(0,0,-(bike.fly?Math.min(70+hh*.6,90):48));f.applyQuaternion(cam.quaternion);env.follow(p.x+f.x,H(p.x+f.x,p.z+f.z)+Math.min(hh*.3,30),p.z+f.z)}
 ren.info.reset();ren.render(scene,cam);st.calls=ren.info.render.calls;st.tris=ren.info.render.triangles;acc+=dt;fr++;if(acc>1){st.fps=fr/acc;if(!document.hidden&&!url.has('auto')){if(st.fps<40&&pr>.75){if(++slow>2){pr=Math.max(.75,pr-.2);ren.setPixelRatio(pr);size();slow=0}}else slow=0}acc=0;fr=0}
 if(mode==='play'){updateUI(dt);updateAudio(dt,T.cl);updateNotes(dt,mem);updateMemorial(dt)}}
boot().catch(e=>{console.error(e);put($('lt'),'ვერ ჩაიტვირთა. განაახლე გვერდი და სცადე თავიდან.')});
