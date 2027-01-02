/* Food: what's for dinner, recipes, and a cooking view with big steps and timers. Recipes are added from a phone. */
(function(){
var f={v:"home",id:null,serves:1,step:0,day:null,ing:false,sure:null,got:{}},sheet=$("dtBody"),timers=[],ac=null;
function h3(s){return '<h3>'+s+'</h3>';}
function btn(a,t,c){return '<button data-f="'+esc(a)+'"'+(c?' class="'+c+'"':"")+'>'+t+'</button>';}
function rec(){return f.id?HUB.get("recipe:"+f.id):null;}
function k(r){return f.serves/(r.serves||1);}
function makes(r){return r.serves?"Serves "+f.serves:f.serves+"\u00d7 recipe";}
function long(m){return m?RCP.say(m*60):"";}
function dayBtns(a){return '<div class="nav">'+RCP.week(7).map(function(d){return btn(a+"|"+d.k,d.n.slice(0,d.n==="Tonight"?7:3),d.v&&d.v.r===f.id?"on":"");}).join("")+'</div>';}

/* ---- the small panel on the dashboard ---- */
function panel(){
  var w=RCP.week(5),t=w[0],el=$("foodBody");if(!el)return;
  el.innerHTML='<div class="fd"><div class="fdn"><div class="fdl">Tonight</div>'+(t.v?'<div class="fdt">'+esc(t.v.t)+'</div>':'<div class="fdt none">'+(HUB.on?"Nothing planned yet.":"Dinner plans show up here once the phones are connected.")+'</div>')+
    (HUB.on?'<div class="fdb">'+(t.v&&t.v.r?'<b data-fp="'+esc(t.v.r)+'">Cook</b>':'<b data-fp="*">Choose</b>')+'<span data-fp="">Recipes</span></div>':"")+'</div><div class="fdw"><div class="fdl">This week</div>'+
    w.slice(1).map(function(d){return '<div class="fdr"><i>'+d.n.slice(0,3)+'</i><span'+(d.v?">"+esc(d.v.t):' class="no">Nothing yet')+'</span></div>';}).join("")+'</div></div>';}
$("foodBody").addEventListener("click",function(e){var x=e.target.getAttribute("data-fp");if(x===null)return;e.stopPropagation();
  openDetail("food");if(x==="*"){f.day=RCP.day(0).k;detailRefresh("food");}else if(x)show(x);});

/* ---- the full-screen pages ---- */
function home(){
  var l=RCP.all(),w=RCP.week(7),d=f.day;
  if(!HUB.on)return '<p class="dim">Recipes and dinner plans are shared with the phones, so they start once that\u2019s switched on.</p>';
  var dn=d&&w.filter(function(x){return x.k===d;})[0];
  return (dn?'<h3>'+(dn.n==="Tonight"?"What\u2019s for dinner tonight?":"What\u2019s for dinner on "+dn.n+"?")+'</h3><div class="nav">'+["Leftovers","Takeout","Eating out","Something easy"].map(function(t){return btn("say|"+t,t);}).join("")+'</div><p class="dim">Or tap a recipe.</p>'+btn("day|","Never mind"):
    h3("This week")+w.map(function(x){return '<div class="dr"><i>'+x.n+'</i><div class="dn'+(x.v?"":" dim")+'"'+(x.v&&x.v.r?' data-f="open|'+esc(x.v.r)+'"':"")+'>'+(x.v?esc(x.v.t):"Nothing yet")+'</div>'+(x.v?btn("clear|"+x.k,"Clear","sm"):"")+btn("day|"+x.k,x.v?"Change":"Choose","sm")+'</div>';}).join(""))+
    h3("Recipes")+(l.length?'<div class="rg">'+l.map(function(r){var i=RCP.img(r.v);return '<div class="rt'+(i?"":" np")+'" data-f="'+(d?"pick|":"open|")+esc(r.id)+'"><div>'+(i?'<img src="'+esc(i)+'" alt="" referrerpolicy="no-referrer">':"")+'<div class="rn">'+esc(r.v.t)+'</div>'+(r.v.min?'<div class="rm2">'+long(r.v.min)+'</div>':"")+'</div></div>';}).join("")+'</div>':
      '<p class="dim">No recipes yet. On your phone, open Food and paste a link to any recipe you like.</p>');}
function page(){
  var r=rec();if(!r){f.v="home";return home();}
  var i=RCP.img(r),n=0,lines=RCP.list(r,k(r)),scaled=Math.abs(k(r)-1)>0.001;
  return '<div class="nav">'+btn("home","\u2039 All food")+(r.st&&r.st.length?btn("cook","Start cooking","gob"):"")+'</div><div class="rh">'+(i?'<img src="'+esc(i)+'" alt="" referrerpolicy="no-referrer">':"")+'<div><div class="mid">'+esc(r.t)+'</div><div class="dim">'+[long(r.min),r.by?esc(r.by):""].filter(Boolean).join(" \u00b7 ")+'</div>'+
    '<div class="sv">'+btn("serve|-1","\u2212")+'<span>'+makes(r)+'</span>'+btn("serve|1","+")+'</div></div></div>'+
    h3("Make it on")+dayBtns("plan")+
    (lines.length?'<div class="wk">'+h3("Ingredients")+btn("buy","Add all to groceries")+'</div><p class="dim" id="foodSaid">'+esc(f.said||"\u201cAdd all\u201d leaves out salt, pepper and water.")+'</p>'+lines.map(function(x,j){return /^# /.test(x)?'<h4>'+esc(x.slice(2))+'</h4>':'<div class="in1"><span>'+esc(x)+'</span>'+btn("one|"+j,f.got[j]?"\u2713":"+",f.got[j]?"got":"")+'</div>';}).join(""):"")+
    (r.st&&r.st.length?h3("Steps")+(scaled?'<p class="dim">Amounts mentioned inside the steps are for the original recipe'+(r.serves?", which serves "+r.serves:"")+'.</p>':"")+r.st.map(function(s){return /^# /.test(s)?'<h4>'+esc(s.slice(2))+'</h4>':'<div class="s1"><b>'+(++n)+'</b><span>'+esc(s)+'</span></div>';}).join(""):"")+
    '<div class="nav foot" style="margin-top:30px">'+btn("drop",f.sure===f.id?"Tap again to delete":"Delete this recipe","sm")+'</div>';}
function steps(r){var o=[],h="";(r.st||[]).forEach(function(s){if(/^# /.test(s))h=s.slice(2);else o.push({t:s,h:h});});return o;}
function cook(){
  var r=rec();if(!r){f.v="home";return home();}
  var l=steps(r),n=Math.min(f.step,l.length-1),s=l[n],ts=RCP.timers(s.t),scaled=Math.abs(k(r)-1)>0.001;
  return '<div class="ck"><div class="ckp"><i style="width:'+((n+1)/l.length*100)+'%"></i></div><div class="wk"><span>Step '+(n+1)+' of '+l.length+(s.h?" \u00b7 "+esc(s.h):"")+'</span>'+btn("ing",f.ing?"Show the step":"Ingredients",f.ing?"on sm":"sm")+btn("recipe","Exit","sm")+'</div><div class="cks">'+
    (f.ing?'<p class="dim">'+makes(r)+'</p>'+RCP.list(r,k(r)).map(function(x){return /^# /.test(x)?'<h4>'+esc(x.slice(2))+'</h4>':'<div class="in1"><span>'+esc(x)+'</span></div>';}).join(""):
      '<div class="ckt'+(s.t.length>230?" long":"")+'">'+esc(s.t)+'</div>'+ts.map(function(t,i){return btn("timer|"+i,"Start "+t.label,"tm1");}).join("")+(scaled&&/\d/.test(s.t)&&r.serves?'<p class="dim">You\u2019re making '+f.serves+'. Amounts in this step are for '+r.serves+'.</p>':""))+
    '</div><div class="ckb">'+btn("step|-1",n?"Back":"Recipe")+btn("step|1",n<l.length-1?"Next":"Done","gob")+'</div></div>';}
detailAdd("food",{title:"Food",start:function(){f.v="home";f.day=null;f.sure=null;f.said="";},stop:function(){f.v="home";sheet.className="";panel();},
  draw:function(){sheet.className=f.v==="cook"?"cook":"";return f.v==="cook"?cook():f.v==="recipe"?page():home();}});
function go(keep){var y=sheet.scrollTop;detailRefresh("food");sheet.scrollTop=keep?y:0;}
function show(id){var r=HUB.get("recipe:"+id);if(!r)return;f.v="recipe";f.id=id;f.serves=r.serves||1;f.step=0;f.ing=false;f.sure=null;f.got={};f.said="";go();}
sheet.addEventListener("click",function(e){if(detailOpen()!=="food")return;
  var t=e.target,a=null;while(t&&t!==sheet){a=t.getAttribute&&t.getAttribute("data-f");if(a)break;t=t.parentNode;}if(!a)return;
  var i=a.indexOf("|"),x=i<0?"":a.slice(i+1),r=rec(),n,l;a=i<0?a:a.slice(0,i);
  if(a==="home"){f.v="home";f.id=null;go();}
  else if(a==="open")show(x);
  else if(a==="day"){f.day=x||null;go();}
  else if(a==="say"){RCP.plan(f.day,{t:x});f.day=null;go();}
  else if(a==="pick"){r=HUB.get("recipe:"+x);if(r)RCP.plan(f.day,{r:x,t:r.t});f.day=null;go();}
  else if(a==="clear"){RCP.plan(x,null);go(true);}
  else if(!r){f.v="home";go();}
  else if(a==="plan"){n=HUB.get("dinner:"+x);RCP.plan(x,n&&n.r===f.id?null:{r:f.id,t:r.t});go(true);}
  else if(a==="serve"){n=r.serves?1:f.serves<1||(f.serves===1&&x<0)?0.5:1;f.serves=Math.max(r.serves?1:0.5,Math.min(r.serves?60:10,f.serves+x*n));f.got={};go(true);}
  else if(a==="buy"){l=RCP.list(r,k(r));n=RCP.buy(l.filter(function(s){return !/^# /.test(s)&&!RCP.pantry(s);}));l.forEach(function(s,j){if(!RCP.pantry(s))f.got[j]=1;});f.said=n?"Added "+n+" to your grocery list.":"Those are already on your grocery list.";go(true);}
  else if(a==="one"){if(!f.got[x]){RCP.buy([RCP.list(r,k(r))[x]]);f.got[x]=1;go(true);}}
  else if(a==="drop"){if(f.sure!==f.id){f.sure=f.id;go(true);return;}n={};n["recipe:"+f.id]=null;HUB.put(n);f.v="home";f.id=null;go();}
  else if(a==="cook"){f.v="cook";f.step=0;f.ing=false;go();wake();}
  else if(a==="recipe"){f.v="recipe";go();}
  else if(a==="ing"){f.ing=!f.ing;go();}
  else if(a==="step"){l=steps(r);n=f.step+(+x);f.ing=false;if(n<0||n>=l.length)f.v="recipe";else f.step=n;go();}
  else if(a==="timer"){l=steps(r)[f.step];n=l&&RCP.timers(l.t)[x];if(n){timers.push({end:Date.now()+n.s*1000,t:"Step "+(f.step+1)+", "+r.t});saveT2();wake();tick();}}
});
/* a picture that won't load just disappears */
sheet.addEventListener("error",function(e){if(e.target.tagName==="IMG"){var p=e.target.parentNode;if(p.parentNode.className==="rt")p.parentNode.className="rt np";p.removeChild(e.target);}},true);

/* ---- timers: kept through a restart, shown over everything, and they ring until someone taps ---- */
var bar=document.createElement("div");bar.id="timers";document.body.appendChild(bar);
try{timers=(JSON.parse(localStorage.getItem("wallTimers")||"[]")||[]).filter(function(t){return t&&t.end>Date.now()-1800000&&t.end<Date.now()+90000000;});}catch(e){timers=[];}
function saveT2(){try{localStorage.setItem("wallTimers",JSON.stringify(timers));}catch(e){}}
function wake(){try{ac=ac||new (window.AudioContext||window.webkitAudioContext)();if(ac.resume)ac.resume();}catch(e){ac=null;}}
function ring(){if(!ac)wake();if(!ac)return;try{[0,0.22,0.44].forEach(function(d){var o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime+d;o.frequency.value=880;o.connect(g);g.connect(ac.destination);g.gain.setValueAtTime(0.0001,t);g.gain.linearRampToValueAtTime(0.5,t+0.02);g.gain.linearRampToValueAtTime(0.0001,t+0.18);o.start(t);o.stop(t+0.2);});}catch(e){}}
function left(ms){var s=Math.ceil(ms/1000),h=Math.floor(s/3600),m=Math.floor(s/60)%60;return (h?h+":"+pad2(m):m)+":"+pad2(s%60);}
var drawn="";
function tick(){
  var now=Date.now(),any=false;
  timers=timers.filter(function(t){return now-t.end<1800000;});                                /* nobody came: stop after half an hour */
  var key=timers.map(function(t){return t.end+(now>=t.end?"!":"");}).join();
  if(key!==drawn){drawn=key;bar.innerHTML=timers.map(function(t,i){var up=now>=t.end;return '<div class="tmr'+(up?" up":"")+'"><b></b><span>'+esc(t.t)+'</span><button data-tp="'+i+'">+1 min</button><button data-tx="'+i+'">'+(up?"Stop":"Cancel")+'</button></div>';}).join("");bar.style.display=timers.length?"block":"none";saveT2();
    document.documentElement.classList[timers.length?"add":"remove"]("timing");}
  var bs=bar.querySelectorAll("b");timers.forEach(function(t,i){var up=now>=t.end;if(up)any=true;bs[i].textContent=up?"Done":left(t.end-now);});
  if(any&&Math.floor(now/1000)%2===0)ring();}
bar.addEventListener("click",function(e){var x=e.target.getAttribute("data-tx"),p=e.target.getAttribute("data-tp");e.stopPropagation();wake();
  if(x!==null)timers.splice(+x,1);else if(p!==null&&timers[p])timers[p].end=Math.max(Date.now(),timers[p].end)+60000;else return;drawn=null;saveT2();tick();});
setInterval(tick,1000);tick();
window.foodCooking=function(){return detailOpen()==="food"&&f.v==="cook";};
window.foodBusy=function(){return timers.length>0||foodCooking();};

/* ---- keeping up with the phones ---- */
HUB.onchange(function(keys){if(!keys.length){panel();return;}if(!keys.some(function(x){return /^(recipe|dinner):/.test(x);}))return;panel();
  if(detailOpen()==="food"&&f.v!=="cook")go(true);});
var lastDay=RCP.day(0).k;
setInterval(function(){var d=RCP.day(0).k;if(d===lastDay)return;lastDay=d;panel();
  if(!HUB.on||!clockOk()||HUB.dev!=="wall")return;var old=RCP.day(-21).k,o={};HUB.all("dinner:").forEach(function(r){if(r.id<old)o[r.k]=null;});HUB.put(o);},60000);
panel();
/* the search button only makes sense inside the wall's own app, which knows how to open a browser */
if(/HolidayHouse\/1\.([4-9]|\d\d)/.test(navigator.userAgent))document.documentElement.className+=" canfind";
})();
