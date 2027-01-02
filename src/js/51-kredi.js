/* ============ TEK SEFERLİK SATIN ALMALAR: ÖNE ÇIKARMA, SÜPER BEĞENİ, ASTROLOG SORUSU ============
   Öne çıkarma: itiraf 24 saat akışın en üstünde. Süper beğeni: karşı taraf özel bildirimle "süper beğendi" diye görür.
   Premium Gold'da her 24 saatte 1 öne çıkarma ve 1 süper beğeni var. Fazlası tek seferlik alınır (satinAl, 39).
   Hak ve krediler sunucuda tutulur; harcamayı da sunucu yapar. Yarım kalan alım uygulama açılınca işlenir (playRestore). */
const KREDI_PAKET=[
  {sku:"kulis_one_cikar_1",n:"1 öne çıkarma",d:"İtirafın 24 saat akışın en üstünde",fy:"38,90 ₺",tur:"oneCikar"},
  {sku:"kulis_one_cikar_3",n:"3 öne çıkarma",d:"İstediğin zaman kullan",fy:"79,90 ₺",tur:"oneCikar",on:1},
  {sku:"kulis_super_begeni_5",n:"5 süper beğeni",d:"Beğendiğin kişi bunu özel bildirimle görür",fy:"79,90 ₺",tur:"superBegeni"},
  {sku:"kulis_astro_1",n:"1 soru",d:"Cevabın en geç 24 saatte gelir",fy:"49,90 ₺",tur:"astroSoru"},
  {sku:"kulis_astro_3",n:"3 soru",d:"İstediğin zaman sor",fy:"119,90 ₺",tur:"astroSoru",on:1}];
let KREDI={};
{const reaKr=remoteEnterApp;remoteEnterApp=function(a,b){const r=reaKr(a,b);if(window.KDB&&KDB.listenKredi)KDB.listenKredi(k=>{KREDI=k||{}});return r}}
const krediSay=t=>Math.max(0,KREDI[t]||0);
function premiumHakVar(son){if(!hasFeat("tam"))return false;const s=KREDI[son];const ms=s&&s.toMillis?s.toMillis():0;return Date.now()-ms>864e5}
function krediMagaza(tur,baslik,neden,bitti){
  const l=KREDI_PAKET.filter(k=>k.tur===tur),satar=!!magaza();
  if(IS_CAP&&!satar){guncelleEkrani();return}
  const gold=state.tier!=="tam"?tur==="astroSoru"?"Gold'da her hafta 1 soru var":"Gold'da her gün 1 tane var":"";
  const draw=()=>{openSheet(`<div class="sheet-head"><h2>${baslik}</h2></div><p class="muted" style="margin:-4px 0 14px">${neden}</p>
    <div class="kr-l">${l.map(k=>{const f=playPrices[k.sku]||(satar?"":k.fy);return `<button class="kr-p${k.on?" on":""}" data-sku="${k.sku}" ${satar&&!f?"disabled":""}><span><b>${k.n}</b><small>${k.d}</small></span><em>${f||"…"}</em>${k.on?'<i class="kr-on">Avantajlı</i>':""}</button>`}).join("")}</div>
    ${gold?`<button class="btn gold wide" id="krPrem" style="margin-top:14px">${gold}</button>`:""}
    <p class="hint" style="margin-top:10px;text-align:center">Tek seferlik ödeme, abonelik değildir.${satar?"":" Uygulamadan alınır, aynı hesapla burada da kullanılır."}</p>`);
  $("#sheet").querySelectorAll("[data-sku]").forEach(b=>b.onclick=()=>{if(satar)satinAl(b.dataset.sku,b,bitti);else{closeSheet();openSheet(`<div class="sheet-head"><h2>${baslik}</h2></div>${uygHTML("Uygulamadan alınır","Android ya da iPhone uygulamasından aldığın hak, aynı hesapla burada da kullanılır.")}`)}});
  const p=$("#krPrem");if(p)p.onclick=()=>{closeSheet();showPremiumRemote("kredi")}};
  draw();if(satar)magazaFiyat().then(ok=>{if(ok&&$("#sheet [data-sku]"))draw()});
}
// --- öne çıkarma ---
async function oneCikarAkisi(p){
  if(isBoosted(p)){closeSheet();return}
  if(!(premiumHakVar("sonBoost")||krediSay("oneCikar")>0)){track("one_cikar_magaza");
    krediMagaza("oneCikar","İtirafını öne çıkar",hasFeat("tam")?"Bugünkü öne çıkarmanı kullandın. Bir paketle hemen tekrar öne çıkarabilirsin.":"İtirafın 24 saat boyunca akışın en üstünde durur. Daha çok kişi okur, daha çok tepki ve mesaj gelir.");return}
  closeSheet();
  try{const r=await KDB.oneCikar(p.id);p.feat=r.feat;track("one_cikar");state.tab="akis";render();scrollTo(0,0);
    toast(r.kaynak==="premium"?"İtirafın 24 saat akışın en üstünde (Premium hakkın)":`İtirafın 24 saat akışın en üstünde. Kalan öne çıkarma: ${Math.max(0,krediSay("oneCikar")-1)}`)}
  catch(e){const k=String(e&&e.code||"").replace("functions/","");
    if(k==="failed-precondition")krediMagaza("oneCikar","İtirafını öne çıkar","Öne çıkarma hakkın kalmadı.");else toast("Olmadı: "+(e.message||k))}
}
// --- süper beğeni (Keşfet) ---
async function superBegenAkisi(){
  const c=swipePool()[0];if(!c||!REMOTE)return;
  if(!(premiumHakVar("sonSuper")||krediSay("superBegeni")>0)){track("super_magaza");
    krediMagaza("superBegeni","Süper beğeni",hasFeat("tam")?"Bugünkü süper beğenini kullandın.":"Normal beğenini karşı taraf ancak Premium Gold'la görebilir. Süper beğeni ise ona hemen özel bir bildirimle gider.");return}
  const u=U[c.u];decide(c,true);
  try{const r=await KDB.superBegen(c.u,c.id);track("super_begen");toast(r.cid?`${u?u.n:""} ile eşleştin!`:`${u?u.n:"O"} süper beğenini görecek ⭐`)}
  catch(e){const k=String(e&&e.code||"").replace("functions/","");if(k==="failed-precondition")krediMagaza("superBegeni","Süper beğeni","Süper beğeni hakkın kalmadı.");else toast("Süper beğeni gönderilemedi")}
}
{const veKr=vEsles;vEsles=function(){veKr();try{
  const acts=$("#ksBody .sw-acts"),yes=$("#swYes");if(!acts||!yes||$("#swSuper")||!REMOTE)return;
  const b=document.createElement("button");b.className="swb sm super";b.id="swSuper";b.setAttribute("aria-label","Süper beğen");
  b.innerHTML=`<svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2.5l2.9 6.1 6.6.8-4.9 4.6 1.3 6.6L12 17.3l-5.9 3.3 1.3-6.6L2.5 9.4l6.6-.8z"/></svg>`;
  yes.after(b);b.onclick=superBegenAkisi}catch(e){}}}
