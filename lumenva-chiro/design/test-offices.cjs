const assert=require("node:assert/strict"), fs=require("node:fs"), vm=require("node:vm"), path=require("node:path");
const context={window:{}};vm.createContext(context);
for(const filename of ["city-geometry.js","city-mesh.js","city-camera.js"])vm.runInContext(fs.readFileSync(path.join(__dirname,"../dist",filename),"utf8"),context);
const M=context.window.LUMENVA_MESH, C=context.window.LUMENVA_CAMERA, world=context.window.LUMENVA_CITY_GEOMETRY;
const scene=M.build(world);
assert.equal(scene.tower.floors,64);assert.equal(scene.workstations,384);assert.equal(scene.cityLit,world.filter(q=>q.type!=="tower").length);
const dynamic=scene.materials.filter(m=>Number.isInteger(m.floor));assert.equal(dynamic.length,64);
for(const m of dynamic){const g=scene.groups.find(g=>g.name===m.name);assert(g&&g.indices.length>100);assert(g.positions.every(Number.isFinite))}
const positions=[0,.18,.4,.64,.78,1,0],lights=positions.map(p=>M.officeLevels(p));
assert.deepEqual(lights[0],lights.at(-1));assert(lights[0].filter((v,i)=>Math.abs(v-lights[3][i])>.5).length>45);
for(const levels of lights){assert.equal(levels.length,64);assert(levels.every(v=>Number.isFinite(v)&&v>=0&&v<=1));assert(levels.some(v=>v<.10));assert(levels.some(v=>v>.9))}
for(const [w,h] of [[1366,936],[1034,533],[390,844],[360,640]]){
 const early=C.frame(w,h,0),close=C.frame(w,h,.64);assert(Math.hypot(close.eye[0],close.eye[1])<.35*Math.hypot(early.eye[0],early.eye[1]));
}
console.log("Office lighting: 64 independent floors, 384 workstations, "+scene.cityLit+" illuminated buildings, deterministic reversible scroll.");
