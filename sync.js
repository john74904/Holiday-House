/* ?trial=name points this page at a free test copy of the server, and only ever at our own site */
var HUB_TRIAL=(/[?&]trial=([a-z0-9-]{1,40})(&|$)/.exec(location.search)||[])[1]||"",HUB_SITE="https://"+(HUB_TRIAL?HUB_TRIAL+"--":"")+"holiday-house-api.netlify.app";
/* a test copy keeps its own key and notebook, so trying it never disturbs the real ones */
function hubName(k){return HUB_TRIAL?k+"@"+HUB_TRIAL:k;}
/* Shared notebook between the wall and our phones. Every device keeps its own full copy and works
   offline; changes wait here until the server has them. Needs the passcode, like the photos. */
var HUB=(function(){
  var API=HUB_SITE+"/api/store",subs=[],busy=false,again=false,timer=null,fails=0;
  function load(k,d){try{var v=JSON.parse(localStorage.getItem(hubName(k)));return v===null||v===undefined?d:v;}catch(e){return d;}}
  function save(k,v){try{localStorage.setItem(hubName(k),JSON.stringify(v));}catch(e){}}
  var items=load("hubItems",{}),out=load("hubOut",{}),rev=load("hubRev",0),info=load("hubInfo",{}),
    H={on:!!load("hubOn",false),state:"off",dev:"phone",ver:"",every:function(){return 90000;},extra:null,info:function(){return info;}};
  function keyNow(){try{return localStorage.getItem(hubName("wallKey"))||"";}catch(e){return "";}}
  /* after the passcode has been typed once, swap it for a key of this device's own, which can be cut off */
  var swapAt=0;
  function swap(used){if(Date.now()-swapAt<10*60000)return;swapAt=Date.now();
    H.ask({pair:{kind:H.dev==="phone"?"phone":"wall",name:H.name?H.name():H.dev==="wall"?"Wall":"Browser"}},function(s,d){if(s!==200||!d||!/^hh1_/.test(d.token||"")||keyNow()!==used)return;
      try{localStorage.setItem(hubName("wallKey"),d.token);}catch(e){return;}tell([]);});}
  function tell(keys){subs.forEach(function(f){try{f(keys);}catch(e){if(window.console)console.log("hub",e);}});}
  function hold(){save("hubItems",items);save("hubOut",out);save("hubRev",rev);}
  H.get=function(k){return items[k];};
  H.all=function(p){var r=[],k;for(k in items)if(k.indexOf(p)===0)r.push({k:k,id:k.slice(p.length),v:items[k]});return r;};
  /* put({key:value}); null removes */
  H.put=function(o){var k,ch=[];for(k in o){var s=JSON.stringify(o[k]);if((items[k]===undefined?"null":JSON.stringify(items[k]))===s)continue;
      if(o[k]===null)delete items[k];else items[k]=JSON.parse(s);out[k]=o[k];ch.push(k);}
    if(ch.length){hold();tell(ch);soon(250);}return ch.length;};
  H.onchange=function(f){subs.push(f);};
  H.id=function(){return (Date.now()%1e9).toString(36)+Math.random().toString(36).slice(2,6);};
  H.waiting=function(){var n=0,k;for(k in out)n++;return n;};
  function soon(ms){if(timer)clearTimeout(timer);timer=setTimeout(run,ms);}
  function set(s){if(H.state!==s){H.state=s;tell([]);}}
  function run(){
    if(timer){clearTimeout(timer);timer=null;}
    if(busy){again=true;return;}
    var key=keyNow();if(!key){set("locked");soon(30000);return;}
    busy=true;var sent={},n=0,more=false,k,used=key,body;
    for(k in out){if(n>=200){more=true;break;}sent[k]=out[k];n++;}
    body={key:key,dev:H.dev,since:rev,put:sent};if(H.extra)body=H.extra(body)||body;
    var late=setTimeout(function(){done(0,null);},20000),over=false;
    fetch(H.api||API,{method:"POST",headers:{"Content-Type":"text/plain"},body:JSON.stringify(body)})
      .then(function(r){return r.json().then(function(d){done(r.status,d);},function(){done(r.status,null);});},function(){done(0,null);});
    function done(status,d){
      if(over)return;over=true;clearTimeout(late);busy=false;
      if(status===200&&d&&d.rev!==undefined&&d.items){
        fails=0;var ch=[],k;
        for(k in sent)if(out[k]!==undefined&&JSON.stringify(out[k])===JSON.stringify(sent[k]))delete out[k];
        if(d.full){for(k in items)if(d.items[k]===undefined&&out[k]===undefined){delete items[k];ch.push(k);}}
        for(k in d.items){if(out[k]!==undefined)continue;var v=d.items[k];
          if((items[k]===undefined?"null":JSON.stringify(items[k]))===JSON.stringify(v))continue;
          if(v===null)delete items[k];else items[k]=v;ch.push(k);}
        rev=d.rev;info={rsvp:d.rsvp,wall:d.wall,backups:d.backups||info.backups,at:Date.now(),off:d.now-Date.now()};save("hubInfo",info);hold();
        var first=!H.on;H.on=true;save("hubOn",true);H.state="ok";if(first&&H.first)H.first();
        tell(ch);if(d.typed)swap(used);soon(more||again||H.waiting()?300:H.every());again=false;return;}
      again=false;
      if(status===401){if(used!==keyNow()){soon(100);return;}if(d&&d.gone){H.forget();H.state="locked";if(H.gone)H.gone();else tell([]);return;}H.why="";H.state="locked";tell([]);soon(10*60000);return;}
      if(status===503&&d&&d.error==="no passcode set"){H.why="unset";H.state="locked";tell([]);soon(5*60000);return;}
      if(status===404||status===405){set("off");soon(30*60000);return;}   /* the server part isn't there yet */
      fails++;set("offline");soon(Math.min(300000,5000*Math.pow(2,fails-1)));}
  }
  H.now=function(){soon(50);};
  H.start=function(){soon(600);window.addEventListener("online",H.now);};
  /* one-off question to the server (backups, restore) */
  H.ask=function(o,cb){var b={key:keyNow(),dev:H.dev,since:rev},k;for(k in o)b[k]=o[k];
    fetch(H.api||API,{method:"POST",headers:{"Content-Type":"text/plain"},body:JSON.stringify(b)}).then(function(r){return r.json().then(function(d){cb(r.status,d);});})["catch"](function(){cb(0,{});});};
  H.forget=function(){items={};out={};rev=0;info={};H.on=false;["hubItems","hubOut","hubRev","hubInfo","hubOn","wallKey","phonePush","phoneHero","phoneFeeds","phoneWalkAuto"].forEach(function(k){try{localStorage.removeItem(hubName(k));}catch(e){}});};
  return H;
})();
/* lists as the pages use them: arrays in the order they were added */
function hubList(p){return HUB.all(p).sort(function(a,b){return (a.v.o||0)-(b.v.o||0)||(a.k<b.k?-1:1);});}
