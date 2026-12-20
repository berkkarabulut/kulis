/* ============ MESAJ DURUMU VE GİDEMEYEN MESAJ (20 Aralık 2026) ============
   Şikâyet: "mesajlar bazen taslakta kalıyor, sohbeti açınca mesajlar eksik görünüyor".
   Sebep: sunucu iki mesaj arasında 1 sn istiyor; hızlı yazınca ya da bağlantı kopukken biriken mesajlar art arda gidince
   ilki dışındakiler reddediliyor, ekranda ise gitmiş gibi duruyordu. Mesaj kuyruğu kulis-db.js'te (sırayla gönderir, tekrar dener).
   Burada: sunucuya daha ulaşmamış mesajda saat simgesi; hiç gidemeyen mesajda "Gönderilemedi · Tekrar dene · Sil".
   Ayrıca iPhone klavyesi gönderdikten hemen sonra son kelimeyi kutuya geri yazabiliyor (öneri/otomatik düzeltme):
   gönderilen yazının parçası 1,5 sn içinde kutuya kendiliğinden dönerse silinir, taslak olarak da kaydedilmez. */
const MK_SAAT=`<svg viewBox="0 0 24 24" width="11" height="11" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>`;
{const mhK8=msgHTML;msgHTML=function(m,lk){
  let h=mhK8(m,lk);
  try{
    if(!m||!m.me||lk||(!m.bekl&&!m.hata))return h;
    if(m.hata){
      h=h.replace(/<div class="m me/,'<div class="m me m-hatali');
      const k=esc(m.yerel||"");
      return h+`<div class="m-hata-sat" role="status"><span>Gönderilemedi</span>${k?` · <button type="button" data-mtekrar="${k}">Tekrar dene</button> · <button type="button" data-msil="${k}">Sil</button>`:""}</div>`;
    }
    const ic=`<span class="m-bk" title="Gönderiliyor" aria-label="Gönderiliyor">${MK_SAAT}</span>`;
    if(/<span class="m-st[^"]*">/.test(h))return h.replace(/(<span class="m-st[^"]*">[^<]*)/,"$1"+ic);// WhatsApp gibi: saatin sağında, tikin yerinde
    const i=typeof disKapanis==="function"?disKapanis(h.slice(h.indexOf('<div class="m me'))):-1;
    if(i<0)return h;const bas=h.indexOf('<div class="m me');
    return h.slice(0,bas+i)+`<span class="m-st">${ic}</span>`+h.slice(bas+i);
  }catch(e){return h}
}}
document.addEventListener("click",e=>{
  const t=e.target.closest&&e.target.closest("[data-mtekrar],[data-msil]");if(!t||!window.KDB)return;
  e.preventDefault();e.stopPropagation();
  if(t.dataset.msil){KDB.bekleyenSil(t.dataset.msil);return}
  KDB.mesajTekrar(t.dataset.mtekrar).catch(er=>toast(writeErr(er,"mesaj")));
},true);
// iPhone klavyesinin gönderilen yazıyı kutuya geri yazmasını engelle
{let sonYazi="",sonAn=0;
  document.addEventListener("click",e=>{if(!e.target.closest||!e.target.closest("#mGo"))return;const t=$("#mIn");sonYazi=t?t.value.trim():"";sonAn=Date.now()},true);
  document.addEventListener("input",e=>{const t=e.target;if(!t||t.id!=="mIn"||!sonYazi)return;
    if(Date.now()-sonAn>1500){sonYazi="";return}
    if(typeof DUZ!=="undefined"&&DUZ)return;// mesaj düzenlenirken eski metin kutuya bilerek konur
    const v=t.value.trim(),tip=e.inputType||"";
    const klavye=e.isComposing||/Composition|Replacement|insertFromPredictiveText/.test(tip);
    if(v.length>=2&&klavye&&sonYazi.includes(v)){e.stopImmediatePropagation();t.value="";try{grow(t)}catch(x){}const g=$("#mGo");if(g)g.disabled=true;
      try{const c=openIdx>=0?state.chats[openIdx]:null;if(c&&typeof taslakYaz==="function")taslakYaz(c,"")}catch(x){}}
  },true);
}
