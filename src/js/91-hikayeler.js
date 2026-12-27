/* ============ KULİS HİKÂYELERİ (11 Aralık 2026) ============
   Akışın en üstünde Instagram'daki gibi hikâye çemberleri:
   - "Kulis": yöneticilerin attığı foto/video hikâyeler, 24 saat sonra kalkar (hikayeler koleksiyonu, dosya h/{uid}/...).
   - Kalıcı videolar (İlk itiraf, Eşleşme, Perde, Oyunlar, Bildirim). Sitenin kendi sunucusunda durur (icons/hikaye/), Firebase kotası harcamaz.
   - Hikâye ekleme/silme ve "kimler gördü" Yönetici paneli > İletişim > Hikâyeler'den (gec/admin.js). Akışta herkes sadece izler.
   Görüntüleyici: üstte ilerleme çizgileri, sağa dokun sonraki, sola dokun önceki, basılı tut dur, aşağı kaydır kapat.
   Yönetici hikâyenin altında "X kişi gördü"yü görür, dokununca görenlerin takma adları listelenir; hikâyeyi silebilir.
   Görülme: kişi bir hikâyeyi ilk açtığında hikayeGor/{id}/k/{uid} kaydı bir kez yazılır (sadece yönetici okur).
   Görülenler bu cihazda da tutulur (kulis_hk_gor): halka mercandan griye döner. */
const HK_NASIL=[
  // 27 Aralık 2026: videolar baştan yapıldı (Berk: "eski kaldılar çok"). Kulis FM Noel ve Profil kalktı, İlk itiraf, Perde ve Oyunlar geldi.
  // Çekim araçları: pazarlama/hikaye/ (ekran değişince oradan yeniden çekilir). Yeni video = yeni kimlik, herkese yeniden "yeni" görünür.
  {id:"nasil_ana_ekran",tur:"video",url:"icons/hikaye/ana_ekran.mp4",kapak:"icons/hikaye/ana_ekran.jpg",metin:"",ad:"Ana ekran"},
  {id:"hk_itiraf",tur:"video",url:"icons/hikaye/itiraf3.mp4",kapak:"icons/hikaye/itiraf3.jpg",metin:"",ad:"İlk itiraf"},
  {id:"hk_eslesme",tur:"video",url:"icons/hikaye/eslesme3.mp4",kapak:"icons/hikaye/eslesme3.jpg",metin:"",ad:"Eşleşme"},
  {id:"hk_perde",tur:"video",url:"icons/hikaye/perde3.mp4",kapak:"icons/hikaye/perde3.jpg",metin:"",ad:"Perde"},
  {id:"hk_oyun",tur:"video",url:"icons/hikaye/oyun3.mp4",kapak:"icons/hikaye/oyun3.jpg",metin:"",ad:"Oyunlar"},
  {id:"hk_bildirim",tur:"video",url:"icons/hikaye/bildirim3.mp4",kapak:"icons/hikaye/bildirim3.jpg",metin:"",ad:"Bildirim"}];
let HK_LISTE=[];// Kulis grubunun canlı hikâyeleri
const HK_IC={
  arti:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>',
  soru:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M9.6 9.3a2.5 2.5 0 0 1 4.8.9c0 1.7-2.4 2.1-2.4 3.6"/><circle cx="12" cy="17" r=".6" fill="currentColor"/></svg>',
  goz:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>',
  ses:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 5L6 9H3v6h3l5 4z"/><path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13"/></svg>',
  sessiz:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 5L6 9H3v6h3l5 4z"/><path d="M16 9l5 6M21 9l-5 6"/></svg>',
  cop:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 6h18M8 6V4h8v2M6 6l1 14h10l1-14"/></svg>'};
const hkGorOku=()=>{try{return new Set(JSON.parse(localStorage.getItem("kulis_hk_gor")||"[]"))}catch(e){return new Set()}};
function hkGorYaz(id){try{const s=[...hkGorOku()];if(!s.includes(id)){s.push(id);localStorage.setItem("kulis_hk_gor",JSON.stringify(s.slice(-300)));senkronYaz({hk:[id]})}}catch(e){}}
const hkYonetici=()=>REMOTE&&R.admin===true;
function hkGruplar(){
  const g=[];const simdi=Date.now();
  const k=HK_LISTE.filter(h=>h.url&&(!h.bitis||h.bitis>simdi)).sort((a,b)=>(a.ts||0)-(b.ts||0));
  if(k.length)g.push({id:"kulis",ad:"Kulis",kapak:"icons/icon-192.png",ogeler:k});
  // kalıcı videolar: her biri ayrı hikâye çemberi, kapakta kendi simgesi
  // "Ana ekran" videosu sadece iPhone'da tarayıcıdan girene (App Store açılana kadar); uygulamada, Android'de ve bilgisayarda yok
  HK_NASIL.forEach(o=>{if(o.id==="nasil_ana_ekran"&&!(typeof anaEkranGerek==="function"&&anaEkranGerek()))return;
    // iPhone'da tarayıcıdan bildirim açılamıyor (uygulama gerekiyor): videodaki yol orada yok, çember de çıkmaz
    if(o.id==="hk_bildirim"&&isIOS()&&!isStandalone()&&!IS_CAP)return;g.push({id:o.id,ad:o.ad,kapak:o.kapak.replace(".jpg","_k.jpg"),ogeler:[o]})});
  return g}
function hkSiraHTML(){
  const gor=hkGorOku(),g=hkGruplar();
  const cember=(gr,i)=>{const tamam=gr.ogeler.every(o=>gor.has(o.id));
    const ic=gr.kapak?`<img src="${esc(gr.kapak)}" alt="" loading="lazy">`:`<span class="hk-ic-soru">${HK_IC.soru}</span>`;
    return `<button class="hk-c${tamam?" goruldu":""}" data-hkg="${i}" aria-label="${esc(gr.ad)} hikâyeleri${tamam?"":" (yeni)"}"><span class="hl"><span class="hi">${ic}</span></span><b>${esc(gr.ad)}</b></button>`};
  return `<div class="hk-sira" id="hkSira" role="list">${g.map(cember).join("")}</div>`}
function hkSiraEkle(){try{
  if(state.tab!=="akis"||!state.me)return;const v=$("#view");if(!v)return;
  const eski=$("#hkSira");const d=document.createElement("div");d.innerHTML=hkSiraHTML();const el=d.firstElementChild;
  if(eski)eski.replaceWith(el);else v.prepend(el);
  el.querySelectorAll("[data-hkg]").forEach(b=>b.onclick=()=>hkAc(+b.dataset.hkg,0));
}catch(e){}}
{const vAkisHk=vAkis;vAkis=function(){vAkisHk();hkSiraEkle()}}
setTimeout(hkSiraEkle,0);
// canlı hikâyeleri dinle (giriş yapınca)
{let hkBasladi=false;const t=setInterval(()=>{if(hkBasladi){clearInterval(t);return}
  if(REMOTE&&window.KDB&&KDB.uid&&KDB.listenHikayeler&&state.me){hkBasladi=true;clearInterval(t);
    KDB.listenHikayeler(l=>{HK_LISTE=l||[];if(state.tab==="akis")hkSiraEkle();if($("#adm.open")&&ADM.tab==="hikaye")openAdminRemote()})}},1500);setTimeout(()=>clearInterval(t),120000)}

/* ---------- görüntüleyici ---------- */
let HKV=null;// {g,gi,oi,tm,bas,dur,kalan,video,sessiz}
function hkAc(gi,oi){
  const g=hkGruplar();if(!g[gi])return;
  hkKapat(true);
  const el=document.createElement("div");el.id="hkV";el.className="hk-v";el.setAttribute("role","dialog");el.setAttribute("aria-modal","true");el.setAttribute("aria-label","Hikâye");
  el.innerHTML=`<div class="hk-med" id="hkMed"></div><div class="hk-ust"><div class="hk-bar" id="hkBar"></div><div class="hk-kim"><span class="hk-kav" id="hkKav"></span><b id="hkAd"></b><small id="hkZ"></small>
    <button class="hk-btn" id="hkSes" aria-label="Sesi aç/kapat" hidden></button><button class="hk-btn" id="hkX" aria-label="Kapat">${IC.close}</button></div></div>
    <div class="hk-metin" id="hkMetin" hidden></div><div class="hk-alt" id="hkAlt"></div>
    <button class="hk-sol" id="hkSol" aria-label="Önceki"></button><button class="hk-sag" id="hkSag" aria-label="Sonraki"></button>`;
  document.body.appendChild(el);document.documentElement.classList.add("hk-acik");
  HKV={g,gi,oi,tm:0,bas:0,dur:false,kalan:0,video:null,sessiz:false};
  $("#hkX").onclick=()=>hkKapat();
  $("#hkSes").onclick=e=>{e.stopPropagation();if(!HKV)return;HKV.sessiz=!HKV.sessiz;if(HKV.video)HKV.video.muted=HKV.sessiz;hkSesIkon()};
  // dokun: sağ ileri, sol geri; basılı tut: dur; aşağı kaydır: kapat
  // aşağı kaydırınca hikâye parmağı takip eder (yumuşakça küçülür, arka plan açılır); yeterince inince aşağı kayarak kapanır, yoksa yerine oturur
  let t0=0,y0=0,x0=0,uzun=false,bt=0,surukle=false,basili=false,sonDy=0;
  const yerlestir=(dy,gecis)=>{const d=Math.max(0,dy),k=1-Math.min(d/window.innerHeight,1)*0.12;
    el.style.transition=gecis?"transform .28s cubic-bezier(.2,.8,.2,1),border-radius .28s,background-color .28s":"none";
    el.style.transform=d?`translateY(${d}px) scale(${k})`:"";el.style.borderRadius=d?Math.min(28,d/6)+"px":"";
    el.style.backgroundColor=d?`rgba(0,0,0,${Math.max(0,1-d/(window.innerHeight*0.9))})`:""};
  const bas=e=>{basili=true;surukle=false;sonDy=0;t0=Date.now();y0=e.clientY;x0=e.clientX;uzun=false;try{e.target.setPointerCapture(e.pointerId)}catch(_){}
    bt=setTimeout(()=>{uzun=true;hkDur(true)},200)};
  const oyna=e=>{if(!basili)return;const dy=e.clientY-y0,dx=e.clientX-x0;
    if(!surukle&&dy>10&&dy>Math.abs(dx)){surukle=true;clearTimeout(bt);hkDur(true)}
    if(surukle){sonDy=dy;yerlestir(dy,false)}};
  const birak=(e,yon)=>{if(!basili)return;basili=false;clearTimeout(bt);
    if(surukle){surukle=false;
      if(sonDy>Math.min(140,window.innerHeight*0.18)){yerlestir(window.innerHeight,true);setTimeout(()=>hkKapat(),260)}
      else{yerlestir(0,true);setTimeout(()=>{if(HKV)hkDur(false)},280)}
      return}
    if(uzun){hkDur(false);return}
    if(Date.now()-t0<600)yon>0?hkIleri():hkGeri()};
  [["hkSol",-1],["hkSag",1]].forEach(([id,yon])=>{const b=$("#"+id);b.onpointerdown=bas;b.onpointermove=oyna;b.onpointerup=e=>birak(e,yon);
    b.onpointercancel=()=>{basili=false;clearTimeout(bt);if(surukle){surukle=false;yerlestir(0,true)}if(uzun||HKV&&HKV.dur)setTimeout(()=>{if(HKV)hkDur(false)},280)};b.onclick=e=>e.preventDefault()});
  addEventListener("keydown",hkTus,true);
  hkGoster();
}
function hkTus(e){if(!HKV)return;if(e.key==="Escape"){e.stopPropagation();hkKapat()}else if(e.key==="ArrowRight")hkIleri();else if(e.key==="ArrowLeft")hkGeri();else if(e.key===" "){e.preventDefault();hkDur(!HKV.dur)}}
function hkKapat(sessizce){
  if(!HKV&&!$("#hkV"))return;
  try{clearInterval(HKV&&HKV.tm);if(HKV&&HKV.video){HKV.video.pause();HKV.video.removeAttribute("src");HKV.video.load()}}catch(e){}
  const el=$("#hkV");if(el)el.remove();document.documentElement.classList.remove("hk-acik");
  removeEventListener("keydown",hkTus,true);HKV=null;
  if(!sessizce&&state.tab==="akis")hkSiraEkle();
}
function hkOge(){return HKV&&HKV.g[HKV.gi]&&HKV.g[HKV.gi].ogeler[HKV.oi]}
function hkSesIkon(){const b=$("#hkSes");if(b&&HKV)b.innerHTML=HKV.sessiz?HK_IC.sessiz:HK_IC.ses}
function zamanOnce(ts){if(!ts)return "";const m=Math.floor((Date.now()-ts)/60000);return m<1?"şimdi":m<60?m+" dk":Math.floor(m/60)+" sa"}
function hkGoster(){
  const gr=HKV.g[HKV.gi],o=hkOge();if(!o){hkKapat();return}
  clearInterval(HKV.tm);HKV.dur=false;
  $("#hkBar").innerHTML=gr.ogeler.map((x,i)=>`<i><b style="width:${i<HKV.oi?100:0}%"></b></i>`).join("");
  $("#hkKav").innerHTML=gr.kapak?`<img src="${esc(gr.kapak)}" alt="">`:HK_IC.soru;
  $("#hkAd").textContent=gr.ad;$("#hkZ").textContent=o.ts?zamanOnce(o.ts):"";
  const m=$("#hkMed");m.innerHTML="";HKV.video=null;
  const mt=$("#hkMetin");mt.hidden=!o.metin;mt.textContent=o.metin||"";
  $("#hkSes").hidden=o.tur!=="video";
  if(o.tur==="video"){
    const v=document.createElement("video");v.src=o.url;v.playsInline=true;v.setAttribute("playsinline","");v.preload="auto";v.muted=HKV.sessiz;if(o.kapak)v.poster=o.kapak;
    m.appendChild(v);HKV.video=v;hkSesIkon();
    v.onended=()=>hkIleri();
    v.onerror=()=>{if(!HKV||HKV.video!==v)return;toast("Video açılamadı");setTimeout(hkIleri,800)};
    // play() sözü geç düşebilir: hikâye o arada kapandıysa (HKV=null) ya da sıradakine geçildiyse dokunma
    const oynat=()=>v.play().catch(()=>{if(!HKV||HKV.video!==v)return;// tarayıcı sesli otomatik oynatmayı engellediyse sessiz dene
      if(!v.muted){v.muted=true;HKV.sessiz=true;hkSesIkon();v.play().catch(()=>{})}});
    oynat();
    HKV.tm=setInterval(()=>{if(!HKV||!HKV.video)return;const d=v.duration||o.sure||10;const p=Math.min(100,(v.currentTime/d)*100);const b=$("#hkBar i:nth-child("+(HKV.oi+1)+") b");if(b)b.style.width=p+"%"},100);
  }else{
    const im=document.createElement("img");im.src=o.url;im.alt="";m.appendChild(im);
    HKV.kalan=5000;HKV.bas=Date.now();
    HKV.tm=setInterval(()=>{if(!HKV||HKV.dur)return;const gecen=Date.now()-HKV.bas;const p=Math.min(100,gecen/HKV.kalan*100);const b=$("#hkBar i:nth-child("+(HKV.oi+1)+") b");if(b)b.style.width=p+"%";if(gecen>=HKV.kalan)hkIleri()},50);
  }
  // görüldü
  const id=o.id;setTimeout(()=>{if(!HKV||hkOge()!==o)return;const once=hkGorOku().has(id);hkGorYaz(id);
    if(REMOTE&&window.KDB&&KDB.uid&&!once&&KDB.hikayeGordum)KDB.hikayeGordum(id,state.me&&state.me.n);track("hikaye_gor",{grup:gr.id})},700);
  // yönetici: kaç kişi gördü + sil
  const alt=$("#hkAlt");alt.innerHTML="";
  if(hkYonetici()){
    alt.innerHTML=`<button class="hk-gor" id="hkGor">${HK_IC.goz}<span id="hkGorN">…</span></button>${gr.id==="kulis"?`<button class="hk-btn hk-sil" id="hkSil" aria-label="Hikâyeyi sil">${HK_IC.cop}</button>`:""}`;
    KDB.hikayeGorenler(id).then(l=>{if(hkOge()!==o)return;HKV.gorenler=l;const n=$("#hkGorN");if(n)n.textContent=`${l.length} kişi gördü`}).catch(()=>{const n=$("#hkGorN");if(n)n.textContent="Görenler"});
    $("#hkGor").onclick=e=>{e.stopPropagation();hkGorenlerAc(o)};
    const s=$("#hkSil");if(s)s.onclick=e=>{e.stopPropagation();hkDur(true);
      if(!confirm("Bu hikâye silinsin mi? Geri alınamaz."))return hkDur(false);
      KDB.hikayeSil(o.id).then(()=>{toast("Hikâye silindi");HK_LISTE=HK_LISTE.filter(x=>x.id!==o.id);hkKapat()}).catch(er=>{toast("Silinemedi: "+(er.code||er.message));hkDur(false)})};
  }
}
function hkDur(d){if(!HKV)return;const o=hkOge();if(!o)return;
  if(d&&!HKV.dur){HKV.dur=true;if(HKV.video)HKV.video.pause();else{HKV.kalan-=Date.now()-HKV.bas}}
  else if(!d&&HKV.dur){HKV.dur=false;if(HKV.video)HKV.video.play().catch(()=>{});else HKV.bas=Date.now()}}
function hkIleri(){if(!HKV)return;const gr=HKV.g[HKV.gi];
  if(HKV.oi<gr.ogeler.length-1){HKV.oi++;hkGoster();return}
  if(HKV.gi<HKV.g.length-1){HKV.gi++;HKV.oi=0;hkGoster();return}
  hkKapat()}
function hkGeri(){if(!HKV)return;
  if(HKV.oi>0){HKV.oi--;hkGoster();return}
  if(HKV.gi>0){HKV.gi--;HKV.oi=HKV.g[HKV.gi].ogeler.length-1;hkGoster();return}
  hkGoster()}
function hkGorenlerAc(o){
  hkDur(true);const l=(HKV&&HKV.gorenler)||[];
  const p=document.createElement("div");p.className="hk-g";p.id="hkG";
  p.innerHTML=`<div class="hk-g-tut"></div><div class="hk-g-bas"><b>Hikâyeyi görenler</b><small>${l.length} kişi</small><button class="hk-btn" id="hkGX" aria-label="Kapat">${IC.close}</button></div>
    <div class="hk-g-l">${l.length?l.map(x=>`<div class="hk-g-s">${U[x.uid]?av(x.uid,40):`<span class="hk-g-av">${esc((x.n||"?").slice(0,1).toUpperCase())}</span>`}<span><b>${esc((U[x.uid]&&U[x.uid].n)||x.n||"Üye")}</b><small>${zamanOnce(x.ts)} önce</small></span></div>`).join(""):`<p class="muted" style="padding:18px 4px">Henüz kimse görmedi.</p>`}</div>`;
  $("#hkV").appendChild(p);
  const kapat=()=>{p.remove();hkDur(false)};$("#hkGX").onclick=kapat;
  p.addEventListener("pointerdown",e=>e.stopPropagation());
}

/* ---------- hikâye ekleme (yönetici) ---------- */
function hkSec(){
  const i=document.createElement("input");i.type="file";i.accept="image/*,video/*";i.hidden=true;document.body.appendChild(i);
  i.onchange=()=>{const f=i.files[0];i.remove();if(!f)return;
    const video=f.type.startsWith("video/"),foto=f.type.startsWith("image/");
    if(!video&&!foto){toast("Fotoğraf ya da video seç");return}
    if(f.size>40*1024*1024){toast("Dosya çok büyük (en fazla 40 MB). Daha kısa bir video dene.");return}
    hkOnizle(f,video)};
  fotoKaynak(()=>i.click(),b=>{i.remove();hkOnizle(b,false)},{video:true});// g5-kamera.js
}
function hkOnizle(f,video){
  let src=video?URL.createObjectURL(f):"";// fotoğraf: dev hâli ekrana konmaz, küçülünce gösterilir (22 Aralık 2026)
  const g=document.createElement("div");g.className="hk-v hk-onizle";g.id="hkO";g.setAttribute("role","dialog");g.setAttribute("aria-modal","true");
  g.innerHTML=`<div class="hk-med">${video?`<video src="${src}" playsinline autoplay loop muted></video>`:`<img alt="">`}</div>
    <div class="hk-ust"><div class="hk-kim"><b>Yeni hikâye</b><small>24 saat görünür</small><button class="hk-btn" id="hkOX" aria-label="Vazgeç">${IC.close}</button></div></div>
    <div class="hk-o-alt"><p class="warn" id="hkOW" hidden></p><div class="md-satir"><textarea id="hkOT" rows="1" maxlength="120" placeholder="Yazı ekle (isteğe bağlı)"></textarea>
    <button class="md-gonder" id="hkOG" aria-label="Paylaş">${IC.send}</button></div></div>`;
  document.body.appendChild(g);
  const kapat=()=>{g.remove();if(src)URL.revokeObjectURL(src)};$("#hkOX").onclick=kapat;
  if(!video)shrinkImg(f).then(b=>{if(!g.isConnected)return;src=URL.createObjectURL(b);g.querySelector(".hk-med img").src=src}).catch(()=>{const w=g.querySelector("#hkOW");if(w){w.textContent="Bu fotoğraf açılamadı. Başka bir fotoğraf seç.";w.hidden=false}const b=g.querySelector("#hkOG");if(b)b.disabled=true});
  let sure=5;
  if(video){const v=g.querySelector("video");v.onloadedmetadata=()=>{sure=Math.round(v.duration||10);if(v.duration>61){$("#hkOW").textContent="Video en fazla 60 saniye olabilir. Daha kısa bir video seç.";$("#hkOW").hidden=false;$("#hkOG").disabled=true}}}
  $("#hkOG").onclick=async()=>{const b=$("#hkOG");b.disabled=true;const metin=$("#hkOT").value.trim();
    if(metin){const mc=modCheck(metin,"yorum");if(mc){$("#hkOW").innerHTML=mc;$("#hkOW").hidden=false;b.disabled=false;return}}
    toast("Hikâye yükleniyor…");
    try{const dosya=video?f:await shrinkImg(f,1600);const url=await KDB.hikayeYukle(dosya,video?"video":"foto");
      await KDB.hikayeEkle({tur:video?"video":"foto",url,sure:video?Math.min(60,sure):5,metin});
      track("hikaye_paylas",{tur:video?"video":"foto"});kapat();toast("Hikâye paylaşıldı ✓");if($("#adm.open"))openAdminRemote()}
    catch(e){b.disabled=false;toast("Paylaşılamadı. "+hataNeden(e))}};
}
