/* ============ KULİS KAMERASI (23 Aralık 2026) ============
   Şikâyet: "sitede kamerayla çekince fotoğraf ters çıkıyor". Telefonun kendi kamerası ön kamerayı ekranda ayna gibi gösterip dosyayı
   düz veriyor; dosyaya bakıp ön kameradan mı geldiği anlaşılamıyor. Bu yüzden anlık çekim Kulis'in kendi ekranında yapılır:
   ön kamerada fotoğraf ekranda göründüğü gibi (aynalı) çıkar, arka kamerada düz kalır. Galeriden seçilene hiç dokunulmaz.
   fotoKaynak(galeri, bitti, secenek): dokunmatik cihazda "Fotoğraf çek / Galeriden seç" sorar, bilgisayarda doğrudan dosya seçtirir. */
const KM={akis:null,no:0,yon:"user",kapat:null};
const kameraVar=()=>{try{return matchMedia("(pointer:coarse)").matches&&!!(navigator.mediaDevices&&navigator.mediaDevices.getUserMedia)}catch(e){return false}};
const KM_GALERI='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><rect x="3" y="4" width="18" height="16" rx="3"/><circle cx="8.5" cy="9.5" r="1.7"/><path d="M4 18l5.5-5 3.5 3 3-2.5 4.5 4"/></svg>';
const KM_CEVIR='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M20 11a8 8 0 0 0-14-4.5L4 8.5M4 4v4.5h4.5M4 13a8 8 0 0 0 14 4.5l2-2M20 20v-4.5h-4.5"/></svg>';
function fotoKaynak(galeri,bitti,sec={}){
  if(!kameraVar()){galeri();return}
  const eski=$("#kmSec");if(eski)eski.remove();
  try{document.activeElement&&document.activeElement.blur()}catch(e){}
  const g=document.createElement("div");g.className="cf-scrim";g.id="kmSec";g.setAttribute("role","dialog");g.setAttribute("aria-modal","true");g.setAttribute("aria-label","Fotoğraf ekle");
  g.innerHTML=`<div class="cf km-sec"><h2>Fotoğraf ekle</h2><div class="menu"><button id="kmCekSec">${IC.camera}Fotoğraf çek</button><button id="kmGalSec">${KM_GALERI}${sec.video?"Galeriden fotoğraf ya da video seç":"Galeriden seç"}</button></div></div>`;
  g.onclick=e=>{if(e.target===g)g.remove()};document.body.appendChild(g);
  g.querySelector("#kmCekSec").onclick=()=>{g.remove();kameraAc(galeri,bitti,sec.yon||"user")};
  g.querySelector("#kmGalSec").onclick=()=>{g.remove();galeri()};
}
function kameraBirak(){KM.no++;if(KM.akis){try{KM.akis.getTracks().forEach(t=>t.stop())}catch(e){}KM.akis=null}}
function kameraAc(galeri,bitti,yon){
  if(KM.kapat)KM.kapat();KM.yon=yon;
  const g=document.createElement("div");g.id="kmOn";g.className="md-on km-on";g.setAttribute("role","dialog");g.setAttribute("aria-modal","true");g.setAttribute("aria-label","Fotoğraf çek");
  g.innerHTML=`<div class="md-ust"><button class="md-x" id="kmX" aria-label="Kapat">${IC.close}</button></div>
    <div class="md-gorsel km-goruntu"><video playsinline autoplay muted></video><span class="md-don" role="status" aria-label="Kamera açılıyor"></span>
      <div class="km-olmadi" id="kmOlmadi" hidden><p></p><button class="btn" id="kmGal">Galeriden seç</button></div></div>
    <div class="km-alt"><i></i><button class="km-cek" id="kmCek" aria-label="Fotoğrafı çek" disabled></button><button class="km-cevir" id="kmCevir" aria-label="Diğer kameraya geç" hidden>${KM_CEVIR}</button></div>`;
  document.body.appendChild(g);
  const q=s=>g.querySelector(s),v=q("video"),cek=q("#kmCek"),cevir=q("#kmCevir");let ayna=false,cekiyor=false,acikMi=true;
  const kapat=KM.kapat=()=>{if(!acikMi)return;acikMi=false;KM.kapat=null;kameraBirak();v.srcObject=null;g.remove();removeEventListener("keydown",esk,true);document.removeEventListener("visibilitychange",gorunum)};
  const esk=e=>{if(e.key==="Escape"){e.preventDefault();e.stopPropagation();kapat()}};addEventListener("keydown",esk,true);
  const olmadi=e=>{
    const izin=e&&(e.name==="NotAllowedError"||e.name==="SecurityError");
    q("#kmOlmadi p").textContent=izin?"Kameraya izin verilmemiş. Telefonunun ayarlarından Kulis'e ya da tarayıcına kamera izni verirsen buradan çekebilirsin.":"Kamera açılamadı. Başka bir uygulama kullanıyor olabilir. Biraz sonra tekrar dene ya da galeriden seç.";
    q("#kmOlmadi").hidden=false;q(".md-don").hidden=true;cek.disabled=true;cevir.hidden=true};
  const baslat=async()=>{
    kameraBirak();const no=KM.no;cek.disabled=true;q(".md-don").hidden=false;q("#kmOlmadi").hidden=true;
    let s;const gor={width:{ideal:1920},height:{ideal:1440}};
    try{s=await navigator.mediaDevices.getUserMedia({video:{facingMode:{ideal:KM.yon},...gor},audio:false})}
    catch(e){if(no===KM.no&&acikMi)olmadi(e);return}
    if(no!==KM.no||!acikMi){s.getTracks().forEach(t=>t.stop());return}// beklerken kapatıldı: kamera açık kalmasın
    KM.akis=s;const iz=s.getVideoTracks()[0];let y="";try{y=iz.getSettings().facingMode||""}catch(e){}
    // istenen kamera telefonda yoksa başka kamera açılır: aynalamaya istenen değil, gerçekten açılan kamera karar verir
    if(y==="user"||y==="environment")KM.yon=y;ayna=KM.yon==="user";
    v.classList.toggle("km-ayna",ayna);v.srcObject=s;
    // görüntü gelince çekilebilir. play() beklenmez: bazı iPhone'larda görüntü gelse de cevap vermeyebiliyor, buton kapalı kalırdı
    const hazir=()=>{if(no===KM.no&&acikMi&&!cekiyor&&v.videoWidth&&v.readyState>=2){q(".md-don").hidden=true;cek.disabled=false}};
    v.onloadeddata=v.onplaying=v.ontimeupdate=v.onresize=hazir;const oyn=v.play();if(oyn&&oyn.catch)oyn.catch(()=>{});
    iz.onended=()=>{if(KM.akis===s&&acikMi&&!document.hidden)baslat()};
    try{const l=(await navigator.mediaDevices.enumerateDevices()).filter(d=>d.kind==="videoinput");if(no===KM.no&&acikMi)cevir.hidden=l.length<2}catch(e){}
  };
  // başka uygulamaya geçince kamera bırakılır, dönünce yeniden açılır
  const gorunum=()=>{if(document.hidden){if(KM.akis){kameraBirak();cek.disabled=true}}else if(!KM.akis&&q("#kmOlmadi").hidden&&!cekiyor)baslat()};
  document.addEventListener("visibilitychange",gorunum);
  q("#kmX").onclick=kapat;
  q("#kmGal").onclick=()=>{kapat();galeri()};
  cevir.onclick=()=>{if(cek.disabled)return;KM.yon=KM.yon==="user"?"environment":"user";baslat()};
  cek.onclick=async()=>{
    const w=v.videoWidth,h=v.videoHeight;if(cekiyor||!w||!KM.akis)return;cekiyor=true;cek.disabled=true;
    try{
      const k=Math.min(1,1600/Math.max(w,h)),cv=document.createElement("canvas");cv.width=Math.round(w*k);cv.height=Math.round(h*k);
      const x=cv.getContext("2d");if(ayna){x.translate(cv.width,0);x.scale(-1,1)}x.drawImage(v,0,0,cv.width,cv.height);v.pause();
      const b=await new Promise(r=>cv.toBlob(r,"image/jpeg",.88));if(!b)throw new Error("boş");
      b._w=cv.width;b._h=cv.height;b._kucuk=1600;cv.width=cv.height=0;// shrinkImg tekrar küçültmesin
      if(!acikMi)return;
      track("kamera_cek",{yon:KM.yon});kapat();bitti(b);
    }catch(e){cekiyor=false;if(acikMi){toast("Fotoğraf çekilemedi, bir daha dene");baslat()}}
  };
  track("kamera_ac");baslat();
}
// Arama gelirse kamera bırakılır: görüntülü arama aynı kamerayı kullanacak
{const siK=showIncoming;showIncoming=function(){const r=siK.apply(this,arguments);try{if(CALL.phase==="incoming"&&KM.kapat)KM.kapat()}catch(e){}return r}}
