/* ============ YAYINDA OTOMATİK YENİLEME ============
   Canlıya (ya da betaya) alma bitince yayın sistemi config/surum belgesine yeni sürüm kodunu yazar ({canli:"…", beta:"…"}).
   Açık olan her uygulama bunu anında görür ve kendini yeniler; ekranı kapalı olan, açtığı an yenilenir.
   Kişi o an mesaj/itiraf yazıyorsa ya da aramadaysa yazdığı gitmesin diye işi bitince yenilenir.
   Sayfa önbellekten eski gelmesin diye adrese sürüm kodu eklenir, yüklenince adresten temizlenir.
   Aynı sürüme oturumda en fazla bir kez yenilenir (döngü olmasın). Giriş yapmamış ziyaretçide sinyal okunamaz;
   onlar uygulamaya geri döndüklerinde (sekme/uygulama öne gelince) sayfanın sürümüne bakılarak yakalanır. */
const OY={hedef:null,t:null,uyardi:false,goren:0};
const yayinYeri=()=>/\/beta(\/|$)/.test(location.pathname)?"beta":"canli";
// yenilemeden sonra adresteki sürüm kodunu temizle
try{const u=new URL(location.href);if(u.searchParams.has("_v")){u.searchParams.delete("_v");history.replaceState(history.state,"",u.pathname+u.search+u.hash)}}catch(e){}
function oyRadyo(){try{return typeof FM!=="undefined"&&FM&&(FM.caliyor||FM.yukleniyor)}catch(e){return false}}
function oyMesgul(){
  if(oyRadyo())return true;// Kulis FM çalarken yenilenmesin, radyo kesilmesin: kapatınca yenilenir
  try{if(typeof CALL!=="undefined"&&CALL&&CALL.id)return true}catch(e){}
  const dolu=e=>!!(e&&typeof e.value==="string"&&e.value.trim());
  // kayıt ekranı açıkken yenilenmez: yazdığı ad, takma ad ve seçtikleri silinip başa dönüyordu (22 Aralık 2026)
  {const o=$("#onb");if(o&&!o.hidden&&(o.querySelector("#epIn,#gkIn,#kim")||ob.step>0||(window.KDB&&KDB.uid)))return true}
  // ses kaydı ya da gönderilmeyi bekleyen fotoğraf önizlemesi açıkken
  if($("#mdOn")||$("#kmOn")||document.querySelector("#avYap")||($("#scrim")&&$("#scrim").classList.contains("open")&&document.querySelector("#sheet .rec")))return true;
  // panelde yazılan cevap, ban açıklaması
  if([...document.querySelectorAll("#adm textarea,#adm input[type=text],.ym-ort textarea,.ym-ort input[type=text],.cf-scrim textarea")].some(dolu))return true;
  const a=document.activeElement;
  if(a&&(a.tagName==="TEXTAREA"||(a.tagName==="INPUT"&&/^(text|search|email|)$/.test(a.type||"")))&&dolu(a))return true;
  if(dolu($("#mIn"))||dolu($("#cfIn")))return true;
  const sh=$("#sheet");if(sh&&$("#scrim")&&$("#scrim").classList.contains("open")&&[...sh.querySelectorAll("textarea,input[type=text]")].some(dolu))return true;
  return false;
}
// Sonradan inen parça (yönetim paneli, yasal metin) gelmediyse: sayfa eski sürümde kalmış olabilir
async function parcaOlmadi(k){
  const v=await oySayfaSurumu();
  if(!v){toast("Bağlantı sorunu, tekrar dene.");return}
  if(v===pageVer()){toast("Açılamadı, birazdan tekrar dene.");return}
  let once=false;try{once=sessionStorage.getItem("kulis_parca")===v;sessionStorage.setItem("kulis_parca",v)}catch(e){once=true}
  if(k!=="admin"||once||oyMesgul()){toast("Kulis güncellendi. Sayfayı yenileyince açılacak.");return}
  // yönetici: sayfa yenilenir ve panel kendiliğinden yeniden açılır
  toast("Kulis güncellendi, yenileniyor…");try{sessionStorage.setItem("kulis_adm_ac",(typeof ADM!=="undefined"&&ADM.tab)||"ana")}catch(e){}
  setTimeout(()=>{const u=new URL(location.href);u.searchParams.set("_v",v);location.replace(u.toString())},900);
}
async function oySayfaSurumu(){
  try{const h=await fetch(location.pathname+"?_="+Date.now(),{cache:"no-store"}).then(r=>r.text());
    return (h.match(/<meta name="kulis-ver" content="([^"]+)"/)||[])[1]||""}catch(e){return ""}
}
async function oyDene(){
  clearTimeout(OY.t);
  const v=OY.hedef,cur=pageVer();if(!v||!cur||v===cur||/\{\{/.test(cur))return;
  try{if(sessionStorage.getItem("kulis_oy")===v)return}catch(e){}
  if(oyMesgul()){
    if(!OY.uyardi){OY.uyardi=true;try{toast(oyRadyo()?"Kulis güncellendi, radyoyu kapatınca yenilenecek":"Kulis güncellendi, yazını bitirince yenilenecek")}catch(e){}}
    OY.t=setTimeout(oyDene,3000);return;
  }
  // (26 Aralık 2026) Bir günde 22 yayın çıktı, her birinde o an gezen herkesin sayfası baştan yüklendi. Ekrana bakan kişi artık bekletilir:
  // uygulamadan çıkıp dönünce yenilenir, hiç çıkmazsa en geç 30 dakika sonra.
  if(document.visibilityState==="visible"&&OY.goren&&Date.now()-OY.goren<30*6e4){OY.t=setTimeout(oyDene,30e3);return}
  // sunucudaki sayfa gerçekten yeni sürüm mü (yayın sistemi önce bunu bekler ama emin olalım)
  const s=await oySayfaSurumu();
  if(s!==v){OY.t=setTimeout(oyDene,20000);return}
  if(oyMesgul()){OY.t=setTimeout(oyDene,3000);return}
  try{sessionStorage.setItem("kulis_oy",v);sessionStorage.setItem("kulis_tab",JSON.stringify({tab:state.tab,y:scrollY}))}catch(e){}
  try{track("oto_yenile",{v})}catch(e){}
  const u=new URL(location.href);u.searchParams.set("_v",v);location.replace(u.toString());
}
function oyYeniSurum(v){
  if(!v||typeof v!=="string"||v===pageVer()||OY.hedef===v)return;
  OY.hedef=v;OY.uyardi=false;OY.goren=document.visibilityState==="visible"&&state.me?Date.now():0;oyDene();
}
// sinyal: giriş yapmış herkes config/surum'u canlı dinler
{let basladi=false;const t=setInterval(()=>{if(basladi)return;
  if(REMOTE&&window.KDB&&KDB.listenSurum&&R.uid){basladi=true;clearInterval(t);KDB.listenSurum(d=>{if(d)oyYeniSurum(d[yayinYeri()])})}},1500)}
// yedek: uygulama öne gelince sayfanın sürümüne bak (ziyaretçiler ve kaçan sinyaller için; Firebase'e dokunmaz)
let OY_SON=0;
document.addEventListener("visibilitychange",()=>{
  if(document.visibilityState==="visible"&&OY.hedef&&OY.goren){OY.goren=0;oyDene()}
  if(document.visibilityState!=="visible"||Date.now()-OY_SON<60e3)return;OY_SON=Date.now();
  oySayfaSurumu().then(v=>{if(v&&!/\{\{/.test(v))oyYeniSurum(v)});
});
