/* NeuroDynamic home hero: the Kingdom drawn in fine dots (hero option 26, chosen 18 Dec 2026).
   Phones (v0.5, Abadi 18 Dec): no map, the dots stay as faint stars behind the words; v0.7 (19 Dec): they drift visibly (4-14 px/s) and part around a finger.
   Dots float as stars for ~2.4 s, then each gathers on its own delay into the map; links draw as they land.
   Answers the pointer, tilts back as you scroll. Static map when reduced motion is set. */
(function(){
var RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
function ss(v){v=v<0?0:v>1?1:v;return v*v*(3-2*v)}
function ss2(v){v=v<0?0:v>1?1:v;return v*v*v*(v*(v*6-15)+10)}
function cl(v){return v<0?0:v>1?1:v}
function rng(s){return function(){s=(s*16807)%2147483647;return (s-1)/2147483646}}
var POLY=[[34.95,29.36],[36.07,29.19],[36.5,29.5],[37.5,29.95],[38,30.5],[37,31.5],[39,32],[40.4,31.95],[42,31.1],[44.7,29.2],[46.5,29.1],[47.4,29],[47.9,28.5],[48.4,28.5],[48.8,27.7],[49.3,27.2],[50.1,26.7],[50.2,25.9],[50.6,25],[50.8,24.75],[51.6,24.2],[52,23],[55,22.7],[55.2,22],[55.6,21.9],[55,20],[52,19],[49.1,18.6],[48.2,18.2],[47.5,17.1],[47,16.95],[46.7,17.3],[45.4,17.3],[44,17.4],[43.4,17.3],[43.1,16.7],[42.8,16.4],[42.3,17.5],[41.2,19],[40.5,20.3],[39.2,21.5],[38.9,22.5],[38,24],[37.2,25],[36.6,25.9],[35.6,27.4],[35,28.1],[34.6,28.1]];
function inPoly(P,px,py){var o=false;for(var i=0,j=P.length-1;i<P.length;j=i++){var a=P[i],b=P[j];if((a[1]>py)!=(b[1]>py)&&px<(b[0]-a[0])*(py-a[1])/(b[1]-a[1])+a[0])o=!o}return o}
function pal(hv){return hv.classList.contains('nd-ink')?{dot:'232,237,242',line:'159,182,200',acc:'16,198,212',m:.9,lm:1}:{dot:'22,63,95',line:'22,63,95',acc:'16,198,212',m:.95,lm:1.15}}

/* layouts return points {hx,hy,z,acc,w} and edges [i,j,weight] */
var LAY={
 grid:function(W,H,g,R){var P=[],E=[],nc=Math.ceil(W/g)+1,nr=Math.ceil(H/g)+1,ox=(W-(nc-1)*g)/2,oy=(H-(nr-1)*g)/2;
  for(var r=0;r<nr;r++)for(var c=0;c<nc;c++){var i=P.length,h=(i*7907)%23;P.push({hx:ox+c*g,hy:oy+r*g,z:R(),acc:h==0,w:1});if(c)E.push([i-1,i,1]);if(r)E.push([i-nc,i,1]);}
  return {P:P,E:E}},
 tri:function(W,H,g,R){var P=[],E=[],rh=g*.866,nc=Math.ceil(W/g)+2,nr=Math.ceil(H/rh)+1,ox=(W-(nc-1)*g)/2,oy=(H-(nr-1)*rh)/2,id={};
  for(var r=0;r<nr;r++)for(var c=0;c<nc;c++){var i=P.length;id[r+'_'+c]=i;P.push({hx:ox+c*g+(r%2?g/2:0)-g/4,hy:oy+r*rh,z:R(),acc:(i*7907)%19==0,w:1});
   if(c)E.push([i-1,i,1]);if(r){var up=r%2?[c,c+1]:[c-1,c];up.forEach(function(cc){var j=id[(r-1)+'_'+cc];if(j!=null)E.push([j,i,1])})}}
  return {P:P,E:E}},
 kingdom:function(W,H,g,R,mob,O){O=O||{};var st=O.step||3,ms=O.ms||.47,P=[],E=[],nc=Math.ceil(W/g)+1,nr=Math.ceil(H/g)+1,ox=(W-(nc-1)*g)/2,oy=(H-(nr-1)*g)/2,id={};
  var k,cx,cy;if(mob&&O.box){/* stacked: the map fills its own box (above the words on phones, below them on tablets) */var bx=O.box;k=Math.min(bx[2]*.94/21.4,bx[3]*.92/16.9);cx=bx[0]+bx[2]/2;cy=bx[1]+bx[3]/2}
  else if(mob){k=Math.min(W*.9/21.4,300/17.2);cx=W*.5;cy=H-170}
  else if(O.tx&&O.tx[2]>0){/* clear ground: the map takes the space right of the words, 64px away, never behind them */
   var x0=O.tx[2]+84,x1=W-Math.max(28,W*.035),av=Math.max(240,x1-x0);k=Math.min(av/21.4,H*.84/17.2,W*ms/21.4);cx=x0+av/2;cy=H*.52}
  else{k=Math.min(W*ms/21.4,H*.84/17.2);cx=W*(O.cxf||.725);cy=H*.52}
  function inMap(x,y){return inPoly(POLY,45.1+(x-cx)/k,24.3-(y-cy)/(k*1.08))}
  for(var r=0;r<nr;r++)for(var c=0;c<nc;c++){var X=ox+c*g,Y=oy+r*g,m=inMap(X,Y);if(!m&&(O.only||r%st||c%st))continue;var ii=P.length;id[r+'_'+c]=ii;P.push({hx:X,hy:Y,z:R(),acc:!!(m&&O.macc&&(ii*7907)%O.macc==0),w:1,map:m,r:r,c:c});}
  P.forEach(function(p,i){var s=p.map?1:st;[[0,s],[s,0]].forEach(function(dv){var j=id[(p.r+dv[0])+'_'+(p.c+dv[1])];if(j==null)return;var q=P[j];if(p.map&&q.map)E.push([i,j,1]);else if(!p.map&&!q.map)E.push([i,j,.55]);})});
  return {P:P,E:E,map:{cx:cx,cy:cy}}}
};

function Field(c){var hv=c.closest('.hero'),kind=c.dataset.f,x=c.getContext('2d'),W=0,H=0,D=1,L=null,t0=null,last=0,sp=0,M={x:-1e4,y:-1e4,on:false},TX=null,R=rng(11),clear=true;
 var O={lay:'kingdom',stars:true,hold:2.4,settle:5.4,stagger:2.2,g:10,gm:8,only:true,ms:.5,cxf:.735,idle:.3,dot:1.05,line:.26,chaos:1.2,ca:64,pg:40,push:.9,rad:130,macc:131};
 function size(){var r=c.getBoundingClientRect();if(!r.width)return;W=r.width;H=r.height;D=Math.min(devicePixelRatio||1,2);c.width=W*D;c.height=H*D;
  O.ph=matchMedia('(max-width:719px)').matches;clear=!O.ph;var hs=hv.querySelector('.hvis'),hb=hs?hs.getBoundingClientRect():null;O.box=O.ph?[0,0,W,H]:(hb&&hb.height>0?[hb.left-r.left,hb.top-r.top,hb.width,hb.height]:null);var mob=!!O.box,g=mob?O.gm:O.g;measure();O.tx=TX;L=LAY[O.lay](W,H,g,R,mob,O);L.g=g;
  L.P.forEach(function(p){var a=(O.ca||g)*(.9+R()*1.6)*O.chaos;p.ax=a;p.ay=a*(.6+R()*.8);p.f1=.15+R()*.35;p.f2=.15+R()*.35;p.p1=R()*6.283;p.p2=R()*6.283;p.x=p.hx+(R()-.5)*a*2;p.y=p.hy+(R()-.5)*a*2;p.e=0;p.ri=0;p.dl=O.stars?R()*O.stagger:0;
   if(O.stars&&(O.only||p.map)){p.star=1;p.vis=R()<(O.ph?.17:.34)?1:0;p.big=R()<.07;p.tw=R()*6.283;p.stx=W*(.03+R()*.95);p.sty=H*(.03+R()*.94);p.x=p.stx;p.y=p.sty}});measure();}
 function measure(){var t=hv.querySelector('.htxt'),cr=c.getBoundingClientRect(),els=t.querySelectorAll('.nd-kicker,h1,.nd-lead,.nd-acts,.hsub'),a=[1e9,1e9,-1e9,-1e9];
  els.forEach(function(e){var b=e.getBoundingClientRect();a[0]=Math.min(a[0],b.left-cr.left);a[1]=Math.min(a[1],b.top-cr.top);a[2]=Math.max(a[2],b.right-cr.left);a[3]=Math.max(a[3],b.bottom-cr.top)});TX=a;}
 function cg(px,py){if(!clear||!TX)return 1;var dx=Math.max(TX[0]-px,0,px-TX[2]),dy=Math.max(TX[1]-py,0,py-TX[3]),d=Math.hypot(dx,dy);return .10+.90*ss((d-16)/56)}
 function frame(now){if(!L||t0==null)return;var dt=Math.min(.05,Math.max(.001,(now-last)/1000));last=now;var el=(now-t0)/1000,T=now/1000,r=RM?1:(O.stars?ss2((el-O.hold)/O.settle):ss(el/O.settle)),fin=RM?1:ss(el/.9),Pl=pal(hv),g=L.g;
  var hr=hv.getBoundingClientRect(),tg=cl(-hr.top/Math.max(1,hr.height));sp+=(tg-sp)*(1-Math.exp(-dt*7));if(RM)sp=tg;
  var cr=c.getBoundingClientRect(),mx=M.x-cr.left,my=M.y-cr.top,ke=RM?1:1-Math.exp(-dt*5.2);
  L.P.forEach(function(p){
   if(p.star&&O.ph){/* v0.7 phones: stars drift up and across, each on its own slow wobble; near ones move faster; they wrap off-screen */
    var z=p.z,v=RM?0:(4+10*z),A=RM?0:(12+26*z),m=70,Hh=H+2*m,Ww=W+2*m,yy=p.sty-T*v,xx=p.stx+T*v*.3;
    yy=((yy+m)%Hh+Hh)%Hh-m;xx=((xx+m)%Ww+Ww)%Ww-m;
    var bx=xx+Math.sin(T*p.f1*.5+p.p1)*A,by=yy+Math.cos(T*p.f2*.5+p.p2)*A*.6,px=0,py=0;
    if(M.on){var qx=bx-mx,qy=by-my,qd=Math.hypot(qx,qy);if(qd<110&&qd>.01){var qu=Math.pow(1-qd/110,2)*36;px=qx/qd*qu;py=qy/qd*qu}}
    var ke2=1-Math.exp(-dt*4);p.ox=(p.ox||0)+(px-(p.ox||0))*ke2;p.oy=(p.oy||0)+(py-(p.oy||0))*ke2;
    p.x=bx+p.ox;p.y=by+p.oy;p.sx=p.x;p.sy=p.y;p.ri=0;p.e=0;p.c=1;p.b=0;return;}
   var sx=p.hx,sy=p.hy;
   if(O.lay=='kingdom'&&p.map){var a=sp*1.05,cyM=L.map.cy,cxM=L.map.cx,dy=p.hy-cyM,z=dy*Math.sin(a),f=900/(900+z);sx=cxM+(p.hx-cxM)*f;sy=cyM+dy*Math.cos(a)*f-sp*40;}
   else if(O.lay=='tri'){sy=p.hy-sp*H*.12;}
   else{sy=p.hy-sp*H*(.12+.30*p.z);}
   p.sx=sx;p.sy=sy;
   var ri=O.ph?0:(O.stars?(RM?1:ss2((el-O.hold-p.dl)/O.settle)):r);p.ri=ri;
   var wx=Math.sin(T*p.f1+p.p1+p.hy*.004)*p.ax,wy=Math.cos(T*p.f2+p.p2+p.hx*.004)*p.ay,br=RM?0:1,idl=(O.idle!=null?O.idle:1.1);
   var tx,ty;if(p.star){var fx=p.stx+Math.sin(T*.07+p.p1)*22,fy=p.sty+Math.cos(T*.06+p.p2)*16;tx=fx+(sx-fx)*ri+Math.sin(T*.6+p.p1)*idl*ri*br;ty=fy+(sy-fy)*ri+Math.cos(T*.5+p.p2)*idl*ri*br;}
   else{tx=sx+wx*(1-ri)*br+Math.sin(T*.6+p.p1)*idl*ri*br;ty=sy+wy*(1-ri)*br+Math.cos(T*.5+p.p2)*idl*ri*br;}
   if(M.on){var dx=tx-mx,dy2=ty-my,dd=Math.hypot(dx,dy2);if(dd<O.rad&&dd>.01){var pu=Math.pow(1-dd/O.rad,2)*(O.pg||g)*O.push;if(O.push<0)pu=Math.max(pu,-dd*.6);tx+=dx/dd*pu;ty+=dy2/dd*pu}}
   if(O.lay=='tri'){var band=sp*H*1.25-H*.1+H*.0,bd=Math.abs(sy-band);p.b=Math.exp(-bd*bd/(2*60*60))*cl(sp*8)}else p.b=0;
   var kk=O.stars?(RM?1:1-Math.exp(-dt*3.2)):ke;p.x+=(tx-p.x)*kk;p.y+=(ty-p.y)*kk;p.e=1-Math.min(1,Math.hypot(p.x-sx,p.y-sy)/(Math.max(g,16)*.45));p.c=cg(p.x,p.y);});
  x.setTransform(D,0,0,D,0,0);x.clearRect(0,0,W,H);
  var B=[];for(var i=0;i<14;i++)B.push([]);
  L.E.forEach(function(e){if(O.ph)return;var a=L.P[e[0]],b=L.P[e[1]];if(a.e<=0||b.e<=0)return;var al=O.line*Pl.lm*e[2]*a.e*b.e*r*fin*Math.min(a.c,b.c)*(1+2.2*Math.max(a.b,b.b));if(O.lay=='kingdom'&&!a.map)al*=.8;if(al<.006)return;B[Math.min(13,Math.floor(al*40))].push(a,b)});
  x.lineWidth=1;B.forEach(function(seg,k){if(!seg.length)return;x.strokeStyle='rgba('+Pl.line+','+((k+.5)/40)+')';x.beginPath();for(var i=0;i<seg.length;i+=2){x.moveTo(seg[i].x,seg[i].y);x.lineTo(seg[i+1].x,seg[i+1].y)}x.stroke()});
  var accOn=ss((r-.75)/.25);
  L.P.forEach(function(p){var al=(.30+.62*(1-Math.min(1,Math.hypot(p.x-p.sx,p.y-p.sy)/(Math.max(g,16)*.6))))*fin*p.c*Pl.m,sz=(p.map===false&&O.odot?O.odot:O.dot)*(1+.7*p.b);
   if(p.star){var tw=p.vis*(.5+.5*Math.sin(T*.9+p.tw));al=al*(1-p.ri)*tw/Math.max(.3,al)*.8+al*p.ri;sz*=(p.big?1.7:1.05)*(1-p.ri)+p.ri;}
   if(O.lay=='kingdom'){if(!p.map){al*=.55}else{al=Math.min(1,al*1.1)}}
   if(O.ph){al*=.6;if(p.star){al*=.45+.55*p.z;sz*=(.7+.9*p.z)/((p.big?1.7:1.05))*(p.big?1.35:1)}}if(p.acc&&accOn>0&&!O.ph){x.fillStyle='rgba('+Pl.acc+','+(al*accOn+.0)+')';x.beginPath();x.arc(p.x,p.y,sz*(1+.6*accOn),0,7);x.fill();if(accOn<1){x.fillStyle='rgba('+Pl.dot+','+al*(1-accOn)+')';x.beginPath();x.arc(p.x,p.y,sz,0,7);x.fill()}}
   else{x.fillStyle='rgba('+Pl.dot+','+Math.min(1,al*(1+p.b))+')';x.beginPath();x.arc(p.x,p.y,sz,0,7);x.fill()}});
 }
 var api={size:size,frame:frame,measure:measure,on:false,start:function(){t0=performance.now();last=t0;R=rng(11);size()},setClear:function(v){clear=v},started:function(){return t0!=null},mouse:M};
 return api;}

var F=[];
document.querySelectorAll('canvas.kfield').forEach(function(c){var f=Field(c);F.push(f);f.size();
 new IntersectionObserver(function(e){var en=e[0];f.on=en.isIntersecting;if(en.intersectionRatio>=.35&&!f.started())f.start()},{threshold:[0,.35,.6]}).observe(c);
 var rt,lw=c.getBoundingClientRect().width;addEventListener('resize',function(){clearTimeout(rt);rt=setTimeout(function(){var w=c.getBoundingClientRect().width;if(Math.abs(w-lw)>1){lw=w;f.size()}else f.measure()},150)});
 if(document.fonts&&document.fonts.ready)document.fonts.ready.then(function(){f.measure()});});
addEventListener('mousemove',function(e){F.forEach(function(f){f.mouse.x=e.clientX;f.mouse.y=e.clientY;f.mouse.on=true})},{passive:true});
addEventListener('touchstart',function(e){var t=e.touches[0];if(t)F.forEach(function(f){f.mouse.x=t.clientX;f.mouse.y=t.clientY;f.mouse.on=true})},{passive:true});
addEventListener('touchmove',function(e){var t=e.touches[0];if(t)F.forEach(function(f){f.mouse.x=t.clientX;f.mouse.y=t.clientY})},{passive:true});
addEventListener('touchend',function(){F.forEach(function(f){f.mouse.on=false})},{passive:true});
document.addEventListener('mouseleave',function(){F.forEach(function(f){f.mouse.on=false})});
(function loop(n){F.forEach(function(f){if(f.on)f.frame(n)});requestAnimationFrame(loop)})(performance.now());
window.__kfield=F;
})();
