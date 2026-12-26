/* ============ BUTONLARIN ÜSTÜ KAPANMASIN (21 Aralık 2026) ============
   Canlı testte ekranda sabit duran parçalar, basılması gereken butonların üstünü kapatıyordu:
   1. Kayıt ekranı: çerez kutusuna dokunmadan "Ücretsiz katıl"a basan kişi "Kod gönder" butonunu göremiyordu.
      Çerez kutusu artık kayıt ekranı, alttan açılan pencere, sohbet ve arama açıkken gizleniyor, kapanınca geri geliyor.
   2. Giriş seçimi: küçük telefonda "Başka yöntemle giriş yap" ya da "Geri"den sonra Google ve e-posta butonları
      ekranın altında kalıyordu. Ekran artık butonlara kayıyor (zaten görünüyorsa hiç oynamaz).
   3. Keşfet > Eşleş: Google Play / App Store bandı ve dar ekranda destek balonu (e2-destek.js) kart butonlarına biniyordu.
   4. Üye olmayan kişi sağ üstte kilitli "Premium" görüyordu, oysa açılış döneminde her şey ücretsiz. Yazı artık sadece üyede var.
   Gizleme kuralları css/61-ust-uste.css'te. Test: tests/site/detayli.mjs 1c ve 1d. */
function ustUsteGuncelle(){try{
  const h=document.documentElement,o=$("#onb"),deste=!!document.querySelector("#view #swYes");
  h.classList.toggle("onb-acik",!!o&&!o.hidden);
  h.classList.toggle("kesfet-acik",state.tab==="kesfet");
  if(h.classList.contains("deste-acik")!==deste){h.classList.toggle("deste-acik",deste);if(typeof dsBalonGuncelle==="function")dsBalonGuncelle()}
  const p=$("#premPill");const uye=!!state.me||document.documentElement.classList.contains("anlik");if(p&&p.hidden===uye)p.hidden=!uye;// anlik: üyenin son akışı ekranda (h13)
  
}catch(e){}}
{const rUst=render;render=function(){const r=rUst.apply(this,arguments);ustUsteGuncelle();return r}}
{const eUst=vEsles;vEsles=function(){const r=eUst.apply(this,arguments);ustUsteGuncelle();return r}}
try{new MutationObserver(ustUsteGuncelle).observe($("#onb"),{attributes:true,attributeFilter:["hidden"]})}catch(e){}
ustUsteGuncelle();
// giriş seçim ekranı: Google butonu ekranda görünmüyorsa oraya kay
function girisSecimKay(){try{
  const o=$("#onb");if(!o||o.hidden||ob.step!==0||ob.provider)return;
  const g=o.querySelector('[data-prov="google"]');if(g&&g.getBoundingClientRect().bottom>innerHeight-12)g.scrollIntoView({block:"center"});
}catch(e){}}
// ikinci bakış: klavye kapanınca ekran boyu değişiyor
document.addEventListener("click",e=>{if(!e.target.closest||!e.target.closest("#chg,#obB,#obRe"))return;setTimeout(girisSecimKay,0);setTimeout(girisSecimKay,350)});
