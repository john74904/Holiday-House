(function(){
var DIM={bale:[36,34],bales:[66,34],pots:[30,31],fence:[44,38],cow:[66,38],bison:[70,44],dog:[60,32]},DT=1/120;
function mk(seed,W){return{W:W,seed:seed>>>0,r:seed>>>0,st:"run",n:0,y:0,v:0,d:0,sp:290,obs:[],next:W*.9,sc:0,h:false,sp1:0,alt:false};}
function rnd(S){S.r=(S.r+0x6D2B79F5)>>>0;var t=S.r;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return((t^(t>>>14))>>>0)/4294967296;}
function pace(S){var w=S.W>=520,a=w?310:290,c=w?860:610,u=Math.min(1,S.d/(w?34000:26000));return a+(c-a)*u*(1.3-.3*u);}
function kind(S){var n=S.sc,a=["bale","bale","pots"];if(n>90)a.push("fence","fence");if(n>200)a.push("cow","bales");
 if(n>45&&n-S.sp1>70&&rnd(S)<.4){S.sp1=n;S.alt=!S.alt;return S.alt?"bison":"dog";}return a[Math.floor(rnd(S)*a.length)];}
function press(S){S.h=true;if(S.y<=0){S.v=730;S.y=.01;return true;}return false;}
function tick(S){S.n++;S.sp=pace(S);var dx=S.sp*DT;S.d+=dx;S.sc=Math.floor(S.d/32);
 if(S.y>0||S.v>0){S.v-=(S.v>0&&!S.h?3000:2050)*DT;S.y+=S.v*DT;if(S.y<=0){S.y=0;S.v=0;}}
 S.next-=dx;if(S.next<=0){var k=kind(S),q=DIM[k],g=Math.min(1,S.d/26000);S.obs.push({k:k,x:S.W+20,w:q[0],h:q[1]});S.next=q[0]+S.sp*(.95-.13*g+rnd(S)*(.85-.3*g));}
 for(var i=S.obs.length;i--;){var o=S.obs[i];o.x-=dx;if(o.x<-90){S.obs.splice(i,1);continue;}if(o.x+7<93&&o.x+o.w-7>42&&S.y<o.h-7)S.st="nap";}}
var dlg=document.getElementById("run"),cv=document.getElementById("runc"),x=cv.getContext("2d"),msg=document.getElementById("runm"),live=document.getElementById("runl"),K="qj-run-best",best=0;
try{best=+localStorage.getItem(K)||0;}catch(e){}
var head=new Image(),cow=new Image(),nap=new Image(),H=230,G=196,W=360,S=null,raf=0,last=0,dark=false,acc=0;
head.src="margot.webp";cow.src="beltie.webp";nap.src="napmargot.webp";
function isDark(){var t=document.documentElement.dataset.theme;return t?t==="dark":matchMedia("(prefers-color-scheme:dark)").matches;}
function size(){W=Math.max(280,cv.clientWidth);var d=Math.min(3,devicePixelRatio||1);cv.width=Math.round(W*d);cv.height=Math.round(H*d);x.setTransform(d,0,0,d,0,0);}
function fresh(state){S=mk(Math.random()*4294967296,Math.max(280,Math.min(704,Math.round(W))));S.st=state;S.t=0;S.over=0;S.legs=0;S.dust=[];S.ev=[];acc=0;}
function hop(){S.ev.push([S.n,1]);if(press(S))for(var i=0;i<4;i++)S.dust.push({x:52+Math.random()*30,l:.4});}
function drop(){if(S&&S.st==="run"&&S.h){S.ev.push([S.n,0]);S.h=false;}}
function jump(){if(S.st==="ready"){row("top");S.st="run";msg.hidden=true;hop();return;}
 if(S.st==="nap"){if(S.t-S.over>.55){fresh("run");msg.hidden=true;row("top");hop();}return;}hop();}
function step(dt){S.t+=dt;if(S.st!=="run")return;acc+=dt;while(acc>=DT&&S.st==="run"){acc-=DT;var a=S.d;tick(S);var dx=S.d-a;S.legs+=dx*.052;S.dust.forEach(function(p){p.x-=dx;p.l-=DT;});}
 S.dust=S.dust.filter(function(p){return p.l>0;});if(S.st==="nap")end();}
function end(){S.obs=S.obs.filter(function(o){return o.x>165;});S.over=S.t;var nb=S.sc>best;if(nb){best=S.sc;try{localStorage.setItem(K,best);}catch(e){}}
 msg.innerHTML="<b>"+(nb&&S.sc>20?"A new best!":"Nap time.")+"</b><span>Margot ran "+S.sc+(S.sc===1?" yard":" yards")+". Tap to go again.</span>";msg.hidden=false;row("form");live.textContent="Margot ran "+S.sc+(S.sc===1?" yard":" yards")+". Best "+best+".";}
function rr(a,b,w,h,r){x.beginPath();x.moveTo(a+r,b);x.arcTo(a+w,b,a+w,b+h,r);x.arcTo(a+w,b+h,a,b+h,r);x.arcTo(a,b+h,a,b,r);x.arcTo(a,b,a+w,b,r);x.closePath();}
function circ(a,b,r){x.beginPath();x.arc(a,b,r,0,7);x.fill();}
function hill(off,base,amp,len,c){x.fillStyle=c;x.beginPath();x.moveTo(0,G+4);for(var i=0;i<=W+12;i+=12)x.lineTo(i,base-amp*(.5+.5*Math.sin((i+off)/len))-amp*.4*Math.sin((i+off)/len*2.3+1));x.lineTo(W+12,G+4);x.fill();}
function tower(){var u=S.d*.14-180,per=W+1000;if(u<0)return;var n=Math.floor(u/per),p=W+30-(u-n*per);if(p<-70)return;var B=190,wall=dark?"#1b222e":"#5b6672",edge=dark?"#3a4557":"#7f8a95",mast=dark?"#aab3bd":"#f3efe6",i,j;
 function lit(a,b,k){if(!dark)return;x.fillStyle="#f5d58a";x.globalAlpha=k%3?.75:.4;x.fillRect(a,b,1.6,1.8);x.globalAlpha=1;}
 function pole(a,t,h){x.fillStyle=mast;x.fillRect(a-1.6,t-h*.45,3.2,h*.45);x.fillRect(a-.7,t-h,1.4,h);x.fillStyle="#d9483b";circ(a,t-h,dark?1.7:1.1);}
 x.save();x.translate(p,0);x.lineJoin="miter";
 if(n%2){var T=B-122;function L(y){return(B-y)/122*8;}pole(15,T,30);pole(27,T,30);x.fillStyle=wall;x.beginPath();x.moveTo(0,B);x.lineTo(8,T);x.lineTo(34,T);x.lineTo(42,B);x.fill();
  x.strokeStyle=edge;x.lineWidth=1.3;var y=B,st=[31,28,25,21,17];x.beginPath();for(i=0;i<5;i++){var z=y-st[i],a=L(y),b=L(z);x.moveTo(a,y);x.lineTo(42-b,z);x.moveTo(42-a,y);x.lineTo(b,z);x.moveTo(b,z);x.lineTo(42-b,z);y=z;}x.moveTo(0,B);x.lineTo(8,T);x.moveTo(42,B);x.lineTo(34,T);x.stroke();
  x.fillStyle=dark?"#e8edf2":"#dfe4e6";x.fillRect(8.4,T+3,25.2,2);for(i=0;i<16;i++)lit(10+(i*7.7)%21,T+12+(i*13.1)%72,i);}
 else{var c=[[0,14,82],[14,14,130],[28,14,104]];pole(17.5,B-130,30);pole(24.5,B-130,30);c.forEach(function(q,k){x.fillStyle=wall;x.fillRect(q[0],B-q[2],q[1]+.3,q[2]);x.strokeStyle=edge;x.lineWidth=.8;x.beginPath();for(j=0;j<4;j++){x.moveTo(q[0]+j*4.67,B);x.lineTo(q[0]+j*4.67,B-q[2]);}x.stroke();x.fillStyle=dark?"#10151e":"#3f4852";[q[2]-1,64,96].forEach(function(h){if(h<q[2])x.fillRect(q[0],B-h-1,q[1]+.3,4);});for(i=0;i<8;i++)lit(q[0]+2+(i*4.67)%12,B-q[2]+9+(i*11.3+k*5)%(q[2]-42),i+k);});}
 x.restore();}
function scene(){
 var g=x.createLinearGradient(0,0,0,G);if(dark){g.addColorStop(0,"#17233a");g.addColorStop(1,"#3a4a5c");}else{g.addColorStop(0,"#bcd6e2");g.addColorStop(1,"#f6ecd4");}
 x.fillStyle=g;x.fillRect(0,0,W,H);
 if(dark){x.fillStyle="#f4ecd2";for(var i=0;i<34;i++){var a=(i*97.3)%W,b=(i*53.7)%104;x.globalAlpha=.35+.5*Math.abs(Math.sin(S.t*1.1+i*2));circ(a,b,i%5?.8:1.3);}x.globalAlpha=1;circ(W-58,42,15);x.fillStyle="#1d2a42";circ(W-51,38,13);}
 else{x.fillStyle="#fbe3a0";circ(W-58,44,17);x.fillStyle="rgba(255,255,255,.75)";for(var i=0;i<3;i++){var c=W+80,p=c-((i*c/3+S.d*.05+S.t*4)%(c+40)),q=36+i*20;circ(p,q,10);circ(p+13,q-5,13);circ(p+27,q,10);rr(p-8,q,44,10,5);x.fill();}}
 hill(S.d*.08,150,26,120,dark?"#2c3d42":"#a9bd97");
 tower();
 var per=W+260,bx=per-((S.d*.16+215)%per)-140;x.save();x.translate(bx,158);
 x.fillStyle=dark?"#8b9296":"#cfd0c8";rr(-20,-58,15,64,7);x.fill();x.fillStyle=dark?"#5d3029":"#a8452f";x.beginPath();x.moveTo(0,6);x.lineTo(0,-24);x.lineTo(10,-40);x.lineTo(30,-48);x.lineTo(50,-40);x.lineTo(60,-24);x.lineTo(60,6);x.fill();
 x.strokeStyle="#efe5d2";x.lineWidth=2;x.beginPath();x.moveTo(-3,-23);x.lineTo(10,-41);x.lineTo(30,-49);x.lineTo(50,-41);x.lineTo(63,-23);x.stroke();x.lineWidth=1.4;x.strokeRect(20,-16,20,22);x.beginPath();x.moveTo(20,-16);x.lineTo(40,6);x.moveTo(40,-16);x.lineTo(20,6);x.stroke();x.fillStyle=dark?"#f5d58a":"#5d2a1f";x.fillRect(25,-35,10,9);x.restore();
 hill(S.d*.28,176,14,74,dark?"#33492f":"#86a06c");
 x.fillStyle=dark?"#3c5631":"#6f8c55";x.fillRect(0,G-6,W,H-G+6);x.fillStyle=dark?"#4a673c":"#82a064";x.fillRect(0,G-6,W,3);
 x.strokeStyle=dark?"#587a47":"#58763f";x.lineWidth=1.5;x.beginPath();for(var i=0;i<W/26+2;i++){var a=((i*37.7-S.d)%(W+40)+W+40)%(W+40)-10,b=G+9+(i*13)%20;x.moveTo(a,b);x.lineTo(a-2,b-5);x.moveTo(a+3,b);x.lineTo(a+4,b-6);}x.stroke();
}
function ob(o){x.save();x.translate(o.x,G);
 function bale(a){x.fillStyle="#d8b060";circ(a+18,-17,17.5);x.strokeStyle="#a67d35";x.lineWidth=1.5;for(var r=4;r<17;r+=4.2){x.beginPath();x.arc(a+18,-17,r,r*.4,r*.4+5.3);x.stroke();}x.strokeStyle="#8d692a";x.beginPath();x.arc(a+18,-17,17.2,0,7);x.stroke();}
 if(o.k==="bale")bale(0);else if(o.k==="bales"){bale(0);bale(31);}
 else if(o.k==="fence"){x.fillStyle="#f7f1e4";x.strokeStyle="#b9ab91";x.lineWidth=1;x.fillRect(-2,-28,48,5);x.strokeRect(-2,-28,48,5);x.fillRect(-2,-14,48,5);x.strokeRect(-2,-14,48,5);for(var i=0;i<4;i++){x.beginPath();var a=i*12;x.moveTo(a,0);x.lineTo(a,-33);x.lineTo(a+4,-38);x.lineTo(a+8,-33);x.lineTo(a+8,0);x.closePath();x.fill();x.stroke();}}
 else if(o.k==="pots"){for(var i=0;i<2;i++){var a=i*16;x.strokeStyle="#4f7038";x.lineWidth=2;x.beginPath();x.moveTo(a+7,-12);x.lineTo(a+3,-24);x.moveTo(a+7,-12);x.lineTo(a+12,-25);x.moveTo(a+7,-12);x.lineTo(a+7,-28);x.stroke();["#d1502b","#ebcd94","#c86a8c"].forEach(function(c,j){x.fillStyle=c;circ(a+[2,12,7][j],-[24,25,29][j],3.8);});x.fillStyle="#b5623a";x.beginPath();x.moveTo(a,-14);x.lineTo(a+14,-14);x.lineTo(a+11.5,0);x.lineTo(a+2.5,0);x.fill();x.fillStyle="#c97a50";x.fillRect(a-1,-15,16,4);}}
 else if(o.k==="bison")bison();else if(o.k==="dog")hotdog();
 else if(cow.naturalWidth)x.drawImage(cow,-2,-39,71,40);
 x.restore();}
function poly(p,c){x.beginPath();x.moveTo(p[0],p[1]);for(var i=2;i<p.length;i+=4)x.quadraticCurveTo(p[i],p[i+1],p[i+2],p[i+3]);x.closePath();x.fillStyle=c;x.fill();}
function bison(){x.save();x.translate(2,0);x.lineJoin="round";x.lineCap="round";
 var hind=[24,-36,40,-37,52,-32,64,-29,67,-21,68,-13,60,-12,48,-10,34,-12,28,-12,24,-14,20,-26,24,-36],mane=[1,-15,0,-25,8,-31,13,-45,25,-45,37,-44,41,-33,42,-21,38,-13,34,-8,29,-11,25,-6,21,-10,18,-7,15,-9,14,-2,9,-1,5,-3,6,-8,2,-9,1,-15];
 function legs(c,w){x.strokeStyle=c;x.lineWidth=w;[[24,-12,23,-2],[33,-12,34,-2],[55,-13,53,-2],[62,-15,64,-2]].forEach(function(l){x.beginPath();x.moveTo(l[0],l[1]);x.lineTo(l[2],l[3]);x.stroke();});}
 x.strokeStyle="#f4ecdf";legs("#f4ecdf",9);x.lineWidth=4;x.strokeStyle="#f4ecdf";[hind,mane].forEach(function(p){poly(p,"#f4ecdf");x.stroke();});
 x.strokeStyle="#f4ecdf";x.lineWidth=5;x.beginPath();x.moveTo(66,-25);x.quadraticCurveTo(71,-20,70,-13);x.stroke();
 legs("#4a2e1b",5);x.fillStyle="#241710";[[20.5,-2.6],[31.5,-2.6],[50.5,-2.6],[61.5,-2.6]].forEach(function(f){x.fillRect(f[0],f[1],5.4,2.8);});
 x.strokeStyle="#4a2e1b";x.lineWidth=2;x.beginPath();x.moveTo(66,-25);x.quadraticCurveTo(71,-20,70,-13);x.stroke();x.fillStyle="#2e1c11";circ(70,-12,2);
 poly(hind,"#875a34");poly(mane,"#3f2818");
 x.strokeStyle="#5c3c24";x.lineWidth=1.3;[[20,-38,18,-33],[27,-40,26,-35],[33,-37,33,-32],[23,-30,21,-25],[30,-30,29,-25],[36,-28,35,-23],[26,-21,24,-16],[33,-20,32,-15]].forEach(function(l){x.beginPath();x.moveTo(l[0],l[1]);x.lineTo(l[2],l[3]);x.stroke();});
 poly([3,-14,2,-23,8,-27,14,-27,14,-20,14,-13,9,-11,4,-10,3,-14],"#2b1a10");
 x.strokeStyle="#f1e6cd";x.lineWidth=2.4;x.beginPath();x.moveTo(13,-27);x.quadraticCurveTo(18,-29,15.5,-35);x.stroke();
 x.fillStyle="#f4ecdf";circ(8,-21,1.5);x.fillStyle="#120b07";circ(7.7,-21,.9);x.fillStyle="#6d4a33";circ(4.2,-13.2,1.1);x.restore();}
function hotdog(){x.save();x.translate(30,-15);x.lineJoin="round";x.lineCap="round";
 function cap(a,b,w,c){x.strokeStyle=c;x.lineWidth=w;x.beginPath();x.moveTo(a,b);x.lineTo(-a,b);x.stroke();}
 cap(-21,4,23,"#f4ecdf");cap(-25,-6,15,"#f4ecdf");
 cap(-20,-3,15,"#c98a45");
 cap(-25,-6,11,"#a63d26");x.strokeStyle="#cf6a4a";x.lineWidth=1.8;x.beginPath();x.moveTo(-26,-9);x.lineTo(22,-9);x.stroke();
 x.fillStyle="#4f8f3a";for(var i=0;i<8;i++)circ(-19+i*5.4,-3+(i%2),2.6);
 x.fillStyle="#d43d2a";[-14,0,14].forEach(function(a){x.beginPath();x.arc(a,-1,5,Math.PI,0);x.fill();});
 x.strokeStyle="#f2c230";x.lineWidth=2.4;x.beginPath();x.moveTo(-22,-8);for(var i=0;i<8;i++)x.quadraticCurveTo(-19.2+i*5.6,i%2?-3:-13,-16.4+i*5.6,-8);x.stroke();
 cap(-20,5,17,"#e0a75e");x.strokeStyle="#edc081";x.lineWidth=2;x.beginPath();x.moveTo(-20,0);x.lineTo(19,0);x.stroke();
 x.fillStyle="#4a3420";for(var i=0;i<16;i++)circ(-22+(i*13.7)%45,2+(i*5.3)%9,.8);x.restore();}
function limb(a,b,s1,s2,bodyc,tan){var kx=a+Math.sin(s1)*11,ky=b+Math.cos(s1)*11,fx=kx+Math.sin(s2)*11,fy=ky+Math.cos(s2)*11;return[a,b,kx,ky,fx,fy];}
function pup(){
 var air=S.y>0,run=S.st==="run",p=S.legs,bob=run&&!air?Math.sin(p*2)*1.6:0;
 x.save();x.translate(30,G+2-S.y+bob);var tilt=air?Math.max(-.2,Math.min(.18,-S.v/3600)):run?Math.sin(p*2)*.035:0;x.translate(34,-28);x.rotate(tilt);x.translate(-34,28);
 var L=[];[[50,0,.0],[16,0,Math.PI*.9]].forEach(function(l,i){for(var j=0;j<2;j++){var f=p*2+l[2]+j*.75,a,b;if(air){a=i?-.95:1.0;b=i?-1.35:.65;a+=j*.18;}else if(run){a=Math.sin(f)*.85;b=a+(i?-.25:-.35)-Math.max(0,Math.cos(f))*.95;}else{a=j*.16-.05;b=a-.05;}L.push(limb(l[0]+j*3-1,-21,a,b));}});
 var w=run?Math.sin(p*2+1)*5:Math.sin(S.t*9)*6;
 function tail(){x.beginPath();x.moveTo(8,-36);x.quadraticCurveTo(-8,-38,-12,-52+w);}
 function legs(o){L.forEach(function(q){x.lineWidth=9+o;x.beginPath();x.moveTo(q[0],q[1]);x.lineTo(q[2],q[3]);x.stroke();x.lineWidth=6.5+o;x.beginPath();x.moveTo(q[2],q[3]);x.lineTo(q[4],q[5]);x.stroke();});}
 function body(o){x.beginPath();x.ellipse(32,-31,25+o,13.5+o,-.05,0,7);x.fill();circ(14,-31,13+o);circ(50,-33,14.5+o);}
 x.lineCap="round";x.lineJoin="round";
 x.strokeStyle=x.fillStyle="#f4ecdf";x.lineWidth=14;tail();x.stroke();legs(4);body(2);
 L.forEach(function(q,n){x.strokeStyle="#1d1a19";x.lineWidth=9;x.beginPath();x.moveTo(q[0],q[1]);x.lineTo(q[2],q[3]);x.stroke();x.strokeStyle=n%2?"#a5602c":"#8a4d22";x.lineWidth=6.5;x.beginPath();x.moveTo(q[2],q[3]);x.lineTo(q[4],q[5]);x.stroke();x.fillStyle="#fbf7ef";circ(q[4]+1,q[5]-.5,3.4);});
 x.strokeStyle="#1d1a19";x.lineWidth=10;tail();x.stroke();x.fillStyle="#fbf7ef";circ(-12,-53+w,3.6);
 x.fillStyle="#1d1a19";body(0);x.fillStyle="#fbf7ef";x.beginPath();x.ellipse(58,-28,6.2,9.5,.25,0,7);x.fill();
 if(head.naturalWidth)x.drawImage(head,33,-73,56,44.4);
 x.restore();}
function napping(){var i=nap;if(!i.naturalWidth)return;var h=62,w=h*i.naturalWidth/i.naturalHeight;x.save();x.translate(20,G+4-h);x.beginPath();x.rect(0,-20,w-2,h+20);x.clip();var b=Math.sin(S.t*2)*.6;x.drawImage(i,0,-b,w,h+b);x.restore();x.save();x.translate(20+w-22,3);x.scale(1.35,1.35);x.translate(0,-G+G/1.35);ob({k:"bale",x:0});x.restore();
 x.fillStyle=dark?"#efeadf":"#4c5a43";x.font="italic 500 17px 'Cormorant Garamond',Georgia,serif";for(var k=0;k<3;k++){var f=(S.t*.5+k/3)%1;x.globalAlpha=Math.sin(f*Math.PI);x.fillText("z",34+f*16+k*2,G-h-2-f*24);}x.globalAlpha=1;}
function draw(){x.clearRect(0,0,W,H);scene();S.obs.forEach(ob);x.fillStyle=dark?"#6d7f5f":"#e9dfc4";S.dust.forEach(function(p){x.globalAlpha=p.l;circ(p.x,G-2,3);});x.globalAlpha=1;
 S.st==="nap"?napping():pup();
 x.font="400 13px Jost,system-ui,sans-serif";x.fillStyle=dark?"#efeadf":"#3b4433";x.textAlign="left";x.fillText(S.sc+(S.sc===1?" yard":" yards"),16,26);if(best)x.fillText("Best "+best,16,44);}
function loop(n){raf=requestAnimationFrame(loop);var dt=Math.min(.034,(n-last)/1000||0);last=n;step(dt);draw();}
function open(){dark=true;
 if(dlg.showModal){if(!dlg.open)dlg.showModal();}else dlg.setAttribute("open","");size();fresh("ready");show();row("top");msg.innerHTML="<b>Run, Margot, run!</b><span>Tap to jump. Hold to jump higher.</span>";msg.hidden=false;cv.focus({preventScroll:true});cancelAnimationFrame(raf);last=performance.now();raf=requestAnimationFrame(loop);}
function shut(){cancelAnimationFrame(raf);raf=0;}
dlg.addEventListener("close",shut);
document.getElementById("runx").addEventListener("click",function(){if(dlg.close)dlg.close();else{dlg.removeAttribute("open");shut();}});
[].forEach.call(document.querySelectorAll("[data-run]"),function(b){b.addEventListener("click",function(){var p=document.getElementById("prize");if(p&&p.open)p.close();open();});});
var frm=document.getElementById("runf"),nm=document.getElementById("runn"),top=document.getElementById("runt"),TK="qj-run-top",list=[];
try{list=JSON.parse(localStorage.getItem(TK))||[];nm.value=localStorage.getItem("qj-run-name")||"";}catch(e){}
var board=document.getElementById("runb");


function row(m,t){frm.hidden=m!=="form"||S.sc<1;top.hidden=!frm.hidden;top.textContent=t||"How far can Margot run?";}
function show(){var a=list.slice(0,5);while(board.firstChild)board.removeChild(board.firstChild);var h=document.createElement("h3");h.textContent="Top five on this device";board.appendChild(h);
 var o=document.createElement("ol");for(var i=0;i<5;i++){var l=document.createElement("li"),n=document.createElement("span"),y=document.createElement("b");n.textContent=a[i]?a[i][0]:"\u2013";y.textContent=a[i]?a[i][1]+(a[i][1]===1?" yard":" yards"):"";l.appendChild(n);l.appendChild(y);o.appendChild(l);}board.appendChild(o);}

frm.addEventListener("submit",function(e){e.preventDefault();var n=nm.value.trim().slice(0,20),run=S,sc=S.sc,yd=sc+(sc===1?" yard":" yards");if(!n){nm.focus();return;}
 var k=n.toLowerCase(),old=list.filter(function(r){return r[0].toLowerCase()===k;})[0];if(!old||old[1]<sc){list=list.filter(function(r){return r!==old;});list.push([n,sc]);}list.sort(function(a,b){return b[1]-a[1];});list=list.slice(0,10);try{localStorage.setItem(TK,JSON.stringify(list));localStorage.setItem("qj-run-name",n);}catch(z){}
 nm.blur();show();row("top",n+", "+yd+". Saved!");cv.focus({preventScroll:true});});
var pad=document.getElementById("runp");
pad.addEventListener("touchstart",function(e){e.preventDefault();jump();},{passive:false});pad.addEventListener("mousedown",function(e){if(e.button)return;e.preventDefault();jump();});["touchend","touchcancel","mouseup"].forEach(function(t){addEventListener(t,drop);});
pad.addEventListener("contextmenu",function(e){e.preventDefault();});
dlg.addEventListener("keydown",function(e){if(e.target.closest("#runx,#runf"))return;if(e.code==="Space"||e.key==="ArrowUp"||e.key==="Enter"){e.preventDefault();if(!e.repeat){jump();}}});
dlg.addEventListener("keyup",drop);
document.addEventListener("visibilitychange",function(){if(!dlg.open)return;if(document.hidden){cancelAnimationFrame(raf);raf=0;}else if(!raf){last=performance.now();raf=requestAnimationFrame(loop);}});
addEventListener("resize",function(){if(dlg.open)size();});

})();