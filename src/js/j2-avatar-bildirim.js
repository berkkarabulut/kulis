/* ============ "AVATARINI ARTIK SEN YAPIYORSUN" BİLDİRİMİ: SADECE SİTE İÇİNDE (1 Ocak 2027) ============
   Site sahibi: "telefona gitmesin sitede gözüksün, tıklayınca direkt düzenle çıksın", "herkese gitsin kadın erkek ayırma". Metin onun son hâli.
   Zilde bir satır, 7 gün durur. Telefona, maile ve simgedeki sayıya gitmez, sunucuda kaydı yok: satırı bu cihaz ekler (i4-gokyuzu-bildirim.js ile aynı yol).
   Dokununca Profili düzenle avatar bölümünde açılır. Okunduğu, izlenen hikâyeler listesine (hk) yazılır, öbür cihazda da okunmuş görünür.
   Test: tests/site/avatar-bildirim.mjs */
const AVB={id:"avb-1",bas:Date.parse("2027-01-01T20:50:00+03:00"),son:Date.parse("2027-01-08T20:50:00+03:00"),ham:[],cb:null,iz:"",
  b:"Avatarını artık sen yapıyorsun! 🎨",t:"Avatarları baştan aşağı geliştirdik. Eline kahve al, zafer işareti yap, istersen kafana taç tak. Perde kapalıyken herkes seni bununla görüyor, bizce çok önemli! ^^",yol:"Profilim > Düzenle > Kendin yap",
  g:["preset:y113001001101100cb000009000600200100000100500d000007002004004001003","preset:y10400100020113100000002000q00200100000100200d000002002004004001007"]};
const avbMi=id=>String(id||"").startsWith("avb-");
// otomatik testlerde kendiliğinden çıkmaz: öbür zil testlerinin sayısını değiştirirdi
const avbTest=()=>{try{return !!navigator.webdriver&&localStorage.getItem("kulis_avb_test")!=="1"}catch(e){return false}};
function avbSatir(t=Date.now()){
  if(!REMOTE||!R.uid||!state.me||avbTest()||t<AVB.bas||t>=AVB.son)return null;
  return {id:AVB.id,type:"avatar",from:"",text:AVB.b+" "+AVB.t+" "+AVB.yol,go:{avatar:1},ts:AVB.bas,read:hkGorOku().has(AVB.id)}}
function avbKat(l){const s=avbSatir(),h=(l||[]).filter(n=>!avbMi(n.id));AVB.iz=s?s.id+s.read:"";if(!s)return h;
  const i=h.findIndex(n=>(n.ts||0)<s.ts);if(i<0)h.push(s);else h.splice(i,0,s);return h}
const avbOkundu=()=>{const s=avbSatir();if(s&&!s.read)hkGorYaz(s.id)};
function avbBak(){if(!AVB.cb)return;const s=avbSatir();if((s?s.id+s.read:"")!==AVB.iz)AVB.cb(avbKat(AVB.ham))}
{const rs=remoteStartListeners;remoteStartListeners=function(){
  if(!R.started&&KDB.listenNotifs&&!AVB.sar){AVB.sar=1;
    const ln=KDB.listenNotifs;KDB.listenNotifs=function(cb,...a){return ln.call(KDB,l=>{AVB.ham=(l||[]).filter(n=>!avbMi(n.id));AVB.cb=cb;cb(avbKat(AVB.ham))},...a)};
    // bu satırın sunucuda belgesi yok, okundu isteğine karışırsa bütün istek düşer
    const mr=KDB.markNotifsRead;if(mr)KDB.markNotifsRead=function(ids,...a){const l=[].concat(ids||[]),k=l.filter(x=>!avbMi(x));if(k.length<l.length)avbOkundu();return k.length?mr.call(KDB,k,...a):Promise.resolve()}}
  return rs.apply(this,arguments)}}
{const bg=bildirimeGit;bildirimeGit=function(n){if(!n||n.type!=="avatar")return bg.apply(this,arguments);
  n.read=true;avbOkundu();try{track("avatar_bildirim")}catch(e){}closeSheet();if(openIdx>=0)closeChat();setTimeout(()=>{if(state.me)showEditProfile("photo")},220)}}
{const nr=notifRow;notifRow=function(n){if(!n||n.type!=="avatar")return nr.apply(this,arguments);
  return `<button class="nf nf-avb ${n.read?"":"new"}" data-nf="${n.id}"><span class="nf-avb-g" aria-hidden="true">${AVB.g.map(x=>`<img src="${presetURI(x)}" alt="">`).join("")}</span><span class="nf-t"><b>${esc(AVB.b)}</b>${esc(AVB.t)}<i>${esc(AVB.yol)}</i><small>${agoOf(n.ts)}</small></span></button>`}}
{const rh=rozetHesap;rozetHesap=function(){const n=rh.apply(this,arguments);return Math.max(0,n-(state.notifs||[]).filter(x=>avbMi(x.id)&&!zildeOkundu(x)).length)}}
NIC.avatar="spark";
setInterval(()=>{try{avbBak()}catch(e){console.warn("avatar-bildirim",e)}},30e3);
document.addEventListener("visibilitychange",()=>{if(!document.hidden)try{avbBak()}catch(e){}});
