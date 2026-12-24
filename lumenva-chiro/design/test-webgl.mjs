/* Construction smoke test: use actual Three geometry/matrix classes, mock only
   the hardware renderer. The real GPU draw still requires a WebGL2 browser. */
import assert from "node:assert/strict";
import fs from "node:fs/promises";
import vm from "node:vm";
import * as actual from "../dist/vendor/three.module.min.js";
const root=new URL("../dist/",import.meta.url),geom=await fs.readFile(new URL("city-geometry.js",root),"utf8"),cameraCode=await fs.readFile(new URL("city-camera.js",root),"utf8");
const ctx={window:{}};vm.createContext(ctx);vm.runInContext(geom,ctx);vm.runInContext(cameraCode,ctx);vm.runInContext(await fs.readFile(new URL("city-mesh.js",root),"utf8"),ctx);
globalThis.window={dispatchEvent(){},LUMENVA_MESH:ctx.window.LUMENVA_MESH};
globalThis.document={createElement(){return {getContext(){return {createRadialGradient(){return{addColorStop(){}}},fillRect(){}}}}}};
let draws=0,objects=0,pose=[],energy=[],urbanEnergy=[];
class FakeRenderer {
 constructor(){this.extensions={has:()=>true}}
 setClearColor(){} setPixelRatio(){} setSize(){} dispose(){} setRenderTarget(){}
 render(scene,cam){if(scene.children.length<8)return;objects=scene.children.length;assert(objects>=8);assert(cam.projectionMatrix.elements.every(Number.isFinite));pose.push(cam.position.toArray());energy.push(scene.children.filter(o=>/^Office light /.test(o.name)).map(o=>o.material.emissiveIntensity));urbanEnergy.push(scene.children.filter(o=>/District/.test(o.name)).map(o=>o.material.emissiveIntensity));for(const item of scene.children)if(item.geometry){const p=item.geometry.getAttribute("position");if(p)assert(p.array.every(Number.isFinite));}draws++;}
}
const src=(await fs.readFile(new URL("city-webgl.js",root),"utf8")).replace('import * as THREE from "./vendor/three.module.min.js";',"const THREE={...actual, WebGLRenderer:FakeRenderer};");
new Function("actual","FakeRenderer",src)(actual,FakeRenderer);
const gpu=window.LUMENVA_GPU.create({getContext(){return {}}},ctx.window.LUMENVA_CITY_GEOMETRY);assert(gpu);
for(const p of [0,.25,.5,.75,1,0])gpu.render(ctx.window.LUMENVA_CAMERA.frame(1366,936,p),1366,936,1);
assert.equal(draws,6);assert.deepEqual(pose[0],pose[5]);assert.notDeepEqual(pose[0],pose[3]);assert.equal(energy[0].length,64);assert.deepEqual(energy[0],energy.at(-1));assert.notDeepEqual(energy[0],energy[3]);assert(energy[3].some(v=>v<.2)&&energy[3].some(v=>v>2.5));assert(urbanEnergy[0].length>=50);assert.deepEqual(urbanEnergy[0],urbanEnergy.at(-1));assert.notDeepEqual(urbanEnergy[0],urbanEnergy[3]);console.log("Three.js construction:",objects,"scene objects, six distinct/reversible camera renders through the mocked GPU adapter.");
