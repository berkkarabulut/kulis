/* ============ MEDYA ÖNİZLEME (WhatsApp gibi, 11 Aralık 2026) ============
   1) Fotoğraf: seçince hemen gitmez. Tam ekran önizleme açılır: fotoğraf, "Açıklama ekle…" kutusu, gönder düğmesi, kapat.
      Açıklama, fotoğrafın altında mesajın yazısı olarak görünür (aynı içerik filtresinden geçer).
   2) Sesli mesaj: kayıt sırasında "Durdur" ile kaydı bitirip göndermeden önce dinlenir. Önizlemede oynat/durdur,
      gerçek ses dalgası, ilerleme ve süre; "Sil" ya da "Gönder". Kayıt 2 dakikaya gelince kendiliğinden önizlemeye geçer.
   Eski davranışın yerine geçer (sendPhotoRemote / recordVoiceRemote). Her şey try/catch içinde: hata olursa eski akış çalışır. */

/* ---------- açıklamalı fotoğrafın baloncuğu ---------- */
{const mhO=msgHTML;msgHTML=function(m,lk){
  let h=mhO(m,lk);
  try{if(m&&m.kind==="img"&&m.src&&!lk&&!m.mod&&!m.sil&&m.t){const i=h.lastIndexOf("</div>");if(i>0){h=h.slice(0,i)+`<div class="m-cap">${esc(m.t)}</div>`+h.slice(i);h=h.replace(/class="m(?= )/,'class="m capli')}}}catch(e){}
  return h}}

/* ---------- 1) Fotoğraf önizleme ---------- */
const sendPhotoRemoteEski=sendPhotoRemote;
sendPhotoRemote=function(c){
  try{
    if(!picker){picker=document.createElement("input");picker.type="file";picker.hidden=true;document.body.appendChild(picker)}
    picker.accept="image/*";
    picker.onchange=()=>{const f=picker.files[0];picker.value="";if(!f)return;
      if(!f.type.startsWith("image/")){toast("Lütfen bir fotoğraf seç");return}
      fotoOnizle(c,f)};
    fotoKaynak(()=>picker.click(),b=>fotoOnizle(c,b));// g5-kamera.js
  }catch(e){sendPhotoRemoteEski(c)}
};
function fotoOnizle(c,f){
  const eski=$("#mdOn");if(eski)eski.remove();
  // (22 Aralık 2026, "fotoğraf gönderince donuyor") Telefon fotoğrafı 12 megapiksel: önizlemede ve sohbet balonunda asıl dosya duruyordu,
  // her biri ~48 MB hafıza yiyip telefonu donduruyordu. Artık seçilince bir kez küçültülür; önizleme, balon ve yükleme küçük hâli kullanır.
  const u=U[c.u]||{};let src=null,kucuk=null,git=null,kapandi=false;
  const g=document.createElement("div");g.id="mdOn";g.className="md-on";g.setAttribute("role","dialog");g.setAttribute("aria-modal","true");g.setAttribute("aria-label","Fotoğraf önizleme");
  g.innerHTML=`<div class="md-ust"><button class="md-x" id="mdX" aria-label="Kapat">${IC.close}</button><span class="md-kime">${esc(u.n||"")}</span></div>
    <div class="md-gorsel md-hazirlik"><span class="md-don" role="status" aria-label="Fotoğraf hazırlanıyor"></span><img alt="Gönderilecek fotoğraf" hidden></div>
    <div class="md-alt"><p class="warn md-uyari" id="mdW" hidden></p><div class="md-satir"><button class="md-tek" id="mdTek" aria-pressed="false" aria-label="Tek görünümlük gönder" title="Tek görünümlük">${typeof TEK_IC!=="undefined"?TEK_IC:"1"}</button><textarea id="mdT" rows="1" maxlength="1000" placeholder="Açıklama ekle…" aria-label="Açıklama"></textarea>
      <button class="md-gonder" id="mdG" aria-label="Gönder">${IC.send||'<svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor"><path d="M3 20.5V14l9-2-9-2V3.5L22 12z"/></svg>'}</button></div></div>`;
  document.body.appendChild(g);
  // önizlemedeki fotoğrafın oranı: sohbete düşen geçici balon baştan doğru boyda açılsın (e4-sohbet-sabit.js)
  shrinkImg(f).then(b=>{if(kapandi&&!git)return;kucuk=b;src=URL.createObjectURL(b);try{fotoOranKaydet(src,b._w,b._h)}catch(e){}
    const oi=g.querySelector(".md-gorsel img"),ku=g.querySelector(".md-gorsel");oi.src=src;oi.hidden=false;ku.classList.remove("md-hazirlik");const d=ku.querySelector(".md-don");if(d)d.remove();if(git)git()})
  .catch(()=>{git=null;const ku=g.querySelector(".md-gorsel");if(ku){ku.classList.remove("md-hazirlik");ku.innerHTML=""}const w=g.querySelector("#mdW"),b=g.querySelector("#mdG");if(w){w.textContent="Bu fotoğraf açılamadı. Başka bir fotoğraf seç.";w.hidden=false}if(b){b.disabled=true;b.classList.remove("md-bekle")}if(!g.isConnected)toast("Fotoğraf açılamadı, gönderilmedi")});
  const kapat=()=>{kapandi=true;git=null;g.remove();if(src)URL.revokeObjectURL(src);removeEventListener("keydown",esk,true)};
  const esk=e=>{if(e.key==="Escape"){e.stopPropagation();kapat()}};addEventListener("keydown",esk,true);
  $("#mdX").onclick=kapat;
  let tek=false;const tb=$("#mdTek");
  tb.onclick=()=>{tek=!tek;tb.classList.toggle("on",tek);tb.setAttribute("aria-pressed",tek?"true":"false");
    const tt=$("#mdT");tt.disabled=tek;tt.placeholder=tek?"Açıklama eklenmez":"Açıklama ekle…";if(tek)tt.value="";
    toast(tek?"Tek görünümlük: karşı taraf fotoğrafı sadece bir kez açabilir":"Tek görünümlük kapandı")};
  const t=$("#mdT");t.oninput=()=>{t.style.height="auto";t.style.height=Math.min(120,t.scrollHeight)+"px";$("#mdW").hidden=true};
  t.onkeydown=e=>{if(e.key==="Enter"&&!e.shiftKey&&!matchMedia("(pointer:coarse)").matches){e.preventDefault();$("#mdG").click()}};
  $("#mdG").onclick=()=>{
    const v=tek?"":t.value.trim(),w=$("#mdW");
    if(v){const mc=modCheck(v,"mesaj");if(mc){w.textContent=mc.replace(/<[^>]+>/g,"");w.hidden=false;return}
      const bad=contactBlock(v);if(bad){w.textContent=`Açıklamada ${bad} paylaşılamaz.`;w.hidden=false;return}}
    // küçültme bitmediyse (büyük fotoğraf, ~1 sn) biter bitmez kendiliğinden gider
    const gonder=()=>{git=null;kapandi=true;g.remove();removeEventListener("keydown",esk,true);
    const tmp=tek?{me:true,kind:"tek",src:null,t:"",sending:true}:{me:true,kind:"img",src,t:v,sending:true};
    // (21 Aralık 2026) yüklenirken gelen mesajlar fotoğrafı ekrandan silmesin; gidemezse "Tekrar dene" ile kalsın (e8-mesaj-kuyrugu.js)
    medyaGidenEkle(c,tmp);c.msgs.push(tmp);drawChat();if(typeof sohbetEnAlta==="function")sohbetEnAlta();
    // (21 Aralık 2026) mesaj kimliği baştan alınır, fotoğraf cihaza kaydedilir: yüklenirken uygulama kapanırsa açılınca kaldığı yerden gider (e10)
    try{tmp.kid=KDB.yeniMesajId?KDB.yeniMesajId(c.id):null}catch(x){}
    try{if(typeof medyaKaliciKaydet==="function")medyaKaliciKaydet({k:tmp.mk,uid:R.uid,cid:c.id,kid:tmp.kid,f:kucuk,v,tek,at:Date.now()})}catch(x){}
    medyaGonderCalis(c,tmp,kucuk,v,tek,null,src)};
    if(kucuk)gonder();else{git=gonder;const b=$("#mdG");b.disabled=true;b.classList.add("md-bekle")}};
  setTimeout(()=>{if(!matchMedia("(pointer:coarse)").matches)t.focus()},50);
}

/* ---------- 2) Sesli mesaj: göndermeden önce dinle ---------- */
const recordVoiceRemoteEski=recordVoiceRemote;
recordVoiceRemote=function(c){
  if(!navigator.mediaDevices||!window.MediaRecorder){toast("Bu cihaz ses kaydını desteklemiyor");return}
  try{sesKaydet(c)}catch(e){recordVoiceRemoteEski(c)}
};
const SES_CUBUK=42;
/* Android ve bilgisayar webm kaydeder, iPhone onu güvenle açamaz. Webm kaydın zaman bilgisi de bozuk çıkabiliyor
   (başta ya da ortada dakikalarca boşluk), WAV'da sadece gerçek ses kalır. Göndermeden önce her telefonun açtığı WAV'a çevrilir (tek kanal, 16 kHz;
   2 dakikası 3,8 MB, sınır 8 MB). iPhone'un kaydı (mp4) zaten her yerde açılıyor. Çevrilemezse eski hâliyle gider. */
async function sesHerYerde(blob){
  if(/mp4|wav/.test(blob.type))return blob;
  try{
    const C=window.OfflineAudioContext||window.webkitOfflineAudioContext,hz=16000,b=await new C(1,1,hz).decodeAudioData(await blob.arrayBuffer()),n=b.length;if(!n)return blob;
    const k=[];for(let i=0;i<b.numberOfChannels;i++)k.push(b.getChannelData(i));
    const v=new DataView(new ArrayBuffer(44+n*2)),y=(o,t)=>{for(let i=0;i<t.length;i++)v.setUint8(o+i,t.charCodeAt(i))};
    y(0,"RIFF");v.setUint32(4,36+n*2,true);y(8,"WAVEfmt ");v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,1,true);v.setUint32(24,b.sampleRate,true);v.setUint32(28,b.sampleRate*2,true);v.setUint16(32,2,true);v.setUint16(34,16,true);y(36,"data");v.setUint32(40,n*2,true);
    for(let i=0;i<n;i++){let t=0;for(const x of k)t+=x[i];t=Math.max(-1,Math.min(1,t/k.length));v.setInt16(44+i*2,t*32767,true)}
    return v.byteLength<7.5*1024*1024?new Blob([v.buffer],{type:"audio/wav"}):blob;
  }catch(e){return blob}
}
function sesKaydet(c){
  const types=APPLE_MOTOR?["audio/mp4","audio/webm;codecs=opus"]:["audio/webm;codecs=opus","audio/mp4","audio/webm","audio/ogg;codecs=opus"];const mt=types.find(t=>MediaRecorder.isTypeSupported(t))||"";
  let rec,stream,chunks=[],iv,iptal=false,t0=0,an=null,actx=null,seviyeler=[],oturum=true;
  openSheet(`<div class="rec sk"><div class="big" id="skBig">${IC.mic}</div><div class="tm" id="recT">0:00</div><div class="sk-canli" id="skCanli" aria-hidden="true"></div><p class="muted" style="font-size:13px" id="recP">Mikrofon açılıyor…</p>
    <div class="sk-btn"><button class="btn line" id="recX">${IC.trash||""}Sil</button><button class="btn line" id="skDur" disabled>■ Durdur ve dinle</button><button class="btn" id="recS" disabled>Gönder</button></div></div>`);
  const kapatAkis=()=>{clearInterval(iv);try{stream&&stream.getTracks().forEach(t=>t.stop())}catch(e){}try{actx&&actx.state!=="closed"&&actx.close().catch(()=>{})}catch(e){}if(oturum){oturum=false;try{sesOturumuArama(false)}catch(e){}}};
  // Kayıt penceresi kapanınca mikrofon da kapanır (22 Aralık 2026: eskiden pencere kapansa da kayıt 2 dakikaya kadar sürüyordu).
  // Geri tuşu, çarpı ya da dışına dokunma kaydı çöpe atmaz: durdurur ve dinleme ekranını açar. Orada bir daha kapatınca silinir.
  const sheette=()=>!!$("#recS")&&$("#scrim").classList.contains("open");
  sheetGuard=()=>{if(!rec||rec.state==="inactive"||!sheette())return false;const b=$("#skDur");if(b&&!b.disabled)b.click();return true};
  $("#recX").onclick=()=>{iptal=true;try{rec&&rec.state!=="inactive"&&rec.stop()}catch(e){}kapatAkis();closeSheet()};
  let sonra="dinle";// kayıt bitince: "dinle" (önizleme) ya da "gonder" (direkt)
  // iPhone: mesaj sesi modunda mikrofon açılmıyor, aramadaki gibi önce kayıt moduna geçilir
  sesOturumuArama(true).then(()=>navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true}})).then(s=>{
    stream=s;if(iptal||!sheette()){kapatAkis();return}
    rec=new MediaRecorder(s,mt?{mimeType:mt,audioBitsPerSecond:32000}:undefined);
    rec.ondataavailable=e=>{if(e.data&&e.data.size)chunks.push(e.data)};
    // canlı seviye çubukları (kayıt sürerken)
    try{actx=new (window.AudioContext||window.webkitAudioContext)();const src=actx.createMediaStreamSource(s);an=actx.createAnalyser();an.fftSize=256;src.connect(an)}catch(e){an=null}
    rec.onstop=()=>{kapatAkis();if(iptal)return;
      const dur=Math.max(1,Math.min(120,Math.round((Date.now()-t0)/1000)));
      const type=(rec.mimeType||mt||"audio/webm").split(";")[0];const blob=new Blob(chunks,{type});
      if(blob.size<800){closeSheet();toast("Kayıt çok kısa");return}
      if(sonra==="gonder"){closeSheet();sesGonder(c,blob,type,dur);return}
      sesHerYerde(blob).then(b=>{if(iptal||!sheette())return;sesOnizle(c,b,b.type||type,dur,seviyeler)})};
    rec.start(1000);t0=Date.now();$("#recP").textContent="Kaydediliyor. En fazla 2 dakika.";$("#recS").disabled=false;$("#skDur").disabled=false;
    const buf=an?new Uint8Array(an.frequencyBinCount):null;
    iv=setInterval(()=>{const sec=Math.round((Date.now()-t0)/1000);const e=$("#recT");if(!e||!sheette()){iptal=true;try{rec.stop()}catch(x){}kapatAkis();return}
      e.textContent=fmt(sec);
      if(an){an.getByteTimeDomainData(buf);let m=0;for(const v of buf)m=Math.max(m,Math.abs(v-128));seviyeler.push(m/128);
        const cl=$("#skCanli");if(cl){const son=seviyeler.slice(-SES_CUBUK);cl.innerHTML=son.map(v=>`<i style="height:${Math.round(4+Math.min(1,v*2.2)*26)}px"></i>`).join("")}}
      if(sec>=120)$("#skDur").click()},250);
    $("#skDur").onclick=()=>{sonra="dinle";$("#skDur").disabled=true;$("#recS").disabled=true;try{rec.stop()}catch(e){}};
    $("#recS").onclick=()=>{sonra="gonder";$("#recS").disabled=true;$("#skDur").disabled=true;try{rec.stop()}catch(e){}};
  }).catch(()=>{kapatAkis();closeSheet();toast("Mikrofon izni verilmedi. Tarayıcı ayarlarından izin verip tekrar dene.")});
}
function sesDalga(seviyeler){
  // kayıt sırasında toplanan seviyelerden SES_CUBUK adet çubuk (gerçek ses dalgası)
  const n=SES_CUBUK,l=seviyeler.length;if(!l)return Array.from({length:n},(_,i)=>.25+.2*Math.abs(Math.sin(i*1.7)));
  const out=[];for(let i=0;i<n;i++){const a=Math.floor(i*l/n),b=Math.max(a+1,Math.floor((i+1)*l/n));let m=0;for(let j=a;j<b;j++)m=Math.max(m,seviyeler[j]||0);out.push(m)}
  const mx=Math.max(...out,.05);return out.map(v=>Math.max(.12,Math.min(1,v/mx)))}
function sesOnizle(c,blob,type,dur,seviyeler){
  const url=URL.createObjectURL(blob),dalga=sesDalga(seviyeler);
  openSheet(`<div class="sk-on"><p class="sk-bas">Göndermeden önce dinle</p>
    <div class="sk-oynat"><button class="sk-pl" id="skPl" aria-label="Oynat">${IC.play}</button>
      <div class="sk-dalga" id="skDalga" role="slider" aria-label="Ses kaydında ilerleme" aria-valuemin="0" aria-valuemax="${dur}" aria-valuenow="0" tabindex="0">${dalga.map(v=>`<i style="height:${Math.round(4+v*26)}px"></i>`).join("")}</div>
      <span class="sk-sure" id="skSure">${fmt(dur)}</span></div>
    <div class="sk-btn"><button class="btn line" id="skSil">${IC.trash||""}Sil</button><button class="btn line" id="skYeni">${IC.mic}Yeniden kaydet</button><button class="btn" id="skGo">Gönder</button></div></div>`);
  const a=new Audio(url);a.preload="auto";let toplam=dur;
  a.addEventListener("loadedmetadata",()=>{if(isFinite(a.duration)&&a.duration>0)toplam=a.duration});
  const cubuklar=[...document.querySelectorAll("#skDalga i")];
  const ciz=()=>{const p=Math.min(1,(a.currentTime||0)/toplam),k=Math.round(p*cubuklar.length);cubuklar.forEach((x,i)=>x.classList.toggle("on",i<k));
    const s=$("#skSure");if(s)s.textContent=a.paused&&!a.currentTime?fmt(dur):fmt(Math.floor(a.currentTime||0));const d=$("#skDalga");if(d)d.setAttribute("aria-valuenow",Math.floor(a.currentTime||0))};
  let raf=0;const dongu=()=>{ciz();if(!a.paused)raf=requestAnimationFrame(dongu)};
  const pl=$("#skPl");
  a.onplay=()=>{pl.innerHTML=IC.pause||"❚❚";pl.setAttribute("aria-label","Durdur");dongu()};
  a.onpause=()=>{pl.innerHTML=IC.play;pl.setAttribute("aria-label","Oynat");cancelAnimationFrame(raf);ciz()};
  a.onended=()=>{a.currentTime=0;ciz()};
  a.ontimeupdate=()=>{if(!pl.isConnected||!$("#scrim").classList.contains("open"))a.pause()};// pencere kapandıysa ses de sussun
  pl.onclick=()=>{if(a.paused){sesOturumu("playback");a.play().catch(()=>toast("Ses oynatılamadı"))}else a.pause()};
  const dlg=$("#skDalga");
  const atla=x=>{const r=dlg.getBoundingClientRect();const p=Math.max(0,Math.min(1,(x-r.left)/r.width));try{a.currentTime=p*toplam}catch(e){}ciz()};
  dlg.onclick=e=>atla(e.clientX);
  dlg.onkeydown=e=>{if(e.key==="ArrowRight"){a.currentTime=Math.min(toplam,a.currentTime+2);ciz()}else if(e.key==="ArrowLeft"){a.currentTime=Math.max(0,a.currentTime-2);ciz()}};
  const birak=()=>{try{a.pause()}catch(e){}cancelAnimationFrame(raf);sesOturumu("ambient")};
  $("#skSil").onclick=()=>{birak();URL.revokeObjectURL(url);closeSheet();toast("Ses kaydı silindi")};
  $("#skYeni").onclick=()=>{birak();URL.revokeObjectURL(url);closeSheet();setTimeout(()=>sesKaydet(c),250)};
  $("#skGo").onclick=()=>{birak();closeSheet();sesGonder(c,blob,type,dur,url)};
  // pencere başka yoldan kapanırsa ses sussun
  const izle=setInterval(()=>{if(!$("#skPl")){birak();clearInterval(izle)}},400);
}
async function sesGonder(c,blob,type,dur,url){
  const tmp={me:true,kind:"voice",dur,sending:true};medyaGidenEkle(c,tmp);c.msgs.push(tmp);drawChat();if(typeof sohbetEnAlta==="function")sohbetEnAlta();
  let u=null;
  const gonder=async()=>{
    try{if(!u){const d=await sesHerYerde(blob),t=d.type||type;u=await KDB.upload("m",d,t.includes("wav")?"wav":t.includes("mp4")?"m4a":t.includes("ogg")?"ogg":"webm")}await KDB.sendMedia(c.id,{aud:u,dur},()=>medyaGidenCikar(c,tmp));mediaSent(c);track("ses_gonder")}
    catch(e){medyaGidenHata(c,tmp,gonder);track("ses_gidemedi")}};
  await gonder();
  if(url)setTimeout(()=>URL.revokeObjectURL(url),5000)
}

/* ---------- 3) Klavyeden yüz ifadesi → emoji (bilgisayarda WhatsApp gibi) ----------
   ":D" ":)" ":(" ";)" gibi yazılınca, arkasından boşluk gelince ya da gönderirken emojiye döner.
   Sadece kelime başında/boşluktan sonra çalışır: bağlantılar (http://) ve saat (10:30) bozulmaz. */
const EMO_HARITA=[[":'(","😢"],[":-D","😄"],[":D","😄"],["xD","😆"],["XD","😆"],[":-)","🙂"],[":)","🙂"],[":-(","🙁"],[":(","🙁"],[";-)","😉"],[";)","😉"],
  [":P","😛"],[":p","😛"],[":O","😮"],[":o","😮"],[":*","😘"],["<3","❤️"],[":|","😐"],["^^","😊"],["B)","😎"]];
const EMO_RE=new RegExp("(^|\\s)("+EMO_HARITA.map(([k])=>k.replace(/[.*+?^${}()|[\]\\]/g,"\\$&")).join("|")+")(?=\\s|$)","g");
function emojiyeCevir(v,sonuTamam){
  // sonuTamam=false iken metnin en sonundaki ifade (henüz yazılıyor olabilir: ":D" → ":DD") çevrilmez
  return v.replace(EMO_RE,(m,on,k,i)=>{if(!sonuTamam&&i+m.length===v.length)return m;const e=EMO_HARITA.find(x=>x[0]===k);return on+(e?e[1]:k)})}
function emojiKutusu(t,sonuTamam){
  if(!t||typeof t.value!=="string")return;const v=t.value,y=emojiyeCevir(v,sonuTamam);if(y===v)return;
  const imlecSondan=v.length-(t.selectionEnd??v.length);t.value=y;
  try{const p=Math.max(0,y.length-imlecSondan);t.setSelectionRange(p,p)}catch(e){}
  t.dispatchEvent(new Event("input",{bubbles:true}))}
const emoKutu=el=>el&&(el.id==="mIn"||el.id==="mdT");
addEventListener("input",e=>{if(emoKutu(e.target)&&e.inputType&&/insert/.test(e.inputType))emojiKutusu(e.target,false)},true);
addEventListener("keydown",e=>{if(e.key==="Enter"&&!e.shiftKey&&emoKutu(e.target))emojiKutusu(e.target,true)},true);
addEventListener("pointerdown",e=>{const b=e.target.closest&&e.target.closest("#mGo,#mdG");if(b)emojiKutusu($(b.id==="mGo"?"#mIn":"#mdT"),true)},true);
addEventListener("click",e=>{const b=e.target.closest&&e.target.closest("#mGo,#mdG");if(b)emojiKutusu($(b.id==="mGo"?"#mIn":"#mdT"),true)},true);

/* fotoğrafı yükle + gönder (önizlemeden ve yarım kalan gönderimden ortak). url0: daha önce yüklenmişse tekrar yüklenmez */
function medyaGonderCalis(c,tmp,f,v,tek,url0,src){
  let blob=null,url=url0||null;
  const gonder=async()=>{
    try{
      if(!url){if(!blob)blob=await shrinkImg(f);url=await KDB.upload("m",blob,"jpg");
        try{if(typeof medyaKaliciGuncelle==="function")medyaKaliciGuncelle(tmp.mk,{url})}catch(x){}
        if(!tek&&src)try{fotoOranKaydet(src,blob._w,blob._h);fotoYerelBagla(url,src)}catch(x){}}
      await KDB.sendMedia(c.id,tek?{img:url,tek:true}:v?{img:url,t:v}:{img:url},()=>medyaGidenCikar(c,tmp),tmp.kid);
      try{if(typeof medyaKaliciSil==="function")medyaKaliciSil(tmp.mk)}catch(x){}
      mediaSent(c);track(tek?"foto_gonder_tek":"foto_gonder"+(v?"_aciklama":""))}
    catch(e){medyaGidenHata(c,tmp,gonder);track("foto_gidemedi")}};
  gonder();
}
