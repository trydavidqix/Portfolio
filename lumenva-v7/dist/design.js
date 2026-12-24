"use strict";
(() => {
 const root=document.documentElement,hero=document.querySelector(".hero"),art=document.getElementById("orbitObject"),motion=document.getElementById("motionToggle"),gallery=document.querySelector(".game-gallery");
 const progress=document.createElement("div");progress.className="site-progress";progress.setAttribute("aria-hidden","true");document.body.append(progress);
 const preference=matchMedia("(prefers-reduced-motion: reduce)");
 let disabled=preference.matches,tx=0,ty=0,cx=0,cy=0,frame=0;
 try {const saved=localStorage.getItem("lumenva-motion-v7");if(saved!==null)disabled=saved==="off"||preference.matches;}catch{}
 function apply(){root.dataset.motion=disabled?"off":"on";motion.setAttribute("aria-pressed",String(disabled));if(disabled){tx=ty=cx=cy=0;art.style.setProperty("--art-rx","0deg");art.style.setProperty("--art-ry","0deg");art.style.setProperty("--art-y","0px");gallery.style.setProperty("--gallery-rx","0deg");}request()}
 function request(){if(!frame)frame=requestAnimationFrame(render)}
 function render(){frame=0;const max=root.scrollHeight-innerHeight;progress.style.transform="scaleX("+Math.max(0,Math.min(1,scrollY/Math.max(1,max)))+")";if(disabled)return;const rect=hero.getBoundingClientRect();cx+=(tx-cx)*.10;cy+=(ty-cy)*.10;art.style.setProperty("--art-rx",cx.toFixed(2)+"deg");art.style.setProperty("--art-ry",cy.toFixed(2)+"deg");art.style.setProperty("--art-y",Math.min(75,Math.max(0,-rect.top*.13)).toFixed(2)+"px");const g=gallery.getBoundingClientRect();gallery.style.setProperty("--gallery-rx",Math.max(0,Math.min(4,(g.top-innerHeight*.35)/innerHeight*5)).toFixed(2)+"deg");if(Math.abs(cx-tx)+Math.abs(cy-ty)>.035)request()}
 hero.addEventListener("pointermove",e=>{if(disabled||e.pointerType==="touch")return;const r=hero.getBoundingClientRect();tx=-(e.clientY-r.top-r.height/2)/r.height*9;ty=(e.clientX-r.left-r.width/2)/r.width*11;request()},{passive:true});
 hero.addEventListener("pointerleave",()=>{tx=ty=0;request()},{passive:true});
 const portals=[...document.querySelectorAll("[data-portal-target]")];for(const link of portals){const show=()=>{hero.dataset.focus=link.dataset.portalTarget};const hide=()=>{hero.dataset.focus=""};link.addEventListener("pointerenter",show);link.addEventListener("pointerleave",hide);link.addEventListener("focus",show);link.addEventListener("blur",hide);link.addEventListener("click",hide)}
 addEventListener("scroll",request,{passive:true});addEventListener("resize",request,{passive:true});
 motion.addEventListener("click",()=>{disabled=!disabled;try{localStorage.setItem("lumenva-motion-v7",disabled?"off":"on")}catch{}apply()});
 preference.addEventListener("change",e=>{if(e.matches){disabled=true;apply()}});
 apply();
})();
