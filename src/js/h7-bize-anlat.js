/* ============ HERKES İÇİN ÖZGÜR, KADINLAR İÇİN GÜVENLİ / BİZE ANLAT (24 Aralık 2026) ============
   Kadın üyelerde ve yöneticilerde görünür. Üç giriş: kadınlara giden bildirim (go.anlat), Mesajlar'da "Mesaj istekleri"nin altındaki satır, Ayarlar > Gizlilik ve mesajlar > Güvenlik.
   "Bize anlat" ekibe şikâyet olarak düşer (reports): kişi seçilirse k:/u: anahtarıyla, seçilmezse "b:anlat". Robota uğramaz.
   Konu kapandıktan 3 gün sonra sunucu bir kez "Hâlâ devam ediyor mu?" diye sorar (go.sor3, functions/kadin.js).
   Pencerenin metni Berk'in, değiştirme. */
const KD_METIN=["Kulis'te herkesin kendini özgürce ifade edebildiği, yeni insanlarla tanışabildiği ve keyifle vakit geçirebildiği bir ortam oluşturmak istiyoruz.",
  "Özellikle kadınların itiraflarını paylaşırken, sohbet ederken veya platformumuzun özelliklerini kullanırken kendilerini rahat ve güvende hissetmeleri bizim için çok önemli.",
  "Sınırlarını aşan, seni rahatsız eden ya da kendini güvende hissetmediğin bir durumla karşılaşırsan bize ulaşabilirsin. Seni dinlemek ve destek olmak için buradayız. 💜",
  "Kulis'te özgürlük, karşılıklı saygıyla güzel."];
const KD_IC='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3l7.500 3v5.500c0 4.600-3.200 8-7.500 9.500-4.300-1.500-7.500-4.900-7.500-9.500V6z"/></svg>';
const KD_KONU="Bize anlat",KD_EN_AZ=3;
const kadinMi=()=>!!(state.me&&state.me.g==="Kadın");
// "Bize anlat" girişleri: kadın üyeler ve yöneticiler (site sahibi, 28 Aralık 2026)
const kdAcik=()=>kadinMi()||!!(REMOTE&&R.admin);
function kdMesajlar(){if(openIdx>=0)closeChat();state.tab="mesajlar";render();scrollTo(0,0)}
function showKadinPencere(){
  openSheet(`<div class="kd"><div class="kd-ic">${KD_IC}</div><h2>Herkes için özgür,<br>kadınlar için güvenli 💜</h2>${KD_METIN.map(p=>`<p>${esc(p)}</p>`).join("")}
    <button class="btn wide" id="kdAnlat" type="button">Bize anlat</button><button class="btn line wide" id="kdAyar" type="button">Kimler bana yazabilir, ayarla</button></div>`);
  $("#kdAnlat").onclick=()=>showBizeAnlat();
  $("#kdAyar").onclick=()=>{R.ayarAc="gizlilik";showSettings()};
}
// seçilebilecek kişiler: önce bekleyen istekler, sonra en son yazışılanlar; aynı kişi bir kez
function kdKisiler(){const l=[];[...(state.requests||[]),...(state.chats||[])].forEach(x=>{if(x&&x.u&&U[x.u]&&!l.includes(x.u))l.push(x.u)});return l}
// sildiği sohbetlerdeki kişiler telefonda yok, sunucudan gelir (functions/anlat-kisi.js, 29 Aralık 2026). 10 dakika yeniden sorulmaz. Gelmezse form eskisi gibi çalışır.
let KD_ES=null;
function kdEskiler(){
  if(!window.KDB||!KDB.anlatKisiler||!KDB.userPub)return Promise.resolve([]);
  if(!KD_ES||KD_ES.b!==R.uid||Date.now()-KD_ES.t>6e5)KD_ES={b:R.uid,t:Date.now(),p:Promise.resolve(KDB.anlatKisiler()).then(async v=>{const l=(v&&v.l||[]).filter(u=>u&&u!==R.uid);await Promise.all(l.filter(u=>!U[u]).map(async u=>{const d=await KDB.userPub(u);if(d)putUser(u,d)}));return l.filter(u=>U[u])}).catch(()=>{KD_ES=null;return []})};
  return KD_ES.p}
const KD_BAS=["Israrla yazıyor","Tehdit ediyor","Fotoğraf istiyor","İçime sinmedi"];// hazır başlangıçlar: seçilirse yazının başına eklenir, seçince yazı şart değil
let KD_T=null;// yarım kalan yazı yarım saat durur (ekran görüntüsü almaya gidip dönünce de)
function showBizeAnlat(o){
  o=o||{};const hepsi=kdKisiler();if(o.u&&U[o.u]&&!hepsi.includes(o.u))hepsi.unshift(o.u);
  const s=KD_T&&KD_T.b===R.uid&&Date.now()-KD_T.t<18e5&&(!o.u||o.u===KD_T.s.u)?KD_T.s:{u:o.u&&U[o.u]?o.u:null,engel:true,cok:hepsi.length<=6,t:"",bas:[],gor:[],sebep:o.sebep};
  if(o.sebep)s.sebep=o.sebep;const sakla=()=>{KD_T={s,t:Date.now(),b:R.uid}};sakla();
  openSheet(`<div class="sk2 kd-form"><div class="sk2-orta" id="skOrta"><div class="kd-ust"><i>${KD_IC}</i><h2>Bize anlat</h2></div>
    <p class="muted kd-alt">Bir üye sizi rahatsız ettiyse, ısrarla yazıyorsa ya da bir konuşma içinize sinmediyse buradan bize yazın. Ekipten biri okur, 24 saat içinde size döner.</p>
    <label class="kd-et" for="kdT">Ne oldu?</label><div class="kd-bas" role="group" aria-label="Hazır başlangıçlar">${KD_BAS.map(b=>`<button type="button" data-kdb="${esc(b)}" aria-pressed="${s.bas.includes(b)}">${esc(b)}</button>`).join("")}</div>
    <textarea id="kdT" rows="4" maxlength="400" placeholder="Birkaç cümle yeter" aria-label="Ne oldu?">${esc(s.t)}</textarea><p class="warn" id="kdU" role="alert" hidden></p>
    <div id="kdG"></div><div id="kdK"></div><p class="sk2-not kd-son">Yazdığınızı karşı tarafa söylemeyiz. Acil bir tehlike varsa 112'yi arayın.</p></div>
    <footer class="sk2-son"><button class="btn wide" id="kdGo" type="button">Ekibe gönder</button></footer></div>`);
  const t=$("#kdT"),or=$("#skOrta"),uyar=m=>{const e=$("#kdU");e.hidden=!m;e.textContent=m||"";if(m)setTimeout(()=>{if(e.isConnected)e.scrollIntoView({block:"nearest"})},60)};// kutunun hemen altında: butonun üstündeyken klavye açıkken görünmüyordu (29 Aralık 2026)
  const kay=()=>or.toggleAttribute("data-no-drag",or.scrollTop>4);or.onscroll=kay;
  document.querySelectorAll("#sheet [data-kdb]").forEach(b=>b.onclick=()=>{const v=b.dataset.kdb,on=!s.bas.includes(v);s.bas=on?[...s.bas,v]:s.bas.filter(x=>x!==v);b.setAttribute("aria-pressed",on);uyar("");sakla()});
  const gorCiz=()=>{const e=$("#kdG");if(!e)return;e.innerHTML=gorFormHTML(s.gor);gorFormBagla(e,s.gor,{kap:()=>document.querySelector("#sheet .kd-form"),kapat:closeSheet,don:()=>{sakla();showBizeAnlat()}},gorCiz)};gorCiz();
  const kisi=()=>{const l=s.cok?hepsi:hepsi.slice(0,5),b=s.u&&(R.blocks||[]).includes(s.u),sor=s.sor&&!s.u,sohbet=s.u&&state.chats.some(c=>c.u===s.u),sol=($(".kd-cips")||{}).scrollLeft||0;
    $("#kdK").innerHTML=!hepsi.length?"":`<p class="kd-et" id="kdKb">Kiminle ilgili?</p>${sor?`<p class="warn kd-ip" id="kdKi" role="alert">Kim olduğunu seçmediniz. Seçerseniz hemen bakarız. Listede yoksa seçmeden de gönderebilirsiniz.</p>`:`<p class="muted kd-ip" id="kdKi">Seçerseniz kimden bahsettiğinizi hemen anlarız. Seçmeseniz de olur.</p>`}<div class="kd-cips${s.sor?" kd-hep":""}" role="group" aria-labelledby="kdKb" aria-describedby="kdKi">${l.map(k=>`<button type="button" class="kd-cip" data-kdk="${esc(k)}" aria-pressed="${s.u===k}">${av(k,54)}<span>${esc(U[k].n)}</span></button>`).join("")}${s.cok?"":`<button type="button" class="kd-cip kd-cok" id="kdCok"><i>+${hepsi.length-5}</i><span>Hepsi</span></button>`}</div>
      ${s.u?`${b?"":swHTML("kdE",s.engel,"Hemen engelle","Biz bakarken size yazamasın")}${sohbet?`<p class="hint">Aranızdaki son mesajlar da ekibe gider.</p>`:""}`:""}`;
    const go=$("#kdGo");if(go&&!go.disabled)go.textContent=sor?"Seçmeden gönder":"Ekibe gönder";
    const cp=$(".kd-cips");if(cp)cp.scrollLeft=sol;
    $("#kdK").querySelectorAll("[data-kdk]").forEach(x=>x.onclick=()=>{s.u=s.u===x.dataset.kdk?null:x.dataset.kdk;kisi();sakla()});
    const c=$("#kdCok");if(c)c.onclick=()=>{s.cok=true;kisi()};
    const e=$("#kdK [data-set]");if(e)e.onclick=()=>{s.engel=!s.engel;e.setAttribute("aria-checked",s.engel)}};
  let geldi=false;const eski=kdEskiler().then(l=>{geldi=true;const y=l.filter(u=>!hepsi.includes(u));if(!y.length||t!==$("#kdT"))return;hepsi.push(...y);if(!s.sor)s.cok=hepsi.length<=6;kisi()});
  kisi();t.oninput=()=>{s.t=t.value;uyar("");sakla()};
  $("#kdGo").onclick=async()=>{
    const y=t.value.trim(),m=[s.bas.length?s.bas.join(", ")+".":"",y].filter(Boolean).join(" ");if(!s.bas.length&&sikKelime(y)<KD_EN_AZ){uyar(`Göndermek için yukarıdan birini seçin ya da en az ${KD_EN_AZ} farklı kelime yazın.`);t.focus();return}
    const g=$("#kdGo");if(g.disabled)return;g.disabled=true;g.textContent="Gönderiliyor";uyar("");
    // ne kişi ne görüntü varsa bir kere sorulur; ikinci basışta seçmeden de gider (Berk, 29 Aralık 2026)
    if(!s.u&&!s.gor.length&&!s.sor){if(!geldi)await Promise.race([eski,new Promise(r=>setTimeout(r,2500))]);if(!g.isConnected)return;
      if(hepsi.length&&!s.u){s.sor=true;s.cok=true;sakla();g.disabled=false;t.blur();kisi();setTimeout(()=>{const e=$("#kdKb");if(e)e.scrollIntoView({block:"start",behavior:"smooth"})},80);return}}
    const key=s.u?(state.chats.some(c=>c.u===s.u)?"k:":"u:")+s.u:"b:anlat";
    try{const gor=await gorFormYukle(s.gor);await logReport(key,s.sebep||"Bize anlattı",{detay:m,konu:KD_KONU,...(gor.length?{gor}:{}),...(s.u?{}:{pv:"Bize anlat: ? | "})})}
    catch(e){const x=$("#kdGo");if(x){x.disabled=false;x.textContent="Tekrar gönder";uyar("Gönderilemedi, yazdıklarınız duruyor. "+sikNeden(e))}return}
    KD_T=null;s.gor.forEach(z=>URL.revokeObjectURL(z.src));
    const eng=s.u&&s.engel&&!(R.blocks||[]).includes(s.u),d=eng?(REMOTE?await KDB.block(s.u).then(()=>1,()=>0):1):-1,ad=s.u&&U[s.u]?U[s.u].n:"";
    if(!document.querySelector("#sheet .kd-form"))return;
    openSheet(`<div class="sk2 kd-form"><div class="sk2-orta sk2-bitti"><i class="sk2-buyuk">${KD_IC}</i><h2>Yazdığınız bize ulaştı</h2>${sikYol([["Aldık",sikSimdi(),"ok"],...(d===1?[[ad+" engellendi","Artık size yazamaz ve arayamaz.","ok"]]:d===0?[["Engelleme olmadı","Profilinden yeniden deneyebilirsiniz.","son"]]:[]),["Ekip okuyor","24 saat içinde size döneriz.","simdi"],...(kadinMi()?[["Sonra bir daha sorarız","Konu kapandıktan 3 gün sonra, hâlâ sürüyor mu diye.","son"]]:[])])}</div>
      <footer class="sk2-son"><button class="btn wide" id="kdT2" type="button">Tamam</button><button class="btn line wide" id="kdAy" type="button">Kimler bana yazabilir, ayarla</button></footer></div>`);
    $("#kdT2").onclick=closeSheet;$("#kdAy").onclick=()=>{R.ayarAc="gizlilik";showSettings()};
  };
}
function showHalaSuruyor(g){
  openSheet(`<div class="kd kd-bitti"><div class="kd-ic">${KD_IC}</div><h2>Hâlâ devam ediyor mu?</h2><p>Bize yazdığın konuya baktık ve kapattık. Yeniden rahatsız eden olduysa bilelim.</p>
    <button class="btn wide" id="kdH" type="button">Hayır, bitti</button><button class="btn line wide" id="kdE2" type="button">Evet, sürüyor</button></div>`);
  $("#kdH").onclick=()=>{closeSheet();toast("Sevindik. Bir şey olursa yine yaz.")};
  $("#kdE2").onclick=()=>showBizeAnlat({u:g&&g.u,sebep:"Hâlâ sürüyor"});
}
// Mesajlar: "Mesaj istekleri" satırının altında
{const vmH=vMesajlar;vMesajlar=function(){const r=vmH.apply(this,arguments);
  try{const e=$("#istekRow");if(e&&kdAcik()&&!$("#kdRow")){e.insertAdjacentHTML("afterend",`<button class="row istek-row kd-row" id="kdRow" type="button"><span class="istek-ic">${KD_IC}</span><span class="t"><b>Bize anlat</b><div>Canını sıkan biri varsa ekibe yaz</div></span><span class="meta"><span class="istek-ok">${IC.chev}</span></span></button>`);$("#kdRow").onclick=()=>showBizeAnlat()}}catch(e){}
  return r}}
// Ayarlar > Gizlilik ve mesajlar > Güvenlik
{const ssH=showSettings;showSettings=function(){const r=ssH.apply(this,arguments);
  try{const e=$("#engList");if(e&&kdAcik()&&!$("#kdSet")){e.insertAdjacentHTML("beforebegin",`<button class="set-row" id="kdSet" type="button"><span><b>Bize anlat</b><small>Biri canını sıktıysa ekibe yaz, 24 saat içinde döneriz.</small></span></button>`);$("#kdSet").onclick=()=>showBizeAnlat()}}catch(e){}
  return r}}
// bildirime dokununca
{const bgK=bildirimeGit;bildirimeGit=function(n){const g=n&&n.go||{};
  if(g.anlat||g.sor3){
    if(!n.read){n.read=true;if(REMOTE&&window.KDB&&KDB.markNotifsRead)KDB.markNotifsRead([n.id]).catch(()=>{})}
    if(n.type==="duyuru"&&n.did&&REMOTE&&window.KDB&&KDB.duyuruAcildi&&!n._say){n._say=1;KDB.duyuruAcildi(n.did,"bildirim")}
    closeSheet();kdMesajlar();setTimeout(()=>g.sor3?showHalaSuruyor(g):showKadinPencere(),220);return}
  return bgK.apply(this,arguments)}}
