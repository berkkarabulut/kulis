/* ============ SESLİ MESAJ (WhatsApp gibi, 26 Aralık 2026) ============
   Berk: "bu ses kaydı konusunu WhatsApp ile aynı yap".
   Kayıt (telefon): mikrofona basılı tut, konuş, bırakınca gider. Sola kaydırınca iptal, yukarı kaydırınca kilitlenir (el serbest).
   Kayıt (bilgisayar): mikrofona tıklayınca kilitli başlar. Kilitliyken: sil, duraklat, dinle, devam et, gönder.
   Sohbetten çıkınca, uygulama arkaya gidince ya da arama gelince kayıt silinmez, duraklatılmış hâlde bekler.
   Dinleme: gerçek ses dalgası, dalgada ileri geri sarma, hız, sıradaki sese kendiliğinden geçme, sohbetten çıkınca küçük oynatıcı,
   dinlenen sesin mikrofonu maviye döner (göndericide de: mesajın "din" alanı, sadece alıcı bir kez yazabilir).
   Ses dalgası dosya adında taşınır (_d + 40 karakter), veritabanına alan eklenmez. */
const SES_N=40,SES_SINIR=120,SES_MIKS='<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><rect x="8.5" y="2.5" width="7" height="12" rx="3.5"/><path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>',
  SES_OY='<svg class="ses-oy" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M7 4.6v14.8a1 1 0 0 0 1.5.86l12-7.4a1 1 0 0 0 0-1.72l-12-7.4A1 1 0 0 0 7 4.6z"/></svg>',
  SES_DU='<svg class="ses-du" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><rect x="6" y="4.5" width="4.4" height="15" rx="1.4"/><rect x="13.6" y="4.5" width="4.4" height="15" rx="1.4"/></svg>',
  SES_COP='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 7h16M9.5 7V4.5h5V7M6.5 7l.8 12.5h9.4L17.5 7M10 11v5M14 11v5"/></svg>',
  SES_GON='<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M3 20.5V14l9-2-9-2V3.5L22 12z"/></svg>',
  SES_KILIT='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="5.5" y="10.5" width="13" height="9.5" rx="2.2"/><path d="M8.5 10.5V7.8a3.5 3.5 0 0 1 7 0v2.7"/></svg>';
const aramaVar=()=>!!(CALL.id||CALL.busy);
const sesSn=s=>fmt(Math.max(0,Math.floor(s||0)));

/* ---------- dalga ---------- */
// seviyeler (0-1) → 40 karakter (0-9a-z). Dosya adında taşınır.
function sesDalgaKod(l){if(!l||!l.length)return "";let o="";const g=[];
  for(let i=0;i<SES_N;i++){const a=Math.floor(i*l.length/SES_N),b=Math.max(a+1,Math.floor((i+1)*l.length/SES_N));let m=0;for(let j=a;j<b;j++)m=Math.max(m,l[j]||0);g.push(m)}
  const mx=Math.max(...g,.04);for(const v of g)o+=Math.max(0,Math.min(35,Math.round(v/mx*35))).toString(36);return o}
function sesDalgaBul(m){if(m.dl)return m.dl;const x=/_d([0-9a-z]{40})\.(?:wav|m4a|webm|ogg)/.exec(m.src||"");if(x)return x[1];
  // eski kayıtlarda dalga bilgisi yok: sürekli aynı görünen, dosyaya bağlı bir desen
  let h=7;for(const k of String(m.src||m.dur||""))h=(h*31+k.charCodeAt(0))>>>0;let o="";for(let i=0;i<SES_N;i++){h=(h*1103515245+12345)>>>0;o+=(6+(h>>>16)%24).toString(36)}return o}
function sesMaske(kod){let r="";for(let i=0;i<kod.length;i++){const v=3+parseInt(kod[i],36)/35*27;r+=`<rect x='${i*4+.6}' y='${(16-v/2).toFixed(1)}' width='2.7' height='${v.toFixed(1)}' rx='1.35'/>`}
  return `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 ${kod.length*4} 32' preserveAspectRatio='none'>${r}</svg>`)}")`.replace(/"/g,"&quot;")}

/* ---------- balon ---------- */
const sesDinLS=()=>LS("kulis_ses_din",[]);
const sesDinlendi=m=>m.me?!!m.din&&okunduGorur():!!m.din||sesDinLS().includes(m.id);
function sesBalon(m,cls){
  const c=state.chats[openIdx],k=m.me?"me":c&&c.u,d=sesDinlendi(m),mk=sesMaske(sesDalgaBul(m)),s=esc(m.src||"");
  return `<div class="${cls} ses-m"><div class="voice ses${m.me||d?"":" yeni"}" data-ses="${s}" data-sure="${m.dur||0}"><span class="ses-av">${k&&userOf(k)?av(k,42,1):""}<i class="ses-mik${d?" on":""}" title="${d?"Dinlendi":"Dinlenmedi"}">${SES_MIKS}</i></span><button class="v-hiz" type="button" data-hiz aria-label="Dinleme hızı">${hizYazi(SES_HIZ)}</button><button class="pl" type="button" data-play="${s}" aria-label="Sesli mesajı oynat"${m.src?"":" disabled"}>${SES_OY}${SES_DU}</button><span class="ses-g"><span class="ses-dalga" role="slider" tabindex="0" aria-label="Sesli mesajda ilerleme" aria-valuemin="0" aria-valuemax="${m.dur||0}" aria-valuenow="0"><i class="wave" style="-webkit-mask-image:${mk};mask-image:${mk}"></i><b></b></span><span class="ses-sure">${fmt(m.dur||0)}</span></span></div></div>`}

/* ---------- oynatıcı: tek ses öğesi (iPhone'da ilk dokunuşla açılan öğe sıradaki sesi de çalabilsin) ---------- */
const SES={a:null,src:null,cid:null,mid:null,sure:0,adr:[],i:0,konum:{},boya:new Set(),raf:0,fm:0,yerel:{}};
const sesAcikMi=()=>!!(SES.src&&SES.a&&!SES.a.paused);
const sesSure=()=>SES.a&&isFinite(SES.a.duration)&&SES.a.duration>0&&SES.a.duration<SES_SINIR+15?SES.a.duration:SES.sure||1;
function sesOge(){
  if(SES.a)return SES.a;const a=SES.a=new Audio();a.preload="auto";a.setAttribute("playsinline","");
  a.addEventListener("play",()=>{sesCiz();sesDongu()});
  a.addEventListener("pause",()=>{if(!a.ended&&SES.src)SES.konum[SES.src]=a.currentTime;if(!KYT)sesOturumu("ambient");sesCiz()});
  a.addEventListener("ended",sesBitti);
  a.addEventListener("timeupdate",()=>{if(aramaVar()&&!a.paused)a.pause();sesCiz()});
  a.addEventListener("error",()=>{if(!SES.src||!a.getAttribute("src"))return;
    if(++SES.i<SES.adr.length){sesYukle();a.play().catch(()=>{});return}
    delete SES.konum[SES.src];sesKapat();toast("Sesli mesaj açılamadı. İnternetini kontrol edip tekrar dene.")});
  return a}
function sesYukle(){const a=SES.a;a.src=SES.adr[SES.i];a.defaultPlaybackRate=a.playbackRate=SES_HIZ;const k=SES.konum[SES.src]||0;
  if(k>0){const git=()=>{try{a.currentTime=Math.min(k,Math.max(0,sesSure()-.15))}catch(e){}};if(a.readyState>0)git();else a.addEventListener("loadedmetadata",git,{once:true})}}
function sesMesaj(src,cid){const c=state.chats.find(x=>String(x.id||x.u)===String(cid));const i=c?c.msgs.findIndex(m=>m.kind==="voice"&&m.src===src):-1;return {c,i,m:i<0?null:c.msgs[i]}}
// oynat ya da durdur (data-play butonu ve küçük oynatıcı)
function playVoice(b){sesTus(typeof b==="string"?b:b.dataset.play)}
function sesTus(src){
  if(!src)return;const a=sesOge();
  if(aramaVar()){toast("Arama sürerken sesli mesaj dinlenmez");return}
  if(SES.src===src){if(a.paused){sesHazirla();a.play().catch(()=>{})}else a.pause();return}
  const c=state.chats[openIdx];sesBaslat(src,c&&String(c.id||c.u))}
function sesHazirla(){
  if(KYT&&KYT.mod!=="durdu")kytDur(KYT);// kendi sesimizi dinlerken mikrofon açık kalmasın
  try{if(FM.caliyor||FM.yukleniyor){SES.fm=1;fmDurdur()}}catch(e){}sesOturumu("playback")}
function sesBaslat(src,cid){
  const a=sesOge(),{m}=sesMesaj(src,cid);if(!a.paused){SES.konum[SES.src]=a.currentTime;a.pause()}
  SES.src=src;SES.cid=cid;SES.mid=m&&m.id||null;SES.sure=m&&m.dur||0;SES.adr=SES.yerel[src]?[SES.yerel[src],...sesAdresleri(src)]:sesAdresleri(src);SES.i=0;
  sesHazirla();sesYukle();a.play().catch(()=>{});sesCiz();
  if(m&&!m.me&&m.id)sesDinle(m,cid)}
function sesDinle(m,cid){
  if(sesDinlendi(m))return;const l=sesDinLS();l.push(m.id);LSset("kulis_ses_din",l.slice(-400));m.din=1;
  document.querySelectorAll("#msgs [data-ses]").forEach(e=>{if(e.dataset.ses===m.src){e.classList.remove("yeni");const k=e.querySelector(".ses-mik");if(k){k.classList.add("on");k.title="Dinlendi"}}});
  // "Görüldü" bilgisini kapatan kişinin dinlediği de karşıya gitmez
  if(REMOTE&&okunduGorur()&&KDB.sesDinlendi)Promise.resolve(KDB.sesDinlendi(cid,m.id)).catch(()=>{});track("ses_dinle")}
function sesBitti(){
  const src=SES.src,{c,i,m}=sesMesaj(src,SES.cid);delete SES.konum[src];
  // hemen altındaki mesaj da aynı kişinin sesiyse kendiliğinden geçer
  const s=m&&c.msgs[i+1];if(s&&s.kind==="voice"&&s.src&&s.me===m.me&&!s.sil&&!s.mod&&(s.me||!isLockedIdx(c,i+1))){sesBaslat(s.src,SES.cid);return}
  sesKapat()}
function sesKapat(){const a=SES.a;if(a){SES.src=null;try{a.pause()}catch(e){}a.removeAttribute("src");try{a.load()}catch(e){}}SES.src=SES.cid=SES.mid=null;sesOturumu("ambient");sesCiz();
  if(SES.fm){SES.fm=0;try{fmCal()}catch(e){}}}
function sesDongu(){cancelAnimationFrame(SES.raf);const f=()=>{if(!sesAcikMi())return;sesCiz();SES.raf=requestAnimationFrame(f)};SES.raf=requestAnimationFrame(f)}
// balonları boya: çalan, duraklatılan ve ilerletilmiş sesler. Boyananlar çizimden önce eski hâline döner (sesTemizle), balon yeniden kurulmaz.
function sesBoya(e){
  const src=e.dataset.ses,etkin=SES.src===src,sr=SUR&&SUR.src===src,k=sr?SUR.t:etkin?SES.a.currentTime||SES.konum[src]&&SES.a.readyState<1&&SES.konum[src]||0:SES.konum[src]||0,top=etkin?sesSure():+e.dataset.sure||1;
  e.classList.toggle("etkin",etkin);e.classList.toggle("cal",etkin&&!SES.a.paused);e.classList.toggle("sar",sr);e.style.setProperty("--p",Math.max(0,Math.min(100,k/top*100)).toFixed(2)+"%");
  const s=e.querySelector(".ses-sure"),y=etkin||k?sesSn(k):fmt(+e.dataset.sure||0);if(s.textContent!==y)s.textContent=y;
  const p=e.querySelector(".pl"),l=etkin&&!SES.a.paused?"Durdur":"Sesli mesajı oynat";if(p.getAttribute("aria-label")!==l)p.setAttribute("aria-label",l);
  e.querySelector(".ses-dalga").setAttribute("aria-valuenow",Math.floor(k));SES.boya.add(e)}
function sesGeriAl(e){e.classList.remove("etkin","cal","sar");e.removeAttribute("style");e.querySelector(".ses-sure").textContent=fmt(+e.dataset.sure||0);e.querySelector(".pl").setAttribute("aria-label","Sesli mesajı oynat");e.querySelector(".ses-dalga").setAttribute("aria-valuenow","0")}
function sesTemizle(){SES.boya.forEach(e=>{try{sesGeriAl(e)}catch(x){}});SES.boya.clear()}
function sesCiz(){try{
  const gor=e=>{const s=e.dataset.ses;return s&&(SES.src===s||SES.konum[s]>0||SUR&&SUR.src===s)};
  SES.boya.forEach(e=>{if(!e.isConnected||!gor(e)){sesGeriAl(e);SES.boya.delete(e)}});
  if(SES.src||SUR||Object.keys(SES.konum).length)document.querySelectorAll("#msgs [data-ses]").forEach(e=>{if(gor(e))sesBoya(e)});
  sesMini()}catch(e){}}

/* ---------- dalgada ileri geri sarma ---------- */
let SUR=null;
addEventListener("pointerdown",e=>{const d=e.target.closest&&e.target.closest("#msgs .ses-dalga");if(!d||e.button>0||typeof SECMOD!=="undefined"&&SECMOD)return;
  const v=d.closest("[data-ses]");if(!v||!v.dataset.ses)return;e.stopPropagation();// kaydırarak cevaplama ve uzun basma menüsü araya girmesin
  const top=SES.src===v.dataset.ses?sesSure():+v.dataset.sure||1,r=d.getBoundingClientRect();
  SUR={id:e.pointerId,src:v.dataset.ses,r,top,t:0};SUR.git=x=>{SUR.t=Math.max(0,Math.min(1,(x-r.left)/r.width))*top;sesCiz()};SUR.git(e.clientX)},true);
addEventListener("pointermove",e=>{if(SUR&&e.pointerId===SUR.id)SUR.git(e.clientX)},true);
addEventListener("pointerup",e=>{if(!SUR||e.pointerId!==SUR.id)return;const s=SUR;SUR=null;const t=Math.min(s.t,Math.max(0,s.top-.2));SES.konum[s.src]=t;if(SES.src===s.src)try{SES.a.currentTime=t}catch(x){}sesCiz()},true);
addEventListener("pointercancel",e=>{if(SUR&&e.pointerId===SUR.id){SUR=null;sesCiz()}},true);
addEventListener("keydown",e=>{const d=e.target.closest&&e.target.closest("#msgs .ses-dalga");if(!d||!/^Arrow(Left|Right)$/.test(e.key))return;e.preventDefault();
  const s=d.closest("[data-ses]").dataset.ses,et=SES.src===s,t=Math.max(0,(et?SES.a.currentTime:SES.konum[s]||0)+(e.key==="ArrowRight"?2:-2));SES.konum[s]=t;if(et)try{SES.a.currentTime=Math.min(t,sesSure()-.2)}catch(x){}sesCiz()},true);

/* ---------- sohbetten çıkınca küçük oynatıcı ---------- */
function sesMini(){
  const c=state.chats[openIdx],burada=c&&String(c.id||c.u)===SES.cid;let m=$("#sesMini");
  if(!SES.src||burada){if(m)m.remove();return}
  const x=state.chats.find(y=>String(y.id||y.u)===SES.cid),ad=x&&U[x.u]?U[x.u].n:"";
  if(!m){m=document.createElement("div");m.id="sesMini";m.className="ses-mini";m.setAttribute("role","group");m.setAttribute("aria-label","Çalan sesli mesaj");
    m.innerHTML=`<button type="button" class="ses-mini-o" aria-label="Oynat ya da durdur">${SES_OY}${SES_DU}</button><button type="button" class="ses-mini-ad"><b></b><small></small></button><button type="button" class="v-hiz" data-hiz aria-label="Dinleme hızı">${hizYazi(SES_HIZ)}</button><button type="button" class="ses-mini-x" aria-label="Kapat">${IC.close}</button>`;
    document.body.appendChild(m);m.querySelector(".ses-mini-o").onclick=()=>{const a=SES.a;if(a.paused){sesHazirla();a.play().catch(()=>{})}else a.pause()};
    m.querySelector(".ses-mini-x").onclick=()=>{delete SES.konum[SES.src];sesKapat()};
    m.querySelector(".ses-mini-ad").onclick=()=>{const i=state.chats.findIndex(y=>String(y.id||y.u)===SES.cid);if(i>=0)openChat(i)}}
  m.classList.toggle("cal",!SES.a.paused);m.classList.toggle("sohbette",!!c);const b=m.querySelector("b"),s=m.querySelector("small"),y=sesSn(SES.a.currentTime)+" / "+sesSn(sesSure());
  if(b.textContent!==ad)b.textContent=ad;if(s.textContent!==y)s.textContent=y}

/* ---------- kayıt ---------- */
let KYT=null;const KYT_T={};// KYT: o an mikrofonu açık kayıt. KYT_T: sohbet başına bekleyen (duraklatılmış dahil) kayıt
const kytSure=k=>Math.min(SES_SINIR,(k.ms+(k.t0?Date.now()-k.t0:0))/1000);
const kytAnahtar=c=>String(c.id||c.u);
function recordVoiceRemote(c){kytBasla(c,true)}
// panelde Hatalar'a düz Türkçe düşer (27 Aralık 2026: metinle yeri karışmıştı, panelde İngilizce kod görünüyordu)
function sesHata(ne,e,yer){reportError("Bir üyenin "+ne+(e?" ("+[e.name,e.message].filter(Boolean).join(": ").slice(0,160)+")":""),yer)}
function kytMikHata(e){const ad=e&&e.name||"",izin=ad==="NotAllowedError"||ad==="SecurityError";
  toast(izin?"Mikrofon izni kapalı. Telefon ya da tarayıcı ayarlarından Kulis'e mikrofon izni verip tekrar dene.":ad==="NotFoundError"?"Mikrofon bulunamadı.":"Mikrofon açılamadı. Başka bir uygulama kullanıyorsa kapatıp tekrar dene.");
  // izin vermemek hata değil, panele yazılmaz
  if(!izin)sesHata("mikrofonu açılmadı, ses kaydı başlamadı. "+(ad==="NotFoundError"?"Cihazda mikrofon bulunamadı":"Mikrofonu o sırada başka bir uygulama kullanıyor olabilir"),e,"ses-kayit")}
async function kytMikAc(k){
  if(sesAcikMi())SES.a.pause();try{if(FM.caliyor||FM.yukleniyor){SES.fm=1;fmDurdur()}}catch(e){}
  await sesOturumuArama(true);// iPhone: mesaj sesi modunda mikrofon açılmıyor
  // telefon mikrofonu bazen hemen vermiyor (yeni biten arama, az önce kapanan kayıt, başka uygulama): 0,4 ve 0,9 sn arayla iki kez daha istenir
  for(let i=0;;i++){
    try{return await navigator.mediaDevices.getUserMedia({audio:i?true:{echoCancellation:true,noiseSuppression:true}})}
    catch(e){if(i>2||/^(NotAllowed|Security|NotFound)Error$/.test(e&&e.name||""))throw e;
      if(i){await new Promise(r=>setTimeout(r,i*450));if(KYT!==k||k.mod==="basili"&&!MIK.tut)throw e}}}}
async function kytBasla(c,kilitli){
  if(!navigator.mediaDevices||!window.MediaRecorder){toast("Bu cihaz ses kaydını desteklemiyor");return}
  if(aramaVar()){toast("Arama sürerken ses kaydedilmez");return}
  if(!c||c.status!=="open")return;let k=KYT_T[kytAnahtar(c)];
  if(KYT)return;if(k&&k.mod!=="durdu")return;
  if(!k)k=KYT_T[kytAnahtar(c)]={c,cid:kytAnahtar(c),parca:[],sv:[],ms:0,t0:0};
  const ip=$("#kytIp");if(ip)ip.remove();KYT=k;k.mod=kilitli?"kilitli":"basili";k.aciliyor=1;kytCiz();
  let s;try{s=await kytMikAc(k)}catch(e){const vaz=KYT!==k;if(KYT===k)KYT=null;sesOturumuArama(false);k.aciliyor=0;if(k.parca.length){k.mod="durdu";kytCiz()}else kytSil(k);if(!vaz)kytMikHata(e);return}
  k.aciliyor=0;
  // izin sorulurken parmak çekildiyse ya da vazgeçildiyse kayıt başlamaz
  if(KYT!==k||KYT_T[k.cid]!==k||k.mod==="basili"&&!MIK.tut){s.getTracks().forEach(t=>t.stop());sesOturumuArama(false);if(KYT===k)KYT=null;if(KYT_T[k.cid]===k&&!k.parca.length){kytSil(k);toast("Mikrofon hazır. Basılı tutup konuş.")}return}
  k.akis=s;const tr=s.getAudioTracks()[0];if(tr)tr.onended=()=>{if(KYT===k)kytDur(k)};
  const t=APPLE_MOTOR?["audio/mp4","audio/webm;codecs=opus"]:["audio/webm;codecs=opus","audio/mp4","audio/webm","audio/ogg;codecs=opus"],mt=t.find(x=>MediaRecorder.isTypeSupported(x))||"",p=[];
  let r;try{r=k.rec=new MediaRecorder(s,mt?{mimeType:mt,audioBitsPerSecond:32000}:undefined);
    r.ondataavailable=e=>{if(e.data&&e.data.size)p.push(e.data)};k.bitti=new Promise(ok=>{r.onstop=()=>{if(p.length)k.parca.push(new Blob(p,{type:(r.mimeType||mt||"audio/webm").split(";")[0]}));ok()}});r.start()}
  catch(e){kytBirak(k);if(k.parca.length){k.mod="durdu";kytCiz()}else kytSil(k);kytMikHata(e);return}
  k.t0=Date.now();try{navigator.vibrate&&navigator.vibrate(15)}catch(e){}
  try{k.actx=new (window.AudioContext||window.webkitAudioContext)();const an=k.an=k.actx.createAnalyser();an.fftSize=512;k.actx.createMediaStreamSource(s).connect(an);k.buf=new Uint8Array(an.fftSize)}catch(e){k.an=null}
  k.iv=setInterval(()=>{let v=.06;if(k.an){k.an.getByteTimeDomainData(k.buf);let m=0;for(const x of k.buf)m=Math.max(m,Math.abs(x-128));v=m/128}k.sv.push(v);
    if(aramaVar()){kytDur(k);return}
    kytTazele(k,v);if(kytSure(k)>=SES_SINIR){kytDur(k);toast("Sesli mesaj en fazla 2 dakika. Dinleyip gönderebilirsin.")}},80);
  kytIsaret(k,1);kytCiz()}
// mikrofonu ve sayaçları bırakır, kayıt parçası k.parca'ya düşer
function kytBirak(k){clearInterval(k.iv);k.iv=0;if(k.t0){k.ms+=Date.now()-k.t0;k.t0=0}
  try{if(k.rec&&k.rec.state!=="inactive")k.rec.stop()}catch(e){}k.rec=null;
  try{k.akis&&k.akis.getTracks().forEach(t=>{t.onended=null;setTimeout(()=>t.stop(),0)})}catch(e){}k.akis=null;
  try{k.actx&&k.actx.state!=="closed"&&k.actx.close().catch(()=>{})}catch(e){}k.actx=k.an=null;
  if(KYT===k)KYT=null;sesOturumuArama(false);kytIsaret(k,0);if(SES.fm&&!SES.src){SES.fm=0;try{fmCal()}catch(e){}}}
function kytDur(k){if(k.mod==="durdu")return;k.mod="durdu";if(k.aciliyor){if(KYT===k)KYT=null;if(!k.parca.length)kytSil(k);return}
  kytBirak(k);if(k.ms<600&&!k.parca.length){kytSil(k);return}kytCiz()}
function kytSil(k){k.mod="silindi";kytOnDur(k);kytBirak(k);if(KYT_T[k.cid]===k)delete KYT_T[k.cid];k.url&&URL.revokeObjectURL(k.url);kytCiz()}
async function kytGonder(k){
  if(k.gidiyor||k.aciliyor)return;k.gidiyor=1;const calis=k.mod!=="durdu";kytOnDur(k);if(calis)kytBirak(k);
  if(k.ms<800){k.gidiyor=0;kytSil(k);kytIpucu();return}
  if(KYT_T[k.cid]===k)delete KYT_T[k.cid];k.mod="silindi";kytCiz();try{await k.bitti}catch(e){}
  if(!k.parca.length){toast("Mikrofondan ses gelmedi. Tekrar kaydeder misin?");sesHata("mikrofonundan ses gelmedi, kayıt boş çıktı ("+Math.round(k.ms/1000)+" sn)",null,"ses-hazirla");return}
  sesGonder(k.c,k.parca,Math.max(1,Math.min(SES_SINIR,Math.floor(k.ms/1000+.15))),sesDalgaKod(k.sv));track("ses_kayit",{sn:Math.round(k.ms/1000)})}
// karşı tarafa "ses kaydediyor": yazıyor işaretinin eksi değerlisi (eski sürümler bunu görmez, bozulmaz)
function kytIsaret(k,on){try{if(!REMOTE||(R.settings||{}).yaziyor===false||!KDB.typingRt)return;if(!on&&!k.isr)return;k.isr=on;KDB.typingRt(k.c.id,on?"ses":false)}catch(e){}}

/* duraklatılan kaydı dinleme */
async function kytOnDinle(k){
  if(k.onA&&!k.onA.paused){k.onA.pause();return}
  if(!k.onA){await k.bitti;const n=k.parca.length;try{const b=await sesBirlestir(k.parca);if(k.parca.length!==n||k.mod!=="durdu")return;k.url&&URL.revokeObjectURL(k.url);k.url=URL.createObjectURL(b)}catch(e){toast("Ses oynatılamadı");return}
    const a=k.onA=new Audio(k.url);const f=()=>{kytTazele(k);if(!a.paused)requestAnimationFrame(f)};a.onplay=()=>{kytTazele(k);requestAnimationFrame(f)};a.onpause=a.onended=()=>{sesOturumu("ambient");if(a.ended)a.currentTime=0;kytTazele(k)}}
  if(sesAcikMi())SES.a.pause();sesOturumu("playback");k.onA.play().catch(()=>toast("Ses oynatılamadı"))}
function kytOnDur(k){if(k.onA){try{k.onA.pause()}catch(e){}k.onA=null}}

/* kayıt çubuğu */
function kytCiz(){
  const c=state.chats[openIdx],comp=$("#chatIn>.composer"),k=c&&KYT_T[kytAnahtar(c)];let e=$("#kyt");
  if(!comp||!k||!comp.querySelector(".box")){if(e)e.remove();if(comp)comp.classList.remove("kayitta","kay-basili");return}
  if(!e||e.parentNode!==comp||e._k!==k||e.dataset.mod!==k.mod){if(e)e.remove();e=document.createElement("div");e.id="kyt";e._k=k;e.className="kyt "+k.mod;e.dataset.mod=k.mod;
    e.innerHTML=k.mod==="basili"?`<span class="kyt-kirmizi">${SES_MIKS}</span><b class="kyt-sure" role="timer">0:00</b><span class="kyt-kay"><i>‹</i> İptal için kaydır</span><span class="kyt-kilit" aria-hidden="true">${SES_KILIT}<i>⌃</i></span><span class="kyt-buyuk" aria-hidden="true"><u></u>${SES_MIKS}</span>`
      :`<div class="kyt-1">${k.mod==="durdu"?`<button type="button" class="kyt-oy" aria-label="Kaydı dinle">${SES_OY}${SES_DU}</button><span class="kyt-dalga"></span>`:`<span class="kyt-kirmizi">${SES_MIKS}</span>`}<b class="kyt-sure" role="timer">0:00</b>${k.mod==="durdu"?"":`<span class="kyt-canli" aria-hidden="true"></span>`}</div>
        <div class="kyt-2"><button type="button" class="kyt-sil" aria-label="Kaydı sil">${SES_COP}</button><button type="button" class="kyt-dd" aria-label="${k.mod==="durdu"?"Kayda devam et":"Kaydı duraklat"}">${k.mod==="durdu"?SES_MIKS:SES_DU}</button><button type="button" class="kyt-git" aria-label="Gönder">${SES_GON}</button></div>`;
    comp.appendChild(e);const q=s=>e.querySelector(s);
    if(k.mod!=="basili"){q(".kyt-sil").onclick=()=>kytSil(k);q(".kyt-git").onclick=()=>kytGonder(k);
      const dd=q(".kyt-dd");dd.onclick=()=>{if(k.mod==="durdu"){if(kytSure(k)>=SES_SINIR-1){toast("Sesli mesaj en fazla 2 dakika");return}kytOnDur(k);kytBasla(k.c,true)}else kytDur(k)};
      if(k.mod==="durdu"){q(".kyt-oy").onclick=()=>kytOnDinle(k);const d=q(".kyt-dalga"),mk=sesMaske(sesDalgaKod(k.sv)||"5".repeat(SES_N)).replace(/&quot;/g,'"');d.innerHTML="<i></i>";d.firstChild.style.webkitMaskImage=mk;d.firstChild.style.maskImage=mk;
        d.onclick=x=>{if(!k.onA)return;const r=d.getBoundingClientRect();try{k.onA.currentTime=(x.clientX-r.left)/r.width*k.ms/1000}catch(y){}kytTazele(k)}}}}
  comp.classList.toggle("kay-basili",k.mod==="basili");comp.classList.toggle("kayitta",k.mod!=="basili");kytTazele(k)}
function kytTazele(k,v){const e=$("#kyt");if(!e||e._k!==k)return;const s=e.querySelector(".kyt-sure");
  if(k.mod==="durdu"){const a=k.onA,c=!!a&&!a.paused,t=a?a.currentTime:0;e.classList.toggle("cal",c);e.style.setProperty("--p",(k.ms?t/(k.ms/1000)*100:0).toFixed(2)+"%");s.textContent=t?sesSn(t):sesSn(k.ms/1000);const o=e.querySelector(".kyt-oy");o.setAttribute("aria-label",c?"Durdur":"Kaydı dinle");return}
  s.textContent=sesSn(kytSure(k));if(v===undefined)return;
  const b=e.querySelector(".kyt-buyuk u");if(b)b.style.transform=`scale(${(1+Math.min(1,v*2.4)*.55).toFixed(2)})`;
  const l=e.querySelector(".kyt-canli");if(l){const n=Math.max(12,Math.floor(l.clientWidth/5)),d=k.sv.slice(-n);while(l.children.length<n)l.appendChild(document.createElement("i"));while(l.children.length>n)l.lastChild.remove();for(let i=0;i<n;i++)l.children[i].style.height=Math.round(3+Math.min(1,(d[d.length-n+i]||0)*2.2)*25)+"px"}}

/* ---------- mikrofon butonu: basılı tut, kaydır, bırak ---------- */
const MIK={tut:null,son:0};
function kytIpucu(){const c=$("#chatIn>.composer");if(!c)return;let i=$("#kytIp");if(i)i.remove();i=document.createElement("div");i.id="kytIp";i.className="kyt-ip";i.setAttribute("role","status");i.textContent="Kaydetmek için basılı tut, göndermek için bırak";c.appendChild(i);setTimeout(()=>i.remove(),2600)}
const mikBul=e=>e.target.closest&&e.target.closest("#chatIn .ses-mic");
addEventListener("pointerdown",e=>{const b=mikBul(e);if(!b||e.pointerType==="mouse"||MIK.tut)return;const c=state.chats[openIdx];MIK.son=Date.now();
  if(!state.premium||!c||c.status!=="open"||KYT||KYT_T[kytAnahtar(c)])return;
  const t=MIK.tut={id:e.pointerId,x:e.clientX,y:e.clientY,c};t.zam=setTimeout(()=>{t.zam=0;kytBasla(c,false)},170)},true);
addEventListener("pointermove",e=>{const t=MIK.tut;if(!t||e.pointerId!==t.id||t.zam)return;const k=KYT_T[kytAnahtar(t.c)],el=$("#kyt");if(!k||k.mod!=="basili"||!el)return;
  let dx=Math.min(0,e.clientX-t.x),dy=Math.min(0,e.clientY-t.y);if(-dy>-dx)dx=0;else dy=0;
  if(dx<=-Math.min(130,innerWidth*.32)){MIK.tut=null;kytSil(k);try{navigator.vibrate&&navigator.vibrate(20)}catch(x){}return}
  if(dy<=-72&&!k.aciliyor){MIK.tut=null;k.mod="kilitli";kytCiz();try{navigator.vibrate&&navigator.vibrate(12)}catch(x){}return}
  el.style.setProperty("--dx",dx+"px");el.style.setProperty("--dy",dy+"px")},true);
const mikBitir=(e,iptal)=>{const t=MIK.tut;if(!t||e.pointerId!==t.id)return;MIK.tut=null;MIK.son=Date.now();if(t.zam){clearTimeout(t.zam);if(!iptal)kytIpucu();return}
  const k=KYT_T[kytAnahtar(t.c)];if(!k||k.mod!=="basili")return;if(k.aciliyor)return;// izin penceresi: kytBasla sonucu kendisi toparlar
  if(iptal){if(kytSure(k)>=1){k.mod="kilitli";kytCiz()}else kytSil(k);return}// telefon dokunuşu kestiyse konuşulan kaybolmasın
  if(kytSure(k)<.8){kytSil(k);kytIpucu();return}kytGonder(k)};
addEventListener("pointerup",e=>mikBitir(e,false),true);addEventListener("pointercancel",e=>mikBitir(e,true),true);
// telefonda dokunmanın ardından gelen tıklama ikinci kez kayıt başlatmasın (Premium penceresi hariç)
addEventListener("click",e=>{if(mikBul(e)&&state.premium&&Date.now()-MIK.son<900&&(KYT||e.pointerType!=="mouse")){e.preventDefault();e.stopPropagation()}},true);
addEventListener("contextmenu",e=>{if(mikBul(e)||MIK.tut)e.preventDefault()},true);
document.addEventListener("visibilitychange",()=>{if(document.visibilityState==="hidden"&&KYT&&!KYT.aciliyor){MIK.tut=null;kytDur(KYT)}});

/* ---------- gönderme ---------- */
// Parçaları her telefonun açtığı tek dosyaya çevirir. iPhone'un tek parça mp4 kaydı olduğu gibi gider, gerisi WAV (tek kanal, 16 kHz; 2 dakikası 3,8 MB, sınır 8 MB).
// Ham webm gönderilmez: zaman bilgisi bozuk çıkabiliyor (23 saniyelik kayıt 38 dakika), WAV'da sadece gerçek ses kalır.
// (27 Aralık 2026) Kayda hiç ses düşmeden kesilen parça sadece başlıktan oluşur (webm'de 110 bayt) ve açılmaz. Durdurup devam edince ikinci parça böyle
// kalırsa dolu olan parça da atılıyordu; boş parça artık atlanır. Hepsi boşsa mikrofon ses vermemiştir (e.bos). Dolu parça açılmıyorsa kayıt bozuktur.
const SES_BOS=1500;// bundan küçük ve açılmayan parçada en fazla 0,3 sn ses olabilir
async function sesBirlestir(l){
  if(l.length===1&&/mp4|wav/.test(l[0].type))return l[0];
  const C=window.OfflineAudioContext||window.webkitOfflineAudioContext,hz=16000,d=[];let n=0;
  for(const x of l){let b;try{const ab=await x.arrayBuffer();b=await new Promise((ok,no)=>{const y=new C(1,1,hz),p=y.decodeAudioData(ab,ok,no);if(p&&p.catch)p.catch(no)})}catch(e){if(x.size<SES_BOS)continue;throw e}d.push(b);n+=b.length}
  if(!n)throw Object.assign(new Error("boş kayıt"),{bos:1});n=Math.min(n,hz*(SES_SINIR+1));
  const v=new DataView(new ArrayBuffer(44+n*2)),y=(o,t)=>{for(let i=0;i<t.length;i++)v.setUint8(o+i,t.charCodeAt(i))};
  y(0,"RIFF");v.setUint32(4,36+n*2,true);y(8,"WAVEfmt ");v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,1,true);v.setUint32(24,hz,true);v.setUint32(28,hz*2,true);v.setUint16(32,2,true);v.setUint16(34,16,true);y(36,"data");v.setUint32(40,n*2,true);
  let o=0;for(const b of d){const k=[];for(let i=0;i<b.numberOfChannels;i++)k.push(b.getChannelData(i));for(let i=0;i<b.length&&o<n;i++,o++){let t=0;for(const x of k)t+=x[i];t=Math.max(-1,Math.min(1,t/k.length));v.setInt16(44+o*2,t*32767,true)}}
  return new Blob([v.buffer],{type:"audio/wav"})}
function sesGonder(c,parca,dur,dl){
  const re=cevapAl(),tmp={me:true,kind:"voice",dur,dl,sending:true,bekl:true,ts:Date.now(),re};try{tmp.kid=KDB.yeniMesajId&&KDB.yeniMesajId(c.id)}catch(e){}
  medyaGidenEkle(c,tmp);if(!c.msgs.includes(tmp))c.msgs.push(tmp);if(state.chats[openIdx]===c){drawChat();if(typeof sohbetEnAlta==="function")sohbetEnAlta()}
  sesGonderCalis(c,tmp,parca,null)}
// yarım kalan kayıt da buradan devam eder (e10-medya-kalici.js)
function sesGonderCalis(c,tmp,parca,url0){
  let b=null,url=url0||null;
  const gonder=async()=>{
    try{
      if(!b&&!url){b=await sesBirlestir(parca);tmp.src=URL.createObjectURL(b);if(state.chats[openIdx]===c)drawChat();
        try{medyaKaliciKaydet({k:tmp.mk,uid:R.uid,cid:c.id,kid:tmp.kid,ses:1,f:b,dur:tmp.dur,dl:tmp.dl,re:tmp.re||null,at:Date.now()})}catch(x){}}
      if(!url){b._dl=tmp.dl;url=await KDB.upload("m",b,/wav/.test(b.type)?"wav":/mp4/.test(b.type)?"m4a":/ogg/.test(b.type)?"ogg":"webm");try{medyaKaliciGuncelle(tmp.mk,{url})}catch(x){}}
      if(tmp.src){SES.yerel[url]=tmp.src;sesTasi(tmp.src,url)}
      await KDB.sendMedia(c.id,{aud:url,dur:tmp.dur,...(tmp.re?{re:tmp.re}:{})},()=>medyaGidenCikar(c,tmp),tmp.kid);
      try{medyaKaliciSil(tmp.mk)}catch(x){}mediaSent(c);track("ses_gonder")}
    catch(e){if(!b&&!url){medyaGidenCikar(c,tmp);if(state.chats[openIdx]===c)drawChat();const bos=e&&e.bos,ek=tmp.dur+" sn, "+parca.map(x=>x.size+" bayt").join(" + ")+" "+parca[0].type;
      toast(bos?"Mikrofondan ses gelmedi. Tekrar kaydeder misin?":"Ses kaydı hazırlanamadı. Tekrar kaydeder misin?");sesHata(bos?"mikrofonundan ses gelmedi, kayıt boş çıktı ("+ek+")":"ses kaydı bozuk çıktı, gitmedi ("+ek+")",bos?null:e,"ses-hazirla");return}
      medyaGidenHata(c,tmp,gonder);track("ses_gidemedi")}};
  gonder()}
// gönderilirken dinlenen ses, mesaj sunucuya yazılınca kesilmesin
function sesTasi(a,b){if(SES.src===a){SES.src=b}if(SES.konum[a]!==undefined){SES.konum[b]=SES.konum[a];delete SES.konum[a]}}

/* ---------- sohbet ekranına bağlama ---------- */
{const dcSes=drawChat;drawChat=function(){sesTemizle();const r=dcSes.apply(this,arguments);
  try{if(SES.mid){const c=state.chats[openIdx];if(c&&kytAnahtar(c)===SES.cid){const m=c.msgs.find(x=>x.id===SES.mid);if(m&&(m.sil||m.mod))sesKapat()}}}catch(e){}
  kytCiz();sesCiz();return r}}
{const ccSes=closeChat;closeChat=function(){const c=state.chats[openIdx],k=c&&KYT_T[kytAnahtar(c)];if(k&&k===KYT){MIK.tut=null;kytDur(k)}const r=ccSes.apply(this,arguments);sesCiz();return r}}
{const ocSes=openChat;openChat=function(i){const e=state.chats[openIdx],y=state.chats[i],k=e&&KYT_T[kytAnahtar(e)];if(k&&k===KYT&&e!==y)kytDur(k);const r=ocSes.apply(this,arguments);kytCiz();sesCiz();return r}}
// karşı taraf ses kaydediyor (anlık kanaldaki eksi değer)
{const sdSes=sohbetDurum;sohbetDurum=function(){const r=sdSes.apply(this,arguments);try{const c=state.chats[openIdx],box=$("#msgs"),k=!!(c&&box&&c.status==="open"&&c.tyRt<0&&Date.now()+c.tyRt<130e3);let e=$("#sdSes");
  if(k&&!e){e=document.createElement("div");e.id="sdSes";e.className="typing ses-kd";e.setAttribute("role","status");e.innerHTML=`${SES_MIKS}<span>ses kaydediyor</span>`;const dip=box.scrollHeight-box.scrollTop-box.clientHeight<150;box.appendChild(e);if(dip)box.scrollTop=box.scrollHeight}else if(!k&&e)e.remove()}catch(x){}return r}}
