/* True volumetric Three.js renderer; same closed mesh as the Blender fallback. */
import * as THREE from "./vendor/three.module.min.js";
function create(canvas,world){
 if(!canvas||!window.LUMENVA_MESH)return null;
 let renderer;
 try{const ctx=canvas.getContext("webgl2",{alpha:false,antialias:true,powerPreference:"high-performance"});if(!ctx)return null;renderer=new THREE.WebGLRenderer({canvas,context:ctx,antialias:true,powerPreference:"high-performance"});}
 catch{return null}
 let shaderFailed=false;if(renderer.debug){renderer.debug.checkShaderErrors=true;renderer.debug.onShaderError=()=>{shaderFailed=true}}
 renderer.setClearColor(0x0b1019,1);renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.NoToneMapping;
 const scene=new THREE.Scene();scene.background=new THREE.Color(0x080a0f);scene.fog=new THREE.FogExp2(0x080b12,.0125);
 const camera=new THREE.PerspectiveCamera(42,1,.2,210);camera.up.set(0,0,1);
 const model=window.LUMENVA_MESH.build(world);
 const mats=new Map(model.materials.map(m=>[m.name,new THREE.MeshStandardMaterial({color:m.color,emissive:m.emit,emissiveIntensity:m.strength*1.12,metalness:m.metal,roughness:m.rough,side:THREE.DoubleSide})]));
 for(const part of model.groups){
  const g=new THREE.BufferGeometry();g.setAttribute("position",new THREE.Float32BufferAttribute(part.positions,3));g.setIndex(part.indices);g.computeVertexNormals();g.computeBoundingSphere();
  const mesh=new THREE.Mesh(g,mats.get(part.name));mesh.name=part.name;scene.add(mesh);
 }
 const dynamic=model.materials.filter(m=>Number.isInteger(m.floor)).map(m=>({floor:m.floor,mat:mats.get(m.name),base:new THREE.Color(m.color),strength:m.strength}));
 const urbanDynamic=model.materials.filter(m=>Number.isInteger(m.urbanBand)).map(m=>({band:m.urbanBand,mat:mats.get(m.name),base:new THREE.Color(m.color),strength:m.strength}));
 const hemi=new THREE.HemisphereLight(0xc0d4e5,0x080a10,.8);scene.add(hemi);
 function light(hex,intensity,x,y,z){const d=new THREE.DirectionalLight(hex,intensity);d.position.set(x,y,z);scene.add(d)}
 light(0xc0d7f0,1.35,16,-21,48);light(0x6488ba,.76,-24,17,30);light(0x8eb4de,.45,13,12,16);
 function shaft(from,to,r,opacity){const a=new THREE.Vector3(...from),b=new THREE.Vector3(...to),v=b.clone().sub(a);
  const object=new THREE.Mesh(new THREE.CylinderGeometry(r,.02,v.length(),24,1,true),new THREE.ShaderMaterial({uniforms:{tint:{value:new THREE.Color(0x7b98ba)},density:{value:opacity*.58}},transparent:true,side:THREE.DoubleSide,depthWrite:false,blending:THREE.AdditiveBlending,
 vertexShader:`varying vec3 vNormal;varying vec3 vView;varying vec2 vUV;void main(){vUV=uv;vec4 p=modelViewMatrix*vec4(position,1.0);vNormal=normalize(normalMatrix*normal);vView=-p.xyz;gl_Position=projectionMatrix*p;}`,
 fragmentShader:`uniform vec3 tint;uniform float density;varying vec3 vNormal;varying vec3 vView;varying vec2 vUV;void main(){float radial=pow(abs(dot(normalize(vNormal),normalize(vView))),3.2);float ends=smoothstep(0.0,0.12,vUV.y)*(1.0-smoothstep(0.45,1.0,vUV.y));gl_FragColor=vec4(tint,density*radial*ends);}`
 }));
  object.position.copy(a.clone().add(b).multiplyScalar(.5));object.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),v.normalize());scene.add(object)
 }
 shaft([-7,-1,2],[-9,-2,42],3.8,.045);shaft([6.4,4.7,7],[15,11,47],4.6,.045);shaft([0,0,18],[-1,0,43],2.7,.025);

 // Physical geometry is visible from every angle. A low-cost optical glow pass
 // is applied to emissive tubes and window lights, keeping postprocessing local.
 let target=new THREE.WebGLRenderTarget(1,1,{type:renderer.extensions.has("EXT_color_buffer_float")?THREE.HalfFloatType:THREE.UnsignedByteType,depthBuffer:true});
 const screen=new THREE.Scene(),ortho=new THREE.OrthographicCamera(-1,1,1,-1,0,1),material=new THREE.ShaderMaterial({
  uniforms:{tScene:{value:target.texture},texel:{value:new THREE.Vector2(1,1)}},
  vertexShader:`varying vec2 vUV;void main(){vUV=uv;gl_Position=vec4(position.xy,0.0,1.0);}`,
  fragmentShader:`uniform sampler2D tScene;uniform vec2 texel;varying vec2 vUV;
   vec3 bright(vec2 UV){vec3 z=texture2D(tScene,UV).rgb;float l=max(z.r,max(z.g,z.b));return z*smoothstep(.22,.85,l);}
   void main(){vec3 base=texture2D(tScene,vUV).rgb;vec3 glow=bright(vUV)*.13;
    for(int i=0;i<8;i++){float a=float(i)*.785398;vec2 dir=vec2(cos(a),sin(a))*texel;glow+=bright(vUV+dir*3.0)*.05+bright(vUV+dir*8.0)*.026+bright(vUV+dir*12.0)*.007;}
    float radius=length((vUV-vec2(.59,.52))*vec2(1.0,.8));float vign=1.0-.34*smoothstep(.15,.83,radius);vec3 col=(base+glow*.63)*vign;col=mix(col,vec3(dot(col,vec3(.2126,.7152,.0722))),.08);col+=vec3(.003,.004,.006)*(1.0-smoothstep(.05,.4,max(col.r,max(col.g,col.b))));gl_FragColor=vec4(col/(1.0+col*.47),1.0);
    #include <colorspace_fragment>
   }`,depthTest:false,depthWrite:false,toneMapped:false
 });screen.add(new THREE.Mesh(new THREE.PlaneGeometry(2,2),material));
 let lastW=0,lastH=0,lastD=0;
 function render(q,w,h,d){
  if(w!==lastW||h!==lastH||d!==lastD){let px=Math.min(1.5,d);renderer.setPixelRatio(px);renderer.setSize(w,h,false);target.setSize(Math.round(w*px),Math.round(h*px));material.uniforms.texel.value.set(1/(w*px),1/(h*px));lastW=w;lastH=h;lastD=d}
  const levels=window.LUMENVA_MESH.officeLevels(q.progress);
  for(const d of dynamic){const v=levels[d.floor];d.mat.emissiveIntensity=d.strength*v;d.mat.color.copy(d.base).multiplyScalar(.07+v*.93)}
  const cityLevels=window.LUMENVA_MESH.cityLevels(q.progress);
  for(const d of urbanDynamic){const v=cityLevels[d.band];d.mat.emissiveIntensity=d.strength*1.12*v;d.mat.color.copy(d.base).multiplyScalar(Math.sqrt(v))}
  camera.position.set(...q.eye);camera.lookAt(...q.look);camera.aspect=w/h;
  camera.fov=2*Math.atan(h/(2*q.pixelFocal))*180/Math.PI;camera.updateProjectionMatrix();camera.projectionMatrix.elements[8]=1-2*q.cx/w;camera.projectionMatrix.elements[9]=2*q.cy/h-1;
  camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();
  renderer.setRenderTarget(target);renderer.render(scene,camera);renderer.setRenderTarget(null);renderer.render(screen,ortho);if(shaderFailed||renderer.getContext?.().isContextLost?.())throw new Error("WebGL renderer unavailable");
 }
 return {render,meshCount:model.groups.length,triangleCount:model.groups.reduce((n,g)=>n+g.indices.length/3,0),workstations:model.workstations,cityLit:model.cityLit,cityBands:model.cityBands,dispose(){target.dispose();renderer.dispose()}};
}
window.LUMENVA_GPU={create};window.dispatchEvent(new Event("lumenva-gpu-ready"));
