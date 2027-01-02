// HAIR: the sentence is a pelt. Each strand remembers how it was combed (rx,ry) and its length.
{
const cv=document.getElementById('c-hair'),g=cv.getContext('2d');
let W=0,H=0,D=1,n=0,A,s=80,under,tool='comb',clock=0,clips=[],pile,lines=[];
const FONT=SANS,B=7,ROWS=26;
const FUR=['#8f1d05','#b42c06','#d63f0a','#f0560f','#ff7220','#ff9440','#ffc07a'];
const ramp=(d,m,l)=>[d,mix(d,m,.35),mix(d,m,.7),m,mix(m,l,.3),mix(m,l,.62),l];
const ramp1=c=>ramp(mix(c,'#000000',.42),c,mix(c,'#ffffff',.5));
function build(){
  ({w:W,h:H,d:D}=size(cv,1.75));
  const f=layout(g,W,H),{side,top}=f;s=f.s;
  under=document.createElement('canvas');under.width=Math.ceil(W);under.height=Math.ceil(H);
  const u=under.getContext('2d',{willReadFrequently:true});u.font='700 '+s+'px '+FONT;u.textBaseline='alphabetic';
  lines=[];f.lines.forEach((l,i)=>l.forEach(o=>{u.fillStyle=o.loop?'#00f':'#f00';const y=top+(i+.86)*s*1.1;
    u.fillText(o.w,side+o.x,y);lines.push([o.w,side+o.x,y,s])}));
  const px=u.getImageData(0,0,under.width,under.height).data,w=under.width;
  let area=0;for(let i=3;i<px.length;i+=4)if(px[i]>128)area++;
  const N=W<600?12000:22000,c=Math.sqrt(area/N),R=[];
  for(let y=0;y<H;y+=c)for(let x=0;x<W;x+=c){const X=x+Math.random()*c,Y=y+Math.random()*c,i=((Y|0)*w+(X|0))*4;
    if(px[i+3]>128)R.push([X,Y,px[i+2]>128?1:0])}
  n=R.length;const F=()=>new Float32Array(n);
  A={x:F(),y:F(),loop:new Uint8Array(n),rx:F(),ry:F(),cx:F(),cy:F(),vx:F(),vy:F(),len:F(),max:F(),r:F(),pig:new Uint8Array(n)};
  R.forEach(([x,y,l],i)=>{A.x[i]=x;A.y[i]=y;A.loop[i]=l;A.r[i]=Math.random();
    A.rx[i]=A.cx[i]=(Math.random()-.5)*.7;A.ry[i]=A.cy[i]=.55+Math.random()*.4;
    A.max[i]=A.len[i]=s*(.10+.08*Math.random())});
  sweepLayer();
}
// The floor: every clipping that lands stays for the whole visit, through Start over, other tabs, palettes and a reload.
// Each is [x as a fraction of the width, height above the floor, angle, length, shade, pigment].
const KEY='future-md-hair',MAX=24000;let floor=[],drawn=0,layer=null,shown='',saveAt=0;
try{const a=JSON.parse(sessionStorage.getItem(KEY));if(Array.isArray(a))floor=a.filter(c=>Array.isArray(c)&&c.length===6&&c.every(Number.isFinite)).slice(-MAX)}catch{}
const save=()=>{if(!saveAt)return;clearTimeout(saveAt);saveAt=0;try{sessionStorage.setItem(KEY,JSON.stringify(floor))}catch{}};
addEventListener('pagehide',save);
const raise=(k,a)=>{for(let j=-3;j<=3;j++)if(pile[k+j]!==undefined)pile[k+j]=Math.min(H*.11,pile[k+j]+a)};
function sweepLayer(){pile=new Float32Array(Math.ceil(W/4)+1);drawn=0;layer=document.createElement('canvas');layer.width=Math.max(1,Math.round(W*D));layer.height=Math.max(1,Math.round(H*.3*D));
  for(const c of floor)raise(clamp(c[0]*W/4|0,0,pile.length-1),.07)}
function land(c){let k=clamp(c.x/4|0,0,pile.length-1);
  for(let i=0;i<14;i++){const l=pile[k-5]??1e9,r=pile[k+5]??1e9,m=Math.min(l,r);if(m>pile[k]-2.5)break;k+=l<r?-5:5;c.x=k*4+2+Math.random()*2} // hair slides down a steep heap
  const full=pile[k]>=H*.109; // a full heap takes new hair anywhere inside it
  floor.push([+clamp(c.x/W,0,1).toFixed(4),+(2+pile[k]*(full?Math.random():1)).toFixed(1),+(c.a%6.283).toFixed(2),+c.l.toFixed(1),c.c,c.pig]);raise(k,.07);
  if(floor.length>MAX){floor.splice(0,2000);drawn=0}
  if(!saveAt)saveAt=setTimeout(save,1500)}
function strands(g,list,RAMPS,bare){const heap=new Map;for(const[x,y,a,l,c,p]of list){const q=RAMPS[bare?slot(p):0][c];let P=heap.get(q);if(!P)heap.set(q,P=new Path2D());
    const u=Math.cos(a)*l/2,v=Math.sin(a)*l/2;P.moveTo(x-u,y-v);P.quadraticCurveTo(x+v*.35,y-u*.35,x+u,y+v)}
  for(const[q,P]of heap){g.strokeStyle=q;g.stroke(P)}}
function paintFloor(RAMPS,bare){const look=JSON.stringify(RAMPS.slice(0,bare?pigs().length+1:1)),q=layer.getContext('2d'),h=H*.3;
  if(look!==shown||!drawn){shown=look;drawn=0;q.setTransform(1,0,0,1,0,0);q.clearRect(0,0,layer.width,layer.height)}
  if(drawn<floor.length){q.setTransform(D,0,0,D,0,0);q.lineCap='round';q.lineWidth=g.lineWidth;
    for(let i=drawn;i<floor.length;i+=600)strands(q,floor.slice(i,i+600).map(c=>[c[0]*W,h-c[1],Math.asin(Math.sin(c[2])*.35),c[3],c[4],c[5]]),RAMPS,bare);drawn=floor.length}
  g.drawImage(layer,0,H-h,W,h)}
function touch(x,y,dx,dy){
  const R=clamp(s*(tool==='comb'?.55:.3),16,70),m=Math.hypot(dx,dy);
  if(tool==='comb'&&m<.3)return;
  for(let i=0;i<n;i++){const ax=A.x[i]+A.cx[i]*A.len[i]*.5-x,ay=A.y[i]+A.cy[i]*A.len[i]*.5-y,q=(ax*ax+ay*ay)/(R*R);if(q>1)continue;
    if(tool==='comb'){const f=(1-q)*clamp(m/9,.1,.8),j=(A.r[i]-.5)*.35,ux=dx/m,uy=dy/m;
      const tx=ux-uy*j,ty=uy+ux*j;A.vx[i]+=(tx-A.cx[i])*f*.35;A.vy[i]+=(ty-A.cy[i])*f*.35;
      if(!A.loop[i]){A.rx[i]+=(tx-A.rx[i])*f;A.ry[i]+=(ty-A.ry[i])*f;if(A.r[i]<f*2.2)A.pig[i]=pigment()}}
    else if(A.len[i]>A.max[i]*.3){
      if(clips.length>=6000)land(clips.shift());
      clips.push({x:A.x[i]+A.cx[i]*A.len[i]*.6,y:A.y[i]+A.cy[i]*A.len[i]*.6,vx:(Math.random()-.5)*2+dx*.05,vy:-Math.random()*1.5,a:Math.random()*6,w:(Math.random()-.5)*.3,l:A.len[i]*.9,c:(A.r[i]*12|0)%B,pig:A.pig[i]});
      if(!A.loop[i])A.pig[i]=pigment();
      A.len[i]=A.max[i]*(.1+.08*A.r[i])}}
}
drag(cv,{down(x,y){touch(x,y,0,0)},move(x,y,dx,dy,on){cv.style.cursor=tool==='comb'?'grab':'crosshair';if(!on)return;
  const k=Math.min(8,Math.ceil(Math.hypot(dx,dy)/16)||1);for(let i=1;i<=k;i++)touch(x-dx+dx*i/k,y-dy+dy*i/k,dx,dy)}});
function step(dt){
  clock+=dt;const t=clock;
  for(let i=0;i<n;i++){let tx=A.rx[i],ty=A.ry[i];
    if(A.loop[i]&&!STILL){ // "trend cycle" restyles itself on a loop and regrows at once
      const a=t*1.5-A.x[i]/s*.8+(A.r[i]-.5)*.5;tx=Math.cos(a);ty=Math.sin(a);A.len[i]+=(A.max[i]-A.len[i])*.03}
    else{const b=Math.sin(t*.9+A.x[i]*.008+A.y[i]*.011)*(STILL?0:.07);tx+=b;ty+=b*.4;
      if(A.len[i]<A.max[i])A.len[i]+=A.max[i]*dt/28*(.6+A.r[i])}
    A.vx[i]=(A.vx[i]+(tx-A.cx[i])*.08)*.78;A.vy[i]=(A.vy[i]+(ty-A.cy[i])*.08)*.78;A.cx[i]+=A.vx[i];A.cy[i]+=A.vy[i]}
  let down=false;for(const c of clips){c.vy+=.16;c.vx*=.98;c.vy*=.985;c.x+=c.vx;c.y+=c.vy;c.a+=c.w;
    if(c.y>H-2-pile[clamp(c.x/4|0,0,pile.length-1)]){land(c);c.rest=down=true}}
  if(down)clips=clips.filter(c=>!c.rest);
}
function draw(){
  g.setTransform(D,0,0,D,0,0);const P0=palFor('hair'),bg=P0.bg||'#f5a9cb',bare=P0.bare,G=bare?pigs().length+2:1;
  const RAMPS=[P0.bg?ramp(P0.deep,P0.main,P0.light):FUR];if(bare){for(const c of pigs())RAMPS.push(ramp1(c));RAMPS.push(ramp1(trend()))}
  g.clearRect(0,0,W,H);clearNotes(W,H,D);
  g.font='700 '+s+'px '+FONT;
  g.fillStyle=P0.bg?(bare?P0.deep:mix(P0.deep,P0.main,.15)):'#7a1a06';for(const[w,x,y,z]of lines){g.font='700 '+z+'px '+FONT;g.fillText(w,x,y)}
  
  g.lineCap='round';g.lineWidth=clamp(s*.0125,.7,1.3);
  // batches: rows from top to bottom, and inside a row one path per shade
  const P=Array.from({length:ROWS*B*G},()=>null);
  for(let i=0;i<n;i++){const l=A.len[i],cx=A.cx[i],cy=A.cy[i],x=A.x[i],y=A.y[i];
    const sh=clamp((2.4+A.r[i]*2.6-(cx*.75+cy*-.2)*1.5+(A.loop[i]?.4:0))|0,0,B-1);
    const r=(clamp(y/H*ROWS|0,0,ROWS-1)*G+(bare?(A.loop[i]?G-1:slot(A.pig[i])):0))*B+sh,p=P[r]||(P[r]=new Path2D()),k=(A.r[i]-.5)*.5*l;
    p.moveTo(x,y);p.quadraticCurveTo(x+cx*l*.55-cy*k,y+cy*l*.55+cx*k-l*.18,x+cx*l,y+cy*l)}
  P.forEach((p,i)=>{if(p){g.strokeStyle=RAMPS[(i/B|0)%G][i%B];g.stroke(p)}});
  paintFloor(RAMPS,bare);strands(g,clips.map(c=>[c.x,c.y,c.a,c.l,c.c,c.pig]),RAMPS,bare);
}
SKETCH.hair={light(){const P=palFor('hair');return{kind:1,wall:P.bg||'#f5a9cb',lift:clamp(s*.2,8,20),round:clamp(s*.11,5,13),blur:2.2,soft:14}},resize(){const o=W,h=H,r=cv.getBoundingClientRect();if(o!==r.width||Math.abs(h-r.height)>1)build();draw()},step,draw,
  hint:'Comb it or cut it.',
  say:'Comb it and it stays combed. Cut it and it grows back in the direction you left it, and the clippings stay on the floor until you sweep.',
  tools:()=>[{t:'Comb',on:tool==='comb',f(){tool='comb'}},{t:'Cut',on:tool==='cut',f(){tool='cut'}},{t:'Start over',f:build},{t:'Sweep',f(){floor=[];clips=[];saveAt=saveAt||1;save();sweepLayer()}}]};
}
