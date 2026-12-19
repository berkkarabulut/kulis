/* ============ ANDROID → GOOGLE PLAY YÖNLENDİRMESİ (19 Aralık 2026) ============
   Kulis Android uygulaması Google Play'de yayında. Android telefondan tarayıcıyla girenler uygulamaya yönlendirilir:
   - Reklamdan / sosyal medyadan gelen (bu açılışta ?k= linkiyle geldi ya da Instagram/Facebook/TikTok içi tarayıcı):
     19 Aralık 23:30'dan beri tam ekran YOK (reklamdan gelenler tam ekranda çıkıp gidiyordu, üye kaybı).
     Web'den direkt devam ederler; isteyen alttaki ince "İndir" bandıyla uygulamayı indirir. playEkranAc() duruyor, kullanılmıyor.
   - Google'dan ya da doğrudan gelen: altta ince "Kulis Google Play'de · İndir" bandı. Kapatılırsa 3 gün çıkmaz.
     (Google arama sonucundan gelene içeriği kapatan tam ekran gösterilmez: Google bunu cezalandırıyor.)
   - iPhone, bilgisayar, Kulis uygulamasının içi, arama motoru botları: hiçbir şey görmez.
   Sayaçlar (huni, tekil kişi): playEkran, playBant, playTik, playWeb. Meta'ya "PlayYonlendirme" özel olayı gider. */
const PLAY_ID="com.kulistr.app";
const playAndroid=()=>{try{const u=navigator.userAgent||"";return /Android/i.test(u)&&!/bot|crawl|spider|Lighthouse|Google-InspectionTool|HeadlessChrome/i.test(u)}catch(e){return false}};
const playUygulamada=()=>{try{return (typeof IS_CAP!=="undefined"&&IS_CAP)||(typeof IN_APP!=="undefined"&&IN_APP)}catch(e){return false}};
const playSosyal=()=>{try{return /Instagram|FBAN|FBAV|FB_IAB|FBIOS|TikTok|musical_ly|BytedanceWebview/i.test(navigator.userAgent||"")}catch(e){return false}};
const playReklamdan=()=>{try{return !!(typeof KAYNAK_YENI!=="undefined"&&KAYNAK_YENI)||playSosyal()}catch(e){return false}};
// Play linki: hangi kaynaktan geldiği Play Console'da görünsün diye referrer eklenir.
function playLink(yer){
  let k="dogrudan";try{k=kaynakAl()||(playSosyal()?"sosyal":"dogrudan")}catch(e){}
  const ref=encodeURIComponent("utm_source=kulistr&utm_medium="+yer+"&utm_campaign="+k);
  const web="https://play.google.com/store/apps/details?id="+PLAY_ID+"&referrer="+ref;
  // Play Store uygulaması doğrudan açılsın (Instagram içi tarayıcıda da); açılamazsa Play'in web sayfası
  return "intent://details?id="+PLAY_ID+"&referrer="+ref+"#Intent;scheme=market;package=com.android.vending;S.browser_fallback_url="+encodeURIComponent(web)+";end";
}
function playSay(olay){try{if(typeof msfSay==="function")msfSay(olay)}catch(e){}try{track("play_"+olay)}catch(e){}}
function playTiklandi(yer){
  playSay("playTik");
  try{if(window.fbq)fbq("trackCustom","PlayYonlendirme",{yer,kaynak:(kaynakAl&&kaynakAl())||"dogrudan"})}catch(e){}
}
const PLAY_SS="kulis_play_ekran",PLAY_BANT="kulis_play_bant";
function playEkranAc(){
  if(document.querySelector(".uyg-ac,.ply-ekran"))return false;
  try{if(sessionStorage.getItem(PLAY_SS))return false;sessionStorage.setItem(PLAY_SS,"1")}catch(e){}
  const d=document.createElement("div");d.className="uyg-ac ply-ekran";d.setAttribute("role","dialog");d.setAttribute("aria-modal","true");d.setAttribute("aria-label","Kulis uygulamasını indir");
  d.innerHTML=`<div class="uyg-ac-kart"><img class="uyg-ac-k" src="icons/icon-192.png" width="64" height="64" alt="Kulis"><h2>Kulis artık Google Play'de</h2><p>Android uygulamamız yayında. Ücretsiz indir, 30 saniyede üye ol. Üyeysen hesabınla aynen devam edersin.</p><ul class="msf-guven ply-guven"><li>Adın görünmez</li><li>Şifre yok</li><li>30 saniye</li></ul><a class="uyg-ac-btn ply-indir" rel="noopener"><svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path fill="currentColor" d="M4 3.5v17a1 1 0 0 0 1.5.86l14.6-8.5a1 1 0 0 0 0-1.72L5.5 2.64A1 1 0 0 0 4 3.5z"/></svg>Google Play'den indir</a><button class="uyg-ac-ikinci ply-web" type="button">Web'den devam et</button></div>`;
  d.querySelector(".ply-indir").setAttribute("href",playLink("tam_ekran"));
  d.querySelector(".ply-indir").addEventListener("click",()=>playTiklandi("tam_ekran"));
  d.querySelector(".ply-web").addEventListener("click",()=>{playSay("playWeb");d.remove()});
  document.body.appendChild(d);playSay("playEkran");
  return true;
}
function playBantAc(){
  if(document.querySelector(".ply-bant,.uyg-ac"))return;
  try{const t=+localStorage.getItem(PLAY_BANT)||0;if(Date.now()-t<3*864e5)return}catch(e){}
  const b=document.createElement("div");b.className="ply-bant";b.setAttribute("role","region");b.setAttribute("aria-label","Kulis Android uygulaması");
  b.innerHTML=`<img src="icons/icon-192.png" width="34" height="34" alt=""><span class="ply-bant-y"><b>Kulis Google Play'de</b><small>Ücretsiz, 30 saniyede üye ol</small></span><a class="ply-bant-btn" rel="noopener">İndir</a><button class="ply-bant-x" type="button" aria-label="Kapat"><svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg></button>`;
  b.querySelector(".ply-bant-btn").setAttribute("href",playLink("bant"));
  b.querySelector(".ply-bant-btn").addEventListener("click",()=>playTiklandi("bant"));
  b.querySelector(".ply-bant-x").addEventListener("click",()=>{try{localStorage.setItem(PLAY_BANT,String(Date.now()))}catch(e){}b.remove()});
  document.body.appendChild(b);playSay("playBant");
}
function playBaslat(){
  if(!playAndroid()||playUygulamada())return;
  // giriş bağlantısı / Google dönüşü sürerken araya girme
  try{if(/[?&](oobCode|apiKey|mode)=/.test(location.search))return;if(Date.now()-(+sessionStorage.getItem("kulis_gr")||0)<15*6e4)return}catch(e){}
  // Reklamdan gelene de tam ekran yok: herkes ince bandı görür (kayıt ekranı açıkken bant zaten beklemede).
  // Bant, kayıt/giriş ekranı (#onb), çerez bandı ya da üyelik penceresi açıkken gösterilmez: kayıt akışına asla binmesin.
  // Bunlar kapanınca (misafir akışa geçti ya da üye giriş yaptı) çıkar.
  let n=0;const bekle=()=>{if(++n>600)return;const onb=document.getElementById("onb");
    const mesgul=(onb&&!onb.hidden)||document.getElementById("ckb")||document.getElementById("msfDuvar")||document.querySelector(".scrim.open,.uyg-ac,#remLoad:not([hidden])");
    if(mesgul){setTimeout(bekle,1000);return}playBantAc()};
  setTimeout(bekle,2500);
}
try{if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",()=>setTimeout(playBaslat,400));else setTimeout(playBaslat,400)}catch(e){}
