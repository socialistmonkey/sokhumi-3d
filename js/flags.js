// Two flags on poles before the government house, drawn in code from their public designs. Not there in reality.
import * as THREE from '../lib/three.module.js';
import {patch} from './mats.js';
const cv=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return[c,c.getContext('2d')]};
function georgia(){const w=1024,h=683,[c,g]=cv(w,h),u=h/10;g.fillStyle='#fff';g.fillRect(0,0,w,h);g.fillStyle='#e00016';g.fillRect(0,4*u,w,2*u);g.fillRect(w/2-u,0,2*u,h);
 // Bolnisi crosses: four flared arms with hollow ends
 for(const x of[(w/2-u)/2,w-(w/2-u)/2])for(const y of[2*u,8*u])for(let k=0;k<4;k++){g.save();g.translate(x,y);g.rotate(k*Math.PI/2);const L=1.02*u,a=.13*u,b=.36*u;g.beginPath();g.moveTo(-a,0);g.quadraticCurveTo(-a*1.15,-L*.6,-b,-L);g.quadraticCurveTo(0,-L*.86,b,-L);g.quadraticCurveTo(a*1.15,-L*.6,a,0);g.lineTo(a,a);g.lineTo(-a,a);g.closePath();g.fill();g.restore()}return c}
function abkhazia(){const w=1024,h=512,[c,g]=cv(w,h),s=h/7;for(let i=0;i<7;i++){g.fillStyle=i%2?'#fff':'#00933b';g.fillRect(0,i*s,w,s+1)}const W=w*.36,H=3*s;g.fillStyle='#d8121a';g.fillRect(0,0,W,H);g.fillStyle=g.strokeStyle='#fff';
 const X=W/2,Y=H*.93;for(let k=0;k<7;k++){const t=Math.PI*(1-(k+.5)/7),x=X+Math.cos(t)*W*.36,y=H*.58-Math.sin(t)*H*.42;g.beginPath();for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,r=i%2?5.5:14;g.lineTo(x+Math.cos(a)*r,y+Math.sin(a)*r)}g.fill()}
 // open right hand, palm to the viewer: thumb on the left
 g.lineCap='round';g.beginPath();g.moveTo(X-21,Y);g.lineTo(X-29,Y-50);g.quadraticCurveTo(X,Y-66,X+27,Y-50);g.lineTo(X+19,Y);g.fill();for(const[a,b,x,y,l]of[[-21,-52,-26,-99,12.5],[-6,-56,-7,-111,13],[9,-55,12,-106,12.5],[21,-49,29,-90,11],[-20,-22,-49,-58,13]]){g.lineWidth=l;g.beginPath();g.moveTo(X+a,Y+b);g.lineTo(X+x,Y+y);g.stroke()}return c}
export function flag(kind,h){const c=kind==='ge'?georgia():abkhazia(),L=h*c.width/c.height,t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;const g=new THREE.PlaneGeometry(L,h,36,10);g.translate(L/2,-h/2,0);
 const ph=kind==='ge'?'0.':'1.9',W=`float fx=position.x/${L.toFixed(3)},fk=6.6/${L.toFixed(3)}*1.5,fp=position.x*fk-uT*4.6+position.y*.35+${ph},fA=.27*pow(fx,.8);`;
 const m=patch(new THREE.MeshStandardMaterial({map:t,side:THREE.DoubleSide,envMapIntensity:.8}),{key:'flag'+kind,lamp:'.35',vp:'varying float vF;',v:W+'transformed.z+=fA*sin(fp)+.1*fx*sin(fp*.43+1.);transformed.x-=.05*fx*position.x;transformed.y-=.16*fx*fx*(1.+.25*sin(uT*1.7));vF=cos(fp)*fx;',v2:'vNormal=normalize(normalMatrix*vec3(-fA*fk*cos(fp),0.,1.));',fp:'varying float vF;',f:'diffuseColor.rgb*=.93+.1*vF;'});
 const M=new THREE.Mesh(g,m);M.castShadow=true;return M}
