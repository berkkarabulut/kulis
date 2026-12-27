/* ============ HESABIMI ASKIYA AL (13 Aralık 2026) ============
   Kişi hesabını silmeden bir süreliğine kapatır. Askıdayken:
   - profili, adıyla ve anonim yazdığı itirafları ve yorumları kimseye görünmez, Keşfet'te ve Eşleş'te çıkmaz,
   - kimse ona yeni mesaj ya da istek atamaz (sunucu kuralı da engeller),
   - telefon bildirimleri gitmez.
   Hiçbir şey silinmez. Tekrar giriş yapınca "Hesabımı aç" der, her şey olduğu gibi geri gelir.
   Sunucu: hesapAskiya / hesapAc fonksiyonları, askida/{uid} listesi. */
R.askida=R.askida||new Set();
// ENGEL (23 Aralık 2026): engellenen üye, engelleyenin itiraflarını görüp beğenebiliyordu. Artık engel iki yönlü gizler: beni engelleyenin
// (R.engelleyen, sunucu yazar) ve benim engellediğimin itirafı, yorumu ve kartı hiçbir listeye girmez. Beğeni ve yorumu sunucu kuralı da reddeder.
// Ekip bundan muaf: biri moderatörü engelleyince itirafları denetimden kaçmasın. Anonim itirafta yazar bilinmez; gizlemek yazarı ele verirdi.
const engelEkip=()=>!!(R.admin||R.isMod);
const beniEngelledi=u=>!!(u&&!engelEkip()&&R.engelleyen&&R.engelleyen.has(u));
const engelMi=u=>!!(u&&!engelEkip()&&(beniEngelledi(u)||(R.blocks||[]).includes(u)));
function askidaMi(x){if(!x)return false;if(x.askida===true)return true;const u=x.uid;return !!(u&&u!==R.uid&&((R.askida&&R.askida.has(u))||engelMi(u)))}
// akışı ham listeden yeniden süz (askıdan ya da engelden çıkan geri gelir, giren kaybolur)
function akisSuz(){
  if(R.postsHam){const list=R.postsHam.filter(p=>!askidaMi(p));R.posts=list;const mapped=list.map(mapPost);R.mapped=mapped;state.myPosts=benimBirlestir(mapped);try{refreshStats()}catch(e){}}
  try{rerender()}catch(e){}
}
function engelDinle(){
  if(!KDB.listenEngelleyen||R.engelDinliyor)return;R.engelDinliyor=true;
  KDB.listenEngelleyen(ids=>{const yeni=new Set(ids||[]),eski=R.engelleyen||new Set();R.engelleyen=yeni;
    if(yeni.size!==eski.size||[...yeni].some(x=>!eski.has(x)))akisSuz()});
}
function askidaDinle(){
  if(!KDB.listenAskida||R.askidaDinliyor)return;R.askidaDinliyor=true;
  KDB.listenAskida(ids=>{
    const yeni=new Set(ids||[]),eski=R.askida||new Set();
    const ayni=yeni.size===eski.size&&[...yeni].every(x=>eski.has(x));R.askida=yeni;if(ayni)return;
    akisSuz();
    if(typeof openIdx!=="undefined"&&openIdx>=0)try{drawChat()}catch(e){}
  });
}
{const rsAski=remoteStartListeners;remoteStartListeners=function(){rsAski.apply(this,arguments);try{askidaDinle()}catch(e){}try{engelDinle()}catch(e){}}}

// Sohbette karşı taraf askıdaysa yazma kutusu yerine kısa bilgi
{const dcAski=drawChat;drawChat=function(){dcAski.apply(this,arguments);try{
  const c=state.chats[openIdx];if(!c||!R.askida||!R.askida.has(c.u))return;
  const k=$("#chatIn .composer");if(k)k.innerHTML=`<div class="aski-not" role="status">${ASKI_IC}<span>Bu hesap şu an askıda. Sahibi geri dönene kadar mesaj gönderilemez.</span></div>`;
}catch(e){}}}

const ASKI_IC='<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M10 9v6M14 9v6"/></svg>';

function askiyaAlOnay(){
  if(!REMOTE||!KDB.hesapAskiya)return;
  const g=document.createElement("div");g.className="cf-scrim";g.setAttribute("role","dialog");g.setAttribute("aria-modal","true");
  g.innerHTML=`<div class="cf"><h2>Hesabın askıya alınsın mı?</h2>
    <p class="muted" style="font-size:14px;margin:6px 0 10px">Ara vermek istediğinde hesabını silmek zorunda değilsin. Askıdayken:</p>
    <ul class="aski-liste">
      <li>Profilin, itirafların ve yorumların kimseye görünmez.</li>
      <li>Kimse sana yeni mesaj ya da istek atamaz.</li>
      <li>Hiçbir şey silinmez. Sohbetlerin, eşleşmelerin ve Premium'un yerinde kalır.</li>
      <li>İstediğin zaman tekrar giriş yapıp tek dokunuşla geri dönersin.</li>
    </ul>
    ${state.premUntil?`<p class="warn" style="margin:0 0 12px">Premium aboneliğin askıdayken de yenilenir. Ödemeyi durdurmak istersen Google Play > Ödemeler ve abonelikler'den iptal et.</p>`:""}
    <div style="display:grid;gap:8px"><button class="btn wide" id="askiY">Hesabımı askıya al</button><button class="btn line wide" id="askiN">Vazgeç</button></div></div>`;
  document.body.appendChild(g);
  const y=g.querySelector("#askiY");
  g.onclick=e=>{if(e.target===g)g.remove()};g.querySelector("#askiN").onclick=()=>g.remove();
  y.onclick=()=>askiyaAlYap(g,y);
}
// Askıya alma işinin kendisi. silerken: "Hesabımı sil"e basıp sonra askıya almayı seçti (panelde ayrıca sayılır)
async function askiyaAlYap(g,y,silerken){
  y.disabled=true;y.textContent="Askıya alınıyor…";
    try{await KDB.hesapAskiya(!!silerken);try{track("hesap_askiya",{silerken:!!silerken})}catch(e){}
      g.querySelector(".cf").innerHTML=`<h2>Hesabın askıda</h2><p class="muted" style="font-size:14px;margin:6px 0 16px">Kendine iyi bak. Döndüğünde aynı hesapla giriş yapman yeterli, her şey kaldığı yerde olacak.</p><button class="btn wide" id="askiTm">Tamam</button>`;
      const bit=async()=>{try{await KDB.signOut()}catch(e){}location.reload()};
      g.querySelector("#askiTm").onclick=bit;g.onclick=null;setTimeout(bit,8000)}
    catch(e){y.disabled=false;y.textContent="Hesabımı askıya al";toast("Askıya alınamadı. "+hataNeden(e))}
}

/* ============ HESABIMI SİL (26 Aralık 2026) ============
   İstek (Berk): "diğer sitedekiler gibi önce dondurmaya ikna edelim, bir sebep soralım, açıklama da isteyelim."
   Üç adım, tek pencere: 1) askıya alma teklifi, 2) sebep (zorunlu) ve açıklama, 3) SİL yazıp onay.
   Sebebe göre bir çözüm de gösterilir ama silmeyi hiçbir adım engellemez (App Store ve Google Play kuralı).
   Silme 90 gün bekler (27 Aralık 2026, Berk: "yeniden geldiklerinde aynı seri nolarıyla devam etsinler"): hesap hemen gizlenir, aynı hesapla
   girince her şey geri açılır, dönmezse sunucu kalıcı siler (functions/silme-bekle.js). Beklemek istemeyen "Beklemeden kalıcı sil" der (mağaza kuralı).
   Sebep ancak son onayda gönderilir: ayrilis/{uid}. Sunucu hesap silinince onu silinenler/{uid} kaydına taşır; açıklama 30 gün sonra silinir.
   Anahtarlar firestore.rules'taki listeyle aynı olmalı. */
const SIL_NEDEN=[["ara","Bir süre ara vermek istiyorum"],["bildirim","Çok fazla bildirim geliyor"],["rahatsiz","Biri beni rahatsız etti"],["gizlilik","Tanınmaktan çekiniyorum"],["kimse","Aradığım gibi biriyle tanışamadım"],["hata","Kulis yavaş ya da hata veriyor"],["yeni","Yeni bir hesap açacağım"],["baska","Başka bir sebep"]];
const SIL_NOT_MIN=10,SIL_NOT_MAX=500;
const silNedenAd=k=>(SIL_NEDEN.find(x=>x[0]===k)||[])[1]||"";
// sebebe göre çözüm: [metin, buton, ne yapar]
const silCozum=k=>({
  ara:["Askıya alırsan hiçbir şeyin silinmez, istediğin gün geri dönersin.","Hesabımı askıya al","aski"],
  bildirim:["Hangi bildirimin geleceğini tek tek seçebilir, gece için sessiz saat koyabilirsin.","Bildirimleri ayarla",()=>{R.ayarAc="bildirim";showSettings()}],
  rahatsiz:["Kim olduğunu ve ne yaptığını bize yaz, ekip baksın. Yazdığını ona söylemeyiz.","Bize yaz",()=>{if(typeof kadinMi==="function"&&kadinMi())showBizeAnlat();else dsAc()}],
  gizlilik:["Adını, soyadını ve e-postanı diğer üyeler göremez. İstersen takma adını da değiştirebilirsin.","Takma adımı değiştir",()=>showEditProfile()],
  kimse:["Yaş aralığını genişletirsen karşına daha çok kişi çıkar.","Yaş aralığını ayarla",()=>{R.ayarAc="gizlilik";showSettings();setTimeout(()=>{const y=$("#yasAra");if(y)y.scrollIntoView({block:"center",behavior:"smooth"})},250)}],
  hata:["Nerede takıldığını yaz, düzeltelim.","Destek Ekibi'ne yaz",()=>dsAc()],
  yeni:["Takma adını, fotoğrafını ve kapağını bu hesapta da değiştirebilirsin.","Profilimi düzenle",()=>showEditProfile()]
})[k]||null;
const silGunYaz=t=>new Date(t).toLocaleDateString("tr-TR",{timeZone:"Europe/Istanbul",day:"numeric",month:"long",year:"numeric"});
function confirmDeleteAccount(o){
  const donus=!!(o&&o.donus);// silinmeyi bekleyen hesapla giren "beklemeden sil" dedi: sebep zaten kayıtlı, doğrudan son onay
  const ipucu=!(o&&o.ipucu===false),aski=REMOTE&&!!KDB.hesapAskiya&&!(state.me&&state.me.provider==="guest"),bekle=aski&&!!KDB.hesapSilBekle;
  let neden="",not="";const temiz=()=>not.replace(/\s+/g," ").trim();
  const g=document.createElement("div");g.className="cf-scrim hs-scrim";g.setAttribute("role","dialog");g.setAttribute("aria-modal","true");g.setAttribute("aria-labelledby","hsB");
  const q=s=>g.querySelector(s),kapa=()=>g.remove();
  const ciz=h=>{g.innerHTML=`<div class="cf hs">${h}</div>`;g.scrollTop=0;q("#hsN").onclick=kapa;const b=q("#hsB");b.tabIndex=-1;b.focus({preventScroll:true})};
  // açıklama yazılmışken boşluğa dokununca yazdıkları kaybolmasın; geri tuşu ve Vazgeç yine kapatır
  g.onclick=e=>{if(e.target===g&&!temiz()&&!g.dataset.is)kapa()};
  const prem=()=>state.premUntil?`<p class="warn hs-prem">Premium aboneliğin hesabını silince ya da askıya alınca durmaz. Önce mağazadaki aboneliklerinden iptal et.</p>`:"";
  const dondur=b=>{g.dataset.is=1;askiyaAlYap(g,b,true).then(()=>{if(b.isConnected)delete g.dataset.is})};
  const teklif=()=>{ciz(`<div class="aski-rozet">${ASKI_IC}</div><h2 id="hsB">Silmeden önce ara vermeyi dene</h2>
    <p class="muted hs-p">${bekle?"Sildiğin hesap 90 gün sonra tamamen gider. Askıya alırsan süre yok:":"Hesabını silersen profilin, itirafların ve sohbetlerin geri gelmez. Askıya alırsan:"}</p>
    <ul class="aski-liste"><li>Profilin, itirafların ve yorumların kimseye görünmez.</li><li>Kimse sana yeni mesaj ya da istek atamaz.</li><li>Hiçbir şey silinmez, sohbetlerin yerinde kalır.</li><li>Aynı hesapla girince tek dokunuşla geri dönersin.</li></ul>
    ${prem()}<div class="hs-alt"><button type="button" class="btn wide" id="hsDon">Hesabımı askıya al</button><button type="button" class="btn line wide" id="hsDevam">Yine de silmek istiyorum</button><button type="button" class="hs-vaz" id="hsN">Vazgeç</button></div>`);
    q("#hsDon").onclick=()=>dondur(q("#hsDon"));q("#hsDevam").onclick=sor};
  const sor=()=>{ciz(`<h2 id="hsB">Neden gidiyorsun?</h2><p class="muted hs-p">Cevabın Kulis'i düzeltmemize yardım eder.</p>
    <div class="sik-cips hs-cips" role="group" aria-labelledby="hsB">${SIL_NEDEN.map(([k,a])=>`<button type="button" class="sik-cip" data-hsn="${k}" aria-pressed="${k===neden}">${a}</button>`).join("")}</div>
    <div id="hsCz" aria-live="polite"></div>
    <label class="hs-et" for="hsNot">Biraz anlatır mısın? <small id="hsZor"></small></label>
    <textarea id="hsNot" rows="3" maxlength="${SIL_NOT_MAX}" placeholder="Ne oldu, neyi farklı yapsak kalırdın?"></textarea>
    <p class="hint hs-giz">Yazdığını sadece Kulis yönetimi okur, 30 gün sonra silinir.</p>
    <div class="hs-alt hs-yap"><button type="button" class="hs-vaz" id="hsN">Vazgeç</button><button type="button" class="btn" id="hsDevam"></button></div>`);
    const ta=q("#hsNot"),dv=q("#hsDevam");ta.value=not;
    const guncel=()=>{const zor=neden==="baska",eksik=zor&&temiz().length<SIL_NOT_MIN;q("#hsZor").textContent=zor?`(en az ${SIL_NOT_MIN} harf)`:"(istersen)";dv.disabled=!neden||eksik;dv.textContent=!neden?"Bir sebep seç":eksik?"Sebebini yaz":"Devam et"};
    const cozum=()=>{const c=ipucu||neden==="ara"?silCozum(neden):null,k=q("#hsCz");if(!c||(c[2]==="aski"&&!aski)){k.innerHTML="";return}
      k.innerHTML=`<div class="hs-cz"><p>${c[0]}</p><button type="button" class="btn line" id="hsCzB">${c[1]}</button></div>`;
      const b=q("#hsCzB");b.onclick=()=>{if(c[2]==="aski")return dondur(b);kapa();c[2]()}};
    g.querySelectorAll("[data-hsn]").forEach(b=>b.onclick=()=>{neden=b.dataset.hsn;g.querySelectorAll("[data-hsn]").forEach(x=>x.setAttribute("aria-pressed",x===b));cozum();guncel()});
    ta.oninput=()=>{not=ta.value;guncel()};dv.onclick=()=>bekle?bekleOnay():onay();cozum();guncel()};
  const silYaz=(y,tx)=>{tx.oninput=()=>{y.disabled=tx.value.trim().toLocaleUpperCase("tr")!=="SİL"};setTimeout(()=>tx.focus(),50)};
  const bekleOnay=()=>{ciz(`<h2 id="hsB">Hesabın silinsin mi?</h2>
    <ul class="aski-liste hs-bek"><li>Profilin, itirafların ve yorumların hemen gizlenir, kimse sana yazamaz.</li><li>Fikrini değiştirirsen <b>90 gün içinde</b> aynı hesapla girmen yeter. İtirafların ve sohbetlerin kaldığı yerden devam eder.</li><li>Dönmezsen <b>${silGunYaz(Date.now()+90*864e5)}</b> günü hesabın kalıcı olarak silinir. Mesajların olası hukuki talepler için 2 yıl daha saklanır, sonra silinir.</li></ul>
    ${prem()}<label class="lbl" for="delTx">Onaylamak için <b>SİL</b> yaz</label><input class="city-search" id="delTx" style="margin:6px 0 14px" autocomplete="off" maxlength="5">
    <div class="hs-alt"><button type="button" class="btn wide" id="delY" disabled style="background:var(--nar);color:var(--on-nar)">Hesabımı sil</button><button type="button" class="btn line wide" id="hsN">Vazgeç</button><button type="button" class="hs-vaz" id="hsHemen">Beklemeden kalıcı sil</button></div>`);
    const y=q("#delY"),h=q("#hsHemen");silYaz(y,q("#delTx"));h.onclick=onay;
    y.onclick=async()=>{y.disabled=h.disabled=q("#hsN").disabled=true;g.dataset.is=1;y.textContent="Siliniyor…";
      try{const t=await KDB.hesapSilBekle(neden,temiz());try{track("hesap_sil_bekle")}catch(e){}
        try{["kulis_beta_local","kulis_seen","kulis_ob"].forEach(k=>localStorage.removeItem(k))}catch(e){}
        g.onclick=null;g.innerHTML=`<div class="cf hs"><h2 id="hsB">Hesabın gizlendi</h2><p class="muted hs-p">${silGunYaz(t)} günü kalıcı olarak silinecek. O güne kadar fikrini değiştirirsen aynı hesapla giriş yapman yeter.</p><button type="button" class="btn wide" id="hsTm">Tamam</button></div>`;
        const bit=async()=>{try{await KDB.signOut()}catch(e){}location.reload()};q("#hsTm").onclick=bit;setTimeout(bit,12000)}
      catch(e){delete g.dataset.is;h.disabled=q("#hsN").disabled=y.disabled=false;y.textContent="Hesabımı sil";toast("Silinemedi. "+hataNeden(e))}}};
  const onay=()=>{ciz(`<h2 id="hsB">${bekle?"Beklemeden kalıcı silinsin mi?":"Hesabın silinsin mi?"}</h2><p class="muted hs-p">Profilin, itirafların, beğenilerin ve bildirimlerin kalıcı olarak silinir, sohbetlerin ekranlardan kalkar. Mesajların olası hukuki talepler için 2 yıl daha saklanır, sonra silinir. Bu işlem geri alınamaz.</p>
    ${prem()}<label class="lbl" for="delTx">Onaylamak için <b>SİL</b> yaz</label><input class="city-search" id="delTx" style="margin:6px 0 14px" autocomplete="off" maxlength="5">
    <div class="hs-alt"><button type="button" class="btn wide" id="delY" disabled style="background:var(--nar);color:var(--on-nar)">Hesabımı kalıcı olarak sil</button><button type="button" class="btn line wide" id="hsN">Vazgeç</button></div>`);
    const y=q("#delY");silYaz(y,q("#delTx"));
    y.onclick=async()=>{y.disabled=true;q("#hsN").disabled=true;g.dataset.is=1;y.textContent="Siliniyor…";
      try{if(neden&&!donus&&KDB.ayrilisYaz)await KDB.ayrilisYaz(neden,temiz());await KDB.deleteEverything();track("hesap_silindi");try{["kulis_beta_local","kulis_seen","kulis_ob"].forEach(k=>localStorage.removeItem(k))}catch(e){}kapa();toast("Hesabın silindi");setTimeout(()=>location.reload(),1200)}
      catch(e){delete g.dataset.is;q("#hsN").disabled=false;y.disabled=false;y.textContent="Hesabımı kalıcı olarak sil";toast("Silinemedi. "+hataNeden(e))}}};
  document.body.appendChild(g);donus?onay():aski?teklif():sor();
}

// Askıdaki hesapla giriş yapınca: geri dön ya da çık
async function askiAcEkrani(){
  // silinmeyi bekliyorsa ekranda günü yazar; okunamazsa düz askı ekranı çıkar, geri açmak yine çalışır
  let sil=0;try{if(KDB.silmeTarihi)sil=await Promise.race([KDB.silmeTarihi(),new Promise(r=>setTimeout(()=>r(0),5000))])||0}catch(e){}
  $("#askiAc")&&$("#askiAc").remove();
  const g=document.createElement("div");g.className="cf-scrim";g.id="askiAc";g.setAttribute("role","alertdialog");g.setAttribute("aria-modal","true");
  g.innerHTML=`<div class="cf"><div class="aski-rozet">${ASKI_IC}</div><h2>${sil?"Hesabın silinmeyi bekliyor":"Hesabın askıda"}</h2>
    <p class="muted" style="font-size:14px;margin:6px 0 16px">${sil?`Hoş geldin. Hesabın <b>${silGunYaz(sil)}</b> günü kalıcı olarak silinecek. Şimdi geri açarsan silme iptal olur; itirafların, sohbetlerin ve takma adın kaldığı yerden devam eder.`:"Hoş geldin. Hesabını açınca profilin, itirafların ve sohbetlerin herkese yeniden görünür, sana tekrar yazılabilir."}</p>
    <div style="display:grid;gap:8px"><button class="btn wide" id="askiAcY">Hesabımı aç</button><button class="btn line wide" id="askiAcN">Şimdi değil, çıkış yap</button>${sil?`<button type="button" class="hs-vaz" id="askiAcS">Beklemeden kalıcı sil</button>`:""}</div></div>`;
  document.body.appendChild(g);
  const y=g.querySelector("#askiAcY");
  {const s=g.querySelector("#askiAcS");if(s)s.onclick=()=>confirmDeleteAccount({donus:true})}
  g.querySelector("#askiAcN").onclick=async()=>{try{await KDB.signOut()}catch(e){}location.reload()};
  y.onclick=async()=>{y.disabled=true;y.textContent="Açılıyor…";
    try{await KDB.hesapAc();try{track("hesap_acildi")}catch(e){}location.reload()}
    catch(e){y.disabled=false;y.textContent="Hesabımı aç";toast("Açılamadı. "+hataNeden(e))}};
}
