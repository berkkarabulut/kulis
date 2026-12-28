/* ============ KULİS DESTEK EKİBİ (19 Aralık 2026) ============
   Sağ altta destek balonu (alt menünün hemen üstünde; Kulis FM çipi ya da Google Play bandı varsa onların üstüne çıkar).
   Dokununca alttan "Kulis Destek Ekibi" penceresi açılır (parmakla aşağı çekince ya da X ile kapanır):
   - Ana sayfa: Bize mesaj gönder, Yardım ara, Sık sorulanlar, info@kulistr.com
   - Sık sorulan bir soruya dokununca cevap ayrı ekranda açılır (geri ile listeye döner); sohbet geçmişine yazılmaz.
   - Sohbet: önce Kulis Asistanı cevaplar (sunucu: destekSor). Hazır cevap ya da yapay zekâ; "otomatik yanıt" diye açıkça yazar.
     "Beni oraya götür" yalnızca DESTEK_GIT'teki ekranları açar. Bilmediği konuda "Ekibe ilet" önerir; hassas konular doğrudan ekibe gider.
   - Talep: ekibe aktarılan yazışma (ekip/{uid}), durum kartı (Alındı > Ekip inceliyor > Yanıtlandı / Çözüldü). Mesajlar'daki Kulis Ekibi satırı da buraya açılır.
   Balon gizlenebilir: karşılama kartı ×, balonu tamamen kapatmak Ayarlar > Destek'ten (oradan da destek açılır).
   Misafir sık sorulanları görür; asistana yazmak için üye olması gerekir. */
const DS_ESIK=5;// asistan en az 5 cevap verince "Sorunun çözüldü mü?" çıkar; çözülemedi diyen canlı desteğe katılır (sunucu da kontrol eder)
const DS={sunucuN:0,ekran:"ana",makale:null,donus:"ana",gecmis:[],sss:null,cevrimici:null,bekle:false,arama:"",son:0,talepMsgs:[],talepDinle:false,giden:[],taslak:""};
const DS_IC={kulaklik:'<path d="M4 13v-1a8 8 0 0 1 16 0v1"/><rect x="3" y="13" width="4" height="6" rx="1.6"/><rect x="17" y="13" width="4" height="6" rx="1.6"/><path d="M19 19c0 1.7-2 2.5-5 2.5"/>',
  gonder:'<path d="M22 2 11 13"/><path d="M22 2 15 22l-4-9-9-4 20-7z"/>',ara:'<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',zarf:'<rect x="3" y="5" width="18" height="14" rx="3"/><path d="m4 7 8 6 8-6"/>',
  ev:'<path d="M3 11 12 4l9 7"/><path d="M5 10v10h14V10"/>',balon:'<path d="M21 12a8 8 0 0 1-11.6 7.1L4 20.5l1.4-4.6A8 8 0 1 1 21 12z"/>',soru:'<circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .9-1 1.6v.3"/><path d="M12 17h.01"/>',
  geri:'<path d="m15 18-6-6 6-6"/>',ok:'<path d="M5 12h14"/><path d="m13 6 6 6-6 6"/>',yukari:'<path d="M12 19V5"/><path d="m5 12 7-7 7 7"/>',tik:'<path d="M20 6 9 17l-5-5"/>',sag:'<path d="m9 6 6 6-6 6"/>',
  gorsel:'<rect x="3" y="4" width="18" height="16" rx="3"/><circle cx="9" cy="10" r="1.6"/><path d="m4 18 5.500-5 3.500 3 3-2.500 4.500 4"/>',kare:'<path d="M4 8V6a2 2 0 0 1 2-2h2M16 4h2a2 2 0 0 1 2 2v2M20 16v2a2 2 0 0 1-2 2h-2M8 20H6a2 2 0 0 1-2-2v-2"/><circle cx="12" cy="12" r="3"/>'};
const dsIc=(k,w=20,ek="")=>`<svg viewBox="0 0 24 24" width="${w}" height="${w}" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"${ek}>${DS_IC[k]}</svg>`;
// Sunucuya ulaşılamazsa bile pencere boş kalmasın: sık sorulanların ilk altısı (functions/destek-bilgi.js ile aynı)
const DESTEK_VITRIN=[
  {id: "giris-kodu", git: "ayarlar", s: "Giriş yapamıyorum, kod gelmiyor", c: "Kulis'te şifre yok, kodla giriyorsun:\n1. Giriş ekranında E-posta ile giriş'i seç, e-postana 6 haneli kod gelir. Gelen kutunda yoksa Spam/Gereksiz klasörüne de bak.\n2. Ya da açık olan cihazında Ayarlar > Başka cihazda giriş kodu'ndan kod al, yeni cihazda Zaten üyeyim'e, sonra Başka telefonumdan aldığım kodla gir'e basıp yaz.\nE-postadaki kod 10 dakika, cihaz kodu 1 dakika geçerlidir."},
  {id: "etkilesim-siniri", git: "itiraf", s: "Neden mesaj atamıyorum ya da tepki veremiyorum?", c: "Kulis'te etkileşim için yayında en az bir itirafın olmalı. İtirafını paylaştıktan sonra tepki verebilir, yorum yazabilir ve mesajlaşabilirsin. İtirafını silersen Mesajlar kapanır, sohbetlerin silinmez, yeni bir itiraf yazınca geri açılır."},
  {id: "perde", git: "mesajlar", s: "Perdeyi aç ne işe yarıyor?", c: "Kulis'te herkes önce hazır avatarını görür, gerçek fotoğrafın perde arkasında durur.\n1. Bir sohbete gir.\n2. Üstteki Perdeyi aç'a dokun, karşı tarafa istek gider.\n3. O da kabul edince ikiniz de birbirinizin gerçek fotoğrafını ve kapağını görürsünüz.\nPerdeyi açmak için ikinizin de gerçek fotoğrafını eklemiş olması gerekir. Ücretsizdir, istediğin an kapatabilirsin."},
  {id: "foto-kaldir", git: "duzenle", s: "Fotoğrafımı nasıl kaldırırım?", c: "Kolay, şöyle yapıyorsun:\n1. Alttaki menüden Profilim'e gir.\n2. Düzenle'ye dokun.\n3. Avatarının ya da gerçek fotoğrafının yanındaki Kaldır'a bas, sonra Kaydet."},
  {id: "takma-ad", git: "duzenle", s: "Takma adımı nasıl değiştiririm?", c: "Takma adını profilinden değiştiriyorsun:\n1. Profilim'e gir.\n2. Düzenle'ye dokun.\n3. Takma adını yaz ve Kaydet'e bas.\nTakma adını 15 gün içinde en fazla 2 kez değiştirebilirsin."},
  {id: "esles", git: "kesfet", s: "Eşleş nasıl çalışıyor?", c: "Eşleş'te itiraf kartlarını kaydırıyorsun:\n1. Alttaki menüden Keşfet'e gir, Eşleş'i aç.\n2. Beğendiğin itirafı sağa, geçmek istediğini sola kaydır.\n3. İkiniz de birbirinizi beğenirseniz eşleşirsiniz ve sohbet açılır.\nKaydırdığın kart 1 hafta boyunca tekrar karşına çıkmaz."}];
// "Beni oraya götür": asistan sadece bu ekranları açabilir
const DESTEK_GIT={
  duzenle:()=>{state.tab="ben";render();setTimeout(()=>{if(typeof showEditProfile==="function")showEditProfile()},250)},
  gorunum:()=>{if(typeof openGorunum==="function")openGorunum()},
  ayarlar:()=>{if(typeof showSettings==="function")showSettings()},
  mesajlar:()=>{state.tab="mesajlar";render()},
  kesfet:()=>{state.tab="kesfet";render()},
  itiraf:()=>{if(typeof showConfess==="function")showConfess()},
  profil:()=>{state.tab="ben";render()},
  astrolog:()=>{if(typeof showAstro==="function")showAstro()},
  anaekran:()=>{if(typeof installApp==="function")installApp()}};
const dsMisafir=()=>document.body.classList.contains("misafir")||!state.me||(REMOTE&&!R.uid);
const dsYerel=(k,v)=>{try{if(v===undefined)return localStorage.getItem(k);localStorage.setItem(k,v)}catch(e){return null}};
const dsBalonKapali=()=>dsYerel("kulis_ds_balon")==="kapali";

/* ---------- sık sorulanlar (sunucudan, 1 gün önbellek) ---------- */
function dsSSSYukle(){
  if(DS.sss)return Promise.resolve(DS.sss);
  try{const c=JSON.parse(dsYerel("kulis_ds_sss3")||"null");if(c&&c.t>Date.now()-864e5&&Array.isArray(c.l)&&c.l.length){DS.sss=c.l;return Promise.resolve(DS.sss)}}catch(e){}
  if(!REMOTE||!KDB.destekBilgi)return Promise.resolve(DS.sss=DESTEK_VITRIN.map(x=>({...x,vitrin:true})));
  return KDB.destekBilgi().then(r=>{DS.sss=(r&&r.l&&r.l.length)?r.l:DESTEK_VITRIN.map(x=>({...x,vitrin:true}));dsYerel("kulis_ds_sss3",JSON.stringify({t:Date.now(),l:DS.sss}));return DS.sss})
    .catch(()=>DS.sss=DESTEK_VITRIN.map(x=>({...x,vitrin:true})));
}
function dsCevrimiciYukle(){
  if(DS.cevrimici!==null&&Date.now()-DS.son<120e3)return Promise.resolve(DS.cevrimici);
  if(!REMOTE||!KDB.destekCevrimici)return Promise.resolve(DS.cevrimici=false);
  return KDB.destekCevrimici().then(v=>{DS.cevrimici=!!v;DS.son=Date.now();return DS.cevrimici}).catch(()=>DS.cevrimici=false);
}
const dsAltYazi=()=>DS.cevrimici?"Genelde birkaç dakika içinde yanıt veriyoruz":"Genelde birkaç saat içinde yanıt veriyoruz";

/* ---------- balon ---------- */
function dsBalonKur(){
  if($("#dsBalon"))return;
  const b=document.createElement("button");b.id="dsBalon";b.type="button";b.className="ds-balon";b.setAttribute("aria-label","Kulis Destek Ekibi'ni aç");
  b.innerHTML=`${dsIc("kulaklik",26)}<span class="ds-nokta" hidden></span>`;b.onclick=()=>{dsKarsilaKapat(true);dsAc("ana")};
  document.body.appendChild(b);
  // (19 Aralık 2026) kaydırırken balon küçülüp yarı saydam olur, altındaki kartı kapatmaz; durunca 0,7 sn sonra geri gelir
  {let t=0;addEventListener("scroll",()=>{b.classList.add("ds-kaydir");clearTimeout(t);t=setTimeout(()=>b.classList.remove("ds-kaydir"),700)},{passive:true,capture:true})}
  setInterval(dsBalonGuncelle,800);dsBalonGuncelle();
  // karşılama kartı: ilk girişte bir kez, balon görünürken
  if(!dsYerel("kulis_ds_karsila"))setTimeout(dsKarsilaGoster,6000);
}
function dsGorunurMu(e){if(!e)return false;const r=e.getBoundingClientRect();return r.width>0&&r.height>0&&getComputedStyle(e).visibility!=="hidden"&&getComputedStyle(e).display!=="none"}
function dsBalonGuncelle(){
  const b=$("#dsBalon");if(!b)return;
  const ac=(s)=>{const e=document.querySelector(s);return !!e&&dsGorunurMu(e)};
  const gizle=dsBalonKapali()||$("#scrim").classList.contains("open")||ac("#chat.open")||ac(".callscr.open")||ac(".onb")||ac("#perdeOv")||ac("#adm.open")||ac("#msfDuvar")||ac("#ckb")
    ||(document.activeElement&&/^(INPUT|TEXTAREA)$/.test(document.activeElement.tagName))||!ac(".nav")
    ||(innerWidth<480&&ac("#view #swYes")); // (21 Aralık 2026) dar ekranda Eşleş'in "Profiline bak" butonunu kapatıyordu
  b.hidden=gizle;const k=$("#dsKarsila");if(k)k.hidden=gizle;
  if(gizle)return;
  // en üstteki alt eleman: menü, FM çipi, Google Play bandı
  let alt=12;const H=innerHeight;
  for(const s of [".nav .nav-in",".nav","#fmChip",".ply-bant"]){const e=document.querySelector(s);if(!dsGorunurMu(e))continue;const r=e.getBoundingClientRect();if(r.top<H&&r.top>H*0.45)alt=Math.max(alt,H-r.top+12)}
  // iPhone uygulamasında alt kenar oynuyor (g2-iphone-kenar.js): balon üstten ölçülür
  if(typeof KULIS_EB!=="undefined"&&KULIS_EB){const y=H-alt;b.style.bottom="auto";b.style.top=(y-58)+"px";if(k){k.style.bottom="auto";k.style.top=(y-70)+"px"}}
  else{b.style.bottom=alt+"px";if(k)k.style.bottom=(alt+70)+"px"}
  // ekipten okunmamış cevap varsa noktada belirt
  const n=b.querySelector(".ds-nokta");if(n)n.hidden=!(R.ekip&&R.ekip.userUnread);
}
function dsKarsilaGoster(){
  if($("#dsKarsila")||dsYerel("kulis_ds_karsila")||dsBalonKapali())return;
  const b=$("#dsBalon");if(!b||b.hidden){setTimeout(dsKarsilaGoster,8000);return}
  const k=document.createElement("div");k.id="dsKarsila";k.className="ds-karsila";k.setAttribute("role","status");
  k.innerHTML=`<button type="button" class="ds-k-x" aria-label="Mesajı kapat">×</button><button type="button" class="ds-k-ic"><span class="ds-k-av"><img src="icons/logo.svg" alt="" width="38" height="38"><i></i></span>
    <span class="ds-k-t"><b>Kulis Destek Ekibi</b><span>Merhaba! Bir sorunun mu var? Yaz, hemen yardımcı olalım.</span></span></button>`;
  document.body.appendChild(k);dsBalonGuncelle();
  k.querySelector(".ds-k-x").onclick=()=>dsKarsilaKapat(true);
  k.querySelector(".ds-k-ic").onclick=()=>{dsKarsilaKapat(true);dsAc("ana")};
  setTimeout(()=>dsKarsilaKapat(true),15000);
}
function dsKarsilaKapat(kalici){const k=$("#dsKarsila");if(k)k.remove();if(kalici)dsYerel("kulis_ds_karsila","1")}

/* ---------- pencere ---------- */
function dsAc(ekran){
  dsKarsilaKapat(true);
  dsGidenOku();
  if(ekran==="talep"&&!(R.ekip&&!dsMisafir()))ekran="ana";
  DS.ekran=ekran||"ana";DS.arama="";DS.makale=null;DS.donus="ana";
  try{DS.gecmis=JSON.parse(sessionStorage.getItem("kulis_ds_gecmis")||"[]")}catch(e){DS.gecmis=[]}
  dsSSSTemizle();
  openSheet(`<div class="ds" id="dsIc"></div>`);
  sheetGuard=()=>{dsTalepBirak();return false};
  dsCiz();
  dsSSSYukle().then(()=>{if(!["sohbet","talep"].includes(DS.ekran)&&$("#dsIc"))dsCiz()});
  dsCevrimiciYukle().then(()=>{if($("#dsIc"))dsCiz(true)});
  try{track("destek_ac",{e:DS.ekran})}catch(e){}
}
// 20 Aralık 2026: sık sorulanlar artık sohbete düşmüyor; eskiden düşmüş olanları (hazır cevap + üstündeki soru) geçmişten temizle
function dsSSSTemizle(){
  const l=DS.gecmis||[],y=[];let d=false;
  for(let i=0;i<l.length;i++){const m=l[i];
    if(m&&m.k==="a"&&m.yerel&&m.tur==="hazir"){d=true;if(y.length&&y[y.length-1].k==="u")y.pop();continue}
    y.push(m)}
  if(d){DS.gecmis=y;dsKaydet()}
}
function dsKaydet(){try{sessionStorage.setItem("kulis_ds_gecmis",JSON.stringify(DS.gecmis.slice(-30)))}catch(e){}}
function dsKapat(){dsTalepBirak();closeSheet()}
function dsTalepBirak(){if(DS.talepDinle){DS.talepDinle=false;try{KDB.stopEkipMsgs()}catch(e){}}}
function dsCiz(sadeceUst){
  const ic=$("#dsIc");if(!ic)return;
  if(sadeceUst){const u=ic.querySelector(".ds-durum");if(u){u.outerHTML=dsDurumHap();return}const a=ic.querySelector(".ds-ust-alt");if(a){a.textContent=dsUstAlt(!!a.dataset.ekip);const n=ic.querySelector(".ds-ust-av i");if(n)n.className=DS.cevrimici?"acik":""}return}
  if(DS.ekran!=="talep")dsTalepBirak();
  if(DS.ekran==="makale"&&!dsMakaleBul(DS.makale))DS.ekran=DS.donus||"ana";
  ic.innerHTML=DS.ekran==="makale"?dsMakaleHTML():DS.ekran==="sohbet"?dsSohbetHTML():DS.ekran==="talep"?dsTalepHTML():DS.ekran==="misafir"?dsMisafirHTML():DS.ekran==="yardim"?dsAnaHTML(true):dsAnaHTML(false);
  dsBagla();
  if(DS.ekran==="sohbet"||DS.ekran==="talep")dsAltaKay();
  if(DS.ekran==="talep")dsTalepBasla();
}
const dsDurumHap=()=>`<span class="ds-durum${DS.cevrimici?" acik":""}"><i></i>${DS.cevrimici?"Kulis Destek Ekibi çevrimiçi":"Mesajınızı bırakın, dönelim"}</span>`;
const dsLogo=(w=42)=>`<img class="ds-logo" src="icons/logo.svg" alt="Kulis" width="${w}" height="${w}">`;
function dsSekmeler(){
  const ek=DS.ekran==="makale"?(DS.donus==="yardim"?"yardim":"ana"):DS.ekran;
  const t=(k,ic,ad)=>`<button type="button" class="ds-sek${ek===k||(k==="talep"&&ek==="sohbet")?" on":""}" data-dsek="${k}">${dsIc(ic,21)}<span>${ad}</span>${k==="talep"&&R.ekip&&R.ekip.userUnread?'<i class="ds-sek-n"></i>':""}</button>`;
  return `<nav class="ds-sekmeler" aria-label="Destek menüsü">${t("ana","ev","Ana sayfa")}${t("talep","balon","Mesajlar")}${t("yardim","soru","Yardım")}</nav>`;
}
function dsSSSListe(hepsi){
  const l=(DS.sss||DESTEK_VITRIN.map(x=>({...x,vitrin:true})));const q=(DS.arama||"").trim().toLocaleLowerCase("tr");
  let g=q?l.filter(x=>(x.s+" "+x.c).toLocaleLowerCase("tr").includes(q)):hepsi?l:l.filter(x=>x.vitrin);
  if(!hepsi&&!q)g=g.slice(0,6);
  if(!g.length)return `<p class="ds-bos">Bununla ilgili hazır bir cevap bulamadım. <button type="button" class="ds-link" id="dsAraSor">Asistana sor</button></p>`;
  return g.slice(0,hepsi||q?200:6).map(x=>`<button type="button" class="ds-sss" data-dsss="${esc(x.id)}"><span>${esc(x.s)}</span>${dsIc("sag",18)}</button>`).join("");
}
// Ana sayfanın üst kartları (Intercom'daki gibi): açık talep varsa en üstte o durur, "Bize mesaj gönder" altına iner.
// Talep çözüldüyse "Bize mesaj gönder" üstte, son 7 gün içinde kapanan talep altında "Son talebin" olarak görünür.
function dsTalepOzet(){const e=R.ekip||{},d=e.durum||(e.staffUnread?"bekl":"cevap");return {d,ad:d==="kapali"?"Çözüldü":d==="cevap"?"Yanıtlandı":"İnceleniyor",son:(e.lastStaff?"Kulis Destek Ekibi: ":"Siz: ")+(e.last||"")}}
function dsUstKartlar(){
  const yaz=`<button type="button" class="ds-kart ds-mesaj" id="dsYaz"><span><b>Bize mesaj gönder</b><small>${dsAltYazi()}</small></span><i class="ds-yuvarlak">${dsIc("gonder",20)}</i></button>`;
  if(dsMisafir()||!R.ekip)return yaz;
  const o=dsTalepOzet(),e=R.ekip,kapAt=e.kapAt&&e.kapAt.toMillis?e.kapAt.toMillis():(typeof e.kapAt==="number"?e.kapAt:0);
  const kart=(baslik,cls)=>`<button type="button" class="ds-kart ds-talep-kart ${cls}" id="dsTalepAc"><span><b>${baslik}</b><small>${esc(o.son)}</small></span><span class="ds-talep-sag"><em class="ds-etiket ${o.d==="kapali"||o.d==="cevap"?"yesil":""}">${o.ad}</em>${e.userUnread?'<i class="ds-yeni">Yeni mesaj</i>':""}</span></button>`;
  if(o.d!=="kapali")return kart("Açık talebiniz","acik")+yaz;
  return yaz+(!kapAt||Date.now()-kapAt<7*864e5?kart("Son talebiniz",""):"");
}
function dsAnaHTML(yardim){
  return `<div class="ds-kaydir">
    <header class="ds-bas">
      <div class="ds-perde" aria-hidden="true"><i></i><i></i></div>
      <div class="ds-bas-ust">${dsLogo()}${dsDurumHap()}</div>
      ${yardim?`<h2 class="ds-baslik kucuk">Yardım</h2><p class="ds-alt">Sık sorulan sorular ve cevapları</p>`:`<h2 class="ds-baslik">Merhaba</h2><p class="ds-alt">Size nasıl yardımcı olabiliriz?</p>`}
    </header>
    <div class="ds-govde">
      ${yardim?"":dsUstKartlar()}
      <div class="ds-kart ds-sss-kart">
        <label class="ds-ara">${dsIc("ara",17)}<input id="dsAra" type="search" placeholder="Yardım ara" aria-label="Yardım ara" maxlength="80" value="${esc(DS.arama)}" autocomplete="off"></label>
        <div class="ds-k-baslik">${DS.arama?"ARAMA SONUÇLARI":yardim?"BÜTÜN KONULAR":"SIK SORULANLAR"}</div>
        <div id="dsSSS">${dsSSSListe(yardim)}</div>
        ${yardim||DS.arama?"":`<button type="button" class="ds-link ds-tumu" data-dsek="yardim">Bütün konular</button>`}
      </div>
      <a class="ds-kart ds-eposta" href="mailto:info@kulistr.com"><i class="ds-kare">${dsIc("zarf",19)}</i><span><small>E-posta ile ulaş</small><b>info@kulistr.com</b></span>${dsIc("sag",18)}</a>
    </div></div>${dsSekmeler()}`;
}
function dsSohbetUst(baslik){
  return `<header class="ds-ust"><button type="button" class="ds-ikon" data-dsek="ana" aria-label="Geri">${dsIc("geri",22)}</button>
    <span class="ds-ust-av">${dsLogo(40)}<i class="${DS.cevrimici?"acik":""}"></i></span>
    <span class="ds-ust-t"><b>${baslik||"Kulis Destek Ekibi"}</b><small class="ds-ust-alt">${dsUstAlt(false)}</small></span></header>`;
}
// asistan cevabı: "1. …" satırları numaralı adımlara dönüşür
function dsCevapHTML(c){
  const sat=String(c||"").split("\n").map(x=>x.trim()).filter(Boolean);let h="",adim=false;
  for(const s of sat){const m=s.match(/^(\d+)[.)]\s+(.*)$/);
    if(m){h+=`<div class="ds-adim"><i>${esc(m[1])}</i><span>${dsKalin(m[2])}</span></div>`;adim=true}
    else h+=`<p>${dsKalin(s)}</p>`}
  return h;
}
// bilinen ekran adlarını kalın yaz (cevap metni sunucudan gelir, önce kaçışlanır)
function dsKalin(t){return esc(t).replace(/(Zaten üyeyim|Başka telefonumdan aldığım kodla gir|Profilim|Düzenle|Kaldır|Kaydet|Ayarlar|Görünüm|Hesap|Hesabımı sil|Hesabımı askıya al|Mesajlar|Mesaj istekleri|Keşfet|Eşleş|Akış|İtiraf et|Anonim paylaş|Perdeyi aç|Bildirimler|Gizlilik ve mesajlar|Aramalar|Kabul et|Reddet|Engelle|Şikâyet et|Başka cihazda giriş kodu|Giriş kodum var|E-posta ile giriş|Ana ekrana ekle|Cevapla|Astrolog|Kulis FM)(?=[^a-zçğıöşüA-ZÇĞİÖŞÜ]|$)/g,"<b>$1</b>")}
const dsCevapSay=()=>Math.max(DS.sunucuN||0,DS.gecmis.filter(m=>m.k==="a"&&!m.yerel&&["hazir","ai","bilmiyor"].includes(m.tur)).length);
function dsMesajHTML(m,i,son){
  if(m.k==="u")return `<div class="ds-m ds-ben">${esc(m.t)}</div>`;
  if(m.k==="sis")return `<div class="ds-ayrac"><span>${esc(m.t)}</span></div>`;
  const git=m.git&&DESTEK_GIT[m.git]?`<button type="button" class="ds-git" data-dsgit="${esc(m.git)}">Beni oraya götür ${dsIc("ok",16)}</button>`:"";
  let alt="";
  if(son&&!m.cevaplandi){
    if(m.ekibeIzin)alt=`<div class="ds-soru"><div><button type="button" class="ds-hap dolu" data-dsaktar="${m.hata?"hata":"1"}">Canlı desteğe bağlan</button></div></div>`;
    else if(["hazir","ai","bilmiyor"].includes(m.tur)&&!m.yerel&&dsCevapSay()>=DS_ESIK)alt=`<div class="ds-soru"><small>Sorunun çözüldü mü?</small><div><button type="button" class="ds-hap yesil" data-dsiyi="1">Evet, çözüldü</button><button type="button" class="ds-hap" data-dsiyi="0">Hayır, çözülemedi</button></div></div>`;
  }
  return `<div class="ds-asistan"><img src="icons/logo.svg" alt="" width="28" height="28"><div class="ds-a-ic"><small><b>Kulis Asistanı</b> · otomatik yanıt</small>
    <div class="ds-m ds-o">${dsCevapHTML(m.t)}${git}</div>${alt}</div></div>`;
}
function dsSohbetHTML(){
  const l=DS.gecmis;const sonA=l.map(x=>x.k).lastIndexOf("a");
  const ilk=`<div class="ds-asistan"><img src="icons/logo.svg" alt="" width="28" height="28"><div class="ds-a-ic"><small><b>Kulis Asistanı</b> · otomatik yanıt</small><div class="ds-m ds-o"><p>Selam! Sorununu yaz, hemen yardımcı olayım. Birkaç mesajda çözemezsek seni canlı desteğe bağlarım.</p><p>Cevapları yapay zekâ hazırlıyor, yanılabilir. Şifre, kart ya da kimlik bilgini yazma.</p></div></div></div>`;
  const hizli=l.length?"":`<div class="ds-hizli">${(DS.sss||DESTEK_VITRIN).filter(x=>x.vitrin!==false).slice(0,4).map(x=>`<button type="button" class="ds-hap mavi" data-dsss="${esc(x.id)}">${esc(x.s)}</button>`).join("")}</div>`;
  return `${dsSohbetUst()}<div class="ds-akis" id="dsAkis">${ilk}${hizli}${l.map((m,i)=>dsMesajHTML(m,i,i===sonA&&i>=l.length-2)).join("")}${DS.bekle?`<div class="ds-asistan"><img src="icons/logo.svg" alt="" width="28" height="28"><div class="ds-yaziyor"><i></i><i></i><i></i></div></div>`:""}</div>
    ${dsYazHTML("Mesajını yaz…","dsSor")}`;
}
const dsYazHTML=(ph,id)=>`<div class="ds-yaz"><div class="ds-yaz-k"><textarea id="${id}" rows="1" maxlength="300" placeholder="${ph}" aria-label="${ph.replace("…","")}"></textarea><button type="button" class="ds-yuvarlak" id="${id}Go" aria-label="Gönder" disabled>${dsIc("yukari",19)}</button></div>
    <small class="ds-not">Giriş kodu, telefon gibi kişisel bilgilerini buraya yazma.</small></div>`;

/* ---------- sık sorulan cevap ekranı (sohbete düşmez, sadece okunur) ---------- */
const dsMakaleBul=id=>id?((DS.sss||[]).find(y=>y.id===id)||DESTEK_VITRIN.find(y=>y.id===id)||null):null;
function dsMakaleHTML(){
  const x=dsMakaleBul(DS.makale);
  const git=x.git&&DESTEK_GIT[x.git]?`<button type="button" class="ds-git" data-dsgit="${esc(x.git)}">Beni oraya götür ${dsIc("ok",16)}</button>`:"";
  const l=(DS.sss||DESTEK_VITRIN.map(y=>({...y,vitrin:true})));
  const diger=l.filter(y=>y.id!==x.id&&y.vitrin!==false).slice(0,3);
  return `<header class="ds-ust"><button type="button" class="ds-ikon" id="dsMakaleGeri" aria-label="Geri">${dsIc("geri",22)}</button>
    <span class="ds-ust-t"><b>Yardım</b><small>Sık sorulan soru</small></span></header>
    <div class="ds-kaydir ds-makale" id="dsAkis">
      <h3 class="ds-mk-baslik">${esc(x.s)}</h3>
      <div class="ds-mk-ic">${dsCevapHTML(x.c)}</div>
      ${git}
      <div class="ds-kart ds-mk-yardim"><span><b>Sorunun çözülmedi mi?</b><small>Asistanımıza yaz, gerekirse seni ekibe bağlar.</small></span><button type="button" class="ds-yuvarlak" id="dsMakaleYaz" aria-label="Bize mesaj gönder">${dsIc("gonder",20)}</button></div>
      ${diger.length?`<div class="ds-k-baslik">DİĞER SORULAR</div><div class="ds-mk-diger">${diger.map(y=>`<button type="button" class="ds-sss" data-dsss="${esc(y.id)}"><span>${esc(y.s)}</span>${dsIc("sag",18)}</button>`).join("")}</div>`:""}
    </div>${dsSekmeler()}`;
}

/* ---------- talep (ekiple yazışma) ----------
   28 Aralık 2026'da yenilendi: üye kiminle yazıştığını görür (mesajdaki "ad", panelden seçilen destek adı), başka biri devralınca araya satır düşer.
   Asistanla konuşması silinmez, yazışmanın başında durur (ekip/{uid}.ozet). Gitmeyen mesaj kaybolmaz: DS.giden, cihazda da saklanır.
   Ekran görüntüsü: h16-destek-gorsel.js. */
const DS_RENK=[["#FF8A65","#2A0F05"],["#7CC4FF","#06213A"],["#8FD6B4","#06281A"],["#D9B8F5","#2C1540"],["#F2C879","#33230A"]];
const dsRenk=ad=>{let h=0;for(const c of String(ad))h=(h*31+c.charCodeAt(0))>>>0;return DS_RENK[h%DS_RENK.length]};
const dsKapali=()=>((R.ekip||{}).durum||"")==="kapali";
const dsTalepAcik=()=>DS.ekran==="talep"&&!!$("#dsIc")&&$("#scrim").classList.contains("open")&&document.visibilityState==="visible";
// yazışmadaki son ekip adı (üst başlıkta görünür)
function dsSonAd(){for(let i=(DS.talepMsgs||[]).length-1;i>=0;i--){const m=DS.talepMsgs[i];if(m.staff)return m.ad||""}return ""}
const dsBildirimli=()=>typeof bldKayitli==="function"&&bldKayitli();
function dsTalepUst(){
  const ad=R.ekip&&!dsMisafir()?dsSonAd():"";if(!ad)return dsSohbetUst();const [z,y]=dsRenk(ad);
  return `<header class="ds-ust"><button type="button" class="ds-ikon" data-dsek="ana" aria-label="Geri">${dsIc("geri",22)}</button>
    <span class="ds-ust-av"><span class="ds-kisi" style="background:${z};color:${y}">${esc(ad.charAt(0).toLocaleUpperCase("tr"))}</span><i class="${DS.cevrimici?"acik":""}"></i></span>
    <span class="ds-ust-t"><b>${esc(ad)}</b><small class="ds-ust-alt" data-ekip="1">${dsUstAlt(true)}</small></span></header>`;
}
const dsUstAlt=ekip=>ekip?(DS.cevrimici?"Kulis Destek Ekibi, çevrimiçi":"Kulis Destek Ekibi"):DS.cevrimici?"Çevrimiçi, birkaç dakikada yanıt verir":"Genelde birkaç saatte yanıt verir";
const dsSaat=t=>new Date(t).toLocaleTimeString("tr-TR",{hour:"2-digit",minute:"2-digit"});
// fotoğrafın eni boyu dosya adında: yüklenirken yazışma kaymasın
function dsGorHTML(u){const b=/_(\d{2,5})x(\d{2,5})\./.exec(u)||[0,9,16];return `<button type="button" class="ds-gor" data-dsfoto="${esc(u)}" aria-label="Ekran görüntüsünü büyüt"><img src="${esc(u)}" alt="Gönderdiğiniz ekran görüntüsü" style="aspect-ratio:${+b[1]}/${+b[2]}"></button>`}
function dsBenHTML(m,g){
  const hata=g&&g.durum==="hata",gor=m.img||(g&&g.src);
  const alt=!g?"":hata?`<div class="ds-hata"><span>${esc(g.neden||"Mesajınız gitmedi.")}</span><button type="button" class="ds-hap" data-dstekrar="${esc(g.id)}">Şimdi tekrar dene</button><button type="button" class="ds-link" data-dsvazgec="${esc(g.id)}">Sil</button></div>`
    :g.durum==="bekliyor"?`<div class="ds-hata sakin"><span>İnternet yok gibi görünüyor. Bağlantı gelince mesajınız kendiliğinden gidecek.</span></div>`:"";
  return `<div class="ds-m ds-ben${gor?" gorsel":""}${hata?" gitmedi":""}">${gor?dsGorHTML(gor):esc(m.t).replace(/\n/g,"<br>")}<time>${g?(hata?"Gitmedi":"Gönderiliyor"):dsSaat(m.ts)}</time></div>${alt}`;
}
// asistanla konuşma: ekibe geçerken yazılan son mesaj zaten yazışmada durduğu için özetten bir kez düşülür
function dsOzetHTML(son){
  const l=((R.ekip||{}).ozet||[]).slice();for(let i=l.length-1;i>=0;i--)if(l[i].k==="u"){if(l[i].t===String(son||"").slice(0,500))l.splice(i,1);break}
  if(!l.length)return "";
  return `<details class="ds-ozet"${DS.ozetKapali?"":" open"}><summary><span><b>Asistanla yazışmanız</b><small>Ekibimiz de görüyor</small></span>${dsIc("sag",18)}</summary><div>${l.map(m=>m.k==="u"?`<div class="ds-m ds-ben">${esc(m.t)}</div>`:`<div class="ds-a-ic"><small><b>Kulis Asistanı</b></small><div class="ds-m ds-o">${dsCevapHTML(m.t)}</div></div>`).join("")}</div></details>`;
}
function dsTalepMesajlar(){
  const l=DS.talepMsgs||[],bek=DS.giden.filter(g=>!l.some(m=>m.id===g.id));
  if(!l.length&&!bek.length)return `<p class="ds-bos">${DS.talepYuklendi?"Henüz mesaj yok.":"Yükleniyor…"}</p>`;
  let son="",kim=null;const sa=l.map(m=>!!m.aktar).lastIndexOf(true);
  return l.map((m,i)=>{const g=new Date(m.ts).toLocaleDateString("tr-TR",{day:"numeric",month:"long"});let on=g!==son?`<div class="ds-tarih">${g}</div>`:"";son=g;
    if(!m.staff)return on+(i===sa?dsOzetHTML(m.t):"")+dsBenHTML(m,DS.giden.find(x=>x.id===m.id));
    const ad=m.ad||"";if(ad&&ad!==kim)on+=`<div class="ds-katildi"><b>${esc(ad)}</b> görüşmeye katıldı</div>`;if(ad)kim=ad;
    return `${on}<div class="ds-asistan ekip"><div class="ds-a-ic"><small><b>${esc(ad||"Kulis Destek Ekibi")}</b></small><div class="ds-m ds-o">${esc(m.t).replace(/\n/g,"<br>")}<time>${dsSaat(m.ts)}</time></div></div></div>`}).join("")+bek.map(g=>dsBenHTML(g,g)).join("");
}
function dsTalepDurum(){
  if(dsKapali()){const k=R.ekip.kapAt,t=k&&k.toMillis?k.toMillis():typeof k==="number"?k:0;return `<div class="ds-katildi ds-kapandi">Talep kapandı${t?` · ${dsSaat(t)}`:""}</div>`}
  const cevap=(DS.talepMsgs||[]).some((m,i,l)=>m.staff&&!l.slice(i+1).some(x=>x.aktar));
  return `${cevap||!DS.talepYuklendi?"":`<div class="ds-alindi"><i>${dsIc("tik",15)}</i><span><b>Talebinizi aldık</b><small>Yazdıklarınız burada duruyor. ${dsBildirimli()?"Bir ekip arkadaşımız cevap verince size bildirim göndereceğiz.":"Ekibimizin cevabını Mesajlar'da, Kulis Destek Ekibi satırında görürsünüz."}</small></span></div>`}
    <button type="button" class="ds-kapat-talep" id="dsTalepKapat">${dsIc("tik",16)} Sorunum çözüldü, talebi kapat</button>`;
}
function dsTalepYazHTML(){
  if(dsKapali())return `<div class="ds-yaz ds-yaz-kapali"><p>Sorun devam ediyorsa aynı yazışmadan sürdürebilirsiniz.</p><button type="button" class="ds-git" id="dsYenidenAc">Talebi yeniden aç</button><button type="button" class="ds-ikincil" data-dsek="sohbet">Başka bir konuda yaz</button></div>`;
  return `<div class="ds-yaz"><div class="ds-yaz-sat"><button type="button" class="ds-ekle" id="dsGorEkle" aria-label="Ekran görüntüsü ekle">${dsIc("gorsel",21)}</button><div class="ds-yaz-k"><textarea id="dsEkip" rows="1" maxlength="1000" placeholder="Mesajınızı yazın" aria-label="Mesajınızı yazın">${esc(DS.taslak||"")}</textarea><button type="button" class="ds-yuvarlak" id="dsEkipGo" aria-label="Gönder"${(DS.taslak||"").trim()?"":" disabled"}>${dsIc("yukari",19)}</button></div></div>
    <small class="ds-not">Giriş kodunuzu, kart ya da kimlik bilginizi yazmayın.</small></div>`;
}
function dsTalepHTML(){
  if(dsMisafir()||!R.ekip)return `${dsSohbetUst()}<div class="ds-akis"><p class="ds-bos">Ekiple bir yazışmanız yok. Bir sorun olursa <button type="button" class="ds-link" data-dsek="sohbet">bize mesaj gönderin</button>.</p></div>${dsSekmeler()}`;
  return `<div id="dsTalepU">${dsTalepUst()}</div><div class="ds-akis" id="dsAkis"><div id="dsTalepL">${dsTalepMesajlar()}</div><div id="dsTalepD">${dsTalepDurum()}</div>
    <div class="ds-eposta-not">Aceleniz varsa: <a href="mailto:info@kulistr.com">info@kulistr.com</a></div></div><div id="dsTalepY" data-kapali="${dsKapali()}">${dsTalepYazHTML()}</div>`;
}
// Pencere açıkken gelen değişiklik: yazı kutusuna dokunulmaz (klavye kapanmasın), talep kapanır ya da açılırsa alt kısım da yenilenir
function dsTalepYenile(){
  const l=$("#dsTalepL"),y=$("#dsTalepY");if(!l||!y||!R.ekip)return;const alt=dsEnAltta();
  const yaz=(e,h)=>{if(e&&e._h!==h){e._h=h;e.innerHTML=h;return true}},u=$("#dsTalepU"),d=$("#dsTalepD");
  let yeni=yaz(u,dsTalepUst());yeni=yaz(l,dsTalepMesajlar())||yeni;yeni=yaz(d,dsTalepDurum())||yeni;
  if(y.dataset.kapali!==String(dsKapali())){y.dataset.kapali=String(dsKapali());y.innerHTML=dsTalepYazHTML();yeni=true}
  if(yeni)dsBagla();if(alt)dsAltaKay();
}
function dsTalepBasla(){
  if(!REMOTE||!R.uid||DS.talepDinle)return;DS.talepDinle=true;
  KDB.listenEkipMsgs(R.uid,l=>{DS.talepMsgs=l;DS.talepYuklendi=true;dsTalepYenile();dsOkundu()});
}
// ekranda duran yazışma okunmuş sayılır; mesaj ile okunmadı işareti hangi sırayla gelirse gelsin
function dsOkundu(){if(dsTalepAcik()&&R.ekip&&R.ekip.userUnread)KDB.ekipRead(R.uid,false)}
{const oe=onEkipThread;onEkipThread=function(th){const r=oe.apply(this,arguments);try{if(th&&DS.ekran==="talep"&&$("#dsIc")){if($("#dsTalepL"))dsTalepYenile();else dsCiz();dsOkundu()}dsBalonGuncelle()}catch(e){}return r}}
document.addEventListener("visibilitychange",()=>{try{dsOkundu()}catch(e){}});

/* ---------- gönderme: mesaj ya gider ya ekranda bekler, hiç kaybolmaz ---------- */
const dsGidenK=()=>"kulis_ds_giden_"+(R.uid||"");
function dsGidenSakla(){dsYerel(dsGidenK(),JSON.stringify(DS.giden.filter(g=>!g.blob).slice(-20).map(g=>({id:g.id,t:g.t,ts:g.ts}))))}
function dsGidenOku(){// uygulama kapanmışsa gitmeyenler geri gelir
  if(DS.gidenUid===R.uid)return;DS.gidenUid=R.uid;DS.giden=[];DS.talepMsgs=[];DS.talepYuklendi=false;DS.taslak="";
  try{for(const g of JSON.parse(dsYerel(dsGidenK())||"[]"))if(g&&g.id&&g.t)DS.giden.push({...g,durum:"hata",neden:"Mesajınız gitmemiş."})}catch(e){}
}
function dsNeden(e){const c=String((e&&(e.code||e.message))||"");
  return !navigator.onLine||/unavailable|network|retry-limit|offline/i.test(c)?"İnternet koptu, mesajınız gitmedi. Bağlantı gelince yeniden denenecek.":/permission|unauth/i.test(c)?"Mesajınız kabul edilmedi. Biraz sonra yeniden deneyin, olmazsa info@kulistr.com adresine yazın.":"Mesajınız gitmedi."}
const dsCihaz=()=>`${/iPhone|iPod/.test(navigator.userAgent)?"iPhone":/iPad/.test(navigator.userAgent)||IS_IOS?"iPad":/Android/.test(navigator.userAgent)?"Android":"Bilgisayar"}, ${IS_CAP?"uygulama":"tarayıcı"}`;
async function dsGonder(g){
  if(g.durum==="gidiyor")return;g.durum="gidiyor";g.neden="";dsGidenSakla();dsTalepYenile();
  const sure=setTimeout(()=>{if(g.durum==="gidiyor"&&DS.giden.includes(g)){g.durum="bekliyor";dsTalepYenile()}},8000),uid=R.uid;
  try{
    if(g.blob&&!g.img)g.img=await KDB.upload("d",g.blob,"jpg");
    for(let i=0;;i++)try{await KDB.ekipSend(uid,g.t,null,{id:g.id,...(g.img?{img:g.img,c:g.c}:{})});break}
      catch(e){if(i>=2||!/permission/.test(String(e&&e.code)))throw e;await new Promise(r=>setTimeout(r,900*(i+1)))}// peş peşe yazınca hız sınırına takılabilir
    DS.giden=DS.giden.filter(x=>x!==g);if(g.src)setTimeout(()=>URL.revokeObjectURL(g.src),6e4);
  }catch(e){
    if((DS.talepMsgs||[]).some(m=>m.id===g.id&&!m.bk))DS.giden=DS.giden.filter(x=>x!==g);// önceki deneme aslında ulaşmış
    else{g.durum="hata";g.neden=dsNeden(e)}
  }finally{clearTimeout(sure);if(R.uid===uid){dsGidenSakla();dsTalepYenile()}}
}
addEventListener("online",()=>DS.giden.filter(g=>g.durum==="hata").forEach(dsGonder));
// Mesajlar'daki "Kulis Ekibi" satırı ve bildirimden gelen ?ekip=1 artık destek penceresinin yazışma ekranını açar
openEkip=function(){const t0=Date.now(),f=()=>{if(R.ekip||Date.now()-t0>3000)dsAc(R.ekip?"talep":"ana");else setTimeout(f,300)};f()};

/* ---------- olaylar ---------- */
// Altta mı: üye kendisi yukarı kaydırmadıysa altta sayılır. Yazı tipi ya da görüntü sonradan yerleşince boy uzar, o an ölçmek yanıltıyordu (iPhone).
const dsEnAltta=()=>{const a=$("#dsAkis");return !a||a._altta!==false||a.scrollHeight-a.scrollTop-a.clientHeight<80};
function dsAltaKay(){const a=$("#dsAkis");if(!a)return;a._altta=true;const f=()=>{if(a._altta&&a.isConnected)a.scrollTop=a.scrollHeight};requestAnimationFrame(f);setTimeout(f,150);setTimeout(f,500)}
function dsBagla(){
  const ic=$("#dsIc");if(!ic)return;
  ic.querySelectorAll("[data-dsek]").forEach(b=>b.onclick=()=>{const k=b.dataset.dsek;if(k==="sohbet"&&dsMisafir()){dsMisafirUyari();return}DS.ekran=k;DS.arama="";dsCiz()});
  ic.querySelectorAll("[data-dsss]").forEach(b=>b.onclick=()=>dsSSSAc(b.dataset.dsss));
  ic.querySelectorAll("[data-dsgit]").forEach(b=>b.onclick=()=>{const f=DESTEK_GIT[b.dataset.dsgit];dsKapat();try{track("destek_git",{g:b.dataset.dsgit})}catch(e){}if(f)setTimeout(f,260)});
  ic.querySelectorAll("[data-dsiyi]").forEach(b=>b.onclick=()=>dsGeri(b.dataset.dsiyi));
  ic.querySelectorAll("[data-dsaktar]").forEach(b=>b.onclick=()=>dsAktar("Asistan çözemedi",b.dataset.dsaktar==="hata"));
  ic.querySelectorAll("[data-dsfoto]").forEach(b=>b.onclick=()=>zoomImg(b.dataset.dsfoto));
  ic.querySelectorAll("[data-dstekrar]").forEach(b=>b.onclick=()=>{const g=DS.giden.find(x=>x.id===b.dataset.dstekrar);if(g)dsGonder(g)});
  ic.querySelectorAll("[data-dsvazgec]").forEach(b=>b.onclick=()=>{DS.giden=DS.giden.filter(x=>x.id!==b.dataset.dsvazgec);dsGidenSakla();dsTalepYenile()});
  const oz=ic.querySelector(".ds-ozet");if(oz)oz.ontoggle=()=>{DS.ozetKapali=!oz.open};
  const gr=$("#dsGorEkle");if(gr)gr.onclick=()=>dsGorSec();
  const mgi=$("#dsMsfGir");if(mgi)mgi.onclick=()=>dsMisafirGit("giris");const muy=$("#dsMsfUye");if(muy)muy.onclick=()=>dsMisafirGit("kayit");
  const y=$("#dsYaz");if(y)y.onclick=()=>{if(dsMisafir()){dsMisafirUyari();return}DS.ekran="sohbet";dsCiz()};// açık talep varsa "Ekiple yazışman" kartından girilir; yeni soru önce asistana
  const mg=$("#dsMakaleGeri");if(mg)mg.onclick=()=>{DS.ekran=DS.donus||"ana";DS.makale=null;dsCiz()};
  const my=$("#dsMakaleYaz");if(my)my.onclick=()=>{if(dsMisafir()){dsMisafirUyari();return}DS.ekran="sohbet";DS.makale=null;DS.arama="";dsCiz()};
  const ta=$("#dsTalepAc");if(ta)ta.onclick=()=>{DS.ekran="talep";dsCiz()};
  const tk=$("#dsTalepKapat");if(tk)tk.onclick=()=>dsTalepIslem("kapat",tk);
  const ya=$("#dsYenidenAc");if(ya)ya.onclick=()=>dsTalepIslem("ac",ya);
  const ar=$("#dsAra");if(ar){ar.oninput=()=>{DS.arama=ar.value;const l=$("#dsSSS");if(l){l.innerHTML=dsSSSListe(DS.ekran==="yardim");dsBagla()}const kb=ic.querySelector(".ds-k-baslik");if(kb)kb.textContent=DS.arama?"ARAMA SONUÇLARI":DS.ekran==="yardim"?"BÜTÜN KONULAR":"SIK SORULANLAR"};
    ar.onkeydown=e=>{if(e.key==="Enter"&&ar.value.trim().length>2){e.preventDefault();dsAraSor()}}}
  const as=$("#dsAraSor");if(as)as.onclick=dsAraSor;
  // yazma kutuları
  for(const [id,f] of [["dsSor",dsSor],["dsEkip",dsEkipYaz]]){const t=$("#"+id),g=$("#"+id+"Go");if(!t)continue;
    t.oninput=()=>{grow(t);g.disabled=!t.value.trim();if(id==="dsEkip")DS.taslak=t.value};if(id==="dsEkip"&&t.value)grow(t);t.onkeydown=e=>{if(e.key==="Enter"&&!e.shiftKey){e.preventDefault();if(!g.disabled)g.click()}};
    g.onclick=()=>{const v=t.value.trim();if(!v)return;t.value="";if(id==="dsEkip")DS.taslak="";grow(t);g.disabled=true;f(v)}}
  // mesaj listesi aşağı kaydırılmışken pencereyi sürüklemesin
  const ak=$("#dsAkis");if(ak){const f=()=>ak.toggleAttribute("data-no-drag",ak.scrollTop>4);ak.onscroll=f;f();
    if(!ak._ozen){ak._ozen=1;const e=()=>setTimeout(()=>{ak._altta=ak.scrollHeight-ak.scrollTop-ak.clientHeight<80},120);["touchmove","wheel"].forEach(o=>ak.addEventListener(o,()=>{ak._altta=false;e()},{passive:true}));ak.addEventListener("keydown",e);ak.addEventListener("pointerup",e)}}
}
function dsTalepIslem(islem,b){
  if(!KDB.destekTalep)return;b.disabled=true;
  KDB.destekTalep(islem).then(()=>{if(R.ekip){R.ekip.durum=islem==="kapat"?"kapali":"bekl";if(islem==="ac")R.ekip.kapAt=null}toast(islem==="kapat"?"Talebiniz kapatıldı":"Talebiniz yeniden açıldı, ekibimiz bakacak");dsCiz();try{track("destek_"+islem)}catch(e){}})
    .catch(e=>{b.disabled=false;toast("Olmadı, tekrar dene")});
}
// Üye olmayan, çoğu zaman giriş yapamadığı için buraya basar (28 Aralık 2026): "üye ol" duvarı yerine ne deneyeceği ve mail yolu
function dsMisafirUyari(){DS.ekran="misafir";DS.arama="";dsCiz();try{track("destek_misafir")}catch(e){}}
function dsMisafirGit(y){dsKapat();setTimeout(()=>{if(typeof msfYol==="function"&&typeof MSF!=="undefined"&&MSF.on)msfYol(y);else if(typeof misafirDuvar==="function")misafirDuvar("destek")},260)}
function dsMisafirHTML(){
  const a=(n,b,t)=>`<div class="ds-mad"><i>${n}</i><span><b>${b}</b><small>${t}</small></span></div>`;
  const mail=`mailto:info@kulistr.com?subject=${encodeURIComponent("Giriş yapamıyorum")}&body=${encodeURIComponent("Ne yaptığınızda ne görüyorsunuz, kısaca yazın:\n\n\nTelefon: "+dsCihaz())}`;
  return `${dsSohbetUst()}<div class="ds-kaydir ds-msf"><h3>Giriş yapamıyor musunuz?</h3><p>Önce bunları deneyin.</p>
    ${a(1,"Kod gelmediyse Spam klasörüne bakın","Kod, Bildirim@kulistr.com adresinden gelir.")}${a(2,"En son gelen kodu yazın","Kod 10 dakika geçerli. Birden fazla mail geldiyse sonuncusuna bakın.")}${a(3,"Nasıl üye olduysanız öyle girin","Google ile üye olduysanız Google ile giriş yapın.")}</div>
    <div class="ds-yaz ds-yaz-kapali"><button type="button" class="ds-git" id="dsMsfGir">Giriş ekranına git</button><a class="ds-ikincil" href="${esc(mail)}">${dsIc("zarf",18)} Yine olmadı, mail at</a><button type="button" class="ds-link" id="dsMsfUye">Henüz üye değilim, üye olacağım</button></div>`;
}
function dsAraSor(){const v=(DS.arama||"").trim();if(v.length<2)return;if(dsMisafir()){dsMisafirUyari();return}DS.arama="";DS.ekran="sohbet";dsCiz();dsSor(v)}
function dsSSSAc(id){
  const x=(DS.sss||[]).find(y=>y.id===id)||DESTEK_VITRIN.find(y=>y.id===id);if(!x)return;
  // cevap ayrı ekranda açılır, sohbet geçmişine yazılmaz; geri dönünce geldiği yere (ana, yardım, arama sonucu ya da sohbet) döner
  if(DS.ekran!=="makale")DS.donus=DS.ekran||"ana";
  DS.makale=x.id;DS.ekran="makale";dsCiz();try{track("destek_sss",{id})}catch(e){}
}
function dsSonAsistan(){for(let i=DS.gecmis.length-1;i>=0;i--)if(DS.gecmis[i].k==="a")return DS.gecmis[i];return null}
function dsSor(v){
  if(dsMisafir()){dsMisafirUyari();return}
  if(DS.bekle)return;
  const sa=dsSonAsistan();if(sa)sa.cevaplandi=true;
  DS.gecmis.push({k:"u",t:v});DS.bekle=true;dsKaydet();dsCiz();
  const g=DS.gecmis.slice(0,-1).filter(m=>(m.k==="u"||m.k==="a")&&!m.yerel).slice(-12).map(m=>({k:m.k,t:String(m.t).slice(0,700)}));
  KDB.destekSor(v,g).then(r=>{
    DS.bekle=false;r=r||{};if(r.n)DS.sunucuN=Math.max(DS.sunucuN||0,r.n);
    if(r.tur==="aktar"){DS.gecmis.push({k:"a",t:r.cevap,tur:"aktar"});dsKaydet();dsCiz();dsAktar(r.neden||"Ekibe yönlendirildi");return}
    DS.gecmis.push({k:"a",t:r.cevap||"Şu an cevap veremiyorum.",git:r.git||null,tur:r.tur||"bilmiyor",konuDisi:!!r.konuDisi,id:r.id||null});dsKaydet();dsCiz();
  }).catch(e=>{
    DS.bekle=false;const c=String((e&&(e.message||e.code))||"");
    const t=/gunluk/.test(c)?"Bugünlük asistana soru hakkın doldu. Sorunun çözülmediyse seni canlı desteğe bağlayabilirim.":/dakika/.test(c)?"Biraz hızlı gittin, birkaç saniye sonra tekrar yazar mısın?":/ban/.test(c)?"Hesabın kısıtlı olduğu için şu an yazamıyorsun. info@kulistr.com adresinden bize ulaşabilirsin.":"Şu an cevap veremiyorum. Biraz sonra yeniden sorabilir ya da canlı desteğe bağlanabilirsin.";
    DS.gecmis.push({k:"a",t,tur:/dakika|ban/.test(c)?"bilgi":"bilmiyor",yerel:true,hata:!/gunluk|dakika|ban/.test(c),ekibeIzin:!/dakika|ban/.test(c)});dsKaydet();dsCiz();
  });
}
function dsGeri(v){
  const sa=dsSonAsistan();if(sa)sa.cevaplandi=true;
  if(v==="1"){KDB.destekGeri&&KDB.destekGeri(true);DS.gecmis.push({k:"a",t:"Ne güzel! Başka bir sorun olursa buradayım.",tur:"bilgi",yerel:true});dsKaydet();dsCiz();return}
  if(v==="x"){DS.gecmis.push({k:"a",t:"Tamam. Başka bir şey sormak istersen buradayım.",tur:"bilgi",yerel:true});dsKaydet();dsCiz();return}
  KDB.destekGeri&&KDB.destekGeri(false);dsAktar("Asistanla çözülemedi");
}
function dsAktar(neden,hata){
  if(dsMisafir()){dsMisafirUyari();return}
  const sa=dsSonAsistan();if(sa)sa.cevaplandi=true;
  const g=DS.gecmis.filter(m=>m.k==="u"||m.k==="a").slice(-10).map(m=>({k:m.k,t:String(m.t).slice(0,500)}));
  if(!g.some(m=>m.k==="u")){DS.ekran="talep";dsCiz();return}
  DS.bekle=true;dsCiz();
  KDB.destekAktar({g,neden,...(hata?{hata:true}:{})}).then(()=>{
    DS.bekle=false;DS.gecmis=[];dsKaydet();
    // yazışma belgesi birazdan dinleyiciye düşer; beklemeden talep ekranına geç
    if(!R.ekip)R.ekip={durum:"bekl",staffUnread:true,last:g.filter(m=>m.k==="u").pop().t};
    DS.ekran="talep";dsCiz();toast("Talebiniz ekibimize ulaştı");try{track("destek_aktar")}catch(e){}
  }).catch(e=>{DS.bekle=false;const c=String((e&&(e.message||e.code))||"");
    DS.gecmis.push({k:"a",t:/erken/.test(c)?"Önce birkaç mesajla sorununu bana anlat, çözemezsem seni canlı desteğe bağlayacağım.":/aktar/.test(c)?"Bugün ekibe çok fazla talep gönderdin. Acil bir durumsa info@kulistr.com adresine yazabilirsin.":"Talebin şu an iletilemedi. Biraz sonra tekrar dene ya da info@kulistr.com adresine yaz.",tur:"bilgi",yerel:true});dsKaydet();dsCiz()});
}
// Destekte yasaklı kelime süzgeci yok (28 Aralık 2026): üye kendisine ne yazıldığını olduğu gibi anlatabilsin. Yazıyı sadece ekip görür.
function dsEkipYaz(v,blob){
  const g={id:KDB.yeniEkipId(R.uid),t:v,ts:Date.now(),durum:"yeni",...(blob?{blob,src:URL.createObjectURL(blob),c:dsCihaz()}:{})};
  DS.giden.push(g);dsGonder(g);dsAltaKay();
}

/* ---------- Ayarlar: Görünüm ve Destek ---------- */
function dsAyarKur(){
  const sh=$("#sheet");if(!sh||!sh.querySelector(".ayar-grup")||sh.querySelector('[data-grup="destek"]'))return;
  const ilk=sh.querySelector(".ayar-grup"),son=[...sh.querySelectorAll(".ayar-grup")].pop();
  if(typeof openGorunum==="function"&&!sh.querySelector('[data-grup="gorunum"]')){
    const g=document.createElement("div");g.className="ayar-grup";g.dataset.grup="gorunum";
    g.innerHTML=`<button type="button" class="ds-ag-btn" id="dsGorunum"><span class="ag-ic"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 3a9 9 0 0 0 0 18z" fill="currentColor"/></svg></span><span class="ag-t"><b>Görünüm</b><small>Açık/koyu tema, yılbaşı arka planı</small></span><span class="chev">${dsIc("sag",18)}</span></button>`;
    ilk.before(g);g.querySelector("#dsGorunum").onclick=()=>openGorunum();
  }
  const d=document.createElement("details");d.className="ayar-grup";d.dataset.grup="destek";
  const acik=!dsBalonKapali();
  d.innerHTML=`<summary><span class="ag-ic">${dsIc("kulaklik",20)}</span><span class="ag-t"><b>Destek</b><small>Kulis Destek Ekibi, destek balonu</small></span><span class="chev">${IC.chev}</span></summary>
    <div class="ag-ic2"><button class="set-row" type="button" id="dsAyarAc"><span><b>Kulis Destek Ekibi'ne yaz</b><small>Sık sorulanlara bak, bize mesaj gönder</small></span></button>
    <button class="set-row" type="button" role="switch" id="dsAyarBalon" aria-checked="${acik}"><span><b>Sağ alttaki destek balonu</b><small>Kapalıyken desteğe buradan ulaşırsın</small></span><i class="tgl"><i></i></i></button></div>`;
  son.after(d);
  d.addEventListener("toggle",()=>{if(!d.open)return;sh.querySelectorAll("details.ayar-grup").forEach(x=>{if(x!==d)x.open=false})});
  d.querySelector("#dsAyarAc").onclick=()=>dsAc("ana");
  const t=d.querySelector("#dsAyarBalon");t.onclick=()=>{const yeni=t.getAttribute("aria-checked")!=="true";t.setAttribute("aria-checked",String(yeni));dsYerel("kulis_ds_balon",yeni?"acik":"kapali");if(!yeni)dsKarsilaKapat(true);dsBalonGuncelle();
    toast(yeni?"Destek balonu açıldı":"Destek balonu gizlendi. Buradan tekrar açabilirsin.")};
}
{const ssDs=showSettings;showSettings=function(){const r=ssDs.apply(this,arguments);try{dsAyarKur()}catch(e){console.warn("destek ayar",e)}return r}}

// başlangıç: sayfa çizildikten sonra balon
setTimeout(()=>{try{dsBalonKur()}catch(e){console.warn("destek",e)}},1500);
