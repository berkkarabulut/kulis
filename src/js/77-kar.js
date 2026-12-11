/* ============ KAR (kış, sınırlı süre) ============
   Ekranın üstünde usul usul yağan kar. Sadece görsel: dokunmayı engellemez, hiçbir şeyi değiştirmez.
   Ne zaman: 11 Aralık – 7 Ocak. Sohbet açıkken, bir pencere (sheet) açıkken, aramadayken ve sekme arka plandayken durur.
   "Hareketi azalt" açık olan cihazlarda hiç çalışmaz. Saniyede en fazla 30 kare. Tane sayısı ekran ALANINA göre (bilgisayarda da telefondaki kadar sık), geniş ekranda taneler biraz daha iri. */
const KAR_BAS=Date.UTC(2026,11,10,21),KAR_SON=Date.UTC(2027,0,7,21);// Türkiye saatiyle 11 Aralık 00:00 – 8 Ocak 00:00
function karBaslat(){
  try{
    const simdi=Date.now();
    if(simdi<KAR_BAS||simdi>KAR_SON)return;
    if(window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches)return;
    if(document.getElementById("karTuval"))return;
    const tv=document.createElement("canvas");tv.id="karTuval";tv.setAttribute("aria-hidden","true");document.body.appendChild(tv);
    const cx=tv.getContext("2d");if(!cx){tv.remove();return}
    let BUYUK=1,G=0,Y=0,O=1,taneler=[],son=0,iz=0;
    const boyut=()=>{O=Math.min(window.devicePixelRatio||1,2);G=innerWidth;Y=innerHeight;tv.width=Math.round(G*O);tv.height=Math.round(Y*O);cx.setTransform(O,0,0,O,0,0);
      const n=Math.max(14,Math.min(110,Math.round(G*Y/24000)));BUYUK=G>=900?1.5:1;while(taneler.length<n)taneler.push(yeni(true));taneler.length=n};
    const yeni=ilk=>({x:Math.random()*G,y:ilk?Math.random()*Y:-6,r:(1+Math.random()*2.2)*BUYUK,h:.25+Math.random()*.55,s:Math.random()*Math.PI*2,a:.35+Math.random()*.45});
    const durmali=()=>document.hidden||(document.getElementById("chat")||{}).classList?.contains("open")||(document.getElementById("scrim")||{}).classList?.contains("open")||(typeof CALL!=="undefined"&&CALL&&CALL.id);
    const ciz=t=>{
      iz=requestAnimationFrame(ciz);
      if(t-son<33)return;const dt=Math.min(3,(t-son)/16.7);son=t;
      if(durmali()){if(tv.style.opacity!=="0"){tv.style.opacity="0";cx.clearRect(0,0,G,Y)}return}
      tv.style.opacity="1";
      {const onb=document.getElementById("onb");const z=onb&&!onb.hidden&&getComputedStyle(onb).display!=="none"?"61":"19";if(tv.style.zIndex!==z)tv.style.zIndex=z}// karşılama ekranında da yağsın
      const acik=document.documentElement.getAttribute("data-theme")==="light";
      cx.clearRect(0,0,G,Y);cx.fillStyle=acik?"rgb(120,140,170)":"rgb(238,243,255)";
      for(const k of taneler){
        k.s+=.012*dt;k.y+=k.h*dt;k.x+=Math.sin(k.s)*.28*dt;
        if(k.y>Y+6||k.x<-8||k.x>G+8)Object.assign(k,yeni(false));
        cx.globalAlpha=k.a*(acik?.55:1);cx.beginPath();cx.arc(k.x,k.y,k.r,0,Math.PI*2);cx.fill();
      }
      cx.globalAlpha=1;
    };
    boyut();addEventListener("resize",boyut,{passive:true});
    iz=requestAnimationFrame(ciz);
    // süre dolunca kendini kaldırır (uygulama günlerce açık kalırsa)
    setTimeout(()=>{try{cancelAnimationFrame(iz);tv.remove();removeEventListener("resize",boyut)}catch(e){}},Math.max(0,Math.min(KAR_SON-simdi,2147e6)));
  }catch(e){}
}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",()=>setTimeout(karBaslat,1200));else setTimeout(karBaslat,1200);
