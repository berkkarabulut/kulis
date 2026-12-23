/* ============ TEPKİLER: kalp + ben de görünür, diğerleri baloncukta; basınca küçük animasyon ============ */
function tepkiSayi(n){return n>=1e4?Math.round(n/1e3)+"B":n>=1e3?(n/1e3).toFixed(1).replace(".0","").replace(".",",")+"B":String(n)}
function tepkiSatiri(p,my){
  const say=k=>(p.r[k]||0)+(!REMOTE&&my===k?1:0);
  const ana=REACTS.slice(0,REACT_ANA).map(([k,l,,ic])=>{const n=say(k);
    return `<button class="r r-${k}" data-react="${p.id}:${k}" aria-pressed="${my===k}" title="${l}" aria-label="${l}${n?", "+n:""}">${IC[ic]}<span class="r-yz">${l}</span>${n?`<span class="n">${tepkiSayi(n)}</span>`:""}</button>`}).join("");
  const diger=REACTS.slice(REACT_ANA),secili=diger.find(x=>x[0]===my),top=diger.reduce((a,[k])=>a+say(k),0);
  return ana+`<span class="r-daha-k"><button class="r r-daha" data-rdaha="${p.id}" aria-pressed="${!!secili}" aria-haspopup="true" aria-expanded="false" title="Tepki ver" aria-label="Diğer tepkiler${top?", "+top:""}">${secili?(secili[3]==="hug"?IC.sarilma:IC[secili[3]]):IC.tepkiEkle}<span class="r-yz">${secili?secili[1]:"Tepki ver"}</span>${top?`<span class="n">${tepkiSayi(top)}</span>`:""}</button></span>`;
}
function tepkiBalonKapat(){document.querySelectorAll(".r-balon").forEach(b=>{const k=b.parentElement&&b.parentElement.querySelector(".r-daha");if(k)k.setAttribute("aria-expanded","false");b.remove()})}
function tepkiBalonAc(btn){
  const id=btn.dataset.rdaha,acik=btn.parentElement.querySelector(".r-balon");tepkiBalonKapat();if(acik)return;
  const my=state.react[id]||null,p=(REMOTE?(R.mapped||[]):allPosts()).find(x=>x.id===id)||{r:{}};
  const b=document.createElement("div");b.className="r-balon";b.setAttribute("role","menu");b.setAttribute("aria-label","Tepki ver");
  b.innerHTML=REACTS.slice(REACT_ANA).map(([k,l,,ic])=>{const n=(p.r&&p.r[k])||0;return `<button role="menuitem" data-react="${id}:${k}" aria-pressed="${my===k}" aria-label="${l}${n?", "+n:""}">${ic==="hug"?IC.sarilma:IC[ic]}<small>${l}</small><span class="bn">${n?tepkiSayi(n):""}</span></button>`}).join("");
  btn.parentElement.appendChild(b);btn.setAttribute("aria-expanded","true");
  // ekrandan taşmasın
  // (açılış animasyonu küçükten büyüttüğü için ölçü offsetWidth ile alınır, yoksa dar ekranda birkaç piksel taşıyordu)
  const en=b.offsetWidth,yer=btn.parentElement.getBoundingClientRect().left,ek=document.documentElement.clientWidth,sol=Math.max(8,Math.min(yer+(btn.parentElement.offsetWidth-en)/2,ek-8-en));
  b.style.marginLeft="0";b.style.left=sol-yer+"px";
}
document.addEventListener("click",e=>{
  const d=e.target.closest&&e.target.closest("[data-rdaha]");
  if(d){e.preventDefault();e.stopPropagation();tepkiBalonAc(d);return}
  if(!(e.target.closest&&e.target.closest(".r-balon")))tepkiBalonKapat();
},true);
document.addEventListener("keydown",e=>{if(e.key==="Escape")tepkiBalonKapat()});
addEventListener("scroll",()=>tepkiBalonKapat(),{passive:true});
function tepkiUcur(btn,k){
  try{
    if(window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches)return;
    const r=REACTS.find(x=>x[0]===k);if(!r||!btn||!btn.getBoundingClientRect)return;
    const kaynak=btn.closest(".r-balon")?btn.closest(".r-daha-k").querySelector(".r-daha"):btn;
    const b=(kaynak||btn).getBoundingClientRect();if(!b.width)return;
    const id=(btn.dataset.react||"").split(":")[0],ana=REACTS.findIndex(x=>x[0]===k)<REACT_ANA;const simge=true;
    for(let i=0;i<3;i++){
      const e=document.createElement("span");e.className="tepki-ucan simge";e.setAttribute("aria-hidden","true");
      e.innerHTML=r[3]==="hug"?IC.sarilma:IC[r[3]];if(k==="begen")e.classList.add("dolu");
      e.style.left=(b.left+b.width/2)+"px";e.style.top=(b.top+b.height/2)+"px";
      e.style.setProperty("--dx",((i-1)*18+(Math.random()*10-5))+"px");e.style.setProperty("--dy",(-64-i*16)+"px");e.style.setProperty("--rot",((i-1)*14)+"deg");
      e.style.animationDelay=(i*70)+"ms";if(i)e.style.transform="scale(.8)";
      document.body.appendChild(e);setTimeout(()=>e.remove(),1100+i*70);
    }
    const sel=ana?`[data-react="${CSS.escape(id+":"+k)}"]`:`[data-rdaha="${CSS.escape(id)}"]`;
    requestAnimationFrame(()=>requestAnimationFrame(()=>{
      document.querySelectorAll("article.it "+sel+",#scrim "+sel).forEach(n=>{n.classList.remove("r-zipla");void n.offsetWidth;n.classList.add("r-zipla");setTimeout(()=>n.classList.remove("r-zipla"),500)});
    }));
  }catch(e){}
}
