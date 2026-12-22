/* ============ YENİ YÖNETİM GÖRÜNÜMÜ (21–22 Aralık 2026) ============
   Yeni görünüm tam ekran bir çerçevenin (iframe, srcdoc) içinde çalışır: sitenin stillerine dokunmaz, site de onunkine.
   Veriyi eski panelle aynı yerden okur (R, KDB ve eski panelin kendi hesapları); bu köprü onlara erişim verir.
   İŞLER (22 Aralık 2026): şikâyet kararı, destek ve astrolog cevabı, mesaj, bildirim, ban ve bütün araçlar yeni görünümden çıkmadan yapılır.
   Bunun için eski panelin denenmiş bölümü tek başına, çerçevenin üstünde açılır: ADM.gom doluyken #adm "ym-gom" sınıfıyla, menüsüz ve
   "‹ Geri" başlığıyla çizilir. Kod tek yerde kaldığı için iki görünüm hep aynı işi yapar.
   Sadece yöneticiler (R.admin) açabilir. Son kullanılan görünüm hatırlanır (kulis_yeni_gorunum). */
const YP_AD={tahmin:"Bu hızla gidersek",ana:"Bugün",gelen:"Bekleyen",sikayet:"Şikâyetler",dogru:"Rozet istekleri",destek:"Canlı destek",astro:"Astrolog masası",uye:"Üye",mod:"Ekip",kelime:"Yasaklı kelimeler",silinen:"Silinen üyeler",duyuru:"Duyuru gönder",oto:"Otomatik bildirimler",gecmis:"Gönderilenler",rk_buyume:"Büyüme",ist_etk:"Etkileşim",rk_reklam:"Reklam ve kayıt",servis:"Abonelikler",durum:"Servis durumu",ayar:"Site ayarları",abildirim:"Bana gelen bildirimler",bot:"Güvenlik",gunluk:"Geliştirme günlüğü",istek:"İstekler"};
function ypBaslik(){const g=ADM.gom||{};if(ADM.dm)return admName(ADM.dm);if(g.rep)return "Şikâyet";if(g.uye)return admName(g.uye);if(YP_AD[ADM.tab])return YP_AD[ADM.tab];
  for(const x of ADM_GRUP){const y=x.alt.find(([k])=>k===ADM.tab);if(y)return y[1]}return "Yönetim"}
const ypTercih=()=>{try{return localStorage.getItem("kulis_yeni_gorunum")==="1"}catch(e){return false}};
const ypPencere=()=>{const f=$("#admYeni");return f&&f.contentWindow};
function ypHaber(){try{const w=ypPencere();if(w&&w.dondu)w.dondu()}catch(e){}}
// openAdminRemote'un başında çağrılır. true dönerse eski panel çizilmez.
function ypYonlendir(){
  const f=$("#admYeni"),g=ADM.gom;
  if(!R.admin)return false;
  if(!f){// panel yeni açılıyor ve en son yeni görünüm kullanılmış: doğrudan yeni görünüm (bildirimden gelindiyse o bölümle)
    if(g)ADM.gom=null;
    if($("#adm.open")||!ypTercih()||typeof YONETIM_YENI_HTML!=="string")return false;
    let t=ADM.tab;try{const s=sessionStorage.getItem("kulis_adm_ac");if(s){sessionStorage.removeItem("kulis_adm_ac");t=s}}catch(e){}
    ADM.tab="ana";yeniPanelAc();if(t&&!["ana","gelen"].includes(t))ypGomAc(t);return true}
  if(!g){ypHaber();return true}
  // iş bitince pencere kendiliğinden kapanır, yönetici kaldığı listeye döner
  if((g.dm&&!ADM.dm)||(g.astro&&ADM.tab==="astro"&&!ADM.asId)||(g.rep&&ADM.tab==="sikayet"&&!ADM.dm&&(R.reports||[]).some(r=>r.id===g.rep&&r.status&&r.status!=="bekliyor"))||(g.uye&&ADM.tab==="uye"&&!ADM.dm&&!(R.usersRaw||[]).some(u=>u.id===g.uye))){ypGomKapat();return true}
  return false}
// Eski panelin bir bölümünü yeni görünümün üstünde açar. o: {rep: şikâyet, dm: üyeyle yazışma, uye: tek üye, astro: tek soru, bildirim: üyeye bildirim}
function ypGomAc(tab,o){o=o||{};if(!$("#admYeni"))return;
  if(ADM.dm){ADM.dm=null;try{KDB.stopEkipMsgs()}catch(e){}}
  ADM.gom={};ADM.tab=tab;ADM.open=o.uye||null;ADM.confirm=null;ADM.ban=null;ADM.msecMod=null;ADM.msecSet=null;ADM.conv=null;
  const el=$("#adm");if(el){el.classList.remove("open");el.scrollTop=0}
  if(o.uye){ADM.gom.uye=o.uye;ADM.gzAc=o.uye;if(!(o.uye in ADM.priv))KDB.adminPrivate(o.uye).then(p=>{ADM.priv[o.uye]=p}).catch(()=>{ADM.priv[o.uye]=null}).then(()=>{if(ADM.gom&&ADM.gom.uye===o.uye)openAdminRemote()})}
  if(o.rep){ADM.gom.rep=o.rep;ADM.conv=o.rep}
  if(o.bildirim){ADM.kime="kisi";ADM.duyUid=o.bildirim}
  if(o.astro){ADM.asId=o.astro;ADM.gom.astro=o.astro;asAc(o.astro)}else{if(tab==="astro")ADM.asId=null;openAdminRemote()}
  if(o.dm&&ADM.dmAc){ADM.gom.dm=o.dm;ADM.dmAc(o.dm)}
  if(typeof track==="function")try{track("yeni_panel_is",{b:tab})}catch(e){}}
function ypGomKapat(){const el=$("#adm");
  if(ADM.dm){ADM.dm=null;try{KDB.stopEkipMsgs()}catch(e){}}
  if(ADM.asId){try{if(KDB.astroBirak)KDB.astroBirak(ADM.asId)}catch(e){}ADM.asId=null;ADM.asYzAcik=null}
  ADM.gom=null;ADM.tab="ana";ADM.open=null;ADM.confirm=null;ADM.gzAc=null;ADM.msecMod=null;ADM.msecSet=null;ADM.conv=null;
  if(el){el.classList.remove("open","ym-gom","as-odak","as-genis","as-yaziyor","as-yarim");el.innerHTML=""}
  document.documentElement.classList.remove("as-yz-tam");
  const f=$("#admYeni");if(f)try{f.contentWindow.focus()}catch(e){}
  ypHaber()}
function ypKopru(){if(window.YP_KOPRU)return;window.YP_KOPRU={
  get R(){return R},get ADM(){return ADM},get Z(){return Z},get KAYNAK_AD(){return KAYNAK_AD},
  admBekleyenler:(r)=>admBekleyenler(r),admName:(id)=>admName(id),banKalan:(id)=>banKalan(id),
  astroBekleyen:()=>astroBekleyen(),asBekleme:(x)=>asBekleme(x),asErken:(x)=>asErken(x),asKalanYaz:(x)=>asKalanYaz(x),asKilitli:(x)=>!!asKilitli(x),
  uyeVer:(l)=>{R.tumUyeIstendi=1;R.usersEk=l;R.usersRaw=uyeBirlestir(R.usersRaw||[]);l.forEach(u=>{if(!U[u.id])putUser(u.id,u)})},
  gomAc:(t,o)=>ypGomAc(t,o),eskiGorunum:()=>yeniPanelKapat(),kapat:()=>ypTamKapat(),
  ban:async(id,s)=>{const v=await admBanPencere(id,s);ypHaber();return v},
  unban:async(id)=>{if(!(await admOnay(`${admName(id)} üyesinin banı kaldırılsın mı?`,"Hesabı yeniden açılır, giriş yapabilir.","Banı kaldır")))return false;
    try{await KDB.unban(id);if(R.bans)R.bans.delete(id);toast("Ban kaldırıldı")}catch(e){toast("Olmadı: "+(e.message||e.code))}ypHaber();return true},
  dgYukle:()=>{if(R.dgYuk||!KDB.dogrulamaBekleyen)return;R.dgYuk=true;KDB.dogrulamaBekleyen().then(l=>{R.dgBek=l}).catch(()=>{}).then(()=>{R.dgYuk=false;ypHaber()})},
  tema:()=>document.documentElement.getAttribute("data-theme")||"dark"
}}
function yeniPanelAc(){
  if(!R.admin){toast("Yeni görünüm sadece yöneticilere açık");return}
  if(typeof YONETIM_YENI_HTML!=="string")return;
  ypKopru();ADM.gom=null;
  if(ADM.dm){ADM.dm=null;try{KDB.stopEkipMsgs()}catch(e){}}
  const a=$("#adm");if(a){a.classList.remove("open","as-odak","as-genis");a.innerHTML=""}
  let f=$("#admYeni");
  if(!f){f=document.createElement("iframe");f.id="admYeni";f.title="Kulis yönetim, yeni görünüm";
    f.style.cssText="position:fixed;inset:0;width:100%;height:100%;border:0;z-index:300;background:"+(YP_KOPRU.tema()==="light"?"#F1F7F5":"#0B1220");
    f.srcdoc=YONETIM_YENI_HTML;document.body.appendChild(f)}
  document.body.classList.add("yp-acik");document.body.style.overflow="hidden";
  try{astroAdmBasla()}catch(e){}
  try{localStorage.setItem("kulis_yeni_gorunum","1");track("yeni_panel_ac")}catch(e){}
}
// "Eski görünüm": tercih değişir, eski panel açılır
function yeniPanelKapat(){
  ADM.gom=null;const f=$("#admYeni");if(f)f.remove();document.body.classList.remove("yp-acik");
  try{localStorage.setItem("kulis_yeni_gorunum","0")}catch(e){}
  openAdminRemote();
}
// Çarpı ya da geri tuşu: panel kapanır, siteye dönülür
function ypTamKapat(){if(ADM.gom)ypGomKapat();const f=$("#admYeni");if(f)f.remove();document.body.classList.remove("yp-acik");closeAdmin()}
// Geri tuşu: açık kart → bölümden özete → panelden çıkış
function ypGeriTusu(){try{const w=ypPencere();if(w&&w.geriTusu&&w.geriTusu())return}catch(e){}ypTamKapat()}
