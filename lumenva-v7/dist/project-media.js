"use strict";
(() => {
  const img=document.getElementById("gameImage"),caption=document.getElementById("gameImageCaption"),buttons=[...document.querySelectorAll(".game-thumbnails button[data-src]")];if(!img||!caption||!buttons.length)return;
  let active=buttons[0];
  function updateCaption(){const label=active.querySelector("[data-i]");caption.dataset.i=label.dataset.i;caption.textContent=label.textContent;img.alt=label.textContent}
  function select(button){
    if(!buttons.includes(button))return;
    active=button;
    for(const b of buttons){b.classList.toggle("selected",b===button);b.setAttribute("aria-pressed",String(b===button))}
    img.src=button.dataset.src;updateCaption();
  }
  buttons.forEach((b,i)=>{b.addEventListener("click",()=>select(b));b.addEventListener("keydown",e=>{if(e.key!=="ArrowLeft"&&e.key!=="ArrowRight")return;e.preventDefault();const n=(i+(e.key==="ArrowRight"?1:-1)+buttons.length)%buttons.length;buttons[n].focus({preventScroll:true});select(buttons[n])})});
  new MutationObserver(updateCaption).observe(document.documentElement,{attributes:true,attributeFilter:["lang"]});
  updateCaption();
})();
