// A quote is picked at random each visit; Voyage and Gallery both show it over the full-screen painting.
(function(){
  var Q=[
    ['If you hear a voice within you say \u201cyou cannot paint,\u201d then by all means paint, and that voice will be silenced.','Vincent van Gogh','letter to Theo, 28 October 1883'],
    ['Close your bodily eye, so that you may see your picture first with the spiritual eye.','Caspar David Friedrich',''],
    ['From the age of six I had a mania for drawing the shapes of things.','Katsushika Hokusai','postscript to One Hundred Views of Mount Fuji, 1834'],
    ['I am seeking, I am striving, I am in it with all my heart.','Vincent van Gogh','letter to Theo, 1882'],
    ['What is done in love is done well.','Vincent van Gogh',''],
    ['Art is not what you see, but what you make others see.','Edgar Degas','attributed'],
    ['I must have flowers, always, and always.','Claude Monet','attributed']
  ];
  var q=Q[Math.floor(Math.random()*Q.length)];
  function esc(s){return s.replace(/&/g,'&amp;').replace(/</g,'&lt;');}
  window.__quoteHTML=function(){return '<p>'+esc(q[0])+'</p><footer>'+esc(q[1])+(q[2]?' <span>'+esc(q[2])+'</span>':'')+'</footer>';};
  window.__quote=q;
  // paintings: [file, width, height, alt, hero-eligible]; slots = where each non-hero card sits in the pile
  var P=[['monk-by-the-sea',1800,1145,'Monk by the Sea, Caspar David Friedrich',1],['great-wave',2000,1345,'The Great Wave off Kanagawa, Hokusai',1],['wanderer',1562,2000,'Wanderer above the Sea of Fog, Caspar David Friedrich',0],['starry-night',2000,1584,'The Starry Night, Vincent van Gogh',1],['red-fuji',1800,1243,'Red Fuji (South Wind, Clear Sky), Hokusai',1],['shower-bridge',1312,2000,'Sudden Shower over Shin-Ohashi Bridge and Atake, Hiroshige',0],['water-lilies',1800,1729,'Water Lilies, Claude Monet',0],['impression-sunrise',2000,1551,'Impression, Sunrise, Claude Monet',1],['wheatfield-cypresses',2000,1579,'Wheat Field with Cypresses, Vincent van Gogh',1],['temeraire',2000,1486,'The Fighting Temeraire, J. M. W. Turner',1],['sierra-nevada',1800,1080,'Among the Sierra Nevada, California, Albert Bierstadt',1],['poppy-field',2000,1525,'Poppy Field, Claude Monet',1]];
  var S=[[-34,-24,-4,-12,-.6,.4],[33,-22,3,9,.5,-.5],[-38,20,5,-8,.8,.6],[36,24,-3,8,-.7,-.3],[-14,-31,4,-6,.3,.8],[15,31,-5,6,-.4,.7],[-22,33,6,-5,.9,-.6],[20,-33,-6,5,-.2,.4],[-45,-1,-8,-10,.5,.2],[45,1,7,11,-.5,-.7],[28,6,2,-4,.6,.3]];
  var el=P.filter(function(p){return p[4];}); var hero=el[Math.floor(Math.random()*el.length)];
  window.__heroAr=hero[1]/hero[2];
  window.__stackHTML=function(lazy){
    var rest=P.filter(function(p){return p!==hero;}),s='';
    rest.forEach(function(p,i){var t=S[i];
      s+='<figure class="sc" style="--ar:'+(p[1]/p[2]).toFixed(3)+';--sx:'+t[0]+';--sy:'+t[1]+';--r0:'+t[2]+';--r1:'+t[3]+';--px:'+t[4]+';--py:'+t[5]+'"><img src="art/collage/'+p[0]+'.webp" alt="'+p[3]+'" width="'+(p[1]>>1)+'" height="'+(p[2]>>1)+'" '+(lazy?'loading="lazy" ':'')+'decoding="async" draggable="false"></figure>';});
    s+='<figure class="sc hero" style="--ar:'+(hero[1]/hero[2]).toFixed(3)+'"><img src="art/collage/full/'+hero[0]+'.webp" alt="'+hero[3]+'" decoding="async" draggable="false"></figure>';
    return s;};
  window.__heroScale=function(){var h=innerHeight*(innerWidth<=700?.24:.34);return Math.max(innerWidth/(h*window.__heroAr),innerHeight/h);};
})();
