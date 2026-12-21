/* NeuroDynamic brand library: moving backgrounds, motion helpers and charts. No dependencies, no network. */
(function(){
'use strict';
var ND={},INK='#071826',DEEP='#163F5F',SIG='#10C6D4',SLATE='#4A6175',MIST='#E8EDF2',LINE='rgba(7,24,38,0.14)',LINE2='rgba(7,24,38,0.22)';
var EASE='cubic-bezier(.2,.8,.2,1)',SPRING='cubic-bezier(.3,1.25,.4,1)',TAU=6.2832;
var mq=window.matchMedia('(prefers-reduced-motion: reduce)');
ND.reduced=function(){return mq.matches};
ND.onMotionChange=function(fn){if(mq.addEventListener)mq.addEventListener('change',fn);else if(mq.addListener)mq.addListener(fn)};
/* live(el,start,stop,still): run only while el is on screen and motion is allowed; draw a still frame otherwise */
ND.live=function(el,start,stop,still){
 var on=false,vis=!('IntersectionObserver' in window);
 function sync(){var want=vis&&!mq.matches;if(want&&!on){on=true;start()}else if(!want&&on){on=false;stop()}if(!want&&still)still()}
 if('IntersectionObserver' in window)new IntersectionObserver(function(e){vis=e[e.length-1].isIntersecting;sync()}).observe(el);
 ND.onMotionChange(sync);sync();
};
ND.onView=function(el,fn,amount){
 if(!('IntersectionObserver' in window)){fn();return}
 var io=new IntersectionObserver(function(e){if(e[e.length-1].isIntersecting){io.disconnect();fn()}},{threshold:amount==null?0.25:amount});io.observe(el);
};
function fit(c){var r=c.getBoundingClientRect(),d=Math.min(window.devicePixelRatio||1,2);c.width=Math.max(1,Math.round(r.width*d));c.height=Math.max(1,Math.round(r.height*d));var x=c.getContext('2d');x.setTransform(d,0,0,d,0,0);return{x:x,w:r.width,h:r.height,cw:c.clientWidth,ch:c.clientHeight}}
function stale(c,S){return c.clientWidth!==S.cw||c.clientHeight!==S.ch}
function looper(draw){var id=0,t0=0,off=0;return{start:function(){t0=0;id=requestAnimationFrame(function f(t){if(!t0)t0=t-off*1000;off=(t-t0)/1000;draw(off);id=requestAnimationFrame(f)})},stop:function(){cancelAnimationFrame(id)}}}
function mount(c,draw,stillAt){var L=looper(draw);draw(stillAt);ND.live(c,L.start,L.stop,function(){draw(stillAt)})}
function plen(p){var l=0;for(var i=1;i<p.length;i++)l+=Math.hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]);return l}
function pat(p,d){for(var i=1;i<p.length;i++){var s=Math.hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]);if(d<=s||i===p.length-1){var k=s?Math.min(1,d/s):0;return[p[i-1][0]+(p[i][0]-p[i-1][0])*k,p[i-1][1]+(p[i][1]-p[i-1][1])*k]}d-=s}return p[0]}
function ptrace(x,p,d){x.beginPath();x.moveTo(p[0][0],p[0][1]);for(var i=1;i<p.length&&d>0;i++){var s=Math.hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]),k=s?Math.min(1,d/s):0;x.lineTo(p[i-1][0]+(p[i][0]-p[i-1][0])*k,p[i-1][1]+(p[i][1]-p[i-1][1])*k);d-=s}}
function ringAt(x,px,py,r,fill,stroke){x.beginPath();x.arc(px,py,r,0,TAU);x.fillStyle=fill;x.fill();if(stroke){x.lineWidth=1.25;x.strokeStyle=stroke;x.stroke()}}

/* ---------- moving backgrounds ---------- */
ND.bg={};
function pal(o){var k=o.tone==='ink'?{ln:'rgba(255,255,255,0.15)',ln2:'rgba(255,255,255,0.26)',dot:'rgba(255,255,255,0.45)',dot2:'rgba(255,255,255,0.75)',ink:'#FFFFFF',hot:'rgba(159,182,200,0.85)',g:'#071826'}:{ln:'rgba(7,24,38,0.14)',ln2:'rgba(7,24,38,0.22)',dot:'rgba(7,24,38,0.3)',dot2:'rgba(7,24,38,0.6)',ink:'#071826',hot:'rgba(22,63,95,0.6)',g:'#FFFFFF'};if(o.ground)k.g=o.ground;return k}
/* Handover grid: a breathing dot grid; a slow front crosses it and leaves every 11th node cyan */
ND.bg.grid=function(c,o){o=o||{};var P=o.pitch||48,K=pal(o),G=K.g,S,pts=[],mx=-999,my=-999;
 function build(){S=fit(c);pts=[];S.cols=Math.ceil(S.w/P)+1;S.rows=Math.ceil(S.h/P)+1;for(var j=0;j<S.rows;j++)for(var i=0;i<S.cols;i++)pts.push({gx:i*P,gy:j*P,i:i,j:j,ox:0,oy:0})}
 function draw(t){if(!S||stale(c,S))build();var x=S.x,k,p,q;x.clearRect(0,0,S.w,S.h);
  var span=S.w+S.h*0.6,u=(t*0.05)%1.4,front=(u-0.2)*span,fade=u>1.25?1-(u-1.25)/0.15:1;
  for(k=0;k<pts.length;k++){p=pts[k];var tx=Math.sin(t*0.5+p.i*0.7+p.j*0.4)*2.2,ty=Math.cos(t*0.42+p.j*0.8+p.i*0.3)*2.2,dx=p.gx-mx,dy=p.gy-my,d=Math.hypot(dx,dy);
   if(d<140&&d>0.1){var f=(1-d/140)*14;tx+=dx/d*f;ty+=dy/d*f}p.ox+=(tx-p.ox)*0.085;p.oy+=(ty-p.oy)*0.085;p.x=p.gx+p.ox;p.y=p.gy+p.oy}
  x.lineWidth=1;x.strokeStyle=K.ln;x.beginPath();
  for(k=0;k<pts.length;k++){p=pts[k];if(p.i<S.cols-1){q=pts[k+1];x.moveTo(p.x,p.y);x.lineTo(q.x,q.y)}if(p.j<S.rows-1){q=pts[k+S.cols];x.moveTo(p.x,p.y);x.lineTo(q.x,q.y)}}
  x.stroke();
  for(k=0;k<pts.length;k++){p=pts[k];var s=p.gx+p.gy*0.6,near=Math.max(0,1-Math.abs(s-front)/90),key=(p.i*7+p.j*13)%11===0,done=key&&s<front;
   if(near>0.02){x.globalAlpha=0.3+near*0.7;ringAt(x,p.x,p.y,1.6+near*2.6,done?SIG:G,done?null:K.ink);x.globalAlpha=1}
   else if(done){x.globalAlpha=fade;ringAt(x,p.x,p.y,2.6,SIG);x.globalAlpha=1}
   else ringAt(x,p.x,p.y,1.4,K.dot)}
 }
 var tg=o.pointer||c.parentNode||c;
 tg.addEventListener('mousemove',function(e){var b=c.getBoundingClientRect();mx=e.clientX-b.left;my=e.clientY-b.top});
 tg.addEventListener('mouseleave',function(){mx=my=-999});
 mount(c,draw,9);
};
/* Converge: routed lines meet at a hub and leave as one cyan line, the handover */
ND.bg.converge=function(c,o){o=o||{};var n=o.lines||7,K=pal(o),G=K.g,S,L=[];
 function build(){S=fit(c);L=[];var hx=S.w*(o.hub||0.6),hy=S.h*0.5,top=S.h*0.12,bot=S.h*0.88;
  for(var i=0;i<n;i++){var y=top+(bot-top)*i/(n-1),dy=Math.abs(y-hy),xe=hx-30-((i*37)%5)*26,xb=Math.max(20,xe-dy),sg=y<hy?1:-1;
   var p=dy<1?[[0,y],[hx,hy]]:[[0,y],[xb,y],[xb+dy,y+sg*dy],[hx,hy]];L.push({p:p,len:plen(p),ph:(i*0.37)%1,sp:0.055+((i*13)%5)*0.007})}
  S.hx=hx;S.hy=hy;S.ex=[[hx,hy],[S.w,hy]];S.el=S.w-hx}
 function draw(t){if(!S||stale(c,S))build();var x=S.x,i,l;x.clearRect(0,0,S.w,S.h);var r=Math.min(1,t/1.8);r=1-Math.pow(1-r,3);
  x.lineWidth=1.1;x.strokeStyle=K.ln2;for(i=0;i<L.length;i++){l=L[i];ptrace(x,l.p,l.len*r);x.stroke();ringAt(x,14,l.p[0][1],3,G,K.dot)}
  if(r>0.7){x.lineWidth=1.5;x.strokeStyle=SIG;ptrace(x,S.ex,S.el*Math.min(1,(r-0.7)/0.3));x.stroke()}
  if(r>=1){for(i=0;i<L.length;i++){l=L[i];var d=((t*l.sp+l.ph)%1)*(l.len+S.el),pt;
    if(d<l.len){pt=pat(l.p,d);ringAt(x,pt[0],pt[1],2.4,K.dot2)}else{pt=pat(S.ex,d-l.len);ringAt(x,pt[0],pt[1],5,G);ringAt(x,pt[0],pt[1],3.2,SIG)}}
   ringAt(x,S.w-22,S.hy,5,SIG)}
  ringAt(x,S.hx,S.hy,9*(1+0.06*Math.sin(t*2.1)),G,K.ink);ringAt(x,S.hx,S.hy,2.6,K.ink);
 }
 mount(c,draw,6);
};
/* Contour: restless lines on the left settle into straight, steady lines on the right */
ND.bg.contour=function(c,o){o=o||{};var n=o.lines||18,K=pal(o),G=K.g,S;
 function yAt(i,k,t){var y0=S.h*(i+0.5)/n,a=(11+6*Math.sin(i*0.9))*Math.pow(1-k,1.3),ph=i*0.55;return y0+a*Math.sin(k*5.2+ph+t*0.35)+a*0.5*Math.sin(k*11+ph*1.7-t*0.22)}
 function draw(t){if(!S||stale(c,S))S=fit(c);var x=S.x,hot=Math.floor(n*0.45);x.clearRect(0,0,S.w,S.h);
  for(var i=0;i<n;i++){x.beginPath();for(var px=0;px<=S.w+8;px+=8){var y=yAt(i,Math.min(1,px/S.w),t);if(px)x.lineTo(px,y);else x.moveTo(px,y)}
   x.lineWidth=i===hot?1.25:1;x.strokeStyle=i===hot?K.hot:K.ln;x.stroke()}
  var k=(t*0.045)%1,py=yAt(hot,k,t);ringAt(x,k*S.w,py,k>0.66?4.2:3.6,k>0.66?SIG:G,k>0.66?null:K.ink);
 }
 mount(c,draw,14);
};
/* Rings: the logo's ring, repeated. Nodes orbit slowly; one is cyan */
ND.bg.rings=function(c,o){o=o||{};var K=pal(o),G=K.g,S;
 function draw(t){if(!S||stale(c,S))S=fit(c);var x=S.x,cx=S.w*(o.cx==null?0.8:o.cx),cy=S.h*(o.cy==null?0.5:o.cy),step=o.step||46,max=Math.hypot(S.w,S.h);x.clearRect(0,0,S.w,S.h);
  for(var i=1,r=step;r<max;i++,r+=step){x.beginPath();x.arc(cx,cy,r,0,TAU);x.lineWidth=1;x.strokeStyle=i%3===0?K.ln2:K.ln;x.stroke();
   if(i<7){var a=t*(i%2?1:-1)*(0.09+0.011*i)+i*1.3,px=cx+Math.cos(a)*r,py=cy+Math.sin(a)*r;if(i===3){ringAt(x,px,py,6,G);ringAt(x,px,py,4.2,SIG)}else ringAt(x,px,py,3.4,G,K.ink)}}
  ringAt(x,cx,cy,5,G,K.ink);
 }
 mount(c,draw,5);
};
ND.bg.auto=function(root){[].forEach.call((root||document).querySelectorAll('canvas[data-nd-bg]'),function(c){var k=c.getAttribute('data-nd-bg');if(ND.bg[k]&&!c._nd){c._nd=1;ND.bg[k](c,{ground:c.getAttribute('data-ground')||undefined,tone:c.getAttribute('data-tone')||undefined})}})};

/* ---------- motion helpers ---------- */
ND.reveal=function(root,o){o=o||{};var els=[].slice.call(root.querySelectorAll(o.sel||'[data-in]'));if(mq.matches)return;
 els.forEach(function(el,i){if(el.animate)el.animate([{opacity:0,transform:'translateY(18px)'},{opacity:1,transform:'none'}],{duration:700,delay:Math.min(i,o.max||4)*(o.stagger||60),easing:SPRING,fill:'backwards'})})};
ND.countUp=function(el,to,o){o=o||{};var dp=o.decimals||0;function set(v){el.textContent=(o.prefix||'')+v.toFixed(dp)+(o.suffix||'')}
 if(mq.matches){set(to);return}var t0=0,dur=o.duration||1100;requestAnimationFrame(function f(t){if(!t0)t0=t;var k=Math.min(1,(t-t0)/dur);set(to*(1-Math.pow(1-k,3)));if(k<1)requestAnimationFrame(f)})};
/* draw(svg): .nd-draw paths draw in, .nd-pop nodes appear with them (add .late for the handover line) */
ND.draw=function(svg){if(mq.matches)return;
 [].forEach.call(svg.querySelectorAll('.nd-draw'),function(p,i){var late=p.classList.contains('late'),len=p.getTotalLength?p.getTotalLength():0;if(!len||!p.animate)return;
  p.style.strokeDasharray=len;p.animate([{strokeDashoffset:len},{strokeDashoffset:0}],{duration:late?600:900,delay:late?1000:i*80,easing:EASE,fill:'backwards'})});
 [].forEach.call(svg.querySelectorAll('.nd-pop'),function(n,i){if(!n.animate)return;var late=n.classList.contains('late');n.style.transformBox='fill-box';n.style.transformOrigin='center';
  n.animate([{opacity:0,transform:'scale(.4)'},{opacity:1,transform:'scale(1)'}],{duration:700,delay:late?1500:500+i*50,easing:SPRING,fill:'backwards'})})};
/* textReveal(el) returns set(progress 0..1): words go from 20% to full opacity in reading order */
ND.textReveal=function(el){var words=el.textContent.trim().split(/\s+/);el.textContent='';var sp=words.map(function(w,i){var s=document.createElement('span');s.textContent=w+(i<words.length-1?' ':'');el.appendChild(s);return s});
 function set(p){sp.forEach(function(s,i){var k=Math.max(0,Math.min(1,p*(sp.length+2)-i));s.style.opacity=mq.matches?1:0.2+0.8*k})}set(mq.matches?1:0);return set};
/* scrollLink(el,fn): fn(progress) as el travels from 90% to 30% of the viewport height */
ND.scrollLink=function(el,fn){var q=false;function run(){q=false;var b=el.getBoundingClientRect(),h=window.innerHeight;fn(Math.max(0,Math.min(1,(h*0.9-b.top)/(h*0.6))))}
 window.addEventListener('scroll',function(){if(!q){q=true;requestAnimationFrame(run)}},{passive:true});run()};
ND.tabs=function(root){var tabs=[].slice.call(root.querySelectorAll('[role=tab]')),bar=root.querySelector('.ind'),panels=[].slice.call(root.querySelectorAll('[role=tabpanel]'));
 function set(i,quiet){tabs.forEach(function(t,k){t.setAttribute('aria-selected',k===i);t.tabIndex=k===i?0:-1});panels.forEach(function(p,k){p.hidden=k!==i});
  if(bar){var l=tabs[i].offsetLeft,w=tabs[i].offsetWidth;bar.style.transform='translateX('+l+'px)';bar.style.width=w+'px'}
  if(!quiet&&!mq.matches&&panels[i]&&panels[i].animate)panels[i].animate([{opacity:0,transform:'translateY(8px)'},{opacity:1,transform:'none'}],{duration:360,easing:EASE})}
 tabs.forEach(function(t,i){t.addEventListener('click',function(){set(i)});t.addEventListener('keydown',function(e){var d=e.key==='ArrowRight'?1:e.key==='ArrowLeft'?-1:0;if(d){var k=(i+d+tabs.length)%tabs.length;set(k);tabs[k].focus()}})});set(0,true);return set};
ND.accordion=function(root){[].forEach.call(root.querySelectorAll('.nd-acc-item'),function(it){var b=it.querySelector('button');b.addEventListener('click',function(){var open=it.classList.toggle('open');b.setAttribute('aria-expanded',open)})})};
ND.typer=function(el,text,o){o=o||{};if(mq.matches){el.textContent=text;return}var i=0;el.textContent='';(function f(){el.textContent=text.slice(0,i);if(i++<text.length)setTimeout(f,o.speed||42);else if(o.done)o.done()})()};

/* ---------- charts ---------- */
var NS='http://www.w3.org/2000/svg';
function Sv(tag,at,par,txt){var e=document.createElementNS(NS,tag);for(var k in at)e.setAttribute(k,at[k]);if(txt!=null)e.textContent=txt;if(par)par.appendChild(e);return e}
function H(tag,cls,txt,par){var e=document.createElement(tag);if(cls)e.className=cls;if(txt!=null)e.textContent=txt;if(par)par.appendChild(e);return e}
function nice(max){var p=Math.pow(10,Math.floor(Math.log10(max))),m=max/p;return(m<=1?1:m<=2?2:m<=5?5:10)*p}
function fmt(v,u){return(Math.round(v*100)/100).toLocaleString('en-US')+(u||'')}
function tip(host){host.style.position='relative';var t=H('div','nd-tip',null,host);t.hidden=true;return{show:function(ev,rows){t.textContent='';rows.forEach(function(r){var d=H('div',null,null,t);H('b',null,r[0],d);if(r[1])H('span',null,' '+r[1],d)});t.hidden=false;var b=host.getBoundingClientRect(),x=ev.clientX-b.left+14,y=ev.clientY-b.top+14;t.style.left=Math.max(0,Math.min(x,b.width-t.offsetWidth-4))+'px';t.style.top=y+'px'},hide:function(){t.hidden=true}}}
function tableView(host,head,rows){var d=H('details','nd-chart-table',null,host);H('summary',null,'Show as table',d);var tb=H('table','nd-table',null,d),tr=H('tr',null,null,tb);head.forEach(function(h){H('th',null,h,tr)});rows.forEach(function(r){var tr=H('tr',null,null,tb);r.forEach(function(v,i){H('td',i?'num':null,v,tr)})})}
function legend(host,items){var l=H('div','nd-key',null,host);items.forEach(function(it){var s=H('span',null,null,l),sw=H('i',it.kind||null,null,s);sw.style.background=it.color;if(it.outline){sw.style.background='#fff';sw.style.border='1.5px solid '+it.color}H('span',null,it.name,s)})}
function grow(el,i,axis){if(mq.matches||!el.animate)return;el.style.transformBox='fill-box';el.style.transformOrigin=axis==='x'?'0 50%':'50% 100%';el.animate([{transform:axis==='x'?'scaleX(0)':'scaleY(0)'},{transform:'none'}],{duration:700,delay:i*45,easing:EASE,fill:'backwards'})}
function frame(el,W,Hh,label){return Sv('svg',{viewBox:'0 0 '+W+' '+Hh,width:W,height:Hh,role:'img','aria-label':label||''},el)}
function capPath(x,y,w,h,r){r=Math.min(r,h,w/2);return'M'+x+' '+(y+h)+'V'+(y+r)+'Q'+x+' '+y+' '+(x+r)+' '+y+'H'+(x+w-r)+'Q'+(x+w)+' '+y+' '+(x+w)+' '+(y+r)+'V'+(y+h)+'Z'}
ND.chart={};
ND.chart.columns=function(el,o){var d=o.data,W=el.clientWidth||640,Hh=o.height||260,m={l:44,r:12,t:24,b:30},pw=W-m.l-m.r,ph=Hh-m.t-m.b,max=o.max||nice(Math.max.apply(null,d.map(function(r){return r.value}))),svg=frame(el,W,Hh,o.label),T=tip(el);
 for(var g=0;g<=4;g++){var y=m.t+ph-ph*g/4;Sv('line',{x1:m.l,x2:W-m.r,y1:y,y2:y,stroke:g?LINE:LINE2,'stroke-width':1},svg);Sv('text',{x:m.l-8,y:y+4,'text-anchor':'end'},svg,fmt(max*g/4))}
 var band=pw/d.length,bw=Math.min(24,band*0.5);
 d.forEach(function(r,i){var h=Math.max(1,ph*r.value/max),x=m.l+band*i+(band-bw)/2,y=m.t+ph-h;grow(Sv('path',{d:capPath(x,y,bw,h,4),fill:r.highlight?SIG:DEEP},svg),i);
  Sv('text',{x:x+bw/2,y:Hh-10,'text-anchor':'middle'},svg,r.label);if(r.highlight)Sv('text',{x:x+bw/2,y:y-8,'text-anchor':'middle','class':'v'},svg,fmt(r.value,o.unit));
  var hit=Sv('rect',{x:m.l+band*i,y:m.t,width:band,height:ph,fill:'transparent',tabindex:0,'aria-label':r.label+': '+fmt(r.value,o.unit)},svg);
  hit.addEventListener('mousemove',function(e){T.show(e,[[fmt(r.value,o.unit),r.label]])});hit.addEventListener('mouseleave',T.hide)});
 tableView(el,[o.xName||'',o.yName||'Value'],d.map(function(r){return[r.label,fmt(r.value,o.unit)]}))};
ND.chart.bars=function(el,o){var d=o.data,max=Math.max.apply(null,d.map(function(r){return r.value})),T=tip(el),box=H('div','nd-bars',null,el);
 d.forEach(function(r,i){var row=H('div','nd-bar-row',null,box);H('span','l',r.label,row);var b=H('i',r.highlight?'on':null,null,H('span','t',null,row));b.style.width=(r.value/max*100)+'%';H('span','v',fmt(r.value,o.unit),row);
  if(!mq.matches&&b.animate)b.animate([{transform:'scaleX(0)'},{transform:'none'}],{duration:700,delay:i*45,easing:EASE,fill:'backwards'});
  row.addEventListener('mousemove',function(e){T.show(e,[[fmt(r.value,o.unit),r.label]])});row.addEventListener('mouseleave',T.hide)});
 tableView(el,[o.xName||'',o.yName||'Value'],d.map(function(r){return[r.label,fmt(r.value,o.unit)]}))};
ND.chart.line=function(el,o){var W=el.clientWidth||640,Hh=o.height||260,m={l:52,r:o.right||96,t:24,b:30},pw=W-m.l-m.r,ph=Hh-m.t-m.b,n=o.labels.length,lo=o.min,hi=o.max,svg=frame(el,W,Hh,o.label),T=tip(el);
 function X(i){return m.l+pw*i/(n-1)}function Y(v){return m.t+ph-ph*(v-lo)/(hi-lo)}
 for(var g=0;g<=4;g++){var v=lo+(hi-lo)*g/4,y=Y(v);Sv('line',{x1:m.l,x2:W-m.r,y1:y,y2:y,stroke:g?LINE:LINE2,'stroke-width':1},svg);Sv('text',{x:m.l-8,y:y+4,'text-anchor':'end'},svg,fmt(v,o.tickUnit))}
 o.labels.forEach(function(l,i){if(i%(o.every||1)===0)Sv('text',{x:X(i),y:Hh-10,'text-anchor':'middle'},svg,l)});
 if(o.ref){var ry=Y(o.ref.value);Sv('line',{x1:m.l,x2:W-m.r,y1:ry,y2:ry,stroke:SLATE,'stroke-width':1.5,'stroke-dasharray':'6 4'},svg);Sv('text',{x:W-m.r+10,y:ry+4},svg,o.ref.label)}
 o.series.forEach(function(s){var p=Sv('path',{d:s.values.map(function(v,i){return(i?'L':'M')+X(i).toFixed(1)+' '+Y(v).toFixed(1)}).join(''),fill:'none',stroke:s.color||DEEP,'stroke-width':2,'stroke-linejoin':'round','stroke-linecap':'round'},svg);
  var e=s.values.length-1;Sv('circle',{cx:X(e),cy:Y(s.values[e]),r:5,fill:s.dot||s.color||DEEP,stroke:'#fff','stroke-width':2},svg);Sv('text',{x:X(e)+10,y:Y(s.values[e])+4,'class':'v'},svg,s.end||s.name);
  if(!mq.matches&&p.animate&&p.getTotalLength){var len=p.getTotalLength();p.style.strokeDasharray=len;p.animate([{strokeDashoffset:len},{strokeDashoffset:0}],{duration:900,easing:EASE,fill:'backwards'})}});
 var cross=Sv('line',{y1:m.t,y2:m.t+ph,stroke:SLATE,'stroke-width':1,visibility:'hidden'},svg),hit=Sv('rect',{x:m.l,y:m.t,width:pw,height:ph,fill:'transparent'},svg);
 hit.addEventListener('mousemove',function(ev){var b=svg.getBoundingClientRect(),k=(ev.clientX-b.left)*(W/b.width),i=Math.max(0,Math.min(n-1,Math.round((k-m.l)/pw*(n-1))));cross.setAttribute('x1',X(i));cross.setAttribute('x2',X(i));cross.setAttribute('visibility','visible');
  T.show(ev,[[o.labels[i],'']].concat(o.series.map(function(s){return[fmt(s.values[i],o.unit),s.name]})).concat(o.ref?[[fmt(o.ref.value,o.unit),o.ref.name||'Target']]:[]))});
 hit.addEventListener('mouseleave',function(){cross.setAttribute('visibility','hidden');T.hide()});
 tableView(el,[o.xName||''].concat(o.series.map(function(s){return s.name})),o.labels.map(function(l,i){return[l].concat(o.series.map(function(s){return fmt(s.values[i],o.unit)}))}))};
ND.chart.stacked=function(el,o){var W=el.clientWidth||640,Hh=o.height||260,m={l:44,r:56,t:24,b:30},pw=W-m.l-m.r,ph=Hh-m.t-m.b,n=o.labels.length,band=pw/n,bw=Math.min(24,band*0.5),T=tip(el);
 legend(el,o.series.map(function(s){return{name:s.name,color:s.color}}));var svg=frame(el,W,Hh,o.label);
 [0,50,100].forEach(function(g){var y=m.t+ph-ph*g/100;Sv('line',{x1:m.l,x2:W-m.r,y1:y,y2:y,stroke:g?LINE:LINE2,'stroke-width':1},svg);Sv('text',{x:m.l-8,y:y+4,'text-anchor':'end'},svg,g+'%')});
 o.labels.forEach(function(l,i){var x=m.l+band*i+(band-bw)/2,y=m.t+ph,tot=o.series.reduce(function(a,s){return a+s.values[i]},0),live=o.series.filter(function(s){return s.values[i]>0});
  live.forEach(function(s,k){var h=ph*s.values[i]/tot,top=k===live.length-1,hh=Math.max(1,h-(top?0:2));y-=h;var e=top?Sv('path',{d:capPath(x,y,bw,hh,4),fill:s.color},svg):Sv('rect',{x:x,y:y+2,width:bw,height:hh,fill:s.color},svg);grow(e,i);
   if(s.label&&i===n-1)Sv('text',{x:x+bw+8,y:y+h/2+4,'class':'v'},svg,Math.round(s.values[i]/tot*100)+'%')});
  Sv('text',{x:x+bw/2,y:Hh-10,'text-anchor':'middle'},svg,l);
  var hit=Sv('rect',{x:m.l+band*i,y:m.t,width:band,height:ph,fill:'transparent'},svg);
  hit.addEventListener('mousemove',function(ev){T.show(ev,[[l,'']].concat(o.series.map(function(s){return[fmt(s.values[i],o.unit),s.name]})))});hit.addEventListener('mouseleave',T.hide)});
 tableView(el,[o.xName||''].concat(o.series.map(function(s){return s.name})),o.labels.map(function(l,i){return[l].concat(o.series.map(function(s){return fmt(s.values[i],o.unit)}))}))};
ND.chart.ring=function(el,o){var sz=o.size||168,r=sz/2-10,c=TAU*r,v=Math.max(0,Math.min(1,o.value)),box=H('div','nd-ring',null,el),g=H('div','g',null,box);g.style.width=g.style.height=sz+'px';
 var svg=Sv('svg',{viewBox:'0 0 '+sz+' '+sz,width:sz,height:sz,role:'img','aria-label':(o.label||'')+': '+Math.round(v*100)+'%'},g);
 Sv('circle',{cx:sz/2,cy:sz/2,r:r,fill:'none',stroke:MIST,'stroke-width':3},svg);
 var a=Sv('circle',{cx:sz/2,cy:sz/2,r:r,fill:'none',stroke:DEEP,'stroke-width':3,'stroke-dasharray':(c*v)+' '+c,transform:'rotate(-90 '+sz/2+' '+sz/2+')'},svg),ang=-Math.PI/2+TAU*v;
 var nd=Sv('circle',{cx:sz/2+Math.cos(ang)*r,cy:sz/2+Math.sin(ang)*r,r:6,fill:SIG,stroke:'#fff','stroke-width':2},svg),num=H('div','n',null,g);if(o.label)H('div','l',o.label,box);
 if(!mq.matches&&a.animate){a.animate([{strokeDasharray:'0 '+c},{strokeDasharray:(c*v)+' '+c}],{duration:1000,easing:EASE,fill:'backwards'});nd.animate([{opacity:0},{opacity:1}],{duration:300,delay:900,fill:'backwards'})}
 ND.countUp(num,v*100,{suffix:'%',duration:1000})};
ND.chart.spark=function(el,vals,o){o=o||{};var w=o.width||96,h=o.height||28,lo=Math.min.apply(null,vals),sp=(Math.max.apply(null,vals)-lo)||1,svg=Sv('svg',{viewBox:'0 0 '+w+' '+h,width:w,height:h,'aria-hidden':'true'},el);
 function X(i){return 3+(w-9)*i/(vals.length-1)}function Y(v){return h-5-(h-10)*(v-lo)/sp}
 Sv('path',{d:vals.map(function(v,i){return(i?'L':'M')+X(i).toFixed(1)+' '+Y(v).toFixed(1)}).join(''),fill:'none',stroke:SLATE,'stroke-width':1.5,'stroke-linecap':'round','stroke-linejoin':'round'},svg);
 Sv('circle',{cx:X(vals.length-1),cy:Y(vals[vals.length-1]),r:3.2,fill:o.color||SIG},svg);return svg};
ND.chart.dumbbell=function(el,o){var max=o.max||nice(Math.max.apply(null,o.rows.map(function(r){return Math.max(r.from,r.to)}))),T=tip(el);
 legend(el,[{name:o.fromName,color:DEEP,outline:true,kind:'dot'},{name:o.toName,color:SIG,kind:'dot'}]);var box=H('div','nd-dumb',null,el);
 o.rows.forEach(function(r){var row=H('div','nd-dumb-row',null,box);H('span','l',r.label,row);var t=H('span','t',null,row),a=r.from/max*100,b=r.to/max*100,ln=H('i','ln',null,t);ln.style.insetInlineStart=Math.min(a,b)+'%';ln.style.width=Math.abs(b-a)+'%';
  H('i','a',null,t).style.insetInlineStart=a+'%';H('i','b',null,t).style.insetInlineStart=b+'%';H('span','v',fmt(r.to,o.unit),row);
  row.addEventListener('mousemove',function(e){T.show(e,[[fmt(r.to,o.unit),o.toName],[fmt(r.from,o.unit),o.fromName]])});row.addEventListener('mouseleave',T.hide)});
 tableView(el,[o.xName||'',o.fromName,o.toName],o.rows.map(function(r){return[r.label,fmt(r.from,o.unit),fmt(r.to,o.unit)]}))};
ND.chart.unit=function(el,o){var g=H('div','nd-units',null,el);g.style.gridTemplateColumns='repeat('+(o.cols||12)+',1fr)';g.setAttribute('role','img');g.setAttribute('aria-label',o.on+' of '+o.total+(o.label?' '+o.label:''));
 for(var i=0;i<o.total;i++){var c=H('i',null,null,g);if(i<o.on){if(mq.matches)c.className='on';else(function(c,i){setTimeout(function(){c.className='on'},200+i*22)})(c,i)}}};
/* v0.5 start: pace, story scenes, pitch figures */
/* One speed for each purpose. Durations in ms, speeds in scene units per second. */
var INOUT='cubic-bezier(.65,0,.35,1)';
ND.pace={
 respond:{dur:360,ease:EASE},                               /* answers a press or a hover */
 enter:{dur:700,ease:SPRING,stagger:60},                    /* content arriving */
 explain:{speed:170,draw:420,min:450,max:2600,ease:INOUT},  /* something travels and the eye follows it */
 compare:{dur:1200,hold:700,ease:INOUT},                    /* before becomes after */
 count:{dur:1100},                                          /* a figure counts up and slows into its value */
 warn:{dur:520,ease:'ease'},                                /* something stops: it fades to a dashed outline, once */
 resolve:{dur:600,ease:SPRING},                             /* the handover: the ring fills Signal */
 flow:{speed:60}                                            /* steady state, constant and slow */
};
function io3(t){return t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2}
function clamp(v,a,b){return Math.max(a,Math.min(b,v))}
function rng(s){if(s==null||s==='')return null;var p=String(s).split(',').map(function(x){x=x.trim();var m;if((m=/^(\d+)\+$/.exec(x)))return[+m[1],1e9];if((m=/^(\d+)-(\d+)$/.exec(x)))return[+m[1],+m[2]];return[+x,+x]});
 return function(k){for(var i=0;i<p.length;i++)if(k>=p[i][0]&&k<=p[i][1])return true;return false}}
/* story(root): a scene told in steps. Mark up the SVG with data-step / data-show ("2", "2+", "1,3-4"), data-a (fade, draw, pop, rise),
   data-d (delay ms), data-off / data-dim / data-sig (step ranges), data-along (a dot travels a path), data-flow (a dot loops a path),
   data-counts (one value per step). Captions are the <li> of .nd-story-cap. */
ND.story=function(root,o){o=o||{};if(root._nd)return root._nd;
 var svg=root.querySelector('svg'),caps=[].slice.call(root.querySelectorAll('.nd-story-cap>li')),n=caps.length,k=0,auto=false,timer=0,seen=false,began=false,raf=0,tw=[],anims=[],P=ND.pace,
  wantAuto=o.auto!==false&&root.getAttribute('data-auto')!=='off';
 var recs=[].slice.call(root.querySelectorAll('[data-step],[data-show],[data-until],[data-off],[data-dim],[data-sig],[data-counts],[data-flow]')).map(function(el){
  var d=el.dataset,st=d.step?+d.step:1,un=d.until?+d.until:1e9;
  return{el:el,show:d.show?rng(d.show):function(q){return q>=st&&q<un},off:rng(d.off),dim:rng(d.dim),sig:rng(d.sig),a:d.a||'fade',delay:+d.d||0,along:d.along,flow:d.flow,counts:d.counts?d.counts.split(','):null,vis:false,val:0}});
 root.classList.add('js');
 var ar=/^ar/.test(((root.closest&&root.closest('[lang]'))||document.documentElement).getAttribute('lang')||''),W=ar?{b:'السابق',n:'التالي',r:'إعادة'}:{b:'Back',n:'Next',r:'Replay'};
 var ctl=H('div','nd-story-ctl',null,root),back=H('button','nd-btn ghost sm',W.b,ctl),stp=H('div','st',null,ctl),next=H('button','nd-btn ghost sm',W.n,ctl);back.type=next.type='button';
 var marks=caps.map(function(c,i){var b=H('button',null,null,stp);b.type='button';b.setAttribute('aria-label',ar?'الخطوة '+(i+1)+' من '+n:'Step '+(i+1)+' of '+n);b.addEventListener('click',function(){stop();go(i+1,true)});return b});
 function P2(sel){var rev=sel.charAt(0)==='-',p=svg.querySelector(rev?sel.slice(1):sel);return p?{p:p,len:p.getTotalLength(),rev:rev}:null}
 function place(el,s,u){var pt=s.p.getPointAtLength(s.len*(s.rev?1-u:u));el.setAttribute('transform','translate('+pt.x.toFixed(1)+' '+pt.y.toFixed(1)+')')}
 function legs(r){return r.along.split(',').map(function(s){return P2(s.trim())}).filter(Boolean)}
 function settle(r){var el=r.el;if(!r.along)return;var L=legs(r);if(el.hasAttribute('data-stay')&&L.length){place(el,L[L.length-1],el.dataset.halt?+el.dataset.halt:1);el.style.opacity=1}else el.style.opacity=0}
 function enter(r){var el=r.el,dl=r.delay,an,du=400;
  if(r.along){var L=legs(r),sp=+el.dataset.speed||P.explain.speed,pause=+el.dataset.pause||0,halt=el.dataset.halt?+el.dataset.halt:1,t=dl;if(!L.length)return 0;
   var segs=L.map(function(s,i){var last=i===L.length-1,f=last?halt:1,d=clamp(s.len*f/sp*1000,260,P.explain.max),g={s:s,t0:t,dur:d,f:f};t+=d+(last?0:pause);return g});
   if(el.hasAttribute('data-wait')){place(el,segs[0].s,0);el.style.opacity=1}else el.style.opacity=0;tw.push({r:r,el:el,segs:segs,end:t,stay:el.hasAttribute('data-stay'),born:0});return t}
  if(!el.animate)return 0;
  if(r.a==='draw'&&el.getTotalLength){var len=el.getTotalLength();du=clamp(len/P.explain.draw*1000,P.explain.min,1200);if(el.dataset.dur)du=+el.dataset.dur;el.style.strokeDasharray=len+' '+len;
   an=el.animate([{strokeDashoffset:len,opacity:0},{strokeDashoffset:len*.98,opacity:1,offset:.03},{strokeDashoffset:0,opacity:1}],{duration:du,delay:dl,easing:INOUT,fill:'backwards'});
   an.onfinish=an.oncancel=function(){el.style.strokeDasharray=''}}
  else if(r.a==='pop'){du=420;el.style.transformBox='fill-box';el.style.transformOrigin='center';an=el.animate([{opacity:0,transform:'scale(.7)'},{opacity:1,transform:'scale(1)'}],{duration:du,delay:dl,easing:SPRING,fill:'backwards'})}
  else if(r.a==='rise'){du=P.enter.dur;an=el.animate([{opacity:0,transform:'translateY(10px)'},{opacity:1,transform:'translateY(0)'}],{duration:du,delay:dl,easing:SPRING,fill:'backwards'})}
  else an=el.animate([{opacity:0},{opacity:1}],{duration:du,delay:dl,easing:'ease-out',fill:'backwards'});
  if(an)anims.push(an);return dl+du}
 function count(r,to,animate){var el=r.el,from=r.val;r.val=to;if(!animate||from===to){el.textContent=to;return 0}
  var du=clamp(300+Math.abs(to-from)*70,400,P.count.dur),t0=0,dl=r.delay,id=k;requestAnimationFrame(function f(t){if(id!==k)return;if(!t0)t0=t+dl;var u=clamp((t-t0)/du,0,1);el.textContent=Math.round(from+(to-from)*(1-Math.pow(1-u,3)));if(u<1)requestAnimationFrame(f)});return dl+du}
 function tick(now){raf=0;var live=false,i;
  for(i=tw.length-1;i>=0;i--){var w=tw[i];if(!w.born)w.born=now;var e=now-w.born,done=e>=w.end,g=null,j;
   for(j=0;j<w.segs.length;j++)if(e>=w.segs[j].t0)g=w.segs[j];
   if(g){w.el.style.opacity=1;place(w.el,g.s,io3(clamp((e-g.t0)/g.dur,0,1))*g.f)}
   if(done){tw.splice(i,1);if(!w.stay)w.el.style.opacity=0}else live=true}
  recs.forEach(function(r){if(!r.flow||!r.vis)return;if(!r.fp)r.fp=P2(r.flow);if(!r.fp)return;var per=(+r.el.dataset.period||r.fp.len/P.flow.speed)*1000,u=((now/per)+(+r.el.dataset.phase||0))%1;place(r.el,r.fp,u);r.el.style.opacity=clamp(Math.min(u,1-u)/.08,0,1);live=true});
  if(live&&seen&&!mq.matches)raf=requestAnimationFrame(tick)}
 function kick(){if(!raf&&seen&&!mq.matches)raf=requestAnimationFrame(tick)}
 function go(to,animate){to=clamp(to,1,n);var fwd=animate&&to===k+1&&!mq.matches,longest=0;
  anims.forEach(function(a){try{a.cancel()}catch(e){}});anims=[];tw.forEach(function(w){settle(w.r)});tw=[];k=to;
  recs.forEach(function(r){var v=r.show(k),el=r.el;
   if(r.off)el.classList.toggle('off',r.off(k));if(r.dim)el.classList.toggle('dim',r.dim(k));if(r.sig)el.classList.toggle('sig',r.sig(k));
   if(r.counts)longest=Math.max(longest,count(r,+r.counts[Math.min(k,r.counts.length)-1],fwd));
   if(v&&!r.vis){el.classList.add('in');if(r.flow){if(mq.matches){if(!r.fp)r.fp=P2(r.flow);if(r.fp){place(el,r.fp,(+el.dataset.phase||0)*.8+.1);el.style.opacity=1}}}else if(fwd)longest=Math.max(longest,enter(r));else settle(r)}
   else if(v&&r.along&&!fwd)settle(r);
   else if(!v&&r.vis){el.classList.remove('in');if(r.along||r.flow)el.style.opacity=0}
   r.vis=v});
  caps.forEach(function(c,i){c.classList.toggle('on',i===k-1)});marks.forEach(function(b,i){b.classList.toggle('on',i<k);if(i===k-1)b.setAttribute('aria-current','step');else b.removeAttribute('aria-current')});
  back.disabled=k<=1;next.textContent=k>=n?W.r:W.n;kick();
  clearTimeout(timer);if(auto){if(k<n)timer=setTimeout(function(){go(k+1,true)},longest+clamp(1400+caps[k-1].textContent.length*45,2400,6000));else auto=false}
  return longest}
 function stop(){auto=false;clearTimeout(timer)}
 function play(a){auto=!!a&&!mq.matches;clearTimeout(timer);anims.forEach(function(x){try{x.cancel()}catch(e){}});anims=[];tw=[];k=0;
  recs.forEach(function(r){r.el.classList.remove('in');if(r.off)r.el.classList.remove('off');if(r.dim)r.el.classList.remove('dim');if(r.sig)r.el.classList.remove('sig');r.vis=false;if(r.along||r.flow)r.el.style.opacity=0;r.val=r.counts?+r.counts[0]:0});go(1,true)}
 back.addEventListener('click',function(){stop();go(k-1,false)});next.addEventListener('click',function(){if(k>=n)play(wantAuto);else{stop();go(k+1,true)}});
 root.addEventListener('keydown',function(e){if(e.key==='ArrowRight'){stop();go(k+1,true)}else if(e.key==='ArrowLeft'){stop();go(k-1,false)}});
 go(mq.matches?n:1,false);
 function onSeen(v){seen=v;if(!v){clearTimeout(timer);return}if(!began){began=true;if(mq.matches)go(n,false);else play(wantAuto)}else if(auto&&k<n){clearTimeout(timer);timer=setTimeout(function(){go(k+1,true)},1600)}kick()}
 if('IntersectionObserver' in window)new IntersectionObserver(function(e){onSeen(e[e.length-1].isIntersecting)},{threshold:.35}).observe(root);else onSeen(true);
 ND.onMotionChange(function(){if(mq.matches){stop();go(n,false)}else kick()});
 return root._nd={go:function(i,still){stop();go(i,!still)},play:function(){play(true)},stop:stop,step:function(){return k}}};
ND.story.auto=function(root){[].forEach.call((root||document).querySelectorAll('[data-story]'),function(el){ND.story(el)})};
ND.countUp=function(el,to,o){o=o||{};var dp=o.decimals||0,from=o.from||0;function set(v){el.textContent=(o.prefix||'')+v.toFixed(dp)+(o.suffix||'')}
 if(mq.matches){set(to);return}set(from);var t0=0,dur=o.duration||ND.pace.count.dur;requestAnimationFrame(function f(t){if(!t0)t0=t;var u=Math.min(1,(t-t0)/dur);set(from+(to-from)*(o.ease==='inout'?io3(u):1-Math.pow(1-u,3)));if(u<1)requestAnimationFrame(f)})};
/* figure(root): adds class "on" when the figure scrolls into view, counts its [data-count] numbers, wires [data-replay] */
ND.figure=function(root){function run(){root.classList.add('nd-reset');root.classList.remove('on');void root.offsetWidth;root.classList.remove('nd-reset');root.classList.add('on');
  [].forEach.call(root.querySelectorAll('[data-count]'),function(b){var d=b.dataset,op={decimals:+d.dp||0,prefix:d.prefix||'',suffix:d.suffix||'',duration:+d.dur||ND.pace.count.dur,from:+d.from||0,ease:d.ease};
   if(mq.matches||!+d.d){ND.countUp(b,+d.count,op);return}b.textContent=op.prefix+op.from.toFixed(op.decimals)+op.suffix;setTimeout(function(){ND.countUp(b,+d.count,op)},+d.d)})}
 ND.onView(root,run);[].forEach.call(root.querySelectorAll('[data-replay]'),function(b){b.addEventListener('click',run)});return run};
/* people(el,{total,on,cols,label}): a count of people you can see. Each figure is one person, or one group of a stated size. */
ND.chart.people=function(el,o){var cols=o.cols||10,rows=Math.ceil(o.total/cols),cw=30,ch=38,svg=Sv('svg',{viewBox:'0 0 '+cols*cw+' '+rows*ch,class:'nd-people',role:'img','aria-label':o.on+' of '+o.total+(o.label?' '+o.label:'')},el);
 svg.style.maxWidth=(o.width||cols*cw)+'px';
 for(var i=0;i<o.total;i++){var x=(i%cols)*cw+cw/2,y=Math.floor(i/cols)*ch,g=Sv('g',{},svg);Sv('circle',{cx:x,cy:y+10,r:5},g);Sv('path',{d:'M'+(x-9)+' '+(y+32)+'a9 9 0 0 1 18 0'},g);
  if(i<o.on){if(mq.matches)g.setAttribute('class','on');else(function(g,i){ND.onView(el,function(){setTimeout(function(){g.setAttribute('class','on')},250+i*Math.min(110,1100/o.on))})})(g,i)}}};
/* waterfall(el,{data:[{label,value,total?}],unit,label}): how one total becomes another, step by step */
ND.chart.waterfall=function(el,o){var d=o.data,W=el.clientWidth||640,Hh=o.height||280,m={l:44,r:12,t:28,b:34},pw=W-m.l-m.r,ph=Hh-m.t-m.b,run=0,pts=d.map(function(r){var a=r.total?0:run,b=r.total?(r.value!=null?r.value:run):run+r.value;run=b;return{r:r,a:a,b:b}}),
  max=o.max||nice(Math.max.apply(null,pts.map(function(p){return Math.max(p.a,p.b)}))),svg=frame(el,W,Hh,o.label),T=tip(el),band=pw/d.length,bw=Math.min(40,band*.5);
 function Y(v){return m.t+ph-v/max*ph}
 for(var g=0;g<=4;g++){var gv=max*g/4;Sv('line',{x1:m.l,x2:W-m.r,y1:Y(gv),y2:Y(gv),stroke:g?LINE:LINE2,'stroke-width':1},svg);Sv('text',{x:m.l-8,y:Y(gv)+4,'text-anchor':'end',class:'ax'},svg,fmt(gv))}
 pts.forEach(function(p,i){var x=m.l+band*i+(band-bw)/2,top=Y(Math.max(p.a,p.b)),h=Math.max(2,Math.abs(Y(p.a)-Y(p.b))),tot=p.r.total,up=p.b>p.a,
   bar=tot?Sv('path',{d:capPath(x,top,bw,h,4),fill:INK},svg):Sv('rect',{x:x,y:top,width:bw,height:h,rx:2,fill:up?'#fff':DEEP,stroke:DEEP,'stroke-width':up?1.5:0},svg);
  if(i<pts.length-1)Sv('line',{x1:x+bw,x2:x+band,y1:Y(p.b),y2:Y(p.b),stroke:LINE2,'stroke-width':1,'stroke-dasharray':'2 3'},svg);
  var lab=Sv('text',{x:x+bw/2,y:top-8,'text-anchor':'middle',class:'val'},svg,(tot?'':(up?'+':'\u2212'))+fmt(Math.abs(tot?p.b:p.r.value),o.unit));
  Sv('text',{x:x+bw/2,y:Hh-12,'text-anchor':'middle',class:'ax'},svg,p.r.label);
  var hit=Sv('rect',{x:m.l+band*i,y:m.t,width:band,height:ph,fill:'transparent'},svg);hit.addEventListener('pointermove',function(ev){T.show(ev,[[p.r.label,(tot?'':(up?'+':'\u2212'))+fmt(Math.abs(tot?p.b:p.r.value),o.unit)],tot?['','total']:['Running total',fmt(p.b,o.unit)]])});hit.addEventListener('pointerleave',T.hide);
  if(!mq.matches&&bar.animate){bar.style.transformBox='fill-box';bar.style.transformOrigin=tot||up?'50% 100%':'50% 0';var dl=200+i*340;bar.animate([{transform:'scaleY(0)'},{transform:'none'}],{duration:520,delay:dl,easing:INOUT,fill:'backwards'});lab.animate([{opacity:0},{opacity:1}],{duration:300,delay:dl+360,fill:'backwards'})}});
 tableView(el,['Step','Change','Running total'],pts.map(function(p){return[p.r.label,p.r.total?'':fmt(p.r.value,o.unit),fmt(p.b,o.unit)]}))};
/* v0.5 end */
/* v0.6 start: Ink mode. Moving backgrounds inside .nd-ink take the Ink tone */
ND.bg.auto=(function(prev){return function(root){[].forEach.call((root||document).querySelectorAll('canvas[data-nd-bg]'),function(c){if(!c.hasAttribute('data-tone')&&c.closest&&c.closest('.nd-ink'))c.setAttribute('data-tone','ink')});prev(root)}})(ND.bg.auto);
/* v0.6 end */
/* v0.7 start: Arabic and right to left. ND.mirror(svg) turns a scene to read right to left: the drawing mirrors, icons and words keep their own shape. ND.story calls it by itself inside dir="rtl" (data-mirror="off" to stop it) */
ND.mirror=function(svg){if(!svg||svg._ndm)return;svg._ndm=1;var W=svg.viewBox.baseVal.width,g=document.createElementNS('http://www.w3.org/2000/svg','g'),tx=[];g.setAttribute('transform','matrix(-1 0 0 1 '+W+' 0)');
 [].slice.call(svg.children).forEach(function(n){var t=n.tagName.toLowerCase();if(t==='text'){if(n.hasAttribute('x'))n.setAttribute('x',+(W-n.getAttribute('x')).toFixed(2));tx.push(n)}else if(t!=='style'&&t!=='defs'&&t!=='title'&&t!=='desc')g.appendChild(n)});
 svg.appendChild(g);tx.forEach(function(n){svg.appendChild(n)});
 [].forEach.call(g.querySelectorAll('text'),function(t){var x=+(t.getAttribute('x')||0),w=document.createElementNS('http://www.w3.org/2000/svg','g');w.setAttribute('transform','matrix(-1 0 0 1 '+2*x+' 0)');t.parentNode.insertBefore(w,t);w.appendChild(t)});
 [].forEach.call(g.querySelectorAll('g[transform]'),function(i){var m=/^translate\(([-\d.e]+)[ ,]+([-\d.e]+)\)\s*scale\(([\d.e]+)\)$/.exec(i.getAttribute('transform'));if(m)i.setAttribute('transform','translate('+(+m[1]+24*m[3])+' '+m[2]+') scale('+(-m[3])+' '+m[3]+')')})};
ND.story=(function(prev){var f=function(root,o){if(!root._nd&&root.getAttribute('data-mirror')!=='off'&&getComputedStyle(root).direction==='rtl')ND.mirror(root.querySelector('svg.nd-scene'));return prev(root,o)};f.auto=prev.auto;return f})(ND.story);
/* v0.7 end */
/* v0.8 start: Clear ground. Rings can be one contained object: data-cx and data-cy place the centre (fractions of the canvas), data-rmax caps the outer ring (fraction of the canvas height), data-step sets the spacing in px */
ND.bg.rings=function(c,o){o=o||{};var K=pal(o),G=K.g,S,A=function(k,d){var v=parseFloat(c.getAttribute('data-'+k));return isNaN(v)?d:v};
 var fcx=o.cx!=null?o.cx:A('cx',0.8),fcy=o.cy!=null?o.cy:A('cy',0.5),fr=A('rmax',0),st=A('step',o.step||46);
 function draw(t){if(!S||stale(c,S))S=fit(c);var x=S.x,cx=S.w*fcx,cy=S.h*fcy,step=st,max=fr?S.h*fr+0.5:Math.hypot(S.w,S.h);x.clearRect(0,0,S.w,S.h);
  for(var i=1,r=step;r<max;i++,r+=step){x.beginPath();x.arc(cx,cy,r,0,TAU);x.lineWidth=1;x.strokeStyle=i%3===0?K.ln2:K.ln;x.stroke();
   if(i<7){var a=t*(i%2?1:-1)*(0.09+0.011*i)+i*1.3,px=cx+Math.cos(a)*r,py=cy+Math.sin(a)*r;if(i===3){ringAt(x,px,py,6,G);ringAt(x,px,py,4.2,SIG)}else ringAt(x,px,py,3.4,G,K.ink)}}
  ringAt(x,cx,cy,5,G,K.ink);
 }
 mount(c,draw,5);
};
/* v0.8 end */
/* v0.9 start: from the DevOps leaders research, chosen by Abadi on 18 Dec 2026. Four grounds (dot edge, line globe, squares, dot sphere) and the web patterns: progress tabs, the header that keeps the action, the section bar, the logo wall, the pipeline that plays once. Every ground keeps to its own side of the words (clear ground) */
function sigA(a){return 'rgba(16,198,212,'+a+')'}
function inkA(K,a){return K.ink==='#FFFFFF'?'rgba(255,255,255,'+a+')':'rgba(7,24,38,'+a+')'}
function rtlOf(c){return getComputedStyle(c).direction==='rtl'}
function attr(c,k,d){var v=parseFloat(c.getAttribute('data-'+k));return isNaN(v)?d:v}
function seeded(s){return function(){s=s+0x6D2B79F5|0;var t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}

/* Dot edge: a halftone screen on the outer edge only, the dots growing toward the edge while a slow wave runs outward. data-edge="end" (default), "start" or "both"; data-width is the share of the width it may use. A faint Signal tint, never above 50%; data-color="deep" when a diagram nearby uses Signal for handover */
ND.bg.dotedge=function(c,o){o=o||{};var S,P=attr(c,'pitch',14),bw=attr(c,'width',0.24),edge=c.getAttribute('data-edge')||'end',ink=o.tone==='ink',deep=c.getAttribute('data-color')==='deep';
 function draw(t){if(!S||stale(c,S))S=fit(c);var x=S.x,w=S.w,h=S.h,band=w*bw,r=rtlOf(c);x.clearRect(0,0,w,h);
  for(var gx=P/2;gx<w;gx+=P){var de=edge==='both'?Math.min(gx,w-gx):((edge==='end')!==r?w-gx:gx);if(de>band)continue;var k=1-de/band,k2=k*k;
   for(var gy=P/2;gy<h;gy+=P){var wv=0.5+0.5*Math.sin(t*0.8-de*0.03+gy*0.01);x.beginPath();x.arc(gx,gy,(0.5+k2*2.4)*(0.82+0.18*wv),0,TAU);var al=(ink?0.18:0.12)+(ink?0.32:0.3)*k2;x.fillStyle=deep?inkA(pal(o),al*0.8):sigA(al);x.fill()}}}
 mount(c,draw,2);
};

/* Line globe: meridians and parallels on a globe centred near Riyadh, cropped by the far edge. It sways a few degrees; Riyadh is the one ring, with a slow pulse in the ground's ink (Signal stays for handover). data-cx, data-cy (fractions) and data-r (fraction of the height) place it */
ND.bg.globe=function(c,o){o=o||{};var K=pal(o),S,fx=attr(c,'cx',0.9),fy=attr(c,'cy',0.56),fr=attr(c,'r',0.64),D=Math.PI/180,LA=24.71*D,LO=46.68*D,sl=Math.sin(LA),cl=Math.cos(LA);
 function pr(lat,lon,l0,R,cx,cy){var c1=Math.cos(lat),dl=lon-l0;return[cx+R*c1*Math.sin(dl),cy-R*(cl*Math.sin(lat)-sl*c1*Math.cos(dl)),sl*Math.sin(lat)+cl*c1*Math.cos(dl)]}
 function path(x,pts,l0,R,cx,cy){x.beginPath();var on=false;for(var i=0;i<pts.length;i++){var q=pr(pts[i][0],pts[i][1],l0,R,cx,cy);if(q[2]>0){if(on)x.lineTo(q[0],q[1]);else x.moveTo(q[0],q[1]);on=true}else on=false}x.stroke()}
 function draw(t){if(!S||stale(c,S))S=fit(c);var x=S.x,R=S.h*fr,cx=S.w*(rtlOf(c)?1-fx:fx),cy=S.h*fy,l0=LO+0.12*Math.sin(t*0.07),a,b,p;x.clearRect(0,0,S.w,S.h);x.lineWidth=1;
  x.beginPath();x.arc(cx,cy,R,0,TAU);x.strokeStyle=K.ln2;x.stroke();
  for(a=-75;a<=75;a+=15){p=[];for(b=-180;b<=180;b+=4)p.push([a*D,b*D]);x.strokeStyle=a===0?K.ln2:K.ln;path(x,p,l0,R,cx,cy)}
  x.strokeStyle=K.ln;for(b=-180;b<180;b+=15){p=[];for(a=-90;a<=90;a+=4)p.push([a*D,b*D]);path(x,p,l0,R,cx,cy)}
  var q=pr(LA,LO,l0,R,cx,cy),u=(t*0.3)%1;if(t>0){x.beginPath();x.arc(q[0],q[1],6+u*22,0,TAU);x.strokeStyle=inkA(K,0.5*(1-u));x.stroke()}
  ringAt(x,q[0],q[1],5,K.g,K.ink);
 }
 mount(c,draw,0);
};

/* Squares: a sparse cluster on the far side, denser toward the edge, some breathing slowly. The one Signal square is the one thing handed over; data-mark="risk" draws it as a dashed outline instead, data-mark="none" leaves the cluster plain. data-from is where the cluster may start (fraction of the width) */
ND.bg.squares=function(c,o){o=o||{};var K=pal(o),S,cells=[],cs=attr(c,'cell',24),from=attr(c,'from',0.56),mk=c.getAttribute('data-mark'),risk=mk==='risk';
 function build(){S=fit(c);cells=[];var R=seeded(7),st=cs+4,x0=S.w*from,cols=Math.floor((S.w-x0)/st),rows=Math.floor(S.h/st),best=null,bd=1e9;
  for(var i=0;i<cols;i++)for(var j=0;j<rows;j++){var k=(i+1)/cols;if(R()<0.06+0.6*Math.pow(k,1.7)){var e={i:i,j:j,ph:R()*TAU,a:0.05+0.12*R()},d=Math.abs(i-cols*0.55)+Math.abs(j-rows*0.45);cells.push(e);if(d<bd){bd=d;best=e}}}
  if(best&&mk!=='none')best.hot=1;S.st=st;S.x0=x0;S.y0=(S.h-rows*st)/2}
 function draw(t){if(!S||stale(c,S))build();var x=S.x,r=rtlOf(c);x.clearRect(0,0,S.w,S.h);
  cells.forEach(function(e){var px=S.x0+e.i*S.st,py=S.y0+e.j*S.st;if(r)px=S.w-px-cs;
   if(e.hot){if(risk){x.setLineDash([4,3]);x.strokeStyle=K.ink;x.lineWidth=1.25;x.strokeRect(px+.5,py+.5,cs-1,cs-1);x.setLineDash([])}else{x.fillStyle=SIG;x.fillRect(px,py,cs,cs)}return}
   x.fillStyle=inkA(K,e.a*(0.6+0.4*Math.sin(t*0.5+e.ph)));x.fillRect(px,py,cs,cs)});
 }
 mount(c,draw,1.5);
};

/* Dot sphere: dots on a sphere that sways slowly, larger and brighter toward the viewer. Riyadh faces the viewer and carries the one ring. On Ink the dots are a faint Signal tint, on white they are ink; data-color="ink" or "signal" overrides. data-cx, data-cy, data-r place it; data-n sets the number of dots */
ND.bg.dotsphere=function(c,o){o=o||{};var K=pal(o),S,fx=attr(c,'cx',0.78),fy=attr(c,'cy',0.5),fr=attr(c,'r',0.4),N=attr(c,'n',560),sg=(c.getAttribute('data-color')||(o.tone==='ink'?'signal':'ink'))==='signal',pts=[],g=Math.PI*(3-Math.sqrt(5)),D=Math.PI/180,LA=24.7*D,LO=46.7*D,i;
 for(i=0;i<N;i++){var y=1-2*(i+0.5)/N,rr=Math.sqrt(1-y*y),th=g*i;pts.push([Math.cos(th)*rr,y,Math.sin(th)*rr])}
 var home=[Math.cos(LA)*Math.sin(LO),Math.sin(LA),Math.cos(LA)*Math.cos(LO)];
 function rot(p,A,cb,sb){var ca=Math.cos(A),sa=Math.sin(A),x1=p[0]*ca+p[2]*sa,z1=-p[0]*sa+p[2]*ca;return[x1,p[1]*cb-z1*sb,p[1]*sb+z1*cb]}
 function draw(t){if(!S||stale(c,S))S=fit(c);var x=S.x,R=S.h*fr,cx=S.w*(rtlOf(c)?1-fx:fx),cy=S.h*fy,A=-LO+0.45*Math.sin(t*0.06),cb=Math.cos(LA),sb=Math.sin(LA);x.clearRect(0,0,S.w,S.h);
  for(var k=0;k<N;k++){var q=rot(pts[k],A,cb,sb);if(q[2]<-0.25)continue;var z=(q[2]+1)/2,z2=z*z;x.beginPath();x.arc(cx+R*q[0],cy-R*q[1],0.5+1.9*z2,0,TAU);x.fillStyle=sg?sigA(0.08+0.42*z2):inkA(K,0.06+0.5*z2);x.fill()}
  var h=rot(home,A,cb,sb);if(h[2]>0)ringAt(x,cx+R*h[0],cy-R*h[1],5,K.g,K.ink)
 }
 mount(c,draw,0);
};

/* Progress tabs: the tabs move on by themselves for one round while a line fills over the active one. Hover or focus pauses; a click or an arrow key hands control to the reader. No advance with reduced motion */
ND.progressTabs=function(root,o){o=o||{};var dur=o.dur||6500,tabs=[].slice.call(root.querySelectorAll('[role=tab]')),panels=[].slice.call(root.querySelectorAll('[role=tabpanel]')),cur=0,an=null,stopped=false,paused=false;
 function fills(){return tabs.map(function(t){return t.querySelector('.fill')})}
 function set(i,user){cur=i;fills().forEach(function(f){if(!f)return;if(f.getAnimations)f.getAnimations().forEach(function(a){a.cancel()});f.style.transform='scaleX(0)'});an=null;
  tabs.forEach(function(t,k){t.setAttribute('aria-selected',k===i);t.tabIndex=k===i?0:-1});
  panels.forEach(function(p,k){p.hidden=k!==i});if(!mq.matches&&panels[i].animate)panels[i].animate([{opacity:0,transform:'translateY(8px)'},{opacity:1,transform:'none'}],{duration:360,easing:EASE});
  if(user)stopped=true;if(stopped){var f=fills()[i];if(f)f.style.transform='scaleX(1)'}else run()}
 function run(){if(stopped||mq.matches)return;var f=fills()[cur];if(!f||!f.animate)return;an=f.animate([{transform:'scaleX(0)'},{transform:'scaleX(1)'}],{duration:dur,easing:'linear',fill:'forwards'});if(paused)an.pause();
  an.onfinish=function(){if(cur===tabs.length-1){stopped=true;set(0)}else set(cur+1)}}
 tabs.forEach(function(t,i){t.addEventListener('click',function(){set(i,true)});t.addEventListener('keydown',function(e){var d=e.key==='ArrowRight'?1:e.key==='ArrowLeft'?-1:0;if(getComputedStyle(root).direction==='rtl')d=-d;if(d){e.preventDefault();var n=(i+d+tabs.length)%tabs.length;set(n,true);tabs[n].focus()}})});
 function hold(v){paused=v;if(an){if(v)an.pause();else an.play()}}
 root.addEventListener('mouseenter',function(){hold(true)});root.addEventListener('mouseleave',function(){hold(false)});root.addEventListener('focusin',function(){hold(true)});root.addEventListener('focusout',function(){hold(false)});
 ND.onView(root,function(){if(!stopped)set(cur)},0.3);
};

/* The header that keeps the action: it hides as the reader scrolls down and comes back on the first scroll up (NN/g: small, opaque, about 340 ms), and turns solid once the page moves. scroller is the element that scrolls, the window by default */
ND.keepHeader=function(head,scroller){var sc=scroller||window,last=0,acc=0;function y(){return sc===window?window.scrollY:sc.scrollTop}
 sc.addEventListener('scroll',function(){var v=y(),d=v-last;last=v;head.classList.toggle('solid',v>24);if(v<64){head.classList.remove('away');acc=0;return}
  acc=(d>0)===(acc>0)?acc+d:d;if(acc>32)head.classList.add('away');else if(acc<-6)head.classList.remove('away')},{passive:true})};

/* Section bar: a second bar on long pages. The link of the part in view is marked and a click moves there */
ND.sectionBar=function(bar,scroller){var sc=scroller||null,links=[].slice.call(bar.querySelectorAll('a[href^="#"]')),scope=sc||document,secs=links.map(function(a){return scope.querySelector(a.getAttribute('href'))});
 function mark(i){links.forEach(function(a,k){if(k===i)a.setAttribute('aria-current','true');else a.removeAttribute('aria-current')})}
 if('IntersectionObserver' in window){var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting)mark(secs.indexOf(e.target))})},{root:sc,rootMargin:'-20% 0px -70% 0px'});secs.forEach(function(s){if(s)io.observe(s)})}
 links.forEach(function(a,i){a.addEventListener('click',function(e){if(!secs[i])return;e.preventDefault();if(sc)sc.scrollTo({top:secs[i].offsetTop-bar.offsetHeight,behavior:mq.matches?'auto':'smooth'});else secs[i].scrollIntoView({behavior:mq.matches?'auto':'smooth'});mark(i)})});mark(0)};

/* Logo wall: logos drift slowly in a loop and the pause button stops them (WCAG 2.2.2). With reduced motion they sit still in rows */
ND.logoWall=function(root){var tr=root.querySelector('.track'),b=root.querySelector('.pause');if(!tr||tr._nd)return;tr._nd=1;var n=tr.children.length;tr.innerHTML+=tr.innerHTML;
 [].forEach.call(tr.children,function(el,i){if(i>=n)el.setAttribute('aria-hidden','true')});
 if(b)b.addEventListener('click',function(){var p=root.classList.toggle('paused');b.setAttribute('aria-pressed',p);b.setAttribute('aria-label',p?'Play the logos':'Pause the logos')})};

/* Pipeline that plays once in view: each check fills in turn, then the gate waits for sign-off. [data-replay] plays it again; [data-signoff] signs off and the gate's ring fills Signal (resolve pace) */
ND.pipeline=function(root){var steps=[].slice.call(root.querySelectorAll('[data-step]')),gate=root.querySelector('[data-gate]'),rb=root.querySelector('[data-replay]'),sb=root.querySelector('[data-signoff]'),tm=[];
 function reset(){tm.forEach(clearTimeout);tm=[];steps.forEach(function(s){s.classList.remove('done')});if(gate)gate.classList.remove('wait','done');if(sb)sb.disabled=true}
 function play(){reset();if(mq.matches){steps.forEach(function(s){s.classList.add('done')});if(gate)gate.classList.add('wait');if(sb)sb.disabled=false;return}
  steps.forEach(function(s,i){tm.push(setTimeout(function(){s.classList.add('done')},300+i*420))});tm.push(setTimeout(function(){if(gate)gate.classList.add('wait');if(sb)sb.disabled=false},500+steps.length*420))}
 if(rb)rb.addEventListener('click',play);if(sb)sb.addEventListener('click',function(){if(gate){gate.classList.remove('wait');gate.classList.add('done')}sb.disabled=true});
 reset();ND.onView(root,play,0.4)};
/* Accordion with a preview: the open item shows its picture beside the list, one open at a time, switching with a 360 ms fade. Items carry data-show, panes carry data-pane */
ND.accPreview=function(root){var items=[].slice.call(root.querySelectorAll('.nd-acc-item')),panes=[].slice.call(root.querySelectorAll('[data-pane]'));
 function show(it){var id=it.getAttribute('data-show');items.forEach(function(o){var on=o===it;o.classList.toggle('open',on);o.querySelector('button').setAttribute('aria-expanded',on)});
  panes.forEach(function(p){var on=p.getAttribute('data-pane')===id;p.hidden=!on;if(on){if(!mq.matches&&p.animate)p.animate([{opacity:0},{opacity:1}],{duration:360,easing:EASE});var s=p.querySelector('svg');if(s)ND.draw(s)}})}
 items.forEach(function(it){it.querySelector('button').addEventListener('click',function(){if(!it.classList.contains('open'))show(it)})});if(items[0])show(items[0])};
/* v0.9 end */
window.NeuroDynamic=ND;
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',function(){ND.bg.auto()});else ND.bg.auto();
})();
