// The central line stays word for word.
const LINE="I'm obsessed with the future — not as a trend cycle, but as a material.";
// The second line is the title of an essay by Karawynn Long, so it always carries its credit.
const SECOND='Language Is a Poor Heuristic for Intelligence',CREDIT='Karawynn Long, 2023',CREDIT_URL='https://karawynn.substack.com/p/language-is-a-poor-heuristic-for';
// The homepage's fonts. SF Pro can't be embedded, so the materials use Inter, the site's own fallback for it.
const SANS='Inter,system-ui,sans-serif',HAND='"Nothing You Could Do",cursive';
const STILL=matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp=(x,a,b)=>x<a?a:x>b?b:x;
const SKETCH={};
// Colour. Each palette: bg page, ink interface, on text on ink, main the material, deep/light its shades,
// type what is printed or woven on it, accent the visitor's mark, year the small dates on the cloth.
const mix=(a,b,t)=>'#'+[1,3,5].map(i=>Math.round(parseInt(a.slice(i,i+2),16)*(1-t)+parseInt(b.slice(i,i+2),16)*t).toString(16).padStart(2,'0')).join('');
const rgb=a=>[1,3,5].map(i=>parseInt(a.slice(i,i+2),16)/255);
const PALETTES={
  // Undyed materials. Touch leaves plant dyes: weld (the lime's old relative), madder, indigo, moss and ochre.
  natural:{name:'Natural',why:'Clay, limestone, fur, linen and wool in their own colours. Touch leaves plant dyes.',
    bg:'#d9d4c8',ink:'#26221c',on:'#dcf26a',main:'#6b3820',deep:'#3a1e10',light:'#c98a5c',type:'#2c251c',accent:'#c4cf3c',year:'#6a5d4a',cloth:'#dccfb4',stone:'#b9ad97',
    bare:true,pigs:['#c4cf3c','#a63d2a','#2f5180','#5f7030','#c8892a'],thread:'#a63d2a',trend:'#857e70',loom:{hi:'#efe6d2',sh:'#8d7f66',yarn:'#3a2a1d',bare:'#8a7552'},
    by:{hair:{main:'#70421f',deep:'#2b1508',light:'#c69a63'}}},
  // From shreyathakkaruxr.github.io: ink, grey and the lime underline are in its CSS, paper is sampled from its pictures.
  home:{name:'Home',why:'Your homepage: ink on white, and the lime highlighter. Touch leaves a highlight.',
    bg:'#ffffff',ink:'#1d1d1f',on:'#dcf26a',main:'#1d1d1f',deep:'#000000',light:'#6e6e73',type:'#1d1d1f',accent:'#dcf26a',year:'#6e6e73',cloth:'#f2efe8',bare:true,loom:{hi:'#fbfaf6',sh:'#8f8c84',yarn:'#1d1d1f',bare:'#a5a19a'},pigs:['#dcf26a'],trend:'#b9b9bf'},
  // Orange is in the site's CSS; red, leaf and marigold are sampled from its pictures.
  bloom:{name:'Home in bloom',why:'The same page, and touch also brings out colours from your project pictures.',
    bg:'#ffffff',ink:'#1d1d1f',on:'#dcf26a',main:'#1d1d1f',deep:'#000000',light:'#6e6e73',type:'#1d1d1f',accent:'#dcf26a',year:'#6e6e73',cloth:'#f2efe8',bare:true,loom:{hi:'#fbfaf6',sh:'#8f8c84',yarn:'#1d1d1f',bare:'#a5a19a'},thread:'#8c3026',paper:'#f5f4f0',pigs:['#dcf26a','#cf450e','#407227','#cc9922','#8f3832']},
  bare:{name:'Bare',why:'No colour until someone touches it. Each touch leaves its own pigment.',
    bg:'#f1f1ee',ink:'#2b2b28',on:'#f1f1ee',main:'#bcbcb5',deep:'#84847c',light:'#e9e9e4',type:'#4b4b46',accent:'#ff4b1f',year:'#4b4b46',cloth:'#dfdfd9',bare:true,pigs:['#ff4b1f','#1f5bff','#ffc400','#e5187f','#00a37a'],loom:{hi:'#f4f4f0',sh:'#a9a9a2',yarn:'#77776f',bare:'#a3a39b'}},
  works:{name:'Roadworks',why:'Hazard orange and tar. The future as something still being built, so mind the edges.',
    bg:'#ff5c0a',ink:'#16110f',on:'#ffb48a',main:'#1d1714',deep:'#000000',light:'#6b564b',type:'#ffffff',accent:'#e4ff3a',year:'#ff9a61'},
  lichen:{name:'Lichen',why:'Dark forest, acid growth and one pink bloom. The future as something you tend.',
    bg:'#123f2c',ink:'#e6ffd0',on:'#123f2c',main:'#b6ee4c',deep:'#4e8a14',light:'#e9ffb5',type:'#0d2e20',accent:'#ff7cc0',year:'#9a0f5f'},
  gum:{name:'Gum',why:'Chewed pink, blood red and a shock of mint. The future as something bodily.',
    bg:'#ffb6d2',ink:'#4d0318',on:'#ffe0ec',main:'#d3123a',deep:'#7d0322',light:'#ff8ea0',type:'#fff0f5',accent:'#35e0c8',year:'#ffd0de'},
  verdigris:{name:'Verdigris',why:'What copper does when time gets at it: green skin, bright metal underneath.',
    bg:'#e4e9e3',ink:'#062b27',on:'#e4e9e3',main:'#0b7466',deep:'#063f38',light:'#6fd0bd',type:'#f2fbf8',accent:'#ff7a3d',year:'#ffc7a8'},
  first:{name:'First sketch',why:'The colours from the first round, a different set for each material.'},
};
const FIRST={wet:{bg:'#f3efe9',ink:'#2a0905',on:'#ffffff'},hair:{bg:'#f5a9cb',ink:'#4a0d12',on:'#ffd9ea'},cloth:{bg:'#d8e04a',ink:'#0b1560',on:'#f3f7c0'},weave:{bg:'#8fd3ea',ink:'#3a0b2b',on:'#e3f6fc'}};
let PAL=PALETTES.bloom,TOP=0,LEFT=0; // where the top bar and the action panel end, so words start clear of both
const palFor=k=>PAL.by?.[k]?{...PAL,...PAL.by[k]}:PAL;
// The handwriting sits on top, unlit, so it stays readable.
const notes=document.getElementById('notes').getContext('2d');
function clearNotes(w,h,d){const c=notes.canvas,W=Math.round(w*d),H=Math.round(h*d);if(c.width!==W||c.height!==H){c.width=W;c.height=H}notes.setTransform(d,0,0,d,0,0);notes.clearRect(0,0,w,h)}
// Palettes marked bare: one pigment per gesture. A mark stores the gesture number (1 to 60, 0 is untouched),
// so the same marks can be shown in any palette's pigments.
let gesture=0;const pigment=()=>(gesture-1)%60+1;
const pigs=()=>PAL.pigs||[PAL.accent],slot=q=>q?(q-1)%pigs().length+1:0,pig=q=>pigs()[slot(q)-1];
// In bare palettes "trend cycle" wears each past Pantone Color of the Year, on a loop. Everything else is coloured by hand.
const TRENDS=[[2022,'#6667ab'],[2023,'#bb2649'],[2024,'#ffbe98'],[2025,'#a47864'],[2026,'#f0eee9'],[2027,'#85ced1']];
const trend=()=>{if(PAL.trend)return PAL.trend;const t=performance.now()/1100,i=Math.floor(t),f=clamp((t-i-.7)/.3,0,1),n=TRENDS.length;return mix(TRENDS[i%n][1],TRENDS[(i+1)%n][1],f)};
// Words of a text. "trend cycle" is made of the same material as the rest; a word with loop:true would recolour and reset itself.
function wordsOf(t){
  const a=t.split(' ').map(w=>({w,loop:false}));
  return a;
}
// Largest size at which the words wrap inside w × h. measure(word) gives its width at size 1.
function fit(words,measure,w,h,lead,space,max){
  const wrap=s=>{
    const L=[[]];let x=0;
    for(const o of words){const m=measure(o.w)*s;if(m>w)return null;
      if(x&&x+m>w){L.push([]);x=0}
      L.at(-1).push({...o,x,m});x+=m+space*s}
    return L};
  let s=max;
  for(;s>10;s*=.975){const L=wrap(s);if(L&&L.length*lead*s<=h)return{s,lines:L}}
  return{s,lines:wrap(s)||[words.map(o=>({...o,x:0,m:0}))]};
}
// Cloth and Weave hang off the wall, so their light comes low from the upper right and throws long shadows, as in the
// picture on the Play page.
const SUN=[.62,-.40,.62];
// What holds things to the wall, drawn on the notes layer in front of the lit material.
function shade(blur,x,y,a){const d=notes.getTransform().a;notes.shadowColor=`rgba(20,16,10,${a})`;notes.shadowBlur=blur*d;notes.shadowOffsetX=x*d;notes.shadowOffsetY=y*d}
function nail(x,y,R,k=0){const g=notes,X=x-R*4.6,Y=y+R*3;
  // the shadow of the shank, and of the head at the end of it
  g.save();g.lineCap='round';g.strokeStyle=g.fillStyle='rgba(50,46,40,.42)';shade(R*.35,0,0,.3);g.lineWidth=R*.62;g.beginPath();g.moveTo(x,y);g.lineTo(X,Y);g.stroke();g.beginPath();g.ellipse(X,Y,R*.95,R*.66,-.58,0,7);g.fill();g.restore();
  const top=g.createRadialGradient(x+R*.38,y-R*.42,R*.05,x,y,R);top.addColorStop(0,'#9a9ca1');top.addColorStop(.35,'#55575d');top.addColorStop(1,'#26272b');g.fillStyle=top;g.beginPath();g.arc(x,y,R,0,7);g.fill()}
// The sentence sits at the same size and place on every wall: left edge, top, type size and lines.
function layout(g,W,H){
  const edge=clamp(W*.055,20,80),side=LEFT?LEFT+28:edge,low=H*.9;g.font='700 100px '+SANS;
  const f=fit(wordsOf(LINE),w=>g.measureText(w).width/100,W-side-edge,(low-TOP)*.89,1.1,.27,H*.3);
  return{s:f.s,lines:f.lines,side,top:TOP+(low-TOP-f.lines.length*f.s*1.1)/2};
}
function size(cv,cap=2){
  const r=cv.getBoundingClientRect(),d=Math.min(devicePixelRatio||1,cap);
  cv.width=Math.round(r.width*d);cv.height=Math.round(r.height*d);
  return{w:r.width,h:r.height,d};
}
// Pointer helper: down/move/up in css pixels, with the distance moved.
function drag(cv,{down,move,up}){
  let id=null,px=0,py=0;
  const at=e=>{const r=cv.getBoundingClientRect();return[e.clientX-r.left,e.clientY-r.top]};
  cv.addEventListener('pointerdown',e=>{if(id!==null)return;id=e.pointerId;try{cv.setPointerCapture(id)}catch{}
    gesture++;[px,py]=at(e);down?.(px,py);e.preventDefault()});
  cv.addEventListener('pointermove',e=>{const[x,y]=at(e);if(id!==null&&e.pointerId!==id)return;
    move?.(x,y,x-px,y-py,id!==null);px=x;py=y});
  const end=e=>{if(e.pointerId===id){id=null;up?.()}};
  cv.addEventListener('pointerup',end);cv.addEventListener('pointercancel',end);
}
