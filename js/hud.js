// On-screen instruments: bicycle speedometer with odometer, and the day curve with a sun that can be dragged.
const $=i=>document.getElementById(i),P=Math.PI,NS='http://www.w3.org/2000/svg';
const el=(p,t,a)=>{const e=document.createElementNS(NS,t);for(const k in a)e.setAttribute(k,a[k]);p.append(e);return e};
const A0=-120,A1=120,xy=(d,r)=>{const a=d*P/180;return[80+Math.sin(a)*r,80-Math.cos(a)*r]};
let needle,nums=[],scale=120,cur=A0,odo=0,digs=[],lp=null;
export function initHud(T,change){// dial
 const s=$('dial');for(let i=0;i<=30;i++){const d=A0+(A1-A0)*i/30,m=i%5===0,[x,y]=xy(d,70),[u,v]=xy(d,m?58:64);el(s,'line',{x1:x,y1:y,x2:u,y2:v,class:m?'tk m':'tk'});if(m){const[a,b]=xy(d,47),t=el(s,'text',{x:a,y:b+3.6,class:'nm'});nums.push(t)}}
 needle=el(s,'path',{d:'M80 24 L82.4 80 L80 92 L77.6 80Z',class:'nd'});el(s,'circle',{cx:80,cy:80,r:5.5,class:'hb'});label();
 for(let i=0;i<5;i++){const e=document.createElement('i');e.textContent='0';$('odo').append(e);digs.push(e)}
 // day curve: above the line is day, below is night
 const c=$('sky'),W=180,X=h=>8+h/24*(W-16),Y=h=>32-Math.sin((h-6)/12*P)*21;let d='';for(let i=0;i<=48;i++)d+=(i?'L':'M')+X(i/2).toFixed(1)+' '+Y(i/2).toFixed(1);
 el(c,'line',{x1:0,x2:W,y1:32,y2:32,class:'hz'});el(c,'path',{d,class:'cv'});const g=el(c,'g',{class:'sun'}),disc=el(g,'circle',{r:7.5}),rays=el(g,'g',{});for(let i=0;i<8;i++){const a=i*P/4;el(rays,'line',{x1:Math.sin(a)*10,y1:Math.cos(a)*10,x2:Math.sin(a)*13,y2:Math.cos(a)*13})}const bite=el(g,'circle',{cx:3.4,cy:-2.4,r:6.2,class:'bite'});
 const show=()=>{const h=T.hr%24;g.setAttribute('transform',`translate(${X(h).toFixed(1)} ${Y(h).toFixed(1)})`);const day=h>6&&h<18;rays.style.display=day?'':'none';bite.style.display=day?'none':'';disc.setAttribute('class',day?'d':'n');const s=String(h|0).padStart(2,'0')+':'+String((h%1)*60|0).padStart(2,'0');$('hro').textContent=s;c.setAttribute('aria-valuenow',h.toFixed(1));c.setAttribute('aria-valuetext',s)};
 const set=h=>{T.hr=Math.max(0,Math.min(23.95,h));show();change()};const mv=e=>{const r=c.getBoundingClientRect();set(((e.clientX-r.left)/r.width*W-8)/(W-16)*24)};
 let dn=0;c.onpointerdown=e=>{dn=1;c.setPointerCapture(e.pointerId);mv(e)};c.onpointermove=e=>dn&&mv(e);c.onpointerup=c.onpointercancel=()=>dn=0;c.onkeydown=e=>{const k={ArrowRight:.25,ArrowUp:.25,ArrowLeft:-.25,ArrowDown:-.25}[e.key];if(k){e.preventDefault();e.stopPropagation();set((T.hr+k+24)%24)}};show();return show}
function label(){nums.forEach((t,i)=>t.textContent=Math.round(scale*i/6))}
export function updateHud(kmh,fly,x,z,dt){const s=fly?720:120;if(s!==scale){scale=s;label()}const to=A0+(A1-A0)*Math.min(1,Math.abs(kmh)/scale);cur+=(to-cur)*Math.min(1,dt*7);needle.setAttribute('transform',`rotate(${cur.toFixed(2)} 80 80)`);
 // metres ridden, in the way of an old counter: the red drum shows hundreds of metres
 if(lp&&!fly){const d=Math.hypot(x-lp[0],z-lp[1]);if(d<30)odo+=d}lp=[x,z];const v=String(Math.floor(odo/100)).padStart(5,'0').slice(-5);for(let i=0;i<5;i++)if(digs[i].textContent!==v[i])digs[i].textContent=v[i]}
