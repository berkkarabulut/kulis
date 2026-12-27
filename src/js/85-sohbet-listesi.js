/* ============ SOHBET LİSTESİ (WhatsApp gibi) ============
   Mesajlar listesindeki her sohbet satırına:
   1) Son tepki önizlemesi: "“Bilmiyorumm” mesajına 😮 tepki verdin" (tepki son mesajdan yeniyse; sohbet belgesindeki ltp)
   2) Sağ üstte saat / "Dün" / gün adı / tarih
   3) Okunmamış sayısı (sunucunun tuttuğu dm_<sohbet> bildirimindeki n); sayı yoksa eski nokta
   4) Son mesaj benimse başında tik: ✓ gönderildi, mavi ✓✓ okundu (karşı taraf sohbete baktıysa),
      gri ✓✓ gönderildi ama okundu bilgisi kapalı (bende ya da karşı tarafta; 27 Aralık 2026)
   5) Karşı taraf yazarken "yazıyor…" (anlık veritabanı, en yeni 15 açık sohbet dinlenir)
   6) Taslak: yazıp göndermediğin mesaj bu cihazda saklanır, listede "Taslak: …" görünür, sohbete dönünce kutuda durur
   Okundu bilgisi WhatsApp'taki gibi karşılıklı: kendi okundu bilgisini kapatan, başkalarının mavi tikini de görmez. */
const TIK_SVG={
  bir:'<svg class="tik-s" viewBox="0 0 16 11" width="16" height="11" aria-hidden="true"><path d="M1.5 6.2l3.2 3.1L11 2" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  iki:'<svg class="tik-s" viewBox="0 0 20 11" width="20" height="11" aria-hidden="true"><path d="M1.5 6.2l3.2 3.1L11 2" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/><path d="M8.6 8.4l.9.9L16 2" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg>'
};
// karşılıklılık: kendi okundu bilgisini kapattıysan mavi tik görmezsin
const okunduGorur=()=>!(typeof R!=="undefined"&&R&&(R.settings||{}).okundu===false);
// Okundu bilgisi kapalıysa okunup okunmadığı bilinmez: tek tik "daha okumadı" sanılıyordu, gri çift tik çıkar (Berk, 27 Aralık 2026).
// Mesajın okunmasına bakmaz, gider gitmez böyledir: gri çift tikten "okudu" anlamı çıkarılamaz.
// Karşı tarafın ayarı geç gelince tik gözün önünde değişmesin diye son bilinen hâl cihazda durur.
const OKK_LS="kulis_okundu_kapali";let OKK=null;
function karsiOkunduKapali(u){if(!u)return false;const st=(SD.st||{})[u],k=OKK||(OKK=LS(OKK_LS,{}));
  if(st&&Object.keys(st).length){const y=st.okundu===false;if(y!==!!k[u]){if(y)k[u]=1;else delete k[u];LSset(OKK_LS,k)}return y}// boş ayar "okunamadı" da olabilir: bilinen hâl kalsın
  return !!k[u]}
// "okundu" mavi ✓✓ · "gri" okundu bilgisi kapalı ✓✓ · "bir" ✓
function tikDurumu(c,ts){return mesajOkunduMu(c,ts)?"okundu":REMOTE&&c&&(!okunduGorur()||karsiOkunduKapali(c.u))?"gri":"bir"}
const TIK_AD={okundu:"Okundu",gri:"Gönderildi, okundu bilgisi kapalı",bir:"Gönderildi"};
const tikSinif=d=>"tik"+(d==="bir"?"":" "+d);
function tikHTML(d,etiket){return `<span class="${tikSinif(d)}" role="img" aria-label="${TIK_AD[d]}"${etiket?` data-tikts="${etiket}"`:""}>${d==="bir"?TIK_SVG.bir:TIK_SVG.iki}</span>`}
function mesajOkunduMu(c,ts){return !!(REMOTE&&okunduGorur()&&c&&c.seenO&&ts&&c.seenO>=ts)}
// liste saati: bugün 20:47, dün "Dün", bu hafta gün adı, daha eski 09.12.2026
function listeSaati(ts){
  if(!ts)return "";
  const d=new Date(ts),bas=x=>{const y=new Date(x);y.setHours(0,0,0,0);return y.getTime()};
  const fark=Math.round((bas(Date.now())-bas(ts))/864e5);
  if(fark<=0)return d.toLocaleTimeString("tr-TR",{hour:"2-digit",minute:"2-digit"});
  if(fark===1)return "Dün";
  if(fark<7){const w=d.toLocaleDateString("tr-TR",{weekday:"long"});return w.charAt(0).toLocaleUpperCase("tr-TR")+w.slice(1)}
  return d.toLocaleDateString("tr-TR",{day:"2-digit",month:"2-digit",year:"numeric"});
}
/* ---- taslaklar (bu cihazda) ---- */
const TASLAK_LS="kulis_taslak";
const taslakAnahtar=c=>c?String(c.id||("u:"+c.u)):"";
function taslakAl(c){const k=taslakAnahtar(c);if(!k)return "";const t=LS(TASLAK_LS,{})[k];return t&&typeof t.t==="string"?t.t:""}
function taslakYaz(c,metin){const k=taslakAnahtar(c);if(!k)return;const hep=LS(TASLAK_LS,{});
  if(metin&&metin.trim())hep[k]={t:String(metin).slice(0,1000),ts:Date.now()};else delete hep[k];
  // 30 günden eski taslaklar silinir, en fazla 50 taslak tutulur
  const ay=Date.now()-30*864e5;Object.keys(hep).forEach(x=>{if(!hep[x]||hep[x].ts<ay)delete hep[x]});
  const ks=Object.keys(hep);if(ks.length>50)ks.sort((a,b)=>hep[a].ts-hep[b].ts).slice(0,ks.length-50).forEach(x=>delete hep[x]);
  LSset(TASLAK_LS,hep)}
/* ---- okunmamış sayısı: sunucunun sohbet başına tuttuğu bildirim ---- */
function okunmamisSayi(c){
  if(!c||!c.id)return 0;
  const n=(state.notifs||[]).find(x=>x.id==="dm_"+c.id&&!x.read);
  return n?Math.max(1,n.n||1):0;
}
/* ---- yazıyor (liste için) ---- */
const LY={dinle:new Map(),ty:{},zam:null};
function listeYaziyorMu(c){const v=c&&c.id&&LY.ty[c.id];return !!(v&&Date.now()-v<30e3)}
function listeYaziyorDinle(){
  if(!REMOTE||!KDB||!KDB.watchTyping)return;
  const acik=state.tab==="mesajlar"&&!document.hidden;
  const hedef=new Set(acik?state.chats.filter(c=>c&&c.id&&c.status==="open"&&c.u).sort((a,b)=>(b.lastAt||0)-(a.lastAt||0)).slice(0,15).map(c=>c.id+"|"+c.u):[]);
  LY.dinle.forEach((off,k)=>{if(!hedef.has(k)){try{off()}catch(e){}LY.dinle.delete(k);delete LY.ty[k.split("|")[0]]}});
  hedef.forEach(k=>{if(LY.dinle.has(k))return;const [cid,u]=k.split("|");
    LY.dinle.set(k,KDB.watchTyping(cid,u,v=>{const once=listeYaziyorMu({id:cid});LY.ty[cid]=v||0;if(once!==listeYaziyorMu({id:cid}))listeSus()}))});
  // "yazıyor" 30 saniyede kendiliğinden düşsün
  if(!LY.zam&&LY.dinle.size)LY.zam=setInterval(()=>{if(!LY.dinle.size){clearInterval(LY.zam);LY.zam=null;return}
    if(Object.keys(LY.ty).some(k=>LY.ty[k]))listeSus()},5000);
}
/* ---- satırları süsle ---- */
function satirOnizleme(c,kilitli){
  if(kilitli)return null;// Premium'a kilitli önizleme bulanık kalır, dokunma
  if(listeYaziyorMu(c))return `<span class="sl-yaz">yazıyor…</span>`;
  const acikId=openIdx>=0&&state.chats[openIdx]?taslakAnahtar(state.chats[openIdx]):null;
  const tas=taslakAl(c);
  if(tas&&taslakAnahtar(c)!==acikId)return `<span class="sl-tas">Taslak:</span> ${esc(tas.replace(/\s+/g," "))}`;
  const last=c.msgs&&c.msgs[c.msgs.length-1];
  const sonTs=Math.max(c.lastAt||0,(last&&last.ts)||0);
  const ben=REMOTE?R.uid:"me";
  if(c.ltp&&c.ltp.e&&(c.ltp.at||0)>=sonTs){
    const kim=c.ltp.by===ben?"tepki verdin":"tepki verdi";
    const t=String(c.ltp.t||"").replace(/\s+/g," ");
    return `“${esc(t.length>40?t.slice(0,40)+"…":t)}” mesajına ${esc(c.ltp.e)} ${kim}`;
  }
  return undefined;// asıl önizleme kalsın (sadece tik eklenebilir)
}
function listeSus(){
  try{
    if(state.tab!=="mesajlar"||typeof view==="undefined"||!view)return;
    view.querySelectorAll(".row[data-chat]").forEach(r=>{
      const c=state.chats[+r.dataset.chat];if(!c)return;
      const d=r.querySelector(".t>div");if(!d)return;
      if(r._asil==null)r._asil=d.innerHTML;
      const kilitli=d.classList.contains("blur");
      const last=c.msgs&&c.msgs[c.msgs.length-1];
      let h=satirOnizleme(c,kilitli);
      if(h===undefined){
        h=r._asil;
        // son mesaj benimse: "Sen: " yerine tik
        if(last&&last.me&&!last.sil&&!last.mod&&last.kind!=="call"){
          h=h.replace(/^Sen: /,"");
          const ts=last.ts||c.lastAt||0;
          h=tikHTML(tikDurumu(c,ts))+h;
        }
      }
      if(h!==null&&d.innerHTML!==h)d.innerHTML=h;
      // sağ taraf: saat + okunmamış sayısı
      const mt=r.querySelector(".meta");if(!mt)return;
      const ts=Math.max(c.lastAt||0,(last&&last.ts)||0,c.ltp&&c.ltp.e?(c.ltp.at||0):0);
      const say=okunmamisSayi(c),okunmamis=say>0||sohbetOkunmamis(c);
      let sa=mt.querySelector(".sl-saat");
      const yazi=listeSaati(ts);
      if(yazi){if(!sa){sa=document.createElement("span");sa.className="sl-saat";mt.prepend(sa)}sa.textContent=yazi;sa.classList.toggle("yeni",okunmamis)}else if(sa)sa.remove();
      let alt=mt.querySelector(".sl-alt");
      if(!alt){alt=document.createElement("span");alt.className="sl-alt";
        // sabit / sessiz simgeleri ve nokta alt satıra taşınır
        mt.querySelectorAll(".sa-ic,.dot").forEach(x=>alt.appendChild(x));mt.appendChild(alt)}
      let rz=alt.querySelector(".sl-say");const dot=alt.querySelector(".dot");
      if(say>0){if(!rz){rz=document.createElement("span");rz.className="sl-say";alt.appendChild(rz)}rz.textContent=say>99?"99+":String(say);
        rz.setAttribute("aria-label",say+" okunmamış mesaj");if(dot)dot.hidden=true}
      else{if(rz)rz.remove();if(dot)dot.hidden=false}
      r.classList.toggle("sl-okunmamis",okunmamis);
    });
  }catch(e){}
}
// son mesajı benim olan ve okunmamış görünen en yeni 15 sohbette karşı tarafın okundu ayarına bakılır (kişi başı 10 dakikada bir)
const LO={at:{}};
function listeOkunduAyari(){
  if(!REMOTE||!KDB||!KDB.getSettings||state.tab!=="mesajlar"||document.hidden||!okunduGorur())return;
  state.chats.filter(c=>{const l=c&&c.msgs&&c.msgs[c.msgs.length-1];return c&&c.u&&c.status==="open"&&l&&l.me&&!mesajOkunduMu(c,l.ts||c.lastAt||0)})
    .sort((a,b)=>(b.lastAt||0)-(a.lastAt||0)).slice(0,15).forEach(c=>{const u=c.u;if(Date.now()-(LO.at[u]||0)<6e5)return;LO.at[u]=Date.now();
      KDB.getSettings(u).then(st=>{if(!st||!Object.keys(st).length)return;const once=karsiOkunduKapali(u);SD.st[u]=st;if(once!==karsiOkunduKapali(u))listeSus()}).catch(()=>{})});
}
{const vmL=vMesajlar;vMesajlar=function(){const r=vmL.apply(this,arguments);try{listeSus();listeYaziyorDinle();listeOkunduAyari()}catch(e){}return r}}
document.addEventListener("visibilitychange",()=>{try{listeYaziyorDinle()}catch(e){}});
// gün değişince "20:47" → "Dün" olsun: dakikada bir sadece saatleri tazele
setInterval(()=>{if(state.tab==="mesajlar"&&!document.hidden)listeSus()},60e3);

/* ---- taslağı kaydet / geri yükle ---- */
{
  let zam=null;
  const duzenlemede=()=>typeof DUZ!=="undefined"&&!!DUZ;
  const acikSohbet=()=>openIdx>=0?state.chats[openIdx]:null;
  document.addEventListener("input",e=>{const t=e.target;if(!t||t.id!=="mIn"||duzenlemede())return;const c=acikSohbet();if(!c)return;
    clearTimeout(zam);if(!t.value.trim()){taslakYaz(c,"");return}zam=setTimeout(()=>taslakYaz(c,t.value),300)},true);
  // gönderince taslak silinir (Gönder düğmesi ya da Enter → düğme)
  document.addEventListener("click",e=>{if(!e.target.closest||!e.target.closest("#mGo"))return;const c=acikSohbet();
    setTimeout(()=>{const t=$("#mIn");if(c&&(!t||!t.value.trim())){clearTimeout(zam);taslakYaz(c,"")}},0)},true);
  // her yazı kutusuna bir kez (kutu yeniden oluşursa yine): kişinin sildiği yazı geri gelmesin
  const geriYukle=()=>{try{const c=acikSohbet(),t=$("#mIn");if(!c||!t||t._tasDenendi===taslakAnahtar(c))return;t._tasDenendi=taslakAnahtar(c);if(t.disabled||t.value||duzenlemede())return;
    const tas=taslakAl(c);if(!tas)return;t.value=tas;grow(t);const g=$("#mGo");if(g)g.disabled=!tas.trim()}catch(e){}};
  // sohbetten çıkarken son hali kaydet (300 ms beklemeden)
  {const cc=closeChat;closeChat=function(){try{const c=acikSohbet(),t=$("#mIn");if(c&&t&&!duzenlemede()){clearTimeout(zam);taslakYaz(c,t.value)}}catch(e){}return cc.apply(this,arguments)}}
  {const dc=drawChat;drawChat=function(){const r=dc.apply(this,arguments);geriYukle();return r}}
  addEventListener("pagehide",()=>{try{const c=acikSohbet(),t=$("#mIn");if(c&&t&&!duzenlemede())taslakYaz(c,t.value)}catch(e){}});
}
