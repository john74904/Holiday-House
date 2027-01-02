/* Phone page, second half: recipes and dinner plans, notifications, calendars and album, devices. */
(function(){
var P=window.PH,esc=P.esc,$=function(i){return document.getElementById(i);},
  F={v:"list",id:null,n:1,day:null,msg:"",busy:false,url:"",got:{},sure:false},S={};
function sw(on,a,label){return '<button class="sw'+(on?" on":"")+'" role="switch" aria-checked="'+!!on+'" aria-label="'+label+'" '+a+'></button>';}
function pic(r,c){var i=RCP.img(r);return i?'<img'+(c?' class="'+c+'"':"")+' src="'+esc(i)+'" alt="" referrerpolicy="no-referrer" loading="lazy">':"";}
function mins(m){return m?RCP.say(m*60):"";}

/* ---- food ---- */
function rec(){return F.id?HUB.get("recipe:"+F.id):null;}
function k(r){return F.n/(r.serves||1);}
function planned(d){return d.v?d.v.r?'<button class="tx" data-open="'+esc(d.v.r)+'">'+esc(d.v.t)+'</button>':'<span class="tx">'+esc(d.v.t)+'</span>':"";}
function weekRows(l){return l.map(function(d){return '<div class="row"><span class="day">'+(d.n==="Tonight"?d.n:d.n.slice(0,3))+'</span>'+(d.v?planned(d)+'<button class="rm" data-undin="'+d.k+'" aria-label="Clear '+d.n+'">\u00d7</button>':'<button class="tx dim" data-day="'+d.k+'">Choose dinner</button><span class="ar"></span>')+'</div>';}).join("");}
function tiles(l,a){return '<div class="rec">'+l.map(function(r){return '<button data-'+a+'="'+esc(r.id)+'">'+(pic(r.v)||'<i class="np"></i>')+'<b>'+esc(r.v.t)+'</b><span class="dim sm">'+mins(r.v.min)+'</span></button>';}).join("")+'</div>';}
function bk(t){return '<button class="back" data-back="1">'+t+'</button>';}
P.foodDeep=function(){return F.v!=="list";};
P.foodUp=function(){F.msg="";if(F.v==="edit"&&rec())F.v="rec";else{F.v="list";F.id=null;}};
P.V.food=function(){
  var r=rec(),l=RCP.all();
  if(F.v==="edit")return bk("Cancel")+'<h1>'+(r?"Edit recipe":"Write a recipe")+'</h1><form id="edF"><h3>Name</h3><input type="text" id="edT" maxlength="120" value="'+esc(r?r.t:"")+'"><h3>Serves</h3><input type="text" id="edS" inputmode="numeric" maxlength="2" style="width:90px" value="'+(r&&r.serves||"")+'"><h3>Ingredients, one per line</h3><textarea id="edI" style="min-height:190px">'+esc(r?r.ing.join("\n"):"")+'</textarea><h3>Steps, one per line</h3><textarea id="edP" style="min-height:230px">'+esc(r?r.st.join("\n"):"")+'</textarea><p class="err sm" role="alert" style="margin:10px 2px">'+esc(F.msg)+'</p><button class="btn wide">Save recipe</button></form>';
  if(F.v==="day"){var dn=RCP.week(7).filter(function(d){return d.k===F.day;})[0];return bk("Food")+'<h1>'+(dn?dn.n==="Tonight"?"Dinner tonight":dn.n+"\u2019s dinner":"Dinner")+'</h1><form class="add" id="dayF"><input type="text" id="dayT" maxlength="80" placeholder="Type anything" aria-label="What\u2019s for dinner" enterkeyhint="done"><button class="btn tx">Set</button></form><div class="chips" style="margin-bottom:26px">'+["Leftovers","Takeout","Eating out","Something easy"].map(function(t){return '<button class="chip" data-say="'+t+'">'+t+'</button>';}).join("")+'</div>'+(l.length?'<h2 style="margin-bottom:12px">Or a recipe</h2>'+tiles(l,"pick"):"");}
  if(F.v==="rec"&&r){var sc=Math.abs(k(r)-1)>0.001,li=RCP.list(r,k(r)),wk=RCP.week(7);
    return bk("Food")+pic(r,"pic")+'<h1 style="font-size:30px;margin-bottom:8px">'+esc(r.t)+'</h1><p class="dim">'+[mins(r.min),/^https:\/\//.test(r.url||"")?'from <a href="'+esc(r.url)+'" target="_blank" rel="noopener noreferrer">'+esc(r.by||"the original page")+'</a>':""].filter(Boolean).join(", ")+'</p>'+
      '<div class="stp"><button class="btn soft" data-serve="-1" aria-label="Fewer">\u2212</button><b>'+(r.serves?"Serves "+F.n:F.n+"\u00d7 recipe")+'</b><button class="btn soft" data-serve="1" aria-label="More">+</button></div>'+
      '<h2 style="margin-bottom:12px">Make it on</h2><div class="chips sc">'+wk.map(function(d){return '<button class="chip'+(d.v&&d.v.r===F.id?" sel":"")+'" data-plan="'+d.k+'">'+(d.n==="Tonight"?d.n:d.n.slice(0,3))+'</button>';}).join("")+'</div>'+
      (li.length?'<h2>Ingredients</h2>'+li.map(function(s,i){return /^# /.test(s)?'<h3>'+esc(s.slice(2))+'</h3>':'<div class="row"><span class="tx">'+esc(s)+'</span><button class="rm" data-one="'+i+'" aria-label="Add to groceries">'+(F.got[i]?"\u2713":"+")+'</button></div>';}).join("")+'<button class="btn wide" style="margin-top:16px" data-buy="1">Add all to groceries</button><p class="dim sm" style="margin:10px 2px 0" role="status">'+esc(F.msg||"Leaves out salt, pepper and water. Tap + for just one.")+'</p>':"")+
      (r.st.length?'<h2 style="margin-bottom:14px">Steps</h2>'+(sc?'<p class="dim sm">Amounts inside the steps are for the original recipe'+(r.serves?", which serves "+r.serves:"")+'.</p>':"")+'<div class="steps">'+r.st.map(function(s){return /^# /.test(s)?'<h3>'+esc(s.slice(2))+'</h3>':'<p>'+esc(s)+'</p>';}).join("")+'</div>':"")+
      '<div style="display:flex;gap:22px;margin-top:20px"><button class="link" data-food="edit">Edit</button><button class="link err" data-del="1">'+(F.sure?"Tap again to delete":"Delete")+'</button></div>';}
  F.v="list";var w=RCP.week(7),t=w[0],tr=t.v&&t.v.r&&HUB.get("recipe:"+t.v.r);
  return (tr?'<button class="ton" data-open="'+esc(t.v.r)+'">'+pic(tr)+'<span><small>Tonight</small>'+esc(tr.t)+'</span></button>'+'<div class="card list wk">'+weekRows(w.slice(1))+'</div>':'<button class="ask" data-day="'+w[0].k+'"><svg class="ic food" viewBox="0 0 24 24"><path d="M7 3.5v7M4.5 3.5V8a2.5 2.5 0 0 0 5 0V3.5M7 10.5v10M17 20.5v-7M17 13.5c-2.2-.6-3-2.6-3-5.2 0-2.7 1.2-4.8 3-4.8z"/></svg><span><b>What\u2019s for dinner tonight?</b><small>Pick a recipe or type anything</small></span><i class="ar"></i></button><div class="card list wk">'+weekRows(w.slice(t.v?0:1))+'</div>')+
    '<h2 style="margin:36px 0 12px">Recipes</h2><form class="add" id="recF"><input type="text" id="recU" inputmode="url" autocapitalize="none" autocorrect="off" spellcheck="false" maxlength="1500" placeholder="Paste a recipe link" aria-label="Paste a recipe link" value="'+esc(F.url)+'"><button class="btn tx"'+(F.busy?" disabled":"")+'>'+(F.busy?"Reading\u2026":"Add")+'</button></form>'+(F.msg?'<p class="sm err" role="status">'+esc(F.msg)+'</p>':"")+'<button class="link" data-food="new" style="margin:-6px 0 12px">Write one yourself</button>'+
    (l.length?tiles(l,"open"):'<p class="dim">Find a recipe you like, copy its link and paste it here. The wall shows it with big steps and timers.</p>');};
function openRec(id){var r=HUB.get("recipe:"+id);if(!r)return;if(!P.foodDeep()||P.tab()!=="food")P.push();F={v:"rec",id:id,n:r.serves||1,msg:"",got:{},url:F.url,busy:F.busy,sure:false};P.open("food");}
function saveRec(r,id){var l=JSON.stringify(r).length;if(l>23000){F.msg="That recipe is too long to keep.";return false;}id=id||HUB.id();r.at=r.at||P.now();P.put("recipe:"+id,r);openRec(id);return true;}
function lines(s){return s.split("\n").map(function(x){return x.replace(/^\s+|\s+$/g,"");}).filter(Boolean);}
function addLink(){
  var u=($("recU").value||"").replace(/^\s+|\s+$/g,""),m=/(https?:\/\/\S+|webcal\S+)/i.exec(u);if(!u||F.busy)return;u=m?m[1]:/^[\w-]+(\.[\w-]+)+\//.test(u)?"https://"+u:u;u=u.replace(/^http:/i,"https:");
  F.url=u;F.msg="";F.busy=true;P.draw();
  HUB.ask({recipe:u},function(s,d){F.busy=false;if(s===200&&d.recipe){F.url="";var old=RCP.all().filter(function(r){return r.v.url&&r.v.url===d.recipe.url;})[0];d.recipe.f=P.me();if(old)d.recipe.at=old.v.at;saveRec(d.recipe,old&&old.id);P.toast(old?"Updated":"Recipe added");}
    else F.msg=s?d.error||"That didn\u2019t work.":"Couldn\u2019t reach the server. Try again.";if(P.tab()==="food")P.draw();});}

/* ---- notifications ---- */
var KINDS=[["note","Notes from the other phone"],["ack","When your note is seen on the wall"],["commute","Trouble on our train and bus lines"],["offline","The wall goes offline"],["rsvp","New wedding replies"],["split","A shared expense is added"],["chore","A chore becomes your turn"],["groc","Something added to groceries"],["evening","Tomorrow\u2019s calendar at 8 pm, and birthdays a week ahead"],["weather","Dangerous weather"]],
  BASE={note:1,ack:1,commute:1,offline:1,rsvp:1,split:1,chore:0,groc:0,evening:0,weather:0,am:[7,9.5],pm:[16,18.5],quiet:[22,7]},N={on:false,sub:null,prefs:null,msg:"",busy:false};
function saved(){try{return JSON.parse(P.get(hubName("phonePush"))||"null");}catch(e){return null;}}
function can(){return "serviceWorker" in navigator&&"PushManager" in window&&"Notification" in window;}
function home(){return navigator.standalone||window.matchMedia&&matchMedia("(display-mode: standalone)").matches;}
function prefs(){var o={},s=(saved()||{}).prefs||{},q;for(q in BASE)o[q]=s[q]===undefined?BASE[q]:s[q];return o;}
function hrs(key,i,v){var o="",h;for(h=0;h<24;h+=0.5){if(h%1&&key==="quiet")continue;o+='<option value="'+h+'"'+(h===v?" selected":"")+'>'+(Math.floor(h)%12||12)+(h%1?":30":"")+(h<12?" am":" pm")+'</option>';}return '<select data-hr="'+key+'|'+i+'" aria-label="'+(i?"until":"from")+'">'+o+'</select>';}
function span(l,key,v){return '<div class="set"><span class="l">'+l+'</span><span class="times">'+hrs(key,0,v[0])+'<span class="dim">to</span>'+hrs(key,1,v[1])+'</span></div>';}
P.M.alerts=["Notifications","What this phone hears about",function(){
  var p=prefs(),ios=/iPhone|iPad/.test(navigator.userAgent);
  if(!can())return '<div class="card">'+(ios&&!home()?'<p>On an iPhone, notifications only work from the Home Screen.</p><ol class="sm"><li>In Safari, tap Share, then <b>Add to Home Screen</b>.</li><li>Open <b>The Wall</b> from there. It asks for the passcode once more.</li><li>Come back to this page and turn notifications on.</li></ol>':'<p style="margin:0">This browser can\u2019t receive notifications.</p>')+'</div>';
  var on=N.on;
  return '<div class="card" style="padding-top:4px;padding-bottom:4px"><div class="set"><span class="l">Notifications on this phone</span>'+sw(on,'data-push="1"'+(N.busy?" disabled":""),"Notifications on this phone")+'</div></div>'+(N.msg?'<p class="err sm" role="alert">'+esc(N.msg)+'</p>':"")+
    (on?'<div class="card" style="padding-top:4px;padding-bottom:4px">'+KINDS.map(function(x){return '<div class="set"><span class="l">'+x[1]+'</span>'+sw(p[x[0]],'data-kind="'+x[0]+'"',x[1])+'</div>';}).join("")+'</div>'+
      (p.commute?'<h2>When to watch trains and buses</h2><div class="card" style="padding-top:4px;padding-bottom:4px">'+span("Mornings","am",p.am)+span("Evenings","pm",p.pm)+'</div><p class="dim sm">Weekdays only.</p>':"")+
      '<h2>Quiet hours</h2><div class="card" style="padding-top:4px;padding-bottom:4px">'+span("Stay silent","quiet",p.quiet)+'</div><p class="dim sm">Notes and dangerous weather still come through.</p><button class="btn soft wide" data-test="1">Send a test</button>':'<p class="dim sm">Each phone picks its own.</p>');}];
function un64(s){var b=atob(s.replace(/-/g,"+").replace(/_/g,"/")),a=new Uint8Array(b.length),i;for(i=0;i<b.length;i++)a[i]=b.charCodeAt(i);return a;}
function same(buf,key){if(!buf)return true;var a=new Uint8Array(buf),b=un64(key),i;if(a.length!==b.length)return false;for(i=0;i<a.length;i++)if(a[i]!==b[i])return false;return true;}
function sendSub(extra,cb){if(!N.sub)return;var s=N.sub.toJSON(),b={sub:{endpoint:s.endpoint,keys:s.keys},who:P.me(),prefs:prefs()};if(extra)b.test=true;
  HUB.ask({push:b},function(c,d){if(c===200){P.keep(hubName("phonePush"),JSON.stringify({prefs:b.prefs,who:b.who,at:Date.now()}));N.msg="";}else N.msg=c?d.error||"That didn\u2019t work.":"Couldn\u2019t reach the server, so this wasn\u2019t saved.";if(cb)cb(c===200);redraw("alerts");});}
function redraw(s){if(P.tab()==="more"&&P.sub()===s)P.draw();}
function turnOn(){
  N.busy=true;N.msg="";P.draw();
  Promise.resolve(Notification.requestPermission()).then(function(x){if(x!=="granted")throw new Error("Notifications are blocked for this page. You can allow them in your phone\u2019s settings.");return navigator.serviceWorker.register("sw.js");})
  .then(function(){return navigator.serviceWorker.ready;}).then(function(reg){return new Promise(function(ok,no){HUB.ask({push:true},function(s,d){if(s===200&&d.pub)ok([reg,d.pub]);else no(new Error("Couldn\u2019t reach the server. Try again."));});});})
  .then(function(a){return a[0].pushManager.getSubscription().then(function(s){if(s&&!same(s.options&&s.options.applicationServerKey,a[1]))return s.unsubscribe().then(function(){return null;});return s;}).then(function(s){return s||a[0].pushManager.subscribe({userVisibleOnly:true,applicationServerKey:un64(a[1])});});})
  .then(function(s){N.sub=s;sendSub(true,function(ok){N.busy=false;N.on=ok;});},function(e){N.busy=false;N.msg=e&&e.message||"That didn\u2019t work.";redraw("alerts");});}
function turnOff(){var s=N.sub;N.on=false;N.sub=null;try{localStorage.removeItem(hubName("phonePush"));}catch(e){}if(s){HUB.ask({push:{off:s.endpoint}},function(){});s.unsubscribe()["catch"](function(){});}P.draw();}
/* on opening: pick up where it was, and refresh the sign-up once a week */
function look(){if(!can()||!saved())return;navigator.serviceWorker.getRegistration().then(function(r){return r&&r.pushManager.getSubscription();}).then(function(s){if(!s){try{localStorage.removeItem(hubName("phonePush"));}catch(e){}return;}N.sub=s;N.on=true;var v=saved();if(v.who!==P.me()||Date.now()-v.at>7*86400000)sendSub();redraw("alerts");})["catch"](function(){});}
P.who=function(){if(N.on)sendSub();};

/* ---- home on the live map ---- */
P.M.place=["Home address","For walking times and the live map",function(){var c=HUB.get("cfg:home")||{},q=c.home;
  return '<div class="card"><p class="sm dim">'+(q?"Saved. Walking times and the map use it.":"Type your street address, and the walk to each of your stops is worked out for you.")+' It\u2019s looked up on this phone and kept in your private notebook.</p><form id="plF"><input type="text" id="plI" autocomplete="off" autocapitalize="words" maxlength="80" placeholder="'+(q?"Type a new address":"123 W Example St")+'" aria-label="Home address"><button class="btn wide" style="margin-top:10px">Save</button></form>'+(navigator.geolocation?'<button class="link" data-here="1" style="margin-top:6px">I\u2019m home now, use this spot</button>':"")+(q?'<br><button class="link" data-noplace="1">Remove my home</button>':"")+'</div>';}];
function setHome(la,lo){var c=HUB.get("cfg:home");if(!(Math.abs(la-41.85)<0.6&&Math.abs(lo+87.7)<0.6)){P.toast("That doesn\u2019t look like a spot in Chicago");return;}if(!c){P.toast("Still loading. Try again in a moment.");return;}
  c=JSON.parse(JSON.stringify(c));c.home=[la,lo];P.put("cfg:home",c);if($("plI"))$("plI").blur();if(window.HOME)HOME.changed();P.toast("Home saved");P.draw();}
document.addEventListener("submit",function(e){if(e.target.id!=="plF")return;e.preventDefault();var t=$("plI").value,m=/(-?\d+\.\d+)\s*,\s*(-?\d+\.\d+)/.exec(t);if(m){setHome(+m[1],+m[2]);return;}
  WALK.find(t,function(p){if(p)setHome(p[0],p[1]);else P.toast(p===undefined?"Couldn\u2019t load the street list. Try again.":"Couldn\u2019t find that. Try it like 123 W Example St.");});});
document.addEventListener("click",function(e){if(!(e.target.closest&&e.target.closest("[data-here]")))return;P.toast("Finding you\u2026");navigator.geolocation.getCurrentPosition(function(g){if(g.coords.accuracy>150){P.toast("Not exact enough. Try typing the address.");return;}setHome(Math.round(g.coords.latitude*1e5)/1e5,Math.round(g.coords.longitude*1e5)/1e5);},function(){P.toast("Your phone didn\u2019t share its location. Try typing the address.");},{enableHighAccuracy:true,timeout:15000});});
document.addEventListener("click",function(e){var b=e.target.closest&&e.target.closest("[data-noplace]"),c=HUB.get("cfg:home");if(!b||!c)return;c=JSON.parse(JSON.stringify(c));delete c.home;P.put("cfg:home",c);if(window.HOME)HOME.changed();P.toast("Home removed");P.draw();});

/* ---- calendars and album ---- */
P.M.feeds=["Calendars and photos","Which calendars and album the wall shows",function(){
  var l=S.links;if(!l)return '<p class="'+(S.fErr?"err":"dim")+'">'+(S.fErr||"Loading\u2026")+'</p>';
  return '<div class="card list">'+l.built.map(function(n){var on=l.hide.indexOf(n)<0;return '<div class="row"><span class="tx">'+esc(n)+'</span>'+sw(on,'data-cal="'+esc(n)+'"',esc(n))+'</div>';}).join("")+l.cals.map(function(c){return '<div class="row"><span class="tx">'+esc(c.name)+'<br><span class="dim sm">'+esc(c.site)+'</span></span><button class="rm" data-dropcal="'+esc(c.id)+'" aria-label="Remove '+esc(c.name)+'">\u00d7</button></div>';}).join("")+'</div>'+
    '<h2>Add a calendar</h2><form id="calF"><input type="text" id="calN" maxlength="40" placeholder="Name, such as Yoga" aria-label="Calendar name" value="'+esc(S.calN||"")+'"><input type="text" id="calU" style="margin:8px 0" inputmode="url" autocapitalize="none" autocorrect="off" spellcheck="false" maxlength="1500" placeholder="Calendar address" aria-label="Calendar address" value="'+esc(S.calU||"")+'"><button class="btn wide"'+(S.busy?" disabled":"")+'>'+(S.busy==="cal"?"Checking\u2026":"Add calendar")+'</button></form>'+(S.calErr?'<p class="err sm" role="alert" style="margin-top:10px">'+esc(S.calErr)+'</p>':'<p class="dim sm" style="margin-top:10px">In Google Calendar it\u2019s called \u201cSecret address in iCal format\u201d. In iCloud, share the calendar publicly and copy the link. Once added, the address is never shown again.</p>')+
    '<h2>Photo album</h2><div class="card"><p class="sm">'+(l.album==="chosen here"?"Showing the album you chose here.":l.album==="original"?"Showing the original shared album.":"No album set.")+'</p><form id="albF"><input type="text" id="albU" inputmode="url" autocapitalize="none" autocorrect="off" spellcheck="false" maxlength="400" placeholder="iCloud shared album link" aria-label="iCloud shared album link" value="'+esc(S.albU||"")+'"><button class="btn soft wide" style="margin-top:8px"'+(S.busy?" disabled":"")+'>'+(S.busy==="alb"?"Checking\u2026":"Use this album")+'</button></form>'+(S.albErr?'<p class="err sm" role="alert" style="margin:10px 0 0">'+esc(S.albErr)+'</p>':"")+(l.album==="chosen here"?'<button class="link" data-oldalb="1">Go back to the original album</button>':"")+'</div><p class="dim sm">The wall picks changes up within an hour.</p>';}];
function links(o,what,done){S.busy=what||true;if(what)redraw("feeds");HUB.ask({links:o||true},function(s,d){S.busy=false;if(s===200&&d.links){S.links=d.links;S.fErr="";if(done)done(true);}else{var m=s?d.error||"That didn\u2019t work.":"Couldn\u2019t reach the server. Try again.";if(done)done(false,m);else S.fErr=m;}redraw("feeds");});}

/* ---- devices ---- */
P.M.devices=["Devices","What\u2019s signed in, and how to cut one off",function(){
  var l=S.dev;if(!l)return '<p class="'+(S.dErr?"err":"dim")+'">'+(S.dErr||"Loading\u2026")+'</p>';
  return '<div class="card list">'+l.map(function(d){return '<div class="row"><span class="tx">'+esc(d.name)+(d.id===S.meId?' <span class="dim sm">(this one)</span>':"")+'<br><span class="dim sm">Used '+(P.now()-d.seen<7*3600000?"today":P.ago(d.seen))+'</span></span>'+(d.id===S.meId?"":'<button class="link" data-cut="'+esc(d.id)+'">Cut off</button>')+'</div>';}).join("")+'</div>'+
    (S.cut?'<form class="card" id="cutF"><p>Cut off <b>'+esc((l.filter(function(d){return d.id===S.cut;})[0]||{}).name||"")+'</b>? It loses access straight away and erases its copy the next time it connects.</p><input type="text" id="cutP" autocomplete="off" autocapitalize="none" autocorrect="off" spellcheck="false" placeholder="Wall passcode" aria-label="Wall passcode">'+(S.cErr?'<p class="err sm" role="alert" style="margin:10px 2px 0">'+esc(S.cErr)+'</p>':"")+'<div style="display:flex;gap:8px;margin-top:10px"><button class="btn">Cut off</button><button type="button" class="btn soft" data-nocut="1">Cancel</button></div></form>':'<p class="dim sm">Each device has its own key. If a phone is lost, cut it off here. Nothing changes for the others.</p>');}];
function devices(){HUB.ask({devices:true},function(s,d){if(s===200&&d.devices){S.dev=d.devices;S.meId=d.me;S.dErr="";}else S.dErr="Couldn\u2019t reach the server. Try again.";redraw("devices");});}
P.enter=function(s){S.cut=null;S.cErr=S.calErr=S.albErr="";if(s==="feeds")links();if(s==="devices")devices();};
P.leave=function(){F={v:"list",id:null,n:1,msg:"",got:{},url:F.url,busy:F.busy};};
/* don't redraw under someone who is filling in a longer form */
P.busy=function(){var a=document.activeElement;return (P.tab()==="food"&&F.v==="edit")||(a&&/^(cal[NU]|albU|cutP|dayT)$/.test(a.id||""));};

document.addEventListener("input",function(e){var t=e.target;if(t.id==="recU")F.url=t.value;else if(t.id==="calN"||t.id==="calU"||t.id==="albU")S[t.id]=t.value;});
document.addEventListener("error",function(e){if(e.target.tagName==="IMG")e.target.remove();},true);
document.addEventListener("change",function(e){var h=e.target.getAttribute("data-hr");if(!h)return;h=h.split("|");var p=prefs();p[h[0]]=p[h[0]].slice();p[h[0]][+h[1]]=+e.target.value;P.keep(hubName("phonePush"),JSON.stringify({prefs:p,who:P.me(),at:Date.now()}));sendSub(false,function(ok){if(ok)P.toast("Saved");});});
document.addEventListener("submit",function(e){var id=e.target.id,t,r;if(!/^(recF|edF|dayF|calF|albF|cutF)$/.test(id))return;e.preventDefault();
  if(id==="recF")addLink();
  else if(id==="dayF"){t=$("dayT").value.replace(/^\s+|\s+$/g,"");if(t){RCP.plan(F.day,{t:t});F.v="list";P.open("food");}}
  else if(id==="edF"){t=$("edT").value.replace(/^\s+|\s+$/g,"");var ing=lines($("edI").value).slice(0,80),st=lines($("edP").value).slice(0,60),old=rec()||{};
    if(!t||!(ing.length||st.length)){F.msg="It needs a name, and some ingredients or steps.";document.querySelector("#edF .err").textContent=F.msg;return;}
    r={t:t,ing:ing,st:st,serves:Math.max(0,Math.min(60,parseInt($("edS").value,10)||0)),min:old.min||0,img:old.img||"",url:old.url||"",by:old.by||"",f:old.f||P.me(),at:old.at};if(!saveRec(r,F.id)){document.querySelector("#edF .err").textContent=F.msg;}else P.toast("Saved");}
  else if(id==="calF"){if(!S.calN||!S.calU){S.calErr="It needs a name and an address.";P.draw();return;}document.activeElement.blur();S.calErr="";links({addCal:{name:S.calN,url:S.calU}},"cal",function(ok,m){if(ok){S.calN=S.calU="";P.toast("Calendar added");}else S.calErr=m;});}
  else if(id==="albF"){if(!S.albU)return;document.activeElement.blur();S.albErr="";links({album:S.albU},"alb",function(ok,m){if(ok){S.albU="";P.toast("Album changed");}else S.albErr=m;});}
  else if(id==="cutF"){t=$("cutP").value;$("cutP").value="";$("cutP").blur();HUB.ask({cut:S.cut,pass:t},function(s,d){if(s===200){S.dev=d.devices;S.cut=null;P.toast("Cut off");}else S.cErr=s===403?"That passcode didn\u2019t match.":s?"That didn\u2019t work.":"Couldn\u2019t reach the server. Try again.";redraw("devices");});}});
document.addEventListener("click",function(e){var b=e.target.closest("button");if(!b)return;var a=function(n){return b.getAttribute("data-"+n);},x,r=rec(),l,n;
  if((x=a("open")))openRec(x);
  else if((x=a("day"))){P.push();F.v="day";F.day=x;P.open("food");}
  else if((x=a("undin"))){RCP.plan(x,null);}
  else if((x=a("say"))){RCP.plan(F.day,{t:x});F.v="list";P.open("food");}
  else if((x=a("pick"))){n=HUB.get("recipe:"+x);if(n)RCP.plan(F.day,{r:x,t:n.t});F.v="list";P.open("food");}
  else if((x=a("food"))){F.msg="";P.push();if(x==="new")F.id=null;F.v="edit";P.open("food");}
  else if((x=a("serve"))&&r){n=r.serves?1:(F.n<1||(F.n===1&&+x<0))?0.5:1;F.n=Math.max(r.serves?1:0.5,Math.min(r.serves?60:10,F.n+x*n));F.got={};F.msg="";P.draw();}
  else if((x=a("plan"))&&r){n=HUB.get("dinner:"+x);RCP.plan(x,n&&n.r===F.id?null:{r:F.id,t:r.t});}
  else if(a("buy")&&r){l=RCP.list(r,k(r));n=RCP.buy(l.filter(function(s){return !/^# /.test(s)&&!RCP.pantry(s);}));l.forEach(function(s,i){if(!RCP.pantry(s))F.got[i]=1;});F.msg=n?"Added "+n+" to groceries.":"Those are already on the list.";P.draw();}
  else if((x=a("one"))&&r){if(!F.got[x]){F.got[x]=1;RCP.buy([RCP.list(r,k(r))[x]]);P.draw();}}
  else if(a("del")&&r){if(!F.sure){F.sure=true;P.draw();return;}x=F.id;P.leave();P.put("recipe:"+x,null);P.open("food");P.toast("Deleted");}
  else if(a("push")){if(N.on)turnOff();else if(!N.busy)turnOn();}
  else if((x=a("kind"))){n=prefs();n[x]=n[x]?0:1;P.keep(hubName("phonePush"),JSON.stringify({prefs:n,who:P.me(),at:Date.now()}));P.draw();sendSub();}
  else if(a("test"))sendSub(true,function(ok){if(ok)P.toast("Sent");});
  else if((x=a("cal"))){n={};n[S.links.hide.indexOf(x)<0?"hide":"show"]=x;links(n);}
  else if((x=a("dropcal"))){if(S.sure!==x){S.sure=x;b.textContent="Sure?";b.style.fontSize="15px";setTimeout(function(){S.sure=null;redraw("feeds");},4000);return;}S.sure=null;links({dropCal:x});}
  else if(a("oldalb"))links({album:""});
  else if((x=a("cut"))){S.cut=x;S.cErr="";P.draw();if($("cutP"))$("cutP").scrollIntoView({block:"center"});}
  else if(a("nocut")){S.cut=null;P.draw();}});
/* a tapped notification opens the right page */
function fromHash(){var t=/^#(home|lists|food|chores|travel|more)$/.exec(location.hash);if(!t)return;history.replaceState(null,"",location.pathname+location.search);P.open(t[1]);}
window.addEventListener("hashchange",fromHash);if("serviceWorker" in navigator)navigator.serviceWorker.addEventListener("message",function(e){if(e.data&&/^(home|lists|food|chores|travel|more)$/.test(e.data.tab)){P.open(e.data.tab);HUB.now();}});
var begin=P.begin;P.begin=function(){begin();fromHash();look();};
})();
