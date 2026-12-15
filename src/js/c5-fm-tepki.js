/* ============ KULİS FM SOHBETİNDE EMOJİ TEPKİSİ (15 Aralık 2026) ============
   Mesaja dokununca 6 emojilik küçük bir çubuk açılır; seçilen emoji mesajın altında sayısıyla görünür.
   Kişi başı mesaja tek tepki: başka emojiye basınca değişir, kendi tepkisine tekrar basınca kalkar.
   Tepkiler sunucudan geçer (fmTepki): yayın açık olmalı, banlı ve susturulan tepki veremez. */
const FMT_EMO=["❤️","😂","🔥","👏","😮","😢"];
const FMT={yerel:{},acik:null};// yerel: {mesajId: emoji sırası | null} sunucu cevabı gelene kadar
function fmtUye(){return !!state.me&&!(typeof MSF!=="undefined"&&MSF.on)}
function fmtBenimki(m){const ben=fmsBenim();if(m&&Object.prototype.hasOwnProperty.call(FMT.yerel,m.id))return FMT.yerel[m.id];const v=m&&m.r?m.r[ben]:undefined;return typeof v==="number"?v:null}
function fmtSay(m){const ben=fmsBenim(),say=new Array(FMT_EMO.length).fill(0);
  Object.entries((m&&m.r)||{}).forEach(([u,i])=>{if(u!==ben&&Number.isInteger(i)&&i>=0&&i<FMT_EMO.length)say[i]++});
  const b=fmtBenimki(m);if(b!==null)say[b]++;return say}
function fmtSatir(m){const s=fmtSay(m),b=fmtBenimki(m);
  const ch=s.map((n,i)=>n?`<button type="button" class="fm-s-tc${b===i?" ben":""}" data-tpm="${esc(m.id)}" data-tpe="${i}" aria-label="${FMT_EMO[i]} ${n}${b===i?", senin tepkin":""}" aria-pressed="${b===i}"><span aria-hidden="true">${FMT_EMO[i]}</span><b>${n}</b></button>`:"").join("");
  return ch?`<div class="fm-s-tp">${ch}</div>`:""}
{const ciz0=fmSohbetCiz;fmSohbetCiz=function(){ciz0.apply(this,arguments);try{
  const l=$("#fmsListe");if(!l||!Array.isArray(FMS.liste))return;
  // sunucudan gelen değer yerel tahminle aynıysa yerel kaydı bırak
  const ben=fmsBenim();FMS.liste.forEach(m=>{if(Object.prototype.hasOwnProperty.call(FMT.yerel,m.id)){const v=m.r?m.r[ben]:undefined;if((typeof v==="number"?v:null)===FMT.yerel[m.id])delete FMT.yerel[m.id]}});
  l.querySelectorAll(".fm-s-m").forEach(el=>{const m=FMS.liste.find(x=>x.id===el.dataset.id);if(!m)return;
    el.classList.add("tp-var");const h=fmtSatir(m);if(h)el.insertAdjacentHTML("beforeend",h);
    if(FMT.acik===m.id)el.classList.add("tp-secili")});
  if(FMT.acik&&!FMS.liste.some(x=>x.id===FMT.acik))fmtKapat();
  if(FMS.asagida)l.scrollTop=l.scrollHeight;
}catch(e){}}}
{const html0=fmSohbetHTML;fmSohbetHTML=function(){return html0.apply(this,arguments).replace("<small>Sadece takma ad görünür</small>","<small>Sadece takma ad görünür<span class=\"fm-s-ip\">Mesaja dokun, emoji bırak</span></small>")}}
function fmtKapat(){const p=document.querySelector(".fm-s-emo");if(p)p.remove();FMT.acik=null;document.querySelectorAll(".fm-s-m.tp-secili").forEach(e=>e.classList.remove("tp-secili"))}
function fmtAc(id){
  if(FMT.acik===id){fmtKapat();return}fmtKapat();
  if(!fmtUye()){toast("Emoji bırakmak için giriş yap");return}
  const sat=document.querySelector(`#fmsListe .fm-s-m[data-id="${CSS.escape(id)}"]`),kap=document.querySelector(".fm-sohbet");if(!sat||!kap)return;
  const m=FMS.liste.find(x=>x.id===id);const b=fmtBenimki(m);
  FMT.acik=id;sat.classList.add("tp-secili");
  const p=document.createElement("div");p.className="fm-s-emo";p.setAttribute("role","toolbar");p.setAttribute("aria-label","Emoji seç");
  p.innerHTML=FMT_EMO.map((e,i)=>`<button type="button" data-tpe="${i}" class="${b===i?"ben":""}" aria-label="${e}" aria-pressed="${b===i}">${e}</button>`).join("");
  kap.appendChild(p);
  const kr=kap.getBoundingClientRect(),sr=sat.getBoundingClientRect(),pw=p.offsetWidth,ph=p.offsetHeight;
  let top=sr.top-kr.top-ph-6;if(sr.top-ph-6<kap.querySelector("#fmsListe").getBoundingClientRect().top-4)top=sr.bottom-kr.top+6;
  p.style.top=Math.round(top)+"px";p.style.left=Math.round(Math.max(4,Math.min(kr.width-pw-4,sr.left-kr.left+8)))+"px";
  p.querySelectorAll("[data-tpe]").forEach(x=>x.onclick=ev=>{ev.stopPropagation();const i=+x.dataset.tpe;fmtKapat();fmtVer(id,b===i?null:i)});
  try{track("fm_tepki_ac")}catch(e){}
}
async function fmtVer(id,e){
  const m=FMS.liste.find(x=>x.id===id);if(!m)return;
  if(!fmtUye()){toast("Emoji bırakmak için giriş yap");return}
  const once=Object.prototype.hasOwnProperty.call(FMT.yerel,id)?{v:FMT.yerel[id]}:null;
  FMT.yerel[id]=e;fmSohbetCiz();
  try{
    if(fmsGercek())await KDB.fmTepki(id,e);
    else{const d=(FMS.demo||[]).find(x=>x.id===id);if(d){d.r=Object.assign({},d.r||{});if(e===null)delete d.r[fmsBenim()];else d.r[fmsBenim()]=e}}
    try{track("fm_tepki",{e:e===null?"kaldir":FMT_EMO[e]})}catch(er){}
  }catch(er){if(once)FMT.yerel[id]=once.v;else delete FMT.yerel[id];fmSohbetCiz();
    const k=String((er&&(er.details||er.message))||"");
    toast(/hiz|resource-exhausted/.test(k)?"Biraz yavaş, tekrar dene":/kapali/.test(k)?"Yayın kapalıyken tepki verilemez":/sustur/.test(k)?"Sohbette bir süre tepki veremezsin":/mesaj|not-found/.test(k)?"Bu mesaj silinmiş":"Emoji gönderilemedi")}
  setTimeout(()=>{if(Object.prototype.hasOwnProperty.call(FMT.yerel,id)&&FMT.yerel[id]===e){delete FMT.yerel[id];fmSohbetCiz()}},8000);
}
document.addEventListener("click",ev=>{
  const c=ev.target.closest(".fm-s-tc");if(c){ev.stopPropagation();const id=c.dataset.tpm,i=+c.dataset.tpe,m=FMS.liste.find(x=>x.id===id);if(!m)return;fmtKapat();fmtVer(id,fmtBenimki(m)===i?null:i);return}
  if(ev.target.closest(".fm-s-emo"))return;
  const s=ev.target.closest("#fmsListe .fm-s-m");
  if(s&&!ev.target.closest("button,a")){fmtAc(s.dataset.id);return}
  if(FMT.acik)fmtKapat();
},true);
document.addEventListener("scroll",e=>{if(FMT.acik&&e.target&&e.target.id==="fmsListe")fmtKapat()},true);
{const sk=fmSohbetKapat;fmSohbetKapat=function(){fmtKapat();return sk.apply(this,arguments)}}
