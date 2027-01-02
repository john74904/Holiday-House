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
var VIEWS={near:["Our area",90,250,330,440],city:["North Side",90,40,660,880],line:["Whole line",-760,-60,2070,2760]},
  view="near",timer=null,began=0,veh={},paths=null,picked=null,last=null,COL={red:"#cf2e38",brn:"#86572a",p:"#7a4fb5"},NAME={red:"Red Line",brn:"Brown Line",p:"Purple Line"};
function X(lon){return (lon+87.72)*C*K;}function Y(lat){return (41.99-lat)*K;}
function aim(){if(CONFIG.lat===null||CONFIG.lat===undefined)return;VIEWS.near[1]=Math.round(X(CONFIG.lon)-165);VIEWS.near[2]=Math.round(Y(CONFIG.lat)-216);}
function f1(n){return Math.round(n*10)/10;}
window.transitMap={
  html:function(){aim();return '<div class="nav mv">'+["near","city","line"].map(function(v){return '<button data-mv="'+v+'" class="'+(v===view?"on":"")+'">'+VIEWS[v][0]+'</button>';}).join("")+'</div><div id="tmap"></div><div id="tmNote" class="dim">Loading trains and buses\u2026</div>';},
  start:function(){aim();began=Date.now();veh={};last=null;draw();if(!paths)getPaths();poll();},
  stop:function(){clearTimeout(timer);timer=null;began=0;},
  view:function(v){view=v;began=Date.now();veh={};draw();place();}
};
function getPaths(){
  try{var c=JSON.parse(localStorage.getItem("wallPaths")||"null");if(c&&Math.abs(Date.now()-c.t)<30*86400000&&rts().every(function(r){return c.p[r];})){paths=c.p;draw();return;}}catch(e){}
  getJSON(API+"?what=paths&rt="+rts().join(",")).then(function(d){if(!d.paths)return;paths=d.paths;try{localStorage.setItem("wallPaths",JSON.stringify({t:Date.now(),p:paths}));}catch(e){}if(began)draw();},function(){});}
function draw(){
  var el=$("tmap");if(!el)return;var v=VIEWS[view],k=v[3]/672,o="",i,near=view==="near";
  o='<path class="land" d="'+TMAP.land+'"/>';
  if(view!=="line")TMAP.hoods.forEach(function(h){o+='<path class="hood" d="'+h[1]+'"/>';});
  if(paths&&view!=="line")for(i in paths)paths[i].forEach(function(p){o+='<path class="bus" d="M'+p.map(function(q){return f1(X(q[1]))+","+f1(Y(q[0]));}).join("L")+'"/>';});
  o+='<path class="trk" stroke="'+COL.p+'" d="'+TMAP.loop+'"/><path class="trk" stroke="'+COL.red+'" transform="translate('+f1(3.2*k)+',0)" d="'+TMAP.red+'"/><path class="trk" stroke="'+COL.brn+'" transform="translate('+f1(-3.2*k)+',0)" d="'+TMAP.brown+'"/>';
  TMAP.st.forEach(function(s){var ours=CONFIG.transit.trains.some(function(t){return t.name===s[0];});if(view==="line"&&!ours)return;
    o+='<circle class="sta'+(ours?" ours":"")+'" cx="'+s[2]+'" cy="'+s[3]+'" r="'+f1((ours?8:5)*k)+'"/>';
    if(ours||near||(view==="city"&&/Belmont|Howard|Kimball|Addison|Wilson|Sedgwick|Clark\/Division|Western|Lake$/.test(s[0])&&s[0]!=="State/Lake"&&s[0]!=="Clark/Lake"))
      o+='<text x="'+f1(s[2]-13*k)+'" y="'+f1(s[3]+6*k)+'" text-anchor="end" font-size="'+f1((ours?21:17)*k)+'" stroke-width="'+f1(5*k)+'" class="'+(ours?"ours":"")+'">'+esc(s[0])+'</text>';});
  el.innerHTML='<svg style="background:'+(isLight?"#a9cbe0":"#16293a")+'" viewBox="'+v.slice(1).join(" ")+'">'+o+'<g id="tmV"></g></svg>';veh={};place();}
function svg(n,a){var e=document.createElementNS("http://www.w3.org/2000/svg",n);for(var k in a)e.setAttribute(k,a[k]);return e;}
function mark(x,k){
  var g=svg("g",{"data-veh":x.id,"class":"veh"+(x.dly?" late":"")}),s=view==="line"?.62:view==="city"?.8:1,r=(x.line?17:15)*k*s,col=x.line?COL[x.line]:"#F7C23C";
  var a=svg("path",{d:"M0,"+f1(-r*1.75)+"L"+f1(r*.75)+","+f1(-r*.6)+"L"+f1(-r*.75)+","+f1(-r*.6)+"Z",fill:col,stroke:"#fff","stroke-width":f1(1.6*k),"class":"hd"});
  g.appendChild(a);g.appendChild(svg("circle",{r:f1(r),fill:col,stroke:"#fff","stroke-width":f1(2.4*k)}));
  if(x.line){g.appendChild(svg("path",{d:"M"+f1(-r*.5)+","+f1(-r*.45)+"H"+f1(r*.5)+"V"+f1(r*.35)+"H"+f1(-r*.5)+"Z M"+f1(-r*.3)+","+f1(r*.35)+"L"+f1(-r*.5)+","+f1(r*.65)+" M"+f1(r*.3)+","+f1(r*.35)+"L"+f1(r*.5)+","+f1(r*.65)+" M"+f1(-r*.5)+",0H"+f1(r*.5),fill:"none",stroke:"#fff","stroke-width":f1(2*k*s)}));}
  else{var t=svg("text",{y:f1(r*.38),"text-anchor":"middle","font-size":f1(r*1.08),"class":"bn"});t.textContent=x.rt;g.appendChild(t);}
  return g;}
function place(){
  var box=$("tmV");if(!box||!last)return;var k=VIEWS[view][3]/672,seen={},n=0,m=0,v=VIEWS[view];
  (last.trains||[]).concat(view==="line"?[]:last.buses||[]).forEach(function(x){
    var px=X(x.lon),py=Y(x.lat);seen[x.id]=1;if(px>v[1]&&px<v[1]+v[3]&&py>v[2]&&py<v[2]+v[4]){if(x.line)n++;else m++;}
    var h=veh[x.id];if(!h){h=veh[x.id]={g:mark(x,k)};h.g.style.transform="translate("+f1(px)+"px,"+f1(py)+"px)";box.appendChild(h.g);}
    else h.g.style.transform="translate("+f1(px)+"px,"+f1(py)+"px)";
    h.g.querySelector(".hd").setAttribute("transform","rotate("+x.hd+")");h.x=x;});
  for(var i in veh)if(!seen[i]){box.removeChild(veh[i].g);delete veh[i];}
  note(n,m);}
function note(n,m){var e=$("tmNote");if(!e)return;var h=picked&&veh[picked];
  if(h){var x=h.x;e.textContent=(x.line?NAME[x.line]+" to "+x.dest+", next stop "+x.next+(x.app?" (arriving)":""):"#"+x.rt+" bus to "+x.dest)+(x.dly?" \u00b7 delayed":"");return;}
  e.textContent=n+" train"+(n===1?"":"s")+(view==="line"?"":" and "+m+" bus"+(m===1?"":"es"))+" on this map now. Tap one to see where it\u2019s going.";}
document.addEventListener("click",function(e){var t=e.target;while(t&&t.getAttribute&&t!==document){var v=t.getAttribute("data-veh");if(v){picked=v;began=Date.now();place();return;}t=t.parentNode;}},true);
function poll(){
  clearTimeout(timer);if(!began||!$("tmap")){began=0;return;}
  if(Date.now()-began>10*60000){var e=$("tmNote");if(e)e.textContent="Paused. Close and reopen to keep watching.";began=0;return;}
  getJSON(API+"?what=map&rt="+rts().join(",")).then(function(d){if(!began)return;if(!d.trains&&!d.buses)throw 0;if(last){d.trains=d.trains||last.trains;d.buses=d.buses||last.buses;}last=d;place();timer=setTimeout(poll,20000);},
    function(){if(!began)return;var e=$("tmNote");if(e&&!last)e.textContent="The live map isn\u2019t available right now.";timer=setTimeout(poll,30000);})["catch"](function(){timer=setTimeout(poll,30000);});}
})();
