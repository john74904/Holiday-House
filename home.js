/* Where we live, our stops and our dates are kept in the private notebook, never in this public page.
   This puts them into the page once a screen has been let in. */
window.HOME=(function(){
  function fill(){var c=HUB.get("cfg:home");if(!c)return false;
    CONFIG.lat=c.lat;CONFIG.lon=c.lon;CONFIG.cityLabel=c.city;
    if(c.tz){CONFIG.timezone=c.tz;CONFIG.tz=c.tz;}
    if(c.wed){CONFIG.weddingY=c.wed[0];CONFIG.weddingM=c.wed[1];CONFIG.weddingD=c.wed[2];CONFIG.wed=c.wed;}
    CONFIG.transit.trains=c.trains||[];CONFIG.transit.buses=c.buses||[];return true;}
  /* the learned bus routes don't need a fresh start */
  function sig(){var c=HUB.get("cfg:home");return c?JSON.stringify([c.lat,c.lon,c.city,c.tz,c.wed,c.trains,c.buses]):"";}
  var had=sig();fill();
  return {fill:fill,ready:function(){return !!HUB.get("cfg:home");},
    changed:function(){var n=sig();if(n===had)return false;had=n;fill();return true;}};
})();
