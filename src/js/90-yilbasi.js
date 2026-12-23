/* ============ YILBAŞI TEMASI (11 Aralık – 7 Ocak) ============
   Türkiye saatiyle 11 Aralık 00:00 – 8 Ocak 00:00 arası <html>'e "yilbasi" sınıfı eklenir (görünüm 31-yilbasi.css'te).
   Işık zinciri üst barın hemen altına asılır: --yb-ust üst barın yüksekliğinden hesaplanır. Süre dolunca kendini kaldırır. */
const YB_BAS=Date.UTC(2026,11,10,21),YB_SON=Date.UTC(2027,0,7,21);
function yilbasiUygula(){try{
  const s=Date.now(),de=document.documentElement;
  if(s<YB_BAS||s>YB_SON){de.classList.remove("yilbasi");return}
  de.classList.add("yilbasi");
  ybArkaUygula();
  const ust=()=>{const h=document.querySelector("header.top");if(h)de.style.setProperty("--yb-ust",Math.round(h.getBoundingClientRect().height)+"px")};
  ust();addEventListener("resize",ust,{passive:true});
  setTimeout(()=>de.classList.remove("yilbasi"),Math.max(0,Math.min(YB_SON-s,2147e6)));
}catch(e){}}
yilbasiUygula();
/* Yılbaşı arka planı: 1 Ankara silueti, 2 Ay Işığında Zirveler, 3 Ormanda Kulübe, 4 Karlı Ankara (fotoğraf).
   Varsayılan "her gün": Türkiye saatiyle gece yarısı sıradakine geçer (18 Aralık = Zirveler).
   Üye Görünüm penceresinden (Profilim > Görünüm ya da üstteki palet) birini sabitleyebilir (localStorage: kulis_yb_arka = "oto" | "1".."4"). */
function ybArkaSecim(){try{return localStorage.getItem("kulis_yb_arka")||"oto"}catch(e){return "oto"}}
function ybGununArkasi(s){const gun=Math.floor((s+108e5)/864e5),bas=Math.floor((Date.UTC(2026,11,18)+108e5)/864e5);return ((gun-bas+1)%4+4)%4+1}
function ybArkaUygula(){try{
  const de=document.documentElement,sec=ybArkaSecim(),s=Date.now();
  de.dataset.yb=/^[1-4]$/.test(sec)?sec:String(ybGununArkasi(s));
  clearTimeout(ybArkaUygula.t);
  const gece=(Math.floor((s+108e5)/864e5)+1)*864e5-108e5;// bir sonraki TR gece yarısı
  ybArkaUygula.t=setTimeout(ybArkaUygula,Math.min(gece-s+1000,2147e6));
}catch(e){}}
function ybArkaSecici(){
  if(!document.documentElement.classList.contains("yilbasi")||pcMi())return "";
  const sec=ybArkaSecim(),k=n=>`url(icons/yilbasi/k-${n}.jpg)`;
  const ops=[["oto","Her gün",`${k("siluet")} 0 0/50% 50% no-repeat,${k("zirveler")} 100% 0/50% 50% no-repeat,${k("kulube")} 0 100%/50% 50% no-repeat,${k("ankara")} 100% 100%/50% 50% no-repeat`],
    ["1","Ankara",k("siluet")+" center/cover"],["2","Zirveler",k("zirveler")+" center/cover"],["3","Kulübe",k("kulube")+" center/cover"],["4","Anıtkabir",k("ankara")+" center/cover"]];
  return `<div class="kenar-pick yb-sec"><div class="kp-b">Yılbaşı arka planı <small>Her gün kendiliğinden değişir. İstersen birini seç, hep o kalsın.</small></div><div class="yb-pick" role="group" aria-label="Yılbaşı arka planı">${ops.map(([v,l,bg])=>`<button data-ybarka="${v}" aria-pressed="${sec===v}"><i style="background:${bg}"></i><span class="kp-a">${l}</span></button>`).join("")}</div></div>`;
}
document.addEventListener("click",e=>{const b=e.target.closest("[data-ybarka]");if(!b)return;
  try{localStorage.setItem("kulis_yb_arka",b.dataset.ybarka)}catch(_){}
  ybArkaUygula();document.querySelectorAll("[data-ybarka]").forEach(x=>x.setAttribute("aria-pressed",String(x===b)));
  try{track("yb_arka_"+b.dataset.ybarka)}catch(_){}});
