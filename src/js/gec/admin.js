const STAT_NAMES=[["kayit","Yeni üye"],["itiraf_yazildi","İtiraf"],["yorum","Yorum"],["mesaj","Mesaj"],["begen","Sağa kaydırma"],["eslesme","Eşleşme"],["paylas","Hikâye paylaşımı"],["davet","Davet linki paylaşımı"],["sikayet","Şikâyet"],["filtre_kelime","Filtre: kelime"],["filtre_isim","Filtre: ad soyad"],["filtre_kurum","Filtre: okul/iş yeri"],["filtre_kullaniciadi","Filtre: kullanıcı adı"]];
function openAdmin(){
  if(REMOTE)return openAdminRemote();
  let el=$("#adm");if(!el){el=document.createElement("div");el.id="adm";el.setAttribute("role","dialog");el.setAttribute("aria-label","Yönetici paneli");document.body.appendChild(el)}
  const stats=LS("arcana_stats",{}),today=stats[dayKey()]||{},tot={};
  Object.values(stats).forEach(d=>Object.entries(d).forEach(([k,v])=>tot[k]=(tot[k]||0)+v));
  const reps=REMOTE?(R.reports||[]).map(r=>Object.assign({},r,{status:r.status||"bekliyor"})):LS("arcana_reports",[]),open=reps.filter(r=>r.status==="bekliyor"),done=reps.filter(r=>r.status!=="bekliyor").slice(0,20);
  const banned=bannedList();
  const repRow=r=>{let pv=reportPreview(r.key);if(REMOTE&&r.preview&&(pv.who==="?"||pv.text==="(silinmiş itiraf)")){const m=String(r.preview).match(/^([^:]*): ([^|]*) \| ([\s\S]*)$/);pv=m?{kind:m[1],who:m[2]+" (artık yok)",text:m[3]}:{kind:"İçerik",who:"",text:r.preview}}return `<div class="adm-rep ym-sk ym-t-${t} ${r.status!=="bekliyor"?"done":""}"><div class="adm-rh"><span class="adm-k">${pv.kind}</span><b>${esc(pv.who)}</b><span class="adm-reason">${esc(r.reason)}</span><small>${agoOf(r.ts)}</small></div>
    <p>${esc(pv.text).slice(0,220)}</p>${r.status==="bekliyor"?`<div class="adm-acts"><button class="btn" data-adm="kaldir:${r.id}" style="background:var(--nar)">İçeriği kaldır</button><button class="btn line" data-adm="yoksay:${r.id}">Yoksay</button></div>`:`<small class="adm-st">${r.status==="kaldirildi"?"Kaldırıldı":"Yoksayıldı"}</small>`}</div>`};
  el.innerHTML=`<div class="adm-in">
    <div class="adm-top"><h2>Yönetici paneli</h2><button class="icon-btn" id="admX" aria-label="Kapat">${IC.close}</button></div>
    <p class="hint" style="margin:-4px 0 16px">${REMOTE?"Şikâyetler tüm kullanıcılardan canlı geliyor. Aşağıdaki sayılar sadece bu cihazdaki hareketler. Sitenin genel istatistikleri Google Analytics'te.":"Şu an sadece bu cihazdaki verileri görüyorsun."}</p>
    <h3 class="adm-h">Bugün</h3>
    <div class="adm-stats">${STAT_NAMES.map(([k,n])=>`<div><b>${today[k]||0}</b><small>${n}</small><i>toplam ${tot[k]||0}</i></div>`).join("")}</div>
    <h3 class="adm-h">Şikâyetler <span>${open.length} bekliyor</span></h3>
    ${open.length?open.map(repRow).join(""):`<p class="muted" style="font-size:14px">Bekleyen şikâyet yok.</p>`}
    ${done.length?`<details class="adm-done"><summary>Sonuçlananlar (${done.length})</summary>${done.map(repRow).join("")}</details>`:""}
    ${REMOTE?`<h3 class="adm-h">Hesap sil</h3><p class="hint" style="margin:-4px 0 10px">Mailden silme talebi gelince takma adı yaz. Profil ve itirafları kalıcı olarak silinir.</p>
    <div class="adm-add"><input class="city-search" id="admDel" placeholder="Takma ad" maxlength="20" autocomplete="off"><button class="btn" id="admDelGo" style="background:var(--nar);color:var(--on-nar)">Sil</button></div>`:""}
    <h3 class="adm-h">Yasaklı kelimeler</h3>
    <p class="hint" style="margin:-4px 0 10px">Bu kelimeler itiraf, yorum ve mesajlarda engellenir. Kelimenin başı eşleşir: “orospu” yazarsan “orospuluk” da engellenir.</p>
    <div class="adm-words">${banned.map((w,i)=>`<span>${esc(w)}<button data-adm="sil:${i}" aria-label="${esc(w)} kelimesini kaldır">${IC.close}</button></span>`).join("")}</div>
    <div class="adm-add"><input class="city-search" id="admW" placeholder="Kelime ekle" maxlength="40"><button class="btn" id="admWAdd">Ekle</button></div>
    <button class="dice" id="admReset" style="margin-top:8px">Varsayılan listeye dön</button>
    ${REMOTE?"":`<h3 class="adm-h">Demo modu</h3>
    <div class="adm-demo"><span><b>${DEMO?"Açık":"Kapalı"}</b><small>${DEMO?"Örnek kullanıcılar, otomatik cevaplar ve sahte beğeniler görünüyor. Gerçek kullanıcıya açmadan önce kapatılmalı.":"Sadece gerçek içerik görünüyor. Örnek kullanıcılar ve otomatik cevaplar kapalı."}</small></span><button class="btn line" id="admDemo">${DEMO?"Kapat":"Aç"}</button></div>`}
  </div>`;
  el.classList.add("open");document.body.style.overflow="hidden";
  $("#admX").onclick=closeAdmin;
  {const so=$("#auSrt");if(so)so.onchange=()=>{ADM.sira=so.value;openAdminRemote()}}
  el.querySelectorAll("[data-adm]").forEach(b=>b.onclick=()=>{const [a,id]=b.dataset.adm.split(":");
    if(a==="sil"){const l=[...bannedList()];l.splice(+id,1);LSset("arcana_banned",l);openAdmin();return}
    if(REMOTE){const r=reps.find(x=>x.id===id);if(!r)return;const st=a==="kaldir"?"kaldirildi":"yoksayildi";
      krAc(id);return}
    const l=LS("arcana_reports",[]),r=l.find(x=>x.id===id);if(!r)return;
    r.status=a==="kaldir"?"kaldirildi":"yoksayildi";LSset("arcana_reports",l);
    if(a==="kaldir"){const rm=LS("arcana_removed",[]);if(!rm.includes(r.key))rm.push(r.key);LSset("arcana_removed",rm);state.hidden.add(r.key)}
    toast(a==="kaldir"?"İçerik kaldırıldı":"Şikâyet yoksayıldı");openAdmin()});
  const add=()=>{const v=$("#admW").value.trim();if(!v)return;const l=[...bannedList()];if(!l.map(lowTR).includes(lowTR(v)))l.push(v);LSset("arcana_banned",l);openAdmin()};
  $("#admWAdd").onclick=add;
  if($("#admDelGo"))$("#admDelGo").onclick=async()=>{const n=lowTR($("#admDel").value.trim());const uid=Object.keys(U).find(k=>lowTR(U[k].n||"")===n);
    if(!uid){toast("Bu takma adla kullanıcı bulunamadı");return}
    if(!confirm(`${U[uid].n} hesabı ve itirafları kalıcı olarak silinsin mi?`))return;
    try{await KDB.adminDeleteUser(uid);delete U[uid];toast("Hesap silindi");openAdmin()}catch(e){toast("Silinemedi: "+(e.code||e.message))}};$("#admW").onkeydown=e=>{if(e.key==="Enter")add()};
  $("#admReset").onclick=()=>{try{localStorage.removeItem("arcana_banned")}catch(e){}openAdmin()};
  if($("#admDemo"))$("#admDemo").onclick=()=>{try{localStorage.setItem("arcana_demo",DEMO?"0":"1")}catch(e){}location.reload()};
}
function closeAdmin(){if(typeof ADM!=="undefined"&&ADM.gom){ypGomKapat();return}if(typeof ADM!=="undefined")ADM.gzAc=null;const el=$("#adm");if(el)el.classList.remove("open");document.body.style.overflow="";if(/[?&]yonetim/.test(location.search))history.replaceState(null,"",location.pathname);render()}
const ONLINE_MS=5*60e3;
// panel her cihazda Türkiye saatiyle çalışır (yurt dışındaki/UTC ayarlı cihazda gün 3 saat kaymasın)
const TRZ="Europe/Istanbul",trGunBas=t=>{const x=t+3*36e5;return x-x%864e5-3*36e5};
const dayStart=()=>trGunBas(Date.now());
function relTime(ts){if(!ts)return "bilinmiyor";const m=Math.floor((Date.now()-ts)/60000);if(m<1)return "az önce";if(m<60)return m+" dk önce";const h=Math.floor(m/60);if(h<24)return h+" sa önce";const d=Math.floor(h/24);return d===1?"dün":d<30?d+" gün önce":new Date(ts).toLocaleDateString("tr-TR",{timeZone:TRZ,day:"numeric",month:"short",year:"numeric"})}
const fmtDate=ts=>ts?new Date(ts).toLocaleDateString("tr-TR",{timeZone:TRZ,day:"numeric",month:"long",year:"numeric"})+" "+new Date(ts).toLocaleTimeString("tr-TR",{timeZone:TRZ,hour:"2-digit",minute:"2-digit"}):"—";
// son görülmesini kapatan üyeler de panelde görünür (Berk, 27 Aralık 2026); üç panel aynı listeyi okur
function gizliDinle(){if(R.gzDin||!R.admin||!KDB.gizliSonDinle)return;R.gzDin=true;let ilk=true;KDB.gizliSonDinle(v=>{if(!v){R.gzDin=false;return}R.gizliSon=v;R.usersRaw=gizliIsle(R.usersRaw||[]);
  if($("#adm.open")&&(ilk||ADM.tab==="uye")&&!document.activeElement.closest("#adm input,#adm textarea"))openAdminRemote();if(ilk&&typeof ypHaber==="function")ypHaber();ilk=false})}
const GZ_YAZI='<em title="Son görülmesini diğer üyelere kapatmış">gizli</em>';
function admUsers(){
  return (R.usersRaw||[]).map(u=>({uid:u.id,n:u.n,c:u.c,s:u.s,g:u.g,age:u.age,av:u.av,prem:!!u.prem,dg:!!u.dg,resmi:!!u.resmi,guest:!!u.guest,gz:!!u.gz,created:u.createdAt||0,seen:Math.max(u.lastSeen||0,u.createdAt||0),posts:itSay(u.id).n||0,anon:itSay(u.id).an,me:u.id===R.uid}));
}
// Üye arama kutusunda yazarken kutu yerinde kalır, çevresi yenilenir. Kutu da silinip yeniden çizilirse telefonda klavye kapanıp açılıyor, ekran her harfte sekiyor (28 Aralık 2026)
function admAraKoru(el,html){
  const q=document.activeElement;if(!q||q.id!=="auQ"||!el.contains(q))return false;
  const t=document.createElement("template");t.innerHTML=html;const yeni=t.content.querySelector(".adm-in>.ym-uara"),kutu=q.closest(".ym-uara"),ic=kutu.parentNode;if(!yeni)return false;
  [...ic.childNodes].forEach(n=>{if(n!==kutu)n.remove()});
  const l=[...yeni.parentNode.childNodes],i=l.indexOf(yeni);kutu.before(...l.slice(0,i));kutu.after(...l.slice(i+1));return true}
function openAdminRemote(){
  gizliDinle();
  // Yeni görünüm (yonetim-yeni.js): açıkken bu panel sadece onun üstünde tek bölüm olarak (ADM.gom) çizilir
  if(ypYonlendir())return;
  if(KDB.tumUyeler&&!R.tumUyeIstendi){R.tumUyeIstendi=1;KDB.tumUyeler().then(l=>{R.usersEk=l;R.usersRaw=uyeBirlestir(R.usersRaw||[]);l.forEach(u=>{if(!U[u.id])putUser(u.id,u)});if($("#adm.open"))openAdminRemote()}).catch(()=>{R.tumUyeIstendi=0})}
  if(KDB.uyeSayisi&&(!R.uyeSayAn||Date.now()-R.uyeSayAn>60000)){R.uyeSayAn=Date.now();KDB.uyeSayisi().then(n=>{if(n!==R.uyeToplam){R.uyeToplam=n;if($("#adm.open"))openAdminRemote()}}).catch(()=>{})}
  try{const t=sessionStorage.getItem("kulis_adm_ac");if(t){sessionStorage.removeItem("kulis_adm_ac");ADM.tab=t;ADM.dm=null}}catch(e){}
  if(!R.admin&&!R.isMod){toast("Bu panel sadece yöneticiler için");return}
  ADM.tab=ADM_ESKI[ADM.tab]||ADM.tab;
  if(!R.admin&&!["ana","gelen","sikayet","anlat","destek","kapanan","astro"].includes(ADM.tab))ADM.tab="ana";
  astroAdmBasla();
  const gom=ADM.gom||null;
  let el=$("#adm");if(!el){el=document.createElement("div");el.id="adm";el.setAttribute("role","dialog");el.setAttribute("aria-label","Yönetici paneli");document.body.appendChild(el)}
  phDinle(el);
  const now=Date.now(),today=dayStart(),all=admUsers();
  // sayılar sadece üyeler: ekip (yönetici), resmi hesap ve misafir sayılmaz. Yeni görünümle ve sunucu sayımıyla aynı kural (21 Ara 2026)
  const ekipU=new Set([...(R.owners||[]),...(R.mods||[])]),uyeS=all.filter(u=>!u.resmi&&!u.guest&&!ekipU.has(u.uid)&&u.created);
  const online=uyeS.filter(u=>now-u.seen<ONLINE_MS),activeToday=uyeS.filter(u=>u.seen>=today),newToday=uyeS.filter(u=>u.created>=today),newWeek=uyeS.filter(u=>now-u.created<7*864e5);
  const reps=(R.reports||[]).map(r=>Object.assign({},r,{status:r.status||"bekliyor"})),openReps=reps.filter(r=>!skKapali(r));
  const errs=R.errors||[];
  // sayaçlar ve listeler aynı kaynaktan: sekmedeki sayı ile açılan listedeki satır sayısı hep aynı olsun
  const cdBekL=(R.ekipList||[]).filter(x=>cdDurum(x)==="bekl");
  const sayi={uye:R.usersEk?uyeS.length:"…",sikayet:openReps.filter(r=>!skAnlat(r)).length,anlat:openReps.filter(skAnlat).length||null,mod:((R.mods||[]).length+(R.moderators||[]).length)||null,destek:cdBekL.length||null,dogru:(R.dgBek||[]).length||null,hata:errs.length||null};
  const rozetIst=cdBekL.filter(x=>/rozet/i.test(x.last||""));
  sayi.astro=astroBekleyen().length||null;
  sayi.gelen=admBekleyenler(openReps).length||null;
  const modIzin=["ana","gelen","sikayet","anlat","destek","kapanan","astro"];// moderatör: Ana sayfa + Gelenler (şikâyet, Kulis Ekibi yazışmaları)
  const sahip=R.owner===true;// harcama, ayarlar, yetkiler gibi bölümler sadece site sahibinde
  const gruplar=ADM_GRUP.map(g=>Object.assign({},g,{alt:g.alt.filter(([k])=>(R.admin||modIzin.includes(k))&&(sahip||!ADM_SAHIP.has(k)))})).filter(g=>g.alt.length);
  if(!gruplar.some(g=>g.alt.some(([k])=>k===ADM.tab)))ADM.tab=gruplar[0].alt[0][0];
  const aktifG=gruplar.find(g=>g.alt.some(([k])=>k===ADM.tab));ADM.son[aktifG.k]=ADM.tab;
  let body="";
  const itEkran=()=>ADM.tab==="uye"||ADM.tab==="astro"||ADM.tab.startsWith("rk_")||ADM.tab.startsWith("ist_");
  // yazı yazılırken ekran yeniden çizilmez, sayı bir sonraki çizimde görünür
  if(R.admin&&itEkran())itYukle(()=>{if($("#adm.open")&&itEkran()&&!document.activeElement.closest("#adm input,#adm textarea"))openAdminRemote()});
  if(ADM.tab==="uye"&&R.admin)bdYukle(()=>{if($("#adm.open")&&ADM.tab==="uye")openAdminRemote()},"eski",all.some(u=>u.created>(R.bdAt||0)&&bdVar(u.uid)===null));
  if(ADM.tab==="uye")msjYukle(()=>{if($("#adm.open")&&ADM.tab==="uye")openAdminRemote()});
  const bdAcik=all.filter(u=>bdVar(u.uid)===true),bdKapali=all.filter(u=>bdVar(u.uid)===false),bdN=l=>R.bdDurum?l.length:R.bdHata?"?":"…";
  if(ADM.tab==="uye"){
    const q=lowTR(ADM.q.trim());
    let list=ADM.f==="online"?online:ADM.f==="bugun"?activeToday:ADM.f==="yeni"?newWeek:ADM.f==="prem"?all.filter(u=>u.prem):ADM.f==="bdacik"?bdAcik:ADM.f==="bdkapali"?bdKapali:ADM.f==="erkek"?all.filter(u=>u.g==="Erkek"):ADM.f==="kadin"?all.filter(u=>u.g==="Kadın"):ADM.f==="dg"?all.filter(u=>u.dg):ADM.f==="dgist"?all.filter(u=>(R.ekipList||[]).some(x=>x.id===u.uid&&/rozet/i.test(x.last||""))):all;
    if(q)list=list.filter(u=>lowTR(u.n||"").includes(q));
    const srt=ADM.sira||"seen";list=[...list].sort((a,b)=>srt==="yeni"?b.created-a.created:srt==="itiraf"?b.posts-a.posts||b.seen-a.seen:srt==="mesaj"?msjSay(b.uid)[0]-msjSay(a.uid)[0]||b.seen-a.seen:srt==="kisi"?msjSay(b.uid)[2]-msjSay(a.uid)[2]||b.seen-a.seen:b.seen-a.seen);
    if(gom&&gom.uye)list=all.filter(u=>u.uid===gom.uye);
    const row=u=>{const on=now-u.seen<ONLINE_MS,z=Z[u.s]||{g:"",n:""},kt=uyeKutu({...u,id:u.uid}),op=ADM.open===u.uid,pv=ADM.priv[u.uid];
      // rozet butonu herkesin kartında: site sahiplerinde ve kendi kartında da (25 Aralık 2026). Ban ve silme onlarda kapalı kalır.
      const rozB=`<button data-audg="${u.uid}">${admSvg('<circle cx="12" cy="12" r="9"/><path d="M9 12l2 2 4-4"/>')}${((R.usersRaw||[]).find(x=>x.id===u.uid)||{}).dg?"Rozeti kaldır":"Rozet ver"}</button>`;
      return `<div class="au ${op?"op":""}"><div class="phS"><button class="au-row" data-au="${u.uid}" aria-expanded="${op}">
        <span class="au-av ${kt.k}">${kt.h}<i class="${on?"on":""}"></i></span>
        <span class="au-main"><b>${esc(u.n||"?")}${u.me?" <em>sen</em>":""}${u.gz?" "+GZ_YAZI:""}${u.prem?` <em class="pr">Premium</em>`:""}${u.dg?` <span class="dg" title="Doğrulanmış">✓</span>`:""}${R.bans&&R.bans.has(u.uid)?`<span class="adm-ban">Banlı${banKalan(u.uid)?" · "+banKalan(u.uid):""}</span>`:""}${bdVar(u.uid)===null?"":bdVar(u.uid)?` <span class="au-bd on" title="Bildirim ${esc(bdYazi(u.uid))}">🔔</span>`:` <span class="au-bd" title="Bildirim kapalı">🔕</span>`}</b><small>${z.g} ${z.n} · ${esc(u.g||"—")} · <span style="white-space:nowrap">${esc(u.age||"—")}</span></small></span>
        <span class="au-side"><span class="${on?"au-on":""}">${on?"Şu an sitede":relTime(u.seen)}</span><small>${itYaz(u.uid)} itiraf${u.anon?` <span title="Anonim itiraf sayısı">(${u.anon} anonim)</span>`:""}</small>${msjSatir(u.uid,srt)}</span></button>${phBtn(u.uid,u.n)}</div>
        ${op?`<div class="au-det">${uyeDenetHTML(u.uid,u.me)}
          <dl class="${ADM.gzAc===u.uid||u.me?"":"ym-gizli"}"><div><dt>Kayıt</dt><dd>${fmtDate(u.created)}</dd></div><div><dt>Son görülme</dt><dd>${on?"Şu an sitede":fmtDate(u.seen)}</dd></div>
          ${pv===undefined?`<div><dt>Gizli bilgiler</dt><dd class="muted">Yükleniyor…</dd></div>`:pv===null?`<div><dt>Gizli bilgiler</dt><dd class="muted">Görülemedi</dd></div>`:
          `<div><dt>Ad soyad</dt><dd>${esc((pv.ad||"")+" "+(pv.soyad||""))||"—"}</dd></div><div><dt>E-posta</dt><dd>${esc(pv.email||"—")}</dd></div><div><dt>Doğum tarihi</dt><dd>${pv.b?`${pv.b.d} ${AYLAR[pv.b.m-1]} ${pv.b.y}`:"—"}</dd></div><div><dt>Yaşadığı şehir</dt><dd>${esc(sehirYazi(pv))}</dd></div><div><dt>Giriş</dt><dd>${{google:"Google",email:"E-posta bağlantısı",apple:"Apple"}[pv.provider]||esc(pv.provider||"—")}</dd></div>`}
          <div><dt>Telefon bildirimi</dt><dd>${esc(bdYazi(u.uid))}</dd></div>
          <div><dt>Nereden giriyor</dt><dd>${esc(cihazYazi(u.uid))}</dd></div>
          <div><dt>Hakkındaki şikâyet</dt><dd>${(()=>{const l=(R.reports||[]).filter(r=>(r.target||"")===u.uid);const b=l.filter(r=>!skKapali(r)).length;return l.length?`${l.length}${b?` (${b} açık)`:""}`:"Yok"})()}</dd></div>
          <div><dt>Kullanıcı kimliği</dt><dd class="au-id">${u.uid}</dd></div></dl>
          ${u.me?"":`<p class="ym-kilit">${ADM.gzAc===u.uid?"🔓 Gizli bilgiler açık":"🔒 Gizli bilgiler bulanık"} · <button class="ym-lnk" data-ymgz="${u.uid}">${ADM.gzAc===u.uid?"Gizle":"Göster"}</button></p>`}
          ${u.me||(R.owners||[]).includes(u.uid)?(u.me?`<div class="ym-akt">${rozB}</div>`:`<div class="ym-akt"><button data-admdm="${u.uid}">${admSvg('<path d="M21 12a8 8 0 0 1-11.6 7.1L4 20.5l1.4-4.6A8 8 0 1 1 21 12z"/>')}Mesaj</button><button data-audu="${u.uid}">${admSvg('<path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/>')}Bildirim</button>${rozB}</div>`):ADM.confirm===u.uid?`<div class="au-del"><p>Silmek için takma adı yaz: <b>${esc(u.n)}</b></p><div class="adm-add"><input class="city-search" id="auDelIn" autocomplete="off" maxlength="20"><button class="btn au-danger-fill" id="auDelGo" disabled>Kalıcı sil</button></div><button class="dice" id="auDelX" style="margin-top:8px">Vazgeç</button></div>`
            :`<div class="ym-akt"><button data-admdm="${u.uid}">${admSvg('<path d="M21 12a8 8 0 0 1-11.6 7.1L4 20.5l1.4-4.6A8 8 0 1 1 21 12z"/>')}Mesaj</button><button data-audu="${u.uid}">${admSvg('<path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/>')}Bildirim</button>${rozB}<button data-aususfm="${u.uid}">${admSvg('<path d="M11 5L6 9H2v6h4l5 4z"/><path d="M22 9l-6 6"/><path d="M16 9l6 6"/>')}FM sohbette sustur</button><button data-aureal="${u.uid}">${admSvg('<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 15l5-5 4 4 3-3 6 6"/>')}Perde fotoğrafı sil</button>${R.bans&&R.bans.has(u.uid)?`<button data-auunban="${u.uid}">${admSvg('<path d="M20 6L9 17l-5-5"/>')}Banı kaldır</button>`:""}</div>
            ${((R.mods||[]).includes(u.uid)||(R.moderators||[]).includes(u.uid))?`<p class="hint" style="margin:10px 2px 0">${(R.mods||[]).includes(u.uid)?"Yönetici":"Moderatör"}: ekip üyesi banlanamaz.</p>`:`<div class="ym-tehlike"><b>Tehlikeli bölge</b><div>${R.bans&&R.bans.has(u.uid)?"":`<button data-auban="${u.uid}">${admSvg('<circle cx="12" cy="12" r="9"/><path d="M5.7 5.7l12.6 12.6"/>')}Banla</button>`}${R.owner===true?`<button data-audel="${u.uid}">${admSvg('<path d="M3 6h18"/><path d="M8 6V4h8v2"/><path d="M6 6l1 14h10l1-14"/>')}Hesabı sil</button>`:""}</div></div>`}`}
        </div>`:""}</div>`};
    body=gom&&gom.uye?`<div class="au-list">${list.map(row).join("")||`<p class="muted" style="padding:18px 4px">Bu üye bulunamadı.</p>`}</div>`:`<div class="ym-kpi ym-uye4"><div class="ym-k"><small>Toplam üye</small><b>${R.usersEk?uyeS.length:"…"}</b></div><div class="ym-k"><small>Şu an sitede</small><b class="ym-yes">${online.length}</b></div><div class="ym-k"><small>Bugün giren</small><b>${activeToday.length}</b></div><div class="ym-k"><small>Bugün yeni</small><b>${newToday.length}</b></div></div>
      ${(()=>{const say=l=>{const e=l.filter(u=>u.g==="Erkek").length,k=l.filter(u=>u.g==="Kadın").length;return{e,k,d:l.length-e-k}};
        const yz=(x,t)=>t?Math.round(x*100/t):0;
        const sat=(ad,l)=>{const c=say(l),t=c.e+c.k;return `<div class="ym-cs-r"><span class="ym-cs-ad">${ad}</span><span class="ym-cs-bar" aria-hidden="true"><i class="e" style="width:${t?c.e*100/t:0}%"></i><i class="k" style="width:${t?c.k*100/t:0}%"></i></span><span class="ym-cs-n"><span class="e">${c.e}</span> erkek · <span class="k">${c.k}</span> kadın${t?` <em>%${yz(c.e,t)} / %${yz(c.k,t)}</em>`:""}${c.d?` <em>· ${c.d} belirsiz</em>`:""}</span></div>`};
        return `<div class="ym-k ym-cs"><small>Cinsiyet dağılımı</small>${sat("Toplam",uyeS)}${sat("Son 7 gün",newWeek)}${sat("Bugün yeni",newToday)}</div>`})()}
      <div class="ym-uara"><span class="ym-ara"><input class="city-search" id="auQ" placeholder="Takma adla ara" value="${esc(ADM.q)}" autocomplete="off"><button type="button" id="auQx" aria-label="Aramayı temizle" ${ADM.q?"":"hidden"}>${IC.close}</button></span><select id="auSrt" aria-label="Sırala">${[["seen","Son görülen"],["yeni","Yeni kayıt"],["itiraf","En çok itiraf"],["mesaj","Mesaj sayısı"],["kisi","Kişi sayısı"]].map(([k,n])=>`<option value="${k}" ${(ADM.sira||"seen")===k?"selected":""}>${n}</option>`).join("")}</select></div>
      <div class="au-chips">${[["hepsi","Hepsi",all.length],["online","Şu an sitede",online.length],["bugun","Bugün giren",activeToday.length],["yeni","Son 7 gün kayıt",newWeek.length],["erkek","Erkek",all.filter(u=>u.g==="Erkek").length],["kadin","Kadın",all.filter(u=>u.g==="Kadın").length],["prem","Premium",all.filter(u=>u.prem).length],["bdacik","🔔 Bildirim açık",bdN(bdAcik)],["bdkapali","🔕 Bildirim kapalı",bdN(bdKapali)],["dg","✓ Doğrulanmış",all.filter(u=>u.dg).length],["dgist","Rozet isteyen",all.filter(u=>(R.ekipList||[]).some(x=>x.id===u.uid&&/rozet/i.test(x.last||""))).length]].map(([k,n,c])=>`<button class="c" data-auf="${k}" aria-pressed="${ADM.f===k}">${n} <span>${c}</span></button>`).join("")}</div>
      <div class="au-list">${list.length?list.map(row).join(""):`<p class="muted" style="font-size:14px;padding:18px 4px">${/^bd/.test(ADM.f)&&!R.bdDurum?(R.bdHata?"Bildirim bilgisi şu an alınamadı. Kendiliğinden yeniden deneniyor.":"Bildirim bilgisi yükleniyor…"):"Bu filtrede kullanıcı yok."}</p>`}</div>`;
  } else if(ADM.tab==="sikayet"||ADM.tab==="anlat"){
    // liste; satıra dokununca karar penceresi açılır (karar.js). Kapananlar tek ekranda: ADM.tab "kapanan"
    const an=ADM.tab==="anlat",acik=openReps.filter(r=>skAnlat(r)===an),tf=ADM.skf||"hepsi",cozulen=reps.filter(r=>skKapali(r)&&skAnlat(r)===an&&tms0(r.doneAt)),hafta=cozulen.filter(r=>Date.now()-tms0(r.doneAt)<7*864e5).length;
    const sure=cozulen.filter(r=>Date.now()-tms0(r.doneAt)<30*864e5&&r.ts).map(r=>tms0(r.doneAt)-tms0(r.ts)).filter(x=>x>0);
    const ort=sure.length?sure.reduce((a,x)=>a+x,0)/sure.length:0,ortY=!ort?"—":ort<36e5?Math.max(1,Math.round(ort/6e4))+" dk":ort<864e5?Math.round(ort/36e5)+" sa":Math.round(ort/864e5)+" gün";
    const sz=[["hepsi","Hepsi",()=>true],["acil","Acil",r=>skAcil(r)&&!an],["ben","Bana gelen",r=>r.kimde===R.uid],["cvp","Cevap geldi",r=>!!r.yeniCevap],["dikkat","Dikkat edilecek üye",skDikkat],...Object.entries(SK_TUR).filter(([k])=>k!=="b"&&!an).map(([k,n])=>[k,n,r=>skTur(r)===k&&!skDikkat(r)])],sf=(sz.find(x=>x[0]===tf)||sz[0]);
    const goster=acik.filter(sf[2]).sort((a,b)=>(an?0:skAcil(b)-skAcil(a))||tms0(a.ts)-tms0(b.ts));
    setTimeout(()=>document.querySelectorAll("[data-ymskf]").forEach(b=>b.onclick=()=>{ADM.skf=b.dataset.ymskf;openAdminRemote()}),0);
    body=`${an?`<p class="hint ym-ac">Kadın üyelerin “Bize anlat” ekranından yazdıkları. 24 saat içinde dönme sözümüz var, en eski en üstte.</p>`:""}<div class="ym-kpi ym-3"><div class="ym-k"><small>Açık</small><b class="${acik.length?"ym-krm":""}">${acik.length}</b></div><div class="ym-k"><small>Bu hafta kapanan</small><b>${hafta}</b></div><div class="ym-k"><small>Ortalama süre</small><b>${ortY}</b></div></div>
      ${acik.length?`<div class="au-chips ym-chips">${sz.map(([k,n,f])=>[k,n,acik.filter(f).length]).filter(x=>x[2]).map(([k,n,c])=>`<button class="c" data-ymskf="${k}" aria-pressed="${sf[0]===k}">${n} <span>${c}</span></button>`).join("")}</div>`:""}
      ${goster.length?goster.map(skSatir).join(""):`<p class="muted" style="font-size:14px;padding:18px 4px">${an?"Bekleyen yazı yok.":"Açık şikâyet yok."}</p>`}
      <button type="button" class="adm-geri" data-krkg="${an?"a":"s"}">Kapananlar ›</button>`;
  } else if(ADM.tab==="kapanan"){
    body=krKapananHTML();setTimeout(krKapananBagla,0);
  } else if(ADM.tab==="destek"){
    body=canliDestekHTML();
  } else if(ADM.tab==="mod"){
    const nm=id=>{if(id===R.uid&&state.me)return state.me.n;const u=(R.usersRaw||[]).find(x=>x.id===id);return u?u.n:(U[id]&&U[id].n)||id.slice(0,8)+"…"};
    const satir=(id,rol)=>`<div class="adm-rep" style="display:flex;align-items:center;gap:10px"><b style="flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis">${esc(nm(id))}</b>${id===R.uid?`<small class="muted">sen</small>`:rol==="y"&&!sahip?"":`<button class="btn line" data-yetkix="${rol}:${id}" style="height:36px;font-size:13.5px">Çıkar</button>`}</div>`;
    const yon=R.mods||[],mdr=(R.moderators||[]).filter(x=>!yon.includes(x));
    body=`<h3 class="ym-h" style="margin-top:0">Yöneticiler</h3>
    <p class="hint" style="margin:0 0 10px">Seninle birebir aynı yetkide: üyelerin gizli bilgileri, ban, hesap silme, bildirim ve mail gönderme, istatistikler, site ayarları, moderatör ekleyip çıkarma. Yönetici eklemeyi ve çıkarmayı sadece site sahibi yapar. Site sahibini kimse banlayamaz ya da silemez.</p>
    ${yon.length?yon.map(id=>satir(id,"y")).join(""):`<p class="muted" style="font-size:14px;padding:8px 4px">Henüz yönetici yok.</p>`}
    <h3 class="ym-h">Moderatörler</h3>
    <p class="hint" style="margin:0 0 10px">Yayındaki moderatör gibi: şikâyetlere bakar, itiraf, yorum ve bildirilen mesajları kaldırır, kural ihlali yapanı banlar, itirafı öne çıkarır, Kulis Ekibi yazışmalarına “Moderatör” olarak cevap verir. Gizli bilgileri (gerçek ad, e-posta, perde arkası fotoğraf), istatistikleri ve ayarları <b>göremez</b>; bildirim/mail gönderemez, hesap silemez.</p>
    ${mdr.length?mdr.map(id=>satir(id,"m")).join(""):`<p class="muted" style="font-size:14px;padding:8px 4px">Henüz moderatör yok.</p>`}
    <h3 class="ym-h">Yetki ver</h3>
    <div class="adm-add"><input class="city-search" id="modN" placeholder="Takma ad" maxlength="20" autocomplete="off"></div>
    <div class="adm-add" style="margin-top:8px"><button class="btn" id="modAdd" data-rol="m" style="flex:1">Moderatör yap</button>${sahip?`<button class="btn line" id="yonAdd" data-rol="y" style="flex:1">Yönetici yap</button>`:""}</div>
    <p class="hint" style="margin:8px 0 0">Paneli açmak için logoya 5 kez dokunurlar.${sahip?" Birini yönetici yaparsan moderatör listesinden kendiliğinden çıkar.":""}</p>`;
  } else if(ADM.tab==="ana"){
    body=anaHTML({all:uyeS,online,activeToday,newToday,openReps,errs,rozetIst});
  } else if(ADM.tab==="gelen"){
    body=gelenHTML({openReps,rozetIst});
  } else if(ADM.tab==="daha"){
    body=dahaHTML(sahip);
  } else if(ADM.tab==="duyuru"){
    body=duyuruHTML();
  } else if(ADM.tab==="harcama"){
    body=harcamaHTML();
  } else if(ADM.tab==="servis"){
    body=servisHTML();
  } else if(ADM.tab==="istek"){
    body=istekHTML();
  } else if(ADM.tab==="gunluk"){
    body=gunlukHTML();
  } else if(ADM.tab==="fm"){
    body=fmAdmHTML();
  } else if(ADM.tab==="hikaye"){
    body=hikayeAdmHTML();
  } else if(ADM.tab==="kural"){
    body=kuralAdmHTML();
  } else if(ADM.tab==="gorev"){
    body=gorevAdmHTML();
  } else if(ADM.tab==="silinen"){
    body=silinenHTML();
  } else if(ADM.tab==="astro"){
    body=astroAdmHTML();
  } else if(ADM.tab==="dogru"){
    body=dogrulamaHTML();
  } else if(ADM.tab==="rekorlar"){
    body=rekorHTML(uyeS,online.length);
  } else if(ADM.tab==="premium"){
    body=phKlasik();
  } else if(ADM.tab==="paylasim"){
    body=ptKlasik();
  } else if(ADM.tab==="geridonen"){
    body=geriDonenHTML();
  } else if(ADM.tab==="itirafkat"){
    body=itKatHTML();
  } else if(ADM.tab.startsWith("rk_")||ADM.tab.startsWith("ist_")){
    body=istHTML(all,errs);
  } else if(ADM.tab==="hata"){
    body=errs.length?`<div style="display:flex;justify-content:flex-end;margin-bottom:8px"><button class="dice" id="errClr">Hepsini temizle</button></div>${errs.map(e=>{const u=(R.usersRaw||[]).find(x=>x.id===e.uid);return `<div class="adm-rep"><div class="adm-rh"><span class="adm-k">${esc(e.where||"site")}</span><b>${esc(u?u.n:"?")}</b><small>${relTime(e.ts)}</small></div><p style="font-family:inherit;font-size:13.5px;overflow-wrap:anywhere">${esc(e.msg)}</p><small class="adm-st" style="overflow-wrap:anywhere">${esc(e.ua||"")}</small></div>`}).join("")}`
      :`<p class="muted" style="font-size:14px;padding:18px 4px">Hata kaydı yok. Kullanıcıların tarayıcısında bir şey bozulursa burada görünür.</p>`;
  } else if(ADM.tab==="oto"){
    body=otoHTML();
  } else if(ADM.tab==="gecmis"){
    body=gecmisHTML();
  } else if(ADM.tab==="ayar"||ADM.tab==="eposta"||ADM.tab==="bot"){
    body=ayarHTML(ADM.tab);
  } else if(ADM.tab==="abildirim"){
    body=abHTML();
  } else if(ADM.tab==="durum"){
    body=durumHTML(errs);
  } else if(ADM.tab==="hiz"){
    body=hizHTML();
  } else {
    const banned=bannedList(),onServer=!!(R.mod&&Array.isArray(R.mod.words));
    body=`<p class="hint" style="margin:0 0 10px">Bu kelimeler itiraf, yorum, mesaj, takma ad ve profil yazısında engellenir. Kelimenin başı eşleşir. ${onServer?"Liste sunucuda: eklediğin kelime anında herkese uygulanır.":"Liste henüz sunucuda değil."}</p>
    ${onServer?"":`<button class="btn wide" id="modSeed" style="margin-bottom:12px">Listeyi sunucuya yükle ve herkese uygula</button>`}
    ${(()=>{if(!R.ist&&!R.istYuk){R.istYuk=true;KDB.istatistik(400).then(l=>{R.etkDurum=(l||[]).find(x=>x.gun==="etk_durum")||null;R.ist=(l||[]).filter(x=>/^\d{4}-\d\d-\d\d$/.test(x.gun));R.istYuk=false;if($("#adm.open")&&ADM.tab==="kelime")openAdminRemote()}).catch(()=>{R.istYuk=false;R.ist=[]})}
      const sinir=istGunKey(Date.now()-6*864e5),kw={};(R.ist||[]).filter(x=>x.gun>=sinir).forEach(x=>{if(x.kelime&&typeof x.kelime==="object")Object.entries(x.kelime).forEach(([k,v])=>{kw[lowTR(k)]=(kw[lowTR(k)]||0)+(+v||0)})});
      const say=w=>kw[lowTR(String(w).trim().replace(/[.\/~*\[\]`]/g,""))]||0,toplam=Object.values(kw).reduce((a,x)=>a+x,0);
      const sira=banned.map((w,i)=>[w,i,say(w)]).sort((a,b)=>b[2]-a[2]);
      return `<p class="ym-ara">Son 7 günde ${toplam} kez yakaladı${R.ist?"":" · yükleniyor…"}. Sayı, kelimenin yanında; en çok yakalayan başta. Kişi başı kelime başı günde bir kez sayılır.</p>
    <div class="adm-words ym-kel">${sira.map(([w,i,n])=>`<span>${esc(w)}${n?`<em>${n}</em>`:""}<button data-adm="sil:${i}" aria-label="${esc(w)} kelimesini kaldır">${IC.close}</button></span>`).join("")}</div>`})()}
    <div class="adm-add"><input class="city-search" id="admW" placeholder="Kelime ekle" maxlength="40"><button class="btn" id="admWAdd">Ekle</button></div>
    <button class="dice" id="admReset" style="margin-top:8px">Varsayılan listeye dön</button>`;
  }
  if(ADM.hzDuz)body=hzDuzHTML();
  else if(ADM.dm){const uid=ADM.dm,th=(R.ekipList||[]).find(x=>x.id===uid)||{},d=cdDurum(th);
    body=`<div class="adm-dm cd-dm hzc-uc${d==="kapali"?" kapali":""}">${hzGenis()?`<nav class="hzc-sol" id="hzSol" aria-label="Talepler"></nav>`:""}<div class="hzc-orta"><div class="cd-dm-ust"><button class="cd-geri" id="admDmBack" aria-label="Listeye dön">‹</button>${cdAv(uid,40)}<span class="cd-dm-ad"><b>${esc(admName(uid))}</b><small class="${d==="bekl"?cdRenk(th):""}">${d==="bekl"?`${esc(cdBekle(th))}'dır cevap bekliyor`:d==="kapali"?"Yazışma kapandı":"Cevap verildi, üyeden haber bekleniyor"}</small><small class="hzc-ad" id="hzAd"></small></span>${d==="kapali"?"":`<button class="cd-cozuldu hzc-coz" id="cdKapat">✓ Kapat</button>`}</div>
      ${krDmHTML(uid,th)}
      <div class="hzc-ekk"><div class="ek-box" id="admEkBox" data-uid="${esc(uid)}" tabindex="0" role="log" aria-label="Yazışma">${ekipMsgsHTML(ADM.dmMsgs||[],true,uid)}</div><button type="button" class="hzc-yeni" id="ekYeni" hidden>Yeni mesaj ↓</button></div>
      ${d==="kapali"?`<div class="cd-kapali"><b>Bu yazışma kapandı.</b><small>Üye yeniden yazarsa kendiliğinden açılır.</small><button class="btn line" id="cdYenidenAc">Talebi yeniden aç</button></div>`:`<div class="cd-yaz">
      ${hzYazHTML()}
      <p class="cd-not">Üye sadece destek adını görür, takma adını görmez.</p></div>`}</div>${hzGenis()&&d!=="kapali"?`<aside class="hzc-yan" id="hzYan" aria-label="Hazır cevaplar">${hzYanHTML()}</aside>`:""}</div>`}
  const hzOdak=hzOdakAl(),hzGoruk=hzYaziyor()&&hzTasan()<=1;
  const admY=el._admSekme===ADM.tab&&el.classList.contains("open")?el.scrollTop:0;el._admSekme=ADM.tab;if(el._en!==innerWidth){el._en=innerWidth;el._boy=0}el._boy=Math.max(el._boy||0,el.clientHeight);// data-tab DEĞİL: o ad alt menü sekmeleri için ayrılmış
  const ekran=gom?`<div class="adm-in"><div class="ym-gomb"><button type="button" id="ypGeri">${IC.back||"‹"}<span>${gom.v2&&!ypV2Alt()&&!(ADM.hzDuz&&ADM.hzF)?"Ana sayfa":"Geri"}</span></button><b>${esc(ypBaslik())}</b>${ADM.dm&&!ADM.hzDuz?`<button type="button" class="ym-gomu" id="ypUye">Üye bilgisi</button>`:"<i></i>"}</div>${ypV2Bas()}${body}</div>`:`<div class="adm-in"><div class="adm-top"><h2 class="ym-bas">Yönetim<i>.</i><small>Klasik Panel</small></h2><div class="adm-tus">${R.admin&&typeof yeniPanelAc==="function"?`<button class="ym-yeni" id="admYeniBtn" title="${YP_AD_PANO} açılır">${YP_AD_PANO}<i>Geç</i></button>`:""}<button class="icon-btn ${aktifG.k==="sistem"?"ym-akt":""}" id="admSistem" aria-label="Sistem: durum, ayarlar, güvenlik, geliştirme" title="Sistem">${ADM_IC.sistem}</button><button class="icon-btn" id="admYenile" aria-label="Yenile" title="Yenile"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 11a8 8 0 1 0-2.3 5.7"/><path d="M20 4v7h-7"/></svg></button><button class="icon-btn" id="admX" aria-label="Kapat">${IC.close}</button></div></div>
    ${admUstHTML(aktifG,sayi,sahip)}${body}
    <nav class="adm-alt" aria-label="Panel bölümleri">${gruplar.filter(g=>g.k!=="sistem").map(g=>{const c=g.k==="gelen"?(sayi.gelen||0):0;return `<button data-admg="${g.k}" aria-current="${g===aktifG?"page":"false"}">${ADM_IC[g.k]||""}<b>${g.n}</b>${c?`<span>${c>99?"99+":c}</span>`:""}</button>`}).join("")}</nav></div>`;
  if(!admAraKoru(el,ekran))el.innerHTML=ekran;
  if(ADM.tab==="uye"&&!gom&&admY)el.firstElementChild.style.minHeight=admY+el._boy+"px";// arama listeyi kısaltınca sayfa yukarı kaymasın
  el.classList.add("open");el.classList.toggle("as-odak",ADM.tab==="astro"&&!!ADM.asId&&!ADM.dm&&innerWidth<1000);el.classList.toggle("as-genis",ADM.tab==="astro"&&!ADM.dm&&innerWidth>=1000);document.body.style.overflow="hidden";if(admY)el.scrollTop=admY;
  el.classList.toggle("ym-gom",!!gom);el.classList.toggle("ypv",!!gom&&ypV2());if(gom&&ypV2())ypV2Sade(el);el.classList.toggle("hzc-genis",hzGenis()&&(!!ADM.dm||!!ADM.hzDuz));
  if(gom){$("#ypGeri").onclick=()=>ADM.hzDuz?hzDuzGeri():ypGomKapat();const uy=$("#ypUye");if(uy)uy.onclick=()=>{const id=ADM.dm;ypGomKapat();ypGomAc("uye",{uye:id})}}
  else $("#admX").onclick=closeAdmin;
  {const yb=$("#admYeniBtn");if(yb)yb.onclick=()=>gorunumSec()}
  {const sy=$("#admSistem");if(sy)sy.onclick=()=>{if(ADM.dm){ADM.dm=null;KDB.stopEkipMsgs()}ADM.tab=aktifG.k==="sistem"?"ana":(ADM.son.sistem||"durum");ADM.open=null;openAdminRemote();el.scrollTop=0}}
  {const y=$("#admYenile");if(y)y.onclick=()=>{y.classList.add("donuyor");try{sessionStorage.setItem("kulis_adm_ac",ADM.tab||"uye")}catch(e){}location.reload()}}
  const openDm=uid=>{ADM.dm=uid;ADM.dmMsgs=[];ADM.dmDraft="";ADM.dmFocus=true;ADM.krAc=ADM.etkAc=false;hzDmAcildi(uid);el.scrollTop=0;KDB.listenEkipMsgs(uid,l=>{if(ADM.dm!==uid)return;ADM.dmMsgs=l;const box=$("#admEkBox"),gor=hzYaziyor()&&hzTasan()<=1;if(box){const y=box.scrollTop;box.innerHTML=ekipMsgsHTML(l,true,uid);hzKutuGeldi(box,y,l);cdAdBagla()}hzCiz();if(gor)hzGor();
    const th=(R.ekipList||[]).find(x=>x.id===uid);if(th&&th.staffUnread)KDB.ekipRead(uid,true)});openAdminRemote()};
  ADM.dmAc=openDm;
  el.querySelectorAll("[data-admdm]").forEach(b=>b.onclick=()=>openDm(b.dataset.admdm));
  cdBagla();krBasla();krDmBagla(el);skBagla();
  el.querySelectorAll("[data-krkg]").forEach(b=>b.onclick=()=>{ADM.kpf=b.dataset.krkg;ADM.tab="kapanan";openAdminRemote();el.scrollTop=0});
  el.querySelectorAll("[data-ekt]").forEach(b=>b.onclick=()=>openDm(b.dataset.ekt));
  const dmB=$("#admDmBack");if(dmB)dmB.onclick=()=>{const yg=$("#ypGeri");if(yg){yg.click();return}ADM.dm=null;KDB.stopEkipMsgs();openAdminRemote()};
  hazirBagla();if(ADM.dm&&admY&&el.scrollTop!==admY)el.scrollTop=admY;/* kutu boyunu yeni aldı, sayfa eski yerine dönsün */hzOdakVer(hzOdak);
  const eb=$("#admEkBox");if(eb)hzKutuBagla(eb,hzOdak);if(hzGoruk)hzGor();
  const ei=$("#admEkIn"),eg=$("#admEkGo");if(ei){ei.oninput=()=>{ADM.dmDraft=ei.value;hzYazildi(ei)};
    ei.onkeydown=e=>{if(hzTus(e))return;if(e.key==="Enter"&&!e.shiftKey&&!e.isComposing){e.preventDefault();eg.click()}};
    if(ADM.dmFocus){ADM.dmFocus=false;if(hzGenis())ei.focus()/* telefonda klavye kendiliğinden açılıp yazışmayı kapatmasın */}
    eg.onclick=async()=>{const uid=ADM.dm;let v=ei.value.trim();if(!v||eg.disabled)return;eg.disabled=true;const a=await adHazir();v=hzMetin(v);if(!a||ADM.dm!==uid||hzGonderilmez(v)){const y=$("#admEkGo");if(y)y.disabled=false;return}KDB.ekipSend(uid,v,R.admin?"Yönetici":"Moderatör",a.ad?{ad:a.ad}:null).then(()=>{ADM.dmDraft="";const x=$("#admEkIn");if(x){x.value="";x.focus()}hzGitti();const y=$("#admEkGo");if(y)y.disabled=false}).catch(e=>{eg.disabled=false;toast("Gönderilemedi: "+(e.code||e.message))})}}
  el.querySelectorAll("[data-admgit]").forEach(b=>b.onclick=()=>{if(ADM.dm){ADM.dm=null;KDB.stopEkipMsgs()}const t=b.dataset.admgit;if(t.startsWith("dm:")){openDm(t.slice(3));return}ADM.tab=t;ADM.open=null;ADM.confirm=null;openAdminRemote();el.scrollTop=0});
  el.querySelectorAll("[data-admg]").forEach(b=>b.onclick=()=>{if(ADM.dm){ADM.dm=null;KDB.stopEkipMsgs()}const g=gruplar.find(x=>x.k===b.dataset.admg);const son=ADM.son[g.k];ADM.tab=g.k==="ana"||g.k==="gelen"?g.alt[0][0]:g.alt.some(([k])=>k===son)?son:g.alt[0][0];ADM.open=null;ADM.confirm=null;openAdminRemote();el.scrollTop=0});
  el.querySelectorAll("[data-admt]").forEach(b=>b.onclick=()=>{if(ADM.dm){ADM.dm=null;KDB.stopEkipMsgs()}ADM.tab=b.dataset.admt;ADM.open=null;ADM.confirm=null;openAdminRemote();el.scrollTop=0});
  const q=$("#auQ"),qx=$("#auQx");if(q){q.oninput=()=>{ADM.q=q.value;openAdminRemote()};qx.hidden=!q.value;
    qx.onmousedown=qx.onpointerdown=e=>e.preventDefault();// basınca kutu odağını, telefon da klavyesini kaybetmesin
    qx.onclick=()=>{q.focus({preventScroll:true});q.value="";q.oninput()}}
  el.querySelectorAll("[data-auf]").forEach(b=>b.onclick=()=>{ADM.f=b.dataset.auf;openAdminRemote()});
  {const so=$("#auSrt");if(so)so.onchange=()=>{ADM.sira=so.value;openAdminRemote()}}
  el.querySelectorAll("[data-audu]").forEach(b=>b.onclick=()=>{ADM.tab="duyuru";ADM.kime="kisi";ADM.duyUid=b.dataset.audu;openAdminRemote();setTimeout(()=>{const t=$("#duyMetin");if(t)t.focus()},50)});
  uyeSehirBagla(el);
  el.querySelectorAll("[data-ikuye]").forEach(b=>b.onclick=()=>{const id=b.dataset.ikuye,u=(R.usersRaw||[]).find(x=>x.id===id);ADM.tab="uye";ADM.f="hepsi";ADM.q=u&&u.n||"";ADM.open=null;openAdminRemote();const s=[...el.querySelectorAll("[data-au]")].find(x=>x.dataset.au===id);if(s)s.click();el.scrollTop=0});
  el.querySelectorAll("[data-au]").forEach(b=>b.onclick=()=>{const id=b.dataset.au;ADM.confirm=null;ADM.open=ADM.open===id?null:id;
    if(ADM.open&&!(id in ADM.priv))KDB.adminPrivate(id).then(p=>{ADM.priv[id]=p;if(ADM.open===id)openAdminRemote()}).catch(()=>{ADM.priv[id]=null;if(ADM.open===id)openAdminRemote()});
    openAdminRemote()});
  el.querySelectorAll("[data-ymgz]").forEach(b=>b.onclick=e=>{e.stopPropagation();ADM.gzAc=ADM.gzAc===b.dataset.ymgz?null:b.dataset.ymgz;openAdminRemote()});
  el.querySelectorAll("[data-udf]").forEach(b=>b.onclick=()=>uyeFotoAc(b.dataset.udf));
  el.querySelectorAll("[data-udp]").forEach(b=>b.onclick=()=>uyeProfilAc(b.dataset.udp));
  el.querySelectorAll("[data-auban]").forEach(b=>b.onclick=()=>admBanPencere(b.dataset.auban));
  el.querySelectorAll("[data-aususfm]").forEach(b=>b.onclick=async()=>{const id=b.dataset.aususfm,u=(R.usersRaw||[]).find(x=>x.id===id);
    const dk=await admSec(`${u?u.n:"Bu kişi"} Kulis FM sohbetinde susturulsun mu?`,"Süre dolunca kendiliğinden açılır.",[["10","10 dakika"],["1440","24 saat"],["525600","Kalıcı"],["0","Susturmayı kaldır"]],"Uygula");
    if(dk==null)return;b.disabled=true;try{await KDB.fmSustur(id,+dk);toast(+dk?`${u?u.n:"Kişi"} sohbette susturuldu`:"Susturma kaldırıldı")}catch(e){toast("Olmadı: "+(e.details||e.code||e.message))}b.disabled=false});
  el.querySelectorAll("[data-audg]").forEach(b=>b.onclick=()=>{const id=b.dataset.audg,x=(R.usersRaw||[]).find(z=>z.id===id),on=!(x&&x.dg);b.disabled=true;
    KDB.setVerified(id,on).then(()=>{if(x)x.dg=on;if(U[id])U[id].dg=on;toast(on?"Doğrulanmış rozeti verildi":"Rozet kaldırıldı");openAdminRemote()}).catch(e=>{b.disabled=false;toast("Olmadı: "+(e.code||e.message))})});
  el.querySelectorAll("[data-auunban]").forEach(b=>b.onclick=async()=>{const u=(R.usersRaw||[]).find(x=>x.id===b.dataset.auunban);if(!(await admOnay(`${u?u.n:"Bu kişinin"} banı kaldırılsın mı?`,"Hesabı yeniden açılır, giriş yapabilir.","Banı kaldır")))return;b.disabled=true;KDB.unban(b.dataset.auunban).then(()=>toast("Ban kaldırıldı")).catch(e=>{b.disabled=false;toast("Olmadı: "+(e.message||e.code))})});
  el.querySelectorAll("[data-aureal]").forEach(b=>b.onclick=()=>kaldirSor({tur:"foto"}).then(s=>{if(!s)return;b.disabled=true;return KDB.icerikKaldir({tur:"foto",uid:b.dataset.aureal},s).then(r=>ukUnut(b.dataset.aureal)||toast(r&&r.yok?"Silinecek fotoğraf yok":"Gerçek fotoğrafı silindi, üyeye haber gitti"))}).catch(e=>{b.disabled=false;toast("Silinemedi: "+(e.message||e.code))}));
  el.querySelectorAll("[data-audel]").forEach(b=>b.onclick=()=>{ADM.confirm=b.dataset.audel;openAdminRemote();setTimeout(()=>{const i=$("#auDelIn");i&&i.focus()},30)});
  const dx=$("#auDelX");if(dx)dx.onclick=()=>{ADM.confirm=null;openAdminRemote()};
  const di=$("#auDelIn"),dg=$("#auDelGo");
  if(di){const u=all.find(x=>x.uid===ADM.confirm);di.oninput=()=>{dg.disabled=lowTR(di.value.trim())!==lowTR(u.n||"")};
    dg.onclick=async()=>{dg.disabled=true;dg.textContent="Siliniyor…";try{await KDB.adminDeleteUser(u.uid,u.n);R.usersRaw=(R.usersRaw||[]).filter(x=>x.id!==u.uid);delete U[u.uid];ADM.open=null;ADM.confirm=null;toast(`${u.n} silindi`);openAdminRemote()}
      catch(e){dg.disabled=false;dg.textContent="Kalıcı sil";toast("Silinemedi: "+(e.code||e.message))}}}
  el.querySelectorAll("[data-adm]").forEach(b=>b.onclick=()=>{const[a,id]=b.dataset.adm.split(":");
    if(a==="sil"){const l=[...bannedList()];l.splice(+id,1);saveBanned(l).then(openAdminRemote);return}});
  const w=$("#admW");if(w){const add=()=>{const v=w.value.trim();if(!v)return;const l=[...bannedList()];if(!l.map(lowTR).includes(lowTR(v)))l.push(v);saveBanned(l).then(openAdminRemote)};$("#admWAdd").onclick=add;w.onkeydown=e=>{if(e.key==="Enter")add()};$("#admReset").onclick=()=>saveBanned([...DEFAULT_BANNED]).then(openAdminRemote)}
  const ms=$("#modSeed");if(ms)ms.onclick=()=>saveBanned([...new Set([...DEFAULT_BANNED,...(()=>{try{return JSON.parse(localStorage.getItem("arcana_banned")||"[]")}catch(e){return []}})()])]);
  const yetkiVer=rol=>{const n=lowTR(($("#modN")||{}).value?.trim()||"");if(!n)return;const u=(R.usersRaw||[]).find(x=>lowTR(x.n||"")===n);if(!u){toast("Bu takma adla kullanıcı yok");return}
    if((R.owners||[]).includes(u.id)){toast("Site sahibinin yetkisi zaten tam");return}
    const yon=(R.mods||[]).filter(x=>x!==u.id),mdr=(R.moderators||[]).filter(x=>x!==u.id);
    // yönetici listesine sadece site sahibi dokunur (29 Aralık 2026): liste değişmiyorsa hiç yazılmaz
    if(R.owner!==true&&(rol==="y"||yon.length!==(R.mods||[]).length)){toast("Yönetici eklemeyi ve çıkarmayı sadece site sahibi yapar");return}
    if(rol==="y")yon.push(u.id);else mdr.push(u.id);
    const yonDegisti=yon.length!==(R.mods||[]).length||yon.some(x=>!(R.mods||[]).includes(x));
    Promise.all([yonDegisti?KDB.setMods(yon):null,KDB.setModerators(mdr)]).then(()=>toast(`${u.n} artık ${rol==="y"?"yönetici":"moderatör"}`)).catch(e=>toast("Olmadı: "+(e.code||e.message)))};
  const ma=$("#modAdd");if(ma)ma.onclick=()=>yetkiVer("m");
  const ya=$("#yonAdd");if(ya)ya.onclick=()=>yetkiVer("y");
  el.querySelectorAll("[data-yetkix]").forEach(b=>b.onclick=()=>{const [rol,id]=b.dataset.yetkix.split(":");
    const job=rol==="y"?KDB.setMods((R.mods||[]).filter(x=>x!==id)):KDB.setModerators((R.moderators||[]).filter(x=>x!==id));
    b.disabled=true;job.then(()=>toast(rol==="y"?"Yöneticilikten çıkarıldı":"Moderatörlükten çıkarıldı")).catch(e=>{b.disabled=false;toast("Olmadı: "+(e.code||e.message))})});
  const ec=$("#errClr");if(ec)ec.onclick=async()=>{ec.disabled=true;for(const e of errs)await KDB.deleteError(e.id).catch(()=>{});toast("Hata kayıtları temizlendi")};
}
// Üyelerin kendi seçtiği şehir (31 Aralık 2026): 5 dakika saklanır, tarih seçiminden etkilenmez
// Şehre dokununca altında o şehri seçen üyeler açılır, üyeye dokununca kartına gidilir (data-ikuye)
const USH={d:undefined,at:0,y:false,ac:"",n:60};
function uyeSehirKim(il){
  const g=new Map(((USH.d.kim||{})[il])||[]),ms=u=>{const v=u.lastSeen;return v&&v.toMillis?v.toMillis():+v||0},l=(R.usersRaw||[]).filter(u=>g.has(u.id)).sort((a,b)=>ms(b)-ms(a)),y=g.size-l.length;
  return `<div class="ush-l">${l.slice(0,USH.n).map(u=>`<button type="button" class="ym-sat" data-ikuye="${esc(u.id)}"><span class="ym-st"><b>${esc(u.n||"?")}</b><small>${esc(u.g||"Cinsiyet yok")} · ${g.get(u.id)?"Profilinde gözüküyor":"Üyelere gizli"}</small></span><span class="ym-ok" aria-hidden="true">›</span></button>`).join("")}${l.length>USH.n?`<button type="button" class="btn line wide" data-ushn style="margin:8px 0">Daha fazla göster (${l.length-USH.n})</button>`:""}${y>0?`<p class="hint ym-not">${R.usersEk?`${y} üye listede yok, hesabını dondurmuş ya da silmiş olabilir.`:"Üyeler yükleniyor…"}</p>`:""}</div>`}
function uyeSehirBagla(el){
  el.querySelectorAll("[data-ush]").forEach(b=>b.onclick=()=>{USH.ac=USH.ac===b.dataset.ush?"":b.dataset.ush;USH.n=60;openAdminRemote()});
  const n=el.querySelector("[data-ushn]");if(n)n.onclick=()=>{USH.n+=60;openAdminRemote()}}
function uyeSehirHTML(){
  if(!USH.y&&KDB.sehirListe&&Date.now()-USH.at>3e5){USH.y=true;USH.at=Date.now();Promise.resolve().then(()=>KDB.sehirListe()).then(d=>{USH.d=d&&d.l?d:null}).catch(()=>{if(!USH.d)USH.d=null}).then(()=>{USH.y=false;if($("#adm.open")&&/^(rk_reklam|ist_sehir)$/.test(ADM.tab))openAdminRemote()})}
  const d=USH.d,bas='<h3 class="ym-h">Üyelerin seçtiği şehir</h3>',not=t=>`<p class="hint ym-not">${t}</p>`;
  if(!d)return bas+not(d===null?"Bu bilgi şu an okunamadı.":"Yükleniyor…");if(!d.toplam)return bas+not("Daha şehrini seçen üye yok.");
  return bas+`<div class="ym-kart">${d.l.map(([k,v])=>`<button type="button" class="ym-sat" data-ush="${esc(k)}" aria-expanded="${USH.ac===k}"><span class="ym-st"><b>${esc(k)}</b></span><span class="ym-sn"><b>${v}</b><small>${Math.round(v*100/d.toplam)}%</small></span><span class="ym-ok" aria-hidden="true"${USH.ac===k?' style="transform:rotate(90deg)"':""}>›</span></button>${USH.ac===k?uyeSehirKim(k):""}`).join("")}</div>`+not(`Şehrini seçen ${d.toplam} üye var, ${d.gor} tanesi profilinde gösteriyor. Şehre dokununca üyeler açılır. Üye şehrini kayıtta, girişte çıkan kartta ya da profilinde kendisi seçer. Tarih seçimi bu listeyi değiştirmez.`)}
// ---- İstatistik: dönem seçimi (24 saat / 7 / 15 / 30 / 30+ gün) ve sekmeler (Özet, Kayıt hunisi, Reklam kaynakları, Şehirler, İlk adımlar, Gün gün) ----
const IST_DONEM=[[1,"24 saat"],[7,"7 gün"],[15,"15 gün"],[30,"30 gün"],[0,"30+ gün"]];
const istGunKey=t=>new Date(t+3*36e5).toISOString().slice(0,10);
// Huni sayıları sunucudan (huniHesap): seçilen aralıkta her cihaz her adımda bir kez. Aynı aralık 5 dakika önbellekte tutulur.
function huniAl(bas,bit,ekran){
  if(!R.huni)R.huni={};
  const a=bas+"-"+bit,c=R.huni[a];
  if(c&&c.d)return c.d;
  if(c&&(c.yuk||(c.hata&&Date.now()-c.at<60e3)))return null;
  R.huni[a]={yuk:1,at:Date.now()};
  if(window.KDB&&KDB.huniHesap)KDB.huniHesap(bas,bit).then(d=>{R.huni[a]={d,at:Date.now()};if($("#adm.open")&&(!ekran||ekran()))openAdminRemote()})
    .catch(e=>{R.huni[a]={hata:String(e&&(e.code||e.message)||e),at:Date.now()};if($("#adm.open")&&(!ekran||ekran()))openAdminRemote()});
  return null;
}
const huniHata=(bas,bit)=>{const c=R.huni&&R.huni[bas+"-"+bit];return c&&c.hata?c.hata:null};
// 5 dakikalık dilimlere yuvarlanmış "şimdi": aynı ekran açıkken sayılar her saniye değişip yeniden çağrı yapılmasın
const huniSimdi=()=>Math.ceil(Date.now()/3e5)*3e5;
function istHesap(all,basT,bitT,hd){
  const ist=(R.ist||[]).filter(x=>x.gun>=istGunKey(basT)&&x.gun<=istGunKey(bitT-1));// günlük belgeler: sadece Etkileşim sekmesi kullanır
  const top=k=>(hd&&hd.say&&hd.say[k])||0;
  const yeni=all.filter(u=>u.created>=basT&&u.created<bitT),itiraf=yeni.filter(u=>u.posts>0);
  const uygun=yeni.filter(u=>Date.now()-u.created>=24*36e5),dondu=uygun.filter(u=>u.seen-u.created>=20*36e5);
  const sehir=Object.assign({},(hd&&hd.sehir)||{});
  const uk=(hd&&hd.uye&&hd.uye.kaynak)||{};
  const kay=Object.keys(KAYNAK_AD).map(k=>({k,g:top("k_"+k),u:uk[k]||0})).filter(x=>x.g||x.u).sort((a,b)=>b.u-a.u||b.g-a.g);
  const reklamUye=kay.reduce((a,x)=>a+x.u,0);
  return {ist,top,yeni,itiraf,uygun,dondu,sehir,kay,hd,misafir:top("misafir"),kayitAc:top("kayitAc"),reklam:kay.reduce((a,x)=>a+x.g,0),reklamUye,
    google:hd&&hd.uye?hd.uye.google:0,eposta:hd&&hd.uye?hd.uye.eposta:0};
}
function istHTML(all,errs){
  if(!R.ist&&!R.istYuk){R.istYuk=true;KDB.istatistik(400).then(l=>{R.etkDurum=(l||[]).find(x=>x.gun==="etk_durum")||null;R.ist=(l||[]).filter(x=>/^\d{4}-\d\d-\d\d$/.test(x.gun));R.istYuk=false;if($("#adm.open")&&(ADM.tab.startsWith("rk_")||ADM.tab.startsWith("ist_")))openAdminRemote()}).catch(e=>{R.istYuk=false;R.ist=[];toast("İstatistik okunamadı: "+(e.code||e.message))})}
  const per=ADM.per==null?7:ADM.per,now=Date.now();
  let basT,oncT=null;
  const nowY=huniSimdi();
  if(per===1){basT=nowY-864e5;oncT=nowY-2*864e5}
  else if(per>0){basT=trGunBas(now-(per-1)*864e5);oncT=basT-per*864e5}
  else{const ilkG=(R.ist||[]).reduce((a,x)=>x.gun<a?x.gun:a,istGunKey(now)),ilkU=all.reduce((a,u)=>u.created&&u.created<a?u.created:a,now);basT=Math.min(new Date(ilkG+"T00:00:00+03:00").getTime(),ilkU)}
  const ekr=()=>ADM.tab.startsWith("rk_")||ADM.tab.startsWith("ist_");
  const bitT=per===1?nowY:huniSimdi();
  const hd=huniAl(basT,bitT,ekr),hdO=oncT!=null?huniAl(oncT,basT,ekr):null,hh=huniHata(basT,bitT);
  const H=istHesap(all,basT,bitT,hd),O=oncT!=null&&hdO?istHesap(all,oncT,basT,hdO):null;
  const yuz=(a,b)=>b?Math.round(a*100/b)+"%":"—";
  const fmtG=t=>new Date(t).toLocaleDateString("tr-TR",{timeZone:TRZ,day:"numeric",month:"short"});
  const gunSay=Math.max(1,Math.round((now-basT)/864e5));
  const seg=`<div class="ym-per" role="radiogroup" aria-label="Dönem">${IST_DONEM.map(([g,l])=>`<button role="radio" aria-checked="${per===g}" data-ymper="${g}">${l}</button>`).join("")}</div>
    <p class="ym-ara">${per===1?"Son 24 saat":fmtG(basT)+" – bugün"}${O&&per!==1?` · önceki ${per} güne göre`:""}${R.ist?"":" · sayaçlar yükleniyor…"}</p>
    ${!hd?`<p class="hint ym-not">${hh?"Rakamlar hesaplanamadı ("+esc(hh)+"). Bir dakika sonra yeniden aç.":"Rakamlar hesaplanıyor… İlk açılışta 10-20 saniye sürebilir."}</p>`:""}
    ${hd&&hd.yaklasik&&hd.yaklasik.length?`<p class="hint ym-not">${hd.yaklasik.length} eski günde kişi kişi kayıt yok, o günler günlük sayaçtan eklendi (aynı kişi birden fazla gün geldiyse orada birden fazla sayılmış olabilir).</p>`:""}`;
  setTimeout(()=>document.querySelectorAll("[data-ymper]").forEach(b=>b.onclick=()=>{ADM.per=+b.dataset.ymper;openAdminRemote()}),0);
  // önceki döneme göre değişim: sayaçlarda 24 saat ve 30+ günde karşılaştırma yok (gün gün tutuluyor)
  const fark=(a,b,puan,sayac)=>{if(b==null)return "";if(puan){const d=Math.round((a-b)*10)/10;return d?`<i class="${d>0?"ym-up":"ym-dn"}">${d>0?"▲":"▼"} ${Math.abs(d).toLocaleString("tr-TR")} puan</i>`:`<i class="ym-eq">değişmedi</i>`}
    if(!b)return a?`<i class="ym-up">▲ yeni</i>`:"";const d=Math.round((a-b)*100/b);return d?`<i class="${d>0?"ym-up":"ym-dn"}">${d>0?"▲":"▼"} %${Math.abs(d)}</i>`:`<i class="ym-eq">değişmedi</i>`};
  const kart=(ad,deger,f,cls)=>`<div class="ym-k ${cls||""}"><small>${ad}</small><b>${deger}</b>${f||""}</div>`;
  const oran=x=>x.misafir?x.yeni.length*100/x.misafir:0,donO=x=>x.uygun.length?x.dondu.length*100/x.uygun.length:0;
  // yurt dışı ayrı listede (sunucu kuralı: functions/konum.js)
  const sehirHep=Object.entries(H.sehir).sort((a,b)=>b[1]-a[1]),ydMi=k=>k.startsWith("Yurt dışı")||k==="VPN ya da yanlış konum",ydL=sehirHep.filter(x=>ydMi(x[0])),ydU=Object.entries((H.hd&&H.hd.ydKayit)||{}).sort((a,b)=>b[1]-a[1]);
  const sehirL=sehirHep.filter(x=>!ydMi(x[0])),sehirTop=sehirL.reduce((a,x)=>a+x[1],0);
  const sehirSat=(l,en)=>l.map(([k,v])=>`<div class="ym-sat ym-pas"><span class="ym-st"><b>${esc(k)}</b><i class="ym-bar"><i style="width:${Math.max(2,v*100/en)}%"></i></i></span><span class="ym-sn"><b>${v}</b><small>${Math.round(v*100/(sehirTop||1))}%</small></span></div>`).join("");
  const kaySat=l=>{const en=Math.max(1,...l.map(x=>x.g));return l.map(x=>`<div class="ym-sat ym-pas"><span class="ym-st"><b>${esc(KAYNAK_AD[x.k])}</b><small>${x.k} · ${x.g} geldi</small><i class="ym-bar"><i style="width:${Math.max(2,x.g*100/en)}%"></i></i></span><span class="ym-sn"><b>${x.u} üye</b><small>${x.g?Math.round(x.u*100/x.g)+"%":"—"}</small></span></div>`).join("")};
  // gün gün
  // gün gün: her gün kendi içinde tekil (aynı kişi iki gün geldiyse iki satırda da var; dönem toplamında bir kez)
  const gunler=[];{const n=Math.min(per===1?2:per>0?per:gunSay+1,120);for(let i=n-1;i>=0;i--){const t=now-i*864e5,k=istGunKey(t),x=(hd&&hd.gun&&hd.gun[k])||{},d0=new Date(k+"T00:00:00+03:00").getTime();
    const tk=a=>+x[a]||0,a0=Math.max(d0,basT),a1=Math.min(d0+864e5,bitT);
    gunler.push({k,t,m:tk("misafir"),d:tk("duvar"),ka:tk("kayitAc"),ki:tk("kodIste"),kg:tk("kodGirdi"),go:k<"2026-12-09"?"—":tk("gOk"),ao:k<"2026-12-23"?"—":tk("aOk"),r:Object.keys(x).filter(z=>z.startsWith("k_")).reduce((s2,z)=>s2+(+x[z]||0),0),
      u:all.filter(u=>u.created>=a0&&u.created<a1).length,ru:(hd&&hd.uye&&hd.uye.kaynakGun&&hd.uye.kaynakGun[k])||0})}}
  const grafik=()=>{const enM=Math.max(1,...gunler.map(g=>g.m)),enU=Math.max(1,...gunler.map(g=>g.u)),ad=gunler.length>10?Math.ceil(gunler.length/7):1;
    return `<div class="ym-kart ym-graf"><div class="ym-bars">${gunler.map(g=>`<div title="${fmtG(g.t)}: ${g.m} ziyaretçi, ${g.u} üye"><i style="height:${Math.max(2,g.m*100/enM)}%"></i><i class="u" style="height:${Math.max(g.u?6:0,g.u*38/enU)}%"></i></div>`).join("")}</div>
      <div class="ym-bl">${gunler.map((g,i)=>`<span>${i===gunler.length-1?"Bugün":(gunler.length-1-i)%ad?"":new Date(g.t).toLocaleDateString("tr-TR",{timeZone:TRZ,day:"numeric"})}</span>`).join("")}</div>
      <div class="ym-leg"><span><i></i>Ziyaretçi</span><span><i class="u"></i>Yeni üye</span></div></div>`};
  const bolum=t=>{let ic="";
  if(t==="huni"){
    ic=`<div class="ym-kpi">
      <div class="ym-k ym-ana"><span><small>Yeni üye</small><b>${H.yeni.length}</b>${fark(H.yeni.length,O&&O.yeni.length)}${O?`<em>önceki dönem ${O.yeni.length}</em>`:""}</span><span class="ym-sag"><small>Ziyaretçiden üyeye</small><b>${H.misafir?(oran(H)).toLocaleString("tr-TR",{maximumFractionDigits:1})+"%":"—"}</b>${O&&per!==1?fark(oran(H),oran(O),true):""}</span></div>
      ${kart("Tekil ziyaretçi <em>üye olmayan</em>",H.misafir,fark(H.misafir,O&&O.misafir,false,true))}
      ${kart("Kayıt ekranını açan",H.kayitAc,fark(H.kayitAc,O&&O.kayitAc,false,true))}
      ${kart("İtiraf yazan yeni üye",R.itSay?H.itiraf.length:R.itHata?"?":"…",R.itSay?fark(H.itiraf.length,O&&O.itiraf.length):"")}
      ${kart("Ertesi gün dönen",H.uygun.length?Math.round(donO(H))+"%":"—",O&&O.uygun.length&&H.uygun.length?fark(donO(H),donO(O),true):"")}
      ${kart("Reklam linkinden gelen",H.reklam,fark(H.reklam,O&&O.reklam,false,true))}
      ${kart("Reklam linkinden üye",H.reklamUye,fark(H.reklamUye,O&&O.reklamUye))}</div>
      <h3 class="ym-h">Gün gün</h3>${grafik()}`;
  } else if(t==="ist_etk"){
    // Etkileşim: canlı sayaç (e_) + bir kerelik geçmiş sayımı (g_). Geçmiş hiç sayılmadıysa ilk açılışta sunucuya saydırılır.
    const ED=R.etkDurum;
    if(R.ist&&(!ED||ED.durum!=="tamam")&&!R.etkCagri&&KDB.etkGecmis){R.etkCagri=1;KDB.etkGecmis().then(()=>{R.etkCagri=2}).catch(()=>{R.etkCagri=3}).finally(()=>{setTimeout(()=>{R.ist=null;if($("#adm.open")&&ADM.tab==="ist_etk")openAdminRemote()},1500)})}
    const bugunK=istGunKey(now),gl=per===1?(R.ist||[]).filter(x=>x.gun===bugunK):H.ist,glO=oncT!=null?(per===1?(R.ist||[]).filter(x=>x.gun===istGunKey(now-864e5)):(R.ist||[]).filter(x=>x.gun>=istGunKey(oncT)&&x.gun<=istGunKey(basT-1))):null;
    const v=(x,a)=>(+x["e_"+a]||0)+(+x["g_"+a]||0),T=(l,a)=>(l||[]).reduce((s,x)=>s+v(x,a),0);
    const S=l=>({es:T(l,"esles"),is:T(l,"istek"),pi:T(l,"perdeIstek"),pe:T(l,"perde"),ss:T(l,"ses"),so:T(l,"sesOk"),vs:T(l,"vid"),vo:T(l,"vidOk"),ms:T(l,"mesaj"),mk:T(l,"mk"),g:(l||[]).length});
    const A=S(gl),B=glO?S(glO):null,f2=(a,b)=>per===1?"":fark(a,b);
    const mkGun=(gl||[]).filter(x=>v(x,"mk")>0).length,ortK=x=>mkGun?Math.round(x.mk/mkGun):0;// ortalama: mesaj olan günlere bölünür
    const sayi=n=>n.toLocaleString("tr-TR");
    const bekl=!ED||ED.durum!=="tamam";
    const baslaT=ED&&ED.basla&&ED.basla.toMillis?ED.basla.toMillis():0;
    // gün gün
    const gg=[];{const n=per===1?1:Math.min(gunSay,120);for(let i=n-1;i>=0;i--){const t2=now-i*864e5,k=istGunKey(t2),x=(R.ist||[]).find(z=>z.gun===k)||{};gg.push({k,t:t2,es:v(x,"esles"),pe:v(x,"perde"),ss:v(x,"ses"),so:v(x,"sesOk"),vs:v(x,"vid"),vo:v(x,"vidOk"),ms:v(x,"mesaj"),mk:v(x,"mk")})}}
    const enM=Math.max(1,...gg.map(g=>g.ms)),enE=Math.max(1,...gg.map(g=>g.es)),adm=gg.length>10?Math.ceil(gg.length/7):1;
    const graf=gg.length>1?`<div class="ym-kart ym-graf"><div class="ym-bars">${gg.map(g=>`<div title="${fmtG(g.t)}: ${g.ms} mesaj, ${g.es} eşleşme"><i style="height:${Math.max(2,g.ms*100/enM)}%"></i><i class="u" style="height:${Math.max(g.es?6:0,g.es*38/enE)}%"></i></div>`).join("")}</div>
      <div class="ym-bl">${gg.map((g,i)=>`<span>${i===gg.length-1?"Bugün":(gg.length-1-i)%adm?"":new Date(g.t).toLocaleDateString("tr-TR",{timeZone:TRZ,day:"numeric"})}</span>`).join("")}</div>
      <div class="ym-leg"><span><i></i>Mesaj</span><span><i class="u"></i>Eşleşme</span></div></div>`:"";
    const ar=(o,s2)=>`${sayi(o)}<span class="ym-soluk" style="font-size:.55em;font-weight:500"> / ${sayi(s2)}</span>`;
    ic=`${bekl?`<p class="hint ym-not">${R.etkCagri===3?"Geçmiş sayımı tamamlanamadı, birazdan bu sekmeyi yeniden aç.":"Geçmiş günler bir kereliğine sayılıyor, biraz sürebilir…"}</p>`:""}
      <p class="ym-ara" style="margin-top:-4px">${per===1?"Bugün 00:00'dan beri · ":""}Eşleşen kişi ${sayi(A.es*2)}</p>
      <div class="ym-kpi">
      <div class="ym-k ym-ana"><span><small>Mesaj</small><b>${sayi(A.ms)}</b>${f2(A.ms,B&&B.ms)}${B&&per!==1?`<em>önceki dönem ${sayi(B.ms)}</em>`:""}</span><span class="ym-sag"><small>Mesajlaşan kişi${per===1?"":" <em>günlük ort.</em>"}</small><b>${sayi(per===1?A.mk:ortK(A))}</b></span></div>
      ${kart("Eşleşme",sayi(A.es),f2(A.es,B&&B.es))}
      ${kart("Mesaj isteği",sayi(A.is),f2(A.is,B&&B.is))}
      ${kart("Perde açıldı <em>istek "+sayi(A.pi)+"</em>",sayi(A.pe),f2(A.pe,B&&B.pe))}
      ${kart("Sesli arama <em>bağlanan / başlatılan</em>",ar(A.so,A.ss),f2(A.so,B&&B.so))}
      ${kart("Görüntülü arama <em>bağlanan / başlatılan</em>",ar(A.vo,A.vs),f2(A.vo,B&&B.vo))}
      ${kart("Kişi başı mesaj <em>mesajlaşan başına</em>",A.mk?(A.ms/A.mk).toLocaleString("tr-TR",{maximumFractionDigits:1}):"—")}</div>
      ${graf?`<h3 class="ym-h">Gün gün</h3>${graf}`:""}
      <table class="hn-tab ym-etk"><thead><tr><th>Gün</th><th>Eşleşme</th><th>Perde</th><th>Sesli</th><th>Görünt.</th><th>Mesaj</th></tr></thead><tbody>${gg.slice().reverse().map(g=>`<tr><td>${new Date(g.k+"T12:00:00").toLocaleDateString("tr-TR",{timeZone:TRZ,day:"numeric",month:"short"})}</td><td>${g.es}</td><td>${g.pe}</td><td>${g.so}/${g.ss}</td><td>${g.vo}/${g.vs}</td><td>${sayi(g.ms)}<small class="muted">${g.mk} kişi</small></td></tr>`).join("")}</tbody></table>
      <p class="hint ym-not">Sesli/görüntülü: açılıp konuşulan / başlatılan arama. Eşleşme: karşılıklı beğeniyle açılan sohbet (bir eşleşme = iki kişi). Mesajlaşan kişi o gün en az bir mesaj yazan üye; arama kayıtları ve ekip mesajları sayılmaz.${baslaT?` Geçmiş ${new Date(baslaT).toLocaleDateString("tr-TR",{timeZone:TRZ,day:"numeric",month:"long"})} öncesi kayıtlardan sayıldı: kapatılan perdeler ve reddedilip silinen istekler o günlerde eksik görünebilir.`:""}</p>`;
  } else if(t==="ist_huni"){
    const top=H.top;
    // [ad, sayı, açıklama, yüzdenin hesaplandığı adımın sırası]
    const adim=[["Üye olmadan siteye girdi",top("misafir"),"Misafir vitrini açıldı"],
      ["Instagram/TikTok içinden açtı",top("webview"),"Uygulamanın kendi tarayıcısı: Google girişi orada çalışmaz",0],
      ["Chrome/Safari'de aç'a bastı",top("tarayiciAc"),"Gerçek tarayıcıya geçmeye çalıştı",1],
      ["Chrome/Safari'de açıldı",top("tgGeldi"),"Geçiş başarılı",2],
      ["Üyelik penceresini gördü",top("duvar"),"Bir yere dokundu ya da sona kaydırdı",0],
      ["Kayıt ekranını açtı",top("kayitAc"),"Üyelik penceresinde bir butona bastı",4],
      ["Google'a bastı",top("gTik"),"Google ile devam et",5],["Google girişi tamamlandı",top("gOk"),"Google hesabını seçip geri döndü",6],["Google girişi hata verdi",top("gHata"),"Pencere engellendi ya da Google hata döndü",6],
      ["E-postaya kod istedi",top("kodIste"),"Kod gönder'e bastı",5],["Kod maili gitti",top("kodGitti"),"Sunucu maili gönderdi",9],["Kodu girdi",top("kodGirdi"),"Doğru kodu yazdı (kayıt ya da tekrar giriş)",10],
      ["Üye oldu",H.yeni.length,`Bu dönemde açılan hesap · ${H.google} Google, ${H.eposta} e-posta`,5],["İtiraf yazdı",H.itiraf.length,R.itSay?"Yeni üyelerden (anonimler dahil)":R.itHata?"Sayı alınamadı":"Sayılıyor…",12],
      ["Android: Play tam ekranını gördü",top("playEkran"),"Reklamdan/Instagram'dan gelen Android'li (19 Aralık'tan beri)",0],["Android: Play bandını gördü",top("playBant"),"Google'dan ya da doğrudan gelen Android'li",0],
      ["Play'e gitti",top("playTik"),"Google Play'den indir'e bastı (tam ekran + bant)",14],["Web'den devam etti",top("playWeb"),"Tam ekranda Web'den devam et'e bastı",14],["Android üye: Play penceresini gördü",top("playTanit"),"Android'den web'e giren üyeye bir kez çıkan tanıtım penceresi",0],
      ["Android uygulaması: yeni kurulum",top("uygKurulum"),"Uygulamayı bu telefonda ilk kez açtı (19 Aralık akşamından beri; 22-23 Aralık'ta iPhone'lar da bu sayının içinde)",0],["Android uygulamasını açan",top("uygActi"),"Uygulamayı kullanan tekil telefon (web hariç)",0],
      ["iPhone: App Store bandını gördü",top("apsBant"),"iPhone'dan siteye tarayıcıyla giren (23 Aralık'tan beri)",0],["iPhone üye: App Store penceresini gördü",top("apsTanit"),"iPhone'dan web'e giren üyeye bir kez çıkan tanıtım penceresi",0],
      ["App Store'a gitti",top("apsTik"),"App Store'dan indir'e bastı (bant, pencere ve görevler)",21],
      ["iPhone uygulaması: yeni kurulum",top("iosKurulum"),"Uygulamayı bu iPhone'da ilk kez açtı (23 Aralık akşamından beri)",0],["iPhone uygulamasını açan",top("iosActi"),"Uygulamayı kullanan tekil iPhone ve iPad (web hariç)",0],
      ["Bildirim sorusunu gördü",top("bldGor"),"Kayıttan sonra ya da sonraki girişte (26 Aralık'tan beri)",0]];
    {const i=adim.length-1;adim.push(["Bildirimleri açtı",top("bldAc"),"Ayarlar'dan açanlar da dahil",i],["İzin vermedi",top("bldRed"),"Telefonun ya da tarayıcının sorusunda reddetti",i],["\"Şimdi değil\" dedi",top("bldSonra"),"1, 3, sonra 7 gün arayla yeniden sorulur",i],["Uygulamaya yönlendirildi",top("bldMagaza"),"Tarayıcısı bildirim göndermeyen yeni üye",0])}
    const enCok=Math.max(1,...adim.map(a=>a[1]));
    ic=`<div class="hn">${adim.map((a,i)=>`<div class="hn-s"><div class="hn-t"><b>${a[0]}</b><small>${a[2]}</small></div><div class="hn-bar"><i style="width:${Math.max(2,a[1]*100/enCok)}%"></i></div><div class="hn-n"><b>${a[1]}</b>${i?`<small>${yuz(a[1],adim[a[3]][1])} “${esc(adim[a[3]][0])}” içinden</small>`:""}</div></div>`).join("")}
      <div class="hn-s hn-don"><div class="hn-t"><b>Ertesi gün geri döndü</b><small>Üye olduktan 20+ saat sonra tekrar girdi (24 saati dolanlar arasından)</small></div><div class="hn-bar"><i style="width:${H.uygun.length?H.dondu.length*100/H.uygun.length:0}%"></i></div><div class="hn-n"><b>${H.dondu.length}/${H.uygun.length}</b><small>${yuz(H.dondu.length,H.uygun.length)}</small></div></div></div>
      <p class="hint ym-not">Her sayı tekil kişi: seçtiğin dönemde aynı cihaz bir adımı kaç kez yaparsa yapsın bir kez sayılır (3 gün gelen kişi 1 kişidir). Bütün ekranlar aynı kuralla sayar. "Üye oldu" doğrudan hesap kayıtlarından gelir, silinen hesaplar sayılmaz. "Kodu girdi" tekrar giriş yapan eski üyeleri de içerir. Ekibin kendi cihazları da sayılır.</p>`;
  } else if(t==="ist_kay"){
    const bil=Math.max(0,H.yeni.length-H.reklamUye);
    ic=H.kay.length||H.yeni.length?`<div class="ym-kpi">${kart("Reklam linkiyle gelen",H.reklam,fark(H.reklam,O&&O.reklam,false,true))}${kart("Bu linklerden üye",H.reklamUye,fark(H.reklamUye,O&&O.reklamUye))}${kart("Kaynağı bilinmeyen üye",bil,`<i class="ym-eq">linksiz gelen ya da kaynağı kaybolan</i>`)}</div>
      ${H.kay.length?`<h3 class="ym-h">Kaynak kaynak</h3><div class="ym-kart">${kaySat(H.kay)}</div>`:""}
      <p class="hint ym-not">"Geldi": o linkle gelen tekil kişi. "Üye": o linkle gelip hesap açan kişi, doğrudan hesap kayıtlarından sayılır. 18 Aralık'a kadar Instagram içinden Chrome/Safari'ye geçip Google ile üye olanların kaynağı kayboluyordu, o üyeler "kaynağı bilinmeyen"de. Bu tarihten sonra düzeldi.</p>`
      :`<p class="hint ym-not">Bu dönemde kaynak linkiyle (kulistr.com/?k=r5 gibi) gelen olmadı.</p>`;
  } else if(t==="ist_sehir"){
    const ydH=ydL.length?`<h3 class="ym-h">Yurt dışı</h3><div class="ym-kart">${ydL.slice(0,15).map(([k,v])=>`<div class="ym-sat ym-pas"><span class="ym-st"><b>${esc(k==="Yurt dışı"?"Ülkesi belli değil":k.replace(/^Yurt dışı: /,""))}</b></span><span class="ym-sn"><b>${v}</b></span></div>`).join("")}</div><p class="hint ym-not">Yurt dışından üye olan: ${ydU.length?ydU.map(([k,v])=>esc(k)+" "+v).join(", "):"yok"}. Telefonun saati Türkiye'ye ayarlıysa yurt dışı sayılmaz. Ülkesi belli değil: 27 Aralık'tan önceki kayıtlar ve uygulamanın eski sürümü. Siteyi açıp hiçbir şey yapmayanlar (testler, botlar) sayılmaz.</p>`:"";
    if(!sehirL.length)ic=`<p class="hint ym-not">Bu dönemde şehir verisi yok. Şehir sayacı 8 Aralık 2026 akşamından itibaren tutuluyor.</p>`;
    else{const onceS=O?Object.assign({},O.sehir):{};
      const yeniS=per!==1&&O&&Object.keys(onceS).length?sehirL.filter(([k])=>!onceS[k]).length:null;
      const ust=sehirL.slice(0,12),kalan=sehirL.slice(12),kalanT=kalan.reduce((a,x)=>a+x[1],0);
      ic=`<p class="ym-ara" style="margin-top:-4px">${sehirTop} ziyaret · ${sehirL.length} şehir</p><div class="ym-kpi">${kart("En çok gelen",esc(sehirL[0][0]),O&&per!==1?fark(sehirL[0][1],onceS[sehirL[0][0]]||0):"","ym-sehir")}${kart("Bu dönem yeni şehir",yeniS==null?"—":yeniS,`<i class="ym-eq">önceki dönemde hiç gelmeyen</i>`)}</div>
      <h3 class="ym-h">Şehir şehir</h3><div class="ym-kart">${sehirSat(ust,sehirL[0][1])}${kalan.length?`<div class="ym-sat ym-pas"><span class="ym-st"><b class="ym-soluk">Diğer ${kalan.length} şehir</b></span><span class="ym-sn"><b>${kalanT}</b><small>${Math.round(kalanT*100/sehirTop)}%</small></span></div>`:""}</div>
      <p class="hint ym-not">Herkes sayılır (çerez gerekmez), her cihaz günde bir kez. Şehir IP adresinden tahmin edilir; mobil hatlarda operatörün merkezi (çoğunlukla İstanbul ya da Ankara) çıkabilir. IP saklanmaz.</p>`}
    ic+=ydH+uyeSehirHTML();
  } else if(t==="ist_ilk"){
    const top=H.top,ilkA=[["Üye oldu",H.yeni.length,"Bu dönemde açılan hesap"],["İlk tepkisini verdi",top("ilkTepki"),"Bir itirafa tepki bıraktı"],["İlk itirafını yazdı",top("ilkItiraf"),"İlk adımlar listesinden"],["Keşfet'te ilk beğeni",top("ilkBegeni"),"Birini sağa kaydırdı"],["Üç adımı bitirdi",top("ilkBitti"),"Listenin tamamı"]];
    const ilkEn=Math.max(1,...ilkA.map(a=>a[1]));
    ic=`<div class="hn">${ilkA.map((a,i)=>`<div class="hn-s"><div class="hn-t"><b>${a[0]}</b><small>${a[2]}</small></div><div class="hn-bar"><i style="width:${Math.max(2,a[1]*100/ilkEn)}%"></i></div><div class="hn-n"><b>${a[1]}</b>${i?`<small>${yuz(a[1],ilkA[0][1])} üyelerin</small>`:""}</div></div>`).join("")}</div><p class="hint ym-not">İlk adım sayaçları 25 Kasım 2026'dan sonra üye olanlar için tutuluyor.</p>`;
  } else {
    ic=`${t==="ist_gun_tablo"?"":grafik()}<div class="ym-tab-kay"><table class="hn-tab hn-gun"><thead><tr><th>Gün</th><th>Misafir</th><th>Reklam</th><th>Kayıt ekranı</th><th><span>E-posta</span> kodu istedi</th><th>Google'la giren</th><th>Apple'la giren</th><th>Üye</th><th>Reklamdan üye</th></tr></thead><tbody>${gunler.slice().reverse().map(g=>`<tr><td>${new Date(g.k+"T12:00:00").toLocaleDateString("tr-TR",{timeZone:TRZ,day:"numeric",month:"short"})}</td><td>${g.m}</td><td>${g.r}</td><td>${g.ka}</td><td>${g.ki}</td><td>${g.go}</td><td>${g.ao}</td><td>${g.u}</td><td>${g.ru}</td></tr>`).join("")}</tbody></table></div>
      <p class="hint ym-not">Her gün kendi içinde tekil sayılır. Aynı kişi iki gün geldiyse iki satırda da görünür, dönem toplamında ise bir kez sayılır. Bu yüzden satırların toplamı üstteki toplamdan büyük olabilir.</p>
      <p class="hint ym-not">Üye, o gün açılan bütün hesaplardır: e-posta, Google ve Apple birlikte. Kod isteyen, Google'la ve Apple'la giren sayılarının içinde tekrar giriş yapan eski üyeler de var. Google girişi 9 Aralık'tan, Apple girişi 23 Aralık'tan beri sayılıyor; önceki günlerde çizgi görünür.</p>`;
  }
  return ic};
  const T=ADM.tab,h=b=>`<h3 class="ym-h">${b}</h3>`;
  const ic=T==="rk_buyume"?bolum("huni")+h("İlk adımlar")+bolum("ist_ilk")+h("Gün gün tablo")+bolum("ist_gun_tablo")
    :T==="rk_reklam"?rkMaliyetHTML(H,basT)+kaynakKalanHTML()+h("Nereden geldiler")+bolum("ist_kay")+h("Kayıt yolu")+bolum("ist_huni")+h("Şehirler")+bolum("ist_sehir")
    :bolum(T)+(T==="ist_etk"?karsilikHTML():"");
  return seg+(hd||T==="ist_etk"?ic:"");
}
// Reklam neye mal oldu (tahmini, 13 Aralık 2026): reklamların çoğunda kaynak linki olmadığı için "linkten gelen üye" yanıltıyordu.
// Dönemdeki reklam harcaması ÷ siteye gelen tekil ziyaretçi ve ÷ dönemde açılan hesap. Bütün yöneticiler görür.
function rkMaliyetHTML(H,basT){
  if(!R.hrDin&&window.KDB&&KDB.listenHarcamalar){R.hrDin=true;KDB.listenHarcamalar(l=>{R.harcamalar=l;if($("#adm.open")&&ADM.tab==="rk_reklam")openAdminRemote()})}
  const l=Array.isArray(R.harcamalar)?R.harcamalar:null,bas=istGunKey(basT);
  const tl=l?l.filter(x=>/reklam|instagram|meta|tiktok|facebook|pazarlama/i.test((x.kat||"")+" "+(x.ad||x.kalem||""))&&String(x.tarih||"")>=bas).reduce((a,x)=>a+(+x.tl||0),0):0;
  const ziy=H.misafir||0,uye=H.yeni.length;
  const tlF=v=>v.toLocaleString("tr-TR",{maximumFractionDigits:2})+" ₺";
  const k=(ad,v,alt)=>`<div class="ym-k"><small>${ad}</small><b>${v}</b><i class="ym-eq">${alt}</i></div>`;
  return `<h3 class="ym-h">Reklam neye mal oldu <span>tahmini</span></h3><div class="ym-kpi">
    ${k("Reklam harcaması",!l?"…":tlF(tl),"bu dönem")}
    ${k("Gelen ziyaretçi",ziy,"tekil kişi")}
    ${k("Ziyaretçi başı",!l?"…":tl&&ziy?tlF(tl/ziy):"—",`${tl?tl.toLocaleString("tr-TR")+" ÷ "+ziy:"harcama yok"}`)}
    ${k("Yeni üye başı",!l?"…":tl&&uye?tlF(tl/uye):"—",`${tl?tl.toLocaleString("tr-TR")+" ÷ "+uye+" üye":"harcama yok"}`)}</div>
    <p class="hint ym-not">Reklamların çoğunda kaynak linki olmadığı için hesap, siteye gelen bütün ziyaretçilere ve açılan bütün hesaplara bölünerek yapılıyor. Her reklama ayrı link verirsen (kulistr.com/?k=ig-1aralik gibi) aşağıdaki tabloda reklam reklam görürsün.</p>`;
}

// Beğeni ve istekler karşılık buluyor mu (25 Aralık 2026): son 30 gün, sadece toplamlar. V2'deki "Beğeni ve istekler" ekranıyla aynı veri.
function karsilikHTML(){
  const d=R.karsilik,b=`<h3 class="ym-h">Beğeni ve istekler karşılık buluyor mu? <span>son 30 gün</span></h3>`;
  if(!R.karYuk&&KDB.adminKarsilik&&(!d||Date.now()-(R.karAt||0)>18e5)&&Date.now()-(R.karAt||0)>6e4){R.karYuk=true;R.karAt=Date.now();KDB.adminKarsilik().then(x=>{if(x)R.karsilik=x}).catch(()=>{}).then(()=>{R.karYuk=false;if($("#adm.open")&&ADM.tab==="ist_etk")openAdminRemote()})}
  if(!d||!d.ay)return b+`<p class="hint ym-not">${R.karYuk?"Yükleniyor…":"Şu an okunamadı, bir dakika sonra yeniden denenir."}</p>`;
  const s=(t,g,f)=>+(((d.ay[g]||{})[t]||{})[f])||0,sat=(ad,t,f)=>`<tr><td><b>${ad}</b></td><td>${s(t,"Kadın",f)}</td><td>${s(t,"Erkek",f)}</td></tr>`;
  return b+`<table class="hn-tab"><thead><tr><th>Gönderen</th><th>Kadın</th><th>Erkek</th></tr></thead><tbody>${sat("Beğeni","begeni","n")}${sat("Karşılık buldu","begeni","var")}${sat("Girdi, karşılık vermedi","begeni","girdi")}${sat("Mesaj isteği","istek","n")}${sat("Kabul edildi","istek","var")}${sat("Reddedildi","istek","red")}${sat("Girdi, cevap vermedi","istek","girdi")}</tbody></table>
    <p class="hint ym-not">"Girdi" satırları beğeniyi ya da isteği alan kişi içindir. Kimin kimi beğendiği görünmez. Reddedilenler 24 Aralık akşamından beri tutuluyor.</p>`}

// Geri dönenler (2 Ocak 2027). Berk: "çok karman çorman, nasıl anlayacağız": önce düz soru ve cevap, tablolar kapalı durur.
// gdOzet iki panelde de aynı cümleleri yazar: {bas: tek cümlelik özet, l: [[ayrıntı, soru, sayı, cevap]]}
function gdOzet(d){
  const top=(l,i)=>l.reduce((t,z)=>t+z[i],0),yuz=z=>z[1]?Math.round(z[2]*100/z[1]):null,x=d.gun[d.gun.length-1],dn=d.gun[d.gun.length-2],gr=top(x.d,1),yp=top(x.d,2),yeni=x.d[0][1],t1=yuz(d.tutma[0]),t7=yuz(d.tutma[6]),u7=d.uzak.find(z=>z[0]===7),sa=[1,2,3,4].map(i=>top(d.saat||[],i)),st=sa.reduce((t,n)=>t+n,0),
    dk=n=>n>=60?`${Math.floor(n/60)} saat${n%60?` ${n%60} dakika`:""}`:`${n} dakika`,NE=["itiraf yazdı","mesaj yazdı","yorum yazdı","tepki verdi","Eşleş'te beğendi","oyun oynadı ya da aradı"],en=x.t&&yp?NE[x.t.indexOf(Math.max(...x.t))]:"";
  return{bas:t7==null?`Bugün ${gr} üye girdi.`:t7<50?`Üye geliyor ama çoğu kalmıyor. Üye olan 100 kişiden ${t7} tanesi 7. günde siteye giriyor.`:`Gelen üyenin çoğu kalıyor. Üye olan 100 kişiden ${t7} tanesi 7. günde siteye giriyor.`,
    l:[["giren","Bugün kaç üye girdi?",`${gr} kişi`,`${yeni} tanesi bugün üye oldu, ${gr-yeni} tanesi eskiden üye`],
      ["ne","Girince bir şey yapıyorlar mı?",gr?`%${Math.round(yp*100/gr)}`:"—",gr?`Giren ${gr} kişiden ${yp} tanesi bir şey yaptı${en?`, en çok ${en}`:""}. ${gr-yp} tanesi sadece baktı`:"Bugün daha giren yok"],
      ["sure","Ne kadar kalıyorlar?",dk((dn||x).orta),`${dn?"Dün":"Bugün"} giren üyelerin yarısı ${dk((dn||x).orta)} altında, yarısı üstünde kaldı`],
      ["ertesi","Yeni üye ertesi gün geliyor mu?",t1==null?"—":`%${t1}`,t1==null?"Daha hesaplanamadı":`Son 30 günde üye olan 100 kişiden ${t1} tanesi ertesi gün geliyor, ${100-t1} tanesi gelmiyor`],
      ["hafta","1 hafta sonra geliyor mu?",t7==null?"—":`%${t7}`,t7==null?"Daha hesaplanamadı":`Son 30 günde üye olan 100 kişiden ${t7} tanesi 7. günde siteye giriyor`],
      ["giden","Uzun süre girmeyen geri dönüyor mu?",`${u7[2]} kişi`,`En az 7 gün girmeyip bu hafta dönen. ${u7[3]} kişi hâlâ dönmedi`],
      ...(d.saat?[["saat","Yeni üye en çok hangi saatte geliyor?",st?["00-06","06-12","12-18","18-24"][sa.indexOf(Math.max(...sa))]:"—",st?`Son 8 günde gelen ${st} yeni üyenin ${Math.max(...sa)} tanesi bu saatlerde üye oldu`:"Henüz kayıt yok"]]:[])]}}
function geriDonenHTML(){
  const d=R.geriDonen;
  if(!R.gdYuk&&KDB.adminGeriDonen&&(!d||Date.now()-(R.gdAt||0)>18e5)&&Date.now()-(R.gdAt||0)>6e4){R.gdYuk=true;R.gdAt=Date.now();KDB.adminGeriDonen().then(x=>{if(x)R.geriDonen=x}).catch(()=>{}).then(()=>{R.gdYuk=false;if($("#adm.open")&&ADM.tab==="geridonen")openAdminRemote()})}
  if(!d||!d.gun)return `<p class="hint ym-not">${R.gdYuk?"Yükleniyor…":"Şu an okunamadı, bir dakika sonra yeniden denenir."}</p>`;
  const yz=(x,t)=>x==null?"—":t?`${x}<small>%${Math.round(x*100/t)}</small>`:x,dk=n=>n>=60?`${Math.floor(n/60)} sa${n%60?` ${n%60} dk`:""}`:`${n} dk`,gad=g=>new Date(g+"T12:00:00").toLocaleDateString("tr-TR",{timeZone:TRZ,day:"numeric",month:"short"}),
    tab=(h,l)=>`<div style="overflow-x:auto;margin-bottom:14px"><table class="hn-tab ym-etk"><thead><tr>${h.map(x=>`<th style="white-space:normal;vertical-align:bottom;line-height:1.25">${x}</th>`).join("")}</tr></thead><tbody>${l.map(r=>`<tr>${r.map((x,i)=>`<td>${i?x:`<b>${x}</b>`}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`,
    pr=R.gdPer==="s24"&&!d.s24?"bugun":R.gdPer||"bugun",x=pr==="s24"?d.s24:d.gun[d.gun.length-(pr==="dun"?2:1)]||d.gun[d.gun.length-1],gn={bugun:"Bugün",dun:"Dün",s24:"Son 24 saatte"}[pr],top=(l,i)=>l.reduce((t,z)=>t+z[i],0),
    hp=d.hep||d.kayit,sonG=hp[hp.length-1][0],bs=R.gdTar&&R.gdTar>=hp[0][0]&&R.gdTar<=sonG?R.gdTar:hp[Math.max(0,hp.length-8)][0],sc=(pr==="dun"?hp.slice(0,-1):hp).filter(z=>z[0]>=bs),hc=hp.slice(0,-1).filter(z=>z[0]>=bs),kt=i=>sc.reduce((t,z)=>t+(((x.k||{})[z[0]]||[0,0])[i]),0),gr=top(x.d,1),yp=top(x.d,2);
  setTimeout(()=>{document.querySelectorAll("[data-gdac]").forEach(e=>e.onclick=()=>{R.gdAc=R.gdAc===e.dataset.gdac?"":e.dataset.gdac;openAdminRemote()});document.querySelectorAll("[data-gdper]").forEach(e=>e.onclick=()=>{R.gdPer=e.dataset.gdper;openAdminRemote()});const t=$("#gdTar"),h=$("#gdHep");if(t)t.onchange=()=>{if(t.value){R.gdTar=t.value;openAdminRemote()}};if(h)h.onclick=()=>{R.gdHep=true;openAdminRemote()}},0);
  const o=gdOzet(d),seg=`<div class="seg3" role="radiogroup" aria-label="Süre" style="margin-bottom:12px">${[["bugun","Bugün"],["dun","Dün"],...(d.s24?[["s24","Son 24 saat"]]:[])].map(([k,n])=>`<button role="radio" data-gdper="${k}" aria-checked="${pr===k}" class="${pr===k?"on":""}">${n}</button>`).join("")}</div>`,not=t=>`<p class="hint ym-not">${t}</p>`,
    AC={giren:()=>seg+tab([gn+" girenler","Üye","Giren","Bir şey yapan"],[...x.d.map((z,i)=>[[pr==="s24"?"Bu sürede üye olan":"O gün üye olan","1-6 günlük","7-13 günlük","14 günden eski"][i],z[0],yz(z[1],z[0]),yz(z[2],z[1])]),["Toplam",top(x.d,0),yz(gr,top(x.d,0)),yz(yp,gr)]]),
      ne:()=>seg+(x.t?tab(["Ne yaptılar","Kişi"],[["Mesaj yazan",1],["İtiraf yazan",0],["Tepki veren",3],["Eşleş'te beğenen",4],["Yorum yazan",2],["Oyun, arama, selfie, astrolog",5]].map(([n,i])=>[n,yz(x.t[i],gr)])):"")+not("Kişi sayısıdır, aynı üye birden çok satırda olabilir."),
      sure:()=>tab(["Gün","Tipik süre","Ortalama"],d.gun.slice(-8).reverse().map(z=>[gad(z.g),dk(z.orta),dk(z.ort)]))+not("Tipik süre: girenlerin yarısı bundan az, yarısı bundan çok kaldı. Çok uzun kalan birkaç kişi ortalamayı yükseltir. Süre tahmindir, yazmadan okuyanların süresi eksik görünür."),
      ertesi:()=>tab(["Üye olduğu gün","Üye","Ertesi gün giren","Bugün giren","Hiç dönmeyen"],hp.slice(R.gdHep?0:-8).reverse().map(z=>[gad(z[0]),z[1],...[2,4,5].map(i=>yz(z[i],z[1]))]))+(!R.gdHep&&hp.length>8?`<button id="gdHep" style="width:100%;min-height:44px;margin-bottom:14px;border:1px solid rgba(128,128,128,.3);border-radius:12px;background:none;color:inherit;font-weight:600">Eski günleri göster</button>`:"")+not("Dün üye olanların ertesi günü bugündür, gün bitmediği için sayı değişir."),
      hafta:()=>tab(["Üye olduktan sonra","Bakılan","Giren"],d.tutma.map(z=>[z[0]+". gün",z[1],yz(z[2],z[1])]))+(x.k?`<label class="hint ym-not" style="display:flex;justify-content:space-between;align-items:center;gap:8px">Şu günden beri üye olanlar<input id="gdTar" type="date" value="${bs}" min="${hp[0][0]}" max="${sonG}" style="width:auto;min-height:44px;padding:8px 12px;border:1px solid rgba(128,128,128,.3);border-radius:10px;background:var(--sheet,transparent);color:inherit;font:inherit"></label>`+tab([gad(bs)+" gününden beri","Kişi"],[["Üye olan",top(sc,1)],[gn+" giren",yz(kt(0),top(sc,1))],[gn+" bir şey yapan",yz(kt(1),kt(0))],["Hiç dönmeyen",yz(top(hc,5),top(hc,1))]]):""),
      giden:()=>tab(["Girmediği süre","Bugün dönen","Bu hafta dönen","Hâlâ dönmeyen"],d.uzak.map(z=>["En az "+z[0]+" gün",z[1],z[2],z[3]]))+not("10 gündür girmeyen üye, 3 ve 7 gün satırlarında da sayılır. Bu hafta: bugün dahil son 7 gün."),
      saat:()=>(d.saat?tab(["Gün / saat","00-06","06-12","12-18","18-24"],d.saat.slice().reverse().map(z=>[gad(z[0]),...z.slice(1)])):"")};
  return `<p style="font-size:17px;line-height:1.45;margin:4px 0 14px">${o.bas}</p>`+o.l.map(([k,s,n,c])=>`<div class="ym-kart" style="margin-bottom:10px;padding:0"><button data-gdac="${k}" aria-expanded="${R.gdAc===k}" style="display:flex;width:100%;gap:12px;align-items:center;justify-content:space-between;text-align:left;padding:14px;background:none;color:inherit;border:0;font:inherit"><span style="min-width:0"><b style="display:block;font-size:15.5px">${s}</b><span class="ym-soluk" style="display:block;font-size:14px;line-height:1.4;margin-top:3px">${c}</span></span><b style="flex:none;font-size:20px;white-space:nowrap">${n}<span aria-hidden="true" class="ym-soluk" style="font-size:15px;margin-left:8px">${R.gdAc===k?"▴":"▾"}</span></b></button>${R.gdAc===k?`<div style="padding:0 14px 8px">${AC[k]()}</div>`:""}</div>`).join("")+not("Soruya dokun, tablosu açılsın. Ekip sayılmaz. 30 dakikada bir yenilenir.")}

// Reklamdan gelen kalıyor mu (25 Aralık 2026): bütün zamanlar, tarih seçiminden etkilenmez. V2'deki "Reklamdan kalanlar" ekranıyla aynı veri ve kural.
function kaynakKalanHTML(){
  const d=R.kaynakKalan,b=`<h3 class="ym-h">Reklamdan gelen kalıyor mu? <span>ilk günden beri</span></h3>`;
  if(!R.kkYuk&&KDB.adminKaynakKalan&&(!d||Date.now()-(R.kkAt||0)>6e5)&&Date.now()-(R.kkAt||0)>6e4){R.kkYuk=true;R.kkAt=Date.now();KDB.adminKaynakKalan().then(x=>{R.kaynakKalan=x||{}}).catch(()=>{if(!R.kaynakKalan)R.kaynakKalan=null}).then(()=>{R.kkYuk=false;if($("#adm.open")&&ADM.tab==="rk_reklam")openAdminRemote()})}
  if(!d)return b+`<p class="hint ym-not">${R.kkYuk?"Yükleniyor…":"Şu an okunamadı, bir dakika sonra yeniden denenir."}</p>`;
  const o={},bugun=istGunKey(Date.now()),ekip=new Set([...(R.owners||[]),...(R.mods||[])]);
  (R.usersRaw||[]).forEach(u=>{const x=d[u.id],t=u.createdAt&&u.createdAt.toMillis?u.createdAt.toMillis():+u.createdAt||0;if(!x||!t||u.guest||u.resmi||ekip.has(u.id))return;const y=o[x[0]]||(o[x[0]]=[0,0,0]);y[0]++;if(istGunKey(t)<bugun){y[1]++;if(x[1]>0)y[2]++}});
  const l=Object.entries(o).sort((x,y)=>!x[0]-!y[0]||y[1][0]-x[1][0]);
  return b+(l.length?`<table class="hn-tab"><thead><tr><th>Link</th><th>Gelen</th><th>Yeniden giren</th></tr></thead><tbody>${l.map(([k,y])=>`<tr><td><b>${esc(k?KAYNAK_AD[k]||k:"Linksiz gelen")}</b></td><td>${y[0]}</td><td>${y[1]?`${y[2]} / ${y[1]}`:"—"}</td></tr>`).join("")}</tbody></table>`:"")+`<p class="hint ym-not">Yeniden giren: üye olduğu günden sonraki bir günde siteye giren. Bugün üye olanlar bu sayıya girmez. 10 üyeden az getiren reklam için karar verme, sayı daha küçük.</p>`}

// ---- Reklam kaynakları: ?k=kod linkiyle gelen tekil kişi ve o koddan açılan hesap ----
const KAYNAK_AD=Object.fromEntries([...Array.from({length:12},(_,i)=>["b"+(i+1),"Burç sayfası "+(i+1)]),...Array.from({length:6},(_,i)=>["tt"+(i+1),"TikTok öne çıkarma "+(i+1)]),["fb1","Facebook grubu 1"],["fb2","Facebook grubu 2"],["fb3","Facebook grubu 3"],["ig","Kendi Instagram'ımız"],["r1","Reklam · Eşleşme Bölüm 1"],["r2","Reklam · Eşleşme Bölüm 2"],["r3","Reklam · Eşleşme Bölüm 3"],["r4","Reklam · Eşleşme Bölüm 4"],["r5","Meta · Eşleşme Bölüm 1"],["r6","Meta · Eşleşme Bölüm 2"],["r7","Meta · Eşleşme Vitrin"],["r8","Meta · Astrolog A5"],["r9","Meta · Astrolog A4"],["r10","Meta · Bölüm 2 (kadın seti)"],...Array.from({length:10},(_,i)=>["r"+(i+11),"Reklam "+(i+11)])]);
// ---- Panel bölümleri: 5 ana grup, altında sekmeler. Moderatör sadece Şikâyetler, Destek ve Doğrulama'yı görür ----
// Menü (12 Aralık 2026, ekip önerisi): altta 5 düğme. Az bakılanlar "Daha fazla"da; harcama, ayar, yetki sadece site sahibinde.
const ADM_GRUP=[
  {k:"ana",n:"Bugün",alt:[["ana","Bugün"]]},
  {k:"uyeler",n:"Topluluk",alt:[["uye","Üyeler"],["mod","Ekip"],["gorev","Kurucu görevleri"],["premium","Premiumlar"],["kelime","Kelimeler"],["silinen","Silinenler"]]},
  {k:"gelen",n:"Gelen",alt:[["gelen","Hepsi"],["sikayet","Şikâyet"],["anlat","Bize anlat"],["destek","Canlı destek"],["kapanan","Kapananlar"],["astro","Astrolog"],["dogru","Rozet"]]},
  {k:"duyuru",n:"Yayın",alt:[["duyuru","Duyuru"],["kural","Kural kartı"],["hikaye","Hikâyeler"],["paylasim","Paylaşım takvimi"],["fm","Kulis FM"],["oto","Otomatik"],["gecmis","Gönderilenler"]]},
  {k:"rakam",n:"Rakamlar",alt:[["rk_buyume","Büyüme"],["geridonen","Geri dönenler"],["rekorlar","Rekorlar"],["itirafkat","İtiraf katları"],["ist_etk","Etkileşim"],["rk_reklam","Reklam"],["harcama","Harcamalar"],["servis","Abonelikler"]]},
  {k:"sistem",n:"Sistem",alt:[["durum","Durum"],["ayar","Ayarlar"],["abildirim","Bildirimler"],["bot","Güvenlik"],["eposta","E-posta"],["hata","Hatalar"],["hiz","Açılış hızı"],["gunluk","Geliştirme"],["istek","İstekler"]]}];
// 13 Aralık 2026: panelin her yeri bütün yöneticilere açık (sahibe özel bölüm kalmadı). Sistem alt menüde değil, üstteki dişliden açılır.
const ADM_SAHIP=new Set();
const ADM_DAHA=[["Rakamlar",[["rk_buyume","Büyüme","yeni üye · ertesi gün dönen · ilk adımlar"],["geridonen","Geri dönenler","kaçı kalıyor · ne yapıyor · ne kadar duruyor"],["rk_reklam","Reklam ve kayıt","nereden geldiler · kayıt yolu · şehirler"],["ist_etk","Etkileşim","eşleşme · mesaj · perde · arama"]]],
  ["Şirket · sadece sen",[["harcama","Harcamalar","+ bir üye kaça geldi"],["servis","Abonelikler","servislerin bitiş tarihleri"],["gunluk","Yapılanlar","geliştirme günlüğü"],["istek","İstekler","geliştirme istekleri"]]],
  ["Ayarlar · sadece sen",[["durum","Site durumu","servisler, kotalar"],["hata","Hatalar",""],["hiz","Açılış hızı","telefon · tablet · bilgisayar"],["ayar","Site ayarları",""],["abildirim","Admin bildirimleri","telefonuna ne gelsin, kime gitsin"],["eposta","E-posta",""],["bot","Bot koruması",""]]]];
const ADM_ESKI={daha:"durum",huni:"rk_buyume",ist_gun:"rk_buyume",ist_ilk:"rk_buyume",ist_huni:"rk_reklam",ist_kay:"rk_reklam",ist_sehir:"rk_reklam"};
const admSvg=d=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const ADM_IC={
  astro:admSvg('<circle cx="12" cy="10.5" r="6.5"/><path d="M7 19.5h10M8.5 17l-.8 2.5M15.5 17l.8 2.5"/>'),
  ana:admSvg('<path d="M3 11l9-7 9 7"/><path d="M5 10v10h14V10"/>'),
  gelen:admSvg('<path d="M3 13l3-8h12l3 8"/><path d="M3 13v6h18v-6h-5l-1.5 2.5h-5L8 13z"/>'),
  duyuru:admSvg('<path d="M3 10v4h3l6 4V6L6 10z"/><path d="M16 9a4 4 0 0 1 0 6"/><path d="M19 6.5a7.5 7.5 0 0 1 0 11"/>'),
  rakam:admSvg('<path d="M4 20V10"/><path d="M10 20V4"/><path d="M16 20v-7"/><path d="M21 20H3"/>'),
  uyeler:admSvg('<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0"/><path d="M16 4.5a3.5 3.5 0 0 1 0 7"/><path d="M18 14a6 6 0 0 1 3.5 6"/>'),
  daha:admSvg('<path d="M4 7h16"/><path d="M4 12h16"/><path d="M4 17h16"/>'),
  dash:admSvg('<rect x="3" y="3" width="7.5" height="9" rx="1.8"/><rect x="13.5" y="3" width="7.5" height="5" rx="1.8"/><rect x="13.5" y="11" width="7.5" height="10" rx="1.8"/><rect x="3" y="15" width="7.5" height="6" rx="1.8"/>'),istat:admSvg('<path d="M4 20V10"/><path d="M10 20V4"/><path d="M16 20v-7"/><path d="M22 20H2"/>'),uyeler:admSvg('<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0"/><path d="M16 4.5a3.5 3.5 0 0 1 0 7"/><path d="M18 14a6 6 0 0 1 3.5 6"/>'),
  guvenlik:admSvg('<path d="M12 3l8 3v6c0 4.5-3.4 8.2-8 9-4.6-.8-8-4.5-8-9V6z"/><path d="M9 12l2 2 4-4"/>'),
  destek:admSvg('<path d="M21 12a8 8 0 0 1-11.6 7.1L4 20.5l1.4-4.6A8 8 0 1 1 21 12z"/>'),
  iletisim:admSvg('<rect x="3" y="5" width="18" height="14" rx="2.5"/><path d="M3.5 6.5L12 13l8.5-6.5"/>'),
  sistem:admSvg('<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>')};

// ---- Sistem > Ayarlar: site anahtarları ve yedek (Brevo) mail anahtarı ----
function ayarHTML(t){
  setTimeout(ayarBagla,0);
  const sat=(id,b,acik,acikY,kapaliY)=>`<div class="ac-adm"><span><b>${b}</b><small>${acik?acikY:kapaliY}</small></span><button class="btn ${acik?"line":""} sm" id="${id}">${acik?"Kapat":"Aç"}</button></div>`;
  const hepsi=LS("kulis_adm_hepsi",true);
  if(t==="bot")return `<p class="hint ym-ac">Sunucuya gelen isteklerin gerçekten Kulis'ten gelip gelmediğini sayar. Jetonsuzlar %1'in altına inmeden engellemeyi açma.</p><div id="ackKutu"><p class="hint" style="margin:0">Yükleniyor…</p></div>`;
  if(t==="eposta")return `<p class="hint ym-ac">Mailler "Kulis" &lt;Bildirim@kulistr.com&gt; adresinden Hostinger ile gidiyor. Buradaki Brevo anahtarı sadece yedek: Hostinger hata verirse mailler Brevo'dan çıkar. Anahtar sunucuda saklanır, kimseye (sana da) geri gösterilmez.</p>
    <input id="mlKey" class="city-search" type="password" autocomplete="off" placeholder="Yedek mail anahtarı (Brevo)" style="width:100%;padding:11px 12px">
    <input id="mlGon" class="city-search" type="email" autocomplete="off" value="Bildirim@kulistr.com" readonly style="width:100%;padding:11px 12px;margin-top:8px;opacity:.7" aria-label="Gönderen adresi (sabit)">
    <div class="adm-iki"><button class="btn line" id="mlKaydet">Yedek anahtarı kaydet</button><button class="btn line" id="mlDene">Bana deneme maili at</button></div>`;
  return `<h3 class="ayar-h" style="margin-top:0">Site</h3>
    ${sat("acAnahtar","Açılış dönemi: herkese ücretsiz Premium",R.acilis,"Açık: herkes her şeyi ücretsiz kullanıyor","Kapalı: ücretsiz sınırlar ve Premium satışı geçerli")}
    ${sat("hgAnahtar","Herkes herkesin itirafını görsün",R.herkesGorsun,"Açık: kadın ve erkek bütün üyeler akışta bütün itirafları görüyor (Eşleş yine karşı cins)","Kapalı: üyeler akışta sadece karşı cinsin itiraflarını görüyor")}
    <h3 class="ayar-h">Sadece senin görünümün</h3>
    ${sat("admHepsi","Akışta herkesin itiraflarını gör",hepsi,"Açık: kadın ve erkek, bütün itirafları görüyorsun","Kapalı: sıradan bir üye gibi sadece karşı cinsin itiraflarını görüyorsun")}`;
}
// ---- Sistem > Durum: her şeyin tek bakışta hali; satıra dokununca ilgili sekme açılır ----
const GCP_DENEME_BITIS=Date.UTC(2027,1,21);
function durumHTML(errs){
  if(!R.mailP&&!R.mailPY){R.mailPY=true;KDB.mailPanel().then(d=>{R.mailP=d;R.mailPY=false;if($("#adm.open")&&ADM.tab==="durum")openAdminRemote()}).catch(e=>{R.mailPY=false;R.mailP={hata:String(e.message||e.code)}})}
  if(R.ackD===undefined&&!R.ackY){R.ackY=true;KDB.adminAppCheck().then(d=>{R.ackD=d;R.ackY=false;if($("#adm.open")&&ADM.tab==="durum")openAdminRemote()}).catch(()=>{R.ackD=null;R.ackY=false})}
  const p=R.mailP,s=p&&p.sayac||{top:0},ack=R.ackD;
  let ackY="…",ackS="yükleniyor",ackW=0;
  if(ack){const top=ack.gunler.reduce((a,g)=>({ok:a.ok+g.ok,eksik:a.eksik+g.eksik}),{ok:0,eksik:0}),hep=top.ok+top.eksik;ackW=hep?Math.round(top.ok*100/hep):0;ackY="%"+ackW;ackS=ack.zorla?"engelleme açık":"zorunlu değil"}
  else if(ack===null){ackY="—";ackS="okunamadı"}
  const sonH=errs.reduce((a,e)=>Math.max(a,e.ts||0),0);
  const gun=Math.max(0,Math.ceil((GCP_DENEME_BITIS-Date.now())/864e5));
  const satir=(git,b,k,sag,alt,bar,renk)=>`<button class="ym-sat" data-admt="${git}"><span class="ym-st"><b>${b}</b><small>${k}</small>${bar!=null?`<i class="ym-bar"><i style="width:${Math.max(2,Math.min(100,bar))}%${renk?";background:"+renk:""}"></i></i>`:""}</span><span class="ym-sn"><b class="${sag[1]||""}">${sag[0]}</b>${alt?`<small>${alt}</small>`:""}</span></button>`;
  const ver=(document.querySelector('meta[name="kulis-ver"]')||{}).content||"—";
  return `<p class="hint ym-ac">Her şeyin tek bakışta durumu. Bir satıra dokununca ilgili sekme açılır.</p>
  <div class="ym-kart">
    ${satir("ayar","Açılış dönemi","Herkese ücretsiz Premium",[R.acilis?"Açık":"Kapalı",R.acilis?"ym-y":"ym-s"])}
    ${satir("ayar","Herkes herkesi görsün",R.herkesGorsun?"Akışta cinsiyet ayrımı yok, Eşleş karşı cins":"Akışta sadece karşı cins",[R.herkesGorsun?"Açık":"Kapalı",R.herkesGorsun?"ym-y":"ym-s"])}
    ${satir("eposta","E-posta kotası",p&&p.hata?"Okunamadı":p&&!p.ayarli?"Mail ayarı yok":(p&&p.yol||"Mail")+" · bugün",[p&&!p.hata?`${s.top} / ${p.tavan||900}`:"…"],p&&p.tavan?"%"+Math.round(s.top*100/p.tavan):"",p&&p.tavan?s.top*100/p.tavan:null)}
    ${satir("bot","Bot koruması","Son 7 gün jetonlu istek",[ackY],ackS,ack?ackW:null,"#2CA98A")}
    ${satir("hata","Hatalar","Kullanıcı tarayıcılarından",[errs.length?errs.length+" kayıt":"Yok",errs.length?"ym-k":"ym-y"],sonH?"son: "+relTime(sonH):"")}
    ${satir("durum","Site sürümü","Şu an açık olan",[esc(ver)])}
  </div>
  <h3 class="ym-h">Ücretli servis uyarıları</h3>
  <div class="ym-kart">${satir("durum","Google Cloud ücretsiz deneme","21 Şubat 2027'de bitiyor, ondan sonra kullanım ücretli",[gun+" gün",gun<30?"ym-k":""])}</div>`;
}
// App Check: son 7 günde sunucu çağrılarının kaçında "gerçek Kulis" jetonu vardı; zorunluluk anahtarı
function ackCiz(d){
  const k=$("#ackKutu");if(!k)return;
  if(!d){k.innerHTML=`<p class="hint" style="margin:0">Durum alınamadı.</p>`;return}
  const top=d.gunler.reduce((a,g)=>({ok:a.ok+g.ok,eksik:a.eksik+g.eksik}),{ok:0,eksik:0}),hep=top.ok+top.eksik,yuz=hep?Math.round(top.ok*100/hep):0;
  const fn={};d.gunler.forEach(g=>Object.entries(g.fn||{}).forEach(([a,n])=>fn[a]=(fn[a]||0)+n));
  const enCok=Object.entries(fn).sort((a,b)=>b[1]-a[1]).slice(0,4).map(([a,n])=>`${esc(a)} ${n}`).join(", ");
  k.innerHTML=`<div class="ac-adm"><span><b>Doğrulanmayan istekleri engelle</b><small>${d.zorla?"Açık: Kulis'ten geldiği doğrulanmayan istekler reddediliyor":"Kapalı: kimse engellenmiyor, sadece sayılıyor"}</small></span><button class="btn ${d.zorla?"line":""} sm" id="ackAnahtar">${d.zorla?"Kapat":"Aç"}</button></div>
    <p class="hint" style="margin:6px 0 0">Son 7 gün: ${hep} istek, <b>%${yuz}</b> doğrulanmış, ${top.eksik} tanesi doğrulanmadı.${enCok?` En çok doğrulanmayan: ${enCok}.`:""} Doğrulanmayanlar %1'in altına inmeden açma, gerçek üyeler de takılabilir.</p>`;
  const b=$("#ackAnahtar");if(b)b.onclick=async()=>{const yeni=!d.zorla;
    if(!confirm(yeni?`Doğrulanmayan istekler engellensin mi?\n\nSon 7 günde isteklerin %${100-yuz}'i doğrulanmadı. Bunlar artık reddedilir. Sorun çıkarsa buradan hemen kapatabilirsin.`:"Engelleme kapansın mı?\n\nBu istekler yine kabul edilir, sadece sayılır."))return;
    b.disabled=true;try{ackCiz((await KDB.adminAppCheck(yeni)));toast(yeni?"Bot koruması açık":"Bot koruması kapalı")}catch(e){b.disabled=false;toast("Değiştirilemedi: "+(e.code||e.message))}};
}
function ayarBagla(){
  {const k=$("#ackKutu");if(k&&!k.dataset.b){k.dataset.b=1;KDB.adminAppCheck().then(ackCiz).catch(()=>ackCiz(null))}}
  const h=$("#admHepsi");if(h&&!h.dataset.b){h.dataset.b=1;h.onclick=()=>{LSset("kulis_adm_hepsi",!LS("kulis_adm_hepsi",true));openAdminRemote();rerender();toast(LS("kulis_adm_hepsi",true)?"Artık bütün itirafları görüyorsun":"Sıradan üye görünümüne geçtin")}}
  const g=$("#hgAnahtar");if(g&&!g.dataset.b){g.dataset.b=1;g.onclick=async()=>{const yeni=!R.herkesGorsun;
    if(!confirm(yeni?"Herkes herkesin itirafını görsün mü?\n\nAkışta kadın ve erkek bütün üyeler bütün itirafları görür. Eşleş yine sadece karşı cinsle.":"Ayrım geri gelsin mi?\n\nÜyeler akışta yine sadece karşı cinsin itiraflarını görür."))return;
    g.disabled=true;try{await KDB.setHerkesGorsun(yeni);R.herkesGorsun=yeni;toast(yeni?"Artık herkes herkesi görüyor":"Akışta cinsiyet ayrımı geri geldi");openAdminRemote();rerender()}catch(e){toast("Değiştirilemedi: "+(e.code||e.message))}finally{g.disabled=false}}}
  const a=$("#acAnahtar");if(a&&!a.dataset.b){a.dataset.b=1;a.onclick=async()=>{const yeni=!R.acilis;
    if(!confirm(yeni?"Açılış dönemi açılsın mı?\n\nHerkes Kulis Tam gibi kullanır: sınırsız mesaj, arama, Eşleş. Premium satış ekranları gizlenir.":"Açılış dönemi kapansın mı?\n\nÜcretsiz sınırlar geri gelir, Premium satışı yeniden görünür."))return;
    a.disabled=true;try{await KDB.setAcilis(yeni);toast(yeni?"Açılış dönemi açık":"Açılış dönemi kapandı")}catch(e){toast("Değiştirilemedi: "+(e.code||e.message))}finally{a.disabled=false}}}
  const k=$("#mlKaydet");if(k&&!k.dataset.b){k.dataset.b=1;k.onclick=async()=>{const key=$("#mlKey").value.trim(),gn=$("#mlGon").value.trim().toLowerCase();
    if(key.length<20){toast("Önce Brevo API anahtarını yapıştır");return}if(!/^[^@ ]+@kulistr\.com$/.test(gn)){toast("Gönderen adresi @kulistr.com ile bitmeli");return}
    k.disabled=true;try{await KDB.mailAyarla(key,gn);$("#mlKey").value="";R.mailP=null;toast("Kaydedildi. Şimdi kendine deneme maili at")}catch(e){toast("Kaydedilemedi: "+(e.code||e.message))}finally{k.disabled=false}}}
  const d=$("#mlDene");if(d&&!d.dataset.b){d.dataset.b=1;d.onclick=async()=>{d.disabled=true;try{const r=await KDB.mailDeneme();toast(`Deneme maili ${r.to} adresine gönderildi, gelen kutusuna (ve spam'e) bak`)}catch(e){const c=String(e.message||e.code||"");toast(c.includes("ayarsiz")?"Önce Brevo anahtarını kaydet":"Gönderilemedi: "+c.slice(0,140))}finally{d.disabled=false}}}
}

// ---- İletişim > Gönder: kime (kendime / bir kişiye / herkese), kanal (bildirim / mail / ikisi), konu, metin, önizleme ----
const MAIL_SONUC={gitti:"Mail de gitti.",kapali:"Mail gitmedi: bu kişi e-posta bildirimlerini kapatmış.","eposta-yok":"Mail gitmedi: doğrulanmış e-postası yok.",ayarsiz:"Mail gitmedi: mail ayarı yok (Sistem → E-posta).",banli:"Mail gitmedi: kişi banlı.",kota:"Mail gitmedi: bugünkü mail sınırı doldu.",hata:"Mail gönderilemedi, sonra tekrar dene."};
const duyPencere=()=>ADM.kime==="kadin"&&(ADM.kanal||"bildirim")!=="mail"&&ADM.duyPen!==false;
const duyBaslik=()=>duyPencere()?"Herkes için özgür, kadınlar için güvenli 💜":"Kulis";// sunucudaki KADIN_BASLIK ile aynı
function duyuruHTML(){
  setTimeout(duyuruBagla,0);
  
  const kime=ADM.kime||"kisi",kanal=kime==="android"?"bildirim":(ADM.kanal||"bildirim"),mailVar=kanal!=="bildirim",bildVar=kanal!=="mail",max=bildVar?180:600;
  const seg=(ad,sec,l)=>`<div class="seg3 duy-seg" role="radiogroup" aria-label="${ad}">${l.map(([k,n])=>`<button role="radio" data-${ad==="Kime"?"kime":"kanal"}="${k}" aria-checked="${sec===k}" class="${sec===k?"on":""}">${n}</button>`).join("")}</div>`;
  return `<div class="duy-form">
    <label class="duy-l">Kime</label>${seg("Kime",kime,[["deneme","Kendime dene"],["kisi","Bir kişiye"],...(R.admin?[["herkes","Herkese"],["kadin","Kadınlara"],["android","Android web"]]:[])])}
    <div id="duyKisiAlan" ${kime==="kisi"?"":"hidden"}><div id="duySecili"></div>
      <input id="duyAra" class="city-search" type="search" placeholder="Takma adla ara" autocomplete="off" style="width:100%;padding:11px 12px;margin-top:8px">
      <div id="duyListe" class="duy-liste"></div></div>
    ${kime==="android"?`<p class="hint duy-acik">Android telefondan tarayıcıyla bildirime kayıtlı olup Kulis uygulamasını henüz kurmamış üyelere gider. Bildirime dokunan kişide "Google Play'den indir" penceresi açılır. iPhone, bilgisayar ve uygulamayı kuranlar almaz. Sadece bildirim olarak gider.</p>
    <label class="duy-play"><input type="checkbox" id="duyPlayDene"> Önce kendime dene (bildirime dokununca indirme penceresi açılsın)</label>`:`<label class="duy-l">Nasıl gitsin?</label>${seg("Kanal",kanal,[["bildirim","Bildirim"],["mail","Mail"],["ikisi","İkisi de"]])}`}
    ${kime==="kadin"&&bildVar?`<label class="duy-play"><input type="checkbox" id="duyPen" ${ADM.duyPen===false?"":"checked"}> Dokununca “Herkes için özgür, kadınlar için güvenli” penceresi açılsın</label><button type="button" class="btn line wide" id="duyPenDene" style="margin:8px 0">Önce bana gönder</button>`:""}
    <p class="hint duy-acik" ${kime==="android"?"hidden":""}>${kanal==="bildirim"?"Uygulamadaki bildirimlere düşer, bildirime izin verenlerin telefonuna da gider."+(kime==="herkes"&&R.bdDurum?` Şu an ${Object.values(R.bdDurum).filter(x=>x&&x.acik).length} üyenin telefon bildirimi açık.`:""):kanal==="mail"?"Sadece mail gider. Doğrulanmış e-postası olan ve mailleri kapatmamış üyelere.":"Hem bildirim hem mail gider."}${kime==="herkes"&&mailVar?" Herkese mail tek seferde en fazla 250 kişiye gider, mailler yavaş yavaş (saniyede bir) çıkar; spam'e düşmemek için.":""}</p>
    ${mailVar?`<label class="duy-l" for="duyKonu">Mail konusu</label><input id="duyKonu" class="city-search" maxlength="80" placeholder="Örnek: Kulis'e yeni özellik geldi" value="${esc(ADM.duyKonu||"")}" style="width:100%;padding:11px 12px">`:""}
    <label class="duy-l" for="duyMetin">Metin</label>
    <textarea id="duyMetin" class="city-search" rows="${bildVar?3:6}" maxlength="${max}" placeholder="Örnek: Bu akşamın sorusu geldi: En son ne zaman ağladın? Gel cevapla 👀" style="width:100%;resize:vertical;padding:12px;font:inherit">${esc((ADM.duyMetin||"").slice(0,max))}</textarea>
    <div class="duy-say"><span>${bildVar?`Bildirim başlığı: "${duyBaslik()}"`:"Mailde satır atlayabilirsin"}</span><span id="duySay">0/${max}</span></div>
    <label class="duy-l">${kanal==="mail"?"Önizleme":"Telefonda böyle görünecek"}</label><div id="duyOniz" class="duy-oniz"></div>
    <button class="btn wide" id="duyGo" style="margin-top:14px">Gönder</button></div>`;
}
function duyuruOniz(){
  const o=$("#duyOniz");if(!o)return;const kanal=ADM.kanal||"bildirim",m=ADM.duyMetin||"",k=ADM.duyKonu||"Kulis'ten haber var";
  const bos=`<i class="muted">Metni yazınca burada görünecek</i>`;
  const sa=new Date().toLocaleTimeString("tr-TR",{timeZone:TRZ,hour:"2-digit",minute:"2-digit"});
  o.innerHTML=(kanal!=="mail"?`<div class="ym-tel"><div class="ym-saat">${sa}</div><div class="oz-bild"><span class="oz-ik">K<i>.</i></span><span><b>${duyBaslik()}</b><small>${m?esc(m.slice(0,180)):bos}</small></span><em>şimdi</em></div></div>`:"")+
    (kanal!=="bildirim"?`<div class="oz-mail"><small>Kimden: Kulis &lt;${esc((R.mailP&&R.mailP.gonderen)||"bildirim@kulistr.com")}&gt;</small><b>${esc(k)}</b><div class="oz-kart"><i>Kulis<span>.</span></i><strong>${esc(k)}</strong><p>${m?esc(m).replace(/\n/g,"<br>"):bos}</p><span class="oz-btn">Kulis'i aç</span></div></div>`:"");
}
function duyuruBagla(){
  const t=$("#duyMetin");if(!t||t.dataset.bagli)return;t.dataset.bagli=1;
  if(!R.mailP&&!R.mailPY&&R.admin){R.mailPY=true;KDB.mailPanel().then(d=>{R.mailP=d;R.mailPY=false;duyuruOniz()}).catch(()=>{R.mailPY=false})}
  const sayac=()=>{$("#duySay").textContent=t.value.length+"/"+t.maxLength};
  const kime=ADM.kime||"kisi",kanal=kime==="android"?"bildirim":(ADM.kanal||"bildirim");
  const pd=()=>kime==="android"&&$("#duyPlayDene")&&$("#duyPlayDene").checked;
  const dugme=()=>{const b=$("#duyGo");if(!b)return;const s=admUsers().find(u=>u.uid===ADM.duyUid);
    const n=admUsers().length;b.textContent=kime==="android"?(pd()?"Bana dene":"Android web'dekilere gönder"):kime==="deneme"?"Bana gönder":kime==="kisi"?(s?`${s.n} kişisine gönder`:"Önce kişiyi seç"):kime==="kadin"?`Kadınlara gönder (${admUsers().filter(u=>u.g==="Kadın").length} üye)`:`Herkese gönder (${n} üye)`;b.disabled=kime==="kisi"&&!s};
  if($("#duyPlayDene"))$("#duyPlayDene").onchange=dugme;
  if($("#duyPen"))$("#duyPen").onchange=e=>{ADM.duyPen=e.target.checked;openAdminRemote()};
  if($("#duyPenDene"))$("#duyPenDene").onclick=async e=>{const b=e.currentTarget,m=t.value.trim();if(m.length<3){toast("Önce metni yaz");return}b.disabled=true;
    try{await KDB.duyuru(m,"deneme",null,"bildirim","",false,duyPencere());toast("Sana gönderildi, bildirimlerine bak.")}catch(x){toast("Gönderilemedi: "+(x.code||x.message))}finally{b.disabled=false}};
  t.oninput=()=>{ADM.duyMetin=t.value;sayac();duyuruOniz()};sayac();duyuruOniz();
  const kn=$("#duyKonu");if(kn)kn.oninput=()=>{ADM.duyKonu=kn.value;duyuruOniz()};
  document.querySelectorAll("[data-kime]").forEach(b=>b.onclick=()=>{ADM.kime=b.dataset.kime;openAdminRemote()});
  document.querySelectorAll("[data-kanal]").forEach(b=>b.onclick=()=>{ADM.kanal=b.dataset.kanal;openAdminRemote()});
  ADM.duyKisiCb=dugme;dugme();
  $("#duyGo").onclick=async e=>{const btn=e.currentTarget,m=t.value.trim(),konu=(kn&&kn.value.trim())||"";
    if(m.length<3){toast("Önce metni yaz");return}
    const kisi=kime==="kisi"?admUsers().find(u=>u.uid===ADM.duyUid):null;
    if(kime==="kisi"&&!kisi){toast("Önce kişiyi seç");return}
    const nasil={bildirim:"bildirim olarak",mail:"mail olarak",ikisi:"hem bildirim hem mail olarak"}[kanal];
    if(kime==="herkes"){if(!R.admin){toast("Herkese duyuruyu yöneticiler gönderebilir");return}
      const n=admUsers().length;if(!(await admYazOnay(`${n} kişiye gidecek`,`Bu metin bütün üyelere ${nasil} gidecek, geri alınamaz:\n\n“${m}”\n\nEmin olmak için aşağıya GÖNDER yaz.`,"GÖNDER",`${n} kişiye gönder`)))return}
    if(kime==="kadin"){const n=admUsers().filter(u=>u.g==="Kadın").length;if(!(await admYazOnay(`${n} kadın üyeye gidecek`,`Bu metin sadece kadın üyelere ${nasil} gidecek, geri alınamaz:\n\n“${m}”\n\nEmin olmak için aşağıya GÖNDER yaz.`,"GÖNDER",`${n} kişiye gönder`)))return}
    if(kime==="android"&&pd()){btn.disabled=true;try{await KDB.duyuru(m,"deneme",null,"bildirim","",true);toast("Sana gönderildi. Bildirime dokununca indirme penceresi açılır (Android tarayıcıda).")}catch(e){toast("Gönderilemedi: "+(e.code||e.message))}finally{btn.disabled=false;dugme()}return}
    if(kime==="android"&&!(await admYazOnay("Android web'dekilere gidecek",`Bu bildirim, Android telefondan tarayıcıyla bildirime kayıtlı olup uygulamayı kurmamış üyelere gidecek, geri alınamaz:\n\n“${m}”\n\nEmin olmak için aşağıya GÖNDER yaz.`,"GÖNDER","Gönder")))return;
    if(kime==="kisi"&&!confirm(`Bu metin sadece ${kisi.n} adlı üyeye ${nasil} gidecek:\n\n"${m}"\n\nGönderilsin mi?`))return;
    btn.disabled=true;btn.textContent="Gönderiliyor…";
    try{const r=await KDB.duyuru(m,kime,kisi&&kisi.uid,kanal,konu,false,duyPencere());const mt=r&&r.mail?" "+(MAIL_SONUC[r.mail]||""):"";
      let msg;
      if(kime==="deneme")msg=(kanal==="mail"?"Mail sana gönderildi.":"Sana gönderildi, bildirimlerine bak.")+(kanal==="ikisi"?mt:kanal==="mail"&&r.mail!=="gitti"?" "+(MAIL_SONUC[r.mail]||""):"");
      else if(kime==="kisi")msg=(kanal==="mail"?`${kisi.n}: `+(MAIL_SONUC[r.mail]||"").replace("Mail de gitti.","mail gitti."):(r.telefon?`${kisi.n} kişisine gönderildi, telefonuna da gitti.`:`${kisi.n} kişisine gönderildi. Telefonu bildirime kayıtlı değil, uygulamayı açınca görecek.`)+(kanal==="ikisi"?mt:""));
      else if(kime==="android")msg=`${r.gitti} kişiye gitti (Android web'de olup uygulamayı kurmamış üyeler).`;
      else msg=(kanal!=="mail"?`${r.gitti} kişiye bildirim gitti.`:"")+(r.mailGitti!=null?` ${r.mailGitti} kişiye mail gitti.${r.mailDoldu?" Mail sınırına gelindi, kalanlara gitmedi.":""}`:"");
      toast(msg.trim());
      if(kime!=="deneme"){ADM.duyMetin="";ADM.duyKonu="";R.duyG=null;R.mailP=null;openAdminRemote()}}
    catch(e){toast("Gönderilemedi: "+(e.code||e.message))}finally{btn.disabled=false;dugme()}};
  duyuruKisiCiz();
}

// ---- İletişim > Geçmiş ----
const DUY_SAYAC_BAS=Date.UTC(2026,11,11,18,0);// açılma sayacı bu andan sonraki duyurular için tutuluyor
function gecmisHTML(){
  if(!R.duyG&&!R.duyY){R.duyY=true;KDB.duyuruGecmis().then(l=>{R.duyG=l;R.duyY=false;if($("#adm.open")&&ADM.tab==="gecmis")openAdminRemote()}).catch(()=>{R.duyG=[];R.duyY=false})}
  if(!R.duyG)return `<p class="hint">Yükleniyor…</p>`;
  const l=R.duyG,KN={bildirim:"Bildirim",mail:"Mail",ikisi:"Bildirim + mail"};
  return l.length?`<div class="ym-tl">`+l.map(d=>{const kanal=d.kanal||(d.mail?"ikisi":"bildirim");
    return `<div class="adm-rep ym-tli ym-kn-${kanal}"><div class="adm-rh"><span class="adm-k">${KN[kanal]}</span><b>${d.hedef?esc(d.hedefN||"bir kişi"):"Herkes ("+d.kisi+")"}</b><small>${relTime(d.ts)}</small></div>${d.konu?`<p style="margin:4px 0 0;font-weight:700">${esc(d.konu)}</p>`:""}<p style="margin:4px 0 0;white-space:pre-line">${esc(d.metin)}</p>${d.hedef&&d.mail?`<small class="adm-st">${esc((MAIL_SONUC[d.mail]||d.mail).replace("Mail de gitti.","Mail gitti."))}</small>`:d.mailGitti!=null?`<small class="adm-st">${d.mailGitti} kişiye mail gitti</small>`:""}${d.ts>=DUY_SAYAC_BAS?`<div class="ym-tsn">${kanal!=="mail"?`<span><b>${d.acildi_bildirim||0}</b> kişi bildirime dokundu</span>`:""}${kanal!=="bildirim"?`<span><b>${d.acildi_mail||0}</b> kişi maildeki linke bastı</span>`:""}</div>`:""}</div>`}).join("")+`</div>`
    :`<p class="muted" style="font-size:14px;padding:18px 4px">Henüz bir şey gönderilmedi.</p>`;
}

// ---- İletişim > Otomatik: Hatırlatma, Kulis Saati, Tekrar keşfet ----
const OTO_KART=[
  {k:"anlik",n:"Bildirim mailleri",ne:"Gelişme oldukça, anında",kime:"Yeni mesaj, mesaj isteği, eşleşme, beğeni, süper beğeni, yorum, anonim soru, cevapsız arama ve perde olduğunda o kişiye. O an sitedeyse gitmez, bildirimi orada görüyor. Mailde kimin yazdığı ve ne yazdığı görünmez.",sik:"Kişi başı günde en fazla 1 (tür fark etmez). Mail konusu sade: \"Kulis'te yeni bildirimin var\"; ayrıntı mailin içinde."},
  {k:"ks",n:"Kulis Saati",ne:"Pazartesi, çarşamba, cuma 20:30",kime:"Son 90 günde girmiş ama o gün henüz girmemiş üyeler. Üst üste 8 davete gelmeyene 2 hafta gitmez.",sik:"Haftada en fazla 3. Bir akşamda en fazla 150 mail."},
  {k:"seri",n:"Hoş geldin, geri çağırma, Android",ne:"Kendiliğinden, kişiye göre",kime:"Hoş geldin: profilini açana 1 saat sonra, 3. gün hâlâ itirafı yoksa bir tane daha (kadınlara gizliliği öne çıkaran metin). Geri çağırma: 14 gündür girmeyene 1, 30 gün sonra son 1. Android: telefonundan tarayıcıyla girip uygulamayı kurmayana tek seferlik.",sik:"Her mail kişi başı bir kez. Turda en fazla 40."}];
function otoHTML(){
  if(!R.mailP&&!R.mailPY){R.mailPY=true;KDB.mailPanel().then(d=>{R.mailP=d;R.mailPY=false;if($("#adm.open")&&ADM.tab==="oto")openAdminRemote()}).catch(e=>{R.mailPY=false;R.mailP={hata:String(e.message||e.code)};if($("#adm.open")&&ADM.tab==="oto")openAdminRemote()})}
  setTimeout(otoBagla,0);
  const p=R.mailP;
  if(!p)return `<p class="hint">Yükleniyor…</p>`;
  if(p.hata)return `<p class="hint">Mail durumu okunamadı: ${esc(p.hata)}</p><button class="dice" id="otoYenile">Tekrar dene</button>`;
  const s=p.sayac||{top:0,oto:0};
  return `<div class="oto-ust"><span><b>${p.ayarli?"Mail hazır"+(p.yol?" ("+p.yol+")":""):"Mail ayarı yok"}</b><small>${p.ayarli?`Son 24 saatte ${(p.son24||s).top}/${p.tavan} mail gitti, ${(p.son24||s).oto}/${p.otoTavan} tanesi otomatik. Bugün: ${s.top}.`:"Önce Sistem → E-posta'dan anahtarı kaydet."}</small></span><button class="dice" id="otoYenile">Yenile</button></div>
    <p class="hint" style="margin:0 0 12px">Banlıya ve mailleri kapatana gitmez. Her mailin altında tek tıkla çıkma linki var. Mailler "Kulis" &lt;Bildirim@kulistr.com&gt; adresinden Hostinger ile gider (sorun olursa Brevo yedek). Son 24 saatte en fazla 900 mail; otomatik mailler en fazla 400 harcar, giriş kodları için her zaman yer kalır. Geri dönen (adresi olmayan) maillerin adresine bir daha bildirim gitmez.</p>
    ${OTO_KART.map(c=>{const acik=p.oto&&p.oto[c.k],r=p.rapor&&p.rapor[c.k],o=p.ornek&&p.ornek[c.k];
      return `<div class="oto-k ${acik?"acik":""}"><div class="oto-b"><span><b>${c.n}</b><small>${c.ne}</small></span>
        <button class="set-row oto-sw" data-oto="${c.k}" role="switch" aria-checked="${!!acik}" aria-label="${c.n} ${acik?"açık":"kapalı"}" ${p.ayarli?"":"disabled"}><i class="tgl"><i></i></i></button></div>
        <p><b>Kime:</b> ${c.kime}</p><p><b>Sıklık:</b> ${c.sik}</p>
        ${o?`<div class="oto-oz"><small>Örnek mail</small><strong>${esc(o.konu)}</strong><span>${esc(o.metin)}</span></div>`:""}
        <div class="oto-alt"><small>${c.k==="anlik"?"Her bildirimle tek tek gider":c.k==="seri"?"Yarım saatte bir (hoş geldin) ve her akşam 19:10'da (geri çağırma, Android) kendiliğinden çalışır":r?`Son çalışma ${relTime(r.ts)}: ${r.gitti} kişiye gitti${r.aday>r.gitti?` (${r.aday} uygun kişi)`:""}${r.not==="kota"?", günlük sınır doldu":r.not==="tavan"?", 150 sınırına gelindi":""}`:"Henüz çalışmadı"}</small>${c.k==="seri"?"":`<button class="dice" data-otoor="${c.k}" ${p.ayarli?"":"disabled"}>Bana örnek gönder</button>`}</div></div>`}).join("")}`;
}
function otoBagla(){
  const y=$("#otoYenile");if(y&&!y.dataset.b){y.dataset.b=1;y.onclick=()=>{R.mailP=null;openAdminRemote()}}
  document.querySelectorAll("[data-oto]").forEach(b=>{if(b.dataset.b)return;b.dataset.b=1;b.onclick=async()=>{const tur=b.dataset.oto,acik=b.getAttribute("aria-checked")!=="true",c=OTO_KART.find(x=>x.k===tur);
    b.disabled=true;try{R.mailP=await KDB.mailPanel({islem:"oto",tur,acik});toast(`${c.n} maili ${acik?"açıldı":"kapandı"}`);openAdminRemote()}catch(e){b.disabled=false;toast("Değiştirilemedi: "+(e.code||e.message))}}});
  document.querySelectorAll("[data-otoor]").forEach(b=>{if(b.dataset.b)return;b.dataset.b=1;b.onclick=async()=>{b.disabled=true;try{const r=await KDB.mailPanel({islem:"ornek",tur:b.dataset.otoor});toast(`Örnek mail ${r.to} adresine gitti`)}catch(e){toast("Gönderilemedi: "+String(e.message||e.code).slice(0,120))}finally{b.disabled=false}}});
}
function duyuruKisiCiz(){
  const ara=$("#duyAra"),liste=$("#duyListe"),sec=$("#duySecili");if(!ara||!liste)return;
  const tum=admUsers().filter(u=>!u.me).sort((a,b)=>b.seen-a.seen);
  const s=tum.find(u=>u.uid===ADM.duyUid);
  sec.innerHTML=s?`<div class="duy-sec"><span class="au-av" style="background:${esc(s.c||"#7CC4FF")};width:34px;height:34px">${esc((s.n||"?").charAt(0).toLocaleUpperCase("tr"))}</span><span><b>${esc(s.n||"İsimsiz")}</b><small>${s.seen?"Son görülme "+relTime(s.seen):""}</small></span><button class="ib" id="duySecX" aria-label="Seçimi kaldır">${IC.close}</button></div>`:"";
  const sx=$("#duySecX");if(sx)sx.onclick=()=>{ADM.duyUid=null;duyuruKisiCiz()};
  ara.style.display=s?"none":"";
  const ciz=()=>{if(s){liste.innerHTML="";return}
    const q=ara.value.trim().toLocaleLowerCase("tr");
    const l=tum.filter(u=>!q||(u.n||"").toLocaleLowerCase("tr").includes(q)).slice(0,30);
    liste.innerHTML=l.length?l.map(u=>`<button class="duy-k" data-duyu="${u.uid}"><span class="au-av" style="background:${esc(u.c||"#7CC4FF")};width:30px;height:30px">${esc((u.n||"?").charAt(0).toLocaleUpperCase("tr"))}</span><span><b>${esc(u.n||"İsimsiz")}</b><small>${u.seen?relTime(u.seen):""}</small></span></button>`).join(""):`<p class="hint">Bu adla üye yok.</p>`;
    liste.querySelectorAll("[data-duyu]").forEach(b=>b.onclick=()=>{ADM.duyUid=b.dataset.duyu;duyuruKisiCiz()})};
  ara.oninput=ciz;ciz();if(ADM.duyKisiCb)ADM.duyKisiCb();
}

// ---- Selfie doğrulama: bekleyen başvurular, selfie ve perde arkasındaki profil fotoğrafı yan yana ----
function dogrulamaHTML(){
  if(!R.dgBek&&!R.dgYuk){R.dgYuk=true;KDB.dogrulamaBekleyen().then(l=>{R.dgBek=l;R.dgYuk=false;if($("#adm.open")&&ADM.tab==="dogru")openAdminRemote()}).catch(e=>{R.dgYuk=false;R.dgBek=[];toast("Başvurular okunamadı: "+(e.code||e.message))})}
  setTimeout(dogrulamaBagla,0);
  const l=R.dgBek||[];
  if(!R.dgBek)return `<p class="hint">Yükleniyor…</p>`;
  return `<p class="hint" style="margin:0 0 10px">Selfie'deki kişi profil fotoğrafıyla aynı mı ve istenen pozu veriyor mu? İkisi de uyuyorsa onayla; mavi rozet verilir, kişiye bildirim gider ve selfie silinir.</p>
    ${l.length?l.map(d=>`<div class="adm-rep dg-k" data-dgk="${d.uid}"><div class="dg-ust"><b>${esc((U[d.uid]||{}).n||d.uid.slice(0,8))}</b><small>İstenen poz: ${esc(d.poz||"")} · ${agoOf(d.ts)}</small></div>
      <div class="dg-fotolar"><figure><div class="dg-f" data-dgf="selfie">Yükle</div><figcaption>Selfie</figcaption></figure><figure><div class="dg-f" data-dgf="profil"></div><figcaption>Perde arkası profil fotoğrafı</figcaption></figure></div>
      <div class="dg-b"><button class="btn line" onclick="dogrulamaGoster('${d.uid}',this)">Fotoğrafları göster</button><button class="btn" onclick="dogrulamaKararVer('${d.uid}',true,this)">Onayla</button><button class="btn line" onclick="dogrulamaKararVer('${d.uid}',false,this)">Reddet</button></div></div>`).join("")
      :`<p class="empty">Bekleyen doğrulama başvurusu yok.</p>`}
    <button class="dice" onclick="R.dgBek=null;openAdminRemote()" style="margin:10px auto 0;display:flex">Yenile</button>`;
}
function dogrulamaBagla(){}
async function dogrulamaGoster(uid,b){
  b.disabled=true;b.textContent="Yükleniyor…";
  try{const r=await KDB.dogrulamaFoto(uid),k=document.querySelector(`[data-dgk="${uid}"]`);if(!k)return;
    ["selfie","profil"].forEach(t=>{const f=k.querySelector(`[data-dgf="${t}"]`);f.innerHTML=r[t]?`<img src="${r[t]}" alt="${t==="selfie"?"Doğrulama selfie'si":"Profil fotoğrafı"}">`:`<span>${t==="selfie"?"Selfie okunamadı":"Gerçek fotoğraf yüklememiş"}</span>`});
    b.remove()}
  catch(e){b.disabled=false;b.textContent="Fotoğrafları göster";toast("Açılamadı: "+(e.code||e.message))}
}
async function dogrulamaKararVer(uid,onay,b){
  b.disabled=true;
  try{await KDB.dogrulamaKarar(uid,onay);R.dgBek=(R.dgBek||[]).filter(x=>x.uid!==uid);toast(onay?"Onaylandı, rozet verildi":"Reddedildi, kişiye bildirim gitti");openAdminRemote()}
  catch(e){b.disabled=false;toast("Olmadı: "+(e.code||e.message))}
}

// Hazır cevaplar: hazir-cevap.js, hazir-liste.js, hazir-excel.js (24 Aralık 2026)

// ---- Üyeler > Kurucu görevleri: kim 6 görevi bitirip 1 ay Premium'u hak etti, kim yaklaştı, kimde ne eksik ----
const GV_ADM=[["profil","Profil"],["anaEkran","Uygulama"],["bildirim","Bildirim"],["itiraf","3 gün itiraf"],["gun","15 gün giriş"],["paylas","Paylaşım"]];
function gorevAdmHTML(){
  if(!R.gvAdm&&!R.gvAdmY&&KDB.adminGorevDurum){R.gvAdmY=true;KDB.adminGorevDurum().then(d=>{R.gvAdm=d||{liste:[]};R.gvAdmY=false;if($("#adm.open")&&ADM.tab==="gorev")openAdminRemote()}).catch(e=>{R.gvAdmY=false;R.gvAdm={liste:[],hata:1};toast("Liste okunamadı: "+(e.code||e.message))})}
  if(!R.gvAdm)return `<p class="muted" style="font-size:14px;padding:18px 4px">Yükleniyor… Herkesin görevleri tek tek sayılıyor, biraz sürebilir.</p>`;
  setTimeout(gorevAdmBagla,0);phYukle();
  const ekipMi=id=>(R.mods||[]).includes(id)||(R.moderators||[]).includes(id)||(R.owners||[]).includes(id);
  const banMi=id=>!!(R.bans&&R.bans.has(id));
  const say=x=>GV_ADM.filter(([k])=>x.gorevler&&x.gorevler[k]).length;
  const l=(R.gvAdm.liste||[]).map(x=>Object.assign({},x,{say:say(x),ekip:ekipMi(x.uid),ban:banMi(x.uid)}));
  const hak=l.filter(x=>x.tamam),yakin=l.filter(x=>!x.tamam&&x.say>=4),f=ADM.gvf||"hak";
  let g=f==="hak"?hak:f==="yakin"?yakin:l;
  const q=lowTR((ADM.gvq||"").trim());if(q)g=g.filter(x=>lowTR(x.n||"").includes(q));
  g=[...g].sort((a,b)=>(b.tamam-a.tamam)||(a.tamam?(a.tamamTs||0)-(b.tamamTs||0):0)||(b.say-a.say)||(b.gunSay-a.gunSay)||String(a.n).localeCompare(String(b.n),"tr"));
  const tarih=ts=>ts?new Date(ts).toLocaleDateString("tr-TR",{timeZone:TRZ,day:"numeric",month:"short"}):"";
  const eksikNot=x=>{const n=[];const gv=x.gorevler||{};
    if(!gv.profil&&x.profilEksik&&x.profilEksik.length)n.push("profilde eksik: "+x.profilEksik.map(k=>({gorsel:"görsel",kapak:"kapak",cumle:"cümle"})[k]||k).join(", "));
    if(!gv.gun)n.push(`giriş ${Math.min(x.gunSay||0,15)}/15 gün`);
    if(!gv.itiraf)n.push(`itiraf ${Math.min(x.itirafGun??x.itirafSeri??0,3)}/3 gün`);
    return n.join(" · ")};
  const satir=x=>`<div class="gva-s${x.tamam?" ok":""}"><div class="phS"><div class="gva-ic">
    <div class="gva-ust"><b>${esc(x.n||"?")}${x.ekip?` <em class="gva-e">ekip</em>`:""}${x.ban?` <span class="adm-ban">Banlı</span>`:""}</b>
      <span class="gva-n${x.tamam?" ok":""}">${x.tamam?"Hak etti"+(x.tamamTs?" · "+tarih(x.tamamTs):""):x.say+"/6"}</span></div>
    <div class="gva-cub" aria-hidden="true"><i style="width:${x.tamam?100:Math.round(x.say*100/6)}%"></i></div>
    <div class="gva-g">${GV_ADM.map(([k,ad])=>{const ok=!!(x.gorevler&&x.gorevler[k]);return `<span class="${ok?"ok":""}">${ok?"✓ ":""}${ad}<span class="sr-only">${ok?" tamam":" eksik"}</span></span>`}).join("")}</div>
    ${!x.tamam&&eksikNot(x)?`<small class="gva-not">${esc(eksikNot(x))}</small>`:""}
    ${x.tamam&&x.say<6?`<small class="gva-not gva-uyari">Görevleri bitirmişti ama şu an eksik: ${esc(GV_ADM.filter(([k])=>!(x.gorevler&&x.gorevler[k])).map(([,ad])=>ad).join(", "))}${x.gorevler&&!x.gorevler.bildirim?" (bildirimi kapatmış olabilir)":""}</small>`:""}
    ${x.sonGun?`<small class="gva-not">Son giriş günü: ${tarih(Date.parse(x.sonGun+"T12:00:00Z"))}</small>`:""}${phVerildi(x.uid)?`<small class="gva-not gva-hd">🎁 ${phVerildi(x.uid)}</small>`:""}</div>${phBtn(x.uid,x.n)}</div></div>`;
  return `${R.gorevKapali?`<p class="hint ym-ac"><b>Görevler sona erdi.</b> Üyeler artık görmüyor, yeni bitiren olmaz. Hediye alanlar Premiumlar ekranında.</p>`:""}<p class="hint ym-ac">Altı görevi bitiren üye, Premium satışı başlayınca 1 ay Premium alacak. Yaklaşan: 4 ya da 5 görevi bitmiş. "Ekip" yazanlar yönetici/moderatördür, banlılar Premium almamalı.</p>
    <div class="ym-kpi ym-3"><div class="ym-k"><small>Hak etti</small><b style="color:#22B07D">${hak.length}</b></div><div class="ym-k"><small>Yaklaşan</small><b>${yakin.length}</b></div><div class="ym-k"><small>Toplam</small><b>${l.length}</b></div></div>
    <input class="city-search" id="gvaQ" placeholder="Takma adla ara" value="${esc(ADM.gvq||"")}" autocomplete="off" style="margin:10px 0 8px">
    <div class="au-chips ym-chips">${[["hak","Hak edenler",hak.length],["yakin","Yaklaşanlar",yakin.length],["hepsi","Hepsi",l.length]].map(([k,n,c])=>`<button class="c" data-gvaf="${k}" aria-pressed="${f===k}">${n} <span>${c}</span></button>`).join("")}</div>
    ${g.length?g.map(satir).join(""):`<p class="muted" style="font-size:14px;padding:18px 4px">${f==="hak"?"Henüz 6 görevin hepsini bitiren yok.":f==="yakin"?"4 ya da 5 görevi biten üye yok.":"Bu aramada üye yok."}</p>`}
    <div class="adm-iki" style="margin-top:12px">${hak.length?`<button class="btn line" id="gvaKop">Hak edenlerin adlarını kopyala</button>`:""}<button class="btn line" id="gvaYen">Yenile</button></div>
    ${R.gvAdm.ts?`<p class="hint" style="margin:8px 2px 0">Son sayım: ${new Date(R.gvAdm.ts).toLocaleTimeString("tr-TR",{timeZone:TRZ,hour:"2-digit",minute:"2-digit"})}</p>`:""}`;
}
function gorevAdmBagla(){
  document.querySelectorAll("[data-gvaf]").forEach(b=>b.onclick=()=>{ADM.gvf=b.dataset.gvaf;openAdminRemote()});
  const q=$("#gvaQ");if(q)q.oninput=()=>{ADM.gvq=q.value;const p=q.selectionStart;openAdminRemote();const q2=$("#gvaQ");if(q2){q2.focus();try{q2.setSelectionRange(p,p)}catch(e){}}};
  const y=$("#gvaYen");if(y)y.onclick=()=>{R.gvAdm=null;openAdminRemote()};
  const k=$("#gvaKop");if(k)k.onclick=()=>{const ad=(R.gvAdm.liste||[]).filter(x=>x.tamam).map(x=>x.n).join("\n");
    (navigator.clipboard?navigator.clipboard.writeText(ad):Promise.reject()).then(()=>toast("Adlar kopyalandı")).catch(()=>toast("Kopyalanamadı"))};
}

// ---- Silinen hesaplar: kim, ne zaman, kaç gün üye kalıp gitti (takma ad 30 gün sonra sunucuda anonimleşir) ----
function silinenHTML(){
  if(!R.silinen&&!R.silinenYuk){R.silinenYuk=true;KDB.silinenler().then(l=>{R.silinen=l||[];R.silinenYuk=false;if($("#adm.open")&&ADM.tab==="silinen")openAdminRemote()}).catch(e=>{R.silinenYuk=false;R.silinen=[];toast("Liste okunamadı: "+(e.code||e.message))})}
  if(!R.silinen)return `<p class="muted" style="font-size:14px;padding:18px 4px">Yükleniyor…</p>`;
  const l=R.silinen,gun=24*36e5,simdi=Date.now();
  const say=n=>l.filter(x=>simdi-(x.ts||0)<n*gun).length;
  const burc=k=>{const z=SIGNS.find(x=>x.k===k);return z?z.n:""};
  const sure=g=>g==null?"bilinmiyor":g<1?"aynı gün":g+" gün";
  const ozet=`<div class="au-chips ym-chips"><span class="c">Bugün <span>${l.filter(x=>(x.ts||0)>=dayStart()).length}</span></span><span class="c">7 gün <span>${say(7)}</span></span><span class="c">30 gün <span>${say(30)}</span></span><span class="c">Toplam <span>${l.length}</span></span></div>`;
  const nl=l.filter(x=>x.neden),nd=SIL_NEDEN.map(([k,a])=>[a,nl.filter(x=>x.neden===k).length]).filter(x=>x[1]).sort((a,b)=>b[1]-a[1]);
  if(!R.silDon&&!R.silDonYuk&&KDB.silmeyipDonduran){R.silDonYuk=true;KDB.silmeyipDonduran().then(d=>{R.silDon=d||[]}).catch(()=>{R.silDon=[]}).then(()=>{R.silDonYuk=false;if($("#adm.open")&&ADM.tab==="silinen")openAdminRemote()})}
  // silinmeyi bekleyenler ve bugüne kadar açılan hesap (27 Aralık 2026)
  if(!R.silBek&&!R.silBekYuk&&KDB.silmeBekleyen&&KDB.silinenSayisi){R.silBekYuk=true;Promise.all([KDB.silmeBekleyen(),KDB.silinenSayisi(),KDB.uyeSayisi()]).then(([b,s,u])=>{R.silBek={l:b||[],s:+s||0,u:+u||0}}).catch(()=>{R.silBek={l:[],s:0,u:0}}).then(()=>{R.silBekYuk=false;if($("#adm.open")&&ADM.tab==="silinen")openAdminRemote()})}
  const sb=R.silBek||{l:[],s:0,u:0},sbB=sb.l.filter(x=>x.sil).length,sbD=sb.l.filter(x=>x.don).length;
  const kisa=l.filter(x=>x.gun!=null).length?Math.round(l.filter(x=>x.gun!=null&&x.gun<1).length*100/l.filter(x=>x.gun!=null).length):0;
  return `<p class="hint" style="margin:0 0 10px">Hesabını silen ya da yöneticinin sildiği üyeler. Gerçek ad ve e-posta tutulmaz; takma ad ve yazdığı açıklama 30 gün sonra listeden kendiliğinden silinir.</p>${ozet}
    ${(R.silDon||[]).length?`<p class="hint" style="margin:8px 0">Silmekten vazgeçip hesabını askıya alan: <b>${R.silDon.length}</b>${R.silDon.some(x=>x.don)?`, geri dönen: <b>${R.silDon.filter(x=>x.don).length}</b>`:""}</p>`:""}
    ${sb.l.length?`<p class="hint" style="margin:8px 0">Silinmek için 90 gün bekleyen: <b>${sbB}</b>${sbD?`, silip geri dönen: <b>${sbD}</b>`:""}</p>`:""}${sb.s&&sb.u?`<p class="hint" style="margin:8px 0">Bugüne kadar açılan hesap: <b>${sb.s+sb.u}</b> (duran ${sb.u}, silinen ${sb.s})</p>`:""}
    ${nd.length?`<h3 class="hk-adm-h">Neden gittiler</h3><div class="adm-rep">${nd.map(([a,n])=>`<div class="adm-rh"><span style="flex:1">${esc(a)}</span><b>${n}</b></div>`).join("")}</div>`:""}
    ${l.length?`<p class="hint" style="margin:8px 0">Silenlerin %${kisa}'i aynı gün içinde gitmiş.</p>`:""}
    ${l.length?l.map(x=>`<div class="adm-rep"><div class="adm-rh"><span class="adm-k">${x.kim==="yonetici"?"Yönetici sildi":"Kendisi sildi"}</span><b>${x.n?esc(x.n):"<i class=muted>anonim</i>"}</b><small>${relTime(x.ts)}</small></div>
      <small class="adm-st">${[x.g,burc(x.s),"üyelik: "+sure(x.gun),x.uye?"katıldı: "+fmtDate(x.uye):"",x.son?"son görülme: "+relTime(x.son):""].filter(Boolean).map(esc).join(" · ")}</small>${x.neden?`<p style="font-family:inherit;overflow-wrap:anywhere"><b>${esc(silNedenAd(x.neden)||x.neden)}</b>${x.not?`<br>${esc(x.not)}`:""}</p>`:""}</div>`).join("")
      :`<p class="muted" style="font-size:14px;padding:18px 4px">Henüz silinen hesap yok. Bu liste bugünden itibaren dolmaya başlar, daha önce silinenler geri getirilemez.</p>`}
    <button class="dice" onclick="R.silinen=R.silDon=R.silBek=null;openAdminRemote()" style="margin:10px auto 0;display:flex">Yenile</button>`;
}

// ---- İletişim > Hikâyeler: Kulis Hikâyeleri buradan eklenir/silinir, kimlerin gördüğü buradan izlenir ----
// Üye hikâyeleri (2 Ocak 2027, Berk: "nasıl denetleyeceğiz"): yayındakilerin hepsi ve şikâyetliler. Şikâyetli olan üstte durur, süresi dolsa da ekip bakana kadar kalır.
// 3 ayrı kişi şikâyet edince hikâye üyelerden kendiliğinden gizlenir; "Sorun yok" denince geri açılır. Sunucu: functions/kare.js
function hkUyeYukle(zorla){if(!KDB.kareIs||R.krPY||!zorla&&R.krP&&Date.now()-R.krPT<60e3)return;R.krPY=true;
  KDB.kareIs("panel").then(async r=>{const l=(r.l||[]).map(h=>{let v;try{v=JSON.parse(h.v)}catch(e){return null}return {...h,...v,panel:1,alt:agoOf(h.ts),yz:v.og.flatMap(o=>[o.t==="yazi"||o.t==="emoji"||o.y?o.y:"",o.t==="cvp"?o.c:"",...(o.s||[])]).filter(Boolean)}}).filter(Boolean);
    await krKisiler(l.map(h=>h.k));R.krP=l.sort((a,b)=>b.sk.length-a.sk.length||b.ts-a.ts);R.krPT=Date.now()}).catch(e=>{R.krPH=hataNeden(e);R.krPT=Date.now();R.krP=R.krP||[]}).finally(()=>{R.krPY=false;if($("#adm.open")&&ADM.tab==="hikaye")openAdminRemote()})}
function hkUyeHTML(){hkUyeYukle();const l=R.krP;if(!l)return `<h3 class="hk-adm-h">Üye hikâyeleri</h3><p class="muted" style="font-size:14px;padding:6px 4px 14px">Yükleniyor…</p>`;
  const kal=b=>{const m=Math.round((b-Date.now())/6e4);return m<=0?"süresi doldu":m>=60?Math.floor(m/60)+" sa kaldı":m+" dk kaldı"},sk=l.filter(h=>h.sk.length).length;
  return `<h3 class="hk-adm-h">Üye hikâyeleri (${l.length})${sk?` · ${sk} şikâyetli`:""}</h3><p class="hint ym-ac">Resme dokununca hikâye üyenin gördüğü gibi açılır. 3 kişi şikâyet edince kendiliğinden gizlenir, siz "Sorun yok" deyince geri açılır.</p>${l.length?l.map(h=>`<div class="hk-adm-s hk-uye${h.sk.length?" sik":""}"><button class="hk-adm-k hk-uye-k" data-hkuac="${esc(h.id)}" aria-label="Hikâyeyi aç"><span data-krk="${esc((h.o||{}).v||"")}" data-kro="${esc(JSON.stringify({...h.o,v:0}))}" class="kr-f"></span></button>
    <span class="hk-adm-b"><b>${esc((U[h.k]||{}).n||"Üye")}</b><small>${h.alt} · ${kal(h.bitis)} · ${h.n} kişi gördü${h.kim==="t"?" · sadece takipçiler":h.kim==="y"?" · sadece yakınlar":""}</small>${h.yz.length?`<small class="hk-uye-y">${esc(h.yz.join(" · ").slice(0,160))}</small>`:""}${h.cz&&h.cz.length?`<small>✏️ Kalemle çizim var</small>`:""}${h.sk.length?`<small class="hk-uye-s">🚩 ${h.gizli?"Gizlendi. ":""}${h.sk.length} şikâyet: ${esc([...new Set(h.sk)].join(", "))}</small>`:""}</span>
    <span class="hk-uye-d">${h.sk.length?`<button class="btn line sm" data-hkutm="${esc(h.id)}">Sorun yok</button>`:""}<button class="btn line sm" data-hkusil="${esc(h.id)}">Sil</button></span></div>`).join(""):`<p class="muted" style="font-size:14px;padding:6px 4px 14px">${R.krPH?"Liste açılmadı. "+esc(R.krPH):"Şu an yayında üye hikâyesi yok."}</p>`}
    <button class="dice" id="hkUyeY" style="margin:2px auto 18px;display:flex">Yenile</button>`}
function hkUyeBagla(){const bul=id=>(R.krP||[]).find(h=>h.id===id),son=()=>{if($("#adm.open")&&ADM.tab==="hikaye")openAdminRemote()};
  document.querySelectorAll("[data-hkuac]").forEach(b=>b.onclick=()=>{const h=bul(b.dataset.hkuac);if(!h)return;kareAc("panelIzle",h);const z=setInterval(()=>{const k=document.querySelector("#kareKutu");if(k&&k.hidden){clearInterval(z);son()}},700)});
  document.querySelectorAll("[data-hkutm]").forEach(b=>b.onclick=async()=>{b.disabled=true;if(await krPanelTamam(bul(b.dataset.hkutm),toast)){toast("Tamam, hikâye yayında kalıyor");son()}else b.disabled=false});
  document.querySelectorAll("[data-hkusil]").forEach(b=>b.onclick=async()=>{if(!confirm("Bu hikâye silinsin mi? Üyeye kurallara uymadığı yazılır."))return;b.disabled=true;if(await krHikSil(bul(b.dataset.hkusil),toast)){toast("Hikâye silindi, üyeye haber gitti");son()}else b.disabled=false});
  const y=$("#hkUyeY");if(y)y.onclick=()=>{y.disabled=true;R.krPH="";hkUyeYukle(true)}}
function hikayeAdmHTML(){
  setTimeout(()=>{hikayeAdmBagla();hkUyeBagla()},0);
  const simdi=Date.now(),say=R.hkSay||{};
  const kalan=b=>{const m=Math.max(0,Math.round((b-simdi)/60000));return m>=60?Math.floor(m/60)+" sa "+(m%60)+" dk kaldı":m+" dk kaldı"};
  const satir=(h,sabit)=>`<div class="hk-adm-s"><button class="hk-adm-k" data-hkac="${esc(h.id)}" aria-label="Hikâyeyi aç">${h.kapak?`<img src="${esc(h.kapak)}" alt="" loading="lazy">`:h.tur==="video"?`<video src="${esc(h.url)}#t=0.5" muted playsinline preload="metadata"></video>`:`<img src="${esc(h.url)}" alt="" loading="lazy">`}</button>
    <span class="hk-adm-b"><b>${sabit?esc(h.ad):(h.tur==="video"?"Video":"Fotoğraf")+(h.metin?" · "+esc(h.metin):"")}</b><small>${sabit?"Kalıcı":kalan(h.bitis)}</small>
    <button class="hk-adm-g" data-hkgor="${esc(h.id)}">👁 ${say[h.id]==null?"…":say[h.id]+" kişi gördü"}</button></span>
    ${sabit?"":`<button class="btn line sm" data-hksil="${esc(h.id)}">Sil</button>`}</div>`;
  const ADLAR={kulis_fm:"Kulis FM · Çok yakında (eski)",kulis_fm_noel:"Kulis FM · Noel gecesi canlı",nasil_ana_ekran:"Ana ekrana ekle",nasil_bildirim:"Bildirimleri aç",nasil_profil:"Profili düzenle",nasil_eslesme:"Eşleşme nasıl olur",hk_itiraf:"İlk itiraf: neden mesaj atamıyorum",hk_eslesme:"Eşleşme nasıl olur",hk_perde:"Perde nasıl açılır",hk_oyun:"Sohbette oyunlar",hk_bildirim:"Bildirimleri aç"};
  const aktif=(typeof HK_LISTE!=="undefined"?HK_LISTE:[]).filter(h=>h.bitis>simdi);
  return `${hkUyeHTML()}<h3 class="hk-adm-h">Kulis'in hikâyeleri</h3><p class="hint ym-ac">Buradan attığın foto/video Akış'ın en üstünde "Kulis" çemberinde 24 saat görünür, sonra kendiliğinden silinir. Video en fazla 60 saniye ve 40 MB. Kimin gördüğünü sadece yöneticiler görür.</p>
    <button class="btn" id="hkAdmEkle" style="width:100%;margin:4px 0 16px">+ Yeni hikâye ekle</button>
    <h3 class="hk-adm-h">Yayında (${aktif.length})</h3>
    ${aktif.length?aktif.map(h=>satir(h,false)).join(""):`<p class="muted" style="font-size:14px;padding:6px 4px 14px">Şu an yayında hikâye yok.</p>`}
    <h3 class="hk-adm-h">Kalıcı hikâyeler</h3>
    ${HK_NASIL.map(h=>satir(Object.assign({ad:ADLAR[h.id]||h.id},h),true)).join("")}`;
}
function hikayeAdmBagla(){
  const e=$("#hkAdmEkle");if(!e)return;e.onclick=hkSec;
  const hepsi=[...(HK_LISTE||[]),...HK_NASIL];R.hkSay=R.hkSay||{};
  hepsi.forEach(h=>{if(R.hkSay[h.id]!=null||R.hkSayY&&R.hkSayY[h.id])return;R.hkSayY=R.hkSayY||{};R.hkSayY[h.id]=1;
    KDB.hikayeGorenler(h.id).then(l=>{R.hkSay[h.id]=l.length;(R.hkGor=R.hkGor||{})[h.id]=l;const b=document.querySelector(`[data-hkgor="${h.id}"]`);if(b)b.textContent="👁 "+l.length+" kişi gördü"}).catch(()=>{R.hkSay[h.id]=0})});
  document.querySelectorAll("[data-hkac]").forEach(b=>b.onclick=()=>{const g=hkGruplar();const id=b.dataset.hkac;
    g.forEach((gr,gi)=>gr.ogeler.forEach((o,oi)=>{if(o.id===id)hkAc(gi,oi)}))});
  document.querySelectorAll("[data-hkgor]").forEach(b=>b.onclick=()=>hkAdmGorenler(b.dataset.hkgor));
  document.querySelectorAll("[data-hksil]").forEach(b=>b.onclick=()=>{if(!confirm("Bu hikâye silinsin mi? Geri alınamaz."))return;b.disabled=true;
    KDB.hikayeSil(b.dataset.hksil).then(()=>{HK_LISTE=HK_LISTE.filter(x=>x.id!==b.dataset.hksil);toast("Hikâye silindi");openAdminRemote()}).catch(er=>{b.disabled=false;toast("Silinemedi: "+(er.code||er.message))})});
}
function hkAdmGorenler(id){
  const l=(R.hkGor||{})[id];if(!l){toast("Liste yükleniyor, birazdan tekrar dene");return}
  const p=document.createElement("div");p.className="hk-v hk-adm-gv";p.id="hkAG";
  p.innerHTML=`<div class="hk-g" style="max-height:80%"><div class="hk-g-tut"></div><div class="hk-g-bas"><b>Hikâyeyi görenler</b><small>${l.length} kişi</small><button class="hk-btn" id="hkAGX" aria-label="Kapat">${IC.close}</button></div>
    <div class="hk-g-l">${l.length?l.map(x=>`<div class="hk-g-s">${U[x.uid]?av(x.uid,40):`<span class="hk-g-av">${esc((x.n||"?").slice(0,1).toUpperCase())}</span>`}<span><b>${esc((U[x.uid]&&U[x.uid].n)||x.n||"Üye")}</b><small>${zamanOnce(x.ts)} önce</small></span></div>`).join(""):`<p class="muted" style="padding:18px 4px">Henüz kimse görmedi.</p>`}</div></div>`;
  document.body.appendChild(p);const kapat=()=>p.remove();$("#hkAGX").onclick=kapat;p.onclick=e=>{if(e.target===p)kapat()};
}

// ---- Sistem > Geliştirme günlüğü: ilk günden bugüne gün gün ne istendi, ne yapıldı (veri/gelistirme.json) ----
// Üstte özet kutuları (aynı zamanda süzgeç), arama, sıralama; günler açılır-kapanır, başlıkta o günün sayıları.
const GL_DURUM={ok:["✓","Yapıldı"],bekl:["…","Bekliyor"],vazgec:["✕","Vazgeçildi"],yok:["✕","Yapılmadı"]};
// Saatler 4. bilgide durur: ["iş","yapılan","ok",{i:"2026-12-27 13:16",b:"2026-12-27 13:40"}] (i istendi, b bitti; build/gunluk-saat.mjs yazar).
// Unutulursa metindeki "(Berk, 27 Aralık 08:02)" ve "Canlıda (27 Aralık 10:30)" okunur. Günler tarihe, işler saate göre dizilir (eskiden yeniye).
function glOku(m,g){const x=m[3]&&!Array.isArray(m[3])?m[3]:{},ay=["ocak","şubat","mart","nisan","mayıs","haziran","temmuz","ağustos","eylül","ekim","kasım","aralık"];
  const bul=(t,re)=>{const e=re.exec(t||"");if(!e)return "";const a=e[2]?ay.indexOf(e[2].toLocaleLowerCase("tr")):-1;return a<0?"":`${g.slice(0,4)}-${String(a+1).padStart(2,"0")}-${e[1].padStart(2,"0")} ${e[3]}`};
  return {i:x.i||bul(m[0],/\([^()]*?(\d{1,2}) ([A-Za-zçğıöşüÇĞİÖŞÜ]+) (\d\d:\d\d)/),b:m[2]==="bekl"?"":x.b||bul(m[1],/canlıda \((\d{1,2}) ([A-Za-zçğıöşüÇĞİÖŞÜ]+) (\d\d:\d\d)/i)}}
// İstendiği andan bittiği ana kadar geçen süre: "41 dk sürdü", "2 sa 5 dk sürdü", "1 gün 3 sa sürdü"
function glSure(i,b){if(!i||!b)return "";const z=t=>Date.parse(t.replace(" ","T")+":00Z"),d=Math.round((z(b)-z(i))/6e4);if(!(d>=0))return "";
  const g=Math.floor(d/1440),s=Math.floor(d%1440/60),k=d%60;return (g?[g+" gün",s&&s+" sa"]:s?[s+" sa",k&&k+" dk"]:[Math.max(k,1)+" dk"]).filter(Boolean).join(" ")+" sürdü"}
function glSaat(m,g){const s=glOku(m,g),ay=["Ocak","Şubat","Mart","Nisan","Mayıs","Haziran","Temmuz","Ağustos","Eylül","Ekim","Kasım","Aralık"];
  const yz=t=>{const [d,h]=t.split(" ");return d===g?h:`${+d.slice(8)} ${ay[+d.slice(5,7)-1]} ${h}`};
  return [s.i&&"İstendi "+yz(s.i),s.b&&(m[2]==="ok"?"Bitti ":"Vazgeçildi ")+yz(s.b),m[2]==="ok"&&glSure(s.i,s.b)].filter(Boolean).join(" · ")||"Saat kaydı yok"}
function glDuz(d){const o=new Map();for(const g of (d&&d.gunler)||[]){const v=o.get(g.g);if(v){v.m=[...v.m,...g.m];if(g.b&&!(v.b||"").includes(g.b))v.b=[v.b,g.b].filter(Boolean).join(", ")}else o.set(g.g,{...g,m:[...g.m]})}
  const l=[...o.values()].sort((a,b)=>a.g<b.g?-1:1);
  l.forEach(g=>{const k=new Map();let son="";g.m.forEach(m=>{const s=glOku(m,g.g);son=s.i||s.b||son;k.set(m,son)});g.m.sort((a,b)=>k.get(a)<k.get(b)?-1:k.get(a)>k.get(b)?1:0)});
  return {...d,gunler:l}}
function gunlukHTML(){
  if(!R.gunluk&&!R.gunlukYuk){R.gunlukYuk=true;fetch("veri/gelistirme.json?v="+Date.now(),{cache:"no-store"}).then(r=>r.json()).then(d=>{R.gunluk=glDuz(d);R.gunlukYuk=false;if($("#adm.open")&&ADM.tab==="gunluk")openAdminRemote()}).catch(()=>{R.gunlukYuk=false;R.gunluk={gunler:[]};toast("Günlük okunamadı")})}
  if(!R.gunluk)return `<p class="muted" style="font-size:14px;padding:18px 4px">Yükleniyor…</p>`;
  setTimeout(gunlukBagla,0);
  const f=ADM.glf||"hepsi",ara=(ADM.glAra||"").toLocaleLowerCase("tr"),yeni=ADM.glYeni!==false,gl=(R.gunluk.gunler||[]).map((g,i)=>({...g,no:i+1}));
  const hepsi=gl.flatMap(g=>g.m),say=k=>hepsi.filter(m=>m[2]===k).length;
  const ay=["Ocak","Şubat","Mart","Nisan","Mayıs","Haziran","Temmuz","Ağustos","Eylül","Ekim","Kasım","Aralık"],gn=["Pazar","Pazartesi","Salı","Çarşamba","Perşembe","Cuma","Cumartesi"];
  const tarih=g=>{const [y,a,d]=g.split("-").map(Number);return {k:`${d} ${ay[a-1]}`,u:gn[new Date(y,a-1,d).getDay()]}};
  const kutu=(k,n,ad)=>`<button class="gl-k gl-k-${k}${f===k?" on":""}" data-glf="${k}" aria-pressed="${f===k}"><b>${n}</b><span>${ad}</span></button>`;
  const uyan=m=>(f==="hepsi"||m[2]===f||(f==="vazgec"&&m[2]==="yok"))&&(!ara||(m[0]+" "+m[1]).toLocaleLowerCase("tr").includes(ara));
  const acik=ADM.glAcik||(ADM.glAcik=new Set([gl.length?gl[gl.length-1].g:""]));
  const liste=(yeni?[...gl].reverse():gl).map(g=>{const ms=g.m.filter(uyan);if(!ms.length)return "";if(yeni)ms.reverse();
    const t=tarih(g.g),o=g.m.filter(m=>m[2]==="ok").length,b=g.m.filter(m=>m[2]==="bekl").length;
    const ac=ara||f!=="hepsi"||acik.has(g.g);
    return `<section class="gl-gun${ac?" acik":""}"><button class="gl-gb" data-glg="${g.g}" aria-expanded="${ac}">
      <span class="gl-no">${g.no}. gün</span><span class="gl-tr"><b>${t.k}</b><small>${t.u}</small></span>
      <span class="gl-bs">${esc(g.b||"")}</span>
      <span class="gl-sy"><i class="ok">${o}</i>${b?`<i class="bekl">${b}</i>`:""}</span><span class="gl-ac" aria-hidden="true"></span></button>
      <div class="gl-tb"><div class="gl-th"><span>İstek</span><span>Yapılan</span><span>Durum</span></div>
      ${ms.map(m=>{const d=GL_DURUM[m[2]]||GL_DURUM.ok,c=m[2]==="yok"?"vazgec":m[2];return `<div class="gl-r gl-${c}"><span class="gl-is">${esc(m[0])}<small class="gl-st">${esc(glSaat(m,g.g))}</small></span><span class="gl-yp">${esc(m[1])}</span><span class="gl-d"><i>${d[0]}</i>${d[1]}</span></div>`}).join("")}</div></section>`}).join("");
  return `<div class="gl-ozet">${kutu("hepsi",hepsi.length,"Toplam iş")}${kutu("ok",say("ok"),"Yapıldı")}${kutu("bekl",say("bekl"),"Bekliyor")}${kutu("vazgec",say("vazgec")+say("yok"),"Vazgeçildi")}</div>
    <div class="gl-arac"><input id="glAra" type="search" placeholder="İşlerde ara…" value="${esc(ADM.glAra||"")}" aria-label="İşlerde ara">
      <button class="gl-sira" id="glSira">${yeni?"Yeniden eskiye":"Eskiden yeniye"}</button></div>
    <div class="gl-ust"><span>${gl.length} gün · ${f==="hepsi"?"tüm işler":({ok:"yapılanlar",bekl:"bekleyenler",vazgec:"vazgeçilenler"})[f]}</span>
      <button class="gl-hep" id="glHep">${acik.size>=gl.length?"Hepsini kapat":"Hepsini aç"}</button></div>
    ${liste||`<p class="muted" style="padding:18px 4px;font-size:14px">Eşleşen iş yok.</p>`}
    <p class="gl-son">Son güncelleme: ${esc(R.gunluk.guncel||"")} · Kaynak: canlıya alma geçmişi ve konuşmalar</p>`;
}
function gunlukBagla(){
  const yen=()=>{const y=$("#adm .adm-b")||$("#adm");const sc=y?y.scrollTop:0;openAdminRemote();requestAnimationFrame(()=>{const y2=$("#adm .adm-b")||$("#adm");if(y2)y2.scrollTop=sc})};
  document.querySelectorAll("[data-glf]").forEach(b=>b.onclick=()=>{ADM.glf=ADM.glf===b.dataset.glf?"hepsi":b.dataset.glf;yen()});
  document.querySelectorAll("[data-glg]").forEach(b=>b.onclick=()=>{const g=b.dataset.glg,s=b.parentElement;const a=!s.classList.contains("acik");s.classList.toggle("acik",a);b.setAttribute("aria-expanded",a);a?ADM.glAcik.add(g):ADM.glAcik.delete(g)});
  const s=$("#glSira");if(s)s.onclick=()=>{ADM.glYeni=ADM.glYeni===false;yen()};
  const h=$("#glHep");if(h)h.onclick=()=>{const gl=R.gunluk.gunler||[];ADM.glAcik=ADM.glAcik.size>=gl.length?new Set():new Set(gl.map(g=>g.g));yen()};
  const a=$("#glAra");if(a){let t=0;a.oninput=()=>{clearTimeout(t);t=setTimeout(()=>{ADM.glAra=a.value;yen();const b=$("#glAra");if(b){b.focus();b.setSelectionRange(b.value.length,b.value.length)}},250)}}
}

// ---- Sistem > Geliştirme istekleri: yöneticiler "şu yapılsın" diye yazar, durumunu birlikte takip eder ----
const IS_D={yeni:["Yeni","yeni"],yapilacak:["Yapılacak","bekl"],yapildi:["Yapıldı","ok"],olmaz:["Olmaz","vazgec"]};
function istekHTML(){
  if(!R.istekDin&&window.KDB&&KDB.listenIstekler){R.istekDin=true;KDB.listenIstekler(l=>{R.istekler=l||[];if(l===null)R.istekHata=true;if($("#adm.open")&&ADM.tab==="istek"&&!(document.activeElement&&document.activeElement.id==="isT"))openAdminRemote()})}
  setTimeout(istekBagla,0);
  const l=R.istekler,f=ADM.isf||"acik";
  const tarih=ts=>ts?new Date(ts).toLocaleString("tr-TR",{day:"numeric",month:"long",hour:"2-digit",minute:"2-digit"}):"az önce";
  const ad=uid=>(U[uid]&&U[uid].n)||null;
  const sayi=k=>(l||[]).filter(x=>k==="acik"?(x.d==="yeni"||x.d==="yapilacak"):x.d===k).length;
  const sek=(k,ad2)=>`<button class="gl-f2${f===k?" on":""}" data-isf="${k}">${ad2} <b>${l?sayi(k):"…"}</b></button>`;
  const liste=(l||[]).filter(x=>f==="acik"?(x.d==="yeni"||x.d==="yapilacak"):x.d===f);
  return `<div class="is-yaz"><textarea id="isT" rows="3" maxlength="1000" placeholder="Ne yapılsın? Örn. Profilde müzik ekleme olsun, Mesajlarda arama çalışmıyor…">${esc(ADM.isTaslak||"")}</textarea>
      <div class="is-yaz-alt"><small>Sadece yöneticiler görür.</small><button class="btn sm" id="isG">İstek gönder</button></div></div>
    <div class="is-sek">${sek("acik","Açık")}${sek("yapildi","Yapıldı")}${sek("olmaz","Olmaz")}</div>
    ${l===undefined?`<p class="muted" style="padding:16px 4px;font-size:14px">Yükleniyor…</p>`:R.istekHata&&!l.length?`<p class="muted" style="padding:16px 4px;font-size:14px">İstekler okunamadı.</p>`:
      liste.length?liste.map(x=>{const d=IS_D[x.d]||IS_D.yeni,kim=ad(x.by)||x.n||"Yönetici",degistiren=x.dBy&&x.d!=="yeni"?(ad(x.dBy)||"bir yönetici"):null;
        return `<div class="is-k is-${d[1]}"><div class="is-ust"><b>${esc(kim)}</b><small>${tarih(x.ts)}</small><span class="is-d">${d[0]}</span></div>
        <p class="is-t">${esc(x.t)}</p>
        ${degistiren?`<small class="is-not">${esc(degistiren)} "${d[0]}" yaptı · ${tarih(x.dTs)}</small>`:""}
        <div class="is-ac">${Object.entries(IS_D).filter(([k])=>k!==x.d&&k!=="yeni").map(([k,v])=>`<button class="is-b" data-isd="${k}" data-isid="${esc(x.id)}">${v[0]}</button>`).join("")}${x.by===KDB.uid?`<button class="is-b is-sil" data-issil="${esc(x.id)}">Sil</button>`:""}</div></div>`}).join(""):
      `<p class="muted" style="padding:16px 4px;font-size:14px">${f==="acik"?"Açık istek yok. İlk isteği sen yaz.":"Burada istek yok."}</p>`}`;
}
function istekBagla(){
  const t=$("#isT"),g=$("#isG");if(!t||!g)return;
  t.oninput=()=>{ADM.isTaslak=t.value};
  g.onclick=async()=>{const v=t.value.trim();if(v.length<3){toast("Biraz daha yaz");return}g.disabled=true;
    try{await KDB.istekEkle(v,state.me&&state.me.n);ADM.isTaslak="";t.value="";ADM.isf="acik";toast("İstek eklendi ✓");openAdminRemote()}catch(e){toast("Gönderilemedi: "+(e.code||e.message));g.disabled=false}};
  document.querySelectorAll("[data-isf]").forEach(b=>b.onclick=()=>{ADM.isf=b.dataset.isf;openAdminRemote()});
  document.querySelectorAll("[data-isd]").forEach(b=>b.onclick=()=>{b.disabled=true;KDB.istekDurum(b.dataset.isid,b.dataset.isd).catch(e=>{b.disabled=false;toast("Olmadı: "+(e.code||e.message))})});
  document.querySelectorAll("[data-issil]").forEach(b=>b.onclick=()=>{if(!confirm("İstek silinsin mi?"))return;KDB.istekSil(b.dataset.issil).catch(e=>toast("Silinemedi: "+(e.code||e.message)))});
}

// ---- Sistem > Harcamalar: projenin başından bugüne her kuruş. Yöneticiler ekler, düzeltir, siler. ----
const HR_BAS="2026-11-22";// Kulis'in ilk günü (ilk mesaj)
// Türler: Reklam (Instagram vb. öne çıkarma), Pazarlama (video, müzik, tasarım, ses araçları), Yazılım / altyapı (sunucu, e-posta, yazılım abonelikleri),
// Mağaza / hesap (Google Play, Apple), Alan adı, Test hizmeti, Diğer
const HR_KAT={reklam:["Reklam","#FF8A65"],pazarlama:["Pazarlama","#F06BA8"],yazilim:["Yazılım / altyapı","#B48CFF"],magaza:["Mağaza / hesap","#7C9CFF"],alanadi:["Alan adı","#3FB97F"],test:["Test hizmeti","#E9A23B"],diger:["Diğer","#94A3C0"]};
const trTL=n=>Number(n||0).toLocaleString("tr-TR",{minimumFractionDigits:n%1?2:0,maximumFractionDigits:2})+" ₺";
// Servisler ve süreler: veri/servisler.json (ne zaman bitiyor / yenileniyor). Harcamalar ekranında ikinci sekme.
const SV_DURUM={ucretsiz:["Ücretsiz","ok"],ucretli:["Ücretli","mavi"],deneme:["Deneme süresi","bekl"],surec:["Süreç","bekl"],planli:["Planlanan","gri"]};
function servisHTML(){
  if(!R.servis&&!R.servisYuk){R.servisYuk=true;fetch("veri/servisler.json?v="+Date.now(),{cache:"no-store"}).then(r=>r.json()).then(d=>{R.servis=d;R.servisYuk=false;if($("#adm.open")&&ADM.tab==="servis")openAdminRemote()}).catch(()=>{R.servisYuk=false;R.servis={servisler:[]}})}
  if(!R.servis)return `<p class="muted" style="padding:18px 4px;font-size:14px">Yükleniyor…</p>`;
  const ay=["Ocak","Şubat","Mart","Nisan","Mayıs","Haziran","Temmuz","Ağustos","Eylül","Ekim","Kasım","Aralık"];
  const tr=t=>{const [y,a,d]=t.split("-").map(Number);return `${d} ${ay[a-1]} ${y}`};
  const kalan=t=>Math.ceil((new Date(t+"T00:00:00+03:00").getTime()-Date.now())/864e5);
  const l=[...(R.servis.servisler||[])].sort((a,b)=>(a.bitis?kalan(a.bitis):1e9)-(b.bitis?kalan(b.bitis):1e9));
  const yakin=l.filter(x=>x.bitis&&kalan(x.bitis)<=90);
  return `${yakin.length?`<div class="sv-yakin">${yakin.map(x=>{const k=kalan(x.bitis);return `<div class="sv-y${k<=30?" acil":""}"><b>${k<0?"Bitti":k===0?"Bugün":k+" gün"}</b><span>${esc(x.ad)}</span><small>${tr(x.bitis)}</small></div>`}).join("")}</div>`:""}
    <div class="sv-l">${l.map(x=>{const d=SV_DURUM[x.durum]||SV_DURUM.ucretli,k=x.bitis?kalan(x.bitis):null;
      return `<div class="sv-s"><div class="sv-b"><b>${esc(x.ad)}</b><span class="sv-d sv-${d[1]}">${d[0]}</span></div>
        <p class="sv-ne">${esc(x.ne)}</p>
        <dl class="sv-dl"><div><dt>Bitiş tarihi</dt><dd>${x.bitis?`${tr(x.bitis)} <em class="${k<=30?"acil":k<=90?"yakin":""}">${k<0?"bitti":k+" gün kaldı"}</em>`:"Süresi yok"}${x.tahmini?` <i class="sv-t">tahmini</i>`:""}</dd></div>
          <div><dt>Yenileme</dt><dd>${esc(x.yenileme||"—")}</dd></div><div><dt>Ücret</dt><dd>${esc(x.ucret||"—")}</dd></div></dl>
        ${x.not?`<p class="sv-not">${esc(x.not)}</p>`:""}</div>`}).join("")}</div>
    <p class="gl-son">Son güncelleme: ${esc(R.servis.guncel||"")} · Yeni servis eklenince ya da süre değişince bu liste güncellenir.</p>`;
}
function harcamaHTML(){
  if(!R.hrDin&&window.KDB&&KDB.listenHarcamalar){R.hrDin=true;KDB.listenHarcamalar(l=>{R.harcamalar=l;if($("#adm.open")&&ADM.tab==="harcama"&&!$("#hrForm"))openAdminRemote()})}
  setTimeout(harcamaBagla,0);
  const l=R.harcamalar;
  const ay=["Ocak","Şubat","Mart","Nisan","Mayıs","Haziran","Temmuz","Ağustos","Eylül","Ekim","Kasım","Aralık"];
  const tr=t=>{const [y,a,d]=t.split("-").map(Number);return `${d} ${ay[a-1]} ${y}`};
  const gun=Math.max(1,Math.floor((Date.now()-new Date(HR_BAS+"T00:00:00+03:00").getTime())/864e5)+1);
  if(Array.isArray(l)&&!l.length)harcamaTohum();
  if(l===undefined)return `<p class="muted" style="padding:18px 4px;font-size:14px">Yükleniyor…</p>`;
  if(l===null)return `<p class="muted" style="padding:18px 4px;font-size:14px">Harcamalar okunamadı.</p>`;
  const top=l.reduce((a,x)=>a+(x.tl||0),0),simdi=new Date(),buAy=simdi.getFullYear()+"-"+String(simdi.getMonth()+1).padStart(2,"0");
  const ayTop=l.filter(x=>x.tarih.startsWith(buAy)).reduce((a,x)=>a+(x.tl||0),0),tah=l.filter(x=>x.tahmini).length;
  const katT={};l.forEach(x=>katT[x.kat]=(katT[x.kat]||0)+(x.tl||0));
  const katS=Object.entries(katT).sort((a,b)=>b[1]-a[1]);
  const f=ADM.hrKat||"hepsi",dn=ADM.hrDon||"tum",kz=ADM.hrKes||"hepsi";
  const ayBas=a=>{const d=new Date(simdi.getFullYear(),simdi.getMonth()+a,1);return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")};
  const yedi=new Date(Date.now()-6*864e5+3*3600e3).toISOString().slice(0,10);
  const donemde=x=>dn==="tum"||(dn==="buay"&&x.tarih.startsWith(buAy))||(dn==="gecenay"&&x.tarih.startsWith(ayBas(-1)))||(dn==="7gun"&&x.tarih>=yedi);
  const kesinde=x=>kz==="hepsi"||(kz==="kesin"&&!x.tahmini)||(kz==="tahmini"&&x.tahmini);
  const liste=l.filter(x=>(f==="hepsi"||x.kat===f)&&donemde(x)&&kesinde(x));
  const listeTop=liste.reduce((a,x)=>a+(x.tl||0),0);
  const cip=(grup,k,ad,n)=>`<button class="hr-c${(grup==="kat"?f:grup==="don"?dn:kz)===k?" on":""}" data-hrc="${grup}:${k}">${ad}${n!=null?` <b>${n}</b>`:""}</button>`;
  const katSay=k=>l.filter(x=>x.kat===k&&donemde(x)&&kesinde(x)).length;
  return `<div class="hr-ust">
      <div class="hr-k hr-bas"><span>Başlangıç</span><b>${tr(HR_BAS)}</b><small>${gun}. gün</small></div>
      <div class="hr-k hr-top"><span>Toplam harcama</span><b>${trTL(top)}</b><small>${l.length} kalem${tah?` · ${tah} tahmini`:""}</small></div>
      <div class="hr-k"><span>Bu ay</span><b>${trTL(ayTop)}</b><small>${ay[simdi.getMonth()]}</small></div>
      <div class="hr-k"><span>Günlük ortalama</span><b>${trTL(Math.round(top/gun))}</b><small>${gun} günde</small></div></div>
    ${katS.length?`<div class="hr-dag"><div class="hr-bar">${katS.map(([k,v])=>`<i style="width:${top?v/top*100:0}%;background:${(HR_KAT[k]||HR_KAT.diger)[1]}" title="${(HR_KAT[k]||HR_KAT.diger)[0]}"></i>`).join("")}</div>
      <div class="hr-lej">${katS.map(([k,v])=>`<button class="hr-lk${f===k?" on":""}" data-hrk="${k}"><i style="background:${(HR_KAT[k]||HR_KAT.diger)[1]}"></i>${(HR_KAT[k]||HR_KAT.diger)[0]}<b>${trTL(v)}</b><small>%${top?Math.round(v/top*100):0}</small></button>`).join("")}</div></div>`:""}
    <div class="hr-suz">
      <div class="hr-sr"><span class="hr-sb">Tür</span><div class="hr-cs">${cip("kat","hepsi","Hepsi")}${Object.keys(HR_KAT).filter(k=>l.some(x=>x.kat===k)).map(k=>cip("kat",k,HR_KAT[k][0],katSay(k))).join("")}</div></div>
      <div class="hr-sr"><span class="hr-sb">Dönem</span><div class="hr-cs">${cip("don","tum","Tüm zamanlar")}${cip("don","buay","Bu ay")}${cip("don","gecenay","Geçen ay")}${cip("don","7gun","Son 7 gün")}</div></div>
      <div class="hr-sr"><span class="hr-sb">Tutar</span><div class="hr-cs">${cip("kes","hepsi","Hepsi")}${cip("kes","kesin","Kesin")}${cip("kes","tahmini","Tahmini")}</div></div></div>
    <div class="hr-arac"><span><b>${liste.length} kalem · ${trTL(listeTop)}</b>${(f!=="hepsi"||dn!=="tum"||kz!=="hepsi")?` · <button class="hr-tem" id="hrTemiz">süzgeçleri temizle</button>`:""}</span><button class="btn sm" id="hrYeni">+ Harcama ekle</button></div>
    ${liste.length?`<div class="hr-l">${liste.map(x=>{const k=HR_KAT[x.kat]||HR_KAT.diger;return `<button class="hr-s" data-hre="${esc(x.id)}">
      <i class="hr-n" style="background:${k[1]}"></i><span class="hr-m"><b>${esc(x.kalem)}</b><small>${tr(x.tarih)} · ${k[0]}${x.not?` · ${esc(x.not)}`:""}</small></span>
      <span class="hr-t"><b>${trTL(x.tl)}</b>${x.dvz&&x.dvz!=="TRY"?`<small>${x.orj} ${x.dvz==="USD"?"$":"€"}</small>`:""}${x.tahmini?`<em>tahmini</em>`:""}</span></button>`}).join("")}</div>`:
      (l.length?`<div class="hr-bos"><b>Bu süzgeçlere uyan harcama yok</b><p>Süzgeçleri temizleyip tekrar bak.</p></div>`:`<div class="hr-bos"><b>Henüz harcama yok</b><p>"+ Harcama ekle" ile ilk kalemi gir.</p></div>`)}
    <p class="gl-son">Sadece yöneticiler görür. Tutarlar TL; dövizle ödenenlerde ödeme günündeki TL karşılığını yaz.</p>`;
}
function harcamaBagla(){
  document.querySelectorAll("[data-hrk]").forEach(b=>b.onclick=()=>{ADM.hrKat=ADM.hrKat===b.dataset.hrk?"hepsi":b.dataset.hrk;openAdminRemote()});
  document.querySelectorAll("[data-hrc]").forEach(b=>b.onclick=()=>{const [g,k]=b.dataset.hrc.split(":");if(g==="kat")ADM.hrKat=k;else if(g==="don")ADM.hrDon=k;else ADM.hrKes=k;openAdminRemote()});
  const tz=$("#hrTemiz");if(tz)tz.onclick=()=>{ADM.hrKat="hepsi";ADM.hrDon="tum";ADM.hrKes="hepsi";openAdminRemote()};
  const y=$("#hrYeni");if(y)y.onclick=()=>harcamaForm(null);
  document.querySelectorAll("[data-hre]").forEach(b=>b.onclick=()=>harcamaForm((R.harcamalar||[]).find(x=>x.id===b.dataset.hre)));
}
function harcamaForm(h){
  const bugun=new Date(Date.now()+3*3600e3).toISOString().slice(0,10);h=h||{tarih:bugun,kat:"reklam",tahmini:false};
  const g=document.createElement("div");g.className="hr-ol";g.id="hrForm";
  g.innerHTML=`<form class="hr-f" novalidate><div class="hr-f-bas"><b>${h.id?"Harcamayı düzenle":"Yeni harcama"}</b><button type="button" class="hk-btn" id="hrX" aria-label="Kapat">${IC.close}</button></div>
    <label>Ne için?<input id="hrKalem" maxlength="120" value="${esc(h.kalem||"")}" placeholder="Örn. Instagram reklam bakiyesi" required></label>
    <div class="hr-f-2"><label>Tarih<input id="hrTarih" type="date" value="${esc(h.tarih)}" max="${bugun}"></label>
      <label>Tür<select id="hrKat">${Object.entries(HR_KAT).map(([k,v])=>`<option value="${k}"${h.kat===k?" selected":""}>${v[0]}</option>`).join("")}</select></label></div>
    <div class="hr-f-2"><label>Tutar (TL)<input id="hrTl" inputmode="decimal" value="${h.tl!=null?String(h.tl).replace(".",","):""}" placeholder="0"></label>
      <label>Döviz (isteğe bağlı)<div class="hr-dv"><input id="hrOrj" inputmode="decimal" value="${h.orj!=null?String(h.orj).replace(".",","):""}" placeholder="—"><select id="hrDvz"><option value="TRY">—</option><option value="USD"${h.dvz==="USD"?" selected":""}>$</option><option value="EUR"${h.dvz==="EUR"?" selected":""}>€</option></select></div></label></div>
    <label>Not (isteğe bağlı)<input id="hrNot" maxlength="300" value="${esc(h.not||"")}" placeholder="Örn. KDV dahil, kart sonu 1502"></label>
    <label class="hr-cb"><input type="checkbox" id="hrTah"${h.tahmini?" checked":""}> Tutar tahmini (kesin rakamı sonra düzelteceğim)</label>
    <p class="warn" id="hrW" hidden></p>
    <div class="hr-f-alt">${h.id?`<button type="button" class="btn line sm" id="hrSil">Sil</button>`:"<span></span>"}<button class="btn" id="hrKay">Kaydet</button></div></form>`;
  document.body.appendChild(g);
  const kapat=()=>{g.remove();openAdminRemote()};$("#hrX").onclick=kapat;g.onclick=e=>{if(e.target===g)kapat()};
  const sayi=v=>Number(String(v||"").replace(/\./g,"").replace(",","."));
  g.querySelector("form").onsubmit=async e=>{e.preventDefault();const w=$("#hrW");w.hidden=true;
    const d={tarih:$("#hrTarih").value,kalem:$("#hrKalem").value.trim(),kat:$("#hrKat").value,tl:sayi($("#hrTl").value),dvz:$("#hrDvz").value,orj:sayi($("#hrOrj").value),not:$("#hrNot").value.trim(),tahmini:$("#hrTah").checked};
    const hata=d.kalem.length<2?"Ne için harcandığını yaz":!/^\d{4}-\d{2}-\d{2}$/.test(d.tarih)?"Tarih seç":!(d.tl>=0)||!$("#hrTl").value.trim()?"Tutarı TL olarak yaz":d.dvz!=="TRY"&&!(d.orj>0)?"Döviz tutarını yaz ya da dövizi boş bırak":null;
    if(hata){w.textContent=hata;w.hidden=false;return}
    const b=$("#hrKay");b.disabled=true;try{await KDB.harcamaKaydet(h.id||null,d);toast("Kaydedildi ✓");kapat()}catch(er){b.disabled=false;w.textContent="Kaydedilemedi: "+(er.code||er.message);w.hidden=false}};
  const s=$("#hrSil");if(s)s.onclick=async()=>{if(!confirm("Bu harcama silinsin mi?"))return;try{await KDB.harcamaSil(h.id);toast("Silindi");kapat()}catch(er){toast("Silinemedi: "+(er.code||er.message))}};
  setTimeout(()=>{const k=$("#hrKalem");if(k&&!h.id)k.focus()},50);
}

// İlk harcama listesi veritabanına yazıldı (12 Aralık 2026); tutarlar artık sadece yöneticilerin gördüğü veritabanında.
function harcamaTohum(){}

// ---------- Kulis FM: yayını aç / değiştir / kapat (config/genel.fm) ----------
function fmAdmHTML(){
  setTimeout(fmAdmBagla,0);
  const ak=R.fm||"",sec=(id,ad,alt)=>`<button class="fm-adm-s${ak===id?" on":""}" data-fmsec="${id}" aria-pressed="${ak===id}"><span class="fm-adm-n"><b>${ad}</b><small>${alt}</small></span><span class="fm-adm-d">${ak===id?"Yayında":"Bunu çal"}</span></button>`;
  return `<p class="hint ym-ac">Bir yayın seçince Keşfet'teki "Çok yakında" bandı herkeste anında canlı Kulis FM'e döner. Üyeler Oynat'a basıp dinler, ses ayarlar. "Kapat"a basınca eski "Çok yakında" bandı geri gelir, dinleyenlerin sesi kesilir.</p>
    <div class="fm-adm-durum ${ak?"acik":""}"><i></i>${ak?"Şu an yayında: <b>"+esc((FM_KANAL[ak]||{}).ad||ak)+"</b>":"Kulis FM kapalı: üyeler \"Çok yakında\" bandını görüyor"}</div>
    <p class="fm-dinleyen fm-adm-dy" id="fmAdmDinleyen"><i></i><span>Dinleyenler sayılıyor…</span></p>
    <div class="fm-adm-l">
      ${sec("kendi","Kulis FM Canlı (benim yayınım)","Bilgisayardaki mikrofon yayını: önce BUTT'ta yayını başlat")}
      ${sec("cfm","Christmas FM Classics","Eski usul Noel klasikleri, crooner'lar")}
      ${sec("tcs","The Christmas Station","Reklamsız Noel şarkıları, eski ve yeni karışık")}
      ${sec("kar","Karlı Yılbaşı (YouTube videosu)","11 saatlik kar ve yılbaşı ambiyansı, görüntüsüyle çalar")}
      <button class="fm-adm-s kapat${!ak?" on":""}" data-fmsec="" aria-pressed="${!ak}"><span class="fm-adm-n"><b>Kapat</b><small>"Çok yakında" bandına geri dön</small></span><span class="fm-adm-d">${!ak?"Şu an böyle":"Kapat"}</span></button>
    </div>
    <p class="hint" style="margin-top:12px">Kendin dinlemek için Keşfet'teki banda dokun. Noel yayınları dışarıdaki radyolardan, "benim yayınım" senin bilgisayarından geliyor. Yayın kapalıysa ya da bilgisayar kapanırsa üyeye "şu an ulaşılamadı" yazar, site bozulmaz.</p>`;
}
function fmAdmBagla(){if(typeof fmDinleyenGuncelle==="function")fmDinleyenGuncelle();document.querySelectorAll("[data-fmsec]").forEach(b=>{if(b.dataset.b)return;b.dataset.b=1;b.onclick=async()=>{
  const yeni=b.dataset.fmsec;if(yeni===(R.fm||"")&&yeni!=="kendi")return;// canlı yayındayken tekrar basınca konu değiştirilir / bildirim atılır
  const ad=yeni?(FM_KANAL[yeni]||{}).ad:"";
  if(yeni==="kendi"&&KDB.fmYayin){const sec=await fmAdmKonuPencere();if(!sec)return;
    document.querySelectorAll("[data-fmsec]").forEach(x=>x.disabled=true);
    try{if(R.fm!=="kendi"){await KDB.setFm("kendi");fmAyarGeldi("kendi")}}catch(e){toast("Açılamadı: "+(e.code||e.message));document.querySelectorAll("[data-fmsec]").forEach(x=>x.disabled=false);return}
    try{const r=await KDB.fmYayin(sec.konu,sec.bildir);
      toast(!sec.bildir?"Kulis FM canlı yayında (bildirim gönderilmedi)":r.gitti?`Yayın açıldı, bildirim ${r.gitti} kişiye gönderildi`:r.atlandi==="gunluk"?"Yayın açıldı. Bugünkü 2 bildirim hakkın doldu, bildirim gitmedi":r.atlandi==="ara"?`Yayın açıldı. Son bildirimin üzerinden 30 dk geçmedi, bildirim gitmedi (${r.kalanDk} dk sonra gönderebilirsin)`:"Yayın açıldı")}
    catch(e){toast("Yayın açıldı ama konu/bildirim gönderilemedi: "+(e.code||e.message))}
    openAdminRemote();return}
  if(!confirm(yeni?`Kulis FM'de "${ad}" çalsın mı?\n\nKeşfet'teki bant herkeste anında canlı oynatıcıya döner.`:"Kulis FM kapansın mı?\n\nDinleyenlerin sesi kesilir, Keşfet'te yine \"Çok yakında\" bandı görünür."))return;
  document.querySelectorAll("[data-fmsec]").forEach(x=>x.disabled=true);
  try{await KDB.setFm(yeni);fmAyarGeldi(yeni);toast(yeni?`Kulis FM yayında: ${ad}`:"Kulis FM kapandı");openAdminRemote()}
  catch(e){toast("Değiştirilemedi: "+(e.code||e.message));document.querySelectorAll("[data-fmsec]").forEach(x=>x.disabled=false)}}})}

// Canlı yayını açarken: konu yaz, bildirimle ya da bildirimsiz aç. Dönüş {konu,bildir} ya da vazgeçince null.
function fmAdmKonuPencere(){
  const eski=(R.fmKonu||"").slice(0,80);
  const p=admPencere(`<h3>Canlı yayını aç</h3><p>Önce BUTT'ta yayını başlat. Bu geceki konuyu yaz, istersen herkese bildirim gitsin.</p>
    <label class="ym-p-etk" for="fmKonuIn">Bu geceki konu ne?</label>
    <textarea id="fmKonuIn" class="city-search ym-p-konu" maxlength="80" rows="2" placeholder="Ör. Eski sevgiliye yazılmayan mesajlar 💔">${esc(eski)}</textarea>
    <small class="ym-p-say" id="fmKonuSay">${eski.length}/80</small>
    <div class="ym-p-onizle" aria-hidden="true"><span class="ym-p-oi">K</span><span class="ym-p-om"><b>🔴 Kulis FM canlı</b><span id="fmKonuOn">${esc(eski)||"Konu burada görünecek"}</span></span></div>
    <p class="hint ym-p-not">Günde en fazla 2 bildirim gider, iki bildirim arası en az 30 dakika olmalı. Bildirimi kapatanlara ve sessiz saatindekilere gitmez.</p>
    <button class="btn wide ym-p-ana" data-ympok ${eski.trim().length>=3?"":"disabled"}>Yayını aç ve herkese bildir</button>
    <button class="ym-p-vaz ym-p-sessiz" data-ympsessiz>Bildirimsiz aç</button>
    <button class="ym-p-vaz" data-ympv>Vazgeç</button>`);
  const o=admPencere.son,t=o.querySelector("#fmKonuIn"),ok=o.querySelector("[data-ympok]");
  const guncelle=()=>{const v=t.value.replace(/\s+/g," ").trim();o.querySelector("#fmKonuSay").textContent=t.value.length+"/80";o.querySelector("#fmKonuOn").textContent=v||"Konu burada görünecek";ok.disabled=v.length<3};
  t.oninput=guncelle;setTimeout(()=>{try{t.focus();t.setSelectionRange(t.value.length,t.value.length)}catch(e){}},60);
  ok.onclick=()=>o._kapa({konu:t.value.replace(/\s+/g," ").trim(),bildir:true});
  o.querySelector("[data-ympsessiz]").onclick=()=>o._kapa({konu:t.value.replace(/\s+/g," ").trim(),bildir:false});
  return p;
}

// ============ Yönetim paneli: yeni düzen (12 Aralık 2026) ============

// sekmenin üstü: bölüm içi çipler; "Daha fazla" alt sayfalarında geri düğmesi + kardeş sayfalar
function admUstHTML(g,sayi,sahip){
  const cip=(l)=>`<div class="adm-tabs" role="tablist">${l.map(([k,n])=>`<button role="tab" data-admt="${k}" aria-selected="${ADM.tab===k}">${n}${sayi[k]?` <span>${sayi[k]}</span>`:""}</button>`).join("")}</div>`;
  if(g.k==="daha"){if(ADM.tab==="daha")return "";
    const b=ADM_DAHA.find(([,l])=>l.some(([k])=>k===ADM.tab))||ADM_DAHA[0];
    const l=b[1].filter(([k])=>sahip||!ADM_SAHIP.has(k));
    return `<button class="adm-geri" data-admgit="daha">${IC.back||"‹"} Daha fazla</button>${l.length>1?cip(l.map(([k,n])=>[k,n])):""}`}
  return g.alt.length>1?cip(g.alt):`<div class="adm-alt-bos"></div>`;
}
const admFark=(a,b)=>{if(b==null)return "";if(!b)return a?`<i class="ym-up">▲ yeni</i>`:`<i class="ym-eq">dün bu saatte 0</i>`;const d=Math.round((a-b)*100/b);return d?`<i class="${d>0?"ym-up":"ym-dn"}">${d>0?"▲":"▼"} %${Math.abs(d)} dün bu saatten</i>`:`<i class="ym-eq">dün bu saatle aynı</i>`};
// Rekorlar, eski görünüm (24 Aralık 2026): yeni görünümdekiyle (yonetim-yeni.html > rekorlar) aynı kurallar ve aynı kaynak.
// Türkiye günü; aynı sayıya iki gün ulaşıldıysa rekor ilk ulaşanındır. Biten günlerin itiraf sayısı bu cihazda saklanır.
const REKOR_IC={taht:'<path d="M7 4h10v5a5 5 0 0 1-10 0z"/><path d="M7 5.5H4V7a3.5 3.5 0 0 0 3.4 3.5M17 5.5h3V7a3.5 3.5 0 0 1-3.4 3.5M12 14v3.5M8.5 20.5h7"/>',uye:'<circle cx="10" cy="8" r="3.5"/><path d="M3.5 20a6.5 6.5 0 0 1 13 0M19 8v6M16 11h6"/>',msj:'<path d="M4 5h16v11H9l-5 4z"/>',iki:'<path d="M3 4h12v8H8l-5 4zM18 9h3v11l-4-3h-7v-2"/>',kalp:'<path d="M12 20S4 15 4 9.5A4 4 0 0 1 12 8a4 4 0 0 1 8 1.5C20 15 12 20 12 20z"/>',perde:'<path d="M3 4h18M5 4c0 7-1 12-1 16 4-2 6-8 6-16M19 4c0 7 1 12 1 16-4-2-6-8-6-16"/>',tel:'<path d="M6 3h3l2 5-2.5 1.5a11 11 0 0 0 6 6L16 13l5 2v3a3 3 0 0 1-3 3A15 15 0 0 1 3 6a3 3 0 0 1 3-3z"/>',kam:'<path d="M3 6.5h12v11H3zM15 10.5l6-3.5v10l-6-3.5"/>',kalem:'<path d="M4 20l1-5L16 4l4 4L9 19zM14 6l4 4"/>',yildiz:'<path d="M12 3l2.5 6.5L21 12l-6.5 2.5L12 21l-2.5-6.5L3 12l6.5-2.5z"/>'};
async function rekorVeri(){
  if(R.rkYuk||!window.KDB||!KDB.istatistik||(R.rkV&&Date.now()-R.rkV.at<3e5))return;R.rkYuk=true;
  try{
    const [l,as]=await Promise.all([KDB.istatistik(5000),KDB.astroArsivListe?KDB.astroArsivListe().catch(()=>[]):[]]),V={at:Date.now(),D:{},as:{},it:null,rekor:null},bg=istGunKey(Date.now());
    (l||[]).forEach(x=>{if(x.gun==="rekor")V.rekor=x;else if(/^\d{4}-\d\d-\d\d$/.test(x.gun))V.D[x.gun]=x});
    (as||[]).forEach(x=>[x.ts,x.ek].forEach(t=>{if(t){const g=istGunKey(t);V.as[g]=(V.as[g]||0)+1}}));
    if(KDB.itirafSay)try{
      let s={};try{s=JSON.parse(localStorage.getItem("kulis_itiraf_gun"))||{}}catch(e){}
      const gl=[];for(let t=Date.parse((Object.keys(V.D).sort()[0]||bg)+"T00:00:00+03:00");istGunKey(t)<=bg;t+=864e5)gl.push(istGunKey(t));
      const ek=gl.filter(g=>g===bg||!(s[g]>=0));
      for(let i=0;i<ek.length;i+=8)await Promise.all(ek.slice(i,i+8).map(async g=>{const b=Date.parse(g+"T00:00:00+03:00"),n=await KDB.itirafSay(b,b+864e5);if(typeof n==="number")s[g]=n}));
      V.it=Object.assign({},s);delete s[bg];try{localStorage.setItem("kulis_itiraf_gun",JSON.stringify(s))}catch(e){}
    }catch(e){}
    R.rkV=V;if(V.rekor)R.rekor=V.rekor;
  }catch(e){R.rkHata=true}
  R.rkYuk=false;if($("#adm.open")&&ADM.tab==="rekorlar")openAdminRemote()}
function rekorHTML(uyeler,o){
  if(!R.rkHata)rekorVeri();const V=R.rkV;
  if(!V)return `<p class="hint ym-not">${R.rkHata?"Rekorlar okunamadı. Paneli yenileyip tekrar aç.":"Rekorlar yükleniyor…"}</p>`;
  const bg=istGunKey(Date.now()),f=n=>Number(n).toLocaleString("tr-TR"),tar=(g,u)=>new Date(g+"T12:00:00+03:00").toLocaleDateString("tr-TR",Object.assign({timeZone:TRZ,day:"numeric",month:"long"},u?{year:"numeric",weekday:"long"}:{}));
  const top=(...a)=>{const s={};Object.keys(V.D).forEach(g=>{const n=a.reduce((t,k)=>t+(+V.D[g]["e_"+k]||0)+(+V.D[g]["g_"+k]||0),0);if(n)s[g]=n});return s};
  const enI=(s,yok)=>{let g="",n=0;Object.keys(s).sort().forEach(k=>{if(k!==yok&&k<=bg&&s[k]>n){n=s[k];g=k}});return{g,n}};
  const kart=(ic,ad,n,br,alt,not,oran,yz,al)=>`<div class="ym-rk ${al?"al":""}"><div class="ust">${admSvg(REKOR_IC[ic])}<span><small>${ad}</small><b>${f(n)} <em>${br}</em></b><small>${alt}</small></span>${not?`<i>${not}</i>`:""}</div>${yz?`<div class="cub"><u style="width:${Math.min(100,Math.round(oran*100))}%"></u></div><p>${yz}</p>`:""}</div>`;
  const gun=(ic,ad,br,s)=>{const r=enI(s);if(!r.g)return "";const b=s[bg]||0;
    if(r.g===bg){const x=enI(s,bg);return kart(ic,ad,r.n,br,tar(r.g,1),"Yeni rekor",1,x.g?`Önceki rekor: ${tar(x.g)}, ${f(x.n)} ${br}`:"",1)}
    return kart(ic,ad,r.n,br,tar(r.g,1),"",b/r.n,`${b?`Bugün ${f(b)} ${br}.`:"Bugün henüz yok."} Rekoru geçmek için ${f(r.n+1-b)} ${br} daha lazım.`)};
  const uye={};uyeler.forEach(u=>{const g=istGunKey(u.created);uye[g]=(uye[g]||0)+1});
  const a=V.rekor,yn=a&&o>a.n;
  return `<p class="ym-ara">Kulis'te bugüne kadarki en yüksek sayılar ve hangi gün olduğu. Rekor kırılınca burası kendiliğinden yenilenir.</p><div class="ym-rkl">${[
    a&&a.n?kart("taht","Sitenin en kalabalık anı",yn?o:a.n,"üye",yn?"Şu an sitede olan üye":fmtDate(a.ts),yn||istGunKey(a.ts)===bg?"Yeni rekor":"",yn?1:o/a.n,yn?`Önceki rekor: ${f(a.n)} üye`:`Şu an sitede ${f(o)} üye var. Rekoru geçmek için ${f(a.n+1-o)} üye daha lazım.`,1):"",
    gun("msj","En çok mesaj yazılan gün","mesaj",top("mesaj")),
    gun("kalp","En çok eşleşme olan gün","eşleşme",top("esles")),
    gun("uye","En çok yeni üye gelen gün","yeni üye",uye),
    gun("iki","En çok kişinin mesaj yazdığı gün","üye",top("mk")),
    V.it?gun("kalem","En çok itiraf yazılan gün","itiraf",V.it):"",
    gun("perde","En çok perde açılan gün","perde",top("perde")),
    gun("tel","En çok sesli arama yapılan gün","arama",top("sesOk")),
    gun("kam","En çok görüntülü arama yapılan gün","arama",top("vidOk")),
    gun("yildiz","Astroloğa en çok soru sorulan gün","soru",V.as)].join("")}</div>`}
// İtiraf katları (28 Aralık 2026, Berk): 1., 100., 500., 1000. itirafı kim yazdı, ne yazdı. İki panel aynı yazıları buradan alır.
// Anonim itirafın yazanını sunucu göndermez. Yazılar düz metindir, ekrana koyan kaçışını kendisi yapar.
const itKatYazi=k=>{const f=n=>Number(n).toLocaleString("tr-TR"),g=k.sure/864e5,o=k.o,sil={silindi:"Bu itiraf sonradan silinmiş, yazısı artık yok.",gizli:"Yazan hesabını silmiş, itirafı gizli."}[k.durum];
  return{bas:`${f(k.n)}. itiraf`,ne:new Date(k.ts).toLocaleString("tr-TR",{timeZone:"Europe/Istanbul",day:"numeric",month:"long",year:"numeric",weekday:"long",hour:"2-digit",minute:"2-digit"}),
    kim:sil?"":k.anon?"Anonim":k.ad||"Adı bulunamadı",tur:sil?"":{soru:"Günün sorusuna cevap",kart:"Gökyüzü kartı paylaşımı"}[k.tur]||"İtiraf",q:!sil&&k.q||"",t:sil||k.t||"Yazısı yok",sil:!!sil,
    ilgi:sil?"":`${f(k.tepki)} tepki, ${f(k.yorum)} yorum${k.ed?", sonradan düzenlendi":""}`,
    sat:k.n===1?[]:[["Önceki kattan buraya",g<1?`${f(Math.max(1,Math.round(k.sure/36e5)))} saatte`:`${f(Math.round(g))} günde`],...(o?[...(o.kadin==null?[]:[["Yazanlar",`%${o.kadin} kadın, %${100-o.kadin} erkek`]]),["Ekibin yazdığı",`%${o.ekip}`],["Anonim",`%${o.anon}`],["Günün sorusuna cevap",`%${o.soru}`],["İtiraf başına",`${f(o.tepki)} tepki, ${f(o.yorum)} yorum`],["Hiç karşılık almayan",`%${o.sessiz}`]]:[["Katın özeti","24 saat dolunca"]])]}};
const itKatYol=d=>{const f=n=>Number(n).toLocaleString("tr-TR"),kal=Math.max(0,d.sonraki-d.toplam),g=d.gunde>0?Math.ceil(kal/d.gunde):0;return{n:f(d.toplam),s:f(d.sonraki),oran:Math.min(100,Math.round(d.toplam*100/d.sonraki)),yz:`${f(d.sonraki)}. itirafa ${f(kal)} kaldı.${g?` Son 5 günün hızıyla yaklaşık ${f(g)} gün.`:""}`}};
const IT_KAT_NOT="Kulis'in kendi duyuruları sayılmaz. Bir kat dolunca o itiraf kayda geçer, sonradan silinen itiraflar sırayı değiştirmez. Yazanlar satırı takma adla yazılanlardan sayılır. Anonim yazanın kim olduğu ekibe de görünmez.";
function itKatHTML(){
  if(!R.ikYuk&&window.KDB&&KDB.adminItirafKat&&(!R.ikV||Date.now()-R.ikAt>3e5)&&!(R.ikHata&&Date.now()-R.ikAt<6e4)){R.ikYuk=true;KDB.adminItirafKat().then(d=>{if(!d||!Array.isArray(d.katlar))throw 0;R.ikV=d;R.ikHata=false}).catch(()=>{R.ikHata=true}).then(()=>{R.ikYuk=false;R.ikAt=Date.now();if($("#adm.open")&&ADM.tab==="itirafkat")openAdminRemote()})}
  const d=R.ikV;if(!d)return `<p class="hint ym-not">${R.ikHata?"Katlar okunamadı. Bir dakika sonra yeniden aç.":"Katlar yükleniyor…"}</p>`;
  const y=itKatYol(d);
  return `<p class="ym-ara">Kulis'in 1., 100., 500. ve 1000. itirafı. Kim yazdı, ne yazdı, o kat nasıl doldu.</p><div class="ym-rkl ym-ik"><div class="ym-rk al"><div class="ust">${admSvg(REKOR_IC.kalem)}<span><small>Üyelerin yayındaki itirafı</small><b>${y.n}</b></span></div><div class="cub"><u style="width:${y.oran}%"></u></div><p>${y.yz}</p></div>${d.katlar.slice().reverse().map(k=>{const z=itKatYazi(k),uv=k.uid&&(R.usersRaw||[]).some(u=>u.id===k.uid);
    return `<div class="ym-rk" data-ik="${k.n}"><div class="ust"><span><b>${z.bas}</b><small>${z.ne}</small></span></div>${z.kim?`<div class="ik-kim">${uv?`<button type="button" data-ikuye="${esc(k.uid)}">${esc(z.kim)}</button>`:`<b>${esc(z.kim)}</b>`}<small>${z.tur}</small></div>`:""}${z.q?`<p class="ik-q">${esc(z.q)}</p>`:""}<p class="ik-t${z.sil?" sil":""}">${esc(z.t)}</p>${z.ilgi?`<p>${z.ilgi}</p>`:""}${z.sat.length?`<dl>${z.sat.map(([a,b])=>`<div><dt>${a}</dt><dd>${b}</dd></div>`).join("")}</dl>`:""}</div>`}).join("")}</div><p class="hint ym-not">${IT_KAT_NOT}</p>`}
function anaHTML(c){
  const istY=()=>{if(!R.ist&&!R.istYuk&&R.admin&&window.KDB&&KDB.istatistik){R.istYuk=true;KDB.istatistik(400).then(l=>{R.etkDurum=(l||[]).find(x=>x.gun==="etk_durum")||null;R.ist=(l||[]).filter(x=>/^\d{4}-\d\d-\d\d$/.test(x.gun));R.istYuk=false;if($("#adm.open")&&ADM.tab==="ana")openAdminRemote()}).catch(()=>{R.istYuk=false;R.ist=[]})}};istY();
  if(R.admin&&!R.dgBek&&!R.dgYuk&&window.KDB&&KDB.dogrulamaBekleyen){R.dgYuk=true;KDB.dogrulamaBekleyen().then(l=>{R.dgBek=l;R.dgYuk=false;if($("#adm.open")&&ADM.tab==="ana")openAdminRemote()}).catch(()=>{R.dgYuk=false;R.dgBek=[]})}
  if(R.admin&&R.rekor===undefined&&window.KDB&&KDB.rekorOku){R.rekor=null;KDB.rekorOku().then(r=>{R.rekor=r&&r.n?r:null;if(R.rekor&&$("#adm.open")&&ADM.tab==="ana")openAdminRemote()}).catch(()=>{})}
  const now=Date.now(),bugunK=istGunKey(now),dunK=istGunKey(now-864e5),bg=(R.ist||[]).find(x=>x.gun===bugunK)||{},dn=(R.ist||[]).find(x=>x.gun===dunK)||{};
  const v=(x,a)=>(+x["e_"+a]||0)+(+x["g_"+a]||0);
  const d0=dayStart(),dunU=c.all.filter(u=>u.created>=d0-864e5&&u.created<now-864e5).length;
  // dün bu saate kadar: saatlik döküm (sa) varsa geçmiş saatler tam, içinde bulunulan saat dakikaya göre oranlanır; döküm yoksa kıyas gösterilmez
  const trS=new Date(now+3*36e5),sS=trS.getUTCHours(),dkO=trS.getUTCMinutes()/60;
  const dunSaat=(alanlar)=>{const sa=dn.sa;if(!sa)return null;let t=0;alanlar.forEach(a=>{const m=sa[a]||{};for(let h=0;h<sS;h++)t+=+m[String(h).padStart(2,"0")]||0;t+=(+m[String(sS).padStart(2,"0")]||0)*dkO});return Math.round(t)};
  // reklamdan üye: hesap kayıtlarından (huniHesap), dün aynı saate kadarla kıyas
  const hY=huniSimdi(),anaE=()=>ADM.tab==="ana",hB=R.admin?huniAl(d0,hY,anaE):null,hD=R.admin?huniAl(d0-864e5,hY-864e5,anaE):null;
  const rUye=d=>d&&d.uye?Object.values(d.uye.kaynak||{}).reduce((a,x)=>a+x,0):null;
  const sik=c.openReps.length,msj=(R.ekipList||[]).filter(x=>cdDurum(x)==="bekl"&&!/rozet/i.test(x.last||"")).length,roz=R.admin?((R.dgBek||[]).length+c.rozetIst.length):0;
  const bek=[[sik,"şikâyet","sikayet"],[msj,"destek talebi","destek"],[astroBekleyen().length,"astrolog sorusu","astro"],[roz,"rozet",(R.dgBek||[]).length?"dogru":"destek"]].filter(x=>x[0]);
  const kart=(ad,deger,f)=>`<div class="ym-k"><small>${ad}</small><b>${deger}</b>${f||""}</div>`;
  const gun7=[];for(let i=6;i>=0;i--){const b=d0-i*864e5;gun7.push({t:b,u:c.all.filter(u=>u.created>=b&&u.created<b+864e5).length})}
  const en=Math.max(1,...gun7.map(g=>g.u));
  const hataBugun=R.admin?c.errs.filter(e=>(e.ts||0)>=d0).length:0;
  const fm=typeof R.fm==="string"&&R.fm&&typeof FM_KANAL!=="undefined"&&FM_KANAL[R.fm];
  if(fm)setTimeout(()=>{if(typeof fmDinleyenGuncelle==="function")fmDinleyenGuncelle()},0);
  if(!R.gunluk&&!R.gunlukYuk){R.gunlukYuk=true;fetch("veri/gelistirme.json?v="+Date.now(),{cache:"no-store"}).then(r=>r.json()).then(d=>{R.gunluk=glDuz(d);R.gunlukYuk=false;if($("#adm.open")&&ADM.tab==="ana")openAdminRemote()}).catch(()=>{R.gunlukYuk=false;R.gunluk={gunler:[]}})}
  const glBug=R.gunluk?(R.gunluk.gunler||[]).slice(-1)[0]:null,glM=glBug?glBug.m||[]:[],glOk=glM.filter(m=>m[2]==="ok").length,glBek=(R.gunluk?(R.gunluk.gunler||[]).flatMap(g=>g.m||[]):[]).filter(m=>m[2]==="bekl").length;
  const hiz=[["duyuru","Duyuru gönder",'<path d="M3 10v4h3l6 4V6L6 10z"/><path d="M16 9a4 4 0 0 1 0 6"/>'],["hikaye","Hikâye ekle",'<circle cx="12" cy="12" r="9"/><path d="M12 8v8M8 12h8"/>'],["fm","Kulis FM",'<path d="M4 15v-3a8 8 0 0 1 16 0v3"/><rect x="3" y="14" width="4.5" height="6.5" rx="1.6"/><rect x="16.5" y="14" width="4.5" height="6.5" rx="1.6"/>'],["uye","Üye bul",'<circle cx="11" cy="11" r="6.5"/><path d="M20 20l-4.2-4.2"/>']];
  return `<p class="ym-ara" style="margin:-2px 2px 12px">${new Date().toLocaleDateString("tr-TR",{timeZone:TRZ,weekday:"long",day:"numeric",month:"long"})}</p>
    ${R.admin?`<div class="ym-hiz">${hiz.map(([t,n,ic])=>`<button data-admgit="${t}">${admSvg(ic)}<b>${n}</b></button>`).join("")}</div>`:""}
    <div class="ym-bek ${bek.length?"":"temiz"}"><b>${bek.length?"Seni bekleyenler":"Her şey yolunda ✓"}</b>${bek.length?`<div>${bek.map(([n,ad,t])=>`<button data-admgit="${t}">${n} ${ad}</button>`).join("")}</div>`:`<small>Bekleyen şikâyet, destek talebi, astrolog sorusu ya da rozet isteği yok.</small>`}</div>
    ${hataBugun?`<button class="ym-uyari" data-admgit="hata">⚠ Bugün ${hataBugun} yeni hata kaydı var</button>`:""}
    ${R.uid==="yKz7mewPvJYXTVJqbdIlcrvaqTT2"&&admUsers().length>=1000?`<div class="ym-bek ym-nox"><b>🎉 1000 üye olduk</b><small>nox, 1000 üye olunca sana şahsi bir itirafta bulunacağını söylemişti. Sözünü hatırlat. Hatırlamadıysan: ithafed</small></div>`:""}
    ${R.admin?`<div class="ym-kpi ym-ana6">
      ${kart("Yeni üye",c.newToday.length,admFark(c.newToday.length,dunU))}
      ${kart("Şu an sitede",c.online.length,R.rekor?`<i class="ym-eq">rekor ${Math.max(R.rekor.n,c.online.length)} üye, ${c.online.length>R.rekor.n?"şu an":""+new Date(R.rekor.ts).toLocaleString("tr-TR",{timeZone:TRZ,day:"numeric",month:"long",hour:"2-digit",minute:"2-digit"})}</i>`:"")}
      ${kart("Bugün giren",c.activeToday.length,"")}
      ${kart("Reklam linkinden üye",rUye(hB)==null?"…":rUye(hB),rUye(hB)!=null&&rUye(hD)!=null?admFark(rUye(hB),rUye(hD)):"")}
      ${kart("Eşleşme",R.ist?v(bg,"esles"):"…",R.ist?admFark(v(bg,"esles"),dunSaat(["esles"])):"")}
      ${kart("Mesajlaşan",R.ist?v(bg,"mk"):"…",R.ist?admFark(v(bg,"mk"),dunSaat(["mk"])):"")}</div>
    ${R.rekor?`<button class="ym-rk ym-rkb" data-admgit="rekorlar">${admSvg(REKOR_IC.taht)}<span><b>${c.online.length>R.rekor.n?`Yeni rekor: Şu an sitede ${c.online.length} üye var`:`Rekor: Sitede aynı anda ${R.rekor.n} üye vardı`}</b><small>${c.online.length>R.rekor.n?`Önceki rekor ${R.rekor.n} üyeydi`:fmtDate(R.rekor.ts)}. Bütün rekorları gör</small></span><i>›</i></button>`:""}
    <h3 class="ym-h">Son 7 gün · yeni üye</h3>
    <div class="ym-kart ym-graf"><div class="ym-bars">${gun7.map(g=>`<div title="${g.u} yeni üye"><i class="u" style="height:${Math.max(g.u?6:2,g.u*100/en)}%"></i></div>`).join("")}</div>
      <div class="ym-bl">${gun7.map((g,i)=>`<span>${i===6?"Bugün":new Date(g.t).toLocaleDateString("tr-TR",{timeZone:TRZ,weekday:"short"})}</span>`).join("")}</div></div>
    ${glBug?`<h3 class="ym-h">Geliştirme günlüğü</h3><button class="ym-gl" data-admgit="gunluk"><span class="ym-gl-s"><b>${glOk}</b><small>bugün biten</small></span><span class="ym-gl-s"><b>${glBek}</b><small>bekleyen</small></span><span class="ym-gl-t">${esc(glBug.b||"")}<small>${glM.slice(-2).map(m=>esc(m[0].slice(0,60))).join(" · ")}</small></span><span class="ym-ok">›</span></button>`:""}
    <button class="ym-fm ${fm?"acik":""}" data-admgit="fm"><i></i><span>${fm?`<b>Kulis FM yayında</b> · ${esc(fm.ad)}`:"<b>Kulis FM kapalı</b>"}</span>${fm?`<p class="fm-dinleyen fm-adm-dy" id="fmAdmDinleyen"><i></i><span>…</span></p>`:""}</button>
    <button class="adm-geri ym-detay" data-admgit="rk_buyume">Bütün rakamlar ›</button>`:""}`;
}
// Gelen kutusunda bekleyen her iş: "Hepsi" listesi ve bütün sayaçlar buradan beslenir
function admBekleyenler(openReps){
  const isler=[];
  (openReps||[]).forEach(r=>{const in_=skDurum(r)==="ince",ac=skAcil(r)&&!in_,dk=skDikkat(r);// incelemeye alınan şikâyet açık kalır ama yeni gelenlerin altına iner
    isler.push({o:ac?0:in_?1.5:1,ts:r.ts||0,tur:dk?"DİKKAT":skAnlat(r)?"BİZE ANLAT":ac?"ACİL":"ŞİKÂYET",dk,cls:ac||dk?"kir":"tur",dr:SK_DURUM[skDurum(r)],b:esc(skListe(r).b),s:`${esc(skListe(r).s)} · ${in_?`İnceleniyor${r.incBy?" ("+esc(skIsim(r.incBy))+")":""} · `:""}${relTime(tms0(r.ts))}`,git:"sikayet",id:r.id,an:skAnlat(r)})});
  (R.ekipList||[]).filter(x=>cdDurum(x)==="bekl").forEach(x=>{const roz=R.admin&&/rozet/i.test(x.last||"");// moderatör rozet onaylayamaz ama talep Canlı destek'te durur, burada da destek olarak görünür
    isler.push({o:roz?4:2,ts:tms0(x.lastAt)||0,tur:roz?"ROZET":"DESTEK",cls:roz?"yes":"mav",b:esc(admName(x.id)),s:`“${esc(String(x.last||"").slice(0,60))}”`,git:"dm:"+x.id})});
  astroBekleyen().forEach(x=>isler.push({o:3,ts:x.son||x.ts||0,tur:"ASTROLOG",cls:"mor",b:esc(x.n||admName(x.uid)||"Üye"),s:`${x.ek?"Ek soru · ":""}“${esc(String((x.ek&&x.ek.t)||x.metin||"").slice(0,60))}” · ${asErken(x)?asKalanYaz(x)+" sonra açılır":relTime(x.son||x.ts)}`,git:"astro"}));
  if(R.admin)(R.dgBek||[]).forEach(d=>isler.push({o:4,ts:tms0(d.ts||d.at)||0,tur:"ROZET",cls:"yes",b:esc(admName(d.uid||d.id)),s:"Doğrulama fotoğrafı yükledi",git:"dogru"}));
  isler.sort((a,b)=>a.o-b.o||(a.o===2||a.o===4?b.ts-a.ts:a.ts-b.ts));// şikâyette ve astrologda en eski üstte, mesajda en yeni
  return isler;
}
function gelenHTML(c){
  if(R.admin&&!R.dgBek&&!R.dgYuk&&window.KDB&&KDB.dogrulamaBekleyen){R.dgYuk=true;KDB.dogrulamaBekleyen().then(l=>{R.dgBek=l;R.dgYuk=false;if($("#adm.open")&&ADM.tab==="gelen")openAdminRemote()}).catch(()=>{R.dgYuk=false;R.dgBek=[]})}
  const isler=admBekleyenler(c.openReps);
  return `<p class="hint ym-ac">Bekleyen her şey burada, en acil olan en üstte. Dokununca ilgili yere gider.</p>
    ${isler.length?isler.map(x=>`<button class="ym-is" ${x.id?`data-skac="${esc(x.id)}"`:`data-admgit="${x.git}"`}><span class="ym-et ${x.cls}">${x.tur}</span><span class="ym-it"><b>${x.b}</b><small>${x.s}</small></span><span class="ym-ok">›</span></button>`).join("")
      :`<div class="ym-bek temiz"><b>Her şey yolunda ✓</b><small>Bekleyen şikâyet, destek talebi, astrolog sorusu ya da rozet isteği yok.</small></div>`}`;
}
const tms0=v=>!v?0:typeof v==="number"?v:v.toMillis?v.toMillis():v.seconds?v.seconds*1e3:0;
function dahaHTML(sahip){
  return ADM_DAHA.map(([baslik,l])=>{const g=l.filter(([k])=>sahip||!ADM_SAHIP.has(k));if(!g.length)return "";
    return `<h3 class="ym-h">${baslik}</h3><div class="ym-liste">${g.map(([k,n,a])=>`<button data-admgit="${k}"><b>${n}</b>${a?`<small>${a}</small>`:""}<span class="ym-ok">›</span></button>`).join("")}</div>`}).join("");
}

// ---- Panel içi onay pencereleri (telefonda yanlışlıkla iki dokunuşla tehlikeli işlem olmasın) ----
// Pencere panelin içine değil sayfaya eklenir (22 Aralık 2026): panel kendini yeniledikçe (yeni şikâyet, biri siteye girince) ban penceresi
// ve içine yazılan açıklama kayboluyordu.
function admPencere(html){return new Promise(res=>{
  const o=document.createElement("div");o.className="ym-ort";o.innerHTML=`<div class="ym-pen" role="dialog" aria-modal="true">${html}</div>`;document.body.appendChild(o);
  const kapa=v=>{o.remove();document.removeEventListener("keydown",esc_);res(v)};const esc_=e=>{if(e.key==="Escape"){e.stopPropagation();kapa(null)}};document.addEventListener("keydown",esc_);
  o.onclick=e=>{if(e.target===o)kapa(null)};o._kapa=kapa;setTimeout(()=>{const f=o.querySelector("input,button.ym-p-ana");f&&f.focus({preventScroll:true})},30);
  o.querySelectorAll("[data-ympv]").forEach(b=>b.onclick=()=>kapa(null));o._res=kapa;o.dataset.acik=1;res.o=o;admPencere.son=o})}
function admOnay(baslik,metin,onay,tehlike){const p=admPencere(`<h3>${esc(baslik)}</h3><p>${esc(metin)}</p><button class="btn wide ym-p-ana ${tehlike===false?"":"tehlike"}" data-ympok>${esc(onay)}</button><button class="ym-p-vaz" data-ympv>Vazgeç</button>`);
  const o=admPencere.son;o.querySelector("[data-ympok]").onclick=()=>o._kapa(true);return p.then(v=>v===true)}
function admSec(baslik,metin,secenekler,onay){const p=admPencere(`<h3>${esc(baslik)}</h3><p>${esc(metin)}</p><div class="ym-p-sec" role="radiogroup">${secenekler.map(([k,n],i)=>`<button role="radio" data-ympsec="${esc(k)}" aria-checked="false">${esc(n)}</button>`).join("")}</div><button class="btn wide ym-p-ana tehlike" data-ympok disabled>${esc(onay)}</button><button class="ym-p-vaz" data-ympv>Vazgeç</button>`);
  const o=admPencere.son,ok=o.querySelector("[data-ympok]");let sec=null;
  o.querySelectorAll("[data-ympsec]").forEach(b=>b.onclick=()=>{sec=b.dataset.ympsec;o.querySelectorAll("[data-ympsec]").forEach(x=>x.setAttribute("aria-checked",x===b));ok.disabled=false});
  ok.onclick=()=>o._kapa(sec);return p}
function admYazOnay(baslik,metin,kelime,onay){const p=admPencere(`<h3>${esc(baslik)}</h3><p style="white-space:pre-line">${esc(metin)}</p><input class="city-search ym-p-in" autocomplete="off" autocapitalize="characters" placeholder="${esc(kelime)}" aria-label="Onay için ${esc(kelime)} yaz"><button class="btn wide ym-p-ana" data-ympok disabled>${esc(onay)}</button><button class="ym-p-vaz" data-ympv>Vazgeç</button>`);
  const o=admPencere.son,i=o.querySelector("input"),ok=o.querySelector("[data-ympok]");
  i.oninput=()=>{ok.disabled=i.value.trim().toLocaleUpperCase("tr")!==kelime};i.onkeydown=e=>{if(e.key==="Enter"&&!ok.disabled)ok.click()};ok.onclick=()=>o._kapa(true);return p.then(v=>v===true)}
const BAN_SURE=[["1s","1 saat"],["12s","12 saat"],["1g","1 gün"],["3g","3 gün"],["1h","1 hafta"],["1a","1 ay"],["1y","1 yıl"],["sinirsiz","Süresiz"]];
function banKalan(id){const b=(R.banList||[]).find(x=>x.id===id);if(!b)return "";const u=b.until&&b.until.toMillis?b.until.toMillis():null;if(!u)return "sınırsız";const d=u-Date.now();if(d<=0)return "";
  return d<36e5?Math.max(1,Math.round(d/6e4))+" dk kaldı":d<864e5?Math.round(d/36e5)+" sa kaldı":Math.round(d/864e5)+" gün kaldı"}
// ---- Kulis Astroloğu (13 Aralık 2026): soru kuyruğu, doğum haritası, yapay zekâya hazır metin, gönder ve sıradakine geç ----
// Yüzlerce soru için: en uzun bekleyen önce, filtre ve arama, "şu an bakıyor" kilidi (10 dk), taslaklar bu cihazda saklanır.
const AS_KONU_ADM={ask:"Aşk",is:"İş ve para",aile:"Aile",genel:"Genel",tarot:"Tarot"};
const AS_EL_AD={ates:"Ateş",toprak:"Toprak",hava:"Hava",su:"Su"};
const AS_KILIT_MS=10*60e3;
// (14 Aralık 2026) gelen soru ya da ek soru ilk 1 saat cevaplanamaz (sunucu da reddeder)
const AS_BEKLE_MS=60*60e3;
const asAcilis=x=>(x.son||x.ts||Date.now())+AS_BEKLE_MS;
const asErken=x=>x.durum==="bekl"&&Date.now()<asAcilis(x);
const asKalanYaz=x=>Math.max(1,Math.ceil((asAcilis(x)-Date.now())/6e4))+" dk";
const asSaatYaz=t=>new Date(t).toLocaleTimeString("tr-TR",{timeZone:TRZ,hour:"2-digit",minute:"2-digit"});
function astroAdmBasla(){try{asTaslakBasla()}catch(e){}if(R.astroAdmD||!window.KDB||!KDB.astroAdminDinle||!(R.admin||R.isMod)||KDB.isTest)return;R.astroAdmD=true;KDB.astroAdminDinle(l=>{R.astroAdm=l;const ac=$("#adm.open");if(ac&&(ADM.tab==="astro"||ADM.tab==="ana"||ADM.tab==="gelen")&&!(document.activeElement&&document.activeElement.matches&&document.activeElement.matches("[data-astxt],#asAra")))openAdminRemote()})}
function astroBekleyen(){return (R.astroAdm||[]).filter(x=>x.durum==="bekl")}
const asBekleme=x=>Date.now()-(x.son||x.ts||Date.now());
const asSureYaz=ms=>{const m=Math.floor(ms/6e4);return m<60?Math.max(1,m)+" dk":m<1440?Math.floor(m/60)+" sa":Math.floor(m/1440)+" gün"};
const asSureRenk=ms=>ms>=864e5?"as-gec":ms>=12*36e5?"as-orta":"";
const asBurc=k=>k&&typeof Z!=="undefined"&&Z[k]?`${Z[k].g} ${Z[k].n}`:"";
const asKilitli=x=>x.bakan&&x.bakan.uid!==R.uid&&(Date.now()-(x.bakan.ts||0))<AS_KILIT_MS;
// (19 Aralık 2026) taslak artık ortak: astroTaslak/{id} bütün ekibe görünür, kimin yazdığı ve ne zaman yazdığı durur.
// Ortak taslaklar yüklenene kadar (ya da sunucuya ulaşılamazsa) bu cihazdaki kopya kullanılır. Yazarken 1,2 sn sonra kaydedilir.
function asTaslak(id,v){
  const uz=ADM.asUzun||(ADM.asUzun={});
  if(v===undefined){if(uz[id])return uz[id];const o=(R.asTsk||{})[id];if(o)return o.t||"";if(R.asTskY)return "";try{return localStorage.getItem("kulis_astro_cvp_"+id)||""}catch(e){return ""}}
  try{if(v)localStorage.setItem("kulis_astro_cvp_"+id,v);else localStorage.removeItem("kulis_astro_cvp_"+id)}catch(e){}
  // 3000'i aşan taslak kesilmez: sadece bu cihazda durur (ortak taslağa yazılmaz), kısaltılınca yine ortak taslağa gider
  if(v&&v.length>3000){uz[id]=v;const b=document.getElementById("asTskBilgi");if(b)b.innerHTML=asTskBilgi(id);return}delete uz[id];
  // metin değişmediyse yazan da değişmez: taslağı açıp bakan kişi üstüne geçmesin (2 Ocak 2027)
  if(v&&R.asTsk&&R.asTsk[id]&&R.asTsk[id].t===v)return;
  if(v)asOkuGerek(id);else{if(ADM.asBsk)delete ADM.asBsk[id];if(ADM.asOku)delete ADM.asOku[id]}
  R.asTsk=R.asTsk||{};if(v)R.asTsk[id]={t:v,by:R.uid,n:(state.me&&state.me.n)||"Ekip",ts:Date.now()};else delete R.asTsk[id];
  const tm=ADM.asTskT||(ADM.asTskT={});clearTimeout(tm[id]);
  tm[id]=setTimeout(()=>{if(KDB.astroTaslakYaz)KDB.astroTaslakYaz(id,v||"",state.me&&state.me.n).catch(e=>console.warn("taslak",e))},v?1200:0);
  const b=document.getElementById("asTskBilgi");if(b)b.innerHTML=asTskBilgi(id);
}
// (2 Ocak 2027) Berk: "indirmeden gönderemezsin, okuduğuna emin olalım." Başkasının (Gemini ya da ekipten biri) yazdığı taslak sonuna kadar kaydırılmadan gönderilmez.
// Kişinin kendi yazdığı cevapta aranmaz. Taslağa yeni metin gelirse yeniden okunur. Taslak temizlenince sıfırlanır.
function asOkuGerek(id){const o=(R.asTsk||{})[id],b=ADM.asBsk||(ADM.asBsk={});if(!o||!o.t)return false;if(o.by!==R.uid)b[id]=1;return !!b[id]&&!(ADM.asOku||{})[id]}
function asTskBilgi(id){
  const o=(R.asTsk||{})[id];if(o&&o.u&&!o.t)return `<span class="as-tsk-uyari"><b>${esc(o.u)}</b> olabilir, Gemini taslak yazmadı. Dikkatle oku, cevabı sen yaz.</span>`;if(!o||!o.t)return `<span>Taslak otomatik kaydedilir, bütün ekip görür.</span>`;
  const sure=Math.max(0,Math.floor((Date.now()-(o.ts||Date.now()))/6e4)),zm=sure<1?"az önce":sure+" dk önce";
  if(o.by===R.uid)return `<span>✎ Taslağı sen yazdın · ${zm} · bütün ekip görür</span>`;
  if(o.by==="gemini")return `<span>✎ Taslağı <b>${esc(o.n||"Gemini")}</b> yazdı · ${zm} · okuyup gönder</span>`;
  const simdi=Date.now()-(o.ts||0)<90e3;
  return `<span class="${simdi?"as-tsk-uyari":""}">✎ Taslağı <b>${esc(o.n||admName(o.by)||"ekipten biri")}</b> yazdı · ${zm}${simdi?" · <b>şu an yazıyor olabilir</b>, aynı anda düzenlemeyin":""}</span>`;
}
function asTaslakBasla(){if(R.asTskD||!KDB.astroTaslakDinle)return;R.asTskD=true;
  KDB.astroTaslakDinle(o=>{const es=R.asTsk||{};if(ADM.asOku)for(const id in o)if(o[id].by!==R.uid&&es[id]&&es[id].t!==o[id].t){delete ADM.asOku[id];if(ADM.asKay&&ADM.asKay.id===id)ADM.asKay=null}R.asTsk=o;R.asTskY=true;
    const t=document.getElementById("asCvp");
    if(t&&document.activeElement!==t){const id=t.dataset.astxt,yeni=(o[id]&&o[id].t)||"";if(yeni&&t.value!==yeni&&!(ADM.asUzun&&ADM.asUzun[id])){t.value=yeni;if(asOkuGerek(id)){t.scrollTop=0;ADM.asKay=null}t.dispatchEvent(new Event("input"))}}
    if(t){const b=document.getElementById("asTskBilgi");if(b)b.innerHTML=asTskBilgi(t.dataset.astxt)}
    if($("#adm.open")&&ADM.tab==="astro"&&!(document.activeElement&&document.activeElement.matches&&document.activeElement.matches("[data-astxt],#asAra")))openAdminRemote()})}
function asSiradaki(haric){const atla=ADM.asAtla||(ADM.asAtla=new Set());return astroBekleyen().filter(x=>x.id!==haric&&!atla.has(x.id)&&!asKilitli(x)&&!asErken(x)).sort((a,b)=>asBekleme(b)-asBekleme(a))[0]||null}
function asAc(id){const eski=ADM.asId;if(id!==eski){ADM.asSek="soru";ADM.asYzAcik=null;ADM.asAiAcik=null}if(eski&&eski!==id&&KDB.astroBirak)KDB.astroBirak(eski);ADM.asId=id;if(id){const x=(R.astroAdm||[]).find(y=>y.id===id);if(x&&x.durum==="bekl"&&!asKilitli(x)&&KDB.astroBak)KDB.astroBak(id,state.me&&state.me.n)}openAdminRemote();const el=$("#adm");if(el&&innerWidth<1000)el.scrollTop=0}
// (2 Ocak 2027) Aynı talimatla taslağı sunucuda Gemini yazar: functions/astro-taslak.js istem(). Birini değiştirirsen öbürünü de değiştir.
function asPrompt(x){
  const h=x.harita||{},B=k=>k&&typeof Z!=="undefined"&&Z[k]?Z[k].n:"bilinmiyor";
  const once=(R.astroAdm||[]).filter(y=>y.uid===x.uid&&y.id!==x.id&&y.cevap).slice(0,2);
  const st=[`Sen sıcak, samimi konuşan, deneyimli bir astrologsun. Kulis adlı bir uygulamada üyelerin sorularına cevap yazıyorsun.`,
    ``,`KİŞİ: ${x.g||"Cinsiyet bilinmiyor"}${x.yas!=null?`, ${x.yas} yaş`:""}. Takma adı: ${x.n||"Üye"}.`,
    `DOĞUM: ${x.dogum||"tarih bilinmiyor"}${x.saat?`, saat ${x.saat}`:", saat bilinmiyor"}${x.il?`, ${x.il}`:""}.`];
  if(x.harita){
    st.push(`HARİTA: Güneş ${B(h.gunes)}, Ay ${B(h.ay)}${h.ay2?` ya da ${B(h.ay2)} (doğum saati bilinmediği için kesin değil)`:""}, Yükselen ${h.yukselen?B(h.yukselen):"bilinmiyor (doğum saati ya da yeri yok)"}.`);
    st.push(`Merkür ${B(h.merkur)}, Venüs ${B(h.venus)}, Mars ${B(h.mars)}, Jüpiter ${B(h.jupiter)}, Satürn ${B(h.saturn)}, Uranüs ${B(h.uranus)}, Neptün ${B(h.neptun)}, Plüton ${B(h.pluton)}.`);
    if(h.element)st.push(`Element dağılımı: Ateş ${h.element.ates}, Toprak ${h.element.toprak}, Hava ${h.element.hava}, Su ${h.element.su}. Yaşam yolu sayısı ${h.yasamYolu}. Çin burcu ${h.cin}.`);
    st.push(`SORDUĞU GÜN GÖKYÜZÜ: Güneş ${B(h.bugunGunes)}, Ay ${B(h.bugunAy)} burcunda.`);
  } else st.push(`Güneş burcu: ${B(x.s)}.`);
  st.push(``,`KONU: ${AS_KONU_ADM[x.konu]||"Genel"}.`,`SORUSU: "${x.metin}"`);
  if(x.cevap)st.push(``,`DAHA ÖNCE BU SORUYA YAZDIĞIMIZ CEVAP: "${x.cevap.t}"`);
  if(x.ek)st.push(`ŞİMDİ SORDUĞU EK SORU: "${x.ek.t}" (sadece buna cevap ver)`);
  if(once.length)st.push(``,`ÖNCEKİ SORULARI: ${once.map(y=>`"${y.metin.slice(0,120)}"`).join(" ; ")}`);
  st.push(``,`SORUYU ÖNCE DOĞRU ANLA:`,
    `- Sorudaki isimlerin kime ait olduğunu cümlenin yapısından çıkar. Türkçede yan yana iki isim çoğu zaman iki ayrı kişidir: "Zafer Pınar hakkında ne düşünüyor" = Zafer adlı kişi, Pınar adlı kişi hakkında ne düşünüyor. Açıkça belli olmadıkça iki ismi tek bir ad soyad sanma.`,
    `- Soran kişi genelde bu isimlerden biridir ya da onlara yakın biridir; kimin kim olduğunu tahmin ederken soranın takma adına ve cinsiyetine bak.`,
    `- Gerçekten belirsizse en olası anlamı seç ve cevabın başında bunu doğal bir şekilde belli et ("Zafer'in Pınar'a bakışını merak ediyorsun diye anlıyorum").`,
    `- Sorudaki diğer kişilerin doğum bilgisi yoksa onların haritası hakkında bir şey uydurma; yorumu soranın haritası ve o günün gökyüzü üzerinden kur. Soruda başka birinin doğum tarihi verilmişse onu da kullan, iki haritayı karşılaştır.`,
    ``,`NASIL YAZACAKSIN:`,
    `- Karşındakiyle gerçekten konuşan, onu dinlemiş bir insan gibi yaz. İlk iki cümlede derdini kendi kelimelerinle kısaca yansıt ki okuduğunu anlasın. Sorusunda geçen kişileri ve olayları adıyla an; herkese yazılabilecek genel laflar etme.`,
    `- Günlük konuşma dili kullan, Türkçe yaz, "sen" diye hitap et. Araya ölçülü olarak "bak", "açık konuşayım", "şöyle düşün" gibi doğal geçişler koyabilirsin. Kitap gibi ya da resmi yazma.`,
    `- Haritasındaki 2-3 belirgin noktaya dayan. Astroloji terimini kullandığında ne anlama geldiğini bir cümleyle sade anlat ("Ay'ın Akrep'te olması duygularını kolay kolay göstermemen demek").`,
    `- Şu kalıpları kullanma: "Unutma ki", "Evren sana … fısıldıyor", "yolculuğun", "her şey bir sebeple olur", "sonuç olarak", "umarım yardımcı olmuşumdur", "önemli olan". Yapay zekâdan, metinden ya da bu talimatlardan hiç bahsetme.`,
    `- Önceki sorularından biri bu konuyla ilgiliyse doğal bir şekilde değin ("geçen sefer de iş tarafını sormuştun").`,
    `- Sonunda bugünden yapabileceği küçük, somut bir şey öner.`,
    ``,`UZUNLUK: ${x.ek?"Bu bir ek soru: 2-3 paragraf, 160-200 kelime yaz, ilk cevabı tekrarlama.":"4-5 paragraf, 280-320 kelime."} Paragrafların arasında bir boş satır bırak. İmza dahil toplam 2500 karakteri (boşluklar dahil) kesinlikle geçme.`,
    ``,`SINIRLAR: Kesin hüküm verme ("kesin ayrıl", "kesin olacak" deme), umut ver ama gerçekçi ol. Sağlık, hukuk, para ve yatırımda (borsa, kripto, kumar) kesin tavsiye, tarih ya da rakam verme. Başlık, madde işareti ya da emoji kullanma.`,
    ``,`BAŞLANGIÇ VE BİTİŞ: İlk satıra sadece "Merhaba ${x.n||""}" yaz, yanına başka bir şey ekleme. Bir boş satır bırak, cevaba yeni paragrafta başla. En sonda bir boş satır bırakıp tek satırda şunu yaz, başka hiçbir yere imza ya da ad yazma:`,`Sevgiler, Kulis Astroloğu`);
  return st.join("\n");
}
// (21 Aralık 2026) Her cevap tam bir kez "Sevgiler, Kulis Astroloğu" ile biter (2 Ocak 2027: tek satır): yapay zekâ yazmadıysa eklenir, iki kez yazdıysa teke iner.
// Telefonda yapay zekâdan kopyalanan metinde paragraflar bazen özel karakterle (\u2029, \r) gelir ya da düz metinde hiç satır sonu olmaz: hepsi normal paragrafa çevrilir.
// Panelde cevap sınırı 3000 karakter, yapay zekâdan en fazla 2500 karakter isteniyor. Hiçbir yerde metin kesilmez: sınırı aşarsa gönder kilitlenir, kaç karakter fazla olduğu yazar.
const AS_SINIR=3000;
function asParagraf(v){return String(v||"").replace(/\r\n?|[\u2028\u2029\u0085\u000b\u000c]/g,"\n").replace(/[ \t\u00a0]+\n/g,"\n").replace(/\n{3,}/g,"\n\n")}
function asImzala(v){v=asParagraf(v).trim();for(let k=0;k<5;k++){const o=v;v=v.replace(/(\n|\s)*(sevgiler[,.!]?)?(\n|\s)*[-–—]?\s*kul[iİı]s astrolo(ğ|g)u[.!]?$/i,"").replace(/(\n|\s)*sevgiler[,.!]?$/i,"").trim();if(v===o)break}return v?v+"\n\nSevgiler, Kulis Astroloğu":""}
// yapıştırılan HTML'den paragrafları çıkar (düz metinde satır sonu yoksa)
function asHtmlMetin(h){const d=document.createElement("div");d.innerHTML=String(h||"").replace(/<(script|style)[\s\S]*?<\/\1>/gi,"");d.querySelectorAll("br").forEach(b=>b.replaceWith("\n"));d.querySelectorAll("p,div,li,h1,h2,h3,h4,blockquote").forEach(e=>{e.prepend("\n\n");e.append("\n\n")});return asParagraf(d.textContent).trim()}
function asYapistirMetni(duz,html){const d=asParagraf(duz).trim();if(!html)return d;const h=asHtmlMetin(html),say=x=>(x.match(/\n/g)||[]).length;return h&&say(h)>say(d)&&h.replace(/\s/g,"").length>=d.replace(/\s/g,"").length*0.9?h:d}
async function asKopyala(t){try{await navigator.clipboard.writeText(t);return true}catch(e){try{const a=document.createElement("textarea");a.value=t;a.style.position="fixed";a.style.opacity="0";document.body.appendChild(a);a.select();const ok=document.execCommand("copy");a.remove();return ok}catch(er){return false}}}
// (19 Aralık 2026) Yeni düzen: telefonda soru açınca ekran aşağı uzamasın diye liste sadeleşti, soru/harita/geçmiş sekmelere ayrıldı,
// yapay zekâ metni tek "Kopyala" butonuna indi, cevap kutusu hep ekranın altında (WhatsApp gibi). Soru açıkken telefonda üst başlık ve alt menü gizlenir (odak modu).
const asMasa=()=>innerWidth>=1000;
// 20 Aralık 2026: telefonda cevap kutusuna dokununca olduğu yerde büyüyüp klavyenin arkasında kalıyordu (üstteki bant ve başlık üst üste biniyordu).
// Artık telefonda açık yazma alanı tam ekran açılır; boyu klavye açıkken görünen alana (visualViewport) göre ayarlanır, böylece yazı ve Gönder hep klavyenin üstünde kalır.
function asYzTam(){
  const yz=document.querySelector("#adm .as-yz"),tam=!!(yz&&yz.classList.contains("acik"));// telefonda tam ekran, bilgisayarda ortada büyük pencere
  document.documentElement.classList.toggle("as-yz-tam",tam&&!asMasa());
  {const adm=document.querySelector("#adm");if(adm){adm.classList.toggle("as-yaziyor",tam&&asMasa());adm.classList.toggle("as-yarim",tam&&!asMasa())}}// bilgisayarda: liste gizlenir, solda soru/harita, sağda yazma alanı
  if(tam&&asMasa()){requestAnimationFrame(()=>{const r=yz.getBoundingClientRect(),nav=document.querySelector("#adm .adm-alt"),nh=nav&&getComputedStyle(nav).display!=="none"?nav.getBoundingClientRect().height:0;
    yz.style.setProperty("--as-masa-h",Math.max(320,Math.round(innerHeight-Math.max(r.top,12)-nh-18))+"px")});
    if(!ADM.asMasaDinle){ADM.asMasaDinle=true;addEventListener("resize",()=>requestAnimationFrame(asYzTam))}}
  if(!yz)return;yz.classList.toggle("tam",tam);
  const ta=yz.querySelector("#asCvp");if(ta){ta.readOnly=false;ta.removeAttribute("inputmode")}
  // telefonda Yapıştır yazının üstüne binmesin: tam ekranda başlık satırına (× yanına) taşınır, küçülünce yerine döner
  const yap=yz.querySelector(".as-yz-yap"),u=yz.querySelector(".as-yz-u"),k=yz.querySelector(".as-yz-k");
  if(yap&&u&&k){if(tam&&yap.parentNode!==u)u.insertBefore(yap,u.querySelector(".as-yz-kapa"));else if(!tam&&yap.parentNode!==k)k.appendChild(yap)}
  if(!tam||asMasa()){yz.classList.remove("dar");yz.style.removeProperty("--as-vv-top");yz.style.removeProperty("--as-vv-h");return}
  const vv=window.visualViewport;
  const h=vv?vv.height:innerHeight,ust=vv?vv.offsetTop:0,ph=Math.round(Math.min(Math.max(innerHeight*.56,360),h-8));
  yz.style.setProperty("--as-vv-top",(ust+h-ph)+"px");yz.style.setProperty("--as-vv-h",ph+"px");
  yz.classList.toggle("dar",ph<380);// küçük telefonda klavye açıkken soru kutusu gizlenir, uyarı tek satıra iner
  if(!ADM.asVVDinle){ADM.asVVDinle=true;const f=()=>requestAnimationFrame(asYzTam);if(vv){vv.addEventListener("resize",f);vv.addEventListener("scroll",f)}addEventListener("resize",f)}
}
function asKpiHTML(bek){
  const d0=dayStart(),gec=bek.filter(x=>asBekleme(x)>=864e5).length,ort=bek.length?bek.reduce((a,x)=>a+asBekleme(x),0)/bek.length:0;
  const bugun=(R.astroAdm||[]).reduce((a,x)=>a+((x.cevap&&x.cevap.ts>=d0)?1:0)+((x.ekCevap&&x.ekCevap.ts>=d0)?1:0),0);
  return `<div class="as-kpi"><div><small>Bekleyen</small><b>${bek.length}</b></div><div class="${gec?"as-kpi-k":""}"><small>24 saat+</small><b>${gec}</b></div><div><small>Ort. süre</small><b>${bek.length?asSureYaz(ort):"–"}</b></div><div class="as-kpi-y"><small>Bugün</small><b>${bugun}</b></div></div>`;
}
const asSurePil=ms=>`<i class="as-pil ${ms>=864e5?"g":ms>=12*36e5?"o":""}">${asSureYaz(ms)}</i>`;
const asAvatar=(x,cls)=>`<span class="as-sat-av${cls?" "+cls:""}" style="background:${esc(((R.usersRaw||[]).find(u=>u.id===x.uid)||{}).c||"#C9A7FF")}">${esc((x.n||"?").charAt(0).toLocaleUpperCase("tr"))}</span>`;
function asSatir(x,secili){
  const ms=asBekleme(x),k=asKilitli(x),bekl=x.durum==="bekl";
  return `<button type="button" class="as-sat${secili?" sec":""}" data-asac="${x.id}">${asAvatar(x)}
    <span class="as-sat-m"><span class="as-sat-u"><b>${esc(x.n||"Üye")}</b><span>${asBurc(x.s)}</span>${bekl?asSurePil(ms):`<i class="as-pil">${x.durum==="kapali"?"kapandı":"cevaplandı"}</i>`}</span>
    <span class="as-sat-t">${esc((x.ek&&bekl?x.ek.t:x.metin)||"").slice(0,220)}</span>
    <span class="as-sat-r"><em>${AS_KONU_ADM[x.konu]||"Genel"}</em>${x.ek&&bekl?`<em class="as-r-ek">Ek soru</em>`:""}${bekl&&R.asTsk&&R.asTsk[x.id]&&R.asTsk[x.id].t?`<em class="as-r-tsk">✎ ${esc(R.asTsk[x.id].by===R.uid?"Taslağın var":"Taslak: "+(R.asTsk[x.id].n||"ekip"))}</em>`:""}${bekl&&R.asTsk&&R.asTsk[x.id]&&R.asTsk[x.id].u&&!R.asTsk[x.id].t?`<em class="as-r-ek">${esc(R.asTsk[x.id].u)}</em>`:""}${asErken(x)?`<em class="as-r-kl" data-askalan="${x.id}">${asKalanYaz(x)} sonra açılır</em>`:""}${k?`<em class="as-r-kl">${esc(x.bakan.n||"Ekip")} bakıyor</em>`:""}${asTaslak(x.id)?`<em class="as-r-ts">Taslak var</em>`:""}</span></span></button>`;
}
function asListeHTML(){
  const l=R.astroAdm||[],bek=astroBekleyen(),f=ADM.asf||"hepsi",ara=(ADM.asAra||"").trim().toLocaleLowerCase("tr");
  let gl=f==="cevap"?l.filter(x=>x.durum!=="bekl"):bek;
  if(f==="gec")gl=gl.filter(x=>asBekleme(x)>=864e5);else if(f==="ek")gl=gl.filter(x=>x.ek);else if(AS_KONU_ADM[f])gl=gl.filter(x=>x.konu===f);
  if(ara)gl=gl.filter(x=>((x.n||"")+" "+(x.metin||"")+" "+((x.ek&&x.ek.t)||"")).toLocaleLowerCase("tr").includes(ara));
  gl=f==="cevap"?gl.sort((a,b)=>(b.son||0)-(a.son||0)):gl.sort((a,b)=>asBekleme(b)-asBekleme(a));
  const say=ADM.asSay||50,goster=gl.slice(0,say);
  const n=k=>k==="gec"?bek.filter(x=>asBekleme(x)>=864e5).length:k==="ek"?bek.filter(x=>x.ek).length:k==="cevap"?l.filter(x=>x.durum!=="bekl").length:k==="hepsi"?bek.length:bek.filter(x=>x.konu===k).length;
  const cip=[["hepsi","Bekleyen"],["gec","24 saat+"],["ek","Ek soru"],...Object.entries(AS_KONU_ADM).filter(([k])=>k!=="tarot"||n("tarot")),["cevap","Cevaplananlar"]];
  const araAcik=ADM.asAraAc||!!ADM.asAra;
  return `<div class="as-arac">${araAcik?`<div class="as-ara"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/></svg><label for="asAra" class="sr-only">Ara</label><input id="asAra" placeholder="Takma ad ya da kelime ara" value="${esc(ADM.asAra||"")}"><button type="button" class="as-ara-k" data-asarakapa aria-label="Aramayı kapat">${IC.close||"×"}</button></div>`:""}
    <div class="as-cipler">${araAcik?"":`<button type="button" class="c as-c-ara" data-asaraac aria-label="Ara"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/></svg></button>`}${cip.map(([k,a])=>{const s=n(k);return `<button type="button" class="c${k==="gec"&&s?" as-c-gec":""}" data-asf="${k}" aria-pressed="${f===k}">${a}${s?` <span>${s}</span>`:""}</button>`}).join("")}</div>
    ${ara||f!=="hepsi"?`<div class="as-sira"><span>${f==="cevap"?"En son cevaplanan önce":"En uzun bekleyen önce"}</span><span>${gl.length} soru</span></div>`:""}</div>
    <div class="as-liste">${R.astroAdm==null?`<p class="muted as-bos">Yükleniyor…</p>`:goster.length?goster.map(x=>asSatir(x,x.id===ADM.asId)).join(""):`<p class="muted as-bos">${f==="cevap"?"Henüz cevaplanan soru yok.":ara?"Aramana uyan soru yok.":"Cevap bekleyen soru yok. Elinize sağlık."}</p>`}
    ${gl.length>say?`<button type="button" class="btn line wide as-dahafazla" id="asDaha">${Math.min(50,gl.length-say)} soru daha göster</button>`:""}</div>`;
}
function asHaritaHTML(x){
  const h=x.harita;
  const dg=`<div class="as-dg-cip"><span>${esc(x.dogum||"Doğum tarihi yok")}</span><span>${x.saat?"Saat "+esc(x.saat):"Saat bilinmiyor"}</span><span>${esc(x.il||"Doğum yeri yok")}</span></div>`;
  if(!h)return `${dg}<p class="muted as-har-yok">Bu soru harita hesabı eklenmeden önce soruldu. Güneş burcu: <b>${asBurc(x.s)||"bilinmiyor"}</b>.</p>`;
  const kut=(ad,k,ek,cls)=>`<div class="as-hk ${cls}"><small>${ad}</small><b class="glyph">${k&&Z[k]?Z[k].g:"?"}</b><span>${k&&Z[k]?Z[k].n:"bilinmiyor"}${ek||""}</span></div>`;
  const top=h.element?Object.values(h.element).reduce((a,b)=>a+b,0)||1:1;
  return `${dg}<div class="as-hk3">${kut("Güneş",h.gunes,"","g")}${kut("Ay",h.ay,h.ay2?` / ${Z[h.ay2]?Z[h.ay2].n:""}`:"","a")}${h.yukselen?kut("Yükselen",h.yukselen,"","y"):`<div class="as-hk y as-hk-bos"><small>Yükselen</small><b>?</b><span>${h.saatVar?"doğum yeri yok":"saat yok"}</span></div>`}</div>
    <div class="as-gez">${[["Merkür","merkur"],["Venüs","venus"],["Mars","mars"],["Jüpiter","jupiter"],["Satürn","saturn"],["Uranüs","uranus"],["Neptün","neptun"],["Plüton","pluton"]].map(([a,k])=>`<div><span>${a}</span><b>${asBurc(h[k])||"–"}</b></div>`).join("")}</div>
    ${h.element?`<div class="as-el">${Object.entries(h.element).filter(([,v])=>v).map(([k,v])=>`<span class="as-el-${k}" style="width:${v/top*100}%"></span>`).join("")}</div><div class="as-el-y">${Object.entries(h.element).map(([k,v])=>`<span><i class="as-el-${k}"></i>${AS_EL_AD[k]} ${v}</span>`).join("")}</div>`:""}
    <div class="as-ek4"><div><small>Yaşam yolu sayısı</small><b>${h.yasamYolu||"–"}</b></div><div><small>Çin burcu</small><b>${esc(h.cin||"–")}</b></div><div><small>Sorduğu gün Ay</small><b>${asBurc(h.bugunAy)||"–"}</b></div><div><small>Sorduğu gün Güneş</small><b>${asBurc(h.bugunGunes)||"–"}</b></div></div>
    <p class="as-har-not">${h.saatVar?"":"Doğum saati bilinmiyor, Ay ve Yükselen kesin değil · "}Otomatik hesaplandı</p>`;
}
function asGecmisHTML(x,once){
  if(!once.length)return `<p class="muted as-har-yok">Bu üyenin başka sorusu yok, ilk sorusu bu.</p>`;
  return once.slice(0,10).map(y=>`<div class="as-gc"><div class="as-gc-u"><span class="as-konu-c">${AS_KONU_ADM[y.konu]||"Genel"}</span><small>${asSureYaz(Date.now()-(y.ts||0))} önce · ${y.durum==="bekl"?"bekliyor":"cevaplandı"}</small></div>
    <p>${esc(y.metin||"")}</p>${y.cevap?`<div class="as-blk cv"><small>Cevabımız</small><p>${esc(y.cevap.t||"").replace(/\n/g,"<br>")}</p></div>`:""}${y.ek?`<div class="as-blk ek"><small>Ek sorusu</small><p>${esc(y.ek.t||"")}</p></div>`:""}${y.ekCevap?`<div class="as-blk cv"><small>Ek cevabımız</small><p>${esc(y.ekCevap.t||"")}</p></div>`:""}</div>`).join("");
}
function asYaziHTML(x){
  const erken=asErken(x),t=asTaslak(x.id),acik=ADM.asYzAcik===x.id;
  return `<div class="as-yz${acik?" acik":""}" id="asYz">
    ${erken?`<div class="as-yz-kl">${IC.lock||""}<span>${x.ek?"Ek soru":"Soru"} yeni geldi, <b>${asSaatYaz(asAcilis(x))}</b>'de cevaplanabilir (<span data-askalan="${x.id}">${asKalanYaz(x)}</span> kaldı). Şimdiden yazabilirsin, taslak kaydolur.</span></div>`:""}
    <div class="as-yz-soru"><small>${x.cevap?"Ek soru":"Soru"}</small><p>${esc((x.cevap&&x.ek?x.ek.t:x.metin)||"")}</p></div>
    <div class="as-yz-u"><b>${x.cevap?"Ek soruya cevabın":"Cevabın"}</b><small>“Kulis Astroloğu” imzasıyla gider</small><button type="button" class="as-yz-kapa" data-asyzkapa aria-label="Yazma alanını küçült">${IC.close||"×"}</button></div>
    <div class="as-yz-k"><label for="asCvp" class="sr-only">${x.cevap?"Ek soruya cevabın":"Cevabın"}</label><button type="button" class="as-yz-onz" data-asyzac><span>${t?esc(String(t).replace(/\s+/g," ").slice(0,120)):"Cevabını yaz ya da yapıştır…"}</span></button><textarea id="asCvp" data-astxt="${x.id}" rows="1" placeholder="Cevabını yaz ya da yapıştır…">${esc(t)}</textarea><button type="button" class="as-yz-yap" data-asyap="${x.id}">Yapıştır</button></div>
    <div class="as-yz-a"><span id="asTskBilgi">${asTskBilgi(x.id)}</span><span id="asSay">${asImzala(t).length} / ${AS_SINIR}</span></div>${asMasa()?`<div class="as-yz-a as-yz-kk"><span>Ctrl+Enter: gönder</span></div>`:""}
    <div class="as-yz-b"><button type="button" class="btn gold as-gon" data-asgo="${x.id}" data-sonraki="1" disabled>Gönder ve sıradakine geç</button><button type="button" class="as-yz-m" data-asmenu aria-label="Diğer seçenekler" aria-expanded="false">⋯</button>
      <div class="as-yz-menu" hidden><button type="button" data-asgo="${x.id}" disabled>Sadece gönder, listede kal</button><button type="button" data-aststemiz="${x.id}">Taslağı temizle</button><button type="button" class="kr" data-asadmsil="${x.id}">Soruyu sil</button></div></div>
  </div>`;
}
function asDetayHTML(x){
  const u=(R.usersRaw||[]).find(y=>y.id===x.uid)||{},gun=u.createdAt?Math.max(0,Math.floor((Date.now()-u.createdAt)/864e5)):null;
  const itiraf=itSay(x.uid).n;
  const once=(R.astroAdm||[]).filter(y=>y.uid===x.uid&&y.id!==x.id).sort((a,b)=>(b.ts||0)-(a.ts||0));
  const ms=asBekleme(x),kl=asKilitli(x),bekl=x.durum==="bekl",sek=ADM.asSek||"soru";
  const bl=(t,ust,cls)=>`<div class="as-blk ${cls||""}"><small>${ust}</small><p>${esc(t||"").replace(/\n/g,"<br>")}</p></div>`;
  const sira=bekl?(astroBekleyen().filter(y=>!asKilitli(y)||y.id===x.id).sort((a,b)=>asBekleme(b)-asBekleme(a)).findIndex(y=>y.id===x.id)+1||"–"):0;
  const h=x.harita||{},mini=(ic,k)=>`<span><i class="glyph">${ic}</i><b>${k&&typeof Z!=="undefined"&&Z[k]?Z[k].n:"?"}</b></span>`;
  const soruSek=`<div class="as-sk"><div class="as-sk-u"><span class="as-konu-c">${AS_KONU_ADM[x.konu]||"Genel"}</span><small>${asSureYaz(Date.now()-(x.ts||Date.now()))} önce sordu</small></div>
      <p class="as-soru-t">${esc(x.metin||"").replace(/\n/g,"<br>")}</p>
      ${x.cevap?bl(x.cevap.t,"Cevabımız","cv"):""}${x.ek?bl(x.ek.t,"Ek sorusu","ek"):""}${x.ekCevap?bl(x.ekCevap.t,"Ek cevabımız","cv"):""}</div>
    <div class="as-ai"><span class="as-ai-i"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3l1.8 4.6L18 9.5l-4.2 1.9L12 16l-1.8-4.6L6 9.5l4.2-1.9z"/><path d="M19 15l.8 2 2 .8-2 .8-.8 2-.8-2-2-.8 2-.8z"/></svg></span>
      <span class="as-ai-m"><b>Yapay zekâ metni</b><small>Harita, soru ve yazım kuralları hazır. Kopyala, ChatGPT ya da Claude'a yapıştır.</small></span><button type="button" class="as-ai-b" data-askop="${x.id}">Kopyala</button></div>
    <details class="as-ai-d"${ADM.asAiAcik===x.id?" open":""} data-asaid="${x.id}"><summary>Metni göster</summary><pre class="as-ai-t">${esc(asPrompt(x))}</pre></details>`;
  return `<div class="as-det">
    <div class="as-ust-bar"><button type="button" class="as-geri" data-asgeri>${IC.back||"‹"} Liste</button><span>${bekl?`<b>${sira}</b> / ${astroBekleyen().length} bekleyen`:"Cevaplanmış soru"}</span>${bekl?`<button type="button" class="as-atla" data-asatla="${x.id}">Atla ›</button>`:"<span class=\"as-bos-y\"></span>"}</div>
    ${kl?`<div class="as-uyari">${esc(x.bakan.n||"Ekipten biri")} şu an bu soruya bakıyor (${asSureYaz(Date.now()-x.bakan.ts)} önce açtı). Başka soruya geçebilirsin.</div>`:""}
    ${(o=>bekl&&o&&o.u&&!o.t?`<div class="as-uyari as-acil"><span><b>${esc(o.u)}</b> olabilir, Gemini taslak yazmadı. Dikkatle oku, cevabı sen yaz.</span></div>`:"")((R.asTsk||{})[x.id])}
    <div class="as-kisi">${asAvatar(x,"b")}<div class="as-kisi-m"><b>${esc(x.n||"Üye")}</b><small>${[x.g,x.yas!=null?x.yas+" yaş":"",gun!=null?`Kulis'te ${gun} gün`:"",itiraf?itiraf+" itiraf":""].filter(Boolean).join(" · ")}</small></div>${bekl?asSurePil(ms):""}</div>
    <div class="as-mini">${x.harita?`${mini("☉\uFE0E",h.gunes)}${mini("☽\uFE0E",h.ay)}${mini("↑",h.yukselen)}`:mini("☉\uFE0E",x.s)}</div>
    <div class="as-sek" role="tablist">${[["soru","Soru"],["harita","Harita"],["gecmis","Geçmiş"+(once.length?" · "+once.length:"")]].map(([k,a])=>`<button type="button" role="tab" data-assek="${k}" aria-selected="${sek===k}">${a}</button>`).join("")}</div>
    <div class="as-sek-ic">${sek==="harita"?asHaritaHTML(x):sek==="gecmis"?asGecmisHTML(x,once):soruSek}</div>
    ${bekl?asYaziHTML(x):`<div class="as-cvp-2"><button type="button" class="btn line" data-asadmsil="${x.id}">Soruyu sil</button></div>`}
  </div>`;
}
function astroAdmHTML(){
  const bek=astroBekleyen(),masa=asMasa();
  let x=ADM.asId?(R.astroAdm||[]).find(y=>y.id===ADM.asId):null;
  if(ADM.asId&&!x&&R.astroAdm){ADM.asId=null}
  setTimeout(astroAdmBagla,0);
  const bilgi=ADM.asBilgi?`<p class="hint as-bilgi">Üyeler burç sayfasındaki “Kulis Astroloğu'na sor”dan yazar. Cevabın sadece soran kişiye görünür; her soruda bir ek soru hakkı var. Üye günde 1 soru sorabilir. Gelen soru ilk 1 saat cevaplanamaz. Masa her sabah 10:00'da açılır, o saatte üyelere "Astrolog masası açıldı" bildirimi gider. Söz verdiğimiz süre: genelde 24 saat.</p>`:"";
  const ust=`<div class="as-bas"><div class="as-bas-u"><h3>Astrolog masası</h3><button type="button" class="as-i" data-asbilgi aria-expanded="${!!ADM.asBilgi}" aria-label="Masa nasıl çalışır"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/></svg></button></div>${bilgi}${asKpiHTML(bek)}</div>`;
  const basla=`<div class="as-basla-k"><button type="button" class="btn gold wide as-basla" id="asBasla" ${asSiradaki(ADM.asId)?"":"disabled"}>Sıradakine başla <small>en uzun bekleyen</small></button></div>`;
  if(masa)return `${ust}<div class="as-iki"><div class="as-sol">${basla}${asListeHTML()}</div><div class="as-sag">${x?asDetayHTML(x):`<div class="as-sec-yok"><b>Soldan bir soru seç</b><p class="muted">ya da “Sıradakine başla”ya bas, en uzun bekleyen soru açılsın.</p></div>`}</div></div>`;
  return x?asDetayHTML(x):`${ust}${asListeHTML()}${basla}`;
}
function asErkenSaat(){if(ADM.asErkenT)return;ADM.asErkenT=setInterval(()=>{try{
  if(!$("#adm.open")||!["astro","ana","gelen"].includes(ADM.tab))return;
  const l=R.astroAdm||[],simdi=l.filter(asErken).map(x=>x.id).join(",");
  document.querySelectorAll("#adm [data-askalan]").forEach(s=>{const x=l.find(y=>y.id===s.dataset.askalan);if(x&&asErken(x))s.textContent=s.textContent.replace(/^\d+ dk/,asKalanYaz(x))});
  if(ADM.asErkenS!==undefined&&ADM.asErkenS!==simdi){const a=document.activeElement;
    if(a&&a.matches&&a.matches("[data-astxt],#asAra")){const t=$("#asCvp");if(t)t.dispatchEvent(new Event("input"))}else openAdminRemote()}
  ADM.asErkenS=simdi;
}catch(e){}},15e3)}
function astroAdmBagla(){
  asErkenSaat();
  const el=$("#adm");if(!el)return;
  el.querySelectorAll("[data-asac]").forEach(b=>b.onclick=()=>asAc(b.dataset.asac));
  el.querySelectorAll("[data-asf]").forEach(b=>b.onclick=()=>{ADM.asf=b.dataset.asf;ADM.asSay=50;openAdminRemote()});
  const ara=$("#asAra");if(ara){ara.oninput=()=>{ADM.asAra=ara.value;clearTimeout(ADM.asAraT);ADM.asAraT=setTimeout(()=>{openAdminRemote();const a=$("#asAra");if(a){a.focus();a.setSelectionRange(a.value.length,a.value.length)}},300)}}
  const dh=$("#asDaha");if(dh)dh.onclick=()=>{ADM.asSay=(ADM.asSay||50)+50;openAdminRemote()};
  const bs=$("#asBasla");if(bs)bs.onclick=()=>{const n=asSiradaki(ADM.asId);if(n)asAc(n.id);else toast("Sırada bekleyen soru yok")};
  el.querySelectorAll("[data-asgeri]").forEach(b=>b.onclick=()=>asAc(null));
  el.querySelectorAll("[data-asatla]").forEach(b=>b.onclick=()=>{(ADM.asAtla||(ADM.asAtla=new Set())).add(b.dataset.asatla);const n=asSiradaki(b.dataset.asatla);if(n)asAc(n.id);else{asAc(null);toast("Sırada başka soru yok")}});
  el.querySelectorAll("[data-askop]").forEach(b=>b.onclick=async()=>{const x=(R.astroAdm||[]).find(y=>y.id===b.dataset.askop);if(!x)return;const ok=await asKopyala(asPrompt(x));toast(ok?"Metin kopyalandı, yapay zekâya yapıştırabilirsin":"Kopyalanamadı, “Metni göster”e basıp elle kopyala");if(ok){b.textContent="Kopyalandı ✓";b.classList.add("ok");setTimeout(()=>{b.textContent="Kopyala";b.classList.remove("ok")},2500)}});
  const nav=el.querySelector(".adm-alt");el.style.setProperty("--as-alt",(nav&&getComputedStyle(nav).display!=="none"?nav.offsetHeight:0)+"px");
  el.querySelectorAll("[data-assek]").forEach(b=>b.onclick=()=>{const t0=$("#asCvp");if(t0)asTaslak(t0.dataset.astxt,t0.value);ADM.asSek=b.dataset.assek;openAdminRemote()});
  el.querySelectorAll("[data-asbilgi]").forEach(b=>b.onclick=()=>{ADM.asBilgi=!ADM.asBilgi;openAdminRemote()});
  el.querySelectorAll("[data-asaraac]").forEach(b=>b.onclick=()=>{ADM.asAraAc=true;openAdminRemote();const a=$("#asAra");if(a)a.focus()});
  el.querySelectorAll("[data-asarakapa]").forEach(b=>b.onclick=()=>{ADM.asAraAc=false;ADM.asAra="";openAdminRemote()});
  el.querySelectorAll("[data-asaid]").forEach(d=>d.ontoggle=()=>{ADM.asAiAcik=d.open?d.dataset.asaid:null});
  const yz=$("#asYz"),ac=()=>{if(!yz||yz.classList.contains("acik"))return;yz.classList.add("acik");ADM.asYzAcik=t&&t.dataset.astxt;asYzTam();
    // telefonda yarım pencere açılınca soru pencerenin arkasında kalmasın: soruyu ekranın üstüne getir
    if(!asMasa()){const q=document.querySelector("#adm .as-sek-ic .as-sk")||document.querySelector("#adm .as-sek-ic");if(q)requestAnimationFrame(()=>{try{q.scrollIntoView({block:"start",behavior:"smooth"})}catch(e){q.scrollIntoView()}})}},kapa=()=>{if(!yz)return;yz.classList.remove("acik");ADM.asYzAcik=null;asYzTam();const m=yz.querySelector(".as-yz-menu");if(m)m.hidden=true;if(t)t.blur();const o=yz.querySelector(".as-yz-onz span");if(o&&t)o.textContent=t.value.trim()?t.value.replace(/\s+/g," ").slice(0,120):"Cevabını yaz ya da yapıştır…"};
  el.querySelectorAll("[data-asyzkapa]").forEach(b=>b.onclick=kapa);
  el.querySelectorAll("[data-asmenu]").forEach(b=>b.onclick=e=>{e.stopPropagation();const m=yz&&yz.querySelector(".as-yz-menu");if(!m)return;m.hidden=!m.hidden;b.setAttribute("aria-expanded",String(!m.hidden))});
  if(yz&&!ADM.asMenuDis){ADM.asMenuDis=true;document.addEventListener("click",e=>{const m=document.querySelector("#adm .as-yz-menu");if(m&&!m.hidden&&!e.target.closest(".as-yz-menu,[data-asmenu]")){m.hidden=true;const b=document.querySelector("#adm [data-asmenu]");if(b)b.setAttribute("aria-expanded","false")}})}
  const t=$("#asCvp");asYzTam();
  const durum=()=>{const v=t?t.value.trim():"",sx=t&&(R.astroAdm||[]).find(y=>y.id===t.dataset.astxt),erken=!!(sx&&asErken(sx));const kapali=v.length<5||erken||asImzala(v).length>AS_SINIR,gerek=!kapali&&asOkuGerek(t.dataset.astxt);el.querySelectorAll("[data-asgo]").forEach(g=>{const ana=!!g.dataset.sonraki;g.disabled=kapali||(gerek&&!ana);if(ana&&g.classList.contains("as-oku")!==gerek){g.classList.toggle("as-oku",gerek);g.textContent=gerek?"Önce sonuna kadar oku":"Gönder ve sıradakine geç"}});const sy=$("#asSay");if(sy&&t){const n=asImzala(v).length;sy.textContent=n>AS_SINIR?`${n} / ${AS_SINIR} · ${n-AS_SINIR} karakter fazla, kısalt`:`${n} / ${AS_SINIR}`;sy.style.color=n>AS_SINIR?"var(--nar)":"";sy.style.fontWeight=n>AS_SINIR?"700":""}};
  // taslak açık pencerede en alta inince okunmuş sayılır; panel kendini yenileyince kaldığı satır korunur
  const okuBak=()=>{if(!t||!t.isConnected||!yz||!yz.classList.contains("acik"))return;if(asOkuGerek(t.dataset.astxt)&&t.clientHeight>40&&t.scrollTop+t.clientHeight>=t.scrollHeight-14){(ADM.asOku||(ADM.asOku={}))[t.dataset.astxt]=1;durum()}};
  if(t){const ky=ADM.asKay;if(ky&&ky.id===t.dataset.astxt&&yz&&yz.classList.contains("acik"))t.scrollTop=ky.y;t.addEventListener("scroll",()=>{ADM.asKay={id:t.dataset.astxt,y:t.scrollTop};okuBak()},{passive:true});setTimeout(okuBak,450)}
  el.querySelectorAll("[data-asyzac]").forEach(b=>b.onclick=()=>{ac();if(t){t.scrollTop=asOkuGerek(t.dataset.astxt)?0:t.scrollHeight;setTimeout(okuBak,450)}});
  if(t){t.onfocus=ac;t.onpaste=e=>{const cd=e.clipboardData;if(!cd)return;const m=asYapistirMetni(cd.getData("text/plain"),cd.getData("text/html"));if(!m)return;e.preventDefault();const a=t.selectionStart,z=t.selectionEnd;t.setRangeText(m,a,z,"end");t.dispatchEvent(new Event("input"))};t.oninput=()=>{asTaslak(t.dataset.astxt,t.value);durum()};t.onkeydown=e=>{if(e.key==="Escape"){e.preventDefault();e.stopPropagation();kapa();return}if((e.ctrlKey||e.metaKey)&&e.key==="Enter"){e.preventDefault();const g=el.querySelector('[data-asgo][data-sonraki]');if(g&&!g.disabled)g.click()}};durum()}
  el.querySelectorAll("[data-aststemiz]").forEach(b=>b.onclick=()=>{if(!t)return;t.value="";asTaslak(b.dataset.aststemiz,"");durum();const m=yz&&yz.querySelector(".as-yz-menu");if(m)m.hidden=true;toast("Taslak temizlendi")});
  el.querySelectorAll("[data-asyap]").forEach(b=>b.onclick=async()=>{if(!t)return;ac();let v="";try{const it=navigator.clipboard.read?await navigator.clipboard.read():null;let duz="",htm="";if(it)for(const x of it){if(!duz&&x.types.includes("text/plain"))duz=await (await x.getType("text/plain")).text();if(!htm&&x.types.includes("text/html"))htm=await (await x.getType("text/html")).text()}v=asYapistirMetni(duz,htm)}catch(e){}if(!v){try{v=asParagraf(await navigator.clipboard.readText()).trim()}catch(e){}}
    if(!v){t.focus();toast("Panoya erişilemedi, kutuya uzun basıp yapıştır");return}
    t.value=t.value.trim()?t.value.replace(/\s*$/,"\n\n")+v:v;asTaslak(t.dataset.astxt,t.value);durum();t.focus();t.setSelectionRange(t.value.length,t.value.length);toast("Yapıştırıldı")});
  el.querySelectorAll("[data-asgo]").forEach(b=>b.onclick=()=>{const id=b.dataset.asgo;if(!t)return;if(t.value.trim().length<5)return;if(asOkuGerek(id)){ac();setTimeout(okuBak,450);toast("Taslağı sonuna kadar oku, sonra gönder");return}const v=asImzala(t.value);if(v.length>AS_SINIR){toast(`Cevap ${v.length-AS_SINIR} karakter fazla, biraz kısalt`);return}const sonraki=!!b.dataset.sonraki;
    el.querySelectorAll("[data-asgo]").forEach(g=>g.disabled=true);b.textContent="Gönderiliyor…";
    KDB.astroCevap(id,v).then(()=>{asTaslak(id,"");toast("Cevap gönderildi, kullanıcıya bildirim gitti");t.blur();
      const x=(R.astroAdm||[]).find(y=>y.id===id);if(x)x.durum=x.cevap?"kapali":"cevap";
      if(sonraki){const n=asSiradaki(id);if(n)asAc(n.id);else{asAc(null);toast("Tebrikler, sırada bekleyen soru kalmadı")}}else openAdminRemote()})
    .catch(e=>{durum();b.textContent=sonraki?"Gönder ve sıradakine geç":"Sadece gönder, listede kal";const em=String(e&&e.message);const xx=(R.astroAdm||[]).find(y=>y.id===id),cv=xx&&(xx.ekCevap||xx.cevap),kim=cv&&cv.by?(cv.by===R.uid?"sen":admName(cv.by)):"";if(/cevaplanmis/.test(em)){asTaslak(id,"");setTimeout(()=>openAdminRemote(),300)}toast(/cevaplanmis/.test(em)?`Bu soruya az önce ${kim&&kim!=="sen"?kim:"ekipten biri"} cevap verdi, seninki gönderilmedi`:/bekleme/.test(em)?"Bu soru henüz 1 saati doldurmadı, biraz sonra gönderebilirsin":"Gönderilemedi: "+((e&&e.code)||"hata"))})});
  el.querySelectorAll("[data-asadmsil]").forEach(b=>b.onclick=async()=>{const s=await kaldirSor({tur:"astro"});if(!s)return;KDB.icerikKaldir({tur:"astro",id:b.dataset.asadmsil},s).then(()=>{toast("Soru silindi, üyeye haber gitti");asAc(null)}).catch(e=>toast("Silinemedi: "+(e.message||e.code)))});
}

// ---- Sistem > Admin bildirimleri: hangi olaylar telefona gelsin, senin dışında ekipten kime gitsin ----
const AB={d:null,y:false,hata:false};
function abHTML(){
  if(!AB.d&&!AB.y){AB.y=true;AB.hata=false;KDB.adminBildirimAyar({}).then(d=>{AB.d=d;AB.y=false;if($("#adm.open")&&ADM.tab==="abildirim")openAdminRemote()}).catch(()=>{AB.y=false;AB.hata=true;if($("#adm.open")&&ADM.tab==="abildirim")openAdminRemote()})}
  setTimeout(abBagla,0);
  if(AB.hata)return `<p class="hint">Ayarlar yüklenemedi. <button class="dice" id="abTekrar">Tekrar dene</button></p>`;
  const d=AB.d;if(!d)return `<p class="hint">Yükleniyor…</p>`;
  const kilit=d.sahip?"":"disabled";
  const ROL={sahip:"Site sahibi",yonetici:"Yönetici",moderator:"Moderatör"};
  const digerleri=d.ekip.filter(x=>x.rol!=="sahip");
  return `<p class="hint ym-ac">Şikâyet, astroloğa soru gibi senin ilgilenmen gereken şeyler telefonuna "🛡️ Admin" başlığıyla ayrı bildirim olarak gelir. Bildirime dokununca panelin ilgili bölümü açılır.${d.sahip?"":" Bu ayarları sadece site sahibi değiştirebilir."}</p>
    <h3 class="ayar-h" style="margin-top:0">Hangi durumlarda bildirim gelsin</h3>
    ${Object.entries(d.turler).map(([k,ad])=>`<label class="ac-adm ab-sat"><span><b>${esc(ad)}</b><small>${{sikayet:"Biri bir itirafı, yorumu, mesajı ya da profili şikâyet edince",astro:"Astroloğa yeni soru gelince ya da soruya ek mesaj yazılınca",ekip:"Bir üye Kulis Ekibi'ne mesaj yazınca",satin:"Uygulamadan abonelik ya da ürün satın alınınca",ban:"Ekipten biri bir üyeyi banlayınca",alarm:"Site açılmayınca, itiraf ya da mesaj birkaç kişide birden gitmeyince"}[k]||""}</small></span><input type="checkbox" class="ab-tur" data-tur="${k}" ${d.kapali[k]?"":"checked"} ${kilit}></label>`).join("")}
    <h3 class="ayar-h">Senin dışında kime gitsin</h3>
    ${digerleri.length?digerleri.map(x=>`<label class="ac-adm ab-sat"><span><b>${esc(x.n||"İsimsiz")}</b><small>${ROL[x.rol]}</small></span><input type="checkbox" class="ab-kisi" data-uid="${x.uid}" ${d.uids.includes(x.uid)?"checked":""} ${kilit}></label>`).join(""):`<p class="hint">Ekipte senden başka kimse yok. Topluluk > Ekip bölümünden moderatör ya da yönetici eklersen burada seçebilirsin.</p>`}
    ${d.sahip?`<div class="adm-iki"><button class="btn" id="abKaydet">Kaydet</button><button class="btn line" id="abDene">Bana deneme bildirimi at</button></div>`:""}
    <p class="hint" style="margin-top:10px">Bildirimler senin telefonuna her zaman gelir. Burada seçtiklerine de aynı bildirim gider. Ekipten çıkardığın birine artık gitmez.</p>`;
}
function abBagla(){
  const t=$("#abTekrar");if(t&&!t.dataset.b){t.dataset.b=1;t.onclick=()=>{AB.hata=false;openAdminRemote()}}
  const k=$("#abKaydet");if(k&&!k.dataset.b){k.dataset.b=1;k.onclick=async()=>{k.disabled=true;
    const kapali={};document.querySelectorAll("#adm .ab-tur").forEach(c=>{if(!c.checked)kapali[c.dataset.tur]=true});
    const uids=[...document.querySelectorAll("#adm .ab-kisi")].filter(c=>c.checked).map(c=>c.dataset.uid);
    try{AB.d=await KDB.adminBildirimAyar({kaydet:1,kapali,uids});toast("Admin bildirim ayarları kaydedildi");openAdminRemote()}catch(e){k.disabled=false;toast("Kaydedilemedi: "+(e.code||e.message))}}}
  const dn=$("#abDene");if(dn&&!dn.dataset.b){dn.dataset.b=1;dn.onclick=async()=>{dn.disabled=true;try{await KDB.adminBildirimAyar({dene:1});toast("Deneme bildirimi gönderildi, telefonuna bak")}catch(e){toast("Gönderilemedi: "+(e.code||e.message))}dn.disabled=false}}
}

// ---- Canlı destek (19 Aralık 2026): Kulis Destek Ekibi talepleri ----
// Talepler ekip/{uid} belgeleri: durum bekl (cevap bekliyor) / cevap (ekip yazdı) / kapali (Çözüldü). Eski yazışmalarda durum yoksa
// okunmamış üye mesajı varsa "bekl", yoksa "cevap" sayılır. Asistanın bilemediği sorular destekBilinmeyen'den gelir; cevabı yazılınca
// destekSSS'e eklenir ve asistan bir dahakine kendisi cevaplar.
const CD_GIT=[["","Ekran yok"],["duzenle","Profili düzenle"],["gorunum","Görünüm"],["ayarlar","Ayarlar"],["mesajlar","Mesajlar"],["kesfet","Keşfet"],["itiraf","İtiraf et"],["profil","Profilim"],["astrolog","Astrolog"],["anaekran","Ana ekrana ekle"]];
const cdMs=v=>v&&v.toMillis?v.toMillis():(typeof v==="number"?v:0);
function cdDurum(x){return x.durum||(x.staffUnread?"bekl":"cevap")}
const cdDk=x=>Math.max(0,Math.floor((Date.now()-(cdMs(x.bekAt)||x.lastAt||Date.now()))/60000));
function cdBekle(x){const m=cdDk(x);return m<1?"1 dk":m<60?m+" dk":m<1440?Math.floor(m/60)+" sa":Math.floor(m/1440)+" gün"}
const cdRenk=x=>{const m=cdDk(x);return m<10?"yesil":m<20?"sari":"kirmizi"};// bekleme süresi rengi: 0-10 dk yeşil, 10-20 sarı, 20+ kırmızı
function cdAv(id,w){const u=(R.usersRaw||[]).find(x=>x.id===id)||{};return `<span class="cd-av" style="width:${w}px;height:${w}px;background:${esc(u.c||"#7CC4FF")}">${esc((admName(id)||"?").charAt(0).toLocaleUpperCase("tr"))}</span>`}
function cdVeriYukle(){
  const g=new Date(Date.now()+3*36e5).toISOString().slice(0,10);
  if(!ADM.cdT||Date.now()-ADM.cdT>60e3){ADM.cdT=Date.now();
    if(R.admin&&KDB.destekIst)KDB.destekIst(g).then(v=>{ADM.cdIst=v;if($("#adm.open")&&ADM.tab==="destek"&&!ADM.dm&&ADM.cdEkran==="egit")openAdminRemote()}).catch(()=>{});
    if(KDB.destekBilinmeyen)KDB.destekBilinmeyen().then(l=>{ADM.cdBil=l;if($("#adm.open")&&ADM.tab==="destek"&&!ADM.dm)openAdminRemote()}).catch(()=>{ADM.cdBil=[]});}
}
const cdCevrimici=()=>{try{return localStorage.getItem("kulis_ds_cevrimici")==="1"}catch(e){return false}};
function cdNabiz(){// panel açıkken ve "Mesaidesin" açıkken 4 dakikada bir iz bırakır; üyeler balonda "Ekip çevrimiçi" görür
  if(window.__cdNabiz)return;
  const at=()=>{if(!cdCevrimici()||!$("#adm.open")||!KDB.destekBenCevrimici)return;KDB.destekBenCevrimici(true).catch(()=>{})};
  at();window.__cdNabiz=setInterval(at,4*60e3);
}
function canliDestekHTML(){
  cdVeriYukle();cdNabiz();cdEtkBasla();
  if(ADM.cdEkran==="egit")return cdEgitHTML();if(ADM.cdEkran==="cevap")return asistCevapHTML();if(ADM.cdEkran==="adlar")return cdAdlarHTML();
  const l=R.ekipList||[],grup={bekl:[],cevap:[],ben:[],it:[]};l.forEach(x=>{const d=cdDurum(x);if(d==="kapali")return;(grup[d]||grup.cevap).push(x);const e=krDmEk(x.id);if(e.kimde===R.uid)grup.ben.push(x);if(e.itiraz)grup.it.push(x)});
  grup.bekl.sort((a,b)=>cdDk(b)-cdDk(a));// en uzun bekleyen en üstte
  const df=ADM.dsf&&grup[ADM.dsf]?ADM.dsf:"bekl",nb=grup.bekl.length,mesai=cdCevrimici();
  const etf=ADM.cdEtf&&cdEtkSay(grup[df])[ADM.cdEtf]?ADM.cdEtf:null,gl=etf?grup[df].filter(x=>cdEtk(x.id).includes(etf)):grup[df];
  const kart=x=>{const d=cdDurum(x),oz=Array.isArray(x.ozet)?x.ozet:[],ilk=(oz.find(m=>m.k==="u")||{}).t||x.last||"";
    return `<button class="cd-kart" data-ekt="${x.id}"><span class="cd-k1">${cdAv(x.id,40)}<span class="cd-k-t"><b>${esc(admName(x.id))}</b><small>${esc(ilk)}</small>${krKimde(krDmEk(x.id))?`<small><b>${esc(krKimde(krDmEk(x.id)))}</b></small>`:""}${cdEtk(x.id).length?`<span class="cd-etl">${cdEtk(x.id).map(e=>`<i class="cd-et ${cdEtkRenk(e)}">${esc(e)}</i>`).join("")}</span>`:""}</span></span>
      <span class="cd-k2">${d==="bekl"?`<em class="cd-sure ${cdRenk(x)}">${cdBekle(x)} bekliyor</em>`:d==="cevap"?`<em class="cd-sure">${relTime(x.lastAt)} cevaplandı</em>`:`<em class="cd-sure">Çözüldü</em>`}
      ${oz.length?`<span class="cd-asis">${oz.filter(m=>m.k==="u").length} mesaj asistanla</span>`:""}<span class="cd-cevapla ${d==="bekl"?"":"ikincil"}">${d==="bekl"?"Cevapla":"Aç"}</span></span></button>`};
  const bil=(ADM.cdBil||[]).length;
  return `<div class="cd-bas"><h3>Canlı destek</h3><button class="cd-mesai${mesai?" acik":""}" id="cdCev" role="switch" aria-checked="${mesai}">${mesai?"Mesaidesin":"Mesai dışı"}<i><i></i></i></button></div>
    <div class="cd-ozet-k ${nb?"var":"yok"}"><b>${nb||"✓"}</b><span><strong>${nb?`${nb} kişi cevap bekliyor`:"Bekleyen kimse yok"}</strong><small>${nb?"En uzun bekleyen en üstte. Sırayla cevapla.":"Her şey yolunda. Yeni talep gelince bildirim gelir."}</small></span></div>
    <div class="cd-sek" role="tablist">${[["bekl",`Bekleyen${nb?` (${nb})`:""}`],["cevap","Cevaplandı"],["ben",`Bana gelen${grup.ben.length?` (${grup.ben.length})`:""}`],["it",`İtiraz${grup.it.length?` (${grup.it.length})`:""}`]].map(([k,n])=>`<button role="tab" aria-selected="${df===k}" data-ymdsf="${k}">${n}</button>`).join("")}</div>
    ${cdEtfHTML(grup[df],etf)}
    <div class="cd-liste">${gl.length?gl.map(kart).join(""):`<p class="cd-bos">${etf?`Bu sekmede “${esc(etf)}” etiketli talep yok.`:df==="bekl"?"Cevap bekleyen talep yok.":df==="cevap"?"Cevap verilmiş, üyeden haber beklenen talep yok.":df==="ben"?"Sana aktarılan yazışma yok.":"Kaldırılan içeriğine ya da uyarısına itiraz eden yok."}</p>`}</div>
    <button type="button" class="adm-geri" data-krkg="d">Kapananlar ›</button>
    <div class="cd-nasil"><b>Nasıl çalışır?</b>
      <p><i>1</i><span>Mesaiye başlayınca sağ üstten <b>Mesaidesin</b>'i aç. Üyeler "Ekip çevrimiçi" görür.</span></p>
      <p><i>2</i><span>Bekleyen talebe <b>Cevapla</b> de. Kutuya <b>/</b> yazınca hazır cevaplar açılır, <b>/kod</b> gibi kısayol yazıp boşluğa basınca metin gelir.</span></p>
      <p><i>3</i><span>Sorun bitince <b>Kapat</b>'a bas. Üyeye gidecek metin hazır gelir, yazışma Kapananlar'a taşınır.</span></p></div>
    <button type="button" class="cd-egit-k" data-acac><i><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 5h16v11H9l-5 4z"/><path d="M8 9h8M8 12.500h5"/></svg></i><span><b>Asistanın cevapladıkları</b><small>Kim ne sordu, asistan ne dedi</small></span><em>›</em></button>
    <button class="cd-egit-k" id="cdEgitAc"><i><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 18h6"/><path d="M10 22h4"/><path d="M12 2a7 7 0 0 0-4 12.7V16h8v-1.3A7 7 0 0 0 12 2z"/></svg></i><span><b>Asistanı eğit</b><small>${ADM.cdBil===undefined?"Yükleniyor…":bil?`Asistanın bilemediği ${bil} soru var`:"Sık sorulanlar, asistan kayıtları, hazır cevaplar"}</small></span><em>›</em></button>
    <button class="cd-egit-k" id="cdAdAc"><i><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/></svg></i><span><b>Destek adları</b><small>Üyelerin ekipte kimi hangi adla gördüğü</small></span><em>›</em></button>`;
}
function cdEgitHTML(){
  const bil=ADM.cdBil||[],fo=ADM.cdForm||(bil[0]&&bil[0].id),ist=ADM.cdIst||{};
  const asistan=Math.max(0,(ist.hazir||0)+(ist.ai||0)-(ist.bilmiyor||0)-(ist.aiEkibe||0)),ort=ist.yanitN?Math.round(ist.yanitTop/ist.yanitN):null;
  return `<div class="cd-bas"><button class="cd-geri" id="cdEgitGeri" aria-label="Geri">‹</button><h3>Asistanı eğit</h3></div>
    <p class="cd-acik">Üyelerin sorduğu ama asistanın bilemediği sorular burada. Bir kere cevabını yazarsan asistan bir dahakine kendisi cevaplar.</p>
    ${ADM.cdBil===undefined?`<p class="cd-bos">Yükleniyor…</p>`:bil.length?bil.map(x=>fo===x.id?`<div class="cd-bil acik"><div class="cd-bil-u"><b>${esc(x.t||"")}</b><em>${x.n||1} kişi sordu</em></div>
        <label>Soru (üyenin göreceği hali)<input class="city-search" id="cdS" maxlength="120" value="${esc(x.t||"")}"></label>
        <label>Cevabın<textarea class="city-search" id="cdC" rows="4" maxlength="1500" placeholder="Adımları 1. 2. 3. diye ayrı satırlara yaz"></textarea></label>
        <label>"Beni oraya götür" ekranı (isteğe bağlı)<select class="city-search" id="cdG">${CD_GIT.map(([k,n])=>`<option value="${k}">${n}</option>`).join("")}</select></label>
        <div class="cd-bil-b"><button class="btn" id="cdKaydet" data-cdid="${x.id}">Kaydet, asistan öğrensin</button><button class="btn line" data-cdgec="${x.id}">Atla</button></div></div>`
      :`<div class="cd-bil"><span>${esc(x.t||"")}</span><em>${x.n||1} kişi</em><button class="dice" data-cdcev="${x.id}">Cevapla</button><button class="dice" data-cdgec="${x.id}">Atla</button></div>`).join("")
      :`<p class="cd-bos">Şimdilik bilinmeyen soru yok. Asistan bilemediği bir soru alınca burada görünür.</p>`}
    ${R.admin?`<p class="cd-ist">Bugün asistan <b>${asistan}</b> soruyu kendisi cevapladı${ort!==null?` · ekibin ortalama cevap süresi <b>${ort} dk</b>`:""}.</p>`:""}
    <button type="button" class="cd-egit-k" data-acac><i><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 5h16v11H9l-5 4z"/><path d="M8 9h8M8 12.500h5"/></svg></i><span><b>Asistanın cevapladıkları</b><small>Kim ne sordu, asistan ne dedi</small></span><em>›</em></button>
    ${R.admin?`<button type="button" class="cd-egit-k" data-hzduz><i>${HZ_IC.duzen}</i><span><b>Hazır cevapları düzenle</b><small>Kısayollar, metinler ve ekip notları</small></span><em>›</em></button>`:""}`;
}
function cdBagla(){
  cdAdBagla();
  document.querySelectorAll("[data-cdetf]").forEach(b=>b.onclick=()=>{ADM.cdEtf=b.dataset.cdetf||null;openAdminRemote()});
  document.querySelectorAll("[data-cdetk]").forEach(b=>b.onclick=()=>{const uid=ADM.dm;if(!uid)return;const e=b.dataset.cdetk,l=cdEtk(uid);cdEtkKaydet(uid,l.includes(e)?l.filter(x=>x!==e):l.concat(e))});
  const ey=$("#cdEtkYeni"),eyb=$("#cdEtkEkle");
  if(ey&&eyb){const ekle=()=>{const uid=ADM.dm,v=ey.value.replace(/\s+/g," ").trim().slice(0,30);if(!uid||v.length<2){toast("Etiket en az 2 harf olsun");return}const l=cdEtk(uid);if(l.some(x=>x.toLocaleLowerCase("tr")===v.toLocaleLowerCase("tr"))){toast("Bu etiket zaten var");return}if(l.length>=6){toast("Bir talebe en fazla 6 etiket konur");return}ey.value="";cdEtkKaydet(uid,l.concat(v))};
    eyb.onclick=ekle;ey.onkeydown=e=>{if(e.key==="Enter"){e.preventDefault();ekle()}}}
  setTimeout(()=>document.querySelectorAll("[data-ymdsf]").forEach(b=>b.onclick=()=>{ADM.dsf=b.dataset.ymdsf;openAdminRemote()}),0);
  const c=$("#cdCev");if(c)c.onclick=()=>{const yeni=!cdCevrimici();try{localStorage.setItem("kulis_ds_cevrimici",yeni?"1":"0")}catch(e){}
    if(KDB.destekBenCevrimici)KDB.destekBenCevrimici(yeni).catch(e=>toast("Olmadı: "+(e.code||e.message)));toast(yeni?"Mesaidesin: üyeler balonda “Ekip çevrimiçi” görür":"Mesai dışı: üyeler “Mesajını bırak, dönelim” görür");openAdminRemote()};
  const ea=$("#cdEgitAc");if(ea)ea.onclick=()=>{ADM.cdEkran="egit";ADM.cdForm=null;openAdminRemote();$("#adm").scrollTop=0};
  const eg=$("#cdEgitGeri");if(eg)eg.onclick=()=>{ADM.cdEkran=null;openAdminRemote();$("#adm").scrollTop=0};
  document.querySelectorAll("[data-cdcev]").forEach(b=>b.onclick=()=>{ADM.cdForm=b.dataset.cdcev;openAdminRemote();setTimeout(()=>{const t=$("#cdC");if(t)t.focus()},50)});
  document.querySelectorAll("[data-cdgec]").forEach(b=>b.onclick=()=>{const id=b.dataset.cdgec;KDB.destekBilinmeyenTamam(id).then(()=>{ADM.cdBil=(ADM.cdBil||[]).filter(x=>x.id!==id);if(ADM.cdForm===id)ADM.cdForm=null;openAdminRemote()}).catch(e=>toast("Olmadı: "+(e.code||e.message)))});
  const k=$("#cdKaydet");if(k)k.onclick=()=>{const s=$("#cdS").value.trim(),cv=$("#cdC").value.trim(),g=$("#cdG").value,id=k.dataset.cdid;
    if(s.length<3||cv.length<3){toast("Soruyu ve cevabı yaz");return}k.disabled=true;
    KDB.destekSSSEkle({s:s.slice(0,120),c:cv.slice(0,1500),git:g,vitrin:false}).then(()=>KDB.destekBilinmeyenTamam(id)).then(()=>{ADM.cdForm=null;ADM.cdBil=(ADM.cdBil||[]).filter(x=>x.id!==id);toast("Kaydedildi. Asistan birkaç dakika içinde bunu da cevaplar.");openAdminRemote()})
      .catch(e=>{k.disabled=false;toast("Kaydedilemedi: "+(e.code||e.message))})};
  document.querySelectorAll("[data-acac]").forEach(b=>b.onclick=()=>{acAc(ADM.cdEkran);openAdminRemote();$("#adm").scrollTop=0});
  const kp=$("#cdKapat");if(kp)kp.onclick=()=>{if(ADM.dm)krDmKapat(ADM.dm)};
  const ya=$("#cdYenidenAc");if(ya)ya.onclick=()=>{const uid=ADM.dm;if(!uid||!KDB.destekAc)return;ya.disabled=true;
    KDB.destekAc(uid).then(()=>{const th=(R.ekipList||[]).find(x=>x.id===uid);if(th)th.durum="bekl";toast("Talep yeniden açıldı");openAdminRemote()}).catch(e=>{ya.disabled=false;toast("Olmadı: "+(e.code||e.message))})};
}

// ---- Yayın > Kural kartı (19 Aralık 2026): ana akışın en üstündeki sabit "Kulis Yönetimi" kartı ----
function kuralAdmHTML(){
  setTimeout(kuralAdmBagla,0);
  const k=typeof kuralVeri==="function"?kuralVeri():{acik:true,b:"",t:"",v:1},acik=k.acik!==false;
  const d=ADM.krlTaslak||{b:k.b,t:k.t};
  return `<p class="hint ym-ac">Ana akışın en üstünde, sıralamanın hemen altında duran sabit duyuru. Üye kapatınca o ay bir daha görmez, her ayın başında yeniden çıkar. "Yayınla" dersen kapatmış olanlar dahil herkese hemen tekrar görünür.</p>
  <div class="ac-adm"><span><b>Kart ${acik?"açık":"kapalı"}</b><small>${acik?"Üyeler akışın en üstünde görüyor":"Şu an kimse görmüyor"}</small></span><button class="btn ${acik?"line":""} sm" id="krlAcKapa">${acik?"Kapat":"Aç"}</button></div>
  <div class="krl-adm">
    <label>Başlık<input id="krlB" maxlength="80" value="${esc(d.b)}"><span class="krl-say" id="krlBS">${d.b.length} / 80</span></label>
    <label>Metin<textarea id="krlT" maxlength="600">${esc(d.t)}</textarea><span class="krl-say" id="krlTS">${d.t.length} / 600</span></label>
    <div class="krl-b"><button class="btn sm" id="krlYay">Yayınla, herkese yeniden göster</button><button class="btn line sm" id="krlVars">Varsayılan metne dön</button></div>
    <b style="font-size:13px">Üyeler böyle görecek</b>
    <div class="krl-on" id="krlOn">${typeof kuralKartHTML==="function"?kuralKartHTML({b:d.b||"Başlık",t:d.t||"Metin"}).replace('id="krlKart"',''):""}</div>
    <p class="hint">Son yayın: ${R.kural&&R.kural.updatedAt?new Date(R.kural.updatedAt).toLocaleString("tr-TR",{timeZone:TRZ}):"henüz yok, varsayılan metin gösteriliyor"}</p>
  </div>`;
}
function kuralAdmBagla(){
  const b=$("#krlB"),t=$("#krlT");if(!b||!t)return;
  const on=()=>{ADM.krlTaslak={b:b.value,t:t.value};$("#krlBS").textContent=b.value.length+" / 80";$("#krlTS").textContent=t.value.length+" / 600";
    const o=$("#krlOn");if(o)o.innerHTML=kuralKartHTML({b:b.value||"Başlık",t:t.value||"Metin"}).replace('id="krlKart"','')};
  b.oninput=on;t.oninput=on;
  const k=kuralVeri(),kaydet=async(yeni,msj)=>{try{await KDB.setKural(yeni);ADM.krlTaslak=null;toast(msj);openAdminRemote()}catch(e){toast("Kaydedilemedi: "+(e.code||e.message))}};
  $("#krlAcKapa").onclick=()=>kaydet({acik:k.acik===false,b:k.b,t:k.t,v:k.v||1},k.acik===false?"Kart açıldı":"Kart kapatıldı, kimse görmüyor");
  $("#krlVars").onclick=()=>{b.value=KURAL_VARS.b;t.value=KURAL_VARS.t;on();toast("Varsayılan metin geldi, yayınlamak için “Yayınla”ya bas")};
  $("#krlYay").onclick=async()=>{const bb=b.value.trim(),tt=t.value.trim();if(bb.length<2||tt.length<10){toast("Başlık ya da metin çok kısa");return}
    if(!(await admOnay("Kural kartı yayınlansın mı?","Kartı kapatmış olanlar dahil bütün üyeler akışın en üstünde yeniden görecek.","Yayınla")))return;
    kaydet({acik:true,b:bb,t:tt,v:(k.v||1)+1},"Yayınlandı, herkes yeniden görecek")};
}

// ---- Canlı destek talep etiketleri (19 Aralık 2026): "Geliştirme gerekiyor", "Geliştirmede"… Sadece ekip görür (destekEtiket/{uid}), üye görmez ----
const CD_ETK=["Geliştirme gerekiyor","Geliştirmede","Hata","Takipte","Öneri"];
function cdEtkBasla(){if(R.dsEtD||!KDB.listenDestekEtiket)return;R.dsEtD=true;
  KDB.listenDestekEtiket(o=>{R.dsEt=o;const ac=document.activeElement;if($("#adm.open")&&ADM.tab==="destek"&&ADM.cdEkran!=="egit"&&!(ac&&ac.matches&&ac.matches("#admEkIn,#cdEtkYeni")))openAdminRemote()})}
const cdEtk=uid=>((R.dsEt||{})[uid]||{}).e||[];
function cdEtkRenk(e){const i=CD_ETK.indexOf(e);if(i>=0)return "r"+i;let h=0;for(const c of e)h=(h*31+c.charCodeAt(0))>>>0;return "r"+(5+h%3)}
function cdEtkSay(l){const o={};(l||[]).forEach(x=>cdEtk(x.id).forEach(e=>o[e]=(o[e]||0)+1));return o}
function cdEtfHTML(l,etf){const say=cdEtkSay(l),k=Object.keys(say).sort((a,b)=>{const ia=CD_ETK.indexOf(a),ib=CD_ETK.indexOf(b);return (ia<0?99:ia)-(ib<0?99:ib)||say[b]-say[a]});
  if(!k.length)return "";
  return `<div class="cd-etf" role="group" aria-label="Etikete göre süz"><button data-cdetf="" aria-pressed="${!etf}">Hepsi</button>${k.map(e=>`<button data-cdetf="${esc(e)}" aria-pressed="${etf===e}" class="${cdEtkRenk(e)}">${esc(e)} <b>${say[e]}</b></button>`).join("")}</div>`}
function cdEtkDmHTML(uid){
  const l=cdEtk(uid),o=(R.dsEt||{})[uid],tum=[...new Set(CD_ETK.concat(...Object.values(R.dsEt||{}).map(x=>x.e||[])))];
  return `<div class="cd-etk"><div class="cd-etk-u"><b>Etiketler</b><small>Sadece ekip görür, üye görmez${o&&o.by?` · son değiştiren ${esc(o.by===R.uid?"sen":admName(o.by))}`:""}</small></div>
    <div class="cd-etk-l">${tum.map(e=>`<button type="button" class="cd-et ${cdEtkRenk(e)}" data-cdetk="${esc(e)}" aria-pressed="${l.includes(e)}">${l.includes(e)?"✓ ":""}${esc(e)}</button>`).join("")}</div>
    <div class="cd-etk-y"><input id="cdEtkYeni" maxlength="30" placeholder="Yeni etiket yaz, örn. Ödeme sorunu" aria-label="Yeni etiket"><button type="button" class="btn line sm" id="cdEtkEkle">Ekle</button></div></div>`}
function cdEtkKaydet(uid,l){R.dsEt=R.dsEt||{};const eski=R.dsEt[uid];R.dsEt[uid]={e:l.slice(0,6),by:R.uid,ts:Date.now()};openAdminRemote();
  KDB.destekEtiketYaz(uid,l).catch(e=>{if(eski)R.dsEt[uid]=eski;else delete R.dsEt[uid];openAdminRemote();toast("Etiket kaydedilemedi: "+(e.code||e.message))})}

// ---- Açılış hızı (20 Aralık 2026): üyelerin ve misafirlerin cihazında site kaç saniyede açıldı ----
// Sayaç adı: ac_<cihaz>_<şekil>_<saniye kovası>. Şekil: h = anında açılış (cihazdaki profille), n = normal (sunucu beklenerek), m = misafir.
function hizHTML(){
  if(!R.ist&&!R.istYuk){R.istYuk=true;KDB.istatistik(400).then(l=>{R.etkDurum=(l||[]).find(x=>x.gun==="etk_durum")||null;R.ist=(l||[]).filter(x=>/^\d{4}-\d\d-\d\d$/.test(x.gun));R.istYuk=false;if($("#adm.open")&&ADM.tab==="hiz")openAdminRemote()}).catch(()=>{R.istYuk=false;R.ist=[]})}
  const per=ADM.hizPer||7,sinir=istGunKey(Date.now()-(per-1)*864e5);
  const seg=`<div class="ym-per" role="radiogroup" aria-label="Dönem">${[[1,"Bugün"],[7,"7 gün"],[30,"30 gün"]].map(([g,l])=>`<button role="radio" aria-checked="${per===g}" data-hizper="${g}">${l}</button>`).join("")}</div>`;
  setTimeout(()=>document.querySelectorAll("[data-hizper]").forEach(b=>b.onclick=()=>{ADM.hizPer=+b.dataset.hizper;openAdminRemote()}),0);
  if(!R.ist)return seg+`<p class="hint ym-not">Yükleniyor…</p>`;
  const KOVA=[1,2,3,5,8,15,99],say={};
  R.ist.filter(x=>x.gun>=sinir).forEach(x=>Object.keys(x).forEach(k=>{const m=/^ac_(tel|tab|pc)_(h|n|m)_(\d+)$/.exec(k);if(!m)return;const a=m[1]+"_"+m[2];(say[a]||(say[a]={}))[m[3]]=((say[a]||{})[m[3]]||0)+(+x[k]||0)}));
  const CIH={tel:"Telefon",tab:"Tablet",pc:"Bilgisayar"},SEK={h:"Üye · anında açılış",n:"Üye · normal açılış",m:"Misafir"};
  const kovaAd=k=>k==="99"?"15+ sn":`${({1:"0",2:"1",3:"2",5:"3",8:"5",15:"8"})[k]}–${k} sn`;
  const satir=a=>{const o=say[a]||{},top=KOVA.reduce((t,k)=>t+(o[k]||0),0);if(!top)return "";
    let b=0,orta="";for(const k of KOVA){b+=o[k]||0;if(!orta&&b>=top/2)orta=k===99?"15+ sn":`${k} sn altı`}
    const hizli=(o[1]||0)+(o[2]||0),yavas=(o[8]||0)+(o[15]||0)+(o[99]||0);
    const [c,s2]=a.split("_");
    return `<tr><td><b>${CIH[c]}</b><small class="muted" style="display:block">${SEK[s2]}</small></td><td>${top}</td><td>${orta}</td><td>${Math.round(hizli*100/top)}%</td><td>${Math.round(yavas*100/top)}%</td></tr>`};
  const sira=["tel_h","tel_n","tel_m","tab_h","tab_n","tab_m","pc_h","pc_n","pc_m"],satirlar=sira.map(satir).join("");
  const dagilim=a=>{const o=say[a]||{},top=KOVA.reduce((t,k)=>t+(o[k]||0),0);if(!top)return "";const en=Math.max(1,...KOVA.map(k=>o[k]||0));const [c,s2]=a.split("_");
    return `<div class="ym-kart"><b style="display:block;margin-bottom:6px">${CIH[c]} · ${SEK[s2]} <small class="muted">${top} açılış</small></b>${KOVA.map(k=>`<div class="ym-sat ym-pas"><span class="ym-st"><b>${kovaAd(String(k))}</b><i class="ym-bar"><i style="width:${Math.max(2,(o[k]||0)*100/en)}%"></i></i></span><span class="ym-sn"><b>${o[k]||0}</b><small>${Math.round((o[k]||0)*100/top)}%</small></span></div>`).join("")}</div>`};
  return seg+(satirlar?`<table class="hn-tab"><thead><tr><th>Cihaz</th><th>Açılış</th><th>Ortanca</th><th>2 sn altı</th><th>5 sn üstü</th></tr></thead><tbody>${satirlar}</tbody></table>
    <h3 class="ym-h">Saniye saniye</h3>${sira.map(dagilim).join("")}`
    :`<p class="hint ym-not">Bu dönemde ölçüm yok. Ölçüm 20 Aralık 2026 akşamından itibaren tutuluyor.</p>`)
    +`<p class="hint ym-not">Süre, sayfa açılmaya başladığı andan akışın (misafirde vitrinin) ekrana geldiği ana kadar. "Anında açılış": üye bu cihazda daha önce girmiş, site profilini cihazdan alıp beklemeden açıyor. "Normal": ilk giriş ya da cihazda kayıt yok, sunucu bekleniyor. Arka planda açılan sekmeler sayılmaz. Ekibin cihazları da sayılır. Ortanca: açılışların yarısı bu süreden kısa.</p>`;
}
