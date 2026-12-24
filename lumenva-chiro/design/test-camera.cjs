const assert=require("node:assert/strict"), fs=require("node:fs"), vm=require("node:vm"), path=require("node:path");
const context={window:{}};vm.createContext(context);
vm.runInContext(fs.readFileSync(path.join(__dirname,"../dist/city-camera.js"),"utf8"),context);
const cam=context.window.LUMENVA_CAMERA;
const dist=a=>Math.hypot(a[0],a[1]);
for(const [w,h] of [[1366,936],[1200,750],[390,844],[360,640]]){
 let p0=cam.frame(w,h,0),p1=cam.frame(w,h,.5),p2=cam.frame(w,h,.75),p3=cam.frame(w,h,1);
 assert.equal(p0.text,1);assert.equal(p0.poster,1);assert.equal(p0.exit,0);
 assert.equal(p1.text,0);assert.equal(p2.poster,0);assert.equal(p3.exit,1);
 assert(dist(p0.eye)>dist(p1.eye)&&dist(p1.eye)>dist(p2.eye));
 assert(p2.look[2]>p1.look[2]&&p1.look[2]>p0.look[2]);
 assert.notDeepEqual(p0.eye,p1.eye);assert.deepEqual(cam.frame(w,h,0),p0);
 for(let i=0;i<=100;i++){const f=cam.frame(w,h,i/100);assert([...f.eye,...f.look,f.cx,f.cy,f.pixelFocal].every(Number.isFinite))}
 console.log(w+"x"+h+": reversible 3D camera, vertical climb, fade, finite perspectives passed");
}
