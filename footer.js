/* Footer interaction: text scrambles then settles on hover. */
(function(){
  var grid=document.querySelector('.fgrid');
  if(!grid)return;
  var reduce=matchMedia('(prefers-reduced-motion:reduce)').matches;

  var css='.fgrid dd{cursor:default}.fgrid dd a{cursor:pointer}';
  var st=document.createElement('style');st.textContent=css;document.head.appendChild(st);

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
