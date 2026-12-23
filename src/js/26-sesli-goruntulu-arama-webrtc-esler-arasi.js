/* ============ SESLİ / GÖRÜNTÜLÜ ARAMA (WebRTC, eşler arası) ============ */
// Ses ve görüntü şifreli olarak aktarma sunucusundan (TURN) geçer: iki taraf birbirinin IP adresini görmez (23 Aralık 2026).
// Aktarma bilgisi gelmezse arama başlamaz; doğrudan bağlantıya sadece bilgisayardaki yerel testte izin var.
const ARAMA_YEREL=/^(localhost|127\.)/.test(location.hostname);
const ICE={iceServers:[{urls:["stun:stun.l.google.com:19302","stun:stun1.l.google.com:19302","stun:stun2.l.google.com:19302"]}]};
// TURN (aktarma sunucusu): bilgiler arama anında sunucudan gelir (sadece açık sohbeti olan iki kişiye)
function loadTurn(peer){if(!peer||R.turnOk||!KDB.getTurn)return Promise.resolve();return KDB.getTurn(peer).then(t=>{if(t&&Array.isArray(t.urls)&&t.u&&t.p&&!R.turnOk){R.turnOk=1;ICE.iceServers.push({urls:t.urls,username:t.u,credential:t.p})}}).catch(()=>{})}
const turnBekle=peer=>Promise.race([loadTurn(peer),new Promise(r=>setTimeout(r,9000))]).then(()=>{if(R.turnOk)ICE.iceTransportPolicy="relay";else if(!ARAMA_YEREL)throw new Error("aktarma yok")});
const CALL={id:null};
const RING_MS=40000;
// paket kilidi: Sohbet paketinde arama yok, Sohbet + Ses'te sadece sesli, Kulis Tam'da hepsi
function hasFeat(f){
  if(!state.premium)return false;
  const t=state.tier||"tam";
  if(f==="voice")return t!=="sohbet";
  if(f==="video"||f==="tam")return t==="tam";
  return true;
}
function callScr(){let el=$("#callscr");if(!el){el=document.createElement("div");el.id="callscr";el.className="callscr";el.setAttribute("role","dialog");el.setAttribute("aria-modal","true");document.body.appendChild(el)}return el}
function callDraw(){
  const el=callScr(),k=CALL,u=U[k.peer]||{n:"Kullanıcı",c:"#888"},vid=k.type==="video";
  const st=k.phase==="live"?fmt(k.sec||0):k.phase==="incoming"?(vid?"Seni görüntülü arıyor":"Seni sesli arıyor"):k.phase==="connecting"?"Bağlanıyor…":(vid?"Görüntülü aranıyor…":"Aranıyor…");
  const on=k.phase==="live"||k.phase==="connecting";
  el.style.background=vid&&on?"#0E0B12":`linear-gradient(180deg,#2A2233,#14101A)`;
  // video/ses öğeleri sadece gerçekten değişince kurulur; düğmelere basınca dokunulmaz (siyah ekran ve ses kesilmesi olmasın)
  const imza=[vid,on,!!k.local].join();
  let md=el.querySelector(".c-media");
  if(!md||md.dataset.imza!==imza){
    if(!md){md=document.createElement("div");md.className="c-media"}
    md.dataset.imza=imza;
    md.innerHTML=vid?`${on?`<video id="cRemote" class="c-remote" autoplay playsinline></video>`:""}${k.local?`<video id="cLocal" class="c-local" autoplay playsinline muted></video>`:""}`:`<audio id="cRemoteA" autoplay playsinline></audio>`;
  }
  let ui=el.querySelector(".c-ui");if(!ui){ui=document.createElement("div");ui.className="c-ui"}
  if(md.parentNode!==el)el.prepend(md);if(ui.parentNode!==el)el.appendChild(ui);
  ui.innerHTML=`
    <div class="c-top" style="position:relative;display:flex;flex-direction:column;align-items:center">${k.phase==="live"&&vid?"":av(k.peer,110)}<h2>${esc(u.n)}</h2><div class="st">${st}</div></div>
    <div style="position:relative">${k.phase==="incoming"?`<div class="cbtns"><button class="cb end" id="cDec" aria-label="Reddet">${IC.end}</button><button class="cb ok" id="cAcc" aria-label="Cevapla">${vid?IC.video:IC.phone}</button></div>`:
    `<div class="cbtns"><button class="cb" id="cMute" aria-pressed="${!!k.mute}" aria-label="Sessize al">${IC.mic}</button>${vid?`<button class="cb" id="cCam" aria-pressed="${!!k.camOff}" aria-label="Kamerayı kapat">${IC.video}</button><button class="cb" id="cFlip" aria-label="Kamerayı çevir">${IC.cam}</button>`:""}<button class="cb end" id="cEnd" aria-label="Aramayı bitir">${IC.end}</button></div>`}</div>`;
  el.classList.add("open");
  const lv=$("#cLocal");if(lv&&k.local&&lv.srcObject!==k.local){lv.srcObject=k.local;lv.play().catch(()=>{})}
  const rv=$("#cRemote")||$("#cRemoteA");if(rv&&k.remote){if(rv.srcObject!==k.remote)rv.srcObject=k.remote;rv.muted=false;rv.volume=1;rv.play().catch(()=>{})}
  const q=id=>el.querySelector(id);
  if(q("#cAcc"))q("#cAcc").onclick=acceptCall;
  if(q("#cDec"))q("#cDec").onclick=()=>{KDB.callUpdate(k.id,{status:"decline"}).catch(()=>{});callCleanup()};
  if(q("#cEnd"))q("#cEnd").onclick=()=>hangUp();
  if(q("#cMute"))q("#cMute").onclick=e=>{k.mute=!k.mute;k.local&&k.local.getAudioTracks().forEach(t=>t.enabled=!k.mute);e.currentTarget.setAttribute("aria-pressed",!!k.mute);sesCal()};
  if(q("#cCam"))q("#cCam").onclick=e=>{k.camOff=!k.camOff;k.local&&k.local.getVideoTracks().forEach(t=>t.enabled=!k.camOff);e.currentTarget.setAttribute("aria-pressed",!!k.camOff);sesCal()};
  // iPhone sesi ancak bir dokunuşla çalmaya izin verebiliyor: arama ekranına her dokunuşta karşı tarafın sesini yeniden başlat
  if(!el.dataset.dokun){el.dataset.dokun=1;el.addEventListener("pointerdown",sesCal,{passive:true})}
  if(q("#cFlip"))q("#cFlip").onclick=flipCam;
}
function sesCal(){const rv=$("#cRemote")||$("#cRemoteA");if(rv&&rv.srcObject){rv.muted=false;rv.play().catch(()=>{})}}
async function flipCam(){
  const k=CALL;if(!k.pc||!k.local)return;k.facing=k.facing==="environment"?"user":"environment";
  try{const s=await navigator.mediaDevices.getUserMedia({video:{facingMode:k.facing}});const nt=s.getVideoTracks()[0];
    const snd=k.pc.getSenders().find(x=>x.track&&x.track.kind==="video");if(snd)await snd.replaceTrack(nt);
    k.local.getVideoTracks().forEach(t=>{t.stop();k.local.removeTrack(t)});k.local.addTrack(nt);callDraw()}catch(e){toast("Kamera çevrilemedi")}
}
// zil sesi: Kulis'in kendi zil dosyası, inene kadar tarayıcının ürettiği bip
function ringStart(out){
  ringStop();try{const C=window.AudioContext||window.webkitAudioContext;const ctx=new C();CALL.ctx=ctx;
    const beep=()=>{const o=ctx.createOscillator(),g=ctx.createGain();o.frequency.value=out?425:660;g.gain.value=0;o.connect(g);g.connect(ctx.destination);const t=ctx.currentTime;
      g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(out?.08:.18,t+.05);g.gain.setValueAtTime(out?.08:.18,t+(out?1:.4));g.gain.linearRampToValueAtTime(0,t+(out?1.05:.45));
      if(!out){g.gain.linearRampToValueAtTime(.18,t+.6);g.gain.setValueAtTime(.18,t+.95);g.gain.linearRampToValueAtTime(0,t+1)}o.start(t);o.stop(t+1.1)};
    // Kulis zil sesi (gelen: src/ses/gelen.mp3, giden: giden.mp3). Dosya gelene kadar eski bip çalar.
    const ad=out?"giden":"gelen",aralik=out?4000:3200;let dosya=false;
    const cal=()=>{if(CALL.ctx!==ctx)return;if(dosya){try{const s=ctx.createBufferSource(),g=ctx.createGain();s.buffer=dosya;g.gain.value=out?.7:1;s.connect(g);g.connect(ctx.destination);s.start()}catch(e){beep()}}else beep()};
    cal();CALL.ringIv=setInterval(cal,out?4000:2500);
    if(typeof sesBuffer==="function")sesBuffer(ctx,ad).then(b=>{if(CALL.ctx!==ctx)return;dosya=b;clearInterval(CALL.ringIv);CALL.ringIv=setInterval(cal,aralik)}).catch(()=>{});
  }catch(e){}
  if(!out&&navigator.vibrate)try{navigator.vibrate([400,300,400,300,400])}catch(e){}
}
function ringStop(){clearInterval(CALL.ringIv);CALL.ringIv=null;if(CALL.ctx){CALL.ctx.close().catch(()=>{});CALL.ctx=null}if(navigator.vibrate)try{navigator.vibrate(0)}catch(e){}}
function newPC(side){
  const k=CALL,pc=new RTCPeerConnection(ICE);k.pc=pc;k.remote=new MediaStream();k.pend=[];
  pc.ontrack=e=>{setTimeout(sesCal,0);e.streams[0]?e.streams[0].getTracks().forEach(t=>{if(!k.remote.getTracks().includes(t))k.remote.addTrack(t)}):k.remote.addTrack(e.track);const rv=$("#cRemote")||$("#cRemoteA");if(rv&&rv.srcObject!==k.remote)rv.srcObject=k.remote};
  pc.onicecandidate=e=>{if(!e.candidate)return;const c=e.candidate.toJSON();if(k.id)KDB.addCand(k.id,side,c);else k.pend.push(c)};
  pc.onconnectionstatechange=()=>{const s=pc.connectionState;
    if(s==="connected"&&k.phase!=="live"){k.phase="live";k.sec=0;ringStop();clearTimeout(k.ringT);callDraw();k.iv=setInterval(()=>{k.sec++;const st=$("#callscr .st");if(st)st.textContent=fmt(k.sec)},1000)}
    if(s==="failed"){toast("Bağlantı kurulamadı. İnternet bağlantını kontrol edip tekrar dene.");hangUp()}
    if(s==="disconnected"){clearTimeout(k.dcT);k.dcT=setTimeout(()=>{if(pc.connectionState==="disconnected"){toast("Bağlantı koptu");hangUp()}},8000)}};
  k.local.getTracks().forEach(t=>pc.addTrack(t,k.local));
  return pc;
}
// iPhone: mesaj sesi ses oturumunu "ambient" yapıyor; bu modda iOS mikrofonu açmıyor (InvalidStateError).
// Aramadan önce oturumu "kayıt + çalma" moduna al, mesaj sesi motorunu dondur; arama bitince geri bırak.
async function sesOturumuArama(on){
  try{if(navigator.audioSession)navigator.audioSession.type=on?"auto":"ambient"}catch(e){}
  try{if(typeof SES_CTX!=="undefined"&&SES_CTX){if(on&&SES_CTX.state==="running")await SES_CTX.suspend();else if(!on&&SES_CTX.state==="suspended")SES_CTX.resume().catch(()=>{})}}catch(e){}
}
async function getMedia(type){
  if(CALL.ctx)ringStop();await sesOturumuArama(true);
  try{return await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true},video:type==="video"?{facingMode:"user"}:false})}
  catch(e){
    // izin reddi dışındaki hatalarda (kısıt, donanım) en basit ayarla bir kez daha dene
    if(e&&(e.name==="NotAllowedError"||e.name==="SecurityError"))throw e;
    return navigator.mediaDevices.getUserMedia({audio:true,video:type==="video"});
  }
}
// Kamera/mikrofon açılamazsa: sebebe ve cihaza göre ne yapılacağını söyle, hatayı yönetici paneline kaydet
// izinKapandi: tarayıcının izin sorusu cevaplanmadan kapatıldıysa (Chrome: "Permission dismissed") — engel değil, tekrar sorulabilir
const izinKapandi=e=>!!e&&e.name==="NotAllowedError"&&/dismiss/i.test(e.message||"");
function medyaHata(e,type,tekrar){
  const ad=(e&&e.name)||"Hata",vid=type==="video",ne=vid?"kamera ve mikrofon":"mikrofon";
  // izin reddi ya da izin sorusunu kapatmak kullanıcının seçimi, hata kaydına yazılmaz (13 Aralık 2026)
  if(ad!=="NotAllowedError")try{reportError("arama "+type+": "+ad+" "+((e&&e.message)||"").slice(0,80),"arama")}catch(x){}
  if(izinKapandi(e)){
    openSheet(`<h2>İzin sorusu kapandı</h2><p class="muted" style="font-size:15px;line-height:1.5;margin:10px 0 14px">${vid?"Görüntülü":"Sesli"} arama için ${ne} izni lazım. ${tekrar?"<b>Tekrar dene</b>'ye bas, ekranda çıkan soruda <b>İzin ver</b>'e dokun.":"Tekrar aradığında çıkan soruda <b>İzin ver</b>'e dokun."}</p>
      ${tekrar?`<button class="btn wide" id="mhTekrar">Tekrar dene</button><button class="btn line wide" style="margin-top:8px" id="mhVaz">Vazgeç</button>`:`<button class="btn wide" onclick="closeSheet()">Tamam</button>`}`);
    const t=$("#mhTekrar");if(t)t.onclick=()=>{closeSheet();setTimeout(tekrar,250)};
    const v=$("#mhVaz");if(v)v.onclick=()=>{closeSheet();if(tekrar.vazgec)tekrar.vazgec()};
    return;
  }
  const ios=/iPhone|iPad|iPod/.test(navigator.userAgent),pwa=!!(navigator.standalone||matchMedia("(display-mode: standalone)").matches);
  const app=(typeof IS_CAP!=="undefined"&&IS_CAP)||/src=cap/.test(location.search)||!!window.Capacitor||(typeof IN_APP!=="undefined"&&IN_APP);
  let b,d;
  if(typeof IN_WEBVIEW!=="undefined"&&IN_WEBVIEW){b=`${esc(WV_APP)} içinde arama çalışmıyor`;d=`${esc(WV_APP)}'ın kendi tarayıcısı ${ne} kullanımına izin vermiyor. Kulis'i ${ios?"Safari":"Chrome"}'da açıp oradan ara.`}
  else if(ad==="NotAllowedError"||ad==="SecurityError"){b=`${vid?"Kamera ve mikrofon":"Mikrofon"} izni kapalı`;
    d=app?`Telefonunun <b>Ayarlar → Uygulamalar → Kulis → İzinler</b> bölümünde <b>Mikrofon</b>${vid?" ve <b>Kamera</b>":""} için <b>İzin ver</b>'i seç, sonra Kulis'i kapatıp yeniden aç.`
     :ios?`iPhone'unda <b>Ayarlar → Safari → ${vid?"Kamera ve Mikrofon":"Mikrofon"}</b> bölümünü <b>Sor</b> ya da <b>İzin Ver</b> yap. ${pwa?"Sonra ana ekrandaki Kulis'i tamamen kapatıp (yukarı kaydırarak) yeniden aç.":"Sonra sayfayı yenile."} Arama başlarken çıkan izin sorusuna <b>İzin Ver</b> de.`
     :`Adres çubuğundaki <b>kilit simgesine</b> dokun → <b>İzinler</b> → ${vid?"<b>Kamera</b> ve ":""}<b>Mikrofon</b> → <b>İzin ver</b>. Sonra sayfayı yenile.`}
  else if(ad==="NotReadableError"||ad==="AbortError"){b=`${vid?"Kamera ya da mikrofon":"Mikrofon"} meşgul`;d=`Başka bir uygulama (WhatsApp, Instagram araması, kamera vb.) ${ne} kullanıyor olabilir. Onu kapatıp tekrar dene.`}
  else if(ad==="NotFoundError"||ad==="OverconstrainedError"){b=`${vid?"Kamera ya da mikrofon":"Mikrofon"} bulunamadı`;d=`Cihazında ${ne} bulunamadı.${vid?" Sesli aramayı deneyebilirsin.":""}`}
  else{b="Arama başlatılamadı";d=`${vid?"Kamera ve mikrofon":"Mikrofon"} açılamadı. Kulis'i kapatıp yeniden açmayı dene.`}
  openSheet(`<h2>${b}</h2><p class="muted" style="font-size:15px;line-height:1.5;margin:10px 0 14px">${d}</p>
    <button class="btn wide" onclick="closeSheet()">Tamam</button><p class="hint" style="text-align:center;margin-top:10px">Hata kodu: ${esc(ad)}</p>`);
}
async function startCallRemote(kind,c){
  const type=kind==="video"?"video":"voice";
  // ekranda açık bir arama yoksa takılı kalmış eski durumu temizle ("zaten aramadasın" hatası)
  if((CALL.id||CALL.busy)&&(!$("#callscr.open")||(CALL.t0&&Date.now()-CALL.t0>RING_MS+30000)))callCleanup();
  if(CALL.id||CALL.busy){toast("Zaten bir aramadasın");return}
  if(!hasFeat(type)){premiumGate(type==="video"?"Görüntülü arama":"Sesli arama",type==="video"?"Görüntülü arama Kulis Tam paketinde var.":"Sesli arama Sohbet + Ses ve Kulis Tam paketlerinde var.",()=>{});return}
  if(c.status!=="open"){toast("Önce isteğin kabul edilmeli");return}
  if(!window.RTCPeerConnection||!navigator.mediaDevices){toast("Bu tarayıcı aramayı desteklemiyor");return}
  CALL.busy=true;CALL.t0=Date.now();const gen=CALL.gen=Math.random();
  const iptal=()=>CALL.gen!==gen; // arama bu sırada kapatıldıysa (bitir'e basıldı) devam etme
  const st=await KDB.getSettings(c.u);if(iptal())return;
  if(st[type==="video"?"callVideo":"callVoice"]===false){CALL.busy=false;toast(`${(U[c.u]||{}).n||"Bu kişi"} ${type==="video"?"görüntülü":"sesli"} aramaları kapatmış`);return}
  try{CALL.local=await getMedia(type)}catch(e){CALL.busy=false;medyaHata(e,type,()=>startCallRemote(kind,c));return}
  if(iptal()){CALL.local&&CALL.local.getTracks().forEach(t=>t.stop());return}
  Object.assign(CALL,{gen,t0:CALL.t0,peer:c.u,type,role:"out",phase:"ring",chat:c,mute:false,camOff:false,facing:"user"});
  callDraw();ringStart(true);
  try{
    await turnBekle(c.u);if(iptal())return;
    const pc=newPC("fc");const off=await pc.createOffer();await pc.setLocalDescription(off);
    const yeniId=await KDB.callStart(c.u,type,{type:off.type,sdp:off.sdp});
    if(iptal()){KDB.callUpdate(yeniId,{status:"end"}).catch(()=>{});try{pc.close()}catch(e){}return}
    CALL.id=yeniId;
    CALL.pend.forEach(x=>KDB.addCand(CALL.id,"fc",x));CALL.pend=[];
    KDB.logAccess("arama");
    KDB.listenCall(CALL.id,async d=>{
      if(!d||!CALL.pc)return;
      if(d.status==="accept"&&d.answer&&!CALL.pc.currentRemoteDescription){CALL.phase="connecting";ringStop();callDraw();
        try{await CALL.pc.setRemoteDescription(d.answer);KDB.listenCand(CALL.id,"tc",x=>CALL.pc&&CALL.pc.addIceCandidate(x).catch(()=>{}))}catch(e){hangUp()}}
      if(d.status==="decline"){toast(`${(U[CALL.peer]||{}).n||"Karşı taraf"} şu an cevap veremiyor`);callCleanup("red")}
      if(d.status==="end"){callCleanup()}
    });
    CALL.ringT=setTimeout(()=>{if(CALL.id&&CALL.phase==="ring"){KDB.callUpdate(CALL.id,{status:"miss"}).catch(()=>{});
      KDB.notify(CALL.peer,"call",`seni ${type==="video"?"görüntülü":"sesli"} aradı`,{chat:R.uid});toast("Cevap vermedi");callCleanup("cevapsiz")}},RING_MS);
  }catch(e){toast(e&&e.code==="permission-denied"?"Bu kişiyi şu an arayamazsın":"Arama başlatılamadı");callCleanup()}
}
function showIncoming(d){
  if(CALL.id===d.id)return;
  if(CALL.id||CALL.busy){try{reportError("gelen arama düştü: meşgul ("+(CALL.phase||"busy")+")","arama")}catch(e){}return}
  if(Date.now()-(d.ts||Date.now())>RING_MS+15000){try{reportError("gelen arama düştü: eski ("+Math.round((Date.now()-d.ts)/1000)+" sn)","arama")}catch(e){}return}
  if(state.hidden&&state.hidden.has("u:"+d.from))return;
  Object.assign(CALL,{id:d.id,peer:d.from,type:d.type,role:"in",phase:"incoming",offer:d.offer,mute:false,camOff:false,facing:"user"});
  if(!U[d.from]&&R.usersRaw){const x=R.usersRaw.find(z=>z.id===d.from);if(x)putUser(x.id,x)}
  callDraw();ringStart(false);
  KDB.listenCall(d.id,x=>{if(!x||["end","miss","decline"].includes(x.status)){if(CALL.phase!=="live")callCleanup()}else if(x.status==="end")callCleanup()});
  CALL.ringT=setTimeout(()=>{if(CALL.phase==="incoming")callCleanup()},RING_MS+3000);
}
async function acceptCall(){
  const k=CALL;if(!k.id)return;ringStop();
  try{k.local=await getMedia(k.type)}catch(e){
    const red=()=>{KDB.callUpdate(k.id,{status:"decline"}).catch(()=>{});callCleanup()};
    // izin sorusu kapatıldıysa aramayı hemen reddetme: çalmaya devam ederken "Tekrar dene" ile yeniden sorulur
    if(izinKapandi(e)&&k.id&&k.phase==="incoming"){const id=k.id,tk=()=>{if(CALL.id===id&&CALL.phase==="incoming")acceptCall();else toast("Arama sona erdi")};tk.vazgec=()=>{if(CALL.id===id&&CALL.phase==="incoming")red()};medyaHata(e,k.type,tk);return}
    medyaHata(e,k.type);red();return}
  k.phase="connecting";callDraw();
  try{
    await turnBekle(k.peer);
    const pc=newPC("tc");await pc.setRemoteDescription(k.offer);const ans=await pc.createAnswer();await pc.setLocalDescription(ans);
    await KDB.callUpdate(k.id,{status:"accept",answer:{type:ans.type,sdp:ans.sdp}});
    KDB.listenCand(k.id,"fc",x=>k.pc&&k.pc.addIceCandidate(x).catch(()=>{}));
    KDB.listenCall(k.id,x=>{if(!x||x.status==="end")callCleanup()});
    KDB.logAccess("arama");
  }catch(e){toast("Aramaya bağlanılamadı");callCleanup()}
}
function hangUp(){if(CALL.id)KDB.callUpdate(CALL.id,{status:"end"}).catch(()=>{});callCleanup()}
function callCleanup(why){sesOturumuArama(false);
  const k=CALL;if(!k.id&&!k.busy&&!k.pc)return;
  const wasLive=k.phase==="live",sec=k.sec||0,out=k.role==="out",type=k.type,chat=k.chat;
  ringStop();clearTimeout(k.ringT);clearTimeout(k.dcT);clearInterval(k.iv);
  try{k.pc&&k.pc.close()}catch(e){}
  k.local&&k.local.getTracks().forEach(t=>t.stop());
  KDB.stopCall&&KDB.stopCall();
  const el=$("#callscr");if(el){el.classList.remove("open");el.innerHTML=""}
  // aramayı yapan taraf sohbete kısa bir kayıt düşer
  if(out&&chat&&(wasLive||why==="cevapsiz")){const tn=type==="video"?"Görüntülü arama":"Sesli arama";KDB.sendMsg(chat.id,wasLive?`📞 ${tn}, ${fmt(sec)}`:`📞 Cevapsız ${tn.toLocaleLowerCase("tr")}`).catch(()=>{})}
  if(wasLive)toast(`Arama bitti, ${fmt(sec)}`);
  for(const x in k)delete k[x];CALL.id=null;
}
addEventListener("pagehide",()=>{if(CALL.id)KDB.callUpdate(CALL.id,{status:CALL.phase==="incoming"?"decline":"end"}).catch(()=>{})});

// Uygulama/sekme öne gelince gelen arama dinleyicisini tazele (iPhone arka plandan dönünce bağlantı kopuk kalabiliyor)
document.addEventListener("visibilitychange",()=>{if(document.visibilityState==="visible"&&REMOTE&&window.KDB&&KDB.uid&&KDB.listenIncoming&&!CALL.id)KDB.listenIncoming(list=>{const d=list.sort((a,b)=>b.ts-a.ts)[0];if(d)showIncoming(d)})});
