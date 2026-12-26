/* ============ MEDYA ÖNİZLEME (WhatsApp gibi, 11 Aralık 2026) ============
   1) Fotoğraf: seçince hemen gitmez. Tam ekran önizleme açılır: fotoğraf, "Açıklama ekle…" kutusu, gönder düğmesi, kapat.
      Açıklama, fotoğrafın altında mesajın yazısı olarak görünür (aynı içerik filtresinden geçer).
   2) Sesli mesaj: h11-ses.js
   Eski davranışın yerine geçer (sendPhotoRemote). Her şey try/catch içinde: hata olursa eski akış çalışır. */

/* ---------- açıklamalı fotoğrafın baloncuğu ---------- */
{const mhO=msgHTML;msgHTML=function(m,lk){
  let h=mhO(m,lk);
  try{if(m&&m.kind==="img"&&m.src&&!lk&&!m.mod&&!m.sil&&m.t){const i=h.lastIndexOf("</div>");if(i>0){h=h.slice(0,i)+`<div class="m-cap">${esc(m.t)}</div>`+h.slice(i);h=h.replace(/class="m(?= )/,'class="m capli')}}}catch(e){}
  return h}}

/* ---------- 1) Fotoğraf önizleme ---------- */
const sendPhotoRemoteEski=sendPhotoRemote;
sendPhotoRemote=function(c){
  try{
    if(!picker){picker=document.createElement("input");picker.type="file";picker.hidden=true;document.body.appendChild(picker)}
    picker.accept="image/*";
    picker.onchange=()=>{const f=picker.files[0];picker.value="";if(!f)return;
      if(!f.type.startsWith("image/")){toast("Lütfen bir fotoğraf seç");return}
      fotoOnizle(c,f)};
    fotoKaynak(()=>picker.click(),b=>fotoOnizle(c,b));// g5-kamera.js
  }catch(e){sendPhotoRemoteEski(c)}
};
function fotoOnizle(c,f){
  const eski=$("#mdOn");if(eski)eski.remove();
  // (22 Aralık 2026, "fotoğraf gönderince donuyor") Telefon fotoğrafı 12 megapiksel: önizlemede ve sohbet balonunda asıl dosya duruyordu,
  // her biri ~48 MB hafıza yiyip telefonu donduruyordu. Artık seçilince bir kez küçültülür; önizleme, balon ve yükleme küçük hâli kullanır.
  const u=U[c.u]||{};let src=null,kucuk=null,git=null,kapandi=false;
  const g=document.createElement("div");g.id="mdOn";g.className="md-on";g.setAttribute("role","dialog");g.setAttribute("aria-modal","true");g.setAttribute("aria-label","Fotoğraf önizleme");
  g.innerHTML=`<div class="md-ust"><button class="md-x" id="mdX" aria-label="Kapat">${IC.close}</button><span class="md-kime">${esc(u.n||"")}</span></div>
    <div class="md-gorsel md-hazirlik"><span class="md-don" role="status" aria-label="Fotoğraf hazırlanıyor"></span><img alt="Gönderilecek fotoğraf" hidden></div>
    <div class="md-alt"><p class="warn md-uyari" id="mdW" hidden></p><div class="md-satir"><button class="md-tek" id="mdTek" aria-pressed="false" aria-label="Tek görünümlük gönder" title="Tek görünümlük">${typeof TEK_IC!=="undefined"?TEK_IC:"1"}</button><textarea id="mdT" rows="1" maxlength="1000" placeholder="Açıklama ekle…" aria-label="Açıklama"></textarea>
      <button class="md-gonder" id="mdG" aria-label="Gönder">${IC.send||'<svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor"><path d="M3 20.5V14l9-2-9-2V3.5L22 12z"/></svg>'}</button></div></div>`;
  document.body.appendChild(g);
  // önizlemedeki fotoğrafın oranı: sohbete düşen geçici balon baştan doğru boyda açılsın (e4-sohbet-sabit.js)
  shrinkImg(f).then(b=>{if(kapandi&&!git)return;kucuk=b;src=URL.createObjectURL(b);try{fotoOranKaydet(src,b._w,b._h)}catch(e){}
    const oi=g.querySelector(".md-gorsel img"),ku=g.querySelector(".md-gorsel");oi.src=src;oi.hidden=false;ku.classList.remove("md-hazirlik");const d=ku.querySelector(".md-don");if(d)d.remove();if(git)git()})
  .catch(()=>{git=null;const ku=g.querySelector(".md-gorsel");if(ku){ku.classList.remove("md-hazirlik");ku.innerHTML=""}const w=g.querySelector("#mdW"),b=g.querySelector("#mdG");if(w){w.textContent="Bu fotoğraf açılamadı. Başka bir fotoğraf seç.";w.hidden=false}if(b){b.disabled=true;b.classList.remove("md-bekle")}if(!g.isConnected)toast("Fotoğraf açılamadı, gönderilmedi")});
  const kapat=()=>{kapandi=true;git=null;g.remove();if(src)URL.revokeObjectURL(src);removeEventListener("keydown",esk,true)};
  const esk=e=>{if(e.key==="Escape"){e.stopPropagation();kapat()}};addEventListener("keydown",esk,true);
  $("#mdX").onclick=kapat;
  let tek=false;const tb=$("#mdTek");
  tb.onclick=()=>{tek=!tek;tb.classList.toggle("on",tek);tb.setAttribute("aria-pressed",tek?"true":"false");
    const tt=$("#mdT");tt.disabled=tek;tt.placeholder=tek?"Açıklama eklenmez":"Açıklama ekle…";if(tek)tt.value="";
    toast(tek?"Tek görünümlük: karşı taraf fotoğrafı sadece bir kez açabilir":"Tek görünümlük kapandı")};
  const t=$("#mdT");t.oninput=()=>{t.style.height="auto";t.style.height=Math.min(120,t.scrollHeight)+"px";$("#mdW").hidden=true};
  t.onkeydown=e=>{if(e.key==="Enter"&&!e.shiftKey&&!matchMedia("(pointer:coarse)").matches){e.preventDefault();$("#mdG").click()}};
  $("#mdG").onclick=()=>{
    const v=tek?"":t.value.trim(),w=$("#mdW");
    if(v){const mc=modCheck(v,"mesaj");if(mc){w.textContent=mc.replace(/<[^>]+>/g,"");w.hidden=false;return}
      const bad=contactBlock(v);if(bad){w.textContent=`Açıklamada ${bad} paylaşılamaz.`;w.hidden=false;return}}
    // küçültme bitmediyse (büyük fotoğraf, ~1 sn) biter bitmez kendiliğinden gider
    const gonder=()=>{git=null;kapandi=true;g.remove();removeEventListener("keydown",esk,true);
    const tmp=tek?{me:true,kind:"tek",src:null,t:"",sending:true}:{me:true,kind:"img",src,t:v,sending:true};
    // (21 Aralık 2026) yüklenirken gelen mesajlar fotoğrafı ekrandan silmesin; gidemezse "Tekrar dene" ile kalsın (e8-mesaj-kuyrugu.js)
    medyaGidenEkle(c,tmp);c.msgs.push(tmp);drawChat();if(typeof sohbetEnAlta==="function")sohbetEnAlta();
    // (21 Aralık 2026) mesaj kimliği baştan alınır, fotoğraf cihaza kaydedilir: yüklenirken uygulama kapanırsa açılınca kaldığı yerden gider (e10)
    try{tmp.kid=KDB.yeniMesajId?KDB.yeniMesajId(c.id):null}catch(x){}
    try{if(typeof medyaKaliciKaydet==="function")medyaKaliciKaydet({k:tmp.mk,uid:R.uid,cid:c.id,kid:tmp.kid,f:kucuk,v,tek,at:Date.now()})}catch(x){}
    medyaGonderCalis(c,tmp,kucuk,v,tek,null,src)};
    if(kucuk)gonder();else{git=gonder;const b=$("#mdG");b.disabled=true;b.classList.add("md-bekle")}};
  setTimeout(()=>{if(!matchMedia("(pointer:coarse)").matches)t.focus()},50);
}

/* ---------- 3) Klavyeden yüz ifadesi → emoji (bilgisayarda WhatsApp gibi) ----------
   ":D" ":)" ":(" ";)" gibi yazılınca, arkasından boşluk gelince ya da gönderirken emojiye döner.
   Sadece kelime başında/boşluktan sonra çalışır: bağlantılar (http://) ve saat (10:30) bozulmaz. */
const EMO_HARITA=[[":'(","😢"],[":-D","😄"],[":D","😄"],["xD","😆"],["XD","😆"],[":-)","🙂"],[":)","🙂"],[":-(","🙁"],[":(","🙁"],[";-)","😉"],[";)","😉"],
  [":P","😛"],[":p","😛"],[":O","😮"],[":o","😮"],[":*","😘"],["<3","❤️"],[":|","😐"],["^^","😊"],["B)","😎"]];
const EMO_RE=new RegExp("(^|\\s)("+EMO_HARITA.map(([k])=>k.replace(/[.*+?^${}()|[\]\\]/g,"\\$&")).join("|")+")(?=\\s|$)","g");
function emojiyeCevir(v,sonuTamam){
  // sonuTamam=false iken metnin en sonundaki ifade (henüz yazılıyor olabilir: ":D" → ":DD") çevrilmez
  return v.replace(EMO_RE,(m,on,k,i)=>{if(!sonuTamam&&i+m.length===v.length)return m;const e=EMO_HARITA.find(x=>x[0]===k);return on+(e?e[1]:k)})}
function emojiKutusu(t,sonuTamam){
  if(!t||typeof t.value!=="string")return;const v=t.value,y=emojiyeCevir(v,sonuTamam);if(y===v)return;
  const imlecSondan=v.length-(t.selectionEnd??v.length);t.value=y;
  try{const p=Math.max(0,y.length-imlecSondan);t.setSelectionRange(p,p)}catch(e){}
  t.dispatchEvent(new Event("input",{bubbles:true}))}
const emoKutu=el=>el&&(el.id==="mIn"||el.id==="mdT");
addEventListener("input",e=>{if(emoKutu(e.target)&&e.inputType&&/insert/.test(e.inputType))emojiKutusu(e.target,false)},true);
addEventListener("keydown",e=>{if(e.key==="Enter"&&!e.shiftKey&&emoKutu(e.target))emojiKutusu(e.target,true)},true);
addEventListener("pointerdown",e=>{const b=e.target.closest&&e.target.closest("#mGo,#mdG");if(b)emojiKutusu($(b.id==="mGo"?"#mIn":"#mdT"),true)},true);
addEventListener("click",e=>{const b=e.target.closest&&e.target.closest("#mGo,#mdG");if(b)emojiKutusu($(b.id==="mGo"?"#mIn":"#mdT"),true)},true);

/* fotoğrafı yükle + gönder (önizlemeden ve yarım kalan gönderimden ortak). url0: daha önce yüklenmişse tekrar yüklenmez */
function medyaGonderCalis(c,tmp,f,v,tek,url0,src){
  let blob=null,url=url0||null;
  const gonder=async()=>{
    try{
      if(!url){if(!blob)blob=await shrinkImg(f);url=await KDB.upload("m",blob,"jpg");
        try{if(typeof medyaKaliciGuncelle==="function")medyaKaliciGuncelle(tmp.mk,{url})}catch(x){}
        if(!tek&&src)try{fotoOranKaydet(src,blob._w,blob._h);fotoYerelBagla(url,src)}catch(x){}}
      await KDB.sendMedia(c.id,tek?{img:url,tek:true}:v?{img:url,t:v}:{img:url},()=>medyaGidenCikar(c,tmp),tmp.kid);
      try{if(typeof medyaKaliciSil==="function")medyaKaliciSil(tmp.mk)}catch(x){}
      mediaSent(c);track(tek?"foto_gonder_tek":"foto_gonder"+(v?"_aciklama":""))}
    catch(e){medyaGidenHata(c,tmp,gonder);track("foto_gidemedi")}};
  gonder();
}
