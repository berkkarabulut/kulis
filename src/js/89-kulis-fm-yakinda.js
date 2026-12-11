/* ============ KULİS FM · YAKINDA (11 Aralık 2026) ============
   Keşfet'in en üstünde merak uyandıran bir "Kulis FM · Çok yakında" bandı: dönen plak, usulca oynayan ses çubukları,
   birkaç saniyede bir yumuşakça değişen merak cümleleri. Dokununca tanıtım penceresi açılır.
   Band görünürken kaydırma kartı biraz kısalır (kalp/geç düğmeleri alt menünün altına kaçmasın).
   "Açılınca haber ver" bu cihazda işaretlenir (kulis_fm_haber); yayın açılınca duyuruyla herkese bildirilecek.
   Hareketi azalt açık cihazlarda plak dönmez, çubuklar oynamaz. Yayın başlayınca bu dosya gerçek oynatıcıyla değişecek. */
const FM_IC='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="8" width="18" height="12" rx="2.5"/><path d="M7 8l9-5"/><circle cx="15.5" cy="14" r="2.6"/><path d="M6.5 12.5h4M6.5 15.5h4"/></svg>';
const FM_PLAK=(id)=>`<svg class="fm-plak" viewBox="0 0 100 100" aria-hidden="true"><defs><radialGradient id="${id}" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#1b2238"/><stop offset="1" stop-color="#070a14"/></radialGradient></defs>
  <circle cx="50" cy="50" r="49" fill="url(#${id})"/>${[44,39,34,29,24].map(r=>`<circle cx="50" cy="50" r="${r}" fill="none" stroke="#ffffff" stroke-opacity=".07" stroke-width="1"/>`).join("")}
  <path d="M50 6a44 44 0 0 1 38 22" fill="none" stroke="#ffffff" stroke-opacity=".18" stroke-width="3" stroke-linecap="round"/>
  <circle cx="50" cy="50" r="17" fill="var(--nar)"/><circle cx="50" cy="50" r="2.6" fill="#070a14"/>
  <text x="50" y="47" text-anchor="middle" font-family="Newsreader,Georgia,serif" font-style="italic" font-size="8" fill="#2A0F05">Kulis</text><text x="50" y="57" text-anchor="middle" font-family="Figtree,sans-serif" font-weight="700" font-size="5.5" fill="#2A0F05" letter-spacing=".8">FM</text></svg>`;
const FM_CUBUK=n=>`<span class="fm-eq" aria-hidden="true">${Array.from({length:n},(_,i)=>`<i style="animation-delay:-${(i*0.37%1.3).toFixed(2)}s;animation-duration:${(0.9+(i*0.23)%0.8).toFixed(2)}s"></i>`).join("")}</span>`;
const FM_MERAK=["Gece yarısı, Kulis'te bir frekans açılıyor…","Senin itirafın da yayında okunabilir.","Herkes aynı anda, aynı şarkıyı dinleyecek.","Birine şarkı armağan edeceksin. O bilecek."];
function fmBandHTML(){
  return `<div class="fm-band" id="fmSerit" role="button" tabindex="0" aria-label="Kulis FM çok yakında. Ayrıntılar için dokun">
    ${FM_PLAK("fmpb")}
    <span class="fm-b-m"><span class="fm-b-ust"><span class="fm-rozet"><i></i>ÇOK YAKINDA</span>${FM_CUBUK(5)}</span>
      <b>Kulis FM</b><span class="fm-b-merak" id="fmMerak">${FM_MERAK[0]}</span></span>
    <span class="fm-b-ok" aria-hidden="true">${IC.chev||"›"}</span></div>`}
function fmPencere(){
  const haber=LS("kulis_fm_haber",false);track("fm_yakinda_ac");
  openSheet(`<div class="fm-p">
    <div class="fm-p-sahne">${FM_PLAK("fmpp")}${FM_CUBUK(9)}</div>
    <span class="fm-rozet"><i></i>ÇOK YAKINDA</span>
    <h2>Gece yarısı,<br>Kulis'te bir şey başlıyor.</h2>
    <p class="fm-p-alt">Işıklar sönünce açılacak bir frekans. Dokunup sadece dinleyeceksin. Herkes aynı anda aynı şarkıyı duyacak, aynı itirafa kulak verecek. Kimse kimin dinlediğini bilmeyecek.</p>
    <ul class="fm-l">
      <li><span class="fm-l-ik">♪</span><span><b>Gecenin şarkıları</b><small>Gece yarısına yakışan, içten eşlik etmelik parçalar</small></span></li>
      <li><span class="fm-l-ik">✎</span><span><b>İtirafın yayında</b><small>Gönderirsen sadece takma adınla okunur. Adın asla geçmez.</small></span></li>
      <li><span class="fm-l-ik">♡</span><span><b>İstek parça</b><small>Birine şarkı armağan et. Kime olduğunu sadece o anlar.</small></span></li>
      <li><span class="fm-l-ik">☾</span><span><b>Sadece geceleri</b><small>Belli saatlerde açılır, kaçırırsan bir sonraki geceyi beklersin.</small></span></li>
    </ul>
    <button class="btn wide" id="fmHaber" ${haber?"disabled":""}>${haber?"Haber vereceğiz ✓":"Açılınca ilk ben duyayım"}</button>
    <p class="hint" style="text-align:center;margin-top:10px">İlk yayının tarihini burada ve bildirimle duyuracağız.</p></div>`);
  const b=$("#fmHaber");if(b&&!haber)b.onclick=()=>{LSset("kulis_fm_haber",true);track("fm_haber_ver");b.disabled=true;b.textContent="Haber vereceğiz ✓";toast("Tamam! Kulis FM açılınca ilk sen duyacaksın")};
}
let FM_MERAK_IV=0;
function fmSeritEkle(){try{
  if(state.tab!=="kesfet"||$("#fmSerit"))return;const v=$("#view"),h=v&&v.querySelector(".ks-head");if(!h)return;
  const d=document.createElement("div");d.innerHTML=fmBandHTML();const el=d.firstElementChild;h.after(el);v.classList.add("fm-var");
  el.onclick=fmPencere;el.onkeydown=e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();fmPencere()}};
  // merak cümleleri: 4,5 sn'de bir yumuşak geçişle değişir
  clearInterval(FM_MERAK_IV);let i=0;
  if(!(window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches))FM_MERAK_IV=setInterval(()=>{const m=$("#fmMerak");if(!m){clearInterval(FM_MERAK_IV);return}
    m.classList.add("gizle");setTimeout(()=>{i=(i+1)%FM_MERAK.length;m.textContent=FM_MERAK[i];m.classList.remove("gizle")},420)},4500);
}catch(e){}}
{const vKesfetFm=vKesfet;vKesfet=function(){vKesfetFm();fmSeritEkle()}}
// ilk açılışta Keşfet bu dosyadan önce çizilmiş olabilir
setTimeout(fmSeritEkle,0);
