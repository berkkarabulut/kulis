/* ============ YENİ YÖNETİM GÖRÜNÜMÜ (beta, 21 Aralık 2026) ============
   Eski panelin sağ üstündeki "Yeni görünüm" ile açılır, eski panel olduğu gibi kalır.
   Yeni görünüm tam ekran bir çerçevenin (iframe, srcdoc) içinde çalışır: sitenin stillerine dokunmaz, site de onunkine.
   Veriyi eski panelle aynı yerden okur (R, KDB ve eski panelin kendi hesapları); bu köprü onlara erişim verir.
   Sadece yöneticiler (R.admin) açabilir: sayılar ve gizli bilgiler zaten sadece yöneticiye açık.
   Yazma işleri (cevap, ban, şikâyet kararı, duyuru…) şimdilik eski görünümde yapılır: yeni görünüm ilgili yeri açar. */
function ypKopru(){if(window.YP_KOPRU)return;window.YP_KOPRU={
  get R(){return R},get ADM(){return ADM},get Z(){return Z},get KAYNAK_AD(){return KAYNAK_AD},
  admBekleyenler:(r)=>admBekleyenler(r),admName:(id)=>admName(id),banKalan:(id)=>banKalan(id),
  astroBekleyen:()=>astroBekleyen(),asBekleme:(x)=>asBekleme(x),asErken:(x)=>asErken(x),asKalanYaz:(x)=>asKalanYaz(x),asKilitli:(x)=>!!asKilitli(x),
  asAc:(id)=>asAc(id),yeniPanelKapat:(t,ek)=>yeniPanelKapat(t,ek),
  tema:()=>document.documentElement.getAttribute("data-theme")||"dark"
}}
function yeniPanelAc(){
  if(!R.admin){toast("Yeni görünüm şimdilik sadece yöneticilere açık");return}
  if(typeof YONETIM_YENI_HTML!=="string")return;
  ypKopru();R.ypDon=false;
  let f=$("#admYeni");
  if(!f){f=document.createElement("iframe");f.id="admYeni";f.title="Kulis yönetim, yeni görünüm";
    f.style.cssText="position:fixed;inset:0;width:100%;height:100%;border:0;z-index:300;background:"+(YP_KOPRU.tema()==="light"?"#F1F7F5":"#0B1220");
    f.srcdoc=YONETIM_YENI_HTML;document.body.appendChild(f)}
  try{astroAdmBasla()}catch(e){}
  try{localStorage.setItem("kulis_yeni_gorunum","1");track("yeni_panel_ac")}catch(e){}
}
function yeniPanelKapat(tab,ek){
  const f=$("#admYeni");if(f)f.remove();
  try{localStorage.removeItem("kulis_yeni_gorunum")}catch(e){}
  if(tab){if(ADM.dm){ADM.dm=null;try{KDB.stopEkipMsgs()}catch(e){}}
    if(tab.startsWith("dm:"))tab="destek";// destek yazışması: Canlı destek listesinde en üstte bekler
    ADM.tab=tab;ADM.open=null;ADM.confirm=null;if(ek)try{ek()}catch(e){}}
  R.ypDon=!!tab;// eski panele bir iş için atladıysa buton "Yeni görünüme dön" yazar
  openAdminRemote();
}
