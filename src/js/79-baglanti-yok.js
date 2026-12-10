/* ============ BAĞLANTI YOK ============
   İnternet kopunca ekranın üstünde ince bir bar: "Bağlantı yok". Bu sırada yazılan mesaj kaybolmaz: Firebase onu sıraya alır,
   bağlantı gelince kendisi gönderir (bar da bunu söyler). Bağlantı gelince bar kısa süre "Bağlantı geri geldi" yazıp kaybolur.
   Kısa kopmalar (2 saniyeden az) gösterilmez. */
let BY_ZAM=null,BY_ACIK=false;
function byBar(){let b=$("#byBar");if(!b){b=document.createElement("div");b.id="byBar";b.className="by-bar";b.setAttribute("role","status");b.setAttribute("aria-live","polite");document.body.appendChild(b)}return b}
function byKoptu(){
  clearTimeout(BY_ZAM);
  BY_ZAM=setTimeout(()=>{if(navigator.onLine!==false)return;BY_ACIK=true;const b=byBar();b.className="by-bar yok goster";
    b.innerHTML=`<i aria-hidden="true"></i><span><b>Bağlantı yok</b> · Yazdıkların kaybolmaz, bağlantı gelince gönderilir</span>`;track("baglanti_yok")},2000);
}
function byGeldi(){
  clearTimeout(BY_ZAM);if(!BY_ACIK)return;BY_ACIK=false;
  const b=byBar();b.className="by-bar var goster";b.innerHTML=`<i aria-hidden="true"></i><span><b>Bağlantı geri geldi</b></span>`;
  BY_ZAM=setTimeout(()=>{b.classList.remove("goster")},2200);
}
try{addEventListener("offline",byKoptu);addEventListener("online",byGeldi);if(navigator.onLine===false)byKoptu()}catch(e){}
