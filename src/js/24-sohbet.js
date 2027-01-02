/* ============ SOHBET ============ */
let openIdx=-1;
const pcMi=()=>document.documentElement.classList.contains("pc");
// c.ofs: sohbet son 50 mesajla açılır, yüklenmemiş eski mesaj sayısı (ücretsiz sınır sohbetin başından sayılır)
function isLockedIdx(c,i){return !REMOTE&&!state.premium&&i+(c&&c.ofs||0)>=FREE_LIMIT}
// 30 mesaj doldu mu. Ekranda "kaç kaldı" hiç yazmaz. Satış başladığında ya da bir Premium bittiğinde sayaç yeniden başlar, buna sunucu karar verir:
// cevap gelene kadar sohbet açık sayılır. Karşı tarafta Premium varsa sunucu c.pu yazar, sohbet iki tarafa da sınırsız olur.
function sohbetDolu(c){
  if(state.premium)return false;
  if(!REMOTE)return c.msgs.length>=FREE_LIMIT;
  if(R.acilis||c.status!=="open"||(c.srvN||0)-(c.n0||0)<FREE_LIMIT||(c.pu||0)>Date.now())return false;
  const iz=(c.n0||0)+"_"+(c.pu||0);if(c.hakIz===iz)return !!c.hakYok;
  c.hakIz=iz;c.hakYok=false;
  KDB.sohbetHak(c.id).then(r=>{c.hakYok=!r.ok;if(r.n0!=null)c.n0=r.n0;if(r.pu)c.pu=r.pu;c.hakIz=(c.n0||0)+"_"+(c.pu||0);if(state.chats[openIdx]===c)drawChat()}).catch(()=>{c.hakIz=null});
  return false}
const sinirMi=e=>!!(e&&e.code==="sinir");
function openChat(i){openIdx=i;if(pcMi())state.tab="mesajlar";/* PC'de sohbet listenin yanında durur, g6-pc.js */state.chats[i].unread=false;closeSheet();$("#chat").classList.add("open");drawChat();render()}
function closeChat(){openIdx=-1;$("#chat").classList.remove("open");render()}
// Sohbetteki bilgi yazılarını (perde açık, seri) üye çarpıyla kaldırır; sadece kendi ekranından gider, bu cihazda hatırlanır.
// Kapatılan "o açılış" ya da "o gün"dür: perde kapanıp yeniden açılırsa ve serinin sonraki hedef gününde yazı yine çıkar. Test: tests/site/sohbet-yazi-kapat.mjs
const SYS_LS="kulis_sys_kapat",sysAnahtar=(c,k)=>`${R.uid||""}|${c.id||c.u}|${k}`;
const sysDeger=(c,k)=>k==="perde"?+(perdeOf(c.u)||{}).ts||0:`${(c.seri||{}).n}|${(c.seri||{}).gun}`;
function sysKapali(c,k){const v=LS(SYS_LS,{})[sysAnahtar(c,k)];if(v==null)return false;const d=sysDeger(c,k);
  return k==="perde"?Math.abs(v-d)<6e5:v===d}// perdeyi kabul eden telefonda önce kendi saati, sonra sunucu saati gelir: 10 dakikaya kadar aynı açılış
function sysKapat(c,k){const o=LS(SYS_LS,{}),a=sysAnahtar(c,k);delete o[a];o[a]=sysDeger(c,k);
  const l=Object.keys(o);l.slice(0,Math.max(0,l.length-300)).forEach(x=>delete o[x]);LSset(SYS_LS,o);drawChat()}
const sysX=k=>`<button type="button" class="sys-x" data-sysx="${k}" aria-label="Bu yazıyı kaldır">${IC.close}</button>`;
document.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest("#msgs [data-sysx]"),c=b&&state.chats[openIdx];if(c)sysKapat(c,b.dataset.sysx)});
document.addEventListener("mousedown",e=>{if(e.target.closest&&e.target.closest("#msgs [data-sysx]"))e.preventDefault()});// yazarken basılırsa klavye kapanmasın
function drawChat(){
  const c=state.chats[openIdx]; if(!c)return; const u=U[c.u];
  const full=sohbetDolu(c);
  const hidden=c.msgs.filter((m,i)=>!m.me&&isLockedIdx(c,i)).length;
  const enAlta=sohbetYerlestir(c,`<div class="chat-h"><button class="back" id="cBack" aria-label="Geri">${IC.back}</button>${whoChat(c.u,c.status==="wait"?"istek bekliyor":durumYazi(c.u))}
    ${perdeBtnHTML(c)}<button class="hb" id="cRep" aria-label="Konuşmayı bildir" title="Konuşmayı bildir">${IC.flag}</button><button class="hb" data-media="call" aria-label="Sesli ara">${IC.phone}${REMOTE?(hasFeat("voice")?"":lockIc()):lockBadge()}</button><button class="hb" data-media="video" aria-label="Görüntülü ara">${IC.video}${REMOTE?(hasFeat("video")?"":lockIc()):lockBadge()}</button></div>
   <div class="msgs" id="msgs">
     ${c.from?`<div class="origin"><small>${c.match?"Eşleştiniz. Bu itirafını beğenmiştin":"Bu itiraf üzerinden tanıştınız"}</small><q>“${esc(c.from)}”</q></div>`:`<div class="origin"><small>Profil üzerinden tanıştınız</small></div>`}
     ${c.msgs.map((m,i)=>{const lk=!m.me&&isLockedIdx(c,i);return msgHTML(m,lk)}).join("")}
     ${REMOTE&&perdeState(c.u)==="acik"&&!sysKapali(c,"perde")?`<div class="sys sys-kp"><span>🎭 Perde açık. Birbirinizin gerçek fotoğrafını görüyorsunuz.</span>${sysX("perde")}</div>`:""}
     ${perdeReqHTML(c)}
     ${c.status==="wait"?`<div class="sys">${esc(u.n)} isteğini henüz görmedi</div>`:""}
     ${c.typing?`<div class="typing"><i></i><i></i><i></i></div>`:""}
     ${full?`<div class="wall"><h3>${hidden?`${esc(u.n)} sana ${hidden} yeni mesaj yazdı`:`Sohbetin burada duraklatıldı`}</h3><p>${REMOTE?`Premium alırsan ikiniz de sınırsız yazarsınız. Yazdıklarınız burada durur, istediğin zaman okursun.`:`${hidden?"Okumak ve cevap vermek için":"Sohbete devam etmek için"} Premium'a geç.`}</p><button class="btn gold wide" id="wallGo">Premium ile devam et</button></div>`:""}
   </div>
   <div class="composer">${full?`<button class="btn line wide" id="wallGo2">${IC.lock} Mesaj yazmak için Premium gerekli</button>`:
    `<div class="box">${c.status==="open"?`<button class="tb" data-media="photo" aria-label="Fotoğraf veya video gönder">${IC.cam}${lockBadge()}</button>`:""}<textarea id="mIn" rows="1" maxlength="500" placeholder="${c.status==="wait"?"Kabul edilince yazabilirsin":"Mesaj yaz"}" ${c.status==="wait"?"disabled":""}></textarea>${c.status==="open"?`<button class="tb ses-mic" data-media="voice" aria-label="Ses kaydet. Basılı tut, bırakınca gider">${IC.mic}${lockBadge()}</button>`:""}<button class="go" id="mGo" disabled>Gönder</button></div><div id="mWarn"></div>`}</div>`);
  const box=$("#msgs");if(enAlta)box.scrollTop=box.scrollHeight;
  $("#cBack").onclick=closeChat;
  $("#chatIn").querySelectorAll("[data-media]").forEach(b=>b.onclick=()=>media(b.dataset.media,c));
  $("#chatIn").querySelectorAll("[data-play]").forEach(b=>b.onclick=()=>playVoice(b));
  const cRep=$("#cRep");if(cRep)cRep.onclick=()=>showChatReport(c);
  const pdB=$("#pdB");if(pdB)pdB.onclick=()=>{if(perdeState(c.u)==="onda"){const r=$(".perde-req");r&&r.scrollIntoView({block:"center",behavior:"smooth"});return}perdeAction(c)};
  const prOk=$("#prOk");if(prOk)prOk.onclick=()=>perdeKabulEt(c,prOk);
  const prNo=$("#prNo");if(prNo)prNo.onclick=()=>KDB.perdeKapat(c.u).then(()=>toast("Perde isteği reddedildi")).catch(e=>toast(writeErr(e,"perde")));
  $("#chatIn").querySelectorAll("[data-zoom]").forEach(b=>b.onclick=()=>zoomImg(b.dataset.zoom));
  [$("#wallGo"),$("#wallGo2")].forEach(b=>b&&(b.onclick=()=>showPremium("mesaj")));
  const t=$("#mIn");if(!t)return;
  t.oninput=()=>{grow(t);$("#mGo").disabled=!t.value.trim();$("#mWarn").innerHTML=""};
  t.onkeydown=e=>{if(e.key==="Enter"&&!e.shiftKey){e.preventDefault();$("#mGo").click()}};
  $("#mGo").onclick=()=>{const v=t.value.trim();if(!v)return;track("mesaj");const mc=modCheck(v,"mesaj");if(mc){$("#mWarn").innerHTML=`<p class="warn">${mc}</p>`;return}const bad=contactBlock(v);
    if(bad){$("#mWarn").innerHTML=`<p class="warn">Bu mesaj gönderilmedi: ${bad} paylaşılamaz. Sohbetler sitede kalır, böylece iki taraf da güvende olur.</p>`;return}
    if(REMOTE){if(c.status==="wait"){toast("Karşı taraf isteğini kabul edince yazabilirsin");return}t.value="";grow(t);$("#mGo").disabled=true;const wasMine=c.lastBy===R.uid,omRe=cevapAl();KDB.sendMsg(c.id,v,omRe).then(()=>{askPushOnce("mesaj");if(!R.loggedMsg){R.loggedMsg=1;KDB.logAccess&&KDB.logAccess("mesaj")}}).catch(e=>{
      // sunucu ücretsiz sınırı uyguladıysa premium ekranını göster
      if(sinirMi(e)){if(e.yerel)KDB.bekleyenSil(e.yerel);c.msgs=c.msgs.filter(x=>x!==om);drawChat();const mi=$("#mIn");if(mi)mi.value=v;showPremium("sohbet");return}
      mesajRed(c,v,omRe,e);if(!e||!e.yerel)toast(writeErr(e,"mesaj"))});const om={me:true,t:v,re:omRe};c.msgs.push(om);drawChat();{const x=$("#mIn");if(x&&document.activeElement!==x)x.focus({preventScroll:true})}if(typeof sohbetEnAlta==="function")sohbetEnAlta();return}
    t.value="";grow(t);$("#mGo").disabled=true;c.msgs.push({me:true,t:v});drawChat();
    const ci=c;setTimeout(()=>{ci.typing=true;if(state.chats[openIdx]===ci)drawChat()},700);
    setTimeout(()=>{ci.typing=false;ci.msgs.push({me:false,t:replyFor(ci)});if(state.chats[openIdx]===ci)drawChat();else{ci.unread=true;notify("dm",ci.u,"sana yeni mesaj gönderdi",{chat:ci.u});render()}
      if(!state.premium&&ci.msgs.length>=FREE_LIMIT&&!ci.extra){ci.extra=true;setTimeout(()=>{ci.msgs.push({me:false,t:"Tamam söylüyorum, Kızılay'daki yerin adı şu, gelince beraber gideriz belki."});if(state.chats[openIdx]===ci)drawChat();else{ci.unread=true;render()}},3500)}},2300);
    setTimeout(()=>{const x=$("#mIn");x&&x.focus()},30)};
}

// mesaj bildiriminde içerik: "sana yazdı: “Selam, itirafını okudum…”" (emoji ortadan bölünmez)
function mesajOnizleme(v){const h=Array.from(String(v||"").replace(/\s+/g," ").trim());const k=h.slice(0,80).join("");return k?`sana yazdı: “${k}${h.length>80?"…":""}”`:"sana yeni mesaj gönderdi"}
