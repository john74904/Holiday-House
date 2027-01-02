/* How long each walk from home takes, worked out on this screen from the city's street corners.
   The address and the stops come from the private notebook; nothing is sent anywhere. */
window.WALK=(function(){
  var got=null,sig="",loading=false,KEY=document.getElementById("pm")?"wallWalkAuto":"phoneWalkAuto";
  function nm(){return KEY.charAt(0)==="p"&&window.hubName?hubName(KEY):KEY;}
  function load(ok,no){if(window.CORNERS){ok();return;}var e=document.createElement("script");e.src="corners.js?v=1";e.onload=ok;e.onerror=function(){e.parentNode.removeChild(e);if(no)no();};document.body.appendChild(e);}
  function street(t){t=String(t).replace(/[^A-Za-z0-9' -]/g," ").replace(/^\s+|\s+$/g,"").replace(/\s+/g," ").toLowerCase();
    var S=CORNERS.s,k;for(var n=0;n<2;n++){for(k in S)if(k.toLowerCase()===t)return S[k];t=t.replace(/^(north|south|east|west|n|s|e|w) /,"").replace(/ (st|street|ave|av|avenue|rd|road|blvd|boulevard|dr|drive|pl|place|ct|court|pkwy|parkway|ter|terrace|ln|lane|way|sq|square)$/,"");}return null;}
  function segs(s){var o=[],a,i,j,r;for(a in s)for(i=0;i<s[a].length;i++){r=s[a][i];for(j=3;j<r.length;j+=3)o.push([r[j-2],r[j-1],r[j+1],r[j+2]]);}return o;}
  function near(p,s){var dx=s[2]-s[0],dy=s[3]-s[1],l=dx*dx+dy*dy,t=l?Math.max(0,Math.min(1,((p[0]-s[0])*dx+(p[1]-s[1])*dy)/l)):0;return [s[0]+dx*t,s[1]+dy*t];}
  function hyp(a,b){return Math.sqrt((a[0]-b[0])*(a[0]-b[0])+(a[1]-b[1])*(a[1]-b[1]));}
  /* where two streets meet: a true crossing if there is one, else the closest they come (within a block or so) */
  function corner(a,b,from){var A=segs(a),B=segs(b),best=null,bd=1e9;
    A.forEach(function(s){B.forEach(function(q){var rx=s[2]-s[0],ry=s[3]-s[1],qx=q[2]-q[0],qy=q[3]-q[1],c=rx*qy-ry*qx,p,d,i;
      if(c){var t=((q[0]-s[0])*qy-(q[1]-s[1])*qx)/c,u=((q[0]-s[0])*ry-(q[1]-s[1])*rx)/c;if(t>=0&&t<=1&&u>=0&&u<=1){p=[s[0]+rx*t,s[1]+ry*t];d=hyp(p,from)/1e5;if(d<bd){bd=d;best=p;}return;}}
      [[s[0],s[1],q],[s[2],s[3],q],[q[0],q[1],s],[q[2],q[3],s]].forEach(function(e){p=near(e,e[2]);d=hyp(p,e);if(d<14){d+=hyp(p,from)/1e5+1;if(d<bd){bd=d;best=p;}}});});});
    return best;}
  function dist(a,b){return (Math.abs(a[0]-b[0])+Math.abs(a[1]-b[1]))*11.13;}
  /* city blocks run north-south and east-west, so that's how the steps are counted: 80 metres a minute */
  function leg(h,p){var m=dist(h,p);return {m:Math.max(1,Math.round(m/80)),mi:Math.round(m/160.9)/10};}
  function work(){var q=CONFIG.home,h=[(q[1]+87.72)*7440,(41.99-q[0])*10000],o={};
    CONFIG.transit.trains.forEach(function(t){var b=null;CORNERS.t.forEach(function(s){var d=dist(h,[s[1],s[2]]);if(s[0].toLowerCase()===t.name.toLowerCase()&&(!b||d<b.d))b={d:d,p:[s[1],s[2]]};});if(b)o["t"+t.name]=leg(h,b.p);});
    CONFIG.transit.buses.forEach(function(b){var w=b.label.split(/\s*(?:&|\/|\band\b)\s*/i),s=w.length>1&&street(w[0]),t=s&&street(w[1]),p=t&&corner(s,t,h);if(p)o["b"+b.stpid]=leg(h,p);});
    return o;}
  function mark(){var s=JSON.stringify([1,CONFIG.home,CONFIG.transit.trains,CONFIG.transit.buses]),a=7;for(var i=0;i<s.length;i++)a=(a*33+s.charCodeAt(i))%4294967291;return a.toString(36);}
  function done(){if(window.renderTransit)renderTransit();if(window.detailOpen&&detailOpen()==="transit"&&window.redrawDetail)redrawDetail();}
  function get(){if(!CONFIG.home)return {};var s=mark();if(got&&sig===s)return got;
    try{var c=JSON.parse(localStorage.getItem(nm())||"null");if(c&&c.s===s){sig=s;got=c.w;return got;}}catch(e){}
    if(!loading){loading=true;load(function(){loading=false;try{got=work();sig=mark();localStorage.setItem(nm(),JSON.stringify({s:sig,w:got}));}catch(e){got=got||{};sig=mark();}done();},function(){setTimeout(function(){loading=false;},60000);});}
    return {};}
  /* minutes by stop: worked out when we know where home is, else whatever was set by hand before */
  function all(old){var o={},k,g=get();for(k in old)o[k]=+old[k]||0;for(k in g)o[k]=g[k].m;return o;}
  function say(k,old){var g=get()[k];return g?g.m+" min walk, "+(g.mi<0.1?"under 0.1":g.mi.toFixed(1))+" mi":+old?old+" min walk":CONFIG.home?"":"Add your home for walking times";}
  /* a typed street address to a spot, on this device */
  function find(text,ok){var m=/^\s*(\d{1,5})\s+(?:([NSEW])(?:orth|outh|ast|est)?\.?\s+)?([^,#]+)/i.exec(text);if(!m){ok(null);return;}
    load(function(){var s=street(m[3].replace(/\s+(apt|unit|fl|floor)\b.*$/i,""));if(!s){ok(null);return;}var n=+m[1],d=(m[2]||"").toUpperCase(),b=null;
      for(var a in s){if(d&&a.indexOf(d)<0)continue;(d?[d==="S"||d==="E"?-n:n]:[n,-n]).forEach(function(v,z){s[a].forEach(function(r){for(var j=3;j<r.length;j+=3){var lo=r[j-3],hi=r[j],c=Math.max(lo,Math.min(hi,v)),off=Math.abs(c-v)+z*.5;if(off<100&&(!b||off<b.o)){var t=hi===lo?0:(c-lo)/(hi-lo);b={o:off,p:[r[j-2]+(r[j+1]-r[j-2])*t,r[j-1]+(r[j+2]-r[j-1])*t]};}}});});}
      ok(b?[Math.round((41.99-b.p[1]/10000)*1e5)/1e5,Math.round((b.p[0]/7440-87.72)*1e5)/1e5]:null);},function(){ok(undefined);});}
  return {all:all,say:say,find:find,get:get};
})();
