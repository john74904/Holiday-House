/* The wall: editing the shared Google calendar, and Splitwise. Both go through our own server; no keys live here. */
(function(){
var E=null,M={d:null,at:0,f:null,busy:false,err:""},body=$("dtBody"),from="agenda";
function h3(s){return '<h3>'+s+'</h3>';}
function btn(a,t,c){return '<button data-h="'+esc(a)+'"'+(c?' class="'+c+'"':"")+'>'+t+'</button>';}
function dOf(s){var p=s.split("-");return new Date(+p[0],p[1]-1,+p[2]);}
function k(d){return d.getFullYear()+"-"+pad2(d.getMonth()+1)+"-"+pad2(d.getDate());}
function canEdit(){var c=null;if(window.CAL_EDIT===undefined){try{c=JSON.parse(localStorage.getItem("wallCal")||"null");}catch(e){}window.CAL_EDIT=!!(c&&c.d&&c.d.edit);}return CAL_EDIT&&HUB.on;}
window.calTap=function(e){return e.id&&canEdit()?' data-cal="'+esc(e.id)+'"':"";};
window.calAdd=function(day){return canEdit()?'<div class="nav" style="margin-top:14px"><button data-caladd="'+esc(day)+'">Add an event</button></div>':"";};
function edit(e){from=detailOpen()==="month"?"month":"agenda";E=e;openDetail("event");}
detailAdd("event",{title:"Event",stop:function(){E=null;},draw:function(){if(!E)return "";
  var d=dOf(E.date),n=!E.id,t=E.time;detailTitle(n?"New event":"Edit event");
  return '<div class="fld"><input class="wi" id="heT" type="text" maxlength="200" placeholder="What is it?" autocomplete="off" value="'+esc(E.t)+'"></div>'+
    '<div class="fld"><span>Date</span>'+btn("day|-7","\u2212 wk","stb")+btn("day|-1","\u2212","stb")+'<b>'+DOW[d.getDay()]+",<br>"+MON[d.getMonth()]+" "+d.getDate()+'</b>'+btn("day|1","+","stb")+btn("day|7","+ wk","stb")+'</div>'+
    '<div class="fld"><span>Time</span>'+(t?btn("min|-60","\u2212 hr","stb")+btn("min|-15","\u2212 15","stb")+'<b>'+fmtClock("T"+t)+'</b>'+btn("min|15","+ 15","stb")+btn("min|60","+ hr","stb"):'<b>All day</b>')+'</div>'+
    '<div class="fld"><span></span>'+btn("allday",t?"Make it all day":"Set a time")+'</div>'+
    (n?'<div class="fld"><span>Repeat</span>'+[["","Never"],["weekly","Weekly"],["monthly","Monthly"],["yearly","Yearly"]].map(function(x){return btn("rep|"+x[0],x[1],(E.rep===x[0]?"on ":"")+"sm");}).join("")+'</div>':E.again?'<p class="dim">This event repeats. Changes here only affect this one.</p>':"")+
    '<div class="said">'+esc(E.err||"")+'</div><div class="nav">'+btn("save",E.busy?"Saving\u2026":n?"Add to calendar":"Save","gob2")+btn("cancel","Cancel")+'</div>'+
    (n?"":'<div class="nav" style="margin-top:34px">'+btn("del|one",E.sure==="one"?"Tap again to delete":E.again?"Delete this one":"Delete event","sm")+(E.again?btn("del|all",E.sure==="all"?"Tap again to delete all":"Delete every one","sm"):"")+'</div>');}});
function grab(){var e=$("heT");if(e&&E)E.t=e.value;}
function back(){openDetail(from);}
function send(o){var me=E;E.busy=true;E.err="";detailRefresh("event");HUB.ask({cal:o},function(s,d){me.busy=false;
  if(s===200&&d.events){var c=null;EVENTS=d.events.concat(EVENTS.filter(function(x){return !x.id;}));EVENTS.sort(function(a,b){return (a.date+(a.time||"")).localeCompare(b.date+(b.time||""));});
    try{localStorage.setItem("wallCal",JSON.stringify({t:Date.now(),d:{events:EVENTS,edit:true}}));}catch(e){}renderAgenda();renderMonth();if(E===me)back();return;}
  me.err=s?(d&&d.error)||"That didn\u2019t work.":"Couldn\u2019t reach the server. Check the calendar before trying again.";if(E===me)detailRefresh("event");});}

/* ---- Splitwise ---- */
function usd(c){var s=(Math.abs(c)/100).toFixed(2);return "$"+(c%100?s:s.slice(0,-3)).replace(/\B(?=(\d{3})+(?!\d))/g,",");}
function bal(){var b=M.d.bal;return Math.abs(b)<1?"All even":b>0?"Q owes J "+usd(b):"J owes Q "+usd(b);}
function row(){var e=$("splitRow"),h=document.documentElement.classList;if(M.d){e.innerHTML='<span>Splitwise</span><b>'+bal()+'</b>';h.add("hassplit");}else h.remove("hassplit");}
function pull(now){if(M.busy||!HUB.on||(!now&&Date.now()-M.at<30*60000))return;M.busy=true;HUB.ask({split:{}},function(s,d){M.busy=false;M.at=Date.now();if(s===200){M.d=d.split;M.err="";}else if(s!==404)M.err=(d&&d.error)||"Couldn\u2019t reach the server.";row();if(!M.f||!typing())detailRefresh("money");});}
function typing(){var a=document.activeElement;return a&&a.tagName==="INPUT";}
function blank(){return {a:"",t:"",by:"",id:HUB.id()+"w",busy:false,err:"",sure:false};}
detailAdd("money",{title:"Splitwise",start:function(){M.f=blank();pull(Date.now()-M.at>600000);},stop:function(){M.f=null;},draw:function(){if(!M.f)return "";var f=M.f;if(!M.d)return '<p class="dim">'+esc(M.err||"Loading\u2026")+'</p>';
  return '<div class="huge" style="font-size:54px;line-height:66px;margin:6px 0 20px">'+bal()+'</div>'+h3("Add an expense, split 50/50")+'<div class="fld"><span>Amount</span><input class="wi" id="hmA" type="text" inputmode="decimal" maxlength="10" placeholder="$0.00" autocomplete="off" value="'+esc(f.a)+'"></div><div class="fld"><span>For</span><input class="wi" id="hmT" type="text" maxlength="120" placeholder="What was it?" autocomplete="off" value="'+esc(f.t)+'"></div><div class="fld"><span>Paid by</span>'+CONFIG.people.map(function(p){return btn("by|"+p,esc(p),f.by===p?"on":"");}).join("")+'</div><div class="said">'+esc(f.err)+'</div><div class="nav">'+btn("pay",f.busy?"Adding\u2026":f.sure?"Tap again to add "+usd(f.sure):"Add expense","gob2")+(f.sure?btn("nopay","Cancel"):"")+'</div>'+
    h3("Recent")+M.d.list.slice(0,10).map(function(x){var d=/^\d{4}-\d\d-\d\d$/.test(x.d)?dOf(x.d):null;return '<div class="mrow"><span>'+esc(x.pay?"Payment":x.t)+'</span><i>'+esc(x.by)+" paid"+(d?", "+MON3[d.getMonth()]+" "+d.getDate():"")+'</i><b>'+(x.cur==="USD"?usd(x.c):esc(x.cur)+" "+(x.c/100).toFixed(2))+'</b></div>';}).join("")+'<p class="dim" style="margin-top:18px">Settle up in the Splitwise app. Nothing here can move money.</p>';}});
function grabM(){var a=$("hmA"),t=$("hmT");if(M.f&&a){if(a.value!==M.f.a||t.value!==M.f.t)M.f.sure=false;M.f.a=a.value;M.f.t=t.value;}}
function pay(){var f=M.f,m=/^\$?\s*(\d{1,5})(?:[.,](\d{1,2}))?$/.exec(f.a.replace(/,(?=\d{3}\b)/g,"")),c=m?+m[1]*100+(m[2]?+(m[2]+"0").slice(0,2):0):0;
  f.err=!c?"Enter an amount, like 42.10.":!f.t.replace(/\s/g,"")?"Say what it was for.":!f.by?"Who paid?":"";if(f.err){f.sure=false;detailRefresh("money");return;}
  if(f.sure!==c){f.sure=c;detailRefresh("money");return;}
  f.busy=true;detailRefresh("money");HUB.ask({split:{add:{t:f.t,c:c,by:f.by,id:f.id}}},function(s,d){f.busy=false;if(s===200){M.d=d.split;if(M.f===f){M.f=blank();M.f.err="Added to Splitwise.";}row();}else{f.sure=false;f.err=s?(d&&d.error)||"That didn\u2019t work.":"Couldn\u2019t reach the server. It\u2019s safe to try again: it won\u2019t be added twice.";}detailRefresh("money");});}
body.addEventListener("input",function(e){if(e.target.id==="heT")grab();else if(/^hm[AT]$/.test(e.target.id)){if(M.f.sure){M.f.sure=false;var b=body.querySelector('[data-h="pay"]');if(b)b.textContent="Add expense";}grabM();}});
body.addEventListener("click",function(e){var t=e.target,a=null,x,y;while(t&&t!==body){if(t.getAttribute){if((x=t.getAttribute("data-cal"))){y=EVENTS.filter(function(q){return q.id===x;})[0];if(y)edit({id:y.id,t:y.title,date:y.date,time:y.time,again:!!y.rep,err:""});return;}
      if((x=t.getAttribute("data-caladd"))){edit({t:"",date:x,time:"19:00",rep:"",err:""});return;}a=t.getAttribute("data-h");if(a)break;}t=t.parentNode;}
  if(!a)return;grab();grabM();x=a.split("|");a=x[0];x=x[1];
  if(a==="by"){M.f.by=x;M.f.sure=false;detailRefresh("money");}else if(a==="pay"){if(!M.f.busy)pay();}else if(a==="nopay"){M.f.sure=false;detailRefresh("money");}
  else if(!E||E.busy)return;
  else if(a==="day"){y=dOf(E.date);y=k(new Date(y.getFullYear(),y.getMonth(),y.getDate()+(+x)));if(y>=todayStr())E.date=y;detailRefresh("event");}
  else if(a==="min"){y=E.time.split(":");y=(+y[0]*60+(+y[1])+(+x)+1440)%1440;E.time=pad2(Math.floor(y/60))+":"+pad2(y%60);detailRefresh("event");}
  else if(a==="allday"){E.time=E.time?null:"19:00";detailRefresh("event");}
  else if(a==="rep"){E.rep=x;detailRefresh("event");}
  else if(a==="cancel")back();
  else if(a==="save"){if(!E.t.replace(/\s/g,"")){E.err="It needs a name.";detailRefresh("event");return;}y={t:E.t,date:E.date,time:E.time};if(E.id){y.id=E.id;send({set:y});}else{y.rep=E.rep;send({add:y});}}
  else if(a==="del"){if(E.sure!==x){E.sure=x;detailRefresh("event");return;}send({del:E.id,every:x==="all"});}});
HUB.onchange(function(keys){if(!keys.length)pull();});setInterval(pull,60000);setTimeout(pull,4000);
})();
