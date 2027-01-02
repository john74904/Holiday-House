/* The phone's home screen: the wall, in your hand. Photo, weather, countdown, notes, today, trains, dinner,
   and a details page behind each. Takes its colours from the photo, the way the wall does. */
var $=function(i){return document.getElementById(i);},esc=window.PH.esc,isLight=false,transitData=null,
  CONFIG={people:["J","Q"],lat:null,lon:null,cityLabel:"",tz:"auto",wed:null,transit:{trains:[],buses:[]}};   /* filled in by home.js once let in */
function p2(n){return (n<10?"0":"")+n;}
function getJSON(url,key){return new Promise(function(ok,no){var t=setTimeout(function(){no(new Error("slow"));},25000);
  (key===undefined?fetch(url):fetch(url,{method:"POST",headers:{"Content-Type":"text/plain"},body:key})).then(function(r){if(!r.ok)throw new Error("http "+r.status);return r.json();}).then(function(d){clearTimeout(t);ok(d);},function(e){clearTimeout(t);no(e);});});}
/* ---- live information: kept between visits, asked for again only when it's gone stale ---- */
var FEED={};(function(){
  var kept={};try{kept=JSON.parse(localStorage.getItem(hubName("phoneFeeds"))||"{}")||{};}catch(e){}
  window.keepFeeds=function(){if(!HUB.on)return;try{localStorage.setItem(hubName("phoneFeeds"),JSON.stringify(kept));}catch(e){}};
  window.addFeed=function(n,o){var f=FEED[n]={d:null,at:0,busy:false,bad:false},k=kept[n];
    if(k&&Date.now()-k.t<o.keep&&k.t<=Date.now()){f.d=k.d;f.at=k.t;}
    f.go=function(force){if((o.need&&!o.need())||f.busy||(!force&&Date.now()-f.at<o.every)||(o.priv&&!HUB.on))return;f.busy=true;
      var key;if(o.priv)try{key=localStorage.getItem(hubName("wallKey"))||" ";}catch(e){}
      getJSON(o.url(),key).then(function(d){if(!o.ok(d))throw 0;f.busy=f.bad=false;f.d=d;f.at=Date.now();kept[n]={t:f.at,d:d};keepFeeds();if(o.show)o.show(d);PH.soon();})["catch"](function(){f.busy=false;f.bad=true;f.at=Math.max(f.at,Date.now()-o.every+30000);PH.soon();});};
    return f;};
})();
/* the map and alerts file was written for the wall; these are the few pieces of the wall it needs */
function renderTransit(){PH.soon();}
function feed(o){var f=addFeed("alerts",{url:o.url,every:o.every,keep:o.keep,ok:o.valid,show:o.show});if(f.d)o.show(f.d);}
(function(){
var P=window.PH,D3=["Sun","Mon","Tue","Wed","Thu","Fri","Sat"],DN=["Sunday","Monday","Tuesday","Wednesday","Thursday","Friday","Saturday"],MN=["January","February","March","April","May","June","July","August","September","October","November","December"],
  S={comp:false,mon:0,day:null,map:false};
function ymd(d){return d.getFullYear()+"-"+p2(d.getMonth()+1)+"-"+p2(d.getDate());}
function plus(n){var d=new Date();return new Date(d.getFullYear(),d.getMonth(),d.getDate()+n);}
function dateOf(s){var a=s.split("-");return new Date(+a[0],a[1]-1,+a[2]);}
function clock(t){var a=t.split(":"),h=+a[0];return (h%12||12)+(a[1]==="00"?"":":"+a[1])+(h<12?" am":" pm");}
function pl(n,w){return n+" "+w+(n===1?"":"s");}
var API=HUB_SITE;
addFeed("wx",{need:function(){return CONFIG.lat!==null;},every:20*60000,keep:6*3600000,ok:function(d){return d&&d.current_weather&&d.hourly&&d.hourly.time&&d.daily&&d.daily.time&&d.daily.sunrise&&d.daily.temperature_2m_min;},url:function(){return "https://api.open-meteo.com/v1/forecast?latitude="+CONFIG.lat+"&longitude="+CONFIG.lon+"&current_weather=true&hourly=temperature_2m,apparent_temperature,precipitation_probability,weathercode&daily=weathercode,temperature_2m_max,temperature_2m_min,precipitation_probability_max,sunrise,sunset&temperature_unit=fahrenheit&windspeed_unit=mph&forecast_days=7&timezone="+encodeURIComponent(CONFIG.tz);}});
addFeed("cta",{need:function(){return CONFIG.transit.trains.length+CONFIG.transit.buses.length>0;},every:60000,keep:5*60000,ok:function(d){return d&&d.trains&&!d.error;},show:function(d){transitData=d;},url:function(){return API+"/api/transit?trains="+CONFIG.transit.trains.map(function(t){return t.mapid;}).join(",")+"&buses="+CONFIG.transit.buses.map(function(b){return b.stpid;}).join(",");}});
addFeed("cal",{priv:true,every:30*60000,keep:3*86400000,ok:function(d){return d&&d.events;},url:function(){return API+"/api/calendar";}});
addFeed("pics",{priv:true,every:13*60000,keep:13*60000,ok:function(d){return d&&d.photos&&d.photos.length;},show:function(){hero();},url:function(){return API+"/api/photos";}});
transitData=FEED.cta.d;
function look(){if(document.hidden||$("app").hidden)return;FEED.wx.go();FEED.cal.go();if(FEED.alerts)FEED.alerts.go();if(P.tab()==="home"&&(!P.page()||P.page()==="trains"))FEED.cta.go();if(!heroDone||P.page()==="photos")FEED.pics.go();}
var soonT=null;P.soon=function(){clearTimeout(soonT);soonT=setTimeout(function(){if(P.tab()==="home"&&!$("app").hidden&&!S.map&&!$("lb"))P.draw();},60);};
setInterval(function(){look();P.soon();},20000);document.addEventListener("visibilitychange",look);

/* ---- colours from the photo ---- */
function hsl(h,s,l){return "hsl("+Math.round(h)+","+Math.round(s*100)+"%,"+Math.round(l*1000)/10+"%)";}
var tint=null,light=window.matchMedia?matchMedia("(prefers-color-scheme: light)"):{matches:false};
function paint(){
  var t=tint||{h:213,s:.3,ah:40,as:.8},h=t.h,s=Math.min(.34,t.s*.6+.06),L=isLight=light.matches,as=Math.max(.5,Math.min(.85,t.as)),
    v=L?{bg:hsl(h,s*.9,.955),card:"#fff",well:hsl(h,s*.8,.9),line:hsl(h,s*.6,.85),ink:hsl(h,.3,.13),dim:hsl(h,.14,.37),gold:hsl(t.ah,as,.68),goldt:hsl(t.ah,Math.min(as,.7),.27),ok:"#2f7a45",bad:"#a83a28",rain:"#2a68a8",j:"#48673D",q:"#2F5283",land:hsl(h,.14,.78),card2:hsl(h,.25,.92)}
      :{bg:hsl(h,s,.075),card:hsl(h,s*.9,.13),well:hsl(h,s*.85,.19),line:hsl(h,s*.7,.22),ink:"#f4f7fb",dim:hsl(h,.14,.71),gold:hsl(t.ah,as,.72),goldt:hsl(t.ah,as,.76),ok:"#8fd3a0",bad:"#f39a88",rain:"#7db6ee",j:"#8fb07c",q:"#8fb1e0",land:hsl(h,.16,.32),card2:hsl(h,s*.8,.2)};
  for(var k in v)document.documentElement.style.setProperty("--"+k,v[k]);document.documentElement.style.colorScheme=L?"light":"dark";
  var m=document.querySelector("meta[name=theme-color]");if(!m){m=document.createElement("meta");m.name="theme-color";document.head.appendChild(m);}m.content=v.bg;}
if(light.addEventListener)light.addEventListener("change",function(){paint();P.soon();});
function tintOf(im){try{
  var c=document.createElement("canvas");c.width=c.height=40;var x=c.getContext("2d");x.drawImage(im,0,0,40,40);var d=x.getImageData(0,0,40,40).data,b=[],k,all=0;for(k=0;k<24;k++)b.push([0,0]);
  for(k=0;k<d.length;k+=4){var r=d[k]/255,g=d[k+1]/255,l=d[k+2]/255,mx=Math.max(r,g,l),mn=Math.min(r,g,l),f=mx-mn;if(f<.06||mx<.12)continue;var H=mx===r?((g-l)/f+6)%6:mx===g?(l-r)/f+2:(r-g)/f+4,w=f*(.4+mx),n=Math.floor(H*4)%24;b[n][0]+=w;b[n][1]+=w*f/mx;all+=w;}
  if(all<25)return null;function best(from,min){var o=-1;for(var n=0;n<24;n++){var far=from<0?99:Math.min((n-from+24)%24,(from-n+24)%24);if(far>=min&&(o<0||b[n][0]>b[o][0]))o=n;}return o;}
  var m=best(-1,0),a=best(m,4);if(b[a][0]<all*.06)a=m;return {h:m*15+7.5,s:b[m][1]/b[m][0],ah:a*15+7.5,as:b[a][1]/b[a][0]};}catch(e){return null;}}

/* ---- the photo: last time's shows at once, a new one is chosen each visit ---- */
var heroEl=null,heroDone=false,heroAt=0;
var heroTall=0;
function putHero(src,pos){pos=String(pos||"50% 30%").split("|");heroTall=Math.min(900,+pos[1]||0);var im=new Image();im.alt="";im.style.objectPosition=pos[0];im.onload=function(){im.className="in";};im.src=src;heroEl=im;place();}
function place(){if(window.PH&&PH.drawn&&$("band"))try{band();}catch(e){}var h=$("hero");if(h&&heroEl&&heroEl.parentNode!==h){h.innerHTML="";h.appendChild(heroEl);}if(h&&heroEl){var s=h.parentNode;s.classList.toggle("tall",!!heroTall);s.style.height=heroTall?heroTall+96+"px":"";}}
function safe(u){return /^https:\/\/[^"'<>\\\s]+$/.test(u||"")?u:"";}
try{var last=JSON.parse(localStorage.getItem(hubName("phoneHero"))||"null");if(last&&/^data:image\/jpeg;base64,[A-Za-z0-9+\/=]+$/.test(last.d)){tint=last.t;strip=last.b||null;putHero(last.d,last.p);}}catch(e){}
paint();
/* which part to show: faces first, above the words that sit on the picture */
/* the short strip behind the other tabs' titles: sharp only when the people in it fit above the words */
var strip=null;
function stripFor(s,r){var W=Math.min(620,innerWidth),H=190,w=Math.max(W,H*r),h=w/r;if(!s||(s.y1-s.y0)*h>92)return {soft:1,pos:"50% 30%"};
  function ax(c,size,box,mid){var sp=size-box;return sp<1?50:Math.round(Math.max(0,Math.min(sp,c*size-box*mid))/sp*1000)/10;}
  return {soft:0,pos:ax((s.x0+s.x1)/2,w,W,.62)+"% "+ax((s.y0+s.y1)/2,h,H,.42)+"%"};}
/* an upright photo of someone close up usually has more going on below the face (a dog in a lap, say):
   the picture gets its full height and the words move underneath it. "set" is a box chosen by hand. */
function frame(im,set){return new Promise(function(done){
  function go(s){var r=im.naturalWidth/im.naturalHeight,W=Math.min(620,innerWidth),H=Math.max(330,Math.min(innerHeight*.58,500)),full=W/r,tall=0,top,w,h;
    strip=stripFor(s,r);
    if(s&&r<.95&&full>H*.8&&(set?(s.y1-s.y0)*Math.max(full,H)>H-150||s.y1*full>H-150:s.face&&s.y1-s.y0>.2)){
      top=Math.max(0,Math.min(s.y0-.05,1-Math.min(1,(H-90)/full)));tall=Math.round(Math.min((1-top)*full,innerHeight*.66));
      if(set&&(s.y1-top)*full>tall)top=Math.min(s.y0,s.y1-tall/full);
      done([50,full-tall<1?0:Math.round(Math.max(0,Math.min(1,top*full/(full-tall)))*1000)/10].join("% ")+"%|"+tall);return;}
    w=Math.max(W,H*r);h=w/r;
    function ax(c,size,box,mid){var sp=size-box;return sp<1?50:Math.round(Math.max(0,Math.min(sp,c*size-box*mid))/sp*1000)/10;}
    var y=s?(s.y0+s.y1)/2:.38,pos=ax(s?(s.x0+s.x1)/2:.5,w,W,.5)+"% "+ax(y,h,H,.36)+"%";
    if(s&&s.y0*h<(parseFloat(pos.split(" ")[1])/100*(h-H)))pos=pos.split(" ")[0]+" "+(h-H<1?50:Math.max(0,(s.y0-.04)*h/(h-H)*100))+"%";done(pos);}
  if(set){go({x0:set[0],y0:set[1],x1:set[2],y1:set[3]});return;}
  var t=setTimeout(function(){go(null);},5000);
  function find(){subjectOf(im).then(function(s){clearTimeout(t);go(s);},function(){clearTimeout(t);go(null);});}
  if(window.subjectOf)find();else{var e=document.createElement("script");e.src="faces.js?v=2";e.onload=find;e.onerror=function(){clearTimeout(t);go(null);};document.body.appendChild(e);}});}
/* what was chosen to stay in view for a photo, if anything: shared with the wall through the notebook */
function tag(u){var k=String(u).split("?")[0],a=7,i;for(i=0;i<k.length;i++)a=(a*33+k.charCodeAt(i))%4294967291;return a.toString(36);}
function picked(u){var v=HUB.get("focus:"+tag(u));return Array.isArray(v)&&v.length===4&&v.every(function(n){return typeof n==="number"&&n>=0&&n<=1;})&&v[2]>v[0]&&v[3]>v[1]?v:null;}
function hero(want){
  var l=(FEED.pics.d&&FEED.pics.d.photos||[]).filter(function(p){return safe(p.url);});if(want)l=l.filter(function(p){return tag(p.url)===want;});if(!l.length||(heroDone&&!want))return;heroDone=true;
  var t=ymd(new Date()).slice(5),same=l.filter(function(p){return (p.date||"").slice(5)===t;}),pick=(same.length?same:l)[Math.floor(Math.random()*(same.length||l.length))];
  fetch(pick.url).then(function(r){if(!r.ok)throw 0;return r.blob();}).then(function(b){return new Promise(function(ok,no){var im=new Image();im.onload=function(){ok(im);};im.onerror=no;im.src=URL.createObjectURL(b);});}).then(function(im){
    return frame(im,picked(pick.url)).then(function(pos){var k=Math.min(1,1000/Math.max(im.naturalWidth,im.naturalHeight)),c=document.createElement("canvas");c.width=Math.round(im.naturalWidth*k);c.height=Math.round(im.naturalHeight*k);c.getContext("2d").drawImage(im,0,0,c.width,c.height);URL.revokeObjectURL(im.src);
      tint=tintOf(c);paint();var d=c.toDataURL("image/jpeg",.8);putHero(d,pos);if(HUB.on)try{localStorage.setItem(hubName("phoneHero"),JSON.stringify({d:d,t:tint,p:pos,b:strip}));}catch(e){}});})["catch"](function(){heroDone=false;});}
function band(){var b=$("band"),on=!$("app").hidden&&P.tab()!=="home"&&!$("ttl").hidden&&heroEl;document.body.classList.toggle("bnd",!!on);if(on&&b.getAttribute("data-s")!==heroEl.src.slice(-40)){b.setAttribute("data-s",heroEl.src.slice(-40));b.style.backgroundImage='url("'+heroEl.src+'")';b.style.backgroundPosition=strip?strip.pos:"50% 30%";b.className=strip&&!strip.soft?"":"soft";}}
P.drawn=function(){document.body.className=P.tab()==="home"&&!P.page()?"hm":"";place();band();scrolled();};
/* once the page moves, the clock at the top gets something solid behind it */
function scrolled(){document.body.classList.toggle("scr",window.pageYOffset>(document.body.classList.contains("hm")?230:document.body.classList.contains("bnd")?60:8));}
window.addEventListener("scroll",scrolled,{passive:true});

/* ---- weather ---- */
var WX={0:"Clear",1:"Mainly clear",2:"Partly cloudy",3:"Cloudy",45:"Fog",48:"Fog",51:"Light drizzle",53:"Drizzle",55:"Heavy drizzle",61:"Light rain",63:"Rain",65:"Heavy rain",66:"Freezing rain",67:"Freezing rain",71:"Light snow",73:"Snow",75:"Heavy snow",77:"Snow",80:"Showers",81:"Showers",82:"Heavy showers",85:"Snow showers",86:"Snow showers",95:"Thunderstorm",96:"Thunderstorm",99:"Thunderstorm"};
function sun(d){function m(s){var a=s.split("T")[1].split(":");return a[0]*60+ +a[1];}return [m(d.daily.sunrise[0]),m(d.daily.sunset[0])];}
function icon(c,hour,w){var sn=FEED.wx.d?sun(FEED.wx.d):[420,1020],day=hour*60+30>=sn[0]&&hour*60+30<sn[1],s="",x,snow=(c>=71&&c<=77)||c===85||c===86,cl='<path d="M9 22a6 6 0 0 1 .6-12 8.400 8.400 0 0 1 15.600-1.200 6.600 6.600 0 0 1 1.200 13.200Z" fill="'+(isLight?"#9db2cd":"#dfe8f2")+'"/>';
  if(c<=2)s=day?'<circle cx="'+(c?12:17)+'" cy="'+(c?9:13)+'" r="'+(c?6.5:8)+'" fill="#F7BE3B"/>':'<path d="M21 17A8 8 0 0 1 13 4 9 9 0 1 0 21 17Z" fill="#9fb2e0"/>';if(c>0)s+=cl;
  if(c>=51)for(x=11;x<=23;x+=6)s+=snow?'<circle cx="'+x+'" cy="25.500" r="1.700" fill="#7FB2E8"/>':'<path d="M'+x+' 23.500L'+(x-1.5)+' 27.500" stroke="#4F97E0" stroke-width="2" stroke-linecap="round"/>';
  return '<svg width="'+w+'" height="'+Math.round(w*.84)+'" viewBox="0 0 34 29" aria-hidden="true">'+s+'</svg>';}
function weather(){var d=FEED.wx.d;if(!d)return '<h1>Weather</h1><p class="dim">'+(FEED.wx.bad?"Couldn\u2019t load the forecast. Trying again shortly.":"Loading the forecast\u2026")+'</p>';
  var h=d.hourly,D=d.daily,c=d.current_weather,n=new Date(),nk=ymd(n)+"T"+p2(n.getHours()),s=0,i,o;for(i=0;i<h.time.length;i++)if(h.time[i].slice(0,13)>=nk){s=i;break;}
  o='<h1>'+esc(CONFIG.cityLabel||"Weather")+'</h1><div style="display:flex;align-items:center;gap:18px"><div class="big">'+Math.round(c.temperature)+'\u00b0</div><div>'+icon(c.weathercode,n.getHours(),54)+'<div style="font-size:19px;margin-top:4px">'+(WX[c.weathercode]||"")+'</div></div></div><div class="facts">'+(h.apparent_temperature?'<div><small>Feels like</small>'+Math.round(h.apparent_temperature[s])+'\u00b0</div>':"")+'<div><small>Wind</small>'+Math.round(c.windspeed||0)+' mph</div><div><small>Sunrise</small>'+clock(D.sunrise[0].split("T")[1])+'</div><div><small>Sunset</small>'+clock(D.sunset[0].split("T")[1])+'</div></div><h2>Next 24 hours</h2><div class="hrs">';
  for(i=s;i<Math.min(s+24,h.time.length);i++){var hh=+h.time[i].slice(11,13),r=h.precipitation_probability?h.precipitation_probability[i]:0;o+='<div><small>'+(hh%12||12)+(hh<12?" am":" pm")+'</small>'+icon(h.weathercode[i],hh,32)+Math.round(h.temperature_2m[i])+'\u00b0'+(r>=10?'<small class="rain">'+r+'%</small>':"")+'</div>';}
  var lo=Math.min.apply(null,D.temperature_2m_min),hi=Math.max.apply(null,D.temperature_2m_max),sp=Math.max(1,hi-lo);
  return o+'</div><h2>Next 7 days</h2>'+D.time.map(function(t,i){var a=D.temperature_2m_min[i],b=D.temperature_2m_max[i],r=D.precipitation_probability_max?D.precipitation_probability_max[i]:0;return '<div class="wd"><b>'+(i?D3[dateOf(t).getDay()]:"Today")+'</b>'+icon(D.weathercode[i],12,30)+'<span class="rain">'+(r>=10?r+"%":"")+'</span><s class="dim">'+Math.round(a)+'\u00b0</s><i><u style="left:'+(a-lo)/sp*100+'%;right:'+(hi-b)/sp*100+'%"></u></i><s>'+Math.round(b)+'\u00b0</s></div>';}).join("");}

/* ---- trains and buses ---- */
var LC={Red:"#cf2e38",Brn:"#86572a",P:"#7a4fb5"},LN={Red:"Red",Brn:"Brown",P:"Purple"};
window.trainSvg=function(l,w){return '<svg class="vh" width="'+w+'" height="'+Math.round(w/2)+'" viewBox="0 0 54 27"><path d="M7 1H43C49 1 52 8 53 15V20Q53 23 50 23H4Q1 23 1 20V7Q1 1 7 1Z" fill="'+(LC[l]||"#5f6f86")+'"/><path d="M5 4H12V8H5ZM15 4H22V8H15ZM25 4H32V8H25ZM35 4H43L46 8H35Z" fill="#fff" opacity=".85"/><circle cx="12" cy="24" r="2.600" fill="#8d99b5"/><circle cx="42" cy="24" r="2.600" fill="#8d99b5"/><text x="25" y="19.500" text-anchor="middle" font-size="11.500" fill="#fff">'+esc(LN[l]||l)+'</text></svg>';};
window.busSvg=function(r,w){return '<svg class="vh" width="'+w+'" height="'+Math.round(w*27/46)+'" viewBox="0 0 46 27"><path d="M4 1H42Q45 1 45 4V23H1V4Q1 1 4 1Z" fill="#F7C23C"/><path d="M4 3.500H11V7.500H4ZM13 3.500H20V7.500H13ZM22 3.500H29V7.500H22ZM31 3.500H42V12H35V7.500H31Z" fill="#1a2036" opacity=".75"/><circle cx="8" cy="23.500" r="2.700" fill="#1a2036" stroke="#8d99b5" stroke-width="1.500"/><circle cx="38" cy="23.500" r="2.700" fill="#1a2036" stroke="#8d99b5" stroke-width="1.500"/><text x="21" y="19.500" text-anchor="middle" font-size="12.500" fill="#15202c">'+esc(r)+'</text></svg>';};
function mins(s){var m=/(\d{4})-?(\d\d)-?(\d\d)[ T]+(\d\d):(\d\d)(?::(\d\d))?/.exec(s||"");return m?Math.round((new Date(+m[1],m[2]-1,+m[3],+m[4],+m[5],+(m[6]||0))-Date.now())/60000):null;}
function walks(){var w=HUB.get("walk:all")||{};return window.WALK?WALK.all(w):w;}
function say(l){return l.replace(" \u2193",", south").replace(" \u2191",", north");}
function rides(){if(!transitData)return [];var g={},o=[],at={};CONFIG.transit.buses.forEach(function(b){at[b.stpid]=say(b.label);});
  (transitData.trains||[]).map(function(t){return {k:t.sta+t.line+t.dest,w:"t"+t.sta,stop:t.sta,train:1,t:t};}).concat((transitData.buses||[]).map(function(b){return {k:b.stpid+b.rt+b.dest,w:"b"+b.stpid,stop:at[b.stpid]||b.stop,t:b};})).forEach(function(x){var m=mins(x.t.arr);if(m===null||m<0)return;if(!g[x.k]){g[x.k]=x;x.m=[];x.walk=+walks()[x.w]||0;o.push(x);}g[x.k].m.push(m);});
  o.forEach(function(x){x.m.sort(function(a,b){return a-b;});x.can=x.m.filter(function(m){return m>=x.walk;});});return o.sort(function(a,b){return (a.can.length?a.can[0]:999)-(b.can.length?b.can[0]:999);});}
function mn(x,n){var miss=x.m.filter(function(m){return m<x.walk;}).slice(-1),l=miss.concat(x.can).slice(0,n);return l.map(function(m){return m<x.walk?'<span class="late">'+(m<1?"Due":m)+'</span>':m<1?'<span class="due">Due</span>':m;}).join(", ")+(l.length&&l[l.length-1]>0?" min":"");}
function ride(x,n,stop){var go=x.walk&&x.can.length?x.can[0]-x.walk:null,sm=stop?esc(x.stop):"";if(n>2&&go!==null)sm=go<1?"Leave now":"Leave in "+go+" min";
  return '<div class="tr">'+(x.train?trainSvg(x.t.line,50):busSvg(x.t.rt,46))+'<span class="to">'+esc(String(x.t.dest).replace(/ (Metra )?Station$/,""))+(sm?'<small>'+sm+'</small>':"")+'</span><span class="mn'+(x.can.length&&x.can[0]-x.walk<=2?" soon":"")+'">'+mn(x,n)+'</span></div>';}
function alert1(a,full){return '<'+(full?"div":'button data-go="trains"')+' class="al">'+alertTags(a)+'<span><b>'+esc(a.head)+'</b><br>'+esc(full||a.text.length<130?a.text:a.text.slice(0,120)+"\u2026")+'</span></'+(full?"div":"button")+'>';}
function trains(){var r=rides(),o='<h1>Trains and buses</h1><div class="seg"><button data-tmap="0" class="'+(S.map?"":"sel")+'">Arrivals</button><button data-tmap="1" class="'+(S.map?"sel":"")+'">Live map</button></div>';
  if(S.map)return o+(window.TMAP?transitMap.html():'<p class="dim">Loading the map\u2026</p>');
  if(!transitData)return o+'<p class="dim">'+(FEED.cta.bad?"CTA isn\u2019t answering. Trying again shortly.":"Checking CTA\u2026")+'</p>';
  o+=(window.urgentAlerts?urgentAlerts():[]).map(function(a){return alert1(a,true);}).join("");
  function stop(name,w){var l=r.filter(function(x){return x.w===w;}),k=window.WALK?WALK.say(w,(HUB.get("walk:all")||{})[w]):"";if(!l.length&&w.charAt(0)==="b")return "";
    return '<div class="stl"><h3>'+esc(name)+'</h3>'+(k?'<span class="dim sm">'+esc(k)+'</span>':"")+'</div>'+(l.length?l.map(function(x){return ride(x,4);}).join(""):'<p class="dim">No trains due</p>');}
  CONFIG.transit.trains.forEach(function(t){o+=stop(t.name,"t"+t.name);});CONFIG.transit.buses.forEach(function(b){o+=stop(say(b.label),"b"+b.stpid);});
  var rest=(window.ALERTS||[]).filter(function(a){return urgentAlerts().indexOf(a)<0;});
  return o+'<p class="dim sm" style="margin-top:18px">'+(CONFIG.home?"Arrivals you can\u2019t catch on foot turn grey.":"Add your home under More, and the ones you can\u2019t catch on foot turn grey.")+'</p>'+(rest.length?'<h2>Other notices</h2>'+rest.map(function(a){return alert1(a,true);}).join(""):"");}
function mapOn(){S.map=true;if(!window.TMAP){var e=document.createElement("script");e.src="transit-map.js?v=3";e.onload=function(){if(S.map&&P.page()==="trains"){P.draw();transitMap.start();}};e.onerror=function(){S.map=false;P.toast("Couldn\u2019t load the map");P.draw();};document.body.appendChild(e);P.draw();}else{P.draw();transitMap.start();}}
function mapOff(){if(S.map&&window.TMAP)transitMap.stop();S.map=false;}

/* ---- calendar ---- */
function evs(){return (FEED.cal.d&&FEED.cal.d.events)||[];}
function on(k){return evs().filter(function(e){return e.date===k;}).sort(function(a,b){return (a.time||"").localeCompare(b.time||"");});}
function evRow(e){var k=e.id&&P.canEdit&&P.canEdit(),h='<'+(k?'button class="ev ed" data-evt="'+esc(e.id)+'"':'div class="ev"')+'><b>'+(e.time?clock(e.time):"All day")+'</b><span>'+esc(e.title)+'</span></'+(k?"button":"div")+'>';if(!P.tellb)return h;var d=dateOf(e.date),n=Math.round((d-plus(0))/86400000);return '<div class="evw">'+h+P.tellb("cal",e.title+" ("+(n===0?"today":n===1?"tomorrow":D3[d.getDay()]+", "+MN[d.getMonth()].slice(0,3)+" "+d.getDate())+(e.time?", "+clock(e.time):"")+")")+'</div>';}
function calendar(){var t=new Date(),m=new Date(t.getFullYear(),t.getMonth()+S.mon,1),tk=ymd(t),first=m.getDay(),n=new Date(m.getFullYear(),m.getMonth()+1,0).getDate(),i,o='<h1>Calendar</h1><div class="calh"><b>'+MN[m.getMonth()]+" "+m.getFullYear()+'</b>'+(S.mon>0?'<button class="rm" data-mon="-1" aria-label="Month before">\u2039</button>':"")+(S.mon<2?'<button class="rm" data-mon="1" aria-label="Next month">\u203a</button>':"")+'</div><div class="cal">'+D3.map(function(d){return '<small>'+d.charAt(0)+'</small>';}).join("");
  for(i=0;i<first;i++)o+='<span></span>';for(i=1;i<=n;i++){var k=m.getFullYear()+"-"+p2(m.getMonth()+1)+"-"+p2(i),e=on(k).length;o+='<button data-day1="'+k+'" aria-label="'+MN[m.getMonth()]+" "+i+(e?", "+pl(e,"event"):"")+'" class="'+(k===tk?"t ":"")+(k===S.day?"s ":"")+(e?"e":"")+'">'+i+'</button>';}
  o+='</div>'+(P.canEdit&&P.canEdit()?'<button class="btn soft wide" style="margin-top:16px" data-newev="'+(S.day||tk)+'">Add an event'+(S.day?" on "+MN[dateOf(S.day).getMonth()]+" "+dateOf(S.day).getDate():"")+'</button>':"");if(!FEED.cal.d)return o+'<p class="dim" style="margin-top:18px">'+(FEED.cal.bad?"Couldn\u2019t load the calendar. Trying again shortly.":"Loading your calendar\u2026")+'</p>';
  var days;if(S.day)days=[S.day];else{days=[];evs().forEach(function(e){if(e.date>=tk&&days.indexOf(e.date)<0)days.push(e.date);});days.sort();days=days.slice(0,14);}
  o+=days.map(function(k){var d=dateOf(k),l=on(k);return '<h2>'+(k===tk?"Today":k===ymd(plus(1))?"Tomorrow":DN[d.getDay()]+", "+MN[d.getMonth()]+" "+d.getDate())+'</h2>'+(l.length?l.map(evRow).join(""):'<p class="dim">Nothing planned.</p>');}).join("");
  return o+(S.day?'<button class="link" data-day1="'+S.day+'">Show everything coming up</button>':days.length?"":'<p class="dim" style="margin-top:18px">Nothing coming up.</p>');}

/* birthdays and anniversaries on the calendar: a countdown for the next 30 days */
function bigDays(){var t=plus(0),k=ymd(t);return evs().filter(function(e){return e.date>k&&/\b(birthday|b-?day|anniversary)\b/i.test(e.title);}).map(function(e){return {d:Math.round((dateOf(e.date)-t)/86400000),t:e.title};}).filter(function(x){return x.d<=30;}).sort(function(a,b){return a.d-b.d;}).slice(0,3).map(function(x){return '<div class="ev"><b>'+(x.d===1?"1 day":x.d+" days")+'</b><span>'+esc(x.t)+'</span></div>';}).join("");}
/* ---- wedding ---- */
function left(){var w=CONFIG.wed;if(!w)return -1;return Math.round((new Date(w[0],w[1]-1,w[2])-plus(0))/86400000);}
function wedding(){if(!CONFIG.wed)return "";var d=left(),w=CONFIG.wed,W=new Date(w[0],w[1]-1,w[2]),t=plus(0),r=HUB.info().rsvp;if(d<=0)return '<h1>Our wedding</h1><div class="big">'+(d?"Married!":"Today!")+'</div>';
  var m=(W.getFullYear()-t.getFullYear())*12+W.getMonth()-t.getMonth();if(new Date(t.getFullYear(),t.getMonth()+m,t.getDate())>W)m--;
  return '<h1>Our wedding</h1><div class="big">'+d+'</div><p style="font-size:20px;margin-top:8px">'+(d===1?"day":"days")+' to go, on '+DN[W.getDay()]+", "+MN[W.getMonth()]+" "+W.getDate()+'</p><div class="facts"><div><small>In weeks</small>'+pl(Math.floor(d/7),"week")+(d%7?", "+pl(d%7,"day"):"")+'</div><div><small>In months</small>About '+m+'</div></div>'+
    (r&&r.replies?'<h2>Early replies</h2><div class="facts"><div><small>Planning on it</small>'+r.yes+'</div><div><small>Hoping to</small>'+r.hope+'</div><div><small>Probably can\u2019t</small>'+r.no+'</div></div>':"")+'<h2>Coming up</h2>'+[300,250,200,150,100,75,50,30,14,7,1].filter(function(x){return x<d;}).slice(0,5).map(function(x){var q=new Date(W.getFullYear(),W.getMonth(),W.getDate()-x);return '<div class="ev"><span>'+pl(x,"day")+' to go</span><span class="dim" style="text-align:right">'+MN[q.getMonth()]+" "+q.getDate()+'</span></div>';}).join("");}

/* ---- photos, full screen: swipe through ---- */
function album(){var d=FEED.pics.d||{},l=(d.photos||[]).filter(function(p){return safe(p.url);}).map(function(p){return {d:p.date||"",h:'<img src="'+esc(p.url)+'" alt="" loading="lazy">',u:p.url};});
  (d.videos||[]).forEach(function(v){var f=(v.files||[]).filter(function(f){return safe(f.url)&&Math.min(f.w,f.h)<=720;}).sort(function(a,b){return b.size-a.size;})[0];if(f)l.push({d:v.date||"",h:'<video src="'+esc(f.url)+'"'+(safe(v.poster)?' poster="'+esc(v.poster)+'"':"")+' controls playsinline preload="none"></video>'});});
  return l.sort(function(a,b){return b.d.localeCompare(a.d);});}
function photos(){if(Date.now()-FEED.pics.at>13*60000&&!S.wait){S.wait=1;FEED.pics.at=0;FEED.pics.go(true);P.toast("Getting your album\u2026");var n=0,t=setInterval(function(){if(!FEED.pics.busy||++n>100){clearInterval(t);S.wait=0;if(!FEED.pics.bad)photos();else P.toast("Couldn\u2019t load the album");}},200);return;}
  if(S.wait)return;var l=album();if(!l.length)return;P.push();var e=document.createElement("div");e.id="lb";e.setAttribute("aria-label","Photos");e.tabIndex=0;e.innerHTML=l.map(function(p){var d=/^\d{4}-\d\d-\d\d$/.test(p.d)?dateOf(p.d):null;return '<figure>'+p.h+(d?'<figcaption>'+MN[d.getMonth()]+" "+d.getDate()+", "+d.getFullYear()+'</figcaption>':"")+(p.u?'<button class="frb" data-frame="'+tag(p.u)+'">Framing</button>':"")+'</figure>';}).join("");
  var x=document.createElement("button");x.id="lbx";x.textContent="\u00d7";x.setAttribute("aria-label","Close photos");x.setAttribute("data-back","1");document.body.appendChild(e);document.body.appendChild(x);document.body.style.overflow="hidden";
  e.addEventListener("scroll",function(){[].forEach.call(e.querySelectorAll("video"),function(v){if(!v.paused&&Math.abs(v.getBoundingClientRect().left)>40)v.pause();});},{passive:true});}
P.shut=function(){if(P.page()==="event"){P.page("calendar");return true;}var e=$("lb");if(e){frameClose();e.remove();$("lbx").remove();document.body.style.overflow="";return true;}mapOff();return false;};

/* choose what stays in view: tap each face, pets too. The box around the taps goes in the notebook, for the wall as well */
var FR=null;
function frameOpen(b){frameClose();var f=b.closest("figure"),im=f.querySelector("img");if(!im.naturalWidth){P.toast("Still loading that photo");return;}
  FR={f:f,im:im,tag:b.getAttribute("data-frame"),pts:[]};f.classList.add("fr");f.parentNode.style.overflowX="hidden";
  var d=document.createElement("div");d.className="frp";d.innerHTML='<p>Tap each face that should stay in view, pets too.</p><div><button class="btn" data-frs="1" disabled>Save</button><button class="chip" data-frx="1">Cancel</button>'+(HUB.get("focus:"+FR.tag)?'<button class="chip" data-fra="1">Automatic</button>':"")+'</div>';f.appendChild(d);}
function frameClose(){if(!FR)return;var f=FR.f;f.classList.remove("fr");if(f.parentNode)f.parentNode.style.overflowX="";[].forEach.call(f.querySelectorAll(".frp,.frd"),function(x){x.remove();});FR=null;}
function frameTap(e){var r=FR.im.getBoundingClientRect(),q=FR.im.naturalWidth/FR.im.naturalHeight,w=Math.min(r.width,r.height*q),h=w/q,x=(e.clientX-r.left-(r.width-w)/2)/w,y=(e.clientY-r.top-(r.height-h)/2)/h;
  if(x<0||x>1||y<0||y>1||FR.pts.length>11)return;FR.pts.push([x,y]);var d=document.createElement("i");d.className="frd";d.style.left=e.clientX-FR.f.getBoundingClientRect().left+"px";d.style.top=e.clientY-FR.f.getBoundingClientRect().top+"px";FR.f.appendChild(d);FR.f.querySelector("[data-frs]").disabled=false;}
function frameSave(){var q=FR.im.naturalWidth/FR.im.naturalHeight,px=q<1?.14:.09,py=px*q*1.15,b=[1,1,0,0],o={};FR.pts.forEach(function(p){b=[Math.min(b[0],p[0]-px),Math.min(b[1],p[1]-py*1.9),Math.max(b[2],p[0]+px),Math.max(b[3],p[1]+py)];});
  P.put("focus:"+FR.tag,b.map(function(n){return Math.round(Math.max(0,Math.min(1,n))*1000)/1000;}));var g=FR.tag;frameClose();hero(g);P.toast("Saved. The wall will use it too.");}
document.addEventListener("click",function(e){var t=e.target,b=t.closest&&t.closest("[data-frame]");if(b){frameOpen(b);return;}if(!FR)return;
  if(t.closest("[data-frs]"))frameSave();else if(t.closest("[data-frx]"))frameClose();else if(t.closest("[data-fra]")){var g=FR.tag;P.put("focus:"+g,null);frameClose();hero(g);P.toast("Back to automatic");}else if(t===FR.im)frameTap(e);});

/* ---- home ---- */
/* ---- messages: what we send lands on the wall with a flourish, and replies from the wall come back here ---- */
function chats(){return HUB.all("chat:").filter(function(r){return r.v&&r.v.t;}).sort(function(a,b){return a.v.at-b.v.at;}).slice(-80);}
function chat(){var l=chats(),me=P.me(),D=P.drafts,day="";
  return '<div class="mh"><h1>Messages</h1><label class="link" for="faceF">'+(faceOf(me)?"Change":"Add")+' my photo</label><input type="file" id="faceF" accept="image/*"></div>'+stats(me)+(l.length?'<div class="ch">'+l.map(function(r){var d=new Date(r.v.at),k=ymd(d),h=k===day?"":'<small class="cd1">'+(k===ymd(plus(0))?"Today":k===ymd(plus(-1))?"Yesterday":D3[d.getDay()]+", "+MN[d.getMonth()]+" "+d.getDate())+'</small>',mine=r.v.f===me,up=HUB.get("note:"+r.id);day=k;
      return h+'<div class="cb'+(mine?" me":"")+'">'+av(r.v.f)+'<div class="bb '+(r.v.f==="Q"?"Q":"J")+(/^(\ud83d[\udc00-\udfff]|\u2764\ufe0f?){1,3}$/.test(r.v.t)?" em":"")+'">'+refd(r.v)+'</div><small>'+clock(p2(d.getHours())+":"+p2(d.getMinutes()))+(mine?up?", on the wall":", seen":"")+'</small></div>';}).join("")+'</div>':'<p class="dim">What you send takes over the wall: an alert, your photo in lights, then your words typed out. Replies from the wall come back here.</p>')+
    '<div class="comp"><textarea id="note" maxlength="240" rows="2" placeholder="Message the wall" aria-label="Message for the wall">'+esc(D.note||"")+'</textarea><div class="chips sc">'+["On my way home","Running late","Margot is fed","Margot needs a walk"].map(function(x){return '<button class="chip" data-quick="'+x+'">'+x+'</button>';}).join("")+'</div><div class="go"><select id="until" aria-label="How long it stays up">'+[["1","Up for 1 hour"],["6","Up for 6 hours"],["24","Up for a day"],["0","Until it\u2019s cleared"]].map(function(x){return '<option value="'+x[0]+'"'+(x[0]===P.until()?" selected":"")+'>'+x[1]+'</option>';}).join("")+'</select><button class="btn" data-send="1">Send</button></div></div>';}
/* a message about something in the app shows that thing above the words, and opens it */
function refd(v){var s=P.about&&P.about(v);if(!s)return rich(v.t);return '<button class="ref" data-go="'+(s.k==="cal"?"calendar":s.k==="food"?"food":s.k==="groc"?"l:groc:":"l:todo:")+'"><small>'+P.ABOUT[s.k]+'</small>'+(s.t===P.ABOUT[s.k]?"":esc(s.t))+'</button>'+rich(s.say);}
function faceOf(p){var f=HUB.get("face:"+p);return typeof f==="string"&&/^data:image\/jpeg;base64,[A-Za-z0-9+\/=]+$/.test(f)?f:"";}
function av(p){p=p==="Q"?"Q":"J";var f=faceOf(p);return '<i class="av '+p+'"'+(f?' style="background-image:url('+f+')"':"")+'>'+(f?"":p)+'</i>';}
function rich(s){return esc(s).replace(/(^|\s)(#[^\s#&]+)/g,"$1<em>$2</em>");}
/* a small square photo for the ring: cropped here, kept in the private notebook */
document.addEventListener("change",function(e){var t=e.target,fl=t.id==="faceF"&&t.files&&t.files[0];if(!fl)return;var u=URL.createObjectURL(fl),im=new Image();
  im.onload=function(){var s=Math.min(im.naturalWidth,im.naturalHeight),c=document.createElement("canvas"),z=200,q=0.7,d;
    do{c.width=c.height=z;c.getContext("2d").drawImage(im,(im.naturalWidth-s)/2,Math.max(0,(im.naturalHeight-s)*0.35),s,s,0,0,z,z);d=c.toDataURL("image/jpeg",q);if(q>0.45)q-=0.1;else z-=20;}while(d.length>7600&&z>60);
    URL.revokeObjectURL(u);P.put("face:"+P.me(),d);P.toast("Photo saved");P.draw();};im.onerror=function(){P.toast("That photo couldn\u2019t be read");};im.src=u;});
P.drawn=(function(was){return function(){if(was)was();document.body.classList.toggle("circ",P.tab()==="home"&&P.page()==="chat");};})(P.drawn);
/* a line under each name: what we're up to */
function stat(p){var s=HUB.get("stat:"+p);return s&&typeof s.t==="string"?s.t:"";}
function stats(me){var o=me==="J"?"Q":"J",d=P.drafts.stt;return '<form id="sttF" class="stt">'+av(me)+'<input type="text" id="stt" maxlength="60" placeholder="Set your status" aria-label="Your status" enterkeyhint="done" value="'+esc(d===undefined?stat(me):d)+'"></form>'+(stat(o)?'<p class="stt">'+av(o)+'<span>'+rich(stat(o))+'</span></p>':"");}
document.addEventListener("input",function(e){if(e.target.id==="stt")P.drafts.stt=e.target.value;});
function saveStat(){var v=P.drafts.stt;if(v===undefined)return;delete P.drafts.stt;v=v.replace(/^\s+|\s+$/g,"");if(v===stat(P.me()))return;P.put("stat:"+P.me(),v?{t:v,at:P.now()}:null);P.toast(v?"Status set":"Status cleared");}
document.addEventListener("submit",function(e){if(e.target.id==="sttF"){e.preventDefault();saveStat();$("stt").blur();}});
document.addEventListener("focusout",function(e){if(e.target.id==="stt")saveStat();});
function toEnd(){window.scrollTo(0,document.body.scrollHeight);}
/* the same little rising chime the wall plays */
function chime(){try{var A=window.AudioContext||window.webkitAudioContext,c=new A();if(c.resume)c.resume();[523,659,784,1047].forEach(function(f,i){var o=c.createOscillator(),g=c.createGain(),t=c.currentTime+0.02+i*0.1;o.type="triangle";o.frequency.value=f;o.connect(g);g.connect(c.destination);g.gain.setValueAtTime(0.0001,t);g.gain.linearRampToValueAtTime(0.18,t+0.02);g.gain.linearRampToValueAtTime(0.0001,t+0.4);o.start(t);o.stop(t+0.45);});setTimeout(function(){c.close();},1500);}catch(e){}}
P.sent=function(){chime();var e=document.createElement("div");e.id="snd";e.className=P.me();e.innerHTML='<i></i><i></i><i></i><i></i><b>'+av(P.me())+'</b><span>Message sent!</span>';document.body.appendChild(e);setTimeout(function(){e.style.opacity=0;},1250);setTimeout(function(){e.remove();},1600);};
var PAGES=P.pages={chat:chat,weather:weather,trains:trains,calendar:calendar,wedding:wedding};
function sec(t,go){return '<button class="sec" data-go="'+go+'"><h2>'+t+'</h2><span class="ar"></span></button>';}
/* home tiles: a picture, a number, and what's first on the list */
var IC={groc:'<path d="M5 9h14l-1.500 11h-11zM8.500 9c0-3.500 1.300-5.500 3.500-5.500s3.500 2 3.500 5.500"/>',todo:'<circle cx="12" cy="12" r="8.500"/><path d="M8 12.300l2.800 2.800L16 9.500"/>',turn:'<path d="M5 12a7 7 0 0 1 12-5l2 2M19 12a7 7 0 0 1-12 5l-2-2M19 4.500V9h-4.500M5 19.500V15h4.500"/>',money:'<rect x="3.500" y="6" width="17" height="12.500" rx="3"/><path d="M3.500 10.500h17M15.500 14.800h1.800"/>',food:'<path d="M7 3.500v7M4.500 3.500V8a2.500 2.500 0 0 0 5 0V3.500M7 10.500v10M17 20.500v-7M17 13.500c-2.200-.6-3-2.600-3-5.200 0-2.700 1.200-4.800 3-4.800z"/>'};
function ico(k){return '<svg class="ic '+k+'" viewBox="0 0 24 24" aria-hidden="true">'+IC[k]+'</svg>';}
var pl2="chores";
function tile(k,t,l,go,w){return '<button class="tile" data-go="'+go+'">'+ico(k)+'<b>'+(l.length||"")+'</b><strong>'+t+'</strong><span>'+(l.length?l.slice(0,3).map(function(r){return esc(r.v.t);}).join(", "):k==="turn"?"No chores waiting":"All clear")+'</span></button>';}
/* the next hours, the way the wall shows them */
function hours(d){if(!d)return "";var h=d.hourly,nk=ymd(new Date())+"T"+p2(new Date().getHours()),s=0,i,o="";for(i=0;i<h.time.length;i++)if(h.time[i].slice(0,13)>=nk){s=i;break;}
  for(i=s;i<Math.min(s+10,h.time.length);i++){var hh=+h.time[i].slice(11,13),q=h.precipitation_probability?h.precipitation_probability[i]:0;o+='<div><small>'+(i===s?"Now":(hh%12||12)+(hh<12?" am":" pm"))+'</small>'+icon(h.weathercode[i],hh,28)+Math.round(h.temperature_2m[i])+'\u00b0'+(q>=10?'<small class="rain">'+q+'%</small>':"")+'</div>';}
  return '<button class="box hbx" data-go="weather" aria-label="Weather for the next hours"><div class="hrs">'+o+'</div></button>';}
function sum(t,l,go){return '<button class="sum" data-go="'+go+'"><b>'+t+'</b><span>'+(l.length?l.map(function(r){return esc(r.v.t);}).join(", "):"Nothing")+'</span><i class="ar"></i></button>';}
P.home=function(){var pg=P.page();if(PAGES[pg])return '<button class="back" data-back="1">'+(pg==="event"?"Calendar":"Home")+'</button>'+PAGES[pg]();
  var t=new Date(),d=FEED.wx.d,D=P.drafts,n=HUB.all("note:").filter(function(x){return x.v&&x.v.t&&!x.v.w&&(!x.v.u||x.v.u>P.now());}).sort(function(a,b){return b.v.at-a.v.at;}),w=HUB.info().wall,up=w&&P.now()-w.t<25*60000,l=left(),td=on(ymd(t)),nx=td.length?null:evs().filter(function(e){return e.date>ymd(t);}).sort(function(a,b){return (a.date+(a.time||"")).localeCompare(b.date+(b.time||""));})[0],r=rides(),u=window.urgentAlerts?urgentAlerts():[],din=RCP.week(1)[0].v,rc=din&&din.r&&HUB.get("recipe:"+din.r),me=P.me();
  var o='<section class="hero"><button class="ph" id="hero" data-go="photos" aria-label="Open your photos"></button><div class="ht"><button class="hd" data-go="calendar">'+DN[t.getDay()]+'<br>'+MN[t.getMonth()]+" "+t.getDate()+'</button>'+(d?'<button class="hw" data-go="weather" aria-label="Weather: '+Math.round(d.current_weather.temperature)+' degrees, '+(WX[d.current_weather.weathercode]||"")+'">'+icon(d.current_weather.weathercode,t.getHours(),44)+'<b>'+Math.round(d.current_weather.temperature)+'\u00b0</b></button>':"")+'</div>'+(l>=0?'<button class="cdn" data-go="wedding">'+(l?'<b>'+l+'</b>'+(l===1?"day":"days")+' until our wedding':"<b>Today\u2019s the day!</b>")+'</button>':"")+'</section>';
  var ch=chats(),lc=ch[ch.length-1];
  o+='<button class="say" data-comp="1">'+av(lc?lc.v.f:me)+'<span>'+(lc?esc(lc.v.t):"Message the wall")+'</span><i class="ar"></i></button>';
  o+=n.map(function(x){return '<div class="nt"><div>'+esc(x.v.t)+'<small>'+(x.v.f===me?"You":esc(x.v.f||"?"))+", "+P.ago(x.v.at)+'</small></div><button class="rm" data-rm="'+esc(x.k)+'" aria-label="Take this note down">\u00d7</button></div>';}).join("");
  o+=hours(d)+'<section class="box">'+sec("Today","calendar")+(td.length?td.slice(0,5).map(evRow).join("")+(td.length>5?'<p class="dim sm">and '+(td.length-5)+' more</p>':""):'<p class="dim">'+(!FEED.cal.d?(FEED.cal.bad?"Couldn\u2019t load the calendar.":"Loading your calendar\u2026"):"Nothing on the calendar."+(nx?" Next is "+esc(nx.title)+", "+(nx.date===ymd(plus(1))?"tomorrow":D3[dateOf(nx.date).getDay()]+" "+MN[dateOf(nx.date).getMonth()].slice(0,3)+" "+dateOf(nx.date).getDate())+".":""))+'</p>')+bigDays()+'</section>';
  o+='<section class="box">'+sec("Trains and buses","trains")+(u.length?alert1(u[0]):"")+(r.length?r.slice(0,4).map(function(x){return ride(x,2,true);}).join(""):'<p class="dim">'+(transitData?"Nothing due right now.":FEED.cta.bad?"CTA isn\u2019t answering.":"Checking CTA\u2026")+'</p>')+'</section>';
  o+=din?'<div class="tonw"><button class="ton" '+(rc?'data-open="'+esc(din.r)+'"':'data-go="food"')+'>'+(rc&&RCP.img(rc)?'<img src="'+esc(RCP.img(rc))+'" alt="" referrerpolicy="no-referrer">':"")+'<span><small>Dinner tonight</small>'+esc(din.t)+'</span></button>'+(P.tellb?P.tellb("food",din.t):"")+'</div>':'<button class="ask" data-day="'+RCP.day(0).k+'">'+ico("food")+'<span><b>What\u2019s for dinner?</b><small>Choose something for tonight</small></span><i class="ar"></i></button>';
  o+='<div class="tiles">'+tile("groc","Groceries",hubList("groc:").filter(function(x){return !x.v.d;}),"l:groc:","to buy")+tile("todo","To do",hubList("chore:").filter(function(x){return ["J","Q"][(x.v.w||0)%2]===me;}).concat(hubList("todo:").filter(function(x){return !x.v.d;})),"l:todo:","to do")+(P.moneyTile?P.moneyTile(ico):"")+'</div>';
  return o+'<div class="foot"><span class="dot '+(w?up?"ok":"bad":"")+'"></span>'+(w?(up?"The wall is on. It checked in ":"The wall hasn\u2019t checked in since ")+P.ago(w.t)+".":"The wall hasn\u2019t checked in yet.")+'</div>';};

/* ---- travel: the wall's map, then a list to mark places ---- */
P.travel=function(a){
  var on={},n={J:0,Q:0},list=PLACES[a.cat].concat(a.cat==="countries"?PLACES.extras:[]),q=a.find.toLowerCase();["J","Q"].forEach(function(p){HUB.all("visit:"+p+"|"+a.cat+"|").forEach(function(r){on[r.id]=(on[r.id]||"")+p;n[p]++;});});
  function cl(x){var v=on[x]||"";return v.length>1?"pb":v==="J"?"p1":v==="Q"?"p2":"";}
  function map(){if(!window.MAPS){if(!S.mapq){S.mapq=1;var e=document.createElement("script");e.src="maps.js?v=1";e.onload=function(){if(P.tab()==="travel")P.draw();};document.body.appendChild(e);}return '<div style="height:210px"></div>';}
    var CN={N:"North America",S:"South America",E:"Europe",A:"Asia",F:"Africa",O:"Oceania",Z:"Antarctica"};
    if(a.cat==="states"||a.cat==="parks")return '<svg class="map" viewBox="0 0 975 '+(a.cat==="parks"?625:610)+'" role="img" aria-label="Map of the United States">'+MAPS.states.map(function(s){return '<path d="'+s[1]+'"'+(a.cat==="states"?' class="'+cl(s[0])+'"':"")+'/>';}).join("")+(a.cat==="parks"?MAPS.parks.slice().sort(function(x,y){return (on[x[0]]?1:0)-(on[y[0]]?1:0);}).map(function(p){return '<circle cx="'+p[1]+'" cy="'+p[2]+'" r="'+(on[p[0]]?15:8)+'" class="'+cl(p[0])+'"/>';}).join(""):"")+'</svg>';
    return '<svg class="map" viewBox="0 0 1000 '+(a.cat==="continents"?520:460)+'" role="img" aria-label="World map">'+MAPS.world.map(function(c){return c[2]?'<path d="'+c[2]+'" class="'+cl(a.cat==="continents"?CN[(c[1]||"").charAt(0)]||"":c[0])+'"/>':"";}).join("")+'</svg>';}
  function rows(l){return l.map(function(x){var h=(on[x]||"").indexOf(a.who)>=0;return '<button class="chip'+(h?" on "+a.who:"")+'" data-place="'+esc(x)+'" aria-pressed="'+h+'">'+esc(x)+'</button>';}).join("");}
  var f=list.filter(function(x){return !q||x.toLowerCase().indexOf(q)>=0;}),been=f.filter(function(x){return (on[x]||"").indexOf(a.who)>=0;}),not=f.filter(function(x){return been.indexOf(x)<0;});
  return '<div class="chips sc" style="margin-bottom:16px">'+a.CATS.map(function(c){return '<button class="chip'+(c[0]===a.cat?" sel":"")+'" data-cat="'+c[0]+'">'+c[1]+'</button>';}).join("")+'</div><div class="box tv"><div class="tvh"><b>'+(a.who==="J"?n.J:n.Q)+'</b><span>of '+a.TOT[a.cat]+' '+a.cat+'<small>'+a.who+"\u2019s "+(a.cat==="parks"?"national parks":a.cat)+'</small></span><i class="rg" style="--v:'+Math.round((a.who==="J"?n.J:n.Q)/a.TOT[a.cat]*100)+'"><u>'+Math.round((a.who==="J"?n.J:n.Q)/a.TOT[a.cat]*100)+'%</u></i></div>'+map()+'<div class="tally"><span><i class="dotp p1"></i>J <b>'+n.J+'</b></span><span><i class="dotp p2"></i>Q <b>'+n.Q+'</b></span><span><i class="dotp pb"></i>Both visited</span></div></div>'+
    '<h2 style="margin-bottom:12px">Mark places</h2><div class="seg">'+["J","Q"].map(function(p){return '<button data-who="'+p+'" class="'+(a.who===p?"sel":"")+'">'+p+'\u2019s places</button>';}).join("")+'</div><input type="text" id="find" placeholder="Find a place" aria-label="Find a place" value="'+esc(a.find)+'">'+
    (been.length?'<h3>Been there</h3><div class="chips">'+rows(been)+'</div>':"")+(not.length?'<h3>Not yet</h3><div class="chips">'+rows(not)+'</div>':"")+(f.length?"":'<p class="dim" style="margin-top:14px">No match.</p>');};

document.addEventListener("click",function(e){var b=e.target.closest("button");if(!b)return;var a=function(n){return b.getAttribute("data-"+n);},x,o;
  if((x=a("go"))){if(x==="photos")photos();else if(x==="food")P.open("food");else if(x.indexOf("l:")===0)P.list(x.slice(2));else{S.mon=0;S.day=null;mapOff();P.push();P.page(x);look();}}
  else if(a("comp")){mapOff();P.push();P.page("chat");toEnd();}
  else if((x=a("quick"))){P.drafts.note=x;$("note").value=x;$("note").focus();}
  else if(a("send")){x=(P.drafts.note||"").replace(/^\s+|\s+$/g,"");if(!x){$("note").focus();return;}P.drafts.note="";P.send(x);P.draw();$("note").value="";toEnd();}
  else if((x=a("tmap"))){if(x==="1")mapOn();else{mapOff();P.draw();}}
  else if((x=a("mv"))){transitMap.view(x);[].forEach.call(document.querySelectorAll("[data-mv]"),function(q){q.className=q.getAttribute("data-mv")===x?"on":"";});}
  else if((x=a("mon"))){S.mon+=+x;S.day=null;P.draw();}
  else if((x=a("day1"))){S.day=S.day===x?null:x;P.draw();}
  else if(a("tab")){mapOff();setTimeout(look,0);}});
var old=P.begin;P.begin=function(){old();setTimeout(look,50);};
P.look=look;P.fmt={D:DN,M:MN,clock:clock,ymd:ymd,plus:plus,dateOf:dateOf};
/* this phone was removed: nothing stays, not even in memory */
P.wipe=function(){P.shut();for(var n in FEED)if(n==='cal'||n==='pics'){FEED[n].d=null;FEED[n].at=0;}heroEl=null;heroDone=false;tint=null;paint();};
HUB.onchange(function(k){if(window.HOME&&HOME.changed()){look();P.draw();}else if(!k.length)look();});
})();
