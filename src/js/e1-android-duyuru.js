/* ============ ANDROID UYGULAMASI DUYURUSU (19 Aralık 2026) ============
   Kulis Android uygulaması Google Play'de. d3-play-yonlendir.js'teki tam ekran ve ince bandın yanında:
   1. Android'den web'e giren ÜYEYE bir kez "Kulis artık Google Play'de" penceresi (cihaz başına bir kez,
      günlük pencere hakkı varsa, ekranda başka pencere yokken). iPhone, bilgisayar ve uygulamanın içi görmez.
   2. Kurucu görevi: Android web'de "Ana ekrana ekle" yerine "Kulis'i telefonuna indir". Uygulama açılınca görev
      zaten tamamlanıyor (57-kurucu-gorev.js, IN_APP).
   3. Uygulamanın içinde ilk açılışta bir kez "Uygulamaya hoş geldin" + bildirim izni (55-bildirim-iste ile çakışmaz).
   4. Yöneticinin "Android'liler" duyurusu (go.play): bildirime dokununca 1. penceredeki indirme ekranı açılır.
   5. Akıştaki hikâyelerde sadece Android web'dekilere "Google Play'de" hikâyesi.
   Sayaçlar (huni): playTanit (pencereyi gördü), playTik (indir'e bastı, d3 ile ortak). */
const PLAY_TANIT="kulis_play_tanit",UYG_HG="kulis_uyg_hosgeldin";
const playWebAndroid=()=>{try{return playAndroid()&&!playUygulamada()}catch(e){return false}};
const ekranBos=()=>{try{const onb=$("#onb");return !(onb&&!onb.hidden)&&!$("#scrim").classList.contains("open")&&!document.querySelector(".uyg-ac,#ckb,#msfDuvar,#adm.open,#ynk")&&!(typeof openIdx!=="undefined"&&openIdx>=0)}catch(e){return false}};

// 1) Android web'deki üyeye tanıtım penceresi
function playTanitPenceresi(yer){
  try{localStorage.setItem(PLAY_TANIT,String(Date.now()));localStorage.setItem(PLAY_BANT,String(Date.now()))}catch(e){}
  document.querySelectorAll(".ply-bant").forEach(b=>b.remove());
  playSay("playTanit");
  openSheet(`<div class="bs-p ad-p">
    <img class="ad-ik" src="icons/icon-192.png" width="76" height="76" alt="">
    <span class="ad-etk">Yeni · Android</span>
    <h2>Kulis artık Google Play'de</h2>
    <p class="muted">Aynı hesap, aynı sohbetler. Uygulamada mesaj bildirimleri anında gelir, Kulis tek dokunuşla açılır.</p>
    <ul class="bs-l"><li>Hesabın ve sohbetlerin olduğu gibi gelir</li><li>Bildirimler telefon kilitliyken bile gelir</li><li>Ücretsiz, 30 saniyede kurulur</li></ul>
    <div class="bs-b"><a class="btn wide ad-indir" rel="noopener">Google Play'den indir</a><button class="btn line wide" id="adSonra" type="button">Sonra</button></div></div>`);
  const a=$(".ad-indir");a.setAttribute("href",playLink(yer||"tanitim"));a.addEventListener("click",()=>{playTiklandi(yer||"tanitim");setTimeout(closeSheet,400)});
  $("#adSonra").onclick=()=>closeSheet();
}
function playTanitUygun(){
  if(!REMOTE||!state.me||!R.uid||!playWebAndroid())return false;
  try{if(localStorage.getItem(PLAY_TANIT))return false;if(sessionStorage.getItem(PLAY_SS))return false}catch(e){return false}
  if(/^\/beta/.test(location.pathname)&&!/[?&]play_dene=1/.test(location.search))return false;
  if(!popupHakki())return false;
  return ekranBos();
}

// 2) Kurucu görevi: Android web'de uygulamayı indirmek
try{if(playWebAndroid()&&typeof GOREV_LISTE!=="undefined"){
  const g=GOREV_LISTE.find(x=>x.k==="anaEkran");
  if(g){g.t="Kulis'i telefonuna indir";g.d="Google Play'den Kulis uygulamasını indir ve hesabınla bir kez gir. Görev kendiliğinden tamamlanır.";g.b="Google Play'den indir"}
  const eski=gorevYap;
  gorevYap=function(k,btn){
    if(k==="anaEkran"&&playWebAndroid()){track("gorev_anaEkran");playTiklandi("gorev");location.href=playLink("gorev");return}
    return eski(k,btn);
  };
}}catch(e){}

// 3) Uygulamanın içinde ilk açılış: hoş geldin + bildirim izni
async function uygHosgeldin(){
  // izin zaten varsa sormadan kaydedilir; telefon artık sormuyorsa buton boşa çıkmaz (26 Aralık 2026)
  const izin=await bldIzin();if(izin==="acik")await bildirimSessizKaydet();
  if(!ekranBos()||$(".cf-scrim"))return false;
  LSset(UYG_HG,Date.now());
  popupKullan();track("uyg_hosgeldin");
  const acik=!!LS("kulis_push_on",false)&&izin!=="kapali",sor=!acik&&izin==="sor"&&!bldElleKapali();
  if(sor){bldErtele();bldSay("bldGor")}
  openSheet(`<div class="bs-p ad-p">
    <img class="ad-ik" src="icons/icon-192.png" width="76" height="76" alt="">
    <h2>Uygulamaya hoş geldin</h2>
    <p class="muted">${acik?"Hesabın, itirafların ve sohbetlerin burada. Bildirimlerin de açık, kimse seni beklemeyecek.":"Hesabın, itirafların ve sohbetlerin burada. "+(sor?"Biri sana yazınca haberin olsun diye telefonun şimdi izin soracak. <b>İzin ver</b>'e dokunman yeterli.":"")}</p>
    <div class="ad-kutu"><b>Kurucu görevi tamam</b><span>"Kulis'i telefonuna indir" görevin bitti.</span></div>
    <div class="bs-b">${sor?`<button class="btn wide" id="adBild" type="button">Devam et</button>`:`<button class="btn wide" id="adBasla" type="button">Başla</button>`}</div></div>`);
  const b=$("#adBild");if(b)b.onclick=async()=>{closeSheet();await turnPushOn(null);track("uyg_hosgeldin_bildirim")};
  const s=$("#adSonra");if(s)s.onclick=()=>closeSheet();
  const g=$("#adBasla");if(g)g.onclick=()=>closeSheet();
  return true;
}

// 4) "Android'liler" duyurusu: bildirime dokununca indirme penceresi
try{const eskiGit=bildirimeGit;
  bildirimeGit=function(n){
    const g=(n&&n.go)||{};
    if(g.play){
      if(!n.read){n.read=true;if(REMOTE&&window.KDB&&KDB.markNotifsRead)KDB.markNotifsRead([n.id]).catch(()=>{})}
      if(n.did&&REMOTE&&window.KDB&&KDB.duyuruAcildi&&!n._say){n._say=1;KDB.duyuruAcildi(n.did,"bildirim")}
      closeSheet();
      if(playUygulamada()){toast("Zaten Kulis uygulamasındasın 🎉");return}
      setTimeout(()=>playTanitPenceresi("duyuru"),350);return;
    }
    return eskiGit(n);
  };
}catch(e){}

// 5) Hikâye: sadece Android web'dekiler görür (görsel icons/hikaye/play.jpg)
try{if(playWebAndroid()&&typeof HK_NASIL!=="undefined"&&!HK_NASIL.some(o=>o.id==="play_android")){
  HK_NASIL.unshift({id:"play_android",tur:"foto",url:"icons/hikaye/play.jpg",kapak:"icons/hikaye/play.jpg",metin:"",ad:"Uygulama"});
}}catch(e){}

// Zamanlayıcı: üye girişi oturduktan sonra, ekran boşken
{let bitti=false,bas=Date.now();
  const t=setInterval(()=>{
    if(bitti||Date.now()-bas>10*6e4){clearInterval(t);return}
    if(!REMOTE||!state.me||!R.uid)return;
    if(playUygulamada()){
      if(!(typeof IS_CAP!=="undefined"&&IS_CAP)||LS(UYG_HG,0)){bitti=true;return}
      if(Date.now()-bas<3000||R.pushOk===undefined||R.bldKayit||!ekranBos())return;
      bitti=true;uygHosgeldin().then(ok=>{if(!ok&&!LS(UYG_HG,0))bitti=false}).catch(()=>{});return;
    }
    if(!playWebAndroid()){bitti=true;return}
    if(Date.now()-bas<8000)return;
    if(playTanitUygun()){bitti=true;popupKullan();playTanitPenceresi("tanitim")}
  },2000);
}
// Hikâyedeki "Google Play'de" görseline dokununca Play açılsın (diğer hikâyeler eskisi gibi ileri/geri)
document.addEventListener("click",e=>{try{const im=e.target.closest&&e.target.closest("#hkMed img");
  if(!im||!/icons\/hikaye\/play\.jpg/.test(im.getAttribute("src")||"")||!playWebAndroid())return;
  const r=im.getBoundingClientRect();if(e.clientY<r.top+r.height*0.55)return;// alt yarı: indir alanı
  e.preventDefault();e.stopPropagation();playTiklandi("hikaye");location.href=playLink("hikaye")}catch(x){}},true);
// 6) Android web'de "ana ekrana ekle" yerleri Play'e götürsün: Profilim kartı, Ayarlar satırı, ipucu, eski "ana ekrana ekle" butonları
try{if(playWebAndroid()){
  installApp=function(){playTiklandi("ana_ekran");location.href=playLink("ana_ekran")};
  if(typeof GIP!=="undefined"){const g=GIP.find(x=>x.k==="anaekran");if(g){g.t="📲 Kulis artık Google Play'de";g.d="Uygulamayı indir, hesabınla gir. Bildirimler anında gelir."}}
  const yaz=()=>{
    const a=document.getElementById("pfAna");
    if(a&&!a.dataset.play){a.dataset.play=1;const b=a.querySelector("b"),s=a.querySelector("small");if(b)b.textContent="Kulis'i Google Play'den indir";if(s)s.textContent="Aynı hesapla gir, bildirimler anında gelir"}
    const i=document.getElementById("inst");
    if(i&&!i.dataset.play){i.dataset.play=1;const b=i.querySelector("b"),s=i.querySelector("small"),g=document.getElementById("instGo");if(b)b.textContent="Kulis Google Play'de";if(s)s.textContent="Uygulamayı indir, aynı hesapla gir.";if(g)g.textContent="İndir"}
    const h=document.getElementById("hsAna");
    if(h&&!h.dataset.play){h.dataset.play=1;const b=h.querySelector("b"),s=h.querySelector("small");if(b)b.textContent="Uygulamayı indir";if(s)s.textContent="Kulis Google Play'de, aynı hesapla gir"}
  };
  new MutationObserver(yaz).observe(document.documentElement,{childList:true,subtree:true});
}}catch(e){}
// 7) iPhone (web): "iPhone uygulaması yolda" — ana ekrana ekle yerlerinde ve kurucu görevinde (19 Aralık 2026)
const playIphone=()=>{try{return /iPhone|iPad|iPod/i.test(navigator.userAgent||"")&&!playUygulamada()}catch(e){return false}};
try{if(playIphone()&&!appStoreAcik()){// App Store açılınca bunun yerine e11-app-store.js
  if(typeof GOREV_LISTE!=="undefined"){const g=GOREV_LISTE.find(x=>x.k==="anaEkran");if(g)g.d="iPhone uygulamamız yolda. O zamana kadar Kulis'i ana ekrana ekle, sonra bir kez oradan aç.";}
  if(typeof GIP!=="undefined"){const g=GIP.find(x=>x.k==="anaekran");if(g)g.d="iPhone uygulamamız yolda. O zamana kadar ana ekrana ekle, tek dokunuşla açılsın."}
  const yazI=()=>{
    const a=document.getElementById("pfAna");if(a&&!a.dataset.ios){a.dataset.ios=1;const s=a.querySelector("small");if(s)s.textContent="iPhone uygulaması yolda, o zamana kadar tek dokunuşla buradan aç"}
    const h=document.getElementById("hsAna");if(h&&!h.dataset.ios){h.dataset.ios=1;const s=h.querySelector("small");if(s)s.textContent="iPhone uygulaması yolda, o zamana kadar böyle aç"}
    const i=document.getElementById("inst");if(i&&!i.dataset.ios){i.dataset.ios=1;const s=i.querySelector("small");if(s)s.textContent="iPhone uygulaması yolda, o zamana kadar böyle aç."}
  };
  new MutationObserver(yazI).observe(document.documentElement,{childList:true,subtree:true});
}}catch(e){}
