/* ============ TEPKİ ANİMASYONU ============
   Tepkiye basınca emoji butondan küçükçe fırlar ve süzülerek kaybolur; yeni çizilen buton hafifçe zıplar. */
function tepkiUcur(btn,k){
  try{
    if(window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches)return;
    const r=REACTS.find(x=>x[0]===k);if(!r||!btn||!btn.getBoundingClientRect)return;
    const b=btn.getBoundingClientRect();if(!b.width)return;
    const sel=btn.dataset.react;
    for(let i=0;i<3;i++){
      const e=document.createElement("span");e.className="tepki-ucan";e.textContent=r[2];e.setAttribute("aria-hidden","true");
      const dx=(i-1)*18+(Math.random()*10-5);
      e.style.left=(b.left+b.width/2)+"px";e.style.top=(b.top+b.height/2)+"px";
      e.style.setProperty("--dx",dx+"px");e.style.setProperty("--dy",(-70-i*18)+"px");e.style.setProperty("--rot",((i-1)*14)+"deg");
      e.style.animationDelay=(i*70)+"ms";if(i)e.style.fontSize=(18-i*2)+"px";
      document.body.appendChild(e);setTimeout(()=>e.remove(),1100+i*70);
    }
    requestAnimationFrame(()=>requestAnimationFrame(()=>{
      document.querySelectorAll(`[data-react="${CSS.escape(sel)}"]`).forEach(n=>{n.classList.remove("r-zipla");void n.offsetWidth;n.classList.add("r-zipla");setTimeout(()=>n.classList.remove("r-zipla"),500)});
    }));
  }catch(e){}
}
