/* ============ SENİ BEĞENENİ GEÇ (11 Aralık 2026) ============
   "N kişi seni beğendi" şeridi kişiyle eşleşene kadar duruyordu; o kişinin itirafını sola kaydırsan bile kalıyordu.
   Artık: seni beğenen birinin itirafını sola kaydırırsan ya da beğenenler listesinde "Geç"e basarsan o kişi şeritten ve listeden düşer.
   Bu cihazda saklanır (kulis_begen_gec). Kişi seni yeniden beğenirse (yeni beğeni zamanı) tekrar görünür. */
const BG_GEC_A="kulis_begen_gec";
function bgGecOku(){try{return JSON.parse(localStorage.getItem(BG_GEC_A)||"{}")||{}}catch(e){return {}}}
function begenGecildi(uid){
  const g=bgGecOku()[uid];if(!g)return false;
  // yeni bir beğeni geldiyse (geçtikten sonra) yeniden göster
  try{const l=(typeof BEGENENLER!=="undefined"?BEGENENLER:[]).filter(x=>x.from===uid).map(x=>x.ts||0);if(l.length&&Math.max(...l)>g)return false}catch(e){}
  return true}
function begenGec(uid){const m=bgGecOku();m[uid]=Date.now();
  const k=Object.keys(m);if(k.length>300)k.sort((a,b)=>m[a]-m[b]).slice(0,k.length-300).forEach(x=>delete m[x]);
  try{localStorage.setItem(BG_GEC_A,JSON.stringify(m))}catch(e){}}
// itirafı sola kaydırınca: seni beğenmiş biriyse şeritten düşsün
{const dO=decide;decide=function(c,like){try{if(!like&&c&&c.u&&LIKED_ME.has(c.u)&&!sw.matched.has(c.u))begenGec(c.u)}catch(e){}return dO.apply(this,arguments)}}
// beğenenler listesinde "Geç"
addEventListener("click",e=>{const b=e.target.closest&&e.target.closest("[data-bgg]");if(!b)return;
  const uid=b.dataset.bgg;begenGec(uid);track("begenen_gec");
  const li=b.closest("li");if(li)li.remove();
  const ul=$("#sheet .bg-liste");if(ul&&!ul.children.length){closeSheet();toast("Hepsini geçtin")}else toast("Geçildi");
  try{if(state.tab==="kesfet"&&typeof vEsles==="function")vEsles()}catch(x){}});
