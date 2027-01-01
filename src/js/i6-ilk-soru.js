/* ============ KAYITTAN SONRA İLK SORU (1 Ocak 2027) ============
   Berk: "ok başka şeyleri bozma". Üye olanların üçte birinden fazlası hiç itiraf yazmadan kalıyordu, boş kutuya ne yazacağını bulamıyordu.
   Kayıt biter bitmez o günün sorusu çıkar. Cevap ilk itirafı sayılır, itiraf kapısı açılır. Bildirim adımı (55-bildirim-iste.js) bundan sonra gelir.
   - "Şimdi değil", geri tuşu ve Esc akışa geçirir; kurallar değişmez, ekran bir daha çıkmaz.
   - Astroloğa soru yazıp üye olan, ekip ve yayında itirafı olan görmez.
   - Gönderme takılsa bile "Şimdi değil" basılır kalır, kimse bu ekranda kilitlenmez. Ekran açılamazsa doğrudan bildirim adımına geçilir.
   Otomatik testlerde kulis_iks_test=1 ile açılır. Test: tests/site/ilk-soru.mjs */
const IKS_MIN=3;
function iksUygun(){
  try{if(navigator.webdriver&&localStorage.getItem("kulis_iks_test")!=="1")return false}catch(e){return false}
  return REMOTE&&!!R.uid&&!!state.me&&!(state.myPosts||[]).length&&R.admin!==true&&R.isMod!==true
    &&!(typeof akBekleyenOku==="function"&&akBekleyenOku())&&!document.querySelector(".cf-scrim,#perdeOv")&&!(typeof CALL!=="undefined"&&CALL.id)}
function ilkSoruAc(){return new Promise(bitti=>{
  const q=todayQ().t,g=document.createElement("div");let kapandi=false,gidiyor=false;
  g.className="cf-scrim bl-scrim iks";g.id="iks";g.setAttribute("role","dialog");g.setAttribute("aria-modal","true");g.setAttribute("aria-labelledby","iksS");
  g.innerHTML=`<div class="cf"><p class="iks-h">Hoş geldin ${esc(state.me.n)}</p><h2 id="iksS">${esc(q)}</h2>
    <p class="muted">Günün sorusu. Bir iki kelime de yeter. Yazınca beğenmek, yorum yapmak ve mesajlaşmak sana açılır.</p>
    <div class="box big"><textarea id="iksT" maxlength="500" aria-labelledby="iksS" placeholder="Cevabın…"></textarea></div>
    <div class="iks-k">${av("me",32)}<span>Akışta <b>${esc(state.me.n)}</b> adıyla görünür. Gerçek adını üyeler görmez.</span></div>
    <div id="iksU" role="alert"></div>
    <button class="btn wide" id="iksGo" type="button" disabled>Cevabımı paylaş</button>
    <button class="iks-n" id="iksN" type="button">Şimdi değil</button></div>`;
  const kapat=()=>{if(kapandi)return;kapandi=true;try{document.activeElement&&document.activeElement.blur()}catch(e){}g.remove();bitti()};
  document.body.appendChild(g);
  {const t=$("#toast");if(t)t.classList.remove("show")}
  const t=$("#iksT"),go=$("#iksGo"),uyar=m=>{const u=$("#iksU");if(u)u.innerHTML=m?`<p class="warn">${m}</p>`:""};
  track("ilk_soru_gor");
  t.oninput=()=>{uyar("");if(!gidiyor)go.disabled=t.value.trim().length<IKS_MIN};
  $("#iksN").onclick=()=>{track("ilk_soru_sonra");kapat()};
  go.onclick=()=>{
    const v=t.value.trim();if(gidiyor||v.length<IKS_MIN)return;
    const b=contactBlock(v);if(b){uyar(`İtiraflarda ${b} paylaşılamaz.`);return}
    const mc=modCheck(v,"itiraf");if(mc){uyar(mc);return}
    gidiyor=true;go.disabled=true;t.readOnly=true;go.textContent="Paylaşılıyor…";
    const gonder=()=>KDB.addPost({t:v,cat:"soru",q},authorSnap());
    gonder().catch(async e=>{if(!e||e.code!=="permission-denied")throw e;await new Promise(r=>setTimeout(r,1500));return gonder()}).then(()=>{
      const acik=!kapandi;kapat();try{KDB.logAccess&&KDB.logAccess("itiraf")}catch(e){}
      track("itiraf_yazildi",{kategori:"soru",ilk:1});
      if(acik&&state.tab==="akis"){state.cat="hepsi";state.sort="yeni";render();scrollTo(0,0)}
      toast("Cevabın akışta paylaşıldı");
    },e=>{
      // kayda üyenin adı ve yazdığı girmez
      const red=e&&e.code==="permission-denied";if(red)try{reportError(`ilk soru cevabı reddedildi: uzunluk=${v.length}`,"itiraf")}catch(x){}
      if(kapandi)return;gidiyor=false;t.readOnly=false;go.textContent="Cevabımı paylaş";go.disabled=t.value.trim().length<IKS_MIN;
      uyar(red?"Cevabın gönderilemedi. İçinde engellenen bir kelime olabilir, birkaçını değiştirip tekrar dene.":"Cevabın gönderilemedi. İnternetini kontrol edip tekrar dene.")})};
  {const c=g.querySelector(".cf");c.tabIndex=-1;setTimeout(()=>{try{(matchMedia("(hover:hover) and (pointer:fine)").matches?t:c).focus({preventScroll:true})}catch(x){}},60)}
})}
// Kaydın son adımı (38-perde.js) bildirimAdimi'ni çağırır: önce soru, o kapanınca bildirim.
{const ba=bildirimAdimi;bildirimAdimi=async function(){
  try{if(iksUygun()){R.bldKayit=true;popupKullan();closeSheet();await ilkSoruAc()}}
  catch(e){console.warn("ilkSoru",e);const g=$("#iks");if(g)g.remove();try{reportError("ilk soru ekranı açılamadı: "+String(e&&e.message||e).slice(0,200),"kayit")}catch(x){}}
  finally{R.bldKayit=false}
  return ba.apply(this,arguments)}}
