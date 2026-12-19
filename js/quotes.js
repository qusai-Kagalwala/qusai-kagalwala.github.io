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
})();
