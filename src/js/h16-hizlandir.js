/* ============ UYGULAMA YAVAŞ MI? (28 Aralık 2026) ============
   Sadece Android UYGULAMASI. Kar, yanıp sönen süsler ve buzlu cam bazı telefonlarda kaydırmayı takıyordu.
   - Ayarlar'da "Uygulama yavaş mı?" satırı ve Hızlandır butonu: html'e "hafif" sınıfı gelir (css/82-hafif.css), seçim telefonda kalır (kulis_hizlandir).
   - Kaydırırken saniyede 45 karenin altına düşen telefonda aynı soru bir kez küçük kart olarak çıkar.
   - Belleği 4 GB ve altı görünen telefon zaten kendiliğinden hafif (index.html), orada satır da kart da çıkmaz.
   Test: tests/site/hizlandir.mjs */
const HZ_ESIK=45,HZ_SURE=4000;// en az 4 saniyelik kaydırma ölçülmeden karar verilmez
const hzUygun=()=>ANDROID_UYG()&&!(navigator.deviceMemory&&navigator.deviceMemory<=4);
const hzAcik=()=>LS("kulis_hizlandir",0)===1;
const hzKar=()=>document.documentElement.classList.contains("yilbasi");
function hzAyarla(ac){
  LSset("kulis_hizlandir",ac?1:0);LSset("kulis_hiz_soru",1);document.documentElement.classList.toggle("hafif",ac);
  if(!ac)karBaslat();// açılınca kar kendini kaldırır (77-kar.js)
  track(ac?"hizlandir":"hizlandir_geri");hzSatirCiz();
  toast(ac?"Kulis hızlandırıldı. Ayarlar'dan geri alabilirsin.":(hzKar()?"Kar ve süsler geri geldi":"Süsler geri geldi"));
}
function hzSatirCiz(){const g=document.querySelector('#sheet [data-grup="hiz"]');if(!g)return;const a=hzAcik();
  g.innerHTML=`<div class="hz-satir"><span class="ag-ic"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M13 3L5 13.5h6L10 21l8-10.5h-6z"/></svg></span><span class="ag-t"><b>${a?"Kulis hızlandırıldı":"Uygulama yavaş mı?"}</b><small>${a?(hzKar()?"Kar ve süsler kapalı":"Hareketli süsler kapalı"):(hzKar()?"Karı ve süsleri kapatır":"Hareketli süsleri kapatır")}</small></span><button type="button" class="btn sm${a?" line":""}" id="hzBtn">${a?"Geri al":"Hızlandır"}</button></div>`;
  g.querySelector("#hzBtn").onclick=()=>hzAyarla(!a)}
{const ssHz=showSettings;showSettings=function(){const r=ssHz.apply(this,arguments);try{const sh=$("#sheet"),ilk=sh&&sh.querySelector(".ayar-grup");
  if(ilk&&hzUygun()&&!sh.querySelector('[data-grup="hiz"]')){const g=document.createElement("div");g.className="ayar-grup";g.dataset.grup="hiz";ilk.before(g);hzSatirCiz()}}catch(e){}return r}}
function hzKart(){
  if(!hzUygun()||hzAcik()||LS("kulis_hiz_soru",0)||gipMesgul())return false;
  LSset("kulis_hiz_soru",1);track("hiz_soru");
  const b=document.createElement("div");b.id="gipB";b.className="gip hz-kart";b.setAttribute("role","status");
  b.innerHTML=`<div class="gip-m"><b>Uygulama yavaş mı?</b><p>${hzKar()?"Karı ve hareketli süsleri kapatırsan ekran daha rahat kayar.":"Hareketli süsleri kapatırsan ekran daha rahat kayar."}</p></div><div class="gip-d"><button class="btn sm gip-git" type="button">Hızlandır</button><button class="gip-x" type="button" aria-label="Kapat">${IC.close}</button></div>`;
  document.body.appendChild(b);requestAnimationFrame(()=>b.classList.add("acik"));
  const kapat=()=>{b.classList.remove("acik");setTimeout(()=>b.remove(),260)};
  b.querySelector(".gip-x").onclick=kapat;b.querySelector(".gip-git").onclick=()=>{kapat();hzAyarla(true)};
  return true}
// ölçüm: sadece parmakla kaydırırken çalışır, durunca durur; sorulduysa ya da hızlandırıldıysa hiç başlamaz
{let raf=0,son=0,bit=0,sure=0,kare=0,yavas=false;
 const say=t=>{if(son){sure+=Math.min(t-son,250);kare++}son=t;if(performance.now()<bit)raf=requestAnimationFrame(say);else{raf=0;son=0;
   if(sure>=HZ_SURE){yavas=kare*1000/sure<HZ_ESIK;sure=kare=0}if(yavas)hzKart()}};
 if(hzUygun()&&!LS("kulis_hiz_soru",0))setTimeout(()=>addEventListener("scroll",()=>{if(hzAcik()||LS("kulis_hiz_soru",0))return;bit=performance.now()+150;if(!raf)raf=requestAnimationFrame(say)},{passive:true}),15e3)}// ilk 15 saniye açılış işi, sayılmaz
