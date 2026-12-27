/* ============ MESAJ DURUMU VE GİDEMEYEN MESAJ (20 Aralık 2026) ============
   Şikâyet: "mesajlar bazen taslakta kalıyor, sohbeti açınca mesajlar eksik görünüyor".
   Sebep: sunucu iki mesaj arasında 1 sn istiyor; hızlı yazınca ya da bağlantı kopukken biriken mesajlar art arda gidince
   ilki dışındakiler reddediliyor, ekranda ise gitmiş gibi duruyordu. Mesaj kuyruğu kulis-db.js'te (sırayla gönderir, tekrar dener).
   Burada: sunucuya daha ulaşmamış mesajda saat simgesi; hiç gidemeyen mesajda "Gönderilemedi · Tekrar dene · Sil".
   Ayrıca iPhone klavyesi gönderdikten hemen sonra son kelimeyi kutuya geri yazabiliyor (öneri/otomatik düzeltme):
   gönderilen yazının parçası 1,5 sn içinde kutuya kendiliğinden dönerse silinir, taslak olarak da kaydedilmez. */
// Gönderilmekte olan fotoğraf/ses: sunucuya yazılana kadar ekranda kalır, gidemezse "Gönderilemedi · Tekrar dene · Sil"
const MEDYA_GIDEN={};
function medyaGidenEkle(c,tmp){if(!tmp.mk)tmp.mk="f"+Date.now().toString(36)+Math.random().toString(36).slice(2,6);const l=MEDYA_GIDEN[c.id]=MEDYA_GIDEN[c.id]||[];if(!l.includes(tmp))l.push(tmp)}
function medyaGidenCikar(c,tmp){const l=MEDYA_GIDEN[c.id];if(l)MEDYA_GIDEN[c.id]=l.filter(x=>x!==tmp);if(c.msgs)c.msgs=c.msgs.filter(x=>x!==tmp)}
function medyaGidenHata(c,tmp,tekrar){tmp.sending=false;tmp.hata=true;tmp.yerelM=tmp.mk;tmp.tekrar=tekrar;medyaGidenEkle(c,tmp);if(c.msgs&&!c.msgs.includes(tmp))c.msgs.push(tmp);if(state.chats[openIdx]===c)drawChat()}
const MK_SAAT=`<svg viewBox="0 0 24 24" width="11" height="11" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>`;
{const mhK8=msgHTML;msgHTML=function(m,lk){
  let h=mhK8(m,lk);
  try{
    if(!m||!m.me||lk||(!m.bekl&&!m.hata))return h;
    if(m.hata){
      h=h.replace(/<div class="m me/,'<div class="m me m-hatali');
      const k=esc(m.yerel||""),km=esc(m.yerelM||"");
      if(km)return h+`<div class="m-hata-sat" role="status"><span>Gönderilemedi</span> · <button type="button" data-mtekrarm="${km}">Tekrar dene</button> · <button type="button" data-msilm="${km}">Sil</button></div>`;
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
  const tm=e.target.closest&&e.target.closest("[data-mtekrarm],[data-msilm]");
  if(tm){e.preventDefault();e.stopPropagation();const c=openIdx>=0?state.chats[openIdx]:null;if(!c)return;
    const k=tm.dataset.mtekrarm||tm.dataset.msilm,x=(MEDYA_GIDEN[c.id]||[]).find(y=>y.mk===k);if(!x)return;
    if(tm.dataset.msilm){medyaGidenCikar(c,x);try{if(typeof medyaKaliciSil==="function")medyaKaliciSil(x.mk)}catch(y){}drawChat();return}
    x.hata=false;x.sending=true;x.yerelM=null;drawChat();x.tekrar&&x.tekrar();return}
  const t=e.target.closest&&e.target.closest("[data-mtekrar],[data-msil]");if(!t||!window.KDB)return;
  e.preventDefault();e.stopPropagation();
  if(t.dataset.msil){KDB.bekleyenSil(t.dataset.msil);return}
  KDB.mesajTekrar(t.dataset.mtekrar).catch(er=>toast(writeErr(er,"mesaj")));
},true);
/* Gidemeyen mesajın paneldeki kaydı (27 Aralık 2026, Berk). Eskiden hepsi "mesaj reddedildi: permission-denied" diye düşüyordu: sebep belli değildi,
   engellenen birinin yazdığı mesaj da arıza gibi görünüyordu. Karşı taraf engellediyse artık kayıt düşmez. Engel haberini sunucu yazar (engelAynasi),
   telefona birkaç saniye geç gelebilir; o yüzden kayıttan önce 5 sn beklenir. Üyenin ekranında bir şey değişmez, mesajın metni kayda girmez.
   Aynı sebep bir oturumda bir kez yazılır, panel dolmaz. Test: tests/site/mesaj-neden.mjs */
const MESAJ_RED={"invalid-argument":"yazının biçimi sunucuya uymadı","not-found":"sohbet sunucuda bulunamadı","internal":"sunucuda arıza oldu","failed-precondition":"sunucu o an kabul etmedi","resource-exhausted":"sunucunun sınırı doldu"},MESAJ_RED_YAZILDI=new Set();
function mesajRedNeden(c,v,re,kod){
  if(MESAJ_RED[kod])return MESAJ_RED[kod];
  if(R.askida&&R.askida.has(c.u))return "karşı taraf hesabını askıya almış";
  if(!state.chats.some(x=>x.id===c.id))return "sohbet o sırada silinmiş";
  try{if(R.mod&&R.mod.re&&new RegExp(R.mod.re,"s").test(v.toLowerCase()))return "sunucudaki kelime süzgecine takıldı, telefondaki süzgeç geçirmişti"}catch(x){}
  return `belli değil, sunucu kabul etmedi (sohbetteki ${(c.srvN||0)+1}. mesaj, ${v.length} harf${re?", cevap":""})`}
function mesajRed(c,v,re,e){
  const kod=String(e&&e.code||""),engelli=()=>!!(R.engelleyen&&R.engelleyen.has(c.u));
  if(kod!=="permission-denied"&&!MESAJ_RED[kod]||engelli())return;
  const neden=mesajRedNeden(c,v,re,kod),tur=neden.replace(/ \(.*/,"");
  setTimeout(()=>{if(engelli()||MESAJ_RED_YAZILDI.has(tur)||Date.now()-errLast<25e3)return;MESAJ_RED_YAZILDI.add(tur);reportError("Bir üyenin mesajı gitmedi. Sebep: "+neden,"mesaj")},5000)}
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
