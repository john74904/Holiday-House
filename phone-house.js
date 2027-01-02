/* Phone page: editing the shared Google calendar, and Splitwise. */
(function(){
var P=window.PH,$=function(i){return document.getElementById(i);},esc=P.esc,T=P.fmt,E=null,M={d:null,at:0,busy:false,err:"",f:null};
function v(i){var e=$(i);return e?e.value.replace(/^\s+|\s+$/g,""):"";}
/* ---- calendar ---- */
P.canEdit=function(){return !!(FEED.cal.d&&FEED.cal.d.edit);};
function open(e){E=e;P.push();P.page("event");}
P.pages.event=function(){if(!E)return "";var n=!E.id;
  return '<h1>'+(n?"New event":"Edit event")+'</h1><form id="evF"><input type="text" id="evT" maxlength="200" placeholder="What is it?" aria-label="Name" value="'+esc(E.t)+'"><h3>Date</h3><input type="date" id="evD" aria-label="Date" value="'+esc(E.date)+'"><div class="set" style="border:0;margin-top:6px"><span class="l">All day</span><button type="button" class="sw'+(E.time?"":" on")+'" role="switch" aria-checked="'+!E.time+'" aria-label="All day" data-allday="1"></button></div>'+(E.time?'<input type="time" id="evH" aria-label="Start time" value="'+esc(E.time)+'">':"")+
    (n?'<h3>Repeat</h3><select id="evR" aria-label="Repeat">'+[["","Doesn\u2019t repeat"],["weekly","Every week"],["monthly","Every month"],["yearly","Every year"]].map(function(x){return '<option value="'+x[0]+'"'+(x[0]===(E.rep||"")?" selected":"")+'>'+x[1]+'</option>';}).join("")+'</select>':E.again?'<p class="dim sm" style="margin-top:12px">This event repeats. Changes here only affect this one.</p>':"")+
    (E.err?'<p class="err" role="alert" style="margin:14px 0 0">'+esc(E.err)+'</p>':"")+'<button class="btn wide" style="margin-top:20px"'+(E.busy?" disabled":"")+'>'+(E.busy?"Saving\u2026":n?"Add to calendar":"Save changes")+'</button></form>'+
    (n?"":'<div style="display:flex;gap:22px;margin-top:14px"><button class="link err" data-evdel="one">'+(E.sure==="one"?"Tap again to delete":E.again?"Delete this one":"Delete event")+'</button>'+(E.again?'<button class="link err" data-evdel="all">'+(E.sure==="all"?"Tap again to delete all":"Delete every one")+'</button>':"")+'</div>')+'<p class="dim sm" style="margin-top:16px">Saves to your shared Google calendar.</p>';};
function grab(){if($("evT"))E.t=$("evT").value;if($("evD"))E.date=v("evD");if($("evH"))E.time=v("evH")||E.time;if($("evR"))E.rep=v("evR");}
function take(list){var keep=(FEED.cal.d.events||[]).filter(function(x){return !x.id;});FEED.cal.d.events=list.concat(keep).sort(function(a,b){return (a.date+(a.time||"")).localeCompare(b.date+(b.time||""));});FEED.cal.at=Date.now();keepFeeds();}
function send(o,said){E.busy=true;E.err="";P.draw();var me=E;HUB.ask({cal:o},function(s,d){me.busy=false;if(s===200&&d.events){take(d.events);if(E===me&&P.page()==="event")history.back();P.toast(said);}else{me.err=s?d.error||"That didn\u2019t work.":"Couldn\u2019t reach the server. Check the calendar before trying again.";if(P.page()==="event")P.draw();}});}
/* ---- Splitwise ---- */
function usd(c){var s=(Math.abs(c)/100).toFixed(2);return "$"+(c%100?s:s.slice(0,-3)).replace(/\B(?=(\d{3})+(?!\d))/g,",");}
function bal(){var b=M.d.bal,me=P.me(),o=me==="J"?"Q":"J";if(Math.abs(b)<1)return "You\u2019re even";return (b>0)===(me==="J")?o+" owes you "+usd(b):"You owe "+o+" "+usd(b);}
P.moneyOn=function(){return !!M.d;};
P.moneyTile=function(ico){return M.d?'<button class="tile" data-go="money">'+ico("money")+'<b></b><strong>Splitwise</strong><span>'+bal()+'</span></button>':"";};
P.moneyRow=function(){return M.d?'<button class="sum" data-go="money"><b>Splitwise</b><span>'+bal()+'</span><i class="ar"></i></button>':"";};
function pull(now){if(M.busy||!HUB.on||(!now&&Date.now()-M.at<10*60000))return;M.busy=true;HUB.ask({split:{}},function(s,d){M.busy=false;M.at=Date.now();if(s===200){M.d=d.split;M.err="";}else if(s!==404)M.err=s?d.error:"Couldn\u2019t reach the server.";P.soon();});}
function blank(t){return {t:t||"",a:"",by:P.me(),id:HUB.id()+"x",busy:false,err:""};}
P.pages.money=function(){if(!M.f)M.f=blank();var f=M.f;if(!M.d)return '<h1>Splitwise</h1><p class="dim">'+esc(M.err||"Loading\u2026")+'</p>';
  return '<h1>'+bal()+'</h1><form id="spF"><input type="text" class="amt" id="spA" inputmode="decimal" maxlength="9" placeholder="$0" aria-label="Amount" value="'+esc(f.a)+'"><input type="text" id="spT" style="margin:8px 0 12px" maxlength="120" placeholder="What was it for?" aria-label="What was it for" value="'+esc(f.t)+'"><div class="seg">'+["J","Q"].map(function(p){return '<button type="button" data-paid="'+p+'" class="'+(f.by===p?"sel":"")+'">'+(p===P.me()?"You":p)+' paid</button>';}).join("")+'</div>'+(f.err?'<p class="err" role="alert">'+esc(f.err)+'</p>':"")+'<button class="btn wide"'+(f.busy?" disabled":"")+'>'+(f.busy?"Adding\u2026":"Add, split 50/50")+'</button></form><h2>Recent</h2>'+
    (M.d.list.length?M.d.list.map(function(x){var d=/^\d{4}-\d\d-\d\d$/.test(x.d)?T.dateOf(x.d):null;return '<div class="row"><span class="tx">'+esc(x.pay?"Payment":x.t)+'<br><span class="dim sm">'+esc(x.by===P.me()?"You":x.by)+" paid"+(d?", "+T.M[d.getMonth()].slice(0,3)+" "+d.getDate():"")+'</span></span><b>'+(x.cur==="USD"?usd(x.c):esc(x.cur)+" "+(x.c/100).toFixed(2))+'</b></div>';}).join(""):'<p class="dim">Nothing yet.</p>')+'<p class="dim sm" style="margin-top:16px">Settle up in the Splitwise app. Nothing here can move money.</p>';};
function add(){var f=M.f,m=/^\$?\s*(\d{1,5})(?:[.,](\d{1,2}))?$/.exec(f.a.replace(/,(?=\d{3}\b)/g,"")),c=m?+m[1]*100+(m[2]?+(m[2]+"0").slice(0,2):0):0;f.err=!c?"Enter an amount, like 42.10.":!f.t.replace(/\s/g,"")?"Say what it was for.":"";if(f.err){P.draw();return;}
  f.busy=true;P.draw();HUB.ask({me:P.me(),split:{add:{t:f.t,c:c,by:f.by,id:f.id}}},function(s,d){f.busy=false;if(s===200){M.d=d.split;M.f=blank();P.bought=0;P.toast("Added to Splitwise");}else f.err=s?d.error||"That didn\u2019t work.":"Couldn\u2019t reach the server. It\u2019s safe to try again: it won\u2019t be added twice.";P.draw();});}
var busy=P.busy;P.busy=function(){return busy()||P.page()==="event"||P.page()==="money"&&/^sp[AT]$/.test((document.activeElement||{}).id||"");};
var soon=P.soon;P.soon=function(){if(P.busy())return;soon();};
document.addEventListener("input",function(e){var i=e.target.id;if(i==="spA")M.f.a=e.target.value;else if(i==="spT")M.f.t=e.target.value;else if(/^ev[TDHR]$/.test(i))grab();});
document.addEventListener("submit",function(e){if(e.target.id==="spF"){e.preventDefault();add();}else if(e.target.id==="evF"){e.preventDefault();grab();if(E.busy)return;if(!E.t.replace(/\s/g,"")){E.err="It needs a name.";P.draw();return;}var o={t:E.t,date:E.date,time:E.time||null};if(E.id){o.id=E.id;send({set:o},"Saved");}else{o.rep=E.rep||"";send({add:o},"Added to your calendar");}}});
document.addEventListener("click",function(e){var b=e.target.closest("button");if(!b)return;var a=function(n){return b.getAttribute("data-"+n);},x,y;
  if((x=a("newev")))open({t:"",date:x,time:"19:00",rep:""});
  else if((x=a("evt"))){y=FEED.cal.d.events.filter(function(q){return q.id===x;})[0];if(y)open({id:y.id,t:y.title,date:y.date,time:y.time,again:!!y.rep});}
  else if(a("allday")){grab();E.time=E.time?null:"19:00";P.draw();}
  else if((x=a("evdel"))){if(E.busy)return;grab();if(E.sure!==x){E.sure=x;P.draw();return;}send({del:E.id,every:x==="all"},"Deleted");}
  else if((x=a("paid"))){M.f.by=x;P.draw();}
  else if((x=a("spent"))){M.f=blank(x);P.open("home");P.push();P.page("money");if($("spA"))$("spA").focus();}
  else if(a("go")==="money")pull();
  else if(a("me"))M.f=null;});
HUB.onchange(function(k){if(!k.length)pull();});setInterval(function(){if(!document.hidden)pull();},60000);
var wipe=P.wipe;P.wipe=function(){M.d=null;M.f=E=null;wipe();};
P.begin();
})();
