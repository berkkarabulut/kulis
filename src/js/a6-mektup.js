/* ============ GELECEĞE MEKTUP (13 Aralık 2026) ============
   İtiraf et penceresinde "Herkese / Gelecekteki bana" seçimi. Mektup mühürlenir; metni açılış gününe kadar
   kimse (sahibi de) okuyamaz, sunucu kuralı engeller. Açılış günü sunucu bildirim gönderir, mühür açılır.
   İsteğe bağlı: şarkı, mühür rengi ve simgesi, açılınca "dileğin gerçekleşti mi?" sorusu. Fotoğraf eki sonra. */
const MK_RENK=[["nar","#FF8A65","K"],["bordo","#B23A48","☾"],["altin","#C9A227","✦"],["mavi","#5B7BD5","♡"],["yesil","#2E8B6E","∞"]];
const MK_SIMGE={nar:"K",bordo:"ay",altin:"yildiz",mavi:"kalp",yesil:"sonsuz"};
const MK_SURE=[["1 ay",30],["3 ay",91],["6 ay",182],["1 yıl",365]];
const MK_ZARF=r=>{const c=(MK_RENK.find(x=>x[0]===r)||MK_RENK[0]);return `<svg viewBox="0 0 48 36" width="44" height="33" aria-hidden="true"><rect x="1" y="1" width="46" height="34" rx="4" fill="var(--yuzey2)" stroke="var(--cizgi)"/><path d="M2 3l22 17L46 3" fill="none" stroke="rgba(var(--kagit-rgb),.25)"/><circle cx="24" cy="20" r="6.5" fill="${c[1]}"/></svg>`};
R.mektup=null;
function mkTarih(ms){const d=new Date(ms);return `${d.getDate()} ${AYLAR[d.getMonth()]} ${d.getFullYear()}`}
function mkKalan(ms){const g=Math.ceil((ms-Date.now())/864e5);return g<=0?"bugün açılıyor":g===1?"yarın açılır":`${g} gün sonra açılır`}
function mkYukle(){if(!REMOTE||!KDB.mektuplar)return Promise.resolve([]);return KDB.mektuplar().then(l=>{R.mektup=l.sort((a,b)=>a.ac-b.ac);return R.mektup}).catch(()=>{if(R.mektup===null)R.mektup=[];return R.mektup})}
// İtiraf et penceresinin üstüne seçim
function mkSecimHTML(m){return `<div class="mk-mod" role="tablist" aria-label="Kime yazıyorsun"><button role="tab" type="button" data-mkm="herkes" aria-selected="${m==="herkes"}">Herkese</button><button role="tab" type="button" data-mkm="ben" aria-selected="${m==="ben"}">Gelecekteki bana</button></div>`}
{const scM=showConfess;showConfess=function(opt){const r=scM.apply(this,arguments);try{
  if(!REMOTE||(opt&&opt.q))return r;const sh=$("#sheet");if(!sh||!$("#scrim").classList.contains("open")||sh.querySelector(".mk-mod")||!sh.querySelector("textarea"))return r;
  {const gr=sh.querySelector(".grab");if(gr)gr.insertAdjacentHTML("afterend",mkSecimHTML("herkes"));else sh.insertAdjacentHTML("afterbegin",mkSecimHTML("herkes"))}sh.querySelector('[data-mkm="ben"]').onclick=()=>showMektup();
}catch(e){}return r}}
function showMektup(cevap){
  if(!REMOTE)return;let renk="nar",gun=365,ozel=null,sor=true;
  openSheet(`${mkSecimHTML("ben")}
    <h2 class="mk-bas">${cevap?"Cevap mektubu":"Kendine bir itiraf bırak"}</h2>
    <p class="muted" style="font-size:13.5px;margin:0 0 12px">Kimse görmez, sen de açılış gününe kadar okuyamazsın. O gün mühür açılır, mektup sana bildirim olarak gelir.</p>
    ${cevap?`<div class="mk-alinti"><small>${mkTarih(cevap.ts||Date.now())} tarihli mektubuna</small><p>“${esc(cevap.t)}”</p></div>`:""}
    <label class="visually-hidden" for="mkT">Mektubun</label>
    <textarea id="mkT" class="mk-metin" rows="6" maxlength="1000" placeholder="Bir yıl sonra bu satırları okurken umarım…"></textarea>
    <div class="mk-ek"><label for="mkS">${typeof NOTA!=="undefined"?NOTA:""}Şarkı ekle</label><input id="mkS" class="city-search" maxlength="60" placeholder="Sanatçı - Şarkı" autocomplete="off"></div>
    <div class="mk-k">Ne zaman açılsın?</div>
    <div class="mk-cipler" id="mkSure">${MK_SURE.map(([a,g])=>`<button type="button" data-mkg="${g}" aria-pressed="${g===365}">${a}</button>`).join("")}<button type="button" data-mkg="ozel" aria-pressed="false">Tarih seç</button></div>
    <input type="date" id="mkTarih" class="city-search" hidden style="margin-top:8px">
    <div class="mk-kutu"><div class="mk-k" style="margin:0 0 10px">Mührünü seç</div>
      <div class="mk-muhur" id="mkMuhur">${MK_RENK.map(([k,c,s])=>`<button type="button" data-mkr="${k}" aria-pressed="${k==="nar"}" aria-label="Mühür" style="background:${c}">${s}</button>`).join("")}</div>
      <label class="mk-sor"><span>Açılınca bana sorsun<small>“Bu dileğin gerçekleşti mi?” Evet / Henüz değil</small></span><input type="checkbox" id="mkSor" checked></label></div>
    <div id="mkUyari"></div>
    <button class="btn wide" id="mkGo" type="button" disabled style="margin-top:14px">Mühürle</button>
    <div id="mkListe"></div>`);
  $("#sheet").querySelector('[data-mkm="herkes"]').onclick=()=>{closeSheet();setTimeout(()=>showConfess(),200)};
  const t=$("#mkT"),g=$("#mkGo"),ti=$("#mkTarih");
  const minT=new Date(Date.now()+2*864e5),maxT=new Date(Date.now()+790*864e5),iso=d=>d.toISOString().slice(0,10);ti.min=iso(minT);ti.max=iso(maxT);
  t.oninput=()=>{grow&&grow(t);g.disabled=t.value.trim().length<3};
  $("#mkSure").querySelectorAll("[data-mkg]").forEach(b=>b.onclick=()=>{$("#mkSure").querySelectorAll("[data-mkg]").forEach(x=>x.setAttribute("aria-pressed",x===b));
    if(b.dataset.mkg==="ozel"){ti.hidden=false;ti.focus();gun=null}else{ti.hidden=true;gun=+b.dataset.mkg;ozel=null}});
  ti.onchange=()=>{ozel=ti.value?Date.parse(ti.value+"T09:00:00+03:00"):null};
  $("#mkMuhur").querySelectorAll("[data-mkr]").forEach(b=>b.onclick=()=>{renk=b.dataset.mkr;$("#mkMuhur").querySelectorAll("[data-mkr]").forEach(x=>x.setAttribute("aria-pressed",x===b))});
  g.onclick=async()=>{const v=t.value.trim(),s=($("#mkS").value||"").trim().slice(0,60),w=$("#mkUyari");
    const mc=modCheck(v,"itiraf")||(s&&modCheck(s,"profil"));if(mc){w.innerHTML=`<p class="warn">${mc}</p>`;return}
    const ac=gun?Date.now()+gun*864e5:ozel;if(!ac||ac<Date.now()+864e5*1.5){w.innerHTML=`<p class="warn">Açılış günü en az 2 gün sonrası olmalı.</p>`;return}
    g.disabled=true;g.textContent="Mühürleniyor…";
    try{await KDB.mektupYaz(v,s,ac,renk,MK_SIMGE[renk],$("#mkSor").checked);try{track("mektup_yaz",{gun:gun||"ozel"})}catch(e){}
      if(cevap&&cevap.id)KDB.mektupIsaret(cevap.id,{okundu:true}).catch(()=>{});
      await mkYukle();closeSheet();toast(`Mektubun mühürlendi 💌 ${mkTarih(ac)} günü açılacak.`)}
    catch(e){g.disabled=false;g.textContent="Mühürle";w.innerHTML=`<p class="warn">Mühürlenemedi: ${esc(e.code||e.message||"")}</p>`}};
  mkYukle().then(()=>mkListeCiz());
}
function mkListeCiz(){
  const k=$("#mkListe");if(!k)return;const l=R.mektup||[];if(!l.length){k.innerHTML="";return}
  const kapali=l.filter(m=>m.ac>Date.now()),acik=l.filter(m=>m.ac<=Date.now()).sort((a,b)=>b.ac-a.ac);
  k.innerHTML=`${kapali.length?`<div class="mk-kutu"><div class="mk-k" style="margin:0 0 10px">Mühürlü mektupların</div><div class="mk-zarflar">${kapali.map(m=>`<div class="mk-zarf">${MK_ZARF(m.renk)}<span><b>${mkKalan(m.ac)}</b><small>${mkTarih(m.ac)}</small></span></div>`).join("")}</div></div>`:""}
    ${acik.length?`<div class="mk-kutu"><div class="mk-k" style="margin:0 0 10px">Açılan mektupların</div>${acik.map(m=>`<button type="button" class="mk-acilan" data-mka="${m.id}">${MK_ZARF(m.renk)}<span><b>${mkTarih(m.ts||m.ac)} tarihli mektup</b><small>${m.okundu?"Okundu":"Yeni açıldı, okumak için dokun"}</small></span></button>`).join("")}</div>`:""}`;
  k.querySelectorAll("[data-mka]").forEach(b=>b.onclick=()=>mkOku(b.dataset.mka));
}
async function mkOku(id){
  const m=(R.mektup||[]).find(x=>x.id===id);if(!m)return;let ic=null;try{ic=await KDB.mektupIc(id)}catch(e){}
  if(!ic){toast("Mektup açılamadı");return}
  openSheet(`<div class="mk-acildi"><div class="mk-muhur-kirik" aria-hidden="true">${MK_ZARF(m.renk)}</div>
    <small>${mkTarih(m.ts||m.ac)} tarihinde kendine yazdın</small>
    <p class="mk-okunan">“${esc(ic.t)}”</p>${ic.sarki?`<div class="mk-sarki">${typeof NOTA!=="undefined"?NOTA:""}<span>${esc(ic.sarki)}</span></div>`:""}</div>
    ${m.sor&&!m.cevap?`<div class="mk-kutu"><b style="font-size:14.5px">Bu dileğin gerçekleşti mi?</b><div class="mk-cevap"><button type="button" class="btn sm" data-mkc="evet">Evet</button><button type="button" class="btn line sm" data-mkc="henuz">Henüz değil</button></div></div>`:m.cevap?`<p class="hint" style="text-align:center">${m.cevap==="evet"?"Dileğin gerçekleşmiş 🎉":"Henüz değil, ama yoldasın."}</p>`:""}
    <div class="mk-ikili"><button type="button" class="btn line wide" id="mkCvp">Cevap mektubu yaz</button><button type="button" class="btn line wide" id="mkPay">Anonim paylaş</button></div>`);
  if(!m.okundu){m.okundu=true;KDB.mektupIsaret(id,{okundu:true}).catch(()=>{})}
  $("#sheet").querySelectorAll("[data-mkc]").forEach(b=>b.onclick=()=>{m.cevap=b.dataset.mkc;KDB.mektupIsaret(id,{cevap:m.cevap}).catch(()=>{});mkOku(id)});
  $("#mkCvp").onclick=()=>showMektup({id,t:ic.t,ts:m.ts});
  $("#mkPay").onclick=()=>{const v=String(ic.t).slice(0,500);if(v.length<15){toast("Paylaşmak için mektup biraz kısa");return}
    if(!KDB.anonPost)return;$("#mkPay").disabled=true;KDB.anonPost(v,"kimse").then(()=>{closeSheet();toast("Mektubun akışta anonim olarak paylaşıldı");state.tab="akis";state.sort="yeni";render()}).catch(e=>{$("#mkPay").disabled=false;toast(writeErr(e,"itiraf"))})};
}
// Profilde kısa satır ve bildirimden açılış
{const vbM=vBen;vBen=function(){const r=vbM.apply(this,arguments);try{
  if(!REMOTE||!state.me||view.querySelector("#mkSatir"))return r;const yer=view.querySelector("#shKart")||view.querySelector(".pro-btns");if(!yer)return r;
  const l=R.mektup||[],yeni=l.filter(m=>m.ac<=Date.now()&&!m.okundu).length,kap=l.filter(m=>m.ac>Date.now()).length;
  yer.insertAdjacentHTML("afterend",`<button type="button" class="mk-satir" id="mkSatir">${MK_ZARF("nar")}<span><b>Geleceğe mektuplar</b><small>${yeni?`${yeni} mektubun açıldı`:kap?`${kap} mühürlü mektup`:"Gelecekteki sana bir mektup bırak"}</small></span>${yeni?`<i class="mk-yeni">Yeni</i>`:""}</button>`);
  $("#mkSatir").onclick=()=>showMektup();if(R.mektup===null)mkYukle().then(()=>{if(state.tab==="ben")render()});
}catch(e){}return r}}
{const bgM=bildirimeGit;bildirimeGit=function(n){if(n&&n.type==="mektup"&&REMOTE){try{if(!n.read){n.read=true;KDB.markNotifsRead&&KDB.markNotifsRead([n.id]).catch(()=>{})}closeSheet();const id=n.go&&n.go.mektup;mkYukle().then(()=>{if(id&&(R.mektup||[]).some(m=>m.id===id))mkOku(id);else showMektup()})}catch(e){}return}return bgM.apply(this,arguments)}}
