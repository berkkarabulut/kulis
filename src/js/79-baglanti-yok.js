/* ============ BAĞLANTI YOK ============
   İnternet kopunca ekranın üstünde ince bir bar: "Bağlantı yok". Bu sırada yazılan mesaj kaybolmaz: Firebase onu sıraya alır,
   bağlantı gelince kendisi gönderir (bar da bunu söyler). Bağlantı gelince bar kısa süre "Bağlantı geri geldi" yazıp kaybolur.
   Kısa kopmalar (2 saniyeden az) gösterilmez. */
let BY_ZAM=null,BY_GIZ=null,BY_ACIK=false;// BY_ZAM: kopma 2 sn sürerse göster, BY_GIZ: "geri geldi"yi gizle
function byBar(){let b=$("#byBar");if(!b){b=document.createElement("div");b.id="byBar";b.className="by-bar";b.setAttribute("role","status");b.setAttribute("aria-live","polite");document.body.appendChild(b)}return b}
function byKoptu(){
  clearTimeout(BY_ZAM);clearTimeout(BY_GIZ);
  BY_ZAM=setTimeout(()=>{if(navigator.onLine!==false)return;BY_ACIK=true;const b=byBar();b.className="by-bar yok goster";
    b.innerHTML=`<i aria-hidden="true"></i><span><b>Bağlantı yok</b> · Yazdıkların kaybolmaz, bağlantı gelince gönderilir</span>`;track("baglanti_yok")},2000);
}
function byGeldi(){
  clearTimeout(BY_ZAM);if(!BY_ACIK)return;BY_ACIK=false;clearTimeout(BY_GIZ);
  const b=byBar();b.className="by-bar var goster";b.innerHTML=`<i aria-hidden="true"></i><span><b>Bağlantı geri geldi</b></span>`;
  BY_GIZ=setTimeout(()=>{b.classList.remove("goster")},2200);
}
try{addEventListener("offline",byKoptu);addEventListener("online",byGeldi);if(navigator.onLine===false)byKoptu()}catch(e){}
