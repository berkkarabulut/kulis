/* ============ ANINDA AÇILIŞ ve AÇILIŞ ÖLÇÜMÜ (20 Aralık 2026) ============
   Telefonda ve tablette "Kulis açılıyor…" uzun sürüyordu: giriş sonrası sunucuya arka arkaya sorular soruluyor,
   ilk soru da güvenlik doğrulamasının (App Check) yüklenmesini bekliyordu.
   Artık üyenin son profili bu cihazda saklanır. Aynı hesap tekrar açınca site beklemeden açılır, akış Firebase'in
   cihazdaki kopyasından hemen gelir. Ban, askı ve profil kontrolü arkada yapılır: banlı ise yine engellenir,
   profil başka cihazda değiştiyse ekran tazelenir. Çıkış yapınca saklanan profil silinir.
   Ölçüm: her açılışın süresi (sayfanın açılmaya başlamasından akışın görünmesine kadar) cihaz türüyle sayılır,
   yönetici panelinde Sistem > Açılış hızı'nda görünür. Kişisel bilgi gönderilmez, sadece sayı. */
const HIZLI_K="kulis_hizli";
function hizliYaz(pub,priv){
  if(!window.KDB||!KDB.uid)return;
  const al=(o,ks)=>{const r={};if(o)ks.forEach(k=>{if(o[k]!==undefined)r[k]=o[k]});return r};
  try{localStorage.setItem(HIZLI_K,JSON.stringify({v:1,uid:KDB.uid,t:Date.now(),
    pub:al(pub,["n","c","s","g","age","bio","ilgi","sarki","av","banner","guest","dg"]),priv:priv?al(priv,["ad","soyad","email","b","provider"]):null}))}catch(e){}
}
function hizliOku(uid){
  try{const h=JSON.parse(localStorage.getItem(HIZLI_K)||"null");
    if(!h||h.v!==1||h.uid!==uid||!h.pub||!h.pub.n||Date.now()-(h.t||0)>30*864e5)return null;return h}catch(e){return null}
}
function hizliSil(){try{localStorage.removeItem(HIZLI_K)}catch(e){}}
async function hizliDogrula(user){
  const [b,pub,priv]=await Promise.all([KDB.myBan?KDB.myBan().catch(()=>null):null,KDB.getProfile(user.uid).catch(()=>undefined),KDB.getPrivate().catch(()=>undefined)]);
  if(b){hizliSil();await KDB.signOut().catch(()=>{});showBanned(b);return}
  if(pub===undefined)return;// sunucuya ulaşılamadı: cihazdaki profille devam (ilk başarılı açılışta yine kontrol edilir)
  if(pub===null||pub.askida){hizliSil();location.reload();return}// hesap yok ya da askıda: normal açılış o ekranı gösterir
  const yeni=meFrom(pub,priv===undefined?(hizliOku(user.uid)||{}).priv:priv);
  if(!state.me)return;
  const alanlar=["n","c","s","g","age","bio","ilgi","sarki","photo","banner","ad","soyad","email","b","provider","dg"];
  const fark=alanlar.filter(k=>JSON.stringify(state.me[k])!==JSON.stringify(yeni[k]));
  hizliYaz(pub,priv===undefined?(hizliOku(user.uid)||{}).priv:priv);
  if(!fark.length)return;
  fark.forEach(k=>{state.me[k]=yeni[k]});
  R.syncedMe=JSON.stringify({n:state.me.n,c:state.me.c,bio:state.me.bio,photo:state.me.photo,banner:state.me.banner,g:state.me.g});
  try{save()}catch(e){}
  render();if(fark.includes("g"))askGender();
}
// ---- Açılış ölçümü ----
let ACILIS_OLCULDU=false,ACILIS_GIZLENDI=document.visibilityState!=="visible";
document.addEventListener("visibilitychange",()=>{if(document.visibilityState!=="visible")ACILIS_GIZLENDI=true});
function cihazTuru(){
  const ua=navigator.userAgent;
  if(/iPad/.test(ua)||(/Macintosh/.test(ua)&&navigator.maxTouchPoints>1)||(/Android/.test(ua)&&!/Mobile/.test(ua))||/Tablet/i.test(ua))return "tab";
  if(/Mobi|iPhone|iPod|Android/i.test(ua))return "tel";
  return "pc";
}
function acilisOlc(mod){
  if(ACILIS_OLCULDU)return;ACILIS_OLCULDU=true;window.__acilisMod=mod;
  // arka planda açılan sekmede süre anlamsız; beta ve yerel test sayılmaz
  if(ACILIS_GIZLENDI||/^\/beta/.test(location.pathname)||!/(^|\.)kulistr\.com$/.test(location.hostname))return;
  const sn=performance.now()/1000,kova=[1,2,3,5,8,15].find(x=>sn<=x)||99;
  const olay=`ac_${cihazTuru()}_${mod}_${kova}`;
  if(typeof SAYAC_GERCEK!=="undefined"&&!SAYAC_GERCEK)return;
  try{fetch(MSF_URL.replace("misafirAkis","misafirOlay"),{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({data:{olay,cid:cihazId()}}),keepalive:true}).catch(()=>{})}catch(e){}
}
{const mb0=misafirBasla;misafirBasla=function(){const r=mb0.apply(this,arguments);try{acilisOlc("m")}catch(e){}return r}}
