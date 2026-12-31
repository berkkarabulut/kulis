/* ============ MİSAFİR: üye olmadan göz atma ============ */
// Yeni gelen kişi kayıt ekranı yerine en çok tepki alan 5 itirafı görür (Instagram gibi).
// 5'ten fazlasını göremez; tepki, yorum, mesaj, itiraf yazma, diğer sekmeler gibi her etkileşimde üyelik istenir.
// İtirafları sunucudaki misafirAkis fonksiyonu verir: en fazla 5 tane, yazarın hesap kimliği olmadan.
const MSF_URL="https://europe-west1-kulis-1647d.cloudfunctions.net/misafirAkis";
const MSF={on:false,hazir:false,gozuktu:false,sayildi:{}};
// huni sayacı: sadece "kaç kez" bilgisi gider (kişisel bilgi yok); her olay sayfa başına bir kez sayılır
/* tekil sayım için cihaza özel rastgele kimlik (kim olduğunu söylemez, sadece "aynı kişi mi" ayırır) */
function cihazId(){try{let c=localStorage.getItem("kulis_cid");if(!c||!/^[a-z0-9]{8,32}$/.test(c)){c=(Math.random().toString(36).slice(2)+Date.now().toString(36)).slice(0,20);localStorage.setItem("kulis_cid",c)}return c}catch(e){return ""}}
// Sadece gerçek ziyaretçi sayılır (21 Ara 2026): otomatik testler (localhost, webdriver) canlı sayaçları şişiriyordu
const SAYAC_GERCEK=/^(www\.)?kulistr\.com$/.test(location.hostname)&&!navigator.webdriver;
// Giriş hatasının sebebi (28 Aralık 2026): hata sayacıyla birlikte sadece hatanın kodu ve kısa metni ile site sürümü gider. Üyenin adı, e-postası, yazdığı gitmez; sunucu ayrıca temizler (girisNedeni, functions/index.js).
// Apple'ın uzun hata adı kısaltılır: sunucu 80 harfte kesiyor, sondaki hata numarası kayda girmiyordu (29 Aralık 2026).
function girisNeden(e){try{const c=String(e&&e.code||""),m=String(e&&e.message||(typeof e==="string"?e:"")).replace(/^Firebase:\s*/,"").replace(/com\.apple\.(?:\w+\.)*(?=\w+Error)/,"");return (c&&(!m||m.includes(c))?c:[c,m].filter(Boolean).join(": ")).slice(0,160)}catch(x){return ""}}
function msfSay(olay,neden){if(!SAYAC_GERCEK||MSF.sayildi[olay]||/^\/beta/.test(location.pathname))return;MSF.sayildi[olay]=1;try{fetch(MSF_URL.replace("misafirAkis","misafirOlay"),{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({data:neden?{olay,cid:cihazId(),neden,v:(document.querySelector('meta[name="kulis-ver"]')||{}).content||""}:{olay,cid:cihazId()}}),keepalive:true}).catch(()=>{})}catch(e){}}
function misafirBasla(){
  if(MSF.on||state.me||R.started)return;
  MSF.on=true;MSF.hazir=false;
  remoteLoading(false);$("#onb").hidden=true;
  state.tab="akis";state.cat="hepsi";state.sort="populer";
  document.body.classList.add("misafir");
  render();track("misafir_giris");
  if(IN_WEBVIEW)msfSay("webview");
  // Instagram'dan tarayıcıya geçip gelen kişi: sayaç + kaldığı yerden üyelik ekranı
  try{const q=new URLSearchParams(location.search);if(q.get("tg")==="1"&&!IN_WEBVIEW){msfSay("tgGeldi");q.delete("tg");history.replaceState(null,"",location.pathname+(q.toString()?"?"+q:""));MSF.tgAc=true}}catch(e){}
  // Hız: daha önce gelmiş misafir son gördüğü vitrini beklemeden görür, taze liste arkadan gelince yenilenir
  let onbellek=null;try{const o=JSON.parse(localStorage.getItem("kulis_vitrin")||"null");if(o&&Array.isArray(o.list)&&o.list.length&&Date.now()-o.at<864e5)onbellek=o.list}catch(e){}
  if(onbellek){msfVitrinKur(onbellek);if(MSF.on)render()}
  // maile bakmaya çıkıp dönen kişi: kod ekranı kaldığı yerden açılır
  {const kb=typeof kodBekleyen==="function"&&kodBekleyen();if(kb){setTimeout(()=>{if(state.me||!MSF.on)return;misafirKayit(false);Object.assign(ob,kb,{provider:"eposta",kod:""});drawOnb()},300)}}
  fetch(MSF_URL,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({data:{cid:cihazId(),test:!SAYAC_GERCEK}})})
    .then(r=>r.ok?r.json():Promise.reject(new Error("durum "+r.status)))
    .then(j=>{
      const list=(j&&j.result&&j.result.list)||[];
      if(!list.length)throw new Error("bos");
      try{localStorage.setItem("kulis_vitrin",JSON.stringify({at:Date.now(),list:list.slice(0,5)}))}catch(e){}
      const ayni=onbellek&&JSON.stringify(onbellek.slice(0,5))===JSON.stringify(list.slice(0,5));
      if(ayni||!MSF.on)return;
      msfVitrinKur(list);if(!$("#msfDuvar"))render();
    })
    .catch(()=>{if(!MSF.on||MSF.hazir)return;misafirBitir();startOnb()});
}
function msfVitrinKur(list){
  R.mapped=list.slice(0,5).map(p=>{
    if(!p.anon)putUser(p.k,p.a||{},true);
    return {id:p.id,feat:0,anon:!!p.anon,ag:p.a&&p.a.g||null,u:p.anon?"anon":p.k,uid:p.anon?"anon":p.k,cat:p.cat,q:null,t:p.t,kart:p.kart==null?undefined:p.kart,ts:p.ts,ago:agoOf(p.ts),r:p.r||{bende:0,saril:0,yok:0},cm:[],cmCount:p.cm||0,today:false}});
  MSF.hazir=true;
}
function misafirBitir(){
  if(!MSF.on)return;MSF.on=false;
  document.body.classList.remove("misafir");
  R.mapped=[];
  ["#msfDuvar","#msfGeri"].forEach(s=>{const e=$(s);e&&e.remove()});
  if(MSF.kaydirma){removeEventListener("scroll",MSF.kaydirma);MSF.kaydirma=null}
}
// kayıt / giriş ekranını aç; misafir isterse çarpıyla akışa geri dönebilir
const ANDROID_UYG=()=>{try{const C=window.Capacitor;if(C&&C.getPlatform)return C.getPlatform()==="android";return IS_CAP&&/Android/i.test(navigator.userAgent)}catch(e){return false}};
// 23 Ara 2026: kaydol ve giriş ayrı kapılar (g4-kapi.js).
//   misafirKayit()         → Kaydol ekranı          misafirKayit("giris") → Giriş yap ekranı
//   misafirKayit(true)     → doğrudan Google         misafirKayit("apple") → doğrudan Apple
//   misafirKayit(false)    → doğrudan e-posta kutusu misafirKayit(false,true) → aynısı, giriş için
//   misafirKayit(false,false,true) → başka cihazdan alınan kodla giriş
function misafirKayit(yol,giris,kod){
  const d=$("#msfDuvar");d&&d.remove();
  MSF.gozuktu=true; // kayıt ekranına kendisi geçti: sona kaydırma penceresi artık kendiliğinden açılmasın
  const kapi=yol==="giris"||giris||kod?"giris":"kaydol",ayni=yol===true?"google":yol==="apple"?"apple":null;
  if(kapi==="kaydol")msfSay("kayitAc");
  if(ayni==="google"&&IN_WEBVIEW){tarayiciyaGec("misafir");return}
  // girişi yapılmış ama profili yarım kalan kişi kaldığı adımdan sürer
  const yarim=!!(window.KDB&&KDB.uid&&ob.step>0&&!ayni);
  if(!yarim)Object.assign(ob,{kapi,step:0,provider:kod?"kod":yol===false?"eposta":null,codeSent:false,kod:"",kodRef:null});
  startOnb();$("#onb").scrollTop=0;
  try{track(yol===false?"kayit_eposta_ac":kapi==="giris"?"giris_ac":"kayit_secim_ac",{wv:IN_WEBVIEW?WV_APP:""})}catch(e){}
  kapatIsareti();
  if(ayni){const g=$('#onb [data-prov="'+ayni+'"]');if(g)g.click()}
}
const msfYol=y=>misafirKayit(y==="google"?true:y==="apple"||y==="giris"?y:false);
function kapatIsareti(){if($("#msfGeri"))return;const b=document.createElement("button");b.id="msfGeri";b.className="ib";b.setAttribute("aria-label","Kapat, itiraflara dön");b.innerHTML=IC.close;
  b.onclick=()=>{$("#onb").hidden=true;b.remove();render()};$("#onb").appendChild(b)}
// Instagram tarzı alttan açılan üyelik penceresi
function misafirDuvar(neden){
  // giriş/kayıt ekranı açıksa pencere onun üstüne binmesin (ikisi birden açılınca ekran kilitleniyordu)
  if($("#msfDuvar")||!MSF.on||!$("#onb").hidden)return;
  track("misafir_duvar",{neden:neden||"kaydirma"});msfSay("duvar");
  const baslik={tepki:"Tepki vermek için üye ol",yorum:"Yorumları okumak için üye ol",mesaj:"Mesaj atmak için üye ol",itiraf:"İtiraf etmek için üye ol",sekme:"Devam etmek için üye ol",profil:"Profilleri görmek için üye ol"}[neden]||"Devamını görmek için üye ol";
  const g=document.createElement("div");g.id="msfDuvar";g.setAttribute("role","dialog");g.setAttribute("aria-modal","true");g.setAttribute("aria-labelledby","msfB");
  g.innerHTML=`<div class="msf-kart"><button class="ib msf-x" aria-label="Kapat">${IC.close}</button>
    <div class="msf-tease" aria-hidden="true"><i></i><i></i><i></i><span>🔒 Diğer itiraflar üyelere açık</span></div>
    <h2 id="msfB">${baslik}</h2>
    ${IN_WEBVIEW?`<p>Şifre yok: e-postana <b>6 haneli bir kod</b> gelir, yazarsın, içeridesin. Herkes takma adla yazar, gerçek adın hiçbir yerde görünmez.</p>
    <button class="btn wide" data-msf="kayit">E-postayla 30 saniyede üye ol</button>
    <button class="btn line wide" data-msf="google">${IS_IPHONE?"Safari'de":"Chrome'da"} aç, Google ile gir</button><button class="dice msf-kod" data-msf="giris" style="margin:4px auto 0">Zaten üyeyim</button>`:`<p>Google ile <b>10 saniyede</b> üye ol, hepsini oku, tepki ver, sana uyan kişilerle eşleş. Herkes takma adla yazar, gerçek adın hiçbir yerde görünmez.</p>
    ${IOS_APP()?`<button class="btn line wide" data-msf="apple">${APPLE_SVG}Apple ile devam et</button>`:""}<button class="btn wide" data-msf="google">Google ile devam et</button>
    <button class="btn line wide" data-msf="kayit">E-posta ile devam et</button><button class="dice msf-kod" data-msf="giris" style="margin:4px auto 0">Zaten üyeyim</button>`}
    <small>Adın ve e-postan gizli kalır, kimse görmez.</small></div>`;
  document.body.appendChild(g);
  g.onclick=e=>{const b=e.target.closest("[data-msf]");if(b){msfYol(b.dataset.msf);return}
    if(e.target===g||e.target.closest(".msf-x"))g.remove()};
}
if(REMOTE){
  // misafirken sadece sunucunun verdiği 5 itiraf görünür
  const ap0=allPosts;allPosts=function(){return MSF.on?(R.mapped||[]).slice(0,5):ap0()};
  const ib0=instBanner;instBanner=function(){return MSF.on?"":ib0()};
  const vA0=vAkis;
  vAkis=function(){
    if(MSF.on&&!MSF.hazir){view.innerHTML=`<div class="msf-yuk"><span></span><span></span><span></span></div>`;return}
    vA0();
    if(!MSF.on)return;
    view.insertAdjacentHTML("afterbegin",`<section class="msf-hero" aria-labelledby="msfHeroB">
      <h1 id="msfHeroB">Herkesin bir <em>kulisi</em> var.</h1>
      <p>Kimseye anlatamadığını takma adınla yaz. Seni anlayan biri mutlaka çıkar.</p>
      <button class="btn wide msf-hero-btn" data-msf-hero>Ücretsiz katıl</button>
      <button class="btn line wide msf-uye" data-msf-uye>Zaten üyeyim</button>
      <ul class="msf-guven"><li>Adın görünmez</li><li>Şifre yok</li><li>30 saniye</li></ul>
    </section>
    <div class="msf-ust"><b>Bugün en çok konuşulanlar</b><span>İlk 5 itiraf herkese açık. Kaydır, oku.</span></div>`);
    view.querySelectorAll("[data-msf-hero]").forEach(b=>b.onclick=()=>{try{track("misafir_vitrin_katil",{wv:IN_WEBVIEW?WV_APP:""})}catch(e){}misafirKayit()});
    view.querySelectorAll("[data-msf-uye]").forEach(b=>b.onclick=()=>misafirKayit("giris"));
    if(MSF.tgAc){MSF.tgAc=false;setTimeout(()=>{if(MSF.on&&!state.me)misafirKayit()},700)}
    view.insertAdjacentHTML("beforeend",`<div class="msf-son" id="msfSon"><div class="msf-hayal" aria-hidden="true"><i></i><i></i><i></i></div>
      <div class="msf-son-in"><b>Devamı üyelere açık</b><p>Bütün itirafları görmek, tepki vermek ve yorum yazmak için üye ol. 30 saniye sürer.</p>
      ${IN_WEBVIEW?`<button class="btn wide" data-msf-ac="kayit">E-postayla 30 saniyede üye ol</button><button class="btn line wide" data-msf-ac="google">${IS_IPHONE?"Safari'de":"Chrome'da"} aç, Google ile gir</button><button class="dice msf-kod" data-msf-ac="giris" style="margin:4px auto 0">Zaten üyeyim</button>`:`${IOS_APP()?`<button class="btn line wide" data-msf-ac="apple">${APPLE_SVG}Apple ile devam et</button>`:""}<button class="btn wide" data-msf-ac="google">Google ile devam et</button><button class="btn line wide" data-msf-ac="kayit">E-posta ile devam et</button><button class="dice msf-kod" data-msf-ac="giris" style="margin:4px auto 0">Zaten üyeyim</button>`}</div></div>`);
    view.querySelectorAll("[data-msf-ac]").forEach(b=>b.onclick=()=>msfYol(b.dataset.msfAc));
    // 5. itirafın sonuna kaydırarak gelince üyelik penceresi bir kez kendiliğinden açılır (sayfa açılır açılmaz değil)
    if(!MSF.kaydirma){MSF.kaydirma=()=>{if(!MSF.on||MSF.gozuktu||scrollY<80)return;const s=$("#msfSon");if(!s)return;
      if(s.getBoundingClientRect().top<innerHeight*.6){MSF.gozuktu=true;setTimeout(()=>misafirDuvar("kaydirma"),300)}};
      addEventListener("scroll",MSF.kaydirma,{passive:true})}
  };
  // giriş yapılınca misafir modu biter
  const rea0=remoteEnterApp;remoteEnterApp=function(a,b){misafirBitir();const x=$("#msfGeri");x&&x.remove();return rea0(a,b)};
  // misafirken her etkileşim üyelik ister; okumak, yasal metinler ve çerez tercihi serbest
  document.addEventListener("click",e=>{
    if(!MSF.on||!$("#onb").hidden)return;
    const t=e.target;
    if(t.closest("#msfDuvar,.top-gir,.top-gir-pc,.msf-hero,.as-akis,#ckb,#msfSon,#toast,.toast,#tstBtn,#remLoad,.msf-tg,.wv-yardim"))return;
    if($("#scrim")&&$("#scrim").classList.contains("open")&&t.closest("#scrim"))return; // açık yasal metin vb.
    const el=t.closest("button,a,input,textarea,select,label,[data-open],[data-u],[role=button]");
    if(!el)return;
    if(el.closest("[data-legal]")||el.matches('.nb[data-tab="akis"]'))return;
    e.preventDefault();e.stopImmediatePropagation();
    const n=el.closest("[data-react],[data-alkis]")?"tepki":el.closest("[data-open]")?"yorum":el.closest("[data-dm]")?"mesaj":el.closest("#confessBtn")?"itiraf":el.closest(".nb")?"sekme":el.closest("[data-u],.who")?"profil":"sekme";
    misafirDuvar(n);
  },true);
}
