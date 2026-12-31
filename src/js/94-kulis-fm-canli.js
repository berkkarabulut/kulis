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
  a.addEventListener("pause",()=>{if(FM.caliyor){FM.caliyor=false;FM.yukleniyor=false;if(!KYT)sesOturumu("ambient");fmCiz()}});
  a.addEventListener("error",()=>{if(!a.getAttribute("src"))return;const vardi=FM.caliyor||FM.yukleniyor;fmKes();if(vardi)toast("Kulis FM'e şu an ulaşılamadı, birazdan yeniden dene")});
  FM.ses=a;return a;
}
function fmCal(){
  const k=fmKanal();if(!k)return;const a=fmSes();
  FM.yukleniyor=true;sesOturumu("playback");fmCiz();// iPhone: ekran kilitlenince de çalsın
  a.src=k.url+(k.url.includes("?")?"&":"?")+"kulis="+Date.now();// her seferinde yayının o anına bağlan
  const p=a.play();if(p&&p.catch)p.catch(e=>{if(e&&e.name==="AbortError")return;fmKes();toast("Kulis FM başlatılamadı, bir daha dokun")});
  try{if("mediaSession" in navigator){navigator.mediaSession.metadata=new MediaMetadata({title:"Kulis FM",artist:k.ad,album:"Kulis",artwork:[{src:"icons/icon-192.png",sizes:"192x192",type:"image/png"},{src:"icons/icon-512.png",sizes:"512x512",type:"image/png"}]});
    navigator.mediaSession.setActionHandler("play",fmCal);navigator.mediaSession.setActionHandler("pause",fmDurdur);navigator.mediaSession.setActionHandler("stop",fmDurdur)}}catch(e){}
  track("fm_dinle",{k:R.fm});
}
// dinleyici sayısı için: dinlerken kayıt (yönetici panelinde "şu an X kişi dinliyor")
let FM_KAYITLI=false;
function fmKayit(on){if(on===FM_KAYITLI)return;FM_KAYITLI=on;try{if(REMOTE&&window.KDB&&KDB.fmDinliyor)KDB.fmDinliyor(on)}catch(e){}}
function fmKes(){fmKayit(false);const a=FM.ses,vardi=FM.caliyor||FM.yukleniyor;FM.caliyor=false;FM.yukleniyor=false;if(a){try{a.pause()}catch(e){}a.removeAttribute("src");try{a.load()}catch(e){}}
  if(vardi&&!KYT)sesOturumu("ambient");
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
    <span class="fm-rozet fm-canli-roz"><i></i>${R.fm==="kendi"?"CANLI":"CANLI · 7/24"}</span>
    <h2>Kulis FM</h2>
    <p class="fm-p-alt">${esc(k.alt)}. Dinlerken Kulis'te gezebilirsin, başka uygulamaya geçsen de çalmaya devam eder.</p>
    <button class="btn wide fm-buyuk" id="fmBuyuk">${fmIkon()}<span>${fmEtiket()}</span></button>
    ${fmSesAyarlanir()?`<label class="fm-ses"><span aria-hidden="true">${IC_FM_SES0}</span><input type="range" id="fmSesCubuk" min="0" max="100" step="1" value="${Math.round(v*100)}" aria-label="Ses düzeyi"><span aria-hidden="true">${IC_FM_SES1}</span></label>`:`<p class="hint fm-ios">Sesi telefonunun yan tuşlarıyla açıp kısabilirsin.</p>`}
    ${(typeof R!=="undefined"&&(R.admin||(REMOTE&&R.uid)))?`<p class="fm-dinleyen" id="fmDinleyen"><i></i><span>Dinleyenler sayılıyor…</span></p>`:""}
    ${fmSohbetHTML()}
    <p class="fm-kaynak">Yayın: <a href="${k.site}" target="_blank" rel="noopener">${esc(k.ad)}</a></p></div>`);
  const b=$("#fmBuyuk");if(b)b.onclick=fmDegistir;
  fmSohbetBagla();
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

// ---------- Akış: Kulis Saati / Günün sorusu kartının hemen altında geniş Kulis FM şeridi (yayın açıkken) ----------
// 15 Aralık 2026: sıralama satırından buraya taşındı, daha dikkat çeksin diye tam genişlik.
function fmAkisHap(){try{
  const v=$("#view"),q=v&&v.querySelector(".qc"),h=v&&v.querySelector(".feed-head");let b=$("#fmAkis");
  if(!(q||h)||!fmKanal()){if(b)b.remove();if(document.body.classList.contains("fm-akis-gorunur"))document.body.classList.remove("fm-akis-gorunur");return}
  const yerde=b&&(q?b.previousElementSibling===q:b.nextElementSibling===h);
  if(!b||!yerde){if(b)b.remove();b=document.createElement("button");b.type="button";b.id="fmAkis";b.className="fm-akis";
    b.onclick=e=>{e.stopPropagation();if(e.target.closest(".fm-akis-i")){try{track("fm_akis_oynat")}catch(er){}fmDegistir();return}try{track("fm_akis_tik")}catch(er){}if(!(FM.caliyor||FM.yukleniyor))fmCal();fmCanliPencere()};
    if(q)q.after(b);else h.before(b)}
  const cal=FM.caliyor||FM.yukleniyor;b.classList.toggle("calar",cal);
  b.setAttribute("aria-label",cal?"Kulis FM çalıyor. Pencereyi ve sohbeti açmak için dokun":"Kulis FM canlı yayında. Dinlemek için dokun");
  requestAnimationFrame(fmAkisGorunur);
  const k=typeof fmKonuMetni==="function"?fmKonuMetni():"";
  const alt=FM.caliyor?`Çalıyor ${FM_CUBUK(3)}`:(k?esc(k):"Şu an yayındayız, herkes aynı şarkıyı dinliyor");
  b.innerHTML=`<span class="fm-akis-i" role="button" aria-label="${cal?"Durdur":"Oynat"}">${fmIkon()}</span><span class="fm-akis-m"><span class="fm-akis-roz"><i aria-hidden="true"></i>CANLI · KULİS FM</span><span class="fm-akis-y">${alt}</span></span><span class="fm-akis-git">${cal?"Aç":"Dinle"}<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg></span>`;
}catch(e){}}
{const vAkisFm=vAkis;vAkis=function(){vAkisFm();fmAkisHap();fmAkisGorunur()}}
// hap ekrandayken alttaki yüzen küçük düğme gizlensin (aynı şey iki kere görünmesin)
function fmAkisGorunur(){const b=$("#fmAkis");let g=false;if(b){const r=b.getBoundingClientRect();g=r.bottom>60&&r.top<innerHeight-120}if(document.body.classList.contains("fm-akis-gorunur")!==g)document.body.classList.toggle("fm-akis-gorunur",g)}
{const r0=render;render=function(){r0.apply(this,arguments);try{fmAkisGorunur()}catch(e){}}}
{let bekle=0;addEventListener("scroll",()=>{if(bekle)return;bekle=requestAnimationFrame(()=>{bekle=0;fmAkisGorunur()})},{passive:true,capture:true})}
setTimeout(fmAkisHap,0);

// ---------- Kulis FM canlı sohbet (pencerenin içinde) ----------
// Herkes yazabilir; sadece takma ad görünür. Mesajlar sunucudan geçer (fmSohbetYaz): yayın kapalıyken, susturulmuşken,
// 5 sn dolmadan ya da yasaklı kelimeyle yazılamaz. Son 50 mesaj görünür. Yöneticiler mesaj siler, kişiyi susturur, sohbeti temizler.
const FMS={off:null,liste:[],asagida:true,bekle:false,demo:null};
const fmsYonetici=()=>typeof R!=="undefined"&&(R.admin===true||R.isMod===true);
// beta (kulis-test) ve yerel demo: sunucu yok, sohbet bu cihazda örnek verilerle çalışır
const fmsGercek=()=>REMOTE&&typeof KDB!=="undefined"&&!KDB.isTest&&!!KDB.fmSohbetDinle;
const fmsBenim=()=>(fmsGercek()&&KDB.uid)?KDB.uid:"ben";
function fmSohbetHTML(){
  const uye=!!state.me&&!(typeof MSF!=="undefined"&&MSF.on);
  return `<section class="fm-sohbet" aria-label="Kulis FM canlı sohbet">
    <div class="fm-s-bas"><b>Canlı sohbet</b><small>Sadece takma ad görünür</small>${fmsYonetici()?`<button type="button" class="fm-s-temizle" id="fmsTemizle">Temizle</button>`:""}</div>
    <div class="fm-s-liste" id="fmsListe" role="log" aria-live="polite"><p class="fm-s-bos">Sohbet yükleniyor…</p></div>
    ${uye?`<form class="fm-s-yaz" id="fmsForm" autocomplete="off"><input id="fmsGir" type="text" maxlength="200" enterkeyhint="send" placeholder="Yayına bir şey yaz…" aria-label="Sohbete mesaj yaz"><button type="submit" class="fm-s-gon" aria-label="Gönder"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12l15-7-5 15-3-6z" fill="currentColor"/></svg></button></form>`
      :`<p class="hint fm-s-giris">Sohbete yazmak için giriş yap.</p>`}
  </section>`}
function fmSohbetKapat(){if(FMS.off){try{FMS.off()}catch(e){}FMS.off=null}}
function fmSohbetBagla(){
  fmSohbetKapat();const l=$("#fmsListe");if(!l)return;FMS.asagida=true;
  l.onscroll=()=>{FMS.asagida=l.scrollHeight-l.scrollTop-l.clientHeight<40};
  const gel=liste=>{if(!$("#fmsListe")){fmSohbetKapat();return}FMS.liste=liste;fmSohbetCiz()};
  if(fmsGercek())FMS.off=KDB.fmSohbetDinle(gel);
  else{if(!FMS.demo)FMS.demo=[{id:"d1",u:"x1",n:"gecekusu",c:"#8EC5FF",t:"Bu şarkı ne güzelmiş ya 🎶",ts:Date.now()-120e3},{id:"d2",u:"x2",n:"yildizli",c:"#F7B9AA",t:"Herkese iyi akşamlar",ts:Date.now()-60e3}];
    FMS.off=(()=>{const iv=setInterval(()=>gel(FMS.demo.slice(-50)),400);gel(FMS.demo.slice(-50));return()=>clearInterval(iv)})()}
  const f=$("#fmsForm");if(f)f.onsubmit=e=>{e.preventDefault();fmSohbetGonder()};
  const tz=$("#fmsTemizle");if(tz)tz.onclick=async()=>{if(!confirm("Sohbetteki bütün mesajlar silinsin mi?"))return;
    try{if(fmsGercek())await KDB.fmSohbetSil({hepsi:true});else FMS.demo=[];toast("Sohbet temizlendi")}catch(er){toast("Temizlenemedi")}};
}
function fmsSaat(ts){try{const d=new Date(ts);return String(d.getHours()).padStart(2,"0")+":"+String(d.getMinutes()).padStart(2,"0")}catch(e){return ""}}
function fmSohbetCiz(){
  const l=$("#fmsListe");if(!l)return;const L=FMS.liste;
  if(L===null){l.innerHTML=`<p class="fm-s-bos">Sohbet şu an yüklenemedi.</p>`;return}
  if(!L.length){l.innerHTML=`<p class="fm-s-bos">Henüz kimse yazmadı. İlk sen yaz 👋</p>`;return}
  if(FMS.menu&&document.querySelector(".fm-s-menu"))return;// yönetici menüsü açıkken listeyi yeniden çizme
  const ben=fmsBenim(),yon=fmsYonetici();
  l.innerHTML=L.map(m=>`<div class="fm-s-m${m.u===ben?" ben":""}" data-id="${esc(m.id)}"><p class="fm-s-ic"><span class="fm-s-n"${m.c&&/^#[0-9a-fA-F]{6}$/.test(m.c)?` style="color:${m.c}"`:""}>${esc(m.n||"Üye")}</span> <span class="fm-s-t">${esc(m.t||"")}</span></p><span class="fm-s-meta"><time class="fm-s-s">${fmsSaat(m.ts)}</time>${yon&&m.u!==ben?`<button type="button" class="fm-s-yon" data-fmsy="${esc(m.id)}" aria-label="Mesajı yönet">⋯</button>`:""}</span></div>`).join("");
  if(FMS.asagida)l.scrollTop=l.scrollHeight;
  l.querySelectorAll("[data-fmsy]").forEach(b=>b.onclick=()=>fmsYonet(L.find(x=>x.id===b.dataset.fmsy)));
}
async function fmSohbetGonder(){
  const g=$("#fmsGir");if(!g||FMS.bekle)return;const t=g.value.replace(/\s+/g," ").trim();if(!t)return;
  if(t.length>200){toast("Mesaj en fazla 200 harf olabilir");return}
  FMS.bekle=true;const btn=document.querySelector(".fm-s-gon");if(btn)btn.disabled=true;
  try{
    if(fmsGercek())await KDB.fmSohbetYaz(t);
    else{const son=FMS.demo.filter(m=>m.u==="ben").pop();if(son&&Date.now()-son.ts<5000){const er=new Error("hiz");er.details="hiz";throw er}
      FMS.demo.push({id:"d"+Date.now(),u:"ben",n:(state.me&&state.me.n)||"ben",c:(state.me&&state.me.c)||"",t,ts:Date.now()})}
    g.value="";FMS.asagida=true;try{track("fm_sohbet_yaz")}catch(e){}
  }catch(e){const k=String((e&&(e.details||e.message))||"");
    toast(/hiz|resource-exhausted/.test(k)?"Biraz yavaş, 5 saniyede bir mesaj atabilirsin":/kapali/.test(k)?"Yayın kapalıyken sohbet de kapalı":/sustur/.test(k)?"Sohbette bir süre yazamazsın":/kelime/.test(k)?"Bu mesajda izin verilmeyen bir kelime var":/ban/.test(k)?"Hesabın kısıtlı":"Gönderilemedi, tekrar dene")}
  finally{FMS.bekle=false;if(btn)btn.disabled=false}
}
function fmsYonet(m){if(!m)return;
  const satir=document.querySelector(`.fm-s-m[data-id="${CSS.escape(m.id)}"]`);if(!satir)return;
  const acik=document.querySelector(".fm-s-menu");if(acik){const ayni=acik.dataset.id===m.id;acik.remove();FMS.menu=null;if(ayni)return}
  FMS.menu=m.id;
  satir.insertAdjacentHTML("afterend",`<div class="fm-s-menu" data-id="${esc(m.id)}"><button type="button" data-fmsi="sil">Mesajı sil</button><button type="button" data-fmsi="10">10 dk sustur</button><button type="button" data-fmsi="1440">24 saat sustur</button><button type="button" data-fmsi="kalici" class="tehlike">Kalıcı sustur + mesajlarını sil</button></div>`);
  document.querySelectorAll(".fm-s-menu [data-fmsi]").forEach(b=>b.onclick=async()=>{const i=b.dataset.fmsi;
    if(i==="kalici"&&!confirm(`${m.n} sohbette kalıcı susturulsun ve bütün mesajları silinsin mi?`))return;
    FMS.menu=null;
    try{
      if(!fmsGercek()){FMS.demo=FMS.demo.filter(x=>i==="kalici"?x.u!==m.u:i==="sil"?x.id!==m.id:true);toast("Tamam");return}
      if(i==="sil"){await KDB.fmSohbetSil({id:m.id});toast("Mesaj silindi")}
      else if(i==="kalici"){await KDB.fmSustur(m.u,525600);await KDB.fmSohbetSil({uid:m.u});toast(`${m.n} susturuldu, mesajları silindi`)}
      else{await KDB.fmSustur(m.u,+i);toast(`${m.n} ${i==="10"?"10 dakika":"24 saat"} yazamaz`)}
    }catch(e){toast("Yapılamadı. "+hataNeden(e))}
    const mm=document.querySelector(".fm-s-menu");if(mm)mm.remove();});
}
// pencere kapanınca dinlemeyi bırak
{const kapat0=closeSheet;closeSheet=function(){kapat0.apply(this,arguments);if(!$("#fmCp")||!$("#scrim").classList.contains("open"))fmSohbetKapat()}}
