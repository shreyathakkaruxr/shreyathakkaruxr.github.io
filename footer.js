/* Footer interactions: a tick ruler that rises near the cursor, and text that scrambles then settles on hover. */
(function(){
  var grid=document.querySelector('.fgrid');
  if(!grid)return;
  var reduce=matchMedia('(prefers-reduced-motion:reduce)').matches;

  var css='.fgrid.has-ruler::before{display:none}'+
    '.fruler{position:absolute;top:-8px;left:32px;right:32px;height:16px;display:flex;justify-content:space-between;align-items:center;pointer-events:none}'+
    '.fruler i{display:block;width:1px;height:16px;background:var(--hair,#e5e5ea);transform:scaleY(.22);transition:transform .25s ease,background-color .25s ease}'+
    '.fruler i.on{background:var(--muted,#6e6e73)}'+
    '.fgrid dd{cursor:default}.fgrid dd a{cursor:pointer}'+
    '@media(max-width:720px){.fruler{left:16px;right:16px}}';
  var st=document.createElement('style');st.textContent=css;document.head.appendChild(st);

  /* Tick ruler */
  var ruler=document.createElement('div');ruler.className='fruler';ruler.setAttribute('aria-hidden','true');
  grid.classList.add('has-ruler');grid.insertBefore(ruler,grid.firstChild);
  var ticks=[];
  function build(){
    var w=ruler.clientWidth,n=Math.max(20,Math.round(w/9));
    if(ticks.length===n)return;
    ruler.innerHTML='';ticks=[];
    for(var i=0;i<n;i++){var t=document.createElement('i');ruler.appendChild(t);ticks.push(t);}
  }
  build();addEventListener('resize',build);
  var raf=0,mx=null;
  function paint(){
    raf=0;var r=ruler.getBoundingClientRect();
    for(var i=0;i<ticks.length;i++){
      var x=r.left+(i/(ticks.length-1))*r.width,s=.22;
      if(mx!==null){var d=Math.abs(x-mx);if(d<90){var k=1-d/90;s=.22+.78*k*k;}}
      ticks[i].style.transform='scaleY('+s.toFixed(3)+')';
      ticks[i].classList.toggle('on',s>.5);
    }
  }
  if(!reduce){
    var foot=grid.closest('footer')||grid;
    foot.addEventListener('pointermove',function(e){mx=e.clientX;if(!raf)raf=requestAnimationFrame(paint);});
    foot.addEventListener('pointerleave',function(){mx=null;if(!raf)raf=requestAnimationFrame(paint);});
  }

  /* Scramble on hover */
  var chars='abcdefghijklmnopqrstuvwxyz';
  function scramble(el){
    if(reduce||el._busy)return;
    var target=el.textContent,len=target.length,start=performance.now(),dur=Math.min(700,220+len*28);
    el._busy=true;
    (function step(now){
      var p=Math.min(1,(now-start)/dur),settled=Math.floor(p*len),out='';
      for(var i=0;i<len;i++){
        var c=target[i];
        out+=(i<settled||c===' '||c===','||c==='.'||c===':')?c:chars[(Math.random()*26)|0];
      }
      el.textContent=out;
      if(p<1)requestAnimationFrame(step);else{el.textContent=target;el._busy=false;}
    })(start);
  }
  [].forEach.call(grid.querySelectorAll('dd'),function(dd){
    var target=dd.querySelector('a')||dd;
    if(!target.getAttribute('aria-label'))target.setAttribute('aria-label',target.textContent);
    if(dd.classList.contains('lt'))return; /* live clock keeps updating itself */
    dd.parentNode.addEventListener('pointerenter',function(){scramble(target);});
    if(target.tagName==='A')target.addEventListener('focus',function(){scramble(target);});
  });
})();
