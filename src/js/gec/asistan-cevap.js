/* ============ ASİSTANIN CEVAPLADIKLARI (28 Aralık 2026) ============
   İstek (site sahibi): "biz yokken asistanın kendi cevapladığı soruları göremiyoruz, kimin sorduğunu da göremiyoruz, o ekranı yapalım."
   - Destek asistanına yazılan her soru ve verilen cevap (destekLog, 30 gün) kişi kişi, konuşma konuşma listelenir. Yeni konuşma en üstte.
   - Ada dokununca üyenin profili, "Üyeye yaz" ile yazışması açılır. "Doğru cevabı yaz" asistanın bilgisine ekler (destekSSS).
   - "Yeni" işareti cihaza göre: bu ekranı son açışından sonra gelenler. Süzgeçler: bilemedi, ekibe yönlendirdi, övgü ve öneri.
   İki panel aynı ekranı kullanır (ADM.cdEkran==="cevap"). */
const AC_SAYFA=100,AC_ARA=60*60e3;
const AC_TUR=[["hepsi","Hepsi"],["bilemedi","Bilemedi"],["ekip","Ekibe yönlendirdi"],["ovgu","Övgü ve öneri"]];
// sunucu 28 Aralık'tan beri övgüyü ve öneriyi kendisi işaretler (durum); eski kayıtlarda yazıdan anlaşılır
const AC_OVGU=/be[ğg]endim|bay[ıi]ld[ıi]m|eme[ğg]inize|elinize sa[ğg]l[ıi]k|harika|s[üu]per olmu[şs]|[çc]ok g[üu]zel/i,AC_ONERI=/[öo]nerim|ke[şs]ke|[öo]zelli[ğg]i (gelsin|eklensin)|olsa (daha )?g[üu]zel/i;
function acTur(x){
  if(x.durum==="ovgu"||x.durum==="oneri")return x.durum;
  if(["ai-bilmiyor","bilmiyor"].includes(x.tur))return AC_ONERI.test(x.s||"")?"oneri":"bilemedi";
  if(["ai-ekibe","direkt"].includes(x.tur))return "ekip";
  if(!x.durum||x.durum==="sohbet"){if(AC_ONERI.test(x.s||""))return "oneri";if(AC_OVGU.test(x.s||""))return "ovgu"}
  return "cevap"}
const AC_ETIKET={bilemedi:["Bilemedi","kirmizi"],ekip:["Ekibe yönlendirdi","sari"],ovgu:["Övgü","yesil"],oneri:["Öneri","yesil"]};
const acSuz=(x,f)=>{const t=acTur(x);return f==="hepsi"||t===f||(f==="ovgu"&&t==="oneri")};
const acSaat=ts=>ts?new Date(ts).toLocaleTimeString("tr-TR",{timeZone:TRZ,hour:"2-digit",minute:"2-digit"}):"";
function acGun(ts){if(!ts)return "";const g=t=>new Date(t).toLocaleDateString("tr-TR",{timeZone:TRZ,day:"numeric",month:"long"}),s=g(ts);return s===g(Date.now())?"Bugün":s===g(Date.now()-864e5)?"Dün":s}
const acCiz=()=>{if($("#adm.open")&&ADM.tab==="destek"&&ADM.cdEkran==="cevap"&&!ADM.dm)openAdminRemote()};
function acAc(don){ADM.acDon=don==="egit"?don:null;ADM.cdEkran="cevap";ADM.acL=null;ADM.acHata=false;ADM.acBitti=false;ADM.acForm=null;ADM.acTas=null;ADM.acIlk=undefined}
function acYukle(devam){
  if(ADM.acYuk||!KDB.destekLog)return;ADM.acYuk=true;ADM.acHata=false;
  const son=devam&&ADM.acL&&ADM.acL.length?ADM.acL[ADM.acL.length-1].ts:0;
  KDB.destekLog(AC_SAYFA,son).then(l=>{l=l||[];const var_=new Set((devam?ADM.acL||[]:[]).map(x=>x.id));
    ADM.acL=(devam?ADM.acL||[]:[]).concat(l.filter(x=>!var_.has(x.id)));ADM.acBitti=l.length<AC_SAYFA;
    if(!devam&&ADM.acIlk===undefined)try{ADM.acIlk=+localStorage.getItem("kulis_ac_son")||0;if(l[0])localStorage.setItem("kulis_ac_son",String(l[0].ts))}catch(e){}})
    .catch(()=>{ADM.acHata=true}).then(()=>{ADM.acYuk=false;acCiz()})}
// aynı kişinin bir saat içindeki soruları tek konuşma; en yeni konuşma üstte, içi eskiden yeniye
function acKonusma(l){const acik={},s=[];
  for(const x of l){const k=acik[x.uid];if(k&&k.ilk-x.ts<AC_ARA){k.m.unshift(x);k.ilk=x.ts}else s.push(acik[x.uid]={uid:x.uid,m:[x],ilk:x.ts,son:x.ts})}
  return s}
function asistCevapHTML(){
  if(!ADM.acL&&!ADM.acYuk&&!ADM.acHata)acYukle(false);setTimeout(acBagla,0);
  const bas=`<div class="cd-bas"><button class="cd-geri" id="acGeri" aria-label="Geri">‹</button><h3>Asistanın cevapladıkları</h3></div>`;
  if(!ADM.acL)return bas+(ADM.acHata?`<p class="cd-bos">Kayıtlar yüklenemedi. <button type="button" class="dice" id="acTekrar">Tekrar dene</button></p>`:`<p class="cd-bos">Yükleniyor…</p>`);
  const l=ADM.acL,f=ADM.acF||"hepsi",yeni=x=>ADM.acIlk&&x.ts>ADM.acIlk,ny=l.filter(yeni).length,ks=acKonusma(l).filter(k=>k.m.some(x=>acSuz(x,f))),
    say=k=>l.filter(x=>acSuz(x,k)).length,kisi=new Set(l.map(x=>x.uid)).size;
  const satir=x=>{const t=acTur(x),e=AC_ETIKET[t],form=ADM.acForm===x.id;
    return `<div class="ac-s${f!=="hepsi"&&!acSuz(x,f)?" soluk":""}"><p class="ac-u">${esc(x.s||"")}</p>
      <p class="ac-c">${x.c?esc(x.c).replace(/\n/g,"<br>"):"<i>Bu cevabın metni kaydedilmemiş.</i>"}</p>
      <div class="ac-alt"><small>${acSaat(x.ts)}${yeni(x)?" · <b>yeni</b>":""}</small>${e?`<em class="cd-sure ${e[1]}">${e[0]}</em>`:""}${["ovgu"].includes(t)||form?"":`<button type="button" class="ac-ogret" data-acogret="${esc(x.id)}">Doğru cevabı yaz</button>`}</div>
      ${form?acFormHTML(x):""}</div>`};
  const kart=k=>{const u=(R.usersRaw||[]).find(y=>y.id===k.uid),q=uyeKutu(u?{...u}:{}),ad=admName(k.uid);
    return `<section class="ac-kart"><div class="ac-ust"><button type="button" class="ac-kim" data-ackim="${esc(k.uid)}"><span class="ac-av ${q.k}">${q.h}</span><span><b>${esc(ad)}</b><small>${acGun(k.son)} ${acSaat(k.ilk)} · ${k.m.length} soru</small></span></button><button type="button" class="ac-yaz" data-acyaz="${esc(k.uid)}">Üyeye yaz</button></div>${k.m.map(satir).join("")}</section>`};
  return `${bas}<p class="cd-acik">Üyelerin destek asistanına yazdıkları ve aldıkları cevaplar. Yanlış bir cevap görürsen doğrusunu yaz, asistan bir dahakine onu söyler. Kayıtlar 30 gün durur.</p>
    <div class="ac-oz"><b>${l.length}${ADM.acBitti?"":"+"}</b> soru, <b>${kisi}</b> kişi${ny?` · son baktığından beri <b>${ny} yeni</b>`:""}</div>
    <div class="ac-suz" role="tablist">${AC_TUR.map(([k,n])=>`<button type="button" role="tab" aria-selected="${f===k}" data-acf="${k}">${n} (${say(k)})</button>`).join("")}</div>
    ${ks.length?ks.map(kart).join(""):`<p class="cd-bos">${f==="hepsi"?"Son 30 günde asistana yazan olmamış.":"Bu süzgeçte kayıt yok."}</p>`}
    ${ADM.acHata?`<p class="cd-bos">Devamı yüklenemedi.</p>`:""}${ADM.acBitti?"":`<button type="button" class="adm-geri" id="acDaha"${ADM.acYuk?" disabled":""}>${ADM.acYuk?"Yükleniyor…":"Daha eskileri göster"}</button>`}`}
function acFormHTML(x){const t=ADM.acTas||{s:(x.s||"").slice(0,120),c:"",g:""};
  return `<div class="cd-bil acik ac-form"><label>Soru (üyenin göreceği hâli)<input class="city-search" id="acS" maxlength="120" value="${esc(t.s)}"></label>
    <label>Doğru cevap<textarea class="city-search" id="acC" rows="4" maxlength="1500" placeholder="Adımları 1. 2. 3. diye ayrı satırlara yaz">${esc(t.c)}</textarea></label>
    <label>"Beni oraya götür" ekranı (isteğe bağlı)<select class="city-search" id="acG">${CD_GIT.map(([k,n])=>`<option value="${k}"${t.g===k?" selected":""}>${n}</option>`).join("")}</select></label>
    <div class="cd-bil-b"><button type="button" class="btn" id="acKaydet">Kaydet, asistan öğrensin</button><button type="button" class="btn line" id="acVaz">Vazgeç</button></div></div>`}
function acBagla(){const el=$("#adm");if(!el||!$("#acGeri"))return;
  $("#acGeri").onclick=()=>{ADM.cdEkran=ADM.acDon||null;openAdminRemote();el.scrollTop=0};
  const tk=$("#acTekrar");if(tk)tk.onclick=()=>acYukle(false);
  const dh=$("#acDaha");if(dh)dh.onclick=()=>{dh.disabled=true;dh.textContent="Yükleniyor…";acYukle(true)};
  el.querySelectorAll("[data-acf]").forEach(b=>b.onclick=()=>{ADM.acF=b.dataset.acf;openAdminRemote()});
  el.querySelectorAll("[data-ackim]").forEach(b=>b.onclick=()=>{const id=b.dataset.ackim;if(!U[id]&&!(R.usersRaw||[]).some(u=>u.id===id)){toast("Bu üyenin hesabı artık yok");return}uyeProfilAc(id)});
  el.querySelectorAll("[data-acyaz]").forEach(b=>b.onclick=()=>{if(ADM.dmAc)ADM.dmAc(b.dataset.acyaz)});
  el.querySelectorAll("[data-acogret]").forEach(b=>b.onclick=()=>{ADM.acForm=b.dataset.acogret;ADM.acTas=null;ADM.acOdak=["acC",0];openAdminRemote()});
  const s=$("#acS"),c=$("#acC"),g=$("#acG");if(!s||!c||!g)return;
  // panel arkada yeniden çizilse de yazılan kaybolmasın, imleç yerinde kalsın
  const sakla=e=>{ADM.acTas={s:s.value,c:c.value,g:g.value};if(e&&e.target&&e.target.selectionStart!=null)ADM.acOdak=[e.target.id,e.target.selectionStart]};
  [s,c].forEach(x=>{x.oninput=sakla;x.onfocus=x.onkeyup=x.onclick=e=>{ADM.acOdak=[x.id,x.selectionStart]};x.onblur=()=>setTimeout(()=>{if(x.isConnected)ADM.acOdak=null},0)});g.onchange=()=>sakla();
  if(ADM.acOdak){const x=$("#"+ADM.acOdak[0]);if(x&&document.activeElement!==x){const y=ADM.acOdak[1];x.focus({preventScroll:true});try{x.setSelectionRange(y,y)}catch(e){}}}
  const kapa=()=>{ADM.acForm=null;ADM.acTas=null;ADM.acOdak=null;openAdminRemote()};$("#acVaz").onclick=kapa;
  $("#acKaydet").onclick=()=>{const b=$("#acKaydet"),so=s.value.trim(),cv=c.value.trim();if(so.length<3||cv.length<3){toast("Soruyu ve cevabı yaz");return}b.disabled=true;
    KDB.destekSSSEkle({s:so.slice(0,120),c:cv.slice(0,1500),git:g.value,vitrin:false}).then(()=>{kapa();toast("Kaydedildi. Asistan birkaç dakika içinde bunu söylemeye başlar.")}).catch(e=>{b.disabled=false;toast("Kaydedilemedi: "+(e.code||e.message))})}}
