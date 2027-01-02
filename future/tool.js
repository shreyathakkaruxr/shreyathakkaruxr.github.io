// TOOL: what you hold. Cutting hair takes barber's scissors, cutting cloth takes shears, combing takes a comb,
// weaving takes a threaded needle. The tool replaces the cursor, turns the way it moves, and its blades work as it cuts.
const TOOL=(()=>{
const box=document.createElement('div');box.id='tool';box.hidden=true;box.setAttribute('aria-hidden','true');document.querySelector('main').append(box);
const defs=`<defs>
<linearGradient id="steel" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fbfaf8"/><stop offset=".45" stop-color="#c3c1bd"/><stop offset=".55" stop-color="#8f8c87"/><stop offset="1" stop-color="#5d5a56"/></linearGradient></defs>`;
const svg=s=>`<svg width="260" height="160" viewBox="-130 -80 260 160">${defs}${s}</svg>`;
// Everything points right. The spot that touches the material is at 0,0; for scissors that is between the blades.
const half=(m,arm)=>`<g class="${m?'lo':'hi'}"><g transform="scale(1 ${m?-1:1})">${arm}</g></g>`;
// Drawn at the size of a cursor: dark shapes with a light rim, so they read on hair, cloth and wall alike.
const pair=(arm,r)=>svg(`<g transform="translate(-9 0)">${half(1,arm)}${half(0,arm)}<circle r="${r}" fill="#f4f2ee" stroke="#1d1d1f" stroke-width=".7"/></g>`);
const KIT={
  scissors:{blades:17,art:()=>pair(`<path d="M-2 1.500L18 .2 7-2-2-1.700z" fill="url(#steel)" stroke="#1d1d1f" stroke-width=".8" stroke-linejoin="round"/><path d="M-1-.4L-7 2.600" stroke="#1d1d1f" stroke-width="3.2"/><ellipse cx="-10.400" cy="4.300" rx="3.900" ry="2.900" transform="rotate(-24 -10.400 4.300)" fill="none" stroke="#1d1d1f" stroke-width="3.2"/><path d="M-1-.4L-7 2.600" stroke="#dcf26a" stroke-width="1.7"/><ellipse cx="-10.400" cy="4.300" rx="3.900" ry="2.900" transform="rotate(-24 -10.400 4.300)" fill="none" stroke="#dcf26a" stroke-width="1.7"/>`,1.3)},
  shears:{blades:17,art:()=>pair(`<path d="M-3 2L21 .2 8-3-3-2.400z" fill="url(#steel)" stroke="#1d1d1f" stroke-width=".8" stroke-linejoin="round"/><path d="M0-1L-7 2" stroke="#1d1d1f" stroke-width="3"/><ellipse cx="-12" cy="4.600" rx="5.800" ry="3.700" transform="rotate(-16 -12 4.600)" fill="none" stroke="#1d1d1f" stroke-width="2.800"/>`,1.6)},
  comb:{art(){let t='';for(let i=-4;i<=4;i++)t+=`M-7 ${i*3}H2`;return svg(`<path d="${t}" stroke="#1d1d1f" stroke-width="1.300" stroke-linecap="round"/><rect x="-11" y="-14" width="5" height="28" rx="1.800" fill="#1d1d1f"/>`)}},
  needle:{art:()=>svg(`<path d="M-27 0C-32 5-36-4-42 2" fill="none" stroke="#8c9c2e" stroke-width="2.600" stroke-linecap="round"/><path d="M-27 0C-32 5-36-4-42 2" fill="none" stroke="#dcf26a" stroke-width="1.500" stroke-linecap="round"/><path fill-rule="evenodd" d="M0 0L-26-1.700C-29-1.700-29 1.700-26 1.700zM-26.500-.5H-23V.5H-26.500z" fill="url(#steel)" stroke="#1d1d1f" stroke-width=".7"/>`)}};
const USE={hair:{Comb:'comb',Cut:'scissors'},cloth:{Cut:'shears'},weave:{Weave:'needle'}},REST=-.6;
let now=null,x=0,y=0,a=REST,far=0,down=false,parts=[];
function pose(){const k=innerWidth<600?1.4:1; // the size of a cursor, a little larger under a finger
  box.style.transform=`translate(${x}px,${y}px) rotate(${a}rad) scale(${k})`;
  const B=KIT[now]?.blades;if(!B)return;const open=down&&!STILL?2+B*Math.abs(Math.cos(far/26)):B;parts.forEach((p,i)=>p.setAttribute('transform',`rotate(${i?-open:open})`))}
function hold(kind,name,show){ // called when a material or a tool is selected
  const t=USE[kind]?.[name]||null;document.body.classList.toggle('held',!!t);if(t!==now){now=t;box.innerHTML=t?KIT[t].art():'';parts=[...box.querySelectorAll('.lo,.hi')]}
  box.hidden=!t||!show;if(!box.hidden){ // it waits on the wall until you pick it up
    x=LEFT+(innerWidth-LEFT)*.5;y=TOP+(innerHeight-TOP)*.5;a=REST;box.classList.add('rest')}if(t)pose()}
function move(e){
  if(!now)return;if(!e.target.id?.startsWith('c-')){if(!box.classList.contains('rest'))box.hidden=true;return}
  if(e.pointerType==='touch'&&!down)return;
  const dx=e.clientX-x,dy=e.clientY-y,m=Math.hypot(dx,dy),fresh=box.hidden||box.classList.contains('rest');x=e.clientX;y=e.clientY;box.hidden=false;box.classList.remove('rest');
  if(!fresh&&m>.5){let t=Math.atan2(dy,dx)-a;t=Math.atan2(Math.sin(t),Math.cos(t));a+=t*Math.min(1,m/16);far+=m}pose()}
addEventListener('pointerdown',e=>{if(!now||!e.target.id?.startsWith('c-'))return;down=true;far=0;move(e)},true);
addEventListener('pointermove',move,true);
const up=e=>{if(!down)return;down=false;if(e.pointerType==='touch')box.hidden=true;else if(now)pose()};addEventListener('pointerup',up,true);addEventListener('pointercancel',up,true);
document.documentElement.addEventListener('pointerleave',()=>{if(!box.classList.contains('rest'))box.hidden=true});
return{hold}})();
