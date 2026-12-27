/* ============ META PİKSELİ (16 Aralık 2026) ============
   Reklamların "üye olan" kişiyi bulabilmesi için Meta'ya üç olay gider: PageView (sayfa açıldı),
   Lead (giriş kodu istendi), CompleteRegistration (kayıt tamamlandı).
   27 Aralık 2026: sadece çerez penceresinde "Reklam ölçümü"ne izin verende yüklenir (17-cerez-onayi...: pxIzin). İzin yoksa dosya hiç inmez,
   olay gönderilmez, eski _fbp/_fbc çerezleri silinir. Beta'da ve yerelde hiç yüklenmez.
   Kayıt olayı aynı kişide iki kez gitmesin diye cihazda işaretlenir.
   İtiraf, mesaj, ad, e-posta gibi hiçbir kişisel bilgi gönderilmez. */
const META_PIKSEL="1916003426062946";
// iPhone uygulamasında yüklenmez: Apple, izin penceresi (ATT) olmadan reklam takibini reddediyor
const pikselSite=()=>/(^|\.)kulistr\.com$/.test(location.hostname)&&!/^\/beta/.test(location.pathname)&&!(typeof IOS_UYG!=="undefined"&&IOS_UYG);
// 20 Aralık 2026: Meta'nın dosyası (~900 KB) telefonda açılışla yarışıp siteyi yavaşlatıyordu. fbq kuyruğu hemen kurulur,
// PageView ve sonraki olaylar kuyruğa düşer (veri kaybolmaz); asıl dosya site açıldıktan sonra (sayfa yüklenince +3 sn) iner.
function pikselYukle(){
  if(window.fbq||!pikselSite()||pxIzin()!=="yes")return;
  const f=window,n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};
  if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version="2.0";n.queue=[];
  fbq("init",META_PIKSEL);fbq("track","PageView");
  let indi=false;const indir=()=>{if(indi)return;indi=true;const t=document.createElement("script");t.async=true;t.src="https://connect.facebook.net/en_US/fbevents.js";document.head.appendChild(t)};
  const sonra=()=>setTimeout(()=>{if(window.requestIdleCallback)requestIdleCallback(indir,{timeout:2000});else indir()},3000);
  if(document.readyState==="complete")sonra();else addEventListener("load",sonra,{once:true});
  // sayfa erken kapanırsa (geri tuşu) olaylar gitsin diye yine de indir
  addEventListener("pagehide",indir,{once:true});
}
function pikselOlay(ad,veri){try{if(window.fbq)fbq("track",ad,veri||{})}catch(e){}}
try{if(pxIzin()==="yes")pikselYukle();else if(pikselSite())pxTemizle()}catch(e){}
{const t0=track;track=function(ev,data){
  try{if(ev==="kod_istendi")pikselOlay("Lead");else if(ev==="kayit"){let once=null;try{once=localStorage.getItem("kulis_px_kayit")}catch(x){}
    if(!once&&window.fbq){try{localStorage.setItem("kulis_px_kayit","1")}catch(x){}pikselOlay("CompleteRegistration",{content_name:kaynakAl()||"dogrudan"})}}}catch(e){}
  return t0.apply(this,arguments)}}
