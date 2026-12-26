/* ============ MESAJ İSTEKLERİ ============
   Mesajlar sekmesinin üstünde "Mesaj istekleri" tuşu. Dokununca istekler listelenir, birine dokununca mesajın tamamı açılır.
   İsteği okumak karşı tarafa "görüldü" olarak GİTMEZ (seen alanına hiç yazılmaz). Altta Reddet (tek dokunuş, istek ve mesajı silinir) / Kabul et.
   Kabul ve red mevcut KDB.acceptChat / KDB.declineChat ile yapılır: kurallar ve veritabanı aynı kalır. */
let ISTEK_ACIK=null;// açık isteğin kimliği (cid ya da demo için kullanıcı)
const ISTEK_IC='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 13.5V18a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-4.5"/><path d="M4 13.5 6.6 6.3A2 2 0 0 1 8.5 5h7a2 2 0 0 1 1.9 1.3l2.6 7.2"/><path d="M4 13.5h4.2l1.3 2.2h5l1.3-2.2H20"/></svg>';
const istekAnahtar=r=>r.cid||("demo:"+r.u);
function istekZaman(ts){if(!ts)return "";const g=gunYazi(ts);return g==="Bugün"?SAAT_FMT(ts):g}
// gösterilebilen istekler: sayaç da liste de bunu kullanır, sayı ile açılan liste hep aynı olsun
function istekListesi(){return (state.requests||[]).filter(r=>r&&U[r.u])}
function istekSatiriHTML(){
  const l=istekListesi(),n=l.length,ilk=l.slice(0,3);
  return `<button class="row istek-row${n?" var":""}" id="istekRow" aria-label="Mesaj istekleri${n?`, ${n} bekleyen`:""}">
    <span class="istek-ic">${n?`<span class="istek-avs">${ilk.map(r=>av(r.u,28,true)).join("")}</span>`:ISTEK_IC}</span>
    <span class="t"><b>Mesaj istekleri</b><div>${n?`${n} kişi sana yazmak istiyor`:"Bekleyen istek yok"}</div></span>
    <span class="meta">${n?`<span class="istek-say">${n>99?"99+":n}</span>`:""}<span class="istek-ok">${IC.chev}</span></span></button>`;
}
function showIstekler(kim){
  if(kim){const r=state.requests.find(x=>x.u===kim);if(r){istekAc(r);return}}
  ISTEK_ACIK=null;if(REMOTE&&window.KDB&&KDB.stopMsgs)KDB.stopMsgs();
  const l=istekListesi().sort((a,b)=>(b.ts||0)-(a.ts||0));
  openSheet(`<h2>Mesaj istekleri</h2><p class="muted istek-bilgi">İstekleri okuman karşı tarafa görünmez. Kabul edersen sohbet açılır ve yazışmaya başlarsınız.</p>
    ${l.length?`<div class="istek-liste">${l.map(r=>{const u=U[r.u]||{n:"kullanıcı",s:"koc"};return `<button class="row istek-li" data-istek="${esc(istekAnahtar(r))}">${av(r.u,46)}<span class="t"><b>${esc(u.n)}${pb(r.u)} <span class="muted istek-burc">${Z[u.s]?Z[u.s].n:""}</span></b><div>${esc(r.first||"Mesaj")}</div></span><span class="meta"><small class="muted">${istekZaman(r.ts)}</small><span class="dot"></span></span></button>`}).join("")}</div>`
      :`<div class="istek-bos">${ISTEK_IC}<b>Şu an bekleyen istek yok</b><span class="muted">Biri sana yazmak istediğinde burada görürsün.</span></div>`}`);
  $("#sheet").querySelectorAll("[data-istek]").forEach(b=>b.onclick=()=>{const r=state.requests.find(x=>istekAnahtar(x)===b.dataset.istek);if(r)istekAc(r);else showIstekler()});
}
function istekAc(r){
  const anahtar=istekAnahtar(r),u=U[r.u]||{n:"kullanıcı",s:"koc"};ISTEK_ACIK=anahtar;
  let mesajlar=[{me:false,t:r.first||"",ts:r.ts||0}];
  const ciz=()=>{if(ISTEK_ACIK!==anahtar)return;
    GUN_SON=null;// gün ayracı bu listede baştan hesaplansın
    const ic=mesajlar.map(m=>msgHTML(m,false)).join("");
    const kutu=$("#istekMsgs");if(kutu){kutu.innerHTML=ic;return}
    openSheet(`<div class="istek-ust"><button class="istek-geri" id="istekGeri" aria-label="İsteklere dön">${IC.back}<span>İstekler</span></button></div>
      <button class="istek-kim" data-prof="${esc(r.u)}" aria-label="${esc(u.n)} profilini aç">${av(r.u,52)}<span class="t"><b>${esc(u.n)}${pb(r.u)}</b><small class="muted">${Z[u.s]?Z[u.s].n:""} · Profili gör</small></span><span class="istek-ok">${IC.chev}</span></button>
      ${r.from?`<div class="origin istek-origin"><small>Bu itirafın üzerinden yazdı</small><q>“${esc(r.from)}”</q></div>`:`<div class="origin istek-origin"><small>Profilin üzerinden yazdı</small></div>`}
      <div class="msgs istek-msgs" id="istekMsgs">${ic}</div>
      <p class="muted istek-not">${esc(u.n)} bu mesajı okuduğunu görmez. Kabul edersen sohbet açılır. Reddedersen istek silinir ve 30 gün sana yeniden yazamaz.</p>
      <div class="istek-btn"><button class="btn line" id="istekRed">Reddet</button><button class="btn" id="istekKabul">Kabul et</button></div>
      <button class="lnk istek-engel" data-block="${esc(r.u)}">Engelle ya da şikâyet et</button>`);
    $("#istekGeri").onclick=()=>showIstekler();
    const red=$("#istekRed"),kabul=$("#istekKabul");
    red.onclick=()=>istekKarar(r,false,red,kabul);// tek dokunuşta silinir (sunucu mesajları ve dosyaları da temizler)
    kabul.onclick=()=>istekKarar(r,true,red,kabul);
  };
  ciz();
  if(REMOTE&&r.cid&&window.KDB&&KDB.listenMsgs){
    // sadece okur: KDB.seen çağrılmaz, yerel "görüldü" kaydı da tutulmaz → karşı taraf okunduğunu görmez
    KDB.listenMsgs(r.cid,list=>{if(ISTEK_ACIK!==anahtar)return;const yeni=list.filter(m=>!m.mod&&!m.sil).map(m=>({me:m.uid===R.uid,t:m.t,ts:m.ts,kind:m.tek?"tek":m.img?"img":m.aud?"voice":m.g?"gif":undefined,src:m.img||m.aud,g:m.g||null,dur:m.dur,acildi:m.tek&&!m.img?1:0}));if(yeni.length){mesajlar=yeni;ciz()}});
  }
}
function istekKarar(r,ok,red,kabul){
  if(ok&&!state.premium&&state.chats.length>=FREE_CHATS){showPremium("sohbet");return}
  red.disabled=kabul.disabled=true;(ok?kabul:red).textContent=ok?"Açılıyor…":"Siliniyor…";
  const bitir=()=>{ISTEK_ACIK=null;if(REMOTE&&window.KDB&&KDB.stopMsgs)KDB.stopMsgs()};
  const hata=e=>{red.disabled=kabul.disabled=false;red.textContent="Reddet";kabul.textContent="Kabul et";toast(typeof writeErr==="function"?writeErr(e,"istekKarar"):"Olmadı, tekrar dene")};
  if(!REMOTE){// demo
    const i=state.requests.indexOf(r);if(i>=0)state.requests.splice(i,1);bitir();closeSheet();
    if(ok){state.chats.unshift({u:r.u,from:r.from,msgs:[{me:false,t:r.first}],status:"open",unread:false});state.tab="mesajlar";render();openChat(0)}
    else{render();toast("İstek silindi")}
    return}
  if(!ok){KDB.declineChat(r.cid).then(()=>{bitir();state.requests=(state.requests||[]).filter(x=>istekAnahtar(x)!==istekAnahtar(r));/* liste sunucudan geç gelirse reddedilen istek yeniden görünmesin (25 Aralık 2026) */toast("İstek silindi. 30 gün sana yeniden yazamaz.");istekListesi().length?showIstekler():closeSheet()}).catch(hata);return}
  KDB.acceptChat(r.cid).then(()=>{
    try{KDB.notify(r.u,"dm","mesaj isteğini kabul etti",{chat:R.uid})}catch(e){}
    bitir();closeSheet();state.tab="mesajlar";render();
    // sohbet listesi sunucudan güncellenince doğrudan sohbete gir
    let say=0;const bak=()=>{const i=state.chats.findIndex(c=>c.id===r.cid);if(i>=0){openChat(i);return}if(++say<30)setTimeout(bak,150);else toast("Sohbet açıldı")};bak();
  }).catch(hata);
}
// sayfa kapanınca istek mesajlarını dinlemeyi bırak
{const csI=closeSheet;closeSheet=function(){if(ISTEK_ACIK!==null){ISTEK_ACIK=null;try{if(REMOTE&&window.KDB&&KDB.stopMsgs&&openIdx<0)KDB.stopMsgs()}catch(e){}}return csI.apply(this,arguments)}}
// istek listesi açıkken yeni istek gelir ya da biri silinirse liste tazelensin; açık istek geri çekildiyse uyar
{const rI=render;render=function(){const r=rI.apply(this,arguments);try{
  if($("#scrim").classList.contains("open")){
    if(ISTEK_ACIK!==null&&!state.requests.some(x=>istekAnahtar(x)===ISTEK_ACIK)&&$("#istekMsgs")){const k=$("#istekKabul");if(k&&!k.disabled){toast("Bu istek artık yok");showIstekler()}}
    else if(ISTEK_ACIK===null&&$("#sheet .istek-liste,#sheet .istek-bos")){const ac=[...$("#sheet").querySelectorAll("[data-istek]")].map(b=>b.dataset.istek).join(),yeni=state.requests.map(istekAnahtar).sort().join();if(ac.split(",").sort().join()!==yeni)showIstekler()}
  }
}catch(e){}return r}}
document.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest("#istekRow");if(b){e.preventDefault();showIstekler()}});
