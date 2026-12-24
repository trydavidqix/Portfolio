"use strict";
(() => {
  const section=document.querySelector(".journey");if(!section)return;
  const header=document.querySelector(".site-header"),stage=section.querySelector(".journey-stage");
  const panels=[...section.querySelectorAll("[data-panel]")],steps=[...section.querySelectorAll(".journey-chapter")],links=[...section.querySelectorAll("[data-scene]")],navLinks=[...document.querySelectorAll("#navlinks a")];
  const motion=section.querySelector("#motionToggle"),bar=document.querySelector("#journeyProgress"),locationName=document.querySelector("#locationName"),status=document.querySelector("#sceneStatus"),media=matchMedia("(prefers-reduced-motion: reduce)");
  const names=["LUMENVA","AGENCY","LABS","GAMES / CONCEPT","CREATOR"],last=steps.length-1,clamp=x=>Math.max(0,Math.min(last,x)),ease=x=>x*x*(3-2*x);
  let chosenChapter=null,alignUntil=0,active=-1,current=0,target=0,reduced=media.matches,scene=null,visible=true,dirty=true,lastTime=0,flight=null,offsets=[],framePending=false,scrollQueued=false,pointer={x:0,y:0},previousScroll=window.scrollY,renderCount=0,renderTotal=0;
  try{const saved=localStorage.getItem("lumenva-reduced");if(saved!==null)reduced=saved==="true"||media.matches}catch{}
  const initialHash=location.hash;
  const updateMotion=()=>{section.classList.toggle("reduced",reduced);motion.setAttribute("aria-pressed",String(reduced));if(reduced){document.documentElement.style.scrollBehavior="auto";flight=null;current=Math.round(target);setPanel(current)}else document.documentElement.style.scrollBehavior="";dirty=true;schedule()};
  function indexForHash(hash){return hash==="#home"?0:steps.findIndex(s=>"#"+s.id===hash)}
  function refreshOffsets(){const h=header.offsetHeight;document.documentElement.style.setProperty("--site-header-height",h+"px");section.style.setProperty("--header-size",h+"px");section.style.setProperty("--actual-stage-height",stage.offsetHeight+"px");offsets=steps.map(s=>s.getBoundingClientRect().top+window.scrollY-h)}
  function calculateTarget(y=window.scrollY){
    if(y<=offsets[0]+1)return 0;if(y>=offsets[last]-1)return last;
    for(let i=0;i<last;i++){if(y>=offsets[i]&&y<offsets[i+1]){const q=i+(y-offsets[i])/(offsets[i+1]-offsets[i]);return Math.abs(q-Math.round(q))<.006?Math.round(q):q}}
    return clamp(target)
  }
  function inJourney(){return offsets.length>0&&window.scrollY<offsets[last]+stage.offsetHeight-1}
  function updateStageVisibility(){
    if(!offsets.length)return;
    const displace=Math.min(stage.offsetHeight,Math.max(0,window.scrollY-offsets[last]));
    stage.style.setProperty("--exit-offset",(-displace)+"px");
    const now=displace<stage.offsetHeight-1;
    stage.classList.toggle("offstage",!now);stage.inert=!now;
    if(visible!==now){visible=now;scene?.setVisible(now);dirty=true}
  }
  function setPanel(n){
    n=Math.round(clamp(n));if(n===active)return;
    panels.forEach((p,i)=>{p.hidden=i!==n;p.classList.toggle("active",i===n)});
    links.forEach((l,i)=>{if(i===n)l.setAttribute("aria-current","true");else l.removeAttribute("aria-current")});
    const selected=n===0?"#home":"#"+steps[n].id;
    if(inJourney())navLinks.forEach(link=>link.classList.toggle("active",link.hash===selected));
    active=n;locationName.textContent=names[n];status.textContent=String(n+1).padStart(2,"0")+" / "+String(steps.length).padStart(2,"0");
    stage.dataset.chapter=String(n);dirty=true;
  }
  function setProgress(p){bar.style.width=(clamp(p)/last*100)+"%";stage.dataset.progress=clamp(p).toFixed(3)}
  function resize(){
    refreshOffsets();
    if(flight){window.scrollTo({top:Math.max(0,offsets[flight.to]),behavior:"instant"});target=flight.to}
    else target=calculateTarget();
    updateStageVisibility();scene?.resize();dirty=true;schedule();
  }
  function goToChapter(n,hash,instant=false){
    n=clamp(n);chosenChapter=n;alignUntil=performance.now()+2200;refreshOffsets();const from=clamp(current);
    if(hash&&location.hash!==hash)history.pushState(null,"",hash);
    // Keep the sticky viewport stable. The camera, rather than a native scroll animation,
    // handles the transition for non-adjacent chapters.
    const top=Math.max(0,offsets[n]);window.scrollTo({top,behavior:"instant"});updateStageVisibility();previousScroll=top;target=n;
    if(reduced||instant||Math.abs(n-from)<.015||!inJourney()){
      flight=null;current=n;setPanel(n);setProgress(n);
    }else{
      flight={from,to:n,start:performance.now(),duration:Math.min(1450,700+Math.abs(n-from)*175),switched:false};
      stage.dataset.transition="moving";
    }
    dirty=true;schedule();
    requestAnimationFrame(()=>{if(chosenChapter===n&&Math.abs(window.scrollY-offsets[n])>1&&performance.now()<alignUntil){window.scrollTo({top:Math.max(0,offsets[n]),behavior:"instant"});updateStageVisibility();dirty=true;schedule()}});
  }
  function cancelFlight(){if(flight){flight=null;stage.dataset.transition="scroll";target=calculateTarget();dirty=true;schedule()}}
  function scrollUpdate(){
    scrollQueued=false;const y=window.scrollY;updateStageVisibility();
    if(chosenChapter!==null&&(performance.now()<alignUntil||Math.abs(y-offsets[chosenChapter])<=32)){
      if(Math.abs(y-offsets[chosenChapter])>1)window.scrollTo({top:Math.max(0,offsets[chosenChapter]),behavior:"instant"});
      target=chosenChapter;
    }else{
      if(flight&&Math.abs(y-offsets[flight.to])>32){cancelFlight()}
      if(!flight)target=calculateTarget(y);
    }
    previousScroll=y;dirty=true;schedule();
  }
  window.addEventListener("scroll",()=>{if(!scrollQueued){if(!flight&&visible)stage.dataset.transition="scroll";scrollQueued=true;requestAnimationFrame(scrollUpdate)}},{passive:true});
  // User interaction always wins over a programmatic flight.
  for(const name of ["wheel","touchstart"])window.addEventListener(name,()=>{chosenChapter=null;cancelFlight()},{passive:true});
  document.addEventListener("pointerdown",e=>{if(e.clientX>=document.documentElement.clientWidth-4){chosenChapter=null;cancelFlight()}},{passive:true});
  window.addEventListener("keydown",event=>{if(["PageUp","PageDown","Home","End","ArrowUp","ArrowDown"," "].includes(event.key)){chosenChapter=null;cancelFlight()}});
  window.addEventListener("resize",resize,{passive:true});new ResizeObserver(resize).observe(header);
  for(const a of document.querySelectorAll('a[href^="#scene-"],a[href="#home"]')){
    a.addEventListener("mousedown",event=>event.preventDefault());
    a.addEventListener("click",event=>{const n=indexForHash(a.hash);if(n<0)return;event.preventDefault();goToChapter(n,a.hash)});
  }
  for(const a of section.querySelectorAll('a[href="#divisions"],.journey-panel a:not([href^="#scene-"])')){
    a.addEventListener("click",event=>{const dest=document.querySelector(a.hash);if(!dest)return;event.preventDefault();chosenChapter=null;flight=null;stage.dataset.transition="idle";if(location.hash!==a.hash)history.pushState(null,"",a.hash);const top=a.hash==="#divisions"?Math.ceil(offsets[last]+stage.offsetHeight):Math.max(0,dest.getBoundingClientRect().top+scrollY-header.offsetHeight-18);window.scrollTo({top,behavior:"instant"});updateStageVisibility();dirty=true;schedule()})
  }
  section.querySelector(".journey-controls").addEventListener("keydown",event=>{
    if(event.key!=="ArrowLeft"&&event.key!=="ArrowRight")return;
    const link=event.target.closest("[data-scene]");if(!link)return;
    event.preventDefault();const n=clamp(Number(link.dataset.scene)+(event.key==="ArrowRight"?1:-1));links[n].focus({preventScroll:true});goToChapter(n,links[n].hash);
  });
  window.addEventListener("popstate",()=>{const n=indexForHash(location.hash);if(n>=0)goToChapter(n,null,true);else{chosenChapter=null;cancelFlight()}});
  // Header and settings controls are not travel controls: retain a deliberately chosen scene.
  const keepScene=()=>{if(chosenChapter!==null&&inJourney()&&Math.abs(window.scrollY-offsets[chosenChapter])>3)goToChapter(chosenChapter,null,true)};
  for(const ctl of document.querySelectorAll(".languages button,#motionToggle")){
    ctl.addEventListener("mousedown",event=>event.preventDefault());
    ctl.addEventListener("click",keepScene,true);
  }
  motion.addEventListener("click",()=>{reduced=!reduced;try{localStorage.setItem("lumenva-reduced",String(reduced))}catch{}updateMotion()});
  media.addEventListener("change",()=>{if(media.matches)reduced=true;updateMotion()});
  function schedule(){if(!framePending){framePending=true;requestAnimationFrame(animate)}}

  document.addEventListener("visibilitychange",()=>{if(!document.hidden){dirty=true;schedule()}});
  stage.addEventListener("pointermove",e=>{if(e.pointerType==="mouse"&&!reduced){const b=stage.getBoundingClientRect();pointer.x=(e.clientX/b.width-.5)*2;pointer.y=(e.clientY-b.top)/b.height-.5;dirty=true;schedule()}},{passive:true});
  stage.addEventListener("pointerleave",()=>{pointer={x:0,y:0};dirty=true;schedule()},{passive:true});
  function animate(t){
    framePending=false;const dt=Math.min(.18,Math.max(.001,(t-lastTime)/1000||.016));lastTime=t;
    if(!visible||document.hidden)return;
    const before=current;
    if(flight){
      const f=flight,frac=Math.max(0,Math.min(1,(t-f.start)/f.duration));current=f.from+(f.to-f.from)*ease(frac);
      if(!f.switched&&frac>.57){f.switched=true;setPanel(f.to)}
      if(frac===1){current=f.to;target=f.to;setPanel(f.to);flight=null;stage.dataset.transition="idle"}
    }else{
      current=reduced?Math.round(target):current+(target-current)*(1-Math.exp(-dt*8.5));
      if(Math.abs(target-current)<.006||reduced)current=reduced?Math.round(target):target;
      setPanel(Math.round(current));stage.dataset.transition=Math.abs(target-current)>.01?"scroll":"idle";
    }
    const moving=!!flight||Math.abs(target-current)>.006||Math.abs(before-current)>.0005;
    setProgress(current);
    // Software rendering rests when idle. GPU motion is intentionally subtle.
    const shouldRender=scene&&(dirty||moving||(!reduced&&scene.backend==="webgl"));
    if(shouldRender){
      const start=performance.now();scene.render(current,t*.001,reduced?{x:0,y:0}:pointer,reduced);
      const elapsed=performance.now()-start;if(elapsed>.02){renderCount++;renderTotal+=elapsed;if(renderCount>=20){stage.dataset.meanRenderMs=(renderTotal/renderCount).toFixed(1);renderCount=renderTotal=0}}
    }
    dirty=false;
    if(moving||(!reduced&&scene?.backend==="webgl"))schedule();
  }
  refreshOffsets();updateStageVisibility();target=calculateTarget();current=reduced?Math.round(target):target;setPanel(Math.round(current));setProgress(current);updateMotion();
  window.addEventListener("load",()=>{const n=indexForHash(initialHash);if(n>=0)goToChapter(n,null,true);else resize()},{once:true});
  import("./world3d.js?v=5.1").then(({createWorld})=>{
    scene=createWorld(document.getElementById("world3d"));
    if(scene){document.getElementById("sceneView").classList.add("webgl");scene.setVisible(inJourney());scene.resize();dirty=true;schedule()}
    else section.classList.add("fallback-mode");
  }).catch(()=>section.classList.add("fallback-mode"));
})();
