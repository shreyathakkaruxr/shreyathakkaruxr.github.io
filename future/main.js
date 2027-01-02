{
const $=i=>document.getElementById(i),el=(t,p={},...k)=>{const e=Object.assign(document.createElement(t),p);e.append(...k);return e};
const KINDS=['wet','hair','cloth','weave'],NAMES=['bloom',...Object.keys(PALETTES).filter(n=>n!=='bloom')],seen=new Set;let cur='wet',pal='bloom',last=0,acc=0;
// One item in a list is selected and wears the site's lime highlighter. Nothing switches on or off.
const pick=(b,on)=>on?b.setAttribute('aria-current','true'):b.removeAttribute('aria-current');
function tools(fresh){
  const all=SKETCH[cur].tools(),modes=all.filter(o=>'on' in o),box=$('tools');
  const button=(o,i)=>{const b=el('button',{id:'tool-'+i,innerHTML:'<span></span>'});b.firstChild.textContent=o.t;if('on' in o)pick(b,o.on);b.onclick=()=>{o.f();paint();tools();if('on' in o)TOOL.hold(cur,o.t,true)};return b};
  if(!fresh&&box.children.length){ // same buttons: update in place, so focus stays
    all.forEach((o,i)=>{const b=$('tool-'+i);b.firstChild.textContent=o.t;b.onclick=()=>{o.f();paint();tools();if('on' in o)TOOL.hold(cur,o.t,true)};if('on' in o)pick(b,o.on)});
    return}
  const nodes=[];if(modes.length>1)nodes.push(el('div',{className:'seg glass'},...modes.map(o=>button(o,all.indexOf(o)))));
  all.forEach((o,i)=>{if(modes.length>1&&'on' in o)return;const b=button(o,i);b.classList.add('glass');nodes.push(b)});
  box.replaceChildren(...nodes)}
function measure(){TOP=Math.round($('bar').getBoundingClientRect().bottom);const t=$('tools');LEFT=getComputedStyle(t).position==='fixed'?Math.round(t.getBoundingClientRect().right):0}
function paint(live){SKETCH[cur].draw();LIGHT?.draw($('c-'+cur),{...SKETCH[cur].light(),live})}
function go(k,n=pal){if(!SKETCH[k])k='wet';if(!PALETTES[n])n='bloom';const moved=k!==cur||!$('tools').children.length;cur=k;pal=n;PAL=PALETTES[n];
  const C=PAL.bg?PAL:FIRST[k];for(const v of['bg','ink'])document.body.style.setProperty('--'+v,C[v]);
  document.body.dataset.s=k;KINDS.forEach(x=>pick($('t-'+x),x===k));
  NAMES.forEach(x=>$('pal-'+x).setAttribute('aria-checked',x===n));$('swatch').style.background=dots(n);
  $('how').textContent=SKETCH[k].say;$('credit').hidden=k!=='weave';$('say').textContent=SKETCH[k].hint;$('say').classList.toggle('gone',seen.has(k));
  if(moved){tools(true);TOOL.hold(k,SKETCH[k].tools().find(o=>o.on)?.t,false)}measure();SKETCH[k].resize();paint()}
const dots=n=>{const P=PALETTES[n],c=P.bare?[P.main,...P.pigs]:P.bg?[P.bg,P.main,P.accent]:['#f0301c','#f5a9cb','#1d35f2','#8fd3ea'];return`conic-gradient(${c.map((x,i)=>`${x} ${i/c.length*100}% ${(i+1)/c.length*100}%`).join(',')})`};
KINDS.forEach(k=>$('t-'+k).onclick=()=>{go(k);put()});
$('pals').append(...NAMES.map(n=>{const i=el('i');i.style.background=dots(n);const b=el('button',{id:'pal-'+n},i,el('span',{textContent:PALETTES[n].name}),el('em',{textContent:'✓',ariaHidden:'true'}));b.setAttribute('role','menuitemradio');
  b.onclick=()=>{go(cur,n);put()};return b}));
// menus: one open at a time, closed by a press outside or Escape
const MENUS=[['colours','pals'],['info','about']];
const menu=(id)=>MENUS.forEach(([b,m])=>{const open=m===id&&$(m).hidden;$(m).hidden=!open;$(b).setAttribute('aria-expanded',open)});
MENUS.forEach(([b,m])=>$(b).onclick=()=>menu(m));
addEventListener('pointerdown',e=>{if(!e.target.closest('.menu,#colours,#info'))menu(null);if(e.target.id==='c-'+cur){seen.add(cur);$('say').classList.add('gone')}},true);
addEventListener('keydown',e=>{if(e.key==='Escape'){const o=MENUS.find(([,m])=>!$(m).hidden);if(o){menu(null);$(o[0]).focus()}}});
const put=()=>{location.hash=cur+'-'+pal};
// the address is #sketch-palette, for example #weave-gum
function read(){const[k,n]=location.hash.slice(1).split('-');go(k,n||pal)}
addEventListener('hashchange',()=>{if(location.hash.slice(1)!==cur+'-'+pal)read()});
function frame(t){const dt=Math.min(.05,(t-last)/1000||0);last=t;acc+=dt;let i=0;
  while(acc>=1/60&&i++<3){SKETCH[cur].step(1/60);acc-=1/60}if(acc>.1)acc=0;
  if(i)paint(true);requestAnimationFrame(frame)}
const fonts=Promise.all(['700 40px Inter','600 14px Inter','20px "Nothing You Could Do"'].map(f=>document.fonts.load(f))).catch(()=>{});
Promise.race([fonts,new Promise(r=>setTimeout(r,2500))]).then(()=>{read();
  const ro=new ResizeObserver(()=>{measure();SKETCH[cur].resize();paint()});ro.observe(document.querySelector('main'));requestAnimationFrame(frame)});
}
