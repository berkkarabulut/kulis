/* ============ 2027 AÇILIŞ PERDESİ, NE ZAMAN ÇIKAR (31 Aralık 2026) ============
   Site sahibi: "insanlar yeni yılda gece 12'den sonra Kulis'e girdiğinde öyle bir animasyon karşılasın".
   - 1 Ocak 00:00 ile 3 Ocak 00:00 arası (Türkiye saati), her üyeye 1 kez. Misafire ve kayıt ekranında çıkmaz.
   - Gece yarısını sitede bekleyene de 00:00'da açılır.
   - Açık sohbeti, aramayı, pencereyi, yazı yazanı bölmez; o iş bitince çıkar. Perde açıkken arama gelirse perde kalkar.
   - İzlendiği, izlenen hikâyeler listesine (hk) yazılır: başka cihazda izleyene yeniden çıkmaz.
   Çizim gec/yeni-yil.js'te, sadece gerekince iner. Süre dolunca hiçbir şey yapmaz. Test: tests/site/yeni-yil.mjs */
const YY_ID="yy-2027",YY_BAS=Date.parse("2027-01-01T00:00:00+03:00"),YY_SON=Date.parse("2027-01-03T00:00:00+03:00");
const YYD={is:false,bek:0,ara:0,t:0};
function yyUygun(){
  const o=$("#onb"),a=document.activeElement;
  return !document.hidden&&REMOTE&&!!R.uid&&!!state.me&&!!o&&o.hidden&&!hkGorOku().has(YY_ID)&&!ustEleman()&&!(CALL.phase&&CALL.phase!=="idle")
    &&!document.querySelector("#remLoad,#msfDuvar,.uyg-ac,.wv-yardim")&&!document.documentElement.classList.contains("aciliyor")
    &&!(a&&(a.isContentEditable||/^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName)))}
async function yyBak(){
  const s=Date.now();if(s>=YY_SON){clearInterval(YYD.t);return}
  if(s<YY_BAS||YYD.is||s<YYD.ara||!yyUygun())return;
  // öbür cihazda izledi mi: hesabın kaydı gelsin. Yeni üyede kayıt hiç yoktur, 4 saniye beklenir
  if(!SNK.son){if(!YYD.bek)YYD.bek=s;if(s-YYD.bek<4000)return}
  YYD.is=true;
  try{if(await yeniYilPerdesi(yyUygun)===true){hkGorYaz(YY_ID);clearInterval(YYD.t);track("yeni_yil_perde")}else YYD.ara=Date.now()+12e4}
  catch(e){YYD.ara=Date.now()+12e4}finally{YYD.is=false}
}
if(Date.now()<YY_SON)YYD.t=setInterval(()=>{yyBak().catch(()=>{})},1000);
{const siY=showIncoming;showIncoming=function(){const y=document.querySelector("#perdeOv.yy");if(y)y.remove();return siY.apply(this,arguments)}}
