/* ============ META PİKSELİ (16 Aralık 2026) ============
   Reklamların "üye olan" kişiyi bulabilmesi için Meta'ya üç olay gider: PageView (sayfa açıldı),
   Lead (giriş kodu istendi), CompleteRegistration (kayıt tamamlandı).
   Google Analytics gibi sadece çerez uyarısında "Kabul et" diyenlerde yüklenir. Beta'da ve yerelde hiç yüklenmez.
   İtiraf, mesaj, ad, e-posta gibi hiçbir kişisel bilgi gönderilmez. */
const META_PIKSEL="1916003426062946";
const pikselSite=()=>/(^|\.)kulistr\.com$/.test(location.hostname)&&!/^\/beta/.test(location.pathname);
function pikselYukle(){
  if(window.fbq||!pikselSite())return;
  !function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};
    if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version="2.0";n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;
    s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,"script","https://connect.facebook.net/en_US/fbevents.js");
  fbq("init",META_PIKSEL);fbq("track","PageView");
}
function pikselOlay(ad,veri){try{if(window.fbq)fbq("track",ad,veri||{})}catch(e){}}
{const g0=loadGA;loadGA=function(){const r=g0.apply(this,arguments);try{pikselYukle()}catch(e){}return r}}
if(consent()==="yes")pikselYukle();
{const t0=track;track=function(ev,data){
  try{if(ev==="kod_istendi")pikselOlay("Lead");else if(ev==="kayit")pikselOlay("CompleteRegistration",{content_name:kaynakAl()||"dogrudan"})}catch(e){}
  return t0.apply(this,arguments)}}
