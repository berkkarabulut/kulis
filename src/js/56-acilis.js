/* ============ AÇILIŞ DÖNEMİ ============
   Yönetici panelindeki anahtar config/genel.acilis'i açınca: herkes Premium Gold gibi kullanır (sunucu kuralları da aynı anahtara bakar),
   Premium satış izleri gizlenir, yerine "açılış dönemi, ücretsiz" ve "uygulamalar yakında" bilgisi çıkar.
   Anahtar kapanınca her şey eski haline döner; Premium kodu silinmedi, sadece uyuyor. */
R.acilis=false;R.gorevKapali=false;// gorevKapali: config/genel.gorevKapali, Kurucu görevleri sona erdi
R.herkesGorsun=false;// herkesGorsun: config/genel.herkesGorsun açıkken akışta cinsiyet ayrımı yok
function acilisPenceresi(){
  openSheet(`<div class="ac-p">
    <span class="ac-i" aria-hidden="true">${IC.spark}</span>
    <h2>Açılış dönemi: Kulis tamamen ücretsiz</h2>
    <p class="muted">Mesajlaşma, sesli ve görüntülü arama, Eşleş ve seni beğenenler; hepsi şu an herkese açık, sınır yok.</p>
    <div class="ac-hediye"><b>Erken gelene teşekkür</b><span>Açılış döneminde katılan herkese <b>Kurucu üye</b> rozeti.${R.gorevKapali?"":" Kurucu görevlerini bitirene de Premium başlayınca <b>1 ay Premium</b> hediye."}</span>${R.gorevKapali?(R.hediyeGun>0?`<button class="btn sm ac-gv" id="acHd">Premium hediyene bak</button>`:""):`<button class="btn sm ac-gv" id="acGv">Görevlere bak</button>`}</div>
    ${uygHTML()}
    <button class="btn line wide" onclick="closeSheet()" style="margin-top:6px">Tamam</button></div>`);
  const ag=$("#acGv");if(ag)ag.onclick=()=>{closeSheet();if(typeof showGorevler==="function")showGorevler()};
  const ah=$("#acHd");if(ah)ah.onclick=hediyePencere;
  track("acilis_pencere");
}
{const sp0=showPremium;showPremium=function(){if(R.acilis){acilisPenceresi();return}return sp0.apply(this,arguments)}}
{const spr0=showPremiumRemote;showPremiumRemote=function(){if(R.acilis){acilisPenceresi();return}return spr0.apply(this,arguments)}}
{const r0=render;render=function(){r0.apply(this,arguments);if(R.acilis){const p=$("#premPill");if(p){p.innerHTML=`${IC.spark}<span>Ücretsiz</span>`;p.classList.add("ac-pill");p.setAttribute("aria-label","Açılış dönemi: ücretsiz")}}else{const p=$("#premPill");if(p)p.classList.remove("ac-pill")}}}
{const pill=$("#premPill");if(pill){const eski=pill.onclick;pill.onclick=e=>{if(R.acilis){acilisPenceresi();return}eski&&eski.call(pill,e)}}}
/* Premium hediyen: bekleyen günler (hediye, görev, davet). Profilim'deki kutu ve açılan pencere. Premium açılınca süre Ayarlar > Premium'da görünür. */
R.hediyeGun=0;R.hediyeTs=0;
// 30: 1 ay, 37: 1 ay 1 hafta, 14: 2 hafta. Sunucu n ayı 30n ile 365n/12 gün arasında yazar (60 da 61 de 2 ay). Tam haftaya oturmayan "40 gün" diye kalır.
function hediyeSure(n){
  for(let ay=Math.floor(n/30);ay>=0;ay--)for(let t=ay*30;t<=Math.round(ay*365/12);t++){const k=n-t;
    if(k>=0&&k<=28&&k%7===0)return [ay?`${ay} ay`:"",k?`${k/7} hafta`:""].filter(Boolean).join(" ")}
  return `${n} gün`}
function hediyeGetir(){if(!REMOTE||!R.uid||!window.KDB||!KDB.premiumBekleyen||Date.now()-R.hediyeTs<6e4)return;R.hediyeTs=Date.now();
  Promise.resolve(KDB.premiumBekleyen()).then(n=>{n=+n||0;if(n===R.hediyeGun)return;R.hediyeGun=n;if(state.tab==="ben")render()}).catch(()=>{})}
function hediyePencere(){
  openSheet(`<div class="ac-p"><span class="ac-i" aria-hidden="true">${IC.spark}</span>
    <h2>${hediyeSure(R.hediyeGun)} Premium Gold hediyen var</h2>
    <p class="muted">Premium henüz açılmadı. Açıldığı gün sana haber vereceğiz, ${hediyeSure(R.hediyeGun)} boyunca Gold'u ücret ödemeden kullanacaksın.</p>
    <div class="ac-hediye"><b>Gold'da neler var?</b><span>Sınırsız sohbet, sesli ve görüntülü arama, seni beğenenleri görme, haftada bir Kulis Astroloğu sorusu. Bunlar şu an herkese açık.</span></div>
    <button class="btn wide" onclick="closeSheet()" style="margin-top:6px">Tamam</button></div>`);
  track("hediye_pencere");
}
function acilisDinle(){
  KDB.listenGenel(d=>{if(typeof fmKonuGeldi==="function")fmKonuGeldi(d);if(typeof fmAyarGeldi==="function")fmAyarGeldi(d&&d.fm);const h=!!(d&&d.herkesGorsun===true);if(h!==R.herkesGorsun){R.herkesGorsun=h;if(typeof rerender==="function")rerender();else render()}
    const gk=!!(d&&d.gorevKapali===true);if(gk!==R.gorevKapali){R.gorevKapali=gk;R.hediyeTs=0;if(gk)document.querySelectorAll("#gvSerit,#gvToast").forEach(e=>e.remove());if(typeof rerender==="function")rerender();else render()}
    ACILIS_SON=!!(d&&d.acilis===true);SATIS_SON=!!(d&&d.acilis===false);acilisUygula()});
}
// Deneme hesabı (users/{uid}/private/deneme): açılış döneminde de ücretsiz üye gibi sınırlı görür ve Premium satın alabilir. Mağaza incelemesi ve deneme alımı için.
let ACILIS_SON=false,SATIS_SON=false;// satış ancak ayar gerçekten okunup kapalı görülünce başlar (internet yokken sınır uygulanmaz)
function acilisUygula(){const a=ACILIS_SON&&!R.deneme;KDB.sinirli=SATIS_SON||!!R.deneme;if(a===R.acilis)return;R.acilis=a;document.body.classList.toggle("acilis",a);
    if(typeof setPremiumFrom==="function")setPremiumFrom(R.lastPrem||null);render();if(openIdx>=0)drawChat()}
function denemeGeldi(v){if(v===!!R.deneme)return;R.deneme=v;acilisUygula();setPremiumFrom(R.lastPrem||null);render()}
{let basladi=false;const t=setInterval(()=>{if(basladi)return;if(REMOTE&&window.KDB&&KDB.listenGenel&&R.uid){basladi=true;clearInterval(t);acilisDinle()}},1500)}
