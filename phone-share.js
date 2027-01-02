/* Messages about things in the app: a button beside each item opens a small sheet, and what's sent carries the item with it.
   "Message" is a quiet banner on the wall; "Circle alert" takes the wall over. Both reach the other phone. */
(function(){
var P=window.PH,esc=P.esc,W={},open=null;
P.ABOUT={groc:"Groceries",todo:"To do",chore:"To do",cal:"Calendar",food:"Dinner"};
var SAY={groc:["Can you grab this?","We\u2019re out","I\u2019ll get it","Which kind?"],todo:["Can you do this?","I\u2019m on it","Done!","When should we?"],chore:["Can you take this one?","I\u2019ve got it","Done!","It\u2019s your turn"],cal:["Don\u2019t forget!","Are we still on?","Leaving soon","Want to come?"],food:["Sound good?","Can you start this?","Running late, start without me"]};
function other(){return P.me()==="J"?"Q":"J";}
/* the item a message is about, checked before it's drawn */
P.about=function(v){var s=v&&v.s;if(!s||!Object.prototype.hasOwnProperty.call(P.ABOUT,s.k)||typeof s.t!=="string"||!s.t)return null;var h=s.t+": ";return {k:s.k,t:s.t.slice(0,120),say:String(v.t).indexOf(h)===0?String(v.t).slice(h.length):String(v.t)};};
var ICON='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4.500 6.500h15v10h-8l-4 3.500v-3.500h-3z"/></svg>';
P.tellb=function(k,t){return '<button class="tell" data-tell="'+k+'" data-what="'+esc(t)+'" aria-label="Message '+other()+' about '+esc(t)+'">'+ICON+'</button>';};
function shut(){if(open){open.remove();open=null;}}
function sheet(k,t,ready){shut();var e=document.createElement("div");e.id="sh";W={k:k,t:String(t).slice(0,120),ready:ready||""};
  e.innerHTML='<div class="shb" role="dialog" aria-label="Message '+other()+'"><small>'+P.ABOUT[k]+'</small><h2>'+esc(W.t)+'</h2>'+(ready?"":'<div class="chips">'+SAY[k].map(function(x){return '<button class="chip" data-shw="'+esc(x)+'">'+esc(x)+'</button>';}).join("")+'</div>')+
    '<input type="text" id="shI" maxlength="110" placeholder="'+(ready?"Add a note if you like":"Or write your own")+'" aria-label="Your message" enterkeyhint="send"><div class="two"><button class="btn soft" data-shs="q">Message</button><button class="btn" data-shs="a">Circle alert</button></div><p class="dim sm">A message sits quietly on the wall. An alert takes it over, with sound. '+other()+'\u2019s phone hears about both if notifications are on.</p></div>';
  document.body.appendChild(e);open=e;}
function go(loud){var v=document.getElementById("shI").value.replace(/^\s+|\s+$/g,"");if(!W.ready&&!v)v=SAY[W.k][0];
  P.send(W.ready?W.ready+(v?". "+v:""):W.t+": "+v,W.ready?{k:W.k,t:P.ABOUT[W.k]}:{k:W.k,t:W.t},!loud);shut();if(W.ready)log={};P.draw();}
/* what this phone has changed on the lists lately, ready to pass on in one tap */
var log={},put=HUB.put,at=0;
HUB.put=function(o){var k,m,was,v;for(k in o){m=/^(groc|todo|chore):/.exec(k);if(!m)continue;was=HUB.get(k);v=o[k];at=Date.now();
    if(!was&&v&&v.t)log[k]={p:m[1],t:v.t,d:"add"};else if(was&&v&&(was.d!==v.d||was.w!==v.w)){if(log[k]&&log[k].d==="add"){if(v.d)delete log[k];}else if(log[k])delete log[k];else if(v.d||was.w!==v.w)log[k]={p:m[1],t:v.t,d:"done"};}
    else if(!v&&log[k]&&log[k].d==="add")delete log[k];}
  return put.apply(HUB,arguments);};
function recap(p){if(Date.now()-at>20*60000)log={};var a=[],d=[],k;for(k in log)if((p==="groc")===(log[k].p==="groc"))(log[k].d==="add"?a:d).push(log[k].t);return {a:a,d:d,n:a.length+d.length};}
function names(l){return l.slice(0,5).join(", ")+(l.length>5?" and "+(l.length-5)+" more":"");}
P.recap=function(p){p=p==="groc:"?"groc":"todo";var r=recap(p);if(!r.n)return "";
  return '<div class="rcp"><span>You '+(r.a.length?"added "+(r.a.length>2?r.a.length+" things":esc(names(r.a))):"")+(r.a.length&&r.d.length?" and ":"")+(r.d.length?(p==="groc"?"got ":"finished ")+(r.d.length>2?r.d.length+" things":esc(names(r.d))):"")+'</span><button class="chip" data-recap="'+p+'">Tell '+other()+'</button></div>';};
document.addEventListener("click",function(e){var t=e.target,b=t.closest&&t.closest("button"),x;
  if(open&&t===open){shut();return;}if(!b)return;
  if((x=b.getAttribute("data-tell"))){if(P.ABOUT[x])sheet(x,b.getAttribute("data-what"));e.stopImmediatePropagation();}
  else if((x=b.getAttribute("data-recap"))){var r=recap(x);if(!r.n)return;sheet(x,names(r.a.concat(r.d)),((r.a.length?(x==="groc"?"Added to groceries: ":"Added to the list: ")+names(r.a):"")+(r.a.length&&r.d.length?". ":"")+(r.d.length?(x==="groc"?"Got: ":"Done: ")+names(r.d):"")).slice(0,220));}
  else if((x=b.getAttribute("data-shw")))document.getElementById("shI").value=x;
  else if((x=b.getAttribute("data-shs")))go(x==="a");},true);
document.addEventListener("keydown",function(e){if(!open)return;if(e.key==="Escape")shut();else if(e.key==="Enter"&&e.target.id==="shI"){e.preventDefault();go(false);}});
window.addEventListener("popstate",shut);
})();
