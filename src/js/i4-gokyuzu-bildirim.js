/* ============ GÖKYÜZÜ SORUSU AÇILDI: SADECE SİTE İÇİNDE (31 Aralık 2026) ============
   Site sahibi: "gün batımı bildirimi sadece site içinde gitsin". Üyenin şehrinde güneş batınca zilde bir satır çıkar, dokununca Gökyüzü açılır.
   Telefona, bilgisayara ve maile gitmez, uygulama simgesindeki sayıya katılmaz. Sunucuda kaydı yok: satırı bu cihaz ekler,
   gece yarısı soru kapanınca kalkar. Okunduğu gün, izlenen hikâyeler listesine (hk) "gks-<gün>" diye yazılır, öbür cihazda da okunmuş görünür.
   Şehrini seçmeyene ve yurt dışındakine Ankara'nın saati. Test: tests/site/gokyuzu-bildirim.mjs */
const GKS={ham:[],cb:null,son:"",bekle:0};
const gksMi=id=>String(id||"").startsWith("gks-");
// otomatik testlerde kendiliğinden çıkmaz: akşam koşan zil testlerinin sayısını değiştirirdi (i3-sehir-kart.js ile aynı yol)
const gksTest=()=>{try{return !!navigator.webdriver&&localStorage.getItem("kulis_gks_test")!=="1"}catch(e){return false}};
function gksSatir(t=Date.now()){
  if(!REMOTE||!R.uid||!state.me||gksTest()||!SHR.v||SHR.uid!==R.uid)return null;
  const g=Math.floor((t+108e5)/864e5),b=gkGunes(g*864e5+9*36e5).batis;if(t<b)return null;
  const id="gks-"+g;return {id,type:"gokyuzu",from:"",text:`${gkEk(gkIl())} güneş battı, bu akşamın Gökyüzü sorusu açıldı.`,go:{gokyuzu:1},ts:b,read:hkGorOku().has(id)}}
function gksKat(l){const s=gksSatir(),h=(l||[]).filter(n=>!gksMi(n.id));GKS.son=s?s.id+s.read+s.text:"";if(!s)return h;
  const i=h.findIndex(n=>(n.ts||0)<s.ts);if(i<0)h.push(s);else h.splice(i,0,s);return h}
const gksOkundu=()=>{const s=gksSatir();if(s&&!s.read)hkGorYaz(s.id)};
// satır çıktı, okundu, şehir değişti ya da gün bitti: liste son hâliyle yeniden çizilir
function gksBak(){
  if(!REMOTE||!R.uid||!state.me||!GKS.cb||gksTest())return;
  if(!SHR.v||SHR.uid!==R.uid){if(Date.now()>GKS.bekle){GKS.bekle=Date.now()+3e5;sehirYukle().then(ok=>{if(ok)gksBak()})}return}
  const s=gksSatir();if((s?s.id+s.read+s.text:"")!==GKS.son)GKS.cb(gksKat(GKS.ham))}
{const rs=remoteStartListeners;remoteStartListeners=function(){
  if(!R.started&&KDB.listenNotifs&&!GKS.sar){GKS.sar=1;
    const ln=KDB.listenNotifs;KDB.listenNotifs=function(cb,...a){return ln.call(KDB,l=>{GKS.ham=(l||[]).filter(n=>!gksMi(n.id));GKS.cb=cb;cb(gksKat(GKS.ham))},...a)};
    // bu satırın sunucuda belgesi yok, okundu isteğine karışırsa bütün istek düşer
    const mr=KDB.markNotifsRead;if(mr)KDB.markNotifsRead=function(ids,...a){const l=[].concat(ids||[]),k=l.filter(x=>!gksMi(x));if(k.length<l.length)gksOkundu();return k.length?mr.call(KDB,k,...a):Promise.resolve()}}
  return rs.apply(this,arguments)}}
// Gökyüzü'nü açan soruyu görmüştür
{const sg=showGokyuzu;showGokyuzu=function(){const r=sg.apply(this,arguments);try{gksOkundu();gksBak()}catch(e){}return r}}
{const bg=bildirimeGit;bildirimeGit=function(n){if(!n||n.type!=="gokyuzu")return bg.apply(this,arguments);
  n.read=true;try{track("gk_ac",{n:"bildirim"})}catch(e){}closeSheet();if(openIdx>=0)closeChat();setTimeout(()=>showGokyuzu(),220)}}
{const rh=rozetHesap;rozetHesap=function(){const n=rh.apply(this,arguments);return Math.max(0,n-(state.notifs||[]).filter(x=>gksMi(x.id)&&!zildeOkundu(x)).length)}}
NIC.gokyuzu="spark";
NGOR.gokyuzu=["#1B2A63","#F0805E",`<circle cx="11" cy="12" r=".9" fill="#fff" opacity=".85"/><circle cx="30" cy="10" r="1.1" fill="#fff"/><circle cx="20" cy="8.5" r=".7" fill="#fff" opacity=".7"/><circle cx="21" cy="25.5" r="7.2" fill="#FFE0A0" opacity=".28"/><circle cx="21" cy="25.5" r="5" fill="#FFE7B0"/><path d="M5 29.5l7-7.5 5 5 5.5-7 6 7 3.5-3.5 6 6.5v3H5z" fill="#3A2558"/><path d="M3.1 32c6-2 29.8-2 35.8 0A21 21 0 0 1 3.1 32z" fill="#1A1238"/>`];
{const nt=ngorTuru;ngorTuru=function(n){return n&&n.type==="gokyuzu"?"gokyuzu":nt.apply(this,arguments)}}
setInterval(()=>{try{gksBak()}catch(e){console.warn("gokyuzu-bildirim",e)}},30e3);
document.addEventListener("visibilitychange",()=>{if(!document.hidden)try{gksBak()}catch(e){}});
