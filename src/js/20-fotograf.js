/* ============ FOTOĞRAF ============ */
/* Net profil fotoğrafı (31 Aralık 2026): eskiden 320 piksel saklanıyordu, büyütünce bulanıktı. Artık PP_BOY piksele kadar saklanır.
   Listeler ve sohbet yavaşlamasın diye oralarda küçük kopya kullanılır (fotoIkiBoy), büyüğü sadece fotoğraf büyütülünce ve perde açılırken görünür. */
const PP_BOY=800,PP_KUCUK=384,PP_AGIR=36e4;// PP_AGIR: yazıya çevrilmiş hâli bundan uzunsa sıkıştırma artar
// kare tuvale fotoğrafın bulanık hâli: uzaklaştırınca kenarda kalan boşluğu doldurur (Safari'de filter yok, küçültüp büyüterek bulanıklaşır)
function fotoZemin(img){let k=null;for(const b of [12,36,110,330]){const c=document.createElement("canvas");c.width=c.height=b;const x=c.getContext("2d");x.imageSmoothingQuality="high";
  if(k)x.drawImage(k,0,0,b,b);else{const s=Math.max(b/img.width,b/img.height);x.drawImage(img,(b-img.width*s)/2,(b-img.height*s)/2,img.width*s,img.height*s)}k=c}
  const x=k.getContext("2d");x.fillStyle="rgba(15,10,20,.35)";x.fillRect(0,0,k.width,k.height);return k}
// sunucudan gelen büyük fotoğrafın küçük kopyası: av küçük, avB asıl. Küçültülemezse olduğu gibi kalır
function fotoIkiBoy(d){if(!d||!d.av||d.av.length<7e4)return Promise.resolve(d);
  return new Promise(ok=>{const son=setTimeout(()=>ok(d),4000),bit=v=>{clearTimeout(son);ok(v)},i=new Image();
    i.onload=()=>{try{if(i.naturalWidth<=PP_KUCUK)return bit(d);const c=document.createElement("canvas");c.width=c.height=PP_KUCUK;const x=c.getContext("2d");x.imageSmoothingQuality="high";x.drawImage(i,0,0,PP_KUCUK,PP_KUCUK);
      const k=c.toDataURL("image/jpeg",.86);bit(k.length>1000?{...d,av:k,avB:d.av}:d)}catch(e){bit(d)}};
    i.onerror=()=>bit(d);i.src=d.av})}
// büyütülen profil fotoğrafı: iki parmakla (bilgisayarda tekerlekle) yakınlaş uzaklaş, yakınken sürükle. Tek dokunuş yine kapatır
function fotoYakinlas(g,im){let s=1,x=0,y=0,p=null,d=null,oynadi=0;const pts=new Map();
  g.style.touchAction="none";g.style.overflow="hidden";im.draggable=false;
  const ciz=()=>{const mx=Math.max(0,(im.offsetWidth*s-Math.min(innerWidth,im.offsetWidth))/2),my=Math.max(0,(im.offsetHeight*s-Math.min(innerHeight,im.offsetHeight))/2);x=Math.min(mx,Math.max(-mx,x));y=Math.min(my,Math.max(-my,y));
    im.style.transform=s===1?"":`translate(${x}px,${y}px) scale(${s})`;if(s>1)g.dataset.noDrag="1";else delete g.dataset.noDrag};// yakınken kenardan çekiş geri sayılmaz (h8)
  const boy=(n,cx,cy)=>{n=Math.min(4,Math.max(1,n));cx-=innerWidth/2;cy-=innerHeight/2;const k=n/s;x=cx-(cx-x)*k;y=cy-(cy-y)*k;s=n;ciz()};
  const iki=()=>{const [a,b]=[...pts.values()];return {m:Math.hypot(a.x-b.x,a.y-b.y)||1,x:(a.x+b.x)/2,y:(a.y+b.y)/2}};
  const tut=()=>{p=d=null;if(pts.size===2)p={...iki(),s};else if(pts.size===1){const a=[...pts.values()][0];d={sx:a.x,sy:a.y,ox:x,oy:y}}};
  g.addEventListener("pointerdown",e=>{if(e.button>0)return;if(!pts.size)oynadi=0;pts.set(e.pointerId,{x:e.clientX,y:e.clientY});tut()});
  g.addEventListener("pointermove",e=>{if(!pts.has(e.pointerId))return;pts.set(e.pointerId,{x:e.clientX,y:e.clientY});
    if(p){const i=iki();oynadi=Date.now();boy(p.s*i.m/p.m,i.x,i.y)}
    else if(d&&s>1&&(oynadi||Math.hypot(e.clientX-d.sx,e.clientY-d.sy)>6)){oynadi=Date.now();x=d.ox+e.clientX-d.sx;y=d.oy+e.clientY-d.sy;ciz()}});
  const birak=e=>{if(!pts.delete(e.pointerId))return;if(oynadi)oynadi=Date.now();if(s<1.05){s=1;x=y=0;ciz()}tut()};
  for(const t of ["pointerup","pointercancel"])g.addEventListener(t,birak);
  g.addEventListener("click",e=>{if(e.isTrusted&&Date.now()-oynadi<400)e.stopImmediatePropagation()},true);// sürükleyip bırakmak kapatma sayılmasın
  g.addEventListener("wheel",e=>{e.preventDefault();boy(s*(e.deltaY<0?1.12:1/1.12),e.clientX,e.clientY)},{passive:false})}
function openCropper(img,kind,onDone,onCancel){
  const isB=kind==="banner",OW=isB?900:PP_BOY,OH=isB?300:PP_BOY;
  const g=document.createElement("div");g.className="cf-scrim";g.setAttribute("role","dialog");g.setAttribute("aria-modal","true");
  g.innerHTML=`<div class="cf crop"><h2>${isB?"Kapağı ayarla":"Fotoğrafı ayarla"}</h2>
    <p class="muted" style="font-size:13.5px;margin:6px 0 14px">${isB?"Sürükleyerek konumunu, alttaki çubukla yakınlığını ayarla.":"Sürükleyerek konumunu ayarla. İki parmakla ya da alttaki çubukla yakınlaştır, uzaklaştır."}</p>
    <div class="crop-frame ${isB?"":"round"}" id="cfr"><img alt="" draggable="false"><div class="crop-grid"></div></div>
    <div class="zoom-row"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="6"/><path d="M8 11h6M20 20l-4-4"/></svg>
      <input type="range" id="zm" min="1" max="3" step="0.01" value="1" aria-label="Yakınlaştır">
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="6"/><path d="M8 11h6M11 8v6M20 20l-4-4"/></svg></div>
    <div style="display:flex;gap:8px;margin-top:16px"><button class="btn line" style="flex:1" id="crN">Vazgeç</button><button class="btn" style="flex:2" id="crY">Uygula</button></div></div>`;
  document.body.appendChild(g);
  const fr=g.querySelector("#cfr"),im=fr.querySelector("img"),zm=g.querySelector("#zm");
  im.src=img.src;
  let FW,FH,s0,z=1,x=0,y=0;
  // profil fotoğrafı tamamı görünene kadar uzaklaşır, kapakta en uzağı çerçeveyi doldurduğu yer
  const zMin=isB?1:Math.max(.2,Math.min(img.width,img.height)/Math.max(img.width,img.height)),zemin=zMin<1?fotoZemin(img):null;
  zm.min=zMin;zm.value=1;if(zemin)fr.style.background=`#000 url(${zemin.toDataURL("image/jpeg",.8)}) center/cover`;
  const layout=()=>{FW=fr.clientWidth;FH=fr.clientHeight;s0=Math.max(FW/img.width,FH/img.height)};
  const clamp=()=>{const dw=img.width*s0*z,dh=img.height*s0*z;x=dw<FW?(FW-dw)/2:Math.min(0,Math.max(FW-dw,x));y=dh<FH?(FH-dh)/2:Math.min(0,Math.max(FH-dh,y))};
  const paint=()=>{clamp();im.style.width=img.width*s0*z+"px";im.style.height=img.height*s0*z+"px";im.style.transform=`translate(${x}px,${y}px)`};
  layout();x=(FW-img.width*s0)/2;y=(FH-img.height*s0)/2;paint();
  const setZoom=(nz,cx=FW/2,cy=FH/2)=>{nz=Math.min(3,Math.max(zMin,nz));const k=nz/z;x=cx-(cx-x)*k;y=cy-(cy-y)*k;z=nz;zm.value=z;paint()};
  zm.oninput=()=>setZoom(+zm.value);
  let drag=null;const pts=new Map();let pinch=null;
  fr.addEventListener("pointerdown",e=>{fr.setPointerCapture(e.pointerId);pts.set(e.pointerId,{x:e.clientX,y:e.clientY});
    if(pts.size===1)drag={sx:e.clientX,sy:e.clientY,ox:x,oy:y};
    if(pts.size===2){const [a,b]=[...pts.values()];pinch={d:Math.hypot(a.x-b.x,a.y-b.y),z};drag=null}});
  fr.addEventListener("pointermove",e=>{if(!pts.has(e.pointerId))return;pts.set(e.pointerId,{x:e.clientX,y:e.clientY});
    if(pinch&&pts.size===2){const [a,b]=[...pts.values()];const r=fr.getBoundingClientRect();setZoom(pinch.z*Math.hypot(a.x-b.x,a.y-b.y)/pinch.d,(a.x+b.x)/2-r.left,(a.y+b.y)/2-r.top);return}
    if(drag){x=drag.ox+(e.clientX-drag.sx);y=drag.oy+(e.clientY-drag.sy);paint()}});
  const up=e=>{pts.delete(e.pointerId);if(pts.size<2)pinch=null;if(!pts.size)drag=null};
  fr.addEventListener("pointerup",up);fr.addEventListener("pointercancel",up);
  fr.addEventListener("wheel",e=>{e.preventDefault();const r=fr.getBoundingClientRect();setZoom(z*(e.deltaY<0?1.08:1/1.08),e.clientX-r.left,e.clientY-r.top)},{passive:false});
  fr.tabIndex=0;fr.addEventListener("keydown",e=>{const st=10;if(e.key==="ArrowLeft")x+=st;else if(e.key==="ArrowRight")x-=st;else if(e.key==="ArrowUp")y+=st;else if(e.key==="ArrowDown")y-=st;else return;e.preventDefault();paint()});
  const close=()=>{g.remove();removeEventListener("resize",onRs)};
  const onRs=()=>{const cx=(FW/2-x)/(s0*z),cy=(FH/2-y)/(s0*z);layout();x=FW/2-cx*s0*z;y=FH/2-cy*s0*z;paint()};addEventListener("resize",onRs);
  g.querySelector("#crN").onclick=()=>{close();onCancel&&onCancel()};
  g.querySelector("#crY").onclick=()=>{const c=document.createElement("canvas");
    // küçük fotoğraf boşuna şişirilmesin: çerçeveye düşen gerçek piksel kadar, en az 320
    const ow=isB?OW:Math.min(OW,Math.max(320,Math.round(FW/(s0*z)))),oh=isB?OH:ow;c.width=ow;c.height=oh;const r=ow/FW,cx=c.getContext("2d");
    cx.imageSmoothingQuality="high";if(zemin&&z<1)cx.drawImage(zemin,0,0,ow,oh);
    cx.drawImage(img,x*r,y*r,img.width*s0*z*r,img.height*s0*z*r);close();
    let v=c.toDataURL("image/jpeg",.85);if(!isB)for(const q of [.75,.62])if(v.length>PP_AGIR)v=c.toDataURL("image/jpeg",q);onDone(v)};
}
let photoInput=null;
function pickPhoto(done,target,kind){
  if(!photoInput){photoInput=document.createElement("input");photoInput.type="file";photoInput.accept="image/*";photoInput.hidden=true;document.body.appendChild(photoInput)}
  const isle=f=>{
    if(!f.type.startsWith("image/")){toast("Lütfen bir fotoğraf seç");return}
    const url=URL.createObjectURL(f),img=new Image();
    img.onload=()=>openCropper(img,kind==="banner"?"banner":"photo",data=>{URL.revokeObjectURL(url);
      (target||state.me)[kind==="banner"?"banner":"photo"]=data;if(!target)save();toast(target?"Görsel hazır. Kaydetmeyi unutma.":"Profil fotoğrafın güncellendi");done&&done()},()=>URL.revokeObjectURL(url));
    img.onerror=()=>toast("Bu fotoğraf açılamadı, başka bir tane dene");
    img.src=url};
  photoInput.onchange=()=>{const f=photoInput.files[0];photoInput.value="";if(f)isle(f)};
  fotoKaynak(()=>photoInput.click(),isle,{yon:kind==="banner"?"environment":"user"});// g5-kamera.js
}
// "Kendin yap" kartındaki örnek yüzler
const AY_ORNEK={k:"preset:y113001001101100c0020001000600200100000100500d000007002004004001003",e:"preset:y104001000200131e0000002000q00200100000100200d000001002004004001007"};
function showEditProfile(focus){
  const me=state.me;
  const real0=me.real||{};
  const draft={photo:me.photo,banner:me.banner,bio:me.bio||"",c:me.c,n:me.n,rAv:real0.av||null,rBn:real0.banner||null};
  const sh={...sehrim()},shDirty=()=>REMOTE&&!!sh.el&&(sh.il!==sehrim().il||sh.gor!==sehrim().gor);// a2b-sehir.js
  const curAv=AVATARS.find(a=>"preset:"+a.id===me.photo);
  const tabs=["Kadın","Erkek"].includes(me.g)?[me.g]:["Kadın","Erkek"];
  let avTab=curAv&&tabs.includes(curAv.g)?curAv.g:tabs[0];
  const nickYeniYasak=()=>draft.n!==me.n&&nickYasak(draft.n);
  const nickOk=()=>/^[a-zçğıöşü0-9._]{3,16}$/.test(draft.n)&&!nickYeniYasak();
  const nickHata=()=>nickYeniYasak()?nickSebep(draft.n):"Takma ad en az 3 karakter olmalı, sadece harf, rakam, nokta ve alt çizgi içerebilir.";
  const realDirty=()=>draft.rAv!==(real0.av||null)||draft.rBn!==(real0.banner||null);
  const dirty=()=>draft.photo!==me.photo||draft.banner!==me.banner||draft.bio.trim()!==(me.bio||"")||draft.c!==me.c||draft.n!==me.n||realDirty()||shDirty();
  const commit=async()=>{if(!nickOk()){toast(nickYeniYasak()?nickSebep(draft.n):"Takma ad en az 3 karakter olmalı, boşluk içeremez");return}
    if(REMOTE&&draft.n!==me.n&&KDB.nickHak){try{const h=await KDB.nickHak();if(h.kalan<=0){toast(`Takma adını 15 gün içinde en fazla 2 kez değiştirebilirsin. ${new Date(h.acilis).toLocaleDateString("tr-TR",{day:"numeric",month:"long"})} tarihinden sonra tekrar değiştirebilirsin.`);return}}catch(e){}}
    me.n=draft.n;["photo","banner"].forEach(k=>{if(draft[k])me[k]=draft[k];else delete me[k]});me.bio=draft.bio.trim();me.c=draft.c;
    if(REMOTE){const rd=realDirty(),sd=shDirty();save();closeSheet();const sy=sd&&sehirYaz({il:sh.il,gor:sh.gor});if(rd)saveMyReal(draft.rAv,draft.rBn);else if(!sd)toast("Profilin kaydedildi");
      if(sy)sy.then(()=>{if(!rd)toast("Profilin kaydedildi")}).catch(e=>{toast("Şehrin kaydedilemedi. "+hataNeden(e));if(state.tab==="ben")render()});render();return}
    try{localStorage.setItem("itiraf_me",JSON.stringify(me))}catch(e){toast("Görsel çok büyük, kaydedilemedi. Daha küçük bir görsel dene.");return}
    closeSheet();toast("Profilin kaydedildi");render()};
  const askLeave=()=>{openSheet(`<h2>Değişiklikler kaydedilmedi</h2><p class="muted" style="font-size:14px;margin:8px 0 16px">Profilinde yaptığın değişiklikleri kaydetmeden çıkarsan hepsi kaybolur.</p>
      <div style="display:grid;gap:8px"><button class="btn wide" id="lv1">Kaydet ve çık</button><button class="btn line wide" id="lv2">Kaydetmeden çık</button><button class="btn line wide" id="lv3">Düzenlemeye dön</button></div>`,true);
    $("#lv1").onclick=commit;$("#lv2").onclick=()=>{closeSheet();toast("Değişiklikler kaydedilmedi")};$("#lv3").onclick=draw;};
  const draw=()=>{
    const prevAv=`<span class="av${harfSinif(draft.photo,76)}" style="width:76px;height:76px;${draft.photo?"background:var(--yuzey2)":harfZemin(draft.c,me.s,76)};font-size:30px;box-shadow:0 0 0 3px var(--sheet),0 0 0 6px ${draft.c}">${draft.photo?`<img src="${presetURI(draft.photo)}" alt="">`:harfYaz(me.n)}</span>`;
    openSheet(`<div class="sheet-head"><h2>Profili düzenle</h2><button class="x" id="ex" aria-label="Kapat">${IC.close}</button></div>
    <div class="ed-prev pro-wrap" style="--acc:${draft.c}"><div class="ed-cover" style="${coverCSS(draft)}"></div><div class="ed-av">${prevAv}</div></div>

    ${REMOTE?`<div class="ed-sec perde-sec" id="secPerde"><div class="ed-h"><b>Perde arkası</b><span class="muted" style="font-size:12px">ücretsiz</span></div>
    <p class="hint" style="margin:0 0 10px">Gerçek fotoğrafını ve kapağını buraya koy. Herkes aşağıda seçtiğin hazır görünümü görür. Üyelerden sadece perdeyi birlikte açtıkların görür. Kulis yönetimi de kurallara uygun mu diye bakabilir.</p>
    <div class="perde-up"><button class="pk up round" id="rAvUp" aria-label="Gerçek fotoğrafını yükle">${draft.rAv?`<img src="${draft.rAv}" alt="">`:`${IC.camera}<span>Fotoğraf</span>`}</button>
    <button class="pk up wide-pk" id="rBnUp" aria-label="Gerçek kapağını yükle">${draft.rBn?`<img src="${draft.rBn}" alt="">`:`${IC.camera}<span>Kapak</span>`}</button></div>
    ${draft.rAv||draft.rBn?`<div style="display:flex;gap:14px;margin-top:8px">${draft.rAv?`<button class="lnk" id="rAvX">Fotoğrafı kaldır</button>`:""}${draft.rBn?`<button class="lnk" id="rBnX">Kapağı kaldır</button>`:""}</div>`:""}</div>`:""}

    <div class="ed-sec" id="secBanner"><div class="ed-h"><b>${REMOTE?"Herkese görünen kapak":"Kapak görseli"}</b>${draft.banner?`<button class="lnk" id="bnx" style="height:28px">Kaldır</button>`:""}</div>
    <div class="picker">
      ${REMOTE?"":`<button class="pk up" id="bnUp" aria-label="Kendi kapak görselini yükle">${IC.camera}<span>Yükle</span>${state.premium?"":`<i class="pk-lock">${IC.lock}</i>`}</button>`}
      ${BANNERS.map(b=>`<button class="pk wide-pk" data-bn="preset:${b.id}" aria-pressed="${draft.banner==="preset:"+b.id}" aria-label="${b.n}"><img src="${presetURI("preset:"+b.id)}" alt=""><span>${b.n}</span></button>`).join("")}
    </div></div>

    <div class="ed-sec" id="secPhoto"><div class="ed-h"><b>${REMOTE?"Herkese görünen avatar":"Profil fotoğrafı"}</b>${draft.photo?`<button class="lnk" id="phx" style="height:28px">Kaldır</button>`:""}</div>
    ${tabs.length>1?`<div class="seg2" role="group" aria-label="Avatar türü" style="margin-bottom:10px">${tabs.map(k=>`<button data-avt="${k}" aria-pressed="${avTab===k}">${k}</button>`).join("")}</div>`:""}
    <button type="button" class="ay-kart" id="avYapAc"><img src="${presetURI(kendiAv(draft.photo)?draft.photo:avTab==="Erkek"?AY_ORNEK.e:AY_ORNEK.k)}" alt=""><span><b>${kendiAv(draft.photo)?"Avatarını değiştir":"Kendin yap"}</b><small>${avTab==="Erkek"?"Saçını, sakalını, kıyafetini ve pozunu kendin seç":"Saçını, kıyafetini, takını ve pozunu kendin seç"}</small></span>${IC.edit||""}</button>
    <div class="picker av-izgara">
      ${REMOTE?"":`<button class="pk up round" id="phUp" aria-label="Kendi fotoğrafını yükle">${IC.camera}<span>Yükle</span>${state.premium?"":`<i class="pk-lock">${IC.lock}</i>`}</button>`}
      ${AVATARS.filter(a=>a.g===avTab).map(a=>`<button class="pk round" data-av="preset:${a.id}" aria-pressed="${draft.photo==="preset:"+a.id}" aria-label="Hazır görsel"><img src="${presetURI("preset:"+a.id)}" alt=""></button>`).join("")}
    </div></div>

    <div class="ed-sec"><div class="ed-h"><b>Takma ad</b><span class="muted" style="font-size:12px">3-16 karakter</span></div>
    <input class="city-search" id="nkIn" value="${esc(draft.n)}" maxlength="16" autocomplete="off" aria-label="Takma ad">
    <p class="hint" id="nkErr" style="color:var(--nar-soft);${nickOk()?"display:none":""}">${nickHata()}</p><p class="hint" id="nkHak" style="margin-top:6px">Takma adını 15 gün içinde en fazla 2 kez değiştirebilirsin.</p></div>

    <div class="ed-sec"><div class="ed-h"><b>Profil cümlen</b><span class="muted" id="bioCnt" style="font-size:12px">${draft.bio.length} / 80</span></div>
    <div class="box"><textarea id="bioIn" rows="2" maxlength="80" placeholder="Seni anlatan tek bir cümle" aria-label="Profil cümlen">${esc(draft.bio)}</textarea></div></div>
    ${REMOTE?sehirBolum(sh):""}

    <div class="ed-sec"><div class="ed-h"><b>Profil rengi</b></div><div class="swatches" style="margin-top:0">${COLORS.map(x=>`<button class="sw" style="background:${x}" data-sc="${x}" aria-pressed="${draft.c===x}" aria-label="Renk"></button>`).join("")}</div>
    <p class="hint">Profilindeki vurgular bu renkte görünür: avatar halkası, sayılar, sekmeler ve butonlar. Kapak seçmezsen kapak da bu renkte olur.</p></div>

    <p class="hint">${REMOTE?"Hazır avatar ve kapaklar herkese görünür. Gerçek fotoğrafın sadece perde açılınca görünür.":state.premium?"Kapak ve profil fotoğrafın herkese görünür. Yüzünü göstermek zorunda değilsin.":"Hazır avatar ve kapaklar ücretsiz. Kendi fotoğrafını ve kapağını yüklemek Premium'a özel."}</p>
    <p class="hint" id="dirtyNote" style="color:var(--altin);${dirty()?"":"visibility:hidden"}">Kaydedilmemiş değişiklikler var.</p>
    <div class="ed-foot"><button class="btn line" style="flex:1" id="cn">Vazgeç</button><button class="btn" style="flex:2" id="sv" ${dirty()&&nickOk()?"":"disabled"}>Kaydet</button></div>`,true);
    sheetGuard=()=>{if(dirty()){askLeave();return true}return false};
    const upd=()=>{$("#sv").disabled=!dirty()||!nickOk();$("#dirtyNote").style.visibility=dirty()?"visible":"hidden";$("#nkErr").textContent=nickHata();$("#nkErr").style.display=nickOk()?"none":""};
    if(REMOTE&&KDB.nickHak)KDB.nickHak().then(h=>{const e=$("#nkHak");if(!e)return;const tr=ms=>new Date(ms).toLocaleDateString("tr-TR",{day:"numeric",month:"long"});
      e.textContent=h.kalan>=2?"Takma adını 15 gün içinde en fazla 2 kez değiştirebilirsin.":h.kalan===1?`Takma adını 15 gün içinde 1 kez daha değiştirebilirsin.`:`Takma adını değiştirme hakkın ${tr(h.acilis)} tarihinde açılacak.`;
      if(h.kalan<=0){const i=$("#nkIn");if(i){i.disabled=true;i.title="15 günde en fazla 2 değişiklik"}}}).catch(()=>{});
    const nk=$("#nkIn");nk.oninput=()=>{const v=nickTemiz(nk.value);if(nk.value!==v)nk.value=v;draft.n=v;upd()};
    $("#ex").onclick=tryCloseSheet;$("#cn").onclick=tryCloseSheet;
    const ru=(k)=>{const tmp={};pickPhoto(()=>{if(k==="photo")draft.rAv=tmp.photo;else draft.rBn=tmp.banner;draw()},tmp,k)};
    const ra=$("#rAvUp");if(ra)ra.onclick=()=>ru("photo");const rb=$("#rBnUp");if(rb)rb.onclick=()=>ru("banner");
    const rax=$("#rAvX");if(rax)rax.onclick=()=>{draft.rAv=null;draw()};const rbx=$("#rBnX");if(rbx)rbx.onclick=()=>{draft.rBn=null;draw()};
    if($("#phUp"))$("#phUp").onclick=()=>state.premium?pickPhoto(draw,draft,"photo"):premiumGate("Kendi fotoğrafın Premium'a özel","Hazır avatarlar herkese açık. Kendi fotoğrafını yüklemek ve diğer kullanıcılara göstermek için Premium'a geç.",()=>{draw();pickPhoto(draw,draft,"photo")});
    if($("#bnUp"))$("#bnUp").onclick=()=>state.premium?pickPhoto(draw,draft,"banner"):premiumGate("Kendi kapağın Premium'a özel","Hazır kapaklar herkese açık. Kendi görselini kapak yapmak için Premium'a geç.",()=>{draw();pickPhoto(draw,draft,"banner")});
    const px=$("#phx");if(px)px.onclick=()=>{draft.photo=undefined;draw()};
    const bx=$("#bnx");if(bx)bx.onclick=()=>{draft.banner=undefined;draw()};
    $("#sheet").querySelectorAll("[data-av]").forEach(b=>b.onclick=()=>{draft.photo=b.dataset.av;draw()});
    $("#avYapAc").onclick=()=>avatarYap({g:tabs.length===1?tabs[0]:null,photo:draft.photo},kod=>{draft.photo=kod;draw();const e=$("#secPhoto");if(e)e.scrollIntoView({block:"start"});toast("Avatarın hazır. Kaydetmeyi unutma.")});
    $("#sheet").querySelectorAll("[data-avt]").forEach(b=>b.onclick=()=>{avTab=b.dataset.avt;draw()});
    $("#sheet").querySelectorAll("[data-bn]").forEach(b=>b.onclick=()=>{draft.banner=b.dataset.bn;draw()});
    if(REMOTE)sehirBagla(sh,upd);
    const t=$("#bioIn");t.oninput=()=>{draft.bio=t.value;$("#bioCnt").textContent=`${t.value.length} / 80`;upd()};
    $("#sheet").querySelectorAll("[data-sc]").forEach(b=>b.onclick=()=>{draft.c=b.dataset.sc;draw()});
    $("#sv").onclick=commit;};
  draw();
  if(focus==="banner")setTimeout(()=>{const e=$("#secBanner");e&&e.scrollIntoView({block:"start",behavior:"smooth"})},60);
  if(focus==="photo")setTimeout(()=>{const e=$("#secPhoto");e&&e.scrollIntoView({block:"start",behavior:"smooth"})},60);
  if(focus==="sehir")setTimeout(()=>{const e=$("#secSehir");e&&e.scrollIntoView({block:"center",behavior:"smooth"})},60);
  if(focus==="perde")setTimeout(()=>{const e=$("#secPerde");e&&e.scrollIntoView({block:"start",behavior:"smooth"})},60);
}
