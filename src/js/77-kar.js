/* ============ KAR (kış, sınırlı süre) ============
   Ekranın üstünde usul usul yağan kar. Sadece görsel: dokunmayı engellemez, hiçbir şeyi değiştirmez.
   Ne zaman: 11 Aralık – 7 Ocak. Sohbet açıkken, bir pencere (sheet) açıkken, aramadayken ve sekme arka plandayken durur.
   "Hareketi azalt" açık olan cihazlarda hiç çalışmaz. Saniyede en fazla 30 kare. Tane sayısı ekran ALANINA göre. 3 katman: uzakta küçük ve yavaş, yakında iri, yumuşak kenarlı taneler (derinlik hissi). */
const KAR_BAS=Date.UTC(2026,11,10,21),KAR_SON=Date.UTC(2027,0,7,21);// Türkiye saatiyle 11 Aralık 00:00 – 8 Ocak 00:00
function karBaslat(){
  try{
    const simdi=Date.now();
    if(simdi<KAR_BAS||simdi>KAR_SON)return;
    if(window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches)return;
    if(document.documentElement.classList.contains("hafif"))return;// belleği az telefon (css/82-hafif.css)
    if(document.getElementById("karTuval"))return;
    const tv=document.createElement("canvas");tv.id="karTuval";tv.setAttribute("aria-hidden","true");document.body.appendChild(tv);
    const cx=tv.getContext("2d");if(!cx){tv.remove();return}
    let BUYUK=1,G=0,Y=0,O=1,taneler=[],son=0,iz=0;
    // 3 derinlik: uzak (küçük, yavaş), orta, yakın (iri, yumuşak kenarlı, daha hızlı ve az)
    const KAT=[{p:.55,r:[.6,1.3],v:[.25,.45],a:[.35,.7]},{p:.33,r:[1.4,2.6],v:[.55,.9],a:[.55,.9]},{p:.12,r:[3.2,6.5],v:[1,1.6],a:[.35,.6]}];
    const ara=a=>a[0]+Math.random()*(a[1]-a[0]);
    const boyut=()=>{const o=Math.min(window.devicePixelRatio||1,1.5),g=innerWidth,y=tv.clientHeight||innerHeight;if(o===O&&g===G&&y===Y&&taneler.length)return;/* boy aynıysa tuval silinmesin */O=o;G=g;Y=y;tv.width=Math.round(G*O);tv.height=Math.round(Y*O);cx.setTransform(O,0,0,O,0,0);
      const n=Math.max(30,Math.min(170,Math.round(G*Y/12000)));BUYUK=G>=900?1.35:1;while(taneler.length<n)taneler.push(yeni(true));taneler.length=n};
    const yeni=ilk=>{const u=Math.random(),k=u<KAT[0].p?0:u<KAT[0].p+KAT[1].p?1:2,L=KAT[k];
      return {k,x:Math.random()*G,y:ilk?Math.random()*Y:-10,r:ara(L.r)*BUYUK,h:ara(L.v),s:Math.random()*Math.PI*2,w:.4+Math.random()*.8,a:ara(L.a)}};
    const durmali=()=>document.hidden||document.documentElement.classList.contains("aciliyor")||document.documentElement.classList.contains("anlik")||document.documentElement.classList.contains("pc")||(document.getElementById("chat")||{}).classList?.contains("open")||(document.getElementById("scrim")||{}).classList?.contains("open")||(typeof CALL!=="undefined"&&CALL&&CALL.id);
    // (22 Aralık 2026) telefonu yormasın: iri tanelerin yumuşak kenarı bir kez çizilip kopyalanır (eskiden her tane için her karede
    // yeniden hesaplanıyordu), kar dururken (sohbet, pencere, arka plan) ekran döngüsü de durur, yarım saniyede bir bakılır.
    const DAMGA={};const damga=renk=>DAMGA[renk]||(DAMGA[renk]=(()=>{const s=document.createElement("canvas");s.width=s.height=32;const c=s.getContext("2d"),g=c.createRadialGradient(16,16,0,16,16,16);
      g.addColorStop(0,`rgba(${renk},1)`);g.addColorStop(.55,`rgba(${renk},.6)`);g.addColorStop(1,`rgba(${renk},0)`);c.fillStyle=g;c.fillRect(0,0,32,32);return s})());
    // üye Hızlandır dedi (h16-hizlandir.js): kar kalkar, döngü biter
    const hizli=()=>{if(!document.documentElement.classList.contains("hafif"))return false;clearTimeout(bekT);tv.remove();removeEventListener("resize",boyut);return true};
    let bekT=0;const uyan=()=>{clearTimeout(bekT);if(hizli())return;if(durmali()){bekT=setTimeout(uyan,500);return}son=performance.now();iz=requestAnimationFrame(ciz)};
    const ciz=t=>{
      if(hizli())return;
      if(durmali()){if(tv.style.opacity!=="0"){tv.style.opacity="0";cx.clearRect(0,0,G,Y)}bekT=setTimeout(uyan,500);return}
      iz=requestAnimationFrame(ciz);
      if(t-son<33)return;const dt=Math.min(3,(t-son)/16.7);son=t;
      tv.style.opacity="1";
      {const onb=document.getElementById("onb");const z=onb&&!onb.hidden&&getComputedStyle(onb).display!=="none"?"61":"19";if(tv.style.zIndex!==z)tv.style.zIndex=z}// karşılama ekranında da yağsın
      const acik=document.documentElement.getAttribute("data-theme")==="light";
      cx.clearRect(0,0,G,Y);const renk=acik?"150,170,200":"240,245,255";
      for(const k of taneler){
        k.s+=.015*dt;k.y+=k.h*dt;k.x+=Math.sin(k.s)*.35*k.w*dt;
        if(k.y>Y+10||k.x<-12||k.x>G+12)Object.assign(k,yeni(false));
        const a=k.a*(acik?.75:1);
        if(k.k===2){cx.globalAlpha=a;cx.drawImage(damga(renk),k.x-k.r,k.y-k.r,k.r*2,k.r*2);cx.globalAlpha=1;continue}
        cx.fillStyle=acik?`rgba(120,140,170,${a*.8})`:`rgba(${renk},${a})`;
        cx.beginPath();cx.arc(k.x,k.y,k.r,0,Math.PI*2);cx.fill();
      }
      cx.globalAlpha=1;
    };
    boyut();addEventListener("resize",boyut,{passive:true});
    iz=requestAnimationFrame(ciz);
    // süre dolunca kendini kaldırır (uygulama günlerce açık kalırsa)
    setTimeout(()=>{try{cancelAnimationFrame(iz);clearTimeout(bekT);tv.remove();removeEventListener("resize",boyut)}catch(e){}},Math.max(0,Math.min(KAR_SON-simdi,2147e6)));
  }catch(e){}
}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",()=>setTimeout(karBaslat,1200));else setTimeout(karBaslat,1200);
