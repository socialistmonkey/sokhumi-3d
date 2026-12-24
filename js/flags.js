// Two flags on poles before the government house. Not there in reality.
import * as THREE from '../lib/three.module.js';
import {patch} from './mats.js';
// The two drawings are the public-domain SVG files from Wikimedia Commons, used unchanged (data/flag-*.svg).
const SRC={ge:['data/flag-ge.svg',1536,1024],ab:['data/flag-ab.svg',2048,1024]};
function drawn(kind){const[u,w,h]=SRC[kind],c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d'),t=new THREE.CanvasTexture(c),i=new Image();g.fillStyle='#fff';g.fillRect(0,0,w,h);i.onload=()=>{g.drawImage(i,0,0,w,h);t.needsUpdate=true};i.onerror=()=>console.error('flag',u);i.src=u;return[c,t]}
export function flag(kind,h){const[c,t]=drawn(kind),L=h*c.width/c.height;t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;const g=new THREE.PlaneGeometry(L,h,36,10);g.translate(L/2,-h/2,0);
 const ph=kind==='ge'?'0.':'1.9',W=`float fx=position.x/${L.toFixed(3)},fk=6.6/${L.toFixed(3)}*1.5,fp=position.x*fk-uT*4.6+position.y*.35+${ph},fA=.27*pow(fx,.8);`;
 const m=patch(new THREE.MeshStandardMaterial({map:t,side:THREE.DoubleSide,envMapIntensity:.8}),{key:'flag'+kind,lamp:'.35',vp:'varying float vF;',v:W+'transformed.z+=fA*sin(fp)+.1*fx*sin(fp*.43+1.);transformed.x-=.05*fx*position.x;transformed.y-=.16*fx*fx*(1.+.25*sin(uT*1.7));vF=cos(fp)*fx;',v2:'vNormal=normalize(normalMatrix*vec3(-fA*fk*cos(fp),0.,1.));',fp:'varying float vF;',f:'diffuseColor.rgb*=.93+.1*vF;'});
 const M=new THREE.Mesh(g,m);M.castShadow=true;return M}
