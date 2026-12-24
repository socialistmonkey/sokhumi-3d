// Shared constants, coordinates, data loading and the single height function.
export const LON0=41.0144,LAT0=43.0047,KX=111320*Math.cos(LAT0*Math.PI/180),KZ=111090;
export const X0=-5000,X1=5000,Z0=-3200,Z1=3200,C=5,NX=2001,NZ=1281,T=200,TX=50,TZ=32;
export const ll=(lon,lat)=>[(lon-LON0)*KX,(LAT0-lat)*KZ];
export const unll=(x,z)=>[x/KX+LON0,LAT0-z/KZ];
export const D={};                       // loaded data
export const clamp=(v,a,b)=>v<a?a:v>b?b:v, lerp=(a,b,t)=>a+(b-a)*t, sstep=(a,b,v)=>{v=clamp((v-a)/(b-a),0,1);return v*v*(3-2*v)};
export function rnd(seed){let s=seed>>>0;return()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
let got=0,onp=()=>{};export const TOTAL=18.6e6;
async function bytes(u){const r=await fetch(u);if(!r.ok)throw Error(u+' '+r.status);const rd=r.body.getReader(),p=[];let n=0;for(;;){const{done,value}=await rd.read();if(done)break;p.push(value);n+=value.length;got+=value.length;onp(Math.min(got/TOTAL,1))}const o=new Uint8Array(n);let k=0;for(const a of p){o.set(a,k);k+=a.length}return o}
// some hosts already unpack gzip on the way: look at the magic bytes, not at the name
async function gz(u){const b=await bytes(u);if(b[0]!==0x1f||b[1]!==0x8b)return b.buffer;return new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()}
const js=async u=>JSON.parse(new TextDecoder().decode(await gz(u)));
function undelta(buf,w,h){const a=new Int16Array(buf),o=new Float32Array(w*h);for(let j=0,k=0;j<h;j++){let s=0;for(let i=0;i<w;i++,k++){s+=a[k];o[k]=s}}return o}
export async function load(p){onp=p;const d='data/';
  const [hb,lb,bl,st,sj,tr,pr,ix,far]=await Promise.all([gz(d+'height.bin'),gz(d+'level.bin'),js(d+'buildings.json.gz'),gz(d+'streets.bin'),js(d+'streets.json'),gz(d+'trees.bin'),js(d+'props.json.gz'),js(d+'index.json.gz'),gz(d+'far.bin')]);
  const h=undelta(hb,NX,NZ);for(let i=0;i<h.length;i++)h[i]=h[i]/100-12;D.h=h;
  const l=undelta(lb,1001,641);for(let i=0;i<l.length;i++)l[i]=l[i]/50-12;D.lvl=l;
  D.b=bl;D.st=new Uint16Array(st);D.sj=sj;D.stt=new Map(sj.tiles.map(t=>[t.t[0]+t.t[1]*TX,t]));D.p=pr;D.ix=ix;D.far=new Int16Array(far);
  const n=tr.byteLength/6;D.tr={n,x:new Uint16Array(tr,0,n),z:new Uint16Array(tr,2*n,n),h:new Uint8Array(tr,4*n,n),s:new Uint8Array(tr,5*n,n)};
}
// H(): roads, houses, trees, riders and the terrain mesh all read this and only this.
export function H(x,z){x=(x-X0)/C;z=(z-Z0)/C;x=x<0?0:x>NX-1.001?NX-1.001:x;z=z<0?0:z>NZ-1.001?NZ-1.001:z;const i=x|0,j=z|0,u=x-i,v=z-j,k=j*NX+i,h=D.h,a=h[k],d=h[k+NX+1];
  return u>v?a+(h[k+1]-a)*u+(d-h[k+1])*v:a+(d-h[k+NX])*u+(h[k+NX]-a)*v}
export function L(x,z){x=clamp((x-X0)/10,0,999.9);z=clamp((z-Z0)/10,0,639.9);const i=x|0,j=z|0,u=x-i,v=z-j,k=j*1001+i,l=D.lvl;return lerp(lerp(l[k],l[k+1],u),lerp(l[k+1001],l[k+1002],u),v)}
export function Hn(x,z,o){const e=2.5,a=H(x+e,z)-H(x-e,z),b=H(x,z+e)-H(x,z-e),n=1/Math.hypot(a,2*e,b);o[0]=-a*n;o[1]=2*e*n;o[2]=-b*n;return o}
