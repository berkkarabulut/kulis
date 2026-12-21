/* ============ ANDROID UYGULAMA SAYACI (19 Aralık 2026) ============
   Play Console sayıları gecikmeli geldiği için uygulamanın kendisi sayar (19 Aralık 2026 akşamından itibaren):
   - uygKurulum: uygulama bu telefonda ilk kez açıldı (yeni kurulum). Bugünden önce kurulup kullanılmış telefonlar sayılmaz.
   - uygActi: uygulamayı açan tekil telefon (günlük kullanan). Web'den girenler sayılmaz.
   Kişisel bilgi yok: sadece cihazın rastgele kimliği. Yönetim > Rakamlar > Kayıt hunisi'nde görünür. */
function uygSay(olay){
  if(/^\/beta/.test(location.pathname)||(typeof SAYAC_GERCEK!=="undefined"&&!SAYAC_GERCEK))return;
  try{fetch(MSF_URL.replace("misafirAkis","misafirOlay"),{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({data:{olay,cid:cihazId()}}),keepalive:true}).catch(()=>{})}catch(e){}
}
try{if(typeof IS_CAP!=="undefined"&&IS_CAP){
  let isaret=null;try{isaret=localStorage.getItem("kulis_uyg_kurulum")}catch(e){}
  if(!isaret){try{localStorage.setItem("kulis_uyg_kurulum",String(Date.now()))}catch(e){}if(KULIS_ILK_ACILIS)uygSay("uygKurulum")}
  uygSay("uygActi");
}}catch(e){}
