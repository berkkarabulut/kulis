/* ============ MESAJA TEPKİ VE ALINTILI CEVAP ============
   Bir mesaja uzun bas (ya da sağ tıkla): üstte 6 emoji, altta Cevapla ve Kopyala.
   Emoji mesajın altında küçük bir rozet olarak görünür, aynı emojiye tekrar basınca kalkar.
   Cevapla: yazı kutusunun üstünde alıntı çubuğu çıkar, giden mesajın başında alıntı görünür. */
const TEPKI_E=["❤️","😂","😮","😢","👍","🔥"];
let CEVAP=null;// {id,t,u}
const SECIM=new Set();let SECMOD=false;// toplu silme: seçili kendi mesajların
const SIL_SURE=10*60e3;// mesaj gönderildikten sonra en fazla 10 dakika içinde silinebilir (kural da aynı)
const silinebilir=m=>m&&m.me&&!m.sil&&!m.mod&&m.id&&(!m.ts||Date.now()-m.ts<SIL_SURE-15e3);
const SIL_SURE_YAZI="Mesajı ancak gönderdikten sonraki 10 dakika içinde silebilirsin";
const SOHBET_SILIYORUM=new Set();
function cevapAl(){const r=CEVAP;CEVAP=null;const b=$("#cvBar");if(b)b.remove();return r}
function cevapAd(uid){const c=state.chats[openIdx];if(!REMOTE)return uid==="me"?"Sen":(c&&U[c.u]?U[c.u].n:"");return uid===R.uid?"Sen":(c&&U[c.u]?U[c.u].n:"")}
{const mhT=msgHTML;msgHTML=function(m,lk){
  let h=mhT(m,lk);
  if(lk||m.mod||m.sil||m.kind==="call"||!/^<div class="m /.test(h))return h;
  if(m.id)h=h.replace('<div class="m ',`<div data-mid="${esc(m.id)}" class="m ${SECIM.has(m.id)?"sec ":""}`);
  if(m.re&&m.re.t!=null)h=h.replace(/^(<div[^>]*>)/,`$1<span class="m-re"><b>${esc(cevapAd(m.re.u))}</b>${esc(String(m.re.t).slice(0,120))||"Fotoğraf / ses"}</span>`);
  const tp=m.tp?Object.entries(m.tp).filter(([,e])=>TEPKI_E.includes(e)):[];
  if(tp.length){const say={};tp.forEach(([,e])=>say[e]=(say[e]||0)+1);
    const benim=tp.find(([u])=>u===(REMOTE?R.uid:"me"));
    h+=`<div class="m-tp ${m.me?"me":"them"}"><span${benim?' class="ben"':""}>${Object.entries(say).map(([e,n])=>e+(n>1?" "+n:"")).join(" ")}</span></div>`}
  return h}}
function mesajMenu(el){
  try{const sl=window.getSelection&&window.getSelection();if(sl)sl.removeAllRanges()}catch(e){}
  const c=state.chats[openIdx];if(!c)return;const id=el.dataset.mid,m=c.msgs.find(x=>x.id===id);if(!m)return;
  const benim=m.tp&&m.tp[REMOTE?R.uid:"me"];
  openSheet(`<div class="mm-e" role="group" aria-label="Tepki ver">${TEPKI_E.map(e=>`<button class="mm-eb${benim===e?" on":""}" data-tpe="${e}" aria-label="${e} tepkisi">${e}</button>`).join("")}</div>
    <div class="menu"><button id="mmCv">${IC.reply||IC.dm}Cevapla</button>${m.t?`<button id="mmKp">${IC.copy||IC.share}Kopyala</button>`:""}${REMOTE&&silinebilir(m)?`<button id="mmSil" class="danger">${IC.trash||IC.close}Sil</button><button id="mmSec">${IC.chk||IC.spark}Birden fazla seç</button>`:""}<button id="mmX">${IC.close}Vazgeç</button></div>`);
  {const sb=$("#mmSil");if(sb)sb.onclick=()=>{closeSheet();mesajSilOnay([id])}}
  {const sc=$("#mmSec");if(sc)sc.onclick=()=>{closeSheet();SECMOD=true;SECIM.clear();SECIM.add(id);drawChat()}}
  $("#sheet").querySelectorAll("[data-tpe]").forEach(b=>b.onclick=()=>{
    const e=b.dataset.tpe,yeni=benim===e?null:e;closeSheet();track("mesaj_tepki");
    m.tp=Object.assign({},m.tp||{});if(yeni)m.tp[REMOTE?R.uid:"me"]=yeni;else delete m.tp[REMOTE?R.uid:"me"];drawChat();
    // sohbet listesindeki "… mesajına 😂 tepki verdin" önizlemesi (85-sohbet-listesi.js gösterir)
    const ben=REMOTE?R.uid:"me",ozet=m.t||(m.kind==="img"?"Fotoğraf":m.kind==="voice"?"Sesli mesaj":m.g?"GIF":"Mesaj"),ltpSil=c.ltp&&c.ltp.mid===id&&c.ltp.by===ben;
    if(yeni)c.ltp={by:ben,e:yeni,mid:id,t:String(ozet).slice(0,80),at:Date.now()};else if(ltpSil)c.ltp=null;
    if(REMOTE&&c.id)KDB.mesajTepki(c.id,id,yeni).then(()=>{if(KDB.tepkiOnizleme&&(yeni||ltpSil))KDB.tepkiOnizleme(c.id,id,yeni,ozet)}).catch(er=>toast("Tepki gönderilemedi: "+(er.code||er.message)))});
  $("#mmCv").onclick=()=>{closeSheet();cevapla(m)};
  const kp=$("#mmKp");if(kp)kp.onclick=async()=>{closeSheet();try{await navigator.clipboard.writeText(m.t);toast("Mesaj kopyalandı")}catch(e){toast("Kopyalanamadı")}};
  $("#mmX").onclick=closeSheet;
}
function cevapla(m){const c=state.chats[openIdx];if(!c||!m)return;CEVAP={id:m.id,t:(m.t||"").slice(0,120),u:m.me?(REMOTE?R.uid:"me"):c.u};cevapCubuk();const t=$("#mIn");if(t)t.focus()}
// Silme: sadece kendi mesajların, iki taraftan da kalkar
function mesajSilOnay(ids){
  const c=state.chats[openIdx];if(!c||!REMOTE||!c.id)return;
  const tum=ids.map(id=>c.msgs.find(x=>x.id===id)).filter(Boolean);
  ids=tum.filter(silinebilir).map(m=>m.id);
  if(!ids.length){toast(tum.some(m=>m.me)?SIL_SURE_YAZI:"Sadece kendi mesajlarını silebilirsin");return}
  if(ids.length<tum.length)toast(`${tum.length-ids.length} mesaj 10 dakikayı geçtiği için silinemez`);
  openSheet(`<h2 style="font-size:22px">${ids.length>1?ids.length+" mesaj":"Mesaj"} silinsin mi?</h2><p class="muted" style="font-size:14px;margin:6px 0 16px">Karşı taraftan da silinir. Yerinde "Bu mesaj silindi" yazar. Geri alınamaz.</p>
    <div style="display:grid;gap:8px"><button class="btn wide" id="silEvet" style="background:var(--nar);color:var(--on-nar)">Sil</button><button class="btn line wide" id="silHayir">Vazgeç</button></div>`);
  $("#silHayir").onclick=closeSheet;
  $("#silEvet").onclick=()=>{closeSheet();const son=c.msgs.length&&ids.includes(c.msgs[c.msgs.length-1].id);
    const eski=ids.map(id=>{const m=c.msgs.find(x=>x.id===id);const k=Object.assign({},m);Object.assign(m,{sil:true,t:"",kind:undefined,src:null,g:null,tp:null,re:null});return [m,k]});
    SECMOD=false;SECIM.clear();drawChat();track("mesaj_sil",{n:ids.length});
    KDB.mesajSil(c.id,ids,son).then(()=>toast(ids.length>1?`${ids.length} mesaj silindi`:"Mesaj silindi")).catch(e=>{eski.forEach(([m,k])=>Object.assign(m,k));drawChat();toast("Silinemedi. "+hataNeden(e))})};
}
function secimCubuk(){
  const b0=$("#secBar"),box=$("#msgs");
  if(!SECMOD||!box){if(b0)b0.remove();return}
  const b=b0||document.createElement("div");b.id="secBar";b.className="sec-bar";
  b.innerHTML=`<button id="secX" aria-label="Seçimi bitir">${IC.close}</button><b>${SECIM.size} mesaj seçildi</b><button id="secSil" class="danger" ${SECIM.size?"":"disabled"}>Sil</button>`;
  if(!b0)box.before(b);
  $("#secX").onclick=()=>{SECMOD=false;SECIM.clear();drawChat()};
  $("#secSil").onclick=()=>mesajSilOnay([...SECIM]);
}
function cevapCubuk(){
  const kutu=$("#chatIn .composer .box");if(!kutu||!CEVAP)return;
  let b=$("#cvBar");if(!b){b=document.createElement("div");b.id="cvBar";b.className="cv-bar";kutu.before(b)}
  b.innerHTML=`<div><b>${esc(cevapAd(CEVAP.u))} kişisine cevap</b><span>${esc(CEVAP.t||"Fotoğraf / ses")}</span></div><button id="cvX" aria-label="Cevaplamaktan vazgeç">${IC.close}</button>`;
  $("#cvX").onclick=()=>{CEVAP=null;b.remove()};
}
function mesajDokunmaBagla(){
  const box=$("#msgs");if(!box||box._tpBagli)return;box._tpBagli=1;
  let zam=null,kay=null;// kay: {el,x0,y0,dx,yatay}
  const hedef=e=>e.target.closest&&e.target.closest(".m[data-mid]");
  const mesaj=el=>{const c=state.chats[openIdx];return c&&c.msgs.find(x=>x.id===el.dataset.mid)};
  box.addEventListener("contextmenu",e=>{const el=hedef(e);if(el){e.preventDefault();if(!SECMOD)mesajMenu(el)}});
  box.addEventListener("click",e=>{if(!SECMOD)return;const el=hedef(e);if(!el)return;e.preventDefault();const m=mesaj(el);
    if(!m||!m.me){toast("Sadece kendi mesajlarını seçebilirsin");return}
    if(!silinebilir(m)&&!SECIM.has(m.id)){toast(SIL_SURE_YAZI);return}
    if(SECIM.has(m.id))SECIM.delete(m.id);else SECIM.add(m.id);el.classList.toggle("sec",SECIM.has(m.id));secimCubuk()},true);
  box.addEventListener("pointerdown",e=>{const el=hedef(e);if(!el||SECMOD)return;
    kay={el,x0:e.clientX,y0:e.clientY,dx:0,yatay:false,id:e.pointerId};
    if(e.pointerType!=="mouse"){clearTimeout(zam);zam=setTimeout(()=>{zam=null;if(kay&&kay.yatay)return;if(navigator.vibrate)navigator.vibrate(12);mesajMenu(el)},450)}});
  box.addEventListener("pointermove",e=>{if(!kay||e.pointerId!==kay.id)return;const dx=e.clientX-kay.x0,dy=e.clientY-kay.y0;
    if(!kay.yatay){if(Math.abs(dy)>10&&Math.abs(dy)>Math.abs(dx)){clearTimeout(zam);kay=null;return}if(Math.abs(dx)>12&&Math.abs(dx)>Math.abs(dy)*1.3){kay.yatay=true;clearTimeout(zam);kay.el.style.transition="none";try{kay.el.setPointerCapture(e.pointerId)}catch(x){}}}
    if(kay&&kay.yatay){kay.dx=Math.max(-110,Math.min(110,dx));kay.el.style.transform=`translateX(${kay.dx}px)`;
      kay.el.classList.toggle("kay-sag",kay.dx>=64);kay.el.classList.toggle("kay-sol",kay.dx<=-64)}});
  const bitir=e=>{clearTimeout(zam);if(!kay)return;const k=kay;kay=null;if(!k.yatay)return;
    k.el.style.transition="transform .2s";k.el.style.transform="";k.el.classList.remove("kay-sag","kay-sol");
    const m=mesaj(k.el);if(!m)return;
    if(k.dx>=64){if(navigator.vibrate)navigator.vibrate(10);cevapla(m)}
    else if(k.dx<=-64){if(!m.me)toast("Sadece kendi mesajlarını silebilirsin");else if(!silinebilir(m))toast(SIL_SURE_YAZI);else if(REMOTE)mesajSilOnay([m.id])}};
  box.addEventListener("pointerup",bitir);box.addEventListener("pointercancel",bitir);
  box.addEventListener("scroll",()=>clearTimeout(zam),{passive:true});
  box.addEventListener("dblclick",e=>{const el=hedef(e);if(el&&!SECMOD)mesajMenu(el)});
}
{const dcTp=drawChat;drawChat=function(){dcTp();try{mesajDokunmaBagla();secimCubuk();if(CEVAP)cevapCubuk();else{const b=$("#cvBar");if(b)b.remove()}}catch(e){}}}
{const ccSec=closeChat;closeChat=function(){SECMOD=false;SECIM.clear();return ccSec.apply(this,arguments)}}

/* ============ SOHBET SİLME (iki taraftan) + TOPLU SOHBET SİLME ============
   Mesajlar listesinde "Düzenle" ile seç, ya da sohbete uzun bas. Silmeden önce "karşı taraftan da silinecek" onayı.
   Mesajlar iki ekrandan da kalkar; sunucu (sohbetTemizle) şikâyet için bir kopyasını kapalı bir yerde saklar, üyeye de bunu söyleriz. */
const SSEC=new Set();let SSECMOD=false;
function sohbetSilOnay(cids){
  cids=cids.filter(Boolean);if(!cids.length||!REMOTE)return;
  const adlar=cids.map(id=>{const c=state.chats.find(x=>x.id===id);return c&&U[c.u]?U[c.u].n:null}).filter(Boolean);
  // eşleşmeden gelen sohbetler silinince eşleşme biter: 30 gün yeniden eşleşme ve mesaj isteği yok (karşı tarafa bildirilmez)
  const eslesmeMi=id=>{const c=state.chats.find(x=>x.id===id);return !!(c&&c.match)};
  const esIds=cids.filter(eslesmeMi),digerIds=cids.filter(id=>!eslesmeMi(id));
  openSheet(`<h2 style="font-size:22px">${cids.length>1?cids.length+" sohbet":"Sohbet"} silinsin mi?</h2>
    <p class="muted" style="font-size:14px;margin:6px 0 16px">${cids.length===1&&adlar[0]?`<b>${esc(adlar[0])}</b> ile olan sohbet`:"Seçtiğin sohbetler"} <b>karşı taraftan da silinecek</b>. Mesajları, fotoğrafları ve sesleri ikiniz de bir daha göremezsiniz. Emin misin?</p>
    ${cids.some(id=>{const c=state.chats.find(x=>x.id===id);return c&&c.status==="open"})?`<p class="muted" id="ssKopya" style="font-size:13px;margin:-8px 0 16px">Şikâyet olursa bakılabilsin diye bir kopyası Kulis'te saklanır. Hiçbir üye bu kopyayı göremez.</p>`:""}
    ${esIds.length?`<p class="muted" style="font-size:14px;margin:-8px 0 16px">${esIds.length===cids.length?(cids.length>1?"Bunlar eşleşmeden gelen sohbetler":"Bu bir eşleşme"):"Aralarında eşleşmeler var"}: silince eşleşme de biter. <b>30 gün boyunca</b> birbirinizi Eşleş'te görmezsiniz, yeniden eşleşemez ve birbirinize mesaj isteği atamazsınız. Karşı tarafa bildirim gitmez.</p>`:""}
    <div style="display:grid;gap:8px"><button class="btn wide" id="ssEvet" style="background:var(--nar);color:var(--on-nar)">Evet, iki taraftan da sil</button><button class="btn line wide" id="ssHayir">Vazgeç</button></div>`);
  $("#ssHayir").onclick=closeSheet;
  $("#ssEvet").onclick=()=>{const b=$("#ssEvet");b.disabled=true;cids.forEach(id=>SOHBET_SILIYORUM.add(id));
    const acik=openIdx>=0&&state.chats[openIdx]&&cids.includes(state.chats[openIdx].id);
    Promise.all([digerIds.length?KDB.sohbetSil(digerIds):null,esIds.length&&KDB.eslesmeBitir?KDB.eslesmeBitir(esIds):(esIds.length?KDB.sohbetSil(esIds):null)]).then(()=>{closeSheet();SSECMOD=false;SSEC.clear();if(acik)closeChat();else render();track("sohbet_sil",{n:cids.length});toast(cids.length>1?`${cids.length} sohbet silindi`:"Sohbet silindi")})
    .catch(e=>{b.disabled=false;cids.forEach(id=>SOHBET_SILIYORUM.delete(id));toast("Silinemedi. "+hataNeden(e))})};
}
function sohbetSecCubuk(){
  let b=$("#ssBar");
  if(!SSECMOD||state.tab!=="mesajlar"){if(b)b.remove();return}
  if(!b){b=document.createElement("div");b.id="ssBar";b.className="sec-bar ss-bar";document.body.appendChild(b)}
  b.innerHTML=`<button id="ssX" aria-label="Seçimi bitir">${IC.close}</button><b>${SSEC.size} sohbet seçildi</b><button id="ssSil" class="danger" ${SSEC.size?"":"disabled"}>Sil</button>`;
  $("#ssX").onclick=()=>{SSECMOD=false;SSEC.clear();render()};
  $("#ssSil").onclick=()=>sohbetSilOnay([...SSEC]);
}
{const vm0=vMesajlar;vMesajlar=function(){vm0.apply(this,arguments);try{
  if(!REMOTE||!state.chats.length){SSECMOD=false;SSEC.clear();sohbetSecCubuk();return}
  const h=[...view.querySelectorAll("h3")].find(x=>x.textContent.trim()==="Sohbetler");
  if(h){h.classList.add("ss-h");const d=document.createElement("button");d.className="dice ss-duz";d.id="ssDuz";d.textContent=SSECMOD?"Bitti":"Düzenle";h.appendChild(d);
    d.onclick=()=>{SSECMOD=!SSECMOD;SSEC.clear();render()}}
  view.querySelectorAll("[data-chat]").forEach(r=>{const c=state.chats[+r.dataset.chat];if(!c)return;r.dataset.cid=c.id;
    if(SSECMOD){r.classList.add("ss-sec");r.classList.toggle("ss-on",SSEC.has(c.id));r.setAttribute("aria-pressed",SSEC.has(c.id))}});
  if(!view._ssBagli){view._ssBagli=1;let zam=null,x0=0,y0=0;
    view.addEventListener("click",e=>{if(!SSECMOD)return;const r=e.target.closest&&e.target.closest("[data-chat]");if(!r||!r.dataset.cid)return;
      e.preventDefault();e.stopPropagation();const id=r.dataset.cid;if(SSEC.has(id))SSEC.delete(id);else SSEC.add(id);
      r.classList.toggle("ss-on",SSEC.has(id));r.setAttribute("aria-pressed",SSEC.has(id));sohbetSecCubuk()},true);
    view.addEventListener("pointerdown",e=>{if(SSECMOD||state.tab!=="mesajlar")return;const r=e.target.closest&&e.target.closest("[data-chat]");if(!r||!r.dataset.cid)return;
      x0=e.clientX;y0=e.clientY;clearTimeout(zam);zam=setTimeout(()=>{zam=null;r._uzun=1;try{const sl=window.getSelection&&window.getSelection();if(sl)sl.removeAllRanges()}catch(x){}if(navigator.vibrate)navigator.vibrate(12);
        openSheet(`<div class="menu"><button id="ssTek" class="danger">${IC.close}Sohbeti sil</button><button id="ssCok">${IC.chk||IC.spark}Birden fazla seç</button><button id="ssV">Vazgeç</button></div>`);
        $("#ssTek").onclick=()=>{closeSheet();sohbetSilOnay([r.dataset.cid])};$("#ssCok").onclick=()=>{closeSheet();SSECMOD=true;SSEC.clear();SSEC.add(r.dataset.cid);render()};$("#ssV").onclick=closeSheet},500)});
    view.addEventListener("pointermove",e=>{if(zam&&(Math.abs(e.clientX-x0)>8||Math.abs(e.clientY-y0)>8)){clearTimeout(zam);zam=null}});
    ["pointerup","pointercancel"].forEach(t=>view.addEventListener(t,()=>{clearTimeout(zam);zam=null}));
    view.addEventListener("click",e=>{const r=e.target.closest&&e.target.closest("[data-chat]");if(r&&r._uzun){r._uzun=0;e.preventDefault();e.stopPropagation()}},true);
    view.addEventListener("contextmenu",e=>{const r=e.target.closest&&e.target.closest("[data-chat]");if(r&&r.dataset.cid&&state.tab==="mesajlar"&&!SSECMOD){e.preventDefault();sohbetSilOnay([r.dataset.cid])}});
  }
  sohbetSecCubuk()}catch(e){}}}
{const rnSs=render;render=function(){const r=rnSs.apply(this,arguments);try{if(state.tab!=="mesajlar"&&SSECMOD){SSECMOD=false;SSEC.clear()}sohbetSecCubuk()}catch(e){}return r}}
/* Sohbet en son mesajda açılsın: GIF/fotoğraf sonradan yüklenip yükseklik değişince aşağıda kalmaya devam et.
   Kişi kendisi yukarı kaydırırsa (eski mesaj okuyorsa) dokunma. */
function altaKilitBagla(){
  const box=$("#msgs");if(!box)return;
  if(!box._altaBagli){box._altaBagli=1;box._kilit=true;box._sonY=0;
    const alta=()=>{if(typeof kilitGecerli==="function"?kilitGecerli(box):box._kilit){box._prog=true;box.scrollTop=box.scrollHeight;box._sonY=box.scrollTop;requestAnimationFrame(()=>box._prog=false)}};
    box.addEventListener("load",e=>{if(e.target&&(e.target.tagName==="IMG"))alta()},true);
    box.addEventListener("loadedmetadata",alta,true);
    box.addEventListener("scroll",()=>{if(box._prog)return;const uzak=box.scrollHeight-box.scrollTop-box.clientHeight;
      if(box.scrollTop<box._sonY-4&&uzak>150)box._kilit=false;else if(uzak<40)box._kilit=true;box._sonY=box.scrollTop},{passive:true});
    if(typeof ResizeObserver==="function"){const ro=new ResizeObserver(alta);[...box.children].forEach(x=>ro.observe(x));box._ro=ro;
      new MutationObserver(l=>l.forEach(r=>r.addedNodes.forEach(n=>{if(n.nodeType===1)ro.observe(n)}))).observe(box,{childList:true})}
  }
  if(typeof SOHBET_SON_ALTA!=="undefined"&&SOHBET_SON_ALTA){box._kilit=true;box._prog=true;box.scrollTop=box.scrollHeight;box._sonY=box.scrollTop;requestAnimationFrame(()=>box._prog=false)}
}
{const dcAlt=drawChat;drawChat=function(){dcAlt.apply(this,arguments);try{altaKilitBagla()}catch(e){}}}

// sohbet açılınca o sohbetin mesaj bildirimi okundu olur (WhatsApp gibi)
{const ocBil=openChat;openChat=function(i){const r=ocBil.apply(this,arguments);try{const c=state.chats[i];if(REMOTE&&c&&c.id&&KDB.markNotifsRead){
  const ids=(state.notifs||[]).filter(n=>!n.read&&(n.id==="dm_"+c.id||(n.type==="dm"&&n.go&&n.go.chat===c.u))).map(n=>n.id);
  if(ids.length){ids.forEach(id=>{const n=state.notifs.find(x=>x.id===id);if(n)n.read=true});KDB.markNotifsRead(ids).catch(()=>{});try{updateBell()}catch(e){}}}}catch(e){}return r}}
