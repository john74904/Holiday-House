/* Finds the subject of a photo, entirely on this device: nothing is uploaded.
   Face search: picojs and its "facefinder" data by Nenad Markus, MIT License (text below).
The MIT License

Copyright (c) 2013 Nenad Markus

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in
all copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN
THE SOFTWARE.*/
/* This library is released under the MIT license, see https://github.com/nenadmarkus/picojs */
var pico = {};

pico.unpack_cascade = function(bytes)
{
	//
	 var dview = new DataView(new ArrayBuffer(4));
	/*
		we skip the first 8 bytes of the cascade file
		(cascade version number and some data used during the learning process)
	*/
	 var p = 8;
	/*
		read the depth (size) of each tree first: a 32-bit signed integer
	*/
	dview.setUint8(0, bytes[p+0]), dview.setUint8(1, bytes[p+1]), dview.setUint8(2, bytes[p+2]), dview.setUint8(3, bytes[p+3]);
	 var tdepth = dview.getInt32(0, true);
	p = p + 4
	/*
		next, read the number of trees in the cascade: another 32-bit signed integer
	*/
	dview.setUint8(0, bytes[p+0]), dview.setUint8(1, bytes[p+1]), dview.setUint8(2, bytes[p+2]), dview.setUint8(3, bytes[p+3]);
	 var ntrees = dview.getInt32(0, true);
	p = p + 4
	/*
		read the actual trees and cascade thresholds
	*/
	 var tcodes_ls = [];
	 var tpreds_ls = [];
	 var thresh_ls = [];
	for( var t=0; t<ntrees; ++t)
	{
		// read the binary tests placed in internal tree nodes
		Array.prototype.push.apply(tcodes_ls, [0, 0, 0, 0]);
		Array.prototype.push.apply(tcodes_ls, bytes.slice(p, p+4*Math.pow(2, tdepth)-4));
		p = p + 4*Math.pow(2, tdepth)-4;
		// read the prediction in the leaf nodes of the tree
		for( var i=0; i<Math.pow(2, tdepth); ++i)
		{
			dview.setUint8(0, bytes[p+0]), dview.setUint8(1, bytes[p+1]), dview.setUint8(2, bytes[p+2]), dview.setUint8(3, bytes[p+3]);
			tpreds_ls.push(dview.getFloat32(0, true));
			p = p + 4;
		}
		// read the threshold
		dview.setUint8(0, bytes[p+0]), dview.setUint8(1, bytes[p+1]), dview.setUint8(2, bytes[p+2]), dview.setUint8(3, bytes[p+3]);
		thresh_ls.push(dview.getFloat32(0, true));
		p = p + 4;
	}
	 var tcodes = new Int8Array(tcodes_ls);
	 var tpreds = new Float32Array(tpreds_ls);
	 var thresh = new Float32Array(thresh_ls);
	/*
		construct the classification function from the read data
	*/
	function classify_region(r, c, s, pixels, ldim)
	{
		 r = 256*r;
		 c = 256*c;
		  var root = 0;
		  var o = 0.0;
		  var pow2tdepth = Math.pow(2, tdepth) >> 0; // '>>0' transforms this number to int

		 for( var i=0; i<ntrees; ++i)
		 {
			 var idx = 1;
			for( var j=0; j<tdepth; ++j)
				// we use '>> 8' here to perform an integer division: this seems important for performance
				idx = 2*idx + (pixels[((r+tcodes[root + 4*idx + 0]*s) >> 8)*ldim+((c+tcodes[root + 4*idx + 1]*s) >> 8)]<=pixels[((r+tcodes[root + 4*idx + 2]*s) >> 8)*ldim+((c+tcodes[root + 4*idx + 3]*s) >> 8)]);

			 o = o + tpreds[pow2tdepth*i + idx-pow2tdepth];

			 if(o<=thresh[i])
				 return -1;

			 root += 4*pow2tdepth;
		}
		return o - thresh[ntrees-1];
	}
	/*
		we're done
	*/
	return classify_region;
}

pico.run_cascade = function(image, classify_region, params)
{
	 var pixels = image.pixels;
	 var nrows = image.nrows;
	 var ncols = image.ncols;
	 var ldim = image.ldim;

	 var shiftfactor = params.shiftfactor;
	 var minsize = params.minsize;
	 var maxsize = params.maxsize;
	 var scalefactor = params.scalefactor;

	 var scale = minsize;
	 var detections = [];

	while(scale<=maxsize)
	{
		 var step = Math.max(shiftfactor*scale, 1) >> 0; // '>>0' transforms this number to int
		 var offset = (scale/2 + 1) >> 0;

		for( var r=offset; r<=nrows-offset; r+=step)
			for( var c=offset; c<=ncols-offset; c+=step)
			{
				 var q = classify_region(r, c, scale, pixels, ldim);
				if (q > 0.0)
					detections.push([r, c, scale, q]);
			}
		
		scale = scale*scalefactor;
	}

    return detections;
}

pico.cluster_detections = function(dets, iouthreshold)
{
	/*
		sort detections by their score
	*/
	dets = dets.sort(function(a, b) {
		return b[3] - a[3];
	});
	/*
		this helper function calculates the intersection over union for two detections
	*/
	function calculate_iou(det1, det2)
	{
		// unpack the position and size of each detection
		 var r1=det1[0], c1=det1[1], s1=det1[2];
		 var r2=det2[0], c2=det2[1], s2=det2[2];
		// calculate detection overlap in each dimension
		 var overr = Math.max(0, Math.min(r1+s1/2, r2+s2/2) - Math.max(r1-s1/2, r2-s2/2));
		 var overc = Math.max(0, Math.min(c1+s1/2, c2+s2/2) - Math.max(c1-s1/2, c2-s2/2));
		// calculate and return IoU
		return overr*overc/(s1*s1+s2*s2-overr*overc);
	}
	/*
		do clustering through non-maximum suppression
	*/
	 var assignments = new Array(dets.length).fill(0);
	 var clusters = [];
	for( var i=0; i<dets.length; ++i)
	{
		// is this detection assigned to a cluster?
		if(assignments[i]==0)
		{
			// it is not:
			// now we make a cluster out of it and see whether some other detections belong to it
			 var r=0.0, c=0.0, s=0.0, q=0.0, n=0;
			for( var j=i; j<dets.length; ++j)
				if(calculate_iou(dets[i], dets[j])>iouthreshold)
				{
					assignments[j] = 1;
					r = r + dets[j][0];
					c = c + dets[j][1];
					s = s + dets[j][2];
					q = q + dets[j][3];
					n = n + 1;
				}
			// make a cluster representative
			clusters.push([r/n, c/n, s/n, q]);
		}
	}

	return clusters;
}


/* returns {x0,y0,x1,y1,face} as fractions of the picture */
var subjectOf=(function(){
  var classify=null,loading=null;
  function ready(){
    if(classify)return Promise.resolve();
    if(!loading)loading=fetch("facefinder.bin").then(function(r){if(!r.ok)throw 0;return r.arrayBuffer();})
      .then(function(b){classify=pico.unpack_cascade(new Int8Array(b));}).catch(function(){loading=null;});
    return loading;
  }
  function gray(im,long){
    var k=long/Math.max(im.naturalWidth,im.naturalHeight),w=Math.round(im.naturalWidth*k),h=Math.round(im.naturalHeight*k);
    var c=document.createElement("canvas");c.width=w;c.height=h;var x=c.getContext("2d");x.drawImage(im,0,0,w,h);
    var d=x.getImageData(0,0,w,h).data,g=new Uint8Array(w*h);
    for(var i=0;i<g.length;i++)g[i]=(2*d[4*i]+7*d[4*i+1]+d[4*i+2])/10;
    return {w:w,h:h,g:g,d:d};
  }
  function faces(im){
    var p=gray(im,400),m=Math.min(p.w,p.h);
    var det=pico.run_cascade({pixels:p.g,nrows:p.h,ncols:p.w,ldim:p.w},classify,{shiftfactor:0.1,minsize:Math.max(20,m*0.07),maxsize:m*0.95,scalefactor:1.12});
    det=pico.cluster_detections(det,0.2).sort(function(a,b){return b[3]-a[3];});
    if(!det.length||det[0][3]<MIN)return null;
    /* keep clear faces that are in the same league as the best one */
    det=det.filter(function(f){return f[3]>=MIN&&f[3]>=det[0][3]*0.15;});
    var b={x0:1,y0:1,x1:0,y1:0,face:1,n:det.length,q:Math.round(det[0][3])};
    det.forEach(function(f){var s=f[2]/2;
      b.x0=Math.min(b.x0,(f[1]-s)/p.w);b.x1=Math.max(b.x1,(f[1]+s)/p.w);
      b.y0=Math.min(b.y0,(f[0]-s*1.35)/p.h);b.y1=Math.max(b.y1,(f[0]+s*1.15)/p.h);});
    return b;
  }
  /* no face found (profiles, dogs, places): find the one spot that stands out most, by crisp
     detail and by colour unlike the rest of the picture, then the patch around it */
  function standout(im){
    var p=gray(im,288),B=6,gw=Math.floor(p.w/B),gh=Math.floor(p.h/B),n=gw*gh,x,y,i,k,e=new Float32Array(n),rg=new Float32Array(n),yb=new Float32Array(n),lum=new Float32Array(n),a=[0,0,0];
    for(y=1;y<gh*B-1;y++)for(x=1;x<gw*B-1;x++){
      i=y*p.w+x;k=((y/B)|0)*gw+((x/B)|0);var r=p.d[4*i],g=p.d[4*i+1],b=p.d[4*i+2];
      e[k]+=Math.min(60,Math.abs(4*p.g[i]-p.g[i-1]-p.g[i+1]-p.g[i-p.w]-p.g[i+p.w]));rg[k]+=r-g;yb[k]+=(r+g)/2-b;lum[k]+=p.g[i];}
    for(k=0;k<n;k++){e[k]/=B*B;rg[k]/=B*B;yb[k]/=B*B;lum[k]/=B*B;a[0]+=rg[k]/n;a[1]+=yb[k]/n;a[2]+=lum[k]/n;}
    var v=new Float32Array(n);
    for(k=0;k<n;k++){x=((k%gw)+.5)/gw*2-1;y=(((k/gw)|0)+.5)/gh*2-1;
      var far=Math.sqrt((rg[k]-a[0])*(rg[k]-a[0])+(yb[k]-a[1])*(yb[k]-a[1]))+Math.abs(lum[k]-a[2])*0.25;
      v[k]=(4+e[k])*far*(1-0.35*x*x-0.2*y*y);}
    /* soften twice so one bright speck can't win */
    var R=Math.max(1,Math.round(Math.min(gw,gh)*0.09));
    function soft(s,step,len,lines,jump){var o=new Float32Array(n);for(var q=0;q<lines;q++)for(var t=0;t<len;t++){var c=0,m=0;
      for(var z=-R;z<=R;z++){var u=t+z;if(u>=0&&u<len){c+=s[q*jump+u*step];m++;}}o[q*jump+t*step]=c/m;}return o;}
    for(i=0;i<2;i++)v=soft(soft(v,1,gw,gh,gw),gw,gh,gw,1);
    var best=0;for(k=1;k<n;k++)if(v[k]>v[best])best=k;
    /* grow outwards from the peak while it's still at least 60% as strong */
    var cut=v[best]*0.6,seen={},todo=[best],x0=gw,x1=0,y0=gh,y1=0;seen[best]=1;
    while(todo.length){k=todo.pop();x=k%gw;y=(k/gw)|0;x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y);
      [x>0?k-1:-1,x<gw-1?k+1:-1,y>0?k-gw:-1,y<gh-1?k+gw:-1].forEach(function(u){if(u>=0&&!seen[u]&&v[u]>=cut){seen[u]=1;todo.push(u);}});}
    return {x0:x0/gw,y0:y0/gh,x1:(x1+1)/gw,y1:(y1+1)/gh,face:0};
  }
  var MIN=12;
  return function(im){return ready().then(function(){return (classify&&faces(im))||standout(im);}).catch(function(){return null;});};
})();
