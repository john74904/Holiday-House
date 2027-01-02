/* Shows notifications from the wall. It stores nothing and never touches page loading. */
self.addEventListener("install",function(){self.skipWaiting();});
self.addEventListener("activate",function(e){e.waitUntil(self.clients.claim());});
self.addEventListener("push",function(e){var d={};try{d=e.data.json();}catch(x){}
  e.waitUntil(self.registration.showNotification(String(d.title||"The Wall").slice(0,100),{body:String(d.body||"").slice(0,300),tag:String(d.tag||"wall").slice(0,80),icon:"icon-180.png",badge:"icon-180.png",data:{tab:/^[a-z]{1,10}$/.test(d.tab)?d.tab:"home"}}));});
self.addEventListener("notificationclick",function(e){e.notification.close();var t=(e.notification.data||{}).tab||"home";
  e.waitUntil(self.clients.matchAll({type:"window",includeUncontrolled:true}).then(function(l){for(var i=0;i<l.length;i++)if(/\/phone\.html/.test(l[i].url)){l[i].postMessage({tab:t});return l[i].focus();}return self.clients.openWindow("phone.html#"+t);}));});
