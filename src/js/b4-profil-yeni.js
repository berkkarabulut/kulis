/* ============ BAŞKASININ PROFİLİ: YENİ DÜZEN (13 Aralık 2026) ============
   Akışta fotoğrafa / ada dokununca açılan profil. Profilim'deki yeni düzenle aynı dil: kapak, avatar, ad, çevrimiçi durumu,
   etiketler (burç, cinsiyet, sahne basamağı, takılı rol, niyet), cümle, ilgi/şarkı, Özelden yaz,
   sayılar (itiraf, yorum, tepki, alkış), burç uyumu, itirafları/yorumları sekmesi. Engelle ve şikâyet en altta.
   Önceki katmanların (ziyaret izi, ilgi, niyet, sahne rozeti) işi burada tek seferde yapılır; sekme değişince sheet baştan
   açılmaz, sadece liste değişir (eskiden sekme değişince ilgi/niyet/rozetler kayboluyordu). */
const PK={sekme:"itiraf"};
const PK_MSJ='<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z"/></svg>';
function pkSayi(n){return (n||0).toLocaleString("tr-TR")}
function pkListe(k,sekme){
  const posts=POSTS.filter(x=>x.u===k);
  if(sekme==="itiraf"){
    if(!posts.length)return `<p class="kp-bos">Henüz adıyla paylaştığı bir itiraf yok.</p>`;
    return posts.map(x=>`<button type="button" class="kp-it" data-open="${x.id}"><q>${alinti(x,220)}</q>
      <span class="kp-it-a">${x.cat==="soru"?"<span>Günün sorusu</span>":""}<span>${x.ago||""}</span><span>${reactTotal(x)} tepki</span><span>${x.cm.length||x.cmCount||0} yorum</span></span></button>`).join("");
  }
  const cms=[...POSTS.flatMap(x=>x.cm.filter(c=>c.u===k&&!c.anon).map(c=>({id:x.id,on:x.t,t:c.t}))),...(EXTRA_COMMENTS[k]||[])];
  if(!cms.length)return `<p class="kp-bos">Henüz bir yorumu yok.</p>`;
  return cms.map(c=>`<${c.id?`button type="button" data-open="${c.id}"`:"div"} class="kp-cm"><small>Şu itirafa yazdı: “${esc((c.on||"").slice(0,60))}${(c.on||"").length>60?"…":""}”</small><span>${esc(c.t)}</span></${c.id?"button":"div"}>`).join("");
}
function pkSayilar(k){
  const u=U[k],st=u.stat||[0,0,0],posts=POSTS.filter(x=>x.u===k);
  const yorum=Math.max(st[1]||0,POSTS.reduce((a,x)=>a+x.cm.filter(c=>c.u===k&&!c.anon).length,0)+(EXTRA_COMMENTS[k]||[]).length);
  const l=[[Math.max(st[0]||0,posts.length),"itiraf"],[yorum,"yorum"],[Math.max(st[2]||0,posts.reduce((a,x)=>a+reactTotal(x),0)),"tepki"]];
  if(REMOTE&&typeof u.alkis==="number")l.push([u.alkis,"alkış","sira"]);
  return l;
}
/* ---- 17 Aralık 2026: itiraflar gerçekten yüklenir, en çok tepki alan 3'ü herkese açık, fazlası perde açılınca ----
   Eskiden liste demo itiraf dizisinden (POSTS) okunuyordu; canlıda o dizi boş olduğu için kimsenin itirafı görünmüyordu.
   Artık profil açılınca kişinin adıyla yazdığı itirafları sunucudan çekilir (anonimler hiçbir koşulda gelmez). */
const PK_CEP={};// uid -> {t, l}
const PK_PERDE_IC='<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 3h18"/><path d="M5 3v15c2.5 0 4-3 4-7s0-8 0-8"/><path d="M19 3v15c-2.5 0-4-3-4-7s0-8 0-8"/><path d="M4 21h16"/></svg>';
const PK_KALP='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/></svg>';
const PK_YRM='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z"/></svg>';
const PK_DAHA='<svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" aria-hidden="true"><circle cx="5" cy="12" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="19" cy="12" r="2"/></svg>';
function pkPerde(k){if(!REMOTE)return "yok";try{return typeof perdeState==="function"?perdeState(k):"yok"}catch(e){return "yok"}}
// kişinin itirafları: önce elde olanlar (akış), sunucudan gelince tamamı
function pkItiraflar(k){
  const el=(REMOTE?(R.mapped||[]):POSTS).filter(x=>x&&x.u===k&&!x.anon);
  const c=PK_CEP[k];const l=c?c.l:[];
  const m=new Map();[...l,...el].forEach(x=>m.set(x.id,x));
  return [...m.values()].filter(x=>x.cat!=="selfie"&&!(state.hidden&&state.hidden.has(x.id))).sort((a,b)=>reactTotal(b)-reactTotal(a)||(b.ts||0)-(a.ts||0));
}
function pkYukle(k,bitti){
  if(!REMOTE||!window.KDB||!KDB.kisiItiraflari){bitti(false);return}
  const c=PK_CEP[k];if(c&&Date.now()-c.t<60e3){bitti(false);return}
  KDB.kisiItiraflari(k).then(l=>{
    l=l.filter(p=>!p.anon&&!(typeof askidaMi==="function"&&askidaMi(p)));
    PK_CEP[k]={t:Date.now(),l:l.map(p=>{const x=mapPost(p);x.u=k;return x})};bitti(true)})
   .catch(e=>{console.warn("kisiItiraflari",e&&e.code);bitti(false)});
}
const PKR_IC={it:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 7h4v6H5V9a2 2 0 0 1 2-2zM17 7h4v6h-6V9a2 2 0 0 1 2-2z"/><path d="M5 13c0 2.5 1 4 3 4M15 13c0 2.5 1 4 3 4"/></svg>',
  al:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 13V6.5a1.5 1.5 0 0 1 3 0V12M11 11V5a1.5 1.5 0 0 1 3 0v6M14 11V6.5a1.5 1.5 0 0 1 3 0V14c0 4-2.5 7-6 7-2.5 0-4-1.2-5.5-3.5L4 15a1.6 1.6 0 0 1 2.6-1.8L8 15"/><path d="M19 3l1-1M21 6h1.5M17 2V.5"/></svg>',
  gun:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="4" y="5" width="16" height="15" rx="2"/><path d="M4 10h16M9 3v4M15 3v4"/></svg>',
  kilit:'<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>'};
function pkKart(x,i){return `<button type="button" class="kart" data-kpo="${esc(x.id)}"><span class="no">#${i+1}</span><q>${alinti(x,240)}</q>
  <span class="a">${x.cat==="soru"?"<span>Günün sorusu</span>":""}<span><b>${pkSayi(reactTotal(x))}</b> tepki</span><span><b>${pkSayi(x.cmCount||x.cm.length||0)}</b> yorum</span><span>${x.ago||""}</span></span></button>`}
// PK.sekme: "en" (en çok konuşulanlar) | "perde" (perde arkası)
function pkItirafBolum(k,yukleniyor){
  const u=U[k],ps=pkPerde(k),acik=ps==="acik",chatIdx=state.chats.findIndex(c=>c.u===k);
  const l=pkItiraflar(k),ilk=l.slice(0,3),kalan=l.slice(3);
  const sekme=PK.sekme==="perde"&&kalan.length?"perde":"en";
  const kilitIc=PKR_IC.kilit.replace('width="20" height="20"','width="13" height="13"');
  const bas=`<div class="sekme" role="tablist"><button type="button" role="tab" data-pkt="en" aria-pressed="${sekme==="en"}">En çok konuşulanlar</button>${kalan.length?`<button type="button" role="tab" data-pkt="perde" aria-pressed="${sekme==="perde"}">Perde arkası ${acik?"":kilitIc}</button>`:""}</div>`;
  if(!l.length)return bas+(yukleniyor?`<div class="yuk" aria-busy="true"><span></span><span></span></div>`:`<div class="bos">${esc(u.n)} henüz adıyla bir itiraf paylaşmadı.</div>`);
  const btn=ps==="bende"?`<button class="btn line" type="button" disabled>Perde isteğin gitti, cevabını bekle</button>`
    :chatIdx>=0?`<button class="btn" type="button" data-chat="${chatIdx}">${ps==="onda"?"Sohbete git, perdeyi aç":"Sohbete git ve perdeyi aç"}</button>`
    :`<button class="btn" type="button" data-dm="${k}" data-from="">Özelden yaz</button>`;
  const kilit=!kalan.length||acik?"":`<div class="kilitli"><div class="sira" aria-hidden="true">${kalan.slice(0,3).map(()=>`<div>${PKR_IC.kilit}</div>`).join("")}</div>
    <h4>${kalan.length} itirafı daha perde arkasında</h4><p>${chatIdx>=0?"Sohbette perdeyi birlikte açınca hepsini ve gerçek fotoğrafını görürsün.":"Önce özelden yaz. Sohbette perdeyi birlikte açınca hepsini ve gerçek fotoğrafını görürsün."}</p>${btn}</div>`;
  if(sekme==="perde"){
    if(!acik)return bas+kilit;
    return bas+`<div class="acik-not">${PK_PERDE_IC.replace('width="20" height="20"','width="16" height="16"')}Perdeyi birlikte açtınız, hepsini görebilirsin</div><div class="liste">${kalan.map((x,i)=>pkKart(x,i+3)).join("")}</div>`;
  }
  return bas+`<div class="serit">${ilk.map(pkKart).join("")}</div>`+kilit;
}
function pkSayilar2(k){
  const u=U[k],l=pkItiraflar(k),st=u.stat||[0,0,0];
  const r=[[Math.max(l.length,st[0]||0),"itiraf",PKR_IC.it],[Math.max(l.reduce((a,x)=>a+reactTotal(x),0),st[2]||0),"tepki aldı",PK_KALP,"vurgu"]];
  if(REMOTE&&typeof u.alkis==="number")r.push([u.alkis,"alkış",PKR_IC.al,"sira"]);
  else if(u.katilis)r.push([Math.max(1,Math.floor((Date.now()-u.katilis)/864e5)),"gün",PKR_IC.gun]);
  return r;
}
/* ---- 1 Ocak 2027: tanıtım satırları ----
   Eskiden burç, cinsiyet, şehir, sahne ve niyet aynı etiket sırasında duruyor, altına ilgi alanları yapışıyordu.
   Artık her bilginin yeri ayrı: burç · cinsiyet · şehir adın altında düz satır (.cips), sahne adın yanında (.snh),
   niyet, ilgi alanları ve şarkı kendi başlığıyla aşağıda. Boş olan satır hiç çizilmez.
   Ortak ilgiler başta ve renkli; kaç tane olduğu uyum kartında yazdığı için burada tekrar edilmez. */
const PK_YER='<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 21s7-6.2 7-11.5a7 7 0 0 0-14 0C5 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/></svg>';
function pkTanit(u,niy){
  const l=typeof ilgiTemiz==="function"?ilgiTemiz(u.ilgi):[],s=typeof sarkiTemiz==="function"?sarkiTemiz(u.sarki):"";
  const benim=typeof ilgiTemiz==="function"?ilgiTemiz((state.me||{}).ilgi):[],ortak=l.filter(x=>benim.includes(x));
  const sat=(c,ad,ic)=>`<div class="${c}"><dt>${ad}</dt><dd>${ic}</dd></div>`;
  const h=(niy.length?sat("niy","Niyeti",niy.map(n=>`<span>${esc(NIYET_AD[n][3])}</span>`).join("")):"")
    +(l.length?sat("ilg","Sevdikleri",[...ortak,...l.filter(x=>!ortak.includes(x))].map(x=>`<span${ortak.includes(x)?' class="ortak"':""}>${esc(ILGI_AD[x])}</span>`).join("")):"")
    +(s?sat("srk","Dinlediği",`${NOTA}<span>${esc(s)}</span>`):"");
  return h?`<dl class="tanit">${h}</dl>`:"";
}
showProfile=function(k){
  if(k==="me"){closeSheet();state.tab="ben";render();scrollTo(0,0);return}
  const u=U[k];if(!u||(typeof beniEngelledi==="function"&&beniEngelledi(k))){toast("Bu profil şu an açılamıyor");return}
  try{ziyaretBirak(k)}catch(e){}
  const me=state.me||{},zU=Z[u.s],zB=Z[me.s];
  const chatIdx=state.chats.findIndex(c=>c.u===k);
  const durum=(()=>{try{return durumYazi(k)}catch(e){return ""}})();
  const sahne=REMOTE&&typeof u.sahne==="number"&&typeof SAHNE_AD!=="undefined"?SAHNE_AD[u.sahne]:null;
  const rol=REMOTE&&u.rol&&typeof sahneRol==="function"?sahneRol(u.rol):null;
  const niy=REMOTE&&typeof niyetTemiz==="function"?niyetTemiz(u.niyet):[];
  const p=zU&&zB?uyumKisi(k):null;
  const ps=pkPerde(k),cevrimici=durum==="çevrimiçi";
  const gun=u.katilis?Math.max(1,Math.floor((Date.now()-u.katilis)/864e5)):0;
  const alt=[cevrimici?"Şu an çevrimiçi":durum?durum.charAt(0).toLocaleUpperCase("tr")+durum.slice(1):"",gun?`${gun} gündür Kulis'te`:u.since?`Üyelik: ${u.since}`:""].filter(Boolean).join(" · ")||"Kulis üyesi";
  const sayiHTML=()=>`<div class="say2" id="pkSayi">${pkSayilar2(k).map(([v,t,ic,x])=>`<div${x==="vurgu"?' class="vurgu"':""}${x==="sira"?' data-pks="sira" role="button" tabindex="0"':""}><span class="i">${ic}</span><b>${pkSayi(v)}</b><span>${t}</span></div>`).join("")}</div>`;
  const perdeAd=ps==="acik"?"Perde açık":ps==="bende"?"Perde isteğin gitti":ps==="onda"?"Perdeyi aç":"Perde kapalı";
  const yukleniyor=REMOTE&&!(PK_CEP[k]&&Date.now()-PK_CEP[k].t<60e3);
  PK.sekme="en";
  openSheet(`<div class="kpr" style="--acc:${u.c}">
    <div class="ust"><span class="av">${av(k,92,true)}${cevrimici?'<i class="on" aria-label="Çevrimiçi"></i>':""}</span>${sayiHTML()}</div>
    <div class="kpr-ad"><h2>${esc(u.n)}${pb(k)}${dgb(k)}</h2>${sahne?`<span class="snh" id="pkSahne" role="button" tabindex="0">${sahne}</span>`:""}${rol?`<span class="snh rol">${rol[2]} ${esc(rol[1])}</span>`:""}</div><div class="alt-ad">${esc(alt)}</div>
    <div class="cips">${zU?`<span>${zU.g} ${zU.n}</span>`:""}${u.g&&u.g!=="Belirtmeyeyim"?`<span>${esc(u.g)}</span>`:""}${REMOTE&&u.sehir?`<span class="yer">${PK_YER}${esc(u.sehir)}</span>`:""}</div>
    ${u.bio?`<p class="bio">${esc(u.bio)}</p>`:""}
    ${REMOTE?pkTanit(u,niy):""}
    <div class="eylem">${chatIdx>=0?`<button class="btn" data-chat="${chatIdx}">${PK_MSJ}Sohbete git</button>`:`<button class="btn" data-dm="${k}" data-from="">${PK_MSJ}Özelden yaz</button>`}${REMOTE?`<button type="button" class="kpr-ikon ${ps==="acik"?"acik":"nar"}" id="pkPerde" aria-label="${perdeAd}" title="${perdeAd}">${PK_PERDE_IC}</button>`:""}<button type="button" class="kpr-ikon" data-block="${k}" aria-label="Engelle ya da şikâyet et">${PK_DAHA}</button></div>
    ${p!=null?uyumKart(k):""}
    ${REMOTE&&(R.admin||R.isMod)?`<button type="button" class="btn line wide yk-ac" id="ykAc">Yönetim: üyelik bilgisi ve ban</button>`:""}
    <div id="pkListe">${pkItirafBolum(k,yukleniyor)}</div>
    <div class="son">${REMOTE&&(u.realAv||u.realBn)?`<button class="dice" id="rpPhoto" type="button">Fotoğrafı şikâyet et</button>`:""}<button class="dice" data-block="${k}" type="button">Engelle ya da şikâyet et</button></div>
  </div>`);
  uyumSor(k,()=>{const e=document.querySelector("#sheet .kpr #uyumKart");if(e&&PK.uyumK===k)e.outerHTML=uyumKart(k)});PK.uyumK=k;
  const sh=$("#sheet");
  const bagla=()=>{
    sh.querySelectorAll("[data-kpo]").forEach(b=>b.onclick=e=>{e.stopPropagation();const id=b.dataset.kpo;
      const x=pkItiraflar(k).find(y=>y.id===id);if(x&&REMOTE&&R.mapped&&!R.mapped.some(y=>y.id===id))R.mapped.push(x);showPost(id)});
    sh.querySelectorAll("[data-pkt]").forEach(b=>b.onclick=()=>{PK.sekme=b.dataset.pkt==="perde"?"perde":"en";const L=$("#pkListe");if(L){L.innerHTML=pkItirafBolum(k,false);bagla()}});
    sh.querySelectorAll('[data-pks="sira"]').forEach(b=>b.onclick=()=>alkisSiralama(()=>showProfile(k)));
  };
  bagla();
  // profil fotoğrafı dokununca büyür (perde açıksa gerçeği, değilse hazır görsel); harfli avatarda büyütülecek resim yok
  const bf=u.realAv||avTemiz(u.photo),ba=sh.querySelector(".kpr .ust>.av");
  if(bf&&ba){ba.classList.add("kpr-buyur");ba.setAttribute("role","button");ba.tabIndex=0;ba.setAttribute("aria-label","Fotoğrafı büyüt");
    ba.onclick=()=>zoomImg(presetURI((u.realAv&&R.real&&(R.real[k]||{}).avB)||bf),true);ba.onkeydown=e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();ba.onclick()}}}
  const yk=$("#ykAc");if(yk)yk.onclick=()=>{yk.disabled=true;yonetimKart(k)};
  const pb2=$("#pkPerde");if(pb2)pb2.onclick=()=>{const i=state.chats.findIndex(c=>c.u===k);
    if(ps==="acik"){PK.sekme="perde";const L=$("#pkListe");if(L){L.innerHTML=pkItirafBolum(k,false);bagla();L.scrollIntoView({block:"start",behavior:"smooth"})}return}
    if(ps==="bende"){toast("Perde isteğin gitti, cevabını bekliyoruz");return}
    if(i>=0){openChat(i);return}
    toast("Perde sohbetten açılır. Önce özelden yaz.")};
  const sb=$("#pkSahne");if(sb)sb.onclick=()=>alkisSiralama(()=>showProfile(k));
  const rpp=$("#rpPhoto");if(rpp)rpp.onclick=()=>showReport("u:"+k,SIK_K.foto);
  pkYukle(k,()=>{const L=$("#pkListe");if(!L||!sh.querySelector(".kpr")||!$("#scrim").classList.contains("open"))return;
    L.innerHTML=pkItirafBolum(k,false);const S=$("#pkSayi");if(S)S.outerHTML=sayiHTML();bagla()});
};
