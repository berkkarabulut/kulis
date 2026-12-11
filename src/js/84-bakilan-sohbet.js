/* ============ BAKTIĞIN SOHBETE BİLDİRİM YOK ============
   Bir sohbetin içindeyken (sohbet ekranda açık) o kişiden gelen mesaj için telefona, bilgisayara ya da maile bildirim gitmesin.
   Site sunucuya "şu an bu sohbete bakıyorum" der (KDB.bakiyor): sohbet açılınca, dakikada bir tazeleyerek; sohbet kapanınca,
   başka sohbete geçince, sekme arka plana düşünce ya da sayfa kapanınca kayıt kalkar. Sunucu (mesajBildirimi) buna bakar.
   Ayrıca sohbet açıkken o sohbete gelen uygulama içi bildirim hemen okundu olur (zilde kırmızı sayı çıkmaz). */
{
  let son=null;
  const bakilan=()=>{
    if(typeof REMOTE==="undefined"||!REMOTE||typeof KDB==="undefined"||!KDB||!KDB.bakiyor||document.hidden)return null;
    const ch=document.getElementById("chat");if(!ch||!ch.classList.contains("open")||openIdx<0)return null;
    const c=state.chats[openIdx];return c&&c.id&&c.status==="open"?String(c.id):null};
  const guncelle=()=>{const c=bakilan();if(c===son)return;son=c;KDB.bakiyor(c)};
  // sunucu 150 saniyeden eski kaydı saymıyor: açık durdukça dakikada bir tazele
  setInterval(()=>{if(son&&bakilan()===son)KDB.bakiyor(son);else guncelle()},60000);
  // açık sohbete düşen okunmamış mesaj bildirimini hemen okundu yap
  const okunduYap=()=>{try{const id=bakilan();if(!id||!KDB.markNotifsRead)return;const c=state.chats[openIdx];
    const ids=(state.notifs||[]).filter(n=>!n.read&&(n.id==="dm_"+id||(n.type==="dm"&&n.go&&n.go.chat===c.u))).map(n=>n.id);
    if(!ids.length)return;ids.forEach(x=>{const n=state.notifs.find(y=>y.id===x);if(n)n.read=true});KDB.markNotifsRead(ids).catch(()=>{});try{updateBell()}catch(e){}}catch(e){}};
  {const oc=openChat;openChat=function(){const r=oc.apply(this,arguments);guncelle();return r}}
  {const cc=closeChat;closeChat=function(){const r=cc.apply(this,arguments);guncelle();return r}}
  {const dc=drawChat;drawChat=function(){const r=dc.apply(this,arguments);guncelle();return r}}
  {const rn=render;render=function(){const r=rn.apply(this,arguments);guncelle();okunduYap();return r}}
  document.addEventListener("visibilitychange",()=>{guncelle();okunduYap()});
  addEventListener("pagehide",()=>{if(son){son=null;KDB.bakiyor(null)}});
}
