/* Camera choreography shared by the software projection and WebGL renderer.
   Coordinates are original 3D world-space positions, not image transforms. */
(() => {
 "use strict";
 const mix=(a,b,t)=>a+(b-a)*t,clamp=x=>Math.max(0,Math.min(1,x));
 const smooth=(a,b,x)=>{const t=clamp((x-a)/(b-a));return t*t*(3-2*t)};
 const keys=[
  {p:0,eye:[28,-40,30],look:[0,0,14],anchor:[.6662,.55],focal:1300},
  {p:.22,eye:[24,-34,29],look:[0,0,14.7],anchor:[.64,.55],focal:1300},
  {p:.49,eye:[13,-24,29.5],look:[0,0,20.2],anchor:[.56,.54],focal:1300},
  {p:.76,eye:[1.5,-14,31],look:[0,0,25.3],anchor:[.51,.53],focal:1300},
  {p:1,eye:[-8,-9.6,32],look:[0,0,29],anchor:[.50,.50],focal:1300}
 ];
 function spline(a,b,c,d,t){return .5*((2*b)+(-a+c)*t+(2*a-5*b+4*c-d)*t*t+(-a+3*b-3*c+d)*t*t*t)}
 function at(p){p=clamp(p);let i=0;while(i<keys.length-2 && p>keys[i+1].p)i++;let a=keys[Math.max(0,i-1)],b=keys[i],c=keys[i+1],d=keys[Math.min(i+2,keys.length-1)],t=(p-b.p)/(c.p-b.p);
  return {eye:b.eye.map((x,j)=>spline(a.eye[j],x,c.eye[j],d.eye[j],t)),look:b.look.map((x,j)=>spline(a.look[j],x,c.look[j],d.look[j],t)),anchor:b.anchor.map((x,j)=>spline(a.anchor[j],x,c.anchor[j],d.anchor[j],t)),focal:mix(b.focal,c.focal,t),progress:p,text:1-smooth(.025,.43,p),rail:1-smooth(.015,.25,p),poster:1-smooth(0,.085,p),exit:smooth(.80,1,p)};
 }
 function frame(w,h,p){const q=at(p),mobile=w<791,s=mobile?Math.max(w/1366,h*.64/900):Math.max(w/1366,h/900);
  let cx=mobile?w*mix(.62,.50,smooth(0,.72,p)):w*q.anchor[0],cy=mobile?Math.max(h*.07,0)+(495-25)*s+h*.06*smooth(0,.7,p):h*q.anchor[1];
  // At the opening, exactly match the photographic projection's cover crop.
  const ox=mobile?w*.62-910*s:(w-1366*s)/2,oy=mobile?Math.max(0,h*.07-25*s):Math.max(0,(h-900*s)/2);
  const a=smooth(0,.18,p);cx=mix(ox+910*s,cx,a);cy=mix(oy+495*s,cy,a);
  return {...q,scale:s,cx,cy,ox,oy,pixelFocal:q.focal*s};
 }
 window.LUMENVA_CAMERA={at,frame,smooth};
})();
