/* ============ KULİS'İ PUANLA (Android ve iPhone uygulaması, 12 Aralık 2026; yeni takvim 23 Aralık 2026) ============
   Mağazanın kendi puanlama penceresi (Google Play In-App Review / Apple requestReview). Uygulamadan çıkmadan yıldız verilir.
   - Kendiliğinden: üyeliğin 2. gününden sonra uygulamaya ilk girişte, ekran boşken ya da sohbetten çıkınca.
     Sonraki istek en az 60 gün sonra, yılda en fazla 3 (Apple'ın sınırı da 3). Günlük tek pencere hakkını kullanır.
   - O gün birini şikâyet eden ya da engelleyen kişiye başka gün sorulur.
   - Ayarlar'daki satır ve "puan" bildirimi mağazanın yorum sayfasını açar: Google, butona bağlanan pencerenin
     hiç görünmeyebileceğini, onun yerine mağaza sayfasına gidilmesini istiyor.
   Mağaza kuralları: pencereden önce "beğendin mi?" diye sorulmaz, puan karşılığı ödül verilmez, iPhone'da kendi yorum penceremiz yapılmaz.
   Pencerenin gerçekten görünüp görünmediğini ve kaç yıldız verildiğini mağazalar bildirmez. */
const PUAN_ARA=60*864e5,PUAN_YIL=3,PUAN_GUN=2;// 26 Aralık 2026: 3. günden 2. güne alındı
const puanVar=()=>{try{const C=window.Capacitor;return !!(C&&C.isNativePlatform&&C.isNativePlatform()&&C.isPluginAvailable&&C.isPluginAvailable("InAppReview"))}catch(e){return false}};
const puanMagaza=()=>IOS_UYG?"https://apps.apple.com/app/id"+APPSTORE_ID+"?action=write-review":"https://play.google.com/store/apps/details?id=com.kulistr.app";
function puanKaydet(){const s=Date.now();LSset("kulis_puan_soruldu",s);LSset("kulis_puan_liste",(LS("kulis_puan_liste",[])||[]).concat(s).slice(-6))}
// süre kuralı ayrı dursun, test edilebilsin
function puanZamani(simdi,son,liste){
  if(son&&simdi-son<PUAN_ARA)return false;
  return (liste||[]).filter(t=>simdi-t<365*864e5).length<PUAN_YIL;
}
async function puanlaAc(kaynak){
  if(!puanVar())return false;
  try{track("puanla_"+(kaynak||"oto"));if(typeof msfSay==="function")msfSay("puanPop");puanKaydet();await window.Capacitor.Plugins.InAppReview.requestReview();return true}catch(e){return false}
}
function puanMagazaGit(kaynak){
  try{track("puan_magaza_"+(kaynak||"ayar"));if(typeof msfSay==="function")msfSay("puanTik")}catch(e){}
  puanKaydet();LSset("kulis_puan_tik",Date.now());
  if(REMOTE&&window.KDB&&KDB.tanitimTik&&R.uid)KDB.tanitimTik("puan");// haftalık puanlama bildirimi artık gitmesin
}
// Ayarlar'a satır (sadece uygulamada)
{const ss0=showSettings;showSettings=function(){const s=ss0.apply(this,arguments);try{
  if(IS_CAP&&!$("#puanlaSatir")){const ref=$("#girisKoduAl")||$("#sheet .btn.wide");if(ref){
    ref.insertAdjacentHTML("beforebegin",`<a class="set-row" id="puanlaSatir" href="${puanMagaza()}" target="_blank" rel="noopener" style="margin-top:14px"><span><b>⭐ Kulis'i puanla</b><small>${IOS_UYG?"App Store":"Google Play"} sayfası açılır, yıldız verip yorum yazabilirsin.</small></span></a>`);
    $("#puanlaSatir").addEventListener("click",()=>puanMagazaGit("ayar"))}}}catch(e){}return s}}
