const fs=require("fs"),vm=require("vm"),path=require("path");
const ctx={window:{}};vm.createContext(ctx);
for(const name of ["city-geometry.js","city-mesh.js","city-camera.js"])vm.runInContext(fs.readFileSync(path.join(__dirname,"../dist",name),"utf8"),ctx);
const m=ctx.window.LUMENVA_MESH.build(ctx.window.LUMENVA_CITY_GEOMETRY);
const cameras=Array.from({length:31},(_,i)=>({...ctx.window.LUMENVA_CAMERA.frame(960,632,i/30),officeLights:ctx.window.LUMENVA_MESH.officeLevels(i/30),cityLights:ctx.window.LUMENVA_MESH.cityLevels(i/30)}));
fs.writeFileSync(process.argv[2]||"/tmp/lumenva-city-mesh.json",JSON.stringify({...m,cameras}));
console.log(m.groups.map(g=>({name:g.name,vertices:g.positions.length/3,triangles:g.indices.length/3})),m.tower)
