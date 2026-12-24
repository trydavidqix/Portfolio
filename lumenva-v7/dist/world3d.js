import * as T from './vendor/three.module.min.js';
const TAU=Math.PI*2;
export function createWorld(canvas){
  let renderer,backend="webgl";
  try{const context=canvas.getContext("webgl2",{antialias:true,alpha:true,powerPreference:"high-performance"});if(!context)throw Error("WebGL unavailable");renderer=new T.WebGLRenderer({canvas,context,antialias:true,alpha:true,powerPreference:"high-performance"});}catch{
    const replacement=canvas.cloneNode(false);canvas.replaceWith(replacement);canvas=replacement;backend="software";
    try{renderer=createSoftwareRenderer(canvas)}catch{return null}
  }
  canvas.parentElement.dataset.renderer=backend;
  renderer.setClearColor(0x000000,0);
  renderer.outputColorSpace=T.SRGBColorSpace;
  renderer.toneMapping=T.ACESFilmicToneMapping;
  renderer.toneMappingExposure=1.18;
  const scene=new T.Scene();scene.fog=new T.FogExp2(0x000000,.010);
  const camera=new T.PerspectiveCamera(42,1,.1,180);
  scene.add(new T.HemisphereLight(0xEDEDED,0x242424,2.4));
  const key=new T.DirectionalLight(0xEDEDED,3.8);key.position.set(6,15,12);scene.add(key);
  const rim=new T.DirectionalLight(0x6E8EB5,1.25);rim.position.set(-16,7,-15);scene.add(rim);
  const amb=new T.AmbientLight(0xA9A9A9,.23);scene.add(amb);
  const groups=[],spinners=[];
  const materials=new Map();
  function mat(color,metal=.35,rough=.37,emissive=0,ei=0){
    const k=[color,metal,rough,emissive,ei].join(",");
    if(!materials.has(k))materials.set(k,new T.MeshStandardMaterial({color,metalness:metal,roughness:rough,emissive,emissiveIntensity:ei}));
    return materials.get(k)
  }
  const dark=mat(0x242424,.72,.28),baseMat=mat(0x131313,.65,.36),silver=mat(0xA9A9A9,.58,.34),light=mat(0xEDEDED,.3,.28);
  function mesh(parent,g,m,x=0,y=0,z=0,rx=0,ry=0,rz=0){
    const o=new T.Mesh(g,m);o.position.set(x,y,z);o.rotation.set(rx,ry,rz);parent.add(o);return o
  }
  function box(p,w,h,d,m,x,y,z,rx=0,ry=0,rz=0){return mesh(p,new T.BoxGeometry(w,h,d),m,x,y,z,rx,ry,rz)}
  function cyl(p,rt,rb,h,m,x,y,z,segments=32,rx=0,ry=0,rz=0){return mesh(p,new T.CylinderGeometry(rt,rb,h,segments),m,x,y,z,rx,ry,rz)}
  function sphere(p,r,m,x,y,z,detail=18){return mesh(p,new T.SphereGeometry(r,detail,10),m,x,y,z)}
  function ring(p,r,t,m,x,y,z,rx=Math.PI/2,ry=0,rz=0){return mesh(p,new T.TorusGeometry(r,t,8,64),m,x,y,z,rx,ry,rz)}
  function edge(p,geo,color,opacity=.6,x=0,y=0,z=0,scale=1){const obj=new T.LineSegments(new T.EdgesGeometry(geo),new T.LineBasicMaterial({color,transparent:true,opacity}));obj.position.set(x,y,z);obj.scale.setScalar(scale);p.add(obj);return obj}
  function tube(p,points,r,m){const curve=new T.CatmullRomCurve3(points.map(v=>new T.Vector3(...v)));return mesh(p,new T.TubeGeometry(curve,Math.max(12,points.length*8),r,8,false),m)}
  function neon(c){return mat(c,.16,.28,c,1.35)}
  const accent=[0x6E8EB5,0x6E8EB5,0x6E8EB5,0x6E8EB5,0x6E8EB5];
  function radialTexture(){
    const c=document.createElement("canvas");c.width=c.height=64;const ctx=c.getContext("2d");const g=ctx.createRadialGradient(32,32,1,32,32,31);g.addColorStop(0,"rgba(255,255,255,.55)");g.addColorStop(.3,"rgba(255,255,255,.24)");g.addColorStop(1,"rgba(255,255,255,0)");ctx.fillStyle=g;ctx.fillRect(0,0,64,64);return new T.CanvasTexture(c)
  }
  const halo=radialTexture();
  function glow(p,color,x,y,z,scale,opacity=.38){const o=new T.Sprite(new T.SpriteMaterial({map:halo,color,transparent:true,opacity,depthWrite:false,blending:T.AdditiveBlending}));o.position.set(x,y,z);o.scale.set(scale,scale,1);p.add(o);return o}
  function platform(parent,color,r=4){
    const n=neon(color);
    cyl(parent,r,r*.86,.64,baseMat,0,-.25,0,12);
    cyl(parent,r*.98,r*.98,.10,dark,0,.1,0,12);
    cyl(parent,r*.94,r*.94,.08,mat(0x404040,.6,.35),0,.19,0,12);
    ring(parent,r*.95,.034,n,0,.25,0);ring(parent,r*.69,.021,mat(color,.2,.4,color,.65),0,.25,0);
    ring(parent,r*1.12,.025,mat(color,.2,.4,color,.6),0,-.15,0);
    for(let i=0;i<12;i++){
      const a=i/12*TAU;const o=box(parent,.35,.08,.15,n,Math.cos(a)*r*.9,.27,Math.sin(a)*r*.9,0,-a,0);
      if(i%3===0){const v=new T.Vector3(Math.cos(a)*r,0,Math.sin(a)*r);cyl(parent,.08,.08,.28,n,v.x,-.4,v.z,6)}
    }
    glow(parent,color,0,-.15,0,r*2.7,.17);
  }
  // Observatory: an illuminated spatial monogram suspended over a circular dock.
  const places=[[0,0,0],[17,0,-5],[17,0,-26],[-6,0,-35],[-19,0,-10]];
  function worldGroup(index){const g=new T.Group();g.position.set(...places[index]);scene.add(g);groups.push(g);platform(g,accent[index],index===0?4.7:4.4);return g}
  {
    const g=worldGroup(0),n=neon(accent[0]),purple=neon(0x6E8EB5);
    cyl(g,1.35,1.7,.24,dark,0,.37,0,12);
    const monogram=new T.Group();monogram.position.set(0,2.85,0);g.add(monogram);
    const hex=new T.CylinderGeometry(2.15,2.15,.22,6);hex.rotateX(Math.PI/2);hex.userData.skipCpuCap=true;
    mesh(monogram,hex,mat(0x353535,.72,.28),0,0,0);edge(monogram,hex,0x9EB4CF,.95,0,0,0,1.01);
    const shape=new T.Shape();shape.moveTo(-.78,1.12);shape.lineTo(-.32,1.37);shape.lineTo(-.32,-.24);shape.lineTo(1.05,-1.03);shape.lineTo(.64,-1.26);shape.lineTo(-.78,-.46);shape.closePath();
    const ex=new T.ExtrudeGeometry(shape,{depth:.23,bevelEnabled:true,bevelSize:.055,bevelThickness:.045,bevelSegments:2,steps:1});mesh(monogram,ex,n,0,0,.15);
    const shape2=shape.clone();const ex2=new T.ExtrudeGeometry(shape2,{depth:.10,bevelEnabled:false});mesh(monogram,ex2,purple,.55,.3,.17);
    const frame=new T.IcosahedronGeometry(2.8,0);edge(monogram,frame,0x6E8EB5,.36,0,0,0);
    ring(g,3.1,.035,n,0,2.4,0,Math.PI/2,.22,.35);
    ring(g,3.55,.024,purple,0,2.2,0,Math.PI/2,0,-.33);glow(g,0x6E8EB5,0,2.5,0,8,.35);
    spinners.push({o:monogram,axis:"y",speed:.12,base:0,type:"sway"});
  }
  // Agency: architectural district with illuminated glass towers and a rising data arc.
  {
    const g=worldGroup(1),n=neon(accent[1]),glass=mat(0x6E8EB5,.62,.22,0x242424,.35);
    const buildings=[[-2.15,-.7,2.0],[-.65,-1.0,3.2],[1,-.9,4.35],[2.25,.25,2.85],[.1,1.15,1.85]];
    for(const [x,z,h] of buildings){
      box(g,1.05,h,1.05,glass,x,.28+h/2,z);
      box(g,1.16,.11,1.16,silver,x,.3+h,z);
      const geo=new T.BoxGeometry(1.08,h,1.08);edge(g,geo,accent[1],.7,x,.28+h/2,z);
      for(let y=.8;y<h+.2;y+=.43){
        for(let side of [-1,1]){
          box(g,.75,.10,.018,n,x,y,z+side*.535);
          box(g,.018,.10,.75,n,x+side*.535,y,z);
        }
      }
      if(h>4)cyl(g,.045,.045,.62,n,x,h+.68,z,8)
    }
    tube(g,[[-3.1,.65,2.1],[-2,1.2,1.95],[-.7,1.8,1.6],[.1,2.8,1.3],[1.2,4.5,.4],[2.7,5.2,-.4]],.048,n);
    for(const [x,y,z] of [[-3.1,.65,2.1],[-.7,1.8,1.6],[1.2,4.5,.4],[2.7,5.2,-.4]])sphere(g,.1,n,x,y,z,12);
    glow(g,accent[1],.4,3.2,0,6,.22)
  }
  // Labs: layered silicon core, circuit paths, and an orbiting crystalline processor.
  {
    const g=worldGroup(2),n=neon(accent[2]),metal=mat(0x353535,.72,.25),violet=mat(0x6E8EB5,.45,.24,0x475D77,.45);
    for(let h=0;h<4;h++){
      const b=box(g,3.1-h*.46,.24,3.1-h*.46,h%2?metal:dark,0,.46+h*.32,0,0,Math.PI/4,0);
      edge(b,b.geometry,0x9EB4CF,.65);
      for(let i=0;i<5;i++){box(g,.16,.09,.16,n,-1.2+i*.55,.66+h*.32,1.05-h*.1)}
    }
    for(let side=0;side<4;side++){
      const a=side*Math.PI/2;const p=new T.Group();p.rotation.y=a;g.add(p);
      for(let i=0;i<5;i++){const x=(i-2)*.38;box(p,.055,.028,1.2,n,x,.29,2.3);sphere(p,.065,n,x,.33,2.9,10)}
      box(p,1.5,.45,.46,metal,0,.51,3.05);
    }
    const core=new T.Group();core.position.y=3.0;g.add(core);
    const geo=new T.IcosahedronGeometry(1.43,1);mesh(core,geo,violet);edge(core,geo,0x9EB4CF,.9,0,0,0,1.03);
    ring(core,1.87,.035,n,0,0,0,Math.PI*.26,0,.3);ring(core,2.13,.027,n,0,0,0,Math.PI*.57,.4,-.25);
    for(let i=0;i<3;i++){const a=i/3*TAU;sphere(core,.12,light,Math.cos(a)*1.95,.2,Math.sin(a)*1.95,12)}
    glow(g,accent[2],0,3,0,7,.35);
    spinners.push({o:core,axis:"y",speed:.35,base:0,type:"spin"});
  }
  // Games: original stylised island concept, water, lighthouse and a miniature sailing boat.
  {
    const g=worldGroup(3),gold=neon(accent[3]),ocean=mat(0x475D77,.55,.22,0x242424,.3),grass=mat(0x404040,.08,.64),sand=mat(0xA9A9A9,.05,.68),rock=mat(0x242424,.1,.79),white=mat(0xEDEDED,.18,.43),red=mat(0x6E8EB5,.1,.58);
    cyl(g,3.7,3.7,.22,ocean,0,.38,0,48);
    ring(g,3.56,.034,mat(0x9EB4CF,.15,.25,0x6E8EB5,.5),0,.53,0);
    cyl(g,2.4,1.8,.72,rock,-.6,.84,-.35,9);
    cyl(g,2.48,2.48,.13,sand,-.6,1.25,-.35,9);
    cyl(g,2.2,2.3,.14,grass,-.65,1.38,-.4,9);
    for(const [x,z,h] of [[-2.0,-.95,.82],[-1.85,.45,1.05],[.45,-1.45,.78],[.83,.3,.72]]){
      cyl(g,.08,.14,h*.64,mat(0x353535,.03,.8),x,1.5+h*.3,z,7);
      mesh(g,new T.ConeGeometry(.38,h*.74,7),grass,x,1.5+h*.65,z);
      mesh(g,new T.ConeGeometry(.29,h*.57,6),mat(0x545454,.07,.63),x,1.6+h*.95,z)
    }
    cyl(g,.36,.57,1.65,white,-.65,2.25,-.75,16);
    cyl(g,.41,.45,.21,red,-.65,2.59,-.75,16);
    cyl(g,.45,.45,.12,red,-.65,3.12,-.75,16);
    cyl(g,.29,.29,.38,gold,-.65,3.35,-.75,12);mesh(g,new T.ConeGeometry(.58,.42,16),red,-.65,3.75,-.75);
    glow(g,accent[3],-.65,3.36,-.75,3.6,.4);
    // small original boat, to give the diorama scale
    const boat=new T.Group();boat.position.set(1.9,.61,1.7);boat.rotation.y=-.35;g.add(boat);
    mesh(boat,new T.BoxGeometry(.78,.20,.43),mat(0x545454,.12,.58),0,.1,0);cyl(boat,.025,.025,1.0,silver,0,.62,0,8);
    const sail=new T.Shape();sail.moveTo(0,.1);sail.lineTo(0,1.05);sail.lineTo(.63,.1);sail.closePath();mesh(boat,new T.ShapeGeometry(sail),new T.MeshStandardMaterial({color:0xEDEDED,side:T.DoubleSide,roughness:.7}),0,.18,0);
    const fox=mat(0xA9A9A9,.07,.66),tail=mat(0xC3C3C3,.1,.6);
    mesh(g,new T.IcosahedronGeometry(.22,0),fox,-.2,1.65,1.05,0,0,Math.PI*.16);
    mesh(g,new T.IcosahedronGeometry(.14,0),fox,.02,1.75,1.02);
    for(let i of [-1,1])mesh(g,new T.ConeGeometry(.085,.17,4),fox,.03,1.88,1.02+i*.075,0,0,.16);
    mesh(g,new T.ConeGeometry(.13,.5,6),tail,-.43,1.67,1.07,0,0,Math.PI/2+.24);
    for(let i=0;i<5;i++)ring(g,2.75+i*.17,.012,mat(0x6E8EB5,.3,.3,0x6E8EB5,.35),0,.515,0);
    spinners.push({o:boat,axis:"y",speed:.45,base:-.35,type:"sway"});
  }
  // Creator: detailed miniature streaming desk with monitor, camera, microphone and luminous strips.
  {
    const g=worldGroup(4),n=neon(accent[4]),screen=mat(0x131313,.24,.22,0x475D77,.55),black=mat(0x242424,.4,.44),lens=mat(0x6E8EB5,.65,.12,0x475D77,.8);
    box(g,4,.19,1.55,dark,0,1.56,0);
    for(const x of [-1.6,1.6])for(const z of [-.5,.5])box(g,.13,1.3,.13,silver,x,.89,z);
    box(g,3.75,.075,.05,n,0,1.73,.78);
    for(let i=0;i<2;i++){
      const x=-1.05+i*1.87;
      box(g,1.75,1.12,.11,black,x,2.3,-.48,0,0,0);
      box(g,1.6,.97,.025,screen,x,2.3,-.41);
      box(g,.12,.42,.12,silver,x,1.75,-.5);
      box(g,.62,.07,.32,dark,x,1.69,-.45);
      for(let j=0;j<7;j++){box(g,.12,.13+(j%3)*.10,.018,neon(i?0x9EB4CF:0x6E8EB5),x-.57+j*.18,2.05+(j%3)*.055,-.381)}
      box(g,1.3,.055,.015,mat(0x9EB4CF,.2,.35,0x6E8EB5,.4),x,2.68,-.38);
    }
    box(g,1.25,.06,.36,black,-.3,1.72,.35);box(g,.95,.025,.19,n,-.3,1.76,.35);
    // camera and tripod
    const cam=new T.Group();cam.position.set(-2.7,2.43,1.15);cam.rotation.y=.35;g.add(cam);
    box(cam,.86,.54,.48,black,0,0,0);cyl(cam,.28,.28,.50,black,0,0,.37,24,Math.PI/2);
    cyl(cam,.205,.205,.03,lens,0,0,.65,24,Math.PI/2);box(cam,.22,.16,.23,silver,-.16,.34,-.03);
    for(let i=0;i<3;i++){const a=i/3*TAU;touchRod(g,new T.Vector3(-2.7,2.15,1.15),new T.Vector3(-2.7+Math.cos(a)*.78,.32,1.15+Math.sin(a)*.78),.043,silver)}
    // articulated boom microphone
    const boomPts=[[1.8,1.72,.2],[2.5,2.9,.15],[1.6,3.51,.02],[1.06,2.9,.27]];
    for(let i=0;i<boomPts.length-1;i++)touchRod(g,new T.Vector3(...boomPts[i]),new T.Vector3(...boomPts[i+1]),.045,silver);
    const mic=cyl(g,.14,.12,.44,black,1.06,2.69,.27,16,0,0,-.14);ring(g,.14,.018,n,1.06,2.82,.27,Math.PI/2,0,-.14);sphere(g,.13,black,1.05,2.47,.27,16);
    // studio lights
    box(g,.11,2.4,.11,n,-3.3,1.65,-1.9);box(g,.11,2.4,.11,neon(0x6E8EB5),3.2,1.65,-1.9);
    ring(g,.52,.085,n,2.53,3.28,-1.28,0,0,0);box(g,.05,2.4,.05,silver,2.53,1.85,-1.28);glow(g,accent[4],0,2.1,0,7,.24)
  }
  function touchRod(p,a,b,r,m){const v=new T.Vector3().subVectors(b,a);const o=mesh(p,new T.CylinderGeometry(r,r,v.length(),8),m);o.position.copy(a).add(b).multiplyScalar(.5);o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v.normalize());return o}
  // Four districts share a continuous floor graph and a softly luminous travel circuit.
  const grid=new T.GridHelper(100,30,0x404040,0x242424);
  grid.position.set(0,-1.3,-15);grid.material.transparent=true;grid.material.opacity=.17;scene.add(grid);
  const pathMat=new T.LineDashedMaterial({color:0x6E8EB5,dashSize:.28,gapSize:.26,transparent:true,opacity:.5});
  for(let i=0;i<places.length-1;i++){
    const a=places[i],b=places[i+1],dir=new T.Vector3(b[0]-a[0],0,b[2]-a[2]).normalize();
    const pos1=new T.Vector3(a[0]+dir.x*4.8,-.25,a[2]+dir.z*4.8),pos2=new T.Vector3(b[0]-dir.x*4.8,-.25,b[2]-dir.z*4.8);
    const line=new T.Line(new T.BufferGeometry().setFromPoints([pos1,pos2]),pathMat);line.computeLineDistances();scene.add(line);
  }
  const particleGeo=new T.BufferGeometry(),pts=[];let seed=17;function rand(){seed=(seed*1664525+1013904223)>>>0;return seed/4294967296}
  for(let i=0;i<360;i++)pts.push((rand()-.5)*100,rand()*25-1,(rand()-.5)*100-15);
  particleGeo.setAttribute("position",new T.Float32BufferAttribute(pts,3));scene.add(new T.Points(particleGeo,new T.PointsMaterial({color:0xA9A9A9,size:.055,transparent:true,opacity:.75,depthWrite:false})));
  if(backend==="webgl")batchStaticMeshes(groups,spinners.map(x=>x.o));
  const poses=places.map((p,i)=>({pos:new T.Vector3(p[0]+(i===0?9.5:9),i===0?7.2:7.7,p[2]+(i===0?15.6:14.5)),look:new T.Vector3(p[0],i===0?2.45:2.1,p[2])}));
  // A single continuous camera track and a separate look-at spline preserve spatial continuity.
  const cameraTrack=new T.CatmullRomCurve3(poses.map(p=>p.pos),false,"catmullrom",.25);
  const lookTrack=new T.CatmullRomCurve3(poses.map(p=>p.look),false,"catmullrom",.22);
  let on=true,small=false,disposed=false,rx=0,ry=0,lastDraw=-1;
  function resize(){
    const w=canvas.clientWidth,h=canvas.clientHeight;if(!w||!h)return;
    small=w<680;
    renderer.setPixelRatio(backend==="software"?1:Math.min(window.devicePixelRatio||1,small?1.15:1.55));
    renderer.setSize(w,h,false);camera.aspect=w/h;camera.fov=small?50:42;camera.updateProjectionMatrix()
  }
  function render(progress,time,pointer,reduced){
    if(!on||disposed)return;
    lastDraw=time;
    const p=T.MathUtils.clamp(progress/4,0,1),v=cameraTrack.getPoint(p),look=lookTrack.getPoint(p);
    rx+=(pointer.x*.38-rx)*.12;ry+=(pointer.y*.28-ry)*.12;
    if(reduced){rx=ry=0}
    const transit=reduced?0:Math.sin(Math.PI*(progress%1));const fov=(small?50:42)+Math.max(0,transit)*(small?5:7);if(Math.abs(camera.fov-fov)>.04){camera.fov=fov;camera.updateProjectionMatrix()}camera.position.copy(v);camera.position.x+=rx;camera.position.y-=ry;camera.position.y+=Math.max(0,transit)*1.0;camera.lookAt(look);
    if(!reduced){for(const item of spinners)item.o.rotation[item.axis]=item.base+(item.type==="sway"?Math.sin(time*item.speed)*.26:time*item.speed);}
    renderer.render(scene,camera);
  }
  canvas.addEventListener("webglcontextlost",e=>{e.preventDefault();disposed=true;canvas.parentElement.classList.remove("webgl")});
  resize();return{backend,resize,render,setVisible(value){on=value}};
}

// CPU painter for browsers where WebGL is unavailable. It projects the same genuine
// meshes and camera spline rather than substituting a static illustration.
function createSoftwareRenderer(canvas){
  const ctx=canvas.getContext("2d",{alpha:true});if(!ctx)throw Error("Canvas unavailable");
  let w=300,h=150,pixel=1;
  const vp=new T.Matrix4(),mvp=new T.Matrix4(),worldNormal=new T.Matrix3(),worldCenter=new T.Vector3(),tmp=new T.Vector3(),cameraPos=new T.Vector3(),lightDir=new T.Vector3(.35,.8,.55).normalize();
  const geometryData=new WeakMap(),styleCache=new Map();
  function rgb(m,shade=1){
    const c=m.color??new T.Color(0xffffff),e=m.emissive,em=m.emissiveIntensity||0;
    const gain=Math.max(.12,shade);
    const conv=n=>Math.round(T.MathUtils.clamp(T.ColorManagement.workingToColorSpace(new T.Color(n,n,n),T.SRGBColorSpace).r,0,1)*255);
    const r=conv(c.r*gain+(e?.r||0)*em*.26),g=conv(c.g*gain+(e?.g||0)*em*.26),b=conv(c.b*gain+(e?.b||0)*em*.26);
    return "rgb("+r+","+g+","+b+")";
  }
  function shadeStyle(m,shade){const v=Math.round(shade*12)/12,k=(m.id??m.uuid)+":"+v;if(!styleCache.has(k))styleCache.set(k,rgb(m,v));return styleCache.get(k)}
  function proj(x,y,z,mat){
    const a=mat.elements,ww=a[3]*x+a[7]*y+a[11]*z+a[15];if(ww<=.18)return null;
    const px=(a[0]*x+a[4]*y+a[8]*z+a[12])/ww,py=(a[1]*x+a[5]*y+a[9]*z+a[13])/ww;
    return[(px*.5+.5)*w,(-py*.5+.5)*h,ww];
  }
  function geometryInfo(g){
    let info=geometryData.get(g);if(info)return info;
    const p=g.attributes.position.array,index=g.index?.array||null,tris=[];
    if(g.type!=="TorusGeometry"&&g.type!=="SphereGeometry"){
      const cnt=index?index.length:p.length/3,skip=1;
      for(let j=0;j+2<cnt;j+=3*skip){
        const a=(index?index[j]:j)*3,b=(index?index[j+1]:j+1)*3,c=(index?index[j+2]:j+2)*3;
        const ux=p[b]-p[a],uy=p[b+1]-p[a+1],uz=p[b+2]-p[a+2],vx=p[c]-p[a],vy=p[c+1]-p[a+1],vz=p[c+2]-p[a+2];
        const nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx,ln=Math.hypot(nx,ny,nz)||1;
        if(g.type==="CylinderGeometry"&&!g.userData.skipCpuCap&&Math.abs(ny/ln)>.999)continue;
        tris.push([a/3,b/3,c/3,nx/ln,ny/ln,nz/ln])
      }
    }
    info={p,index,tris};geometryData.set(g,info);return info;
  }
  function render(scene,camera){
    scene.updateMatrixWorld(true);camera.updateMatrixWorld(true);
    vp.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse);cameraPos.setFromMatrixPosition(camera.matrixWorld);
    ctx.setTransform(pixel,0,0,pixel,0,0);ctx.clearRect(0,0,w,h);
    const primitives=[],lineRecords=[];
    scene.traverse(o=>{
      if(!o.visible||(!o.isMesh&&!o.isLine&&!o.isPoints&&!o.isSprite))return;
      mvp.multiplyMatrices(vp,o.matrixWorld);
      const center=proj(0,0,0,mvp);
      const mat=Array.isArray(o.material)?o.material[0]:o.material;if(!mat)return;
      if(o.isSprite){if(!center)return;const s=o.scale.x*h/(center[2]*1.05);if(s<2)return;primitives.push({kind:"glow",x:center[0],y:center[1],d:center[2]+2,r:s*.53,color:mat.color.getStyle(),alpha:Math.min(.3,mat.opacity)});return}
      if(o.isPoints){const p=o.geometry.attributes.position.array;for(let i=0;i<p.length;i+=3){const q=proj(p[i],p[i+1],p[i+2],mvp);if(q&&q[0]>0&&q[0]<w&&q[1]>0&&q[1]<h)primitives.push({kind:"dot",x:q[0],y:q[1],d:q[2],r:Math.max(.5,Math.min(1.7,h*.025/q[2])),color:"#C3C3C3",alpha:.45})}return}
      if(o.isLine){
        const p=o.geometry.attributes.position.array;const index=o.geometry.index?.array;const n=index?index.length:p.length/3;
        const color=mat.color?.getStyle()||"#6E8EB5",alpha=mat.opacity??1;
        for(let i=0;i<n-1;i+=o.isLineSegments?2:1){const a=(index?index[i]:i)*3,b=(index?index[i+1]:i+1)*3;const v=proj(p[a],p[a+1],p[a+2],mvp),q=proj(p[b],p[b+1],p[b+2],mvp);if(!v||!q)continue;if(Math.max(v[0],q[0])<0||Math.min(v[0],q[0])>w||Math.max(v[1],q[1])<0||Math.min(v[1],q[1])>h)continue;lineRecords.push({kind:"line",a:v,b:q,d:(v[2]+q[2])*.5,color,alpha,width:1})}return
      }
      if(!center||center[2]>72)return;
      if(o.geometry.type==="TorusGeometry"){
        const rad=o.geometry.parameters.radius,thick=o.geometry.parameters.tube,color=shadeStyle(mat,1.3);
        let last=null;
        for(let i=0;i<=48;i++){const a=i/48*TAU,q=proj(Math.cos(a)*rad,Math.sin(a)*rad,0,mvp);if(last&&q)lineRecords.push({kind:"line",a:last,b:q,d:(last[2]+q[2])*.5,color,alpha:.82,width:Math.max(1,thick*h/(q[2]*.7))});last=q}return
      }
      if(o.geometry.type==="SphereGeometry"){const r=o.geometry.parameters.radius*h/(center[2]*.9);if(r>.6)primitives.push({kind:"dot",x:center[0],y:center[1],d:center[2],r,color:shadeStyle(mat,1.1),alpha:1});return}
      const {p,tris}=geometryInfo(o.geometry);if(!tris.length)return;
      if(o.geometry.type==="CylinderGeometry"&&!o.geometry.userData.skipCpuCap&&!o.geometry.parameters.openEnded){
        const {radiusTop,radiusBottom,height,radialSegments,thetaStart,thetaLength}=o.geometry.parameters;
        for(const [rad,y,top] of [[radiusTop,height/2,true],[radiusBottom,-height/2,false]]){
          if(rad<.001)continue;const pts=[];
          for(let i=0;i<radialSegments;i++){const a=thetaStart+i/radialSegments*thetaLength;const q=proj(rad*Math.sin(a),y,rad*Math.cos(a),mvp);if(q)pts.push(q)}
          if(pts.length<3)continue;
          let area=0,depth=0;for(let i=0;i<pts.length;i++){const p=pts[i],q=pts[(i+1)%pts.length];area+=p[0]*q[1]-q[0]*p[1];depth+=p[2]}
          // A top cap is wound opposite to a bottom cap.
          if((top&&area>0)||(!top&&area<0))continue;
          primitives.push({kind:"polygon",points:pts,d:depth/pts.length+(rad>1.3?(1.55-o.getWorldPosition(worldCenter).y)*.8:0),color:shadeStyle(mat,top?1.12:.45),alpha:mat.transparent?mat.opacity:1})
        }
      }
      const coords=new Array(p.length/3);
      for(let i=0;i<p.length;i+=3)coords[i/3]=proj(p[i],p[i+1],p[i+2],mvp);
      worldNormal.getNormalMatrix(o.matrixWorld);
      for(const f of tris){
        const a=coords[f[0]],b=coords[f[1]],c=coords[f[2]];if(!a||!b||!c)continue;
        if(Math.max(a[0],b[0],c[0])<0||Math.min(a[0],b[0],c[0])>w||Math.max(a[1],b[1],c[1])<0||Math.min(a[1],b[1],c[1])>h)continue;
        const signed=(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);if(signed>=0&&mat.side!==T.DoubleSide)continue;
        tmp.set(f[3],f[4],f[5]).applyMatrix3(worldNormal).normalize();let shade=.45+.58*Math.max(0,tmp.dot(lightDir))+.15*Math.max(0,tmp.y);
        if(mat.side===T.DoubleSide&&signed>0)shade=.75;
        primitives.push({kind:"face",a,b,c,d:(a[2]+b[2]+c[2])/3,color:shadeStyle(mat,shade),alpha:mat.transparent?mat.opacity:1})
      }
    });
    primitives.push(...lineRecords);primitives.sort((a,b)=>b.d-a.d);
    for(const o of primitives){
      ctx.globalAlpha=o.alpha*Math.max(.26,Math.min(1,1-(o.d-18)*.012));
      if(o.kind==="polygon"){
        ctx.fillStyle=o.color;ctx.strokeStyle=o.color;ctx.lineWidth=.6;ctx.beginPath();ctx.moveTo(o.points[0][0],o.points[0][1]);for(const q of o.points.slice(1))ctx.lineTo(q[0],q[1]);ctx.closePath();ctx.fill();ctx.stroke();
      }else if(o.kind==="face"){
        ctx.fillStyle=o.color;ctx.strokeStyle=o.color;ctx.lineWidth=.5;ctx.beginPath();ctx.moveTo(o.a[0],o.a[1]);ctx.lineTo(o.b[0],o.b[1]);ctx.lineTo(o.c[0],o.c[1]);ctx.closePath();ctx.fill();ctx.stroke()
      }else if(o.kind==="line"){
        ctx.strokeStyle=o.color;ctx.lineWidth=o.width;ctx.beginPath();ctx.moveTo(o.a[0],o.a[1]);ctx.lineTo(o.b[0],o.b[1]);ctx.stroke()
      }else if(o.kind==="dot"){
        ctx.fillStyle=o.color;ctx.beginPath();ctx.arc(o.x,o.y,o.r,0,TAU);ctx.fill()
      }else{
        const grad=ctx.createRadialGradient(o.x,o.y,0,o.x,o.y,Math.max(1,o.r));grad.addColorStop(0,o.color);grad.addColorStop(1,"transparent");ctx.fillStyle=grad;ctx.fillRect(o.x-o.r,o.y-o.r,o.r*2,o.r*2)
      }
    }
    ctx.globalAlpha=1;
  }
  return{setClearColor(){},setPixelRatio(v){pixel=v},setSize(x,y){w=x;h=y;canvas.width=Math.round(x*pixel);canvas.height=Math.round(y*pixel)},render};
}

// Merge static opaque meshes of the same material for accelerated rendering.
// Existing line children and animated elements are preserved.
export function batchStaticMeshes(groups,animated){
  const changing=new Set(animated);
  for(const root of groups){
    root.updateMatrixWorld(true);
    const inverseRoot=new T.Matrix4().copy(root.matrixWorld).invert(),bucket=new Map();
    function visit(object,moving=false){
      moving=moving||changing.has(object);
      if(!moving&&object.isMesh&&!Array.isArray(object.material)&&!object.material.transparent){
        if(!bucket.has(object.material))bucket.set(object.material,[]);
        bucket.get(object.material).push(object);
      }
      for(const child of [...object.children])visit(child,moving)
    }
    visit(root);
    for(const [material,objects] of bucket){
      if(objects.length<3)continue;
      try{
        const chunks=[];let total=0;
        for(const object of objects){
          const source=object.geometry.index?object.geometry.toNonIndexed():object.geometry.clone();
          source.applyMatrix4(new T.Matrix4().multiplyMatrices(inverseRoot,object.matrixWorld));
          if(!source.attributes.normal)source.computeVertexNormals();
          chunks.push(source);total+=source.attributes.position.array.length;
        }
        const positions=new Float32Array(total),normals=new Float32Array(total);let offset=0;
        for(const g of chunks){positions.set(g.attributes.position.array,offset);normals.set(g.attributes.normal.array,offset);offset+=g.attributes.position.array.length;g.dispose()}
        const combined=new T.BufferGeometry();combined.setAttribute("position",new T.BufferAttribute(positions,3));combined.setAttribute("normal",new T.BufferAttribute(normals,3));combined.computeBoundingSphere();
        for(const object of objects){for(const child of [...object.children])root.attach(child);object.removeFromParent();object.geometry.dispose()}
        root.add(new T.Mesh(combined,material));
      }catch{ /* Keep the original individual meshes if an unsupported geometry is encountered. */ }
    }
  }
}
