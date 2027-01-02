/* Tap-to-expand views. Uses the helpers and data already on the page (index.html). */
(function(){
var open=null,home=null,body,st={cat:"states",who:CONFIG.people[0],month:0,day:null};
var sheet=document.createElement("div");sheet.id="dt";
sheet.innerHTML='<div class="dth"><h2 id="dtTitle"></h2><button id="dtX" aria-label="Close">Close</button></div><div id="dtBody"></div>';
document.body.appendChild(sheet);body=$("dtBody");
function h3(s){return '<h3>'+s+'</h3>';}
function dayName(s){var p=s.split("-");return new Date(+p[0],p[1]-1,+p[2]);}
function longDate(d){return DOW[d.getDay()]+", "+MON[d.getMonth()]+" "+d.getDate();}
function key(d){return d.getFullYear()+"-"+pad2(d.getMonth()+1)+"-"+pad2(d.getDate());}
function evRows(list){return list.map(function(e){return '<div class="ev"'+(window.calTap?calTap(e):"")+'><div class="tm">'+(e.time?fmtClock("T"+e.time):"all day")+'</div><div class="ti">'+esc(e.title)+'</div></div>';}).join("");}

var V={
weather:{title:CONFIG.cityLabel?CONFIG.cityLabel+" weather":"Weather",draw:function(){
  var c=null;try{c=JSON.parse(localStorage.getItem("wallWx")||"null");}catch(e){}
  if(!c)return '<p class="dim">The forecast hasn\u2019t loaded yet.</p>';
  var d=c.d,h=d.hourly,D=d.daily,cw=d.current_weather,i,out,now=new Date(),nk=key(now)+"T"+pad2(now.getHours()),s=0;
  for(i=0;i<h.time.length;i++)if(h.time[i].slice(0,13)>=nk){s=i;break;}
  function fact(a,b){return '<div class="fact"><div class="dim">'+a+'</div><b>'+b+'</b></div>';}
  out='<div class="wxbig"><span class="huge">'+Math.round(cw.temperature)+'\u00B0</span><span class="mid">'+wxText(cw.weathercode)+'</span></div><div class="facts">'+
    (h.apparent_temperature?fact("Feels like",Math.round(h.apparent_temperature[s])+"\u00B0"):"")+
    (cw.windspeed!==undefined?fact("Wind",Math.round(cw.windspeed)+" mph"):"")+
    fact("Sunrise",fmtClock(D.sunrise[0]))+fact("Sunset",fmtClock(D.sunset[0]))+'</div>'+h3("Next 24 hours")+'<div class="hgrid">';
  for(i=s;i<Math.min(s+24,h.time.length);i++){var hh=+h.time[i].slice(11,13),pp=h.precipitation_probability?h.precipitation_probability[i]:0;
    out+='<div class="hc"><div class="dim">'+(hh%12||12)+(hh<12?"am":"pm")+'</div>'+hrIcon(h.weathercode[i],hh)+'<b>'+Math.round(h.temperature_2m[i])+'\u00B0</b><div class="rain">'+(pp>=10?pp+"%":"&nbsp;")+'</div></div>';}
  out+='</div>';
  if(D.time&&D.weathercode&&D.time.length>2){
    var lo=Math.min.apply(null,D.temperature_2m_min),hi=Math.max.apply(null,D.temperature_2m_max),sp=Math.max(1,hi-lo);
    out+=h3("Next 7 days")+D.time.map(function(t,n){var a=D.temperature_2m_min[n],b=D.temperature_2m_max[n],r=D.precipitation_probability_max?D.precipitation_probability_max[n]:0;
      return '<div class="wd"><span class="wdn">'+(n?DOW[dayName(t).getDay()]:"Today")+'</span>'+hrIcon(D.weathercode[n],12)+'<span class="rain wdr">'+(r>=10?r+"%":"")+'</span><span class="wdt dim">'+Math.round(a)+'\u00B0</span><span class="wdb"><i style="left:'+((a-lo)/sp*100)+'%;right:'+((hi-b)/sp*100)+'%"></i></span><span class="wdt"><b>'+Math.round(b)+'\u00B0</b></span></div>';}).join("");}
  return out;}},

transit:{title:"Trains and buses",live:1,draw:function(){
  var tabs='<div class="nav"><button data-tm="0" class="'+(st.tmap?"":"on")+'">Arrivals</button><button data-tm="1" class="'+(st.tmap?"on":"")+'">Live map</button></div>';
  if(st.tmap)return tabs+transitMap.html()+alertsHtml();
  if(!transitData)return tabs+'<p class="dim">Still connecting to CTA.</p>';
  function row(svg,r){var ok=r.all.filter(function(m){return m>=r.walk;}),miss=r.all.filter(function(m){return m<r.walk;}),l=miss.slice(-1).concat(ok).slice(0,4),go=r.walk&&ok.length?ok[0]-r.walk:null;
    return '<div class="big">'+svg+'<span class="to">'+esc(r.e.dest)+'</span><span class="ms">'+(goSoon(r.all,r.walk)?'<span class="trtimes soon">'+minsHtml(l,true,r.walk)+'</span>':minsHtml(l,true,r.walk))+(go===null?"":'<div class="lv">'+(go<=0?"leave now":"leave in "+go+" min")+'</div>')+'</span></div>';}
  function head(name,k){var s=window.WALK?WALK.say(k,walks()[k]):"";return '<div class="wk">'+h3(esc(name))+(s?'<span>'+esc(s)+'</span>':"")+'</div>';}
  var out=tabs+(window.alertsHtml?alertsHtml():""),T=transitData.trains||[],B=transitData.buses||[],tk=function(e){return e.sta+"|"+e.line+"|"+e.dest;},bk=function(e){return e.stpid+"|"+e.rt+"|"+e.dest;};
  CONFIG.transit.trains.forEach(function(s){var g=trGroup(T.filter(function(e){return e.sta===s.name;}),tk);
    out+=head(s.name,"t"+s.name)+(g.length?g.map(function(r){return row(trainSvg(r.e.line,72),r);}).join(""):'<p class="dim">No trains due</p>');});
  CONFIG.transit.buses.forEach(function(s){var g=trGroup(B.filter(function(e){return (""+e.stpid)===(""+s.stpid);}),bk);
    if(g.length)out+=head(s.label,"b"+s.stpid)+g.map(function(r){return row(busSvg(r.e.rt,62),r);}).join("");});
  return out+'<p class="dim">Arrivals you can\u2019t catch on foot turn grey.</p>';}},

wedding:{title:"Our wedding",draw:function(){
  var w=new Date(CONFIG.weddingY,CONFIG.weddingM-1,CONFIG.weddingD),n=new Date(),t=new Date(n.getFullYear(),n.getMonth(),n.getDate()),d=Math.round((w-t)/86400000);
  if(d<=0)return '<div class="wed"><div class="huge">'+(d?"\u2764":"\uD83C\uDF89")+'</div><p class="mid">'+(d?"Married!":"Today\u2019s the day!")+'</p></div>';
  var m=(w.getFullYear()-t.getFullYear())*12+w.getMonth()-t.getMonth(),a=new Date(t.getFullYear(),t.getMonth()+m,t.getDate());if(a>w){m--;a=new Date(t.getFullYear(),t.getMonth()+m,t.getDate());}
  var rest=Math.round((w-a)/86400000),wk=Math.floor(d/7),wr=d%7;
  function pl(x,s){return x+" "+s+(x===1?"":"s");}
  var out='<div class="wed"><div class="huge">'+d+'</div><p class="mid">'+(d===1?"day":"days")+' to go</p><p class="dim">'+longDate(w)+", "+w.getFullYear()+'</p></div><div class="facts"><div class="fact"><div class="dim">In weeks</div><b>'+pl(wk,"week")+(wr?", "+pl(wr,"day"):"")+'</b></div><div class="fact"><div class="dim">In months</div><b>'+pl(m,"month")+(rest?", "+pl(rest,"day"):"")+'</b></div></div>';
  var rv=window.hubRsvp&&hubRsvp();if(rv)out+=h3("Early replies")+'<div class="facts"><div class="fact"><div class="dim">Planning on it</div><b>'+rv.yes+'</b></div><div class="fact"><div class="dim">Hoping to</div><b>'+rv.hope+'</b></div><div class="fact"><div class="dim">Probably can\u2019t</div><b>'+rv.no+'</b></div></div>';
  var ms=[365,300,250,200,150,100,75,50,30,14,7,1].filter(function(x){return x<d;}).slice(0,5);
  if(ms.length)out+=h3("Coming up")+ms.map(function(x){var q=new Date(w.getFullYear(),w.getMonth(),w.getDate()-x);return '<div class="ev"><div class="ti">'+pl(x,"day")+' to go</div><div class="dim">'+longDate(q)+'</div></div>';}).join("");
  return out;}},

agenda:{title:"Coming up",draw:function(){
  var t=todayStr(),by={},days=[];EVENTS.forEach(function(e){if(e.date<t)return;if(!by[e.date]){by[e.date]=[];days.push(e.date);}by[e.date].push(e);});days.sort();
  if(!days.length)return (window.calAdd?calAdd(t):"")+'<p class="dim">Nothing on the calendar for the next 10 weeks.</p>';
  return (window.calAdd?calAdd(t):"")+days.map(function(k){return h3(k===t?"Today":longDate(dayName(k)))+evRows(by[k]);}).join("");}},

month:{title:"",draw:function(){
  var n=new Date(),f=new Date(n.getFullYear(),n.getMonth()+st.month,1),y=f.getFullYear(),m=f.getMonth(),t=todayStr(),ev={},i;
  EVENTS.forEach(function(e){(ev[e.date]=ev[e.date]||[]).push(e);});
  $("dtTitle").textContent=MON[m]+" "+y;
  var out='<div class="nav"><button data-nav="-1">Previous</button><button data-nav="0">Today</button><button data-nav="1">Next</button></div><div class="mg">'+DOW3.map(function(x){return '<div class="mh dim">'+x+'</div>';}).join("");
  var s=f.getDay();for(i=0;i<42;i++){var c=new Date(y,m,1-s+i);if(i>=35&&c.getMonth()!==m)break;var k=key(c),l=ev[k]||[];
    out+='<div class="md'+(c.getMonth()!==m?" other":"")+(k===t?" today":"")+(k===st.day?" sel":"")+'" data-day="'+k+'"><b>'+c.getDate()+'</b>'+l.slice(0,2).map(function(e){return '<span>'+esc(e.title)+'</span>';}).join("")+(l.length>2?'<span>+'+(l.length-2)+' more</span>':"")+'</div>';}
  out+='</div>';var k2=st.day||t;
  return out+h3(longDate(dayName(k2)))+(ev[k2]?evRows(ev[k2]):'<p class="dim">Nothing scheduled.</p>')+(window.calAdd?calAdd(k2):"");}},

lists:{title:"Lists",move:"p-lists"},chores:{title:"Chores",move:"p-chores"},

travel:{title:"Places we\u2019ve been",draw:function(){
  if(st.who==="*")return drawBoth();
  var have=visited(st.who,st.cat),n=(getTv()[st.who]||{})[st.cat]||0,here=inReg(have),whole=st.cat!=="countries"||!RC[st.reg],out=head(whole?n:here.length);
  out+=mapFor(st.cat,function(x){return have.indexOf(x)>=0?mine():"";})+regions()+'<div id="dtPick" class="dim">'+(st.edit?"Tap a place on the map or in the list to add or remove it.":"Tap the map to see a name.")+'</div>'+amer(have);
  if(n>have.length&&!st.edit&&whole)out+='<p class="dim">'+(n-have.length)+(have.length?" more are":" are")+' counted but not named yet, so they aren\u2019t on the map.</p>';
  out+='<div class="nav foot2"><button data-edit="1" class="'+(st.edit?"on":"")+'">'+(st.edit?"Done":"Add or remove places")+'</button></div>';
  if(here.length)out+=h3("Been there")+chips(here.slice().sort(function(a,b){return a.localeCompare(b);}),mine());
  if(st.edit){var not=function(x){return have.indexOf(x)<0;},left=inReg(PLACES[st.cat].filter(not)),ex=st.cat==="countries"?inReg(PLACES.extras.filter(not)):[];
    if(left.length)out+=h3("Not yet")+chips(left,false);
    out=out.replace('<div class="nav foot2">','<input id="codeIn" type="text" placeholder="Have a places code? Enter it here" autocomplete="off" autocapitalize="none" spellcheck="false"><div class="nav foot2">');
    if(ex.length)out+=h3("Also count")+'<p class="dim">They run themselves or are officially called countries, but aren\u2019t among the usual 195.</p>'+chips(ex,false);}
  return out+(st.edit?"":contRows());}}
};
function ring(n,t){var c=144.5;return '<svg viewBox="0 0 56 56"><circle cx="28" cy="28" r="23"/>'+(n?'<circle cx="28" cy="28" r="23" stroke-dasharray="'+Math.min(c,c*n/t).toFixed(1)+' '+c+'"/>':"")+'</svg>';}
function head(n){var tot=st.cat==="countries"&&RC[st.reg]?contTotal(RC[st.reg]):CONFIG.totals[st.cat];return '<div class="nav">'+CONFIG.people.concat("*").map(function(p){return '<button data-who="'+esc(p)+'" class="'+(p===st.who?"on":"")+'">'+(p==="*"?"Combined":esc(p))+'</button>';}).join("")+'<span class="tsum">'+ring(n,tot)+'<b>'+n+'</b> of '+tot+'</span><i></i>'+
  CATS.map(function(c){return '<button data-cat="'+c[0]+'" class="'+(c[0]===st.cat?"on":"")+'">'+c[1]+'</button>';}).join("")+'</div>';}
function regions(){return '<div class="nav foot">'+(st.cat==="countries"?REG.map(function(r){return '<button data-reg="'+r[0]+'" class="sm '+(r[0]===st.reg?"on":"")+'">'+r[0]+'</button>';}).join(""):"")+'</div>';}
function chips(l,cls){return '<div class="chips">'+l.map(function(x){return '<div class="chip3 '+(cls===true?"on":cls||"")+'" data-place="'+at(x)+'">'+esc(x)+'</div>';}).join("")+'</div>';}
/* everyone on one map: a colour for each person and a third for places both have been */
function mine(){return "p"+(CONFIG.people.indexOf(st.who)+1);}
function whoIn(x){var a=visited(CONFIG.people[0],st.cat).indexOf(x)>=0,b=visited(CONFIG.people[1],st.cat).indexOf(x)>=0;return a&&b?"pb":a?"p1":b?"p2":"";}
function drawBoth(){
  var A=CONFIG.people[0],B=CONFIG.people[1],all=inReg(everyone(st.cat)).sort(function(a,b){return a.localeCompare(b);});
  var G=[["pb","Both visited"],["p1","Only "+A],["p2","Only "+B]].map(function(g){return [g[0],g[1],all.filter(function(x){return whoIn(x)===g[0];})];});
  var out=head(all.length)+mapFor(st.cat,whoIn)+'<div class="leg">'+G.map(function(g){return '<span><i class="'+g[0]+'"></i>'+esc(g[1])+' <b>'+g[2].length+'</b></span>';}).join("")+'</div>'+regions()+'<div id="dtPick" class="dim">Tap the map to see a name.</div>'+amer(all);
  CONFIG.people.forEach(function(p){if(!visited(p,st.cat).length)out+='<p class="dim">'+esc(p)+' has nothing in this list yet.</p>';});
  return out+G.map(function(g){return g[2].length?h3(esc(g[1]))+chips(g[2],g[0]):"";}).join("")+contRows();}
/* maps: drawn from maps.js, coloured by what's been visited */
var REG=[["World",0,0,1000,452],["Europe",419,33,188,122],["Asia",536,66,360,242],["Americas",120,20,300,432],["Africa",412,128,214,250],["Oceania",752,226,240,196]];
st.reg="World";st.edit=false;
var CNAME={N:"North America",S:"South America",E:"Europe",A:"Asia",F:"Africa",O:"Oceania",Z:"Antarctica"};
/* continents of each country, main one first; a country that spans two counts in both.
   The map's own tags are wrong for a few that have far-off islands. */
var CONT={};MAPS.world.forEach(function(c){if(c[0])CONT[c[0]]=c[1];});
(function(f){for(var k in f)CONT[k]=f[k];})({"T\u00fcrkiye":"AE",Cyprus:"AE",Georgia:"AE",Armenia:"AE",Azerbaijan:"AE",Kazakhstan:"AE",Russia:"EA",Egypt:"FA",Indonesia:"AO",Portugal:"E",Chile:"S",Seychelles:"F",Mauritius:"F",Maldives:"A"});
var UK=["England","Scotland","Wales","Northern Ireland"],RC={Europe:"E",Asia:"A",Americas:"NS",Africa:"F",Oceania:"O"};
function inCont(codes){return function(x){var c=CONT[x]||"";for(var i=0;i<c.length;i++)if(codes.indexOf(c.charAt(i))>=0)return true;return false;};}
/* out of the usual 195, so the UK's four count as one; overlaps mean the continents add up to more */
function contTotal(codes){var l=PLACES.countries.filter(inCont(codes)),uk=l.filter(function(x){return UK.indexOf(x)>=0;}).length;return l.length-Math.max(0,uk-1);}
function inReg(l){return st.cat==="countries"&&RC[st.reg]?l.filter(inCont(RC[st.reg])):l;}
function everyone(cat){var o=[];CONFIG.people.forEach(function(p){visited(p,cat).forEach(function(x){if(o.indexOf(x)<0)o.push(x);});});return o;}
function contOf(name){for(var k in CNAME)if(CNAME[k]===name)return k;return "";}
function contLine(name){var c=contOf(name),t=contTotal(c);if(!t)return "";
  var f=inCont(c);if(st.who!=="*")return visited(st.who,"countries").filter(f).length+" of "+t+" countries";
  return CONFIG.people.map(function(p){return p+" "+visited(p,"countries").filter(f).length;}).join(", ")+", combined "+everyone("countries").filter(f).length+" of "+t+" countries";}
function amer(l){return st.cat==="countries"&&st.reg==="Americas"?'<p class="dim">'+["N","S"].map(function(c){return CNAME[c]+": "+l.filter(inCont(c)).length+" of "+contTotal(c);}).join(" \u00b7 ")+'</p>':"";}
/* countries per continent, listed under the Continents map */
function contRows(){if(st.cat!=="continents")return "";
  return h3("Countries in each")+PLACES.continents.filter(function(x){return contTotal(contOf(x));}).map(function(x){return '<div class="ctrow"><span>'+esc(x)+'</span><b>'+contLine(x).replace(" countries","")+'</b></div>';}).join("");}
function at(s){return esc(s);}
var GRAD='<defs><linearGradient id="gp1" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#7F9A6C"/><stop offset="1" stop-color="#48673D"/></linearGradient><linearGradient id="gp2" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#6088BC"/><stop offset="1" stop-color="#2F5283"/></linearGradient><linearGradient id="gpb" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#4F8784"/><stop offset="1" stop-color="#2B5C61"/></linearGradient></defs>';
function mapFor(cat,on){
  var out="",vb;
  if(cat==="states"||cat==="parks"){
    vb=cat==="parks"?"0 0 975 625":"0 0 975 610";
    out=MAPS.states.map(function(s){return '<path d="'+s[1]+'"'+(cat==="states"?' class="'+on(s[0])+'" data-map="'+at(s[0])+'"':"")+'/>';}).join("");
    if(cat==="parks"){out+='<text x="345" y="617">American Samoa</text><text x="905" y="587">Virgin Islands</text>';
      out+=MAPS.parks.slice().sort(function(a,b){return (on(a[0])?1:0)-(on(b[0])?1:0);}).map(function(p){return '<circle cx="'+p[1]+'" cy="'+p[2]+'" r="'+(on(p[0])?13:8)+'" class="'+on(p[0])+'" data-map="'+at(p[0])+'"/>';}).join("");}
    return '<svg class="map '+cat+'" viewBox="'+vb+'" style="height:'+Math.round(672*(cat==="parks"?625:610)/975)+'px">'+GRAD+out+'</svg>';}
  var r=REG[0];if(cat==="countries")REG.forEach(function(x){if(x[0]===st.reg)r=x;});
  var w=r[3],h=cat==="continents"?520:r[4],k=w/1000,dots="",H=Math.min(600,Math.round(672*h/w));
  MAPS.world.forEach(function(c){var nm=cat==="continents"?CNAME[(CONT[c[0]]||c[1]).charAt(0)]||"":c[0],cl=nm?on(nm):"",tag=nm?' data-map="'+at(nm)+'"':"";
    if(c[2])out+='<path d="'+c[2]+'" class="'+cl+'"'+tag+'/>';
    if(c.length>3&&cat==="countries"&&(cl||r[0]!=="World"))dots+='<circle cx="'+c[3]+'" cy="'+c[4]+'" r="'+(r[0]==="World"?6:k*13).toFixed(1)+'" class="'+cl+'"'+tag+'/>';});
  return '<svg class="map '+cat+'" viewBox="'+r[1]+" "+r[2]+" "+w+" "+h+'" style="height:'+H+'px">'+GRAD+out+dots+'</svg>';
}
/* a places code is who.states.countries.parks.continents.check, each a hex bitmap of the lists in places.js */
function codeLists(){return [["states",PLACES.states],["countries",PLACES.countries.concat(PLACES.extras)],["parks",PLACES.parks],["continents",PLACES.continents]];}
function codeSum(s){var a=7,i;for(i=0;i<s.length;i++)a=(a*31+s.charCodeAt(i))%65521;return ("000"+a.toString(16)).slice(-4);}
window.placesCode=function(who,v){var s=who+"."+codeLists().map(function(l){var o="",i,b;for(i=0;i<l[1].length;i+=4){b=0;for(var k=0;k<4;k++)if((v[l[0]]||[]).indexOf(l[1][i+k])>=0)b|=1<<k;o+=b.toString(16);}return o;}).join(".");return s+"."+codeSum(s);};
function readCode(c){c=c.replace(/\s+/g,"");var p=c.split(".");if(p.length!==6||CONFIG.people.indexOf(p[0])<0||codeSum(p.slice(0,5).join("."))!==p[5])return false;
  var v=getV(),w=v[p[0]]||(v[p[0]]={}),t=getTv(),r=t[p[0]]||(t[p[0]]={});
  codeLists().forEach(function(l,n){var have=w[l[0]]||(w[l[0]]=[]);l[1].forEach(function(x,i){if(parseInt(p[n+1].charAt(i>>2),16)&(1<<(i%4))&&have.indexOf(x)<0)have.push(x);});r[l[0]]=Math.max(r[l[0]]||0,have.length);});
  try{localStorage.setItem("wallVisited",JSON.stringify(v));}catch(e){}saveTv(t);renderTravel();st.who=p[0];return true;}
/* starting places, added once per device; taps on the wall afterwards win */
["J.0bf7f7ba7a7e3.000008000043020220008200000400404000002404c800882006.920080298043003c0.c5.984a","Q.0000000000000.0080080a00020202000082010004000040020004844800882004.00000000000000000.d5.2c7f"].forEach(function(c){var k="wallCode"+c.slice(-4);try{if(localStorage.getItem(k))return;var w=st.who;readCode(c);st.who=w;localStorage.setItem(k,"1");}catch(e){}});
/* visits: {J:{states:[...]}} on this tablet only */
function getV(){try{return JSON.parse(localStorage.getItem("wallVisited")||"{}");}catch(e){return {};}}
function visited(w,c){var v=getV();return (v[w]&&v[w][c])||[];}
function toggle(name){
  var v=getV(),w=v[st.who]||(v[st.who]={}),l=w[st.cat]||(w[st.cat]=[]),i=l.indexOf(name),t=getTv(),r=t[st.who]||(t[st.who]={}),n=r[st.cat]||0;
  if(i<0){l.push(name);n=Math.max(n,l.length);}else{if(n===l.length)n--;l.splice(i,1);}
  r[st.cat]=n;try{localStorage.setItem("wallVisited",JSON.stringify(v));}catch(e){}saveTv(t);renderTravel();}

window.redrawDetail=function(){redraw(true);};
function redraw(keep){if(!open||!V[open].draw)return;var y=body.scrollTop;body.innerHTML=V[open].draw();body.scrollTop=keep?y:0;}
window.detailAdd=function(n,v){V[n]=v;};window.detailTitle=function(s){$("dtTitle").textContent=s;};
window.openDetail=function(name){
  if(open)closeDetail();var v=V[name];if(!v)return;open=name;$("dtTitle").textContent=v.title;if(v.start)v.start();st.month=0;st.day=null;st.edit=false;st.reg="World";st.tmap=false;
  if(v.move){var p=$(v.move);home={p:p,at:p.parentNode,next:p.nextSibling,cls:p.className};body.innerHTML="";body.appendChild(p);p.className="indt";}
  else redraw();
  sheet.className="on";body.scrollTop=0;document.body.className="detail";};
window.closeDetail=function(){
  if(!open)return;var name=open;open=null;if(V[name].stop)V[name].stop();if(st.tmap){st.tmap=false;transitMap.stop();}sheet.className="";document.body.className="";
  if(home){home.at.insertBefore(home.p,home.next);home=null;}body.innerHTML="";if(document.activeElement&&document.activeElement.blur)document.activeElement.blur();
  showTab(TABS[cur]);startRot();};
window.detailOpen=function(){return open;};
setInterval(function(){if(open&&V[open].live&&!st.tmap)redraw(true);},20000);
window.detailRefresh=function(n){if(open===n&&!st.edit)redraw(true);};

$("dtX").addEventListener("click",closeDetail);
body.addEventListener("click",function(e){var t=e.target;while(t&&t!==body){var a=function(n){return t.getAttribute&&t.getAttribute(n);},x;
  if((x=a("data-nav"))!==null&&x!==undefined){st.month=x==="0"?0:st.month+(+x);st.day=null;redraw();return;}
  if((x=a("data-tm"))){st.tmap=x==="1";if(!st.tmap)transitMap.stop();redraw();if(st.tmap)transitMap.start();return;}
  if((x=a("data-mv"))){transitMap.view(x);var mb=body.querySelectorAll("[data-mv]");for(var mi=0;mi<mb.length;mi++)mb[mi].className=mb[mi].getAttribute("data-mv")===x?"on":"";return;}
  if((x=a("data-day"))){st.day=x;redraw(true);return;}
  if((x=a("data-who"))){st.who=x;st.edit=false;redraw();return;}
  if((x=a("data-cat"))){st.cat=x;redraw();return;}
  if((x=a("data-reg"))){st.reg=x;redraw(true);return;}
  if((x=a("data-edit"))){st.edit=!st.edit;redraw(true);return;}
  if((x=a("data-place"))){if(st.edit){toggle(x);redraw(true);}else $("dtPick").textContent=x;return;}
  if((x=a("data-map"))){var cl=st.cat==="continents"?contLine(x):"";if(st.who==="*"){var z=whoIn(x);$("dtPick").textContent=x+": "+(z==="pb"?"both visited":z==="p1"?CONFIG.people[0]:z==="p2"?CONFIG.people[1]:"not yet")+(cl?" \u00b7 "+cl:"");return;}
    if(st.edit){toggle(x);redraw(true);}var w=visited(st.who,st.cat).indexOf(x)>=0;$("dtPick").textContent=x+(w?": been there":": not yet")+(cl?" \u00b7 "+cl:"");return;}
  t=t.parentNode;}});

body.addEventListener("input",function(e){if(e.target.id!=="codeIn")return;if(readCode(e.target.value)){e.target.blur();st.edit=false;redraw();$("dtPick").textContent="Places added.";}});

/* what opens what. Buttons, inputs and +/- keep doing their own job. */
document.addEventListener("click",function(e){
  if(pmOn||open||$("keyBox").style.display==="block"||($("run")&&$("run").open))return;
  var t=e.target,n=t;
  if(t.getAttribute&&t.getAttribute("data-tab")){if(t.getAttribute("data-tab")===TABS[cur]){var g=TABS[cur];setTimeout(function(){openDetail(g);},0);}return;}
  while(n&&n!==document){
    if(/^(BUTTON|INPUT)$/.test(n.tagName)||/^(palBtn|themeBtn|keyChip|margotPeek)$/.test(n.id||""))return;
    if(n.getAttribute){if(["data-qa","data-tv","data-del","data-gdel","data-cdone","data-cdel","data-i","data-gi"].some(function(k){return n.getAttribute(k)!==null;}))return;
      if(n.getAttribute("data-tcat")){var q=n.getAttribute("data-tcat").split("|");st.who=q[0];st.cat=q[1];openDetail("travel");return;}
      if(n.getAttribute("data-open")){var o=n.getAttribute("data-open");if(o==="photo"){if(photoShown)enterPhotoMode();}else openDetail(o);return;}}
    n=n.parentNode;}
},true);
})();
