"use strict";
(() => {
 const hero=document.querySelector(".hero"),base=document.querySelector("#city-base"),fx=document.querySelector("#city-fx"),pulseButton=document.querySelector("#pulseButton");
 if(!hero||!base||!fx)return;
 const b=base.getContext("2d",{alpha:false}),f=fx.getContext("2d");if(!b||!f)return;
 const reduced=matchMedia("(prefers-reduced-motion: reduce)");
 let W=1366,H=900,D=1,scene=[],visible=true,frame=0,last=0,px=0,py=0,pointer=false,pulses=[],scanTarget=null,levels=0;
 const vec=(x,y,z)=>[x,y,z],dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],sub=(a,b)=>a.map((v,i)=>v-b[i]),cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],unit=a=>a.map(v=>v/Math.hypot(...a));
 const C=vec(28,-40,30),F=unit(sub(vec(0,0,14),C)),R=unit(cross(F,[0,0,1])),U=cross(R,F);
 const poster=new Image();poster.src="assets/city-cinematic.webp?v=3";
 function viewport(){const small=W<791;const scale=small?Math.max(W/1366,H*.64/900):Math.max(W/1366,H/900);return {scale,ox:small?W*.62-910*scale:(W-1366*scale)/2,oy:small?Math.max(0,H*.07-25*scale):Math.max(0,(H-900*scale)/2)}}
 function project(v){const d=sub(v,C),z=dot(d,F);if(z<3)return null;const t=viewport();return [t.ox+(910+1300*dot(d,R)/z)*t.scale,t.oy+(495-1300*dot(d,U)/z)*t.scale,z]}
 let seed=873122;
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 function buildWorld(){
  seed=873122;scene=[];
  for(let ix=-12;ix<=12;ix++)for(let iy=-12;iy<=12;iy++){
   const x=ix*2.7+.35*(rand()-.5),y=iy*2.7+.35*(rand()-.5),r=Math.hypot(x,y);
   if(r<3.6||rand()<.11)continue;
   const near=Math.max(0,1-r/22);
   const v=rand(),h=.45+rand()*2.6+Math.pow(near,2.1)*(4+15*Math.pow(v,1.8));
   const width=1.1+rand()*.82,depth=1.1+rand()*.85;
   scene.push({x,y,h,w:width,d:depth,lum:.15+near*.65,r,detail:rand(),type:"building"});
  }
  scene.push({x:6.5,y:5.5,h:14.8,w:1.75,d:1.7,lum:1,r:8.5,detail:.8,type:"beacon"});
  for(const [x,y,h,w,d] of [[-5.3,-1.7,12.1,1.6,1.55],[-3.4,6.3,14.2,1.45,1.55],[4.4,-5.7,11.3,1.35,1.5],[1.9,6.4,12.9,1.55,1.55],[-5.7,2.9,10.5,1.75,1.6],[5.3,-1.6,9.3,1.4,1.9],[-8.3,5.1,8.9,1.9,1.5],[2.65,-4.8,11.8,1.35,1.55],[7.6,-4.9,8.5,1.5,1.8]]){scene=scene.filter(q=>Math.hypot(q.x-x,q.y-y)>1.65);scene.push({x,y,h,w,d,lum:.95,r:Math.hypot(x,y),detail:.87,type:'building'})}
  scene.push({x:-2.2,y:4.7,h:11.2,w:1.65,d:1.65,lum:.8,r:5,detail:.8,type:"building"});
  scene.push({x:0,y:0,h:28.1,w:3.1,d:2.9,lum:1.2,r:0,detail:1,type:"tower"});
  scene.sort((a,b)=>dot(sub([b.x,b.y,b.h*.20],C),F)-dot(sub([a.x,a.y,a.h*.20],C),F));
 }
 if(Array.isArray(window.LUMENVA_CITY_GEOMETRY)){scene=window.LUMENVA_CITY_GEOMETRY;}else buildWorld();
 function polygon(ctx,points,fill,stroke,width=1){if(points.some(p=>!p))return;ctx.beginPath();ctx.moveTo(points[0][0],points[0][1]);for(let i=1;i<points.length;i++)ctx.lineTo(points[i][0],points[i][1]);ctx.closePath();if(fill){ctx.fillStyle=fill;ctx.fill()}if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=width;ctx.stroke()}}
 function line(ctx,points,color,width=.6){if(points.length<2||points.some(p=>!p))return;ctx.beginPath();ctx.moveTo(points[0][0],points[0][1]);for(let i=1;i<points.length;i++)ctx.lineTo(points[i][0],points[i][1]);ctx.strokeStyle=color;ctx.lineWidth=width;ctx.stroke()}
 function worldLine(ctx,arr,c,w){line(ctx,arr.map(project),c,w)}
 function box(q,z=0){return [[q.x-q.w/2,q.y-q.d/2,z],[q.x+q.w/2,q.y-q.d/2,z],[q.x+q.w/2,q.y+q.d/2,z],[q.x-q.w/2,q.y+q.d/2,z]]}
 function boxFaces(ctx,q,active=0){
  const A=box(q).map(project),B=box(q,q.h).map(project);if(A.some(p=>!p)||B.some(p=>!p))return;
  const lum=q.lum||.2,alpha=active?(.40+active*.5):(.14+lum*.59);
  const stroke="rgba(110,142,181,"+alpha.toFixed(3)+")",fine="rgba(110,142,181,"+(alpha*.63).toFixed(3)+")";
  const fill=active?"rgba(23,38,56,.78)":"rgba(11,13,16,.91)";
  polygon(ctx,[A[3],A[0],B[0],B[3]],fill,stroke,.55);
  polygon(ctx,[A[0],A[1],B[1],B[0]],fill,stroke,.65);
  polygon(ctx,[A[1],A[2],B[2],B[1]],active?"rgba(20,36,55,.73)":"rgba(12,14,18,.96)",stroke,.65);
  polygon(ctx,B,active?"rgba(34,53,75,.62)":"rgba(18,22,28,.94)",stroke,.8);
  if(q.h>1.3 && (q.r<21||active)){
   let fl=Math.min(19,Math.max(1,Math.floor(q.h/.48)));
   for(let j=1;j<fl;j++){const v=box(q,q.h*j/fl).map(project);line(ctx,[v[0],v[1],v[2]],fine,.43)}
   if(q.h>3.5){for(let j of [.33,.66]){const xx=q.x-q.w/2+q.w*j;worldLine(ctx,[[xx,q.y-q.d/2,0],[xx,q.y-q.d/2,q.h]],fine,.44);const yy=q.y-q.d/2+q.d*j;worldLine(ctx,[[q.x+q.w/2,yy,0],[q.x+q.w/2,yy,q.h]],fine,.44)}}
   if(q.detail>.63){const roof={...q,w:q.w*.56,d:q.d*.59};polygon(ctx,box(roof,q.h+.10).map(project),null,fine,.62);if(q.h>6){worldLine(ctx,[[q.x,q.y,q.h],[q.x,q.y,q.h+.65]],stroke,.7);polygon(ctx,box(roof,q.h-.16).map(project),null,stroke,.55)}}
  }
  if(active){ctx.save();ctx.shadowBlur=10*D;ctx.shadowColor="#8aaed8";line(ctx,[B[0],B[1],B[2]],"rgba(166,201,246,.85)",1.05);ctx.restore()}
 }
 function ring(z){
  const t=z/28.1,angle=.17+Math.sin(t*Math.PI)*.74+t*.57;
  const wide=1.46*(1-.32*t)+.15*Math.sin(t*7),deep=1.27*(1-.36*t);
  return [[-wide,-deep],[wide,-deep],[wide,deep],[-wide,deep]].map(([x,y])=>[x*Math.cos(angle)-y*Math.sin(angle)+.35*Math.sin(t*5.2),x*Math.sin(angle)+y*Math.cos(angle)+.25*Math.sin(t*3.1),z])
 }
 function tower(ctx){
  const n=62;let stacks=[];
  for(let k=0;k<=n;k++){let z=28.1*k/n;stacks.push(ring(z))}
  for(let k=0;k<n;k++){
   let l=stacks[k].map(project),h=stacks[k+1].map(project);
   for(let j of [0,1,2]){let t=(j+1)%4;polygon(ctx,[l[j],l[t],h[t],h[j]],"rgba(12,19,29,.92)","rgba(123,158,195,.26)",.45)}
  }
  // Individually projected floor slabs and twisting vertical fins.
  let pg=stacks.map(x=>x.map(project));
  ctx.save();ctx.shadowBlur=6*D;ctx.shadowColor="#6e8eb5";
  for(let k=0;k<=n;k++){
   const q=pg[k];polygon(ctx,q,null,k%6===0?"rgba(185,211,243,.87)":"rgba(123,160,197,.64)",k%6===0?.85:.52)
  }
  for(let j=0;j<4;j++){line(ctx,pg.map(a=>a[j]),"rgba(170,204,238,.96)",1.22)}
  for(let j=0;j<4;j++)for(let v of [.33,.66]){
   let pts=stacks.map(a=>project(a[j].map((p,i)=>p*(1-v)+a[(j+1)%4][i]*v)));
   line(ctx,pts,"rgba(134,177,221,.62)",.58);
  }
  // diagonal braces add restrained engineering detail.
  for(let k=1;k<n-5;k+=5){line(ctx,[pg[k][0],pg[k+5][1]],"rgba(166,199,230,.65)",.8);line(ctx,[pg[k][1],pg[k+5][2]],"rgba(140,179,214,.55)",.64)}
  const apex=project([0,0,31.0]),tip=project([0,0,32.6]),top=pg[n];
  for(let corner of top)line(ctx,[corner,apex],"rgba(158,194,228,.7)",.7);
  line(ctx,[apex,tip],"rgba(204,231,255,.92)",1.25);
  for(const z of [27.9,29.3,30.35]){worldLine(ctx,[[-2.65,0,z],[2.65,0,z]],"rgba(110,142,181,.9)",1.0);worldLine(ctx,[[0,-2.45,z],[0,2.45,z]],"rgba(145,182,224,.8)",.8)}
  ctx.restore();
  [tip,project([0,0,31.3]),project([0,0,30.3])].forEach((p,i)=>{if(!p)return;glow(ctx,p[0],p[1],i===0?10:4,"rgba(155,201,244,.7)")});
 }
 function beaconLight(ctx,q,alpha=.86){
 const lo=box(q,q.h*.12).map(project),hi=box(q,q.h*.81).map(project);if(lo.some(p=>!p)||hi.some(p=>!p))return;
 let grd=ctx.createLinearGradient(0,hi[0][1],0,lo[0][1]);grd.addColorStop(0,"rgba(110,142,181,0)");grd.addColorStop(.33,"rgba(110,142,181,"+(alpha*.18)+")");grd.addColorStop(.62,"rgba(110,142,181,"+(alpha*.68)+")");grd.addColorStop(.87,"rgba(155,191,231,"+(alpha*.42)+")");grd.addColorStop(1,"rgba(110,142,181,0)");
 ctx.save();ctx.globalCompositeOperation="screen";polygon(ctx,[lo[0],lo[1],hi[1],hi[0]],grd,null);polygon(ctx,[lo[1],lo[2],hi[2],hi[1]],grd,null);
 ctx.shadowColor="#6e8eb5";ctx.shadowBlur=15*D;for(let i=0;i<17;i++){const z=q.h*(.15+i*.035),p=box(q,z).map(project),a=Math.max(.12,1-Math.abs(i-8)/9)*alpha;line(ctx,[p[0],p[1],p[2]],"rgba(160,198,241,"+(a*.65)+")",.75)}
 ctx.shadowBlur=12*D;line(ctx,[lo[1],hi[1]],"rgba(164,209,255,"+alpha+")",1.3);ctx.restore();
 }
 function glow(ctx,x,y,r,color){let g=ctx.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,color);g.addColorStop(.24,"rgba(110,142,181,.25)");g.addColorStop(1,"rgba(110,142,181,0)");ctx.fillStyle=g;ctx.fillRect(x-r,y-r,r*2,r*2)}
 function lightBeam(ctx,x,y,tx,ty,spread){ctx.save();ctx.filter='blur(12px)';let g=ctx.createLinearGradient(x,y,tx,ty);g.addColorStop(0,"rgba(110,142,181,.20)");g.addColorStop(.65,"rgba(110,142,181,.060)");g.addColorStop(1,"rgba(110,142,181,0)");ctx.fillStyle=g;ctx.beginPath();ctx.moveTo(x-3,y);ctx.lineTo(tx-spread,ty);ctx.lineTo(tx+spread,ty);ctx.lineTo(x+3,y);ctx.closePath();ctx.fill();ctx.restore()}
 function drawBase(){
  b.setTransform(D,0,0,D,0,0);
  if(poster.complete && poster.naturalWidth){
    b.fillStyle="#0a0a0d";b.fillRect(0,0,W,H);
    const t=viewport();b.drawImage(poster,t.ox,t.oy,1366*t.scale,900*t.scale);
    hero.dataset.buildings=String(scene.length);return;
  }
  let bg=b.createLinearGradient(0,0,0,H);bg.addColorStop(0,"#09090b");bg.addColorStop(.48,"#101014");bg.addColorStop(1,"#07070a");b.fillStyle=bg;b.fillRect(0,0,W,H);
  let haze=b.createRadialGradient(W*.68,H*.58,0,W*.68,H*.6,W*.5);haze.addColorStop(0,"rgba(86,110,142,.11)");haze.addColorStop(1,"rgba(0,0,0,0)");b.fillStyle=haze;b.fillRect(0,0,W,H);
  for(const [x,y,tx,ty,sp] of [[.54,.75,.49,-.13,.061],[.78,.74,1.01,.04,.055],[.66,.59,.65,-.08,.031]])lightBeam(b,W*x,H*y,W*tx,H*ty,W*sp);
  // street grid is projected in the same 3-dimensional coordinate space.
  for(let i=-13;i<=13;i++){const n=i*2.7;worldLine(b,[[n,-38,.02],[n,38,.02]],"rgba(110,142,181,.105)",.48);worldLine(b,[[-38,n,.02],[38,n,.02]],"rgba(110,142,181,.105)",.48)}
  for(let i=-12;i<=12;i++)for(let j=-12;j<=12;j++){if((i+j)%3!==0)continue;const p=project([i*2.7+1.3,j*2.7+1.3,.04]);if(p&&p[0]>=0&&p[0]<=W&&p[1]>=0&&p[1]<=H){b.fillStyle="rgba(130,159,192,.27)";b.fillRect(p[0],p[1],.85,.85)}}
  let count=0;for(const q of scene){const p=project([q.x,q.y,q.h]);if(!p||p[0]<-W*.2||p[0]>W*1.2||p[1]>H+100)continue;if(q.type==="tower")tower(b);else boxFaces(b,q);count++}
  levels=count;hero.dataset.buildings=String(count);
  const beacon=scene.find(q=>q.type==="beacon");if(beacon){boxFaces(b,beacon,.44);beaconLight(b,beacon,.90);const p=project([beacon.x,beacon.y,beacon.h*.65]);if(p){glow(b,p[0],p[1],W*.07,"rgba(125,170,215,.70)");glow(b,p[0],p[1]+35,W*.045,"rgba(125,170,215,.55)")}}
  seed=9871;for(let i=0;i<110;i++){let x=rand()*W,y=rand()*H*.80,a=.08+rand()*.15;b.fillStyle="rgba(162,185,213,"+a+")";b.fillRect(x,y,rand()>.96?1.7:.7,rand()>.96?1.7:.7)}
  // fine edge fog naturally gives the copy area contrast.
  const fog=b.createLinearGradient(0,H,0,H*.53);fog.addColorStop(0,"rgba(0,0,0,.35)");fog.addColorStop(1,"rgba(0,0,0,0)");b.fillStyle=fog;b.fillRect(0,0,W,H);
 }
 poster.addEventListener("load",()=>{drawBase();request()});
 function resize(){const r=hero.getBoundingClientRect();W=Math.max(1,Math.round(r.width));H=Math.max(1,Math.round(r.height));D=Math.min(1.5,devicePixelRatio||1);for(const c of [base,fx]){c.width=Math.round(W*D);c.height=Math.round(H*D)}drawBase();request()}
 function closest(x,y){let best=null,min=Infinity;for(const q of scene){if(q.type==="tower")continue;let p=project([q.x,q.y,q.h*.61]);if(!p||p[0]<0||p[0]>W||p[1]<0||p[1]>H)continue;const d=Math.hypot(x-p[0],y-p[1]);if(d<min&&d<160){best=q;min=d}}return best}
 function request(){if(!frame)frame=requestAnimationFrame(render)}
 function pulseAt(x,y){if(reduced.matches||document.documentElement.dataset.motion==="off")return;const q=closest(x,y)||scene.find(q=>q.type==="beacon");pulses.push({x:q?.x||0,y:q?.y||0,start:performance.now()});hero.dataset.pulses=String((Number(hero.dataset.pulses)||0)+1);request()}
 function render(now){frame=0;if(!visible)return;f.setTransform(D,0,0,D,0,0);
  if(reduced.matches||document.documentElement.dataset.motion==="off"){f.clearRect(0,0,W,H);return}
  if(now-last<29){request();return}last=now;f.clearRect(0,0,W,H);
  let q=pointer?closest(px,py):scene.find(q=>q.type==="beacon");if(q){const a=.42+Math.sin(now*.0018)*.15;
   f.save();f.shadowColor="#8fb9e7";f.shadowBlur=10*D;
   const low=box(q).map(project),top=box(q,q.h).map(project);
   for(let j=0;j<4;j++)line(f,[low[j],top[j]],"rgba(158,201,246,"+a+")",.92);
   polygon(f,top,null,"rgba(175,213,252,"+(a+.2)+")",.8);
   for(let i=1;i<Math.floor(q.h/.55);i++){let p=box(q,i*.55).map(project);line(f,[p[0],p[1],p[2]],"rgba(150,185,225,"+(a*.28)+")",.52)}
   f.restore();
   const p=project([q.x,q.y,q.h*.65]);if(p)glow(f,p[0],p[1],Math.min(50,W*.035),"rgba(146,189,233,.32)")
  }
  // illuminated scan sweeps across the city floor.
  const scanZ=(now*.0011)%28-14;let p1=project([-17,scanZ,.06]),p2=project([17,scanZ,.06]);if(p1&&p2){f.save();f.shadowColor="#6e8eb5";f.shadowBlur=7*D;line(f,[p1,p2],"rgba(110,142,181,.22)",1);f.restore()}
  if(pointer){f.beginPath();f.arc(px,py,15,0,Math.PI*2);f.strokeStyle="rgba(151,187,224,.36)";f.lineWidth=.8;f.stroke()}
  pulses=pulses.filter(p=>now-p.start<1800);
  for(const p of pulses){let s=(now-p.start)/1800,r=s*24,a=(1-s)*.62,pts=[];for(let j=0;j<=96;j++){const t=2*Math.PI*j/96;pts.push(project([p.x+r*Math.cos(t),p.y+r*Math.sin(t),.1]))}f.save();f.shadowBlur=12*D;f.shadowColor="#6e8eb5";line(f,pts,"rgba(158,198,238,"+a+")",1.3);f.restore()}
  request();
 }
 hero.addEventListener("pointermove",e=>{const r=hero.getBoundingClientRect();px=e.clientX-r.left;py=e.clientY-r.top;pointer=e.pointerType!=="touch";hero.dataset.scan=String(Math.round(px))+","+Math.round(py);request()},{passive:true});
 hero.addEventListener("pointerleave",()=>{pointer=false;request()},{passive:true});hero.addEventListener("pointerdown",e=>{if(e.target.closest("a,button,input,select,textarea"))return;const r=hero.getBoundingClientRect();pulseAt(e.clientX-r.left,e.clientY-r.top)},{passive:true});
 pulseButton?.addEventListener("click",()=>pulseAt(W*.76,H*.67));new ResizeObserver(resize).observe(hero);new IntersectionObserver(es=>{visible=es[0].isIntersecting;if(visible)request()},{rootMargin:"50px"}).observe(hero);new MutationObserver(request).observe(document.documentElement,{attributes:true,attributeFilter:["data-motion"]});reduced.addEventListener("change",request);resize();
})();
