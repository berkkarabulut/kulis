/* ============ SOHBET HIZI (20 Aralık 2026) ============
   Şikâyet: "sohbete tıklayınca mesajlar çok geç geliyor, yazarken harfler çok yavaş akıyor". Kural: SOHBET-KURALLARI.md (WhatsApp/Telegram).
   1) Sohbet son 50 mesajla açılır (kulis-db.js listenMsgs). Yukarı kaydırıp başa yaklaşınca 50 eski mesaj daha gelir,
      okuduğun yer kaymaz (eklenen mesajlar kadar aşağı itilir, ekran oynamaz).
   2) Yazarken gelen mesaj, "görüldü" ya da gönderim durumu yüzünden ekran hemen yeniden hesaplanmaz: son tuştan 0,3 sn sonra
      (en geç 1,2 sn) bir kez yapılır. Harfler hiçbir zaman gelen değişiklik yüzünden takılmaz. */
let SOHBET_SON_TUS=0;
document.addEventListener("input",e=>{if(e.target&&(e.target.id==="mIn"||e.target.id==="oyMsgIn"))SOHBET_SON_TUS=performance.now()},true);
{let planT=null,planIlk=0,planC=null;
  window.sohbetCizPlan=function(c){
    if(state.chats[openIdx]!==c)return;
    const simdi=performance.now(),bos=simdi-SOHBET_SON_TUS;
    if(bos>300&&!planT){drawChat();return}
    planC=c;if(!planIlk)planIlk=simdi;clearTimeout(planT);
    const bekle=Math.max(0,Math.min(300-bos,1200-(simdi-planIlk)));
    planT=setTimeout(()=>{planT=null;planIlk=0;const k=planC;planC=null;if(k&&state.chats[openIdx]===k)drawChat()},bekle);
  };
}
// yukarı kaydırınca eski mesajlar
{let yukleniyor=false,yukZaman=0;
  document.addEventListener("scroll",e=>{
    const m=e.target;if(!m||m.id!=="msgs"||!REMOTE||!window.KDB||!KDB.mesajDahaYukle)return;
    if(m.scrollTop>600||yukleniyor)return;
    const c=openIdx>=0?state.chats[openIdx]:null;if(!c||c.hepsi!==false)return;
    yukleniyor=true;yukZaman=Date.now();c._yukAlt=m.scrollHeight-m.scrollTop;c._yukSay=c.msgs.filter(x=>x.id).length;
    if(!KDB.mesajDahaYukle()){yukleniyor=false;c._yukAlt=null}
  },true);
  const dc=drawChat;drawChat=function(){
    const c=openIdx>=0?state.chats[openIdx]:null;
    const r=dc.apply(this,arguments);
    try{if(c&&c._yukAlt!=null){const yeni=c.msgs.filter(x=>x.id).length;
      if(yeni>c._yukSay||c.hepsi===true||Date.now()-yukZaman>8000){
        const m=$("#msgs");if(m&&yeni>c._yukSay){const alt=c._yukAlt;m.scrollTop=m.scrollHeight-alt;requestAnimationFrame(()=>{if(m.isConnected)m.scrollTop=m.scrollHeight-alt})}
        c._yukAlt=null;yukleniyor=false}}}catch(e){yukleniyor=false}
    return r};
  const cc=closeChat;closeChat=function(){yukleniyor=false;try{state.chats.forEach(x=>{x._yukAlt=null})}catch(e){}return cc.apply(this,arguments)};
}
