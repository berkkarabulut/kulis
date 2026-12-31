/* ============ SOHBETTE EKRAN GÖRÜNTÜSÜ (25 Aralık 2026) ============
   Android uygulaması: sohbet, arama, tek görünümlük fotoğraf ve perdesi açık profil ekrandayken görüntü alınamaz (FLAG_SECURE).
     Uygulamanın kabuğu "KulisEkran.koru(true/false)" sunar (capacitor/yamalar/MainActivity.java), ne zaman açılacağına burası karar verir.
     Akış, itiraflar ve profilim serbest: üyeler itirafını paylaşabilsin.
   iPhone uygulaması: Apple engellemeye izin vermiyor. Kabuk, görüntü alındığını kulisEkranAlindi() ile bildirir
     (capacitor/ios-kaynak/appdelegate.py); açık sohbete iki tarafın da gördüğü bir satır düşer, karşı tarafa bildirim gider.
   Tarayıcı: ne engellenir ne anlaşılır. Test: tests/site/ekran-goruntusu.mjs */
const SS_METIN="📸 Ekran görüntüsü aldı";// kurallardaki metinle birebir aynı olmalı (firestore.rules, messages create)
const SS_IC='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 8V5a2 2 0 0 1 2-2h3M16 3h3a2 2 0 0 1 2 2v3M21 16v3a2 2 0 0 1-2 2h-3M8 21H5a2 2 0 0 1-2-2v-3"/><circle cx="12" cy="12" r="3.2"/></svg>';
function ssSatir(m){const c=state.chats[openIdx],u=c&&U[c.u];
  return `<div class="callmsg">${SS_IC}<span class="ss-t">${m.me?"Ekran görüntüsü aldın":`${esc((u&&u.n)||"Karşı taraf")} ekran görüntüsü aldı`}</span></div>`}
/* ---- iPhone: haber ver ---- */
{const son={},ARA=15e3;// peş peşe alınan görüntüler tek haber olur
  window.kulisEkranAlindi=function(){try{
    if(!REMOTE||!window.KDB||!R.uid)return false;
    const ch=document.getElementById("chat");if(!ch||!ch.classList.contains("open")||openIdx<0)return false;
    // sohbetin üstünde başka bir tam ekran (yönetim, yasal metin) duruyorsa görünen sohbet değildir
    if(document.querySelector("#adm.open,#admYeni,#legal.open"))return false;
    const c=state.chats[openIdx];if(!c||!c.id||c.status!=="open")return false;
    const n=Date.now();if(n-(son[c.id]||0)<ARA)return false;son[c.id]=n;
    KDB.sendMsg(c.id,SS_METIN,null,null,true).catch(()=>{});track("ekran_goruntusu");return true;
  }catch(e){return false}};
}
/* ---- Android: koru ---- */
{const K=window.KulisEkran;if(K&&typeof K.koru==="function"){
  let son=null,plan=0;
  const acik=s=>{const e=document.querySelector(s);return !!e&&!e.hidden};
  // #rpPhoto sadece perdesi açık (gerçek fotoğrafı görünen) kişinin profilinde vardır
  const gizli=()=>acik("#chat.open")||acik("#callscr.open")||acik("#tekV")||acik("#perdeOv:not(.dgu)")||(acik("#scrim.open")&&acik("#sheet #rpPhoto"));
  const izli=new Set(),izle=()=>["chat","callscr","scrim"].forEach(i=>{const e=document.getElementById(i);if(e&&!izli.has(e)){izli.add(e);go.observe(e,{attributes:true,attributeFilter:["class","hidden"]})}});// arama ekranı ilk aramada oluşur
  const bak=()=>{plan=0;izle();const g=gizli();if(g===son)return;son=g;try{K.koru(g)}catch(e){son=null}};
  const planla=()=>{if(!plan)plan=setTimeout(bak,0)};
  const go=new MutationObserver(planla);
  go.observe(document.body,{childList:true});
  const sh=document.getElementById("sheet");if(sh)go.observe(sh,{childList:true});
  // sohbet açılmadan hemen önce korunsun: mesajlar ekrana korumasız düşmesin
  {const oc=openChat;openChat=function(){const r=oc.apply(this,arguments);bak();return r}}
  bak();
}}
