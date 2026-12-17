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
    return posts.map(x=>`<button type="button" class="kp-it" data-open="${x.id}"><q>“${esc(x.t.length>220?x.t.slice(0,218)+"…":x.t)}”</q>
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
  return [...m.values()].filter(x=>!(state.hidden&&state.hidden.has(x.id))).sort((a,b)=>reactTotal(b)-reactTotal(a)||(b.ts||0)-(a.ts||0));
}
function pkYukle(k,bitti){
  if(!REMOTE||!window.KDB||!KDB.kisiItiraflari){bitti(false);return}
  const c=PK_CEP[k];if(c&&Date.now()-c.t<60e3){bitti(false);return}
  KDB.kisiItiraflari(k).then(l=>{
    l=l.filter(p=>!p.anon&&!(typeof askidaMi==="function"&&askidaMi(p)));
    PK_CEP[k]={t:Date.now(),l:l.map(p=>{const x=mapPost(p);x.u=k;return x})};bitti(true)})
   .catch(e=>{console.warn("kisiItiraflari",e&&e.code);bitti(false)});
}
function pkKart(x,i){return `<button type="button" class="kp-top" data-kpo="${esc(x.id)}"><span class="sira${i===0?" s1":""}" aria-hidden="true">${i+1}</span><q>“${esc(x.t.length>220?x.t.slice(0,218)+"…":x.t)}”</q>
  <span class="alt">${x.cat==="soru"?"<span>Günün sorusu</span>":""}<i>${PK_KALP}<b>${pkSayi(reactTotal(x))}</b> tepki</i><i>${PK_YRM}<b>${pkSayi(x.cmCount||x.cm.length||0)}</b> yorum</i><span>${x.ago||""}</span></span></button>`}
function pkItirafBolum(k,yukleniyor){
  const u=U[k],ps=pkPerde(k),acik=ps==="acik",chatIdx=state.chats.findIndex(c=>c.u===k);
  const l=pkItiraflar(k),ilk=acik?l:l.slice(0,3),kalan=l.length-ilk.length;
  const bas=`<div class="kp-bolum"><h3>${acik?"Bütün itirafları":"En çok konuşulanlar"}</h3>${l.length?`<span>${acik?`${l.length} itiraf`:l.length>3?"En çok tepki alan 3 itirafı":""}</span>`:""}</div>`;
  if(!l.length)return bas+(yukleniyor?`<div class="kp-yuk" aria-busy="true"><span></span><span></span></div>`:`<div class="kp-bos2">${esc(u.n)} henüz adıyla bir itiraf paylaşmadı.</div>`);
  const btn=ps==="bende"?`<button class="btn line" type="button" disabled>Perde isteğin gitti, cevabını bekle</button>`
    :chatIdx>=0?`<button class="btn" type="button" data-chat="${chatIdx}">${ps==="onda"?"Sohbete git, perdeyi aç":"Sohbete git ve perdeyi aç"}</button>`
    :`<button class="btn" type="button" data-dm="${k}" data-from="">Özelden yaz</button>`;
  const kilit=!kalan?"":`<div class="kp-kilit"><span class="perde-sol" aria-hidden="true"></span><span class="perde-sag" aria-hidden="true"></span>
    <div class="bulanik" aria-hidden="true">${l.slice(3,5).map(()=>`<div>${"Perdenin arkasında kalan bir itiraf. ".repeat(3)}</div>`).join("")}</div>
    <div class="ic"><h4>${kalan} itirafı daha perde arkasında</h4>
    <p>${chatIdx>=0?"Sohbette perdeyi birlikte açtığınızda bütün itiraflarını ve gerçek fotoğrafını görürsün.":"Önce özelden yaz. Sohbette perdeyi birlikte açtığınızda bütün itiraflarını ve gerçek fotoğrafını görürsün."}</p>
    ${btn}${ps==="bende"?"":`<span class="not">Perde iki taraf da isterse açılır.</span>`}</div></div>`;
  return bas+(acik?`<div class="kp-acik-not">${PK_PERDE_IC.replace('width="20" height="20"','width="16" height="16"')}Perdeyi birlikte açtınız, hepsini görebilirsin</div>`:"")+ilk.map(pkKart).join("")+kilit;
}
function pkSayilar2(k){
  const u=U[k],l=pkItiraflar(k),st=u.stat||[0,0,0];
  const r=[[Math.max(l.length,st[0]||0),"itiraf"],[Math.max(l.reduce((a,x)=>a+reactTotal(x),0),st[2]||0),"tepki"]];
  if(REMOTE&&typeof u.alkis==="number")r.push([u.alkis,"alkış","sira"]);
  if(u.katilis){const g=Math.max(1,Math.floor((Date.now()-u.katilis)/864e5));r.push([g,"gündür burada"])}
  return r;
}
showProfile=function(k){
  if(k==="me"){closeSheet();state.tab="ben";render();scrollTo(0,0);return}
  const u=U[k];if(!u){toast("Bu profil şu an açılamıyor");return}
  try{ziyaretBirak(k)}catch(e){}
  const me=state.me||{},zU=Z[u.s],zB=Z[me.s];
  const chatIdx=state.chats.findIndex(c=>c.u===k);
  const durum=(()=>{try{return durumYazi(k)}catch(e){return ""}})();
  const sahne=REMOTE&&typeof u.sahne==="number"&&typeof SAHNE_AD!=="undefined"?SAHNE_AD[u.sahne]:null;
  const rol=REMOTE&&u.rol&&typeof sahneRol==="function"?sahneRol(u.rol):null;
  const niy=REMOTE&&typeof niyetTemiz==="function"?niyetTemiz(u.niyet):[];
  const ilgi=REMOTE&&typeof ilgiBlok==="function"?ilgiBlok(u,false):"";
  const p=zU&&zB?uyum(me.s,u.s):null;
  const ps=pkPerde(k);
  const perdeBtn=`<button type="button" class="kp-perde-btn${ps==="acik"?" acik":""}" id="pkPerde">${PK_PERDE_IC}${ps==="acik"?"Perde açık":ps==="bende"?"İstek gitti":ps==="onda"?"Perdeyi aç":"Perde kapalı"}</button>`;
  const sayiHTML=()=>{const sayi=pkSayilar2(k);return `<div class="pf-sayi" id="pkSayi" style="grid-template-columns:repeat(${sayi.length},minmax(0,1fr))">${sayi.map(([v,t,x])=>`<button type="button" ${x?`data-pks="${x}"`:"tabindex=\"-1\""}><b>${pkSayi(v)}</b><span>${t}</span></button>`).join("")}</div>`};
  const yukleniyor=REMOTE&&!(PK_CEP[k]&&Date.now()-PK_CEP[k].t<60e3);
  openSheet(`<div class="pro-wrap kprof kp2" style="--acc:${u.c}"><div class="cover kp-kapak" style="${coverCSS(u)}"></div><button type="button" class="kp-ust-btn" data-block="${k}" aria-label="Engelle ya da şikâyet et">${PK_DAHA}</button>
    <div class="kp-ic">
      <div class="pf-bas"><div class="pf-av">${av(k,92,true)}</div>
        <div class="pf-ad"><h2>${esc(u.n)}${pb(k)}${dgb(k)}</h2><small>${durum==="çevrimiçi"?`<i class="kp-on" aria-hidden="true"></i>Şu an çevrimiçi`:durum?esc(durum.charAt(0).toLocaleUpperCase("tr")+durum.slice(1)):u.since?`Üyelik: ${esc(u.since)}`:"Kulis üyesi"}</small></div></div>
      <div class="pf-etiket">${zU?`<span>${zU.g} ${zU.n}</span>`:""}${u.g&&u.g!=="Belirtmeyeyim"?`<span>${esc(u.g)}</span>`:""}${sahne?`<button type="button" class="nar" id="pkSahne">${sahne}</button>`:""}${rol?`<span class="mavi">${rol[2]} ${esc(rol[1])}</span>`:""}${niy.map(n=>`<span class="kesik">${esc(NIYET_AD[n][3])}</span>`).join("")}</div>
      ${u.bio?`<p class="pf-bio">${esc(u.bio)}</p>`:""}
      ${ilgi?`<div class="pf-ilgi">${ilgi}</div>`:""}
      <div class="kp-eylem">${chatIdx>=0?`<button class="btn" data-chat="${chatIdx}">${PK_MSJ}Sohbete git</button>`:`<button class="btn" data-dm="${k}" data-from="">${PK_MSJ}Özelden yaz</button>`}${REMOTE?perdeBtn:""}</div>
      ${sayiHTML()}
      ${p!=null?`<div class="kp-uyum">${ringSVG(p)}<div><b>Seninle burç uyumu</b><p>${zB.n} ve ${zU.n}. ${uyumText(me.s,u.s,p)}</p></div></div>`:""}
      <div id="pkListe">${pkItirafBolum(k,yukleniyor)}</div>
      <div class="kp-alt">${REMOTE&&(u.realAv||u.realBn)?`<button class="dice" id="rpPhoto" type="button">Fotoğrafı şikâyet et</button>`:""}<button class="dice" data-block="${k}" type="button">Engelle ya da şikâyet et</button></div>
    </div></div>`);
  const sh=$("#sheet");
  const bagla=()=>{
    sh.querySelectorAll("[data-kpo]").forEach(b=>b.onclick=e=>{e.stopPropagation();const id=b.dataset.kpo;
      const x=pkItiraflar(k).find(y=>y.id===id);if(x&&REMOTE&&R.mapped&&!R.mapped.some(y=>y.id===id))R.mapped.push(x);showPost(id)});
    sh.querySelectorAll('[data-pks="sira"]').forEach(b=>b.onclick=()=>alkisSiralama(()=>showProfile(k)));
  };
  bagla();
  const pb2=$("#pkPerde");if(pb2)pb2.onclick=()=>{const i=state.chats.findIndex(c=>c.u===k);
    if(ps==="acik"){toast("Perdeyi birlikte açtınız");return}
    if(ps==="bende"){toast("Perde isteğin gitti, cevabını bekliyoruz");return}
    if(i>=0){openChat(i);return}
    toast("Perde sohbetten açılır. Önce özelden yaz.")};
  const sb=$("#pkSahne");if(sb)sb.onclick=()=>alkisSiralama(()=>showProfile(k));
  const rpp=$("#rpPhoto");if(rpp)rpp.onclick=()=>{rpp.disabled=true;logReport("u:"+k,"Uygunsuz perde fotoğrafı").then(()=>toast("Şikâyetin alındı. Fotoğraf incelenecek.")).catch(()=>{rpp.disabled=false})};
  pkYukle(k,()=>{const L=$("#pkListe");if(!L||!sh.querySelector(".kp2")||!$("#scrim").classList.contains("open"))return;
    L.innerHTML=pkItirafBolum(k,false);const S=$("#pkSayi");if(S)S.outerHTML=sayiHTML();bagla()});
};
