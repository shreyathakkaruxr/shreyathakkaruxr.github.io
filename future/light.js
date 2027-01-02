// LIGHT: one still museum light and one evenly lit wall for all four materials.
// A sketch draws flat colour on a transparent canvas. This pass reads that as height, then adds relief, grain,
// and cast shadows. If WebGL2 is missing, the flat drawing is shown instead.
const LIGHT=(()=>{
const cv=document.getElementById('view'),gl=cv.getContext('webgl2',{antialias:false,alpha:false});
if(!gl||!gl.getExtension('EXT_color_buffer_float')){document.body.classList.add('flat');return null}
gl.getExtension('OES_texture_float_linear');
const VS=`#version 300 es
in vec2 p;out vec2 v;uniform float flip;void main(){v=p*.5+.5;gl_Position=vec4(p.x,p.y*flip,0.,1.);}`;
const BLUR=`#version 300 es
precision highp float;in vec2 v;out vec4 o;uniform sampler2D s;uniform vec2 d;uniform float seed;
void main(){vec4 a=vec4(0.);float w=0.;for(int i=-6;i<=6;i++){float k=exp(-float(i*i)/12.);vec4 c=texture(s,v+d*float(i));
  if(seed>.5)c=vec4(c.a,dot(c.rgb,vec3(.3,.59,.11)),0.,1.);a+=c*k;w+=k;}o=a/w;}`;
const MAIN=`#version 300 es
precision highp float;in vec2 v;out vec4 o;
uniform sampler2D src,near,wide,grain;uniform vec2 res,ptr;uniform float kind,T,t,scroll,lift,round,ratio,still;uniform vec3 wall,stone,sunny;
// grain: r clouds, g fine grain, b pits, a fibre
vec4 G(vec2 p){return texture(grain,p/256.);}
float pits(vec2 q){return smoothstep(.70,.92,G(q*.8+11.).b+(G(q*.3+61.).r-.5)*.9)*smoothstep(.35,.6,G(q*2.3).b+.1);}
bool wet(){return kind<.5;}
float below(vec2 p){return wet()?smoothstep(T-.7,T+.7,p.y):0.;}
float pillow(float n){return sqrt(clamp((n-.42)*1.9,0.,1.));}
float body(vec2 p){ // height of the material above the wall, in css px
  vec4 n=texture(near,p/res);float h;
  if(wet())h=mix(pillow(n.r)*round,0.,below(p));
  else if(kind<1.5)h=smoothstep(.1,.85,n.r)*round*.55+n.g*round*.42;
  else if(kind<2.5)h=n.r*round;
  else h=smoothstep(.15,.7,n.r)*round;
  return h;}
float ground(vec2 p){ // plaster above, stone below
  vec4 a=G(p*.55),b=G(p*1.9+37.);float pl=a.r*5.+b.g*.45+smoothstep(.62,.8,G(p*.23+90.).r)*1.2;
  if(!wet())return pl;
  vec2 q=vec2(p.x,p.y-scroll);vec4 c=G(q*vec2(.35,.9)),d=G(q*1.7+11.);
  float st=c.r*7.+d.g*1.1-pits(q)*1.3-smoothstep(.35,.7,texture(near,p/res).r)*round*.95;
  return mix(pl,st,below(p));}
float skin(vec2 p){ // surface of the material itself
  vec4 a=G(p*1.3+5.),b=G(p*.5);if(wet())return a.g*.22+b.r*1.6*(.4+.6*smoothstep(0.,T,p.y));
  if(kind<2.5)return 0.;return a.g*.25;}
float H(vec2 p){float c=smoothstep(.3,.7,texture(near,p/res).r);if(wet())c*=1.-below(p);return mix(ground(p),body(p)+skin(p),c);}
void main(){
  vec2 p=v*res;vec4 s=texture(src,v);float cov=s.a,dn=below(p);vec3 alb=s.rgb/max(cov,.004);
  vec3 L=normalize(sunny);bool low=sunny.x>0.;
  float e=.75;float hx=H(p+vec2(e,0.))-H(p-vec2(e,0.)),hy=H(p+vec2(0.,e))-H(p-vec2(0.,e));
  vec3 n=normalize(vec3(-vec2(hx,hy)/(2.*e),1.15));
  if(kind>1.5&&kind<2.5&&cov>.5)n=vec3(0.,0.,1.);
  // base colours
  vec4 a=G(p*.4),b=G(p*1.9);vec3 base=wall*(.93+.13*a.r)*(1.-.05*b.b);
  if(wet()){vec2 q=vec2(p.x,p.y-scroll);vec4 c=G(q*vec2(.22,.8)),d=G(q*1.7+11.);
    vec3 st=stone*(.80+.34*c.r)*(1.+.16*(d.g-.5));st=mix(st,stone*vec3(1.1,.97,.82),smoothstep(.5,.75,c.r)*.5);st*=1.-.27*pits(q);
    base=mix(base,st,dn);}
  float damp=wet()?clamp((T-p.y)/T,0.,1.)*(1.-dn):0.;
  vec3 mat=alb;
  if(wet()){vec4 c=G(p*.9+3.);mat*=mix(1.06,.80,damp)*(.90+.2*c.r);mat=mix(mat,mix(stone*.62,alb,.62)*(.85+.3*b.g),dn);}
  if(kind>2.5)mat*=.86+.28*b.a;
  vec3 col=mix(base,mat,cov);
  // shadow: walk towards the sun through the height map, plus the soft shadow of whatever hangs off the wall
  float z=body(p)*(1.-dn),occ=0.;vec2 dir=L.xy/length(L.xy);float rise=L.z/length(L.xy);
  if(kind<1.5||kind>2.5)for(int i=1;i<=14;i++){float d=float(i)*float(i)*.16+float(i)*.55;vec2 q=p+dir*d*max(1.,round/9.);if(wet()&&q.y>T)break;
    float h=body(q);occ=max(occ,smoothstep(0.,1.6+d*.16,h-z-d*max(1.,round/9.)*rise));}
  if(wet()&&dn>.5){float c=smoothstep(.35,.7,texture(near,p/res).r),u=smoothstep(.35,.7,texture(near,(p+dir*round*.55)/res).r);occ=max(occ*0.,c*(1.-u));}
  float hang=texture(wide,(p+dir*lift)/res).r;hang=smoothstep(.12,.88,hang)*(1.-cov)*(1.-dn);
  float edge=texture(wide,p/res).r*(1.-cov)*(1.-dn);
  float sun=1.,shade=(1.-occ*.92)*(1.-hang*(low?.62:.85)),dif=max(dot(n,L),0.)/L.z;
  if(kind>1.5&&kind<2.5)dif=mix(dif,1.,cov);
  vec3 amb=vec3(.52,.525,.53)*(.86+.14*n.z)*(1.-edge*.34)*(1.-hang*.20)*(low?mix(vec3(1.),vec3(1.05,1.,.93),hang):vec3(1.));
  vec3 lit=col*(amb+vec3(.56,.53,.48)*dif*shade*(.16+.84*sun));
  // wet clay shines, and dries as it nears today
  vec3 hv=normalize(L+vec3(0.,0.,1.));float gloss=wet()?cov*(1.-dn)*mix(.06,1.,smoothstep(.05,.7,damp)):0.;
  float sp=pow(max(dot(n,hv),0.),70.)*.45+pow(max(dot(n,hv),0.),14.)*.10;
  lit+=gloss*(sp*vec3(1.,.95,.86)*(1.-occ)*(.35+.65*sun)+pow(1.-n.z,2.)*.16*vec3(.8,.9,1.));
  if(kind>.5&&kind<1.5)lit+=cov*col*pow(max(dot(n,hv),0.),9.)*.5*sun;
  lit=mix(lit,lit*lit*(3.-2.*lit),.22);lit+=(fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)-.5)*.014;
  o=vec4(lit,1.);}`;
const mk=(vs,fs)=>{const P=gl.createProgram();for(const[t,c]of[[gl.VERTEX_SHADER,vs],[gl.FRAGMENT_SHADER,fs]]){const o=gl.createShader(t);gl.shaderSource(o,c);gl.compileShader(o);
  if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(o));gl.attachShader(P,o)}
  gl.bindAttribLocation(P,0,'p');gl.linkProgram(P);const u={};return{P,u:k=>k in u?u[k]:u[k]=gl.getUniformLocation(P,k)}};
const B=mk(VS,BLUR),M=mk(VS,MAIN);
gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);
const tex=(wrap=gl.CLAMP_TO_EDGE)=>{const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);for(const[a,b]of[[gl.TEXTURE_WRAP_S,wrap],[gl.TEXTURE_WRAP_T,wrap],[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR]])gl.texParameteri(gl.TEXTURE_2D,a,b);return t};
// tiling noise, made once
const grain=tex(gl.REPEAT);{const n=256,d=new Float32Array(n*n*4);let seed=7;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
  const lat=(cx,cy)=>{const a=Float32Array.from({length:cx*cy},rnd);return(x,y)=>{const u=x/n*cx,w=y/n*cy,i=u|0,j=w|0,f=u-i,g=w-j,s=f*f*(3-2*f),r=g*g*(3-2*g),A=(p,q)=>a[(q%cy)*cx+p%cx];
    return(A(i,j)*(1-s)+A(i+1,j)*s)*(1-r)+(A(i,j+1)*(1-s)+A(i+1,j+1)*s)*r}};
  const o=[[4,4,.5],[8,8,.25],[16,16,.14],[32,32,.07],[64,64,.04]].map(([x,y,w])=>[lat(x,y),w]),fine=lat(128,128),pit=lat(46,46),pit2=lat(90,90),fib=lat(12,128);
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){const i=(y*n+x)*4;d[i]=o.reduce((s,[f,w])=>s+f(x,y)*w,0);d[i+1]=fine(x,y)*.6+rnd()*.4;d[i+2]=pit(x,y)*.7+pit2(x,y)*.3;d[i+3]=fib(x,y)*.7+rnd()*.3}
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA16F,n,n,0,gl.RGBA,gl.FLOAT,d)}
const src=tex(),fb=gl.createFramebuffer(),pool=[tex(),tex(),tex(),tex()];let W=0,H=0,q=1,slow=0,count=0,last=0;
function sizes(w,h){const d=Math.min(devicePixelRatio||1,1.5)*q,cw=Math.round(w*d),ch=Math.round(h*d);if(cv.width===cw&&cv.height===ch&&W===w&&H===h)return;
  cv.width=cw;cv.height=ch;W=w;H=h;pool.forEach((t,i)=>{const k=i<2?1:4;gl.bindTexture(gl.TEXTURE_2D,t);t.w=Math.max(4,Math.round(w/k));t.h=Math.max(4,Math.round(h/k));gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA16F,t.w,t.h,0,gl.RGBA,gl.HALF_FLOAT,null)})}
function blur(from,to,dx,dy,seed){gl.bindFramebuffer(gl.FRAMEBUFFER,fb);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,to,0);gl.viewport(0,0,to.w,to.h);
  gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,from);gl.uniform2f(B.u('d'),dx/W,dy/H);gl.uniform1f(B.u('seed'),seed);gl.drawArrays(gl.TRIANGLES,0,3)}
const hand={x:-999,y:-999};addEventListener('pointermove',e=>{const r=cv.getBoundingClientRect();hand.x=e.clientX-r.left;hand.y=e.clientY-r.top});
const V=rgb;
return{cv,draw(from,o){
  const r=cv.getBoundingClientRect();if(!r.width||!from.width)return;
  // give up some sharpness if this machine can't keep up
  const now=performance.now(),dt=now-last;last=now;if(dt<200&&o.live){slow+=dt;if(++count===50){if(slow/50>26&&q>.5){q*=.8}count=slow=0}}
  sizes(r.width,r.height);gl.disable(gl.BLEND);
  gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,src);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,from);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);
  gl.useProgram(B.P);gl.uniform1f(B.u('flip'),1);gl.uniform1i(B.u('s'),0);
  blur(src,pool[0],o.blur/4,0,1);blur(pool[0],pool[1],0,o.blur/4,0);blur(pool[1],pool[2],o.soft/4,0,0);blur(pool[2],pool[3],0,o.soft/4,0);
  gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,cv.width,cv.height);gl.useProgram(M.P);
  [src,pool[1],pool[3],grain].forEach((t,i)=>{gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,t)});['src','near','wide','grain'].forEach((k,i)=>gl.uniform1i(M.u(k),i));
  const f=(k,v)=>gl.uniform1f(M.u(k),v);f('flip',-1);f('kind',o.kind);f('T',o.T||1e5);f('t',STILL?0:now/1000);f('still',STILL?0:1);f('scroll',o.scroll||0);f('lift',o.lift);f('round',o.round);
  gl.uniform2f(M.u('res'),W,H);gl.uniform2f(M.u('ptr'),hand.x,hand.y);gl.uniform3f(M.u('sunny'),...(o.sun||[-.26,-.74,.62]));gl.uniform3f(M.u('wall'),...V(o.wall));gl.uniform3f(M.u('stone'),...V(o.stone||o.wall));
  gl.drawArrays(gl.TRIANGLES,0,3)}};
})();
