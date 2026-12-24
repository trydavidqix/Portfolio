"use strict";
(() => {
 const hero=document.querySelector(".hero"),stage=document.querySelector("#heroStage"),gpuCanvas=document.querySelector("#city-gpu"),base=document.querySelector("#city-base"),fx=document.querySelector("#city-fx"),pulseButton=document.querySelector("#pulseButton");
 if(!hero||!stage||!base||!fx||!window.LUMENVA_CAMERA)return;
 const b=base.getContext("2d",{alpha:true}),f=fx.getContext("2d");if(!b||!f)return;
 const reduced=matchMedia("(prefers-reduced-motion: reduce)");
 let W=1366,H=900,D=1,scene=[],visible=true,frame=0,last=0,px=0,py=0,pointer=false,pulses=[],levels=0,progress=0,target=0,drawnProgress=-1,cameraState=null,gpu=null,dirty=true,lastRender=0;
 const vec=(x,y,z)=>[x,y,z],dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],sub=(a,b)=>a.map((v,i)=>v-b[i]),cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],unit=a=>a.map(v=>v/Math.hypot(...a));
 let C=vec(28,-40,30),F=unit(sub(vec(0,0,14),C)),R=unit(cross(F,[0,0,1])),U=cross(R,F);
 const poster=new Image();poster.src="assets/city-volume/000.webp?v=5";
 const frames=new Array(31),ready=new Set();let filmFailed=false;
 function loadFrame(i){if(i<0||i>30||frames[i])return;const im=new Image();frames[i]=im;im.decoding="async";im.onload=()=>{ready.add(i);if(Math.abs(progress*30-i)<2.5){dirty=true;request()}};im.onerror=()=>{filmFailed=true;dirty=true;request()};im.src="assets/city-volume/"+String(i).padStart(3,"0")+".webp?v=5"}
 loadFrame(0);loadFrame(1);loadFrame(2);
 let preloadStarted=false;
 function preloadFlight(){if(preloadStarted)return;preloadStarted=true;for(let i=3;i<31;i++)loadFrame(i)}
 function idlePreload(){if(!gpu)preloadFlight()}
 poster.addEventListener("load",()=>{if("requestIdleCallback" in window)window.requestIdleCallback(idlePreload,{timeout:1300});else window.setTimeout(idlePreload,850)});
 const frameAt=(i)=>{if(ready.has(i))return i;for(let j=1;j<=30;j++){if(ready.has(i-j))return i-j;if(ready.has(i+j))return i+j}return -1};
 function paintFilm(p,t){
  const n=Math.max(0,Math.min(30,p*30)),a=Math.round(n),z=Math.min(30,a+1);
  for(let i=a-2;i<=z+3;i++)loadFrame(i);
  const k=frameAt(a);if(k<0)return false;const ref=camera.frame(960,632,k/30),scale=t.pixelFocal/ref.pixelFocal,ox=t.cx-ref.cx*scale,oy=t.cy-ref.cy*scale;
  b.fillStyle="#0a0c12";b.fillRect(0,0,W,H);
  b.drawImage(frames[k],ox,oy,960*scale,632*scale);
  hero.dataset.frame=String(k);hero.dataset.sceneCount=String(scene.length);hero.dataset.workstations="384";hero.dataset.cityLit=String(scene.filter(q=>q.type!=="tower").length);hero.dataset.renderer="blender3d-scroll";return true;
 }
 const camera=window.LUMENVA_CAMERA;
 const readout=document.querySelector("#flightReadout"),flightPhase=document.querySelector("#flightPhase"),flightHint=document.querySelector("#flightHint"),flightPercent=document.querySelector("#flightPercent");
 const disabled=()=>document.documentElement.dataset.motion==="off"||(reduced.matches&&document.documentElement.dataset.flightOptIn!=="true");
 function setCamera(p){
  cameraState=camera.frame(W,H,p);
  if(gpu&&pointer&&!disabled()&&p<.12){const f=1-camera.smooth(0,.12,p);
   const dx=(px/W-.5)*1.3*f,dy=(py/H-.5)*.8*f;
   cameraState.eye=[cameraState.eye[0]+dx,cameraState.eye[1]+dx*.55,cameraState.eye[2]+dy];
  }
  C=cameraState.eye;F=unit(sub(cameraState.look,C));R=unit(cross(F,[0,0,1]));U=cross(R,F);
  hero.dataset.progress=p.toFixed(3);hero.dataset.camera=C.map(v=>v.toFixed(2)).join(",");
  hero.dataset.cameraLook=cameraState.look.map(v=>v.toFixed(2)).join(",");
  stage.style.setProperty("--city-text",cameraState.text.toFixed(4));
  stage.style.setProperty("--city-rail",cameraState.rail.toFixed(4));
  stage.style.setProperty("--city-exit",cameraState.exit.toFixed(4));
  stage.style.setProperty("--city-lift",(-42*(1-cameraState.text)).toFixed(1)+"px");
  stage.dataset.hideText=String(cameraState.text<.04);
  stage.dataset.hideRail=String(cameraState.rail<.04);
  const show=p>.40&&p<.94&&!disabled();
  stage.style.setProperty("--flight-opacity",show?(camera.smooth(.41,.55,p)*(1-camera.smooth(.86,.94,p))).toFixed(3):"0");
  stage.style.setProperty("--flight-progress",p.toFixed(4));
  if(readout){const l=document.documentElement.lang,phase=p<.46?0:p<.78?1:2;
   const strings=l==="en"?["Approach","Workspaces","Panorama","SCROLL TO EXPLORE"]:l==="fr"?["Approche","Bureaux","Panorama","DÉFILER POUR EXPLORER"]:["Aproximação","Escritórios","Panorama","ROLE PARA EXPLORAR"];
   const levels=window.LUMENVA_MESH?.officeLevels(p)||[],lit=levels.filter(v=>v>.50).length;
   hero.dataset.officeLit=String(lit);hero.dataset.officeStates=levels.map(v=>v>.50?"1":"0").join("");
   const energy=window.LUMENVA_MESH?.cityLevels(p)||[],max=Math.max(...energy),crest=energy.indexOf(max);
   hero.dataset.cityEnergy=energy.map(v=>v.toFixed(3)).join(",");hero.dataset.cityEnergyBand=String(crest+1);hero.dataset.cityBands=String(energy.length);
   flightPhase.textContent=strings[phase];flightHint.textContent=phase===1?(l==="en"?lit+"/64 FLOORS LIT":l==="fr"?lit+"/64 ÉTAGES ÉCLAIRÉS":lit+"/64 ANDARES ACESOS"):strings[3];flightPercent.textContent=String(Math.round(p*100)).padStart(2,"0")+"%";
  }
 }
 function viewport(){return cameraState||camera.frame(W,H,0)}
 function project(v){const d=sub(v,C),z=dot(d,F);if(z<1.6)return null;const t=viewport();return [t.cx+t.pixelFocal*dot(d,R)/z,t.cy-t.pixelFocal*dot(d,U)/z,z]}
 function scrollTarget(){const range=Math.max(1,hero.offsetHeight-stage.clientHeight);target=disabled()?0:Math.max(0,Math.min(1,-hero.getBoundingClientRect().top/range));request()}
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
  const z=(A[0][2]+B[0][2])*.5,near=Math.exp(-((q.r/20)**2)),fog=Math.max(.07,Math.min(1,1.22-z/75)),isBeacon=q.type==="beacon";
  const alpha=active?(.40+active*.5):(.08+near*.74)*fog;
  const stroke="rgba(116,151,192,"+alpha.toFixed(3)+")",fine="rgba(103,141,184,"+(alpha*.62).toFixed(3)+")";
  const sides=[{i:0,j:1,n:[0,-1]},{i:1,j:2,n:[1,0]},{i:2,j:3,n:[0,1]},{i:3,j:0,n:[-1,0]}].filter(v=>(C[0]-q.x)*v.n[0]+(C[1]-q.y)*v.n[1]>0);
  const fill=isBeacon?"rgba(18,30,46,.97)":"rgba("+Math.round(9+near*4)+","+Math.round(12+near*5)+","+Math.round(16+near*6)+",.98)";
  for(const v of sides)polygon(ctx,[A[v.i],A[v.j],B[v.j],B[v.i]],fill,stroke,.65);
  polygon(ctx,B,isBeacon?"rgba(28,47,70,.93)":"rgba(17,21,28,.98)",stroke,.72);
  const tall=Math.abs(A[0][1]-B[0][1]);
  if(q.h>1.3 && (tall>25||isBeacon)){
   let fl=Math.min(43,Math.max(1,Math.floor(q.h/.36)));
   for(let j=1;j<fl;j++){const v=box(q,q.h*j/fl).map(project);let co=fine;
    if(isBeacon&&j>3&&j<fl*.74){const u=Math.sin((j-3)/(fl*.74-3)*Math.PI);co="rgba("+Math.round(102+85*u)+","+Math.round(151+63*u)+",247,"+(.32+.6*u).toFixed(3)+")"}
    for(const side of sides)line(ctx,[v[side.i],v[side.j]],co,isBeacon?.75:(j%4===0?.56:.4));
   }
   if(tall>58){for(const side of sides)for(let k of [.25,.5,.75]){const aa=A[side.i],ab=A[side.j],ba=B[side.i],bb=B[side.j];line(ctx,[[aa[0]*(1-k)+ab[0]*k,aa[1]*(1-k)+ab[1]*k],[ba[0]*(1-k)+bb[0]*k,ba[1]*(1-k)+bb[1]*k]],fine,.43)}}
   if(q.h>3.5){const roof={...q,w:q.w*.67,d:q.d*.67};const a=box(roof,q.h+.02).map(project),v=box(roof,q.h+.23).map(project);if(!a.some(p=>!p)&&!v.some(p=>!p)){for(const side of sides)polygon(ctx,[a[side.i],a[side.j],v[side.j],v[side.i]],fill,fine,.5);polygon(ctx,v,"rgba(22,27,34,.97)",stroke,.5)}if(q.detail>.72&&q.h>6)worldLine(ctx,[[q.x,q.y,q.h+.23],[q.x,q.y,q.h+.83]],stroke,.7)}
  }
  if(isBeacon){
   const lo=box(q,q.h*.12).map(project),hi=box(q,q.h*.77).map(project);
   if(!lo.some(p=>!p)&&!hi.some(p=>!p)){
    const g=ctx.createLinearGradient(0,hi[0][1],0,lo[0][1]);g.addColorStop(0,"rgba(99,155,221,0)");g.addColorStop(.38,"rgba(100,166,235,.26)");g.addColorStop(.59,"rgba(151,204,255,.62)");g.addColorStop(.88,"rgba(87,141,204,.18)");g.addColorStop(1,"rgba(85,139,201,0)");
    ctx.save();ctx.globalCompositeOperation="screen";
    for(const v of sides)polygon(ctx,[lo[v.i],lo[v.j],hi[v.j],hi[v.i]],g,null);
    ctx.shadowColor="#8fb9e7";ctx.shadowBlur=14*D;
    for(const side of sides)line(ctx,[lo[side.i],hi[side.i]],"rgba(176,216,255,.8)",1.0);
    ctx.restore()
   }
  }
 }
 function ring(z){
  const t=z/25.5,a=.06+.19*t+Math.sin(t*Math.PI)*.30;
  const w=2.27*(1-.24*t+.105*Math.sin(8*t))/2,b=2.05*(1-.25*t+.07*Math.sin(9*t))/2;
  return [[-w,-b],[w,-b],[w,b],[-w,b]].map(([x,y])=>[x*Math.cos(a)-y*Math.sin(a)+.11*Math.sin(t*5),x*Math.sin(a)+y*Math.cos(a),z])
 }
 function tower(ctx){
  const n=73;let stacks=[];
  for(let k=0;k<=n;k++){let z=25.5*k/n;stacks.push(ring(z))}
  for(let k=0;k<n;k++){
   let l=stacks[k].map(project),h=stacks[k+1].map(project);
   for(let j of [0,1,2,3]){let t=(j+1)%4;polygon(ctx,[l[j],l[t],h[t],h[j]],"rgba(9,15,23,.9)",null)}
  }
  // Individually projected floor slabs and twisting vertical fins.
  let pg=stacks.map(x=>x.map(project));
  ctx.save();ctx.shadowBlur=3*D;ctx.shadowColor="#6e8eb5";
  for(let k=0;k<=n;k++){
   const q=pg[k];polygon(ctx,q,null,k%4===0?"rgba(156,188,225,.76)":"rgba(103,146,193,.47)",k%4===0?.75:.45)
  }
  for(let j=0;j<4;j++){line(ctx,pg.map(a=>a[j]),j===1?"rgba(202,225,249,.95)":"rgba(123,168,216,.7)",j===1?1.12:.85)}
  for(let j=0;j<4;j++)for(let v of [.22,.45,.68,.85]){
   let pts=stacks.map(a=>project(a[j].map((p,i)=>p*(1-v)+a[(j+1)%4][i]*v)));
   line(ctx,pts,"rgba(134,177,221,.62)",.58);
  }
  // diagonal braces add restrained engineering detail.
  for(let k=1;k<n-5;k+=5){line(ctx,[pg[k][0],pg[k+5][1]],"rgba(166,199,230,.65)",.8);line(ctx,[pg[k][1],pg[k+5][2]],"rgba(140,179,214,.55)",.64)}
  const apex=project([0,0,27.15]),tip=project([0,0,31.5]),top=pg[n];
  for(let corner of top)line(ctx,[corner,apex],"rgba(158,194,228,.7)",.7);
  line(ctx,[apex,tip],"rgba(204,231,255,.92)",1.25);
  for(const z of [25.15,26.2,27.5]){worldLine(ctx,[[-2.65,0,z],[2.65,0,z]],"rgba(110,142,181,.9)",1.0);worldLine(ctx,[[0,-2.45,z],[0,2.45,z]],"rgba(145,182,224,.8)",.8)}
  ctx.restore();
  [tip,project([0,0,30]),project([0,0,29])].forEach((p,i)=>{if(!p)return;glow(ctx,p[0],p[1],i===0?10:4,"rgba(155,201,244,.7)")});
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
  const t=viewport(),posterReady=false;
  if(gpu){
    try{gpu.render(t,W,H,D);gpuCanvas.style.opacity="1";hero.dataset.renderer="webgl3d";hero.dataset.meshTriangles=String(gpu.triangleCount);hero.dataset.sceneCount=String(scene.length);hero.dataset.workstations=String(gpu.workstations);hero.dataset.cityLit=String(gpu.cityLit);return}
    catch(e){gpu.dispose?.();gpu=null;gpuCanvas.style.opacity="0";hero.dataset.renderer="blender3d-scroll";preloadFlight()}
  }
  if(paintFilm(progress,t))return;
  if(!filmFailed){b.clearRect(0,0,W,H);return}
  // A third, lightweight perspective path is available on network failure.
  let bg=b.createLinearGradient(0,0,0,H);bg.addColorStop(0,"#09090b");bg.addColorStop(.48,"#101014");bg.addColorStop(1,"#07070a");b.fillStyle=bg;b.fillRect(0,0,W,H);
  let haze=b.createRadialGradient(W*.68,H*.58,0,W*.68,H*.6,W*.5);haze.addColorStop(0,"rgba(86,110,142,.11)");haze.addColorStop(1,"rgba(0,0,0,0)");b.fillStyle=haze;b.fillRect(0,0,W,H);
  for(const [from,to,spread] of [[[-7,-1,2],[-9,-2,40],.060],[[6.4,4.7,7],[15,11,45],.055],[[0,0,18],[-1,0,43],.032]]){const p=project(from),q=project(to);if(p&&q)lightBeam(b,p[0],p[1],q[0],q[1],W*spread)}

  // street grid is projected in the same 3-dimensional coordinate space.
  for(let i=-19;i<=19;i++){const n=i*2.7;for(let off of [-.30,.30]){worldLine(b,[[n+off,-52,.02],[n+off,52,.02]],"rgba(110,142,181,.14)",.5);worldLine(b,[[-52,n+off,.02],[52,n+off,.02]],"rgba(110,142,181,.14)",.5)}}
  seed=4881;for(let i=0;i<1100;i++){const a=Math.floor(rand()*36-18)*2.7+(rand()>.5?.34:-.34),v=rand()*96-48,p=project(i%2?[a,v,.045]:[v,a,.045]);if(p&&p[0]>=0&&p[0]<=W&&p[1]>=0&&p[1]<=H){const lum=Math.max(.12,Math.min(.6,25/p[2]));b.fillStyle="rgba(139,179,223,"+lum.toFixed(2)+")";b.fillRect(p[0],p[1],.85,.85)}}
  let count=0;const ordered=scene.map(q=>({q,z:dot(sub([q.x,q.y,q.h*.22],C),F)})).sort((a,b)=>b.z-a.z);
  for(const entry of ordered){const q=entry.q,p=project([q.x,q.y,q.h]);if(!p||p[0]<-W*.55||p[0]>W*1.55||p[1]>H+140||entry.z<2)continue;if(q.type==="tower")tower(b);else boxFaces(b,q);count++}
  levels=count;hero.dataset.buildings=String(count);hero.dataset.sceneCount=String(scene.length);
  const beacon=scene.find(q=>q.type==="beacon");if(beacon){const p=project([beacon.x,beacon.y,beacon.h*.47]);if(p){glow(b,p[0],p[1],W*.075,"rgba(128,177,232,.55)");glow(b,p[0],p[1]+22,W*.045,"rgba(143,190,242,.5)")}}
  seed=9871;for(let i=0;i<110;i++){let x=rand()*W,y=rand()*H*.80,a=.08+rand()*.15;b.fillStyle="rgba(162,185,213,"+a+")";b.fillRect(x,y,rand()>.96?1.7:.7,rand()>.96?1.7:.7)}
  // fine edge fog naturally gives the copy area contrast.
  const fog=b.createLinearGradient(0,H,0,H*.53);fog.addColorStop(0,"rgba(0,0,0,.48)");fog.addColorStop(1,"rgba(0,0,0,0)");b.fillStyle=fog;b.fillRect(0,0,W,H);
  if(posterReady&&t.poster>0){b.save();b.globalAlpha=t.poster;b.drawImage(poster,t.ox,t.oy,1366*t.scale,900*t.scale);b.restore()}
 }
 poster.addEventListener("load",()=>{dirty=true;request()});
 function resize(){const r=stage.getBoundingClientRect();W=Math.max(1,Math.round(r.width));H=Math.max(1,Math.round(r.height));D=Math.min(1.5,devicePixelRatio||1);for(const c of [base,fx]){c.width=Math.round(W*D);c.height=Math.round(H*D)}setCamera(progress);dirty=true;scrollTarget();request()}
 function closest(x,y){let best=null,min=Infinity;for(const q of scene){if(q.type==="tower")continue;let p=project([q.x,q.y,q.h*.61]);if(!p||p[0]<0||p[0]>W||p[1]<0||p[1]>H)continue;const d=Math.hypot(x-p[0],y-p[1]);if(d<min&&d<160){best=q;min=d}}return best}
 function request(){if(!frame)frame=requestAnimationFrame(render)}
 function pulseAt(x,y){if(disabled())return;const q=closest(x,y)||scene.find(q=>q.type==="beacon");pulses.push({x:q?.x||0,y:q?.y||0,start:performance.now()});hero.dataset.pulses=String((Number(hero.dataset.pulses)||0)+1);request()}
 function render(now){frame=0;if(!visible)return;f.setTransform(D,0,0,D,0,0);
  if(now-last<12){request();return}const dt=Math.min(.09,Math.max(.016,(now-last)/1000));last=now;
  const noMotion=disabled();if(noMotion){target=0;progress=0}
  else {progress+=(target-progress)*(1-Math.exp(-dt*10.5));if(Math.abs(target-progress)<.001)progress=target}
  if(dirty||Math.abs(progress-drawnProgress)>.0015){setCamera(progress);const renderStart=performance.now();drawBase();hero.dataset.renderMs=(performance.now()-renderStart).toFixed(1);drawnProgress=progress;dirty=false}
  f.clearRect(0,0,W,H);if(noMotion)return;
  if(cameraState.exit>.997&&progress===target){return}

  let q=pointer?closest(px,py):scene.find(q=>q.type==="beacon");if(q&&progress<.7){const a=.42+Math.sin(now*.0018)*.15;
   f.save();f.shadowColor="#8fb9e7";f.shadowBlur=10*D;
   const low=box(q).map(project),top=box(q,q.h).map(project);
   for(let j=0;j<4;j++)line(f,[low[j],top[j]],"rgba(158,201,246,"+a+")",.92);
   polygon(f,top,null,"rgba(175,213,252,"+(a+.2)+")",.8);
   for(let i=1;i<Math.floor(q.h/.55);i++){let p=box(q,i*.55).map(project);line(f,[p[0],p[1],p[2]],"rgba(150,185,225,"+(a*.28)+")",.52)}
   f.restore();
   const p=project([q.x,q.y,q.h*.65]);if(p)glow(f,p[0],p[1],Math.min(50,W*.035),"rgba(146,189,233,.32)")
  }
  // illuminated scan sweeps across the city floor.
  const scanZ=-17+progress*34;let p1=project([-17,scanZ,.06]),p2=project([17,scanZ,.06]);if(p1&&p2){f.save();f.shadowColor="#6e8eb5";f.shadowBlur=7*D;line(f,[p1,p2],"rgba(110,142,181,.22)",1);f.restore()}
  if(pointer&&px>W*.53&&progress<.7){f.beginPath();f.arc(px,py,15,0,Math.PI*2);f.strokeStyle="rgba(151,187,224,.36)";f.lineWidth=.8;f.stroke()}
  pulses=pulses.filter(p=>now-p.start<1800);
  for(const p of pulses){let s=(now-p.start)/1800,r=s*24,a=(1-s)*.62,pts=[];for(let j=0;j<=96;j++){const t=2*Math.PI*j/96;pts.push(project([p.x+r*Math.cos(t),p.y+r*Math.sin(t),.1]))}f.save();f.shadowBlur=12*D;f.shadowColor="#6e8eb5";line(f,pts,"rgba(158,198,238,"+a+")",1.3);f.restore()}
  request();
 }
 stage.addEventListener("pointermove",e=>{const r=stage.getBoundingClientRect();px=e.clientX-r.left;py=e.clientY-r.top;pointer=e.pointerType!=="touch"&&!e.target.closest("a,button,input,select,textarea,.hero-content");if(gpu&&progress<.12)dirty=true;hero.dataset.scan=String(Math.round(px))+","+Math.round(py);request()},{passive:true});
 stage.addEventListener("pointerleave",()=>{pointer=false;if(gpu)dirty=true;request()},{passive:true});stage.addEventListener("pointerdown",e=>{if(e.target.closest("a,button,input,select,textarea"))return;const r=stage.getBoundingClientRect();pulseAt(e.clientX-r.left,e.clientY-r.top)},{passive:true});
 pulseButton?.addEventListener("click",()=>pulseAt(W*.76,H*.67));new ResizeObserver(resize).observe(stage);
 new IntersectionObserver(es=>{visible=es[0].isIntersecting;if(visible){scrollTarget();request()}},{rootMargin:"50px"}).observe(stage);
 const resetMotion=()=>{dirty=true;scrollTarget()};
 new MutationObserver(resetMotion).observe(document.documentElement,{attributes:true,attributeFilter:["data-motion"]});reduced.addEventListener("change",resetMotion);
 window.addEventListener("scroll",scrollTarget,{passive:true});
 const flightStart=document.querySelector("#flightStart"),flightLink=document.querySelector(".scroll-marker");
 function startFlight(e){e?.preventDefault();if(e?.detail)e.currentTarget?.blur();if(disabled())window.dispatchEvent(new Event("lumenva-enable-flight"));
  const range=Math.max(1,hero.offsetHeight-stage.clientHeight),top=window.scrollY+hero.getBoundingClientRect().top;
  // Scroll immediately to a pinned stage position; the camera itself eases
  // towards the target, so the control remains deterministic on mobile.
  window.scrollTo({top:top+range*.66,behavior:"instant"});
 }
 flightStart?.addEventListener("click",startFlight);flightLink?.addEventListener("click",startFlight);
 function updateFlightLabel(){if(!flightStart)return;const lang=document.documentElement.lang;
  flightStart.textContent=disabled()?(lang==="en"?"ENABLE 3D FLIGHT":lang==="fr"?"ACTIVER LE VOL 3D":"ATIVAR VOO 3D"):(lang==="en"?"TAKE THE 3D FLIGHT":lang==="fr"?"VOIR LE VOL 3D":"VER VOO 3D");
 }
 new MutationObserver(updateFlightLabel).observe(document.documentElement,{attributes:true,attributeFilter:["data-motion","data-flight-opt-in","lang"]});updateFlightLabel();
 function startGPU(){if(gpu)return;try{gpu=window.LUMENVA_GPU?.create(gpuCanvas,scene)||null;hero.dataset.renderer=gpu?"webgl3d":"blender3d-scroll"}catch(e){gpu=null;hero.dataset.renderer="blender3d-scroll"}dirty=true;request()}
 window.addEventListener("lumenva-gpu-ready",startGPU);if(window.LUMENVA_GPU)startGPU();
 gpuCanvas?.addEventListener("webglcontextlost",e=>{e.preventDefault();gpu=null;hero.dataset.renderer="blender3d-scroll";gpuCanvas.style.opacity="0";preloadFlight();dirty=true;request()});
 hero.dataset.renderer="blender3d-scroll";resize();
})();
