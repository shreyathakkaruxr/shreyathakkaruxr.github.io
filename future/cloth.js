// CLOTH: the sentence is sewn into one linen cloth, and the last letter is still on the needle. Tugging stretches it for good, and cutting drops pieces.
{
const cv=document.getElementById('c-cloth'),gl=cv.getContext('webgl',{antialias:true,alpha:true});
let W=0,H=0,NX=0,NY=0,N=0,P,O,nrm,uv,pin,C=[],cells=[],cellOn,idx=0,tool='tug',held=null,clock=0,tex,TW=0,TH=0,cw=0,ch=0;
const FONT=SANS,BLUE='#1d35f2';
const K=()=>{const P=PAL;return P.bg?{bg:P.bg,cloth:P.cloth||P.main,type:P.type,year:P.year,back:P.cloth?mix(P.cloth,'#000000',.22):P.deep,thread:P.thread||P.type,sh:mix(P.bg,'#000000',P.bare?.13:.28)}
  :{bg:'#d8e04a',cloth:BLUE,type:'#ffffff',thread:'#ffffff',year:'#d8e04a',back:'#121f9e',sh:'#9ea81f'}};
let printed=null,kg=1,free=null,scraps=[],heap=null,stroke=null;const SB=new Float32Array(4*8*700);
const img=document.createElement('canvas'),sewn=document.createElement('canvas');let mtex,pitch=3,Z,ends=null;
let pr,buf={};
if(gl){
  const sh=(t,s)=>{const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(o));return o};
  pr=gl.createProgram();
  gl.attachShader(pr,sh(gl.VERTEX_SHADER,`attribute vec3 p,n;attribute vec2 t;uniform vec2 r,o;varying vec3 N;varying vec2 T;
    void main(){vec2 q=p.xy;q=(q-r*.5)*(1.+p.z*.0006)+r*.5+o;gl_Position=vec4(q.x/r.x*2.-1.,1.-q.y/r.y*2.,-p.z*.0005+(o.x>0.?.5:0.),1.);N=n;T=t;}`));
  gl.attachShader(pr,sh(gl.FRAGMENT_SHADER,`precision mediump float;varying vec3 N;varying vec2 T;uniform sampler2D s,m;uniform vec3 back,thread;uniform vec2 px;uniform float pitch,pins;float rn(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(rn(i),rn(i+vec2(1.,0.)),f.x),mix(rn(i+vec2(0.,1.)),rn(i+1.),f.x),f.y);}
    void main(){vec3 n=normalize(N);float b=n.z;if(b<0.)n=-n;vec3 c=texture2D(s,T).rgb;if(b<0.)c=mix(c,back,.8);vec2 x=T*px;
    // drapery: a crease falls from every nail and softens on the way down
    float a=(T.x*(pins-1.))+(vn(vec2(T.y*3.,7.))-.5)*.05*T.y,f=fract(a+.5)-.5,w=.030+.075*T.y;
    n.x+=f/w*exp(-f*f/(w*w)*1.4)*(.95-.50*T.y)*(.75+.5*rn(vec2(floor(a+.5),3.)));
    n.x+=(vn(vec2(x.x/46.,x.y/170.))-vn(vec2(x.x/46.+.35,x.y/170.)))*.55;n.y+=(vn(vec2(x.x/90.,x.y/60.+9.))-vn(vec2(x.x/90.,x.y/60.+9.35)))*.35;
    // linen: an open, even weave with a few thicker threads
    vec2 q=x/4.2+vec2(vn(vec2(x.y/40.,3.)),vn(vec2(x.x/40.,5.)))*.9;vec2 wv=cos(fract(q)*6.2832);
    float h=max(wv.x,wv.y)*.5+.5,slub=vn(vec2(x.x/70.,floor(q.y)*1.7));
    vec3 lin=c*(.80+.20*h)*(.93+.11*slub)*(.97+.06*vn(x/34.));
    vec3 nl=normalize(n+vec3(-sin(fract(q.x)*6.2832),-sin(fract(q.y)*6.2832),0.)*-.07);
    // the letters: rows of twisted thread, each ending a little unevenly
    float r=x.y/pitch,row=floor(r),fy=fract(r)-.5;vec2 at=vec2(x.x+(rn(vec2(row,2.))-.5)*pitch*.8,(row+.5)*pitch);
    float on=smoothstep(.35,.65,texture2D(m,at/px).r);
    float e=pitch*1.3;vec2 g=vec2(texture2D(m,(at+vec2(e,0.))/px).r-texture2D(m,(at-vec2(e,0.))/px).r,texture2D(m,(at+vec2(0.,e))/px).r-texture2D(m,(at-vec2(0.,e))/px).r);
    float twist=.5+.5*sin((x.x+fy*pitch*1.5)/pitch*5.2+rn(vec2(row,5.))*6.3);
    vec3 red=thread*(.68+.42*cos(fy*3.0))*(.86+.26*twist)*(.92+.16*rn(vec2(row,8.)));
    vec3 ns=normalize(n+vec3(-g.x*.8,-g.y*.8+fy*.75,0.));
    // and the shadow they drop on the linen, and the chalk line still to be sewn
    float dark=max(texture2D(m,(x+vec2(1.5,-1.0)*pitch*.7)/px).r,texture2D(m,(x+vec2(.8,-.5)*pitch*.8)/px).r)*(1.-on);
    float line=texture2D(m,T).b*(1.-on);lin=mix(lin*(1.-.36*dark),vec3(.13,.12,.12),line*.85);
    vec3 alb=b<0.?lin:mix(lin,red,on);vec3 nn=b<0.?nl:normalize(mix(nl,ns,on));
    float l=max(dot(nn,normalize(vec3(.52,-.38,.77))),0.);
    // the top edge rolls forward between the nails and shades what is under it
    float sag=sin(fract(a)*3.1416)*.052,roll=smoothstep(sag+.012,sag-.006,T.y)*smoothstep(0.,.25,sag*12.);
    gl_FragColor=vec4(alb*(.45+.72*l)*(1.-.36*roll),1.);}`));
  gl.linkProgram(pr);gl.useProgram(pr);for(const k of['p','n','t','i','s','si'])buf[k]=gl.createBuffer();
  const q=[];for(let i=0;i<700;i++)q.push(i*4,i*4+2,i*4+1,i*4+1,i*4+2,i*4+3);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,buf.si);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(q),gl.STATIC_DRAW);
  tex=gl.createTexture();mtex=gl.createTexture();
}
function print(){ // the file, as a picture
  printed=PAL;const C=K(),k=kg=Math.min(2,2048/Math.max(cw,ch));TW=img.width=Math.round(cw*k);TH=img.height=Math.round(ch*k);
  const g=img.getContext('2d');g.scale(k,k);g.fillStyle=C.cloth;g.fillRect(0,0,cw,ch);
  const m=clamp(cw*.05,16,56),big=layout(g,W,H).s;g.font='700 100px '+FONT;
  const f=fit(wordsOf(LINE),w=>g.measureText(w).width/100,cw-m*2,ch*.84,1.1,.27,big),y=(ch-f.lines.length*f.s*1.1)/2;
  // the sewing pattern: red is sewn, blue is the outline that waits for the needle
  sewn.width=TW;sewn.height=TH;const q=sewn.getContext('2d');q.scale(k,k);q.fillStyle='#000';q.fillRect(0,0,cw,ch);q.textBaseline='alphabetic';q.font='700 '+f.s+'px '+FONT;q.fillStyle='#f00';pitch=clamp(f.s/27,1.7,3.8);
  const nl=f.lines.length,last=f.lines[nl-1].at(-1),by=y+(nl-1+.86)*f.s*1.1,lx=m+last.x+q.measureText(last.w.slice(0,-2)).width,cy=by-f.s*.19;
  f.lines.forEach((l,i)=>l.forEach(o=>o===last?q.fillText(o.w.slice(0,-2),m+o.x,y+(i+.86)*f.s*1.1):q.fillText(o.w,m+o.x,y+(i+.86)*f.s*1.1)));
  q.save();q.beginPath();q.rect(lx-9,0,cw,cy);q.clip();q.fillText(last.w.slice(-2),lx,by);q.restore();
  q.save();q.globalCompositeOperation='lighter';q.strokeStyle='#00f';q.lineWidth=Math.max(1.1,f.s/62);q.setLineDash([f.s/15,f.s/24]);q.strokeText(last.w.slice(-2),lx,by);q.restore();
  ends={s:f.s,a:[lx+f.s*.12,cy],b:[lx+f.s*.62,Math.min(ch-f.s*.42,by+f.s*.22)]};
  gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,mtex);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,sewn);
  for(const[a,b]of[['WRAP_S','CLAMP_TO_EDGE'],['WRAP_T','CLAMP_TO_EDGE'],['MIN_FILTER','LINEAR'],['MAG_FILTER','LINEAR']])gl.texParameteri(gl.TEXTURE_2D,gl['TEXTURE_'+a],gl[b]);
  gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,tex);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,img);
  for(const[a,b]of[['WRAP_S','CLAMP_TO_EDGE'],['WRAP_T','CLAMP_TO_EDGE'],['MIN_FILTER','LINEAR'],['MAG_FILTER','LINEAR']])gl.texParameteri(gl.TEXTURE_2D,gl['TEXTURE_'+a],gl[b]);
}
let wet=0;const pinsN=()=>W<600?4:6;
function stain(k,r){ // Bare: the hand leaves pigment in the weave
  if(!PAL.bare)return;const g=img.getContext('2d'),x=uv[k*2]*cw,y=uv[k*2+1]*ch,c=pig(pigment()),q=g.createRadialGradient(x,y,0,x,y,r);
  q.addColorStop(0,c);q.addColorStop(.75,c+'d0');q.addColorStop(1,c+'00');g.save();g.globalCompositeOperation='multiply';g.globalAlpha=.22;g.fillStyle=q;g.fillRect(x-r,y-r,r*2,r*2);g.restore();wet=1}
function build(){
  W=cv.getBoundingClientRect().width;({w:W,h:H}=size(cv));
  cw=Math.min(W-LEFT-clamp(W*.07,28,110),1150);ch=H-TOP-clamp(H*.1,44,84);
  const q=Math.sqrt(cw*ch/2700);NX=Math.round(cw/q)+1;NY=Math.round(ch/q)+1;N=NX*NY;
  P=new Float32Array(N*3);O=new Float32Array(N*3);nrm=new Float32Array(N*3);uv=new Float32Array(N*2);pin=new Uint8Array(N);free=new Uint8Array(N);scraps=[];heap=new Float32Array(Math.ceil(W/12)+1);stroke=null;C=[];cells=[];held=null;
  const x0=LEFT+(W-LEFT-cw)/2,y0=TOP+clamp(H*.02,10,20),dx=cw/(NX-1),dy=ch/(NY-1);
  const pins=pinsN();Z=new Float32Array(N);
  for(let j=0;j<NY;j++)for(let i=0;i<NX;i++){const k=j*NX+i;P[k*3]=x0+cw*.014+i*dx*.972;P[k*3+1]=y0+j*dy;{const a=Math.abs(Math.sin(i/(NX-1)*(pins-1)*Math.PI));P[k*3+2]=Z[k]=(1-Math.pow(a,.7))*(26-12*j/NY)+Math.sin(i*.9+j*.1)*2*j/NY}uv[k*2]=i/(NX-1);uv[k*2+1]=j/(NY-1);
    if(i)C.push([k,k-1,dx*1.006,dx]);if(j)C.push([k,k-NX,dy,dy]);
    if(i&&j){const d=Math.hypot(dx,dy);C.push([k,k-NX-1,d,d]);C.push([k-1,k-NX,d,d]);cells.push([k-NX-1,k-NX,k-1,k])}}
  for(let a=0;a<pins;a++)pin[1+Math.round(a*(NX-3)/(pins-1))]=1;
  O.set(P);cellOn=new Uint8Array(cells.length).fill(1);print();
  if(STILL)clock=0;for(let i=0;i<40;i++)phys(1/60);
  gl.bindBuffer(gl.ARRAY_BUFFER,buf.t);gl.bufferData(gl.ARRAY_BUFFER,uv,gl.STATIC_DRAW);index();
}
function index(){const a=[];cells.forEach((c,i)=>{if(cellOn[i])a.push(c[0],c[2],c[1],c[1],c[2],c[3])});idx=a.length;
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,buf.i);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(a),gl.DYNAMIC_DRAW)}
function phys(dt){
  clock+=dt;if(held&&held.n++%7===0&&held.n<260)stain(held.k,clamp(30+Math.hypot(held.x-held.x0,held.y-held.y0)*.55,30,210));
  for(let k=0;k<N;k++){if(pin[k])continue;const a=k*3;
    if(free[k]){ // cut loose: fall, sway, land in a crumpled heap
      const fl=H-8-Math.abs(Math.sin(uv[k*2]*19+1)*Math.cos(uv[k*2+1]*15))*46-(k*37%9);
      if(P[a+1]>=fl-.5){O[a]=P[a]-(P[a]-O[a])*.5;P[a+1]=fl}
      const vx=clamp((P[a]-O[a])*.975,-9,9),vy=clamp((P[a+1]-O[a+1])*.985,-7,12),vz=clamp((P[a+2]-O[a+2])*.95,-4,4);O[a]=P[a];O[a+1]=P[a+1];O[a+2]=P[a+2];
      P[a]+=vx+(P[a+1]<fl-1?Math.sin(clock*3+uv[k*2]*5+uv[k*2+1]*4)*.05:0);P[a+1]=Math.min(fl,P[a+1]+vy+.24);P[a+2]+=vz+(40+Math.sin(k*.7)*16-P[a+2])*.004;continue}
    const wind=STILL?0:Math.sin(clock*1.1+P[a]*.009+P[a+1]*.006)*.035;
    for(let d=0;d<3;d++){const v=(P[a+d]-O[a+d])*.975;O[a+d]=P[a+d];P[a+d]+=v+(d===1?.16:d===2?wind+(Z[k]-P[a+2])*.006:0)}}
  for(let it=0;it<12;it++){
    if(held)for(const[k,ox,oy,f]of held.set){const a=k*3;P[a]+=(held.x+ox-P[a])*f;P[a+1]+=(held.y+oy-P[a+1])*f;P[a+2]+=(70*f-P[a+2])*.2}
    for(const c of C){const a=c[0]*3,b=c[1]*3,x=P[b]-P[a],y=P[b+1]-P[a+1],z=P[b+2]-P[a+2],l=Math.sqrt(x*x+y*y+z*z)||1;
      if(l<c[2]&&(free[c[0]]||l<c[2]*.9&&it%3))continue;
      if(!it&&held&&l>c[2]*1.12)c[2]=Math.min(c[3]*1.7,c[2]+(l-c[2]*1.12)*.12); // it stays stretched
      const pa=pin[c[0]],pb=pin[c[1]],w=pa+pb===2?0:pa||pb?1:.5,f=(l-c[2])/l*w*(l<c[2]?.35:1);
      if(!pa){P[a]+=x*f;P[a+1]+=y*f;P[a+2]+=z*f}if(!pb){P[b]-=x*f;P[b+1]-=y*f;P[b+2]-=z*f}}}
  fall();
}
function grab(x,y){let best=-1,d=1e9;for(let k=0;k<N;k++){const q=Math.hypot(P[k*3]-x,P[k*3+1]-y);if(q<d){d=q;best=k}}
  if(d>40)return;
  const R=34,set=[];for(let k=0;k<N;k++){const ox=P[k*3]-x,oy=P[k*3+1]-y,q=Math.hypot(ox,oy);if(q<R&&!pin[k])set.push([k,ox*.7,oy*.7,(1-q/R)*.9])}
  held={x,y,set,k:best,n:0,x0:x,y0:y}}
// Cutting happens in cloth coordinates, so a cut has no gaps even while the cloth sways.
function onCloth(x,y){let b=0,d=1e9;for(let k=0;k<N;k++){const q=(P[k*3]-x)**2+(P[k*3+1]-y)**2;if(q<d){d=q;b=k}}
  return[uv[b*2]*cw+x-P[b*3]+.013,uv[b*2+1]*ch+y-P[b*3+1]+.017]}
const EDGES=[[1,0],[3,2],[2,0],[3,1],[3,0],[2,1]];
function sever(hit){ // drop every link that hit() picks, turn the cells on the line into scraps
  const gone=new Set;for(const c of C)if(hit(c[0],c[1])){gone.add(c[0]*65536+c[1]);if(c[0]%2)stain(c[0],22)}
  if(!gone.size)return false;
  cells.forEach((c,i)=>{if(cellOn[i]&&EDGES.some(([a,b])=>gone.has(c[a]*65536+c[b]))){cellOn[i]=0;scrap(c)}});
  const need=new Set;cells.forEach((c,i)=>{if(cellOn[i])for(const[a,b]of EDGES)need.add(c[a]*65536+c[b])});
  C=C.filter(c=>need.has(c[0]*65536+c[1]));index();return true}
function loosen(){ // whatever no longer hangs from a pin falls; returns how much came loose
  const near=Array.from({length:N},()=>[]);for(const c of C){near[c[0]].push(c[1]);near[c[1]].push(c[0])}
  const ok=new Uint8Array(N),q=[];for(let k=0;k<N;k++)if(pin[k]){ok[k]=1;q.push(k)}
  while(q.length)for(const m of near[q.pop()])if(!ok[m]){ok[m]=1;q.push(m)}
  let n=0;for(let k=0;k<N;k++)if(!ok[k]&&!free[k]){free[k]=1;if(near[k].length)n++}
  return n}
function cut(a,b){const s=(x1,y1,x2,y2,x,y)=>(x2-x1)*(y-y1)-(y2-y1)*(x-x1);
  return sever((i,j)=>{const x1=uv[i*2]*cw,y1=uv[i*2+1]*ch,x2=uv[j*2]*cw,y2=uv[j*2+1]*ch;
    return s(...a,...b,x1,y1)*s(...a,...b,x2,y2)<0&&s(x1,y1,x2,y2,...a)*s(x1,y1,x2,y2,...b)<0})}
function snip(x,y){const p=onCloth(x,y),l=stroke.p.at(-1);if(l){const far=Math.hypot(p[0]-l[0],p[1]-l[1]),went=Math.hypot(x-stroke.x,y-stroke.y);
    if(far<went*3+40&&cut(l,p)){stroke.cut=true;stroke.fell+=loosen()}}
  stroke.p.push(p);stroke.x=x;stroke.y=y}
function finish(){ // a curved cut that nothing fell from closes itself, so its piece comes out
  const o=stroke;stroke=null;if(!o?.cut||o.fell>3)return;const p=o.p;let A=0;
  p.forEach((a,i)=>{const b=p[(i+1)%p.length];A+=a[0]*b[1]-b[0]*a[1]});if(Math.abs(A/2)<900)return;
  const inside=new Uint8Array(N);for(let k=0;k<N;k++){const x=uv[k*2]*cw,y=uv[k*2+1]*ch;let c=0;
    for(let i=0,j=p.length-1;i<p.length;j=i++)if(p[i][1]>y!==p[j][1]>y&&x<(p[j][0]-p[i][0])*(y-p[i][1])/(p[j][1]-p[i][1])+p[i][0])c^=1;inside[k]=c}
  sever((i,j)=>inside[i]!==inside[j]);loosen()}
function scrap(c){const a=c[0]*3,d=c[3]*3;if(scraps.length>=700)scraps.shift();
  scraps.push({x:(P[a]+P[d])/2,y:(P[a+1]+P[d+1])/2,vx:(Math.random()-.5)*2.4,vy:-Math.random()*1.6,c,w:cw/(NX-1)*.5,h:ch/(NY-1)*.5,
    a:0,b:0,g:0,va:(Math.random()-.5)*.26,vb:(Math.random()-.5)*.3,vg:(Math.random()-.5)*.12,rest:false})}
function fall(){for(const s of scraps){if(s.rest)continue;s.vy=Math.min(4.6,s.vy+.15);s.vx=s.vx*.985+Math.sin(s.a*2)*.07;s.x+=s.vx;s.y+=s.vy;s.a+=s.va;s.b+=s.vb;s.g+=s.vg;
  const k=clamp(s.x/12|0,0,heap.length-1),fl=H-5-heap[k];if(s.y>fl){s.y=fl;s.rest=true;s.a=1.05+Math.random()*.25;s.b*=.2;heap[k]=Math.min(H*.12,heap[k]+1.6)}}}
drag(cv,{down(x,y){if(tool==='tug')grab(x,y);else{stroke={p:[],x,y,cut:false,fell:0};snip(x,y)}},move(x,y,dx,dy,on){cv.style.cursor=tool==='tug'?(held?'grabbing':'grab'):'crosshair';
  if(on&&stroke)snip(x,y);if(held){held.x=x;held.y=y}},up(){held=null;if(stroke)finish()}});
// The cloth hangs from steel nails. They are in the wall, so they stay when the cloth under them is cut away.
function nails(){const R=W<600?6.5:8.5;for(let k=0;k<NX;k++)if(pin[k])nail(P[k*3],P[k*3+1]+R*.9,R,k)}
// The needle is parked in the linen, still on the thread of the last letter. Both ends ride on the cloth.
function needle(C){if(!ends)return;const on=([x,y])=>{const i=clamp(Math.round(x/cw*(NX-1)),0,NX-1),j=clamp(Math.round(y/ch*(NY-1)),0,NY-1),k=(j*NX+i);return[P[k*3]+x-uv[k*2]*cw,P[k*3+1]+y-uv[k*2+1]*ch]};
  const s=ends.s,a=on(ends.a),b=on(ends.b),d=[.80,.60],L=s*.46,g=notes,t=[b[0]+d[0]*L,b[1]+d[1]*L];
  const thread=(x,y)=>{g.beginPath();g.moveTo(a[0]+x*.1,a[1]+y*.1);g.bezierCurveTo(a[0]-s*.16+x,a[1]+s*.42+y,b[0]-d[0]*s*.34+x,b[1]-d[1]*s*.34+y,b[0]+x*.7,b[1]+y*.7);g.stroke()};
  const pin=(x,y,w)=>{const nx=-d[1]*w,ny=d[0]*w;g.beginPath();g.moveTo(b[0]-d[0]*3+x*.7+nx,b[1]-d[1]*3+y*.7+ny);g.lineTo(t[0]+x*.2,t[1]+y*.2);g.lineTo(b[0]-d[0]*3+x*.7-nx,b[1]-d[1]*3+y*.7-ny);g.closePath();g.fill()};
  const w=clamp(s/34,1.3,3),X=-s*.16,Y=s*.12;g.save();g.lineCap='round';g.strokeStyle=g.fillStyle='rgba(52,48,42,.34)';g.lineWidth=w*1.1;thread(X,Y);pin(X,Y,w*.8);
  g.strokeStyle=mix(C.thread,'#000000',.35);g.lineWidth=w;thread(0,0);g.strokeStyle=C.thread;g.lineWidth=w*.55;thread(-.3,-.4);
  const m=g.createLinearGradient(b[0]-d[1]*w,b[1]+d[0]*w,b[0]+d[1]*w,b[1]-d[0]*w);m.addColorStop(0,'#5b5d62');m.addColorStop(.55,'#c9ccd1');m.addColorStop(1,'#ffffff');g.fillStyle=m;pin(0,0,w*.85);g.restore()}
function draw(){
  if(!gl)return;
  nrm.fill(0);cells.forEach((c,i)=>{if(!cellOn[i])return;const a=c[0]*3,b=c[3]*3,d=c[1]*3,e=c[2]*3;
    const ux=P[b]-P[a],uy=P[b+1]-P[a+1],uz=P[b+2]-P[a+2],vx=P[e]-P[d],vy=P[e+1]-P[d+1],vz=P[e+2]-P[d+2];
    const x=uy*vz-uz*vy,y=uz*vx-ux*vz,z=ux*vy-uy*vx;for(const k of c){nrm[k*3]+=x;nrm[k*3+1]+=y;nrm[k*3+2]+=z}});
  gl.viewport(0,0,cv.width,cv.height);const C=K();clearNotes(W,H,Math.min(2,devicePixelRatio||1));gl.clearColor(0,0,0,0);gl.enable(gl.DEPTH_TEST);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
  nails();needle(C);
  const at=(k,b,d,n)=>{const l=gl.getAttribLocation(pr,k);gl.bindBuffer(gl.ARRAY_BUFFER,b);if(d)gl.bufferData(gl.ARRAY_BUFFER,d,gl.DYNAMIC_DRAW);gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,n,gl.FLOAT,false,0,0)};
  at('p',buf.p,P,3);at('n',buf.n,nrm,3);at('t',buf.t,null,2);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,buf.i);
  const u=k=>gl.getUniformLocation(pr,k);gl.uniform2f(u('r'),W,H);gl.uniform3f(u('back'),...rgb(C.back));gl.uniform2f(u('px'),cw,ch);gl.uniform3f(u('thread'),...rgb(C.thread));gl.uniform1f(u('pitch'),pitch);gl.uniform1f(u('pins'),pinsN());gl.uniform1i(u('s'),0);gl.uniform1i(u('m'),1);
  gl.uniform2f(u('o'),0,0);gl.drawElements(gl.TRIANGLES,idx,gl.UNSIGNED_SHORT,0);
  if(scraps.length){let n=0;for(const s of scraps){const ca=Math.cos(s.a),sa=Math.sin(s.a),cb=Math.cos(s.b),sb=Math.sin(s.b),cg=Math.cos(s.g),sg=Math.sin(s.g);
      for(let i=0;i<4;i++){const x=(i%2?1:-1)*s.w,y=(i>1?1:-1)*s.h,X=x*cb,Z=-x*sb+y*sa,Y=y*ca;
        SB.set([s.x+X*cg-Y*sg,s.y+X*sg+Y*cg,90+Z,sb,-sa,ca*cb,uv[s.c[i]*2],uv[s.c[i]*2+1]],n);n+=8}}
    gl.bindBuffer(gl.ARRAY_BUFFER,buf.s);gl.bufferData(gl.ARRAY_BUFFER,SB.subarray(0,n),gl.DYNAMIC_DRAW);
    for(const[k,z,o]of[['p',3,0],['n',3,12],['t',2,24]])gl.vertexAttribPointer(gl.getAttribLocation(pr,k),z,gl.FLOAT,false,32,o);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,buf.si);gl.drawElements(gl.TRIANGLES,n/32*6,gl.UNSIGNED_SHORT,0)}
}
SKETCH.cloth={light(){return{kind:2,wall:PAL.paper||K().bg,lift:clamp(W*.045,24,58),round:3,blur:2,soft:5,sun:SUN}},resize(){if(!gl)return;const r=cv.getBoundingClientRect();if(W!==r.width||Math.abs(H-r.height)>1)build();else if(printed!==PAL)print();draw()},step:dt=>gl&&phys(dt),draw,
  hint:'Tug the cloth or cut it.',
  say:gl?'The words are sewn into one cloth, all but the last letter. Tug one and the others come with it, and it stays stretched. Cut a curve and the piece falls out.':'This sketch needs WebGL, which is turned off in this browser.',
  tools:()=>[{t:'Tug',on:tool==='tug',f(){tool='tug'}},{t:'Cut',on:tool==='cut',f(){tool='cut'}},{t:'Start over',f:build}]};
}
