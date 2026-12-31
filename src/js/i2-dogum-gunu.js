/* ============ DOĞUM GÜNÜ EKRANI, NE ZAMAN ÇIKAR (31 Aralık 2026) ============
   Site sahibi: "doğum günü olanlara doğum günün olduğu gün bir ekran yapalım, sosyal medyasında paylaşabilsin".
   - Doğum gününde (Türkiye saatiyle 00:00-24:00) siteye giren üyeye yılda 1 kez. 29 Şubat doğumlular artık yıl değilse 28 Şubat'ta.
   - 31 Aralık 2026'da başladı (Berk, o sabah 07:55). 1-2 Ocak'ta önce yılbaşı perdesi, kapanınca bu ekran çıkar.
   - Açık sohbeti, aramayı, pencereyi, yazı yazanı bölmez; o iş bitince çıkar. Ekran açıkken arama gelirse ekran kalkar.
   - İzlendiği, izlenen hikâyeler listesine (hk) yazılır: başka cihazda yeniden çıkmaz.
   - Bildirimine dokunan o gün içinde yeniden izler.
   Çizim gec/dogum-gunu.js'te, sadece gerekince iner. Bildirim ve mail: functions/dogum-gunu.js. Test: tests/site/dogum-gunu.mjs */
const DGU_BAS=Date.parse("2026-12-31T00:00:00+03:00"),DGD={is:false,bek:0,ara:0};
const dguGun=t=>new Date(t+108e5);// Türkiye günü (UTC alanlarından okunur)
function dguBugun(b,t){
  if(!b||!b.d||!b.m||t<DGU_BAS)return false;const x=dguGun(t),y=x.getUTCFullYear();let d=+b.d;
  if(+b.m===2&&d===29&&new Date(Date.UTC(y,1,29)).getUTCMonth()!==1)d=28;
  return x.getUTCMonth()+1===+b.m&&x.getUTCDate()===d}
const dguId=t=>"dg-"+dguGun(t).getUTCFullYear();
function dguUygun(){
  const o=$("#onb"),a=document.activeElement;
  return !document.hidden&&REMOTE&&!!R.uid&&!!state.me&&!!o&&o.hidden&&!ustEleman()&&!(CALL.phase&&CALL.phase!=="idle")
    &&!document.querySelector("#remLoad,#msfDuvar,.uyg-ac,.wv-yardim")&&!document.documentElement.classList.contains("aciliyor")
    &&!(a&&(a.isContentEditable||/^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName)))}
async function dguGoster(kaynak){
  if(DGD.is)return false;DGD.is=true;const id=dguId(Date.now());
  try{const ok=await dogumGunuEkrani({ad:state.me.n||"",uygunMu:dguUygun})===true;
    if(ok){hkGorYaz(id);track("dogum_ekran",{n:kaynak})}else DGD.ara=Date.now()+12e4;return ok}
  catch(e){console.warn("dogum",e);const y=document.querySelector("#perdeOv.dgu");if(y)y.remove();DGD.ara=Date.now()+12e4;return false}// yarım kalan ekran sitenin üstünde durmasınfinally{DGD.is=false}
}
function dguBak(){
  const s=Date.now();if(DGD.is||s<DGD.ara||!state.me||!dguBugun(state.me.b,s)||!dguUygun()||hkGorOku().has(dguId(s)))return;
  // öbür cihazda izledi mi: hesabın kaydı gelsin. Yeni üyede kayıt hiç yoktur, 4 saniye beklenir
  if(!SNK.son){if(!DGD.bek)DGD.bek=s;if(s-DGD.bek<4000)return}
  dguGoster("giris");
}
setInterval(()=>{try{dguBak()}catch(e){}},1500);
{const siD=showIncoming;showIncoming=function(){const y=document.querySelector("#perdeOv.dgu");if(y)y.remove();return siD.apply(this,arguments)}}
NIC.dogum="spark";
{const bgD=bildirimeGit;bildirimeGit=function(n){
  if(n&&n.type==="dogum"&&state.me&&dguBugun(state.me.b,Date.now())){
    if(!n.read){n.read=true;if(REMOTE&&window.KDB&&KDB.markNotifsRead)KDB.markNotifsRead([n.id]).catch(()=>{})}
    closeSheet();let d=0;const t=setInterval(()=>{if(document.querySelector("#perdeOv.dgu")||d++>20){clearInterval(t);return}if(dguUygun()&&!DGD.is){clearInterval(t);dguGoster("bildirim")}},300);return}
  return bgD.apply(this,arguments)}}
