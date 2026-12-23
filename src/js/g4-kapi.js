// Kaydol / Giriş yap ekranları (23 Ara 2026): yeni gelen ile eski üye ayrı kapıdan girer.
const KAPI={mod:"kaydol"};
const EPOSTA_SVG=`<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2.5"/><path d="M3.5 7l8.5 6 8.5-6"/></svg>`;
// Apple: uygulamada her zaman, sitede sadece iPhone/iPad'de
const KAPI_APPLE=()=>!IN_WEBVIEW&&(IOS_APP()||(typeof isIOS==="function"&&isIOS()));
function kapiGovde(mod){
  const k=mod==="kaydol",son=k?"kaydol":"giriş yap";
  const ap=KAPI_APPLE()?`<button class="kp-b kp-dolu" data-prov="apple">${APPLE_SVG}<span>Apple ile ${son}</span></button>`:"";
  const go=IN_WEBVIEW?`<button class="kp-b" data-prov="google">${GOOGLE_SVG}<span>Google için ${IS_IPHONE?"Safari":"Chrome"}'da aç</span></button>`:`<button class="kp-b kp-dolu" data-prov="google">${GOOGLE_SVG}<span>Google ile ${son}</span></button>`;
  const ep=`<button class="kp-b${IN_WEBVIEW?" kp-dolu":""}" data-prov="eposta">${EPOSTA_SVG}<span>${k?"E-posta ile kaydol":"E-posta ya da takma adla gir"}</span></button>`;
  return `<div class="kp">
    <div class="kp-ust"><img class="kp-logo" src="icons/icon-192.png" width="68" height="68" alt="Kulis">
      <h1>${k?"Kulis'e katıl":"Tekrar hoş geldin"}</h1>
      <p>${k?"Adın görünmez, herkes takma adını görür.":"Üye olurken hangisini kullandıysan onunla gir."}</p></div>
    <div class="kp-yol">${IN_WEBVIEW?ep+go:ap+go+ep}</div>
    ${k?"":`<button class="kp-lnk" data-prov="kod">Başka telefonumdan aldığım kodla gir</button>`}
    <div class="kp-alt"><p class="kp-gec">${k?"Zaten üye misin?":"Hesabın yok mu?"} <button data-kapi="${k?"giris":"kaydol"}">${k?"Giriş yap":"Kaydol"}</button></p>
      <p class="kp-yasal">Devam edersen <a href="kosullar.html" data-legal="kosullar">kullanım koşullarını</a> kabul etmiş olursun. Verilerin için <a href="gizlilik.html" data-legal="kvkk">KVKK aydınlatma metnine</a> bakabilirsin.</p></div></div>`;
}
function kapiEposta(mod){
  const k=mod==="kaydol";
  return `<div class="kp kp-form"><h1>${k?"E-posta adresin":"E-postan ya da takma adın"}</h1>
    <p>${k?"6 haneli bir kod göndereceğiz, onu yazınca hesabın açılacak. Şifre yok.":"Hesabındaki e-postaya 6 haneli bir kod göndereceğiz. Şifre yok."}</p>
    <input class="city-search" id="kim" ${k?'type="email" inputmode="email" autocomplete="email"':'autocomplete="username"'} autocapitalize="none" autocorrect="off" spellcheck="false" maxlength="80" aria-label="${k?"E-posta adresin":"E-postan ya da takma adın"}" placeholder="${k?"ornek@gmail.com":""}">
    <button class="btn wide" id="obN" disabled>Kod gönder</button>
    <p class="kp-not">E-postan gizli kalır, hiçbir üye göremez.</p></div>`;
}
function kapiCiz(mod,eposta){
  KAPI.mod=mod;$("#onb").hidden=false;$("#onb").classList.add("kapi");$("#onbIn").classList.remove("wel");
  $("#onbIn").innerHTML=`<div class="kp-bar"><button class="ib" id="kpGeri" aria-label="Geri">${eposta?IC.back:IC.close}</button></div>`+(eposta?kapiEposta(mod):kapiGovde(mod));
  document.querySelectorAll("#onbIn [data-kapi]").forEach(b=>b.onclick=()=>kapiCiz(b.dataset.kapi));
}
// Misafirken sağ üstte zil yerine "Giriş yap"
function kapiUst(){const m=!!(MSF.on&&!state.me);document.documentElement.classList.toggle("msf-kapi",m);let b=$("#topGir");
  if(m&&!b){b=document.createElement("button");b.id="topGir";b.className="top-gir";b.textContent="Giriş yap";b.onclick=()=>kapiCiz("giris");$(".top-r").appendChild(b)}else if(!m&&b)b.remove()}
addEventListener("scroll",()=>{if(scrollY>320)document.documentElement.classList.add("msf-kaydi")},{passive:true});
