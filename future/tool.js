// TOOL: what you hold. Cutting hair takes barber's scissors, cutting cloth takes shears, combing takes a comb,
// weaving takes a threaded needle. The tool replaces the cursor, turns the way it moves, and its blades work as it cuts.
const TOOL=(()=>{
const box=document.createElement('div');box.id='tool';box.hidden=true;box.setAttribute('aria-hidden','true');document.querySelector('main').append(box);
const defs=`<defs>
<linearGradient id="steel" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fbfaf8"/><stop offset=".45" stop-color="#c3c1bd"/><stop offset=".55" stop-color="#8f8c87"/><stop offset="1" stop-color="#5d5a56"/></linearGradient>
<linearGradient id="grip" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4a4a4d"/><stop offset=".5" stop-color="#1d1d1f"/><stop offset="1" stop-color="#0c0c0d"/></linearGradient></defs>`;
const svg=s=>`<svg width="260" height="160" viewBox="-130 -80 260 160">${defs}${s}</svg>`;
const screw=r=>`<circle r="${r}" fill="url(#steel)" stroke="#55524e" stroke-width=".6"/><path d="M${-r*.6} ${r*.25}L${r*.6} ${-r*.25}" stroke="#55524e" stroke-width="1"/>`;
// Everything points right. The spot that touches the material is at 0,0; for scissors that is between the blades.
const half=(m,arm)=>`<g class="${m?'lo':'hi'}"><g transform="scale(1 ${m?-1:1})">${arm}</g></g>`;
const KIT={
  scissors:{blades:9,art(){const arm=`<path d="M-6 3.500C18 4.500 48 2.500 70 .2 50-3.500 22-5-6-4z" fill="url(#steel)" stroke="#6b6864" stroke-width=".5"/><path d="M-4-2C-22 2-38 7-50 12" fill="none" stroke="#77746f" stroke-width="6.500" stroke-linecap="round"/><path d="M-4-2.800C-22 1-38 6-50 11" fill="none" stroke="#dddbd7" stroke-width="3" stroke-linecap="round"/><ellipse cx="-64" cy="17" rx="15" ry="10.500" transform="rotate(-18 -64 17)" fill="none" stroke="#77746f" stroke-width="5.500"/><ellipse cx="-64" cy="16.300" rx="15" ry="10.500" transform="rotate(-18 -64 16.300)" fill="none" stroke="#dddbd7" stroke-width="2.400"/>`;
    return svg(`<g transform="translate(-34 0)">${half(1,arm)}${half(0,arm)}${screw(4)}</g>`)}},
  shears:{blades:11,art(){const arm=`<path d="M-10 6C20 8 56 5 84 .2 58-6 24-9-10-7z" fill="url(#steel)" stroke="#6b6864" stroke-width=".5"/><path d="M2 4.800C28 6 56 3.800 78 .6" fill="none" stroke="#fff" stroke-opacity=".7" stroke-width="1"/><path fill-rule="evenodd" d="M-4-8C-20-6-34 0-48 2-70 4-92 12-91 25-90 39-66 40-50 31-36 23-22 10-4 7zM-52 11C-43 9-38 11-44 17-54 27-72 31-79 25-83 19-68 13-52 11z" fill="url(#grip)"/>`;
    return svg(`<g transform="translate(-34 0)">${half(1,arm)}${half(0,arm)}${screw(5.5)}</g>`)}},
  comb:{art(){let t='';for(let i=-11;i<=11;i++)t+=`<path d="M-22 ${i*3.6}H${Math.abs(i)===11?4:3}" stroke="url(#grip)" stroke-width="1.700" stroke-linecap="round"/><path d="M-22 ${i*3.6}H${Math.abs(i)===11?4:3}" stroke="#1d1d1f" stroke-width="1.700" stroke-linecap="round"/>`;
    return svg(`${t}<rect x="-35" y="-43" width="15" height="86" rx="5" fill="#1d1d1f"/><rect x="-33" y="-40" width="3" height="80" rx="1.500" fill="#fff" fill-opacity=".28"/>`)}},
  needle:{art:()=>svg(`<path d="M-76 0C-92 14-104-12-124 6" fill="none" stroke="#9fb13a" stroke-width="3.400" stroke-linecap="round"/><path d="M-76 0C-92 14-104-12-124 6" fill="none" stroke="#dcf26a" stroke-width="2" stroke-linecap="round"/><path fill-rule="evenodd" d="M0 0C-26-2.600-60-3.400-82-3.600-87-3.600-87 3.600-82 3.600-60 3.400-26 2.600 0 0zM-82-1.300H-71V1.300H-82z" fill="url(#steel)" stroke="#6b6864" stroke-width=".5"/>`)}};
const USE={hair:{Comb:'comb',Cut:'scissors'},cloth:{Cut:'shears'},weave:{Weave:'needle'}},REST=-.6;
let now=null,x=0,y=0,a=REST,far=0,down=false,parts=[];
function pose(){const k=innerWidth<600?.8:1;box.style.transform=`translate(${x}px,${y}px) rotate(${a}rad) scale(${k})`;
  const B=KIT[now]?.blades;if(!B)return;const open=down&&!STILL?2+B*Math.abs(Math.cos(far/26)):B;parts.forEach((p,i)=>p.setAttribute('transform',`rotate(${i?-open:open})`))}
function hold(kind,name,show){ // called when a material or a tool is selected
  const t=USE[kind]?.[name]||null;document.body.classList.toggle('held',!!t);if(t!==now){now=t;box.innerHTML=t?KIT[t].art():'';parts=[...box.querySelectorAll('.lo,.hi')]}
  box.hidden=!t||!show;if(!box.hidden){ // it waits on the wall until you pick it up
    x=LEFT+(innerWidth-LEFT)*.5;y=TOP+(innerHeight-TOP)*.5;a=REST;box.classList.add('rest')}if(t)pose()}
function move(e){
  if(!now)return;if(!e.target.id?.startsWith('c-')){if(!box.classList.contains('rest'))box.hidden=true;return}
  if(e.pointerType==='touch'&&!down)return;
  const dx=e.clientX-x,dy=e.clientY-y,m=Math.hypot(dx,dy),fresh=box.hidden||box.classList.contains('rest');x=e.clientX;y=e.clientY;box.hidden=false;box.classList.remove('rest');
  if(!fresh&&m>.5){let t=Math.atan2(dy,dx)-a;t=Math.atan2(Math.sin(t),Math.cos(t));a+=t*Math.min(1,m/40);far+=m}pose()}
addEventListener('pointerdown',e=>{if(!now||!e.target.id?.startsWith('c-'))return;down=true;far=0;move(e)},true);
addEventListener('pointermove',move,true);
const up=e=>{if(!down)return;down=false;if(e.pointerType==='touch')box.hidden=true;else if(now)pose()};addEventListener('pointerup',up,true);addEventListener('pointercancel',up,true);
document.documentElement.addEventListener('pointerleave',()=>{if(!box.classList.contains('rest'))box.hidden=true});
return{hold}})();
