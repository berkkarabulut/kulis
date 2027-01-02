/* ============ PREMIUM: GOOGLE PLAY VE APP STORE ============ */
// Satın alma uygulamanın içindeki NativePurchases eklentisiyle yapılır (Android ve iPhone aynı kod), belgeyi sunucu doğrular (functions/premium-odeme.js).
// Webde satış yok: uygulamadan alınan Premium aynı hesapla webde de geçer. Paketler (2 Ocak 2027): Silver ve Gold, haftalık ve aylık.
// İçeride Gold'un adı "tam": hediye, davet ve görev günleri de onu yazar.
const TIERS=[
  {k:"silver",n:"Silver",pr:{haftalik:"49,90 ₺",aylik:"129,90 ₺"},perks:["Sınırsız mesaj, karşındaki de sana sınırsız yazar","Fotoğraf ve ses kaydı gönder","Günde 10 yeni sohbet, Eşleş'te günde 10 beğeni","Uyumlu kişilerin hepsini gör","Haftalık ve aylık burç, günde 4 Gökyüzü kartı"]},
  {k:"gold",n:"Gold",pr:{haftalik:"59,90 ₺",aylik:"159,90 ₺"},perks:["Silver'daki her şey","Sesli ve görüntülü arama","Sınırsız yeni sohbet ve beğeni","Seni beğenenleri gör, son kartı geri al","Her hafta 1 astrolog sorusu","Her gün 1 öne çıkarma ve 1 süper beğeni"]}];
const PERIODS=[["haftalik","Haftalık","hafta"],["aylik","Aylık","ay"]];
const skuOf=(t,p)=>`kulis_${t}_${p}`;
const ALL_SKUS=TIERS.flatMap(t=>PERIODS.map(([p])=>skuOf(t.k,p)));
const PREM_PERKS=["Sınırsız mesaj, fotoğraf ve ses kaydı","Sesli ve görüntülü arama","Sınırsız yeni sohbet ve beğeni","Seni beğenenleri gör"];
const IN_APP=(()=>{try{if(document.referrer.startsWith("android-app://")||new URLSearchParams(location.search).get("src")==="twa")sessionStorage.setItem("kulis_app","1");return sessionStorage.getItem("kulis_app")==="1"||new URLSearchParams(location.search).get("src")==="twa"}catch(e){return false}})();
let playPrices={},magazaHazir=null;
// Uygulamadaki satın alma eklentisi. Eski sürümde yoktur: o zaman "uygulamayı güncelle" denir
const magaza=()=>{try{const C=window.Capacitor;return C&&C.isNativePlatform&&C.isNativePlatform()&&C.isPluginAvailable&&C.isPluginAvailable("NativePurchases")?C.Plugins.NativePurchases:null}catch(e){return null}};
const aboneMi=sku=>ALL_SKUS.includes(sku);
// Hesabın mağazaya verilen kimliği: alım başka Kulis hesabına geçmesin. Sunucudaki hesapKimligi ile aynı hesap
async function satinKimlik(){const b=new Uint8Array(await crypto.subtle.digest("SHA-256",new TextEncoder().encode("kulis:"+R.uid)));
  const h=[...b].map(x=>x.toString(16).padStart(2,"0")).join("").slice(0,32).split("");h[12]="5";h[16]="8";const s=h.join("");return `${s.slice(0,8)}-${s.slice(8,12)}-${s.slice(12,16)}-${s.slice(16,20)}-${s.slice(20)}`}
// Fiyatlar mağazadan gelir (üyenin ülkesine göre). Gelmeyen ürün uygulamada satılmaz, yazılı fiyat sadece webde görünür
function magazaFiyat(){
  const m=magaza();if(!m)return Promise.resolve(false);
  return magazaHazir||(magazaHazir=(async()=>{
    const al=async(ids,t)=>{try{return (await m.getProducts({productIdentifiers:ids,productType:t})).products||[]}catch(e){return []}};
    const abo=await al(ALL_SKUS,"subs"),tek=await al(KREDI_PAKET.map(k=>k.sku),"inapp");
    abo.forEach(p=>{const sku=ALL_SKUS.includes(p.identifier)?p.identifier:p.planIdentifier;if(sku&&p.priceString)playPrices[sku]=p.priceString});
    tek.forEach(p=>{if(p.identifier&&p.priceString)playPrices[p.identifier]=p.priceString});
    if(!abo.length&&!tek.length)magazaHazir=null;return Object.keys(playPrices).length>0})())}
// Mağazanın verdiği belgeyi sunucuya doğrulatır, sonra iPhone'da alımı kapatır. Android'de sunucu onaylar ya da tüketir.
async function alimDogrula(t){
  const sku=t.productIdentifier,g=IOS_UYG?{jws:t.jwsRepresentation}:{productId:sku,purchaseToken:t.purchaseToken};
  const r=aboneMi(sku)?await KDB.verifyPurchase(g):await KDB.verifyProduct(g);
  if(r.kredi)KREDI=Object.assign({},KREDI,r.kredi);
  if(IOS_UYG){try{await magaza().acknowledgePurchase({purchaseToken:String(t.transactionId)})}catch(e){}}
  return r}
const ALIM_HATA={baska_hesap:"Bu alım başka bir Kulis hesabına ait. O hesapla girersen Premium'un açık olur.",deneme:"Deneme alımı bu hesapta geçerli değil.",odenmedi:"Ödeme daha tamamlanmadı. Mağaza onaylayınca kendiliğinden açılır."};
let SATIN_SUR=false;
async function satinAl(sku,btn,bitti){
  const m=magaza();if(!m){guncelleEkrani();return}
  if(SATIN_SUR)return;SATIN_SUR=true;if(btn)btn.disabled=true;
  let t=null;
  try{
    const p={productIdentifier:sku,productType:aboneMi(sku)?"subs":"inapp",appAccountToken:await satinKimlik(),autoAcknowledgePurchases:false};
    if(aboneMi(sku)){p.planIdentifier=sku.split("_")[2];
      // Android'de paket değiştirirken eski abonelik kapanıp yenisi açılsın, iki kez para çekilmesin
      if(!IOS_UYG){const e=(await alimlar("subs")).find(x=>x.productIdentifier!==sku);if(e)p.oldPurchaseToken=e.purchaseToken}}
    t=await m.purchaseProduct(p);
  }catch(e){const s=String((e&&e.message)||"");if(/pending/i.test(s))toast(ALIM_HATA.odenmedi);else if(!/cancel/i.test(s)){toast("Satın alma tamamlanmadı, ücret alınmadı.");try{track("satin_hata",{sku})}catch(x){}}}
  if(t)try{const r=await alimDogrula(t);track(aboneMi(sku)?"premium":"urun",{sku});closeSheet();
    if(aboneMi(sku))toast(r.tier==="silver"?"Premium Silver açık. İyi sohbetler!":"Premium Gold açık. İyi sohbetler!");else toast("Hesabına eklendi");if(bitti)bitti()}
  catch(e){toast(ALIM_HATA[e&&e.code]||"Ödemen alındı, hesabına işlenmesi biraz sürecek. Uygulamayı kapatıp açarsan hemen işlenir.")}
  SATIN_SUR=false;if(btn)btn.disabled=false;
}
async function alimlar(tur){const m=magaza();if(!m)return [];try{return ((await m.getPurchases(tur?{productType:tur}:{})).purchases||[]).filter(p=>p&&(IOS_UYG?p.jwsRepresentation:p.purchaseToken&&p.purchaseState==="1"))}catch(e){return []}}
// Uygulama açılınca mağazadaki alımlar sunucuya yeniden gösterilir: yarım kalan alım işlenir, yenilenen abonelik uzar
async function playRestore(elle){
  const l=(await alimlar()).filter(p=>aboneMi(p.productIdentifier)||KREDI_PAKET.some(k=>k.sku===p.productIdentifier)),gor=new Set();let acildi=0,hata=null;
  // iPhone geçmişteki bütün alımları da verir: aboneliğin en yenisi yeter
  l.sort((a,b)=>Date.parse(b.expirationDate||b.purchaseDate||0)-Date.parse(a.expirationDate||a.purchaseDate||0));
  for(const p of l){const abo=aboneMi(p.productIdentifier);if(abo&&IOS_UYG){if(gor.has("abo"))continue;gor.add("abo")}
    if(!abo&&IOS_UYG&&LS("kulis_alim",[]).includes(p.transactionId))continue;
    try{const r=await alimDogrula(p);if(r.active)acildi++;if(!abo&&IOS_UYG)LSset("kulis_alim",[...LS("kulis_alim",[]),p.transactionId].slice(-50))}catch(e){hata=e}}
  if(elle)toast(acildi?"Premium üyeliğin açık":hata&&ALIM_HATA[hata.code]||"Bu mağaza hesabında süren bir Premium bulunamadı");
}
function guncelleEkrani(){const u=UYGULAMA[IOS_UYG?"ios":"android"];openSheet(`<h2>Uygulamayı güncelle</h2><p class="muted" style="margin:6px 0 16px">Premium almak için uygulamanın yeni sürümü gerekiyor.</p>${u&&u!=="yakinda"?`<a class="btn wide" href="${u}" target="_blank" rel="noopener">Mağazayı aç</a>`:""}<button class="btn line wide" style="margin-top:8px" onclick="closeSheet()">Şimdi değil</button>`)}
function aboneYonet(){const m=IOS_UYG&&magaza();if(m)m.manageSubscriptions().catch(()=>{});else window.open(IOS_UYG?"https://apps.apple.com/account/subscriptions":ABONE_URL,"_blank","noopener")}
function setPremiumFrom(p){
  if(REMOTE)R.lastPrem=p;
  const on=!!(p&&p.active&&(p.until||0)>Date.now());
  // Premium sadece satın alanlarda. Yönetici ve moderatörlerde her şey açık.
  // Google Play inceleme hesabı: satın alma yapamadıkları için tüm özellikler açık
  const web=REMOTE&&!R.deneme&&(R.acilis===true||R.admin===true||R.isMod===true||["kulistrinfo@gmail.com"].includes(String(KDB.email||"").toLowerCase()));
  const was=state.premium,wasT=state.tier;state.premium=web||on;state.premUntil=on?p.until:0;
  state.tier=web?"tam":on?(p.tier==="silver"?"silver":"tam"):null;
  if(wasT!==state.tier&&state.me&&was===state.premium){render();if(openIdx>=0)drawChat()}
  if(was!==state.premium&&state.me){render();if(openIdx>=0)drawChat()}
}
const PREM_NEDEN={mesaj:"Bu sohbete devam etmek için Premium gerekiyor.",sohbet:"Bu sohbete devam etmek için Premium gerekiyor.",yeni:"Yeni sohbet başlatmak için Premium gerekiyor.",medya:"Fotoğraf ve ses kaydı göndermek için Premium gerekiyor.",esles:"Bugünkü beğenilerini kullandın. Premium'la devam edebilirsin.",uyum:"Sana en uyumlu kişilerin kim olduğunu Premium'la görürsün.",burc:"Haftalık ve aylık burç yorumu Premium'da.",gokyuzu:"Dün, bugün ve yarın kartların Premium'da.",begenenler:"Seni beğenenlerin kim olduğunu Gold'la görürsün.",arama:"Sesli ve görüntülü arama Gold'da."};
const PREM_GOLD=["begenenler","arama","kredi"];// bu kapılardan gelince Gold seçili açılır
function showPremiumRemote(src){
  try{track("premium_ekran",{src:src||""})}catch(e){}
  let tier="gold",per="aylik";const satar=!!magaza();
  if(IS_CAP&&!satar){guncelleEkrani();return}
  const draw=()=>{const fiyat=k=>playPrices[skuOf(k,per)]||(satar?"":TIERS.find(x=>x.k===k).pr[per]),T=TIERS.find(x=>x.k===tier),PER=PERIODS.find(x=>x[0]===per),f=fiyat(tier),
      sk=state.tier==="silver"?"silver":"gold",var1=!!(state.premUntil&&state.premium);
   openSheet(`<h2>Kulis Premium</h2>
   <p class="muted pr-neden">${PREM_NEDEN[src]||"İki paket var, istediğin zaman iptal edersin."}</p>
   ${var1?`<p class="prem-free">${IC.spark}<span><b>Premium ${sk==="silver"?"Silver":"Gold"} açık</b>, ${new Date(state.premUntil).toLocaleDateString("tr-TR")} tarihine kadar. ${sk==="silver"?"Gold'a geçersen arama ve sınırsız beğeni de açılır.":"Paket alırsan kalan günlerin silinmez, paketin bitince devam eder."}</span></p>`:""}
   <div class="seg3 pr-per pr-iki" role="radiogroup" aria-label="Süre">${PERIODS.map(([k,n])=>`<button role="radio" aria-checked="${per===k}" data-per="${k}">${n}</button>`).join("")}</div>
   <div class="pr-kart" role="radiogroup" aria-label="Paket">${TIERS.map(x=>`<button class="pr-k pr-${x.k}" role="radio" aria-checked="${tier===x.k}" data-tier="${x.k}">
      <span class="pr-k-u"><b>${x.n}</b>${x.k==="gold"?`<i>Her şey dahil</i>`:""}<span class="pr-f">${fiyat(x.k)?`${fiyat(x.k)}<small>/${PER[2]}</small>`:"…"}</span></span>
      <span class="pr-k-l">${x.perks.map(t=>`<span>${IC.chk}${t}</span>`).join("")}</span></button>`).join("")}</div>
   ${satar?`<button class="btn gold wide" id="buy" style="margin-top:14px" ${f?"":"disabled"}>${f?`Premium ${T.n} al, ${PER[2]==="ay"?"ayda":"haftada"} ${f}`:"Fiyatlar mağazadan geliyor…"}</button>
     <p class="hint pr-yasal">${T.n} ${PER[1].toLocaleLowerCase("tr")} aboneliği ${f||"yukarıdaki fiyat"} karşılığında her ${PER[2]} kendiliğinden yenilenir. Ücret ${IOS_UYG?"Apple":"Google Play"} hesabından alınır. Yenilenmesini istemezsen dönem bitmeden en az 24 saat önce ${IOS_UYG?"Apple":"Google Play"} abonelik ayarlarından iptal et; ödediğin sürenin sonuna kadar açık kalır.</p>
     <p class="pr-alt"><button type="button" id="prGeri">Satın alımı geri yükle</button>${var1?`<button type="button" id="prYon">Aboneliği yönet</button>`:""}<a href="kosullar.html" target="_blank" rel="noopener">Kullanım koşulları</a><a href="gizlilik.html" target="_blank" rel="noopener">Gizlilik</a></p>`
    :`${uygHTML("Premium uygulamadan alınır","Android ya da iPhone uygulamasından aldığın Premium, aynı hesapla burada da açılır.")}
     <p class="hint" style="text-align:center">Fiyatlar Türkiye içindir, vergiler dahildir.</p>
     <button class="btn line wide" id="buyX" style="margin-top:8px">Kapat</button>`}`);
   const x=$("#buyX");if(x)x.onclick=closeSheet;
   $("#sheet").querySelectorAll("[data-tier]").forEach(b=>b.onclick=()=>{tier=b.dataset.tier;draw()});
   $("#sheet").querySelectorAll("[data-per]").forEach(b=>b.onclick=()=>{per=b.dataset.per;draw()});
   const by=$("#buy");if(by)by.onclick=()=>satinAl(skuOf(tier,per),by);
   const g=$("#prGeri");if(g)g.onclick=()=>{g.disabled=true;playRestore(true).finally(()=>{g.disabled=false})};
   const y=$("#prYon");if(y)y.onclick=aboneYonet};
  if(!PREM_GOLD.includes(src)&&state.tier!=="silver"&&["mesaj","sohbet","medya","uyum","burc","gokyuzu"].includes(src))tier="silver";
  draw();
  if(satar)magazaFiyat().then(ok=>{const b=$("#buy");if(!b)return;if(ok)draw();else{b.textContent="Mağazaya ulaşılamadı, tekrar dene";b.disabled=false;b.onclick=()=>{closeSheet();showPremiumRemote(src)}}});
}
// Premium tacını gizleme (Ayarlar > Premium): users/{uid}.tg
{const pu0=putUser;putUser=function(uid,d){const r=pu0.apply(this,arguments);try{if(uid&&U[uid]&&d&&typeof d==="object"){if("prem" in d)U[uid].prem=d.prem===true;if("tg" in d)U[uid].tg=d.tg===true}}catch(e){}return r}}
{const re0=remoteEnterApp;remoteEnterApp=function(pub){const r=re0.apply(this,arguments);try{if(state.me)state.me.tg=!!(pub&&pub.tg===true)}catch(e){}return r}}
function tacGizle(b){const v=b.getAttribute("aria-checked")!=="true",eski=!!state.me.tg;b.setAttribute("aria-checked",v);state.me.tg=!v;
  KDB.updateProfile({tg:!v}).then(()=>render()).catch(()=>{state.me.tg=eski;b.setAttribute("aria-checked",!eski);toast("Kaydedilemedi, tekrar dene")})}
