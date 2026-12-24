/* Original architectural city mesh. Each tube, wall, roof and slab is a closed
   three-dimensional volume with normals; no bitmap or line-only tower. */
(() => {
"use strict";
const TAU=Math.PI*2;
const baseMaterials=[
 {name:"Obsidian glass",color:0x172332,emit:0x070b12,strength:.12,metal:.57,rough:.23},
 {name:"Graphite massing",color:0x111922,emit:0x070a10,strength:.08,metal:.32,rough:.55},
 {name:"Roof / concrete",color:0x18202d,emit:0x090d16,strength:.07,metal:.25,rough:.52},
 {name:"Distant blue steel",color:0x314454,emit:0x425f7b,strength:.23,metal:.4,rough:.36},
 {name:"Structural frame",color:0x6a8098,emit:0x90b7dd,strength:.67,metal:.38,rough:.31},
 {name:"Luminous crown",color:0xb3d4f0,emit:0xa2c8e9,strength:1.02,metal:.15,rough:.27},
 {name:"Light ribbon",color:0x8cb5df,emit:0x93c1ed,strength:1.58,metal:.1,rough:.38},
 {name:"City lights",color:0x7696b6,emit:0x91bde5,strength:1.10,metal:.08,rough:.45},
 {name:"Roadbed",color:0x080c13,emit:0x05070c,strength:.08,metal:.12,rough:.52},
 {name:"Urban roof outlines",color:0x617b97,emit:0x8eB9e7,strength:.74,metal:.24,rough:.36},
 {name:"Urban floor lights",color:0x7296b9,emit:0x83baff,strength:1.04,metal:.03,rough:.45},
 {name:"Urban windows",color:0x4c6c8c,emit:0x79b2df,strength:1.35,metal:.04,rough:.42},
 {name:"Urban dim windows",color:0x405e78,emit:0x6a9bc3,strength:.46,metal:.06,rough:.42},
 {name:"Office furniture",color:0x72889f,emit:0x152031,strength:.32,metal:.25,rough:.51},
 {name:"Office computer cases",color:0x172b3a,emit:0x101a24,strength:.16,metal:.4,rough:.32},
 {name:"Office monitor bezels",color:0x171f2b,emit:0x22384f,strength:.23,metal:.31,rough:.31}
];
// The office system is driven only by scroll position, so reversing a scroll
// restores exactly the same active floors. Two staggered energy waves travel
// vertically through the 64 levels; light fades smoothly at each boundary.
const officeLevels=p=>Array.from({length:64},(_,k)=>{
 const x=k/63,phase=TAU*(x*1.65-p*2.35)+(k%3)*.10;
 const v=.5+.5*Math.cos(phase);
 const t=Math.max(0,Math.min(1,(v-.23)/.44));
 return .035+.965*t*t*(3-2*t);
});

const CITY_BANDS=16, CITY_BAND_SIZE=3.5;
const urbanBand=(x,y)=>Math.min(CITY_BANDS-1,Math.floor(Math.hypot(x,y)/CITY_BAND_SIZE));
const smooth01=(a,b,x)=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t)};
// A front of light travels outwards from the tower through the actual city
// districts. Its position depends on scroll only, not time; reverse scroll
// plays the same energy wave backwards without flicker or random state.
function cityLevels(progress){
 const p=Math.max(0,Math.min(1,progress)),head=.2+p*(CITY_BANDS-1.10);
 const engage=smooth01(0,.15,p);
 return Array.from({length:CITY_BANDS},(_,b)=>{
  const d=head-b;
  const ahead=.34+.60*smooth01(-1.6,2.1,d);
  const crest=1.12*Math.exp(-.5*(d/1.16)**2);
  const tail=.16*Math.exp(-.5*((d-3.1)/1.8)**2);
  const v=Math.min(1.86,ahead+crest+tail);
  return 1+(v-1)*engage;
 });
}
const mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t),sub=(a,b)=>a.map((v,i)=>v-b[i]),cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],unit=a=>{let m=Math.hypot(...a)||1;return a.map(v=>v/m)};
function build(world){
 const materials=baseMaterials.map(m=>({...m}));
 const floorStart=materials.length;
 for(let k=0;k<64;k++)materials.push({name:"Office light "+String(k+1).padStart(2,"0"),floor:k,color:0x426b91,emit:0xa1dfff,strength:2.9,metal:.03,rough:.32});
 // Duplicate only four luminous city materials into sixteen geographic
 // bands. Geometry and lighting remain batched rather than adding one
 // separate light or object for each of the 1,032 buildings.
 const cityStart=materials.length;
 for(let b=0;b<CITY_BANDS;b++)for(let m=9;m<=12;m++)materials.push({...baseMaterials[m],name:baseMaterials[m].name+" / District "+String(b+1).padStart(2,"0"),urbanBand:b,urbanMaterial:m});
 const urban=(m,x,y)=>cityStart+urbanBand(x,y)*4+(m-9);
 const groups=materials.map(m=>({name:m.name,positions:[],indices:[]}));
 let cityLit=0,workstations=0;
 let seed=34197;const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 function face(p,idx){const g=groups[idx],at=g.positions.length/3;for(const v of p)g.positions.push(...v);for(let i=1;i<p.length-1;i++)g.indices.push(at,at+i,at+i+1)}
 function ring(x,y,w,d,z,ch=.08){
  let a=w/2,b=d/2,k=Math.min(ch,a*.34,b*.34);
  return [[-a+k,-b],[a-k,-b],[a,-b+k],[a,b-k],[a-k,b],[-a+k,b],[-a,b-k],[-a,-b+k]].map(([u,v])=>[x+u,y+v,z])
 }
 function shell(a,b,m,top=m){let n=a.length;for(let i=0;i<n;i++)face([a[i],a[(i+1)%n],b[(i+1)%n],b[i]],m);face([...b],top);face([...a].reverse(),m)}
 function box(x,y,w,d,z,h,m,roof=m,ch=.06){const A=ring(x,y,w,d,z,ch),B=ring(x,y,w,d,z+h,ch);shell(A,B,m,roof);return [A,B]}
 function tube(a,b,r,m,sides=4){
  const axis=sub(b,a);if(Math.hypot(...axis)<.00001)return;
  const n=unit(axis),u=unit(cross(n,Math.abs(n[2])>.92?[0,1,0]:[0,0,1])),v=cross(n,u),g=groups[m],start=g.positions.length/3;
  for(let p of [a,b])for(let i=0;i<sides;i++){const t=TAU*i/sides,co=Math.cos(t)*r,si=Math.sin(t)*r;g.positions.push(p[0]+u[0]*co+v[0]*si,p[1]+u[1]*co+v[1]*si,p[2]+u[2]*co+v[2]*si)}
  for(let i=0;i<sides;i++){const j=(i+1)%sides;g.indices.push(start+i,start+j,start+sides+j,start+i,start+sides+j,start+sides+i)}
  for(let i=1;i<sides-1;i++)g.indices.push(start,start+i+1,start+i,start+sides,start+sides+i,start+sides+i+1);
 }
 function loop(a,r,m){for(let i=0;i<a.length;i++)tube(a[i],a[(i+1)%a.length],r,m)}
 // Physically solid blocks, urban podiums, recessed glass and mechanical roofs.
 box(0,0,320,320,-.23,.20,8,8,0);
 for(let i=-19;i<=19;i++){
  const n=i*2.7;
  for(let off of [-.32,.32]){
   for(let j=-52;j<52;j+=4){
    const end=Math.min(52,j+4),mid=(j+end)/2;
    tube([n+off,j,.015],[n+off,end,.015],.013,urban(9,n+off,mid));
    tube([j,n+off,.015],[end,n+off,.015],.013,urban(9,mid,n+off));
   }
  }
 }
 for(let i=0;i<1150;i++){
  let a=Math.floor(rand()*36-18)*2.7+(rand()>.5?.34:-.34),b=rand()*96-48,sz=.05+rand()*.16;
  if(i%2)tube([a,b,.038],[a,b+sz,.038],.017,urban(10,a,b));else tube([b,a,.038],[b+sz,a,.038],.017,urban(10,b,a));
 }
 for(const q of world){
  if(q.type==="tower")continue;
  const far=q.r>24,h=q.h,beacon=q.type==="beacon",detail=q.r<18&&h>2.25,m=far?1:0,edge=far?3:4;
  const [A,B]=box(q.x,q.y,q.w,q.d,0,h,m,2,.07);
  const U=m=>urban(m,q.x,q.y);
  loop(B,far?.012:.018,U(9));
  // Light every building, including the distant urban fabric. Real surface
  // strips follow the four façades (not screen-space rectangles).
  const elevations=Math.max(1,Math.min(36,Math.floor(h/.46)));
  const ex=q.w/2+.009,ey=q.d/2+.009;
  for(let j of [0,2,4,6])tube(A[j],B[j],far?.009:.013,U(9));
  function wallStrip(side,z,lo,hi,thick,mat){
   const X=q.x,Y=q.y;
   let a,b;
   if(side===0){a=[X+ex*lo,Y-ey,z];b=[X+ex*hi,Y-ey,z]}
   else if(side===1){a=[X+ex,Y+ey*lo,z];b=[X+ex,Y+ey*hi,z]}
   else if(side===2){a=[X+ex*hi,Y+ey,z];b=[X+ex*lo,Y+ey,z]}
   else {a=[X-ex,Y+ey*hi,z];b=[X-ex,Y+ey*lo,z]}
   face([a,b,[b[0],b[1],z+thick],[a[0],a[1],z+thick]],U(mat));
  }
  for(let k=0;k<elevations;k++){
   const height=h*(k+.25)/elevations;
   const band=Math.min(.045,h/elevations*.11);
   const main=(k+Math.floor(q.r*7))%4===0?10:12;
   for(let side=0;side<4;side++){
    wallStrip(side,height,-.89,.89,band,main);
    if(!far||k%2===0){
     const n=far?2:3;
     for(let c=0;c<n;c++){const u=-.78+c*(1.56/n);const active=(k*13+c*7+side*11+Math.floor(q.x*13+q.y*25))%5!==0;
      wallStrip(side,height+band*2,u,u+.89/n,Math.min(.10,h/elevations*.30),active?11:12);
     }
    }
   }
  }
  cityLit++;
  if(!far){
   // The illuminated vertical frame is already provided above.
   let podium=h>5?Math.min(1.0,h*.16):.18;
   box(q.x,q.y,q.w*1.1,q.d*1.1,0,podium,1,2,.08);
   if(h>4){let [RA,RB]=box(q.x,q.y,q.w*.67,q.d*.67,h,.16+Math.min(.5,h*.04),2,2,.06);loop(RB,.013,3);if(rand()>.62){tube([q.x,q.y,h+.31],[q.x,q.y,h+.85],.021,4);box(q.x,q.y,.09,.09,h+.83,.06,7,7,.01)}}
  }
  // Recessed mechanical housings and terrace outlines break up the roof slabs
  // near the camera without changing the existing city plan or tower.
  if(!far && h>3.1 && !beacon && q.detail>.40){
   const aw=q.w*.28,ad=q.d*.46,ah=Math.min(.38,h*.052);
   const cx=q.x-q.w*.23,cy=q.y+q.d*.17;
   const [,roof]=box(cx,cy,aw,ad,h+.02,ah,1,2,.035);
   loop(roof,.009,3);
   if(q.detail>.72)for(let k=0;k<4;k++){
    const z=h+.045+ah*k/5;
    tube([cx-aw*.38,cy-ad*.51,z],[cx+aw*.38,cy-ad*.51,z],.007,3);
   }
  }
  if(detail||beacon){
   const floors=Math.min(42,Math.floor(h/.38));
   for(let k=1;k<floors;k++){
    const z=h*k/floors,pts=ring(q.x,q.y,q.w+.016,q.d+.016,z,.07);
    let highlighted=beacon&&k>3&&k<floors*.76;
    loop(pts,highlighted?.022:.009,U(highlighted?10:12));
    if(highlighted){const u=Math.sin((k-3)/(floors*.76-3)*Math.PI);if(u>.32){const f=ring(q.x,q.y,q.w+.028,q.d+.028,z,.07);for(let j of [0,2,4,6]){let a=mix(f[j],f[j+1],.12),b=mix(f[j],f[j+1],.88);for(let aZ of [.04,.10])tube([a[0],a[1],z+aZ],[b[0],b[1],z+aZ],.013,U(10))}}}
   }
   for(let j of [0,2,4,6])for(let k of [.25,.5,.75])tube(mix(A[j],A[j+1],k),mix(B[j],B[j+1],k),.008,3);
   for(let i=0;i<Math.floor(h*1.3);i++){
    let j=[0,2,4,6][Math.floor(rand()*4)],f=rand(),z=.4+rand()*(h-.55),a=mix(A[j],A[j+1],f),b=mix(A[j],A[j+1],Math.min(.98,f+.055));
    tube([a[0]*1+a[0]*.0,a[1],z],[b[0],b[1],z],.015,U(11))
   }
  }
 }
 // The central tower uses an original, curved C footprint with a hollow core,
 // actual glass walls, floor plates, thick steel ribs and a twisted open crown.
 const N=17,F=64,outer=1.89,inner=.95; // sixteen arc subdivisions; gap faces the camera
 function arc(z,inside){
  const t=z/27.0,R=(inside?inner:outer)*(1-.16*t+.08*Math.sin(t*TAU)),ang=-.6+.84*t+.15*Math.sin(t*Math.PI);
  const a=[];for(let j=0;j<N;j++){const theta=(.37+(TAU-.86)*j/(N-1))+ang;a.push([Math.cos(theta)*R+.10*Math.sin(t*4.3),Math.sin(theta)*R,z])}return a
 }
 const floors=Array.from({length:F+1},(_,i)=>({o:arc(27*i/F,false),i:arc(27*i/F,true)}));
 for(let k=0;k<F;k++){
  const a=floors[k],b=floors[k+1];
  for(let j=0;j<N-1;j++){
   if(k%4===0 && j>=3 && j<=12)face([a.o[j],a.o[j+1],b.o[j+1],b.o[j]],0);
   if(k%5===0 && j>=3 && j<=12)face([a.i[j+1],a.i[j],b.i[j],b.i[j+1]],0);
   face([a.i[j],a.i[j+1],a.o[j+1],a.o[j]],2)
  }
  // Keep the C-shaped open ends, with the structural ribs supporting them.
  // Furnished office floors can now be seen from both sides of the gap.
  const floorZ=a.o[0][2],lit=floorStart+k;
  // Closed interior desks, cabinets, displays, monitor stands, keyboard
  // and chairs. The screen front and overhead strips are separate geometry
  // grouped by floor, so their light level really changes independently.
  const put=(x,y,n,t,u,v,z)=>[x+t[0]*u+n[0]*v,y+t[1]*u+n[1]*v,z];
  function obox(x,y,n,t,z,w,d,h,mat){
   const pts=[[-w/2,-d/2],[w/2,-d/2],[w/2,d/2],[-w/2,d/2]];
   shell(pts.map(([u,v])=>put(x,y,n,t,u,v,z)),pts.map(([u,v])=>put(x,y,n,t,u,v,z+h)),mat)
  }
  for(let j of [0,3,7,11,15,16]){
   const u=a.o[j],v=a.i[j],center=mix(v,u,j===0||j===16?.57:.62);
   const n=unit([u[0]-v[0],u[1]-v[1],0]),t=[-n[1],n[0],0];
   const [x,y]=center;
   const pos=(u,v,z)=>put(x,y,n,t,u,v,floorZ+z);
   // Desk and legs; one tower PC, chair, monitor stand and display per seat.
   obox(x,y,n,t,floorZ+.105,.37,.22,.025,13);
   for(const off of [-.135,.135]){const L=pos(off,-.062,.018);obox(L[0],L[1],n,t,L[2],.030,.045,.086,13)}
   const pc=pos(.13,.006,.13);obox(pc[0],pc[1],n,t,pc[2],.075,.095,.135,14);
   const led=pos(.13,.058,.176);face([put(led[0],led[1],n,t,-.014,0,led[2]),put(led[0],led[1],n,t,.014,0,led[2]),put(led[0],led[1],n,t,.014,0,led[2]+.025),put(led[0],led[1],n,t,-.014,0,led[2]+.025)],lit);
   const mon=pos(-.035,-.005,.148);obox(mon[0],mon[1],n,t,mon[2],.038,.052,.045,14);
   obox(mon[0],mon[1],n,t,floorZ+.185,.235,.035,.15,15);
   // Front and back lit panels remain legible on a moving camera.
   for(const side of [-1,1]){
    let z=floorZ+.197;const d=side*.0185;
    face([put(mon[0],mon[1],n,t,-.106,d,z),put(mon[0],mon[1],n,t,.106,d,z),put(mon[0],mon[1],n,t,.106,d,z+.126),put(mon[0],mon[1],n,t,-.106,d,z+.126)],lit);
    // Fine dashboard strokes modelled atop each display.
    const dd=side*.0195;
    for(let b=0;b<3;b++){const v=z+.025+b*.033;
     face([put(mon[0],mon[1],n,t,-.085,dd,v),put(mon[0],mon[1],n,t,.055-b*.020,dd,v),put(mon[0],mon[1],n,t,.055-b*.020,dd,v+.008),put(mon[0],mon[1],n,t,-.085,dd,v+.008)],14)
    }
   }
   const key=pos(-.04,.072,.135);obox(key[0],key[1],n,t,key[2],.19,.045,.009,14);
   const seat=pos(-.035,-.15,.058);obox(seat[0],seat[1],n,t,seat[2],.118,.115,.033,13);
   const chair=pos(-.035,-.2,.080);obox(chair[0],chair[1],n,t,chair[2],.118,.025,.115,14);
   const led1=pos(-.18,0,.378),led2=pos(.18,0,.378);tube(led1,led2,.018,lit,4);
   workstations++;
  }
  // Individually illuminated perimeter strips reinforce the floor's on/off
  // state even at a distance; the permanent external structure stays lit.
  for(let j=0;j<N-1;j++){
   const u=mix(a.i[j],a.o[j],.85),v=mix(a.i[j+1],a.o[j+1],.85);
   if(j%2===0||j===N-2)tube([u[0],u[1],floorZ+.36],[v[0],v[1],floorZ+.36],.016,lit,4);
  }
 }
 for(let k=0;k<=F;k++){
  const a=floors[k],r=k%5===0?.025:.014,m=k%5===0?4:3;
  for(let j=0;j<N-1;j++){tube(a.o[j],a.o[j+1],r,m);tube(a.i[j],a.i[j+1],r*.85,m)}
  tube(a.o[0],a.i[0],r,4);tube(a.o[N-1],a.i[N-1],r,4);
 }
 for(let k=0;k<F;k++){
  const a=floors[k],b=floors[k+1];
  for(let j=0;j<N;j+=2){
   const edge=j===0||j===N-1,t=j%4===0?.026:.014;
   tube(a.o[j],b.o[j],edge?.043:t,edge?5:4);
   if(j%4===0)tube(a.i[j],b.i[j],.017,4);
  }
 }
 for(let k=0;k<F-8;k+=8)for(let j=0;j<N-4;j+=4){
  tube(floors[k].o[j],floors[k+8].o[j+4],.020,4);
  tube(floors[k].o[j+4],floors[k+8].o[j],.016,3);
 }
 // Delicate vertical façade fins and selective illuminated bridge bands.
 for(let k=0;k<F;k+=4){
  const a=floors[k],b=floors[Math.min(k+4,F)];
  for(const j of [1,5,9,13,15])tube(a.o[j],b.o[j],.009,3);
  if(k===16||k===32||k===48){
   for(let j=0;j<N-1;j++){
    const u=a.o[j],v=a.o[j+1];
    tube([u[0],u[1],u[2]+.025],[v[0],v[1],v[2]+.025],.013,5);
   }
  }
 }
 const top=floors[F];for(let j=0;j<N-1;j++)face([top.i[j],top.i[j+1],top.o[j+1],top.o[j]],2);
 for(let j of [0,4,8,12,16])tube(top.o[j],[0,0,28.8],.032,5);
 tube([0,0,27.1],[0,0,32.0],.028,5,6);
 for(let z of [27,28.2,29.3]){
  let size=2.2-(z-27)*.35;tube([-size,0,z],[size,0,z],.024,6);tube([0,-size,z],[0,size,z],.024,5);
 }
 for(let z of [29.9,30.8,31.9])box(0,0,.12,.12,z,.10,6,6,.02);
 // Podium below the tower: layered circular plinth and actual ring accents.
 for(let k=0;k<3;k++){
  let z=.13+k*.18,r=2.4-k*.18;const a=[],b=[];for(let j=0;j<28;j++){let t=TAU*j/28;a.push([r*Math.cos(t),r*Math.sin(t),z]);b.push([r*Math.cos(t),r*Math.sin(t),z+.16])}shell(a,b,1,2);loop(b,.018,4)
 }
 return {materials,groups:groups.filter(g=>g.indices.length),buildingCount:world.length,cityLit,cityBands:CITY_BANDS,workstations,tower:{floors:F,footprint:"C-shaped open curved shaft",height:32}};
}
window.LUMENVA_MESH={build,materials:baseMaterials,officeLevels,cityLevels,urbanBand};
})();
