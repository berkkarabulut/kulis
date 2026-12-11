/* ============ ALTTAN AÇILAN PENCEREYİ ELLE AŞAĞI KAYDIRIP KAPATMA ============
   Alttan açılan bütün pencereler (#sheet: paylaş, profil, yorumlar, menüler… ve misafir kayıt penceresi) parmağı takip eder:
   - Pencere en üstteyken aşağı çekince pencere parmakla birlikte iner, arkadaki karartma da açılır.
   - Bırakınca: yeterince çekildiyse (yüksekliğin ~%30'u ya da 130 px) veya hızlıca aşağı fırlatıldıysa kapanır;
     yoksa yumuşakça yerine döner. Çekerken kendi kendine kapanmaz.
   - İçerik kaydırılmışsa önce içerik yukarı kayar; pencere ancak en üstteyken iner. Tutamaç ve başlık bölgesinden her zaman çekilebilir.
   - Yazı kutularında, kaydırıcılarda ve yatay kaydırmalarda devreye girmez.
   - Kapanmayı engelleyen pencerelerde (kaydedilmemiş yazı uyarısı gibi) var olan uyarı aynen çalışır. */
const APK={el:null,kap:null,x0:0,y0:0,dy:0,yon:null,ust:false,izler:[],h:0};
function apkPanel(t){
  if(!t||!t.closest)return null;
  const s=t.closest("#sheet");if(s&&$("#scrim").classList.contains("open"))return {el:s,arka:$("#scrim"),kapat:()=>{tryCloseSheet();return !$("#scrim").classList.contains("open")}};
  const m=t.closest("#msfDuvar .msf-kart");if(m)return {el:m,arka:$("#msfDuvar"),kapat:()=>{const x=m.querySelector(".msf-x");if(x)x.click();return !document.body.contains(m)}};
  return null;
}
function apkYasak(t){return !!(t.closest&&t.closest('input,textarea,select,[contenteditable="true"],input[type=range],.no-drag,[data-no-drag]'))}
function apkUstBolge(p,t){// tutamaç ve başlık: içerik kaydırılmış olsa da çekilebilir
  const r=p.el.getBoundingClientRect();return !!(t.closest&&t.closest(".grab,.sh-kb,.sheet-head"))||(APK.y0-r.top<44);
}
function apkBasla(x,y,t){
  if(APK.el)return;const p=apkPanel(t);if(!p||apkYasak(t))return;
  APK.p=p;APK.x0=x;APK.y0=y;APK.dy=0;APK.yon=null;APK.izler=[[performance.now(),y]];
  APK.ust=apkUstBolge(p,t);APK.bekle=true;
}
function apkHareket(x,y,e){
  if(!APK.bekle&&!APK.el)return;
  const dx=x-APK.x0,dy=y-APK.y0;
  if(APK.bekle){
    if(Math.abs(dx)<8&&Math.abs(dy)<8)return;
    APK.bekle=false;
    const p=APK.p,enUstte=p.el.scrollTop<=0;
    // sadece aşağı doğru, dikey ve (en üstteyken ya da başlıktan) başlayan çekiş
    if(!(dy>0&&Math.abs(dy)>Math.abs(dx)*1.2&&(enUstte||APK.ust))){APK.p=null;return}
    APK.el=p.el;APK.h=p.el.getBoundingClientRect().height||600;// y0 dokunulan yerde kalır: pencere parmağın altında durur
    p.el.style.transition="none";p.arka.style.transition="none";p.el.classList.add("apk-surukle");
  }
  if(!APK.el)return;
  if(e&&e.cancelable)e.preventDefault();
  APK.dy=Math.max(0,y-APK.y0);
  const now=performance.now();APK.izler.push([now,y]);while(APK.izler.length>2&&now-APK.izler[0][0]>100)APK.izler.shift();
  APK.el.style.transform=`translate3d(0,${APK.dy}px,0)`;
  APK.p.arka.style.backgroundColor=`rgba(var(--zemin-rgb),${(0.7*(1-Math.min(1,APK.dy/APK.h))).toFixed(3)})`;
}
function apkSifirla(el,arka){el.style.transition="";el.style.transform="";el.classList.remove("apk-surukle");if(arka){arka.style.transition="";arka.style.backgroundColor=""}}
function apkBitir(){
  if(!APK.el){APK.p=null;APK.bekle=false;return}
  const el=APK.el,p=APK.p,dy=APK.dy,h=APK.h;APK.el=null;APK.p=null;APK.bekle=false;
  const iz=APK.izler,a=iz[0],b=iz[iz.length-1];const hiz=b&&a&&b[0]>a[0]?(b[1]-a[1])/(b[0]-a[0]):0;// px/ms
  const kapan=dy>Math.min(Math.max(130,h*.3),h*.6)||(hiz>.5&&dy>40);
  if(kapan){
    el.style.transition="transform .22s cubic-bezier(.3,.6,.4,1)";p.arka.style.transition="background-color .22s";
    el.style.transform="translate3d(0,100%,0)";p.arka.style.backgroundColor="rgba(var(--zemin-rgb),0)";
    setTimeout(()=>{let kapandi=false;try{kapandi=p.kapat()}catch(e){}
      if(kapandi){apkSifirla(el,p.arka);try{track("pencere_kaydir_kapat")}catch(e){}}
      else{// kapanmayı reddetti (ör. kaydedilmemiş yazı): yerine dön
        el.style.transition="transform .28s cubic-bezier(.2,.8,.2,1)";p.arka.style.transition="background-color .28s";el.style.transform="";p.arka.style.backgroundColor="";
        setTimeout(()=>apkSifirla(el,p.arka),300)}},210);
  }else{
    el.style.transition="transform .28s cubic-bezier(.2,.8,.2,1)";p.arka.style.transition="background-color .28s";
    el.style.transform="";p.arka.style.backgroundColor="";setTimeout(()=>{if(!APK.el)apkSifirla(el,p.arka)},300);
  }
}
// dokunmatik (telefon): preventDefault için pasif olmayan dinleyici
document.addEventListener("touchstart",e=>{if(e.touches.length!==1){apkBitir();return}const t=e.touches[0];apkBasla(t.clientX,t.clientY,e.target)},{passive:true});
document.addEventListener("touchmove",e=>{if(!APK.bekle&&!APK.el)return;const t=e.touches[0];if(t)apkHareket(t.clientX,t.clientY,e)},{passive:false});
document.addEventListener("touchend",apkBitir,{passive:true});
document.addEventListener("touchcancel",apkBitir,{passive:true});
// fare (bilgisayar): sadece tutamaç/başlıktan tutup çekince
document.addEventListener("mousedown",e=>{if(e.button!==0)return;const p=apkPanel(e.target);if(!p)return;APK.y0=e.clientY;if(!apkUstBolge(p,e.target))return;apkBasla(e.clientX,e.clientY,e.target)});
document.addEventListener("mousemove",e=>{if(APK.bekle||APK.el)apkHareket(e.clientX,e.clientY,e)});
document.addEventListener("mouseup",apkBitir);
// pencere yeniden açılınca eski sürükleme izi kalmasın
{const osK=openSheet;openSheet=function(){try{const s=$("#sheet");if(s&&!APK.el)apkSifirla(s,$("#scrim"))}catch(e){}return osK.apply(this,arguments)}}
