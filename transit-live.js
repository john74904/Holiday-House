/* CTA alerts on the transit card, and the live map inside "Trains and buses". Public data only. */
var ALERTS=[];
(function(){
var API=(window.HUB_SITE||"https://holiday-house-api.netlify.app")+"/api/live",K=10000,C=.744;
function rts(){var s=[],b=(transitData&&transitData.buses)||[];b.forEach(function(x){if(s.indexOf(x.rt)<0)s.push(x.rt);});((HUB.get("cfg:home")||{}).rts||[]).forEach(function(x){if(s.indexOf(x)<0)s.push(x);});return s.slice(0,8);}
function when(s){if(!s)return 0;var p=s.split(/[-T:]/);return new Date(+p[0],p[1]-1,+p[2],+(p[3]||0),+(p[4]||0)).getTime();}
/* worth a line on the dashboard: real trouble, or a change that only just started */
window.urgentAlerts=function(){var n=Date.now();return ALERTS.filter(function(a){return a.major||a.sev>=50||(a.sev>=30&&n-when(a.start)<36*3600000);});};
function tag(r){var l={red:"Red",brn:"Brn",p:"P"}[r.toLowerCase()];return l?trainSvg(l,44):busSvg(r,38);}
window.alertTags=function(a){return a.on.slice(0,3).map(tag).join("");};
window.alertsHtml=function(){if(!ALERTS.length)return "";
  return '<h3>Alerts</h3>'+ALERTS.map(function(a){return '<div class="al"><div class="alh">'+alertTags(a)+'<b>'+esc(a.head)+'</b></div><div>'+esc(a.text)+'</div></div>';}).join("");};
window.alertStrip=function(){var u=urgentAlerts();if(!u.length)return "";return '<div class="alstrip">'+alertTags(u[0])+'<span>'+esc(u[0].head+(u[0].text?": "+u[0].text:""))+'</span>'+(u.length>1?'<b>+'+(u.length-1)+'</b>':"")+'</div>';};
feed({url:function(){return API+"?what=alerts&rt="+rts().join(",");},every:10*60*1000,cache:"wallAlerts",keep:2*3600*1000,
  valid:function(d){return d&&d.alerts;},show:function(d){ALERTS=d.alerts;renderTransit();}});

/* ---- map ---- */
var VIEWS={near:["Our area",430],city:["North Side",900],line:["All lines",2950]},view="near",timer=null,began=0,veh={},paths=null,picked=null,last=null,
  win=null,px=1,u=1,W=0,H=0,COL={red:"#cf2e38",brn:"#8a5a2c",p:"#7a4fb5",blue:"#2b86d1",g:"#1b8a4f",org:"#dd6a1c",pink:"#cf5f97",y:"#d8b726"},NAME={red:"Red Line",brn:"Brown Line",p:"Purple Line",blue:"Blue Line",g:"Green Line",org:"Orange Line",pink:"Pink Line",y:"Yellow Line"},
  CODE={r:"red",b:"brn",u:"blue",g:"g",k:"pink",o:"org",p:"p",y:"y"},BUSY=["8","22","36","49","74","147","151","156"];
function X(lon){return (lon+87.72)*C*K;}function Y(lat){return (41.99-lat)*K;}
function f1(n){return Math.round(n*10)/10;}
/* our own routes first, then the busiest on this side of town, as many as the server takes at once */
function mapRts(){var s=rts();BUSY.forEach(function(x){if(s.length<8&&s.indexOf(x)<0)s.push(x);});return s;}
function home(){var q=CONFIG.home;return q?[X(q[1]),Y(q[0])]:null;}
function wide(){return window.innerWidth>700;}
/* where each view looks: ours is between home and our stations */
function aim(){
  var el=$("tmap"),q=home(),w=VIEWS[view][1],x,y,near=[];W=el&&el.clientWidth||350;H=wide()?896:Math.round(Math.min(W*1.3,window.innerHeight*0.64));
  TMAP.st.forEach(function(s){if(CONFIG.transit.trains.some(function(t){return t.name===s[0];}))near.push([s[2],s[3]]);});if(q)near.push(q,q);if(!near.length)near=[[500,700]];
  x=near.reduce(function(a,p){return a+p[0];},0)/near.length;y=near.reduce(function(a,p){return a+p[1];},0)/near.length;
  if(view==="city"){x=470;y=480;}if(view==="line"){x=90;y=990;w=Math.max(w,3750*W/H);}
  win={x:x-w/2,y:y-w*H/W/2,w:w};}
window.transitMap={
  html:function(){return '<div class="nav mv">'+["near","city","line"].map(function(v){return '<button data-mv="'+v+'" class="'+(v===view?"on":"")+'">'+VIEWS[v][0]+'</button>';}).join("")+'</div><div class="tmw"><div id="tmap"></div><div class="tmz"><button data-tz="1" aria-label="Zoom in">+</button><button data-tz="-1" aria-label="Zoom out">\u2212</button></div></div><div id="tmNote" class="dim">Loading trains and buses\u2026</div>';},
  start:function(){began=Date.now();veh={};last=null;win=null;draw();if(!paths)getPaths();poll();},
  stop:function(){clearTimeout(timer);timer=null;began=0;},
  view:function(v){view=v;began=Date.now();veh={};win=null;draw();place();}
};
function getPaths(){
  var l=mapRts();try{var c=JSON.parse(localStorage.getItem("wallPaths")||"null");if(c&&Math.abs(Date.now()-c.t)<30*86400000&&l.every(function(r){return c.p[r];})){paths=c.p;draw();return;}}catch(e){}
  getJSON(API+"?what=paths&rt="+l.join(",")).then(function(d){if(!d.paths)return;paths=d.paths;try{localStorage.setItem("wallPaths",JSON.stringify({t:Date.now(),p:paths}));}catch(e){}if(began)draw();},function(){});}
function P(cls,d,at){return d?'<path class="'+cls+'" d="'+d+'"'+(at||"")+'/>':"";}
function draw(){
  var el=$("tmap");if(!el)return;if(!win||!W)aim();
  var o="",big=win.w>1500,close=win.w<620,x0=win.x,y0=win.y,x1=x0+win.w,y1=y0+win.w*H/W,mine=(HUB.get("cfg:home")||{}).rts||[],q=home(),i,taken=[],txt="";
  px=win.w/W;u=px*(wide()?1.5:1);
  /* ground: drawn on a half-unit grid */
  o+='<g transform="scale(.5)">'+P("lake",CMAP.lake)+P("park",big?CMAP.bparks:CMAP.parks);
  if(close){var t=CMAP.ts,a,b,l="";for(a=Math.floor(x0/t)-1;a<=x1/t+1;a++)for(b=Math.floor(y0/t)-1;b<=y1/t+1;b++)l+=CMAP.loc[a+","+b]||"";o+=P("loc",l);}
  o+=P("riv",big?CMAP.briv:CMAP.riv,' style="stroke-width:'+(big?2:close?7:4)+'px"');if(!big)o+=P("maj"+(close?" cl":""),CMAP.maj.map(function(m){return m[1];}).join(""));o+=P("hwy"+(big?" bg":""),big?CMAP.bhwy:CMAP.hwy)+'</g>';
  if(paths&&!big)for(i in paths)paths[i].forEach(function(p){o+=P("bus"+(mine.indexOf(i)>=0?"":" oth"),"M"+p.map(function(c){return f1(X(c[1]))+","+f1(Y(c[0]));}).join("L"));});
  /* tracks: a pale edge, then the line's colour */
  var tk=[["y",CMAP.lines.y,0],["p",CMAP.lines.p2,0],["blue",CMAP.lines.blue,0],["pink",CMAP.lines.pink,1.6],["org",CMAP.lines.org,-1.6],["g",CMAP.lines.g,0],["brn",TMAP.loop,0],["p",CMAP.lines.px,-5.2],["red",TMAP.red,1.8],["brn",TMAP.brown,-1.8]];
  tk.forEach(function(z){o+=P("tke",z[1],' transform="translate('+f1(z[2]*u)+',0)"');});
  tk.forEach(function(z){o+=P("trk"+(big?" bg":""),z[1],' stroke="'+COL[z[0]]+'" transform="translate('+f1(z[2]*u)+',0)"');});
  function hit(r){return r[0]<x0+3*u||r[2]>x1-3*u||r[1]<y0||r[3]>y1||taken.some(function(z){return r[0]<z[2]&&r[2]>z[0]&&r[1]<z[3]&&r[3]>z[1];});}
  function label(s,x,y,size,cls,gap){var w=s.length*size*0.56,tr=[[x-gap-w,"end",x-gap],[x+gap,"start",x+gap]],n,r;
    for(n=0;n<2;n++){r=[tr[n][0]-2*u,y-size*0.62,tr[n][0]+w+2*u,y+size*0.62];if(!hit(r)){taken.push(r);txt+='<text class="'+cls+'" x="'+f1(tr[n][2])+'" y="'+f1(y+size*0.35)+'" text-anchor="'+tr[n][1]+'" font-size="'+f1(size)+'" stroke-width="'+f1(3.4*u)+'">'+esc(s)+'</text>';return true;}}return false;}
  /* home first, so nothing is written over it */
  if(q){taken.push([q[0]-15*u,q[1]-15*u,q[0]+15*u,q[1]+15*u]);}
  var st=TMAP.st.map(function(s){return [s[0],s[1],s[2],s[3],CONFIG.transit.trains.some(function(t){return t.name===s[0];})];}).concat(CMAP.st.map(function(s){return [s[0],s[1],s[2],s[3],false];})).filter(function(s){return s[2]>x0&&s[2]<x1&&s[3]>y0&&s[3]<y1;});
  st.forEach(function(s){taken.push([s[2]-5*u,s[3]-5*u,s[2]+5*u,s[3]+5*u]);});
  st.sort(function(a,b){return (b[4]?1:0)-(a[4]?1:0);});
  if(q&&!big)label("Home",q[0],q[1],15*u,"ours",17*u);
  st.forEach(function(s){if(big&&!s[4])return;o+='<circle class="sta'+(s[4]?" ours":"")+'" cx="'+s[2]+'" cy="'+s[3]+'" r="'+f1((s[4]?5.5:close?3.8:2.9)*u)+'"/>';if(s[4]||!big)label(s[0],s[2],s[3],(s[4]?15:close?12.5:11.5)*u,s[4]?"ours":"stn",(s[4]?14:10)*u);});
  if(big)CMAP.ends.forEach(function(s){o+='<circle class="sta" cx="'+s[1]+'" cy="'+s[2]+'" r="'+f1(3*u)+'"/>';label(s[0],s[1],s[2],12*u,"stn",8*u);});
  /* street names run along their streets, where there's room */
  if(!big)CMAP.maj.forEach(function(m){var sz=(close?11:10)*u,w=m[0].length*sz*0.56,done=false,n=0;
    m[2].forEach(function(p){for(var s=0;s<p.length-3&&!done;s+=2){var ax=p[s],ay=p[s+1],bx=p[s+2],by=p[s+3],dx=bx-ax,dy=by-ay,L=Math.sqrt(dx*dx+dy*dy);if(L<w*1.1)continue;
      for(var f=0.06;f<0.95&&!done;f+=0.11){var cx=ax+dx*f,cy=ay+dy*f;if(Math.min(f,1-f)*L<w/2)continue;var an=Math.atan2(dy,dx)*180/Math.PI;if(an>90)an-=180;if(an<-90)an+=180;if(an>80)an-=180;
        var c=Math.abs(Math.cos(an*Math.PI/180)),e=Math.abs(Math.sin(an*Math.PI/180)),hw=(w*c+sz*e)/2+2*u,hh=(w*e+sz*c)/2+2*u,r=[cx-hw,cy-hh,cx+hw,cy+hh];if(hit(r)||++n>40)continue;
        taken.push(r);done=true;txt+='<text class="str" transform="translate('+f1(cx)+","+f1(cy)+") rotate("+f1(an)+')" y="'+f1(sz*0.34)+'" text-anchor="middle" font-size="'+f1(sz)+'" stroke-width="'+f1(3*u)+'">'+esc(m[0])+'</text>';}}});});
  if(q)txt+='<g class="hm" transform="translate('+f1(q[0])+","+f1(q[1])+") scale("+f1(u*10)/10+')"><rect x="-13" y="-13" width="26" height="26" rx="8"/><path d="M-6.500 8V-8H3V8M3 -2.500H6.500V8M-8 8H8M-3.500 -4.500H-3.300M-0.200 -4.500H0M-3.500 -0.500H-3.300M-0.200 -0.500H0M-1.800 8V4.500"/></g>';
  el.innerHTML='<svg class="'+(isLight||lightPage()?"day":"nite")+'" style="height:'+H+'px" viewBox="'+[f1(x0),f1(y0),f1(win.w),f1(win.w*H/W)].join(" ")+'">'+o+txt+'<g id="tmV"></g></svg>';veh={};place();}
/* the phone page follows the photo's colours, so look at the page itself */
function lightPage(){var c=/(\d+)\D+(\d+)\D+(\d+)/.exec(getComputedStyle(document.body).backgroundColor||"");return !!c&&(+c[1]*3+ +c[2]*6+ +c[3])/10>128;}
/* drag to move, pinch or the buttons to zoom */
function clampW(w){return Math.max(110,Math.min(4200,w));}
function zoom(f,cx,cy){var w=clampW(win.w*f);f=w/win.w;win.x=cx-(cx-win.x)*f;win.y=cy-(cy-win.y)*f;win.w=w;}
function keepIn(){win.x=Math.max(-1700,Math.min(1700-win.w*0.3,win.x));win.y=Math.max(-1300,Math.min(3200-win.w*0.3,win.y));}
function shift(){var s=$("tmap").firstChild;if(s)s.setAttribute("viewBox",[f1(win.x),f1(win.y),f1(win.w),f1(win.w*H/W)].join(" "));}
var drag=null,moved=0;
function pts(e){var b=$("tmap").getBoundingClientRect(),t=e.touches||[e];return [].slice.call(t,0,2).map(function(p){return [p.clientX-b.left,p.clientY-b.top];});}
function grab(e){if(!$("tmap")||!win||!$("tmap").contains(e.target)){drag=null;return;}var p=pts(e);drag={p:p,x:win.x,y:win.y,w:win.w};moved=p.length>1?99:0;}
function haul(e){if(!drag||!$("tmap"))return;var p=pts(e);if(p.length!==drag.p.length){grab(e);return;}if(e.cancelable)e.preventDefault();var a=drag.p,s=drag.w/W;
  if(p.length>1){var d0=Math.hypot(a[0][0]-a[1][0],a[0][1]-a[1][1]),d1=Math.hypot(p[0][0]-p[1][0],p[0][1]-p[1][1]),w=clampW(drag.w*d0/Math.max(d1,20)),mx=(a[0][0]+a[1][0])/2,my=(a[0][1]+a[1][1])/2,nx=(p[0][0]+p[1][0])/2,ny=(p[0][1]+p[1][1])/2;win.w=w;win.x=drag.x+mx*s-nx*w/W;win.y=drag.y+my*s-ny*w/W;}
  else{moved=Math.max(moved,Math.abs(p[0][0]-a[0][0])+Math.abs(p[0][1]-a[0][1]));if(moved<6)return;win.x=drag.x-(p[0][0]-a[0][0])*s;win.y=drag.y-(p[0][1]-a[0][1])*s;}
  keepIn();shift();}
function drop(e){if(!drag)return;if(e.touches&&e.touches.length){grab(e);moved=99;return;}var m=moved;drag=null;if(m>=6){began=Date.now();draw();}}
document.addEventListener("touchstart",grab,false);document.addEventListener("touchmove",haul,{passive:false});document.addEventListener("touchend",drop,false);document.addEventListener("touchcancel",drop,false);
document.addEventListener("mousedown",grab,false);document.addEventListener("mousemove",haul,false);document.addEventListener("mouseup",drop,false);
document.addEventListener("click",function(e){var b=e.target,z=b.getAttribute&&b.getAttribute("data-tz");if(!z||!win)return;zoom(z==="1"?0.6:1.67,win.x+win.w/2,win.y+win.w*H/W/2);keepIn();began=Date.now();draw();if(!timer)poll();});
function svg(n,a){var e=document.createElementNS("http://www.w3.org/2000/svg",n);for(var k in a)e.setAttribute(k,a[k]);return e;}
function mark(x){
  var g=svg("g",{"data-veh":x.id,"class":"veh"+(x.dly?" late":"")}),big=win.w>1500,r=(x.line?(big?6.5:10):(win.w<620?9:7.5))*u,col=x.line?COL[x.line]:"#F7C23C";
  g.appendChild(svg("path",{d:"M0,"+f1(-r*1.75)+"L"+f1(r*.75)+","+f1(-r*.6)+"L"+f1(-r*.75)+","+f1(-r*.6)+"Z",fill:col,stroke:"#fff","stroke-width":f1(u),"class":"hd"}));
  g.appendChild(svg("circle",{r:f1(r),fill:col,stroke:"#fff","stroke-width":f1(1.5*u)}));
  if(x.line){g.appendChild(svg("path",{d:"M"+f1(-r*.5)+","+f1(-r*.45)+"H"+f1(r*.5)+"V"+f1(r*.35)+"H"+f1(-r*.5)+"Z M"+f1(-r*.3)+","+f1(r*.35)+"L"+f1(-r*.5)+","+f1(r*.65)+" M"+f1(r*.3)+","+f1(r*.35)+"L"+f1(r*.5)+","+f1(r*.65)+" M"+f1(-r*.5)+",0H"+f1(r*.5),fill:"none",stroke:"#fff","stroke-width":f1(r*.12)}));}
  else{var t=svg("text",{y:f1(r*.38),"text-anchor":"middle","font-size":f1(r*(x.rt.length>2?0.9:1.08)),"class":"bn"});t.textContent=x.rt;g.appendChild(t);}
  return g;}
function place(){
  var box=$("tmV");if(!box||!last||!win)return;var seen={},n=0,m=0,big=win.w>1500,x1=win.x+win.w,y1=win.y+win.w*H/W;
  (last.trains||[]).concat(big?[]:last.buses||[]).forEach(function(x){
    var ax=X(x.lon),ay=Y(x.lat);seen[x.id]=1;if(ax>win.x&&ax<x1&&ay>win.y&&ay<y1){if(x.line)n++;else m++;}
    var h=veh[x.id];if(!h){h=veh[x.id]={g:mark(x)};h.g.style.transform="translate("+f1(ax)+"px,"+f1(ay)+"px)";box.appendChild(h.g);}
    else h.g.style.transform="translate("+f1(ax)+"px,"+f1(ay)+"px)";
    h.g.querySelector(".hd").setAttribute("transform","rotate("+x.hd+")");h.x=x;});
  for(var i in veh)if(!seen[i]){box.removeChild(veh[i].g);delete veh[i];}
  note(n,m);}
function note(n,m){var e=$("tmNote");if(!e)return;var h=picked&&veh[picked];
  if(h){var x=h.x;e.textContent=(x.line?NAME[x.line]+" to "+x.dest+", next stop "+x.next+(x.app?" (arriving)":""):"#"+x.rt+" bus to "+x.dest)+(x.dly?" \u00b7 delayed":"");return;}
  e.textContent=n+" train"+(n===1?"":"s")+(win.w>1500?"":" and "+m+" bus"+(m===1?"":"es"))+" on this map now. Tap one to see where it\u2019s going."+(win.w>1500?" Only Red, Brown and Purple trains are live so far.":"")+"";}
document.addEventListener("click",function(e){var t=e.target;while(t&&t.getAttribute&&t!==document){var v=t.getAttribute("data-veh");if(v&&moved<6){picked=v;began=Date.now();place();return;}t=t.parentNode;}},true);
function poll(){
  clearTimeout(timer);if(!began||!$("tmap")){began=0;return;}
  if(Date.now()-began>10*60000){var e=$("tmNote");if(e)e.textContent="Paused. Close and reopen to keep watching.";began=0;return;}
  getJSON(API+"?what=map&rt="+mapRts().join(",")).then(function(d){if(!began)return;if(!d.trains&&!d.buses)throw 0;if(last){d.trains=d.trains||last.trains;d.buses=d.buses||last.buses;}last=d;place();timer=setTimeout(poll,20000);},
    function(){if(!began)return;var e=$("tmNote");if(e&&!last)e.textContent="The live map isn\u2019t available right now.";timer=setTimeout(poll,30000);})["catch"](function(){timer=setTimeout(poll,30000);});}
})();
