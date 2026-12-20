/* ============ SOHBET EKRANI (WhatsApp gibi) ============
   7)  Kendi mesajlarında saatin yanında tik: ✓ gönderildi, mavi ✓✓ okundu. Eski "Görüldü" yazısı kalktı.
   8)  Sohbet açılınca okunmamış mesajların başında "3 okunmamış mesaj" ayracı (oraya kayar);
       yukarıdayken sağ altta aşağı ok düğmesi, o arada gelen mesaj sayısıyla.
   10) Cevaptaki alıntıya dokununca o mesaja kayar ve mesaj bir an parlar.
   12) Mesajdaki bağlantılar (https://…, www.…) tıklanabilir, yeni sekmede açılır.
   13) Bilgisayarda yazı kutusunda emoji düğmesi ve paneli (telefonda klavyede zaten var).
   Hepsi sadece görüntü ve bu cihaz: mesajlara ve veritabanına bir şey yazılmaz. */

/* ---- 12) bağlantılar ---- */
// metin zaten esc() ile kaçırılmış hâlde gelir: sadece http(s) ve www. bağlantıları <a>'ya çevrilir
function baglantiYap(kacik){
  return kacik.replace(/(\bhttps?:\/\/[^\s<]+|\bwww\.[^\s<]+)/gi,u=>{
    let son="";const m=u.match(/[.,!?;:)\]'"”’]+$/);if(m){son=m[0];u=u.slice(0,-son.length)}
    // kaçırılmış ")" ya da "&quot;" vb. sonda kalmışsa da dışarıda bırak
    const ent=u.match(/(&(?:quot|#39|gt|lt);)+$/);if(ent){son=ent[0]+son;u=u.slice(0,-ent[0].length)}
    if(!u||/^(https?:\/\/|www\.)$/i.test(u))return u+son;
    const href=/^www\./i.test(u)?"https://"+u:u;
    return `<a class="m-link" href="${href}" target="_blank" rel="noopener noreferrer nofollow ugc">${u}</a>${son}`;
  });
}

/* ---- 7) tikler ---- */
{const mhK=msgHTML;msgHTML=function(m,lk){
  let h=mhK(m,lk);
  try{
    if(!m||lk||m.mod||m.sil||m.kind==="call")return h;
    // bağlantılar: sadece yazı mesajının kendi metni (alıntı ve özellik içleri değil)
    if(m.t&&!m.kind&&/https?:\/\/|www\./i.test(m.t)){const k=esc(m.t),i=h.lastIndexOf(k);if(i>=0)h=h.slice(0,i)+baglantiYap(k)+h.slice(i+k.length)}
    if(!m.me)return h;
    const c=state.chats[openIdx];
    const tik=tikHTML(mesajOkunduMu(c,m.ts),m.ts||0);
    // saat kutusunun içine, saatin sağına
    if(/<span class="m-st[^"]*">/.test(h))h=h.replace(/(<span class="m-st[^"]*">[^<]*)(<\/span>)/,`$1${tik}$2`);
    else if(h.includes('<span class="m-ed">'))h=h.replace(/(<span class="m-ed">[^<]*)(<\/span>)/,`$1${tik}$2`);
  }catch(e){}
  return h}}
// karşı taraf sohbete bakınca tikler yeniden çizim beklemeden maviye dönsün
function tikleriTazele(){try{const c=state.chats[openIdx];if(!c)return;
  document.querySelectorAll("#msgs .tik[data-tikts]").forEach(t=>{const ok=mesajOkunduMu(c,+t.dataset.tikts);
    if(ok!==t.classList.contains("okundu")){t.classList.toggle("okundu",ok);t.innerHTML=ok?TIK_SVG.iki:TIK_SVG.bir;t.setAttribute("aria-label",ok?"Okundu":"Gönderildi")}})}catch(e){}}
if(typeof sohbetDurum==="function"){const sdK=sohbetDurum;sohbetDurum=function(){const r=sdK.apply(this,arguments);try{const s=$("#sdSeen");if(s)s.remove();tikleriTazele()}catch(e){}return r}}

/* ---- 8) okunmamış ayracı + aşağı in düğmesi ---- */
const OKY={cid:null,sayi:0,mid:null,kaydi:false,yeni:0,sonGelen:null};
function okyHesapla(c){
  // ayraç sohbet açılırken bir kez belirlenir, sohbetten çıkana kadar yerinde kalır
  if(OKY.mid||!OKY.sayi||!c||!c.msgs||!c.msgs.some(m=>m.id))return;
  const gelen=c.msgs.filter(m=>!m.me&&m.id&&!m.mod&&m.kind!=="call");
  if(!gelen.length){OKY.sayi=0;return}
  const ilk=gelen[Math.max(0,gelen.length-OKY.sayi)];OKY.mid=ilk.id;OKY.sayi=Math.min(OKY.sayi,gelen.length);
}
{const mhA=msgHTML;msgHTML=function(m,lk){const h=mhA(m,lk);
  if(m&&m.id&&OKY.mid===m.id&&OKY.sayi>0){
    const ay=`<div class="oky-ayrac" id="okyAyrac"><span>${OKY.sayi===1?"1 okunmamış mesaj":OKY.sayi+" okunmamış mesaj"}</span></div>`;
    // gün ayracı varsa onun altına
    const g=h.match(/^<div class="gun-ayrac">.*?<\/div>/);return g?g[0]+ay+h.slice(g[0].length):ay+h}
  return h}}
{const ocA=openChat;openChat=function(i){
  try{const c=state.chats[i];OKY.cid=c&&String(c.id||c.u);OKY.sayi=okunmamisSayi(c);OKY.mid=null;OKY.kaydi=false;OKY.yeni=0;OKY.sonGelen=null}catch(e){}
  return ocA.apply(this,arguments)}}
{const ccA=closeChat;closeChat=function(){OKY.cid=null;OKY.sayi=0;OKY.mid=null;OKY.yeni=0;OKY.sonGelen=null;return ccA.apply(this,arguments)}}
function altaMesafe(){const b=$("#msgs");return b?b.scrollHeight-b.scrollTop-b.clientHeight:0}
function asagiDugme(){
  const kutu=$("#chatIn"),box=$("#msgs"),comp=$("#chatIn>.composer");if(!kutu||!box||!comp)return;
  let k=$("#asagiKap");
  if(!k||k.nextElementSibling!==comp){if(k)k.remove();k=document.createElement("div");k.id="asagiKap";k.className="asagi-kap";
    k.innerHTML=`<button type="button" id="asagiIn" class="asagi-in" aria-label="En alta in" hidden><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg><span class="asagi-say" hidden></span></button>`;
    comp.before(k);
    $("#asagiIn").onclick=()=>{const b=$("#msgs");if(!b)return;OKY.yeni=0;b.scrollTo({top:b.scrollHeight,behavior:"smooth"});asagiGuncelle()}}
  if(!box._asagiBagli){box._asagiBagli=1;box.addEventListener("scroll",asagiGuncelle,{passive:true})}
  asagiGuncelle();
}
function asagiGuncelle(){
  const d=$("#asagiIn");if(!d)return;const uzak=altaMesafe()>260;
  if(!uzak)OKY.yeni=0;
  d.hidden=!uzak;const s=d.querySelector(".asagi-say");
  if(s){s.hidden=!OKY.yeni;s.textContent=OKY.yeni>99?"99+":String(OKY.yeni)}
  d.setAttribute("aria-label",OKY.yeni?`En alta in, ${OKY.yeni} yeni mesaj`:"En alta in");
}
{const dcA=drawChat;drawChat=function(){
  const c=state.chats[openIdx];
  const uzakOnce=altaMesafe()>260;
  try{okyHesapla(c)}catch(e){}
  const r=dcA.apply(this,arguments);
  try{
    // yukarıda okurken gelen yeni mesajları say (en son görülen gelen mesajdan sonrakiler)
    const gelen=c?c.msgs.filter(m=>!m.me&&m.id):[];
    if(OKY.sonGelen&&uzakOnce){const i=gelen.findIndex(m=>m.id===OKY.sonGelen);if(i>=0)OKY.yeni+=gelen.length-1-i}
    if(gelen.length)OKY.sonGelen=gelen[gelen.length-1].id;
    asagiDugme();
    // ilk açılışta ayraç varsa oraya kay (ayraç ekranın üstünde, altındaki yeni mesajlar görünür)
    const ay=$("#okyAyrac"),box=$("#msgs");
    if(ay&&box&&!OKY.kaydi){OKY.kaydi=true;
      const hedef=Math.max(0,ay.offsetTop-box.offsetTop-8);
      if(hedef<box.scrollHeight-box.clientHeight){box._kilit=false;box._prog=true;box.scrollTop=hedef;requestAnimationFrame(()=>{box._prog=false;asagiGuncelle()})}}
  }catch(e){}
  return r}}

/* ---- 10) alıntıya dokun → o mesaja git ---- */
document.addEventListener("click",e=>{
  const q=e.target.closest&&e.target.closest("#msgs .m-re");if(!q)return;
  if(typeof SECMOD!=="undefined"&&SECMOD)return;
  const el=q.closest(".m[data-mid]"),c=state.chats[openIdx];if(!el||!c)return;
  const m=c.msgs.find(x=>x.id===el.dataset.mid);if(!m||!m.re||!m.re.id)return;
  e.preventDefault();e.stopPropagation();
  const hedef=document.querySelector(`#msgs .m[data-mid="${CSS.escape(m.re.id)}"]`);
  if(!hedef){toast("Bu mesaj artık sohbette yüklü değil");return}
  const box=$("#msgs");if(box)box._kilit=false;
  hedef.scrollIntoView({block:"center",behavior:"smooth"});
  hedef.classList.remove("parla");void hedef.offsetWidth;hedef.classList.add("parla");
  setTimeout(()=>hedef.classList.remove("parla"),1600);
},true);

/* ---- 13) bilgisayarda emoji paneli ---- */
const EMOJI_GRUP=[
  ["Yüzler","😀 😃 😄 😁 😆 😅 😂 🤣 😊 🙂 🙃 😉 😌 😍 🥰 😘 😗 😙 😚 😋 😛 😜 🤪 😝 🤗 🤭 🤫 🤔 🤐 🤨 😐 😑 😶 😏 😒 🙄 😬 😮‍💨 🤥 😔 😪 😴 😷 🤒 🥵 🥶 🥴 😵 🤯 🥳 😎 🤓 🧐 😕 😟 🙁 😮 😯 😲 😳 🥺 😦 😧 😨 😰 😥 😢 😭 😱 😖 😣 😞 😓 😩 😫 🥱 😤 😡 😠 🤬 😈 👿 💀 🤡 👻 🙈 🙉 🙊"],
  ["El ve insan","👍 👎 👌 🤌 🤏 ✌️ 🤞 🤟 🤘 🤙 👈 👉 👆 👇 ☝️ ✋ 🤚 🖐️ 🖖 👋 👏 🙌 👐 🤲 🙏 🤝 💪 🫶 👀 👁️ 💅 🤦 🤷 🙋 🙆 🙅 💃 🕺"],
  ["Kalpler","❤️ 🧡 💛 💚 💙 💜 🖤 🤍 🤎 💔 ❤️‍🔥 ❣️ 💕 💞 💓 💗 💖 💘 💝 💋 💌"],
  ["Diğer","🔥 ✨ ⭐ 🌟 💫 🌙 ☀️ 🌈 ❄️ ☃️ 🎄 🎉 🎊 🎁 🎂 ☕ 🍷 🍻 🍕 🍔 🍫 🌹 🌸 💐 🎶 🎵 🎧 📸 💯 ✅ ❌ ❓ ❗ 💤 💬 🗯️ 🙃 🫠 🤞"]
].map(([ad,s])=>[ad,s.split(" ").filter(Boolean)]);
const bilgisayarMi=()=>!!(window.matchMedia&&matchMedia("(hover: hover) and (pointer: fine)").matches);
// iPad ve diğer tabletler (20 Aralık 2026): iPad'e bağlı klavyenin emoji penceresinden seçilen emoji kutuya düşmüyordu (Berkem'in videosu).
// Tablette de Kulis'in kendi emoji butonu gösterilir; telefonlarda gösterilmez (telefon klavyesinin emoji tuşu çalışıyor).
const tabletMi=()=>{try{return (navigator.maxTouchPoints||0)>1&&Math.min(screen.width,screen.height)>=600}catch(e){return false}};
function emojiDugme(){
  const t=$("#mIn");if(!t||t.disabled||!(bilgisayarMi()||tabletMi())||$("#emoB"))return;
  const b=document.createElement("button");b.type="button";b.id="emoB";b.className="tb";b.setAttribute("aria-label","Emoji ekle");b.setAttribute("aria-expanded","false");
  b.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M8.5 14.5s1.3 2 3.5 2 3.5-2 3.5-2"/><circle cx="9" cy="10" r=".9" fill="currentColor"/><circle cx="15" cy="10" r=".9" fill="currentColor"/></svg>';
  t.before(b);
  b.addEventListener("mousedown",e=>e.preventDefault());// yazı kutusu odağı kaybetmesin
  b.addEventListener("pointerdown",e=>{if(e.pointerType!=="mouse")e.preventDefault()});
  b.onclick=()=>{$("#emoPanel")?emojiKapat():emojiAc()};
}
function emojiAc(){
  const comp=$("#chatIn>.composer");if(!comp||$("#emoPanel"))return;
  const p=document.createElement("div");p.id="emoPanel";p.className="emo-panel";p.setAttribute("role","dialog");p.setAttribute("aria-label","Emoji seç");
  p.innerHTML=EMOJI_GRUP.map(([ad,l])=>`<div class="emo-b">${ad}</div><div class="emo-l">${l.map(e=>`<button type="button" data-emo="${e}" aria-label="${e}">${e}</button>`).join("")}</div>`).join("");
  comp.prepend(p);const b=$("#emoB");if(b)b.setAttribute("aria-expanded","true");
  p.addEventListener("mousedown",e=>e.preventDefault());
  p.addEventListener("pointerdown",e=>{if(e.pointerType!=="mouse"&&e.target.closest("[data-emo]"))e.preventDefault()});
  p.addEventListener("click",e=>{const x=e.target.closest("[data-emo]");if(!x)return;const t=$("#mIn");if(!t)return;
    const e2=x.dataset.emo,a=t.selectionStart??t.value.length,z=t.selectionEnd??t.value.length;
    if((t.value.slice(0,a)+e2+t.value.slice(z)).length>(+t.maxLength>0?+t.maxLength:500))return;
    // iPad Safari'de setRangeText bazen hiçbir şey eklemiyordu: değer doğrudan yazılır, imleç emojinin sonuna konur (20 Aralık 2026)
    const v0=t.value;t.value=v0.slice(0,a)+e2+v0.slice(z);const yer=a+e2.length;try{t.focus({preventScroll:true})}catch(x){t.focus()}try{t.setSelectionRange(yer,yer)}catch(x){}
    t.dispatchEvent(new Event("input",{bubbles:true}))});
}
function emojiKapat(){const p=$("#emoPanel");if(p)p.remove();const b=$("#emoB");if(b)b.setAttribute("aria-expanded","false")}
document.addEventListener("pointerdown",e=>{if(!$("#emoPanel"))return;if(e.target.closest&&e.target.closest("#emoPanel,#emoB"))return;emojiKapat()},true);
window.addEventListener("keydown",e=>{if(e.key==="Escape"&&$("#emoPanel")){emojiKapat();e.stopImmediatePropagation();e.preventDefault()}},true);
{const dcE=drawChat;drawChat=function(){const r=dcE.apply(this,arguments);try{emojiDugme();if(!$("#emoB"))emojiKapat()}catch(e){}return r}}
{const ccE=closeChat;closeChat=function(){emojiKapat();return ccE.apply(this,arguments)}}

/* Teşhis (20 Aralık 2026): mesaj kutusuna emoji gelmek üzereyken (beforeinput) değer değişmezse sessizce kaydedilir.
   iPad'in klavye emoji penceresinin neden emojiyi kutuya koymadığını görmek için; kişiye bir şey gösterilmez. */
document.addEventListener("beforeinput",e=>{
  const t=e.target;if(!t||t.id!=="mIn")return;const d=e.data||"";if(!/\p{Extended_Pictographic}/u.test(d))return;
  const v0=t.value,odak=document.activeElement===t;
  setTimeout(()=>{if(!t.isConnected||t.value!==v0)return;
    try{track("emoji_eklenmedi",{it:String(e.inputType||""),iptal:e.defaultPrevented?1:0,odak:odak?1:0,tablet:tabletMi()?1:0,ua:navigator.userAgent.slice(0,120)})}catch(x){}},400)},true);
