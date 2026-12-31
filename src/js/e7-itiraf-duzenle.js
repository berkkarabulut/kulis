/* ============ İTİRAFI DÜZENLE (20 Aralık 2026) ============
   Kendi itirafının "…" menüsünde "İtirafı düzenle". Sadece metin değişir (tepkiler, yorumlar, tarih aynı kalır),
   paylaşırkenki kurallardan geçer (yasaklı kelime, iletişim bilgisi, en az 15 karakter). Düzenlenen itirafın sağ üstünde "düzenlendi" yazar.
   Sunucu kuralı: sadece sahibi (anonim itirafta gerçek sahibi) ve sadece metin + düzenlenme zamanı değişebilir. */
{const mpE=mapPost;mapPost=function(p){const r=mpE.apply(this,arguments);
  try{if(r&&p&&p.ed){r.ed=typeof p.ed==="number"?p.ed:p.ed.toMillis?p.ed.toMillis():Date.now()}}catch(e){}
  return r}}
{const phE=postHTML;postHTML=function(p,opts){let h=phE.apply(this,arguments);
  try{if(p&&p.ed){const i=h.indexOf('<span class="it-cat">');if(i>=0)h=h.slice(0,i)+'<span class="it-ed">düzenlendi</span>'+h.slice(i)}}catch(e){}
  return h}}
function itirafDuzenle(id){
  const p=allPosts().find(x=>x.id===id);if(!p||p.u!=="me"){toast("Bu itiraf düzenlenemez");return}
  const kartli=p.kart!=null,MIN=kartli?0:p.gs?2:p.cat==="soru"?3:15,ilk=kartli&&kartOtoMu(p.kart,p.t)?"":p.t.trim();// kart paylaşımında yazı isteğe bağlı
  openSheet(`<h2>İtirafı düzenle</h2>${p.q?`<p style="font-family:var(--display);font-style:italic;font-size:18px;margin:8px 0 6px">“${esc(p.q)}”</p>`:""}
   <p class="muted" style="font-size:14px;margin:6px 0 12px">Tepkiler ve yorumlar yerinde kalır. İtirafının üstünde "düzenlendi" yazar.</p>
   <div class="box big"><textarea id="edIn" maxlength="500"></textarea></div>
   <div class="row" style="border:0;padding:6px 2px 0"><span class="hint" style="margin:0" id="edCnt"></span></div>
   <div id="edWarn"></div>
   <div style="display:grid;gap:8px;margin-top:12px"><button class="btn wide" id="edGo" disabled>Kaydet</button><button class="btn line wide" id="edNo">Vazgeç</button></div>`);
  const t=$("#edIn"),g=$("#edGo");t.value=ilk;if(p.gs)t.maxLength=490-p.q.length;
  const guncelle=()=>{$("#edCnt").textContent=`${t.value.length} / ${t.maxLength}`;const v=t.value.trim();g.disabled=v.length<MIN||v===ilk;$("#edWarn").innerHTML=""};
  t.oninput=guncelle;guncelle();
  setTimeout(()=>{t.focus();try{t.setSelectionRange(t.value.length,t.value.length)}catch(e){}},250);
  $("#edNo").onclick=closeSheet;
  g.onclick=()=>{const v=t.value.trim()||(kartli?kartMetin(p.kart):""),bad=contactBlock(v);if(bad){$("#edWarn").innerHTML=`<p class="warn">İtiraflarda ${bad} paylaşılamaz.</p>`;return}
    const mc=modCheck(v,"itiraf");if(mc){$("#edWarn").innerHTML=`<p class="warn">${mc}</p>`;return}
    const bitti=()=>{p.t=v;p.ed=Date.now();closeSheet();render();toast("İtirafın düzenlendi");try{track("itiraf_duzenle")}catch(e){}};
    if(!REMOTE){bitti();return}
    g.disabled=true;KDB.editPost(p.id,gsMetin(p,v)).then(bitti).catch(e=>{g.disabled=false;const m=String(e&&e.message||"");
      $("#edWarn").innerHTML=`<p class="warn">${/permission/.test(String(e&&e.code))?"İtirafında izin verilmeyen bir kelime olabilir ya da bu itiraf artık düzenlenemiyor.":"Kaydedilemedi: "+esc(e.code||m)}</p>`})};
}
{const smE=showMore;showMore=function(id){const r=smE.apply(this,arguments);
  try{const p=allPosts().find(x=>x.id===id),d=$("#mD");
    if(p&&p.u==="me"&&d&&!$("#mE")){const b=document.createElement("button");b.id="mE";b.type="button";b.innerHTML=`${IC.edit||IC.spark}İtirafı düzenle`;d.before(b);b.onclick=()=>itirafDuzenle(id)}}catch(e){}
  return r}}
