/* ============ MEDYA (Premium) ============ */
const lockBadge=()=>state.premium?"":`<span class="lk">${IC.lock}</span>`;
const lockIc=()=>`<span class="lk">${IC.lock}</span>`;
function waveHTML(seed){let h="";for(let i=0;i<26;i++){const v=6+((seed*31+i*17)%18);h+=`<i style="height:${v}px"></i>`}return h}
const fmt=s=>`${Math.floor(s/60)}:${String(s%60).padStart(2,"0")}`;
function msgHTML(m,lk){
  if(m.mod)return `<div class="m ${m.me?"me":"them"} modded">🛡️ Bu mesaj moderatör tarafından silindi</div>`;
  if(m.sil)return `<div class="m ${m.me?"me":"them"} modded silindi">${m.me?"Bu mesajı sildin":"Bu mesaj silindi"}</div>`;
  const cls=`m ${m.me?"me":"them"} ${lk?"locked":""}`;
  if((m.kind==="img"||m.kind==="vid")&&!m.src)return `<div class="${cls}"><span style="opacity:.75">${m.kind==="vid"?"Video":"Fotoğraf"} gönderildi</span></div>`;
  if(m.kind==="img")return `<div class="${cls} media"><img src="${esc(m.src)}" alt="Gönderilen fotoğraf" loading="lazy" decoding="async" data-zoom="${esc(m.src)}"></div>`;
  if(m.kind==="vid")return `<div class="${cls} media"><video src="${m.src}" controls controlslist="nodownload" disablepictureinpicture playsinline></video></div>`;
  if(m.kind==="voice"&&!lk)return sesBalon(m,cls);// h11-ses.js
  if(m.kind==="img"&&m.src&&lk)return `<div class="${cls}"><span style="opacity:.75">Fotoğraf gönderildi</span></div>`;
  if(m.kind==="voice"&&lk)return `<div class="${cls}"><span style="opacity:.75">Sesli mesaj gönderildi</span></div>`;
  if(m.kind==="call"&&m.type==="ss")return ssSatir(m);// h9-ekran-goruntusu.js
  if(m.kind==="call")return `<div class="callmsg">${m.type==="video"?IC.video:IC.phone}${m.type==="video"?"Görüntülü arama":"Sesli arama"}, ${fmt(m.dur)}</div>`;
  return `<div class="${cls}">${esc(m.t)}</div>`;
}
let picker=null;
function media(kind,c){
  if(REMOTE&&(kind==="call"||kind==="video")){startCallRemote(kind,c);return}
  if(!state.premium){showPremium("medya");return}
  if(c.status!=="open"){toast("Önce isteğin kabul edilmeli");return}
  if(REMOTE&&kind==="photo"){sendPhotoRemote(c);return}
  if(REMOTE&&kind==="voice"){recordVoiceRemote(c);return}
  if(kind==="photo"){
    if(!picker){picker=document.createElement("input");picker.type="file";picker.accept="image/*,video/*";picker.hidden=true;document.body.appendChild(picker)}
    picker.onchange=()=>{const f=picker.files[0];if(!f)return;const url=URL.createObjectURL(f);c.msgs.push({me:true,kind:f.type.startsWith("video")?"vid":"img",src:url});picker.value="";drawChat();fakeReply(c,"Vay, güzelmiş 🙂")};
    picker.click();return}
  if(kind==="call"||kind==="video")startCall(kind,c);
}
/* ---- gerçek fotoğraf ve sesli mesaj ---- */
// Fotoğrafı küçültür (en uzun kenar max). Aynı dosya için bir kez yapılır. Açma işi ekranı bekletmeden arkada yapılır (decode),
// yan duran fotoğraf düzeltilir, konum gibi gizli bilgiler dosyada kalmaz.
const FOTO_KUCUK=new WeakMap();
function shrinkImg(file,max=1600){
  if(file._kucuk===max)return Promise.resolve(file);
  const h=FOTO_KUCUK.get(file);if(h&&h.max===max)return h.is;
  const is=(async()=>{const u=URL.createObjectURL(file),im=new Image();
    try{
      const yuk=new Promise((ok,no)=>{im.onload=ok;im.onerror=()=>no(new Error("Bu fotoğraf açılamadı"))});im.decoding="async";im.src=u;await yuk;
      if(im.decode)try{await im.decode()}catch(e){}
      if(!im.naturalWidth)throw new Error("Bu fotoğraf açılamadı");
      const k=Math.min(1,max/Math.max(im.naturalWidth,im.naturalHeight)),cv=document.createElement("canvas");cv.width=Math.round(im.naturalWidth*k);cv.height=Math.round(im.naturalHeight*k);
      cv.getContext("2d").drawImage(im,0,0,cv.width,cv.height);
      const b=await new Promise(r=>cv.toBlob(r,"image/jpeg",.82));if(!b)throw new Error("görsel işlenemedi");
      b._w=cv.width;b._h=cv.height;b._kucuk=max;cv.width=cv.height=0;return b;
    }finally{URL.revokeObjectURL(u);im.src=""}})();
  FOTO_KUCUK.set(file,{max,is});is.catch(()=>FOTO_KUCUK.delete(file));return is}
function mediaSent(c){const wasMine=c.lastBy===R.uid;askPushOnce("mesaj");}
function sendPhotoRemote(c){
  if(!picker){picker=document.createElement("input");picker.type="file";picker.hidden=true;document.body.appendChild(picker)}
  picker.accept="image/*";
  picker.onchange=async()=>{const f=picker.files[0];picker.value="";if(!f)return;
    if(!f.type.startsWith("image/")){toast("Lütfen bir fotoğraf seç");return}
    const tmp={me:true,kind:"img",src:URL.createObjectURL(f),sending:true};c.msgs.push(tmp);drawChat();toast("Fotoğraf gönderiliyor…");
    try{const blob=await shrinkImg(f);const url=await KDB.upload("m",blob,"jpg");try{fotoOranKaydet(tmp.src,blob._w,blob._h);fotoYerelBagla(url,tmp.src)}catch(x){}await KDB.sendMedia(c.id,{img:url});mediaSent(c)}
    catch(e){c.msgs=c.msgs.filter(x=>x!==tmp);drawChat();toast("Fotoğraf gönderilemedi. "+hataNeden(e))}};
  picker.click()}
/* Ses oturumu (iPhone): mesaj sesi oturumu "ambient" yapıyor, o modda telefon sessizdeyken sesli mesaj duyulmuyor ve mikrofon açılmıyor.
   Sesli mesaj çalarken "playback" olur (WhatsApp gibi sessizde de duyulur), bitince geri döner (26 Aralık 2026). */
function sesOturumu(tip){try{if(navigator.audioSession&&!(CALL.id||CALL.busy))navigator.audioSession.type=tip==="ambient"?sesBos():tip}catch(e){}}
const APPLE_MOTOR=/AppleWebKit/.test(navigator.userAgent)&&!/Chrome|Chromium|Android|Edg\//.test(navigator.userAgent);
/* 26 Aralık 2026'ya kadarki sesler webm ve çoğunun zaman bilgisi bozuk (23 saniyelik kayıt 38 dakika görünüyor, oynatıcı boşlukta bekliyor).
   Düzgün kopyası aynı adreste .m4a adıyla duruyor: her cihazda önce o, olmazsa asıl dosya denenir. d=2: ilk hatalı kopya önbellekten gelmesin. */
function sesAdresleri(u){return /\.webm(?=\?|$)/.test(u)?[u.replace(/\.webm(?=\?|$)/,".m4a")+(u.includes("?")?"&":"?")+"d=2",u]:[u]}
function zoomImg(src,profil){const g=document.createElement("div");g.className="cf-scrim";g.style.cssText="display:grid;place-items:center;padding:16px;cursor:zoom-out";g.setAttribute("role","dialog");
  g.innerHTML=`<img src="${esc(src)}" alt="Fotoğraf" style="${profil?"width:min(84vw,70vh,380px);aspect-ratio:1;object-fit:cover;border-radius:32px;background:var(--yuzey2)":"max-width:100%;max-height:100%;border-radius:12px"}">`;g.onclick=()=>g.remove();
  if(profil){const im=g.querySelector("img");im.onload=()=>{if(im.naturalWidth>=600&&!im.src.startsWith("data:image/svg"))im.style.width="min(calc(100vw - 32px),76vh,560px)"};fotoYakinlas(g,im)}document.body.appendChild(g)}
function fakeReply(c,t){setTimeout(()=>{c.typing=true;if(state.chats[openIdx]===c)drawChat()},800);setTimeout(()=>{c.typing=false;c.msgs.push({me:false,t});if(state.chats[openIdx]===c)drawChat()},2400)}
function startCall(type,c){
  const u=U[c.u];let el=$("#callscr");if(!el){el=document.createElement("div");el.id="callscr";el.className="callscr";el.setAttribute("role","dialog");document.body.appendChild(el)}
  let sec=0,live=false,mute=false,camOff=false,iv;
  const draw=()=>{el.style.background=type==="video"?`radial-gradient(circle at 50% 35%,${u.c}55,#14101A 70%),#14101A`:`linear-gradient(180deg,#2A2233,#14101A)`;
    el.innerHTML=`${type==="video"?`<div class="self">${camOff?"Kamera kapalı":"Kameran"}</div>`:""}
    <div style="display:flex;flex-direction:column;align-items:center">${av(c.u,120)}<h2>${esc(u.n)}${pb(c.u)}</h2><div class="st">${live?fmt(sec):(type==="video"?"Görüntülü aranıyor…":"Aranıyor…")}</div></div>
    <div><div class="cbtns"><button class="cb" id="cMute" aria-pressed="${mute}" aria-label="Sessize al">${IC.mic}</button>${type==="video"?`<button class="cb" id="cCam" aria-pressed="${camOff}" aria-label="Kamerayı kapat">${IC.video}</button>`:""}<button class="cb end" id="cEnd" aria-label="Aramayı bitir">${IC.end}</button></div>
    <p class="cnote">Prototip: gerçek sürümde kamera ve mikrofon açılır.</p></div>`;
    $("#cMute").onclick=()=>{mute=!mute;draw()};const cc=$("#cCam");if(cc)cc.onclick=()=>{camOff=!camOff;draw()};
    $("#cEnd").onclick=()=>{clearInterval(iv);el.classList.remove("open");if(live){c.msgs.push({kind:"call",type,dur:sec});drawChat()}else toast("Arama iptal edildi")};};
  el.classList.add("open");draw();
  setTimeout(()=>{if(!el.classList.contains("open"))return;live=true;draw();iv=setInterval(()=>{sec++;const st=el.querySelector(".st");if(st)st.textContent=fmt(sec)},1000)},2500);
}
