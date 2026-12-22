/* ============ OKUNMAMIŞ MESAJLAR (20 Aralık 2026) ============
   Bildirim (Berkem): "Sohbet listesinde kimsenin mesajı okunmadı görünmüyor."
   Sebepler: (1) Zil açılınca bütün bildirimler okundu yapılıyordu; mesaj bildirimi de okundu olunca sohbet okunmuş sayılıyordu.
   (2) Sadece son 60 bildirim yükleniyor; bildirimi çok olan kişide mesaj bildirimi listeden düşünce sohbetin okunmamış sayısı kayboluyordu.
   Şimdi: mesaj bildirimi sadece sohbet açılınca (ya da bildirime dokunup sohbete gidince) okundu olur. Zili açmak onu sadece
   "zilde görüldü" yapar: zildeki sayı söner ama sohbet okunmamış kalır. Bildirim listede olmasa da okunmamış sohbet en az 1 sayı gösterir. */
const ZIL_GORDU=(()=>{try{const o=JSON.parse(localStorage.getItem("kulis_zil_gordu")||"{}");return o&&typeof o==="object"?o:{}}catch(e){return {}}})();
const mesajBildirimi=n=>!!n&&(n.type==="dm"||String(n.id||"").startsWith("dm_"));
// zil için okundu mu: gerçekten okunduysa ya da mesaj bildirimi bu hâliyle (aynı zaman) zilde görüldüyse
function zildeOkundu(n){return !!n&&(n.read||(mesajBildirimi(n)&&Math.max(ZIL_GORDU[n.id]||0,ZIL_SON)>=(n.ts||0)))}
let ZIL_SON=0;// başka cihazda zil en son ne zaman açıldı (f4-senkron.js)
function zildeGorulduYaz(){try{senkronYaz({zil:Math.max(0,...(state.notifs||[]).filter(mesajBildirimi).map(n=>n.ts||0))})}catch(e){}try{const ks=Object.keys(ZIL_GORDU);if(ks.length>300)ks.slice(0,ks.length-300).forEach(k=>delete ZIL_GORDU[k]);localStorage.setItem("kulis_zil_gordu",JSON.stringify(ZIL_GORDU))}catch(e){}}
{const snZ=showNotifs;showNotifs=function(){
  // mesaj bildirimleri zilde okundu yapılmaz: geçici olarak "okunmuş" gösterilip (sunucuya yazılmasın diye) sonra geri alınır
  const gecici=(state.notifs||[]).filter(n=>mesajBildirimi(n)&&!n.read);
  gecici.forEach(n=>{ZIL_GORDU[n.id]=Math.max(ZIL_GORDU[n.id]||0,n.ts||Date.now());n.read=true});
  if(gecici.length)zildeGorulduYaz();
  let r;try{r=snZ.apply(this,arguments)}finally{gecici.forEach(n=>n.read=false)}
  try{const all=$("#nfAll");if(all)all.onclick=()=>{(state.notifs||[]).forEach(n=>{if(mesajBildirimi(n)){ZIL_GORDU[n.id]=Math.max(ZIL_GORDU[n.id]||0,n.ts||Date.now())}else n.read=true});zildeGorulduYaz();
      const ids=(state.notifs||[]).filter(n=>!mesajBildirimi(n)&&n.id).map(n=>n.id);if(REMOTE&&ids.length&&window.KDB&&KDB.markNotifsRead)KDB.markNotifsRead(ids).catch(()=>{});
      toast("Hepsi okundu işaretlendi");showNotifs()};
    try{if(typeof updateBell==="function")updateBell()}catch(e){}
  }catch(e){}
  return r}}
// okunmamış sayısı: bildirim listede yoksa (son 60'tan düştüyse) ya da sohbet okunmamışken bildirim eskiyse en az 1
{const okS=okunmamisSayi;okunmamisSayi=function(c){
  const s=okS.apply(this,arguments);if(s>0)return s;
  try{if(c&&c.id&&typeof sohbetOkunmamis==="function"&&sohbetOkunmamis(c))return 1}catch(e){}
  return s}}
