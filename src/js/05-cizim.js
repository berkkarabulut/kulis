/* ============ ÇİZİM ============ */
function render(){
  document.querySelectorAll(".nb").forEach(b=>b.dataset.tab===state.tab?b.setAttribute("aria-current","page"):b.removeAttribute("aria-current"));
  $("#premPill").innerHTML=state.premium?"Premium":`${IC.lock} Premium`;
  // alt menüdeki Mesajlar sayısı, Mesajlar ekranında kalın görünen sohbetler ve görünen isteklerle aynı kuraldan sayılır
  const unread=state.chats.filter(c=>typeof sohbetOkunmamis==="function"?(typeof okunmamisSayi==="function"&&okunmamisSayi(c)>0)||sohbetOkunmamis(c):c.unread).length+istekListesi().length+(REMOTE&&R.ekip&&R.ekip.userUnread?1:0);
  $("#pip").hidden=!unread;$("#pip").textContent=unread;
  const nu=state.notifs.filter(n=>typeof zildeOkundu==="function"?!zildeOkundu(n):!n.read).length;$("#bellPip").hidden=!nu;$("#bellPip").textContent=nu>9?"9+":nu;$("#topBell").setAttribute("aria-label",nu?`Bildirimler, ${nu} yeni`:"Bildirimler");
  {const V={akis:vAkis,kesfet:vKesfet,mesajlar:vMesajlar,ben:vBen};if(typeof V[state.tab]!=="function")state.tab="akis";V[state.tab]()}// eski sürümden kalma ya da bozuk sekme adı siteyi çökertmesin
}
function allPosts(){return DEMO?[...state.myPosts,...POSTS]:[...state.myPosts]}
const isBoosted=p=>REMOTE?(!!p.feat&&Date.now()<p.feat):(!!p.boost&&Date.now()-p.boost<864e5);
function boostLeft(p){const end=REMOTE?p.feat:p.boost+864e5;const h=Math.max(1,Math.ceil((end-Date.now())/36e5));return h+" saat"}
// PC'de itiraf görselli kart olur (css/67-pc.css, görseller icons/kart). Görsel itirafın kimliğinden rastgele çıkar, yani sayfa yenilenince değişmez.
// karoDagit: akışta alt alta iki aynı görsel gelirse alttakini kaydırır. 5 numara gece göğüdür, yazanın burcunun takımyıldızı çıkar (anonimde ASLA: burcu belli olmasın)
const KARO=new Map(),KARO_N=8;
function karoNo(id){let n=KARO.get(id);if(n===undefined){let h=2166136261;for(const c of String(id))h=Math.imul(h^c.charCodeAt(0),16777619);h^=h>>>15;h=Math.imul(h,2246822507);h^=h>>>13;n=(h>>>0)%KARO_N;KARO.set(id,n)}return n}
function karoDagit(l){let o=-1;for(const p of l){let n=karoNo(p.id);if(n===o){n=(n+1+String(p.id).charCodeAt(0)%(KARO_N-1))%KARO_N;KARO.set(p.id,n)}o=n}}
function karoRenk(id,burc){const n=karoNo(id);return "karo"+n+(n===5&&burc&&Z[burc]?" burc-"+burc:"")}
const karoBurc=p=>{if(p.anon)return "";const u=p.u==="me"?state.me:U[p.u];return u&&u.s||""};
// İtirafın altı (23 Aralık 2026, ekip kararı + Berk). Eskiden 8 küçük simge tek satırdaydı, iki konuşma balonu birbirine karışıyordu.
//   1. satır his: Beğen, Ben de, Tepki ver, Alkışla. Hepsi eşit genişlikte: üstte simge ve sayı, altta yazısı.
//   2. satır söz: yorum kutusu ve "Özelden yaz". Paylaş, Bildir bayrağı ve üç nokta ismin hizasında.
//   Yorum yoksa kutu "Sen ne dersin?" der ve basınca yazma alanı açılır, varsa "Yorum" ve yanında yorum sayısı.
const ZARF_IC='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 3L10.5 13.5M21 3l-6.8 18-3.7-7.5L3 9.8z"/></svg>';
function sozSatiri(p,full){
  const n=cmN(p),mine=p.u==="me",yaz=!n&&!mine;
  const y=full?"":`<button class="soz soz-y${n?" var":""}" data-open="${p.id}"${yaz?" data-cmyaz":""}>${IC.cm}<span>${n||mine?"Yorum":"Sen ne dersin?"}</span>${n?`<b aria-label="${n} yorum">${n}</b>`:""}</button>`;
  const d=mine||p.anon?"":`<button class="soz soz-d dm" data-dm="${p.u}" data-from="${p.id}">${ZARF_IC}<span>Özelden yaz</span></button>`;
  return y||d?`<div class="it-soz">${y}${d}</div>`:""}
function postHTML(p,opts={}){
  const my=state.react[p.id];
  const long=p.t.length>150;
  return `<article class="it">
   <div class="it-top">${p.anon?`<span class="who anon-who"><span class="av anon-av" style="width:36px;height:36px">?</span><span><b>Anonim${p.u==="me"?" <em class=\"me-tag\">sen</em>":""}</b><small>${p.ago}</small></span></span>`:who(p.u,p.ago)}<span class="it-cat">${CATN[p.cat]||""}</span><button class="ib it-pay" data-share="${p.id}" aria-label="Hikâyede paylaş" title="Hikâyede paylaş">${IC.share}</button>${p.u==="me"?"":`<button class="ib it-bildir" data-report="p:${p.id}" aria-label="Bildir" title="Bildir">${IC.flag}</button>`}<button class="ib it-nokta" data-more="${p.id}" aria-label="Diğer seçenekler">${IC.more}</button></div>
   ${p.q?`<p class="it-q">${esc(p.q)}</p>`:""}<blockquote class="${long?"long ":""}${p.t.length>330?"cok ":""}${karoRenk(p.id,karoBurc(p))}" ${opts.full?"":`data-open="${p.id}"`}>${esc(p.t)}</blockquote>
   <div class="it-foot"><div class="reacts">${tepkiSatiri(p,my)}${typeof alkisButon==="function"?alkisButon(p):""}</div></div>${sozSatiri(p,opts.full)}</article>`;
}
const reactTotal=p=>Object.values(p.r).reduce((a,b)=>a+b,0);
// Akış parça parça çizilir (22 Aralık 2026): 150 itirafın hepsi her değişiklikte baştan kuruluyordu, telefonda her seferinde
// ~0,4 sn donuyordu. İlk AKC.PARCA itiraf çizilir, kaydırdıkça devamı eklenir. Canlı değişiklikler: f3-canli-ekran.js
const AKC={PARCA:20,n:20,imza:"",kalan:[],kirli:false,hafif:false,son:new Map()};
const akImza=()=>[state.cat,state.sort,typeof ARA==="string"?ARA:"",typeof MSF!=="undefined"&&MSF.on?1:0,state.me?1:0].join("|");
function akYaz(p,opts){const h=postHTML(p,opts);AKC.son.set(p.id,h);return h}
// Üye girdi ama itiraflar sunucudan daha gelmedi: "Burası henüz boş" yazmasın, boş kart taslağı dursun (22 Aralık 2026)
const akisBekliyor=()=>REMOTE&&!!state.me&&!(typeof MSF!=="undefined"&&MSF.on)&&!R.postsHam&&state.cat==="hepsi";
const AKIS_BEKLE=`<div class="ak-bekle" role="status" aria-label="İtiraflar yükleniyor">${'<div class="ak-bk"><i></i><i></i><i></i></div>'.repeat(3)}</div>`;
function vAkis(){
  let list=allPosts().filter(p=>(state.cat==="hepsi"||p.cat===state.cat)&&!state.hidden.has("p:"+p.id));
  const boosted=list.filter(isBoosted);list=list.filter(p=>!isBoosted(p));
  let feat=null;
  const WK=7*864e5,score=p=>reactTotal(p)*2+cmN(p);let rank=false;
  if(state.sort==="hafta"){list=list.concat(boosted.splice(0)).filter(p=>!p.ts||Date.now()-p.ts<WK).sort((a,b)=>score(b)-score(a)).slice(0,10);rank=true}
  // Popüler: tepki sayısı + yeni itiraflara ilk 6 saatte azalan bir öncelik (yeni yazılan, 6 tepkili bir itiraf kadar öne çıkar)
  const YENI=6*36e5,taze=p=>p.ts&&Date.now()-p.ts<YENI?6*(1-(Date.now()-p.ts)/YENI):0,pop=p=>reactTotal(p)+taze(p);
  // Üyede "Senin için" sırası: h6-akis-sira.js. Aşağıdaki eski sıra sadece misafir vitrininde.
  if(state.sort==="populer"&&typeof akSirala==="function"&&!(typeof MSF!=="undefined"&&MSF.on)){const s=akSirala(list);list=s.list;feat=s.feat}
  else if(state.sort==="populer"){list=[...list].sort((a,b)=>(b.u==="me")-(a.u==="me")||pop(b)-pop(a));
    if(state.cat==="hepsi"&&list.length>2){let i=-1;list.forEach((p,j)=>{if(p.u!=="me"&&(i<0||reactTotal(p)>reactTotal(list[i])))i=j});if(i>=0&&reactTotal(list[i])>0)feat=list.splice(i,1)[0]}}
  {const im=akImza();if(im!==AKC.imza){AKC.imza=im;AKC.n=AKC.PARCA}}
  karoDagit([...boosted,...(feat?[feat]:[]),...list]);AKC.son.clear();AKC.kirli=false;AKC.kalan=rank?[]:list.slice(AKC.n);const gor=rank?list:list.slice(0,AKC.n);
  view.innerHTML=`${instBanner()}${qCard()}${dailyCard()}<div class="cats" role="toolbar" aria-label="Kategori">${CATS.map(([k,l])=>`<button class="c" data-cat="${k}" aria-pressed="${state.cat===k}">${l}</button>`).join("")}</div>
   <div class="feed-head"><div class="seg2" role="group" aria-label="Sıralama"><button data-sort="populer" aria-pressed="${state.sort==="populer"}">Senin için</button><button data-sort="yeni" aria-pressed="${state.sort==="yeni"}">Yeni</button><button data-sort="hafta" aria-pressed="${state.sort==="hafta"}">Haftanın</button></div></div>
   ${boosted.map(p=>`<div class="boost-wrap"><div class="boost-tag">${IC.spark}Öne çıkarıldı</div>${akYaz(p)}</div>`).join("")}${feat?`<div class="feat"><div class="it" style="padding-top:12px"><div class="feat-tag">${IC.spark}Bugün en çok sarılan</div>${akYaz(feat).replace('<article class="it">','<article class="it" style="background:none;border:0;padding:0;margin:0">')}</div></div>`:""}
   ${rank&&list.length?`<p class="hint" style="margin:0 0 10px">Son 7 günün en çok sarılan ve konuşulan itirafları. Paylaş'a dokunup hikâye görseli yapabilirsin.</p>`:""}
   ${list.length?gor.map((p,i)=>rank?`<div class="wk"><span class="wk-n">${i+1}</span>${akYaz(p)}</div>`:akYaz(p)).join(""):(feat?"":akisBekliyor()?(R.akisOlmadi?bosHTML(IC.spark,"İtiraflar yüklenemedi","Bağlantında bir sorun olabilir. Tekrar denersen genelde düzelir.",`<button class="btn bos-b" onclick="akTekrar()">Tekrar dene</button>`):AKIS_BEKLE):bosHTML(IC.spark,rank?"Bu hafta sessiz geçti":"Burası henüz boş",rank?"Bu hafta henüz itiraf yok. İlk sen yaz, haftanın listesine gir.":"Bu kategoride henüz itiraf yok. İlk itirafı sen yaz.",'<button class="btn bos-b" id="bosYaz">İtiraf et</button>'))}<i id="akSon" hidden></i>`;
  bindInst();
  const dh=$("#dhCard");if(dh)dh.onclick=()=>showDaily();
  const qg=$("#qcGo");if(qg)qg.onclick=()=>showConfess({q:todayQ().t});
  const by=$("#bosYaz");if(by)by.onclick=()=>showConfess();
}
function vMesajlar(){
  const free=!state.premium;
  const active=state.chats.length;
  view.innerHTML=`<h1 class="h2s">Mesajlar</h1>
   ${istekSatiriHTML()}
   <h3 style="font-size:20px;margin:16px 0 4px">Sohbetler</h3>
   ${REMOTE&&R.ekip?`<button class="row ekip-row" id="ekipRow"><span class="av ekip-av" style="width:46px;height:46px">🛡️</span><span class="t"><b>Kulis Destek Ekibi</b><div>${R.ekip.lastStaff?"":"Sen: "}${esc(R.ekip.last||"")}</div></span><span class="meta">${R.ekip.userUnread?'<span class="dot"></span>':""}</span></button>`:""}
   ${state.chats.length?state.chats.map((c,i)=>{const last=c.msgs[c.msgs.length-1];const locked=last&&!last.me&&isLockedIdx(c,c.msgs.length-1);
     return `<button class="row" data-chat="${i}" data-cid="${esc(String(c.id||c.u))}">${av(c.u,46)}<span class="t"><b>${esc(U[c.u].n)}${pb(c.u)}${c.match?'<span class="mtag">Eşleşme</span>':""}</b><div class="${locked?"blur":""}">${last?(last.me?"Sen: ":"")+(last.mod?"Mesaj moderatör tarafından silindi":last.kind==="tek"?"Tek görünümlük fotoğraf":last.kind==="img"?"Fotoğraf":last.kind==="vid"?"Video":last.kind==="voice"?"Ses kaydı":last.kind==="call"?(last.type==="ss"?"Ekran görüntüsü aldı"+(last.me?"n":""):last.type==="video"?"Görüntülü arama":"Sesli arama"):esc(last.t)):"Sohbet başladı. İlk mesajı yaz."}</div></span><span class="meta">${(typeof sohbetOkunmamis==="function"?sohbetOkunmamis(c):c.unread)?'<span class="dot"></span>':""}</span></button>`}).join(""):bosHTML(IC.dm,"Henüz sohbetin yok","Akışta seni etkileyen bir itirafın altındaki “Özelden yaz”a dokun. Karşı taraf kabul edince sohbet burada açılır.",'<button class="btn bos-b" id="bosAkis">Akışa göz at</button>')}`;
  const er=$("#ekipRow");if(er)er.onclick=openEkip;
  const ba=$("#bosAkis");if(ba)ba.onclick=()=>{state.tab="akis";render();window.scrollTo(0,0)};
}
function vBen(){
  const me=state.me;
  const mine=state.myPosts;
  view.innerHTML=`<div class="pro-wrap" style="--acc:${me.c}"><div class="cover" style="${coverCSS(me)}"><button class="cover-edit" id="covBtn">${IC.camera}Kapak</button><button class="cover-edit" id="outTop" style="right:auto;left:10px">${LOGOUT}Çıkış</button></div>
   <div class="pro2"><div style="position:relative"><span class="ring2" style="display:inline-block">${av("me",96,true)}</span><button class="cam" id="camBtn" aria-label="Profil fotoğrafını değiştir">${IC.camera}</button></div>
   <h2>${esc(me.n)}${pb("me")}${dgb("me")}</h2>
   <div class="badges"><span class="bd"><span class="glyph">${Z[me.s].g}</span>${Z[me.s].n}</span><span class="bd">${me.g}</span></div>
   ${REMOTE?perdeCard():(isUpload(me.photo)||isUpload(me.banner))&&!state.premium?`<button class="pnote" id="pNote">${IC.lock}<span>Yüklediğin ${isUpload(me.photo)&&isUpload(me.banner)?"fotoğraf ve kapak":isUpload(me.photo)?"fotoğraf":"kapak"} şu an sadece sana görünüyor. Diğer kullanıcılar hazır görünümü görür. Göstermek için Premium'a geç.</span></button>`:""}
   <p class="bio">${me.bio?esc(me.bio):'<span class="muted" style="font-family:var(--body);font-size:13.5px">Profiline kendini anlatan tek bir cümle ekle.</span>'}</p></div>
   <div class="stats"><div><b>${mine.length}</b><span>itiraf</span></div><div><b>${state.myComments.length}</b><span>yorum</span></div><div><b>${mine.reduce((a,p)=>a+reactTotal(p),0)}</b><span>tepki</span></div></div>
   <div class="pro-btns"><button class="btn line sm" id="editPro">${IC.edit.replace('<svg','<svg width="16" height="16"')}Profili düzenle</button>${state.premium?"":`<button class="btn gold sm" id="goPrem">Premium'a geç</button>`}</div>
   <div class="ayar-ust">${REMOTE?`<button class="gor-satir" id="setBtn"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/></svg><span><b>Ayarlar</b><small>Bildirimler, gizlilik, hesap</small></span><i aria-hidden="true">›</i></button>`:""}${themePicker()}</div>
   ${me.ad?`<details class="private"><summary>${IC.lock} Gizli bilgilerin<span class="chev">${IC.chev}</span></summary><div class="val" style="margin-top:10px">${esc(me.ad)} ${esc(me.soyad)}<br>${esc(me.email||"")}</div><p>${{google:"Google ile giriş yaptın.",apple:"Apple ile giriş yaptın.",email:"E-posta ile giriş yaptın."}[me.provider]||""} Bunları sadece sen görüyorsun, diğer kullanıcılar seni ${esc(me.n)} olarak görür.</p></details>`:""}
   <div class="tabs"><button aria-pressed="true">İtiraflarım</button></div>
   ${mine.length?mine.map(p=>`<div class="mini"><q data-open="${p.id}" style="cursor:pointer">${alinti(p)}</q><div class="on">${p.cat==="soru"?"Günün sorusu, ":""}${p.cm.length} yorum, ${reactTotal(p)} tepki${isBoosted(p)?", öne çıkarıldı":""}<button class="mini-sh" data-share="${p.id}">${IC.share}Hikâyede paylaş</button></div></div>`).join(""):bosHTML(IC.edit,"","Henüz itirafın yok. İlk itirafını yazınca burada durur, kimlerin tepki verdiğini de buradan görürsün.",'<button class="btn bos-b" id="bosItiraf">İlk itirafını yaz</button>')}
   ${isStandalone()?"":`<button class="btn line wide" id="instPro" style="margin-top:22px">${PHONE_DL}Ana ekrana ekle</button>`}
   <div class="lg-links"><a href="kurallar.html" data-legal="kurallar">Topluluk kuralları</a><a href="kosullar.html" data-legal="kosullar">Kullanım koşulları</a><a href="gizlilik.html" data-legal="kvkk">KVKK ve gizlilik</a>${GA_ID?'<a href="#" id="ckPref">Çerez tercihleri</a>':""}</div>
   <button class="btn line wide" id="outBtn" style="margin-top:22px;color:var(--nar);border-color:rgba(var(--nar-rgb),.35)">${LOGOUT}Çıkış yap</button>${REMOTE?`${pushState()==="acik"?`<button class="dice" data-push="off" style="margin:14px auto 0;display:flex">Telefon bildirimlerini kapat</button>`:""}<button class="dice" id="askiBtn" style="margin:14px auto 0;display:flex">Hesabımı askıya al</button><button class="dice" id="delAcc" style="margin:14px auto 0;display:flex">Hesabımı sil</button>`:""}</div>`;
  const pcd=$("#perdeCard");if(pcd)pcd.onclick=()=>showEditProfile("perde");
  const pn=$("#pNote");if(pn)pn.onclick=()=>premiumGate("Fotoğrafın görünsün","Yüklediğin fotoğraf ve kapak Premium üyelerde herkese görünür.",()=>vBen());
  $("#camBtn").onclick=()=>showEditProfile("photo");$("#covBtn").onclick=()=>showEditProfile("banner");
  $("#editPro").onclick=showEditProfile;
  $("#outTop").onclick=$("#outBtn").onclick=confirmLogout;
  const sb=$("#setBtn");if(sb)sb.onclick=showSettings;
  if($("#delAcc"))$("#delAcc").onclick=confirmDeleteAccount;
  if($("#askiBtn"))$("#askiBtn").onclick=()=>askiyaAlOnay();
  const ip=$("#instPro");if(ip)ip.onclick=installApp;
  const ck=$("#ckPref");if(ck)ck.onclick=e=>{e.preventDefault();showConsent(true)};
  const gp=$("#goPrem");if(gp)gp.onclick=()=>showPremium("profil");
  const bi=$("#bosItiraf");if(bi)bi.onclick=()=>showConfess();
}

const LOGOUT='<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><path d="M16 17l5-5-5-5"/><path d="M21 12H9"/></svg>';
function confirmDeleteAccount(){
  const g=document.createElement("div");g.className="cf-scrim";g.setAttribute("role","dialog");g.setAttribute("aria-modal","true");
  g.innerHTML=`<div class="cf"><h2>Hesabın silinsin mi?</h2><p class="muted" style="font-size:14px;margin:6px 0 12px">Profilin, itirafların, beğenilerin ve bildirimlerin kalıcı olarak silinir, sohbetlerin ekranlardan kalkar. Mesajların olası hukuki talepler için 2 yıl daha saklanır, sonra silinir. Bu işlem geri alınamaz.</p>
    ${state.premUntil?`<p class="warn" style="margin:0 0 12px">Premium aboneliğin hesabı silince durmaz. Önce Google Play > Ödemeler ve abonelikler'den iptal et.</p>`:""}
    <label class="lbl" for="delTx">Onaylamak için <b>SİL</b> yaz</label><input class="city-search" id="delTx" style="margin:6px 0 14px" autocomplete="off" maxlength="5">
    <div style="display:grid;gap:8px"><button class="btn wide" id="delY" disabled style="background:var(--nar);color:var(--on-nar)">Hesabımı kalıcı olarak sil</button><button class="btn line wide" id="delN">Vazgeç</button></div></div>`;
  document.body.appendChild(g);
  const y=g.querySelector("#delY"),tx=g.querySelector("#delTx");
  tx.oninput=()=>{y.disabled=tx.value.trim().toLocaleUpperCase("tr")!=="SİL"};
  g.onclick=e=>{if(e.target===g)g.remove()};g.querySelector("#delN").onclick=()=>g.remove();
  y.onclick=async()=>{y.disabled=true;y.textContent="Siliniyor…";
    try{await KDB.deleteEverything();track("hesap_silindi");try{["kulis_beta_local","kulis_seen","kulis_ob"].forEach(k=>localStorage.removeItem(k))}catch(e){}g.remove();toast("Hesabın silindi");setTimeout(()=>location.reload(),1200)}
    catch(e){y.disabled=false;y.textContent="Hesabımı kalıcı olarak sil";toast("Silinemedi. "+hataNeden(e))}};
  setTimeout(()=>tx.focus(),50);
}
function confirmLogout(){
  const g=document.createElement("div");g.className="cf-scrim";g.setAttribute("role","dialog");g.setAttribute("aria-modal","true");
  const guest=state.me&&state.me.provider==="guest";
  g.innerHTML=`<div class="cf"><div class="cf-ic" style="background:rgba(var(--nar-rgb),.14);color:var(--nar)">${LOGOUT.replace('width="16" height="16"','width="22" height="22"')}</div><h2>Çıkış yapılsın mı?</h2><p class="muted" style="font-size:14px;margin:6px 0 16px">${guest?"Üye olmadan girdiğin için profilin, itirafların ve sohbetlerin bu cihazdan silinir. Geri dönmek için yeniden profil oluşturman gerekir.":"Tekrar girmek için aynı hesapla giriş yapman yeterli."}</p>
    <div style="display:grid;gap:8px"><button class="btn wide" id="loY" style="background:var(--nar);color:var(--on-nar)">Çıkış yap</button><button class="btn line wide" id="loN">Vazgeç</button></div></div>`;
  document.body.appendChild(g);
  g.onclick=e=>{if(e.target===g)g.remove()};
  g.querySelector("#loN").onclick=()=>g.remove();
  g.querySelector("#loY").onclick=()=>{if(REMOTE){try{localStorage.removeItem("kulis_hizli")}catch(e){}KDB.signOut().finally(()=>location.reload());return}try{localStorage.removeItem("itiraf_me");localStorage.removeItem("arcana_data")}catch(e){}location.reload()};
}
