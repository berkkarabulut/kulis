/* ============ BİLDİRİM İZNİNİ KENDİMİZ İSTE ============
   26 Aralık 2026'da baştan yazıldı (Berk: "herkes açmalı bu bildirimleri"). Son 100 üyenin 64'ünde kapalıydı:
   uygulamada kendi "Şimdi değil"imiz telefonun asıl sorusunun önünü kesiyordu, tarayıcıda soru günde tek pencere hakkını kaybediyordu.
   1. Kayıt biter bitmez ayrı bir adım (bildirimAdimi, 38-perde.js çağırır). Uygulamada tek "Devam et" var, basınca telefonun kendi sorusu çıkar.
      Bildirim çalışmayan yerde (iPhone tarayıcısı, Instagram içi) mağazaya götürür.
   2. Eski üye: izin sorulmamışsa ekran boşken sorulur, günlük pencere hakkını beklemez. "Şimdi değil" diyene 1, 3, sonra 7 gün arayla.
   3. İzin zaten varsa (Android 12 ve altı, telefon ayarından açan) sormadan kaydedilir. Ayarlar'dan elle kapatana hiç dokunulmaz.
   4. İzni reddedene telefon ya da tarayıcı ayarından nasıl açılacağı gösterilir; açıp dönünce kendiliğinden kaydolur.
   Sayaçlar (huni): bldGor soruyu gördü, bldAc açtı, bldRed telefonun sorusunda izin vermedi, bldSonra "Şimdi değil", bldMagaza mağaza ekranını gördü. */
const BLD_GUN=[1,3,7],BLD_TARIF_ARA=14*864e5;
const bldSay=o=>{try{msfSay(o)}catch(e){}};
// otomatik testler ve arama motoru botları soru görmesin (kulis_bld_test=1 ile test açar)
const bldOto=()=>{try{return !!navigator.webdriver&&localStorage.getItem("kulis_bld_test")!=="1"}catch(e){return false}};
const bldElleKapali=()=>{try{return localStorage.getItem("kulis_push_on")==="false"}catch(e){return false}};
const bldKayitli=()=>{try{return LS("kulis_push_on",false)===true&&!!localStorage.getItem("kulis_push")}catch(e){return false}};
function bldErtele(){const n=LS("kulis_push_sor_n",0);LSset("kulis_push_sor_n",n+1);LSset("kulis_push_sor",Date.now()+BLD_GUN[Math.min(n,BLD_GUN.length-1)]*864e5)}
// "acik" izin var · "sor" telefon daha sormadı (ya da bir hakkı daha var) · "kapali" telefon artık sormuyor · "yok" burada bildirim çalışmıyor
async function bldIzin(){
  let d="yok",ikinci=false;
  if(R.pushOk){
    if(IS_CAP){let r="";try{const c=await Promise.race([window.Capacitor.Plugins.FirebaseMessaging.checkPermissions(),new Promise(s=>setTimeout(()=>s(null),4000))]);r=c&&c.receive||""}catch(e){}
      ikinci=r==="prompt-with-rationale";d=r==="granted"?"acik":r==="denied"?"kapali":"sor"}
    else if(typeof Notification!=="undefined")d=Notification.permission==="granted"?"acik":Notification.permission==="denied"?"kapali":"sor";
  }
  R.bldIzin=d;R.bldIkinci=ikinci;return d;
}
async function bildirimSessizKaydet(){
  if(!REMOTE||!R.uid||!R.pushOk||bldKayitli()||bldElleKapali()||R.bldAciliyor)return false;
  R.bldAciliyor=true;
  try{await KDB.enablePush();LSset("kulis_push_on",true);track("bildirim_sessiz_kayit");
    if(Date.now()-LS("kulis_bld_tarif",0)<864e5){bldSay("bldAc");toast("Bildirimler açık")}
    return true}catch(e){return false}finally{R.bldAciliyor=false}
}
function bldTarifAdim(){
  if(IS_CAP&&IS_IOS)return ["iPhone'unda <b>Ayarlar</b>'ı aç","<b>Bildirimler</b>'e gir, listeden <b>Kulis</b>'i bul","<b>Bildirimlere İzin Ver</b>'i aç, sonra buraya dön"];
  if(IS_CAP)return ["Telefonunun <b>Ayarlar</b>'ını aç","<b>Uygulamalar</b>'dan <b>Kulis</b>'i bul, <b>Bildirimler</b>'e gir","Bildirimleri aç, sonra buraya dön"];
  if(IS_IOS)return ["iPhone'unda <b>Ayarlar</b>'ı aç","<b>Bildirimler</b>'e gir, listeden <b>Kulis</b>'i bul","<b>Bildirimlere İzin Ver</b>'i aç, sonra buraya dön"];
  return ["Adres çubuğunda <b>kulistr.com</b>'un solundaki simgeye dokun","<b>İzinler</b> ya da <b>Site ayarları</b>'na gir, <b>Bildirimler</b>'i bul","İzin ver'i seç, sonra sayfayı yenile"];
}
function bldKapat(){const g=$("#bldAdim");if(g){g.remove();try{document.activeElement&&document.activeElement.blur()}catch(e){}}}
// tur: "izin" | "magaza" | "tarif"
function bldEkran(tur){
  bldKapat();popupKullan();
  const iph=typeof apsIphoneWeb==="function"&&apsIphoneWeb(),tek=IS_CAP&&!R.bldIkinci;
  const liste=`<ul class="bs-l"><li>Biri sana mesaj ya da istek gönderince</li><li>İtirafına yorum ya da tepki gelince</li><li>Biriyle eşleşince</li></ul>`;
  const ic=tur==="magaza"?{
      b:"Bildirimler uygulamada",p:`${iph?"iPhone'da tarayıcı bildirim göndermiyor.":"Bu tarayıcı bildirim göndermiyor."} Kulis'i ${iph?"App Store":"Google Play"}'den indir, aynı hesapla gir. Biri sana yazınca telefonuna haber gelir.`,
      alt:`<a class="btn wide bl-indir" id="blEvet" rel="noopener">${iph?"App Store'dan indir":"Google Play'den indir"}</a><button class="btn line wide" id="blN" type="button">Siteden devam et</button>`}
    :tur==="tarif"?{
      b:"Bildirimlerin kapalı",p:"Telefonun artık bize sordurmuyor, bir kez elle açman gerekiyor.".replace("Telefonun",IS_CAP||IS_IOS?"Telefonun":"Tarayıcın"),
      l:`<ol class="bl-ol">${bldTarifAdim().map(x=>`<li><span>${x}</span></li>`).join("")}</ol>`,
      alt:`<button class="btn wide" id="blN" type="button">Tamam</button>`}
    :{b:"Cevap gelince haberin olsun",p:tek?"Şimdi telefonun soracak. <b>İzin ver</b>'e dokunman yeterli.":"Kulis kapalıyken de kısa bir bildirim gelir.",l:liste,
      h:"Mesajın yazısı kilit ekranında görünmesin istersen Ayarlar'dan gizleyebilirsin.",
      alt:`<button class="btn wide" id="blEvet" type="button">${tek?"Devam et":"Bildirimleri aç"}</button>${tek?"":`<button class="btn line wide" id="blN" type="button">Şimdi değil</button>`}`};
  const g=document.createElement("div");g.className="cf-scrim bl-scrim";g.id="bldAdim";g.dataset.tur=tur;g.setAttribute("role","dialog");g.setAttribute("aria-modal","true");g.setAttribute("aria-labelledby","blBas");
  g.innerHTML=`<div class="cf"><div class="bs-p"><span class="bs-i" aria-hidden="true">${AY_IC.zil}</span><h2 id="blBas">${ic.b}</h2><p class="muted">${ic.p}</p>${ic.l||""}<div class="bs-b">${ic.alt}</div>${ic.h?`<p class="hint">${ic.h}</p>`:""}</div></div>`;
  document.body.appendChild(g);
  // "Hoş geldin" yazısı küçük ekranda butonun üstüne geliyordu
  {const t=$("#toast");if(t)t.classList.remove("show")}
  const e=$("#blEvet"),n=$("#blN");
  if(tur==="izin"){track("bildirim_sor");bldSay("bldGor");
    e.onclick=()=>{bldKapat();bldErtele();turnPushOn(null)};
    if(n)n.onclick=()=>{track("bildirim_sor_hayir");bldSay("bldSonra");bldErtele();bldKapat()}}
  else if(tur==="magaza"){bldSay("bldMagaza");
    try{localStorage.setItem(iph?APS_TANIT:PLAY_TANIT,String(Date.now()))}catch(x){}
    e.setAttribute("href",iph?apsLink("bildirim_adim"):playLink("bildirim_adim"));
    e.addEventListener("click",()=>{(iph?apsTiklandi:playTiklandi)("bildirim_adim");setTimeout(bldKapat,400)});n.onclick=bldKapat}
  else{LSset("kulis_bld_tarif",Date.now());track("bildirim_tarif");n.onclick=bldKapat}
  {const c=g.querySelector(".cf");c.tabIndex=-1;setTimeout(()=>{try{c.focus({preventScroll:true})}catch(x){}},60)}
}
// Kayıt biter bitmez. Kurucu görevleri ve "Uygulamaya hoş geldin" pencereleri o gün bunun üstüne binmez.
async function bildirimAdimi(){
  if(bldOto()||!REMOTE)return;
  R.bldKayit=true;popupKullan();if(IS_CAP)LSset("kulis_uyg_hosgeldin",Date.now());
  try{
    for(let i=0;i<50&&R.pushOk===undefined;i++)await new Promise(s=>setTimeout(s,150));
    const d=await bldIzin();
    if(!state.me||!R.uid||document.querySelector(".cf-scrim"))return;
    if(d==="acik")await bildirimSessizKaydet();
    else if(d==="sor"){closeSheet();bldEkran("izin")}
    else if(d==="yok"&&!/^\/beta/.test(location.pathname)&&((typeof apsIphoneWeb==="function"&&apsIphoneWeb())||(typeof playWebAndroid==="function"&&playWebAndroid()))){closeSheet();bldEkran("magaza")}
  }finally{R.bldKayit=false}
}
// Eski üye ve sonraki girişler
{let ilk=0,sessizDeneme=0,mesgul=false;
  const bos=()=>!$("#scrim").classList.contains("open")&&!(openIdx>=0)&&!document.querySelector(".cf-scrim")&&(typeof ekranBos!=="function"||ekranBos())&&!(typeof CALL!=="undefined"&&CALL.id);
  setInterval(async()=>{
    if(mesgul||document.hidden||!REMOTE||!state.me||!R.uid||!R.pushOk||R.bldKayit||R.bldAciliyor||bldOto()||bldElleKapali())return;
    mesgul=true;
    try{
      const d=IS_CAP&&R.bldIzin?R.bldIzin:await bldIzin();
      if(d==="acik"){if(!bldKayitli()&&sessizDeneme<3){sessizDeneme++;await bildirimSessizKaydet()}ilk=0;return}
      const uygun=bos()&&(d==="sor"?LS("kulis_push_sor",0)<Date.now()&&!(IS_CAP&&!LS("kulis_uyg_hosgeldin",0)):d==="kapali"&&popupHakki()&&Date.now()-LS("kulis_bld_tarif",0)>BLD_TARIF_ARA);
      if(!uygun){ilk=0;return}
      if(!ilk){ilk=Date.now();return}
      if(Date.now()-ilk>=(IS_CAP||IN_APP?6e3:20e3)){ilk=0;bldEkran(d==="sor"?"izin":"tarif")}
    }finally{mesgul=false}
  },3000);
  // telefon ayarından açıp dönen: izin yeniden okunur
  document.addEventListener("visibilitychange",()=>{if(document.hidden||!R.pushOk||!R.uid||R.bldAciliyor)return;
    bldIzin().then(d=>{if(d!=="acik")return;const g=$("#bldAdim");if(g&&g.dataset.tur!=="magaza")bldKapat();sessizDeneme=0;return bildirimSessizKaydet().then(ok=>{if(ok&&state.me)render()})}).catch(()=>{})});
}
