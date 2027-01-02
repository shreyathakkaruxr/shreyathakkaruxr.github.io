// WEAVE: nothing is printed. Each letter is the weft passing over the warp at that crossing.
// The weft is one continuous thread, so a pull unpicks the row and then runs on into the next.
{
const cv=document.getElementById('c-weave'),g=cv.getContext('2d');
// A word as a grid of crossings: the homepage's sans drawn 20 threads tall, kept wherever it covers a crossing.
const F=20,F2=14,LEAD2=17,bits={};
function word(w,F=20,LEAD=24){const key=w+F;if(bits[key])return bits[key];const c=document.createElement('canvas'),x=c.getContext('2d',{willReadFrequently:true});
  x.font='700 '+F+'px '+SANS;const n=Math.ceil(x.measureText(w).width);c.width=n+2;c.height=LEAD;x.font='700 '+F+'px '+SANS;x.fillText(w,1,Math.round(F*.85));
  const d=x.getImageData(0,0,n+2,LEAD).data,on=[];for(let r=0;r<LEAD;r++)for(let k=0;k<n+2;k++)if(d[(r*(n+2)+k)*4+3]>120)on.push([r,k]);
  return bits[key]={w:n+1,on}}
const cells=(w,...z)=>word(w,...z).w;
const LEAD=24,GAP=5,YARN='#fff0d2',MINE='#ffd21f',WARP='#4a1038';
let W=0,H=0,D=1,S=9,NC=0,NR=0,x0=0,y0=0,up,own,on,X,Y,px,py,patches=[],tool='pull',held=null,ropes=[],clock=0,fringe=0,credit=[0,0],rod={y:0,r:9,x:0,w:0};
const at=(r,c)=>r*NC+c;
function stamp(w,r,c,put){for(const[i,j]of word(w).on)put(r+i,c+j);return c+word(w).w}
function build(){
  ({w:W,h:H,d:D}=size(cv));const words=wordsOf(LINE),pad=W<600?4:8;fringe=clamp(H*.11,36,80);
  const side=W<600?20:clamp(W*.045,34,64);let L,M;rod.r=W<600?6.5:9.5;const head=rod.r*2+(W<600?16:22);
  const wrap=(ws,max,gap,...z)=>{let x=0;const L=[[]];for(const o of ws){const m=cells(o.w,...z);if(m>max)return null;if(x&&x+m>max){L.push([]);x=0}L.at(-1).push({...o,x,m});x+=m+gap}return L};
  // the second line is woven smaller, under the first, with room left for its credit
  let rows=0;for(S=10;S>1.5;S-=.1){NC=Math.floor((W-LEFT-side*2)/S);NR=Math.floor((H-TOP-head-fringe-20)/S);
    L=wrap(words,NC-pad*2,GAP);M=wrap(wordsOf(SECOND),NC-pad*2,4,F2,LEAD2);rows=L&&M?L.length*LEAD+5+M.length*LEAD2+Math.ceil(24/S):1e9;if(rows+pad<=NR)break}
  const n=NC*NR;x0=LEFT+(W-LEFT-(NC-1)*S)/2;y0=TOP+8+head+S/2;rod.y=TOP+8+rod.r;const o=W<600?14:28;rod.x=x0-o;rod.w=(NC-1)*S+o*2;
  up=new Uint8Array(n);own=new Uint8Array(n);on=new Uint8Array(n).fill(1);X=new Float32Array(n);Y=new Float32Array(n);px=new Float32Array(n);py=new Float32Array(n);
  for(let r=0;r<NR;r++)for(let c=0;c<NC;c++){X[at(r,c)]=x0+c*S;Y[at(r,c)]=y0+r*S}
  const top=Math.round((NR-rows)/2)+1;patches=[];held=null;ropes=[];
  L.forEach((l,i)=>{const r=top+i*LEAD;l.forEach(o=>stamp(o.w,r,pad+o.x,(a,b)=>{up[at(a,b)]=1}));
    const k=l.filter(o=>o.loop);if(k.length){const a=pad+k[0].x,z=pad+k.at(-1).x+cells(k.at(-1).w.replace(',',''));patches.push({r,c:a,h:LEAD,w:z-a,lead:k[0].w==='trend'?0:cells('trend')+GAP})}});
  const r2=top+L.length*LEAD+5;M.forEach((l,i)=>l.forEach(o=>{for(const[a,b]of word(o.w,F2,LEAD2).on)up[at(r2+i*LEAD2+a,pad+o.x+b)]=1}));
  credit=[x0+(pad+1)*S,y0+(r2+M.length*LEAD2)*S+18];loop();slide(true);place();
}
const inPatch=(r,c)=>patches.some(p=>r>=p.r&&r<p.r+p.h&&c>=p.c&&c<p.c+p.w);
// "trend cycle" keeps reweaving itself sideways, so nothing done to it lasts
let LOOP=1;const band=new Set;
function loop(){LOOP=cells('trend')+cells('cycle')+GAP*2;band.clear();const put=(r,c)=>band.add(r*1000+c);stamp('cycle',0,stamp('trend',0,0,put)+GAP,put)}
let tick=-1;
function slide(force){const t=STILL?0:Math.floor(Math.max(0,clock%(LOOP/15+3)-3)*15)%LOOP;if(t===tick&&!force)return;tick=t;
  for(const p of patches)for(let r=0;r<p.h;r++)for(let c=0;c<p.w;c++){const k=at(p.r+r,p.c+c);up[k]=band.has(r*1000+(c+p.lead+t)%LOOP)?1:0;on[k]=1;own[k]=0}}
function place(){ // resting position plus whatever the held thread is puckering now
  px.set(X);py.set(Y);if(held)pucker(px,py,1);
  if(!STILL)for(let c=0;c<NC;c++)for(let r=0;r<NR;r++){const k=at(r,c);if(!on[k])px[k]+=Math.sin(clock*2.2+c*1.7+r*.25)*S*.12}
}
function pucker(ax,ay,f){
  const{r,c,x,y}=held,gx=x0+c*S,gy=y0+r*S,dx=x-gx,dy=y-gy,m=Math.hypot(dx,dy)||1,a=Math.min(m*.3,S*14)*f,ux=dx/m,uy=dy/m;
  for(let i=Math.max(0,r-28);i<Math.min(NR,r+29);i++){const v=Math.exp(-((i-r)**2)/104);
    for(let j=0;j<NC;j++){const d=j-c,e=Math.exp(-Math.abs(d)/26)*v,k=at(i,j);
      ax[k]+=-Math.sign(d)*a*e*Math.min(1,Math.abs(d)/8)*.9+ux*a*.45*e;ay[k]+=uy*a*.6*e}
    for(let j=c+1;j<NC;j++)ax[at(i,j)]=Math.max(ax[at(i,j)],ax[at(i,j-1)]+S*.34);
    for(let j=c-1;j>=0;j--)ax[at(i,j)]=Math.min(ax[at(i,j)],ax[at(i,j+1)]-S*.34)}
}
function near(x,y){let b=-1,d=1e9;for(let k=0;k<px.length;k++){const q=(px[k]-x)**2+(py[k]-y)**2;if(q<d){d=q;b=k}}return d<(S*3+6)**2?b:-1}
function grab(x,y){const k=near(x,y);if(k<0)return;const r=k/NC|0,c=k%NC;if(!on[k])return;
  const rope={pig:pigment(),n:[],r,c,out:0,seg:Math.max(8,S*1.6)};for(let i=0;i<4;i++)rope.n.push({x:px[k],y:py[k],ox:px[k],oy:py[k]});
  ropes.push(rope);if(ropes.length>7)ropes.shift();held={r,c,x,y,rope,len:0}}
function unpick(rope,count){ // walk the weft: right on even rows, left on odd rows, then down
  while(count>0){if(rope.r>=NR)return;const k=at(rope.r,rope.c);
    if(on[k]&&!inPatch(rope.r,rope.c)){on[k]=0;up[k]=0;own[k]=0;rope.out+=S*.5;count--}
    rope.c+=rope.r%2?-1:1;if(rope.c<0||rope.c>=NC){rope.r++;rope.c=clamp(rope.c,0,NC-1)}}
  while(rope.out>rope.seg&&rope.n.length<300){rope.out-=rope.seg;const a=rope.n[0];rope.n.splice(1,0,{x:a.x+(Math.random()-.5)*4,y:a.y+2,ox:a.x,oy:a.y})}
}
function weave(x,y){const R=Math.max(S*2.3,8);for(let k=0;k<px.length;k++){if((px[k]-x)**2+(py[k]-y)**2>R*R)continue;
  if(!inPatch(k/NC|0,k%NC)){on[k]=1;up[k]=1;own[k]=pigment()}}}
drag(cv,{down(x,y){tool==='pull'?grab(x,y):weave(x,y)},
  move(x,y,dx,dy,press){cv.style.cursor=tool==='pull'?(held?'grabbing':'grab'):'crosshair';if(!press)return;
    if(held){held.x=x;held.y=y}else if(tool==='weave'){const n=Math.ceil(Math.hypot(dx,dy)/S)||1;for(let i=1;i<=n;i++)weave(x-dx+dx*i/n,y-dy+dy*i/n)}},
  up(){if(held){pucker(X,Y,.6);held=null}}});
function step(dt){
  clock+=dt;slide();
  if(held){const d=Math.hypot(held.x-(x0+held.c*S),held.y-(y0+held.r*S))/S;held.len+=clamp((d-9)*9,0,640)*dt;const k=Math.floor(held.len);held.len-=k;unpick(held.rope,k)}
  place();
  for(const o of ropes){const n=o.n,own=held?.rope===o,root=Math.min(o.r,NR-1)*NC+o.c,last=n.length-1;
    n.forEach((p,i)=>{const vx=(p.x-p.ox)*.96,vy=(p.y-p.oy)*.96;p.ox=p.x;p.oy=p.y;p.x+=vx;p.y+=vy+.32});
    for(let it=0;it<10;it++){n[0].x=px[root];n[0].y=py[root];if(own){n[last].x=held.x;n[last].y=held.y}
      for(let i=0;i<last;i++){const a=n[i],b=n[i+1],x=b.x-a.x,y=b.y-a.y,l=Math.hypot(x,y)||1;if(l<o.seg)continue;
        const f=(l-o.seg)/l*.5;a.x+=x*f;a.y+=y*f;b.x-=x*f;b.y-=y*f}
      n.forEach((p,i)=>{const fl=H-4-(i*7%11);if(p.y>fl){p.y=fl;p.ox=p.x-(p.x-p.ox)*.3}p.x=clamp(p.x,3,W-3)})}
    n[0].x=px[root];n[0].y=py[root];if(own){n[last].x=held.x;n[last].y=held.y}}
}
// A turned oak rod on two nails. Every few warp threads gather into one loop that goes over it and carries the cloth.
function hang(C){
  const n=notes,{x,y,r,w}=rod,o=x0-x,N=r*.62;n.save();
  const wood=n.createLinearGradient(0,y-r,0,y+r);[[0,'#e3c08d'],[.22,'#d9b27b'],[.6,'#b98a52'],[1,'#7d5730']].forEach(([a,c])=>wood.addColorStop(a,c));
  n.save();shade(6,-24,15,.34);n.fillStyle='#8d6438';n.beginPath();n.roundRect(x,y-r,w,r*2,r*.55);n.fill();n.restore();
  n.fillStyle=wood;n.beginPath();n.roundRect(x,y-r,w,r*2,r*.55);n.fill();n.clip();
  for(let i=0;i<9;i++){const v=y-r+(i+.5)*r*2/9+Math.sin(i*7)*.8;n.strokeStyle=`rgba(92,58,24,${.10+.12*Math.abs(Math.sin(i*3.7))})`;n.lineWidth=.6+.5*Math.abs(Math.cos(i*5));n.beginPath();n.moveTo(x,v);for(let q=0;q<=w;q+=40)n.lineTo(x+q,v+Math.sin(q*.011+i*2)*1.1);n.stroke()}
  for(const e of[x,x+w-r*.7]){n.fillStyle='rgba(70,42,16,.22)';n.fillRect(e,y-r,r*.7,r*2)}
  n.restore();
  const B=Math.max(4,Math.round(24/S)),thin=new Path2D(),fat=new Path2D(),low=y+r;
  for(let c=0;c<NC;c+=B){const e=Math.min(NC-1,c+B-1),m=(px[c]+px[e])/2;
    for(let k=c;k<=e;k+=Math.max(1,Math.round(3/S))){thin.moveTo(px[k],py[k]-S/2+1);thin.quadraticCurveTo((px[k]+m*2)/3,low+5,m,low+1)}
    fat.moveTo(m,low+4);fat.lineTo(m+.6,y-r-.5)}
  n.lineCap='round';const T=clamp(S*1.15,3.4,6.5),go=(P,w,c)=>{n.lineWidth=w;n.strokeStyle=c;n.stroke(P)};
  n.save();shade(3,1,3,.3);go(thin,1.5,mix(C.bare,'#000000',.1));n.restore();go(thin,.7,C.hi);
  const wrap=n.createLinearGradient(0,y-r,0,low+4);[[0,C.hi],[.35,C.warp],[1,mix(C.warp,'#6b5836',.55)]].forEach(([a,c])=>wrap.addColorStop(a,c));
  n.save();shade(3,2,1,.45);go(fat,T,mix(C.warp,'#5e4c2c',.7));n.restore();go(fat,T-1.2,wrap);n.setLineDash([1.2,2]);n.lineCap='butt';go(fat,T-1.6,'rgba(94,76,44,.28)');n.setLineDash([]);
  nail(x+o*.42,low+N*.7,N,1);nail(x+w-o*.42,low+N*.7,N,4);
}
function line(P,w,c){g.lineWidth=w;g.strokeStyle=c;g.stroke(P)}
function draw(){
  g.setTransform(D,0,0,D,0,0);const Q=PAL,C=Q.bg?{bg:Q.bg,warp:Q.cloth||Q.main,hi:Q.bare?Q.loom.hi:mix(Q.main,Q.light,.3),under:mix(Q.main,Q.bg,.5),sh:Q.bare?Q.loom.sh:Q.deep,yarn:Q.bare?Q.loom.yarn:Q.type,mine:Q.accent,edge:mix(Q.type,'#000000',.55),bare:Q.bare?Q.loom.bare:mix(Q.main,Q.bg,.12)}
    :{bg:'#8fd3ea',warp:WARP,hi:'#74275a',under:'#c9a98f',sh:'#2b0620',yarn:YARN,mine:MINE,edge:'#7c3b46',bare:'#74275a'};
  const Ms=pigs().map(()=>new Path2D()),L=new Path2D();
  g.clearRect(0,0,W,H);clearNotes(W,H,D);notes.font='19px '+HAND;notes.textAlign='left';notes.fillStyle=Q.bg?Q.type:YARN;notes.fillText(CREDIT,...credit);hang(C);g.lineCap='butt';g.lineJoin='round';
  const weft=new Path2D(),full=new Path2D(),bare=new Path2D(),A=new Path2D(),twA=new Path2D(),sh=new Path2D();
  for(let r=0;r<NR;r++)for(let c=0;c<NC-1;c++){const k=at(r,c);if(on[k]&&on[k+1]){weft.moveTo(px[k],py[k]);weft.lineTo(px[k+1],py[k+1])}}
  const h=S/2;
  for(let c=0;c<NC;c++){let mode=null;
    for(let r=0;r<NR;r++){const k=at(r,c),P=on[k]?full:bare,ya=r?(py[k]+py[k-NC])/2:py[k]-h,xa=r?(px[k]+px[k-NC])/2:px[k],yb=r<NR-1?(py[k]+py[k+NC])/2:py[k]+h,xb=r<NR-1?(px[k]+px[k+NC])/2:px[k];
      if(mode!==P){P.moveTo(xa,ya);mode=P}P.lineTo(px[k],py[k]);P.lineTo(xb,yb)}
    // loose warp ends hang below: not woven yet
    const k=at(NR-1,c),x=px[k],y=py[k]+h,l=fringe*(.62+.3*Math.abs(Math.sin(c*12.9))),s=STILL?0:Math.sin(clock*1.4+c*.35)*5;
    bare.moveTo(x,y);bare.quadraticCurveTo(x+s*.2,y+l*.5,x+s+Math.sin(c*5)*3,y+l)}
  for(let r=0;r<NR;r++)for(let c=0;c<NC;c++){const k=at(r,c);if(!up[k]||!on[k])continue;
    const P=own[k]?Ms[slot(own[k])-1]:Q.bare&&inPatch(r,c)?L:A,l=c?(px[k]+px[k-1])/2:px[k]-h,q=c<NC-1?(px[k]+px[k+1])/2:px[k]+h,la=c?(py[k]+py[k-1])/2:py[k],qa=c<NC-1?(py[k]+py[k+1])/2:py[k];
    const a=c&&up[k-1]?0:S*.16,b=c<NC-1&&up[k+1]?0:S*.16;
    P.moveTo(l-a,la);P.lineTo(px[k],py[k]);P.lineTo(q+b,qa);sh.moveTo(l-a,la+S*.14);sh.lineTo(q+b,qa+S*.14);
    twA.moveTo(px[k]-S*.2,py[k]+S*.34);twA.lineTo(px[k]+S*.2,py[k]-S*.34)}
  line(weft,S*.5,C.under);line(full,S*.94,mix(C.warp,'#000000',.38));line(full,S*.62,C.warp);line(full,S*.26,C.hi);line(bare,Math.max(1.2,S*.2),C.bare);
  line(sh,S*.92,C.sh);line(A,S*.86,mix(C.yarn,'#000000',.3));line(A,S*.5,C.yarn);line(A,S*.18,mix(C.yarn,'#ffffff',.2));if(Q.bare){line(L,S*.86,mix(trend(),'#000000',.28));line(L,S*.5,trend())}Ms.forEach((M,i)=>{const c=Q.bare?pigs()[i]:C.mine;line(M,S*.86,mix(c,'#000000',.3));line(M,S*.5,c);line(M,S*.18,mix(c,'#ffffff',.25))});line(twA,Math.max(.7,S*.09),'rgba(90,30,40,.38)');
  g.lineCap='round';const ROPE=clamp(S*.95,3.5,7);
  for(const o of ropes){if(o.n.length<2)continue;const P=new Path2D(),n=o.n;P.moveTo(n[0].x,n[0].y);
    for(let i=1;i<n.length-1;i++)P.quadraticCurveTo(n[i].x,n[i].y,(n[i].x+n[i+1].x)/2,(n[i].y+n[i+1].y)/2);P.lineTo(n.at(-1).x,n.at(-1).y);
    const y=Q.bare?pig(o.pig):C.yarn;line(P,ROPE+2,Q.bare?mix(y,'#000000',.4):C.edge);line(P,ROPE,mix(y,'#000000',.12));line(P,ROPE*.4,mix(y,'#ffffff',.18))}
}
SKETCH.weave={light(){return{kind:3,wall:PAL.paper||PAL.bg||'#8fd3ea',lift:clamp(W*.04,22,50),round:4,blur:1.6,soft:5,sun:SUN}},resize(){const r=cv.getBoundingClientRect();if(W!==r.width||Math.abs(H-r.height)>1)build();draw()},step,draw,
  hint:'Pull a thread and hold.',
  say:'The letters are only threads crossing. Pull one far and hold, and the sentence comes undone. Then weave your own thread in.',
  tools:()=>[{t:'Pull',on:tool==='pull',f(){tool='pull'}},{t:'Weave',on:tool==='weave',f(){tool='weave'}},{t:'Start over',f:build}]};
}
