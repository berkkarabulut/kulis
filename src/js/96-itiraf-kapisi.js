/* ============ İTİRAF KAPISI (12 Aralık 2026) ============
   Hiç itiraf yazmamış ya da yazıp silmiş, yayında itirafı kalmamış üye (normal ya da anonim).
   Silen üyeyi sunucu bilir (itirafDurum/{uid}, 27 Aralık 2026, Berk: "itiraf atıp silen ve mesajlaşanları engelle"); hiç yazmayanı da o söyler (hic, 31 Aralık 2026). Sunucudan haber gelmeden önce itirafVarMi'ye bakılır:
   - itirafları okuyabilir, profillere bakabilir, Keşfet'e girip kartları görebilir;
   - ama beğenemez/tepki veremez, yorum yazamaz ve yorumlara oy veremez, yeni sohbet başlatamaz,
     anonim soru soramaz, Keşfet'te kaydıramaz (sağ/sol, tuşlar, butonlar), beğenenleri geri beğenemez.
   - Mesajlar ekranı da kapalıdır: h14-mesaj-kilidi.js (27 Aralık 2026). Kulis FM sohbetine dokunulmaz.
   - Yönetim ekibi (yönetici/moderatör) ve misafirler (onların kendi duvarı var) bu kapıya takılmaz.
   - Emin olamadığımız sürece (sunucu cevabı gelmedi, hata) kimse engellenmez. */
const ITK={durum:null,uid:null,sor:false,silmis:false,hic:false};
const itkAnahtar=()=>"kulis_itiraf_var_"+(REMOTE?KDB.uid:"yerel");
function itkTest(){try{return localStorage.getItem("kulis_kapi_test")==="1"}catch(e){return false}}
function itirafKapisiKapali(){
  if(!state.me)return false;
  if(REMOTE&&itkSilmis())return true;
  if(state.myPosts&&state.myPosts.length)return false;
  if(REMOTE){
    if(typeof MSF!=="undefined"&&MSF.on)return false;
    if(!KDB.uid||KDB.isTest&&!itkTest())return false;
    if(R.admin===true||R.isMod===true)return false;
    if(ITK.hic&&ITK.hic===KDB.uid)return true; // cihazdaki eski iz ya da silinmiş itirafın saati bunu geçemez
    try{if(localStorage.getItem(itkAnahtar())==="1")return false}catch(e){}
    if(ITK.uid!==KDB.uid){ITK.uid=KDB.uid;ITK.durum=null;ITK.sor=false}
    if(ITK.durum===null){itkSor();return false}
    return ITK.durum===false;
  }
  return itkTest(); // yerel/demo: sadece testte açılır
}
// sunucu "itirafını silmiş, yayında itirafı yok" diyor (yeni itiraf yazınca sunucu kaldırır, ekran kendiliğinden açılır)
function itkSilmis(){return !!ITK.silmis&&ITK.silmis===KDB.uid&&R.admin!==true&&R.isMod!==true&&!(typeof MSF!=="undefined"&&MSF.on)}
// silinmek istenen, yayındaki tek itirafı mı (ekipte kilit yok)
function itkSonMu(p){return REMOTE&&R.admin!==true&&R.isMod!==true&&!(state.myPosts||[]).some(x=>x.id!==p.id)}
function itkSor(){
  if(ITK.sor||!KDB.itirafVarMi)return;ITK.sor=true;
  KDB.itirafVarMi().then(v=>{if(v===null){ITK.sor=false;return}ITK.durum=!!v;
    if(v){try{localStorage.setItem(itkAnahtar(),"1")}catch(e){}}
    else itkYenile();
  }).catch(e=>{ITK.sor=false;console.warn("itirafVarMi",e&&e.code)});
}
function itkAcildi(){ITK.durum=true;ITK.hic=false;try{localStorage.setItem(itkAnahtar(),"1")}catch(e){}itkYenile()}
function itkYenile(){try{if(state.tab==="kesfet"&&sw.mode==="eslesme"&&typeof vEsles==="function")vEsles()}catch(e){}}
function itkPencere(neden){
  track("itiraf_kapisi_"+neden);
  const ne={tepki:"tepki vermek",yorum:"yorum yazmak",oy:"yorumlara oy vermek",mesaj:"mesaj atmak",sohbet:"mesajlaşmak",soru:"soru sormak",kaydir:"kaydırıp eşleşmek",begen:"beğenmek",alkis:"alkış göndermek"}[neden]||"etkileşime geçmek";
  openSheet(`<div class="itk"><div class="cf-ic">${IC.spark}</div><h2>${REMOTE&&itkSilmis()?"Yayında itirafın kalmadı":"Önce bir itiraf yaz"}</h2>
    <p class="muted">Kulis'te ${ne} için yayında senin de bir itirafın olmalı. İnsanlar seni yazdıklarınla tanıyor. İstersen anonim de yazabilirsin, kimse senin olduğunu bilmez.</p>
    <button class="btn gold wide" id="itkYaz">İtirafımı yaz</button><button class="btn line wide" id="itkSonra" style="margin-top:8px">Şimdilik bakıyorum</button></div>`);
  $("#itkYaz").onclick=()=>{closeSheet();setTimeout(()=>showConfess(),60)};
  $("#itkSonra").onclick=()=>closeSheet();
}
// tıklamalar: misafir duvarından sonra, uygulamanın kendi olaylarından önce yakalanır
document.addEventListener("click",e=>{
  const t=e.target;if(!t||!t.closest)return;
  const el=t.closest("[data-alkis],[data-react],[data-rdaha],[data-oy],#cmGo,[data-yan],[data-dm],#soruGo,#swYes,#swNo,#swUndo,#likers,[data-lk],[data-bgy],#mGo1,.itk-ort");
  if(!el||!itirafKapisiKapali())return;
  e.preventDefault();e.stopImmediatePropagation();
  const n=el.closest("[data-alkis]")?"alkis":el.closest("[data-react],[data-rdaha]")?"tepki":el.closest("[data-oy]")?"oy":el.closest("#cmGo,[data-yan]")?"yorum":el.closest("[data-dm],#mGo1")?"mesaj":el.closest("#soruGo")?"soru":el.closest("[data-bgy]")?"begen":"kaydir";
  itkPencere(n);
},true);
// yorum kutusuna yazmaya başlamak da kapıya takılır
document.addEventListener("focusin",e=>{const t=e.target;if(!t||!t.matches||!t.matches("#cmIn,#soruIn"))return;if(!itirafKapisiKapali())return;t.blur();itkPencere(t.id==="cmIn"?"yorum":"soru")},true);
// Keşfet'te kartı sürükleyerek kaydırmayı durdur (kart görünür kalır)
document.addEventListener("pointerdown",e=>{const t=e.target;if(!t||!t.closest||!t.closest("#swTop,.itk-ort"))return;if(!itirafKapisiKapali())return;e.stopPropagation();e.preventDefault()},true);
document.addEventListener("keydown",e=>{if(state.tab!=="kesfet"||(e.key!=="ArrowRight"&&e.key!=="ArrowLeft"))return;if(e.target.matches&&e.target.matches("input,textarea"))return;if(!itirafKapisiKapali())return;if($("#scrim").classList.contains("open"))return;e.preventDefault();e.stopImmediatePropagation();itkPencere("kaydir")},true);
// Keşfet kartının üstüne kilit notu
{const v0=vEsles;vEsles=function(){const r=v0.apply(this,arguments);try{
  const d=$("#deck");if(d&&$("#swTop")&&itirafKapisiKapali()){d.classList.add("itk-kilit");
    d.insertAdjacentHTML("beforeend",`<button class="itk-ort" type="button" aria-label="Kaydırmak için önce bir itiraf yaz">${IC.lock}<b>Kaydırmak için önce bir itiraf yaz</b><small>Kartları görebilirsin ama beğenmek ve eşleşmek için önce sen bir itiraf yaz</small></button>`);
    const nd=$("#swNudge");if(nd)nd.remove();}
}catch(x){}return r}}
// itiraf paylaşılınca kapı hemen açılır
{const sar=k=>{if(typeof KDB==="undefined"||!KDB||typeof KDB[k]!=="function")return;const f=KDB[k];try{KDB[k]=async function(){const r=await f.apply(this,arguments);itkAcildi();return r}}catch(e){}};
 if(REMOTE){sar("addPost");sar("anonPost")}}
