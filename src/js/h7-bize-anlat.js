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
function showBizeAnlat(o){
  o=o||{};const hepsi=kdKisiler();if(o.u&&U[o.u]&&!hepsi.includes(o.u))hepsi.unshift(o.u);
  const s={u:o.u&&U[o.u]?o.u:null,engel:true,cok:hepsi.length<=6};
  openSheet(`<div class="kd-form"><h2>Bize anlat</h2><p class="muted kd-alt">Bir üye seni rahatsız ettiyse, ısrarla yazıyorsa ya da bir konuşma içine sinmediyse buradan bize yaz. Ekipten biri okur, 24 saat içinde sana döner.</p>
    <label class="kd-et" for="kdT">Ne oldu?</label><textarea id="kdT" rows="4" maxlength="500" placeholder="Birkaç cümle yeter"></textarea><p class="warn" id="kdU" role="alert" hidden></p>
    <div id="kdK"></div>
    <button class="btn wide" id="kdGo" type="button">Ekibe gönder</button>
    <p class="hint kd-son">Bize yazdığını karşı tarafa söylemeyiz. Acil bir tehlike varsa 112'yi ara.</p></div>`);
  const t=$("#kdT"),uyar=m=>{const e=$("#kdU");e.hidden=!m;e.textContent=m||"";if(m)setTimeout(()=>{if(e.isConnected)e.scrollIntoView({block:"nearest"})},60)};// kutunun hemen altında: butonun üstündeyken klavye açıkken görünmüyordu (29 Aralık 2026)
  const kisi=()=>{const l=s.cok?hepsi:hepsi.slice(0,5),b=s.u&&(R.blocks||[]).includes(s.u),sohbet=s.u&&state.chats.some(c=>c.u===s.u);
    $("#kdK").innerHTML=!hepsi.length?"":`<p class="kd-et" id="kdKb">Kiminle ilgili? <span class="muted">(istersen)</span></p><p class="muted kd-ip" id="kdKi">Seçersen kimden bahsettiğini hemen anlarız. Seçmeden de gönderebilirsin.</p><div class="kd-cips" role="group" aria-labelledby="kdKb" aria-describedby="kdKi">${l.map(k=>`<button type="button" class="kd-cip" data-kdk="${esc(k)}" aria-pressed="${s.u===k}">${av(k,28)}<span>${esc(U[k].n)}</span></button>`).join("")}${s.cok?"":`<button type="button" class="kd-cip kd-cok" id="kdCok">Hepsini göster</button>`}</div>
      ${s.u?`${b?"":swHTML("kdE",s.engel,"Bu kişiyi şimdi engelle","Biz bakarken sana yazamasın")}${sohbet?`<p class="hint">Aranızdaki son mesajlar da ekibe gider.</p>`:""}`:""}`;
    $("#kdK").querySelectorAll("[data-kdk]").forEach(x=>x.onclick=()=>{s.u=s.u===x.dataset.kdk?null:x.dataset.kdk;kisi()});
    const c=$("#kdCok");if(c)c.onclick=()=>{s.cok=true;kisi()};
    const e=$("#kdK [data-set]");if(e)e.onclick=()=>{s.engel=!s.engel;e.setAttribute("aria-checked",s.engel)}};
  kisi();t.oninput=()=>uyar("");
  $("#kdGo").onclick=()=>{
    const m=t.value.trim();if(sikKelime(m)<KD_EN_AZ){uyar(`Göndermek için en az ${KD_EN_AZ} farklı kelime yaz.`);t.focus();return}
    const g=$("#kdGo");g.disabled=true;g.textContent="Gönderiliyor…";uyar("");
    const key=s.u?(state.chats.some(c=>c.u===s.u)?"k:":"u:")+s.u:"b:anlat";
    Promise.resolve(logReport(key,o.sebep||"Bize anlattı",{detay:m,konu:KD_KONU,...(s.u?{}:{pv:"Bize anlat: ? | "})})).then(()=>{
      const eng=s.u&&s.engel&&!(R.blocks||[]).includes(s.u);
      return (eng&&REMOTE?KDB.block(s.u).then(()=>1,()=>0):Promise.resolve(eng?1:-1)).then(d=>{
        openSheet(`<div class="kd kd-bitti"><div class="kd-ic">${KD_IC}</div><h2>Bize ulaştı</h2><p>Ekipten biri okuyup 24 saat içinde sana dönecek.${d===1?` ${esc(U[s.u].n)} artık sana yazamaz.`:d===0?" Engelleme olmadı, profilinden yeniden deneyebilirsin.":""}</p><button class="btn wide" id="kdT2" type="button">Tamam</button></div>`);
        $("#kdT2").onclick=closeSheet})
    }).catch(()=>{const x=$("#kdGo");if(x){x.disabled=false;x.textContent="Tekrar gönder";uyar("Gönderilemedi, yazdıkların duruyor. İnternetine bakıp tekrar dene.")}});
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
