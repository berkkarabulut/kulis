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
  if((g.dm&&!ADM.dm)||(g.astro&&ADM.tab==="astro"&&!ADM.asId)||(g.rep&&ADM.tab==="sikayet"&&!ADM.dm&&!g.repK&&(R.reports||[]).some(r=>r.id===g.rep&&skKapali(r)))||(g.uye&&ADM.tab==="uye"&&!ADM.dm&&!(R.usersRaw||[]).some(u=>u.id===g.uye))){ypGomKapat();return true}
  return false}
// Eski panelin bir bölümünü yeni görünümün üstünde açar. o: {rep: şikâyet, dm: üyeyle yazışma, uye: tek üye, astro: tek soru, bildirim: üyeye bildirim}
function ypGomAc(tab,o){o=o||{};if(!$("#admYeni"))return;
  if(ADM.dm){ADM.dm=null;try{KDB.stopEkipMsgs()}catch(e){}}
  ADM.gom={};ADM.tab=tab;ADM.open=o.uye||null;ADM.confirm=null;ADM.ban=null;ADM.msecMod=null;ADM.msecSet=null;ADM.conv=null;
  const el=$("#adm");if(el){el.classList.remove("open");el.scrollTop=0}
  if(o.uye){ADM.gom.uye=o.uye;ADM.gzAc=o.uye;if(!(o.uye in ADM.priv))KDB.adminPrivate(o.uye).then(p=>{ADM.priv[o.uye]=p}).catch(()=>{ADM.priv[o.uye]=null}).then(()=>{if(ADM.gom&&ADM.gom.uye===o.uye)openAdminRemote()})}
  ADM.skAc=null;if(o.rep){ADM.gom.rep=o.rep;ADM.conv=o.rep;ADM.gom.repK=skKapali((R.reports||[]).find(r=>r.id===o.rep))}// repK: kapanmış şikâyete bakılıyor, pencere kendiliğinden kapanmasın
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
  cihazYazi:(id)=>cihazYazi(id),skKapali:(r)=>skKapali(r),skSonuc:(r)=>SK_SONUC[r.status],skBaslik:(r)=>skBaslik(r),skListe:(r)=>skListe(r),admBekleyenler:(r)=>admBekleyenler(r),admName:(id)=>admName(id),banKalan:(id)=>banKalan(id),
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
  ypDenDur();ADM.gom=null;const f=$("#admYeni");if(f)f.remove();document.body.classList.remove("yp-acik");
  try{localStorage.setItem("kulis_yeni_gorunum","0")}catch(e){}
  openAdminRemote();
}
// Çarpı ya da geri tuşu: panel kapanır, siteye dönülür
// denetim merkezinin canlı dinlemeleri panel kapanınca dursun
function ypDenDur(){try{const w=ypPencere();if(w&&w.denetDur)w.denetDur()}catch(e){}}
function ypTamKapat(){ypDenDur();if(ADM.gom)ypGomKapat();const f=$("#admYeni");if(f)f.remove();document.body.classList.remove("yp-acik");closeAdmin()}
// Geri tuşu: açık kart → bölümden özete → panelden çıkış
function ypGeriTusu(){try{const w=ypPencere();if(w&&w.geriTusu&&w.geriTusu())return}catch(e){}ypTamKapat()}

/* ---------- Üyenin nereden girdiği ---------- */
const CIHAZ_YAZI={android_uyg:"Android uygulaması",ios_uyg:"iPhone uygulaması",android_ana:"Android, ana ekrana eklenmiş",ios_ana:"iPhone, ana ekrana eklenmiş",android_sosyal:"Android, Instagram gibi bir uygulamanın içi",ios_sosyal:"iPhone, Instagram gibi bir uygulamanın içi",android:"Android tarayıcı",ios:"iPhone tarayıcı",bilgisayar:"Bilgisayar"};
function cihazYazi(id){const d=(R.bdDurum||{})[id];if(!R.bdDurum)return "Yükleniyor…";const g=d&&d.giris;
  return g&&g.length?g.map(([k])=>CIHAZ_YAZI[k]||k).join(" · "):"Henüz bilinmiyor, bir sonraki girişinde yazılacak"}
/* ---------- Sitede gezerken üyenin yönetim kartı (22 Aralık 2026) ----------
   Yönetici ya da moderatör Akış'ta, yorumda, sohbette birinin profilini açınca altta "Yönetim" butonu görür. Kart sitenin içinde açılır,
   banladıktan sonra kaldığı yerde kalır. Ad, e-posta ve cihaz sadece yöneticiye görünür. */
function yonetimKart(id){
  if(!(R.admin||R.isMod)||!id)return;
  const u0=()=>(R.usersRaw||[]).find(x=>x.id===id)||{},ekip=()=>(R.owners||[]).includes(id)||(R.mods||[]).includes(id)||(R.moderators||[]).includes(id);
  let pv;const ac=()=>$("#yonKart")&&$("#scrim").classList.contains("open");
  const ciz=ilk=>{if(!ilk&&!ac())return;const u=u0(),ban=R.bans&&R.bans.has(id),ms=v=>v&&v.toMillis?v.toMillis():+v||0,son=ms(u.lastSeen),
    sk=(R.reports||[]).filter(r=>r.target===id),bk=sk.filter(r=>!skKapali(r)).length,
    gz=f=>pv===undefined?"Yükleniyor…":pv?f(pv)||"—":"Okunamadı";
    const sat=[["Üye olduğu tarih",ms(u.createdAt)?fmtDate(ms(u.createdAt)):"—"],["Siteye son girişi",son?(Date.now()-son<3e5?"Şu an sitede":fmtDate(son)):"—"],
      ...(R.admin?[["Nereden giriyor",cihazYazi(id)],["Ad soyad",gz(p=>`${p.ad||""} ${p.soyad||""}`.trim())],["E-posta",gz(p=>p.email)]]:[]),
      ["Hakkındaki şikâyet",sk.length?`${sk.length}${bk?` (${bk} açık)`:""}`:"Yok"],["Hesap durumu",ban?`Banlı${banKalan(id)?` (${banKalan(id)} kaldı)`:""}`:ekip()?"Ekip üyesi":"Normal, banlı değil"]];
    const h=`<div class="sheet-head"><h2>${esc(u.n||admName(id))}</h2></div><p class="muted" style="font-size:13px;margin:-6px 0 10px">Yönetim kartı. Üyeler bunu görmez.</p>
      <dl class="yk" id="yonKart">${sat.map(([a,b])=>`<div><dt>${a}</dt><dd>${esc(b)}</dd></div>`).join("")}</dl>
      <div class="yk-is">${ekip()?`<button class="btn line" type="button" disabled>Ekip banlanamaz</button>`:ban?`<button class="btn line" type="button" data-yk="unban">Banı kaldır</button>`:`<button class="btn line yk-ban" type="button" data-yk="ban">Banla</button>`}
      <button class="btn line" type="button" data-yk="mesaj">Mesaj yaz</button><button class="btn line" type="button" data-yk="panel">Panelde aç</button><button class="btn line" type="button" data-yk="profil">Profile dön</button></div>`;
    if(ilk)openSheet(h);else{const s=$("#sheet"),y=s.scrollTop,k=s.querySelector(".sh-kb")||s.querySelector(".sh-kapat");$("#yonKart").outerHTML=h.slice(h.indexOf('<dl class="yk"'),h.indexOf("</dl>")+5);s.querySelector(".yk-is").outerHTML=h.slice(h.indexOf('<div class="yk-is">'));s.scrollTop=y}
    $("#sheet").querySelectorAll("[data-yk]").forEach(b=>b.onclick=()=>IS[b.dataset.yk]())};
  const panel=f=>{closeSheet();const eski=ADM.tab;ADM.tab="uye";
    if(R.admin&&ypTercih()){yeniPanelAc();f(true)}else{ADM.gom=null;f(false)}};
  const IS={ban:async()=>{await admBanPencere(id);ciz()},
    unban:async()=>{if(!(await admOnay(`${admName(id)} üyesinin banı kaldırılsın mı?`,"Hesabı yeniden açılır, giriş yapabilir.","Banı kaldır",false)))return;try{await KDB.unban(id);if(R.bans)R.bans.delete(id);toast("Ban kaldırıldı")}catch(e){toast("Olmadı. "+hataNeden(e))}ciz()},
    mesaj:()=>panel(y=>{if(y)ypGomAc("destek",{dm:id});else{ADM.tab="destek";openAdminRemote();if(ADM.dmAc)ADM.dmAc(id)}}),
    panel:()=>panel(y=>{if(y)ypGomAc("uye",{uye:id});else{ADM.f="hepsi";ADM.q=u0().n||"";ADM.open=id;openAdminRemote()}}),
    profil:()=>{if($("#adm.open")&&!$("#admYeni"))closeAdmin();showProfile(id)}};
  ciz(true);track("yonetim_kart");
  if(R.admin){KDB.adminPrivate(id).then(p=>{pv=p||null}).catch(()=>{pv=null}).then(()=>ciz());
    if(!R.bdDurum&&!R.bdYuk){R.bdYuk=true;KDB.adminBildirimDurum().then(d=>{R.bdDurum=d||{}}).catch(()=>{R.bdDurum={}}).then(()=>{R.bdYuk=false;ciz()})}}
}
