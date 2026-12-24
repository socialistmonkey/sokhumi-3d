// Language: Georgian is the source text, English comes from en.js. ?lang=en opens the game in English.
import {EN,RU} from './en.js';import {LET} from './lettering.js';
const GE=/[ა-ჿ]/,CY=/[\u0400-\u052f]/,sub=[],nodes=[],attrs=[];let store=null;try{store=localStorage.getItem('sokhumi-lang')}catch{}
const ask=new URLSearchParams(location.search).get('lang');export let lang=(ask||store)==='en'?'en':'ka';
export const t=s=>lang==='ka'||!s?s:EN[s]??(s.startsWith('იტვირთება ')?'Loading '+s.slice(10):s);
const L={а:'a',б:'b',в:'v',г:'g',д:'d',е:'e',ё:'yo',ж:'zh',з:'z',и:'i',й:'y',к:'k',л:'l',м:'m',н:'n',о:'o',п:'p',р:'r',с:'s',т:'t',у:'u',ф:'f',х:'kh',ц:'ts',ч:'ch',ш:'sh',щ:'shch',ъ:'',ы:'y',ь:'',э:'e',ю:'yu',я:'ya',ҟ:'q',ә:'w',ԥ:'p',ҧ:'p',ҳ:'h',џ:'j',ӡ:'dz',ҭ:'t',қ:'k',ҩ:'o',ҷ:'ch',ҵ:'ts',ӷ:'gh',ҕ:'gh',ҽ:'ch',ҿ:'ch',ӌ:'ch'};
const cache=new Map();
// names on the map that exist only in Russian or Abkhaz: common words are translated, the rest is romanised
export function place(s){if(lang==='ka'||!s)return s;if(EN[s])return EN[s];if(!CY.test(s)&&!GE.test(s))return s;let r=cache.get(s);if(r)return r;
 const P=s.replace(/^"(.*".*")"$/,'$1').split(/ [|/] | - /).filter(p=>p.trim());r=P.find(p=>!CY.test(p)&&!GE.test(p))||P.find(p=>EN[p]);if(r)r=EN[r]||r;else{r=P.find(p=>CY.test(p))||P[0];for(const[a,b]of RU)r=r.replaceAll(a,b);r=[...r].map((c,i,A)=>{const l=c.toLowerCase(),v=L[l];if(v===undefined)return c;if(l===c)return v;const n=A[i+1]||'';return n&&n!==n.toLowerCase()?v.toUpperCase():v[0]?v[0].toUpperCase()+v.slice(1):''}).join('')}
 cache.set(s,r);return r}
export const en=s=>{const k=lang;lang='en';const r=place(s);lang=k;return r};
export const put=(el,ka)=>{el.dataset.ka=ka;el.textContent=t(ka)};
export const onLang=f=>sub.push(f);
// drawn words on the start screen; the real text stays for screen readers
const lets=()=>document.querySelectorAll('[data-let]').forEach(e=>{const k=e.dataset.let;e.innerHTML=LET[k][lang==='ka'?0:1]+'<span class="vh"></span>';e.lastChild.textContent=t(k);e.classList.add('l')});
export function paint(){lets();document.documentElement.lang=lang;document.title=t('სოხუმი ველოსიპედით');for(const[n,s]of nodes)n.nodeValue=n.nodeValue.replace(/\S[\s\S]*\S|\S/,()=>t(s));for(const[e,a,s]of attrs)e.setAttribute(a,t(s));document.querySelectorAll('[data-ka]').forEach(e=>e.textContent=t(e.dataset.ka));
 document.querySelectorAll('.lang').forEach(b=>{b.textContent=lang==='ka'?'English':'ქართული';b.lang=lang==='ka'?'en':'ka'});document.querySelectorAll('a[href^="credits"]').forEach(a=>a.href=lang==='ka'?'credits.html':'credits-en.html')}
export function setLang(l){lang=l;try{localStorage.setItem('sokhumi-lang',l)}catch{}const u=new URL(location.href);if(u.searchParams.has('lang')){u.searchParams.set('lang',l);history.replaceState(null,'',u)}paint();sub.forEach(f=>f())}
const w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);while(w.nextNode()){const n=w.currentNode,p=n.parentElement;if(GE.test(n.nodeValue)&&!p.closest('.lang,[data-let]')&&p.tagName!=='SCRIPT')nodes.push([n,n.nodeValue.trim()])}
document.querySelectorAll('[aria-label],[placeholder]').forEach(e=>{for(const a of['aria-label','placeholder']){const s=e.getAttribute(a);if(s&&GE.test(s))attrs.push([e,a,s])}});
document.querySelectorAll('.lang').forEach(b=>b.onclick=()=>setLang(lang==='ka'?'en':'ka'));paint();
