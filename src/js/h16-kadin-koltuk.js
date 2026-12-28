/* ============ KADINLARA KOLTUK KARTI (28 Aralık 2026) ============
   Site sahibi: "sadece kadınların önüne akışta çıksın, büyük dursun, her kadına 1 kez gözüksün, 48 saat canlıda kalsın sonra kalksın,
   küçük telefonda da tek sayfada tam görünsün".
   - Kadın üyede ve yöneticide (aynı gün istendi, ona da 1 kez), "Senin için" ve "Yeni"de, 1. itirafın altında. Erkeğe, misafire, aramada ve kategoride çıkmaz.
   - KK_KEZ (3) kez (29 Aralık: "3 mü olsa", 1 kez iken "direkt kayboldu, bulamadım bir daha" dendi): kartın yarıdan fazlası 1 saniye ekranda kalınca
     bir gösterim sayılır. O gösterim 30 dakika sürer: başka ekrana geçip dönünce ya da sayfa yenilenince kart yerinde durur. Çarpı bir daha getirmez.
     Gösterimler izlenen hikâyeler listesine (hk) yazılır (KK_ID, KK_ID-2, KK_ID-3), o yüzden başka cihazda görülen de sayılır.
   - KK_BIT geçince hiç çıkmaz, açık duruyorsa kalkar.
   - Boy: üst bar ile alt menü arasına sığana kadar kkSigdir sırayla küçültür (başlık tek satır, sıkı aralık, ara cümle gider, sahne kısalır).
   - Sayı değişirse KK_SAYI ile birlikte koltukları çizen pazarlama/tasarim/2026-12-28-kadin-koltuk/sahne.mjs de değişir (resimde o kadar koltuk var).
   f3-canli-ekran.js'ten önce yüklenir ki okurken sayfa kaymasın. Test: tests/site/kadin-koltuk.mjs */
const KK_ID="kk-koltuk-16",KK_SAYI=16,KK_BIT=Date.parse("2026-12-31T00:30:00+03:00");
const KK_KEZ=3,KK_SURE=30*6e4,KK_SON="kulis_kk_son",kkNo=i=>i?KK_ID+"-"+(i+1):KK_ID;
const kkKac=()=>{const g=hkGorOku();let n=0;for(let i=0;i<KK_KEZ;i++)if(g.has(kkNo(i)))n++;return n};
const kkSuruyor=()=>{const f=Date.now()-(+LS(KK_SON,0)||0);return f>=0&&f<KK_SURE};// bu cihazdaki son gösterim daha bitmedi
const KK={el:null,bitti:false,goruldu:false,t:0,kur:0,bek:0};
function kkGoster(){
  if(KK.bitti||Date.now()>=KK_BIT||!REMOTE||!R.uid||!kdAcik()||state.tab!=="akis"||state.cat!=="hepsi"||state.sort==="hafta"||(typeof ARA==="string"&&ARA)||(typeof MSF!=="undefined"&&MSF.on))return false;
  if(hkGorOku().has(KK_ID+"-x"))return false;// çarpıya bastı
  if(KK.goruldu||kkSuruyor())return true;
  if(kkKac()>=KK_KEZ)return false;
  // öbür cihazda gördü mü: hesabın kaydı gelsin. Yeni üyede kayıt hiç yoktur, 4 saniye beklenir
  if(!SNK.son){if(!KK.bek){KK.bek=Date.now();setTimeout(kkYerlestir,4100)}if(Date.now()-KK.bek<4000)return false}
  return true;
}
function kkKapat(){KK.bitti=true;hkGorYaz(KK_ID+"-x");clearTimeout(KK.t);if(KK.el)KK.el.remove()}
function kkKur(){
  const e=document.createElement("section");e.className="kltk";e.setAttribute("aria-label","Kulis'ten kadın üyelere");
  e.innerHTML=`<div class="kltk-s"><h3 class="kltk-b"><b>${KK_SAYI}</b> <span>koltuk artık boş.</span></h3><button type="button" class="kltk-x" aria-label="Kartı kapat">${IC.close}</button></div>
    <div class="kltk-m"><p class="kltk-p">Kurallarımıza uymayan <span>${KK_SAYI} kişinin</span> hesabını kapattık.</p><p class="kltk-v">Senin rahat etmediğin yerde biz de edemeyiz.</p>
    <button type="button" class="kltk-a">Seni rahatsız eden biri mi var? Bize anlat</button><p class="kltk-g">Bu kartı sadece kadın üyelerimiz görüyor 💜</p></div>`;
  e.querySelector(".kltk-x").addEventListener("click",()=>{track("kadin_koltuk",{o:"kapat"});kkKapat()});
  e.querySelector(".kltk-a").addEventListener("click",()=>{track("kadin_koltuk",{o:"anlat"});showBizeAnlat()});
  const gordu=()=>{if(document.hidden||!e.isConnected||KK.goruldu)return;KK.goruldu=true;if(kkSuruyor())return;const n=kkKac();if(n<KK_KEZ){for(let i=0;i<KK_KEZ;i++)if(!hkGorOku().has(kkNo(i))){hkGorYaz(kkNo(i));break}}LSset(KK_SON,Date.now());track("kadin_koltuk",{o:"gordu",n:n+1})};
  if("IntersectionObserver" in window)new IntersectionObserver(l=>{clearTimeout(KK.t);if(l[l.length-1].intersectionRatio>=.55)KK.t=setTimeout(gordu,1000)},{threshold:[0,.55]}).observe(e);
  else gordu();
  return e}
// üst bar ile alt menü arasında kalan yere sığdır
function kkSigdir(){
  const e=KK.el;if(!e||!e.isConnected)return;
  const kutu=s=>{const x=document.querySelector(s),r=x&&x.getBoundingClientRect();return r&&r.height?r:null},u=kutu("header.top"),a=kutu(".nav .nav-in"),pc=a&&a.top<innerHeight/2;
  const yer=innerHeight-(u&&u.width>innerWidth*.6?u.height:0)-(a&&!pc?innerHeight-a.top:0)-16,s=e.querySelector(".kltk-s"),m=e.querySelector(".kltk-m"),tam=Math.min(e.clientWidth*660/1074,320);
  const olc=(sinif,enAz)=>{e.classList.remove("kltk-tek","kltk-dar","kltk-oz");if(sinif)e.classList.add(...sinif.split(" "));s.style.height=Math.round(Math.max(enAz,Math.min(tam,yer-m.offsetHeight-2)))+"px";return e.offsetHeight<=yer};
  olc("",205)||olc("kltk-tek",158)||olc("kltk-tek kltk-dar",150)||olc("kltk-tek kltk-dar kltk-oz",138);
}
function kkYerlestir(){try{
  const v=$("#view");if(!v)return;
  if(!kkGoster()){if(KK.el&&KK.el.isConnected)KK.el.remove();return}
  const yer=v.querySelector("article.it");if(!yer){if(KK.el)KK.el.remove();return}
  const hedef=yer.closest(".boost-wrap,.feat")||yer;
  if(!KK.el){KK.el=kkKur();setTimeout(kkYerlestir,Math.max(0,KK_BIT-Date.now())+500)}
  if(KK.el.previousElementSibling!==hedef){hedef.after(KK.el);kkSigdir()}
}catch(e){console.warn("kadin-koltuk",e)}}
// yöneticilik bilgisi akıştan sonra gelir, gelince yerleştir
{let n=0;const t=setInterval(()=>{if(++n>40)return clearInterval(t);if(REMOTE&&R.uid&&R.admin){clearInterval(t);kkYerlestir()}},1000)}
addEventListener("resize",()=>{clearTimeout(KK.kur);KK.kur=setTimeout(kkSigdir,120)});
{const vAkisKk=vAkis;vAkis=function(){const r=vAkisKk.apply(this,arguments);kkYerlestir();return r}
 const renderKk=render;render=function(){if(KK.goruldu&&state.tab!=="akis"&&!kkSuruyor())KK.goruldu=false;return renderKk.apply(this,arguments)}}
