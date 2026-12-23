/* ============ KAYDOL / GİRİŞ YAP KAPISI (23 Aralık 2026) ============
   Eskiden yeni gelen de eski üye de aynı "E-posta ile giriş" ekranına düşüyordu, Google arkada kalıyordu.
   Artık iki kapı var: ob.kapi "kaydol" ya da "giris". Adımların mantığı 32-kayit.js'te, buradakiler sadece ekranlar.
   - Kaydol kapısından giren eski üye hesabına girer.
   - Giriş kapısından giren ama üyeliği olmayan kişiye bunu ANCAK hesabın kendisinin olduğu kanıtlanınca (kod ya da Google/Apple)
     söyleriz. Kod istenirken söylenmez: başkasının mailini yazıp "Kulis'te üye mi" diye bakılamasın.
   - Instagram/TikTok içinde Google çalışmıyor: e-posta öne geçer.
   - Apple sadece iPhone uygulamasında çalışıyor, sadece orada görünür.
   - "E-posta ile giriş yap" yazısı ve "Kod gönder" App Store inceleme notunda geçiyor (magaza/app-store/metinler.md), değişirse not da değişmeli. */
const EPOSTA_SVG=`<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2.5"/><path d="M3.5 7l8.5 6 8.5-6"/></svg>`;
function kapiGovde(mod){
  const k=mod!=="giris",son=k?"kaydol":"giriş yap",b=(y,svg,yazi,dolu)=>`<button class="kp-b${dolu?" kp-dolu":""}" data-prov="${y}">${svg}<span>${yazi}</span></button>`;
  const ap=IOS_APP()?b("apple",APPLE_SVG,"Apple ile "+son,1):"";
  const go=IN_WEBVIEW?b("google",GOOGLE_SVG,`Google için ${IS_IPHONE?"Safari'de":"Chrome'da"} aç`,0):b("google",GOOGLE_SVG,"Google ile "+son,1);
  const ep=b("eposta",EPOSTA_SVG,"E-posta ile "+son,IN_WEBVIEW);
  return `<div class="kp-ust"><img class="kp-logo" src="icons/icon-192.png" width="68" height="68" alt="Kulis">
      <h1>${k?"Kulis'e katıl":"Tekrar hoş geldin"}</h1>
      <p>${k?"Adın görünmez, herkes takma adını görür.":"Üye olurken hangisini kullandıysan onunla gir."}</p></div>
    <div class="kp-yol">${IN_WEBVIEW?ep+go:ap+go+ep}</div>
    ${k?"":`<button class="kp-lnk" data-prov="kod">Başka telefonumdan aldığım kodla gir</button>`}
    <div class="kp-alt"><p class="kp-gec">${k?"Zaten üye misin?":"Hesabın yok mu?"} <button data-kapi="${k?"giris":"kaydol"}">${k?"Giriş yap":"Kaydol"}</button></p>
      <p class="kp-yasal">Devam edersen <a href="kosullar.html" data-legal="kosullar">kullanım koşullarını</a> kabul etmiş olursun. Verilerin için <a href="gizlilik.html" data-legal="kvkk">KVKK aydınlatma metnine</a> bakabilirsin.</p></div>`;
}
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
