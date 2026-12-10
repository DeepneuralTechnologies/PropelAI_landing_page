const fs = require('fs');
let html = fs.readFileSync('original.html', 'utf8').replace(/\r\n/g, '\n');

function sub(find, repl) {
  if (!(typeof find === 'string' ? html.includes(find) : find.test(html))) throw new Error('not found: ' + find);
  html = html.replace(find, () => repl);
}

const data = {};
for (const k of ['hero', 'i1', 'i2', 'i3', 'i4', 'i5', 'plane']) data[k] = require('./lottie/' + k + '.json');

// ---------- CSS ----------
const css = `<style>
/* ===== added animations ===== */
#progress{position:fixed;left:0;top:0;height:3px;width:100%;z-index:50;transform:scaleX(0);transform-origin:left;background:linear-gradient(90deg,#12A594,#E3A532);pointer-events:none}
.btn{transition:transform .25s,box-shadow .25s,translate .2s ease-out}
.lift{position:relative}
.lift:after{content:"";position:absolute;inset:0;border-radius:inherit;pointer-events:none;opacity:0;transition:opacity .3s;background:radial-gradient(260px circle at var(--mx,50%) var(--my,50%),rgba(18,165,148,.16),transparent 70%)}
.lift:hover:after{opacity:1}
@property --ang{syntax:'<angle>';initial-value:0deg;inherits:false}
.glow:before{content:"";position:absolute;inset:-2px;border-radius:26px;padding:2px;pointer-events:none;background:conic-gradient(from var(--ang),transparent 0 55%,#12A594 72%,#E3A532 86%,transparent 100%);-webkit-mask:linear-gradient(#000 0 0) content-box,linear-gradient(#000 0 0);-webkit-mask-composite:xor;mask-composite:exclude;animation:sweep 4s linear infinite}
@keyframes sweep{to{--ang:360deg}}
@keyframes rowin{from{opacity:0;transform:translateX(-24px)}to{opacity:1;transform:none}}
@media (prefers-reduced-motion:no-preference){
.js .t tbody tr{opacity:0}
.js .t.in tbody tr{animation:rowin .5s ease-out both;animation-delay:calc(var(--i)*60ms)}
}
.licon{width:56px;height:56px}
#plane{position:fixed;width:240px;height:160px;pointer-events:none;z-index:60}
</style>
</head>`;
sub('</head>', css);

sub('<body>', '<body>\n<div id="progress" aria-hidden="true"></div>');

// ---------- hero chart: Lottie, with the original SVG as fallback ----------
sub(/<svg viewBox="0 0 320 120"[\s\S]*?<\/svg>/,
  '<div id="lot-hero" data-lottie="hero" aria-hidden="true" style="width: 100%; height: 120px">' +
  html.match(/<svg viewBox="0 0 320 120"[\s\S]*?<\/svg>/)[0] + '</div>');

// ---------- "How we work" icons ----------
let n = 0;
html = html.replace(/<span style="font-family: 'Bricolage Grotesque', sans-serif; font-weight: 800; font-size: 15px; color: #12A594">0(\d)<\/span>/g,
  (m, d) => { n++; return `<div class="licon" data-lottie="i${d}" aria-hidden="true"></div>` + m; });
if (n !== 5) throw new Error('expected 5 icons, got ' + n);

// ---------- rotating border on the Growth card ----------
sub('<div class="lift" data-animate="zoomIn" style="position: relative;', '<div class="lift glow" data-animate="zoomIn" style="position: relative;');

// ---------- let hover effects work after a reveal finishes ----------
sub("el.addEventListener('animationend',function(){el.style.opacity='1';},{once:true});",
  `el.addEventListener('animationend',function done(ev){
      if(ev.target!==el)return;
      el.removeEventListener('animationend',done);
      el.style.opacity='1';
      el.classList.remove('animate__animated','animate__'+el.getAttribute('data-animate'));
      el.style.animationDelay='';
    });`);

// ---------- JS ----------
const js = `<script src="https://cdnjs.cloudflare.com/ajax/libs/lottie-web/5.12.2/lottie_light.min.js"></script>
<script>
(function(){
  var DATA=${JSON.stringify(data)};
  var still=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var fine=window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  var all=function(s){return [].slice.call(document.querySelectorAll(s));};

  /* Lottie: play only while on screen */
  if(window.lottie){
    all('[data-lottie]').forEach(function(el){
      el.innerHTML='';
      var a=lottie.loadAnimation({container:el,renderer:'svg',loop:true,autoplay:false,
        animationData:JSON.parse(JSON.stringify(DATA[el.getAttribute('data-lottie')]))});
      if(still){a.goToAndStop(Math.floor(a.totalFrames*0.6),true);return;}
      if(!('IntersectionObserver' in window)){a.play();return;}
      new IntersectionObserver(function(en){en[0].isIntersecting?a.play():a.pause();}).observe(el);
    });
  }

  /* comparison table rows */
  var table=document.querySelector('.t');
  all('.t tbody tr').forEach(function(tr,i){tr.style.setProperty('--i',i);});
  if('IntersectionObserver' in window){
    var tio=new IntersectionObserver(function(en){if(en[0].isIntersecting){table.classList.add('in');tio.disconnect();}},{threshold:0.1});
    tio.observe(table);
  }else{table.classList.add('in');}

  /* scroll progress bar */
  var bar=document.getElementById('progress');
  function prog(){var d=document.documentElement,m=d.scrollHeight-d.clientHeight;bar.style.transform='scaleX('+(m>0?d.scrollTop/m:0)+')';}
  addEventListener('scroll',prog,{passive:true});addEventListener('resize',prog);prog();

  /* paper plane on a valid send */
  var send=document.getElementById('send-btn');
  send.addEventListener('click',function(){
    if(still||!window.lottie||!document.getElementById('f-name').value||!document.getElementById('f-email').value)return;
    if(document.getElementById('plane'))return;
    var r=send.getBoundingClientRect(),box=document.createElement('div');
    box.id='plane';box.style.left=(r.left+r.width/2-40)+'px';box.style.top=(r.top-120)+'px';
    document.body.appendChild(box);
    var a=lottie.loadAnimation({container:box,renderer:'svg',loop:false,autoplay:true,animationData:JSON.parse(JSON.stringify(DATA.plane))});
    a.addEventListener('complete',function(){a.destroy();box.remove();});
  });

  if(still||!fine)return;

  /* cursor spotlight on cards */
  all('.lift').forEach(function(el){
    el.addEventListener('pointermove',function(e){var r=el.getBoundingClientRect();el.style.setProperty('--mx',(e.clientX-r.left)+'px');el.style.setProperty('--my',(e.clientY-r.top)+'px');});
  });

  /* magnetic buttons */
  all('.btn').forEach(function(el){
    el.addEventListener('pointermove',function(e){var r=el.getBoundingClientRect();el.style.translate=((e.clientX-r.left-r.width/2)*0.12)+'px '+((e.clientY-r.top-r.height/2)*0.2)+'px';});
    el.addEventListener('pointerleave',function(){el.style.translate='';});
  });

  /* hero parallax */
  var hero=document.getElementById('top');
  var layers=all('#top [style*="animation: bob"]');
  layers.forEach(function(l){l.style.transition='translate .3s ease-out';});
  hero.addEventListener('pointermove',function(e){
    var x=e.clientX/innerWidth-0.5,y=(e.clientY-hero.getBoundingClientRect().top)/hero.offsetHeight-0.5;
    layers.forEach(function(l,i){var d=14+i*10;l.style.translate=(x*d)+'px '+(y*d)+'px';});
  });
})();
</script>
</body>`;
sub('</body>', js);

fs.writeFileSync('propelai.html', html);
console.log('wrote propelai.html', html.length);
