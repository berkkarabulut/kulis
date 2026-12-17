/* ============ NİYETİM ve BANA KİM YAZABİLSİN (13 Aralık 2026) ============
   Niyetim: kişi Kulis'e kimin için geldiğini seçer (en fazla 2). Profilinde küçük etiket olarak görünür.
   Yaş aralığı: Ayarlar > Kimler bana yazabilir altında. MESAJ İSTEKLERİNİ ve (17 Aralık 2026'dan beri) EŞLEŞ'i etkiler
   (bkz. d1-esles-yas.js); akışta herkes herkesi görür. Sunucu kuralı aralık dışından gelen isteği reddeder. Yaş kimseye gösterilmez. */
const NIYET=[["sirdas","Sırdaş","İçimi dökebileceğim, yargılamayan biri","Sırdaş arıyor"],
  ["gonul","Gönül işleri","Kalbim de bir yerlere ait olmak istiyor","Gönül işleri"],
  ["muhabbet","Muhabbet","Gece yarısı uzayan, keyifli sohbetler","Muhabbet"],
  ["pusula","Pusula","Fikrine danışabileceğim, tecrübeli biri","Pusula arıyor"],
  ["kulak","Kulak","Ben de başkalarını dinlemek istiyorum","Kulak veriyor"]];
const NIYET_AD=Object.fromEntries(NIYET.map(x=>[x[0],x]));
const niyetTemiz=l=>Array.isArray(l)?[...new Set(l.filter(k=>typeof k==="string"&&NIYET_AD[k]))].slice(0,2):[];
const NIYET_IC='<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M15.5 8.5l-2 5-5 2 2-5z"/></svg>';
{const puN=putUser;putUser=function(uid,d){const r=puN.apply(this,arguments);try{if(uid&&U[uid]&&d&&typeof d==="object"&&"niyet" in d)U[uid].niyet=niyetTemiz(d.niyet)}catch(e){}return r}}
{const reN=remoteEnterApp;remoteEnterApp=function(pub,priv){const r=reN.apply(this,arguments);try{if(state.me)state.me.niyet=niyetTemiz(pub&&pub.niyet)}catch(e){}return r}}
function niyetHTML(l,benim){
  const n=niyetTemiz(l);
  if(!n.length)return benim?`<button class="niyet-ekle" id="niyetDz">${NIYET_IC}Kulis'e kimin için geldin? Niyetini seç</button>`:"";
  return `<div class="niyet-l">${n.map(k=>`<span class="niyet-c">${esc(NIYET_AD[k][3])}</span>`).join("")}${benim?`<button class="niyet-dz" id="niyetDz" aria-label="Niyetini değiştir">Değiştir</button>`:""}</div>`;
}
{const vbN=vBen;vBen=function(){const r=vbN.apply(this,arguments);try{
  if(!REMOTE||!state.me)return r;const bd=view.querySelector(".pro2 .badges,.pro-wrap .badges");if(!bd||view.querySelector(".niyet-l,#niyetDz"))return r;
  bd.insertAdjacentHTML("afterend",niyetHTML(state.me.niyet,true));const b=$("#niyetDz");if(b)b.onclick=niyetDuzenle;
}catch(e){}return r}}
{const spN=showProfile;showProfile=function(k){const r=spN.apply(this,arguments);try{
  if(!REMOTE||!k||k==="me"||!U[k])return r;const bd=$("#sheet .badges");if(!bd||$("#sheet .niyet-l"))return r;
  const h=niyetHTML(U[k].niyet,false);if(h)bd.insertAdjacentHTML("afterend",h);
}catch(e){}return r}}
function niyetDuzenle(){
  if(!REMOTE||!state.me)return;let sec=niyetTemiz(state.me.niyet);
  openSheet(`<div class="sheet-head"><h2>Niyetim</h2><button class="x" id="nyX" aria-label="Kapat">${IC.close}</button></div>
    <p class="niyet-bas">Kulis'e kimin için geldin?</p>
    <p class="muted" style="font-size:14px;margin:0 0 14px">En fazla iki tane seç. Profilinde küçük bir not olarak görünür, istediğin zaman değiştirirsin.</p>
    <div class="niyet-sec" id="nySec">${NIYET.map(([k,a,d])=>`<button type="button" data-ny="${k}" aria-pressed="${sec.includes(k)}"><span><b>${esc(a)}</b><small>${esc(d)}</small></span><i aria-hidden="true"></i></button>`).join("")}</div>
    <button class="btn wide" id="nyKaydet" style="margin-top:16px">Kaydet</button>`);
  $("#nyX").onclick=closeSheet;
  $("#nySec").querySelectorAll("[data-ny]").forEach(b=>b.onclick=()=>{const k=b.dataset.ny;
    if(sec.includes(k))sec=sec.filter(x=>x!==k);else{if(sec.length>=2){toast("En fazla iki tane seçebilirsin");return}sec.push(k)}
    $("#nySec").querySelectorAll("[data-ny]").forEach(x=>x.setAttribute("aria-pressed",sec.includes(x.dataset.ny)))});
  $("#nyKaydet").onclick=()=>{const b=$("#nyKaydet");b.disabled=true;
    KDB.updateProfile({niyet:sec}).then(()=>{state.me.niyet=sec;closeSheet();toast("Niyetin kaydedildi");try{track("niyet_kaydet",{n:sec.length})}catch(e){}render()})
      .catch(e=>{b.disabled=false;toast("Kaydedilemedi: "+(e.code||e.message))})};
}

// ---- Yaş aralığı: Ayarlar ----
const YAS_ALT=18,YAS_UST=60;
function yasAraYazi(a,b){return a<=YAS_ALT&&b>=YAS_UST?"Herkes":`${a} – ${b>=YAS_UST?"60+":b}`}
function yasAraKur(){
  const sg=$("#sheet [data-dm-set]");if(!sg||$("#yasAra"))return;
  const kap=sg.closest(".seg3");if(!kap)return;
  const st=R.settings||{};let a=Math.max(YAS_ALT,Math.min(YAS_UST,+st.yasMin||YAS_ALT)),b=Math.max(a,Math.min(YAS_UST,+st.yasMax||YAS_UST));
  const el=document.createElement("div");el.id="yasAra";el.className="yas-ara";
  el.innerHTML=`<div class="yas-ust"><b>Yaş aralığı</b><span id="yasDeger">${yasAraYazi(a,b)}</span></div>
    <p class="hint" style="margin:2px 0 12px">Eşleş'te sadece bu yaşlardakilerin itirafları karşına çıkar, sana yeni mesaj isteğini de sadece onlar gönderebilir. Akışta herkesi görmeye devam edersin. Yaşın kimseye gösterilmez.</p>
    <div class="yas-iz"><div class="yas-dolu" id="yasDolu"></div>
      <input type="range" id="yasMin" min="${YAS_ALT}" max="${YAS_UST}" step="1" value="${a}" aria-label="En düşük yaş">
      <input type="range" id="yasMax" min="${YAS_ALT}" max="${YAS_UST}" step="1" value="${b}" aria-label="En yüksek yaş"></div>
    <div class="yas-etiket" aria-hidden="true"><span>18</span><span>30</span><span>45</span><span>60+</span></div>
    <button type="button" class="dice" id="yasHerkes" style="margin-top:10px">Herkes (18 – 60+)</button>`;
  kap.after(el);
  const mn=$("#yasMin"),mx=$("#yasMax"),dolu=$("#yasDolu"),yaz=$("#yasDeger");let zam=0;
  const ciz=()=>{a=+mn.value;b=+mx.value;if(a>b){if(document.activeElement===mn){b=a;mx.value=b}else{a=b;mn.value=a}}
    const p=v=>(v-YAS_ALT)/(YAS_UST-YAS_ALT)*100;dolu.style.left=p(a)+"%";dolu.style.right=(100-p(b))+"%";yaz.textContent=yasAraYazi(a,b);
    mn.setAttribute("aria-valuetext",a+" yaş");mx.setAttribute("aria-valuetext",b>=YAS_UST?"60 ve üstü":b+" yaş")};
  const kaydet=()=>{clearTimeout(zam);zam=setTimeout(()=>{const d={yasMin:a,yasMax:b};R.settings=Object.assign({},R.settings||{},d);
    KDB.saveSettings(d).then(()=>toast("Yaş aralığın kaydedildi: "+yasAraYazi(a,b))).catch(e=>toast("Kaydedilemedi: "+(e.code||e.message)))},500)};
  [mn,mx].forEach(i=>{i.oninput=ciz;i.onchange=kaydet});
  $("#yasHerkes").onclick=()=>{mn.value=YAS_ALT;mx.value=YAS_UST;ciz();kaydet()};
  ciz();
}
{const ssY=showSettings;showSettings=function(){const r=ssY.apply(this,arguments);try{yasAraKur()}catch(e){}return r}}
// karşı tarafın aralığı dışındaysan isteği baştan söyle
function benimYas(){const b=state.me&&state.me.b;if(!b||!b.y)return null;try{return ageOf(+b.y,+b.m,+b.d)}catch(e){return null}}
function yasDisi(st){if(!st)return false;const a=+st.yasMin||YAS_ALT,b=+st.yasMax||YAS_UST;if(a<=YAS_ALT&&b>=YAS_UST)return false;const y=benimYas();if(y==null)return true;return y<a||(b<YAS_UST&&y>b)}
