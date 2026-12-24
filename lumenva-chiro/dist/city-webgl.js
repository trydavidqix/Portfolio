/* True WebGL 3D scene. Geometry is Lumenva's procedural city, not imported
   Chiro assets. GPU and software renderer share the same world coordinates. */
import * as THREE from "./vendor/three.module.min.js";
const TAU=Math.PI*2;
const mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
const c=(r,g,b)=>[r/255,g/255,b/255];
const colorMul=(co,k)=>co.map(x=>Math.max(0,Math.min(1,x*k)));
const ring=(q,z,w=q.w,d=q.d)=>[[q.x-w/2,q.y-d/2,z],[q.x+w/2,q.y-d/2,z],[q.x+w/2,q.y+d/2,z],[q.x-w/2,q.y+d/2,z]];
const coreRing=z=>{let t=z/25.5,a=.06+.19*t+Math.sin(t*Math.PI)*.30,w=2.27*(1-.24*t+.105*Math.sin(8*t))/2,d=2.05*(1-.25*t+.07*Math.sin(9*t))/2;return [[-w,-d],[w,-d],[w,d],[-w,d]].map(([x,y])=>[x*Math.cos(a)-y*Math.sin(a)+.11*Math.sin(t*5),x*Math.sin(a)+y*Math.cos(a),z])};
function create(canvas,world){
 if(!canvas)return null;
 let renderer;
 try{const ctx=canvas.getContext("webgl2",{alpha:false,antialias:true,powerPreference:"high-performance"});if(!ctx)return null;renderer=new THREE.WebGLRenderer({canvas,context:ctx,antialias:true,powerPreference:"high-performance"});}
 catch{return null}
 renderer.setClearColor(0x0a0c10,1);renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.NoToneMapping;
 const scene=new THREE.Scene();scene.background=new THREE.Color(0x0a0c10);scene.fog=new THREE.FogExp2(0x0a0c10,.011);
 const camera=new THREE.PerspectiveCamera(42,1,.4,220);camera.up.set(0,0,1);
 let lp=[],lc=[],mp=[],mc=[],pointPos=[],pointColors=[];
 const push=(list,p)=>list.push(...p);
 function line(a,b,co){push(lp,a);push(lp,b);push(lc,co);push(lc,co)}
 function path(pts,co,close=false){for(let j=1;j<pts.length;j++)line(pts[j-1],pts[j],co);if(close&&pts.length>2)line(pts[pts.length-1],pts[0],co)}
 function triangle(a,b,d,co){push(mp,a);push(mp,b);push(mp,d);push(mc,co);push(mc,co);push(mc,co)}
 function quad(a,b,d,e,co){triangle(a,b,d,co);triangle(a,d,e,co)}
 function shell(A,B,co){
  for(let j=0;j<4;j++){let k=(j+1)%4;quad(A[j],A[k],B[k],B[j],colorMul(co,j%2?.82:1))}
  quad(...B,colorMul(co,1.3));
 }
 function point(p,co){push(pointPos,p);push(pointColors,co)}
 // Streets: thousands of real 3D positions, each grid line is part of the world.
 for(let i=-19;i<=19;i++){let k=i*2.7;
  for(let d of [-.30,.30]){line([k+d,-52,.015],[k+d,52,.015],c(32,43,58));line([-52,k+d,.015],[52,k+d,.015],c(32,43,58))}
 }
 let seed=4881;const rng=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 for(let i=0;i<1800;i++){let a=Math.floor(rng()*36-18)*2.7+(rng()>.5?.34:-.34),b=rng()*96-48;point(i%2?[a,b,.05]:[b,a,.05],colorMul(c(120,158,200),.18+rng()*.65))}
 for(const q of world){
  if(q.type==="tower")continue;
  const near=Math.exp(-((q.r/20)**2)),lum=.35+.95*near,beacon=q.type==="beacon";
  const edge=beacon?c(107,157,212):colorMul(c(80,107,137),lum),fine=colorMul(edge,.59),solid=c(10+near*6,14+near*7,19+near*9);
  let A=ring(q,0),B=ring(q,q.h);
  shell(A,B,solid);path(B,edge,true);for(let j=0;j<4;j++)line(A[j],B[j],edge);
  const flo=Math.min(45,Math.floor(q.h/.38));
  if(q.h>1.8 && q.r<29 || beacon){
   for(let j=1;j<flo;j++){
    const z=q.h*j/flo,arr=ring(q,z,q.w+.015,q.d+.015);
    let col=beacon&&j>3&&j<flo*.76?colorMul(c(145,198,248),.3+.7*Math.sin(Math.PI*(j-3)/(flo*.76-3))):colorMul(fine,j%4===0?1.2:.69);
    path(arr,col,true);
    if(beacon&&j>3&&j<flo*.76){
     const n=ring(q,z+.33),u=Math.sin(Math.PI*(j-3)/(flo*.76-3)),col2=c(20+35*u,32+64*u,46+90*u);
     for(let k=0;k<4;k++)quad(arr[k],arr[(k+1)%4],n[(k+1)%4],n[k],col2)
    }
   }
   if(q.h>4.5)for(let k=0;k<4;k++)for(let v of [.25,.5,.75])line(mix(A[k],A[(k+1)%4],v),mix(B[k],B[(k+1)%4],v),fine);
  }
  if(q.h>3.5){let a=ring(q,q.h+.02,q.w*.67,q.d*.67),b=ring(q,q.h+.24,q.w*.67,q.d*.67);shell(a,b,solid);path(b,edge,true);if(rng()>.57){line([q.x,q.y,q.h+.24],[q.x,q.y,q.h+.85],fine);point([q.x,q.y,q.h+.85],c(115,170,227))}}
 }
 const stacks=Array.from({length:74},(_,i)=>coreRing(i/73*25.5));
 for(let k=0;k<73;k++)for(let j=0;j<4;j++){let a=stacks[k],b=stacks[k+1],i=(j+1)%4;quad(a[j],a[i],b[i],b[j],c(10,15,23))}
 for(let k=0;k<74;k++)path(stacks[k],k%4===0?c(143,171,205):c(79,106,144),true);
 for(let j=0;j<4;j++){
  path(stacks.map(a=>a[j]),j===1?c(191,220,254):c(111,153,202));
  for(let t of [.22,.45,.68,.85])path(stacks.map(a=>mix(a[j],a[(j+1)%4],t)),c(69,99,141))
 }
 for(let k=0;k<66;k+=7)for(let j=0;j<4;j++)line(stacks[k][j],stacks[k+7][(j+1)%4],c(117,151,195));
 for(let a of stacks[73])line(a,[0,0,27.15],c(153,196,238));
 line([0,0,26],[0,0,31.5],c(159,205,252));
 for(const [z,w] of [[25.15,3.9],[26.2,3.3],[27.5,3]]){line([-w/2,0,z],[w/2,0,z],c(136,192,255));line([0,-w/2,z],[0,w/2,z],c(140,193,245))}
 for(let z of [28,29,30,31.5])point([0,0,z],c(208,231,255));
 function geo(pos,col){let g=new THREE.BufferGeometry();g.setAttribute("position",new THREE.Float32BufferAttribute(pos,3));g.setAttribute("color",new THREE.Float32BufferAttribute(col,3));return g}
 scene.add(new THREE.Mesh(geo(mp,mc),new THREE.MeshBasicMaterial({vertexColors:true,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:1,polygonOffsetUnits:1})));
 scene.add(new THREE.LineSegments(geo(lp,lc),new THREE.LineBasicMaterial({vertexColors:true,transparent:true,opacity:.87,depthWrite:false})));
 scene.add(new THREE.Points(geo(pointPos,pointColors),new THREE.PointsMaterial({vertexColors:true,size:.09,sizeAttenuation:true,transparent:true,opacity:.78,depthWrite:false,blending:THREE.AdditiveBlending})));
 // Atmospheric shafts and glowing navigation lights remain attached to world positions.
 const glowC=document.createElement("canvas");glowC.width=glowC.height=128;const gctx=glowC.getContext("2d");let grad=gctx.createRadialGradient(64,64,1,64,64,64);grad.addColorStop(0,"rgba(200,225,255,.92)");grad.addColorStop(.15,"rgba(144,193,244,.32)");grad.addColorStop(.48,"rgba(103,149,208,.085)");grad.addColorStop(1,"rgba(0,0,0,0)");gctx.fillStyle=grad;gctx.fillRect(0,0,128,128);let tex=new THREE.CanvasTexture(glowC);
 function glow(p,size,opacity){let s=new THREE.Sprite(new THREE.SpriteMaterial({map:tex,color:0x9fc6ff,transparent:true,opacity,depthWrite:false,blending:THREE.AdditiveBlending}));s.position.set(...p);s.scale.set(size,size,1);scene.add(s)}
 glow([0,0,31.5],2.0,.95);glow([0,0,25.5],1.6,.6);glow([6.4,4.7,7.2],5,.9);glow([6.4,4.7,9],3,.67);
 function beam(from,to,width,opacity){
  let a=new THREE.Vector3(...from),b=new THREE.Vector3(...to),v=b.clone().sub(a);
  const cone=new THREE.Mesh(new THREE.CylinderGeometry(width,.028,v.length(),24,1,true),new THREE.MeshBasicMaterial({color:0x556f99,transparent:true,opacity,side:THREE.DoubleSide,depthWrite:false,blending:THREE.AdditiveBlending}));
  cone.position.copy(a.clone().add(b).multiplyScalar(.5));cone.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),v.normalize());scene.add(cone)
 }
 beam([-7,-1,2],[-9,-2,40],3.9,.055);beam([6.4,4.7,7],[15,11,45],4.6,.055);beam([0,0,18],[-1,0,43],2.7,.03);
 let lastW=0,lastH=0,lastD=0;
 function render(q,w,h,d){
  if(w!==lastW||h!==lastH||d!==lastD){renderer.setPixelRatio(Math.min(1.5,d));renderer.setSize(w,h,false);lastW=w;lastH=h;lastD=d}
  camera.position.set(...q.eye);camera.lookAt(...q.look);camera.aspect=w/h;
  camera.fov=2*Math.atan(h/(2*q.pixelFocal))*180/Math.PI;camera.updateProjectionMatrix();
  camera.projectionMatrix.elements[8]=1-2*q.cx/w;camera.projectionMatrix.elements[9]=2*q.cy/h-1;
  camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();
  renderer.render(scene,camera);
 }
 return {render,dispose:()=>renderer.dispose()};
}
window.LUMENVA_GPU={create};
window.dispatchEvent(new Event("lumenva-gpu-ready"));
