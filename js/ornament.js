// Map frame drawn in code: Georgian braid (as on church carvings), Bolnisi crosses and a seven-winged borjgali that points north,
// with Abkhaz ram's-horn scrolls and stars between them. Stylised for this game, not a copy of any single object.
const GOLD='#e0b45a',CREAM='#f3ead6',WINE='#7a1c2b',GREEN='#1d6244',INK='#0b2229',P=Math.PI;
// two-strand braid along a path f(t)->[x,y,nx,ny], n crossings, half width a
function braid(g,f,n,a,w){const N=n*14,pt=(i,s)=>{const t=i/N,[x,y,nx,ny]=f(t),o=Math.sin(t*n*P)*a*s;return[x+nx*o,y+ny*o]};
 const seg=(i0,i1,s)=>{for(const[c,l]of[[INK,w*2],[GOLD,w]]){g.strokeStyle=c;g.lineWidth=l;g.lineCap=c===INK?'butt':'round';g.beginPath();for(let i=i0;i<=i1;i++){const q=pt(i,s);i>i0?g.lineTo(...q):g.moveTo(...q)}g.stroke()}};
 // each strand dives under at every second crossing
 for(let k=0;k<n;k++){const u=k%2?1:-1;seg(k*14-(k?7:0),k*14+7,-u);seg(k*14-(k?7:0),k*14+7,u)}
 seg(n*14-7,n*14,1);seg(n*14-7,n*14,-1);
 g.fillStyle=CREAM;for(let k=0;k<n;k++){const[x,y]=f((k+.5)/n);g.beginPath();g.arc(x,y,w*.62,0,7);g.fill()}}
function bolnisi(g,r){g.fillStyle=CREAM;g.beginPath();for(let k=0;k<4;k++){g.save();g.rotate(k*P/2);g.moveTo(0,0);g.lineTo(-r*.46,-r);g.quadraticCurveTo(0,-r*.74,r*.46,-r);g.closePath();g.restore()}g.fill();g.beginPath();g.arc(0,0,r*.2,0,7);g.fill()}
function horns(g,r){g.strokeStyle=CREAM;g.lineWidth=r*.2;g.lineCap='round';for(const s of[1,-1]){g.beginPath();g.moveTo(0,r*.85);g.quadraticCurveTo(s*r*.05,-r*.1,s*r*.42,-r*.42);for(let i=0;i<=22;i++){const a=-P*.75+i/22*P*1.75,q=r*(.40-.27*i/22);g.lineTo(s*(r*.66+Math.cos(a)*q),-r*.18+Math.sin(a)*q)}g.stroke()}
 g.fillStyle=CREAM;g.beginPath();for(let i=0;i<10;i++){const a=-P/2+i*P/5,q=i%2?r*.12:r*.29;g.lineTo(Math.cos(a)*q,-r*.86+Math.sin(a)*q)}g.fill()}
export function borjgali(g,r,c=GOLD){g.strokeStyle=c;g.lineWidth=r*.17;g.lineCap='round';for(let k=0;k<7;k++){g.save();g.rotate(k*2*P/7);g.beginPath();g.moveTo(0,-r*.12);g.quadraticCurveTo(r*.10,-r*.62,r*.34,-r*.80);g.quadraticCurveTo(r*.62,-r*.96,r*.60,-r*.62);g.stroke();g.restore()}g.fillStyle=c;g.beginPath();g.arc(0,0,r*.2,0,7);g.fill()}
export const MINI=480,MR=156; // canvas size, radius of the map window
let fr;export function frame(){if(fr)return fr;const S=MINI,c=document.createElement('canvas');c.width=c.height=S;const g=c.getContext('2d');g.translate(S/2,S/2);g.lineJoin='round';
 const R1=MR+4,R2=MR+34,tip=S/2-5; // eight pointed plate behind the ring
 for(let k=0;k<8;k++){g.save();g.rotate(k*P/4);const geo=k%2===0;g.beginPath();g.moveTo(-54,-R2+14);g.lineTo(-50,-R2-6);g.quadraticCurveTo(-24,-R2-10,0,-tip);g.quadraticCurveTo(24,-R2-10,50,-R2-6);g.lineTo(54,-R2+14);g.closePath();g.fillStyle=geo?WINE:GREEN;g.fill();g.strokeStyle=INK;g.lineWidth=7;g.stroke();g.strokeStyle=GOLD;g.lineWidth=3;g.stroke();g.translate(0,-R2-13);geo?bolnisi(g,14):horns(g,15);g.restore()}
 g.beginPath();g.arc(0,0,R2,0,7);g.arc(0,0,R1-4,0,7,true);g.fillStyle=INK;g.fill();
 braid(g,t=>{const a=t*2*P,r=(R1+R2)/2,x=Math.cos(a),y=Math.sin(a);return[x*r,y*r,x,y]},40,8.5,3.6);
 for(const[r,w]of[[R2,3],[R1,3]]){g.strokeStyle=GOLD;g.lineWidth=w;g.beginPath();g.arc(0,0,r,0,7);g.stroke()}
 return fr=c}
// borjgali medallion riding on the ring where north is
export function north(g,h){const r=MR+19;g.save();g.translate(MINI/2-Math.sin(h)*r,MINI/2-Math.cos(h)*r);g.fillStyle=WINE;g.strokeStyle=GOLD;g.lineWidth=3;g.beginPath();g.arc(0,0,23,0,7);g.fill();g.stroke();borjgali(g,18,CREAM);g.restore()}
// braided border with corner medallions around the large map
export function border(g,W,H,d){const m=15*d,L=(ax,ay,bx,by)=>{const l=Math.hypot(bx-ax,by-ay),nx=-(by-ay)/l,ny=(bx-ax)/l;braid(g,t=>[ax+(bx-ax)*t,ay+(by-ay)*t,nx,ny],Math.max(4,Math.round(l/(15*d))),5*d,2.1*d)};
 g.fillStyle=INK;g.fillRect(0,0,W,m*2);g.fillRect(0,H-m*2,W,m*2);g.fillRect(0,0,m*2,H);g.fillRect(W-m*2,0,m*2,H);L(m,m,W-m,m);L(m,H-m,W-m,H-m);L(m,m,m,H-m);L(W-m,m,W-m,H-m);g.strokeStyle=GOLD;g.lineWidth=1.5*d;g.strokeRect(m*2,m*2,W-m*4,H-m*4);g.strokeRect(d,d,W-2*d,H-2*d);
 [[m,m,0],[W-m,m,1],[W-m,H-m,0],[m,H-m,1]].forEach(([x,y,a])=>{const s=24*d;g.save();g.translate(x<W/2?s:W-s,y<H/2?s:H-s);g.fillStyle=a?GREEN:WINE;g.strokeStyle=GOLD;g.lineWidth=2*d;g.beginPath();g.arc(0,0,22*d,0,7);g.fill();g.stroke();a?horns(g,13*d):borjgali(g,17*d,CREAM);g.restore()})}
