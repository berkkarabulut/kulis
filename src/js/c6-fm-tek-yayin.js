/* ============ KULİS FM: AYNI ANDA TEK YAYIN (16 Aralık 2026) ============
   Sorun: telefonda Kulis iki yerde açıkken (ana ekran uygulaması + tarayıcı sekmesi gibi) birinde çalan radyo,
   öbüründeki Durdur'la susmuyordu; Oynat'a basınca ikinci yayın üst üste biniyordu.
   Çözüm: aynı cihazdaki bütün Kulis sekmeleri birbirine haber verir. Bir yerde Oynat'a basılınca öbürleri susar,
   bir yerde Durdur'a basılınca (o sekmede çalmasa bile) bütün sekmelerdeki radyo durur. */
const FMTEK={id:Math.random().toString(36).slice(2),k:null};
try{FMTEK.k=new BroadcastChannel("kulis_fm")}catch(e){}
function fmTekGonder(t){
  const m={t,s:FMTEK.id,ts:Date.now()};
  try{if(FMTEK.k)FMTEK.k.postMessage(m)}catch(e){}
  try{localStorage.setItem("kulis_fm_tek",JSON.stringify(m))}catch(e){}// BroadcastChannel olmayan eski tarayıcılar için
}
function fmTekGeldi(m){try{
  if(!m||m.s===FMTEK.id||(m.t!=="basla"&&m.t!=="dur"))return;
  const a=FM.ses,sesVar=a&&!a.paused;
  if(FM.caliyor||FM.yukleniyor||sesVar)fmKes();
}catch(e){}}
if(FMTEK.k)FMTEK.k.onmessage=e=>fmTekGeldi(e.data);
addEventListener("storage",e=>{if(e.key!=="kulis_fm_tek"||!e.newValue)return;try{fmTekGeldi(JSON.parse(e.newValue))}catch(er){}});
{const c=fmCal;fmCal=function(){fmTekGonder("basla");return c.apply(this,arguments)}}
{const d=fmDurdur;fmDurdur=function(){fmTekGonder("dur");return d.apply(this,arguments)}}
