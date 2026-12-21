// v0.14: a newly opened page always starts at the top; Back and reload keep their place
(function(){try{var nv=performance.getEntriesByType('navigation')[0];
 if(!location.hash&&(!nv||nv.type==='navigate')){window.scrollTo(0,0);window.addEventListener('pageshow',function(e){if(!e.persisted)window.scrollTo(0,0)})}}catch(e){}
// smooth movement only for links that jump within the same page
 document.addEventListener('click',function(e){var a=e.target.closest&&e.target.closest('a[href^="#"]');if(!a)return;var id=a.getAttribute('href').slice(1),t=id&&document.getElementById(id);if(!t)return;
  e.preventDefault();var red=matchMedia('(prefers-reduced-motion:reduce)').matches;t.scrollIntoView({behavior:red?'auto':'smooth',block:'start'});
  if(history.pushState)history.pushState(null,'','#'+id);if(a.classList.contains('skip')){t.setAttribute('tabindex','-1');t.focus({preventScroll:true})}})})();
(function(){
var ND=window.NeuroDynamic; if(!ND) return;
var head=document.querySelector('.nd-keephead'); if(head) ND.keepHeader(head);
// mobile drawer
var mb=document.querySelector('.nd-keephead .menu'),dr=document.getElementById('drawer');
if(mb&&dr){mb.addEventListener('click',function(){var o=dr.classList.toggle('open');mb.setAttribute('aria-expanded',o);document.body.style.overflow=o?'hidden':''});
 document.addEventListener('keydown',function(e){if(e.key==='Escape'&&dr.classList.contains('open')){mb.click();mb.focus()}})}
ND.bg.auto();
ND.reveal(document.body);
var bar=document.querySelector('.nd-secbar'); if(bar) ND.sectionBar(bar);
var acc=document.getElementById('faq'); if(acc) ND.accordion(acc);
// statement: words light up as it scrolls through the view (opacity .2 to 1)
var st=document.getElementById('stmt');
if(st){var tr=ND.textReveal(st); if(ND.reduced()) tr(1); else ND.scrollLink(st,function(p){tr(Math.max(0,Math.min(1,(p-0.15)/0.5)))});}
// phase tabs
var ph=document.getElementById('phases');
if(ph){var D=JSON.parse(document.getElementById('phdata').textContent),b=[].slice.call(ph.querySelectorAll('button')),f=ph.querySelector('.fill'),r=ph.querySelector('.ring'),
 q=document.getElementById('pq'),x=document.getElementById('px'),l=document.getElementById('pl'),pn=document.getElementById('php');
 function setP(i){b.forEach(function(k,j){k.setAttribute('aria-selected',j===i)});var p=(i+.5)/3*100;f.style.width=p+'%';r.style.insetInlineStart='calc('+p+'% - 5px)';r.classList.toggle('done',i===2);
  q.textContent=D[i][2];x.textContent=D[i][4];l.innerHTML=D[i][3].map(function(t){return '<li>'+t+'</li>'}).join('');pn.classList.toggle('over',i===2)}
 b.forEach(function(k,i){k.addEventListener("click",function(){setP(i)});k.addEventListener('keydown',function(e){var n=e.key==='ArrowRight'?1:e.key==='ArrowLeft'?-1:0;if(n){var j=(i+n+3)%3;b[j].focus();setP(j)}})});}
// drawn phase line on How we work
var dl=document.getElementById('dl');
if(dl){var run=dl.querySelector('.run'),h=dl.querySelector('circle.h');
 if(ND.reduced()){h.classList.add('on')}else{run.style.strokeDasharray='1';run.style.strokeDashoffset='1';
 ND.onView(dl,function(){run.style.transition='stroke-dashoffset 2.4s cubic-bezier(.45,0,.55,1)';run.style.strokeDashoffset='0';setTimeout(function(){h.classList.add('on')},2300)})}}
// logo mark: one turn when it comes into view, again on hover
[].forEach.call(document.querySelectorAll('.close .mark'),function(m){function go(){m.classList.remove('spin');void m.offsetWidth;m.classList.add('spin')}ND.onView(m,go);m.addEventListener('mouseenter',go)});
})();
(function(){
var ND=window.NeuroDynamic; if(!ND) return;
var red=ND.reduced();
// logo tape pause
var tp=document.querySelector('.tape'),pb=tp&&tp.querySelector('.tape-pause');
if(pb){pb.addEventListener('click',function(){var p=tp.classList.toggle('paused');pb.setAttribute('aria-pressed',p);pb.setAttribute('aria-label',p?'Play the moving logos':'Pause the moving logos')})}
// handover showpiece: the step nearest the middle of the screen sets the board
var sd=document.getElementById('showdata');
if(sd){var S=JSON.parse(sd.textContent),steps=[].slice.call(document.querySelectorAll('.show .step')),rows=[].slice.call(document.querySelectorAll('#jobs li')),
 n=document.getElementById('own-n'),fl=document.getElementById('pm-fill'),rg=document.getElementById('pm-ring'),cur=-1,
 L={2:'NeuroDynamic',1:'Shared',0:'Your team'};
 function set(i){if(i===cur)return;cur=i;steps.forEach(function(s,k){s.classList.toggle('on',k===i)});
  var st=S[i],c=0;rows.forEach(function(r,k){var v=st[k];setTimeout(function(){r.setAttribute('data-s',v);r.querySelector('.who b').textContent=L[v]},red?0:k*110);if(v===0)c++});
  n.textContent=c;var p=(i+.5)/3*100;fl.style.width=p+'%';rg.style.left='calc('+p+'% - 5px)';rg.classList.toggle('done',i===2)}
 set(0);
 var PH=matchMedia('(max-width:719px)');
 function tick(){if(PH.matches)return;var mid=innerHeight*0.55,best=0,bd=1e9;steps.forEach(function(s,k){var b=s.getBoundingClientRect(),d=Math.abs(b.top+Math.min(b.height,innerHeight*.3)/2-mid);if(d<bd){bd=d;best=k}});set(best)}
 addEventListener('scroll',function(){requestAnimationFrame(tick)},{passive:true});tick();
 /* v0.7 phones: Build / Operate / Transform tabs drive the board; they step on their own every 5 s while in view, until tapped */
 var tw=document.querySelector('.phtabs'),tb=tw?[].slice.call(tw.querySelectorAll('button')):[],at=null,seen=false,user=false;
 function pick(i){tb.forEach(function(b,k){b.setAttribute('aria-selected',k===i?'true':'false');var r=b.querySelector('.bar');if(r){r.style.animation='none';void r.offsetWidth;r.style.animation=''}});set(i)}
 function stop(){clearInterval(at);at=null;tw.classList.remove('auto')}
 function go(){if(red||user||at||!PH.matches)return;tw.classList.add('auto');at=setInterval(function(){pick((cur+1)%3)},5000)}
 if(tw){tb.forEach(function(b,i){b.addEventListener('click',function(){user=true;stop();pick(i)});
   b.addEventListener('keydown',function(e){var m=e.key==='ArrowRight'?1:e.key==='ArrowLeft'?-1:0;if(m){e.preventDefault();var j=(i+m+3)%3;tb[j].focus();user=true;stop();pick(j)}})});
  new IntersectionObserver(function(en){if(en[0].isIntersecting){if(!seen){seen=true;pick(0)}go()}else stop()},{threshold:.45}).observe(tw.parentNode);
  PH.addEventListener&&PH.addEventListener('change',function(){if(!PH.matches)stop();tick()})}
}
// services picker
var sv=document.getElementById('svcdata');
if(sv){var D=JSON.parse(sv.textContent),bs=[].slice.call(document.querySelectorAll('.svclist button')),$=function(i){return document.getElementById(i)};
 function show(i){var d=D[i];bs.forEach(function(b,k){b.setAttribute('aria-selected',k===i)});var im=$('sp-img');
  if(im.getAttribute('src')!==d.img){im.style.opacity=0;setTimeout(function(){im.src=d.img;im.alt=d.alt;im.style.opacity=1},red?0:180)}
  $('sp-phase').innerHTML='<i></i>Starts in '+d.phase;$('sp-phase').classList.toggle('t',d.phase==='Transform');$('sp-name').textContent=d.name;$('sp-line').textContent=d.line;
  $('sp-dl').innerHTML=d.dl.map(function(x){return '<li>'+x+'</li>'}).join('');$('sp-rp').textContent=d.rp;$('sp-link').href=d.url||('service-'+d.id+'.html')}
 bs.forEach(function(b,i){b.addEventListener('click',function(){show(i);if(innerWidth<720)document.querySelector('.svcpanel').scrollIntoView({behavior:red?'auto':'smooth',block:'start'})});if(matchMedia('(hover:hover)').matches)b.addEventListener('mouseenter',function(){show(i)});
  b.addEventListener('keydown',function(e){var m=e.key==='ArrowDown'?1:e.key==='ArrowUp'?-1:0;if(m){e.preventDefault();var j=(i+m+bs.length)%bs.length;bs[j].focus();show(j)}})})}
// photo bands drift slightly as they pass (parallax, transform only)
if(!red){[].forEach.call(document.querySelectorAll('figure.ph.band img'),function(im){ND.scrollLink(im.parentNode,function(p){im.style.transform='scale(1.08) translateY('+((p-.5)*-24)+'px)'})})}
})();
// v0.3: header stays Ink while the Ink hero is under it, turns white after
(function(){var hero=document.querySelector('.hero.nd-ink'),hd=document.querySelector('.nd-keephead');
 if(!hero||!hd||!('IntersectionObserver' in window))return;
 new IntersectionObserver(function(e){hd.classList.toggle('nd-ink',e[0].isIntersecting)},{rootMargin:'-70px 0px 0px 0px',threshold:0}).observe(hero);})();

// v0.5 phone: services accordion, team "more" toggles
(function(){var ND=window.NeuroDynamic;var a=document.getElementById('svcacc');if(a&&ND&&ND.accordion)ND.accordion(a);
[].forEach.call(document.querySelectorAll('.person .pmore'),function(b){var p=b.closest('.person');b.addEventListener('click',function(){var o=p.classList.toggle('open');b.setAttribute('aria-expanded',o);b.textContent=(o?'Less about ':'More about ')+b.textContent.replace(/^(More|Less) about /,'')})});
})();
// v0.5: the phone menu opens right under the top bar, wherever the bar sits
(function(){var mb=document.querySelector('.nd-keephead .menu'),dr=document.getElementById('drawer'),hd=document.querySelector('.nd-keephead');
if(mb&&dr&&hd)mb.addEventListener('click',function(){dr.style.top=Math.max(0,hd.getBoundingClientRect().bottom)+'px'});})();
// v0.6: numbers count up once when they come into view (count 1.1 s)
(function(){var ns=[].slice.call(document.querySelectorAll('.statrow .num'));if(!ns.length)return;
var red=matchMedia('(prefers-reduced-motion: reduce)').matches;if(red)return;
function run(el){var to=+el.dataset.to,t0=null;el.textContent='0';function f(t){if(t0==null)t0=t;var p=Math.min(1,(t-t0)/1100),e=1-Math.pow(1-p,3);el.textContent=Math.round(to*e);if(p<1)requestAnimationFrame(f)}requestAnimationFrame(f)}
var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){run(e.target);io.unobserve(e.target)}})},{threshold:.6});ns.forEach(function(n){io.observe(n)});})();
// v0.6: Read more on long intro paragraphs (phones)
[].forEach.call(document.querySelectorAll('.readmore'),function(b){var w=b.parentNode;b.addEventListener('click',function(){var o=w.classList.toggle('open');b.setAttribute('aria-expanded',o);b.textContent=o?'Show less':'Read more'})});

/* v0.7: insights swipe dots, footer folds on phones */
(function(){
var sw=document.getElementById('icswipe'),dots=sw?[].slice.call(sw.parentNode.querySelectorAll('.swdots i')):[];
if(sw&&dots.length){var cards=[].slice.call(sw.children);function upd(){var x=sw.scrollLeft,best=0,bd=1e9;cards.forEach(function(c,k){var d=Math.abs(c.getBoundingClientRect().left-sw.getBoundingClientRect().left-20);if(d<bd){bd=d;best=k}});if(sw.scrollLeft+sw.clientWidth>=sw.scrollWidth-4)best=cards.length-1;dots.forEach(function(d,k){d.classList.toggle('on',k===best)})}
 sw.addEventListener('scroll',function(){requestAnimationFrame(upd)},{passive:true});upd();}
var PH=matchMedia('(max-width:719px)'),navs=[].slice.call(document.querySelectorAll('.nd-footg nav'));
function mode(){navs.forEach(function(n){var b=n.querySelector('.fold');if(!b)return;if(PH.matches){b.setAttribute('aria-expanded',n.classList.contains('open')?'true':'false')}else{b.removeAttribute('aria-expanded');n.classList.remove('open')}})}
navs.forEach(function(n){var b=n.querySelector('.fold');if(b)b.addEventListener('click',function(){if(!PH.matches)return;var o=n.classList.toggle('open');b.setAttribute('aria-expanded',o?'true':'false')})});
mode();PH.addEventListener&&PH.addEventListener('change',mode);
})();
/* v0.8: Build, Operate, Transform line draws once when the steps come into view */
(function(){var o=document.querySelector('.bot-steps');if(!o)return;
 if(!('IntersectionObserver' in window)||matchMedia('(prefers-reduced-motion: reduce)').matches){o.classList.add('on');return}
 var io=new IntersectionObserver(function(e){if(e[0].isIntersecting){o.classList.add('on');io.disconnect()}},{threshold:.3});io.observe(o);})();
