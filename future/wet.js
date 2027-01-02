// WET: the sentence in wet clay on the wall. Kept plain: black clay, white wall, and one colour for every touch. Every glyph is a polyline whose points can be pushed.
{
const cv=document.getElementById('c-wet'),g=cv.getContext('2d');
let W=0,H=0,D=1,s=80,pts=[],drips=[],tool='smear',clock=0;
function build(){
  ({w:W,h:H,d:D}=size(cv));const f=layout(g,W,H);s=f.s;pts=[];drips=[];
  f.lines.forEach((l,n)=>l.forEach(o=>{let x=f.side+o.x;const base=f.top+(n+.86)*s*1.1;
    for(const ch of o.w){const ltr={pig:0},q=GLYPHS[ch]||GLYPHS['-'];
      for(const c of q[1]){const N=c.length/2,F=()=>new Float32Array(N),p={n:N,ltr,x:F(),y:F(),vx:F(),vy:F()};
        for(let k=0;k<N;k++){p.x[k]=x+c[k*2]*s/1000;p.y[k]=base+c[k*2+1]*s/1000}pts.push(p)}
      x+=q[0]*s/1000}}));
}
function resize(){const r=cv.getBoundingClientRect();if(W!==r.width||Math.abs(H-r.height)>1)build();draw()}
function smear(x,y,dx,dy){
  const R=clamp(W*.06,34,76),m=Math.hypot(dx,dy);if(!m)return;
  for(const p of pts)for(let k=0;k<p.n;k++){const ax=p.x[k]-x,ay=p.y[k]-y,q=(ax*ax+ay*ay)/(R*R);if(q>=1)continue;
    const f=(1-q)*(1-q)*.85;p.x[k]+=dx*f;p.y[k]+=dy*f;p.vx[k]+=dx*f*.2;p.vy[k]+=dy*f*.2;if(f*m>.5)p.ltr.pig=1}
}
// A drip starts at the lower edge of the clay under the finger and runs down, slower and slower.
function drip(x,y){
  if(drips.some(d=>Math.abs(d.x-x)<s*.27&&Math.abs(d.y-y)<s*.5))return;
  const w=s*.095;let low=-1e9;
  for(const p of pts)for(let k=0;k<p.n;k++)if(Math.abs(p.x[k]-x)<w*1.5&&p.y[k]>y-s*.2&&p.y[k]<y+s*.45)low=Math.max(low,p.y[k]);
  if(low<0)return;const on=[];
  for(const p of pts)for(let k=0;k<p.n;k++){const a=(p.x[k]-x)/w,f=Math.exp(-a*a*a*a);if(f>.02&&Math.abs(p.y[k]-low)<s*.09){on.push([p,k,f]);p.ltr.pig=1}}
  drips.push({x,y,on,v:s*(.35+Math.random()*.45)});
}
drag(cv,{
  down(x,y){tool==='smear'?smear(x,y,0,5):drip(x,y)},
  move(x,y,dx,dy,on){cv.style.cursor=tool==='smear'?'grab':'crosshair';if(!on)return;
    const n=Math.ceil(Math.hypot(dx,dy)/14)||1;for(let i=1;i<=n;i++){const a=x-dx+dx*i/n,b=y-dy+dy*i/n;tool==='smear'?smear(a,b,dx/n,dy/n):drip(a,b)}}});
function step(dt){
  clock+=dt;for(const p of pts)for(let k=0;k<p.n;k++){p.x[k]+=p.vx[k];p.y[k]+=p.vy[k];p.vx[k]*=.88;p.vy[k]*=.88}
  for(const d of drips){if(d.v<1)continue;for(const[p,k,f]of d.on)p.y[k]+=d.v*dt*f;d.v*=Math.exp(-dt*.8)}
}
const COL=()=>{const P=palFor('wet');return P.bg?{bg:P.bg,main:P.main}:{bg:'#f3efe9',main:'#f0301c'}};
function draw(){ // flat colour only; light.js turns it into clay
  const C=COL(),groups=new Map;g.setTransform(D,0,0,D,0,0);g.clearRect(0,0,W,H);clearNotes(W,H,D);
  for(const p of pts){const q=PAL.bare?slot(p.ltr.pig):0;let P=groups.get(q);if(!P)groups.set(q,P=new Path2D);
    for(let k=0;k<=p.n;k++){const i=k%p.n,a=STILL?0:s*.012,x=p.x[i]+Math.sin(p.y[i]*.021+clock*1.3)*a,y=p.y[i]+Math.sin(p.x[i]*.017+clock*1.7)*a;k?P.lineTo(x,y):P.moveTo(x,y)}}
  for(const[q,P]of groups){g.fillStyle=q?pig(q):C.main;g.fill(P)}
}
SKETCH.wet={light(){return{kind:0,wall:COL().bg,lift:clamp(s*.1,4,10),round:clamp(s*.11,4,10),blur:clamp(s*.085,3,9),soft:12}},resize,step,draw,
  hint:'Smear it.',
  say:'The clay never dries.',
  tools:()=>[{t:'Smear',on:tool==='smear',f(){tool='smear'}},{t:'Drip',on:tool==='drip',f(){tool='drip'}},{t:'Start over',f:build}]};
}
