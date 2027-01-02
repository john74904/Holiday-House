/* Messages take over the wall: an alert, the sender's ring of light, then the words typed out live.
   Cooking and night time are left alone: the message waits in its banner as before. ES5 for the wall's old browser. */
(function(){
var css=document.createElement("style");css.textContent='#ci{position:fixed;left:0;top:0;right:0;bottom:0;z-index:90;display:none;flex-direction:column;align-items:center;justify-content:center;background:#0b0418;color:#fff;opacity:0;transition:opacity .25s;overflow:hidden;}'+
'#ci.on{display:flex;} #ci.in{opacity:1;}'+
'#ci .glow{position:absolute;left:50%;top:50%;width:1900px;height:1900px;margin:-950px 0 0 -950px;background:radial-gradient(circle closest-side,rgba(255,45,149,.55),rgba(122,44,255,.38) 38%,rgba(20,90,255,.16) 66%,transparent);animation:ciG 2.2s ease-in-out infinite alternate;} @keyframes ciG{from{transform:scale(.72);}to{transform:scale(1.05);}}'+
'#ci .tun{position:absolute;left:50%;top:50%;width:900px;height:900px;margin:-450px 0 0 -450px;border-radius:50%;border:26px solid #ff2d95;opacity:0;animation:ciT 2s linear infinite;} #ci .tun.n1{border-color:#8a3dff;animation-delay:.4s;} #ci .tun.n2{border-color:#21c8ff;animation-delay:.8s;} #ci .tun.n3{border-color:#ff8a1f;animation-delay:1.2s;} #ci .tun.n4{border-color:#ffe14a;animation-delay:1.6s;}'+
'@keyframes ciT{0%{transform:scale(.02);opacity:0;}12%{opacity:.95;}80%{opacity:.8;}100%{transform:scale(1.9);opacity:0;}}'+
'#ci .al1{position:absolute;left:-40px;right:-40px;top:50%;margin-top:-130px;height:260px;text-align:center;font-size:214px;line-height:260px;font-weight:900;letter-spacing:-.035em;white-space:nowrap;transform:rotate(-7deg);} #ci .al1 span{display:block;animation:ciA .72s cubic-bezier(.15,1.3,.4,1) 3 both;text-shadow:7px 7px 0 #ff2d95,14px 14px 0 #7a2cff;} @keyframes ciA{0%{transform:scale(2.6);opacity:0;}26%{transform:scale(1);opacity:1;}34%{transform:scale(1.05);}42%,88%{transform:scale(1);opacity:1;}100%{transform:scale(.9);opacity:0;}}'+
'#ci .fl{position:absolute;left:0;top:0;right:0;bottom:0;background:#fff;opacity:0;animation:ciF .72s linear 3;} @keyframes ciF{0%,16%{opacity:0;}20%{opacity:.34;}46%,100%{opacity:0;}}'+
'#ci .ray{position:absolute;left:50%;top:50%;width:2000px;height:2000px;margin:-1000px 0 0 -1000px;opacity:.3;animation:ciS 14s linear infinite;} #ci.msg .ray{opacity:.1;} #ci.msg .fl{display:none;}'+
'@keyframes ciS{to{transform:rotate(360deg);}} @keyframes ciU{from{transform:translateY(50px);opacity:0;}to{transform:none;opacity:1;}} @keyframes ciB{from{opacity:.2;}to{opacity:1;}}'+
'#ci .room{position:relative;display:none;flex-direction:column;width:100%;max-width:820px;height:100%;padding:26px 30px 24px;} #ci.msg .al1,#ci.msg .tun{display:none;} #ci.msg .room{display:flex;animation:ciU .35s ease-out;}'+
'#ci .hd{flex:none;display:flex;align-items:center;justify-content:center;padding-bottom:18px;} #ci .who{width:150px;margin:0 20px;text-align:center;font-size:24px;font-weight:700;opacity:.6;transition:opacity .3s,transform .3s;transform:scale(.84);} #ci .who.on{opacity:1;transform:scale(1);}'+
'#ci .pr{position:relative;width:128px;height:128px;margin:0 auto 8px;} #ci .pr i{position:absolute;left:0;top:0;right:0;bottom:0;border-radius:50%;background:linear-gradient(135deg,#ffe14a,#ff8a1f 22%,#ff2d95 48%,#8a3dff 74%,#21c8ff);} #ci .who.on .pr i{animation:ciS 2.6s linear infinite;} #ci .pr b{position:absolute;left:8px;top:8px;right:8px;bottom:8px;border-radius:50%;border:4px solid #0b0418;background-size:cover;background-position:center;font-size:52px;line-height:104px;}'+
'#ci .who{width:280px;margin:0 6px;} #ci .who *{pointer-events:none;} #ci .who small{display:block;height:26px;font-size:18px;line-height:26px;font-weight:500;color:#ffe14a;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;} #ci .pf{display:none;flex:1 1 0;min-height:0;overflow-y:auto;flex-direction:column;align-items:center;justify-content:center;text-align:center;} #ci .room.prof .pf{display:flex;animation:ciU .35s ease-out;} #ci .room.prof .th,#ci .room.prof .rep,#ci .room.prof .hd{display:none;} #ci .pf .pr{flex:none;width:340px;height:340px;} #ci .pf .pr i{animation:ciS 5s linear infinite;} #ci .pf .pr b{left:16px;top:16px;right:16px;bottom:16px;font-size:130px;line-height:300px;} #ci .pf h2{font-size:84px;line-height:100px;margin:16px 0 4px;} #ci .pf p{font-size:36px;line-height:46px;font-weight:600;color:#ffe14a;margin:0;max-width:640px;word-wrap:break-word;} #ci .pf .no1{color:#d9c8f5;font-weight:400;font-size:26px;} #ci .fx{display:flex;margin:44px 0 40px;} #ci .fx div{width:170px;font-size:21px;color:#d9c8f5;} #ci .fx b{display:block;font-size:58px;line-height:66px;color:#fff;} #ci .pf button{height:66px;padding:0 34px;border:0;border-radius:33px;background:linear-gradient(100deg,#ff2d95,#8a3dff);color:#fff;font-size:24px;font-weight:700;font-family:inherit;}'+
'#ci .x{position:absolute;right:22px;top:22px;height:54px;padding:0 24px;border:0;border-radius:27px;background:rgba(160,90,255,.34);color:#fff;font-size:20px;font-weight:600;font-family:inherit;z-index:2;}'+
'#ci .th{flex:1 1 0;min-height:0;overflow-y:auto;-webkit-overflow-scrolling:touch;padding:6px 2px 10px;} #ci .th::-webkit-scrollbar{display:none;} #ci .pad{height:0;} #ci .dy{text-align:center;font-size:18px;color:#d9c8f5;margin:14px 0 6px;}'+
'#ci .mr{display:flex;align-items:flex-end;margin-top:20px;} #ci .mr.r{flex-direction:row-reverse;} #ci .mr.new{animation:ciU .4s cubic-bezier(.3,1.4,.5,1);} #ci .mr>b{flex:none;width:66px;height:66px;border-radius:50%;border:4px solid #ff2d95;background-size:cover;background-position:center;font-size:26px;line-height:58px;text-align:center;} #ci .mr.r>b{border-color:#21c8ff;}'+
'#ci .mb{max-width:74%;margin:0 16px;} #ci .mb small{display:block;font-size:17px;color:#d9c8f5;margin:0 8px 6px;} #ci .mr.r small{text-align:right;} #ci .bb{padding:17px 24px;border-radius:30px 30px 30px 8px;background:linear-gradient(100deg,#b3196a,#6a22d6);font-size:29px;line-height:38px;font-weight:600;word-wrap:break-word;overflow-wrap:break-word;} #ci .mr.r .bb{border-radius:30px 30px 8px 30px;background:linear-gradient(100deg,#5a22c9,#1565b8);} #ci .bb em{font-style:normal;color:#ffe14a;} #ci .ref{margin:0 0 10px;padding:12px 18px;border-radius:18px;background:rgba(0,0,0,.26);font-size:26px;line-height:34px;} #ci .ref small{margin:0;color:#ffe14a;text-align:left!important;font-size:18px;} #ci .mr.new .ref{font-size:32px;line-height:40px;} #ci .pf b.ck{font-size:120px;line-height:230px;} #ci .pf b.ck span{display:block;font-size:34px;line-height:40px;margin-top:-50px;} #ci .pf button{margin-top:34px;} #ci .pf .ht1{font-size:64px;line-height:76px;max-width:700px;word-wrap:break-word;}'+
'#ci .mr.new .bb{font-size:40px;line-height:50px;} #ci .mr.new .bb.mid{font-size:31px;line-height:40px;} #ci .bb.em{background:none!important;font-size:64px;line-height:74px;padding:0 6px;} #ci .bb.ty:after{content:"";display:inline-block;width:5px;height:34px;margin-left:5px;background:#fff;vertical-align:-5px;animation:ciB .4s infinite alternate;} #ci .no{text-align:center;color:#d9c8f5;font-size:24px;line-height:34px;padding:120px 60px 0;}'+
'#ci .rep{flex:none;padding-top:14px;transition:opacity .3s;} #ci .rep.wait{opacity:.25;pointer-events:none;} #ci .as{display:flex;align-items:center;font-size:20px;margin:0 4px 10px;} #ci .as button{width:58px;height:58px;margin-left:12px;padding:0;border-radius:29px;border:4px solid transparent;background-size:cover;background-position:center;color:#fff;font-size:22px;line-height:50px;font-weight:600;font-family:inherit;text-align:center;opacity:.45;} #ci .as button.on{border-color:#ffe14a;opacity:1;}'+
'#ci .qk{display:flex;margin:0 -4px;overflow:hidden;} #ci .qk button{flex:0 1 auto;height:58px;margin:4px;padding:0 20px;border:0;border-radius:29px;background:rgba(160,90,255,.34);color:#fff;font-size:21px;font-weight:600;font-family:inherit;white-space:nowrap;}'+
'#ci .wr{display:flex;margin-top:10px;} #ci .wr input{flex:1 1 auto;min-width:0;height:68px;padding:0 26px;border:0;border-radius:34px;background:rgba(160,90,255,.34);color:#fff;font-size:24px;font-family:inherit;} #ci .wr input::-webkit-input-placeholder{color:#d9c8f5;} #ci .wr button{flex:none;height:68px;margin-left:10px;padding:0 32px;border:0;border-radius:34px;background:linear-gradient(100deg,#ff2d95,#8a3dff);color:#fff;font-size:24px;font-weight:700;font-family:inherit;}'+
'#chatBtn{position:absolute;left:12px;top:12px;height:44px;padding:0 18px 0 6px;z-index:5;display:flex;align-items:center;border:1px solid var(--line);border-radius:22px;background:var(--card);color:var(--ink);font-size:16px;font-weight:600;font-family:inherit;} #chatBtn b{width:32px;height:32px;margin-right:-8px;border-radius:50%;border:2px solid var(--card);background-size:cover;background-position:center;color:#fff;font-size:14px;line-height:28px;text-align:center;} #chatBtn span{margin-left:18px;}';
document.head.appendChild(css);
var el=document.createElement("div");el.id="ci";el.setAttribute("role","dialog");el.setAttribute("aria-label","New message");document.body.appendChild(el);
var COL={J:["#4f7a45","#a9d08f"],Q:["#3566b0","#9cc4ff"]},cur=null,as="",ac=null,timers=[],began=rd(),queue=[];
function rd(){try{return +localStorage.getItem("wallCircle")||0;}catch(e){return 0;}}
function keep(t){began=t;try{localStorage.setItem("wallCircle",String(t));}catch(e){}}
function now(){return Date.now()+(HUB.info().off||0);}
function later(f,ms){timers.push(setTimeout(f,ms));}
function halt(){timers.forEach(clearTimeout);timers=[];}
function tone(f,at,len,v){try{var o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime+at;o.type="triangle";o.frequency.value=f;o.connect(g);g.connect(ac.destination);g.gain.setValueAtTime(0.0001,t);g.gain.linearRampToValueAtTime(v,t+0.02);g.gain.linearRampToValueAtTime(0.0001,t+len);o.start(t);o.stop(t+len+0.05);}catch(e){}}
function chime(){try{ac=ac||new (window.AudioContext||window.webkitAudioContext)();if(ac.resume)ac.resume();}catch(e){return;}[0,0.72,1.44].forEach(function(s){tone(659,s,0.16,0.3);tone(988,s+0.09,0.3,0.3);tone(165,s,0.4,0.35);});[523,659,784,1047,1319].forEach(function(f,i){tone(f,2.16+i*0.08,0.45,0.25);});}
function whoosh(){if(ac)[392,523,659,1047,1319].forEach(function(f,i){tone(f,i*0.07,0.35,0.22);});}
function night(){var h=new Date().getHours(),d=CONFIG.dim;return d.from>d.to?(h>=d.from||h<d.to):(h>=d.from&&h<d.to);}
/* each of us can pick a photo on our phone; until then, an initial */
window.faceOf=function(p){var f=HUB.get("face:"+p);return typeof f==="string"&&/^data:image\/jpeg;base64,[A-Za-z0-9+\/=]+$/.test(f)?f:"";};
function face(tag,p,at){var f=faceOf(p);return '<'+tag+' '+at+' aria-label="'+p+'" style="background-color:'+COL[p][0]+(f?";background-image:url("+f+")":"")+'">'+(f?"":p)+'</'+tag+'>';}
function rich(s){return esc(s).replace(/(^|\s)(#[^\s#&]+)/g,"$1<em>$2</em>");}
/* a message can be about something in the app: that shows above the words */
var ABOUT={groc:"Groceries",todo:"To do",chore:"To do",cal:"Calendar",food:"Dinner"};
function about(v){var s=v.s;if(!s||!ABOUT.hasOwnProperty(s.k)||typeof s.t!=="string"||!s.t)return null;var h=s.t+": ",t=""+v.t;return {h:'<div class="ref"><small>'+ABOUT[s.k]+'</small>'+(s.t===ABOUT[s.k]?"":esc(s.t.slice(0,120)))+'</div>',t:t.indexOf(h)===0?t.slice(h.length):t};}
function full(v){var s=about(v);return s?s.h+rich(s.t):rich(v.t);}
function open(r){
  halt();cur=r;as=r.v.f==="Q"?"J":"Q";
  build();el.className="on";void el.offsetWidth;el.className="on in";chime();later(function(){room(r);},2160);}
var RAY="M0,0L992,-121L992,121ZM0,0L920,390L798,601ZM0,0L601,798L390,920ZM0,0L121,992L-121,992ZM0,0L-390,920L-601,798ZM0,0L-798,601L-920,390ZM0,0L-992,121L-992,-121ZM0,0L-920,-390L-798,-601ZM0,0L-601,-798L-390,-920ZM0,0L-121,-992L121,-992ZM0,0L390,-920L601,-798ZM0,0L798,-601L920,-390Z",up=false;
function build(){
  el.className="";el.innerHTML='<div class="glow"></div><svg class="ray" viewBox="-1000 -1000 2000 2000"><path fill="#ff8a1f" d="'+RAY+'"/></svg><i class="tun"></i><i class="tun n1"></i><i class="tun n2"></i><i class="tun n3"></i><i class="tun n4"></i><div class="fl"></div><div class="al1"><span>ALERT!</span></div>'+
    '<div class="room"><button class="x" data-cix="1">Close</button><div class="hd">'+["J","Q"].map(function(p){return '<div class="who" data-who1="'+p+'"><div class="pr"><i></i>'+face("b",p,"")+'</div>'+p+'<small>'+esc(stat(p))+'</small></div>';}).join("")+'</div><div class="th"></div><div class="pf"></div>'+
    '<div class="rep"><div class="as">Writing as'+face("button","J",'data-cia="J"')+face("button","Q",'data-cia="Q"')+'</div><div class="qk">'+["\u2764\ufe0f","\ud83d\udc4d","\ud83d\ude02","On it","Be right there","Call me"].map(function(x){return '<button data-ciq="'+x+'">'+x+'</button>';}).join("")+'</div><div class="wr"><input id="ciI" type="text" maxlength="240" placeholder="Write a message"><button data-cis="1">Send</button></div></div></div>';mark();}
/* what someone is up to, set on their phone */
function stat(p){var s=HUB.get("stat:"+p);return s&&typeof s.t==="string"?s.t:"";}
function profile(p){var c=function(k){return HUB.all("visit:"+p+"|"+k+"|").length;},s=stat(p),r=el.querySelector(".room");
  el.querySelector(".pf").innerHTML='<div class="pr"><i></i>'+face("b",p,"")+'</div><h2>'+p+'</h2>'+(s?'<p>'+rich(s)+'</p>':'<p class="no1">No status yet. Set one on your phone, under Messages.</p>')+'<div class="fx"><div><b>'+c("states")+'</b>states</div><div><b>'+c("countries")+'</b>countries</div><div><b>'+c("parks")+'</b>national parks</div></div><button data-ciback="1">Back to messages</button>';
  r.className="room prof";}
function chatAgain(){var r=el.querySelector(".room");if(r&&/prof/.test(r.className)){r.className="room";return true;}return false;}
function mark(){[].forEach.call(el.querySelectorAll("[data-cia]"),function(b){b.className=b.getAttribute("data-cia")===as?"on":"";});}
function lit(p){[].forEach.call(el.querySelectorAll("[data-who1]"),function(b){b.className="who"+(b.getAttribute("data-who1")===p?" on":"");});}
/* the conversation so far; a note from an older phone page may not be in it yet */
function talk(r){var l=HUB.all("chat:").filter(function(x){return x.v&&x.v.t;});if(r&&!l.some(function(x){return x.id===r.k.slice(5);}))l.push({id:r.k.slice(5),v:r.v});return l.sort(function(a,b){return a.v.at-b.v.at;}).slice(-40);}
function hhmm(d){var h=d.getHours();return (h%12||12)+":"+pad2(d.getMinutes())+(h<12?" am":" pm");}
var EM=/^(\ud83d[\udc00-\udfff]|\u2764\ufe0f?){1,3}$/;
function thread(r,fresh){
  var l=talk(r),day="",t=el.querySelector(".th"),td=new Date().toDateString(),yd=new Date(Date.now()-86400000).toDateString();
  t.innerHTML=l.length?'<div class="pad"></div>'+l.map(function(x){var d=new Date(x.v.at),k=d.toDateString(),p=x.v.f==="Q"?"Q":"J",n=x.id===fresh,s=k===day?"":'<div class="dy">'+(k===td?"Today":k===yd?"Yesterday":DOW[d.getDay()]+", "+MON[d.getMonth()]+" "+d.getDate())+'</div>';day=k;
    return s+'<div class="mr'+(p==="Q"?" r":"")+(n?" new":"")+'">'+face("b",p,"")+'<div class="mb"><small>'+p+", "+hhmm(d)+'</small><div class="bb'+(EM.test(x.v.t)?" em":"")+(n&&x.v.t.length>90?" mid":"")+'">'+(n&&r?"":full(x.v))+'</div></div></div>';}).join(""):'<div class="no">Nothing here yet.<br>Write something below, or send a message from your phone.</div>';
  /* a short conversation sits at the bottom, by the box */
  var pd=t.querySelector(".pad");if(pd)pd.style.height=Math.max(0,t.clientHeight-t.scrollHeight)+"px";if(pd&&t.scrollHeight<=t.clientHeight){var last=t.lastChild;pd.style.height=Math.max(0,t.clientHeight-(last.offsetTop+last.offsetHeight-t.offsetTop)-12)+"px";}
  t.scrollTop=t.scrollHeight;return t;}
/* something on the calendar is about to start */
function headsUp(r){up=true;el.className="on in msg";var R=el.querySelector(".room"),m=Math.max(0,Math.round((r.when-new Date())/60000));
  el.querySelector(".pf").innerHTML='<div class="pr"><i></i><b class="ck">'+m+'<span>min</span></b></div><h2 class="ht1">'+esc(r.title)+'</h2><p>Starts at '+hhmm(r.when)+'</p><button data-cix="1">Got it</button>';R.className="room prof";tone(880,0,0.25,0.15);halt();later(function(){shut(false);},180000);}
function room(r){
  if(r&&r.loc){headsUp(r);return;}
  up=true;el.className="on in msg";
  if(!r){thread(null,null);lit(as);idle();return;}
  var p=r.v.f==="Q"?"Q":"J",t=thread(r,r.k.slice(5)),rep=el.querySelector(".rep"),b=el.querySelector(".mr.new .bb"),pd=t.querySelector(".pad"),ab=about(r.v),say=ab?ab.t:r.v.t,pre=ab?ab.h:"",s=Array.from?Array.from(say):say.split(""),i=0,step=Math.max(18,Math.min(60,4200/s.length));
  lit(p);rep.className="rep wait";b.className+=" ty";
  /* hold the space the finished message will need, so nothing jumps while it types */
  b.innerHTML=pre+rich(say);var hh=b.offsetHeight,ww=b.offsetWidth,ov=t.scrollHeight-t.clientHeight;if(ov>0&&pd)pd.style.height=Math.max(0,pd.offsetHeight-ov)+"px";b.style.minHeight=hh+"px";b.style.minWidth=Math.min(ww+10,t.clientWidth*0.72)+"px";b.innerHTML=pre;t.scrollTop=t.scrollHeight;
  (function step1(){if(cur!==r)return;i++;b.innerHTML=pre+rich(s.slice(0,i).join(""));if(i<s.length){later(step1,step);return;}b.className=b.className.replace(" ty","");b.style.minWidth="";tone(880,0,0.25,0.15);rep.className="rep";idle();})();}
function idle(){halt();later(function(){var i=$("ciI");if(i&&i.value){idle();return;}shut(false);},60000);}
function seen(){var k=cur&&cur.k,o={};cur=null;if(k&&HUB.get(k)!==undefined){o[k]=null;HUB.put(o);}}
function shut(ok){
  halt();if(ok)seen();cur=null;up=false;el.className="on";if(document.activeElement&&el.contains(document.activeElement))document.activeElement.blur();
  setTimeout(function(){if(!up&&!cur)el.className="";},360);setTimeout(next,700);}
function reply(t){t=(""+t).replace(/^\s+|\s+$/g,"");if(!t||!up)return;var id=HUB.id(),o={},m={t:t,f:as,at:now()};
  o["chat:"+id]=m;o["note:"+id]={t:t,f:as,at:m.at,u:m.at+3600000,w:1};keep(Math.max(began,m.at));HUB.put(o);seen();$("ciI").value="";wake();whoosh();thread(null,id);lit(as);idle();}
/* open it any time from the button on the photo */
function wake(){try{ac=ac||new (window.AudioContext||window.webkitAudioContext)();if(ac.resume)ac.resume();}catch(e){}}
window.openChat=function(){if(cur||up)return;halt();var l=talk();as=l.length&&l[l.length-1].v.f==="J"?"Q":"J";build();el.className="on";void el.offsetWidth;room(null);};
var btn=document.createElement("button");btn.id="chatBtn";btn.style.display="none";$("palBtn").parentNode.appendChild(btn);
btn.addEventListener("click",function(e){e.stopPropagation();openChat();});
var bf="";function button(){var f=HUB.on?face("b","J","")+face("b","Q","")+'<span>Messages</span>':"";if(f===bf)return;bf=f;btn.innerHTML=f;btn.style.display=f?"flex":"none";}
function next(){if(cur||!queue.length)return;var r=queue.shift();if(!r.loc&&HUB.get(r.k)===undefined){next();return;}if(r.loc&&(up||r.when<new Date())){next();return;}
  /* already in the room: it just types itself in */
  if(up){chatAgain();halt();cur=r;as=r.v.f==="J"?"Q":"J";mark();wake();whoosh();room(r);}else open(r);}
function look(){
  if(!HUB.on||HUB.dev!=="wall")return;var n=now(),l=HUB.all("note:").filter(function(r){return r.v&&r.v.t&&!r.v.w&&r.v.at>began&&(!r.v.u||r.v.u>n);}).sort(function(a,b){return a.v.at-b.v.at;});
  if(!l.length)return;keep(l[l.length-1].v.at);
  /* only fresh ones, and only when it won't get in the way */
  if(!clockOk()||night()||(window.wallBusy&&wallBusy()))return;
  l=l.filter(function(r){return n-r.v.at<15*60000&&!r.v.q;});queue=queue.concat(l);next();}
/* an alert a little before each timed event today, once each */
function soon(){var mins=window.hubSetting?hubSetting("headsUp"):0,t=new Date(),d=t.getFullYear()+"-"+pad2(t.getMonth()+1)+"-"+pad2(t.getDate()),done;
  if(!mins||!HUB.on||HUB.dev!=="wall"||cur||up||!clockOk()||night()||(window.wallBusy&&wallBusy()))return;
  try{done=JSON.parse(localStorage.getItem("wallHeads")||"{}");}catch(e){done={};}if(done.d!==d)done={d:d,k:[]};
  var l=(EVENTS||[]).filter(function(e){return e.date===d&&/^\d\d:\d\d/.test(e.time||"");}).map(function(e){return {k:"ev:"+e.time+e.title,loc:1,title:""+e.title,when:new Date(t.getFullYear(),t.getMonth(),t.getDate(),+e.time.slice(0,2),+e.time.slice(3,5)),v:{f:"J",t:""}};})
    .filter(function(r){var m=(r.when-t)/60000;return m>0&&m<=mins&&done.k.indexOf(r.k)<0;});
  if(!l.length)return;done.k.push(l[0].k);try{localStorage.setItem("wallHeads",JSON.stringify(done));}catch(e){}queue.push(l[0]);next();}
setInterval(soon,20000);
el.addEventListener("click",function(e){var b=e.target,a=function(n){return b.getAttribute&&b.getAttribute(n);},x;e.stopPropagation();
  if((x=a("data-who1"))){if(!el.querySelector(".ty")){profile(x);idle();}}else if(a("data-ciback")){chatAgain();var tt=el.querySelector(".th");tt.scrollTop=tt.scrollHeight;idle();}else if((x=a("data-cia"))){as=x;mark();idle();}else if((x=a("data-ciq")))reply(x);else if(a("data-cis"))reply($("ciI").value);else if(a("data-cix"))shut(true);else if(up&&!el.querySelector(".ty"))idle();});
el.addEventListener("keydown",function(e){if(e.target.id==="ciI"&&e.keyCode===13)reply(e.target.value);});
window.circleTest=function(r){queue=[];open(r);};
HUB.onchange(function(k){button();look();if(up&&!cur&&k.some(function(x){return /^(chat|face):/.test(x);}))thread(null,null);if(up)[].forEach.call(el.querySelectorAll("[data-who1]"),function(b){b.querySelector("small").textContent=stat(b.getAttribute("data-who1"));});});button();look();
})();
