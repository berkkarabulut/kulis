/* ============ PERDE ============ */
// Herkes hazır avatarını görür; gerçek fotoğraf ve kapak "perde arkasında" durur.
// İki kişi sohbette perdeyi birlikte açınca birbirinin gerçek görsellerini görür.
function perdeCard(){const r=state.me.real||{},has=r.av||r.banner;
  return `<button class="perde-card" id="perdeCard"><span class="pc-ic" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 3h18"/><path d="M5 3v15c2.5 0 4-2 4-5V3"/><path d="M19 3v15c-2.5 0-4-2-4-5V3"/><path d="M9.5 21h5"/></svg></span><span class="pc-tx"><b>Perde arkası</b><small>${has?"Gerçek fotoğrafını sadece perdeyi birlikte açtığın kişiler görür.":"Gerçek fotoğrafını ve kapağını ekle. Sadece perdeyi birlikte açtığın kişiler görür."}</small></span>${r.av?`<img src="${r.av}" alt="">`:`<span class="pc-add">Ekle</span>`}</button>`}
function loadMyReal(){if(!KDB.getReal)return;KDB.getReal().then(g=>{R.realPaths=g||{};if(g&&(g.av||g.banner))return KDB.perdeFoto(R.uid).then(d=>{state.me.real={av:d.av||null,banner:d.banner||null};if(state.tab==="ben")render()})}).catch(()=>{})}
async function saveMyReal(av,bn){
  const old=state.me.real||{},g=R.realPaths||{};let pa=g.av||null,pbn=g.banner||null;
  state.me.real={av,banner:bn};render();toast("Perde arkası kaydediliyor…");
  try{if(av!==(old.av||null))pa=av?await KDB.uploadReal(dataBlob(av)):null;
    if(bn!==(old.banner||null))pbn=bn?await KDB.uploadReal(dataBlob(bn)):null;
    await KDB.saveReal(pa,pbn);R.realPaths={av:pa,banner:pbn};toast("Perde arkası kaydedildi")}
  catch(e){state.me.real=old;render();toast("Perde arkası kaydedilemedi. "+hataNeden(e))}}
const perdeOf=uid=>R.perde[uid]||null;
function perdeState(uid){const p=perdeOf(uid);if(!p)return "yok";if(p.status==="acik")return "acik";return p.by===R.uid?"bende":"onda"}
function setReal(uid,d){R.real[uid]=d;const u=U[uid];if(u){u.realAv=d?d.av||null:null;u.realBn=d?d.banner||null:null}}
function loadReal(uid,anim){const oyna=anim?perdeOynasinMi(anim):Promise.resolve(false);
  KDB.perdeFoto(uid).then(fotoIkiBoy).then(d=>setReal(uid,d)).catch(()=>{}).then(()=>oyna).then(ok=>{if(ok&&perdeState(uid)==="acik")playPerde(uid);else{render();if(openIdx>=0)drawChat()}})}
function onPerde(list){
  // görülen perde açılışları: {perdeId: açılış zamanı}. Zaman birebir eşleşmez (kabul eden telefonda önce kendi saati,
  // sonra sunucu saati gelir), o yüzden 10 dakikalık farka kadar "aynı açılış" sayılır: siteye tekrar girince animasyon oynamaz.
  let seen=LS("kulis_perde_seen",{});if(!seen||Array.isArray(seen)){const es=Array.isArray(seen)?seen:[];seen={};es.forEach(k=>{const i=String(k).lastIndexOf(":");if(i>0)seen[k.slice(0,i)]=+k.slice(i+1)||0})}
  const now={},first=!R.perdeReady;R.perdeReady=true;
  list.forEach(p=>{const o=p.members.find(x=>x!==R.uid);if(!o)return;now[o]=p;const prev=R.perde[o];
    if(p.status==="acik"&&(!prev||prev.status!=="acik")){const gor=seen[p.id]!=null&&Math.abs(seen[p.id]-p.ts)<6e5;
      // eski kopyadan sonra sunucudan gelen (haftalar önceki) açılış "yeni" sanılmasın: 24 saatten eskisi oynamaz, yenisi hesaba da sorulur (h4-gorulen.js)
      const anim=!gor&&(p.bk||Date.now()-p.ts<864e5)?p:null;
      if(!gor){seen[p.id]=p.ts;const ks=Object.keys(seen);if(ks.length>200)ks.sort((a,b)=>seen[a]-seen[b]).slice(0,ks.length-200).forEach(k=>delete seen[k]);LSset("kulis_perde_seen",seen)}
      loadReal(o,anim)}
    if(p.status==="istek"&&p.by!==R.uid&&!first&&Date.now()-p.ts<6e5&&(!prev||prev.status!==p.status))toast(`${(U[o]&&U[o].n)||"Biri"} seninle perdeyi açmak istiyor 🎭`)});
  Object.keys(R.perde).forEach(o=>{if(!now[o]&&R.perde[o].status==="acik"){setReal(o,null)}});
  R.perde=now;render();if(openIdx>=0)drawChat();perdeZamanPlan();
}
// Gerçek fotoğrafı olmayan perde açamaz (26 Aralık 2026). Asıl engel firestore.rules'ta; burada üyeye nedeni söylenir ve fotoğraf ekletilir.
async function perdeFotom(){
  if(R.realPaths&&R.realPaths.av)return true;
  try{const g=await KDB.getReal();R.realPaths=g||{};return !!(g&&g.av)}catch(e){return true}// okunamadı: kararı sunucu versin
}
function perdeFotoIste(c,bekleyen){
  openSheet(`<h2>Önce fotoğrafını ekle</h2><p class="muted" style="font-size:14px;margin:8px 0 10px">${bekleyen?"Perde isteğin duruyor ama fotoğrafın olmadığı için kabul edilemiyor.":"Perde açılınca ikiniz de birbirinizin gerçek fotoğrafını görürsünüz. Senin gerçek fotoğrafın henüz yok, o yüzden perdeyi açamıyorsun."}</p>
    <p class="hint" style="margin:0 0 16px">Fotoğrafını üyelerden sadece perdeyi birlikte açtıkların görür. Kulis yönetimi de kurallara uygun mu diye bakabilir.</p>
    <div style="display:grid;gap:8px"><button class="btn wide" id="pfEkle">Fotoğraf ekle</button>${bekleyen?`<button class="btn line wide" id="pdC">İsteği geri çek</button>`:""}<button class="btn line wide" id="pfSonra">Şimdi değil</button></div>`);
  $("#pfSonra").onclick=closeSheet;
  const gc=$("#pdC");if(gc)gc.onclick=()=>perdeGeriCek(c);
  $("#pfEkle").onclick=()=>{closeSheet();const tmp={};
    pickPhoto(async()=>{await saveMyReal(tmp.photo,(state.me.real||{}).banner||null);
      if(state.me.real&&state.me.real.av===tmp.photo)toast(bekleyen?"Fotoğrafın eklendi. Perde isteğin artık kabul edilebilir.":"Fotoğrafın eklendi. Şimdi perdeyi açabilirsin.")},tmp,"photo")};
}
// sunucu reddettiyse: fotoğrafım bu arada kaldırılmış olabilir (başka cihazdan ya da ekip kaldırdı)
async function perdeOlmadi(e,c,yazi){if(e&&e.code==="permission-denied"){R.realPaths=null;if(!(await perdeFotom())){perdeFotoIste(c);return}}toast(yazi&&e&&e.code==="permission-denied"?yazi:writeErr(e,"perde"))}
let PERDE_IS=false;// art arda basınca iki istek gitmesin
async function perdeIsteGonder(c){
  if(PERDE_IS)return;PERDE_IS=true;
  try{if(!(await perdeFotom())){perdeFotoIste(c);return}
    await KDB.perdeIste(c.u);KDB.notify(c.u,"perde","seninle perdeyi açmak istiyor",{chat:R.uid});toast("Perde isteğin gönderildi")}
  catch(e){await perdeOlmadi(e,c)}finally{PERDE_IS=false}
}
async function perdeKabulEt(c,b){
  if(PERDE_IS)return;PERDE_IS=true;b.disabled=true;
  try{if(!(await perdeFotom())){b.disabled=false;perdeFotoIste(c);return}
    await KDB.perdeKabul(c.u);try{KDB.notify(c.u,"perde","perdeyi açtı 🎭 Artık birbirinizi görüyorsunuz.",{chat:R.uid})}catch(e){}}
  catch(e){b.disabled=false;await perdeOlmadi(e,c,"Perde açılamadı. Karşı tarafın gerçek fotoğrafı yok ya da isteğini geri çekmiş olabilir.")}finally{PERDE_IS=false}
}
function perdeGeriCek(c){closeSheet();KDB.perdeKapat(c.u).then(()=>toast("Perde isteğin geri çekildi")).catch(e=>toast(writeErr(e,"perde")))}
function perdeAction(c){
  const st=perdeState(c.u),u=U[c.u]||{n:"Bu kişi"};
  if(st==="yok"){perdeIsteGonder(c);return}
  if(st==="bende"){if(R.realPaths&&!R.realPaths.av){perdeFotoIste(c,true);return}
    openSheet(`<h2>Perde isteğin bekliyor</h2><p class="muted" style="font-size:14px;margin:8px 0 16px">${esc(u.n)} kabul edince birbirinizin gerçek fotoğrafını göreceksiniz.</p><div style="display:grid;gap:8px"><button class="btn line wide" id="pdC">İsteği geri çek</button><button class="btn wide" id="pdK">Tamam</button></div>`);
    $("#pdK").onclick=closeSheet;$("#pdC").onclick=()=>perdeGeriCek(c);return}
  if(st==="acik"){openSheet(`<h2>Perdeyi kapat?</h2><p class="muted" style="font-size:14px;margin:8px 0 16px">Kapatırsan ikiniz de yeniden sadece hazır avatarlarınızı görürsünüz. İstediğiniz zaman tekrar açabilirsiniz.</p><div style="display:grid;gap:8px"><button class="btn wide" id="pdX" style="background:var(--nar)">Perdeyi kapat</button><button class="btn line wide" id="pdN">Vazgeç</button></div>`);
    $("#pdN").onclick=closeSheet;$("#pdX").onclick=()=>{closeSheet();KDB.perdeKapat(c.u).then(()=>toast("Perde kapandı")).catch(e=>toast(writeErr(e,"perde")))};return}
}
function perdeReqHTML(c){if(!REMOTE||c.status!=="open"||perdeState(c.u)!=="onda")return "";const u=U[c.u]||{n:"Biri"};
  return `<div class="perde-req"><div class="pr-t">${PERDE_IC} Perde isteği</div><div><b>${esc(u.n)}</b> seninle perdeyi açmak istiyor</div><small>Kabul edersen birbirinizin gerçek fotoğrafını görürsünüz.</small><div class="pr-b"><button class="btn line sm" id="prNo">Şimdi değil</button><button class="btn gold sm" id="prOk">Kabul et</button></div></div>`}
function perdeBtnHTML(c){if(!REMOTE||c.status!=="open")return "";const st=perdeState(c.u);
  const t={yok:"Perdeyi aç",bende:"İstek gitti",onda:"Perde isteği",acik:"Perde açık"}[st];
  return `<button class="pd-pill ${st}" id="pdB" aria-label="${t}">${PERDE_IC}<span>${t}</span></button>`}
const PERDE_IC='<svg class="pd-ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 3h18"/><path d="M5 3v15c2.5 0 4-2 4-5V3"/><path d="M19 3v15c-2.5 0-4-2-4-5V3"/><path d="M9.5 21h5"/></svg>';
// Perde animasyonu: kadife perde yavaşça iki yana toplanır, spot ışığında karşı tarafın gerçek fotoğrafı belirir
function playPerde(uid){
  const u=U[uid]||{n:"",c:"#C79AF2"};$("#perdeOv")&&$("#perdeOv").remove();
  const ph=u.realAv?`<img src="${(R.real[uid]||{}).avB||u.realAv}" alt="">`:`<span style="font-size:50px;font-weight:700;color:#14101A">${esc((u.n||"?").charAt(0).toLocaleUpperCase("tr"))}</span>`;
  const ov=document.createElement("div");ov.id="perdeOv";ov.setAttribute("role","dialog");ov.setAttribute("aria-label","Perde açılıyor");
  ov.innerHTML=`<div class="po-stg"></div><div class="po-beam"></div><div class="po-rv"><div class="po-big" style="background:${u.c}">${ph}</div><div class="po-n">${esc(u.n)}</div><div class="po-s">Perde açıldı</div></div>
   <div class="po-cu po-l"></div><div class="po-cu po-r"></div><div class="po-tie" style="left:2px"></div><div class="po-tie" style="right:2px"></div><div class="po-sw"></div><div class="po-fr"></div><div class="po-rod"></div>`;
  document.body.appendChild(ov);
  const q=x=>ov.querySelector(x),L=q(".po-l"),Rr=q(".po-r"),B=q(".po-beam"),V=q(".po-rv"),T=ov.querySelectorAll(".po-tie");
  const red=matchMedia("(prefers-reduced-motion: reduce)").matches,D=red?1400:4200,END=red?3200:8600;
  const ease=x=>x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2,lerp=(a,b,t)=>a+(b-a)*t,cl=x=>Math.max(0,Math.min(1,x));
  const L0=[[0,0],[100,0],[100,46],[100,57],[100,100],[0,100]],L1=[[0,0],[100,0],[62,46],[44,57],[72,100],[0,100]];
  const poly=(t,m)=>"polygon("+L0.map((p,i)=>{let x=lerp(p[0],L1[i][0],t);const y=lerp(p[1],L1[i][1],t);if(m)x=100-x;return x+"% "+y+"%"}).join(",")+")";
  let done=false,raf=0;const s0=performance.now()+500;
  const finish=()=>{if(done)return;done=true;cancelAnimationFrame(raf);ov.style.transition="opacity .8s";ov.style.opacity="0";setTimeout(()=>{ov.remove();render();if(openIdx>=0)drawChat()},800)};
  const step=n=>{const ms=n-s0,e=ease(cl(ms/D));
    [[L,0],[Rr,1]].forEach(([c,m])=>{c.style.width=lerp(51,19,e)+"%";c.style.backgroundSize="100% 100%,"+lerp(46,12,e)+"px 100%";c.style.clipPath=poly(e,m);
      const sw=!red&&ms>D?Math.sin((ms-D)/260)*2.2*Math.exp(-(ms-D)/700):0;c.style.transform="skewX("+(m?-sw:sw)+"deg)"});
    T.forEach(x=>x.style.opacity=cl((ms-D*.86)/600));B.style.opacity=cl((ms-D*.43)/(D*.52));
    const r=ease(cl((ms-D*.55)/(D*.43)));V.style.opacity=r;V.style.transform="scale("+lerp(.88,1,r)+")";V.style.filter="blur("+lerp(8,0,r)+"px)";
    if(ms<END)raf=requestAnimationFrame(step);else finish()};
  ov.style.opacity="0";requestAnimationFrame(()=>{ov.style.transition="opacity .6s";ov.style.opacity="1";raf=requestAnimationFrame(step)});
  ov.onclick=finish;
}
// Açılış sakin geçsin (25 Aralık 2026): kar ve ışıklar, itiraflar ile sohbetler gelene kadar (en fazla 12 sn) bekler. Hızlı telefonda bir saniye bile sürmez.
function acilisSakin(){const h=document.documentElement,t0=Date.now();h.classList.add("aciliyor");
  const t=setInterval(()=>{if((R.postsHam&&R.sohbetGeldi)||Date.now()-t0>12e3){clearInterval(t);h.classList.remove("aciliyor")}},250)}
function remoteStartListeners(){
  if(R.started)return;R.started=true;acilisSakin();
  // yeni sürüm yüklendiyse kullanıcı kaldığı ekrana döner
  try{const k=sessionStorage.getItem("kulis_tab");if(k){sessionStorage.removeItem("kulis_tab");const o=JSON.parse(k);if(o&&o.tab){state.tab=o.tab;setTimeout(()=>{render();akYereGit(o.y||0)},50)}}}catch(e){}
  if(KDB.listenPerde)KDB.listenPerde(onPerde);
  if(KDB.listenEkipThread)KDB.listenEkipThread(onEkipThread);
  try{if(new URLSearchParams(location.search).get("ekip")==="1"){history.replaceState(null,"",location.pathname);setTimeout(()=>{state.tab="mesajlar";render();openEkip()},1200)}}catch(e){}
  KDB.listenUsers((list,kopya)=>{profilSenkron(list,kopya);R.usersRaw=uyeBirlestir(list);list.forEach(u=>putUser(u.id,u));if($("#adm.open")&&ADM.tab==="uye"&&!document.activeElement.closest("#adm input"))openAdminRemote();refreshStats();if(state.tab==="kesfet")rerender()});
  if(KDB.listenMyAnonCm)KDB.listenMyAnonCm(ids=>{R.myAnonCm=new Set(ids)});
  // silinmiş eski eşleşmeler geri açılmasın: günde bir kez sunucu kapatır (13 Aralık 2026 öncesi silinenlerde bekleme kaydı yoktu)
  try{const g="kulis_bes_"+KDB.uid,bugun=new Date().toDateString();if(KDB.bitenEslesmeler&&localStorage.getItem(g)!==bugun){localStorage.setItem(g,bugun);KDB.bitenEslesmeler().catch(()=>{try{localStorage.removeItem(g)}catch(e){}})}}catch(e){}
  if(KDB.listenMyAnon)KDB.listenMyAnon(ids=>{R.myAnon=new Set(ids);
    // anonim itirafı olan: eski beğenileri günde bir kez sunucuya taratır (beğenenler listesine düşer, karşılıklıysa eşleşir)
    try{const g="kulis_abt_"+KDB.uid,bugun=new Date().toDateString();if(ids.length&&KDB.anonBegenTara&&localStorage.getItem(g)!==bugun){localStorage.setItem(g,bugun);KDB.anonBegenTara().then(r=>{if(r&&r.eslesti)toast(r.eslesti>1?`${r.eslesti} yeni eşleşmen var 💞`:"Yeni bir eşleşmen var 💞")}).catch(e=>{try{localStorage.removeItem(g)}catch(x){}console.warn("anonBegenTara",e&&e.code)})}}catch(e){}if(R.posts&&R.posts.length){R.mapped=R.posts.map(mapPost);state.myPosts=benimBirlestir(R.mapped);rerender()}benimEskiYukle(ids)});
  KDB.listenPosts(list=>{R.postsHam=list;list=list.filter(p=>!askidaMi(p));R.posts=list;const mapped=list.map(mapPost);R.mapped=mapped;state.myPosts=benimBirlestir(mapped);refreshStats();
    if(!$("#scrim").classList.contains("open")||!R.cmPid)rerender();tepkilerimiYukle(list)});
  if(KDB.listenIncoming)KDB.listenIncoming(gelenAramalar);
  if(KDB.listenSettings)KDB.listenSettings(st=>{R.settings=st;R.settingsOk=true});
  KDB.listenNotifs(list=>{state.notifs=list.map(n=>({id:n.id,type:n.type,u:n.from,text:n.text,go:n.go,ts:n.ts,read:!!n.read,did:n.did,n:n.n||0,kal:n.kal||null,bas:n.bas||"",r:n.r||""}));hafifCiz();bildirimCanli()});
  KDB.listenBlocks(ids=>{R.blocks=ids;ids.forEach(id=>{(R.mapped||[]).filter(p=>p.uid===id).forEach(p=>state.hidden.add("p:"+p.id));state.hidden.add("u:"+id)});akisSuz()});
  {let lkIn=[],lkAnon=[];const tsMs=x=>x&&x.toMillis?x.toMillis():(+x||0);
   const birlestir=()=>{const hepsi=[...lkIn,...lkAnon];LIKED_ME.clear();hepsi.forEach(l=>LIKED_ME.add(l.from));BEGENENLER=hepsi.map(l=>({from:l.from,pid:l.pid||null,ts:tsMs(l.ts)}));
     const eksik=hepsi.filter(l=>!U[l.from]);if(eksik.length&&typeof begenenYukle==="function")begenenYukle(eksik).then(()=>{if(state.tab==="kesfet"&&sw.mode==="eslesme")vEsles()});
     if(state.tab==="kesfet"&&sw.mode==="eslesme")vEsles()};
   KDB.listenLikesToMe(list=>{lkIn=list;birlestir()});
   if(KDB.listenEslesBitis)KDB.listenEslesBitis((o,red)=>{R.esBitis=o;R.redBitis=red||{};if(state.tab==="kesfet"&&sw.mode==="eslesme")vEsles()});
   if(KDB.listenAnonBegenen)KDB.listenAnonBegenen(list=>{lkAnon=list;birlestir()});}
  KDB.listenChats(list=>{R.sohbetGeldi=true;
    const me=R.uid,seen=LS("kulis_seen",{});const chats=[],reqs=[];
    try{if(typeof mesajSesiKontrol==="function")mesajSesiKontrol(list,me,openIdx>=0&&state.chats[openIdx]?state.chats[openIdx].id:null)}catch(e){}
    list.sort((a,b)=>(b.lastAt||0)-(a.lastAt||0)).forEach(c=>{
      const other=c.members.find(x=>x!==me)||c.members[0];
      // sohbet ettiğin kişi henüz yüklenmemişse (akışta itirafı yok vb.) ekran çökmesin: geçici kayıt, sonra gerçeği yüklenir
      if(!U[other]){putUser(other,{});(R.sohbetEksik||(R.sohbetEksik=new Set())).add(other)}
      if(U[other].silindi)return;// hesabı silinmiş kişiyle kalan sohbet listede görünmez
      const o=R.chats[c.id]||(R.chats[c.id]={id:c.id,u:other,msgs:[]});
      Object.assign(o,{u:other,from:c.from,status:c.status,match:!!c.match,reqBy:c.reqBy,lastBy:c.lastBy,lastAt:c.lastAt,last:c.last,srvN:c.n||0,n0:c.n0||0,pu:c.pu||0,ty:(c.ty||{})[other]||0,seenO:(c.seen||{})[other]||0,seenMe:(c.seen||{})[me]||0,seri:c.seri||null,ltp:c.ltp?{...c.ltp,at:c.ltp.at&&c.ltp.at.toMillis?c.ltp.at.toMillis():Date.now()}:null});
      // sohbet açık değilse listede sunucudaki son mesaj görünsün (önceden açılıp kapanan sohbette eski mesaj kalıyordu)
      const acikId=openIdx>=0&&state.chats[openIdx]?state.chats[openIdx].id:null;
      if(c.last!=null&&(!o.msgs.length||(acikId!==c.id&&(c.lastAt||0)>((o.msgs[o.msgs.length-1]||{}).ts||0)&&o.msgs[o.msgs.length-1].t!==c.last)))o.msgs=[{me:c.lastBy===me,t:c.last,ts:c.lastAt}];
      // okundu: bu cihazdaki kayıt ya da sunucudaki "gördüm" zamanı (başka cihazda okunduysa da sayılır)
      o.unread=!!(c.lastBy&&c.lastBy!==me&&(c.lastAt||0)>Math.max(seen[c.id]||0,o.seenMe||0));
      if(c.match)sw.matched.add(other);
      if(c.status==="wait"&&c.reqBy!==me)reqs.push({u:other,first:c.last||"",from:c.from,cid:c.id,ts:c.lastAt||0});else chats.push(o);
    });
    const openId=openIdx>=0&&state.chats[openIdx]?state.chats[openIdx].id:null;
    state.chats=chats;state.requests=reqs;
    if(openId){openIdx=state.chats.findIndex(c=>c.id===openId);if(openIdx<0&&!SOHBET_SILIYORUM.has(openId)){$("#chat").classList.remove("open");toast("Bu sohbet silindi")}}
    hafifCiz();sohbetDurum();
    if(R.sohbetEksik&&R.sohbetEksik.size){const ek=[...R.sohbetEksik];R.sohbetEksik.clear();
      Promise.all(ek.map(u=>KDB.userPub(u).then(d=>{if(d)putUser(u,d);else if(d===null&&U[u])U[u].silindi=true}).catch(()=>{}))).then(()=>{try{
        const acikId=openIdx>=0&&state.chats[openIdx]?state.chats[openIdx].id:null;
        state.chats=state.chats.filter(c=>!(U[c.u]&&U[c.u].silindi));state.requests=state.requests.filter(r=>!(U[r.u]&&U[r.u].silindi));
        if(acikId)openIdx=state.chats.findIndex(c=>c.id===acikId);
        render()}catch(e){}})}
  });
  setPremiumFrom(null);KDB.listenPremium(setPremiumFrom);if(KDB.listenDeneme)KDB.listenDeneme(denemeGeldi);playRestore();
  if(KDB.listenModeration)KDB.listenModeration(d=>{R.mod=d;if($("#adm.open")&&ADM.tab==="kelime")openAdminRemote()});
  const onReps=r=>{R.reports=r;if($("#adm.open")&&["sikayet","anlat","kapanan"].includes(ADM.tab))openAdminRemote();if(R.krT)R.krT()};
  const onEkL=l=>{R.ekipList=l;if($("#adm.open")&&ADM.tab==="destek"&&!ADM.dm)openAdminRemote()};
  const onBans=l=>{const sim=Date.now();l=(l||[]).filter(x=>!(x.until&&x.until.toMillis&&x.until.toMillis()<=sim));R.bans=new Set(l.map(x=>x.id));R.banList=l;if($("#adm.open"))openAdminRemote()};
  if(KDB.isMod)KDB.isMod().then(m=>{R.isMod=m;if(m)akisSuz();setPremiumFrom(R.lastPrem);if(m&&!R.admin){KDB.listenReports(onReps);if(KDB.listenBans)KDB.listenBans(onBans);if(KDB.listenEkipThreads)KDB.listenEkipThreads(onEkL)}});
  KDB.isAdmin().then(a=>{R.admin=a;R.owners=KDB.owners||[];R.owner=R.owners.includes(KDB.uid);setPremiumFrom(R.lastPrem);if(a&&KDB.listenMods)KDB.listenMods(l=>{R.mods=l;if($("#adm.open")&&ADM.tab==="mod")openAdminRemote()});if(a&&KDB.listenModerators)KDB.listenModerators(l=>{R.moderators=l;if($("#adm.open")&&ADM.tab==="mod")openAdminRemote()});if(a){KDB.listenReports(onReps);if(KDB.listenBans)KDB.listenBans(onBans);if(KDB.listenEkipThreads)KDB.listenEkipThreads(onEkL);if(R.owner&&KDB.listenErrors)KDB.listenErrors(l=>{R.errors=l;if($("#adm.open")&&ADM.tab==="hata")openAdminRemote()})}});
}
function askGender(){
  if(!state.me||state.me.g==="Kadın"||state.me.g==="Erkek"||$("#gAsk"))return;
  const g=document.createElement("div");g.className="cf-scrim";g.id="gAsk";g.setAttribute("role","dialog");g.setAttribute("aria-modal","true");
  g.innerHTML=`<div class="cf"><h2>Cinsiyetini seç</h2><p class="muted" style="font-size:14px;margin:6px 0 14px">Kulis'te erkekler kadınların, kadınlar erkeklerin itiraflarını görür ve eşleşir. Devam etmek için cinsiyetini seç. Sonradan değiştirilemez.</p>
    <div class="choice">${["Kadın","Erkek"].map(x=>`<button data-gq="${x}">${x}</button>`).join("")}</div></div>`;
  document.body.appendChild(g);
  g.querySelectorAll("[data-gq]").forEach(b=>b.onclick=()=>{state.me.g=b.dataset.gq;save();g.remove();toast("Cinsiyetin kaydedildi");render()});
}
// sunucudaki profil -> ekrandaki "ben" (gerçek fotoğraf/kapak profilde durmaz, sadece perde açılınca görünür)
function meFrom(pub,priv){
  const isPre=v=>v&&String(v).startsWith("preset:");
  if((pub.av&&!isPre(pub.av))||(pub.banner&&!isPre(pub.banner))){const f={};if(pub.av&&!isPre(pub.av))f.av=null;if(pub.banner&&!isPre(pub.banner))f.banner=null;KDB.updateProfile(f).catch(()=>{});if(pub.av&&!isPre(pub.av))pub.av=null;if(pub.banner&&!isPre(pub.banner))pub.banner=null}
  return {n:pub.n,c:pub.c,s:pub.s,g:pub.g,age:pub.age,bio:pub.bio||"",ilgi:Array.isArray(pub.ilgi)?pub.ilgi.slice(0,5):[],sarki:typeof pub.sarki==="string"?pub.sarki.slice(0,60):"",photo:avTemiz(pub.av)||undefined,banner:pub.banner||undefined,dg:pub.dg===true,
    ad:priv?priv.ad||"":"",soyad:priv?priv.soyad||"":"",email:priv?priv.email||"":"",b:priv?priv.b:undefined,provider:priv?priv.provider:(pub.guest?"guest":"")};
}
function remoteEnterApp(pub,priv){
  R.uid=KDB.uid;
  state.me=meFrom(pub,priv);
  R.syncedMe=JSON.stringify({n:state.me.n,c:state.me.c,bio:state.me.bio,photo:state.me.photo,banner:state.me.banner,g:state.me.g});
  try{if(typeof hizliYaz==="function")hizliYaz(pub,priv)}catch(e){}
  $("#onb").hidden=true;$("#remLoad")&&$("#remLoad").remove();
  remoteStartListeners();if(KDB.banDinle)KDB.banDinle(banGeldi);render();askGender();yasalOnayKontrol();iosInstallNudge();loadTurn();loadMyReal();
  if(KDB.logAccess)KDB.logAccess("giris",cihazAnahtar());
  try{const cs=new URLSearchParams(location.search),cq=cs.get("call"),cv=cs.get("cevap")==="1";if(cq&&KDB.getCall){history.replaceState(null,"",location.pathname);KDB.getCall(cq).then(d=>{if(d&&d.status==="ring"&&d.to===R.uid)showIncoming(d,cv)}).catch(()=>{})}}catch(e){}
  if(KDB.pushSupported)KDB.pushSupported().then(ok=>{R.pushOk=ok;if(ok&&LS("kulis_push_on",false))KDB.refreshPush();if(state.tab==="ben")render()});
  // uygulamaya geri dönünce de (en fazla 20 dakikada bir) bildirim kaydını tazele: telefon kaydı düşürdüyse yenisi alınır
  if(!R.pushTazeOk){R.pushTazeOk=true;let son=Date.now();document.addEventListener("visibilitychange",()=>{if(document.visibilityState!=="visible"||Date.now()-son<12e5)return;son=Date.now();if(R.pushOk&&LS("kulis_push_on",false)&&KDB.refreshPush)KDB.refreshPush()})}
  // Gizleyenin sinyali sadece yöneticilerin okuduğu yere gider. Ayarlar 4 saniyede gelmediyse sinyal atlanmaz, gelince gönderilir (27 Aralık 2026).
  const tch=R.sinyal=()=>{if(!KDB.touch)return;if(!R.settingsOk){if(!R.tchBek)R.tchBek=setTimeout(()=>{R.tchBek=0;tch()},1000);return}(R.settings||{}).songor===false?KDB.gizliTouch&&KDB.gizliTouch():KDB.touch()};setTimeout(tch,4000);if(!R.hb){R.hb=setInterval(()=>{if(!document.hidden)tch()},120e3);document.addEventListener("visibilitychange",()=>{if(!document.hidden)tch()})}
}
// profil değişikliklerini sunucuya yaz (takma ad, renk, profil cümlesi, hazır görseller, cinsiyet seçimi)
const ST_URL="https://firebasestorage.googleapis.com/v0/b/kulis-1647d.firebasestorage.app/o/";
function dataBlob(d){const [h,b]=d.split(",");const bin=atob(b),u=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)u[i]=bin.charCodeAt(i);return new Blob([u],{type:h.slice(5).split(";")[0]})}
function remoteSyncMe(){
  if(!state.me||!R.syncedMe||!KDB.uid)return;
  const cur={n:state.me.n,c:state.me.c,bio:state.me.bio||"",photo:state.me.photo,banner:state.me.banner,g:state.me.g};
  const old=JSON.parse(R.syncedMe);if(JSON.stringify(cur)===R.syncedMe)return;
  const f={};if(cur.n!==old.n)f.n=cur.n;if(cur.c!==old.c)f.c=cur.c;if(cur.bio!==old.bio)f.bio=cur.bio;
  const pre=v=>(v&&String(v).startsWith("preset:"))?v:null;
  if(pre(cur.photo)!==pre(old.photo))f.av=pre(cur.photo);if(pre(cur.banner)!==pre(old.banner))f.banner=pre(cur.banner);
  if(cur.g!==old.g&&old.g==="Belirtmeyeyim")f.g=cur.g;
  R.syncedMe=JSON.stringify(cur);
  if(Object.keys(f).length)KDB.updateProfile(f,old.n).catch(e=>{
    // takma ad sınırı (15 günde 2) ya da alınmış ad: adı eski haline döndür
    if(f.n&&e&&e.code==="permission-denied"){state.me.n=old.n;const sm=JSON.parse(R.syncedMe);sm.n=old.n;R.syncedMe=JSON.stringify(sm);render();toast("Takma ad değiştirilemedi. Ya bu ad alınmış ya da 15 günde 2 değişiklik hakkını doldurdun.");return}
    toast("Profil kaydedilemedi. "+hataNeden(e))});
}
function remoteLoading(on){
  let el=$("#remLoad");
  if(on&&!el){el=document.createElement("div");el.id="remLoad";el.innerHTML=`<div class="rl-in"><img src="icons/icon-192.png" alt="" width="72" height="72"><p>Kulis açılıyor…</p></div>`;document.body.appendChild(el)}
  if(!on&&el)el.remove();
}
// Kulis açıkken banlanan kişi: oturum kapanır, sebebi ve bitiş tarihini hemen görür (27 Aralık 2026)
async function banGeldi(b){if(typeof hizliSil==="function")hizliSil();showBanned(b);await KDB.signOut().catch(()=>{})}
function showBanned(b){remoteLoading(false);if($("#banOk"))return;const g=document.createElement("div");g.className="cf-scrim";g.setAttribute("role","alertdialog");
  const bit=b&&b.untilMs?new Date(b.untilMs).toLocaleString("tr-TR",{day:"numeric",month:"long",year:"numeric",hour:"2-digit",minute:"2-digit"}):null;
  const ac=String(b&&b.aciklama||""),hazir=/^Merhaba/.test(ac);
  g.innerHTML=`<div class="cf"><h2>Hesabınız kapatıldı</h2>${hazir?`<p class="ban-yazi">${esc(ac)}</p>`:`<p class="muted" style="font-size:14px;margin:8px 0 10px">Hesabınız Kulis Topluluk Kuralları'na uymadığı için kapatıldı.</p>`}${b&&(b.reason||ac)&&!hazir?`<p class="muted" style="font-size:13.5px;margin:0 0 10px"><b>Sebep:</b> ${esc(b.reason||"")}${ac?` · ${esc(ac)}`:""}</p>`:""}${bit?`<p class="muted" style="font-size:14px;margin:0 0 10px"><b>${esc(bit)}</b> tarihinden sonra yeniden giriş yapabilirsiniz.</p>`:""}<p class="muted" style="font-size:13px;margin:0 0 14px">Bir yanlışlık olduğunu düşünüyorsanız ${CONTACT_EMAIL} adresine yazabilirsiniz.</p><button class="btn wide" id="banOk">Tamam</button></div>`;
  document.body.appendChild(g);$("#banOk").onclick=()=>{g.remove();location.reload()}}
// Benim tepkilerim sunucudan: tepki (Sarıl / Bende de / Yok artık) sunucuya kaydediliyordu ama hangisine benim bastığım
// sadece bu cihazda tutuluyordu; tekrar girişte ya da başka cihazda düğme seçili görünmüyordu. Her itiraf için oturumda bir kez okunur.
// (22 Aralık 2026) okuma ve yazma f4-senkron.js'e taşındı
// Canlı liste (en yeni 200) ile yönetim paneli için yüklenen tam listeyi birleştirir (21 Ara 2026)
// Yönetim paneli: son görülmesini kapatan üyenin gerçek giriş saati (R.gizliSon sadece yöneticide dolar); gz = diğer üyelere gizli
function gizliIsle(list){const g=R.gizliSon;if(!g)return list;return list.map(u=>{const t=g[u.id];return t?{...u,gz:true,lastSeen:Math.max(u.lastSeen||0,t)}:u.gz?{...u,gz:false}:u})}
function uyeBirlestir(list){const ek=R.usersEk||[];if(!ek.length)return gizliIsle(list);const v=new Set(list.map(u=>u.id));return gizliIsle(list.concat(ek.filter(u=>!v.has(u.id)))).sort((a,b)=>(b.createdAt||0)-(a.createdAt||0))}
async function remoteAfterAuth(user,provider){
  // sadece e-postası doğrulanmış hesaplar (Google veya e-posta bağlantısı) girebilir
  if(!KDB.isTest&&(user.isAnonymous||!user.emailVerified)){if(typeof hizliSil==="function")hizliSil();await KDB.signOut().catch(()=>{});remoteLoading(false);ob.provider=null;ob.step=0;startOnb();toast("Devam etmek için Google ya da e-postana gelen kodla giriş yap");return}
  // Anında açılış (20 Aralık 2026): bu cihazda aynı hesabın son profili duruyorsa beklemeden aç, kontroller arkada yapılır
  if(!provider&&typeof hizliOku==="function"){const hz=hizliOku(user.uid);if(hz){remoteEnterApp(hz.pub,hz.priv);if(typeof acilisOlc==="function")acilisOlc("h");hizliDogrula(user);return}}
  remoteLoading(true);
  // ban, profil ve gizli bilgi aynı anda sorulur (eskiden arka arkaya 3 bekleme vardı)
  const banP=KDB.myBan?KDB.myBan().catch(()=>null):Promise.resolve(null);
  const privP=KDB.getPrivate().catch(()=>null);
  // kayıtlı kullanıcıyı asla yeniden kayıt ekranına düşürme: profil okunamazsa birkaç kez dene
  let pub=null,ok=false;
  let lastErr=null;
  for(let i=0;i<(KDB.longPolling?3:2)&&!ok;i++){try{pub=await KDB.getProfile(user.uid);ok=true}catch(e){lastErr=e;console.warn(e);await new Promise(r=>setTimeout(r,700*(i+1)))}}
  {const b=await banP;if(b){await KDB.signOut().catch(()=>{});showBanned(b);return}}
  // normal bağlantı engellendiyse bir kereliğine yedek bağlantı moduyla yeniden aç
  if(!ok&&!KDB.longPolling){try{localStorage.setItem("kulis_lp","1")}catch(e){}location.reload();return}
  if(!ok){
    let exists=null;try{exists=await KDB.profileExistsREST(user.uid)}catch(e){}
    remoteLoading(false);const g=document.createElement("div");g.className="cf-scrim";
    g.innerHTML=`<div class="cf"><h2>Bağlanamadık</h2><p class="muted" style="font-size:14px;margin:6px 0 14px">${exists===true?"Hesabın duruyor ama tarayıcın Kulis'in sunucuyla konuşmasını engelliyor. Reklam ya da takip engelleyicinde kulistr.com'a izin verip tekrar dene.":"Hesabına ulaşırken bir sorun oldu. İnternetini kontrol edip tekrar dene."}</p><p class="hint" style="margin:0 0 12px">Hata: ${esc(String(lastErr&&(lastErr.code||lastErr.message)||"bilinmiyor"))}</p><button class="btn wide" id="rtY">Tekrar dene</button></div>`;
    document.body.appendChild(g);g.querySelector("#rtY").onclick=()=>location.reload();return}
  if(pub&&pub.askida){remoteLoading(false);askiAcEkrani();return}
  if(pub){const priv=await privP;remoteEnterApp(pub,priv);if(!provider&&typeof acilisOlc==="function")acilisOlc("n");return}
  remoteLoading(false);
  const pend=LS("kulis_ob",null);
  ob.provider=provider||(user.isAnonymous?"guest":(user.providerData[0]&&user.providerData[0].providerId==="google.com"?"google":user.providerData[0]&&user.providerData[0].providerId==="apple.com"?"apple":"email"));
  if(pend){ob.ad=pend.ad||ob.ad;ob.soyad=pend.soyad||ob.soyad;ob.email=pend.email||ob.email;try{localStorage.removeItem("kulis_ob")}catch(e){}}
  if(!ob.email&&user.email)ob.email=user.email;
  if(!ob.ad&&user.displayName){const parts=user.displayName.trim().split(/\s+/);ob.soyad=parts.length>1?parts.pop():"";ob.ad=parts.join(" ")}
  ob.codeSent=true;ob.kod="000000";
  // Giriş kapısından girdi ama üyeliği yok: sessizce kayda sokma, önce söyle
  if(ob.kapi==="giris"&&ob.provider!=="guest"){kapiUyelikYok();return}
  kayitSur();
}
// Banlanan kişi başka e-postayla dönemesin (27 Aralık 2026). Kayda başlarken arkada sorulur, son adımda cevabı beklenir.
// Sunucuya ulaşılamazsa kayıt durmaz; o zaman benzerlik kontrolü ilk girişte ekibe haber verir (functions/yeniden.js).
let OB_KNT=null;
async function yeniHesapKontrol(){
  let r=null;try{r=await KDB.kayitKontrol()}catch(e){console.warn("kayitKontrol",e)}
  if(!r||!r.engel)return true;
  await KDB.signOut().catch(()=>{});remoteLoading(false);if($("#banOk"))return false;
  const g=document.createElement("div");g.className="cf-scrim";g.setAttribute("role","alertdialog");
  g.innerHTML=`<div class="cf"><h2>Yeni hesap açamazsın</h2><p class="muted" style="font-size:14px;margin:8px 0 10px">${r.engel==="cihaz"?"Bu cihazda kullanılan":"Bu e-postayla açılan"} bir hesap, Topluluk Kuralları'na uymadığı için kapatıldı ya da askıya alındı. Bu yüzden yeni üyelik açılmıyor.</p><p class="muted" style="font-size:13px;margin:0 0 14px">Bir yanlışlık olduğunu düşünüyorsan ${CONTACT_EMAIL} adresine yaz, ekipten biri bakar.</p><button class="btn wide" id="banOk">Tamam</button></div>`;
  document.body.appendChild(g);$("#banOk").onclick=()=>{g.remove();location.reload()};return false}
function kayitSur(){
  if(KDB.kelimeListe)Promise.resolve(KDB.kelimeListe()).then(d=>{if(d&&!R.mod)R.mod=d}).catch(()=>{});// takma ad yazılırken bakılır (nickKelime)
  OB_KNT=ob.provider!=="guest"&&KDB.kayitKontrol?yeniHesapKontrol():null;
  // Google bilgileri hazırsa bilgi ekranını atla, direkt takma ada geç
  ob.step=(ob.provider==="guest"||(ob.provider==="google"&&ob.ad&&ob.email))?1:0;$("#onb").hidden=false;drawOnb();$("#onb").scrollTop=0;
}
// (26 Aralık 2026) Hesabı açıldığı halde "Kayıt tamamlanamadı" yazısı görenler oldu: butona iki kez basılınca ikinci istek reddediliyor,
// ya da istek gidip cevabı yolda kayboluyordu. Artık tek istek gider; hata gelirse önce hesap gerçekten açılmış mı diye bakılır.
let OB_KAYIT=false;
async function remoteFinishOnb(){if(OB_KAYIT)return;OB_KAYIT=true;try{await obKayitYap()}finally{OB_KAYIT=false}}
async function obKayitYap(){
  if(OB_KNT&&!(await OB_KNT))return;
  const n=ob.n.trim();
  if(nickYasak(n)){ob.step=1;drawOnb();return}
  try{if(!(await KDB.nickFree(n))){ob.step=1;drawOnb();nickAlinmis();return}}catch(e){}
  const pub={n,c:ob.c,s:signOf(ob.m,ob.d),g:ob.g,age:ageBand(ageOf(ob.y,ob.m,ob.d)),bio:"",av:null,banner:null,guest:ob.provider==="guest"};
  const priv={ad:ob.ad.trim(),soyad:ob.soyad.trim(),email:ob.email.trim(),b:{d:ob.d,m:ob.m,y:ob.y},provider:ob.provider,dogum:{saat:ob.saatYok?null:ob.saat,il:ob.il}};
  try{const rf=localStorage.getItem("kulis_ref");if(rf&&rf!==KDB.uid)priv.ref=rf}catch(e){}
  try{const k=kaynakAl();if(k)priv.k=k}catch(e){}
  remoteLoading(true);
  let hata=null;
  try{await KDB.createProfile(pub,priv,YASAL_SURUM)}
  catch(e){hata=e;for(let i=0;i<2&&hata;i++)try{const v=await KDB.getProfile(KDB.uid);if(v&&v.n===n)hata=null;break}catch(x){await new Promise(r=>setTimeout(r,800))}}
  if(hata){try{msfSay("obHata")}catch(x){}remoteLoading(false);console.warn("kayit",hata);
    const kod=String(hata.code||hata.message||hata),yaz=s=>reportError("Bir kişi üye olamadı. Sebep: "+s,"kayit");
    // Sunucu "olmaz" dediyse (31 Aralık 2026) sorun internet değildir, neredeyse hep takma addır: ad adımına dönülür. Ad kayda yazılmaz.
    if(kod==="permission-denied"){let bos=true;try{bos=await KDB.nickFree(n)}catch(e){}
      yaz(bos===false?"takma ad kayıt sırasında başkası tarafından alınmış":"sunucu kabul etmedi, takma adla ilgili olabilir");
      ob.step=1;drawOnb();$("#onb").scrollTop=0;const m=bos===false?"Bu takma ad alınmış. Sonuna bir şey ekle ya da başka bir ad dene.":"Bu takma adla kayıt açılamadı. Başka bir ad dene.";nickUyar(m);toast(m);return}
    yaz(`sunucudan cevap gelmedi, internet kopmuş olabilir (${kod})`);toast("Kayıt tamamlanamadı. İnternetini kontrol edip tekrar dene.");return}
  // hesap açıldı: buradan sonra çıkan hata kişiye "kayıt olmadı" dedirtmesin, sebebi panele düşsün
  const adim=(ad,f)=>{try{f()}catch(e){console.warn("kayit-sonrasi",ad,e);reportError(`kayıt sonrası ${ad}: `+String(e&&(e.stack||e.message)||e).slice(0,300),"kayit")}};
  adim("onay",()=>yasalOnayKaydet());adim("sayaç",()=>{track("kayit",{yontem:ob.provider});msfSay("obBitti")});adim("ilk adımlar",()=>ilkBasla());
  adim("giriş",()=>remoteEnterApp(pub,priv));
  if(!state.me){location.reload();return}
  adim("şehir",()=>sehirKayitta(ob.sh));
  remoteLoading(false);toast(`Hoş geldin ${n}`);adim("bildirim",()=>bildirimAdimi());
}
// iPhone'da bazı uygulama içi tarayıcılar kendini tanıtmaz: "Safari/" imzası olmayan WebKit (ana ekrana eklenmiş Kulis hariç) de uygulama içi sayılır
const IN_WEBVIEW=!IS_CAP&&(/Instagram|FBAN|FBAV|FB_IAB|WhatsApp|TikTok|musical_ly|BytedanceWebview|Snapchat|Line\/|Twitter|; wv\)/i.test(navigator.userAgent)
  ||(/(iPhone|iPad|iPod).*AppleWebKit/i.test(navigator.userAgent)&&!/Safari\//i.test(navigator.userAgent)&&navigator.standalone!==true));
// Instagram/TikTok/WhatsApp içindeki tarayıcıdan gerçek tarayıcıya tek dokunuşla geçiş
// Android: intent:// ile Chrome/varsayılan tarayıcı; iPhone: x-safari-https:// ile Safari. Olmazsa adım adım tarif.
const IS_ANDROID=/Android/i.test(navigator.userAgent),IS_IPHONE=/iPhone|iPad|iPod/i.test(navigator.userAgent);
const WV_APP=/Instagram/i.test(navigator.userAgent)?"Instagram":/TikTok|musical_ly|Bytedance/i.test(navigator.userAgent)?"TikTok":/WhatsApp/i.test(navigator.userAgent)?"WhatsApp":/FBAN|FBAV|FB_IAB/i.test(navigator.userAgent)?"Facebook":"bu uygulama";
function tarayiciUrl(){const u=new URL(location.href);u.searchParams.set("tg","1");try{const k=kaynakAl();if(k)u.searchParams.set("kt",k)}catch(e){}u.hash="";return u}
function tarayiciyaGec(neden){
  try{if(typeof msfSay==="function")msfSay("tarayiciAc")}catch(e){}
  try{track("tarayiciya_gec",{neden:neden||"",app:WV_APP})}catch(e){}
  const u=tarayiciUrl();
  try{if(IS_ANDROID)location.href=`intent://${u.host}${u.pathname}${u.search}#Intent;scheme=https;S.browser_fallback_url=${encodeURIComponent(u.href)};end`;
    else if(IS_IPHONE)location.href="x-safari-"+u.href}catch(e){}
  setTimeout(()=>{if(document.visibilityState==="visible"&&!document.querySelector(".wv-yardim"))showWebviewHelp()},1600);
}
function showWebviewHelp(){
  const menu=IS_IPHONE?"sağ üstteki <b>•••</b> simgesine":"sağ üstteki <b>⋮</b> simgesine";
  const secim=IS_IPHONE?(WV_APP==="Instagram"?"<b>Harici tarayıcıda aç</b>":"<b>Tarayıcıda aç</b> ya da <b>Safari'de aç</b>"):"<b>Tarayıcıda aç</b> ya da <b>Chrome'da aç</b>";
  const g=document.createElement("div");g.className="cf-scrim wv-yardim";g.setAttribute("role","dialog");g.setAttribute("aria-modal","true");
  g.innerHTML=`<div class="cf"><h2>Tarayıcıda devam et</h2><p class="muted" style="font-size:14px;margin:6px 0 12px">Kulis şu an ${esc(WV_APP)}'ın kendi penceresinde açık. Google bu pencerelerde girişe izin vermiyor. En kolayı: <b>e-postana gelen kodla burada hemen gir.</b></p>
    <div style="display:grid;gap:8px;margin:4px 0 14px"><button class="btn wide" id="wvE">E-posta ile devam et</button></div>
    <p class="muted" style="font-size:13px;margin:0 0 6px">Google ile girmek istersen:</p>
    <ol class="wv-adim"><li>${menu} dokun</li><li>${secim} seç</li><li>Açılan sayfada <b>Google ile devam et</b></li></ol>
    <div style="display:grid;gap:8px;margin-top:14px"><button class="btn line wide" id="wvT">Tarayıcıda açmayı tekrar dene</button><button class="btn line wide" id="wvC">Linki kopyala</button><button class="dice" id="wvX" style="margin:2px auto 0;display:flex">Kapat</button></div></div>`;
  document.body.appendChild(g);
  g.onclick=e=>{if(e.target===g)g.remove()};
  g.querySelector("#wvX").onclick=()=>g.remove();
  g.querySelector("#wvE").onclick=()=>{g.remove();try{track("wv_eposta")}catch(e){}if(typeof MSF!=="undefined"&&MSF.on&&typeof misafirKayit==="function"){misafirKayit(false,ob.kapi==="giris")}else{$("#onb").hidden=false;ob.provider="eposta";ob.codeSent=false;ob.kod="";ob.kodRef=null;drawOnb()}};
  g.querySelector("#wvT").onclick=()=>{g.remove();tarayiciyaGec("tekrar")};
  g.querySelector("#wvC").onclick=async()=>{const l=tarayiciUrl().href;try{await navigator.clipboard.writeText(l);toast("Link kopyalandı, tarayıcına yapıştır")}catch(e){toast("kulistr.com")}};
}
// sitede oluşan hataları (aynısını tekrar tekrar değil) yönetici paneline bildir
const ERR_SEEN=new Set();let errLast=0;
function reportError(msg,where){try{if(!REMOTE||!window.KDB||!KDB.uid||!KDB.logError)return;const k=String(msg).slice(0,120);if(ERR_SEEN.has(k)||Date.now()-errLast<25e3)return;ERR_SEEN.add(k);errLast=Date.now();KDB.logError(msg,where)}catch(e){}}
addEventListener("error",e=>{if(!e.message)return;reportError(`${e.message} @ ${(e.filename||"").split("/").pop()}:${e.lineno}`,"js")});
addEventListener("unhandledrejection",e=>{const r=e.reason;reportError((r&&(r.code||r.message))||String(r),"promise")});
function testLoginButton(){
  if(!window.KDB||!KDB.isTest||$("#tstBtn"))return;
  const b=document.createElement("button");b.id="tstBtn";b.className="btn line";b.textContent="TEST GİRİŞİ (sadece beta)";
  b.style.cssText="position:fixed;left:50%;transform:translateX(-50%);top:calc(10px + env(safe-area-inset-top));z-index:95;height:42px;background:var(--yuzey)";
  b.onclick=()=>KDB.anon().then(u=>{b.remove();ob.provider="google";ob.ad="Test";ob.soyad="Kullanıcı";ob.email="test@kulistr.com";remoteAfterAuth(u,"google")}).catch(e=>toast("Test girişi olmadı. "+hataNeden(e)));
  document.body.appendChild(b);
}
/* ---- telefona bildirim ---- */
const IS_IOS=/iPhone|iPad|iPod/.test(navigator.userAgent),IS_STANDALONE=matchMedia("(display-mode: standalone)").matches||navigator.standalone===true;
function pushState(){
  if(!REMOTE||!R.pushOk){if(IS_IOS&&!IS_STANDALONE)return "ios";return "yok"}
  if(IS_CAP||typeof Notification==="undefined")return R.bldIzin==="kapali"?"engelli":LS("kulis_push_on",false)?"acik":"kapali";
  return Notification.permission==="granted"&&LS("kulis_push_on",false)?"acik":Notification.permission==="denied"?"engelli":"kapali";
}
function pushCard(where){
  const st=pushState();if(st==="acik"||st==="yok")return "";
  if(where==="nf"&&LS("kulis_push_x",0)>Date.now())return "";
  if(st==="ios")return `<div class="push-card">${IC.spark}<span><b>Bildirim almak ister misin?</b>iPhone'da önce Paylaş → Ana Ekrana Ekle ile Kulis'i ana ekrana ekle, oradan aç.</span></div>`;
  if(st==="engelli")return where==="nf"?"":`<div class="push-card">${IC.spark}<span><b>Bildirimlerin kapalı</b>${IS_CAP?"Telefonunun":"Tarayıcının"} ayarından açman gerekiyor.</span><button class="btn" data-push="tarif">Nasıl açılır?</button></div>`;
  return `<div class="push-card">${IC.spark}<span><b>Telefonuna bildirim gelsin</b>Mesaj, yorum ya da eşleşme olunca site kapalıyken bile haberin olsun.</span><button class="btn" data-push="on">Aç</button>${where==="nf"?`<button class="ib" data-push="x" aria-label="Kapat">${IC.close}</button>`:""}</div>`;
}
async function turnPushOn(btn){
  if(btn)btn.disabled=true;R.bldAciliyor=true;
  // izin verilmedi: telefon artık hiç sormuyorsa ayardan nasıl açılacağı gösterilir, bir hakkı daha varsa sadece kısa not (55-bildirim-iste.js)
  const verilmedi=async()=>{if(btn)btn.disabled=false;const d=await bldIzin();bldSay(d==="kapali"?"bldRed":"bldSonra");if(d==="kapali"){closeSheet();bldEkran("tarif")}else toast("Bildirim izni verilmedi. Ayarlar'dan her an açabilirsin.")};
  try{if(!IS_CAP){const p=await Notification.requestPermission();if(p!=="granted"){await verilmedi();return}}
    await KDB.enablePush();LSset("kulis_push_on",true);R.bldIzin="acik";toast("Bildirimler açık");track("bildirim_acik");bldSay("bldAc");render();if($("#scrim").classList.contains("open"))showNotifs()}
  catch(e){if(btn)btn.disabled=false;if(IS_CAP&&(await bldIzin())!=="acik"){await verilmedi();return}toast("Bildirim açılamadı. "+hataNeden(e))}
  finally{R.bldAciliyor=false}
}
async function turnPushOff(){await KDB.disablePush().catch(()=>{});LSset("kulis_push_on",false);toast("Telefon bildirimleri kapalı");render()}
document.addEventListener("click",e=>{const b=e.target.closest("[data-push]");if(!b)return;const a=b.dataset.push;
  if(a==="on")turnPushOn(b);else if(a==="tarif"){closeSheet();bldEkran("tarif")}else if(a==="off")turnPushOff();else if(a==="x"){LSset("kulis_push_x",Date.now()+7*864e5);b.closest(".push-card").remove()}});
async function showInviteRemote(){
  const url="https://kulistr.com/?ref="+KDB.uid+"&utm_source=davet",text="Kulis'te takma adla itiraf edip burcuna uyan insanlarla eşleşiyorsun. Bu linkle gelirsen 1 hafta Premium hediye: "+url;
  track("davet");
  const draw=c=>{const n=c.count||0,ak=c.aktif||0,kh=c.kazanilanHafta||0,bh=Math.round((c.bankaGun||0)/7);openSheet(`<h2>Arkadaşını davet et</h2>
    <p class="muted" style="font-size:14px;margin:6px 0 14px">Senin linkinle katılan arkadaşın <b>hemen 1 hafta Premium</b> kazanır. Arkadaşın Kulis'e <b>2 farklı gün</b> girince sen de <b>1 hafta Premium</b> kazanırsın (ayda en fazla 4 ödül).${R.acilis?" Açılış döneminde her şey zaten ücretsiz. Kazandığın haftalar birikir, Premium satışı başlayınca hesabına eklenir.":""}</p>
    <div class="adm-stats" style="grid-template-columns:1fr 1fr 1fr;margin-bottom:14px"><div><b>${n}</b><small>Seninle katılan</small></div><div><b>${ak}</b><small>Aktif olan</small></div><div><b>${kh}</b><small>Kazandığın hafta</small></div></div>
    ${bh?`<p class="hint" style="margin:-6px 0 12px">Biriken: <b>${bh} hafta</b> Premium, satış başlayınca hesabında.</p>`:""}
    <div class="box" style="padding:10px 12px;font-size:13.5px;overflow-wrap:anywhere">${esc(url)}</div>
    <div style="display:grid;gap:8px;margin-top:12px"><button class="btn wide" id="invS">Paylaş</button><button class="btn line wide" id="invC">Linki kopyala</button></div>`);
    $("#invC").onclick=async()=>{try{await navigator.clipboard.writeText(text);toast("Davet linki kopyalandı")}catch(e){toast(url)}};
    $("#invS").onclick=()=>{if(navigator.share)navigator.share({title:"Kulis",text,url}).catch(()=>{});else $("#invC").click()}};
  draw({count:0});KDB.refInfo().then(c=>{if($("#invS"))draw(c)}).catch(()=>{});
}
function remoteInit(){
  // giriş düğmeleri: Google, Apple, e-posta bağlantısı ve misafir girişi
  document.addEventListener("click",e=>{
    if($("#onb").hidden)return;
    const pv=e.target.closest("[data-prov]");
    if(pv&&pv.dataset.prov==="google"){e.stopImmediatePropagation();e.preventDefault();
      if(IN_WEBVIEW){tarayiciyaGec("google");return}
      try{if(typeof msfSay==="function")msfSay("gTik")}catch(x){}
      try{sessionStorage.setItem("kulis_kapi",ob.kapi)}catch(x){} // Google sayfayı yönlendirip dönerse hangi kapıdan girdiği unutulmasın
      // site daha yükleniyorsa kişiyi "tekrar dokun" diye bırakma: hazır olunca kendiliğinden devam et
      if(!window.KDB){remoteLoading(true);addEventListener("kdb-ready",()=>{remoteLoading(false);googleGiris()},{once:true});return}
      googleGiris();return}
    if(pv&&pv.dataset.prov==="apple"){e.stopImmediatePropagation();e.preventDefault();
      try{if(typeof msfSay==="function")msfSay("aTik")}catch(x){}
      if(APPLE_SITE()){appleGiris(appleWebGir(),true);return}
      if(!(window.KDB&&KDB.appleVar&&KDB.appleVar())){toast("Apple ile giriş sadece iPhone uygulamasında var. Google ya da e-postayla devam et.");return}
      appleGiris();return}

  },true);
  function appleGiris(is,site){
      (is||KDB.apple()).then(u=>{try{if(typeof msfSay==="function")msfSay("aOk")}catch(x){}remoteAfterAuth(u,"apple")}).catch(err=>{const c=err&&err.code;if(c==="auth/popup-closed-by-user")return;
        if(c==="apple/hazirlaniyor"){toast("Apple penceresi hazırlanıyor, bir saniye sonra tekrar dokun.");return}
        try{if(typeof msfSay==="function")msfSay("aHata",girisNeden(err))}catch(x){}
        if(c==="auth/popup-blocked"){toast("Apple penceresi engellendi. Tarayıcıda açılır pencerelere izin verip tekrar dene.");return}
        if(c==="auth/user-disabled"){showBanned(null);return}
        if(site){const m=c+" "+(err&&err.message||"");if(/permission-denied|\bban\b/.test(m)){showBanned(err&&err.details||null);return}
          if(/unavailable/.test(m)&&/\b(ag|zaman)\b/.test(m)){toast("İnternet bağlantın koptu. Tekrar dene.");return}
          if(!/already-exists/.test(m)&&!/resource-exhausted/.test(m)){console.warn("apple-site",err);appleSiteVazgec();return}
          if(/resource-exhausted/.test(m)){toast("Çok fazla deneme oldu. Biraz sonra tekrar dene ya da e-postayla gir.");return}
          appleZatenUye(err.eposta);return}
        if(c==="auth/account-exists-with-different-credential"||/already-exists/.test(c)){toast("Bu e-postayla zaten üyesin. Önceki yöntemle (Google ya da e-posta) gir.");return}
        if(c==="auth/network-request-failed"){toast("İnternet bağlantın koptu. Tekrar dene.");return}
        // Apple'da takılan da Google'daki gibi e-postayla kod ekranına geçer, teknik yazıyla bırakılmaz (29 Ara 2026)
        ob.provider="eposta";ob.kimMod="eposta";ob.codeSent=false;ob.kod="";ob.kodRef=null;ob.step=0;drawOnb();
        toast(`Apple ile giriş olmadı. ${ob.kapi==="giris"?"E-postanı ya da takma adını":"E-postanı"} yaz, kod gönderelim, hemen girersin.`)});
  }
  function googleGiris(){
      KDB.google().then(u=>{try{if(typeof msfSay==="function")msfSay("gOk")}catch(x){}remoteAfterAuth(u,"google")}).catch(err=>{const c=err&&err.code;
        // iPhone uygulamasının 1.2 ve öncesinde Google parçası pakete girmemiş, buton cevap vermiyordu (26 Ara 2026): direkt e-posta kodu.
        if(c==="kulis/ios-google-yok"){ob.provider="eposta";ob.kimMod="eposta";ob.codeSent=false;ob.kod="";ob.kodRef=null;ob.step=0;drawOnb();
          toast("Bu sürümde Google açılmıyor. Gmail adresini yaz, kod gönderelim, aynı hesaba girersin.");return}
        // Uygulamada telefon, imza/ayar hatasını da "kişi kapattı" diye bildirebiliyor (19 Ara 2026: 12 kişi hiçbir şey görmeden kaldı).
        // O yüzden uygulamada kapanınca da e-postayla kod ekranına geç; gerçekten vazgeçen kişi Geri ile döner.
        if((c==="auth/popup-closed-by-user"||c==="auth/cancelled-popup-request"||c==="auth/user-cancelled")&&typeof IS_CAP!=="undefined"&&IS_CAP){
          ob.provider="eposta";ob.kimMod="eposta";ob.codeSent=false;ob.kod="";ob.kodRef=null;ob.step=0;drawOnb();
          toast("Google'la olmadıysa e-postanı yaz, kod gönderelim, hemen girersin.");return}
        if(c==="auth/popup-closed-by-user"||c==="auth/cancelled-popup-request")return;
        // Google'ın izin ekranında İptal'e bastı: hata sayılmaz (29 Ara 2026)
        if(c==="auth/user-cancelled"){toast("Google girişi tamamlanmadı. Tekrar dene ya da e-postayla devam et.");return}
        try{if(typeof msfSay==="function")msfSay("gHata",girisNeden(err))}catch(x){}
        if(c==="auth/user-disabled"){showBanned(null);return}
        if(c==="auth/popup-blocked"){toast("Giriş penceresi engellendi. Tarayıcıda açılır pencerelere izin verip tekrar dene.");return}
        if(c==="auth/operation-not-supported-in-this-environment"||c==="auth/web-storage-unsupported"){showWebviewHelp();return}
        // Uygulamada telefonun Google seçicisi patlarsa (bazı telefonlarda "No credentials", 10 vb.) kişiyi hata yazısıyla
        // bırakma: direkt e-postayla kod ekranına geçir, kaydı kaçırmayalım (21 Ara 2026)
        if(typeof IS_CAP!=="undefined"&&IS_CAP&&c!=="auth/network-request-failed"){
          ob.provider="eposta";ob.kimMod="eposta";ob.codeSent=false;ob.kod="";ob.kodRef=null;ob.step=0;drawOnb();
          toast("Google girişi bu telefonda açılmadı. E-postanı yaz, kod gönderelim, hemen girersin.");return}
        toast("Google ile giriş olmadı: "+(c||err.message))});
  }
  remoteLoading(true);
  // Hızlı açılış: bu cihazda hiç Kulis oturumu yoksa (yeni ziyaretçi) karşılama ekranını Firebase'i beklemeden göster
  // Google'dan yönlendirmeyle dönen kişiye bir an bile misafir ekranı gösterme, giriş bitene kadar yükleniyor kalsın
  let gDonus=false;try{const t=+sessionStorage.getItem("kulis_gr")||0;gDonus=Date.now()-t<15*6e4}catch(e){}
  try{if(!gDonus&&!/[?&](oobCode|apiKey)=/.test(location.search)&&indexedDB.databases)indexedDB.databases().then(l=>{
    const lsOturum=Object.keys(localStorage).some(k=>k.startsWith("firebase:authUser"));
    if(!R.started&&!R.onbErken&&!lsOturum&&!l.some(d=>d.name==="firebaseLocalStorageDb")){R.onbErken=true;remoteLoading(false);misafirBasla()}}).catch(()=>{})}catch(e){}
  const go=async()=>{
    if(KDB.isLink()&&!IS_CAP&&/[?&]app=1(&|$)/.test(location.search)&&/Android/i.test(navigator.userAgent)&&!localStorage.getItem("kulis_mail")){
      // Link uygulamadan istendi ama telefonda tarayıcıda açıldı: girişi uygulamada tamamlat
      remoteLoading(false);
      const hedef="intent://kulistr.com"+location.pathname+location.search+"#Intent;scheme=https;package=com.kulistr.app;S.browser_fallback_url="+encodeURIComponent("https://play.google.com/store/apps/details?id=com.kulistr.app")+";end";
      const d=document.createElement("div");d.className="uyg-ac";
      d.innerHTML=`<div class="uyg-ac-kart"><img class="uyg-ac-k" src="icons/icon-192.png" width="64" height="64" alt="Kulis"><h2>Girişi uygulamada tamamla</h2><p>Bu bağlantıyı Kulis uygulamasından istedin. Aşağıdaki butona bas, uygulama açılsın ve giriş orada tamamlansın.</p><a class="uyg-ac-btn">Kulis uygulamasında aç</a><button class="uyg-ac-ikinci" type="button">Tarayıcıda devam et</button></div>`;
      d.querySelector(".uyg-ac-btn").setAttribute("href",hedef);
      document.body.appendChild(d);
      await new Promise(r=>d.querySelector(".uyg-ac-ikinci").onclick=()=>r(true));
      d.remove();remoteLoading(true);
    }
    if(KDB.isLink()){
      // Sayfa içi kutu: Outlook/Instagram gibi uygulama içi tarayıcılar prompt() penceresini göstermeyebiliyor
      const kutu=(baslik,metin,dugme,mailSor,ikinci)=>new Promise(r=>{const d=document.createElement("div");d.className="uyg-ac";
        d.innerHTML=`<div class="uyg-ac-kart"><img class="uyg-ac-k" src="icons/icon-192.png" width="64" height="64" alt="Kulis"><h2>${baslik}</h2><p>${metin}</p>${mailSor?`<input class="city-search" id="lkMail" type="email" inputmode="email" autocomplete="email" placeholder="E-posta adresin" style="width:100%;padding:12px;margin:4px 0 12px">`:""}<button class="uyg-ac-btn" type="button">${dugme}</button>${ikinci?`<button class="uyg-ac-ikinci" type="button">${ikinci}</button>`:""}</div>`;
        document.body.appendChild(d);const i=d.querySelector("#lkMail");if(i)setTimeout(()=>i.focus(),100);
        const bit=v=>{d.remove();r(v)};d.querySelector(".uyg-ac-btn").onclick=()=>{if(i){const v=i.value.trim();if(!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)){i.focus();return}bit(v)}else bit(true)};
        if(i)i.onkeydown=e=>{if(e.key==="Enter")d.querySelector(".uyg-ac-btn").click()};const s=d.querySelector(".uyg-ac-ikinci");if(s)s.onclick=()=>bit(false)});
      let mail=localStorage.getItem("kulis_mail");
      if(!mail){remoteLoading(false);mail=await kutu("Girişi tamamla","Bu bağlantıyı başka bir cihazda ya da başka bir tarayıcıda istemişsin. Güvenlik için e-posta adresini bir kez daha yaz.","Girişi tamamla",true);remoteLoading(true)}
      try{const u=await KDB.finishLink(mail);await remoteAfterAuth(u,"email");return}
      catch(e){try{history.replaceState(null,"",location.pathname)}catch(x){}remoteLoading(false);
        const c=e&&e.code||"",yanlis=c==="auth/invalid-email";
        const tekrar=await kutu(yanlis?"E-posta uyuşmadı":"Bu bağlantı artık çalışmıyor",
          yanlis?"Yazdığın adres, bağlantının gönderildiği adresle aynı değil. Yeni bir bağlantı isteyip tekrar dene.":`Giriş bağlantıları tek kullanımlık ve kısa süreli. Hotmail/Outlook bağlantıyı güvenlik için bazen önceden açıyor, bu yüzden sen basınca kullanılmış görünebilir. ${mail?`<b>${esc(mail)}</b> adresine yenisini gönderelim, en son gelen maile bas.`:"Yeni bir bağlantı iste."}`,
          mail&&!yanlis?"Yeni bağlantı gönder":"Girişe dön",false,mail&&!yanlis?"Vazgeç":null);
        if(tekrar&&mail&&!yanlis){try{await KDB.sendLink(mail);toast("Yeni giriş bağlantısı gönderildi. Mailine bak (Gereksiz klasörüne de).")}catch(x){toast("Gönderilemedi. "+hataNeden(x))}}
        remoteLoading(true)}
    }
    // Google yönlendirmesinden dönüş: sonucu bekle, hata olduysa söyle ve giriş ekranını yeniden aç
    let gHata=null;
    if(gDonus&&KDB.googleDonus){try{sessionStorage.removeItem("kulis_gr");if(sessionStorage.getItem("kulis_kapi")==="giris")ob.kapi="giris"}catch(e){}
      const r=await KDB.googleDonus().catch(()=>null);
      if(r&&r.hata&&r.hata!=="auth/redirect-cancelled-by-user"&&r.hata!=="auth/user-cancelled"){gHata=r.hata;try{if(typeof msfSay==="function")msfSay("gHata",girisNeden(r.hata))}catch(e){}}
      else if(r&&r.user){try{if(typeof msfSay==="function")msfSay("gOk")}catch(e){}}}
    let first=true;
    KDB.onAuth(u=>{if(!first)return;first=false;
      if(u)remoteAfterAuth(u);else{if(typeof hizliSil==="function")hizliSil();remoteLoading(false);if(!R.onbErken)misafirBasla();testLoginButton();
        if(gDonus){setTimeout(()=>{if(state.me)return;if(typeof misafirKayit==="function"&&MSF.on){const d=$("#msfDuvar");d&&d.remove();misafirKayit(ob.kapi==="giris"?"giris":undefined)}else startOnb();
          toast(gHata?"Google ile giriş olmadı ("+gHata+"). Tekrar dene ya da e-postayla devam et.":"Google girişi tamamlanmadı. Tekrar dene ya da e-postayla devam et.")},600)}}});
  };
  if(window.KDB)go();else addEventListener("kdb-ready",go,{once:true});
}

/* Sohbet okunmamış mı? (12 Aralık 2026) Eskiden sadece bu cihazdaki kayda bakılıyordu: telefonda okunan sohbet iPad'de
   okunmadı görünüyordu. Artık sunucudaki "gördüm" zamanına ve o sohbetin mesaj bildiriminin okundu olmasına da bakılıyor;
   ikisi de bütün cihazlarda ortak. */
function sohbetOkunmamis(c){
  if(!c||!c.unread)return false;
  const son=c.lastAt||0;
  if((c.seenMe||0)>=son-5000)return false;
  const n=(state.notifs||[]).find(x=>x.id==="dm_"+c.id);
  if(n&&n.read&&(n.ts||0)>=son-60000)return false;
  return true;
}
