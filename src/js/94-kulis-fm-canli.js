/* ============ KULİS FM · CANLI (12 Aralık 2026) ============
   Yönetici paneli > İletişim > Kulis FM'den bir yayın seçilince (config/genel.fm) Keşfet'teki "Çok yakında" bandı
   canlı oynatıcıya döner; "Kapat" seçilince eski "Çok yakında" bandı geri gelir. Görüntü yok: sadece Oynat/Durdur ve ses.
   Ses tek bir <audio> ile çalar, ekranlar arasında gezerken, başka uygulamaya geçince ve kilit ekranında da devam eder
   (kilit ekranı düğmeleri Media Session ile). iPhone tarayıcısı sesi siteye ayarlatmadığı için orada ses çubuğu yok,
   telefonun tuşları kullanılır. Durdurunca yayına bağlantı kesilir (boşuna veri harcanmaz), yeniden başlatınca canlı
   yayının o anına bağlanır. Keşfet dışındayken çalıyorsa alt menünün üstünde küçük bir "Kulis FM" düğmesi durur. */
const FM_KANAL={
  cfm:{ad:"Christmas FM Classics",alt:"Eski usul Noel klasikleri",url:"https://christmasfm.cdnstream1.com/2550_128.mp3",site:"https://christmasfm.com"},
  tcs:{ad:"The Christmas Station",alt:"Reklamsız Noel şarkıları",url:"https://stream.thechristmasstation.org/main/64.aac",site:"https://thechristmasstation.org"},
  kendi:{ad:"Kulis FM Canlı",alt:"Kulis'in kendi canlı yayını",url:"https://radyo.kulistr.online/kulis",site:"https://kulistr.com"}
};
R.fm="";
const FM={ses:null,caliyor:false,yukleniyor:false};
const fmSesAyarlanir=()=>!isIOS();
function fmKanal(){return FM_KANAL[R.fm]||null}
function fmSes(){
  if(FM.ses)return FM.ses;
  const a=new Audio();a.preload="none";a.setAttribute("playsinline","");
  let v=+LS("kulis_fm_ses",0.8);if(!(v>=0&&v<=1))v=0.8;a.volume=v;
  a.addEventListener("playing",()=>{FM.caliyor=true;FM.yukleniyor=false;fmCiz();fmKayit(true)});
  a.addEventListener("waiting",()=>{if(FM.caliyor){FM.yukleniyor=true;fmCiz()}});
  a.addEventListener("pause",()=>{if(FM.caliyor){FM.caliyor=false;FM.yukleniyor=false;fmCiz()}});
  a.addEventListener("error",()=>{if(!a.getAttribute("src"))return;const vardi=FM.caliyor||FM.yukleniyor;fmKes();if(vardi)toast("Kulis FM'e şu an ulaşılamadı, birazdan yeniden dene")});
  FM.ses=a;return a;
}
function fmCal(){
  const k=fmKanal();if(!k)return;const a=fmSes();
  FM.yukleniyor=true;fmCiz();
  a.src=k.url+(k.url.includes("?")?"&":"?")+"kulis="+Date.now();// her seferinde yayının o anına bağlan
  const p=a.play();if(p&&p.catch)p.catch(e=>{if(e&&e.name==="AbortError")return;fmKes();toast("Kulis FM başlatılamadı, bir daha dokun")});
  try{if("mediaSession" in navigator){navigator.mediaSession.metadata=new MediaMetadata({title:"Kulis FM",artist:k.ad,album:"Kulis",artwork:[{src:"icons/icon-192.png",sizes:"192x192",type:"image/png"},{src:"icons/icon-512.png",sizes:"512x512",type:"image/png"}]});
    navigator.mediaSession.setActionHandler("play",fmCal);navigator.mediaSession.setActionHandler("pause",fmDurdur);navigator.mediaSession.setActionHandler("stop",fmDurdur)}}catch(e){}
  track("fm_dinle",{k:R.fm});
}
// dinleyici sayısı için: dinlerken kayıt (yönetici panelinde "şu an X kişi dinliyor")
let FM_KAYITLI=false;
function fmKayit(on){if(on===FM_KAYITLI)return;FM_KAYITLI=on;try{if(REMOTE&&window.KDB&&KDB.fmDinliyor)KDB.fmDinliyor(on)}catch(e){}}
function fmKes(){fmKayit(false);const a=FM.ses;FM.caliyor=false;FM.yukleniyor=false;if(a){try{a.pause()}catch(e){}a.removeAttribute("src");try{a.load()}catch(e){}}
  try{if("mediaSession" in navigator)navigator.mediaSession.playbackState="none"}catch(e){}fmCiz()}
function fmDurdur(){fmKes()}
function fmDegistir(){if(FM.caliyor||FM.yukleniyor)fmDurdur();else fmCal()}
const FM_OYNAT='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.2v13.6a.8.8 0 0 0 1.2.7l11-6.8a.8.8 0 0 0 0-1.4l-11-6.8A.8.8 0 0 0 8 5.2z" fill="currentColor"/></svg>';
const FM_DUR='<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="6" y="5" width="4.2" height="14" rx="1.2" fill="currentColor"/><rect x="13.8" y="5" width="4.2" height="14" rx="1.2" fill="currentColor"/></svg>';
const FM_YUK='<svg viewBox="0 0 24 24" aria-hidden="true" class="fm-don"><circle cx="12" cy="12" r="8" fill="none" stroke="currentColor" stroke-width="2.6" stroke-dasharray="34 60" stroke-linecap="round"/></svg>';
const fmIkon=()=>FM.yukleniyor?FM_YUK:FM.caliyor?FM_DUR:FM_OYNAT;
const fmEtiket=()=>FM.yukleniyor?"Bağlanıyor…":FM.caliyor?"Durdur":"Oynat";
// --- Keşfet bandı: yayın açıksa canlı hali ---
{const eskiBand=fmBandHTML;fmBandHTML=function(){const k=fmKanal();if(!k)return eskiBand();
  return `<div class="fm-band fm-canli${FM.caliyor?" calar":""}" id="fmSerit" role="button" tabindex="0" aria-label="Kulis FM canlı yayında. Ayrıntılar için dokun">
    ${FM_PLAK("fmpb")}
    <span class="fm-b-m"><span class="fm-b-ust"><span class="fm-rozet fm-canli-roz"><i></i>CANLI</span>${FM_CUBUK(5)}</span>
      <b>Kulis FM</b><span class="fm-b-merak">${esc(k.alt)}</span></span>
    <button class="fm-b-oyn" id="fmBandOyn" aria-label="${fmEtiket()}">${fmIkon()}</button></div>`}}
{const eskiPencere=fmPencere;fmPencere=function(){if(!fmKanal())return eskiPencere();fmCanliPencere()}}
function fmCanliPencere(){
  const k=fmKanal();if(!k)return;track("fm_canli_ac");
  const v=FM.ses?FM.ses.volume:(+LS("kulis_fm_ses",0.8));
  openSheet(`<div class="fm-p fm-cp" id="fmCp">
    <div class="fm-p-sahne">${FM_PLAK("fmpp")}${FM_CUBUK(9)}</div>
    <span class="fm-rozet fm-canli-roz"><i></i>CANLI · 7/24</span>
    <h2>Kulis FM</h2>
    <p class="fm-p-alt">${esc(k.alt)}. Dinlerken Kulis'te gezebilirsin, başka uygulamaya geçsen de çalmaya devam eder.</p>
    <button class="btn wide fm-buyuk" id="fmBuyuk">${fmIkon()}<span>${fmEtiket()}</span></button>
    ${fmSesAyarlanir()?`<label class="fm-ses"><span aria-hidden="true">${IC_FM_SES0}</span><input type="range" id="fmSesCubuk" min="0" max="100" step="1" value="${Math.round(v*100)}" aria-label="Ses düzeyi"><span aria-hidden="true">${IC_FM_SES1}</span></label>`:`<p class="hint fm-ios">Sesi telefonunun yan tuşlarıyla açıp kısabilirsin.</p>`}
    ${(typeof R!=="undefined"&&R.admin)?`<p class="fm-dinleyen" id="fmDinleyen" title="Sadece yöneticiler görür"><i></i><span>Dinleyenler sayılıyor…</span></p>`:""}
    <p class="fm-kaynak">Yayın: <a href="${k.site}" target="_blank" rel="noopener">${esc(k.ad)}</a></p></div>`);
  const b=$("#fmBuyuk");if(b)b.onclick=fmDegistir;
  if(R.admin)fmDinleyenGuncelle();
  const s=$("#fmSesCubuk");if(s){const ayarla=()=>{const x=Math.max(0,Math.min(1,s.value/100));fmSes().volume=x;LSset("kulis_fm_ses",x);s.style.setProperty("--dolu",(x*100)+"%")};s.oninput=ayarla;s.style.setProperty("--dolu",(v*100)+"%")}
}
const IC_FM_SES0='<svg viewBox="0 0 24 24" width="20" height="20"><path d="M4 9.5v5h3.6l4.4 3.7V5.8L7.6 9.5z" fill="currentColor"/></svg>';
const IC_FM_SES1='<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 9.5v5h3.6l4.4 3.7V5.8L7.6 9.5z" fill="currentColor" stroke="none"/><path d="M15.5 9a4.5 4.5 0 0 1 0 6M18.3 6.4a8.2 8.2 0 0 1 0 11.2"/></svg>';
// --- her yeri güncelle: bant, pencere, alt menü üstündeki küçük düğme ---
function fmCiz(){try{
  fmAkisHap();
  const bo=$("#fmBandOyn");if(bo){bo.innerHTML=fmIkon();bo.setAttribute("aria-label",fmEtiket())}
  const bs=$("#fmSerit");if(bs)bs.classList.toggle("calar",FM.caliyor);
  const b=$("#fmBuyuk");if(b)b.innerHTML=fmIkon()+"<span>"+fmEtiket()+"</span>";
  document.body.classList.toggle("fm-caliyor",FM.caliyor||FM.yukleniyor);
  let c=$("#fmChip");const goster=(FM.caliyor||FM.yukleniyor)&&fmKanal();
  if(!goster){if(c)c.remove();return}
  if(!c){c=document.createElement("button");c.id="fmChip";c.className="fm-chip";c.onclick=e=>{if(e.target.closest(".fm-chip-dur")){fmDurdur();return}fmCanliPencere()};document.body.appendChild(c)}
  c.setAttribute("aria-label","Kulis FM çalıyor. Açmak için dokun");
  c.innerHTML=`${FM_CUBUK(4)}<span>Kulis FM</span><span class="fm-chip-dur" role="button" aria-label="Durdur">${fmIkon()}</span>`;
  try{if("mediaSession" in navigator)navigator.mediaSession.playbackState=FM.caliyor?"playing":"paused"}catch(e){}
}catch(e){}}
// bant çizildikten sonra düğmesini bağla (bant her Keşfet çiziminde yeniden kurulur)
{const eskiEkle=fmSeritEkle;fmSeritEkle=function(){eskiEkle();const bo=$("#fmBandOyn");if(bo&&!bo.dataset.b){bo.dataset.b=1;bo.onclick=e=>{e.stopPropagation();fmDegistir()};bo.onkeydown=e=>e.stopPropagation()}}}
// yönetici yayını değiştirince / kapatınca (56-acilis.js config/genel dinleyicisinden çağrılır)
function fmAyarGeldi(fm){
  fm=FM_KANAL[fm]?fm:"";if(fm===R.fm)return;const caliyordu=FM.caliyor||FM.yukleniyor;
  R.fm=fm;
  if(caliyordu){fmKes();if(fm)fmCal();else toast("Kulis FM yayını şimdilik kapandı")}
  const s=$("#fmSerit");if(s){s.remove();const v=$("#view");if(v)v.classList.remove("fm-var")}
  if(typeof fmSeritEkle==="function")fmSeritEkle();
  if($("#fmCp")&&$("#scrim").classList.contains("open")){if(fm)fmCanliPencere();else closeSheet()}// sadece pencere şu an açıksa
  fmCiz();
}

// ---------- yönetici: şu an kaç kişi dinliyor (pencere ya da panel açıkken 15 sn'de bir yenilenir) ----------
let FM_DY_T=0;
function fmDinleyenYaz(d){
  const m=d?`Şu an <b>${d.kisi}</b> kişi dinliyor${d.cihaz>d.kisi?` <small>(${d.cihaz} cihaz)</small>`:""}`:"Dinleyen sayısı alınamadı";
  document.querySelectorAll("#fmDinleyen span,#fmAdmDinleyen span").forEach(e=>e.innerHTML=m);
}
function fmDinleyenGuncelle(){
  clearTimeout(FM_DY_T);
  if(!$("#fmDinleyen")&&!document.querySelector("#fmAdmDinleyen"))return;// panel sekmesi sonradan yüklenen parçada
  if(!(REMOTE&&window.KDB&&KDB.adminFmDinleyen)){fmDinleyenYaz(null);return}
  KDB.adminFmDinleyen().then(fmDinleyenYaz).catch(()=>fmDinleyenYaz(null))
    .finally(()=>{FM_DY_T=setTimeout(()=>{const acik=$("#scrim").classList.contains("open")&&$("#fmDinleyen");if(acik||$("#adm.open #fmAdmDinleyen"))fmDinleyenGuncelle()},15000)});
}

// ---------- Akış: "Popüler / Yeni / Haftanın" satırının sağında küçük Kulis FM hapı (yayın açıkken) ----------
function fmAkisHap(){try{
  const h=document.querySelector("#view .feed-head");let b=$("#fmAkis");
  if(!h||!fmKanal()){if(b)b.remove();if(document.body.classList.contains("fm-akis-gorunur"))document.body.classList.remove("fm-akis-gorunur");return}
  if(!b||b.parentNode!==h){if(b)b.remove();b=document.createElement("button");b.id="fmAkis";b.className="fm-akis";
    b.onclick=e=>{e.stopPropagation();try{track("fm_akis_tik")}catch(er){}fmDegistir()};h.appendChild(b)}
  const cal=FM.caliyor||FM.yukleniyor;b.classList.toggle("calar",cal);
  b.setAttribute("aria-label",cal?"Kulis FM çalıyor. Durdurmak için dokun":"Kulis FM canlı. Dinlemek için dokun");
  requestAnimationFrame(fmAkisGorunur);
  b.innerHTML=`<i class="fm-akis-n" aria-hidden="true"></i><span class="fm-akis-y">Kulis FM</span>${FM.caliyor?FM_CUBUK(3):""}<span class="fm-akis-i">${fmIkon()}</span>`;
}catch(e){}}
{const vAkisFm=vAkis;vAkis=function(){vAkisFm();fmAkisHap();fmAkisGorunur()}}
// hap ekrandayken alttaki yüzen küçük düğme gizlensin (aynı şey iki kere görünmesin)
function fmAkisGorunur(){const b=$("#fmAkis");let g=false;if(b){const r=b.getBoundingClientRect();g=r.bottom>60&&r.top<innerHeight-120}if(document.body.classList.contains("fm-akis-gorunur")!==g)document.body.classList.toggle("fm-akis-gorunur",g)}
{const r0=render;render=function(){r0.apply(this,arguments);try{fmAkisGorunur()}catch(e){}}}
{let bekle=0;addEventListener("scroll",()=>{if(bekle)return;bekle=requestAnimationFrame(()=>{bekle=0;fmAkisGorunur()})},{passive:true,capture:true})}
setTimeout(fmAkisHap,0);
