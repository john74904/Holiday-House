/* The wall's half of the shared notebook: lists, chores, travel, notes, settings. Until the server
   part is live, everything keeps working from this tablet's own storage exactly as before. */
(function(){
var isWall=/Chrome\/(5[0-9])\./.test(navigator.userAgent)&&/Android/.test(navigator.userAgent)&&window.top===window;
HUB.dev=isWall?"wall":"viewer";HUB.ver=APP_VERSION;
HUB.every=function(){var h=new Date().getHours();return !isWall?300000:(h>=23||h<6)?600000:90000;};
/* this screen was removed from the list of devices: erase everything it holds */
HUB.gone=function(){location.replace(location.pathname+"?forget");};
var pinged=0;HUB.extra=function(b){if(isWall&&Math.abs(Date.now()-pinged)>290000){pinged=Date.now();b.ping=true;b.ver=APP_VERSION;}return b;};

/* ---- lists and chores: same functions the page already uses, now backed by the notebook ---- */
function wrap(getName,saveName,p,to,from){
  var oldGet=window[getName],oldSave=window[saveName];
  window[getName]=function(){if(!HUB.on)return oldGet();return hubList(p).map(function(r){var x=from(r.v);x.id=r.id;x.o=r.v.o;return x;});};
  window[saveName]=function(t){if(!HUB.on){oldSave(t);return;}
    var put={},keep={},last=0;t.forEach(function(x){last=Math.max(last,x.o||0);});
    t.forEach(function(x){if(!x.id){x.id=HUB.id();x.o=Math.max(Date.now(),last+1);last=x.o;}keep[p+x.id]=1;var v=to(x);v.o=x.o;put[p+x.id]=v;});
    HUB.all(p).forEach(function(r){if(!keep[r.k])put[r.k]=null;});HUB.put(put);};
  return oldGet;}
var todo=function(x){return {t:x.text,d:x.done?1:0};},unTodo=function(v){return {text:v.t,done:!!v.d};};
var old={todo:wrap("getT","saveT","todo:",todo,unTodo),groc:wrap("getG","saveG","groc:",todo,unTodo),
  chore:wrap("getC","saveC","chore:",function(x){return {t:x.text,w:x.who};},function(v){return {text:v.t,who:v.w||0};})};

/* ---- travel: visited places and the counts beside them ---- */
function rd(k){try{return JSON.parse(localStorage.getItem(k)||"{}");}catch(e){return {};}}
var oldSaveTv=window.saveTv,pulling=false;
window.saveTv=function(t){oldSaveTv(t);if(HUB.on&&!pulling)pushTravel();};
function wanted(){var w={},v=rd("wallVisited"),t=rd("wallTravel"),p,c;
  for(p in v)for(c in v[p])v[p][c].forEach(function(x){w["visit:"+p+"|"+c+"|"+x]=1;});
  for(p in t)for(c in t[p])w["count:"+p+"|"+c]=t[p][c];return w;}
function pushTravel(){var w=wanted(),put={};for(var k in w)put[k]=w[k];
  HUB.all("visit:").forEach(function(r){if(!w[r.k])put[r.k]=null;});HUB.put(put);}
function pullTravel(){var v={},t={};
  HUB.all("visit:").forEach(function(r){var a=r.id.split("|"),p=v[a[0]]||(v[a[0]]={});(p[a[1]]||(p[a[1]]=[])).push(a.slice(2).join("|"));});
  HUB.all("count:").forEach(function(r){var a=r.id.split("|");(t[a[0]]||(t[a[0]]={}))[a[1]]=r.v;});
  CONFIG.people.forEach(function(p){["states","countries","parks","continents"].forEach(function(c){var n=((v[p]||{})[c]||[]).length,x=t[p]||(t[p]={});x[c]=Math.max(x[c]||0,n);});});
  pulling=true;try{localStorage.setItem("wallVisited",JSON.stringify(v));}catch(e){}oldSaveTv(t);pulling=false;renderTravel();if(window.detailRefresh)detailRefresh("travel");}

/* first contact: the wall adds what it already has; any other screen just takes the shared copy */
HUB.first=function(){
  if(!isWall)return;var put={},p;
  for(p in old)old[p]().forEach(function(x,i){var id="w"+i+(x.text||"").length.toString(36)+HUB.id(),o=Date.now()-1000+i;
    if(HUB.all(p+":").some(function(r){return r.v.t===x.text;}))return;
    put[p+":"+id]=p==="chore"?{t:x.text,w:x.who||0,o:o}:{t:x.text,d:x.done?1:0,o:o};});
  var w=wanted();for(p in w)if(HUB.get(p)===undefined)put[p]=w[p];
  var wk=rd("wallWalk");if(HUB.get("walk:all")===undefined)for(p in wk){put["walk:all"]=wk;break;}
  HUB.put(put);};

/* ---- walking times and settings ---- */
function pushWalk(){if(HUB.on)HUB.put({"walk:all":rd("wallWalk")});}
window.hubWalk=pushWalk;
var base={photoSeconds:CONFIG.photoSeconds,idleSeconds:CONFIG.idleSeconds,dimFrom:CONFIG.dim.from,dimTo:CONFIG.dim.to,headsUp:30},
  ok={photoSeconds:[5,600],idleSeconds:[15,3600],dimFrom:[0,23],dimTo:[0,23],headsUp:[0,120]};
function setting(n){var v=HUB.get("set:"+n);return typeof v==="number"&&v>=ok[n][0]&&v<=ok[n][1]?v:base[n];}
window.hubSetting=setting;
function settings(){var s=CONFIG.photoSeconds;CONFIG.photoSeconds=setting("photoSeconds");CONFIG.idleSeconds=setting("idleSeconds");CONFIG.dim.from=setting("dimFrom");CONFIG.dim.to=setting("dimTo");
  PICKED={};HUB.all("focus:").forEach(function(r){var v=r.v;if(Array.isArray(v)&&v.length===4&&v.every(function(n){return typeof n==="number"&&n>=0&&n<=1;})&&v[2]>v[0]&&v[3]>v[1])PICKED[r.id]=v;});
  if(s!==CONFIG.photoSeconds&&photoTimer&&!vidOn)slideNext();}

/* ---- notes from a phone ---- */
function ago(t){var m=Math.round((Date.now()+(HUB.info().off||0)-t)/60000);return m<1?"just now":m<60?m+" min ago":m<1440?Math.round(m/60)+(m<90?" hour ago":" hours ago"):Math.round(m/1440)+(m<2160?" day ago":" days ago");}
function notes(){var now=Date.now()+(HUB.info().off||0);return HUB.all("note:").filter(function(r){return r.v&&r.v.t&&!r.v.w&&(!r.v.u||r.v.u>now);}).sort(function(a,b){return b.v.at-a.v.at;});}
var shownNotes="",seenNote=rd("wallNoteSeen").at||0;
function renderNotes(){
  var l=notes(),h=l.slice(0,3).map(function(r){return '<div class="nt"><span class="chip2">'+esc(r.v.f||"?")+'</span><div class="ntx"><div class="ntt">'+esc(r.v.t)+'</div><div class="nta">'+ago(r.v.at)+'</div></div><button data-note="'+esc(r.k)+'">Got it</button></div>';}).join("")+(l.length>3?'<div class="nta more">and '+(l.length-3)+" more</div>":"");
  ["noteBar","pmNote"].forEach(function(i){var e=$(i);if(e&&h!==shownNotes){e.innerHTML=h;e.style.display=h?"block":"none";}});
  shownNotes=h;
  if(l.length&&l[0].v.at>seenNote){seenNote=l[0].v.at;try{localStorage.setItem("wallNoteSeen",JSON.stringify({at:seenNote}));}catch(e){}
    ["noteBar","pmNote"].forEach(function(i){var e=$(i);if(e){e.className="";void e.offsetWidth;e.className="fresh";}});}}
document.addEventListener("click",function(e){var k=e.target.getAttribute&&e.target.getAttribute("data-note");if(!k)return;
  e.stopImmediatePropagation();e.preventDefault();var o={};o[k]=null;HUB.put(o);},true);
/* notes past their time are cleared away by the wall */
function tidy(){if(!HUB.on)return;var now=Date.now()+(HUB.info().off||0),o={};if(!clockOk())return;
  HUB.all("note:").forEach(function(r){if(r.v.u&&r.v.u<now)o[r.k]=null;});HUB.put(o);renderNotes();}
setInterval(tidy,30000);

/* ---- travel notes sent by an iPhone Shortcut ---- */
function norm(s){return s.toLowerCase().replace(/[\u00e0-\u00e5]/g,"a").replace(/\u00e7/g,"c").replace(/[\u00e8-\u00eb]/g,"e").replace(/[\u00ec-\u00ef]/g,"i").replace(/\u00f1/g,"n").replace(/[\u00f2-\u00f6]/g,"o").replace(/[\u00f9-\u00fc]/g,"u")
  .replace(/&/g," and ").replace(/\b(national parks?|preserve|np|the|and|of)\b/g," ").replace(/[^a-z0-9]+/g,"");}
var ALIAS={usa:"United States",us:"United States",america:"United States",unitedstatesamerica:"United States",czechia:"Czech Republic",turkey:"T\u00fcrkiye",holland:"Netherlands",vatican:"Vatican City",bosnia:"Bosnia and Herzegovina",macedonia:"North Macedonia",ivorycoast:"C\u00f4te d\u2019Ivoire",burma:"Myanmar",swaziland:"Eswatini",capeverde:"Cabo Verde",easttimor:"Timor-Leste",stmaarten:"Sint Maarten",tetons:"Grand Teton",smokies:"Great Smoky Mountains",smokymountains:"Great Smoky Mountains",volcanoes:"Hawai\u02bbi Volcanoes",gatewayarch:"Gateway Arch",bahamas:"Bahamas"};
window.hubImport=function(cat,text){
  var names=PLACES[cat].concat(cat==="countries"?PLACES.extras:[]),by={},hit=[],miss=[],skip=false;
  names.forEach(function(x){by[norm(x)]=x;});
  for(var a in ALIAS)if(names.indexOf(ALIAS[a])>=0&&!by[a])by[a]=ALIAS[a];
  (""+text).split(/[\n\r,;]+/).forEach(function(raw){
    var s=raw.replace(/^\s+|\s+$/g,"");if(!s)return;
    var n=by[norm(s.replace(/^[\s\-\*\u2022\u25e6\u25cb\u25cf\u2610\u2611\u2713\u2714\d.)\[\]xX]+(?=\s*\S)/,function(m){return /^[xX]/.test(m)?m:"";}).replace(/\(.*?\)|\s[\u2013-]\s.*$/g,""))];
    if(/^\s*([-*]\s*)?\[\s\]|^\s*[\u2610\u25e6\u25cb]/.test(s))return;                       /* an unticked box */
    if(n){if(!skip&&hit.indexOf(n)<0)hit.push(n);return;}
    if(/not (yet|been|visited)|to (visit|go|do|see)|remaining|still|missing|left|wish|want|bucket|need|unvisited/i.test(s)){skip=true;return;}
    if(/visited|been|done|seen|so far|complete/i.test(s)){skip=false;return;}
    if(!skip&&/[a-z]/i.test(s)&&s.length<40&&!/states|countries|parks|continents|total|^\d+/i.test(s))miss.push(s);});
  return {hit:hit,miss:miss};};
function imports(){if(!isWall||!HUB.on)return;
  HUB.all("import:").forEach(function(r){var a=r.id.split("|"),p=a[0],c=a[1],o={};if(!r.v||!r.v.t||CONFIG.people.indexOf(p)<0||!PLACES[c]){o[r.k]=null;HUB.put(o);return;}
    var res=hubImport(c,r.v.t),v=rd("wallVisited"),t=rd("wallTravel"),w=v[p]||(v[p]={}),l=w[c]||(w[c]=[]),n=0;
    res.hit.forEach(function(x){if(l.indexOf(x)<0){l.push(x);n++;}});
    if(n){try{localStorage.setItem("wallVisited",JSON.stringify(v));}catch(e){}(t[p]||(t[p]={}))[c]=Math.max(t[p][c]||0,l.length);saveTv(t);renderTravel();}
    o[r.k]=null;o["log:"+r.id]={at:r.v.at||Date.now(),read:res.hit.length,added:n,miss:res.miss.slice(0,20)};HUB.put(o);});}

/* ---- wedding replies ---- */
window.hubRsvp=function(){var r=HUB.info().rsvp;return r&&r.replies?r:null;};
function rsvpChip(){var r=hubRsvp(),e=$("cdRsvp");if(!e)return;e.textContent=r&&(r.yes||r.hope)?"\u00b7 "+(r.yes?r.yes+" planning on it":r.hope+" hoping to come"):"";
  e.style.display="";var box=e.parentNode;if(box.scrollWidth>box.clientWidth+1||box.getBoundingClientRect().right>box.parentNode.getBoundingClientRect().right+1)e.style.display="none";}

HUB.onchange(function(keys){
  function any(p){return keys.some(function(k){return k.indexOf(p)===0;});}
  if(any("todo:"))renderTodos();if(any("groc:"))renderGroc();if(any("chore:"))renderChores();
  if((any("visit:")||any("count:"))&&!pulling){var w=wanted(),same=true;HUB.all("visit:").concat(HUB.all("count:")).forEach(function(r){if(w[r.k]!==r.v)same=false;delete w[r.k];});for(var k in w)same=false;if(!same)pullTravel();}
  if(any("walk:")){var q=HUB.get("walk:all");if(q){try{localStorage.setItem("wallWalk",JSON.stringify(q));}catch(e){}renderTransit();}}
  if(any("set:")||any("focus:"))settings();
  if(any("note:"))renderNotes();
  if(any("import:"))imports();
  rsvpChip();if(window.detailRefresh&&!keys.length)detailRefresh("wedding");});
if(HUB.on){renderTodos();renderGroc();renderChores();settings();imports();}
/* the first time a screen is let in, start again with this home's details in place */
HUB.onchange(function(k){if(k.indexOf("cfg:home")>=0&&HOME.changed()&&!wallBusy())location.reload();});
/* which bus routes stop near us is learned from the arrivals, and kept with the rest */
setInterval(function(){var c=HUB.get("cfg:home"),b=(transitData&&transitData.buses)||[],l,n;if(!isWall||!c)return;l=(c.rts||[]).slice();n=l.length;b.forEach(function(x){if(l.indexOf(""+x.rt)<0&&l.length<8)l.push(""+x.rt);});
  if(l.length>n){c=JSON.parse(JSON.stringify(c));c.rts=l;HUB.put({"cfg:home":c});HOME.changed();}},60000);
renderNotes();rsvpChip();HUB.start();
/* someone is at the wall: fetch the latest right away */
var woke=0;["touchstart","mousedown"].forEach(function(n){document.addEventListener(n,function(){if(HUB.on&&Date.now()-woke>20000){woke=Date.now();HUB.now();}},true);});
})();
