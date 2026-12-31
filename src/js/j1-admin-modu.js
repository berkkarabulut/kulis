/* ============ ADMİN MODU (31 Aralık 2026) ============
   Berk: adminler Profilim'in üstündeki anahtarla "Kulis Admini - Ad" hesabına geçer. Admin hesabındayken yorum ve Kulis FM mesajı o adla gider,
   itiraf yazılmaz, yerine akışa duyuru konur. Şahsi takma ad hiçbir yerde görünmez (sunucu tarafı: functions/admin-modu.js).
   - Sadece yönetici (R.admin). Üye ve moderatörde anahtar çizilmez, mod açılamaz; sunucu da kabul etmez.
   - Üyenin gördüğü tek şey: altın çerçeveli admin yorumu ve mesajı, adına dokununca açılan sade pencere, akıştaki duyuru kartı.
   - Var olan ekranların kodu değişmedi: buradaki sarmalar mod kapalıyken eskisini aynen çağırır.
   Görünüm: css/91-admin-modu.css. Test: tests/site/admin-modu.mjs, tests/sunucu/admin-modu.cjs */
const AM={on:false,n:"",id:"",v:null,sure:"ay",bekle:false,taslak:"",gun:1,tel:false,sakla:{}},AM_K="kulis_admin_modu";
const amMi=()=>AM.on&&REMOTE&&R.admin===true&&!!state.me;
const AM_KID=/^kulisadmin[a-f0-9]{8}$/;
const amSvg=(d,w=18)=>`<svg viewBox="0 0 24 24" width="${w}" height="${w}" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const AM_KAL='<path d="M12 3l7.5 3v5.5c0 4.6-3.1 7.9-7.5 9.5-4.4-1.6-7.5-4.9-7.5-9.5V6z"/>',AM_KOK=AM_KAL+'<path d="M8.8 12l2.3 2.3 4.2-4.4"/>',AM_SES='<path d="M4 10v4h3l8 4.5v-13L7 10zM18.5 9.5a4 4 0 0 1 0 5M8 14.5l1.2 5h2.3l-1-4"/>';
const amAv=(k="")=>`<span class="am-av ${k}">${amSvg(AM_KOK,20)}</span>`;
function amHata(e){const k=String(e&&e.code||"").replace("functions/",""),m=String(e&&e.message||"");
  return k==="resource-exhausted"?"Çok hızlı gidiyorsun, birkaç saniye sonra tekrar dene":m==="kelime"?"Yazında izin verilmeyen bir kelime var":m==="kapali"?"Yayın kapalı, şu an yazılamıyor":k==="permission-denied"?"Bu iş için yetkin yok":m==="uzunluk"?"Yazının uzunluğu uygun değil":k==="not-found"?"Bu itiraf silinmiş":"Olmadı, internetini kontrol edip tekrar dene"}

/* ---- Aç, kapat ---- */
function amYaz(){try{AM.on?localStorage.setItem(AM_K,JSON.stringify({uid:R.uid,id:AM.id,n:AM.n})):localStorage.removeItem(AM_K)}catch(e){}}
function amUygula(){
  const on=amMi(),h=document.documentElement;h.classList.toggle("adm-mod",on);
  const c=$("#confessBtn"),b=$('.nav-in [data-tab="ben"]'),m=$('.nav-in [data-tab="mesajlar"]');
  if(on===!!AM.sakla.c)return;
  if(on){AM.sakla={c:c.innerHTML,b:b.innerHTML};c.innerHTML=amSvg(AM_SES)+"Duyuru";b.innerHTML=amSvg(AM_KAL)+"Admin"}
  else{c.innerHTML=AM.sakla.c;b.innerHTML=AM.sakla.b;AM.sakla={}}
  m.childNodes.forEach(x=>{if(x.nodeType===3&&x.textContent.trim())x.textContent=on?"Destek":"Mesajlar"});
}
function amCiz(){amUygula();closeSheet();if(typeof AKC!=="undefined")AKC.kirli=true;render();if(typeof amDuyuruCiz==="function")amDuyuruCiz()}
async function amAc(){
  if(AM.bekle||R.admin!==true)return;AM.bekle=true;
  try{let v=await KDB.adminModu("ben");
    if(v.yeni){const a=await amAdSor("");if(a===null)return;v={...v,n:a.n,ad:a.ad}}
    AM.v=v;AM.id=v.id;AM.n=v.n;AM.on=true;amYaz();state.tab="ben";amCiz();toast(`Artık ${v.n} olarak yazıyorsun`)}
  catch(e){toast(amHata(e))}
  finally{AM.bekle=false;amAnahtar()}
}
function amKapat(sessiz){if(!AM.on)return;AM.on=false;AM.v=null;amYaz();amCiz();if(!sessiz)toast("Kendi hesabına döndün")}
// görünen ad: ilk açılışta sorulur, sonra admin profilinden değişir. null: vazgeçti
function amAdSor(eski){return new Promise(bitti=>{let son=null;
  openSheet(`<div class="am-ad"><h2>Üyeler adını nasıl görsün?</h2><p class="muted">Yorumlarında ve mesajlarında bu yazar. Takma adın hiçbir yerde görünmez.</p>
    <label for="amAdI">Adın</label><input id="amAdI" maxlength="20" autocomplete="off" value="${esc(eski||"")}"><p class="am-on" id="amOn"></p><p class="warn" id="amAdU" hidden></p>
    <button type="button" class="btn wide" id="amAdK">Kaydet</button></div>`);
  const i=$("#amAdI"),on=$("#amOn"),k=$("#amAdK"),u=$("#amAdU"),ciz=()=>{const v=i.value.replace(/\s+/g," ").trim();on.innerHTML=`Böyle görünecek: <b>Kulis Admini${v?" - "+esc(v):""}</b>`};
  i.oninput=ciz;ciz();
  k.onclick=async()=>{k.disabled=true;u.hidden=true;try{son=await KDB.adminModu("ad",{ad:i.value});closeSheet()}catch(e){k.disabled=false;u.hidden=false;u.textContent=String(e&&e.message)==="ad"?"Ad en az 2 harf olsun, sadece harf kullan. Boş bırakırsan sadece Kulis Admini yazar.":amHata(e)}};
  const t=setInterval(()=>{if($("#amAdI")===i&&$("#scrim").classList.contains("open"))return;clearInterval(t);bitti(son)},150)})}
function amAnahtar(){
  const cov=$("#view .pro-wrap .cover");if(!cov||!REMOTE)return;let b=$("#amSw");
  if(R.admin!==true||state.tab!=="ben"){if(b)b.remove();return}
  if(!b){b=document.createElement("button");b.type="button";b.id="amSw";b.className="am-sw";b.setAttribute("role","switch");b.setAttribute("aria-label","Admin modu");
    b.innerHTML=`${amSvg(AM_KAL,17)}<span>Admin</span><i aria-hidden="true"></i>`;b.onclick=()=>{if(AM.on)amKapat();else{b.setAttribute("aria-busy","true");amAc()}};cov.appendChild(b)}
  b.setAttribute("aria-checked",String(amMi()));if(!AM.bekle)b.removeAttribute("aria-busy");
}

/* ---- Admin profili ---- */
const AM_SON={ban:"ban",uyar:"uyarı",itirafSil:"itirafı silindi",yorumSil:"yorumu silindi",mesajSil:"mesajı silindi",fotoSil:"fotoğrafı silindi",profilSil:"profil yazısı silindi",astroSil:"astrolog sorusu silindi",sikSonuc:"şikâyet kapandı"};
const amSayi=o=>`<div class="am-sayi">${[["ban","ban"],["uyari","uyarı"],["silinen","silinen"],["sikayet","şikâyet"]].map(([k,a])=>`<div><b>${o[k]||0}</b><span>${a}</span></div>`).join("")}</div>`;
function amKarneHTML(v){
  if(!v)return `<p class="am-not">Sayıların geliyor…</p>`;
  const o=v[AM.sure]||{},s=Object.entries(o.seb||{}).sort((a,b)=>b[1]-a[1]),en=s.length?s[0][1]:1;
  const an=t=>new Date(t).toLocaleString("tr-TR",{timeZone:"Europe/Istanbul",day:"numeric",month:"long",hour:"2-digit",minute:"2-digit"});
  return `<div class="am-sure" role="group" aria-label="Süre"><button type="button" data-amsure="ay" aria-pressed="${AM.sure==="ay"}">Bu ay</button><button type="button" data-amsure="top" aria-pressed="${AM.sure==="top"}">Toplam</button></div>
    ${amSayi(o)}
    ${s.length?`<section class="am-kutu"><h3>Ban sebepleri</h3>${s.map(([a,n])=>`<div class="am-seb"><span>${esc(a)}</span><i aria-hidden="true"><i style="width:${Math.max(4,Math.round(n/en*100))}%"></i></i><b>${n}</b></div>`).join("")}</section>`:""}
    <section class="am-kutu"><h3>Son işlemler</h3>${(v.son||[]).length?v.son.map(x=>`<div class="am-is"><b>${esc(x.n||"Bir üye")}, ${x.x?esc(x.x)+" ":""}${AM_SON[x.k]||"işlem"}</b><small>${x.s?esc(x.s)+", ":""}${an(x.t)}</small></div>`).join(""):`<p class="am-not">Henüz işlem yok.</p>`}</section>
    <p class="am-not">Sayım 24 Aralık 2026'da başladı. Bu bölümü sadece adminler görür.</p>`}
function amSureBagla(kap,v,ciz){kap.querySelectorAll("[data-amsure]").forEach(b=>b.onclick=()=>{AM.sure=b.dataset.amsure;ciz()})}
function amProfil(){
  view.innerHTML=`<div class="pro-wrap am-pro"><div class="cover am-perde"></div><div class="am-bas">${amAv("buyuk")}<div><h2>${esc(AM.n)}</h2><button type="button" class="am-adb" id="amAdD">Adını değiştir</button></div></div>
    <button type="button" class="btn wide am-panel" id="amPanel">Yönetim panelini aç</button><div id="amKarne"></div></div>`;
  const ciz=()=>{const k=$("#amKarne");if(!k)return;k.innerHTML=amKarneHTML(AM.v);amSureBagla(k,AM.v,ciz)};ciz();
  $("#amPanel").onclick=()=>openAdmin();
  $("#amAdD").onclick=()=>amAdSor(AM.v?AM.v.ad:AM.n.replace(/^Kulis Admini( - )?/,"")).then(a=>{if(!a||!amMi())return;AM.n=a.n;if(AM.v)AM.v={...AM.v,n:a.n,ad:a.ad};amYaz();render()});
  amAnahtar();
  if(!AM.v||Date.now()-(AM.vAt||0)>6e4){AM.vAt=Date.now();KDB.adminModu("ben").then(v=>{AM.v=v;if(v.n&&v.n!==AM.n){AM.n=v.n;amYaz();if(amMi()&&state.tab==="ben")render()}ciz()}).catch(e=>{if(!AM.v){const k=$("#amKarne");if(k)k.innerHTML=`<p class="am-not">Sayılar alınamadı. ${amHata(e)}</p>`}})}
}
{const v0=vBen;vBen=function(){if(amMi()){amProfil();return}const r=v0.apply(this,arguments);try{amAnahtar()}catch(e){console.warn("admin-modu",e)}return r}}
// admin adına dokununca: üyeye sadece ad, yöneticiye sayılar da
function amPencere(id,n){
  openSheet(`<div class="am-pen"><div class="am-bas">${amAv("buyuk")}<div><h2>${esc(n)}</h2></div></div><div id="amPenK"></div></div>`);
  if(!(REMOTE&&R.admin===true&&AM_KID.test(id)))return;
  const kap=$("#amPenK");let v=null;const ciz=()=>{if(!kap.isConnected)return;kap.innerHTML=amKarneHTML(v);amSureBagla(kap,v,ciz)};ciz();
  KDB.adminModu("karne",{id}).then(x=>{v=x;ciz()}).catch(e=>{if(kap.isConnected)kap.innerHTML=`<p class="am-not">Sayılar alınamadı. ${amHata(e)}</p>`});
}

/* ---- Yorumlar ---- */
{const k0=anonKim;anonKim=function(c){return c&&c.adm?`<span class="who am-who">${amAv()}<span><button type="button" class="am-ad-b" data-admk="${esc(c.adm.id)}" data-admn="${esc(c.adm.n)}">${esc(c.adm.n)}</button><small>${c.ago||""}</small></span></span>`:k0.apply(this,arguments)}}
{const l0=cmListeHTML;cmListeHTML=function(p){let h=l0.apply(this,arguments);(p.cm||[]).forEach(c=>{if(c.adm)h=h.replace(`cm-anon" data-cid="${esc(String(c.id))}"`,`cm-adm" data-cid="${esc(String(c.id))}"`)});return h}}
// itirafın sahibi admin yorumunu silemez; yazan ve ekip silebilir
{const s0=cmSilebilir;cmSilebilir=function(p,c){return c&&c.adm?!!c.id&&!!(c.benim||R.admin||R.isMod):s0.apply(this,arguments)}}
{const p0=showPost;showPost=function(id){const r=p0.apply(this,arguments);if(amMi())try{amYorumKur(id)}catch(e){console.warn("admin-modu yorum",e)}return r}}
function amYorumKur(id){
  const g=$("#sheet #cmGo"),t=$("#cmIn"),p=postBul(id);if(!g||!t||!p)return;
  const kim=$("#sheet .cm-kim");if(kim){const n=$("#cmKimNot");if(n)n.remove();kim.outerHTML=`<p class="am-yaz">${esc(AM.n)} olarak yazıyorsun</p>`}
  $("#cmAv").innerHTML=amAv();t.placeholder="Yorum yaz";
  g.onclick=()=>{const v=t.value.trim();if(v.length<2||g.disabled)return;const mc=modCheck(v,"yorum");if(mc){$("#cmWarn").innerHTML=`<p class="warn">${mc}</p>`;return}
    g.disabled=true;const re=CM_DUR&&CM_DUR.re;
    KDB.adminModu("yorum",{pid:p.id,t:v,re:re&&re.id?{id:String(re.id)}:null}).then(()=>{track("yorum_admin");t.value="";if(CM_DUR&&CM_DUR.id===id){CM_DUR.v="";CM_DUR.re=null}toast("Yorumun gönderildi");if($("#sheet #cmIn")===t)showPost(id)})
      .catch(e=>{g.disabled=false;toast(amHata(e))})};
}

/* ---- Kulis FM sohbeti ---- */
{const c0=fmSohbetCiz;fmSohbetCiz=function(){c0.apply(this,arguments);try{(Array.isArray(FMS.liste)?FMS.liste:[]).forEach(m=>{if(!AM_KID.test(m.u||""))return;
  const s=document.querySelector(`#fmsListe .fm-s-m[data-id="${CSS.escape(m.id)}"]`),n=s&&s.querySelector(".fm-s-n");if(!n)return;s.classList.add("am-fm");
  n.outerHTML=`<button type="button" class="fm-s-n am-ad-b" data-admk="${esc(m.u)}" data-admn="${esc(m.n)}">${amSvg(AM_KAL,14)}${esc(m.n)}</button>`})}catch(e){console.warn("admin-modu fm",e)}}}
{const h0=fmSohbetHTML;fmSohbetHTML=function(){const h=h0.apply(this,arguments);return amMi()?h.replace('<form class="fm-s-yaz"',`<p class="am-yaz">${esc(AM.n)} olarak yazıyorsun</p><form class="fm-s-yaz"`):h}}
{const y0=fmsYonet;fmsYonet=function(m){const r=y0.apply(this,arguments);if(m&&AM_KID.test(m.u||""))document.querySelectorAll('.fm-s-menu [data-fmsi]:not([data-fmsi="sil"])').forEach(b=>b.remove());return r}}

/* ---- Akış: Özelden yaz yerine Yönet ---- */
{const z0=sozSatiri;sozSatiri=function(p,full){if(!amMi())return z0.apply(this,arguments);
  const n=cmN(p);return `<div class="it-soz am-soz">${full?"":`<button class="soz soz-y am-y" data-open="${p.id}"${n?"":" data-cmyaz"}>${IC.cm}<span>${n?"Yorumlar":"Yorum yaz"}</span>${n?`<b aria-label="${n} yorum">${n}</b>`:""}</button>`}<button type="button" class="soz am-yon" data-amyon="${p.id}">${amSvg(AM_KAL)}<span>Yönet</span></button></div>`}}
function amYonet(id){
  const p=postBul(id);if(!p)return;const benim=p.u==="me";
  openSheet(`<h2>Ne yapmak istiyorsun?</h2><div class="menu"><button id="amS" class="danger">${IC.close}İtirafı sil</button>${benim?"":`<button id="amU">${amSvg(AM_KAL)}Üyenin bilgileri ve ban</button>`}<button id="amV">${IC.close}Vazgeç</button></div>`);
  $("#amV").onclick=closeSheet;
  $("#amS").onclick=()=>{closeSheet();if(benim){showMore(id);return}kaldirSor({tur:"itiraf"}).then(s=>{if(!s)return;return KDB.icerikKaldir({tur:"itiraf",pid:id},s).then(r=>toast(r&&r.yok?"Bu itiraf zaten silinmiş":"İtiraf kaldırıldı, üyeye haber gitti"))}).catch(e=>toast("Kaldırılamadı. "+hataNeden(e)))};
  const u=$("#amU");if(u)u.onclick=async()=>{u.disabled=true;try{const k=p.anon?await KDB.anonYazan(id):p.uid;if(!k){toast("Yazan bulunamadı");u.disabled=false;return}
    if(!U[k]){const v=await KDB.userPub(k);if(v)putUser(k,v)}closeSheet();yonetimKart(k)}catch(e){u.disabled=false;toast(amHata(e))}};
}

/* ---- Admin hesabındayken şahsi hesaptan iş çıkmasın ---- */
const AM_NOT="Admin hesabındasın. Bunun için Profilim'den Admin'i kapat.";
document.addEventListener("click",e=>{const t=e.target;if(!t||!t.closest)return;
  const a=t.closest("[data-admk]");if(a){e.preventDefault();e.stopPropagation();amPencere(a.dataset.admk,a.dataset.admn);return}
  if(!amMi())return;const dur=()=>{e.preventDefault();e.stopImmediatePropagation()};
  const y=t.closest("[data-amyon]");if(y){dur();amYonet(y.dataset.amyon);return}
  if(t.closest("#confessBtn")){dur();closeChat();amDuyuruYaz();return}
  if(t.closest('.nav-in [data-tab="mesajlar"]')){dur();ADM_AC("destek");return}
  if(t.closest("[data-react],[data-rdaha],[data-alkis],[data-oy],[data-dm],#soruGo,#swYes,#swNo,#swUndo,#swSuper,[data-bgy],#mkPay,#kgGo")){dur();toast(AM_NOT)}
},true);
function ADM_AC(tab){try{sessionStorage.setItem("kulis_adm_ac",tab)}catch(e){}openAdminRemote()}
document.addEventListener("pointerdown",e=>{if(!amMi()||!e.target.closest||!e.target.closest("#swTop"))return;e.stopPropagation();e.preventDefault();toast(AM_NOT)},true);
document.addEventListener("keydown",e=>{if(!amMi()||state.tab!=="kesfet"||!["ArrowLeft","ArrowRight"].includes(e.key)||e.target.matches&&e.target.matches("input,textarea"))return;e.preventDefault();e.stopImmediatePropagation()},true);
{const c0=showConfess;showConfess=function(){if(amMi()){amDuyuruYaz();return}return c0.apply(this,arguments)}}
{const d0=startDM;startDM=function(){if(amMi()){toast(AM_NOT);return}return d0.apply(this,arguments)}}
// admin olarak profile bakınca "Profiline bakanlar"a şahsi takma ad düşmez
{const s0=showProfile;showProfile=function(k){if(amMi()&&typeof k==="string"&&k!=="me")ZIY_SON[k]=new Date().toDateString();return s0.apply(this,arguments)}}
function amSar(){ // sunucuya giden son kapı: ekranda gözden kaçan bir yol kalırsa itiraf şahsi addan çıkmasın, FM mesajı admin adıyla gitsin
  if(!window.KDB||KDB._am)return;KDB._am=true;
  ["addPost","anonPost"].forEach(k=>{const f=KDB[k];if(typeof f==="function")KDB[k]=function(){if(amMi()){toast(AM_NOT);return Promise.reject(Object.assign(new Error("admin-modu"),{code:"admin-modu"}))}return f.apply(this,arguments)}});
  const y=KDB.fmSohbetYaz;if(typeof y==="function")KDB.fmSohbetYaz=function(t){return amMi()?KDB.adminModu("fm",{t}):y.apply(this,arguments)}}

/* ---- Duyuru ---- */
R.duyuru=null;
const amDuyuruVar=()=>{const d=R.duyuru;if(!d||!d.id||!d.m||!(d.bit>Date.now()))return false;if(R.admin===true&&AM.on)return true;try{return localStorage.getItem("kulis_duyuru_kapali")!==d.id}catch(e){return true}};
function amDuyuruHTML(d,buton){return `<article class="am-duy"${buton?' id="amDuy"':""} aria-label="Duyuru"><div class="am-duy-u">${amAv("kare")}<span><button type="button" class="am-ad-b" ${buton?`data-admk="${esc(d.aid)}" data-admn="${esc(d.n)}"`:'tabindex="-1"'}>${esc(d.n)}</button><small>Duyuru, ${d.ts?agoOf(d.ts):"şimdi"}</small></span>${buton||""}</div><p>${esc(d.m)}</p></article>`}
function amDuyuruCiz(){
  const eski=$("#amDuy"),fh=document.querySelector("#view .feed-head"),ac=REMOTE&&!!R.uid&&!!state.me&&!(typeof MSF!=="undefined"&&MSF.on)&&state.tab==="akis"&&state.cat==="hepsi"&&!(typeof ARA!=="undefined"&&ARA)&&!!fh&&amDuyuruVar();
  if(!ac){if(eski)eski.remove();return}
  const d=R.duyuru,im=[d.id,amMi()?1:0,agoOf(d.ts)].join("|"),on=document.getElementById("krlKart")||fh;
  if(eski&&eski.dataset.im===im&&eski.previousElementSibling===on)return;if(eski)eski.remove();
  on.insertAdjacentHTML("afterend",amDuyuruHTML(d,amMi()?'<button type="button" class="am-kaldir" id="amKal">Kaldır</button>':`<button type="button" class="am-kapa" id="amKapa" aria-label="Duyuruyu gizle">${IC.close}</button>`));
  $("#amDuy").dataset.im=im;const k=$("#amKapa"),s=$("#amKal");
  if(k)k.onclick=()=>{try{localStorage.setItem("kulis_duyuru_kapali",d.id)}catch(e){}track("duyuru_kapat");const x=$("#amDuy");if(x)x.remove()};
  if(s)s.onclick=()=>{openSheet(`<h2>Duyuru kaldırılsın mı?</h2><p class="muted" style="margin:8px 0 16px">Bütün üyelerin akışından hemen kalkar.</p><div style="display:grid;gap:8px"><button class="btn wide" id="amKE">Kaldır</button><button class="btn line wide" id="amKH">Vazgeç</button></div>`);
    $("#amKH").onclick=closeSheet;$("#amKE").onclick=async()=>{const b=$("#amKE");b.disabled=true;try{await KDB.adminModu("duyuruKaldir",{id:d.id});closeSheet();toast("Duyuru kalktı")}catch(e){b.disabled=false;toast(amHata(e))}}};
}
{const r0=render;render=function(){const r=r0.apply(this,arguments);try{amDuyuruCiz();if(state.tab==="ben")amAnahtar()}catch(e){console.warn("duyuru",e)}return r}}
{const v0=vAkis;vAkis=function(){const r=v0.apply(this,arguments);try{amDuyuruCiz()}catch(e){}return r}}
function amDuyuruYaz(){
  if(!amMi())return;
  openSheet(`<div class="sheet-head"><h2>Duyuru yaz</h2><button class="x" id="amDX" aria-label="Kapat">${IC.close}</button></div><div class="am-form">
    <label for="amDI"><span>Üyelere ne diyeceksin?</span><small id="amDS"></small></label><textarea id="amDI" maxlength="300" rows="4" placeholder="Duyurunu buraya yaz"></textarea>
    <b class="am-b">Akışta ne kadar dursun?</b><div class="am-sure uc" role="group" aria-label="Akışta kalma süresi">${[[1,"1 gün"],[3,"3 gün"],[7,"1 hafta"]].map(([g,a])=>`<button type="button" data-amgun="${g}" aria-pressed="${AM.gun===g}">${a}</button>`).join("")}</div>
    <button type="button" class="am-tel" id="amTel" role="switch" aria-checked="${AM.tel}"><span><b>Telefonlara da bildirim gitsin</b><small>Kapalıyken sadece akışta görünür</small></span><i aria-hidden="true"></i></button>
    <b class="am-b">Üyeler böyle görecek</b><div id="amDO"></div><p class="am-not" id="amDN" hidden>Akıştaki duyurunun yerine bu geçecek.</p>
    <button type="button" class="btn wide am-panel" id="amDY"></button></div>`);
  const t=$("#amDI"),y=$("#amDY");t.value=AM.taslak;$("#amDX").onclick=closeSheet;$("#amDN").hidden=!(R.duyuru&&R.duyuru.m&&R.duyuru.bit>Date.now());
  const ciz=()=>{const v=AM.taslak=t.value;$("#amDS").textContent=v.length+" / 300";$("#amDO").innerHTML=amDuyuruHTML({n:AM.n,m:v.trim()||"Yazdıkça burada görünür."});y.disabled=v.trim().length<3;y.textContent=AM.tel?"Yayınla ve bildirim gönder":"Akışta yayınla"};
  t.oninput=ciz;ciz();
  $("#sheet").querySelectorAll("[data-amgun]").forEach(b=>b.onclick=()=>{AM.gun=+b.dataset.amgun;$("#sheet").querySelectorAll("[data-amgun]").forEach(x=>x.setAttribute("aria-pressed",String(+x.dataset.amgun===AM.gun)))});
  $("#amTel").onclick=()=>{AM.tel=!AM.tel;$("#amTel").setAttribute("aria-checked",String(AM.tel));ciz()};
  y.onclick=async()=>{const m=t.value.trim(),mc=modCheck(m,"duyuru");if(m.length<3)return;if(mc){toast("Yazında izin verilmeyen bir kelime var");return}
    y.disabled=true;y.textContent=AM.tel?"Gönderiliyor…":"Yayınlanıyor…";
    try{const r=await KDB.akisDuyuru({m,gun:AM.gun,tel:AM.tel});track("duyuru_yayin");const tel=AM.tel;AM.taslak="";AM.tel=false;AM.gun=1;if($("#amDY")===y)closeSheet();state.tab="akis";state.cat="hepsi";render();scrollTo(0,0);toast(tel?`Duyurun akışta, ${r.gitti} kişiye bildirim gitti`:"Duyurun akışta")}
    catch(e){if(y.isConnected){y.disabled=false;ciz()}toast(amHata(e))}};
}

/* ---- Başlangıç ---- */
{let dinle=false,geri=false,n=0;const t=setInterval(()=>{
  if(!REMOTE||!window.KDB){if(++n>200)clearInterval(t);return}
  amSar();
  if(!dinle&&R.uid&&KDB.listenDuyuru){dinle=true;KDB.listenDuyuru(d=>{R.duyuru=d;try{amDuyuruCiz()}catch(e){}})}
  if(!geri&&R.admin===true&&state.me){geri=true;let k=null;try{k=JSON.parse(localStorage.getItem(AM_K)||"null")}catch(e){}
    if(k&&k.uid===R.uid&&AM_KID.test(k.id)&&k.n){AM.on=true;AM.id=k.id;AM.n=String(k.n);amUygula();if(typeof AKC!=="undefined")AKC.kirli=true;render()}else if(state.tab==="ben")amAnahtar()}
  if(AM.on&&(R.admin!==true||!state.me)&&geri){AM.on=false;amYaz();amUygula()} // yetkisi alındı ya da çıkış yaptı
},1000)}
