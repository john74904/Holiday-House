/* Recipe sums shared by the wall and the phone page: scaling amounts, finding timers, tidying shopping lines. */
var RCP=(function(){
  var V={"\u00bd":1/2,"\u2153":1/3,"\u2154":2/3,"\u00bc":1/4,"\u00be":3/4,"\u215b":1/8,"\u215c":3/8,"\u215d":5/8,"\u215e":7/8},G="\u00bd\u2153\u2154\u00bc\u00be\u215b\u215c\u215d\u215e",
    N="(\\d+\\s+\\d+\\s*[/\u2044]\\s*\\d+|\\d+\\s*[/\u2044]\\s*\\d+|\\d+\\s*["+G+"]|["+G+"]|\\d{1,3}(?:,\\d{3})+|\\d+(?:[.,]\\d+)?)",
    LEAD=new RegExp("^((?:about|approx\\.?|approximately|roughly|~)?\\s*)"+N+"(?:(\\s*(?:-|\u2013|\u2014|to|or)\\s*)"+N+")?([\\s\\S]*)$","i"),
    OF=new RegExp("^([^(]*?\\bof\\s+)"+N+"([\\s\\S]*)$","i"),
    MET=/^\s*-?\s*(g|gr|grams?|kg|kilograms?|ml|millilit(?:er|re)s?|cl|l|lit(?:er|re)s?)\b/i,UNIT="(\\s*-?\\s*(?:grams?|gr|g|kilograms?|kg|millilit(?:er|re)s?|ml|cl|ounces?|oz|pounds?|lbs?|cups?|tablespoons?|tbsp|teaspoons?|tsp)\\b)",
    BOX=/^\s*(?:[a-z]+\s+){0,2}(cans?|tins?|jars?|packages?|packets?|pkgs?|bags?|boxes|box|bottles?|blocks?|sticks?|cartons?|containers?|tubs?|pieces?|fillets?|filets?|steaks?|each)\b/i;
  function num(s){s=String(s);var m;
    if((m=/^(\d+)\s+(\d+)\s*[\/\u2044]\s*(\d+)$/.exec(s)))return +m[1]+m[2]/m[3];
    if((m=/^(\d+)\s*[\/\u2044]\s*(\d+)$/.exec(s)))return m[1]/m[2];
    m=s.charAt(s.length-1);if(V[m])return (parseInt(s,10)||0)+V[m];
    if(/^\d{1,3}(,\d{3})+$/.test(s))return +s.replace(/,/g,"");return +s.replace(",",".");}
  function show(x,metric){
    if(metric)return String(x>=10?Math.round(x):Math.round(x*10)/10);
    if(x>=20)return String(Math.round(x));
    var w=Math.floor(x+0.03),r=x-w,best="",d=0.035,k;if(Math.abs(r)<=0.03&&w)return String(w);
    for(k in V)if(Math.abs(r-V[k])<d){d=Math.abs(r-V[k]);best=k;}
    return best?(w||"")+best:String(Math.round(x*10)/10||Math.round(x*100)/100);}
  /* "(240g)" and "/ 240g" are the same amount again, so they scale too; "(14 oz) can" is a size, so it doesn't */
  function again(rest,f){return rest.replace(new RegExp("(\\((?:about |approx\\.? |~)?|^[a-z ]*/\\s*)"+N+UNIT+"([^()]*\\)?)","i"),function(all,a,n,u,z,at){
    var after=rest.slice(at+all.length);if(/-/.test(u)||BOX.test(after)||/each|per /i.test(z))return all;return a+show(num(n)*f,MET.test(u))+u+z;});}
  function scale(s,f){if(Math.abs(f-1)<0.001)return s;var m=LEAD.exec(s),met;
    if(m){if(/^\s*-\s*[a-z]/i.test(m[5])&&!MET.test(m[5]))return show(f)+" \u00d7 "+s;
      met=MET.test(m[5]);return m[1]+show(num(m[2])*f,met)+(m[4]?m[3]+show(num(m[4])*f,met):"")+again(m[5],f);}
    m=OF.exec(s);return m?m[1]+show(num(m[2])*f)+m[3]:s;}
  var T=new RegExp(N+"(?:\\s*(?:-|\u2013|\u2014|to)\\s*"+N+")?[\\s-]*(hours?|hrs?|minutes?|mins?|seconds?|secs?)\\b(?:\\s*(?:and\\s+|,\\s*)?"+N+"[\\s-]*(minutes?|mins?)\\b)?","gi");
  function timers(s){var o=[],m,seen={};T.lastIndex=0;
    while((m=T.exec(s))){var u=/^h/i.test(m[3])?3600:/^m/i.test(m[3])?60:1,a=num(m[1])*u,b=m[2]?num(m[2])*u:0;
      if(m[4]&&u!==3600){T.lastIndex=Math.max(m.index+1,m.index+m[0].lastIndexOf(m[4]));}else if(m[4])a+=num(m[4])*60;
      a=Math.round(a);if(a<5||a>86400||seen[a])continue;seen[a]=1;o.push({s:a,label:say(a)+(b>a?" (up to "+say(b)+")":"")});}
    return o.slice(0,4);}
  function say(s){if(s<60)return s+" sec";var h=Math.floor(s/3600),m=Math.round((s-h*3600)/60);return h?h+" hr"+(m?" "+m+" min":""):(s%60&&s<600?Math.floor(s/60)+" min "+s%60+" sec":m+" min");}
  /* "1 onion, finely chopped" -> "1 onion" */
  function shop(s){return s.replace(/,\s*(?:(?:finely|thinly|roughly|coarsely|freshly|lightly|very|well)\b.*|\w+ed\b.*|(?:cut|plus|at room|to taste|for|or more|or to|optional|such as|room)\b.*)$/i,"").replace(/\s*\((?:optional|see notes?|[^)]*note[^)]*)\)/ig,"").replace(/^\s+|\s+$/g,"").slice(0,200);}
  function pantry(s){return /^(?:[^a-z]*(?:a |an )?(?:pinch(?:es)?|dash(?:es)?|cups?|c\.|teaspoons?|tsp\.?|tablespoons?|tbsp\.?)?\s*(?:of\s+)?)?(?:(?:kosher|sea|table|fine|coarse|flaky|freshly|ground|cracked|black|white|cold|warm|hot|boiling|ice|more|to taste)[\s,]+)*(?:salt|pepper|water|ice)\b(?! (?:chestnut|melon|cress))/i.test(s);}
  function list(r,f){return (r.ing||[]).map(function(x){return /^# /.test(x)?x:scale(x,f);});}
  /* adds what isn't already waiting on the grocery list; returns how many went on */
  function buy(lines){var have={},put={},n=0,t=Date.now();hubList("groc:").forEach(function(r){if(!r.v.d)have[r.v.t.toLowerCase()]=1;});
    lines.forEach(function(x){x=shop(x);if(!x||have[x.toLowerCase()])return;have[x.toLowerCase()]=1;put["groc:"+HUB.id()+n]={t:x,d:0,o:t+n};n++;});HUB.put(put);return n;}
  function all(){return HUB.all("recipe:").filter(function(r){return r.v&&r.v.t;}).sort(function(a,b){return (b.v.at||0)-(a.v.at||0);});}
  function day(n){var d=new Date();d=new Date(d.getFullYear(),d.getMonth(),d.getDate()+n);function p(x){return x<10?"0"+x:""+x;}
    return {k:d.getFullYear()+"-"+p(d.getMonth()+1)+"-"+p(d.getDate()),n:n?["Sunday","Monday","Tuesday","Wednesday","Thursday","Friday","Saturday"][d.getDay()]:"Tonight"};}
  function week(n){var o=[],i;for(i=0;i<(n||7);i++){var d=day(i),v=HUB.get("dinner:"+d.k)||null;if(v&&v.r&&HUB.get("recipe:"+v.r))v={r:v.r,t:HUB.get("recipe:"+v.r).t};else if(v)v={t:v.t};o.push({k:d.k,n:d.n,v:v});}return o;}
  function plan(k,v){var o={};o["dinner:"+k]=v;HUB.put(o);}
  function img(r){return /^https:\/\/[^"'<>\\\s]+$/.test(r.img||"")?r.img:"";}
  return {num:num,scale:scale,timers:timers,say:say,shop:shop,pantry:pantry,list:list,buy:buy,all:all,week:week,plan:plan,img:img,day:day};
})();
