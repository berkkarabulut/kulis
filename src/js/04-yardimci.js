/* ============ YARDIMCI ============ */
const $=s=>document.querySelector(s), view=$("#view");
const esc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
function toast(t){const e=$("#toast");e.textContent=t;e.classList.add("show");clearTimeout(e._t);e._t=setTimeout(()=>e.classList.remove("show"),2800)}
// Hata sebebini üyeye Türkçe söyler ("permission-denied" gibi kodlar ekrana çıkmasın). Kodun kendisi konsola yazılır. (22 Aralık 2026)
function hataNeden(e){try{console.warn("hata",e&&(e.code||e.message)||e)}catch(x){}
  const c=String(e&&(e.code||e.message)||""),m=e&&!e.code&&typeof e.message==="string"?e.message:"";
  if(m&&/[çğıöşüÇĞİÖŞÜ]/.test(m))return m.charAt(0).toLocaleUpperCase("tr")+m.slice(1)+(/[.!?]$/.test(m)?"":".");
  if(navigator.onLine===false||/unavailable|offline|network|deadline|failed.to.fetch|load failed|retry-limit|^ag$|zaman|yavas/i.test(c))return "İnternetini kontrol edip tekrar dene.";
  if(/exhausted|quota|too-many|cok|kota/.test(c))return "Çok sık denedin, biraz bekleyip tekrar dene.";
  if(/unauthenticated|auth\//.test(c))return "Oturumun kapanmış olabilir, sayfayı yenileyip tekrar dene.";
  return "Biraz sonra tekrar dene."}
function openSheet(h,keepGuard){if(!keepGuard)sheetGuard=null;const sh=$("#sheet"),y=keepGuard&&$("#scrim").classList.contains("open")?sh.scrollTop:0;sh.innerHTML='<div class="sh-kb"><button type="button" class="sh-kapat" aria-label="Kapat" title="Kapat" onclick="tryCloseSheet()"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg></button></div><div class="grab"></div>'+h;$("#scrim").classList.add("open");sh.scrollTop=y}
let sheetGuard=null;
function closeSheet(){sheetGuard=null;$("#scrim").classList.remove("open")}
function tryCloseSheet(){if(sheetGuard&&sheetGuard())return;closeSheet()}
$("#scrim").addEventListener("click",e=>{if(e.target.id==="scrim")tryCloseSheet()});
// Esc: sadece en üstteki pencereyi kapatır (g1-ust-pencere.js). Tepki balonu ve sıralama menüsü kendi kendini kapatır.
document.addEventListener("keydown",e=>{if(e.key!=="Escape"||e.defaultPrevented)return;if(!$("#onb").hidden&&!$(".cf-scrim"))return;if($(".r-balon")||$("#auMenu"))return;if(ustKapat("esc"))e.preventDefault()});
// Yazı kutusunu içeriğe göre büyüt. Boyu görünmeyen bir kopyada ölçülür: eskiden kutu her tuşta önce "auto"ya küçülüp
// yeniden büyüyordu, bu ara ölçüm sohbet listesinin kaydırmasını geri atıyor ve iPhone'da ekran titriyordu (12 Aralık 2026).
let GROW_AYNA=null;
function grow(t){if(!t.value){t.style.height="";return}
  try{if(!GROW_AYNA){GROW_AYNA=document.createElement("textarea");GROW_AYNA.setAttribute("aria-hidden","true");GROW_AYNA.tabIndex=-1;GROW_AYNA.rows=1;
      GROW_AYNA.style.cssText="position:fixed;left:-9999px;top:0;visibility:hidden;height:auto;min-height:0;max-height:none;overflow:hidden;pointer-events:none";document.body.appendChild(GROW_AYNA)}
    const a=GROW_AYNA,cs=getComputedStyle(t);
    ["fontFamily","fontSize","fontWeight","fontStyle","lineHeight","letterSpacing","wordSpacing","textTransform","paddingTop","paddingBottom","paddingLeft","paddingRight","borderTopWidth","borderBottomWidth","borderLeftWidth","borderRightWidth","borderStyle","boxSizing","whiteSpace","tabSize"].forEach(k=>a.style[k]=cs[k]);
    a.style.width=t.offsetWidth+"px";a.value=t.value;
    const h=Math.min(a.scrollHeight,150)+"px";if(t.style.height!==h)t.style.height=h}
  catch(e){t.style.height="auto";t.style.height=Math.min(t.scrollHeight,150)+"px"}}
function save(){try{localStorage.setItem("itiraf_me",JSON.stringify(state.me))}catch(e){}}
const userOf=k=>k==="me"?state.me:U[k];
// fotoğrafı ya da hazır görseli olmayan üyenin baş harfi: 70-harf-avatar.css
const harfSinif=(ph,size)=>ph?"":` harfli${size>=64?" harf-b":""}`,harfYaz=n=>`<span class="harf">${esc(String(n||"?").charAt(0).toLocaleUpperCase("tr"))}</span>`;
function av(k,size=36,noZ){const u=userOf(k),ph=(k!=="me"&&u.realAv)||u.photo;return `<span class="av${harfSinif(ph,size)}" style="width:${size}px;height:${size}px;${ph?"background:var(--yuzey2)":"--c:"+(/^#[0-9A-Fa-f]{6}$/.test(u.c||"")?u.c:"#7CC4FF")};font-size:${size*.42}px">${ph?`<img src="${esc(presetURI(ph))}" alt="">`:harfYaz(u.n)}${noZ?"":`<span class="z glyph">${Z[u.s].g}</span>`}</span>`}
const isPrem=k=>k==="me"?(state.premium&&!(R.acilis&&!state.premUntil)):!!(U[k]&&U[k].prem);// açılışta herkese açık olduğu için tacı sadece gerçek abonelik gösterir
const PB='<svg class="pb" viewBox="0 0 24 24" aria-label="Premium üye" role="img"><title>Premium üye</title><path fill="#E9B96E" d="M4 8l4.5 4L12 5l3.5 7L20 8l-1.6 10H5.6z"/><rect x="5.5" y="19" width="13" height="2" rx="1" fill="#E9B96E"/></svg>';
const pb=k=>isPrem(k)?PB:"";
const dgb=k=>k!=="me"&&U[k]&&U[k].dg?`<span class="dg" title="Doğrulanmış profil" aria-label="Doğrulanmış profil">✓</span>`:"";
function who(k,sub){const u=userOf(k);return `<button class="who" data-prof="${k}">${av(k)}<span><b>${esc(u.n)}${pb(k)}${dgb(k)}</b><small>${Z[u.s].n}${sub?", "+sub:""}</small></span></button>`}
/* Sohbet başlığı: burç adın yanında, alt satır sadece durum (son görülme tam sığsın) */
function whoChat(k,sub){const u=userOf(k);return `<button class="who who-ch" data-prof="${k}">${av(k)}<span><b><span class="ad">${esc(u.n)}</span>${pb(k)}${dgb(k)}<em class="burc" data-g="${Z[u.s].g}">${Z[u.s].n}</em></b><small>${sub||""}</small></span></button>`}
/* Kulis'in resmi hesabı (Kulis Moderatörü): paylaşımları herkese görünür, eşleşmede çıkmaz, "Özelden yaz" Kulis Ekibi sohbetini açar */
const KULIS_HESAP="kulismoderator";
/* Kendiliğinden açılan pencereler: günde en fazla bir tane (kişiyi bunaltmamak için) */
const yerelGun=()=>{const d=new Date();return d.getFullYear()+"-"+(d.getMonth()+1)+"-"+d.getDate()};
function popupHakki(){if(document.querySelector(".cf-scrim"))return false;/* sözleşme onayı gibi sorular açıkken tanıtım penceresi çıkmaz */return LS("kulis_popup_gun","")!==yerelGun()}
function popupKullan(){LSset("kulis_popup_gun",yerelGun())}
/* Uygulamalar: Android 19 Aralık 2026'dan beri Google Play'de. iPhone uygulaması 22 Aralık 2026'da App Store'da yayına girdi.
   APPSTORE_CANLI: iPhone'dan web'e girenleri App Store'a yönlendirir (e11-app-store.js). Uygulama mağazadan kalkarsa false yap. */
const APPSTORE_ID="6850059772";
const APPSTORE_CANLI=true;
const appStoreAcik=()=>{if(APPSTORE_CANLI)return true;try{if(/[?&]appstore_dene=1/.test(location.search))sessionStorage.setItem("kulis_aps_dene","1");return sessionStorage.getItem("kulis_aps_dene")==="1"}catch(e){return false}};
const UYGULAMA={android:"https://play.google.com/store/apps/details?id=com.kulistr.app",ios:appStoreAcik()?"https://apps.apple.com/tr/app/id"+APPSTORE_ID:"yakinda"};
// "Ana ekrana ekle" artık sadece iPhone/iPad'de tarayıcıdan girene ve App Store açılana kadar (Android'de yerine Google Play var)
const anaEkranGerek=()=>{try{return !isStandalone()&&isIOS()&&!appStoreAcik()}catch(e){return false}};
const UYG_IC='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="6" y="2.5" width="12" height="19" rx="2.5"/><path d="M10.5 18.5h3"/></svg>';
function uygHTML(baslik,metin){
  // Uygulamanın içindeyken mağaza kartları ve "ana ekrana ekle" gereksiz: sadece başlık ve metin
  if(typeof IS_CAP!=="undefined"&&IS_CAP)return `<div class="uyg"><b class="uyg-b">${baslik||"Çok yakında"}</b><p>${metin||"Bu özellik çok yakında açılıyor."}</p></div>`;
  const k=(ad,d)=>d==="yakinda"?`<div class="uyg-k"><span class="uyg-ki" aria-hidden="true">${UYG_IC}</span><span><b>${ad}</b><small>Çok yakında</small></span></div>`:`<a class="uyg-k" href="${d}" target="_blank" rel="noopener"><span class="uyg-ki" aria-hidden="true">${UYG_IC}</span><span><b>${ad}</b><small>Hemen indir</small></span></a>`;
  const ikisi=UYGULAMA.ios!=="yakinda";
  const vb=ikisi?"Kulis uygulamaları mağazalarda":"Kulis Google Play'de, iPhone yolda";
  const vm=ikisi?"Android ve iPhone uygulamamızı ücretsiz indir, hesabınla aynen devam et.":"Android uygulamamız Google Play'de. iPhone uygulaması çok yakında App Store'da, o zamana kadar Kulis'i ana ekranına ekleyip uygulama gibi açabilirsin.";
  return `<div class="uyg"><b class="uyg-b">${baslik||vb}</b><p>${metin||vm}</p>
  <div class="uyg-l">${k("Android",UYGULAMA.android)}${k("iPhone",UYGULAMA.ios)}</div>${anaEkranGerek()?`<button class="btn line wide uyg-ekle" data-uygekle>Ana ekrana ekle</button>`:""}</div>`}
document.addEventListener("click",e=>{if(e.target.closest("[data-uygekle]"))installApp()});
/* Boş durum kutusu: simge, başlık, açıklama, isteğe bağlı düğme */
function bosHTML(ic,baslik,metin,btn){return `<div class="bos"><span class="bos-i" aria-hidden="true">${ic||""}</span>${baslik?`<b>${baslik}</b>`:""}<p>${metin}</p>${btn||""}</div>`}
const IC={
 share:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 15V3"/><path d="M8 7l4-4 4 4"/><path d="M5 12v7a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-7"/></svg>',
 meToo:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M8 11V6.5a1.5 1.5 0 0 1 3 0V11m0-1.5V5a1.5 1.5 0 0 1 3 0v4.5m0 0V6.5a1.5 1.5 0 0 1 3 0V14a6 6 0 0 1-6 6h-.5a6 6 0 0 1-5-2.7L3.8 14a1.5 1.5 0 0 1 2.4-1.8L8 14"/></svg>',
 hug:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/></svg>',
 alkis:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M7.8 11.3 5.4 8.9a1.3 1.3 0 1 1 1.9-1.9l3.8 3.8M9.5 9.2 7.3 7a1.3 1.3 0 1 1 1.9-1.9l4.2 4.2M11.4 7.2l-.8-.8a1.3 1.3 0 1 1 1.9-1.9l3.6 3.6.2-1.8a1.3 1.3 0 0 1 2.6.3l-.5 4.6a6.2 6.2 0 0 1-1.8 3.8 6.2 6.2 0 0 1-8.8 0l-3.4-3.4a1.3 1.3 0 1 1 1.9-1.9l1.6 1.6"/><path d="M4.4 4.2 3.2 3M6.8 2.9l-.4-1.6M2.9 6.6l-1.6-.4"/></svg>',
 begen:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M12 20.3s-7.6-4.6-7.6-10.2A4.2 4.2 0 0 1 12 7.4a4.2 4.2 0 0 1 7.6 2.7c0 5.6-7.6 10.2-7.6 10.2z"/></svg>',
 laugh:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="12" cy="12" r="8.5"/><path d="M8.2 10.2q1-1.3 2 0M13.8 10.2q1-1.3 2 0"/><path d="M8 13.3h8a4 4 0 0 1-8 0z"/></svg>',
 joy:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="12" cy="12" r="8.5"/><path d="M8.3 10.4q1-1.2 2 0M13.7 10.4q1-1.2 2 0"/><path d="M8.6 14a4 4 0 0 0 6.8 0"/></svg>',
 sarilma:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="9" r="5.5"/><path d="M9.8 8.4q.8-.9 1.6 0M12.6 8.4q.8-.9 1.6 0"/><path d="M10.4 10.8a2.2 2.2 0 0 0 3.2 0"/><path d="M3.5 13.5c1 3.6 4.4 6 8.5 6s7.5-2.4 8.5-6"/><path d="M3.5 13.5l2.6 1.2M20.5 13.5l-2.6 1.2"/></svg>',
 tepkiEkle:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M19.6 13.4A8 8 0 1 1 13.2 4.1"/><circle cx="9" cy="10.5" r=".9" fill="currentColor" stroke="none"/><circle cx="14.6" cy="10.5" r=".9" fill="currentColor" stroke="none"/><path d="M8.7 14.3a4 4 0 0 0 6.2 0"/><path d="M19 2.8v5.4M16.3 5.5h5.4"/></svg>',
 wow:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="12" r="8.5"/><circle cx="9" cy="10" r=".9" fill="currentColor"/><circle cx="15" cy="10" r=".9" fill="currentColor"/><ellipse cx="12" cy="15.5" rx="2" ry="2.4"/></svg>',
 more:'<svg viewBox="0 0 24 24" fill="currentColor"><circle cx="5" cy="12" r="1.7"/><circle cx="12" cy="12" r="1.7"/><circle cx="19" cy="12" r="1.7"/></svg>',
 close:'<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 6l12 12M18 6L6 18"/></svg>',
 block:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="12" r="8.5"/><path d="M6 6l12 12"/></svg>',
 link:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/></svg>',
 camera:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/></svg>',
 edit:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M4 20h4L19 9l-4-4L4 16z"/></svg>',
 chev:'<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 9l6 6 6-6"/></svg>',
 spark:'<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2l1.9 6.1L20 10l-6.1 1.9L12 18l-1.9-6.1L4 10l6.1-1.9z"/></svg>',

 flag:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M5 21V4h11l-1.5 4L16 12H5"/></svg>',
 cam:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="3" y="6" width="18" height="14" rx="3"/><circle cx="12" cy="13" r="3.5"/><path d="M8.5 6l1.5-2h4l1.5 2"/></svg>',
 mic:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21"/></svg>',
 phone:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z"/></svg>',
 video:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="3" y="6" width="13" height="12" rx="3"/><path d="M16 10.5l5-3v9l-5-3z"/></svg>',
 end:'<svg viewBox="0 0 24 24" fill="currentColor"><path d="M3 14.5c5-4.7 13-4.7 18 0l-2.3 2.6-3.4-1.4v-2.4a12 12 0 0 0-6.6 0v2.4l-3.4 1.4z"/></svg>',
 play:'<svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M7 4l13 8-13 8z"/></svg>',

 dm:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M4 5h16v11H9l-5 4z"/></svg>',
 cm:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M20 12a8 8 0 0 1-11.6 7.1L4 20l1-4.2A8 8 0 1 1 20 12z"/></svg>',
 back:'<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M15 18l-6-6 6-6"/></svg>',
 chk:'<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M5 12.5l4.2 4.2L19 7"/></svg>',
 lock:'<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>',
 dice:'<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="4" y="4" width="16" height="16" rx="4"/><circle cx="9" cy="9" r="1" fill="currentColor"/><circle cx="15" cy="15" r="1" fill="currentColor"/><circle cx="15" cy="9" r="1" fill="currentColor"/><circle cx="9" cy="15" r="1" fill="currentColor"/></svg>'};

// burç uyumu: element bazlı
// Burç uyumu: iki burç arasındaki açıya göre taban puan + her ikiliye özel sabit sapma (aynı ikili hep aynı puanı alır)
const SIGN_IDX=Object.fromEntries(SIGNS.map((x,i)=>[x.k,i]));
const ASPECT_BASE=[71,38,77,27,86,21,62];
function uyum(a,b){
  const ia=SIGN_IDX[a],ib=SIGN_IDX[b];if(ia==null||ib==null)return 50;
  let d=Math.abs(ia-ib);if(d>6)d=12-d;
  const key=ia<ib?a+b:b+a;let h=7;for(const ch of key)h=(h*31+ch.charCodeAt(0))%1009;
  return Math.max(11,Math.min(97,ASPECT_BASE[d]+(h%19)-9));
}
function uyumText(a,b,p){const ea=EL[Z[a].e],eb=EL[Z[b].e];
  if(a===b)return `İkiniz de ${Z[a].n}. Birbirinizi çok iyi anlarsınız ama aynı inatla da karşılaşırsınız.`;
  if(Z[a].e===Z[b].e)return `İkiniz de ${ea} grubundasınız. Aynı dili konuşursunuz, sohbet kendiliğinden akar.`;
  return p>=75?`${ea} ile ${eb} birbirini besler. Sohbetiniz hızlı ısınır.`:p>=50?`${ea} ile ${eb} farklı tempolarda gider. İlk mesajlar biraz yoklama olur, sonra açılır.`:`${ea} ile ${eb} pek aynı telden çalmaz. Zorlu ama sürprizli bir ikili, belki zıtlar birbirini çeker.`}
function ringSVG(p){const r=24,c=2*Math.PI*r;return `<svg class="ring" viewBox="0 0 58 58"><circle cx="29" cy="29" r="${r}" fill="none" stroke="var(--yuzey2)" stroke-width="5"/><circle cx="29" cy="29" r="${r}" fill="none" stroke="var(--acc,var(--nar))" stroke-width="5" stroke-linecap="round" stroke-dasharray="${c*p/100} ${c}" transform="rotate(-90 29 29)"/><text x="29" y="30" text-anchor="middle" dominant-baseline="middle" fill="var(--kagit)" font-size="14" font-weight="800" font-family="Figtree">%${p}</text></svg>`}

// iletişim bilgisi filtresi
function contactBlock(t){
  const low=t.toLocaleLowerCase("tr");
  const digits=low.replace(/[^0-9]/g,"");
  if(/(\+?90|0)?\s*5\d{2}/.test(low.replace(/[\s.\-()]/g,""))&&digits.length>=9)return "telefon numarası";
  if(digits.length>=10)return "telefon numarası";
  const yazili=["sıfır","beş","bes","dokuz","sifir"];if(yazili.filter(w=>low.includes(w)).length>=3)return "yazıyla telefon numarası";
  const flat=low.replace(/[^a-zçğıöşü0-9]/g,"");
  const kw=[["instagram","Instagram"],["insta","Instagram"],["ınsta","Instagram"],["snapchat","Snapchat"],["snap","Snapchat"],["telegram","Telegram"],["whatsapp","WhatsApp"],["watsap","WhatsApp"],["vatsap","WhatsApp"],["wpden","WhatsApp"],["discord","Discord"],["tiktok","TikTok"],["twitter","X"],["gmail","e-posta"],["hotmail","e-posta"]];
  for(const[w,n]of kw)if(flat.includes(w))return n+" adresi";
  if(/@[a-z0-9_.]{3,}/i.test(t))return "kullanıcı adı";
  if(/\b[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}\b/i.test(t))return "e-posta";
  return null;
}
