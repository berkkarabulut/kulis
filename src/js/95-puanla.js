/* ============ KULİS'İ PUANLA (sadece Android uygulaması, 12 Aralık 2026) ============
   Google Play'in uygulama içi puanlama penceresi (In-App Review). Uygulamadan çıkmadan yıldız verilir.
   - Ayarlar'da sabit "Kulis'i puanla" satırı.
   - Kendiliğinden bir kez: ilk eşleşmeden biraz sonra ya da 5. farklı günde. Kapatılırsa bir daha zorlanmaz.
   Google kuralı: pencereden önce "beğendin mi?" diye sorulmaz; pencereyi ne sıklıkla göstereceğine Google karar verir.
   Eski uygulama sürümlerinde (eklenti yoksa) hiçbir şey görünmez. */
const puanVar=()=>{try{const C=window.Capacitor;return !!(C&&C.isNativePlatform&&C.isNativePlatform()&&C.isPluginAvailable&&C.isPluginAvailable("InAppReview"))}catch(e){return false}};
async function puanlaAc(kaynak){
  if(!puanVar())return false;
  try{track("puanla_"+(kaynak||"ayar"));await window.Capacitor.Plugins.InAppReview.requestReview();LSset("kulis_puan_soruldu",Date.now());return true}catch(e){return false}
}
function puanOtomatik(neden){
  if(!puanVar()||LS("kulis_puan_soruldu",0))return;
  setTimeout(()=>{if(document.hidden||$("#callscr.open"))return;puanlaAc(neden)},4000);
}
// ilk eşleşmeden sonra (kutlama kapandıktan biraz sonra)
{if(typeof showMatch==="function"){const sm0=showMatch;showMatch=function(){const s=sm0.apply(this,arguments);if(!LS("kulis_puan_esles",0)){LSset("kulis_puan_esles",1);setTimeout(()=>puanOtomatik("esles"),6000)}return s}}}
// 5. farklı gün
{try{if(puanVar()){const g=LS("kulis_puan_gunler",[]),bugun=dayKey();if(!g.includes(bugun)){g.push(bugun);LSset("kulis_puan_gunler",g.slice(-10))}if(g.length>=5)setTimeout(()=>puanOtomatik("gun5"),20000)}}catch(e){}}
// Ayarlar'a satır
{if(typeof showSettings==="function"){const ss0=showSettings;showSettings=function(){const s=ss0.apply(this,arguments);try{
  if(puanVar()&&!$("#puanlaSatir")){const ref=$("#girisKoduAl")||$("#sheet .btn.wide");if(ref){ref.insertAdjacentHTML("beforebegin",`<button class="set-row" id="puanlaSatir" style="margin-top:14px"><span><b>⭐ Kulis'i puanla</b><small>Beğendiysen Google Play'de birkaç yıldız bırak, çok işimize yarıyor.</small></span></button>`);
    $("#puanlaSatir").onclick=async()=>{const ok=await puanlaAc("ayar");if(!ok)toast("Puanlama şu an açılamadı, biraz sonra tekrar dene")}}}}catch(e){}return s}}}
