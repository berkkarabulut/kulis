/* ============ MESAJA TEPKİ VE ALINTILI CEVAP ============
   Bir mesaja uzun bas (ya da sağ tıkla): üstte 6 emoji, altta Cevapla ve Kopyala.
   Emoji mesajın altında küçük bir rozet olarak görünür, aynı emojiye tekrar basınca kalkar.
   Cevapla: yazı kutusunun üstünde alıntı çubuğu çıkar, giden mesajın başında alıntı görünür. */
const TEPKI_E=["❤️","😂","😮","😢","👍","🔥"];
let CEVAP=null;// {id,t,u}
const SECIM=new Set();let SECMOD=false;// toplu silme: seçili kendi mesajların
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
  const c=state.chats[openIdx];if(!c)return;const id=el.dataset.mid,m=c.msgs.find(x=>x.id===id);if(!m)return;
  const benim=m.tp&&m.tp[REMOTE?R.uid:"me"];
  openSheet(`<div class="mm-e" role="group" aria-label="Tepki ver">${TEPKI_E.map(e=>`<button class="mm-eb${benim===e?" on":""}" data-tpe="${e}" aria-label="${e} tepkisi">${e}</button>`).join("")}</div>
    <div class="menu"><button id="mmCv">${IC.reply||IC.dm}Cevapla</button>${m.t?`<button id="mmKp">${IC.copy||IC.share}Kopyala</button>`:""}${m.me&&REMOTE?`<button id="mmSil" class="danger">${IC.trash||IC.close}Sil</button><button id="mmSec">${IC.chk||IC.spark}Birden fazla seç</button>`:""}<button id="mmX">${IC.close}Vazgeç</button></div>`);
  {const sb=$("#mmSil");if(sb)sb.onclick=()=>{closeSheet();mesajSilOnay([id])}}
  {const sc=$("#mmSec");if(sc)sc.onclick=()=>{closeSheet();SECMOD=true;SECIM.clear();SECIM.add(id);drawChat()}}
  $("#sheet").querySelectorAll("[data-tpe]").forEach(b=>b.onclick=()=>{
    const e=b.dataset.tpe,yeni=benim===e?null:e;closeSheet();track("mesaj_tepki");
    m.tp=Object.assign({},m.tp||{});if(yeni)m.tp[REMOTE?R.uid:"me"]=yeni;else delete m.tp[REMOTE?R.uid:"me"];drawChat();
    if(REMOTE&&c.id)KDB.mesajTepki(c.id,id,yeni).catch(er=>toast("Tepki gönderilemedi: "+(er.code||er.message)))});
  $("#mmCv").onclick=()=>{closeSheet();cevapla(m)};
  const kp=$("#mmKp");if(kp)kp.onclick=async()=>{closeSheet();try{await navigator.clipboard.writeText(m.t);toast("Mesaj kopyalandı")}catch(e){toast("Kopyalanamadı")}};
  $("#mmX").onclick=closeSheet;
}
function cevapla(m){const c=state.chats[openIdx];if(!c||!m)return;CEVAP={id:m.id,t:(m.t||"").slice(0,120),u:m.me?(REMOTE?R.uid:"me"):c.u};cevapCubuk();const t=$("#mIn");if(t)t.focus()}
// Silme: sadece kendi mesajların, iki taraftan da kalkar
function mesajSilOnay(ids){
  const c=state.chats[openIdx];if(!c||!REMOTE||!c.id)return;
  ids=ids.filter(id=>{const m=c.msgs.find(x=>x.id===id);return m&&m.me&&!m.sil&&!m.mod});
  if(!ids.length){toast("Sadece kendi mesajlarını silebilirsin");return}
  openSheet(`<h2 style="font-size:22px">${ids.length>1?ids.length+" mesaj":"Mesaj"} silinsin mi?</h2><p class="muted" style="font-size:14px;margin:6px 0 16px">Karşı taraftan da silinir. Yerinde "Bu mesaj silindi" yazar. Geri alınamaz.</p>
    <div style="display:grid;gap:8px"><button class="btn wide" id="silEvet" style="background:var(--nar);color:var(--on-nar)">Sil</button><button class="btn line wide" id="silHayir">Vazgeç</button></div>`);
  $("#silHayir").onclick=closeSheet;
  $("#silEvet").onclick=()=>{closeSheet();const son=c.msgs.length&&ids.includes(c.msgs[c.msgs.length-1].id);
    const eski=ids.map(id=>{const m=c.msgs.find(x=>x.id===id);const k=Object.assign({},m);Object.assign(m,{sil:true,t:"",kind:undefined,src:null,g:null,tp:null,re:null});return [m,k]});
    SECMOD=false;SECIM.clear();drawChat();track("mesaj_sil",{n:ids.length});
    KDB.mesajSil(c.id,ids,son).then(()=>toast(ids.length>1?`${ids.length} mesaj silindi`:"Mesaj silindi")).catch(e=>{eski.forEach(([m,k])=>Object.assign(m,k));drawChat();toast("Silinemedi: "+(e.code||e.message))})};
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
    else if(k.dx<=-64){if(m.me&&REMOTE)mesajSilOnay([m.id]);else toast("Sadece kendi mesajlarını silebilirsin")}};
  box.addEventListener("pointerup",bitir);box.addEventListener("pointercancel",bitir);
  box.addEventListener("scroll",()=>clearTimeout(zam),{passive:true});
  box.addEventListener("dblclick",e=>{const el=hedef(e);if(el&&!SECMOD)mesajMenu(el)});
}
{const dcTp=drawChat;drawChat=function(){dcTp();try{mesajDokunmaBagla();secimCubuk();if(CEVAP)cevapCubuk();else{const b=$("#cvBar");if(b)b.remove()}}catch(e){}}}
{const ccSec=closeChat;closeChat=function(){SECMOD=false;SECIM.clear();return ccSec.apply(this,arguments)}}
