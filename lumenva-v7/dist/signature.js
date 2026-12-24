import * as THREE from "./vendor/three.module.min.js";
const canvas=document.getElementById("signatureCanvas"),poster=document.getElementById("signatureImage"),hero=document.querySelector(".hero"),root=document.documentElement;
if(canvas && poster && !matchMedia("(prefers-reduced-motion: reduce)").matches){
 try{
 const context=canvas.getContext("webgl2",{alpha:true,antialias:true,powerPreference:"low-power"});
 if(context){
  const renderer=new THREE.WebGLRenderer({canvas,context,alpha:true,antialias:true});
  renderer.setPixelRatio(Math.min(1.7,devicePixelRatio||1));renderer.setClearColor(0,0);renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.1;
  const scene=new THREE.Scene(),camera=new THREE.OrthographicCamera(-3.8,3.8,3.8,-3.8,.1,80);camera.position.set(8,8,10);camera.lookAt(0,0,0);
  const envScene=new THREE.Scene();envScene.background=new THREE.Color(0x15181c);
  function panel(x,y,z,w,h,color,intensity){const material=new THREE.MeshBasicMaterial({color:new THREE.Color(color).multiplyScalar(intensity)});const p=new THREE.Mesh(new THREE.PlaneGeometry(w,h),material);p.position.set(x,y,z);p.lookAt(0,0,0);envScene.add(p)}
  panel(-3,6,6,7,1.8,0xc0daff,5);panel(7,3,-2,5,.9,0x88aaff,6);panel(-7,1,-2,6,1.2,0xe8f1ff,6);panel(0,-5,-3,4,2,0x889eb9,3);panel(1,8,1,7,5,0xc4d8ff,3);
  const pmrem=new THREE.PMREMGenerator(renderer),env=pmrem.fromScene(envScene,.03);scene.environment=env.texture;
  const materials=[new THREE.MeshPhysicalMaterial({color:0x7190b1,metalness:.93,roughness:.27,clearcoat:.22}),new THREE.MeshPhysicalMaterial({color:0x2d3c4c,metalness:.93,roughness:.33,clearcoat:.16}),new THREE.MeshPhysicalMaterial({color:0x95b5ce,metalness:.95,roughness:.17})];
  const center=t=>{const r=2.15+.66*Math.cos(3*t);return new THREE.Vector3(r*Math.cos(2*t),.83*Math.sin(3*t),r*Math.sin(2*t))};
  const N=280,M=32,positions=[],indices=[];
  for(let i=0;i<N;i++){const t=i/N*Math.PI*2,c=center(t),tan=center(t+.0001).sub(center(t-.0001)).normalize(),rad=new THREE.Vector3(Math.cos(2*t),0,Math.sin(2*t));rad.addScaledVector(tan,-rad.dot(tan)).normalize();const side=tan.clone().cross(rad).normalize(),twist=1.3*Math.sin(3*t)+t,n=rad.clone().multiplyScalar(Math.cos(twist)).addScaledVector(side,Math.sin(twist)),b=rad.clone().multiplyScalar(-Math.sin(twist)).addScaledVector(side,Math.cos(twist));for(let j=0;j<M;j++){const a=j/M*Math.PI*2,cs=Math.cos(a),sn=Math.sin(a),u=Math.sign(cs)*Math.pow(Math.abs(cs),.45)*.39,v=Math.sign(sn)*Math.pow(Math.abs(sn),.45)*.125;const p=c.clone().addScaledVector(n,u).addScaledVector(b,v);positions.push(p.x,p.y,p.z)}}
  const geom=new THREE.BufferGeometry();geom.setAttribute("position",new THREE.Float32BufferAttribute(positions,3));
  for(let i=0;i<N;i++)for(let j=0;j<M;j++){let a=i*M+j,b=((i+1)%N)*M+j,c=((i+1)%N)*M+(j+1)%M,d=i*M+(j+1)%M;let off=indices.length;indices.push(a,d,b,b,d,c);geom.addGroup(off,6,(j===0||j===15||j===16||j===31)?2:(j<16?0:1))}
  // Merge materials by index to avoid many draw calls.
  let lists=[[],[],[]];for(const g of geom.groups)lists[g.materialIndex].push(...indices.slice(g.start,g.start+g.count));geom.clearGroups();const merged=[];for(let i=0;i<3;i++){geom.addGroup(merged.length,lists[i].length,i);merged.push(...lists[i])}geom.setIndex(merged);geom.computeVertexNormals();
  for(const mat of materials)mat.side=THREE.DoubleSide;
  const knot=new THREE.Mesh(geom,materials);scene.add(knot);knot.rotation.set(.16,.18,-.21);
  const key=new THREE.DirectionalLight(0xc0d9ff,1.4);key.position.set(-5,7,4);scene.add(key);
  let visible=true,raf=0;function resize(){const s=canvas.parentElement.getBoundingClientRect();renderer.setSize(Math.max(1,s.width),Math.max(1,s.height),false)}resize();addEventListener("resize",resize,{passive:true});
  const obs=new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;if(visible&&!raf)raf=requestAnimationFrame(tick)});obs.observe(hero);
  function tick(t){raf=0;if(!visible)return;if(root.dataset.motion==="off"){canvas.hidden=true;poster.style.visibility="visible";return}else{knot.rotation.y=.18+Math.sin(t*.00028)*.24;knot.rotation.x=.16+Math.sin(t*.00019)*.12;renderer.render(scene,camera);if(canvas.hidden){canvas.hidden=false;poster.style.visibility="hidden"}}raf=requestAnimationFrame(tick)}
  canvas.addEventListener("webglcontextlost",e=>{e.preventDefault();canvas.hidden=true;poster.style.visibility="visible";visible=false;cancelAnimationFrame(raf);raf=0;obs.disconnect()});
  new MutationObserver(()=>{if(visible&&!raf)raf=requestAnimationFrame(tick)}).observe(root,{attributes:true,attributeFilter:["data-motion"]});
  raf=requestAnimationFrame(tick);
 }
 }catch(err){console.info("Lumenva: static 3D artwork active.");canvas.hidden=true;poster.style.visibility="visible"}
}
