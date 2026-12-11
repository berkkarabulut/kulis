/* ============ YILBAŞI TEMASI (11 Aralık – 7 Ocak) ============
   Türkiye saatiyle 11 Aralık 00:00 – 8 Ocak 00:00 arası <html>'e "yilbasi" sınıfı eklenir (görünüm 31-yilbasi.css'te).
   Işık zinciri üst barın hemen altına asılır: --yb-ust üst barın yüksekliğinden hesaplanır. Süre dolunca kendini kaldırır. */
const YB_BAS=Date.UTC(2026,11,10,21),YB_SON=Date.UTC(2027,0,7,21);
function yilbasiUygula(){try{
  const s=Date.now(),de=document.documentElement;
  if(s<YB_BAS||s>YB_SON){de.classList.remove("yilbasi");return}
  de.classList.add("yilbasi");
  const ust=()=>{const h=document.querySelector("header.top");if(h)de.style.setProperty("--yb-ust",Math.round(h.getBoundingClientRect().height)+"px")};
  ust();addEventListener("resize",ust,{passive:true});
  setTimeout(()=>de.classList.remove("yilbasi"),Math.max(0,Math.min(YB_SON-s,2147e6)));
}catch(e){}}
yilbasiUygula();
