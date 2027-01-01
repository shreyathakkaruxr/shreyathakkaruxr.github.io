/* Keeps the page on its 8px rows: diagrams and photos have uneven heights, so each block that holds one
   gets up to 7px of extra space below it, and the next title and divider land on a row again. */
(function(){
  var ROW=8,wide=matchMedia('(min-width:1000px)'),busy=0;
  var SEL='.hero,.vimg,.dimg,.shot,.miro,.arts,.gal,.afgrid,.flow,.hzwrap,.alsos,.dpair,.disc,.lmain .ap';
  function snap(){
    busy=0;
    var els=[].slice.call(document.querySelectorAll(SEL));
    els.forEach(function(e){e.style.paddingBottom=''});
    if(!wide.matches)return;
    els.sort(function(a,b){return a.contains(b)?1:b.contains(a)?-1:0});
    els.forEach(function(e){
      var h=e.getBoundingClientRect().height,x=(ROW-h%ROW)%ROW;
      if(h&&x>.05&&x<ROW-.05)e.style.paddingBottom=parseFloat(getComputedStyle(e).paddingBottom)+x+'px';
    });
  }
  function ask(){if(!busy)busy=requestAnimationFrame(snap)}
  snap();
  addEventListener('load',ask);addEventListener('resize',ask);
  document.addEventListener('load',ask,true);document.addEventListener('toggle',ask,true);
  if(document.fonts)document.fonts.ready.then(ask);
})();
