/* The phone page: lists, settings and moving between screens. */
(function(){
var $=function(i){return document.getElementById(i);},tab="home",me=get("phoneMe")||"J",cat="states",who=me,find="",page="",depth=0,shownH=null,until="6",drafts={},TT={home:"The Wall",lists:"Lists",food:"Food",travel:"Travel",more:"More"},lst="groc:",sub="",
  CATS=[["states","States"],["countries","Countries"],["parks","Parks"],["continents","Continents"]],TOT={states:50,countries:195,parks:65,continents:7};
function get(k){try{return localStorage.getItem(k);}catch(e){return null;}}
function keep(k,v){try{localStorage.setItem(k,v);}catch(e){}}
function esc(s){return String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;");}
function now(){return Date.now()+(HUB.info().off||0);}
function ago(t){var m=Math.max(0,Math.round((now()-t)/60000));return m<1?"just now":m<60?m+" min ago":m<2880?Math.round(m/60)+" h ago":Math.round(m/1440)+" days ago";}
var tt;function toast(s){var t=$("toast");t.textContent=s;t.className="on";clearTimeout(tt);tt=setTimeout(function(){t.className="";},1900);}
function put(k,v){var o={};o[k]=v;HUB.put(o);}
function rmb(k,t){return '<button class="rm" data-rm="'+esc(k)+'" aria-label="Remove '+esc(t)+'">\u00d7</button>';}
function item(r){return '<div class="row'+(r.v.d?" done":"")+'"><button class="hit" data-tick="'+esc(r.k)+'" aria-pressed="'+!!r.v.d+'"><span class="bx"></span><span class="tx">'+esc(r.v.t)+'</span></button>'+(r.v.d?"":tellb(r.k.split(":")[0],r.v.t))+rmb(r.k,r.v.t)+'</div>';}
function adder(p,hint){return '<form class="add" data-add="'+p+'"><input type="text" id="in-'+p.slice(0,-1)+'" maxlength="200" placeholder="'+hint+'" aria-label="'+hint+'" enterkeyhint="done" value="'+esc(drafts[p]||"")+'"><button class="btn" aria-label="Add">+</button></form>';}
function list(p,hint,none,more){var l=hubList(p),a=l.filter(function(r){return !r.v.d;}),d=l.filter(function(r){return r.v.d;});
  var quick=(p==="groc:"?["Milk","Eggs","Bread","Coffee","Bananas","Chicken","Dog food","Paper towels"]:["Take out trash","Call the vet","Water the plants","Pay a bill"]).filter(function(x){return !a.some(function(r){return r.v.t.toLowerCase()===x.toLowerCase();});});
  return adder(p,hint)+(p==="todo:"?'<div class="seg tt" role="group" aria-label="Who does it"><button data-turns="0" class="'+(turns?"":"sel")+'">Either of us</button><button data-turns="1" class="'+(turns?"sel":"")+'">We take turns</button></div>':"")+(a.length||more?'<div class="card list">'+(more||"")+a.map(item).join("")+'</div>':'<div class="empty"><svg viewBox="0 0 64 64" aria-hidden="true">'+(p==="groc:"?'<path d="M12 24h40l-4 28H16zM22 24c0-9 4-14 10-14s10 5 10 14M26 33v10M38 33v10"/>':'<circle cx="32" cy="32" r="21"/><path d="M22 33l7 7 13-15"/>')+'</svg><b>'+(d.length?"All done":p==="groc:"?"Nothing to buy":"Nothing to do")+'</b><span>'+(d.length?"Nice work.":none)+'</span></div>')+(PH.recap?PH.recap(p):"")+'<h3 class="qh">Quick add</h3><div class="chips sc">'+quick.map(function(x){return '<button class="chip" data-qadd="'+p+x+'">+ '+x+'</button>';}).join("")+'</div>'+(d.length?'<div class="sec"><h2>'+(p==="groc:"?"In the basket":"Done")+'</h2><button class="link" data-clear="'+p+'">Clear '+d.length+'</button></div>'+d.map(item).join(""):p==="groc:"&&PH.bought&&Date.now()-PH.bought<1800000&&PH.moneyOn&&PH.moneyOn()?'<button class="btn soft wide" style="margin-top:22px" data-spent="Groceries">Log what you spent</button>':"");}
/* to-dos and take-turns jobs share one list: a job that alternates carries the letter of whoever's up */
var turns=false;
function turnRow(r){var w=["J","Q"][(r.v.w||0)%2];return '<div class="row"><button class="hit" data-turn="'+esc(r.k)+'" aria-label="'+esc(r.v.t)+': done, pass it on"><span class="bx '+w+'"></span><span class="tx">'+esc(r.v.t)+'<small class="tn '+w+'">'+(w===me?"Your turn":w+"\u2019s turn")+'</small></span></button>'+tellb("chore",r.v.t)+rmb(r.k,r.v.t)+'</div>';}
function todos(){var c=hubList("chore:"),mine=c.filter(function(r){return ["J","Q"][(r.v.w||0)%2]===me;}),not=c.filter(function(r){return mine.indexOf(r)<0;});
  return list("todo:","Add a to-do","Enjoy it.",mine.concat(not).map(turnRow).join(""));}
function tellb(k,t){return PH.tellb?PH.tellb(k,t):"";}
var V={
home:function(){return PH.home?PH.home():"";},
lists:function(){var n=function(p){return HUB.all(p).filter(function(r){return !r.v.d;}).length+(p==="todo:"?HUB.all("chore:").filter(function(r){return ["J","Q"][(r.v.w||0)%2]===me;}).length:0)||"";};
  var s='<div class="seg" role="tablist">'+[["groc:","Groceries"],["todo:","To do"]].map(function(x){return '<button role="tab" data-list="'+x[0]+'" aria-selected="'+(lst===x[0])+'" class="'+(lst===x[0]?"sel":"")+'">'+x[1]+(n(x[0])?' <span class="dim">'+n(x[0])+'</span>':"")+'</button>';}).join("")+'</div>';
  return s+(lst==="groc:"?list(lst,"Milk, eggs, bread","Add a few at once by putting commas between them."):todos());},
travel:function(){return PH.travel?PH.travel({who:who,cat:cat,find:find,CATS:CATS,TOT:TOT}):"";},
more:function(){if(sub&&PH.M[sub])return '<button class="back" data-back="1">More</button><h1>'+PH.M[sub][0]+'</h1>'+PH.M[sub][2]();
  return '<div class="card" style="padding-top:4px;padding-bottom:4px"><div class="set">This phone is<div class="seg who" role="group" aria-label="Whose phone this is"><button data-me="J">J</button><button data-me="Q">Q</button></div></div></div>'+PH.groups.map(function(g){return '<h2>'+g[0]+'</h2><div class="card list">'+g[1].filter(function(k){return PH.M[k];}).map(function(k){return '<button class="row" data-sub="'+k+'"><span class="tx">'+PH.M[k][0]+'<br><span class="dim sm">'+PH.M[k][1]+'</span></span><span class="ar"></span></button>';}).join("")+'</div>';}).join("");}
};
/* the pages under More; phone-more.js adds to these */
var PH=window.PH={V:V,groups:[["You",["alerts","phone"]],["The wall",["feeds","wall","place","notes"]],["Safety",["devices","backups"]]],M:{
wall:["Wall settings","Photo timing and night dimming",function(){
  function sel(k,d,o){var v=HUB.get("set:"+k);if(typeof v!=="number")v=d;if(!o.some(function(x){return x[0]===v;}))o.unshift([v,v]);return '<select data-set="'+k+'" aria-label="'+k+'">'+o.map(function(x){return '<option value="'+x[0]+'"'+(x[0]===v?" selected":"")+'>'+x[1]+'</option>';}).join("")+'</select>';}
  function hr(a){return a.map(function(h){return [h,(h%12||12)+(h<12?" am":" pm")];});}
  return '<div class="card" style="padding-top:4px;padding-bottom:4px"><div class="set">Each photo stays for'+sel("photoSeconds",20,[[10,"10 seconds"],[20,"20 seconds"],[30,"30 seconds"],[60,"1 minute"],[300,"5 minutes"]])+'</div><div class="set">Circle alert before events'+sel("headsUp",30,[[0,"Off"],[15,"15 minutes before"],[30,"30 minutes before"],[60,"1 hour before"]])+'</div><div class="set">Full-screen photos after'+sel("idleSeconds",60,[[30,"30 seconds"],[60,"1 minute"],[180,"3 minutes"],[600,"10 minutes"]])+'</div><div class="set">Dim from'+sel("dimFrom",23,hr([20,21,22,23,0]))+'</div><div class="set">Until'+sel("dimTo",6,hr([5,6,7,8,9]))+'</div></div><p class="dim sm">The wall picks changes up within a couple of minutes, or right away if someone touches it.</p>';}],
backups:["Backups","Bring back an earlier day",function(){var b=HUB.info().backups;return '<div class="card"><p class="sm dim">A copy of your lists, chores and travel is set aside each day something changes, and kept for two weeks of changes.</p>'+(b&&b.length?'<div style="display:flex;gap:8px"><select id="bk" aria-label="Backup day">'+b.map(function(d){return '<option>'+d+'</option>';}).join("")+'</select><button class="btn soft" data-restore="1">Restore</button></div>':'<p class="sm" style="margin:0">'+(b?"No backups yet.":"Checking\u2026")+'</p>')+'</div>';}],
notes:["Travel notes from your iPhone","Fill in places from the Notes app",function(){var logs=HUB.all("log:");return '<div class="card">'+(logs.length?logs.map(function(r){var a=r.id.split("|");return '<p class="sm"><b>'+esc(a[0]+", "+a[1])+'</b>: read '+(+r.v.read||0)+', added '+(+r.v.added||0)+', '+ago(r.v.at)+(r.v.miss&&r.v.miss.length?'<br><span class="dim">Not recognised: '+esc(r.v.miss.join(", "))+'</span>':"")+'</p>';}).join(""):"")+
    '<details><summary>Set up the Shortcut</summary><ol class="sm"><li>In Shortcuts, tap +, then add <b>Find Notes</b> where Name is your note, for example \u201cNational Parks\u201d.</li><li>Add <b>Get Contents of URL</b> with this address: <code>https://holiday-house-api.netlify.app/api/store</code></li><li>Set Method to POST and Request Body to JSON, then add three Text fields: <code>key</code> is the wall passcode, <code>name</code> is <code id="impn"></code>, and <code>text</code> is the Notes result from step 1.</li><li>Run it once. The result shows up here.</li><li>To make it automatic, go to Automation, choose a time of day, and pick this shortcut with Run Immediately.</li></ol><p class="sm dim">It only ever adds places. Lines under a heading like \u201cNot yet\u201d or \u201cStill to visit\u201d are skipped.</p></details></div>';}],
phone:["This phone","Home Screen and signing out",function(){return '<div class="card"><p class="sm dim">Add this page to your Home Screen from the Share menu and it opens like an app.</p><button class="btn soft" data-forget="1">Sign this phone out</button></div>';}]},
  esc:esc,put:put,toast:toast,now:now,ago:ago,keep:keep,get:get,draw:function(){draw();},me:function(){return me;},tab:function(){return tab;},sub:function(){return sub;},open:function(t,s){if(t==="chores"){t="lists";lst="todo:";}tab=t;sub=s||"";page="";window.scrollTo(0,0);draw();},list:function(p){lst=p;tab="lists";page="";window.scrollTo(0,0);draw();},page:function(p){if(p!==undefined){page=p;window.scrollTo(0,0);draw();}return page;},push:function(){depth++;history.pushState({d:depth},"");},send:function(t,s,quiet){var id=HUB.id(),n=now(),o={},old=HUB.all("chat:").sort(function(a,b){return b.v.at-a.v.at;}).slice(79);o["note:"+id]={t:t,f:me,at:n,u:+until?n+until*3600000:0};o["chat:"+id]={t:t,f:me,at:n};if(s)o["note:"+id].s=o["chat:"+id].s=s;if(quiet)o["note:"+id].q=1;old.forEach(function(r){o[r.k]=null;});HUB.put(o);if(quiet)toast("Sent");else if(PH.sent)PH.sent();},drafts:drafts,until:function(){return until;}};
function draw(){
  var a=document.activeElement,id=a&&a.id,s=id&&a.selectionStart;
  var deep=(tab==="home"&&page)||(tab==="more"&&sub)||(tab==="food"&&PH.foodDeep&&PH.foodDeep());$("ttl").textContent=TT[tab];$("ttl").hidden=!!deep||tab==="home";var nh=V[tab]();if(nh!==shownH){shownH=nh;$("m").innerHTML=nh;}if(PH.drawn)PH.drawn();
  [].forEach.call(document.querySelectorAll("nav button"),function(b){var o=b.getAttribute("data-tab")===tab;b.className=o?"on":"";if(o)b.setAttribute("aria-current","page");else b.removeAttribute("aria-current");});
  marks();
  if($("impn"))$("impn").textContent="import:"+me+"|parks";
  if(id&&$(id)){$(id).focus();try{$(id).setSelectionRange(s,s);}catch(e){}}
  bar();}
function bar(){var n=HUB.waiting(),s=HUB.state,t=s==="offline"?(n?n+" change"+(n===1?"":"s")+" waiting. They\u2019ll send when you\u2019re back online.":"You\u2019re offline, so this may be out of date."):s==="off"?"The wall\u2019s shared storage isn\u2019t switched on yet.":"";$("bar").textContent=t;$("bar").style.display=t?"block":"none";}
function marks(){[].forEach.call(document.querySelectorAll("[data-me]"),function(b){b.className=b.getAttribute("data-me")===me?"on":"";b.setAttribute("aria-pressed",b.getAttribute("data-me")===me);});}
function locked(msg){marks();$("app").hidden=true;$("lock").hidden=false;$("lockN").textContent=msg||"";}
function opened(){$("lock").hidden=true;$("app").hidden=false;draw();}
var trying=false;
$("lockF").addEventListener("submit",function(e){e.preventDefault();var v=$("lockI").value.replace(/^\s+|\s+$/g,"");if(!v)return;keep(hubName("wallKey"),v);trying=true;$("lockN").textContent="Checking\u2026";HUB.now();});
HUB.dev="phone";HUB.every=function(){return document.hidden?600000:30000;};HUB.extra=function(b){b.me=me;if(sub==="backups")b.backups=true;return b;};
HUB.name=function(){var u=navigator.userAgent;return me+"\u2019s "+(/iPhone/.test(u)?"iPhone":/iPad/.test(u)?"iPad":/Android/.test(u)?"Android phone":/Mac/.test(u)?"Mac":"computer");};
HUB.gone=function(){tab="home";sub=page="";drafts.note="";shownH=null;$("m").innerHTML="";if(PH.wipe)PH.wipe();locked("This phone was removed from the wall\u2019s devices, so its copy has been erased.");};
HUB.onchange(function(k){
  if(!$("lock").hidden&&/erased/.test($("lockN").textContent)&&!trying)return;
  if(HUB.state==="locked"){if(!get(hubName("wallKey"))){locked("");return;}if(trying||!HUB.on||$("app").hidden===false){locked(HUB.why==="unset"?"This copy of the server has no passcode set up yet, so it can\u2019t check yours.":"That passcode didn\u2019t match. Check it and try again.");trying=false;}return;}
  if(HUB.state==="off"&&!$("lock").hidden&&!HUB.on){$("lockN").textContent="The wall\u2019s shared storage isn\u2019t switched on yet.";return;}
  if(HUB.state==="offline"&&trying){$("lockN").textContent="Can\u2019t reach the server. Still trying.";return;}
  if(HUB.on&&$("app").hidden){trying=false;$("lockI").value="";opened();return;}
  if($("app").hidden)return;if((document.activeElement&&document.activeElement.tagName==="SELECT")||(PH.busy&&PH.busy())){bar();return;}draw();});
document.addEventListener("visibilitychange",function(){if(!document.hidden)HUB.now();});
document.addEventListener("input",function(e){var t=e.target;if(t.id==="note")drafts.note=t.value;else if(t.id==="find"){find=t.value;draw();}else if(/^in-/.test(t.id))drafts[t.id.slice(3)+":"]=t.value;});
document.addEventListener("change",function(e){var t=e.target,k=t.getAttribute("data-set");if(k){put("set:"+k,+t.value);toast("Saved");}else if(t.id==="until")until=t.value;});
document.addEventListener("submit",function(e){var p=e.target.getAttribute("data-add");if(!p)return;e.preventDefault();var v=(drafts[p]||"").replace(/^\s+|\s+$/g,"");if(!v)return;drafts[p]="";var q=p;if(p==="todo:"&&turns)p="chore:";
  var o={};(p==="groc:"?v.split(/\s*,\s*/).filter(Boolean):[v]).forEach(function(x,i){o[p+HUB.id()+i]=p==="chore:"?{t:x,w:me==="Q"?1:0,o:now()+i}:{t:x,d:0,o:now()+i};});HUB.put(o);draw();var i=$("in-"+q.slice(0,-1));if(i)i.focus();});
var sure=null;
/* back, by button or by swipe, closes whatever is open on top */
function up(){if(PH.shut&&PH.shut())return;if(tab==="home"&&page){page="";}else if(tab==="more"&&sub)sub="";else if(tab==="food"&&PH.foodUp)PH.foodUp();else return;window.scrollTo(0,0);draw();}
window.addEventListener("popstate",function(){depth=Math.max(0,depth-1);up();});
document.addEventListener("click",function(e){var b=e.target.closest("button");if(!b)return;var a=function(n){return b.getAttribute(n);},x,r;
  if(a("data-back")){if(depth>0)history.back();else up();return;}
  if((x=a("data-turns"))){turns=x==="1";draw();return;}
  if((x=a("data-list"))){lst=x;draw();return;}
  if((x=a("data-tab"))){tab=x;sub=page="";find="";if(PH.leave)PH.leave();window.scrollTo(0,0);draw();return;}
  if((x=a("data-sub"))){sub=x;PH.push();window.scrollTo(0,0);draw();if(PH.enter)PH.enter(x);if(x==="backups")HUB.ask({backups:true},function(s,d){if(d&&d.backups){HUB.info().backups=d.backups;if(sub==="backups")draw();}});return;}
  if((x=a("data-me"))){if(who===me)who=x;me=x;keep("phoneMe",x);if(PH.who)PH.who(x);if($("app").hidden)marks();else draw();return;}
  if((x=a("data-tick"))){r=HUB.get(x);if(r)put(x,{t:r.t,d:r.d?0:1,o:r.o});return;}
  if((x=a("data-qadd"))){r=x.indexOf(":")+1;put(x.slice(0,r)+HUB.id(),{t:x.slice(r),d:0,o:now()});return;}
  if((x=a("data-rm"))){put(x,null);return;}
  if((x=a("data-clear"))){r={};HUB.all(x).forEach(function(q){if(q.v.d)r[q.k]=null;});HUB.put(r);if(x==="groc:"){PH.bought=Date.now();draw();}return;}
  if((x=a("data-turn"))){r=HUB.get(x);if(r){put(x,{t:r.t,w:((r.w||0)+1)%2,o:r.o});toast("Passed to "+["J","Q"][((r.w||0)+1)%2]);}return;}
  if((x=a("data-who"))){who=x;draw();return;}if((x=a("data-cat"))){cat=x;find="";draw();return;}
  if((x=a("data-place"))){r="visit:"+who+"|"+cat+"|"+x;var on=HUB.get(r)!==undefined,o={},n=HUB.all("visit:"+who+"|"+cat+"|").length+(on?-1:1);o[r]=on?null:1;o["count:"+who+"|"+cat]=n;HUB.put(o);return;}
  if(a("data-restore")){x=$("bk").value;if(sure!==x){sure=x;b.textContent="Tap again to restore";setTimeout(function(){sure=null;if(document.contains(b))b.textContent="Restore";},5000);return;}sure=null;b.disabled=true;
    HUB.ask({restore:x},function(s){toast(s===200?"Restored":"That didn\u2019t work. Try again.");HUB.now();if(sub==="backups")draw();});return;}
  if(a("data-forget")){HUB.forget();location.reload();return;}});
PH.begin=function(){if(get(hubName("wallKey"))&&HUB.on)opened();else locked(get(hubName("wallKey"))?"Checking\u2026":"");HUB.start();};
})();
