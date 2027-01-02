/* ============ YENİ YÖNETİM GÖRÜNÜMÜ (21–22 Aralık 2026) ============
   Yeni görünüm tam ekran bir çerçevenin (iframe, srcdoc) içinde çalışır: sitenin stillerine dokunmaz, site de onunkine.
   Veriyi eski panelle aynı yerden okur (R, KDB ve eski panelin kendi hesapları); bu köprü onlara erişim verir.
   İŞLER (22 Aralık 2026): şikâyet kararı, destek ve astrolog cevabı, mesaj, bildirim, ban ve bütün araçlar yeni görünümden çıkmadan yapılır.
   Bunun için eski panelin denenmiş bölümü tek başına, çerçevenin üstünde açılır: ADM.gom doluyken #adm "ym-gom" sınıfıyla, menüsüz ve
   "‹ Geri" başlığıyla çizilir. Kod tek yerde kaldığı için iki görünüm hep aynı işi yapar.
   Sadece yöneticiler (R.admin) açabilir. Son kullanılan görünüm hatırlanır (kulis_yeni_gorunum). */
const YP_AD={tahmin:"Bu hızla gidersek",ana:"Bugün",gelen:"Bekleyen",sikayet:"Şikâyetler",anlat:"Bize anlat",kapanan:"Kapananlar",dogru:"Rozet istekleri",destek:"Canlı destek",astro:"Astrolog masası",uye:"Üye",mod:"Ekip",kelime:"Yasaklı kelimeler",silinen:"Silinen üyeler",duyuru:"Duyuru gönder",oto:"Otomatik bildirimler",gecmis:"Gönderilenler",rk_buyume:"Büyüme",ist_etk:"Etkileşim",rk_reklam:"Reklam ve kayıt",servis:"Abonelikler",durum:"Servis durumu",ayar:"Site ayarları",abildirim:"Bana gelen bildirimler",bot:"Güvenlik",gunluk:"Geliştirme günlüğü",istek:"İstekler"};
function ypBaslik(){const g=ADM.gom||{};if(ADM.hzDuz)return "Hazır cevaplar";if(ADM.cdEkran==="egit"&&ADM.tab==="destek"&&!ADM.dm)return "Asistanı eğit";if(ADM.cdEkran==="cevap"&&ADM.tab==="destek"&&!ADM.dm)return "Asistanın cevapladıkları";if(ADM.cdEkran==="adlar"&&ADM.tab==="destek"&&!ADM.dm)return "Destek adları";if(ADM.dm)return admName(ADM.dm);if(g.uye)return admName(g.uye);if(YP_AD[ADM.tab])return YP_AD[ADM.tab];
  for(const x of ADM_GRUP){const y=x.alt.find(([k])=>k===ADM.tab);if(y)return y[1]}return "Yönetim"}
// "2": Detay Görünümlü Pano (V2), "0": Klasik Panel. "1" kaldırılan V1'in kaydı: onu kullananlar panoya geçer.
// V1'in kabuğu artık hiçbir yerden açılmaz; ekranlarının kodu panonun içinde çalışır, testi (yeni-panel.mjs) o yüzden yeniPanelAc("1") der.
const ypTercih=()=>{try{return ["1","2"].includes(localStorage.getItem("kulis_yeni_gorunum"))}catch(e){return false}};
// V2 aynı çerçevenin içinde V1'in koduyla çalışır; kabuğu (yonetim-v2.html) burada içine eklenir
function ypHTML(v){if(v!=="2"||typeof YONETIM_V2_HTML!=="string")return YONETIM_YENI_HTML;
  const st=/<style>[\s\S]*?<\/style>/.exec(YONETIM_V2_HTML)[0],kod=YONETIM_V2_HTML.split("<script>")[1].split("<\/script>")[0];
  return YONETIM_YENI_HTML.replace("</head>",()=>st+"</head>").replace("/*V2-KOD*/",()=>kod)}
// İki panel var (Berk, 27 Aralık 2026: "v1'i silelim, v2 ve eski panel kalsın"). Buton doğrudan öbürüne geçirir, soru sormaz.
const YP_AD_PANO="Detay Görünümlü Pano",YP_AD_KLASIK="Klasik Panel";
function gorunumSec(){$("#admYeni")?yeniPanelKapat():yeniPanelAc()}
// V2'den açılan bölümün başlığı ve açıklaması (dm, tek şikâyet gibi alt ekranlarda yok)
const ypV2=()=>{const f=$("#admYeni");return !!(f&&f.dataset.v==="2")};
const ypV2Alt=()=>!!(ADM.gom&&(ADM.dm&&!ADM.gom.dm&&ADM.tab==="destek"||ADM.cdEkran==="egit"&&!ADM.gom.egit||ADM.cdEkran==="cevap"&&!ADM.gom.cevap||ADM.cdEkran==="adlar"));
// uzun açıklamalar ekranın başını kaplamasın: V2'de en alta, "Nasıl çalışıyor?" satırının içine iner
function ypV2Sade(el){// otomatik mail kartları: kime ve ne sıklıkta gittiği dokununca açılır
  el.querySelectorAll(".oto-k").forEach(k=>{const p=[...k.querySelectorAll(":scope>p")];if(!p.length)return;const d=document.createElement("details");d.className="ypv-k";d.innerHTML="<summary>Kime, ne sıklıkta gidiyor?</summary>";p[0].before(d);p.forEach(x=>d.appendChild(x))});
  const ic=el.querySelector(".adm-in"),a=el.querySelector(".ypv-a"),h=a&&a.nextElementSibling,l=[h&&h.matches(".hint")&&!h.querySelector("button,input,a,[id]")&&!/^Yükleniyor|okunamadı/.test(h.textContent)?h:null,el.querySelector(".oto-ust+.hint"),el.querySelector(".cd-nasil")].filter(Boolean);if(!ic||!a||!l.length)return;
  const d=document.createElement("details");d.className="ypv-n";d.open=!!ADM.ypvN;d.innerHTML="<summary>Nasıl çalışıyor?</summary>";l.forEach(x=>d.appendChild(x));d.ontoggle=()=>{ADM.ypvN=d.open};ic.appendChild(d)}
const ypV2Bas=()=>{const v=ADM.gom&&ADM.gom.v2;return v&&!ADM.dm&&!(ADM.hzDuz&&ADM.hzF)&&!ypV2Alt()?`<h1 class="ypv-b">${esc(v.b)}</h1><p class="ypv-a">${esc(v.a)}</p>`:""};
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
  if((g.dm&&!ADM.dm)||(g.astro&&ADM.tab==="astro"&&!ADM.asId)||(g.hz&&!ADM.hzDuz)||(g.uye&&ADM.tab==="uye"&&!ADM.dm&&!(R.usersRaw||[]).some(u=>u.id===g.uye))){ypGomKapat();return true}
  return false}
// Eski panelin bir bölümünü yeni görünümün üstünde açar. o: {rep: şikâyet, dm: üyeyle yazışma, uye: tek üye, astro: tek soru, bildirim: üyeye bildirim}
function ypGomAc(tab,o){o=o||{};if(!$("#admYeni"))return;
  if(o.rep){krAc(o.rep);if(typeof track==="function")try{track("yeni_panel_is",{b:tab})}catch(e){}return}// şikâyet ve Bize anlat kendi penceresinde açılır
  if(ADM.dm){ADM.dm=null;try{KDB.stopEkipMsgs()}catch(e){}}
  ADM.hzDuz=false;ADM.gom={};if(o.v2)ADM.gom.v2=o.v2;ADM.cdEkran=null;if(o.egit){ADM.gom.egit=1;ADM.cdEkran="egit";ADM.cdForm=null}if(o.cevap){ADM.gom.cevap=1;acAc()}ADM.tab=tab;ADM.open=o.uye||null;ADM.confirm=null;ADM.ban=null;
  const el=$("#adm");if(el){el.classList.remove("open");el.scrollTop=0}
  if(o.uye){ADM.gom.uye=o.uye;ADM.gzAc=o.uye;if(!(o.uye in ADM.priv))KDB.adminPrivate(o.uye).then(p=>{ADM.priv[o.uye]=p}).catch(()=>{ADM.priv[o.uye]=null}).then(()=>{if(ADM.gom&&ADM.gom.uye===o.uye)openAdminRemote()})}
  if(o.bildirim){ADM.kime="kisi";ADM.duyUid=o.bildirim}
  if(o.astro){ADM.asId=o.astro;ADM.gom.astro=o.astro;asAc(o.astro)}else{if(tab==="astro")ADM.asId=null;openAdminRemote()}
  if(o.hz){hzDuzenle();ADM.gom.hz=1}
  if(o.dm&&ADM.dmAc){ADM.gom.dm=o.dm;ADM.dmAc(o.dm)}
  if(typeof track==="function")try{track("yeni_panel_is",{b:tab})}catch(e){}}
function ypGomKapat(){const el=$("#adm");if(ADM.hzDuz&&ADM.gom){hzDuzGeri();return}
  // V2: destek listesinden girilen yazışmadan ve eğitim ekranından geri, listeye döner
  if(ypV2Alt()){if(ADM.dm){ADM.dm=null;try{KDB.stopEkipMsgs()}catch(e){}}else ADM.cdEkran=ADM.cdEkran==="cevap"&&ADM.acDon||null;openAdminRemote();if(el)el.scrollTop=0;return}
  if(ADM.dm){ADM.dm=null;try{KDB.stopEkipMsgs()}catch(e){}}
  if(ADM.asId){try{if(KDB.astroBirak)KDB.astroBirak(ADM.asId)}catch(e){}ADM.asId=null;ADM.asYzAcik=null}
  ADM.gom=null;ADM.cdEkran=null;ADM.tab="ana";ADM.open=null;ADM.confirm=null;ADM.gzAc=null;
  if(el){el.classList.remove("open","ym-gom","hzc-genis","as-odak","as-genis","as-yaziyor","as-yarim","ypv");el.innerHTML=""}
  document.documentElement.classList.remove("as-yz-tam");
  const f=$("#admYeni");if(f)try{f.contentWindow.focus()}catch(e){}
  ypHaber()}
function ypKopru(){if(window.YP_KOPRU)return;window.YP_KOPRU={gdOzet,ptHTML,ptAc,phHTML,phAc,phBtn,phVerildi,phYukle,glDuz,glSaat,itKatYazi,itKatYol,itKatNot:IT_KAT_NOT,
  get R(){return R},get ADM(){return ADM},get Z(){return Z},get KAYNAK_AD(){return KAYNAK_AD},
  sehirYazi:(p)=>sehirYazi(p),cihazYazi:(id)=>cihazYazi(id),skKapali:(r)=>skKapali(r),skSonuc:(r)=>krSon(r),kapananlar:(f,q)=>krKapananlar(f,q),krAc:(id)=>krAc(id),skBaslik:(r)=>skBaslik(r),skListe:(r)=>skListe(r),admBekleyenler:(r)=>admBekleyenler(r),admName:(id)=>admName(id),banKalan:(id)=>banKalan(id),
  astroBekleyen:()=>astroBekleyen(),asBekleme:(x)=>asBekleme(x),asErken:(x)=>asErken(x),asKalanYaz:(x)=>asKalanYaz(x),asKilitli:(x)=>!!asKilitli(x),
  uyeVer:(l)=>{R.tumUyeIstendi=1;R.usersEk=l;R.usersRaw=uyeBirlestir(R.usersRaw||[]);l.forEach(u=>{if(!U[u.id])putUser(u.id,u)})},
  udIc:UD_IC,uyeKutu:(u,b)=>uyeKutu(u,b),msjSay:(id)=>msjSay(id),msjYukle:()=>msjYukle(ypHaber),bdVar:(id)=>bdVar(id),bdYazi:(id)=>bdYazi(id),bdYukle:(f,k)=>bdYukle(f||ypHaber,k||"yeni"),fotoAc:(id)=>uyeFotoAc(id),profilAc:(id)=>uyeProfilAc(id),
  gomAc:(t,o)=>ypGomAc(t,o),eskiGorunum:()=>yeniPanelKapat(),kapat:()=>ypTamKapat(),
  ban:async(id,s)=>{const v=await admBanPencere(id,s);ypHaber();return v},
  unban:async(id)=>{if(!(await admOnay(`${admName(id)} üyesinin banı kaldırılsın mı?`,"Hesabı yeniden açılır, giriş yapabilir.","Banı kaldır")))return false;
    try{await KDB.unban(id);if(R.bans)R.bans.delete(id);toast("Ban kaldırıldı")}catch(e){toast("Olmadı: "+(e.message||e.code))}ypHaber();return true},
  dgYukle:()=>{if(R.dgYuk||!KDB.dogrulamaBekleyen)return;R.dgYuk=true;KDB.dogrulamaBekleyen().then(l=>{R.dgBek=l}).catch(()=>{}).then(()=>{R.dgYuk=false;ypHaber()})},
  // V2'nin kendi çizdiği rapor ekranları için: harcama penceresi ve eski panelle ortak adlar
  harcamaForm:(h)=>harcamaForm(h),sabit:()=>({HR_KAT,SV_DURUM,GV_ADM,SIL_NEDEN,MAIL_SONUC,DUY_BAS:DUY_SAYAC_BAS}),
  gorunumSec:()=>gorunumSec(),fmAd:()=>R.fm?(typeof FM_KANAL!=="undefined"&&FM_KANAL[R.fm]||{}).ad||R.fm:"",
  itirafSay:(id)=>itSay(id),itirafYukle:(bitti,kim)=>itYukle(bitti,kim),
  tema:()=>document.documentElement.getAttribute("data-theme")||"dark"
}}
function yeniPanelAc(v){
  if(!R.admin){toast(YP_AD_PANO+" sadece yöneticilere açık");return}
  if(typeof YONETIM_YENI_HTML!=="string")return;
  v=v==="1"?"1":"2";
  gizliDinle();ypKopru();ADM.gom=null;ADM.hzDuz=false;
  if(ADM.dm){ADM.dm=null;try{KDB.stopEkipMsgs()}catch(e){}}
  const a=$("#adm");if(a){a.classList.remove("open","hzc-genis","as-odak","as-genis");a.innerHTML=""}
  let f=$("#admYeni");
  if(!f){f=document.createElement("iframe");f.id="admYeni";f.title=YP_AD_PANO;f.dataset.v=v;
    f.style.cssText="position:fixed;inset:0;width:100%;height:100%;border:0;z-index:300;background:"+(YP_KOPRU.tema()==="light"?"#F1F7F5":"#0B1220");
    f.onload=()=>{try{fareKaydir(f.contentDocument)}catch(e){}};/* şeritler fareyle de kaysın */
    f.srcdoc=ypHTML(v);document.body.appendChild(f)}
  document.body.classList.add("yp-acik");document.body.style.overflow="hidden";
  try{astroAdmBasla()}catch(e){}
  try{localStorage.setItem("kulis_yeni_gorunum","2");track("yeni_panel_ac",{v:f.dataset.v})}catch(e){}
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

/* ---------- Üye denetimi (24 Aralık 2026): fotoğraf, profil, mesaj sayıları. İki panel de buradan kullanır ---------- */
const UD_IC={foto:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4.500" width="18" height="15" rx="3"/><circle cx="8.500" cy="10" r="1.800"/><path d="M21 15.500l-4.500-4.500L7 19.500"/></svg>',
  profil:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="8" r="3.800"/><path d="M4.500 20.500a7.500 7.500 0 0 1 15 0"/></svg>'};
/* Üye listesindeki kutu (28 Aralık 2026): üye sitede nasıl görünüyorsa öyle. Avatar seçtiyse avatarı, seçmediyse kendi renginde baş harf kutusu.
   Gerçek fotoğraf yüklediyse kutuya o gelir (Berk, 28 Aralık: denetimde tek tek tıklamadan göze çarpsın). Sadece ekranda duran satırlar sorulur,
   görülenler denetim kaydına yazılır. Fotoğraf cihaza kaydedilmez, sayfa kapanınca gider; gelmezse avatar durur.
   Çizim satıra değil sayfaya bir kez yazılır (stil sınıfı): 500 üyelik listede aynı çizim yüzlerce kez tekrar etmesin.
   belge: kutunun çizileceği sayfa (Klasik Panel'de site, panoda iframe). Dönen: {k: sınıf, h: içi} */
function uyeKutu(u,belge){u=u||{};belge=belge||document;
  const g=okGorsel(u.av),ph=g&&avatarVar(g)?g:null,c=okRenk(u.c)||"#7CC4FF",s=typeof u.s==="string"&&Z[u.s]?u.s:"koc",k=ph?"uk-"+ph.slice(7):"uk-"+c.slice(1).toLowerCase()+"-"+s;
  let st=belge.getElementById("ukStil");if(!st){st=belge.createElement("style");st.id="ukStil";st._v=new Set();belge.head.appendChild(st)}
  if(!st._v.has(k)){st._v.add(k);const t=ph?null:harfTon(c);
    st.appendChild(belge.createTextNode(ph?`.${k}{background:#1B2540 url("${presetURI(ph)}") center/cover}`:`.${k}{background:${harfGok(c,s,false)} center/cover;--k0:${t[0]};--k2:${t[2]};--k3:${t[3]}}`))}
  const f=u.id&&ukFoto(u.id);if(f)return{k,h:ukImg(f)};
  let y="";if(u.id&&R.admin&&!UK.f.has(u.id)){y=`<s hidden data-ukf="${esc(u.id)}"></s>`;ukTara(belge)}
  return ph?{k,h:y}:{k:k+" harfli",h:harfYaz(u.n)+y}}
// f: üye → {u: adres ya da null (fotoğrafı yok), t: ne zaman}. b: sorulacaklar. Liste sık yeniden çizilir, aynı üye 30 dakikada bir sorulur.
const UK={f:new Map(),b:new Set(),yol:false,dur:0,goz:new WeakMap(),zm:new WeakMap()},UK_TAZE=30*60e3,UK_PARCA=24;
const ukImg=a=>`<img class="uk-f" src="${esc(a)}" alt="" draggable="false">`;
function ukFoto(id){const x=UK.f.get(id);if(!x)return null;if(Date.now()-x.t>UK_TAZE){ukUnut(id);return null}return x.u}
function ukUnut(id){const x=UK.f.get(id);if(x&&x.u)setTimeout(()=>URL.revokeObjectURL(x.u),5e3);UK.f.delete(id)}
function ukAdres(v){const m=/^data:(image\/(?:jpeg|png|webp));base64,([A-Za-z0-9+/=]+)$/.exec(typeof v==="string"?v:"");if(!m)return null;
  try{const s=atob(m[2]),a=new Uint8Array(s.length);for(let i=0;i<s.length;i++)a[i]=s.charCodeAt(i);return URL.createObjectURL(new Blob([a],{type:m[1]}))}catch(e){return null}}
// liste sayfaya konduktan sonra ekranda görünen satırları izler; hızlı kaydırırken geçilen satırlar sorulmaz
function ukTara(belge){if(!KDB.adminUyeFotolar||UK.zm.get(belge))return;UK.zm.set(belge,setTimeout(()=>{UK.zm.delete(belge);const w=belge.defaultView;if(!w||!w.IntersectionObserver)return;
  const eski=UK.goz.get(belge);if(eski)eski.disconnect();
  const g=new w.IntersectionObserver(l=>l.forEach(e=>{const k=e.target;clearTimeout(k._ukz);if(e.isIntersecting)k._ukz=setTimeout(()=>{const s=k.isConnected&&k.querySelector("[data-ukf]");if(s&&!UK.f.has(s.dataset.ukf)){UK.b.add(s.dataset.ukf);ukSor()}},250)}));
  UK.goz.set(belge,g);belge.querySelectorAll("[data-ukf]").forEach(s=>g.observe(s.parentElement))},0))}
function ukSor(){if(UK.yol||!UK.b.size||!R.admin||Date.now()<UK.dur)return;UK.yol=true;
  setTimeout(()=>{const l=[...UK.b].slice(0,UK_PARCA);l.forEach(x=>UK.b.delete(x));
    Promise.resolve().then(()=>KDB.adminUyeFotolar(l)).then(f=>{if(!f||typeof f!=="object"||Array.isArray(f))throw new Error("bos");l.forEach(id=>UK.f.set(id,{u:ukAdres(f[id]),t:Date.now()}));ukKoy(l)})
      .catch(e=>{console.warn("uyeFotolar",e&&(e.code||e.message));UK.dur=Date.now()+30e3;UK.b.clear();setTimeout(()=>{const f=$("#admYeni");ukTara(document);if(f&&f.contentDocument)ukTara(f.contentDocument)},31e3)}).then(()=>{UK.yol=false;ukSor()})},60)}
// gelen fotoğraf satırdaki kutuya konur, liste baştan çizilmez
function ukKoy(l){const f=$("#admYeni"),s=new Set(l);[document,f&&f.contentDocument].forEach(b=>b&&b.querySelectorAll("[data-ukf]").forEach(x=>{if(!s.has(x.dataset.ukf))return;const k=x.parentElement,a=ukFoto(x.dataset.ukf);x.remove();
  if(a){k.classList.remove("harfli");const h=k.querySelector(".harf");if(h)h.remove();k.insertAdjacentHTML("afterbegin",ukImg(a))}}))}
// [attığı, gelen, konuştuğu kişi]. Sayılar gelene kadar R.msjSay boş kalır, ekranda "…" yazar.
const msjSay=id=>(R.msjSay||{})[id]||[0,0,0];
const udN=n=>Number(n||0).toLocaleString("tr-TR");
function msjYukle(bitti){
  if(R.msjYuk||!KDB.adminMesajSayilari||(R.msjAt&&Date.now()-R.msjAt<10*60e3))return;
  R.msjYuk=true;R.msjAt=Date.now();
  KDB.adminMesajSayilari().then(d=>{R.msjSay=d||{};R.msjHata=false}).catch(()=>{R.msjHata=!R.msjSay;R.msjAt=Date.now()-9*60e3}).then(()=>{R.msjYuk=false;bitti()})}
/* Kimin telefon bildirimi açık (26 Aralık 2026): üç panel de buradan okur.
   Eskiden cevap gelmeyince liste boş sayılıyor, herkes "Bildirim kapalı" görünüyor ve panel kapanana kadar öyle kalıyordu. Panel açıkken
   üye olanlar da hep "kapalı" çıkıyordu. Artık cevap gelmezse yeniden sorulur, bilinmeyen kişi "kapalı" sayılmaz.
   bdVar: true açık, false kapalı, null bilinmiyor. */
const bdVar=id=>R.bdDurum&&R.bdDurum[id]?!!R.bdDurum[id].acik:null;
const bdYazi=id=>{const v=bdVar(id);return v===null?(R.bdHata?"Alınamadı, yeniden deneniyor":"Yükleniyor…"):v?"Açık ("+(R.bdDurum[id].cihaz||[]).join(", ")+")":"Kapalı"};
const BD_BEKLE=new Map(),BD_TAZE=10*60e3,BD_ARA=2500,BD_TEKRAR=30e3;
function bdYukle(bitti,kim,yeniUye){
  if(!KDB.adminBildirimDurum)return;
  const yas=Date.now()-(R.bdAt||0);
  if(R.bdDurum&&!R.bdYuk&&yas<(yeniUye?15e3:BD_TAZE))return;
  if(bitti)BD_BEKLE.set(kim||"panel",bitti);
  if(R.bdYuk||Date.now()<(R.bdTekrar||0))return;
  R.bdYuk=true;
  const sor=n=>Promise.resolve().then(()=>KDB.adminBildirimDurum()).then(d=>{if(!d||!Object.keys(d).length)throw new Error("bos");return d})
    .catch(e=>{if(n<=0)throw e;return new Promise(r=>setTimeout(r,BD_ARA)).then(()=>sor(n-1))});
  sor(2).then(d=>{R.bdDurum=d;R.bdAt=Date.now();R.bdHata=false},e=>{console.warn("bildirimDurum",e&&(e.code||e.message));R.bdHata=!R.bdDurum;R.bdTekrar=Date.now()+BD_TEKRAR;
      setTimeout(()=>{if($("#adm.open")||$("#admYeni"))bdYukle(bitti,kim)},BD_TEKRAR+500)})
    .then(()=>{R.bdYuk=false;const l=[...BD_BEKLE.values()];BD_BEKLE.clear();l.forEach(f=>{try{f()}catch(e){console.warn(e)}})})}
/* Üyenin yayındaki itiraf sayısı (28 Aralık 2026): iki panel de buradan okur. Sunucu sayar.
   Eskiden takma adla yazılanlar R.posts'tan sayılıyordu; orada sadece akışın son 150 itirafı var, daha eskisi olan üye "0 itiraf" görünüyordu.
   itSay: {n: hepsi, an: anonim olanı}. Sayı gelene kadar n null: "0" yazılmaz, ekranda "…" (alınamadıysa "?") durur. */
const itSay=id=>{const s=R.itSay;if(!s)return{n:null,an:0,hata:!!R.itHata};const an=s.anon[id]||0;
  return{n:Math.max(s.adli[id]||0,(R.posts||[]).filter(p=>p.uid===id).length)+an,an}};// sayımdan sonra yazılan itiraf akıştan eklenir
const itYaz=id=>{const s=itSay(id);return s.n===null?(s.hata?"?":"…"):udN(s.n)};
const IT_BEKLE=new Map();
function itYukle(bitti,kim){
  if(!KDB.adminItirafSayilari||(!R.itYuk&&R.itAt&&Date.now()-R.itAt<10*60e3))return;
  IT_BEKLE.set(kim||"eski",bitti);if(R.itYuk)return;// sayım sürerken başka ekran da sorduysa o da haber alır
  R.itYuk=true;R.itAt=Date.now();
  Promise.resolve().then(()=>KDB.adminItirafSayilari()).then(d=>{if(!d||!d.adli||!d.anon)throw new Error("bos");R.itSay=d;R.itHata=false}).catch(e=>{console.warn("itirafSay",e&&(e.code||e.message));R.itHata=!R.itSay;R.itAt=Date.now()-9*60e3}).then(()=>{R.itYuk=false;const l=[...IT_BEKLE.values()];IT_BEKLE.clear();l.forEach(f=>{try{f()}catch(e){console.warn(e)}})})}
function msjSatir(id,sira){if(!R.msjSay)return "";const [a,,k]=msjSay(id);
  return `<small class="ud-sat">${sira==="mesaj"?`<b>${udN(a)} mesaj</b>`:`${udN(a)} mesaj`} · ${sira==="kisi"?`<b>${udN(k)} kişi</b>`:`${udN(k)} kişi`}</small>`}
function uyeDenetHTML(id,ben){const s=msjSay(id),y=x=>R.msjSay?udN(x):R.msjHata?"—":"…";
  return `<div class="ud-ks">${[["Attığı mesaj",s[0]],["Gelen mesaj",s[1]],["Konuştuğu kişi",s[2]]].map(([a,n])=>`<div><b>${y(n)}</b><small>${a}</small></div>`).join("")}</div>${ben?"":`<div class="ud-iki"><button type="button" class="ud-ana" data-udf="${esc(id)}">${UD_IC.foto}Fotoğrafını gör</button><button type="button" data-udp="${esc(id)}">${UD_IC.profil}Profilini gör</button></div>`}`}
// Üyenin profili, üyelerin gördüğü haliyle panelin üstünde açılır. Üyeye "profiline baktı" izi bırakmaz, kapatınca panel yerinde durur.
function uyeProfilAc(id){
  if(!U[id]){const u=(R.usersRaw||[]).find(x=>x.id===id);if(u)putUser(id,u)}
  ZIY_SON[id]=new Date().toDateString();
  showProfile(id);const k=$("#sheet .kpr");if(k)k.classList.add("ud-bak")}
// Gerçek fotoğraf ve kapak. Dosya sunucudan gelir, cihazda saklanmaz; açan yönetici denetim kaydına yazılır.
function uyeFotoAc(id){
  const ad=admName(id),w=document.createElement("div");w.className="ym-ort ud-ort";
  w.innerHTML=`<div class="ym-pen ud-pen" role="dialog" aria-modal="true" aria-labelledby="udB"><div class="ud-bas"><h3 id="udB">${esc(ad)}</h3><button type="button" class="ud-x" data-ympv aria-label="Kapat">${'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>'}</button></div><div id="udG"><div class="ud-bos" aria-busy="true">Fotoğraf yükleniyor…</div></div></div>`;
  document.body.appendChild(w);const g=w.querySelector("#udG");
  const kapa=()=>{w.remove();document.removeEventListener("keydown",tus,true)},tus=e=>{if(e.key==="Escape"&&!$(".kal-ort")){e.stopPropagation();e.preventDefault();kapa()}};document.addEventListener("keydown",tus,true);
  w.onclick=e=>{if(e.target===w)kapa()};w.querySelector("[data-ympv]").onclick=kapa;
  const gorsel=x=>typeof x==="string"&&/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(x)?x:null;
  const yukle=()=>KDB.adminUyeFoto(id).then(d=>{const av=gorsel(d&&d.av),bn=gorsel(d&&d.banner);
    if(!av&&!bn){g.innerHTML=`<div class="ud-bos"><b>Gerçek fotoğraf yüklememiş</b>Üyeler onu hazır görseliyle görüyor.</div>`;return}
    g.innerHTML=`${av?`<img class="ud-av" src="${av}" alt="${esc(ad)}, profil fotoğrafı">`:`<div class="ud-bos kisa">Profil fotoğrafı yok, sadece kapak yüklemiş.</div>`}${bn?`<small class="ud-et">Kapak</small><img class="ud-kp" src="${bn}" alt="${esc(ad)}, kapak">`:""}<p class="ud-not">Bu fotoğrafı üyeler sadece perdeyi birlikte açınca görür. Baktığın denetim kaydına yazılır, üyeye haber gitmez.</p><button type="button" class="ud-sil" id="udSil">Fotoğrafı kaldır</button>`;
    const s=g.querySelector("#udSil");s.onclick=()=>kaldirSor({tur:"foto"}).then(x=>{if(!x)return;s.disabled=true;return KDB.icerikKaldir({tur:"foto",uid:id},x).then(r=>{ukUnut(id);kapa();ypHaber();toast(r&&r.yok?"Silinecek fotoğraf yok":"Fotoğraf kaldırıldı, üyeye haber gitti")})}).catch(e=>{s.disabled=false;toast("Kaldırılamadı. "+hataNeden(e))})})
   .catch(e=>{g.innerHTML=`<div class="ud-bos"><b>Fotoğraf açılamadı</b>${esc(hataNeden(e))}<button type="button" class="ud-sil ud-tek" id="udTek">Tekrar dene</button></div>`;g.querySelector("#udTek").onclick=()=>{g.innerHTML='<div class="ud-bos" aria-busy="true">Fotoğraf yükleniyor…</div>';yukle()}});
  yukle()}

// Üyenin kendi seçtiği şehir (a2b-sehir.js); gizlediyse yanında yazar
const sehirYazi=p=>{const s=p&&p.sehir,il=sehirTemiz(s&&s.il);return il?il+(s.gor?"":" (üyelere gizli)"):"Seçmemiş"};
/* ---------- Üyenin nereden girdiği ---------- */
const CIHAZ_YAZI={android_uyg:"Android uygulaması",ios_uyg:"iPhone uygulaması",android_ana:"Android, ana ekrana eklenmiş",ios_ana:"iPhone, ana ekrana eklenmiş",android_sosyal:"Android, Instagram gibi bir uygulamanın içi",ios_sosyal:"iPhone, Instagram gibi bir uygulamanın içi",android:"Android tarayıcı",ios:"iPhone tarayıcı",bilgisayar:"Bilgisayar"};
function cihazYazi(id){const d=(R.bdDurum||{})[id];if(!d)return R.bdHata?"Alınamadı, yeniden deneniyor":"Yükleniyor…";const g=d&&d.giris;
  return g&&g.length?g.map(([k])=>CIHAZ_YAZI[k]||k).join(" · "):"Henüz bilinmiyor, bir sonraki girişinde yazılacak"}
/* ---------- Sitede gezerken üyenin yönetim kartı (22 Aralık 2026) ----------
   Yönetici ya da moderatör Akış'ta, yorumda, sohbette birinin profilini açınca altta "Yönetim" butonu görür. Kart sitenin içinde açılır,
   banladıktan sonra kaldığı yerde kalır. Ad, e-posta ve cihaz sadece yöneticiye görünür. */
function yonetimKart(id){
  gizliDinle();
  if(!(R.admin||R.isMod)||!id)return;
  const u0=()=>(R.usersRaw||[]).find(x=>x.id===id)||{},ekip=()=>(R.owners||[]).includes(id)||(R.mods||[]).includes(id)||(R.moderators||[]).includes(id);
  let pv;const ac=()=>$("#yonKart")&&$("#scrim").classList.contains("open");
  const ciz=ilk=>{if(!ilk&&!ac())return;const u=u0(),ban=R.bans&&R.bans.has(id),ms=v=>v&&v.toMillis?v.toMillis():+v||0,son=ms(u.lastSeen),
    sk=(R.reports||[]).filter(r=>r.target===id),bk=sk.filter(r=>!skKapali(r)).length,
    gz=f=>pv===undefined?"Yükleniyor…":pv?f(pv)||"—":"Okunamadı";
    const sat=[["Üye olduğu tarih",ms(u.createdAt)?fmtDate(ms(u.createdAt)):"—"],["Siteye son girişi",son?(Date.now()-son<3e5?"Şu an sitede":fmtDate(son))+(u.gz?" (üyelere gizli)":""):"—"],
      ...(R.admin?[["Nereden giriyor",cihazYazi(id)],["Ad soyad",gz(p=>`${p.ad||""} ${p.soyad||""}`.trim())],["E-posta",gz(p=>p.email)],["Yaşadığı şehir",gz(sehirYazi)]]:[]),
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
    panel:()=>panel(y=>{if(y)ypGomAc("uye",{uye:id});else{ADM.f="hepsi";ADM.q=u0().n||"";ADM.open=id;
      // kartta okunan ad ve e-posta panele taşınır; kart okuyamadıysa yeniden istenir (yoksa panel "Yükleniyor…"da kalıyordu)
      if(pv)ADM.priv[id]=pv;else if(R.admin&&!ADM.priv[id]){delete ADM.priv[id];KDB.adminPrivate(id).then(p=>{ADM.priv[id]=p||null}).catch(()=>{ADM.priv[id]=null}).then(()=>{if(ADM.open===id&&$("#adm.open"))openAdminRemote()})}
      openAdminRemote()}}),
    profil:()=>{if($("#adm.open")&&!$("#admYeni"))closeAdmin();showProfile(id)}};
  ciz(true);track("yonetim_kart");
  if(R.admin){KDB.adminPrivate(id).then(p=>{pv=p||null}).catch(()=>{pv=null}).then(()=>ciz());
    bdYukle(()=>ciz(),"kart")}
}
