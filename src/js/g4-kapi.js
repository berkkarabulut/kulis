/* ============ KAYDOL / GİRİŞ YAP KAPISI (23 Aralık 2026) ============
   Eskiden yeni gelen de eski üye de aynı "E-posta ile giriş" ekranına düşüyordu, Google arkada kalıyordu.
   Artık iki kapı var: ob.kapi "kaydol" ya da "giris". Adımların mantığı 32-kayit.js'te, buradakiler sadece ekranlar.
   - Kaydol kapısından giren eski üye hesabına girer.
   - Giriş kapısından giren ama üyeliği olmayan kişiye bunu ANCAK hesabın kendisinin olduğu kanıtlanınca (kod ya da Google/Apple)
     söyleriz. Kod istenirken söylenmez: başkasının mailini yazıp "Kulis'te üye mi" diye bakılamasın.
   - Instagram/TikTok içinde Google çalışmıyor: e-posta öne geçer.
   - Apple: iPhone uygulamasında her zaman; sitede kaydolurken iPhone/iPad'de, girişte her cihazda (uygulamada Apple ile üye olan bilgisayardan da girebilsin).
     Sosyal medya uygulamalarının içinde ve Android uygulamasında açılır pencere çalışmadığı için görünmez. Kod: aşağıda "Sitede Apple".
   - "E-posta ile giriş yap" yazısı ve "Kod gönder" App Store inceleme notunda geçiyor (magaza/app-store/metinler.md), değişirse not da değişmeli. */
const EPOSTA_SVG=`<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2.5"/><path d="M3.5 7l8.5 6 8.5-6"/></svg>`;
function kapiGovde(mod){
  const k=mod!=="giris",son=k?"kaydol":"giriş yap",b=(y,svg,yazi,dolu)=>`<button class="kp-b${dolu?" kp-dolu":""}" data-prov="${y}">${svg}<span>${yazi}</span></button>`;
  const ios=typeof isIOS==="function"&&isIOS(),ap=IOS_APP()||(APPLE_SITE()&&(!k||ios))?b("apple",APPLE_SVG,"Apple ile "+son,ios||IOS_APP()):"";
  const go=IN_WEBVIEW?b("google",GOOGLE_SVG,`Google için ${IS_IPHONE?"Safari'de":"Chrome'da"} aç`,0):b("google",GOOGLE_SVG,"Google ile "+son,1);
  const ep=b("eposta",EPOSTA_SVG,"E-posta ile "+son,IN_WEBVIEW);
  return `<div class="kp-ust"><img class="kp-logo" src="icons/icon-192.png" width="68" height="68" alt="Kulis">
      <h1>${k?"Kulis'e katıl":"Tekrar hoş geldin"}</h1>
      <p>${k?"Adın görünmez, herkes takma adını görür.":"Üye olurken hangisini kullandıysan onunla gir."}</p></div>
    <div class="kp-yol">${IN_WEBVIEW?ep+go:ios||IOS_APP()?ap+go+ep:go+ap+ep}</div>
    ${k?"":`<button class="kp-lnk" data-prov="kod">Başka telefonumdan aldığım kodla gir</button>`}
    <div class="kp-alt"><p class="kp-gec">${k?"Zaten üye misin?":"Hesabın yok mu?"} <button data-kapi="${k?"giris":"kaydol"}">${k?"Giriş yap":"Kaydol"}</button></p>
      <p class="kp-yasal">Devam edersen <a href="kosullar.html" data-legal="kosullar">kullanım koşullarını</a> kabul etmiş olursun. Verilerin için <a href="gizlilik.html" data-legal="kvkk">KVKK aydınlatma metnine</a> bakabilirsin.</p></div>`;
}
/* ---- Sitede Apple (23 Aralık 2026) ----
   Apple'ın kendi giriş penceresi açılır, kimlik jetonu bu sayfaya döner, doğrulamayı kendi sunucumuz yapar (functions: appleSiteGir). Google'daki gibi
   /__/auth/handler kullanılmaz: Apple oraya POST atıyor, GitHub Pages POST kabul etmiyor. Bu yolda Apple gizli anahtarı da gerekmiyor.
   Apple paneli: Services ID com.kulistr.web, dönüş adresi https://kulistr.com/.
   Beklenmeyen bir hatada kişi ortada kalmaz: e-posta ekranına geçer, Apple butonu o cihazda 1 gün gizlenir.
   Pencere ancak dokunuş anında açılabildiği için dosya ve tek kullanımlık sayı (nonce) ekran çizilince önceden hazırlanır. */
const APPLE_SITE_ACIK=true; // false: sadece kulistr.com/?apple=1 linkini açan cihazda görünür (deneme)
try{const q=new URLSearchParams(location.search);if(q.get("apple")==="1"){localStorage.setItem("kulis_apple","1");q.delete("apple");history.replaceState(null,"",location.pathname+(q.toString()?"?"+q:"")+location.hash)}}catch(e){}
function APPLE_SITE(){try{if(Date.now()-(+localStorage.getItem("kulis_apple_kapali")||0)<864e5)return false;return !IS_CAP&&!IN_WEBVIEW&&!!window.crypto&&!!crypto.subtle&&(localStorage.getItem("kulis_apple")==="1"||(APPLE_SITE_ACIK&&location.hostname==="kulistr.com"&&!/^\/beta/.test(location.pathname)))}catch(e){return false}}
const AW={yuk:null,nonce:"",durum:"",bekle:0};
function appleSiteVazgec(){try{localStorage.setItem("kulis_apple_kapali",String(Date.now()))}catch(e){}
  Object.assign(ob,{provider:"eposta",codeSent:false,kod:"",kodRef:null,step:0});drawOnb();$("#onb").scrollTop=0;toast("Apple girişi şu an açılmadı. E-postanı yaz, kod gönderelim, hemen girersin.")}
// Apple'daki e-posta Kulis'te Google'la ya da mail koduyla kayıtlı (2 Ocak 2027): eskiden 3 saniyelik bir yazı çıkıyordu, görmeyen kişi Apple'a basıp duruyordu. Artık e-posta
// ekranı açılır, adresi yazılı gelir, sebebi ekranda kalır; gelen kod onu aynı hesaba sokar. Kod kendiliğinden gönderilmez, Apple butonu gizlenmez. Kapı değişmez: kaydı yarım
// kalmış kişi kodla kaldığı yerden sürdürür. iPhone uygulaması bu yolu kullanmaz. Test: tests/site/kapi.mjs
const appleEposta=j=>{try{const m=JSON.parse(atob(String(j).split(".")[1].replace(/-/g,"+").replace(/_/g,"/"))).email;return typeof m==="string"&&m.includes("@")&&kimOk(m)?m.trim().toLowerCase():""}catch(e){return ""}};
function appleZatenUye(em){
  Object.assign(ob,{provider:"eposta",kim:em||"",codeSent:false,kod:"",kodRef:null,step:0});drawOnb();$("#onb").scrollTop=0;
  const l=$("#onbIn .kp-form>.lead");if(l)l.innerHTML="Apple hesabındaki e-postayla <b>zaten üyesin</b>. Kod gönderelim, yazınca hesabına girersin. Google ile üye olduysan geri dönüp Google'ı da seçebilirsin."}
const awRast=()=>[...crypto.getRandomValues(new Uint8Array(24))].map(x=>x.toString(16).padStart(2,"0")).join("");
async function awYenile(){
  const n=awRast(),d=awRast(),h=[...new Uint8Array(await crypto.subtle.digest("SHA-256",new TextEncoder().encode(n)))].map(x=>x.toString(16).padStart(2,"0")).join("");
  AppleID.auth.init({clientId:"com.kulistr.web",scope:"name email",redirectURI:location.origin+"/",state:d,nonce:h,usePopup:true});AW.nonce=n;AW.durum=d}
function appleWebHazirla(){
  return AW.yuk||(AW.yuk=(window.AppleID?Promise.resolve():new Promise((ok,no)=>{const s=document.createElement("script");s.src="https://appleid.cdn-apple.com/appleauth/static/jsapi/appleid/1/tr_TR/appleid.auth.js";s.async=true;s.onload=ok;s.onerror=()=>{s.remove();no(Object.assign(new Error("yuklenemedi"),{code:"apple/yuklenemedi"}))};document.head.appendChild(s)})).then(awYenile).catch(e=>{AW.yuk=null;throw e}))}
// Dokunuşun içinde, hiç beklemeden çağrılmalı: yoksa tarayıcı pencereyi engeller
function appleWebGir(){
  if(!AW.nonce){appleWebHazirla().catch(()=>{});return Promise.reject(Object.assign(new Error("hazirlaniyor"),{code:++AW.bekle>2?"apple/yuklenemedi":"apple/hazirlaniyor"}))}
  const nonce=AW.nonce,durum=AW.durum;AW.nonce="";AW.bekle=0;let p;try{p=AppleID.auth.signIn()}catch(e){p=Promise.reject(e)}
  return Promise.resolve(p).then(async r=>{const a=r&&r.authorization;if(!a||!a.id_token)throw Object.assign(new Error("bos"),{code:"apple/bos"});
      if(a.state!==durum)throw Object.assign(new Error("durum"),{code:"apple/durum"});
      const ad=r.user&&r.user.name;if(ad){if(!ob.ad)ob.ad=String(ad.firstName||"").trim().slice(0,30);if(!ob.soyad)ob.soyad=String(ad.lastName||"").trim().slice(0,30)}
      remoteLoading(true);if(!window.KDB)await new Promise(ok=>addEventListener("kdb-ready",ok,{once:true}));
      try{return await KDB.appleWeb(a.id_token,nonce)}catch(e){remoteLoading(false);if(e&&/already-exists/.test(e.code))e.eposta=appleEposta(a.id_token);throw e}})
    .catch(e=>{const c=e&&(e.code||e.error)||"";if(/popup_closed_by_user|user_cancelled|user_trigger_new_signin_flow/.test(c))throw Object.assign(new Error("iptal"),{code:"auth/popup-closed-by-user"});
      if(/popup_blocked/.test(c))throw Object.assign(new Error("engel"),{code:"auth/popup-blocked"});throw e&&e.code?e:Object.assign(new Error(String(c||(e&&e.message)||"hata")),{code:String(c||(e&&e.message)||"apple/hata")})})
    .finally(()=>{awYenile().catch(()=>{AW.yuk=null})})}
const KAPI_CTA="<!--kapi-cta-->";
function kapiEposta(mod){
  const k=mod!=="giris",et=k?"E-posta adresin":"E-postan ya da takma adın";
  return `<h1><label for="kim">${et}</label></h1>
    <p class="lead">${k?"6 haneli bir kod göndereceğiz, onu yazınca hesabın açılacak. Şifre yok.":"Hesabındaki e-postaya 6 haneli bir kod göndereceğiz. Şifre yok."}</p>
    <input class="city-search" id="kim" ${k?`type="email" inputmode="email" autocomplete="email" placeholder="ornek@gmail.com"`:`type="text" autocomplete="username"`} value="${esc(ob.kim||"")}" autocapitalize="none" autocorrect="off" spellcheck="false" maxlength="80">
    <p class="warn" id="kimUyari" aria-live="polite" hidden></p>${KAPI_CTA}
    <p class="kp-not">E-postan gizli kalır, hiçbir üye göremez.</p>`;
}
// Ekranı çerçeveye oturtur: ana buton ekranın dibinde değil, kutunun hemen altında (klavye arkasında kalmasın)
function kapiSar(govde,cta,ok){
  if(govde.includes('data-prov="apple"')&&APPLE_SITE())appleWebHazirla().catch(()=>{});
  const ic=!!ob.provider,btn=cta?`<button class="btn wide" id="obN" ${ok?"":"disabled"}>${cta}</button>`:`<button id="obN" hidden></button>`;
  return `<div class="kp-bar"><button class="ob-back ${ic?"show":""}" id="obB">${IC.back}Geri</button></div><div class="step kp${ic?" kp-form":""}">${govde.includes(KAPI_CTA)?govde.replace(KAPI_CTA,()=>btn):govde+btn}</div>`;
}
// Kaydol ↔ Giriş yap. eposta=true: doğrudan yazı kutusu açılır, yazdığı kalır
function kapiGec(mod,eposta){
  clearInterval(kodSaat);Object.assign(ob,{kapi:mod==="giris"?"giris":"kaydol",step:0,provider:eposta?"eposta":null,kod:"",kodRef:null});
  try{if(ob.kapi==="kaydol")msfSay("kayitAc");track(ob.kapi==="giris"?"giris_ac":"kayit_secim_ac",{gecis:1})}catch(e){}
  drawOnb();$("#onb").scrollTop=0;
}
// Giriş kapısından girdi, hesap doğrulandı ama Kulis üyeliği yok
function kapiUyelikYok(){
  const em=ob.email,ad={google:"Google hesabıyla",apple:"Apple hesabıyla"}[ob.provider]||"e-postayla";
  $("#onb").hidden=false;$("#onb").classList.add("duz","kapi","kapi-ic");$("#onbIn").classList.remove("wel");
  $("#onbIn").innerHTML=`<div class="kp-bar"></div><div class="step kp kp-form"><h1>Bu ${ad} üyelik yok</h1>
    <p class="lead">${em?`<b>${esc(em)}</b> ile açılmış bir Kulis üyeliği bulamadık. `:""}İstersen şimdi kaydol, 30 saniye sürer. Daha önce üye olduysan başka bir hesap kullanmış olabilirsin.</p>
    <button class="btn wide" id="kpKay">Kaydol, devam et</button><button class="btn line wide" id="kpBas">Başka hesapla giriş yap</button></div>`;
  $("#onb").scrollTop=0;try{track("giris_uyelik_yok",{y:ob.provider})}catch(e){}
  $("#kpKay").onclick=()=>{ob.kapi="kaydol";try{msfSay("kayitAc")}catch(e){}kayitSur()};
  $("#kpBas").onclick=async()=>{$("#kpBas").disabled=true;$("#kpKay").disabled=true;try{await KDB.signOut()}catch(e){}
    Object.assign(ob,{email:"",ad:"",soyad:"",kim:"",codeSent:false,step:0,provider:null});
    if(MSF.on)misafirKayit("giris");else kapiGec("giris")};
}
/* ---- Ana sayfa: üye olmayana sağ üstte zil yerine "Giriş yap"; indirme bandı ve destek balonu biraz kaydırınca çıkar ---- */
function kapiUst(){try{
  const m=!!(REMOTE&&MSF.on&&!state.me),r=$(".top-r");let b=$("#topGir");document.documentElement.classList.toggle("msf-kapi",m);
  if(m&&!b&&r){b=document.createElement("button");b.id="topGir";b.type="button";b.className="top-gir";b.textContent="Giriş yap";b.onclick=()=>misafirKayit("giris");r.appendChild(b)}
  else if(!m&&b)b.remove()}catch(e){}}
{const rKp=render;render=function(){const r=rKp.apply(this,arguments);kapiUst();return r}}
{const bKp=misafirBitir;misafirBitir=function(){const r=bKp.apply(this,arguments);kapiUst();return r}} // giriş olur olmaz kalksın, çizimi beklemesin
addEventListener("scroll",()=>{if(scrollY>320)document.documentElement.classList.add("msf-kaydi")},{passive:true});
kapiUst();
