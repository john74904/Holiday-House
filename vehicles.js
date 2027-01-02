/* The little trains and buses, shared by the wall and the phone. Plain SVG, no outside art. */
(function(){
var C={Red:"#d8323f",Blue:"#2b86d1",Brn:"#8f5d2e",G:"#1f9255",Org:"#e0701f",P:"#7d55bd",Pink:"#d2639b",Y:"#dcb92a"},N={Red:"Red",Blue:"Blue",Brn:"Brown",G:"Green",Org:"Orange",P:"Purple",Pink:"Pink",Y:"Yellow"};
function e(s){return String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/"/g,"&quot;");}
function wheel(x){return '<circle cx="'+x+'" cy="23.2" r="2.7" fill="#232a35"/><circle cx="'+x+'" cy="23.2" r="1.1" fill="#aeb8c8"/>';}
/* a rail car: coloured body, one long dark window, doors, a soft shine and a headlight */
window.trainSvg=function(l,w){var c=C[l]||"#5f6f86",y=l==="Y";
  return '<svg class="vh" width="'+w+'" height="'+Math.round(w/2)+'" viewBox="0 0 54 27" aria-label="'+e(N[l]||l)+' Line">'+wheel(11)+wheel(17.5)+wheel(36)+wheel(42.5)+
    '<path d="M6.5 1.500H41C48 1.5 50.5 7 52 13.500C53 18.5 52 21.5 48.5 21.500H5.500Q1.5 21.5 1.5 17.500V6.500Q1.5 1.5 6.5 1.500Z" fill="'+c+'" class="vb"/>'+
    '<path d="M6.5 1.500H41C43.5 1.5 45.5 2.2 47 3.600H2.500Q3.7 1.5 6.5 1.500Z" fill="#fff" opacity=".28"/>'+
    '<path d="M6.2 4.600H43.600C45.8 4.6 47.3 6.9 48.2 9.600H6.200Q4.8 9.6 4.8 8.200V6Q4.8 4.6 6.2 4.600Z" fill="#141b26" opacity=".82"/>'+
    '<path d="M15.3 4.600V9.600M26.3 4.600V9.600M37.3 4.600V9.6" stroke="'+c+'" stroke-width="1.5"/><path d="M7.5 5.8H13M18 5.8H24" stroke="#fff" stroke-width=".9" stroke-linecap="round" opacity=".45"/>'+
    '<rect x="1.5" y="19.6" width="50" height="1.9" rx=".9" fill="#000" opacity=".2"/><circle cx="49.6" cy="16.2" r="1.5" fill="#fff3c4"/>'+
    '<text x="25" y="18.3" text-anchor="middle" font-size="9.6" letter-spacing=".1" fill="'+(y?"#15202c":"#fff")+'">'+e(N[l]||l)+'</text></svg>';};
/* a city bus: pale roof, tall windows, a folding door and the route number on its side */
window.busSvg=function(r,w){var s=String(r);
  return '<svg class="vh" width="'+w+'" height="'+Math.round(w*27/46)+'" viewBox="0 0 46 27" aria-label="Bus '+e(s)+'">'+wheel(10)+wheel(35)+
    '<path d="M5.5 1.500H40Q43.5 1.5 44 5L44.6 17.500Q44.7 22 41 22H5Q1.3 22 1.3 18.300V5.7Q1.3 1.5 5.5 1.500Z" fill="#f8c545" class="vb"/>'+
    '<path d="M5.5 1.500H40Q42 1.5 43 2.9H2.300Q3.4 1.5 5.5 1.500Z" fill="#fff" opacity=".75"/>'+
    '<path d="M4.8 4.400H31.500V9.8H4.8Q3.8 9.8 3.8 8.8V5.400Q3.8 4.4 4.8 4.400ZM38.3 4.400H41.300Q42.2 4.4 42.3 5.400L42.7 11.500H38.300Z" fill="#141b26" opacity=".82"/>'+
    '<path d="M33 4.400H37V19.8H33Z" fill="#141b26" opacity=".55"/><path d="M35 4.400V19.8" stroke="#f8c545" stroke-width=".7"/><path d="M12.8 4.400V9.8M21.8 4.400V9.8" stroke="#f8c545" stroke-width="1.4"/>'+
    '<path d="M5.8 5.600H10.500M15 5.600H19.5" stroke="#fff" stroke-width=".8" stroke-linecap="round" opacity=".45"/><rect x="1.3" y="20" width="43.3" height="2" rx="1" fill="#000" opacity=".16"/><circle cx="43.3" cy="17" r="1.2" fill="#fff"/>'+
    '<text x="17.3" y="18.8" text-anchor="middle" font-size="'+(s.length>2?9.4:10.4)+'" fill="#15202c">'+e(s)+'</text></svg>';};
})();
