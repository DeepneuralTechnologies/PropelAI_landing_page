const fs=require('fs');
let html=fs.readFileSync('propelai.html','utf8');
function sub(find,repl){ if(!html.includes(find)) throw new Error('not found: '+find.slice(0,60)); html=html.split(find).join(repl); }

// play regardless of the OS setting; visitors get a pause button instead
sub('@media (prefers-reduced-motion:reduce),print{','@media print{');
sub('@media (prefers-reduced-motion:reduce){*{animation:none!important;transition:none!important}.js [data-animate]{opacity:1!important}}',
    '.paused *,.paused *:before,.paused *:after{animation:none!important;transition:none!important}.paused [data-animate],.paused .t tbody tr,.paused .w{opacity:1!important}');
sub('@media (prefers-reduced-motion:no-preference){\n.js .t tbody tr{opacity:0}\n.js .t.in tbody tr{animation:rowin .5s ease-out both;animation-delay:calc(var(--i)*60ms)}\n}',
    '.js .t tbody tr{opacity:0}\n.js .t.in tbody tr{animation:rowin .5s ease-out both;animation-delay:calc(var(--i)*60ms)}');
sub("var still=window.matchMedia('(prefers-reduced-motion: reduce)').matches;","var still=document.documentElement.classList.contains('paused');");

// the headline now animates word by word instead of line by line
html=html.replace(/<span class="animate__animated animate__fadeInUp" style="display: block; animation-delay: \.\d+s">/g,'<span style="display: block">');

sub('</head>',`<style>
.js .w{display:inline-block;opacity:0}
.js .go .w{animation:word .8s cubic-bezier(.2,.9,.3,1.3) both;animation-delay:calc(var(--i)*140ms)}
@keyframes word{from{opacity:0;transform:translateY(.8em) rotate(8deg);filter:blur(10px)}to{opacity:1;transform:none;filter:blur(0)}}
h1 .ser,h2 .ser,h3 .ser{display:inline-block;padding:0 .08em;background:linear-gradient(100deg,#0B7A6D 30%,#E3A532 50%,#0B7A6D 70%);background-size:250% 100%;-webkit-background-clip:text;background-clip:text;-webkit-text-fill-color:transparent;animation:shine 2.8s linear infinite}
#contact h2 .ser{background-image:linear-gradient(100deg,#5FD6C6 30%,#E3A532 50%,#5FD6C6 70%)}
@keyframes shine{from{background-position:100% 0}to{background-position:-50% 0}}
h1 .ser{position:relative}
h1 .ser:after{content:"";position:absolute;left:0;right:0;bottom:2px;height:6px;border-radius:9px;background:#E3A532;transform-origin:left;animation:grow .9s 1s cubic-bezier(.6,0,.2,1) both}
</style>
</head>`);

sub('</body>',`<script>
(function(){
  /* word-by-word headings */
  [].forEach.call(document.querySelectorAll('h1,h2,h3'),function(h){
    var i=0;
    function wrap(node){
      [].slice.call(node.childNodes).forEach(function(c){
        if(c.nodeType===3){
          var f=document.createDocumentFragment();
          c.textContent.split(new RegExp('([ '+String.fromCharCode(9,10,13)+']+)')).forEach(function(p){
            if(!p)return;
            if(!p.trim()){f.appendChild(document.createTextNode(p));return;}
            var s=document.createElement('span');s.className='w';s.style.setProperty('--i',i++);s.textContent=p;f.appendChild(s);
          });
          node.replaceChild(f,c);
        }else if(c.classList&&c.classList.contains('ser')){
          var s=document.createElement('span');s.className='w';s.style.setProperty('--i',i++);
          node.replaceChild(s,c);s.appendChild(c);
        }else if(c.nodeType===1){wrap(c);}
      });
    }
    wrap(h);
    if(!('IntersectionObserver' in window)){h.classList.add('go');return;}
    var io=new IntersectionObserver(function(en){if(en[0].isIntersecting){h.classList.add('go');io.disconnect();}},{threshold:0.4});
    io.observe(h);
  });

})();
</script>
</body>`);
fs.writeFileSync('propelai.html',html);
console.log('ok',html.length);
