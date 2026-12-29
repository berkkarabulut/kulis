/* ============ SESLİ / GÖRÜNTÜLÜ ARAMA (WebRTC, eşler arası) ============ */
// Ses ve görüntü şifreli olarak aktarma sunucusundan (TURN) geçer: iki taraf birbirinin IP adresini görmez (23 Aralık 2026).
// Aktarma bilgisi gelmezse arama başlamaz; doğrudan bağlantıya sadece bilgisayardaki yerel testte izin var.
const ARAMA_YEREL=/^(localhost|127\.)/.test(location.hostname);
const ICE={iceServers:[{urls:["stun:stun.l.google.com:19302","stun:stun1.l.google.com:19302","stun:stun2.l.google.com:19302"]}]};
// TURN (aktarma sunucusu): bilgiler arama anında sunucudan gelir (sadece açık sohbeti olan iki kişiye)
function loadTurn(peer){if(!peer||R.turnOk||!KDB.getTurn)return Promise.resolve();return KDB.getTurn(peer).then(t=>{if(t&&Array.isArray(t.urls)&&t.u&&t.p&&!R.turnOk){R.turnOk=1;ICE.iceServers.push({urls:t.urls,username:t.u,credential:t.p})}}).catch(()=>{})}
const turnBekle=peer=>Promise.race([loadTurn(peer),new Promise(r=>setTimeout(r,9000))]).then(()=>{if(R.turnOk)ICE.iceTransportPolicy="relay";else if(!ARAMA_YEREL)throw new Error("aktarma yok")});
const CALL={id:null};
// Android uygulaması: aramaların kendi bildirim kanalı (ekranın üstüne düşer, ses çıkarır ve titretir). Sunucu bu kanaldan yollar.
try{if(window.Capacitor&&window.Capacitor.getPlatform&&window.Capacitor.getPlatform()==="android"&&window.Capacitor.Plugins.FirebaseMessaging)Promise.resolve(window.Capacitor.Plugins.FirebaseMessaging.createChannel({id:"kulis_arama",name:"Aramalar",description:"Gelen sesli ve görüntülü aramalar",importance:5,visibility:1,vibration:true,lights:true})).catch(()=>{})}catch(e){}
const RING_MS=40000;
// iPhone uygulaması 1.4 (KulisArama.swift): telefon kendi arama ekranıyla çalar. O çalarken sitenin zili susar; arama burada cevaplanır, biter ya da
// konuşma başlarsa telefona söylenir ki Apple'ın arama ekranı kapansın (açık kalırsa mikrofon Kulis'e gelmez).
const AR_IOS={calan:"",p:null};
try{const C=window.Capacitor;if(C&&C.getPlatform&&C.getPlatform()==="ios"&&C.isPluginAvailable&&C.isPluginAvailable("KulisArama")){
  const P=AR_IOS.p=C.Plugins.KulisArama,al=d=>{const c=String(d&&d.calan||"");if(c===AR_IOS.calan)return;AR_IOS.calan=c;if(c&&CALL.phase==="incoming"&&CALL.zil)ringStop()};
  P.addListener("durum",al);P.addListener("anahtar",d=>{al(d);if(d&&d.anahtar&&window.KDB&&KDB.uid&&KDB.refreshPush)KDB.refreshPush()});P.konusuyor({v:false}).catch(()=>{});Promise.resolve(P.durum()).then(al).catch(()=>{});
}}catch(e){}
function arIos(ne,o){if(AR_IOS.p)try{return Promise.resolve(AR_IOS.p[ne](o)).catch(()=>{})}catch(e){}return Promise.resolve()}
// paket kilidi: Sohbet paketinde arama yok, Sohbet + Ses'te sadece sesli, Kulis Tam'da hepsi
function hasFeat(f){
  if(!state.premium)return false;
  const t=state.tier||"tam";
  if(f==="voice")return t!=="sohbet";
  if(f==="video"||f==="tam")return t==="tam";
  return true;
}
function callScr(){let el=$("#callscr");if(!el){el=document.createElement("div");el.id="callscr";el.className="callscr";el.setAttribute("role","dialog");el.setAttribute("aria-modal","true");document.body.appendChild(el)}return el}
/* Arama ekranı WhatsApp gibi (28 Aralık 2026, Berk): sesli arama kulaktan, görüntülü hoparlörden başlar; mikrofon ya da kamera kapanınca
   iki taraf da görür; kamera kapalıyken perde açıksa gerçek fotoğraf, kapalıysa avatar çıkar, yanında işareti durur; arkada kişiye özel sahne (h15-arama-sahne.js); görüntü ekranı doldurur, küçük kutu sürüklenir,
   dokununca yer değiştirir. Karşı tarafa mikrofon/kamera durumu aramanın kendi veri kanalından gider (sunucuya yazılmaz). */
const AR_HOP='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5z"/><path d="M15.5 9a4.2 4.2 0 0 1 0 6M18 6.5a7.8 7.8 0 0 1 0 11"/></svg>';
const AR_CIZIK='<i class="c-cizik" aria-hidden="true"></i>';
const arRozet=(ic,ad)=>`<i class="c-rz" role="img" aria-label="${esc(ad)}">${ic}${AR_CIZIK}</i>`;
// perde açıksa gerçek fotoğraf, kapalıysa avatar (Berk, 28 Aralık 01:47). ben=true: karşı tarafın gördüğü hâliyle kendi yüzüm
function arYuz(boy,ben,rozet=""){
  const k=CALL,acik=!!k.peer&&typeof perdeState==="function"&&perdeState(k.peer)==="acik",f=!acik?null:ben?(state.me.real||{}).av:(U[k.peer]||{}).realAv,kim=ben?"me":k.peer;
  let ic;if(f)ic=`<img src="${esc(presetURI(f))}" alt="">`;else{const u=ben?state.me:U[k.peer]?{...U[k.peer],realAv:null}:null;ic=u&&u.s?arAvatar(kim,u,boy):""}
  return `<span class="c-yz" style="width:${boy}px;height:${boy}px"><span class="c-yuz${f?" gercek":" avatar"}">${ic}</span>${rozet}</span>`;
}
function arAvatar(kim,u,boy){const e=U[kim],g=e&&e.realAv;try{if(g)e.realAv=null;return av(kim,boy,true)}finally{if(g)e.realAv=g}}
// perdesi açık kişinin gerçek fotoğrafı henüz inmediyse indir
function arYuzHazirla(){
  const k=CALL,p=k.peer;if(!p||typeof perdeState!=="function"||perdeState(p)!=="acik"||!KDB.perdeFoto)return;
  const ciz=()=>{if(CALL.peer===p&&$("#callscr.open"))callDraw()};
  if(!(U[p]||{}).realAv)Promise.resolve(KDB.perdeFoto(p)).then(d=>{if(d&&d.av){setReal(p,d);ciz()}}).catch(()=>{});
  if(!(state.me.real||{}).av)Promise.resolve(KDB.perdeFoto(R.uid)).then(d=>{if(d&&d.av){state.me.real={av:d.av,banner:d.banner||null};ciz()}}).catch(()=>{});
}
function callDraw(){
  const el=callScr(),k=CALL,u=U[k.peer]||{n:"Kullanıcı",c:"#888"},vid=k.type==="video";
  const st=k.phase==="mesgul"?"Şu an başka bir aramada":k.phase==="live"?fmt(k.sec||0):k.phase==="incoming"?(vid?"Seni görüntülü arıyor":"Seni sesli arıyor"):k.phase==="connecting"?"Bağlanıyor…":(vid?"Görüntülü aranıyor…":"Aranıyor…");
  const on=k.phase==="live"||k.phase==="connecting",uz=k.uzak||{};
  el.style.background=vid&&on?"#0E0B12":`linear-gradient(180deg,#2A2233,#14101A)`;
  // video/ses öğeleri sadece gerçekten değişince kurulur; butonlara basınca dokunulmaz (siyah ekran ve ses kesilmesi olmasın)
  const yerel=k.local||k.onKam;// onKam: görüntülü çalarken kendi ön kameram
  const imza=[vid,on,!!yerel].join();
  let md=el.querySelector(".c-media");
  if(!md||md.dataset.imza!==imza){
    if(!md){md=document.createElement("div");md.className="c-media"}
    md.dataset.imza=imza;
    md.innerHTML=vid?`${on?`<div class="c-kut c-uzak"><video id="cRemote" class="c-remote" autoplay playsinline></video><div class="c-pp"></div><div class="c-mk"></div></div>`:""}${yerel?`<div class="c-kut c-ben"><video id="cLocal" class="c-local" autoplay playsinline muted></video><div class="c-pp"></div><div class="c-mk"></div></div>`:""}`:`<audio id="cRemoteA" autoplay playsinline></audio>`;
    arKutular(md);
  }
  // büyük ekranda kim var: bağlanana kadar kendi kameram, sonra karşı taraf; küçük kutuya dokununca yer değişir
  md.classList.toggle("ben-buyuk",vid&&!!yerel&&(!on||!!k.degis));
  md.querySelectorAll(".c-kut").forEach(x=>{const ben=x.classList.contains("c-ben"),kap=ben?!!k.camOff:!!uz.kam,buyuk=ben===md.classList.contains("ben-buyuk");
    x.classList.toggle("kapali",kap);x.classList.toggle("buyuk",buyuk);
    if(buyuk){x.style.left=x.style.top=x.style.right=""}
    const pp=x.querySelector(".c-pp"),ad=ben?"Sen":u.n,h=kap?arYuz(buyuk?168:62,ben,arRozet(IC.video,ad+": kamera kapalı")):"";if(pp.dataset.h!==h){pp.dataset.h=h;pp.innerHTML=h}
    const mk=x.querySelector(".c-mk"),s=(ben?k.mute:uz.mik)?arRozet(IC.mic,ad+": mikrofon kapalı"):"";if(mk.innerHTML!==s)mk.innerHTML=s});
  const loc=$("#cLocal");if(loc)loc.classList.toggle("arka",k.facing==="environment");
  let ui=el.querySelector(".c-ui");if(!ui){ui=document.createElement("div");ui.className="c-ui"}
  if(md.parentNode!==el)el.prepend(md);if(ui.parentNode!==el)el.appendChild(ui);
  const b=(id,ad,yazi,ic,ek="")=>`<span class="cb-k"><button class="cb${ek.includes("end")?" end":ek.includes("ok")?" ok":""}" id="${id}" aria-label="${ad}"${/aria/.test(ek)?" "+ek:""}>${ic}</button><small>${yazi}</small></span>`;
  const mikRoz=!vid&&on&&uz.mik?arRozet(IC.mic,u.n+": mikrofon kapalı"):"";
  ui.innerHTML=`
    <div class="c-top">${vid&&k.phase!=="incoming"?"":`<div class="c-halka${on?"":" calar"}">${arYuz(k.phase==="incoming"&&k.onKam?88:148,false,mikRoz)}</div>`}<h2>${esc(u.n)}</h2><div class="st">${st}</div>${k.phase==="incoming"&&k.onKam?`<div class="c-not">Cevaplayana kadar karşı taraf seni görmez</div>`:""}</div>
    <div class="c-alt">${k.phase==="incoming"?`<div class="cbtns gelen">${b("cDec","Reddet","Reddet",IC.end,"end")}${b("cAcc","Cevapla","Cevapla",vid?IC.video:IC.phone,"ok")}</div>`:
    `<div class="cbtns">${k.yol?b("cHop","Hoparlör","Hoparlör",AR_HOP,`aria-pressed="${k.yol==="hoparlor"}"`):""}${vid?b("cCam","Kamerayı kapat",k.camOff?"Kamera kapalı":"Kamera",IC.video+(k.camOff?AR_CIZIK:""),`aria-pressed="${!!k.camOff}"`)+b("cFlip","Kamerayı çevir","Çevir",IC.cam):""}${b("cMute","Sessize al",k.mute?"Ses kapalı":"Sessiz",IC.mic+(k.mute?AR_CIZIK:""),`aria-pressed="${!!k.mute}"`)}${b("cEnd","Aramayı bitir","Bitir",IC.end,"end")}</div>`}</div>`;
  // kişiye özel sahne: sadece kişi değişince yeniden çizilir, canlandırma baştan başlamasın
  let sh=el.querySelector(".c-sahne");if(!sh){sh=document.createElement("div");sh.className="c-sahne";sh.setAttribute("aria-hidden","true")}if(sh.parentNode!==el)el.prepend(sh);
  if(sh.dataset.u!==String(k.peer)){let s={k:"",html:""};try{s=arSahne(k.peer)}catch(e){}sh.dataset.u=k.peer;sh.dataset.k=s.k;sh.innerHTML=s.html}
  el.classList.toggle("caliyor",!on);el.classList.toggle("kendim",k.phase==="incoming"&&!!k.onKam);el.classList.toggle("goruntulu",vid&&k.phase!=="incoming");el.classList.add("open");
  const lv=$("#cLocal");if(lv&&yerel&&lv.srcObject!==yerel){lv.srcObject=yerel;lv.play().catch(()=>{})}
  const rv=$("#cRemote")||$("#cRemoteA");if(rv&&k.remote){if(rv.srcObject!==k.remote)rv.srcObject=k.remote;rv.muted=false;rv.volume=1;arCikis(rv);rv.play().catch(()=>{})}
  const q=id=>el.querySelector(id);
  if(q("#cAcc"))q("#cAcc").onclick=acceptCall;
  if(q("#cDec"))q("#cDec").onclick=()=>{KDB.callUpdate(k.id,{status:"decline"}).catch(()=>{});callCleanup()};
  if(q("#cEnd"))q("#cEnd").onclick=()=>hangUp();
  if(q("#cMute"))q("#cMute").onclick=()=>{k.mute=!k.mute;k.local&&k.local.getAudioTracks().forEach(t=>t.enabled=!k.mute);durumYolla();callDraw();sesCal()};
  if(q("#cCam"))q("#cCam").onclick=()=>{k.camOff=!k.camOff;k.local&&k.local.getVideoTracks().forEach(t=>t.enabled=!k.camOff);durumYolla();callDraw();sesCal()};
  if(q("#cHop"))q("#cHop").onclick=()=>sesYolu(k.yol==="hoparlor"?"kulak":"hoparlor");
  // iPhone sesi ancak bir dokunuşla çalmaya izin verebiliyor: arama ekranına her dokunuşta karşı tarafın sesini yeniden başlat
  if(!el.dataset.dokun){el.dataset.dokun=1;el.addEventListener("pointerdown",sesCal,{passive:true});
    // görüntülüde butonlar 5 saniye sonra gizlenir, ekrana dokununca gelir
    el.addEventListener("click",e=>{if(CALL.type!=="video"||e.target.closest(".cb"))return arGizle();if(e.target.closest(".c-kut:not(.buyuk)")||Date.now()-(CALL.degisT||0)<500)return;el.classList.contains("sade")?arGizle():arSade()});
    // telefon kulaktayken yanak ekrana değerse (geniş temas) buton basılmış sayılmaz
    let yanak=0;el.addEventListener("pointerdown",e=>{if(CALL.yol==="kulak"&&e.pointerType==="touch"&&Math.max(e.width||0,e.height||0)>90)yanak=Date.now()},{capture:true,passive:true});
    el.addEventListener("click",e=>{if(Date.now()-yanak<700&&CALL.yol==="kulak"){e.stopPropagation();e.preventDefault()}},true)}
  if(q("#cFlip"))q("#cFlip").onclick=flipCam;
}
function arSade(){const el=$("#callscr");if(el&&CALL.type==="video"&&CALL.phase==="live"&&!(CALL.uzak||{}).kam)el.classList.add("sade")}
function arGizle(){const el=$("#callscr");if(!el)return;el.classList.remove("sade");clearTimeout(CALL.sadeT);if(CALL.type==="video"&&CALL.phase==="live")CALL.sadeT=setTimeout(arSade,5000)}
// küçük kutu: sürüklenince en yakın kenara oturur, dokununca büyükle yer değiştirir; görüntünün yönü ekranınkiyle aynıysa ekran dolar, değilse tamamı görünür
function arOran(v){if(v.videoWidth&&v.videoHeight)v.classList.toggle("sigdir",(v.videoWidth>v.videoHeight)!==(innerWidth>innerHeight))}
addEventListener("resize",()=>document.querySelectorAll("#callscr .c-kut").forEach(x=>{x.style.left=x.style.top=x.style.right="";arOran(x.querySelector("video"))}));
function arKutular(md){
  md.querySelectorAll("video").forEach(v=>{v.addEventListener("loadedmetadata",()=>arOran(v));v.addEventListener("resize",()=>arOran(v))});
  md.querySelectorAll(".c-kut").forEach(x=>{let s=null;
    x.addEventListener("pointerdown",e=>{if(x.classList.contains("buyuk"))return;const r=x.getBoundingClientRect();s={x:e.clientX,y:e.clientY,l:r.left,t:r.top,w:r.width,h:r.height,o:0};try{x.setPointerCapture(e.pointerId)}catch(_){}});
    x.addEventListener("pointermove",e=>{if(!s)return;const dx=e.clientX-s.x,dy=e.clientY-s.y;if(!s.o&&Math.hypot(dx,dy)<8)return;s.o=1;x.style.right="auto";x.style.left=Math.max(8,Math.min(innerWidth-s.w-8,s.l+dx))+"px";x.style.top=Math.max(8,Math.min(innerHeight-s.h-8,s.t+dy))+"px"});
    const bit=e=>{if(!s)return;const o=s.o,g=s.w;s=null;if(o){const r=x.getBoundingClientRect();x.style.left=(r.left+g/2<innerWidth/2?16:innerWidth-g-16)+"px"}else if(e.type==="pointerup"&&(CALL.phase==="live"||CALL.phase==="connecting")){md.querySelectorAll(".c-kut").forEach(q=>q.style.left=q.style.top=q.style.right="");CALL.degis=!CALL.degis;CALL.degisT=Date.now();callDraw()}else CALL.degisT=Date.now()};
    x.addEventListener("pointerup",bit);x.addEventListener("pointercancel",bit)});
}
// mikrofon ve kamera durumu karşı tarafa: aramanın veri kanalı. Eski sürümdeki karşı tarafta kanal açılmaz, arama eskisi gibi sürer
function durumYolla(){const k=CALL;try{if(k.dk&&k.dk.readyState==="open")k.dk.send(JSON.stringify({mik:k.mute?1:0,kam:k.type==="video"&&k.camOff?1:0}))}catch(e){}}
function durumKanali(pc){
  try{const d=pc.createDataChannel("durum",{negotiated:true,id:0});CALL.dk=d;d.onopen=durumYolla;
    d.onmessage=e=>{if(CALL.dk!==d)return;try{const x=JSON.parse(String(e.data).slice(0,200));CALL.uzak={mik:x.mik?1:0,kam:x.kam?1:0};if(CALL.uzak.kam)arGizle();callDraw()}catch(_){}}}catch(e){}
}
/* --- Ses nereden çıkacak: kulak ya da hoparlör ---
   Android (site ve uygulama): tarayıcı "Headset earpiece" ve "Speakerphone" diye iki mikrofon listeler, ses seçilen mikrofonun tarafından çıkar.
   iPhone: ses öğesinin çıkışı seçilir (setSinkId), destekleyen iOS'ta. Bilgisayarda ve desteklemeyen telefonda buton çıkmaz, ses eskisi gibi çalar.
   Kulaklık (kablolu ya da Bluetooth) takılıysa sese karışılmaz. */
const AR_SES={echoCancellation:true,noiseSuppression:true};
async function sesYollari(){
  try{const l=await navigator.mediaDevices.enumerateDevices(),g=l.filter(d=>d.kind==="audioinput"),c=l.filter(d=>d.kind==="audiooutput");
    const kul=/wired|usb|bluetooth|airpods|headphone|kulakl/i,kulak=g.find(d=>/^headset earpiece$/i.test(d.label)),hop=g.find(d=>/^speakerphone$/i.test(d.label));
    if(kulak&&hop)return g.some(d=>kul.test(d.label))?null:{tur:"android",kulak:kulak.deviceId,hoparlor:hop.deviceId};
    if(isIOS()&&!/iPad/.test(navigator.userAgent)&&!(navigator.platform==="MacIntel")&&HTMLMediaElement.prototype.setSinkId&&!g.concat(c).some(d=>kul.test(d.label))){
      const a=c.find(d=>/receiver|earpiece|ahize|alıcı|iphone/i.test(d.label)&&!/speaker|hoparl/i.test(d.label));if(a)return{tur:"ios",kulak:a.deviceId,hoparlor:""}}
  }catch(e){}
  return null;
}
function arCikis(rv){const k=CALL;if(!k.yollar||k.yollar.tur!=="ios"||!rv||!rv.setSinkId)return;const id=k.yollar[k.yol]||"";if((rv.sinkId||"")===id)return;
  Promise.resolve(rv.setSinkId(id)).catch(()=>{if(CALL===k&&k.yol==="kulak"){k.yol=null;k.yollar=null;callDraw()}})}
// Android'de yeni mikrofon önce açılır, sonra eskisi bırakılır: telefon vermezse arama eski mikrofonla sürer
async function sesYolu(yer,ilk){
  const k=CALL,y=k.yollar,gen=k.gen,akis=k.local;if(!y||!akis||k.yolIs)return;k.yolIs=1;
  try{
    if(y.tur==="android"){
      const s=await navigator.mediaDevices.getUserMedia({audio:{...AR_SES,deviceId:{exact:y[yer]}}}),yeni=s.getAudioTracks()[0];
      if(k.local!==akis||k.gen!==gen){yeni.stop();return}
      yeni.enabled=!k.mute;const snd=k.pc&&k.pc.getSenders().find(x=>x.track&&x.track.kind==="audio");
      if(snd)try{await snd.replaceTrack(yeni)}catch(e){yeni.stop();throw e}
      if(k.local!==akis){yeni.stop();return}
      akis.getAudioTracks().forEach(t=>{t.stop();akis.removeTrack(t)});akis.addTrack(yeni);
    }
    k.yol=yer;
  }catch(e){if(!ilk)toast("Ses yolu değiştirilemedi")}
  finally{k.yolIs=0}
  if(!ilk&&k.local===akis)callDraw();
}
async function sesYoluKur(type){
  const k=CALL,akis=k.local,y=await sesYollari();if(!y||k.local!==akis||!akis)return;
  k.yollar=y;k.yol="hoparlor";
  if(type!=="video")await Promise.race([sesYolu("kulak",1),new Promise(r=>setTimeout(r,4000))]);// telefon oyalanırsa arama beklemesin
  if(k.local===akis&&$("#callscr.open"))callDraw();
}
function sesCal(){const rv=$("#cRemote")||$("#cRemoteA");if(rv&&rv.srcObject){rv.muted=false;rv.play().catch(()=>{})}}
// yüksek çözünürlük istenir ki ekranı doldurunca görüntü bulanık olmasın
const AR_KAM=yon=>({facingMode:yon,width:{ideal:1280},height:{ideal:720}});
async function flipCam(){
  const k=CALL;if(!k.pc||!k.local||k.cevIs)return;const eski=k.facing;k.cevIs=1;k.facing=k.facing==="environment"?"user":"environment";
  try{const s=await navigator.mediaDevices.getUserMedia({video:AR_KAM(k.facing)});const nt=s.getVideoTracks()[0];nt.enabled=!k.camOff;
    const snd=k.pc.getSenders().find(x=>x.track&&x.track.kind==="video");if(snd)await snd.replaceTrack(nt);
    k.local.getVideoTracks().forEach(t=>{t.stop();k.local.removeTrack(t)});k.local.addTrack(nt);callDraw()}catch(e){k.facing=eski;toast("Kamera çevrilemedi")}finally{k.cevIs=0}
}
/* Zil sesi (28 Aralık 2026'da yeniden yazıldı). Eskiden her aramada yeni bir ses motoru açılıyordu; iPhone parmak dokunuşu dışında açılan
   motoru susturduğu için gelen aramada zil hiç duyulmuyordu. Sıra: 1) ilk dokunuşta açılmış mesaj sesi motoru, 2) ses dosyası,
   3) yeni motor. Hiçbiri çalmazsa zil sürerken ekrana ilk dokunuşta başlar. iPhone'da telefonun sessiz anahtarına uyar (WhatsApp gibi). */
// Android uygulamasının yeni sürümü (KulisArama.java) arkadayken kendi zil sesiyle çalar: ikisi birden çalmasın. Uygulama öne gelince zili site sürdürür
const arTelefonCaliyor=()=>{try{return !!AR_IOS.calan||document.hidden&&!!window.KulisEkran&&typeof window.KulisEkran.arama==="function"&&window.KulisEkran.arama()>=1}catch(e){return false}};
document.addEventListener("visibilitychange",()=>{if(!document.hidden&&CALL.phase==="incoming"&&!CALL.zil&&!CALL.hazir)ringStart(false)});
function ringStart(out){
  ringStop();if(!out&&arTelefonCaliyor())return;const z=CALL.zil={bit:false,kapat:[],yol:""},ad=out?"giden":"gelen",aralik=out?4000:3200,ses=out?.7:1;
  const surer=()=>!z.bit&&CALL.zil===z;
  const motorla=c=>{
    if(!surer()||z.yol)return;z.yol=c===(typeof SES_CTX!=="undefined"?SES_CTX:null)?"motor":"yeni";let dosya=null;const calan=new Set();
    const bip=()=>{const o=c.createOscillator(),g=c.createGain(),t=c.currentTime,v=out?.08:.18;o.frequency.value=out?425:660;o.connect(g);g.connect(c.destination);
      g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.05);g.gain.setValueAtTime(v,t+(out?1:.4));g.gain.linearRampToValueAtTime(0,t+(out?1.05:.45));
      if(!out){g.gain.linearRampToValueAtTime(v,t+.6);g.gain.setValueAtTime(v,t+.95);g.gain.linearRampToValueAtTime(0,t+1)}o.start(t);o.stop(t+1.1);calan.add(o);o.onended=()=>calan.delete(o)};
    const cal=()=>{if(!surer())return;try{if(!dosya)return bip();const s=c.createBufferSource(),g=c.createGain();s.buffer=dosya;g.gain.value=ses;s.connect(g);g.connect(c.destination);s.start();calan.add(s);s.onended=()=>calan.delete(s)}catch(e){}};
    let iv=0;z.kapat.push(()=>{clearInterval(iv);calan.forEach(s=>{try{s.stop()}catch(e){}})});
    const basla=()=>{if(surer()){cal();iv=setInterval(cal,aralik)}};
    // zil dosyası genelde telefonda hazır; 1,2 saniyede gelmezse bip ile başlanır
    if(typeof sesBuffer==="function")Promise.race([sesBuffer(c,ad).then(b=>{dosya=b}),new Promise(r=>setTimeout(r,1200))]).catch(()=>{}).then(basla);else basla();
  };
  const uyandir=c=>!c?Promise.resolve(false):c.state==="running"?Promise.resolve(true):Promise.race([Promise.resolve(c.resume()).then(()=>c.state==="running"),new Promise(r=>setTimeout(()=>r(c.state==="running"),350))]).catch(()=>false);
  const dosyayla=()=>new Promise(ok=>{const u=typeof SES_DOSYA!=="undefined"&&SES_DOSYA[ad];if(!u)return ok(false);
    const a=new Audio(u);a.loop=true;a.volume=ses;a.setAttribute("playsinline","");z.kapat.push(()=>{try{a.pause();a.removeAttribute("src");a.load()}catch(e){}});
    Promise.race([Promise.resolve(a.play()).then(()=>true),new Promise(r=>setTimeout(()=>r(!a.paused&&a.currentTime>0),1500))]).then(v=>{if(v&&surer())z.yol="dosya";else{try{a.pause()}catch(e){}}ok(v)}).catch(()=>ok(false))});
  const yeniyle=async()=>{const C=window.AudioContext||window.webkitAudioContext;if(!C)return false;const c=new C();z.kapat.push(()=>c.close().catch(()=>{}));if(!await uyandir(c))return false;motorla(c);return true};
  const dene=async()=>{
    if(!surer()||z.yol)return;
    // ararken mikrofon açık, mesaj sesi motoru bilerek durdurulmuş oluyor (sesOturumuArama): o zaman yeni motor
    const m=!out&&typeof SES_CTX!=="undefined"?SES_CTX:null;
    if(await uyandir(m)){motorla(m);return}
    if(!surer())return;
    if(out?await yeniyle():await dosyayla())return;
    if(!surer())return;
    if(out)await dosyayla();else await yeniyle();
  };
  dene().catch(()=>{});
  const dokun=()=>{if(!z.yol)dene().catch(()=>{})};addEventListener("pointerdown",dokun,{capture:true,passive:true});z.kapat.push(()=>removeEventListener("pointerdown",dokun,true));
  if(!out&&navigator.vibrate)try{const t=()=>navigator.vibrate([400,300,400,300,400]);t();const iv=setInterval(t,3200);z.kapat.push(()=>{clearInterval(iv);navigator.vibrate(0)})}catch(e){}
}
function ringStop(){const z=CALL.zil;if(!z)return;CALL.zil=null;z.bit=true;z.kapat.forEach(f=>{try{f()}catch(e){}})}
// iPhone başka uygulamadan dönünce ses motorunu uyutuyor: ekrana ilk dokunuşta uyansın ki sonraki arama çalsın
addEventListener("pointerdown",()=>{try{if(typeof SES_CTX!=="undefined"&&SES_CTX&&SES_CTX.state!=="running"&&SES_CTX.state!=="closed"&&!CALL.id&&!CALL.busy)SES_CTX.resume().catch(()=>{})}catch(e){}},{capture:true,passive:true});
// aktarma kotası dolmasın: görüntü saniyede en çok 1,2 Mbit
function arHiz(pc){try{pc.getSenders().forEach(s=>{if(!s.track||s.track.kind!=="video")return;const p=s.getParameters();if(p.encodings&&p.encodings.length){p.encodings[0].maxBitrate=1200000;Promise.resolve(s.setParameters(p)).catch(()=>{})}})}catch(e){}}
function newPC(side){
  arIos("konusuyor",{v:true});// süren konuşmayı ikinci aramanın zili bölmesin
  const k=CALL,pc=new RTCPeerConnection(ICE);k.pc=pc;k.remote=new MediaStream();k.pend=[];
  pc.ontrack=e=>{setTimeout(sesCal,0);e.streams[0]?e.streams[0].getTracks().forEach(t=>{if(!k.remote.getTracks().includes(t))k.remote.addTrack(t)}):k.remote.addTrack(e.track);const rv=$("#cRemote")||$("#cRemoteA");if(rv&&rv.srcObject!==k.remote)rv.srcObject=k.remote};
  pc.onicecandidate=e=>{if(!e.candidate)return;if(k.pc&&k.pc!==pc)return;const c=e.candidate.toJSON();if(k.id)KDB.addCand(k.id,side,c);else k.pend.push(c)};
  pc.onconnectionstatechange=()=>{const s=pc.connectionState;
    if(s==="connected"&&k.phase!=="live"){k.phase="live";k.sec=0;ringStop();clearTimeout(k.ringT);callDraw();arGizle();arHiz(pc);k.iv=setInterval(()=>{k.sec++;const st=$("#callscr .st");if(st)st.textContent=fmt(k.sec)},1000)}
    if(s==="failed"){toast("Bağlantı kurulamadı. İnternet bağlantını kontrol edip tekrar dene.");hangUp()}
    if(s==="disconnected"){clearTimeout(k.dcT);k.dcT=setTimeout(()=>{if(pc.connectionState==="disconnected"){toast("Bağlantı koptu");hangUp()}},8000)}};
  k.local.getTracks().forEach(t=>pc.addTrack(t,k.local));durumKanali(pc);
  return pc;
}
// iPhone: mesaj sesi ses oturumunu "ambient" yapıyor; bu modda iOS mikrofonu açmıyor (InvalidStateError).
// Aramadan önce oturumu "kayıt + çalma" moduna al, mesaj sesi motorunu dondur; arama bitince geri bırak.
async function sesOturumuArama(on){
  try{if(navigator.audioSession)navigator.audioSession.type=on?"auto":"ambient"}catch(e){}
  try{if(typeof SES_CTX!=="undefined"&&SES_CTX){if(on&&SES_CTX.state==="running")await SES_CTX.suspend();else if(!on&&SES_CTX.state==="suspended")SES_CTX.resume().catch(()=>{})}}catch(e){}
}
/* Görüntülü arama çalarken arkada kendi ön kameram (29 Aralık 2026, Berk: FaceTime gibi). Görüntü telefondan çıkmaz, karşı taraf ancak cevaplayınca görür.
   Kamera izni önceden verilmemişse hiç açılmaz: telefon çalarken izin sorusu çıkmaz. Kamera meşgulse ya da açılmazsa ekran eskisi gibi avatarla kalır. */
const KAM_IZIN="kulis_kam_izin";
async function kamIzinliMi(){
  try{const p=await navigator.permissions.query({name:"camera"});if(p.state==="granted")return true;if(p.state==="denied")return false}catch(e){}
  // iPhone uygulaması izni "sorulacak" diye bildiriyor; izin telefonda kalıcı, daha önce açıldıysa sormadan açılır. Safari her sayfada yeniden sorar, orada açılmaz
  try{return !!window.Capacitor&&window.Capacitor.getPlatform()==="ios"&&localStorage.getItem(KAM_IZIN)==="1"}catch(e){return false}
}
async function onKamAc(){
  const k=CALL,id=k.id,gecerli=()=>CALL.id===id&&CALL.phase==="incoming"&&!CALL.kabul&&!CALL.local&&!document.hidden;
  try{if(document.hidden||!navigator.mediaDevices||!await kamIzinliMi()||!gecerli())return;
    const s=await navigator.mediaDevices.getUserMedia({video:AR_KAM("user")});
    if(!gecerli()||CALL.onKam){s.getTracks().forEach(t=>t.stop());return}
    k.onKam=s;callDraw()}catch(e){}
}
function onKamBirak(){const s=CALL.onKam;if(s){delete CALL.onKam;s.getTracks().forEach(t=>t.stop())}}
document.addEventListener("visibilitychange",()=>{if(CALL.phase!=="incoming"||CALL.type!=="video"||CALL.kabul)return;if(document.hidden){if(CALL.onKam){onKamBirak();callDraw()}}else if(!CALL.onKam)onKamAc()});
async function getMedia(type){
  ringStop();if(AR_IOS.calan&&CALL.id){await arIos("bitir",{id:CALL.id});await new Promise(r=>setTimeout(r,500))}await sesOturumuArama(true);
  // arama başlayınca Kulis FM susar, yoksa radyo karşı tarafa gider ve sesi boğar
  try{if(FM.caliyor||FM.yukleniyor)fmDurdur()}catch(e){}
  // çalarken açılan kamera kapanıp yeniden açılmasın: sadece mikrofon istenir, görüntü kesilmeden sürer
  const kam=type==="video"&&CALL.onKam&&CALL.onKam.getVideoTracks()[0];
  if(kam&&kam.readyState==="live"&&!kam.muted){const a=await navigator.mediaDevices.getUserMedia({audio:AR_SES});if(kam.readyState==="live"){delete CALL.onKam;return new MediaStream([...a.getAudioTracks(),kam])}a.getTracks().forEach(t=>t.stop())}
  onKamBirak();
  try{const s=await navigator.mediaDevices.getUserMedia({audio:AR_SES,video:type==="video"?AR_KAM("user"):false});if(type==="video")try{localStorage.setItem(KAM_IZIN,"1")}catch(e){}return s}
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
  // tam ararken onun araması düştüyse cevapla (o görüntülü, ben sesli arıyorsam kamera sormadan açılmasın diye ekrandaki soru kalır)
  if(CALL.phase==="incoming"&&CALL.peer===c.u&&(CALL.type===type||CALL.type==="voice")){acceptCall();return}
  // ekranda açık bir arama yoksa takılı kalmış eski durumu temizle ("zaten aramadasın" hatası)
  if((CALL.id||CALL.busy)&&(!$("#callscr.open")||(CALL.t0&&Date.now()-CALL.t0>RING_MS+30000)))callCleanup();
  if(CALL.id||CALL.busy){toast("Zaten bir aramadasın");return}
  if(!hasFeat(type)){premiumGate(type==="video"?"Görüntülü arama":"Sesli arama",type==="video"?"Görüntülü arama Kulis Tam paketinde var.":"Sesli arama Sohbet + Ses ve Kulis Tam paketlerinde var.",()=>{});return}
  if(c.status!=="open"){toast("Önce isteğin kabul edilmeli");return}
  if(!window.RTCPeerConnection||!navigator.mediaDevices){toast("Bu tarayıcı aramayı desteklemiyor");return}
  CALL.busy=true;CALL.hedef=c.u;CALL.t0=Date.now();const gen=CALL.gen=Math.random();
  const iptal=()=>CALL.gen!==gen; // arama bu sırada kapatıldıysa (bitir'e basıldı) devam etme
  const st=await KDB.getSettings(c.u);if(iptal())return;
  if(st[type==="video"?"callVideo":"callVoice"]===false){CALL.busy=false;toast(`${(U[c.u]||{}).n||"Bu kişi"} ${type==="video"?"görüntülü":"sesli"} aramaları kapatmış`);return}
  try{CALL.local=await getMedia(type)}catch(e){CALL.busy=false;medyaHata(e,type,()=>startCallRemote(kind,c));return}
  if(iptal()){CALL.local&&CALL.local.getTracks().forEach(t=>t.stop());return}
  Object.assign(CALL,{gen,t0:CALL.t0,peer:c.u,type,role:"out",phase:"ring",chat:c,mute:false,camOff:false,facing:"user"});
  callDraw();arYuzHazirla();ringStart(true);
  try{
    await sesYoluKur(type);if(iptal())return;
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
      if(d.status==="decline"&&d.answer&&d.answer.mesgul){const id=CALL.id;clearTimeout(CALL.ringT);ringStop();CALL.phase="mesgul";callDraw();setTimeout(()=>{if(CALL.id===id&&CALL.phase==="mesgul")callCleanup("mesgul")},3000);return}
      if(d.status==="decline"&&CALL.phase!=="mesgul"){toast(`${(U[CALL.peer]||{}).n||"Karşı taraf"} şu an cevap veremiyor`);callCleanup("red")}
      if(d.status==="end"){callCleanup()}
    });
    CALL.ringT=setTimeout(()=>{if(CALL.id&&CALL.phase==="ring"){KDB.callUpdate(CALL.id,{status:"miss"}).catch(()=>{});
      KDB.notify(CALL.peer,"call",`seni ${type==="video"?"görüntülü":"sesli"} aradı`,{chat:R.uid});toast("Cevap vermedi");callCleanup("cevapsiz")}},RING_MS);
  }catch(e){toast(e&&e.code==="permission-denied"?"Bu kişiyi şu an arayamazsın":"Arama başlatılamadı");callCleanup()}
}
/* Aramadayken gelen arama (28 Aralık 2026). Eskiden yutuluyordu: arayan 40 saniye çaldırıyor, aranan hiçbir şey görmüyordu.
   - Başka biri arıyorsa: süren arama bozulmaz, arayana "başka bir aramada" gider (status decline + answer.mesgul; eski sürüm bunu normal ret sanıp düzgün kapanır),
     aranana "seni aradı" bildirimini sunucu bir kez yazar (functions etkArama).
   - İkimiz aynı anda birbirimizi aradıysak: iki telefon da aynı aramayı seçer (arCiftSec), seçilmeyen kapanır, kendiliğinden bağlanır.
   - Aynı kişi açık görünen aramanın üstüne arıyorsa onun tarafında hat kopmuştur: eskisi kapanır, yenisi çalar. */
const AR_BAKILDI=new Set();
const arCiftSec=(a,b)=>a.type!==b.type?(a.type==="voice"?a:b):a.id<b.id?a:b;// türler farklıysa sesli kazanır: kimsenin kamerası sormadan açılmaz
const arCaliyor=id=>Promise.resolve(KDB.getCall(id)).then(x=>!!x&&x.status==="ring").catch(()=>false);
function gelenAramalar(list){
  const s=[...list].sort((a,b)=>b.ts-a.ts),taze=s.filter(d=>Date.now()-(d.ts||Date.now())<=RING_MS+15000);
  if(taze.length)taze.forEach(d=>showIncoming(d));else if(s[0])showIncoming(s[0]);
}
async function aramaCakisti(d){
  const k=CALL,kim=k.peer||k.hedef,gen=k.gen;AR_BAKILDI.add(d.id);
  if(kim!==d.from){KDB.callUpdate(d.id,{status:"decline",answer:{mesgul:true}}).catch(()=>{});return}
  const ayni=()=>CALL.gen===gen,yine=async()=>{if(await arCaliyor(d.id)){AR_BAKILDI.delete(d.id);showIncoming(d)}};
  if(k.role==="out"&&k.phase==="ring"||!k.phase){
    while(ayni()&&!CALL.id)await new Promise(r=>setTimeout(r,100));
    if(!ayni())return yine();// vazgeçtim, onunki hâlâ çalıyorsa göster
    if(CALL.phase!=="ring")return;
    if(arCiftSec({id:CALL.id,type:CALL.type},d).id===CALL.id){
      // öbür telefon benimkine geçer. Eski sürümdeyse geçemez: 6 saniye sonra onunki hâlâ çalıyorsa ben onunkine geçerim
      if(CALL.type===d.type)setTimeout(async()=>{if(ayni()&&CALL.phase==="ring"&&await arCaliyor(d.id)&&ayni()&&CALL.phase==="ring")aramayaGec(d)},6000);
      return}
    if(await arCaliyor(d.id)&&ayni()&&CALL.phase==="ring")aramayaGec(d);
    return}
  if(!await arCaliyor(d.id))return;
  if(ayni()&&CALL.id){KDB.callUpdate(CALL.id,{status:"end"}).catch(()=>{});callCleanup("yeniden")}
  AR_BAKILDI.delete(d.id);showIncoming(d);
}
// kendi aramamı bırakıp onunkini kabul et; mikrofon ve kamera zaten açık, yeniden sorulmaz
async function aramayaGec(d){
  const k=CALL,eski=k.id;ringStop();clearTimeout(k.ringT);KDB.stopCall&&KDB.stopCall();
  const pc=k.pc;k.pc=null;k.dk=null;try{pc&&pc.close()}catch(e){}
  Object.assign(k,{id:d.id,role:"in",phase:"incoming",offer:d.offer,hazir:1,pend:[]});
  KDB.callUpdate(eski,{status:"end"}).catch(()=>{});
  if(d.type!=="video"&&k.type==="video"){k.local.getVideoTracks().forEach(t=>{t.stop();k.local.removeTrack(t)});k.type=d.type;k.camOff=false;if(k.yollar)await sesYolu("kulak",1)}
  if(CALL.id!==d.id)return;
  gelenDinle(d);return acceptCall();
}
function gelenDinle(d){KDB.listenCall(d.id,x=>{if(CALL.id!==d.id)return;if(!x||["end","miss","decline"].includes(x.status)){if(CALL.phase!=="live")callCleanup()}else if(x.status==="end")callCleanup()})}
// hemen: bildirimdeki "Cevapla"ya basıldı
function showIncoming(d,hemen){
  if(CALL.id===d.id){if(hemen&&CALL.phase==="incoming")acceptCall();return}
  if(AR_BAKILDI.has(d.id))return;
  if(Date.now()-(d.ts||Date.now())>RING_MS+15000){if(!CALL.id&&!CALL.busy)try{reportError("gelen arama düştü: eski ("+Math.round((Date.now()-d.ts)/1000)+" sn)","arama")}catch(e){}return}
  if(state.hidden&&state.hidden.has("u:"+d.from))return;
  // ekranda arama yokken takılı kalmış eski durum "meşgul" sayılmasın
  if((CALL.id||CALL.busy)&&!$("#callscr.open")&&CALL.t0&&Date.now()-CALL.t0>RING_MS+30000)callCleanup();
  if(CALL.id||CALL.busy){aramaCakisti(d);return}
  Object.assign(CALL,{id:d.id,gen:Math.random(),peer:d.from,type:d.type,role:"in",phase:"incoming",offer:d.offer,mute:false,camOff:false,facing:"user"});
  if(!U[d.from]&&R.usersRaw){const x=R.usersRaw.find(z=>z.id===d.from);if(x)putUser(x.id,x)}
  callDraw();arYuzHazirla();ringStart(false);
  gelenDinle(d);
  CALL.ringT=setTimeout(()=>{if(CALL.phase==="incoming")callCleanup()},RING_MS+3000);
  if(hemen)acceptCall();else if(d.type==="video")onKamAc();
}
async function acceptCall(){
  const k=CALL;if(!k.id)return;ringStop();k.kabul=1;
  try{if(!k.hazir)k.local=await getMedia(k.type)}catch(e){
    const red=()=>{KDB.callUpdate(k.id,{status:"decline"}).catch(()=>{});callCleanup()};
    // izin sorusu kapatıldıysa aramayı hemen reddetme: çalmaya devam ederken "Tekrar dene" ile yeniden sorulur
    if(izinKapandi(e)&&k.id&&k.phase==="incoming"){k.kabul=0;const id=k.id,tk=()=>{if(CALL.id===id&&CALL.phase==="incoming")acceptCall();else toast("Arama sona erdi")};tk.vazgec=()=>{if(CALL.id===id&&CALL.phase==="incoming")red()};medyaHata(e,k.type,tk);return}
    medyaHata(e,k.type);red();return}
  if(!k.id){k.local&&k.local.getTracks().forEach(t=>t.stop());delete k.local;return}// izin sorulurken arama bitti
  k.phase="connecting";callDraw();if(!k.hazir){const id=k.id;await sesYoluKur(k.type);if(CALL.id!==id)return}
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
  const k=CALL;if(AR_IOS.p){arIos("konusuyor",{v:false});if(k.id)arIos("bitir",{id:k.id})}if(!k.id&&!k.busy&&!k.pc)return;
  const wasLive=k.phase==="live",sec=k.sec||0,out=k.role==="out",type=k.type,chat=k.chat;
  ringStop();clearTimeout(k.ringT);clearTimeout(k.dcT);clearTimeout(k.sadeT);clearInterval(k.iv);
  try{k.pc&&k.pc.close()}catch(e){}
  k.local&&k.local.getTracks().forEach(t=>t.stop());onKamBirak();
  KDB.stopCall&&KDB.stopCall();
  const el=$("#callscr");if(el){el.classList.remove("open","sade","goruntulu","kendim");el.innerHTML=""}
  // aramayı yapan taraf sohbete kısa bir kayıt düşer
  if(out&&chat&&(wasLive||why==="cevapsiz")){const tn=type==="video"?"Görüntülü arama":"Sesli arama";KDB.sendMsg(chat.id,wasLive?`📞 ${tn}, ${fmt(sec)}`:`📞 Cevapsız ${tn.toLocaleLowerCase("tr")}`).catch(()=>{})}
  if(wasLive)toast(`Arama bitti, ${fmt(sec)}`);
  for(const x in k)delete k[x];CALL.id=null;
}
addEventListener("pagehide",()=>{if(CALL.id)KDB.callUpdate(CALL.id,{status:CALL.phase==="incoming"?"decline":"end"}).catch(()=>{})});

// Uygulama/sekme öne gelince gelen arama dinleyicisini tazele (iPhone arka plandan dönünce bağlantı kopuk kalabiliyor)
document.addEventListener("visibilitychange",()=>{if(document.visibilityState==="visible"&&REMOTE&&window.KDB&&KDB.uid&&KDB.listenIncoming&&!CALL.id)KDB.listenIncoming(gelenAramalar)});
