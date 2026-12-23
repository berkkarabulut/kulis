/* ============ BİLDİRİMDEN AÇILINCA TAKILMA (23 Aralık 2026) ============
   Şikâyet: "iPhone'da kilit ekranındaki bildirime dokununca Kulis açılıyor ama itiraflar gelmiyor, gri kutular kalıyor."
   Sebep: uygulama açılırken dokunulan bildirim sayfayı baştan yüklüyordu (location.href). İlk sayfanın telefondaki veri deposu daha kapanmadan
   ikincisi açılınca iPhone'da depo takılabiliyor, sunucudan hiçbir şey gelmiyordu. Anında açılışta bekçi de olmadığı için ekran öyle kalıyordu.
   1) Bildirime dokununca sayfa yeniden yüklenmez, açık olan sayfa ilgili yere gider (bildirimAc).
   2) Akış bekçisi: sunucudan hiçbir şey gelmediyse 4. saniyede bağlantı tazelenir, 8. saniyede sayfa telefondaki depoyu kullanmadan bir kez, gerekirse yedek
      bağlantıyla bir kez daha açılır. Yine olmazsa "Tekrar dene" çıkar. Üye listesi geldiyse bağlantı çalışıyordur,
      internet yavaştır: 20 saniye beklenir. Sadece ekran açıkken sayar; internet yokken, yazı yazılırken, sohbet açıkken ve gönderilmeyi bekleyen
      mesaj varken yenilemez (kimse sohbetten atılmasın). */
const BLINK_K="kulis_blink";
let BLINK_T=null;
function blinkOku(){try{const x=JSON.parse(sessionStorage.getItem(BLINK_K)||"null");return x&&x.l&&Date.now()-x.t<12e4?x.l:null}catch(e){return null}}
function blinkSil(){try{sessionStorage.removeItem(BLINK_K)}catch(e){}}
function bildirimAc(link){
  let u;try{u=new URL(link,location.href)}catch(e){return}
  if(u.origin!==location.origin)return;
  const q=u.searchParams,al=k=>q.get(k);
  if(!["nf","git","ekip","yonetim","call"].some(al)){blinkSil();if(u.pathname!==location.pathname)location.href=u.href;return}// sadece "Kulis'i aç": zaten açık
  try{sessionStorage.setItem(BLINK_K,JSON.stringify({l:u.href,t:Date.now()}))}catch(e){}
  clearInterval(BLINK_T);let n=0;
  const git=()=>{if(++n>100){clearInterval(BLINK_T);blinkSil();return}
    if(!state.me||(REMOTE&&!R.uid)||(REMOTE&&!R.postsHam&&n<60))return;// akış gelsin; gelmezse bekçi yeniler, bağlantı saklı kaldığı için yenilenince devam eder
    if(al("yonetim")&&!(R.admin||R.isMod))return;
    clearInterval(BLINK_T);blinkSil();
    try{if(al("yonetim")){if(/^[a-z_]{2,20}$/.test(al("yonetim"))){ADM.tab=al("yonetim");openAdminRemote()}}
      else if(al("ekip")){if(openIdx>=0)closeChat();state.tab="mesajlar";render();openEkip()}
      else if(al("call")){if(KDB.getCall)KDB.getCall(al("call")).then(d=>{if(d&&d.status==="ring"&&d.to===R.uid)showIncoming(d)}).catch(()=>{})}
      else bildirimLinki(u.href)}catch(e){console.warn("bildirimAc",e)}};
  BLINK_T=setInterval(git,200);git();
}
{const l=blinkOku();if(l)setTimeout(()=>bildirimAc(l),0)}

const AKB={sn:0,taze:false,t:null};
function akBekciBasla(){
  if(AKB.t||!REMOTE)return;AKB.sn=0;AKB.taze=false;
  AKB.t=setInterval(()=>{
    if(R.postsHam){clearInterval(AKB.t);AKB.t=null;try{const d=+sessionStorage.getItem("kulis_akb")||0;sessionStorage.removeItem("kulis_akb");if(d)setTimeout(()=>reportError("Akış takılmıştı, bekçi "+d+". denemede düzeltti","bekci"),3000)}catch(e){}return}// panelde Hatalar'da görünür
    if(!state.me||document.visibilityState!=="visible"||navigator.onLine===false)return;
    AKB.sn++;const yavas=(R.usersRaw||[]).length>0;
    if(AKB.sn>=4&&!AKB.taze&&!yavas){AKB.taze=true;try{KDB.baglantiTazele()}catch(e){}}
    if(AKB.sn<(yavas?20:8)||(typeof oyMesgul==="function"&&oyMesgul())||openIdx>=0)return;
    try{if(KDB._mkDurum&&KDB._mkDurum().sira)return}catch(e){}
    let d=0;try{d=+sessionStorage.getItem("kulis_akb")||0}catch(e){d=9}
    if(d<2){
      try{sessionStorage.setItem("kulis_akb",String(d+1));sessionStorage.setItem("kulis_bellek","1");if(d)localStorage.setItem("kulis_lp","1")}catch(e){}
      try{track("akis_takildi",{deneme:d+1})}catch(e){}
      clearInterval(AKB.t);AKB.t=null;location.reload();return}
    clearInterval(AKB.t);AKB.t=null;R.akisOlmadi=true;try{track("akis_takildi",{deneme:3})}catch(e){}
    try{rerender()}catch(e){}
  },1000);
}
function akTekrar(){try{sessionStorage.removeItem("kulis_akb")}catch(e){}location.reload()}
{const reaAk=remoteEnterApp;remoteEnterApp=function(){const r=reaAk.apply(this,arguments);try{akBekciBasla()}catch(e){}return r}}
