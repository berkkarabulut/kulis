/* ============ SOHBET OYUNLARI ============
   Sohbette iki kişi birbiriyle oyun oynar. Yazma kutusundaki oyun koluna dokununca oyun menüsü açılır; seçilen oyunun
   daveti sohbete kart olarak düşer (chats/{cid}/oyunlar/{gid} + mesajda "oy" alanı). Karşı taraf kabul edince oyun ekranı
   açılır; hamleler anında karşıya geçer. Oyun bitince bitiren taraf sohbete sonuç kartı bırakır.
   - Bir sohbette aynı anda tek oyun (davet ya da süren): yenisi için önce o bitmeli ya da çıkılmalı.
   - Mesajlar eskisi gibi akar; oyun ekranının altından da yazılabilir.
   - Kurallar (firestore.rules): sıra kimdeyse o yazar, her yazışta sürüm bir artar, durum metni yasaklı kelime süzgecinden geçer. */
const SOY={cid:null,liste:[],hazir:false,acik:null,mesgul:false,font:false};
const OY_BOLUM=[["tan","Tanışmalık","sohbeti açar"],["kap","Kapışmalık","kim daha zeki"],["gul","Gülmelik","hızlı eğlence"]];
const OY_TUR={
  acil:{ad:"Aynı Anda Aç",kisa:"İkiniz de yazınca cevaplar birlikte açılır",bolum:"tan",genis:true,etiket:"POPÜLER",
    renk:["#FF7AB6","#E0307E","#9E1A55"],ikon:'<rect x="10" y="20" width="28" height="22" rx="4"/><path d="M16 20v-6a8 8 0 0 1 15-4M24 29v5"/>'},
  bumu:{ad:"Bu mu Şu mu",kisa:"10 soru · kaçı aynı?",bolum:"tan",renk:["#B48CFF","#7A4DF0","#4F2BB0"],ikon:'<path d="M10 14h12v20H10zM26 14h12v20H26zM24 8v32"/>'},
  xox:{ad:"XOX",kisa:"3 taş · 8 saniye",bolum:"kap",renk:["#FF8F75","#FF5A3C","#B8381F"],ikon:'<path d="M10 10l14 14M24 10L10 24"/><circle cx="37" cy="37" r="8"/>'},
  yalan:{ad:"2 Doğru 1 Yalan",kisa:"yalanı yakala",bolum:"gul",renk:["#5CC6FF","#2A8BF2","#1A5FB0"],ikon:'<rect x="6" y="10" width="16" height="24" rx="3" transform="rotate(-12 14 22)"/><rect x="26" y="10" width="16" height="24" rx="3" transform="rotate(12 34 22)"/>'}
};
const OY_KOL='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 7h10a4 4 0 0 1 4 4l.6 5a2.5 2.5 0 0 1-4.4 1.8L15.5 16h-7l-1.7 1.8A2.5 2.5 0 0 1 2.4 16L3 11a4 4 0 0 1 4-4z"/><path d="M8 10v3M6.5 11.5h3"/><circle cx="16" cy="10.5" r=".7" fill="currentColor"/><circle cx="17.5" cy="12.5" r=".7" fill="currentColor"/></svg>';
const OY_X='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>';
const OY_GERI='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>';
const OY_TIK='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" aria-hidden="true"><path d="M5 12l5 5 9-10"/></svg>';
const oyIkon=(k,b)=>`<svg viewBox="0 0 48 48" width="${b||34}" height="${b||34}" fill="none" stroke="#FFFFFF" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${OY_TUR[k].ikon}</svg>`;
const oyAd=uid=>uid===R.uid?"Sen":((U[uid]||{}).n||"Karşı taraf");
const oyBen=()=>R.uid;
function oyFont(){if(SOY.font)return;SOY.font=true;const l=document.createElement("link");l.rel="stylesheet";l.href="https://fonts.googleapis.com/css2?family=Fredoka:wght@600;700&display=swap";document.head.appendChild(l)}
function oyCanli(){return SOY.liste.find(o=>o.du==="davet"||o.du==="aktif")}
function oyBul(id){return SOY.liste.find(o=>o.id===id)}
function oyKarisi(o){return o.by===R.uid?o.to:o.by}
// Biten oyunlarda bu ikilinin aynı oyundaki skoru (sohbetteki son 40 oyun)
function oySkor(k){const s={};SOY.liste.filter(o=>o.k===k&&o.du==="bitti"&&o.kaz&&o.kaz!=="b").forEach(o=>{s[o.kaz]=(s[o.kaz]||0)+1});return s}
function oyKaristir(a){a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
function oyHata(e){const c=e&&e.code||"";if(c==="permission-denied")return "Olmadı. Sıra sende olmayabilir ya da oyun bitmiş olabilir.";if(c==="not-found")return "Bu oyun artık yok.";if(c==="aborted")return "Aynı anda hamle yapıldı, tekrar dene.";if(c==="yavas"||c==="unavailable")return "Bağlantı yavaş, hamlen gitmemiş olabilir. Tekrar dene.";return "Şu an olmadı, tekrar dene."}

/* ---------- Aynı soru dönüp durmasın ----------
   oySec: n soru seçer. Önce bu telefonda ve bu sohbetin oyunlarında hiç görülmeyenler, onlar bitince en eski görülenler gelir.
   Görülenler ekranda çıktıkça yazılır (kulis_oyun_gor), iki taraf da kendi telefonunda tutar. */
const OY_GOR="kulis_oyun_gor";
function oyGorulen(k){const s=SOY.liste.slice().reverse().flatMap(o=>oyIcindeki(o).filter(x=>x[0]===k).map(x=>x[1])),l=(LS(OY_GOR,{})||{})[k];return s.concat(Array.isArray(l)?l:[])}
// oyunda geçen sorular: [havuz adı, sıra numarası]
function oyIcindeki(o){const st=o.st||{};if(o.k==="dc")return (st.h||[]).concat(st.k?[st]:[]).map(x=>["dc"+x.k,x.p]);
  if(["bumu","acil","tani","emoji","ciz"].includes(o.k))return (st.q||[]).map(i=>[o.k,i]);return []}
function oyGorYaz(o){try{const l=oyIcindeki(o);if(!l.length)return;const iz=o.id+JSON.stringify(l);if(SOY.gorIz===iz)return;SOY.gorIz=iz;
  const g=LS(OY_GOR,{})||{};l.forEach(([k,i])=>{g[k]=(Array.isArray(g[k])?g[k]:[]).filter(x=>x!==i).concat([i]).slice(-400)});LSset(OY_GOR,g)}catch(e){}}
function oySec(k,aday,n){const yer={};oyGorulen(k).forEach((i,s)=>{yer[i]=s});
  return oyKaristir(aday).sort((a,b)=>(yer[a]==null?-1:yer[a])-(yer[b]==null?-1:yer[b])).slice(0,n)}
const oySira=l=>l.map((x,i)=>i);

/* ---------- Soru havuzları (yenileri c4a-oyun-havuz.js) ---------- */
const BUMU_SORU=[["Deniz","Dağ"],["Gece","Sabah"],["Çay","Kahve"],["Kedi","Köpek"],["Film","Dizi"],["Yaz","Kış"],["Ev partisi","Kalabalık mekan"],["Mesaj","Sesli arama"],["Plan","Akışına bırak"],["Tatlı","Tuzlu"],
  ["Kitap","Podcast"],["Şehir","Kasaba"],["Erken yatmak","Sabaha kadar uyanık"],["Rap","Pop"],["Romantik komedi","Korku filmi"],["Pizza","Lahmacun"],["Sinema","Evde film"],["Uçak","Araba yolculuğu"],["Kalabalık arkadaş grubu","Bir iki yakın dost"],["Söylemek","Hissettirmek"],
  ["Sürpriz","Bilerek beklemek"],["Kıskanç","Rahat"],["İlk adımı atan","Bekleyen"],["Kavgada susan","Konuşup çözen"],["Eski sevgiliyle arkadaşlık","Tamamen silmek"],["Uzun mesaj","Kısa cevap"],["Fotoğraf çeken","Çekilen"],["Yemek yapan","Bulaşık yıkayan"],["Spontane gezi","Planlı tatil"],["Kahvaltı","Akşam yemeği"],
  ["Kar","Yağmur"],["Futbol","Basketbol"],["Instagram","TikTok"],["Doğum günü sürprizi","Sade kutlama"],["Kalp","Akıl"],["Geçmiş","Gelecek"],["Gülmek","Ağlamak (film sonunda)"],["Sessiz sakin","Hareketli"],["Sarılmak","El ele tutuşmak"],["İlk görüşte aşk","Zamanla gelen aşk"]];
const ACIL_SORU=[["En son ne zaman ağladın?",0],["Kimseye söylemediğin bir hayalin ne?",0],["Seni en çok ne güldürür?",0],["Çocukken ne olmak isterdin?",0],["Hayatında en çok pişman olduğun küçük şey ne?",0],
  ["Biri seni nasıl mutlu eder?",0],["En son kime kızdın, neden?",0],["Gece uyumadan önce aklından ne geçer?",0],["Kendinde değiştirmek istediğin bir şey?",0],["En sevdiğin anın hangisi?",0],
  ["Seni en çok ne korkutur?",0],["İlk izlenimde insanlarda neye bakarsın?",0],["Bir günlüğüne başka biri olsan kim olurdun?",0],["Hiç kimseye söylemediğin bir sırrın var mı? Bir ipucu ver.",1],["Bir ilişkide asla affetmeyeceğin şey ne?",1],
  ["En son kimi özledin?",1],["Hayatında kalbini en çok kıran şey neydi?",1],["Bana ilk mesajı attığında (ya da aldığında) ne düşündün?",1],["Aşık olduğunu nasıl anlarsın?",1],["En utandığın an hangisi?",1],
  ["Şu an hayatında eksik olan ne?",1],["Kendini en yalnız hissettiğin an?",1],["Kıskandığın biri var mı?",1],["Kimsenin bilmediği bir yeteneğin?",0],["Bir mesajı yazıp silip göndermediğin oldu mu? Kime?",1]];

/* ---------- Oyunların kuralları ---------- */
const XOX_HAT=[[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];
function xoxKazanan(b){for(const h of XOX_HAT){if(b[h[0]]!=="_"&&b[h[0]]===b[h[1]]&&b[h[0]]===b[h[2]])return {t:b[h[0]],h}}return null}
/* Sınırsız XOX (27 Aralık 2026, site sahibi: "hızlıca bitiyor ve hep berabere"): kişi başı en fazla 3 taş durur, 4. konunca en eskisi
   kalkar; tahta dolmaz. XOX_SINIR hamlede kimse kazanamazsa berabere. Hamle süresi XOX_SURE saniye: dolunca sıra karşıya geçer, kimse
   kaybetmez. Süre ikisi de birer hamle yapınca başlar ve sırası gelen oyunu ekranında görünce işler (sohbetten çıkan sıra kaybetmez). st.h: kareler, eskiden yeniye. Eski sürümdeki telefon h'yi yazmaz: tahtayla uyuşmayan
   kareler atılır, listede olmayan taşlar sona eklenir. */
const XOX_TAS=3,XOX_SURE=8,XOX_SINIR=30;
function xoxSira(st){const b=st.b||"_________",g=new Set(),h=(st.h||[]).filter(i=>b[i]&&b[i]!=="_"&&!g.has(i)&&g.add(i));[...b].forEach((t,i)=>{if(t!=="_"&&!g.has(i))h.push(i)});return h}
// t taşlarından, yeni taş konunca kalkacak olan (yoksa -1)
function xoxGidecek(st,t){const l=xoxSira(st).filter(i=>st.b[i]===t);return l.length>=XOX_TAS?l[0]:-1}
const OY_KURAL={
  xox:{bas:(by)=>({st:{b:"_________",x:by},sira:by}),
    hamle(o,i){const me=oyBen();if(o.du!=="aktif"||o.sira!==me)return null;const b=o.st.b||"_________";if(b[i]!=="_")return null;
      const t=o.st.x===me?"X":"O",h=xoxSira({...o.st,b}),a=[...b],kendi=h.filter(k=>b[k]===t),giden=kendi.slice(0,Math.max(0,kendi.length-XOX_TAS+1));
      giden.forEach(k=>{a[k]="_"});a[i]=t;const nb=a.join(""),w=xoxKazanan(nb),st={...o.st,b:nb,h:h.filter(k=>!giden.includes(k)).concat([i]),n:(o.st.n||0)+1,bt:Date.now()};
      if(w)return {st,du:"bitti",kaz:me,sira:""};if(st.n>=XOX_SINIR)return {st,du:"bitti",kaz:"b",sira:""};
      return {st,sira:oyKarisi(o)}},
    // süre doldu: hamle yapmadan sıra geçer (n: ekranda süresi dolan hamle; arada hamle yapıldıysa dokunmaz)
    gec(o,n){if(o.du!=="aktif"||o.sira!==oyBen()||(o.st.n||0)!==n)return null;const st={...o.st,n:n+1,bt:Date.now()};
      return n+1>=XOX_SINIR?{st,du:"bitti",kaz:"b",sira:""}:{st,sira:oyKarisi(o)}}},
  bumu:{bas:()=>({st:{q:oySec("bumu",oySira(BUMU_SORU),10),c:{}},sira:""}),
    hamle(o,secim,n){const me=oyBen();if(o.du!=="aktif")return null;const c={...(o.st.c||{})},q=o.st.q||[],benim=c[me]||"";
      if(benim.length>=q.length||benim.length!==n||!/^[ab]$/.test(secim))return null;c[me]=benim+secim;const st={...o.st,c};
      const ot=c[oyKarisi(o)]||"";if(c[me].length>=q.length&&ot.length>=q.length)return {st,du:"bitti",kaz:"b"};return {st}}},
  acil:{bas:()=>{const n=ACIL_SORU.map((x,i)=>i).filter(i=>!ACIL_SORU[i][1]),q=oySec("acil",n,5);return {st:{q,i:0,c:{}},sira:""}},
    cevap(o,t,n){const me=oyBen();if(o.du!=="aktif")return null;const i=o.st.i||0;if(i!==n)return null;const c={...(o.st.c||{})},ben=(c[me]||[]).slice();if(ben[i]!=null)return null;
      ben[i]=t;c[me]=ben;const st={...o.st,c},ot=(c[oyKarisi(o)]||[]);
      if(ot[i]!=null&&i>=(o.st.q||[]).length-1)return {st,du:"bitti",kaz:"b"};return {st}},
    sonraki(o,n){if(o.du!=="aktif")return null;const i=o.st.i||0,c=o.st.c||{};if(i!==n)return null;if(!o.st.q||i>=o.st.q.length-1)return null;
      if(!Object.keys(c).length||[o.by,o.to].some(u=>!c[u]||c[u][i]==null))return null;return {st:{...o.st,i:i+1}}},
    degistir(o,cesur,n){if(o.du!=="aktif")return null;const i=o.st.i||0,c=o.st.c||{};if(i!==n)return null;if([o.by,o.to].some(u=>c[u]&&c[u][i]!=null))return null;
      const q=(o.st.q||[]).slice(),kul=new Set(q),aday=ACIL_SORU.map((x,j)=>j).filter(j=>!kul.has(j)&&(cesur?ACIL_SORU[j][1]:!ACIL_SORU[j][1]));
      const havuz=aday.length?aday:ACIL_SORU.map((x,j)=>j).filter(j=>!kul.has(j));if(!havuz.length)return null;
      q[i]=oySec("acil",havuz,1)[0];return {st:{...o.st,q}}}},
  yalan:{bas:()=>({st:{y:{},t:{}},sira:""}),
    yaz(o,s,l){const me=oyBen();if(o.du!=="aktif")return null;const y={...(o.st.y||{})};if(y[me])return null;y[me]={s,l};return {st:{...o.st,y}}},
    tahmin(o,i){const me=oyBen(),ot=oyKarisi(o);if(o.du!=="aktif")return null;const y=o.st.y||{},t={...(o.st.t||{})};if(!y[me]||!y[ot]||t[me]!=null)return null;
      t[me]=i;const st={...o.st,t};if(t[ot]==null)return {st};
      const dogru=u=>t[u]===y[u===o.by?o.to:o.by].l,a=dogru(o.by),b=dogru(o.to);
      return {st,du:"bitti",kaz:a===b?"b":(a?o.by:o.to)}}}
};
// Sonuç kartı ve sohbet listesi için kısa metin (yazan kişinin değil, herkesin okuyacağı biçimde)
function oySonucMetni(o){const T=OY_TUR[o.k];if(T.sonucMetni)return T.sonucMetni(o);
  if(o.k==="bumu"){const u=bumuUyum(o);return `🎮 ${T.ad} bitti · %${u.yuzde} uyum`}
  if(o.k==="acil")return `🎮 ${T.ad} bitti · ${(o.st.q||[]).length} soru açıldı`;
  if(o.kaz==="b")return `🎮 ${T.ad} bitti · berabere`;
  return `🎮 ${T.ad} bitti · ${(U[o.kaz]||{}).n||"biri"} kazandı`}
function bumuUyum(o){const c=o.st.c||{},a=c[o.by]||"",b=c[o.to]||"",n=Math.min(a.length,b.length);let ay=0;for(let i=0;i<n;i++)if(a[i]===b[i])ay++;
  const top=(o.st.q||[]).length||10;return {ayni:ay,top,yuzde:Math.round(ay/top*100)}}

/* ---------- Hamle yazma ---------- */
// Bağlantı takılırsa (işlem cevap vermezse) 12 sn sonra butonlar açılır; işlem arkada sürerse yine kurallara göre yazılır
function oySureli(p,ms){return Promise.race([p,new Promise((_,red)=>setTimeout(()=>red(Object.assign(new Error("yavas"),{code:"yavas"})),ms||12000))])}
async function oyYaz(o,fn){
  if(SOY.mesgul)return null;SOY.mesgul=true;
  try{const y=await oySureli(KDB.oyunYaz(SOY.cid,o.id,fn));
    // sunucu kabul etti: hamle, dinleyicinin dönmesini beklemeden kendi ekranımızda da görünür
    if(y){const l=oyBul(o.id);if(l&&(l.v||0)<=(o.v||0))Object.assign(l,y)}
    if(y&&y.du==="bitti"){const son={...o,...y,st:y.st||o.st};KDB.oyunSonucKarti(SOY.cid,o.id,o.k,oySonucMetni(son)).catch(()=>{});track("oyun_bitti_"+o.k)}
    return y}
  catch(e){toast(oyHata(e));return null}
  finally{SOY.mesgul=false;if(SOY.acik){const o2=oyBul(SOY.acik);if(o2)oyEkranCiz(o2)}}
}

/* ---------- Davet ---------- */
async function oyDavetEt(c,k){
  if(!REMOTE){toast("Oyunlar canlı sürümde açık");return}
  if(c.status!=="open"){toast("Önce isteğin kabul edilmeli");return}
  if(!SOY.hazir){toast("Oyunlar yükleniyor, bir saniye");return}
  const canli=oyCanli();
  if(canli){closeSheet();toast(canli.du==="davet"?"Bekleyen bir oyun daveti var":"Süren bir oyununuz var");oyEkranAc(canli.id);return}
  const T=OY_TUR[k],b=OY_KURAL[k].bas(R.uid,c.u);
  closeSheet();
  try{await KDB.oyunDavet(c.id,k,c.u,b.st,b.sira,`🎮 ${T.ad} oynamaya çağırdı`);track("oyun_davet_"+k);
    try{localStorage.setItem("kulis_oyun_gordu","1")}catch(e){}const ob=$("#oyB");if(ob)ob.classList.remove("yeni")}
  catch(e){if(e&&e.code==="permission-denied"&&!state.premium&&(c.srvN||0)>=FREE_LIMIT){showPremium("sohbet");return}toast(writeErr(e,"mesaj"))}
}
function oyMenu(c){
  if(!REMOTE){toast("Oyunlar canlı sürümde açık");return}
  if(c.status!=="open"){toast("Önce isteğin kabul edilmeli");return}
  oyFont();track("oyun_menu");
  const kart=k=>{const T=OY_TUR[k];return `<button type="button" class="oy-tile${T.genis?" genis":""}" data-oyk="${k}" style="--a:${T.renk[0]};--b:${T.renk[1]};--c:${T.renk[2]}">
      ${T.etiket?`<span class="oy-etk">${T.etiket}</span>`:""}<span class="oy-tile-ic">${oyIkon(k)}</span>
      <span class="oy-tile-alt"><b>${T.ad}</b><small>${T.kisa}</small></span></button>`};
  openSheet(`<div class="oy-menu"><div class="oy-menu-bas"><h2>Oyun zamanı!</h2><p>Seç, davet gitsin. ${esc((U[c.u]||{}).n||"")} kabul ederse anında başlarsınız.</p></div>
    ${OY_BOLUM.map(([b,ad,alt])=>{const ks=Object.keys(OY_TUR).filter(k=>OY_TUR[k].bolum===b);return ks.length?`<div class="oy-bolum"><h3>${ad}</h3><span>${alt}</span></div><div class="oy-grid">${ks.map(kart).join("")}</div>`:""}).join("")}
    <p class="oy-menu-not">Oynarken sohbet kapanmaz, mesajlaşmaya devam edersiniz.</p></div>`);
  $("#sheet").classList.add("oy-sheet");
  document.querySelectorAll("#sheet [data-oyk]").forEach(b=>b.onclick=()=>oyDavetEt(c,b.dataset.oyk));
}
// sheet kapanınca oyun sınıfı kalksın (başka pencereler normal görünsün)
{const csOy=closeSheet;closeSheet=function(){const s=$("#sheet");if(s)s.classList.remove("oy-sheet");return csOy.apply(this,arguments)}}
{const osOy=openSheet;openSheet=function(){const s=$("#sheet");if(s)s.classList.remove("oy-sheet");return osOy.apply(this,arguments)}}

/* ---------- Yazma kutusundaki oyun kolu ---------- */
function oyDugme(){
  const c=state.chats[openIdx];if(!c||c.status!=="open"||!REMOTE)return;
  const t=$("#mIn");if(!t||$("#oyB"))return;
  const b=document.createElement("button");b.className="tb oy-tb";b.id="oyB";b.type="button";b.innerHTML=OY_KOL;b.setAttribute("aria-label","Oyun oyna");
  let gordu=false;try{gordu=localStorage.getItem("kulis_oyun_gordu")==="1"}catch(e){}
  if(!gordu)b.classList.add("yeni");
  const gif=$("#gifB");(gif||t).before(b);
  // yazarken yan butonlar gizlenir, yazı alanı genişler (WhatsApp gibi)
  const kutu=t.closest(".box");if(kutu&&!t._oyYz){t._oyYz=1;const g=()=>{const k=t.closest(".box");if(k)k.classList.toggle("yaziyor",!!t.value.trim())};t.addEventListener("input",g);
    // Kutu kodla da boşalıyor (mesaj gidince, düzenleme bitince): o zaman "input" olayı gelmez, simgeler gizli kalıyordu
    // (22 Aralık 2026: telefonda ilk mesajdan sonra kamera, ses, oyun ve GIF kayboluyordu). Değer nereden değişirse değişsin bakılır.
    try{const d=Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype,"value");
      Object.defineProperty(t,"value",{configurable:true,get(){return d.get.call(this)},set(v){d.set.call(this,v);g()}})}catch(e){}
    g()}
  b.onclick=()=>{try{localStorage.setItem("kulis_oyun_gordu","1")}catch(e){}b.classList.remove("yeni");oyMenu(c)};
}

/* ---------- Sohbetteki kartlar ---------- */
function oyKartHTML(m){
  const o=oyBul(m.oy.id),k=OY_TUR[m.oy.k]?m.oy.k:null;
  if(!k)return "";
  const T=OY_TUR[k],sty=`--a:${T.renk[0]};--b:${T.renk[1]};--c:${T.renk[2]}`,saat=m.ts?new Date(m.ts).toLocaleTimeString("tr-TR",{hour:"2-digit",minute:"2-digit"}):"";
  if(m.oy.tip==="sonuc"){
    if(!o)return `<div class="oy-sonuc"><div class="oy-sonuc-ust"><span class="oy-mini" style="${sty}">${oyIkon(k,16)}</span><b>${esc(m.t||T.ad)}</b></div></div>`;
    return oySonucKartHTML(o,sty);
  }
  // davet kartı
  const ben=m.me,du=o?o.du:"yukleniyor";
  let alt="",butonlar="";
  if(!o)alt=SOY.hazir?"Bu oyun artık yok":"Yükleniyor…";
  else if(du==="davet"&&ben){alt="Cevap bekleniyor…";butonlar=`<div class="oy-kb"><button type="button" class="oy-k2" data-oy-geri="${o.id}">Geri çek</button></div>`}
  else if(du==="davet"){alt=`${esc(oyAd(o.by))} seni çağırıyor`;butonlar=`<div class="oy-kb"><button type="button" class="oy-k1" data-oy-kabul="${o.id}">Kabul et</button><button type="button" class="oy-k2" data-oy-red="${o.id}">Sonra</button></div>`}
  else if(du==="aktif"){alt="Oyun sürüyor";butonlar=`<div class="oy-kb"><button type="button" class="oy-k1" data-oy-ac="${o.id}">Oyuna dön</button></div>`}
  else if(du==="bitti"){alt="Oyun bitti";butonlar=`<div class="oy-kb"><button type="button" class="oy-k2" data-oy-ac="${o.id}">Sonucu gör</button></div>`}
  else if(du==="red")alt=ben?`${esc(oyAd(o.to))} sonraya bıraktı`:"Sonraya bıraktın";
  else if(du==="iptal")alt="Oyun iptal edildi";
  return `<div class="oy-davet${ben?" ben":""}${du==="red"||du==="iptal"?" sonuk":""}" style="${sty}">
    <div class="oy-davet-ust"><span class="oy-davet-ic">${oyIkon(k,26)}</span><span><b>${T.ad}${ben?" daveti":"?"}</b><small>${alt}</small></span></div>
    ${butonlar}${saat?`<span class="oy-saat">${saat}</span>`:""}</div>`;
}
function oySonucKartHTML(o,sty){
  const T=OY_TUR[o.k],me=R.uid,ot=oyKarisi(o);
  let rozet="",orta="";
  if(T.sonucKart){const r=T.sonucKart(o);rozet=r.rozet;orta=r.orta}
  else if(o.k==="bumu"){const u=bumuUyum(o);rozet=`%${u.yuzde} UYUM`;orta=`<div class="oy-sonuc-skor">${u.ayni}<small>/ ${u.top} aynı</small></div>`}
  else if(o.k==="acil"){rozet="CEVAPLAR AÇIK";orta=`<div class="oy-sonuc-not">${(o.st.q||[]).length} soruyu birlikte cevapladınız</div>`}
  else{rozet=o.kaz==="b"?"BERABERE":o.kaz===me?"KAZANDIN":"KAYBETTİN";const s=oySkor(o.k);
    orta=`<div class="oy-sonuc-vs">${oyYuz(me,44)}<b>${s[me]||0} <i>–</i> ${s[ot]||0}</b>${oyYuz(ot,44)}</div>`}
  return `<div class="oy-sonuc" style="${sty}"><div class="oy-sonuc-ust"><span class="oy-mini">${oyIkon(o.k,16)}</span><b>${T.ad} bitti</b><span class="oy-rozet${o.kaz===me?" alt":""}">${rozet}</span></div>
    ${orta}<div class="oy-kb"><button type="button" class="oy-k1 yesil" data-oy-rovans="${o.k}">Rövanş!</button><button type="button" class="oy-k2" data-oy-ac="${o.id}">Detay</button></div></div>`;
}
{const mhOy=msgHTML;msgHTML=function(m,lk){
  if(!m||!m.oy||m.mod||m.sil||lk)return mhOy(m,lk);
  const h=oyKartHTML(m);if(!h)return mhOy(m,lk);
  return `<div class="m oy-m ${m.me?"me":"them"}"${m.id?` data-mid="${esc(m.id)}"`:""}>${h}</div>`}}
// Boş sohbet: "Bir oyunla başla" kartı
function oyBosKart(c){
  if(!REMOTE||c.status!=="open"||c.msgs.length||!SOY.hazir||SOY.liste.length)return "";
  const k3=["acil","bumu","xox"];
  return `<div class="oy-bos"><p class="oy-bos-ust">Ne yazacağını bilemedin mi?</p><h3>Bir oyunla başla!</h3>
    <div class="oy-bos-l">${k3.map(k=>{const T=OY_TUR[k];return `<button type="button" class="oy-bos-b" data-oyk="${k}" style="--a:${T.renk[0]};--b:${T.renk[1]};--c:${T.renk[2]}">${oyIkon(k,26)}<span>${T.ad}</span></button>`}).join("")}</div>
    <button type="button" class="oy-bos-tum" id="oyBosTum">Tüm oyunlar ›</button></div>`;
}
function oySohbetBagla(){
  const c=state.chats[openIdx];if(!c||!REMOTE)return;
  const kutu=$("#chatIn");if(!kutu)return;
  const m=$("#msgs");
  if(m&&!m.querySelector(".oy-bos")){const h=oyBosKart(c);if(h){oyFont();const y=m.querySelector(".typing");y?y.insertAdjacentHTML("beforebegin",h):m.insertAdjacentHTML("beforeend",h)}}
  if(m&&m.querySelector(".oy-m,.oy-bos"))oyFont();
  kutu.querySelectorAll("[data-oyk]").forEach(b=>b.onclick=()=>oyDavetEt(c,b.dataset.oyk));
  const tum=$("#oyBosTum");if(tum)tum.onclick=()=>oyMenu(c);
  kutu.querySelectorAll("[data-oy-kabul]").forEach(b=>b.onclick=async e=>{e.stopPropagation();b.disabled=true;const o=oyBul(b.dataset.oyKabul);if(!o)return;
    const y=await oyYaz(o,x=>x.du==="davet"&&x.to===R.uid?{du:"aktif"}:null);if(y){track("oyun_kabul_"+o.k);oyKabulSonra(o);oyEkranAc(o.id)}else b.disabled=false});
  kutu.querySelectorAll("[data-oy-red]").forEach(b=>b.onclick=async e=>{e.stopPropagation();b.disabled=true;const o=oyBul(b.dataset.oyRed);if(!o)return;
    await oyYaz(o,x=>x.du==="davet"&&x.to===R.uid?{du:"red"}:null)});
  kutu.querySelectorAll("[data-oy-geri]").forEach(b=>b.onclick=async e=>{e.stopPropagation();b.disabled=true;const o=oyBul(b.dataset.oyGeri);if(!o)return;
    await oyYaz(o,x=>x.du==="davet"&&x.by===R.uid?{du:"iptal"}:null)});
  kutu.querySelectorAll("[data-oy-ac]").forEach(b=>b.onclick=e=>{e.stopPropagation();oyEkranAc(b.dataset.oyAc)});
  kutu.querySelectorAll("[data-oy-rovans]").forEach(b=>b.onclick=e=>{e.stopPropagation();oyDavetEt(c,b.dataset.oyRovans)});
}
{const dcOy=drawChat;drawChat=function(){const r=dcOy.apply(this,arguments);try{oyDugme();oySohbetBagla()}catch(e){console.warn("oyun",e)}return r}}

/* ---------- Oyunları dinle (açık sohbet) ---------- */
{const ocOy=openChat;openChat=function(i){const c=state.chats[i];
  if(REMOTE&&c&&c.id&&KDB.listenOyunlar&&SOY.cid!==c.id){oyEkranKapat();SOY.cid=c.id;SOY.liste=[];SOY.hazir=false;SOY.iz="";
    KDB.listenOyunlar(c.id,l=>{if(SOY.cid!==c.id)return;if(l===null){SOY.hazir=true;return}SOY.liste=l;SOY.hazir=true;
      // sohbetteki kartlar sadece oyunun durumuna bakar: hamlelerde (çizgi, tahmin, kelime) sohbet baştan çizilmez
      const iz=l.map(o=>o.id+":"+o.du+":"+(o.kaz||"")).join("|");
      if(state.chats[openIdx]&&state.chats[openIdx].id===c.id&&iz!==SOY.iz){SOY.iz=iz;try{drawChat()}catch(e){}}
      if(SOY.acik){const o=oyBul(SOY.acik);if(o)oyEkranCiz(o);else oyEkranKapat()}})}
  return ocOy.apply(this,arguments)}}
{const ccOy=closeChat;closeChat=function(){if(SOY.cid){try{KDB.stopOyunlar()}catch(e){}SOY.cid=null;SOY.liste=[];SOY.hazir=false}oyEkranKapat();return ccOy.apply(this,arguments)}}

/* ---------- Oyun ekranı ---------- */
function oyGeriSar(){if(SOY.ccSar)return;SOY.ccSar=1;const cc=closeChat;closeChat=function(){if(SOY.acik){oyEkranKapat();return}return cc.apply(this,arguments)}}
function oyEkranAc(id){
  const o=oyBul(id);if(!o)return;oyFont();oyGeriSar();
  oyGorYaz(o);SOY.acik=id;let e=$("#oyEkran");
  if(!e){e=document.createElement("div");e.id="oyEkran";e.className="oy-ekran";e.setAttribute("role","dialog");e.setAttribute("aria-modal","true");document.body.appendChild(e);
    // parmak ekrandayken gelen güncelleme, dokunulan butonu silip dokunuşu boşa çıkarmasın: bırakınca çizilir
    const bas=()=>{SOY.basili=true;SOY.basT=Date.now()},birak=()=>{SOY.basili=false;clearTimeout(SOY.ertT);if(SOY.ertele){SOY.ertele=false;setTimeout(()=>{if(SOY.basili)return;const o2=SOY.acik&&oyBul(SOY.acik);if(o2)oyEkranCiz(o2)},80)}};
    e.addEventListener("pointerdown",bas,true);e.addEventListener("pointerup",birak,true);e.addEventListener("pointercancel",birak,true)}
  e.classList.add("acik");document.documentElement.classList.add("oyun-acik");
  oyEkranCiz(o);track("oyun_ac_"+o.k);
}
function oyEkranKapat(){SOY.acik=null;const e=$("#oyEkran");if(e){e.classList.remove("acik");e.innerHTML=""}document.documentElement.classList.remove("oyun-acik")}
function oyEkranCiz(o){
  const e=$("#oyEkran");if(!e||!SOY.acik)return;
  if(o.du==="aktif"||o.du==="bitti")oyGorYaz(o);
  const basLim=o.k==="ciz"?30000:1500;// çizerken parmak uzun süre ekranda kalabilir
  // Çiz Bakalım: çizgi ve tahminler ekran baştan kurulmadan yerinde güncellenir (çizerken parmak kesilmez, klavye kapanmaz)
  if(OY_YAMA[o.k]&&OY_YAMA[o.k](o))return;
  if(SOY.basili&&Date.now()-(SOY.basT||0)<basLim){SOY.ertele=true;clearTimeout(SOY.ertT);
    SOY.ertT=setTimeout(()=>{if(!SOY.ertele)return;if(SOY.basili&&Date.now()-(SOY.basT||0)<basLim)return;SOY.basili=false;SOY.ertele=false;const o2=SOY.acik&&oyBul(SOY.acik);if(o2)oyEkranCiz(o2)},basLim+100);return}
  const T=OY_TUR[o.k],c=state.chats[openIdx];if(!c){oyEkranKapat();return}
  // yeniden çizerken yazılanlar (mesaj, cevap, üç cümle), işaretler ve odak kaybolmasın
  const tut={},isaret={};e.querySelectorAll("input[id],textarea[id]").forEach(x=>{tut[x.id]=x.value});
  e.querySelectorAll("input[type=radio]:checked").forEach(x=>{isaret[x.name]=x.value});
  const odak=document.activeElement&&e.contains(document.activeElement)?document.activeElement.id:"";
  const govde=OY_EKRAN[o.k](o,c);
  const sag=o.du==="aktif"?`<button type="button" class="oy-ust-b" id="oyCik">Oyundan çık</button>`:o.du==="davet"&&o.by===R.uid?`<button type="button" class="oy-ust-b" id="oyGeriCek">Geri çek</button>`:"<span class=\"oy-ust-bos\"></span>";
  e.innerHTML=`<div class="oy-e oy-e-${o.k}${o.du==="bitti"?" oy-bitti":""}" style="--a:${T.renk[0]};--b:${T.renk[1]};--c:${T.renk[2]}">
    <div class="oy-ust"><button type="button" class="oy-ust-g" id="oyKapat" aria-label="Sohbete dön">${OY_GERI}</button><h2>${T.ad}</h2>${sag}</div>
    <div class="oy-govde">${govde}</div>
    ${oySonHTML(o,c)}
    <div class="oy-yaz"><label for="oyMsg" class="sr">Mesaj</label><input id="oyMsg" maxlength="500" placeholder="Laf at…" autocomplete="off" enterkeyhint="send"><button type="button" id="oyMsgGo" aria-label="Gönder"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg></button></div>
  </div>`;
  Object.keys(tut).forEach(id=>{const x=document.getElementById(id);if(x&&e.contains(x)&&tut[id])x.value=tut[id]});
  Object.keys(isaret).forEach(n=>{const x=e.querySelector(`input[name="${n}"][value="${isaret[n]}"]`);if(x)x.checked=true});
  if(odak){const x=document.getElementById(odak);if(x&&e.contains(x))x.focus({preventScroll:true})}
  const mi=$("#oyMsg");
  $("#oyKapat").onclick=oyEkranKapat;
  const cik=$("#oyCik");if(cik)cik.onclick=async()=>{if(!confirm("Oyundan çıkmak istiyor musun? Oyun iptal olur."))return;await oyYaz(o,x=>x.du==="aktif"?{du:"iptal",sira:""}:null)};
  const gc=$("#oyGeriCek");if(gc)gc.onclick=()=>oyYaz(o,x=>x.du==="davet"&&x.by===R.uid?{du:"iptal"}:null);
  const gonder=()=>{const v=mi.value.trim();if(!v)return;const mc=modCheck(v,"mesaj");if(mc){toast(mc);return}const bad=contactBlock(v);if(bad){toast(`${bad} paylaşılamaz`);return}
    // sohbetteki gibi: mesaj hemen görünür, gitmezse geri alınır
    mi.value="";const om={me:true,t:v,ts:Date.now()};c.msgs.push(om);try{drawChat()}catch(x){}SOY.sonBen=v;const o3=oyBul(SOY.acik);if(o3)oyEkranCiz(o3);
    KDB.sendMsg(c.id,v).catch(er=>{if(er&&er.yerel)KDB.bekleyenSil(er.yerel);c.msgs=c.msgs.filter(x=>x!==om);try{drawChat()}catch(x){}if(!mi.value)mi.value=v;toast(writeErr(er,"mesaj"))})};
  $("#oyMsgGo").onclick=gonder;mi.onkeydown=ev=>{if(ev.key==="Enter"){ev.preventDefault();gonder()}};
  (OY_BAGLA[o.k]||(()=>{}))(o,c);
  // hamle sunucuya giderken oyun butonları kapalı durur (çift dokunuş ya da eski soruya cevap gitmesin)
  if(SOY.mesgul&&o.k!=="ciz"){e.querySelector(".oy-govde").classList.add("bekliyor");e.querySelectorAll(".oy-govde button").forEach(b=>b.disabled=true)}
}
// oyun başladıktan sonraki son mesaj (senin ya da onun)
function oySonHTML(o,c){const son=[...c.msgs].reverse().find(m=>!m.oy&&!m.sil&&!m.mod&&m.t&&(m.ts||0)>=(o.ts||0));
  return son?`<div class="oy-son${son.me?" ben":""}">${oyYuz(son.me?R.uid:c.u,26)}<span>${son.me?"Sen: ":""}${esc(String(son.t).slice(0,140))}</span></div>`:""}
// Süreli oyunlarda sayaç: başlangıç anı (bt) yazan telefonun saatinden gelir. İki telefonun saati farklıysa süre yanlış
// akmasın diye: bt bu cihazın onu ilk gördüğü anla uyumluysa (15 sn içinde) bt, değilse ilk görülen an esas alınır.
function oyYerelBas(anahtar,bt){if(!bt)return 0;SOY.gor=SOY.gor||{};const k=anahtar+":"+bt;if(!SOY.gor[k])SOY.gor[k]=Date.now();const g=SOY.gor[k];return Math.abs(g-bt)<=15000?bt:g}
// üst bilgi: iki oyuncu, skor/durum
// ek: {uid: adın altına yazılacak küçük şey}, sira: sırayı oyun kendi tutuyorsa (Kelime Zinciri)
function oyYuz(uid,b){const k=uid===R.uid?"me":uid;let h="";try{h=userOf(k)?av(k,b||54,true):""}catch(e){}return `<span class="oy-yuz" style="width:${b||54}px;height:${b||54}px">${h||`<span class="oy-av">${esc(oyAd(uid).charAt(0).toLocaleUpperCase("tr"))}</span>`}</span>`}
function oyOyuncular(o,orta,ek,sira){const me=R.uid,ot=oyKarisi(o),bit=o.du==="bitti",s=o.du==="aktif"?(sira||o.sira):"",kaz=bit&&o.kaz!=="b"?o.kaz:"";
  const kisi=(u,ad)=>`<div class="oy-oyuncu${s===u?" sirada":""}${kaz===u?" kazanan":kaz?" kaybeden":""}">${oyYuz(u,bit?78:54)}<b>${ad}</b>${ek&&ek[u]?ek[u]:""}</div>`;
  return `<div class="oy-vs${bit?" bitti":""}${s?" sirali":""}">${kisi(me,"Sen")}<div class="oy-vs-orta">${orta||'<span class="oy-vs-r">VS</span>'}</div>${kisi(ot,esc(oyAd(ot)))}</div>`}
// "gece_kusu'nun", "mert'in": adın son harfine göre ek
function oyNin(ad){const t=String(ad).toLocaleLowerCase("tr"),r={0:"ın",1:"in",2:"nin",3:"ün",4:"ün",5:"in",6:"nın",7:"nin",8:"in",9:"un"}[t.slice(-1)];if(r)return ad+"'"+r;
  const u=(t.match(/[aeıioöuü]/g)||["i"]).pop(),e={a:"ı","ı":"ı",e:"i",i:"i",o:"u",u:"u","ö":"ü","ü":"ü"}[u];return ad+"'"+(/[aeıioöuü]$/.test(t)?"n":"")+e+"n"}
// ilerleme şeridi: her parça bir soru. sinif(i) "" | "simdi" | "dolu" | "ayni" | "farkli"
const oySerit=(n,sinif,ad)=>`<div class="oy-serit" role="img" aria-label="${ad||""}">${Array.from({length:n},(_,i)=>`<span class="${sinif(i)}"></span>`).join("")}</div>`;
// bitişte sohbeti açacak hazır cümle: dokununca yazı kutusuna gelir, göndermek kişiye kalır
function oyKonus(o){const me=R.uid,ot=oyKarisi(o),st=o.st||{},k=y=>String(y).slice(0,90);
  if(o.k==="bumu"){const a=(st.c||{})[me]||"",b=(st.c||{})[ot]||"",i=[...a].findIndex((x,n)=>x!==b[n]);if(i<0)return "Her şeyde aynıyız, biraz ürktüm.";const P=BUMU_SORU[(st.q||[])[i]];return P?`${P[b[i]==="a"?0:1]} demişsin, ben ${P[a[i]==="a"?0:1]} dedim. Savun bakalım.`:""}
  if(o.k==="tani"){const a=(st.c||{})[me]||"",b=(st.c||{})[ot]||"";for(let i=0;i<(st.q||[]).length;i++)if(a[2*i+1]!==b[2*i]){const S=TANI_SORU[st.q[i]];return S?`${S[0]} ${S[1][+b[2*i]]} demişsin, hiç beklemezdim.`:""}return "Beni böyle tanıman hoşuma gitti."}
  if(o.k==="yalan"){const y=(st.y||{})[ot],i=y?[0,1,2].find(n=>n!==y.l):-1;return y?`“${k(y.s[i])}” doğruymuş, bunu anlatman lazım.`:""}
  if(o.k==="acil"){const c=((st.c||{})[ot]||[])[0];return c?`“${k(c)}” demişsin, devamını merak ettim.`:""}
  return ""}
function oyKonusHTML(o){const t=o.du==="bitti"?oyKonus(o):"";return t?`<button type="button" class="oy-konus" data-oykonus="${esc(t)}"><small>Buradan devam et</small>${esc(t)}</button>`:""}
function oyDurumHap(t,tur){return `<div class="oy-hap ${tur||""}">${t}</div>`}
function oyDavetGovde(o){const ben=o.by===R.uid;
  if(o.du==="davet")return `<div class="oy-bekle">${ben?`<p>${esc(oyAd(o.to))} davetini henüz kabul etmedi.</p><p class="oy-kucuk">Kabul edince oyun burada başlar.</p>`:`<p>${esc(oyAd(o.by))} seni oynamaya çağırıyor.</p><button type="button" class="oy-b3" id="oyKabulE">Kabul et</button>`}</div>`;
  if(o.du==="red")return `<div class="oy-bekle"><p>Davet sonraya bırakıldı.</p></div>`;
  if(o.du==="iptal")return `<div class="oy-bekle"><p>Bu oyun iptal edildi.</p></div>`;
  return ""}
function oyDavetBagla(o){const k=$("#oyKabulE");if(k)k.onclick=async()=>{k.disabled=true;const y=await oyYaz(o,x=>x.du==="davet"&&x.to===R.uid?{du:"aktif"}:null);if(!y)k.disabled=false;else oyKabulSonra(o)}}
// Kabul edilir edilmez biten oyunlar (Burç Uyumu): kabul eden sonucu yazar
async function oyKabulSonra(o){const T=OY_TUR[o.k];if(!T||!T.anlik)return;
  for(let i=0;i<6;i++){await new Promise(r=>setTimeout(r,300+i*300));const g=oyBul(o.id)||o;if(g.du==="bitti")return;if(SOY.mesgul)continue;const y=await oyYaz(g,x=>x.du==="aktif"?{du:"bitti",kaz:"b",sira:""}:null);if(y)return}}
function oyRovansHTML(o){return o.du==="bitti"?`${oyKonusHTML(o)}<div class="oy-alt-b iki son"><button type="button" class="oy-b2" id="oyBaska">Başka oyun</button><button type="button" class="oy-b3" id="oyRovans">Rövanş</button></div>`:""}
function oyRovansBagla(o,c){const r=$("#oyRovans");if(r)r.onclick=()=>{oyEkranKapat();oyDavetEt(c,o.k)};const b=$("#oyBaska");if(b)b.onclick=()=>{oyEkranKapat();oyMenu(c)};
  const k=document.querySelector("#oyEkran [data-oykonus]");if(k)k.onclick=()=>{const m=$("#oyMsg");if(m){m.value=k.dataset.oykonus;m.focus()}}}

// XOX hamle süresi: sadece sırası olanın ekranında sayar
function xoxSaat(o){clearInterval(SOY.xoT);const n=o.st.n||0;if(o.du!=="aktif"||o.sira!==R.uid||n<2)return;const bas=oyYerelBas(o.id+":xo"+n,o.st.bt||o.at)||Date.now();
  const tik=()=>{const k=$("#xoSure"),sn=$("#xoSn");if(!SOY.acik||!k||!sn){clearInterval(SOY.xoT);return}const kal=Math.max(0,XOX_SURE-(Date.now()-bas)/1000);
    sn.textContent=Math.ceil(kal);k.style.setProperty("--p",kal/XOX_SURE);k.classList.toggle("az",kal<=3);
    if(kal<=0&&!SOY.mesgul){clearInterval(SOY.xoT);oyYaz(o,x=>OY_KURAL.xox.gec(x,n))}};
  SOY.xoT=setInterval(tik,200);tik()}
const OY_YAMA={};
const OY_EKRAN={
  xox(o){const me=R.uid,s=oySkor("xox"),ot=oyKarisi(o),b=(o.st.b||"_________"),w=o.du==="bitti"?xoxKazanan(b):null;
    const ust=oyOyuncular(o,`<b class="oy-skor">${s[me]||0} – ${s[ot]||0}</b>${o.du==="aktif"&&o.st.n?`<small>hamle ${o.st.n}/${XOX_SINIR}</small>`:""}`);
    if(o.du==="davet"||o.du==="red"||o.du==="iptal")return ust+oyDavetGovde(o);
    const isaret=u=>o.st.x===u?"X":"O";
    const tas=t=>t==="X"?`<svg class="oy-tas" viewBox="0 0 62 64" aria-hidden="true"><path d="M13 15l36 36M49 15L13 51" stroke="#B8381F" stroke-width="16" stroke-linecap="round" fill="none"/><path d="M13 10l36 36M49 10L13 46" stroke="#FF6B4A" stroke-width="16" stroke-linecap="round" fill="none"/></svg>`
      :t==="O"?`<svg class="oy-tas" viewBox="0 0 62 64" aria-hidden="true"><circle cx="31" cy="35" r="20" fill="none" stroke="#1A5FB0" stroke-width="14"/><circle cx="31" cy="30" r="20" fill="none" stroke="#3DB2FF" stroke-width="14"/></svg>`:"";
    const gid=o.du==="aktif"&&o.sira?xoxGidecek({...o.st,b},isaret(o.sira)):-1;
    const tahta=[...b].map((t,i)=>`<button type="button" class="oy-kare${w&&w.h.includes(i)?" kazan":""}${i===gid?" gidecek":""}" data-xox="${i}" aria-label="Kare ${i+1}${t==="_"?", boş":": "+t}${i===gid?", bu hamlede kalkacak":""}"${t!=="_"||o.du!=="aktif"||o.sira!==me?" disabled":""}>${tas(t)}</button>`).join("");
    let hap;
    if(o.du==="bitti")hap=o.kaz==="b"?oyDurumHap("Berabere!","beyaz"):o.kaz===me?oyDurumHap("Kazandın!","sari"):oyDurumHap(`${esc(oyAd(ot))} kazandı`,"mavi");
    else if(o.du==="aktif")hap=o.sira===me?oyDurumHap(`Sıra sende! <small>(${isaret(me)})</small>`,"turuncu"):oyDurumHap(`${esc(oyAd(ot))} düşünüyor…`,"soluk");
    return ust+`${o.du==="aktif"&&(o.st.n||0)>=2?`<div class="oy-xsure${o.sira===me?"":" kapali"}" id="xoSure"><i><em></em></i><b id="xoSn">${XOX_SURE}</b></div>`:""}<div class="oy-xox-tepsi"><div class="oy-xox">${tahta}</div></div>${o.du==="aktif"?`<p class="oy-kucuk oy-ortala">${gid<0?"Herkesin 3 taşı var. Dördüncüyü koyunca en eskisi kalkar.":o.sira===me?"Soluk taşın bu hamlede kalkacak.":`${esc(oyNin(oyAd(ot)))} soluk taşı bu hamlede kalkacak.`}</p>`:o.st.n?`<p class="oy-kucuk oy-ortala">${o.st.n} hamlede bitti</p>`:""}`+hap+oyRovansHTML(o)},
  bumu(o){const me=R.uid,ot=oyKarisi(o),q=o.st.q||[],c=o.st.c||{},a=c[me]||"",b=c[ot]||"";
    if(o.du==="davet"||o.du==="red"||o.du==="iptal")return oyOyuncular(o)+oyDavetGovde(o);
    if(o.du==="bitti"||a.length>=q.length){
      const u=bumuUyum(o),bitti=o.du==="bitti";
      const satir=q.map((qi,i)=>{const P=BUMU_SORU[qi]||["?","?"],x=a[i],y=b[i];if(x==null)return "";const gor=y!=null;
        return `<li class="${gor?(x===y?"ayni":"farkli"):""}"><span>${esc(P[0])} / ${esc(P[1])}</span><b>${esc(P[x==="a"?0:1])}</b>${gor?`<i>${x===y?OY_TIK:esc(P[y==="a"?0:1])}</i>`:`<i class="bek">…</i>`}</li>`}).join("");
      return (bitti?oyOyuncular(o,`<b class="oy-skor">%${u.yuzde}</b><small>uyum</small>`):"")+`<div class="oy-bumu-son">${bitti?oySerit(q.length,i=>a[i]===b[i]?"ayni":"farkli",`${u.ayni} aynı`)+`<p class="oy-ortala oy-ozet">${u.top} sorunun ${u.ayni} tanesinde aynı şeyi seçtiniz</p>`:`<div class="oy-bekle"><p>Sen bitirdin</p><p class="oy-kucuk">${esc(oyAd(ot))} ${b.length}/${q.length} soruyu cevapladı. O da bitirince uyumunuz çıkar.</p></div>`}
        <ul class="oy-liste">${satir}</ul></div>`+oyRovansHTML(o)}
    const i=a.length,P=BUMU_SORU[q[i]]||["?","?"],otDurum=b.length>i?`${esc(oyAd(ot))} bu soruyu cevapladı`:`${esc(oyAd(ot))} ${b.length}/${q.length} soruyu cevapladı`;
    const onceki=i>0&&b.length>=i?(a[i-1]===b[i-1]?`<div class="oy-onceki ayni">${OY_TIK} Önceki soruda aynısını seçtiniz</div>`:`<div class="oy-onceki">Önceki soruda ${esc(oyAd(ot))} “${esc((BUMU_SORU[q[i-1]]||["?","?"])[b[i-1]==="a"?0:1])}” dedi</div>`):"";
    return `<div class="oy-bumu">${oySerit(q.length,j=>j===i?"simdi":j>i?"":b[j]==null?"dolu":a[j]===b[j]?"ayni":"farkli",`Soru ${i+1} / ${q.length}`)}<h3 class="oy-baslik">Hangisi sensin?</h3>
      <div class="oy-ikili"><button type="button" class="oy-secim a" data-bumu="a">${esc(P[0])}</button><span class="oy-vs-r">ya da</span><button type="button" class="oy-secim b" data-bumu="b">${esc(P[1])}</button></div>
      ${onceki}<div class="oy-kucuk oy-ortala">${otDurum}</div></div>`},
  acil(o){const me=R.uid,ot=oyKarisi(o),q=o.st.q||[],i=o.st.i||0,c=o.st.c||{},a=(c[me]||[])[i],b=(c[ot]||[])[i],soru=(ACIL_SORU[q[i]]||["?"])[0],cesur=(ACIL_SORU[q[i]]||[])[1];
    if(o.du==="davet"||o.du==="red"||o.du==="iptal")return oyOyuncular(o)+oyDavetGovde(o);
    const nokta=oySerit(q.length,j=>j<i||(j===i&&a!=null&&b!=null)?"dolu":j===i?"simdi":"",`Soru ${i+1} / ${q.length}`),once=j=>`<li><b>${esc((ACIL_SORU[q[j]]||["?"])[0])}</b><p><small>Sen</small>${esc((c[me]||[])[j]||"—")}</p><p><small>${esc(oyAd(ot))}</small>${esc((c[ot]||[])[j]||"—")}</p></li>`;
    if(o.du==="bitti"){
      return oyOyuncular(o,`<b class="oy-skor">${q.length}</b><small>soru</small>`)+oyDurumHap("Hepsi açıldı","beyaz")+`<div class="oy-acil-son"><ul class="oy-acil-l">${q.map((x,j)=>once(j)).join("")}</ul></div>`+oyRovansHTML(o)}
    const ikisi=a!=null&&b!=null;
    return `<div class="oy-acil">${nokta}
      <div class="oy-soru-kart"><span class="oy-soru-etk">${cesur?"CESUR SORU":"SORU "+(i+1)}</span><div class="oy-soru">${esc(soru)}</div><small>İkiniz de yazınca cevaplar aynı anda açılır</small></div>
      <div class="oy-cevap ben"><small>Senin cevabın${a!=null?" · gönderildi":""}</small>${a!=null?esc(a):`<textarea id="acilIn" maxlength="200" rows="2" placeholder="Cevabını yaz…"></textarea><button type="button" class="oy-b3 kucuk" id="acilGo">Gönder</button>`}</div>
      <div class="oy-cevap${ikisi?" acildi":" kilit"}${b!=null?" hazir":""}"><small>${esc(oyAd(ot))}</small>${ikisi?esc(b):`<span class="oy-bulanik">${b!=null?"Cevabı hazır. Seninki gelince kart döner.":"Henüz yazmadı"}</span>`}</div>
      ${ikisi?`<div class="oy-alt-b"><button type="button" class="oy-b3" id="acilSonra">Sonraki soru</button></div>`:a==null&&b==null?`<div class="oy-alt-b iki"><button type="button" class="oy-b2" id="acilBaska">Başka soru</button><button type="button" class="oy-b2 cesur" id="acilCesur">Daha cesur soru</button></div>`:""}
      ${i>0?`<details class="oy-eski"><summary>Önceki cevaplar (${i})</summary><ul class="oy-acil-l">${Array.from({length:i},(_,j)=>once(i-1-j)).join("")}</ul></details>`:""}</div>`},
  yalan(o){const me=R.uid,ot=oyKarisi(o),y=o.st.y||{},t=o.st.t||{};
    if(o.du==="davet"||o.du==="red"||o.du==="iptal")return oyOyuncular(o)+oyDavetGovde(o);
    if(!y[me]&&o.du==="aktif")return `<div class="oy-yalan"><h3 class="oy-baslik">Üç şey yaz</h3><p class="oy-kucuk oy-ortala">İkisi doğru, biri yalan olsun. Yalan olanı işaretle.</p>
      ${[0,1,2].map(i=>`<div class="oy-yalan-g"><span class="oy-harf">${i+1}</span><input id="yl${i}" maxlength="120" placeholder="${["Hiç denize girmedim","Bir konserde sahneye çıktım","Gece 3'ten önce uyumam"][i]}" autocomplete="off"><label class="oy-yalan-l"><input type="radio" name="ylL" value="${i}"><span>Yalan bu</span></label></div>`).join("")}
      <div class="oy-alt-b"><button type="button" class="oy-b3" id="ylGo">Gönder</button></div></div>`;
    if(!y[ot]&&o.du==="aktif")return `<div class="oy-bekle"><p>Seninkiler gitti.</p><p class="oy-kucuk">${esc(oyAd(ot))} kendi üç şeyini yazıyor…</p></div>`;
    const S=y[ot]||{s:[]},bildi=t[me]!=null,acik=bildi||o.du==="bitti";
    const kart=S.s.map((s,i)=>{const yalanMi=i===S.l,sec=t[me]===i;
      return `<button type="button" class="oy-yalan-k${acik&&yalanMi?" yalan":""}${acik&&!yalanMi?" dogru":""}" data-yalan="${i}"${acik?" disabled":""}><span class="oy-harf">${"ABC"[i]}</span><span>${esc(s)}</span>${acik&&yalanMi?'<em class="oy-damga">YALAN!</em>':""}${acik&&sec&&!yalanMi?'<em class="oy-sec">senin seçimin</em>':""}</button>`}).join("");
    let alt="";
    if(bildi){const dogru=t[me]===S.l;alt=`<div class="oy-sonuc-kutu${dogru?" iyi":""}"><b>${dogru?"+10":"0"}</b><span>${dogru?"Yakaladın!":"Kaçtı!"} ${o.du==="bitti"?"":esc(oyAd(ot))+" de seninkileri tahmin ediyor…"}</span></div>`}
    if(o.du==="bitti"){const M=y[me]||{s:[]},ob=t[ot]===M.l;alt+=`<div class="oy-sonuc-kutu${ob?"":" iyi"}"><b>${ob?"Bildi":"Bilemedi"}</b><span>${esc(oyAd(ot))} senin yalanını ${ob?"yakaladı":"yakalayamadı"}: “${esc(M.s[M.l]||"")}”</span></div>`+
      ""}
    return (o.du==="bitti"?oyOyuncular(o,'<span class="oy-vs-r">VS</span>')+oyDurumHap(o.kaz==="b"?"Berabere!":o.kaz===me?"Kazandın!":`${esc(oyAd(ot))} kazandı`,o.kaz===me?"sari":"beyaz"):"")+`<div class="oy-yalan">${o.du==="bitti"?"":`<div class="oy-kim">${oyYuz(ot,54)}<b>${esc(oyAd(ot))}</b></div><h3 class="oy-baslik">Hangisi yalan?</h3>`}<div class="oy-yalan-liste">${kart}</div>${alt}</div>`+oyRovansHTML(o)}
};
const OY_BAGLA={
  xox(o,c){oyDavetBagla(o);oyRovansBagla(o,c);document.querySelectorAll("#oyEkran [data-xox]").forEach(b=>b.onclick=()=>{const i=+b.dataset.xox;oyYaz(o,x=>OY_KURAL.xox.hamle(x,i))});xoxSaat(o)},
  bumu(o,c){oyDavetBagla(o);oyRovansBagla(o,c);const n=((o.st.c||{})[R.uid]||"").length;document.querySelectorAll("#oyEkran [data-bumu]").forEach(b=>b.onclick=()=>{const s=b.dataset.bumu;document.querySelectorAll("#oyEkran [data-bumu]").forEach(x=>x.disabled=true);b.classList.add("secili");
    oyYaz(o,x=>OY_KURAL.bumu.hamle(x,s,n)).then(y=>{if(!y)document.querySelectorAll("#oyEkran [data-bumu]").forEach(x=>x.disabled=false)})})},
  acil(o,c){oyDavetBagla(o);oyRovansBagla(o,c);const n=o.st.i||0;
    const g=$("#acilGo");if(g)g.onclick=()=>{const t=$("#acilIn"),v=(t.value||"").trim();if(!v){t.focus();return}
      const mc=modCheck(v,"mesaj");if(mc){toast(mc);return}const bad=contactBlock(v);if(bad){toast(`${bad} paylaşılamaz`);return}
      const soru=(o.st.q||[])[n];g.disabled=true;let baska=false;oyYaz(o,x=>{baska=(x.st.q||[])[n]!==soru;return baska?null:OY_KURAL.acil.cevap(x,v,n)}).then(y=>{if(!y){g.disabled=false;if(baska)toast(`${oyAd(oyKarisi(o))} soruyu değiştirdi, yeni soruya bak`)}})};
    const s=$("#acilSonra");if(s)s.onclick=()=>{s.disabled=true;oyYaz(o,x=>OY_KURAL.acil.sonraki(x,n)).then(y=>{if(!y)s.disabled=false})};
    const ba=$("#acilBaska");if(ba)ba.onclick=()=>oyYaz(o,x=>OY_KURAL.acil.degistir(x,false,n));
    const ce=$("#acilCesur");if(ce)ce.onclick=()=>oyYaz(o,x=>OY_KURAL.acil.degistir(x,true,n))},
  yalan(o,c){oyDavetBagla(o);oyRovansBagla(o,c);
    const g=$("#ylGo");if(g)g.onclick=()=>{const s=[0,1,2].map(i=>($("#yl"+i).value||"").trim()),l=document.querySelector("#oyEkran input[name=ylL]:checked");
      if(s.some(x=>!x)){toast("Üçünü de yaz");return}if(!l){toast("Hangisinin yalan olduğunu işaretle");return}
      for(const v of s){const mc=modCheck(v,"mesaj");if(mc){toast(mc);return}const bad=contactBlock(v);if(bad){toast(`${bad} paylaşılamaz`);return}}
      g.disabled=true;oyYaz(o,x=>OY_KURAL.yalan.yaz(x,s,+l.value)).then(y=>{if(!y)g.disabled=false})};
    document.querySelectorAll("#oyEkran [data-yalan]").forEach(b=>b.onclick=()=>{document.querySelectorAll("#oyEkran [data-yalan]").forEach(x=>x.disabled=true);oyYaz(o,x=>OY_KURAL.yalan.tahmin(x,+b.dataset.yalan))})}
};
// Geri tuşu (tarayıcı ve Android) sohbeti kapatmak için closeChat'i çağırır: oyun ekranı açıksa önce sadece o kapanır.
// En dıştaki closeChat'i sarmak için ilk oyun ekranı açılışında (giriş sonrası bütün sarmalayıcılar kurulmuşken) bir kez sarılır.
document.addEventListener("keydown",e=>{if(e.key==="Escape"&&SOY.acik)oyEkranKapat()});
