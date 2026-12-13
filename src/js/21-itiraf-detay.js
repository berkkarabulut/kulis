/* ============ İTİRAF DETAY ============ */
/* Anonim yorum (11 Aralık 2026): yorum kutusunun üstünde "Takma adımla / Anonim" seçimi. Anonim yorumu sunucu yazar (anonimYorum),
   herkese "Anonim" görünür, profili açılmaz, ona "Yanıtla" ile cevap yazılabilir ama yazan kimse bilinmez. Seçim bu oturumda hatırlanır. */
let CM_ANON=false;
const MASKE_IC='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 9c3-2 6-2 9 0 3-2 6-2 9 0 0 6-3 9-6 9-1.5 0-2.3-1.5-3-3-.7 1.5-1.5 3-3 3-3 0-6-3-6-9z"/><circle cx="8" cy="11" r="1.2"/><circle cx="16" cy="11" r="1.2"/></svg>';
const ANON_AV=`<span class="anon-cm-av">${MASKE_IC}</span>`;
function anonKim(c){return `<span class="who anon-cm"><span class="anon-cm-av">${MASKE_IC}</span><span><b>Anonim${c.benim?' <em class="me-tag">sen</em>':""}</b><small>${c.ago||""}</small></span></span>`}
function cmKimHTML(){return `<div class="cm-kim" role="radiogroup" aria-label="Yorumu nasıl göndereceksin"><button type="button" data-cmkim="ad" aria-pressed="${!CM_ANON}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/></svg>Takma adımla</button><button type="button" data-cmkim="anon" aria-pressed="${CM_ANON}">${MASKE_IC}Anonim</button></div><p class="cm-kim-not" id="cmKimNot" ${CM_ANON?"":"hidden"}>Yorumun “Anonim” olarak görünür. Takma adın, burcun ve profilin kimseye gösterilmez.</p>`}
function showPost(id){
  const p=allPosts().find(x=>x.id===id); if(!p)return;
  const cms=p.cm.map((c,i)=>({c,i})).filter(({i})=>!state.hidden.has("c:"+p.id+":"+i));
  openSheet(`<div class="sheet-head"><h2>Yorumlar <span class="muted" style="font-family:var(--body);font-size:15px">${cms.length}</span></h2><button class="x" id="ex" aria-label="Kapat">${IC.close}</button></div>
   ${postHTML(p,{full:true}).replace('<article class="it">','<article class="it" style="margin-bottom:6px">')}
   <div>${cms.length?cms.map(({c,i})=>`<div class="cm${c.re?" cm-re":""}${c.anon?" cm-anon":""}"><div class="who" style="width:100%">${c.anon?anonKim(c):who(c.u,c.ago)}<span class="cm-ack">${c.u==="me"||c.benim?"":`<button class="ib" data-report="c:${p.id}:${i}" aria-label="Yorumu şikâyet et" title="Şikâyet et">${IC.flag}</button>`}${cmSilebilir(p,c)?`<button class="ib cm-sil" data-cmsil="${i}" aria-label="Yorumu sil" title="Sil">${CM_SIL_IC}</button>`:""}</span></div>${c.re?`<small class="cm-to">↳ ${esc(c.re.n)} kişisine cevap</small>`:""}<p>${esc(c.t)}</p><div class="cm-alt">${REMOTE&&c.id?yorumOyHTML(p.id,c,i):""}${c.u==="me"||c.benim||(c.u==="anon"&&!c.anon)?"":`<button class="cm-yan" data-yan="${i}">Yanıtla</button>`}</div></div>`).join(""):`<p class="empty">İlk yorumu sen yaz. Yorumun takma adınla ve burcunla görünür.</p>`}</div>
   <div id="cmReBox"></div>
   ${REMOTE?cmKimHTML():""}<div class="composer2"><span id="cmAv">${CM_ANON&&REMOTE?ANON_AV:av("me",36)}</span><div class="box"><textarea id="cmIn" rows="1" maxlength="300" placeholder="${CM_ANON&&REMOTE?"Anonim yorum yaz":"Yorum yaz"}"></textarea><button class="go" id="cmGo" disabled>Gönder</button></div></div>
   <div id="cmWarn"></div>`);
  $("#ex").onclick=closeSheet;
  const t=$("#cmIn"),g=$("#cmGo");let re=null;
  $("#sheet").querySelectorAll("[data-cmkim]").forEach(b=>b.onclick=()=>{CM_ANON=b.dataset.cmkim==="anon";track(CM_ANON?"yorum_anonim_sec":"yorum_kimlik_sec");
    $("#sheet").querySelectorAll("[data-cmkim]").forEach(x=>x.setAttribute("aria-pressed",String((x.dataset.cmkim==="anon")===CM_ANON)));
    const n=$("#cmKimNot");if(n)n.hidden=!CM_ANON;const a=$("#cmAv");if(a)a.innerHTML=CM_ANON?ANON_AV:av("me",36);t.placeholder=CM_ANON?"Anonim yorum yaz":"Yorum yaz"});
  const reCiz=()=>{$("#cmReBox").innerHTML=re?`<div class="cm-rechip"><span>↳ <b>${esc(re.n)}</b> kişisine cevap yazıyorsun</span><button class="ib" id="cmReX" aria-label="Cevabı iptal et">${IC.close}</button></div>`:"";const x=$("#cmReX");if(x)x.onclick=()=>{re=null;reCiz()}};
  $("#sheet").querySelectorAll("[data-yan]").forEach(b=>b.onclick=()=>{const c=p.cm[+b.dataset.yan];if(!c)return;re={id:String(c.id||b.dataset.yan),n:c.anon?"Anonim":(U[c.u]&&U[c.u].n||"kullanıcı").slice(0,20),uid:c.anon?null:(c.uid||c.u)};reCiz();t.focus()});
  yorumOyBagla(p);
  $("#sheet").querySelectorAll("[data-cmsil]").forEach(b=>b.onclick=()=>yorumSilSor(p,+b.dataset.cmsil));
  t.oninput=()=>{grow(t);g.disabled=t.value.trim().length<2};
  g.onclick=()=>{const v=t.value.trim();const mc=modCheck(v,"yorum");if(mc){$("#cmWarn").innerHTML=`<p class="warn">${mc}</p>`;return}const bad=contactBlock(v);if(bad){$("#cmWarn").innerHTML=`<p class="warn">Yorumlarda ${bad} paylaşılamaz. Tanışmak istersen “Özelden yaz”ı kullan.</p>`;return}
    if(!state.premium&&p.u!=="me"&&!state.replied.has(p.u)&&state.replied.size>=3){premiumGate("Bugün daha fazla kişiye cevap yazamazsın","Ücretsiz planda günde sınırlı sayıda kişinin itirafına cevap yazabilirsin. Herkese sınırsız cevap yazmak için Premium'a geç.",()=>g.click());return}
    if(p.u!=="me")state.replied.add(p.u);
    if(REMOTE&&CM_ANON){g.disabled=true;const r0=re;KDB.anonYorum(p.id,v,r0).then(()=>{track("yorum_anonim");state.myComments.push({on:p.t,t:v});t.value="";toast("Yorumun anonim olarak gönderildi");showPost(id)}).catch(e=>{g.disabled=false;const k=e&&e.code?String(e.code).replace("functions/",""):"";toast(k==="resource-exhausted"?"Çok hızlı gidiyorsun, birkaç saniye sonra tekrar dene":k==="permission-denied"?"Bu yorumda izin verilmeyen bir kelime var":"Yorum gönderilemedi, tekrar dene")});return}
    if(REMOTE){g.disabled=true;const r0=re;KDB.addComment(p.id,v,authorSnap(),r0).then(()=>{track("yorum");if(r0&&r0.uid&&r0.uid!==R.uid&&r0.uid!==p.uid)setTimeout(()=>KDB.notify(r0.uid,"cm",`yorumuna cevap verdi: “${v.slice(0,60)}”`,{post:p.id}),2600);KDB.logAccess&&KDB.logAccess("yorum");state.myComments.push({on:p.t,t:v});t.value="";toast("Yorumun gönderildi");if(p.uid&&p.u!=="me"&&!p.anon)KDB.notify(p.uid,"cm",`itirafına yorum yaptı: “${v.slice(0,60)}”`,{post:p.id});showPost(id)}).catch(e=>{g.disabled=false;toast(writeErr(e,"yorum"))});return}
    p.cm.push({u:"me",t:v,ago:"Şimdi",ts:Date.now(),re:re?{id:re.id,n:re.n}:null});track("yorum");state.myComments.push({on:p.t,t:v});toast("Yorumun gönderildi");showPost(id);render()};
}
/* Yorum silme (13 Aralık 2026): yorumu ve alt yorumu (cevabı) yazan kişi, itirafın sahibi ve moderatör/yönetici silebilir.
   Silinen yorumun altındaki cevaplar yerinde kalır. Kural tarafı: firestore.rules > posts/comments delete. */
const CM_SIL_IC='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 7h16M9 7V4.5h6V7M6.5 7l1 12.5h9l1-12.5M10 11v5M14 11v5"/></svg>';
function cmSilebilir(p,c){if(!c)return false;if(REMOTE&&!c.id)return false;
  return c.u==="me"||!!c.benim||p.u==="me"||(REMOTE&&!!(R.admin||R.isMod))}
function yorumSilSor(p,i){const c=p.cm[i];if(!cmSilebilir(p,c))return;
  const kendi=c.u==="me"||c.benim,cevapVar=!!c.id&&p.cm.some(x=>x.re&&String(x.re.id)===String(c.id)),tur=c.re?"cevap":"yorum";
  const kim=kendi?"":(p.u==="me"?" İtirafın sahibi olarak başkasının "+tur+"unu siliyorsun.":" Yönetici olarak başkasının "+tur+"unu siliyorsun.");
  openSheet(`<h2>${c.re?"Cevap":"Yorum"} silinsin mi?</h2><p class="muted" style="margin:8px 0 16px">Bu ${tur} herkesten kalıcı olarak silinir, geri alınamaz.${kim}${cevapVar?" Altına yazılan cevaplar yerinde kalır.":""}</p><div style="display:grid;gap:8px"><button class="btn wide" id="cmSilY" style="background:var(--nar)">Sil</button><button class="btn line wide" id="cmSilN">Vazgeç</button></div>`);
  $("#cmSilN").onclick=()=>showPost(p.id);
  $("#cmSilY").onclick=()=>{const y=$("#cmSilY");y.disabled=true;y.textContent="Siliniyor…";
    const bitti=()=>{track("yorum_sil",{k:kendi?"kendi":p.u==="me"?"sahip":"mod"});toast(c.re?"Cevap silindi":"Yorum silindi");showPost(p.id)};
    if(!REMOTE){p.cm.splice(i,1);bitti();render();return}
    KDB.deleteComment(p.id,c.id).then(()=>{const l=R.cm[p.id];if(l){const k=l.findIndex(x=>x.id===c.id);if(k>-1)l.splice(k,1)}bitti()})
      .catch(e=>{y.disabled=false;y.textContent="Sil";toast("Silinemedi: "+(e.code==="permission-denied"?"bu yorumu silme yetkin yok":(e.code||e.message)))})};
}
function showMore(id){
  const p=allPosts().find(x=>x.id===id); if(!p)return; const mine=p.u==="me";state.lastMore=id;
  openSheet(`<div class="menu">
    <button id="m1">${IC.link}Bağlantıyı kopyala</button>
    ${REMOTE&&(R.admin||R.isMod)?`<button id="mF">${IC.spark}${isBoosted(p)?"Öne çıkarmayı kaldır ("+boostLeft(p)+" kaldı)":"Moderatör: 24 saat öne çıkar"}</button>`:""}
    ${mine?`${REMOTE?"":`<button id="mB">${IC.spark}${isBoosted(p)?"Öne çıkarıldı, "+boostLeft(p)+" kaldı":"24 saat öne çıkar"}${state.premium?"":`<span class="lk-mini">${IC.lock}</span>`}</button>`}<button id="mD" class="danger">${IC.close}İtirafı sil</button>`:""}
    ${!mine&&REMOTE&&(R.admin||R.isMod)?`<button id="mDm" class="danger">${IC.close}Yönetici: itirafı sil</button>`:""}
    ${mine?"":`<button id="m2">${IC.flag}İtirafı şikâyet et</button>${p.anon?"":`<button id="m3" class="danger">${IC.block}${esc(U[p.u].n)} kullanıcısını engelle</button>`}`}
    <button id="m4">${IC.close}Vazgeç</button></div>`);
  $("#m1").onclick=async()=>{closeSheet();try{await navigator.clipboard.writeText(location.href.split("#")[0]+"#"+p.id);toast("Bağlantı kopyalandı")}catch(e){toast("Kopyalanamadı")}};
  const mf=$("#mF");if(mf)mf.onclick=()=>{const on=isBoosted(p);closeSheet();KDB.setFeature(p.id,on?null:Date.now()+864e5).then(()=>toast(on?"Öne çıkarma kaldırıldı":"İtiraf 24 saat akışın en üstünde")).catch(e=>toast("Olmadı: "+(e.code||e.message)))};
  const mdm=$("#mDm");if(mdm)mdm.onclick=()=>{openSheet(`<h2>Bu itiraf silinsin mi?</h2><p class="muted" style="margin:8px 0 16px">Başka bir üyenin itirafını yönetici olarak siliyorsun. Altındaki yorumlar ve tepkiler de gider, geri alınamaz.</p><div style="display:grid;gap:8px"><button class="btn wide" id="mDmY" style="background:var(--nar)">Sil</button><button class="btn line wide" id="mDmN">Vazgeç</button></div>`);
    $("#mDmN").onclick=closeSheet;$("#mDmY").onclick=()=>{closeSheet();KDB.deletePost(p.id).then(()=>toast("İtiraf silindi")).catch(e=>toast("Silinemedi: "+(e.code||e.message)))}};
  if(mine){
    if($("#mB"))$("#mB").onclick=()=>{if(isBoosted(p)){closeSheet();return}
      if(REMOTE){oneCikarAkisi(p);return}
      if(!state.premium){premiumGate("İtirafını öne çıkar","Premium üyeler itiraflarını 24 saat boyunca akışın en üstüne taşıyabilir. Daha çok kişi okur, daha çok tepki ve mesaj gelir.",()=>showMore(id));return}
      p.boost=Date.now();closeSheet();state.tab="akis";render();scrollTo(0,0);toast("İtirafın 24 saat akışın en üstünde");track("one_cikar")};
    $("#mD").onclick=()=>openSheet(`<h2>İtiraf silinsin mi?</h2><p class="muted" style="margin:8px 0 16px">İtirafın, altındaki yorumlar ve tepkiler kalıcı olarak silinir. Bu işlem geri alınamaz.</p><div style="display:grid;gap:8px"><button class="btn wide" id="mDy" style="background:var(--nar)">Sil</button><button class="btn line wide" id="mDn">Vazgeç</button></div>`);
  }
  if(!mine){$("#m2").onclick=()=>showReport("p:"+p.id);
    if($("#m3"))$("#m3").onclick=()=>{if(REMOTE)KDB.block(p.uid).catch(()=>{});allPosts().filter(x=>x.u===p.u).forEach(x=>state.hidden.add("p:"+x.id));closeSheet();toast(`${U[p.u].n} engellendi. İtirafları ve mesajları sana görünmeyecek.`);render()}}
  $("#m4").onclick=closeSheet;
}

/* ---- Yorum beğen 👍 / beğenme 👎: her kişinin tek oyu, tekrar basınca geri alınır, sayılar herkese görünür ---- */
const YORUM_OY={};// pid -> {cid: "up"|"down"|null}
function yorumOyHTML(pid,c,i){const b=(YORUM_OY[pid]||{})[c.id]||null;
  return `<span class="cm-oy"><button data-oy="${i}:up" aria-pressed="${b==="up"}" aria-label="Yorumu beğen">👍<span>${c.up||0}</span></button><button data-oy="${i}:down" aria-pressed="${b==="down"}" aria-label="Yorumu beğenme">👎<span>${c.down||0}</span></button></span>`}
function yorumOyBagla(p){
  if(!REMOTE||!KDB.yorumOy)return;
  const cms=(p.cm||[]).filter(c=>c.id);
  // oylarımı sunucudan bir kez oku (tekrar girişte de seçili görünsün)
  const bilinen=YORUM_OY[p.id]||(YORUM_OY[p.id]={}),sor=cms.map(c=>c.id).filter(id=>!(id in bilinen));
  if(sor.length){sor.forEach(id=>bilinen[id]=null);KDB.benimOylarim(p.id,sor).then(r=>{let d=false;Object.entries(r).forEach(([id,k])=>{if(bilinen[id]!==k){bilinen[id]=k;d=true}});if(d)$("#sheet").querySelectorAll("[data-oy]").forEach(b=>{const[i,k]=b.dataset.oy.split(":"),c=p.cm[+i];if(c)b.setAttribute("aria-pressed",bilinen[c.id]===k)})}).catch(()=>{})}
  $("#sheet").querySelectorAll("[data-oy]").forEach(b=>b.onclick=()=>{
    const[i,k]=b.dataset.oy.split(":"),c=p.cm[+i];if(!c||!c.id||b.disabled)return;
    if(c.u==="me"){toast("Kendi yorumuna oy veremezsin");return}
    const eski=bilinen[c.id]||null,yeni=eski===k?null:k;
    const ciz=()=>{const kutu=b.closest(".cm-oy");if(!kutu)return;kutu.querySelectorAll("[data-oy]").forEach(x=>{const kk=x.dataset.oy.split(":")[1];x.setAttribute("aria-pressed",bilinen[c.id]===kk);x.querySelector("span").textContent=c[kk]||0})};
    if(eski)c[eski]=Math.max(0,(c[eski]||0)-1);if(yeni)c[yeni]=(c[yeni]||0)+1;bilinen[c.id]=yeni;ciz();
    const kb=b.closest(".cm-oy").querySelectorAll("button");kb.forEach(x=>x.disabled=true);
    KDB.yorumOy(p.id,c.id,yeni,eski).catch(e=>{if(yeni)c[yeni]=Math.max(0,(c[yeni]||0)-1);if(eski)c[eski]=(c[eski]||0)+1;bilinen[c.id]=eski;ciz();toast("Oy kaydedilemedi: "+(e.code||e.message))}).finally(()=>kb.forEach(x=>x.disabled=false));
    if(yeni)track("yorum_oy",{k:yeni})});
}
