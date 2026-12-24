/* ============ SİMGEDEKİ SAYI (24 Aralık 2026) ============
   Uygulama simgesinin üstündeki sayı = alttaki Mesajlar sayısı + zildeki sayı (aynı şey iki kez sayılmaz).
   Bildirim gelince sunucu artırır (functions/index.js rozetSay), burası gerçek sayıyı hesaba yazar: okununca bütün cihazlarda düşer.
   - iPhone uygulaması: sayıyı Apple bildirimi taşır; site yazınca sunucu sessiz bir düzeltme gönderir (rozetDuzelt).
   - Android: sayı/nokta bekleyen bildirimlerden gelir; okunan sohbetin bildirimi kaldırılır.
   - Ana ekrana eklenen site: tarayıcı destekliyorsa doğrudan yazılır.
   Test: tests/site/rozet.mjs, tests/sunucu/rozet.cjs */
const RZ={srv:undefined,yazdi:null,son:null,t:0,hazir:0,nf:false};
function rozetHesap(){
  const okn=c=>okunmamisSayi(c)>0||sohbetOkunmamis(c),ac=(state.chats||[]).filter(okn),ist=istekListesi();
  const kisi=new Set([...ac.map(c=>c.u),...ist.map(r=>r.u)]);
  const zil=(state.notifs||[]).filter(n=>!mesajBildirimi(n)&&!zildeOkundu(n)&&!((n.type==="req"||n.type==="match")&&kisi.has(n.u))).length;
  return Math.min(999,ac.length+ist.length+(R.ekip&&R.ekip.userUnread?1:0)+zil)}
const rozetHazir=()=>REMOTE&&state.me&&R.uid&&window.KDB&&KDB.rozetYaz&&RZ.nf&&SAYAR_GELDI&&RZ.srv!==undefined&&Date.now()>RZ.hazir;
function rozetPlan(ms){clearTimeout(RZ.t);RZ.t=setTimeout(rozetIsle,ms||1500)}
function rozetIsle(cikis){
  if(!REMOTE||!state.me||(document.hidden&&cikis!==true))return;
  if(!rozetHazir()){if(cikis!==true&&R.started&&KDB.rozetYaz)rozetPlan(1500);return}
  const n=rozetHesap(),degisti=n!==RZ.son;RZ.son=n;
  if(!IS_CAP&&navigator.setAppBadge)try{(n?navigator.setAppBadge(n):navigator.clearAppBadge()).catch(()=>{})}catch(e){}
  if(degisti&&n===0&&KDB.bildirimKaldir)Promise.resolve(KDB.bildirimKaldir()).catch(()=>{});
  // hesapta kayıt yoksa (hiç bildirim almamış üye) boşuna yazılmaz
  if(!RZ.srv||RZ.srv.n===n)return;
  // başka cihazın yazdığına karşılık verilmez (iki cihaz birbirini düzeltip durmasın): kendi sayım değiştiyse, sunucu artırdıysa ya da çıkarken
  if(!(degisti||RZ.srv.k==="sunucu"||cikis===true))return;
  RZ.srv={n,k:"site"};Promise.resolve(KDB.rozetYaz(n)).catch(e=>console.warn("rozet",e&&e.code))}
{const rnR=render;render=function(){const r=rnR.apply(this,arguments);if(REMOTE)rozetPlan();return r}}
{const snR=showNotifs;showNotifs=function(){const r=snR.apply(this,arguments);if(REMOTE)rozetPlan(600);return r}}
{const ocR=openChat;openChat=function(){const r=ocR.apply(this,arguments);try{const c=state.chats[openIdx];
  if(REMOTE&&c&&c.id){rozetPlan(1500);if(KDB.bildirimKaldir)Promise.resolve(KDB.bildirimKaldir("dm-"+c.id)).catch(()=>{})}}catch(e){}return r}}
document.addEventListener("visibilitychange",()=>{if(document.hidden)rozetIsle(true);else rozetPlan(1200)});
{const rsR=remoteStartListeners;remoteStartListeners=function(){const ilk=!R.started;
  if(ilk&&KDB.listenNotifs&&!RZ.sar){RZ.sar=1;const ln=KDB.listenNotifs;KDB.listenNotifs=function(cb,...a){return ln.call(KDB,l=>{cb(l);if(!RZ.nf){RZ.nf=true;RZ.hazir=Date.now()+2500}rozetPlan()},...a)}}
  const r=rsR.apply(this,arguments);
  if(ilk&&KDB.listenRozet)try{KDB.listenRozet(d=>{RZ.srv=d;rozetPlan()})}catch(e){}
  return r}}
