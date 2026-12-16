/* ============ EŞLEŞME REKLAMINDAN GELENLER (16 Aralık 2026) ============
   Eşleşme reklamlarına (?k=r5, r6, r7) tıklayan kişi reklamda "eşleş, tanış" görüyor; misafir karşılamasında da
   aynı vaadi görsün, üye olunca doğrudan Keşfet > Eşleş ekranı açılsın. */
const ESLESME_REKLAM=/^r[5-7]$/;
const eslesmeReklami=()=>{try{return ESLESME_REKLAM.test(kaynakAl()||"")}catch(e){return false}};
if(typeof REMOTE!=="undefined"&&REMOTE){
  const v0=vAkis;vAkis=function(){const r=v0.apply(this,arguments);
    try{if(MSF.on&&eslesmeReklami()){const h=$("#msfHeroB"),p=h&&h.nextElementSibling,b=$(".msf-hero-btn");
      if(h)h.innerHTML="Seni bekleyen biri <em>var.</em>";
      if(p)p.textContent="Takma adınla katıl, itiraflara göz at, kartları kaydır. İkiniz de beğenirseniz eşleşirsiniz, sohbet açılır.";
      if(b)b.textContent="Ücretsiz katıl, eşleşmeye başla"}}catch(e){}
    return r};
  const t0=track;track=function(ev,data){const r=t0.apply(this,arguments);
    if(ev==="kayit"&&eslesmeReklami())setTimeout(()=>{try{if(state.me&&typeof sw!=="undefined"){sw.mode="eslesme";state.tab="kesfet";render();scrollTo(0,0)}}catch(e){}},900);
    return r};
}
