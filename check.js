/* Album check: shows how each photo is framed. Reads only what this device has already unlocked and saved. */
(function(){
  var W=800,H=1422,TEXT=340,k=0.27,HW=760,HH=540,box=document.createElement("div"),shown={};
  box.style.cssText="position:fixed;left:0;top:0;width:100%;height:100%;overflow:auto;z-index:200;background:#15181d;color:#dde;font:13px sans-serif";
  document.body.appendChild(box);
  function el(css,into){var d=document.createElement("div");d.style.cssText="position:absolute;overflow:hidden;"+css;into.appendChild(d);return d;}
  function full(into,x,url,s,r,f,shift){
    var t=el("left:"+x+"px;top:0;width:"+W+"px;height:"+H+"px;background:#3a3f48",into),c=(f.at||"");
    el("background:url("+url+");background-size:cover;background-position:"+framePos(s,r,f.fw,f.fh)+";left:"+(f.left+shift)+"px;top:"+f.top+"px;width:"+f.fw+"px;height:"+f.fh+"px",t);
    var hi=c.indexOf("hi")>=0,cn=c.indexOf("cn")>=0,rt=c.indexOf("rt")>=0;
    el((hi?"top:0;":"bottom:0;")+(cn?(rt?"right:0;":"left:0;")+"width:400px;":"left:0;right:0;")+"height:"+(TEXT-30)+"px;background:rgba(8,11,22,.72);color:#fff;font:600 130px sans-serif;padding:20px",t).textContent="4:01";
  }
  function one(p,n){
    openPhoto(p,function(pic,im){
      var r=im.naturalWidth/im.naturalHeight,s=pic.s,f=fitFull(s,r,W,H,TEXT,pic.v),two=!!f.pan,
        c=document.createElement("canvas"),q=Math.min(1,1100/Math.max(im.naturalWidth,im.naturalHeight));
      c.width=im.naturalWidth*q;c.height=im.naturalHeight*q;c.getContext("2d").drawImage(im,0,0,c.width,c.height);var url=c.toDataURL("image/jpeg",.8);
      if(/hero/.test(location.search)){var hc=document.createElement("div");hc.style.cssText="display:inline-block;margin:3px;width:228px;height:162px;background:url("+url+");background-size:cover;background-position:"+framePos(heroFocus(p),r,HW,HH);hc.textContent=n+1;box.appendChild(hc);next(n+1);return;}
      var cell=document.createElement("div");cell.style.cssText="position:relative;display:inline-block;vertical-align:top;margin:4px;width:"+((two?2*W+20:W)*k)+"px;height:"+((H+HH+20)*k+18)+"px";
      box.appendChild(cell);var z=el("left:0;top:18px;width:"+(two?2*W+20:W)+"px;height:"+(H+HH+20)+"px;transform-origin:0 0;transform:scale("+k+")",cell);
      el("left:0;top:0;height:18px;overflow:visible;white-space:nowrap",cell).textContent=(n+1)+" \u00b7 "+r.toFixed(2)+(pic.v?" video":"")+(two?" pan":"")+(s?(FOCUS[photoTag(p.k)]?" set":s[4]?" face":" guess"):"")+" \u00b7 "+photoTag(p.k);
      full(z,0,url,s,r,f,0);if(two)full(z,W+20,url,s,r,f,f.pan);
      el("left:0;top:"+(H+20)+"px;width:"+HW+"px;height:"+HH+"px;background:url("+url+");background-size:cover;background-position:"+framePos(heroFocus(p),r,HW,HH),z);
      next(n+1);
    },function(){next(n+1);});
  }
  function next(n){if(n<PHOTOS.length)setTimeout(function(){one(PHOTOS[n],n);},30);
    else{var d=document.createElement("div");d.textContent="Done: "+PHOTOS.length+" photos";box.appendChild(d);}}
  var w=setInterval(function(){if(PHOTOS.length&&!photoBusy&&photoShown){clearInterval(w);next(0);}},500);
})();
