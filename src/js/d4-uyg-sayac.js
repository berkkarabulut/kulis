/* ============ UYGULAMA SAYACI: ANDROID VE iPHONE (19 Aralık 2026, iPhone ayrı: 23 Aralık 2026) ============
   Mağaza sayıları gecikmeli geldiği için uygulamanın kendisi sayar (19 Aralık 2026 akşamından itibaren):
   - uygKurulum: uygulama bu telefonda ilk kez açıldı (yeni kurulum). Bugünden önce kurulup kullanılmış telefonlar sayılmaz.
   - uygActi: uygulamayı açan tekil telefon (günlük kullanan). Web'den girenler sayılmaz.
   - iosKurulum, iosActi: aynısının iPhone/iPad uygulaması için olanı. 23 Aralık 2026'ya kadar iPhone'lar da uygKurulum/uygActi'ye düşüyordu.
   Kişisel bilgi yok: sadece cihazın rastgele kimliği. Yönetim > Rakamlar > Kayıt hunisi'nde görünür. */
function uygSay(olay){
  if(/^\/beta/.test(location.pathname)||(typeof SAYAC_GERCEK!=="undefined"&&!SAYAC_GERCEK))return;
  try{fetch(MSF_URL.replace("misafirAkis","misafirOlay"),{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({data:{olay,cid:cihazId()}}),keepalive:true}).catch(()=>{})}catch(e){}
}
try{if(typeof IS_CAP!=="undefined"&&IS_CAP){
  let isaret=null;try{isaret=localStorage.getItem("kulis_uyg_kurulum")}catch(e){}
  if(!isaret){try{localStorage.setItem("kulis_uyg_kurulum",String(Date.now()))}catch(e){}if(KULIS_ILK_ACILIS){if(IOS_UYG)uygSay("iosKurulum");else uygSay("uygKurulum")}}
  if(IOS_UYG)uygSay("iosActi");else uygSay("uygActi");
}}catch(e){}

// Üye nereden giriyor: yönetim panelindeki üye kartında yazar (functions: erisimKaydi). Uygulama ile tarayıcıyı sadece site ayırt edebilir.
function cihazAnahtar(){
  try{if(IOS_UYG)return "ios_uyg";if(ANDROID_UYG())return "android_uyg";
    const t=/Android/i.test(navigator.userAgent)?"android":/iPhone|iPad|iPod/i.test(navigator.userAgent)||(/Macintosh/.test(navigator.userAgent)&&navigator.maxTouchPoints>1)?"ios":"";
    if(!t)return "bilgisayar";if(isStandalone())return t+"_ana";if(IN_WEBVIEW)return t+"_sosyal";return t}catch(e){return null}}
