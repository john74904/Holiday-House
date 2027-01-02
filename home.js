/* Where we live, our stops and our dates are kept in the private notebook, never in this public page.
   This puts them into the page once a screen has been let in. */
window.HOME=(function(){
  /* checked on the way in, so a tampered record can never turn into page code */
  function txt(s){return String(s===undefined||s===null?"":s).replace(/[<>"`\\\u0000-\u001f]/g,"").slice(0,60);}
  function list(l,k,t){return (Array.isArray(l)?l:[]).filter(function(x){return x&&/^\d{1,6}$/.test(String(x[k]));}).slice(0,10).map(function(x){var o={};o[k]=+x[k];o[t]=txt(x[t]);return o;});}
  function fill(){var c=HUB.get("cfg:home");if(!c||typeof c!=="object")return false;
    CONFIG.lat=isFinite(+c.lat)&&c.lat!==null?+c.lat:null;CONFIG.lon=+c.lon||0;CONFIG.cityLabel=txt(c.city);
    if(/^[A-Za-z_\/+-]{3,40}$/.test(c.tz||"")){CONFIG.timezone=c.tz;CONFIG.tz=c.tz;}
    if(Array.isArray(c.wed)&&c.wed.length===3&&c.wed.every(function(n){return typeof n==="number"&&isFinite(n);})){CONFIG.weddingY=c.wed[0];CONFIG.weddingM=c.wed[1];CONFIG.weddingD=c.wed[2];CONFIG.wed=c.wed;}
    CONFIG.transit.trains=list(c.trains,"mapid","name");CONFIG.transit.buses=list(c.buses,"stpid","label");CONFIG.home=Array.isArray(c.home)&&c.home.length===2&&Math.abs(c.home[0]-41.85)<0.6&&Math.abs(c.home[1]+87.7)<0.6?[+c.home[0],+c.home[1]]:null;return true;}
  /* the learned bus routes don't need a fresh start */
  function sig(){var c=HUB.get("cfg:home");return c?JSON.stringify([c.lat,c.lon,c.city,c.tz,c.wed,c.trains,c.buses,c.home]):"";}
  var had=sig();fill();
  return {fill:fill,ready:function(){return !!HUB.get("cfg:home");},
    changed:function(){var n=sig();if(n===had)return false;had=n;fill();return true;}};
})();
