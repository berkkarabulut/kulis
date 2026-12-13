/* ============ AKIŞTA KULİS FM DİNLEYEN SAYISI (13 Aralık 2026) ============
   Yöneticiler akıştaki Kulis FM hapının içinde şu an kaç kişinin dinlediğini görür (30 sn'de bir yenilenir,
   sadece akış ekrandayken ve sekme görünürken sorulur). Sayı sunucuda yönetici yetkisiyle hesaplanıyor; üyeler görmez. */
const FMSY={n:null,t:0,son:0};
const FMS_IC='<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 15v-3a8 8 0 0 1 16 0v3"/><rect x="3" y="14" width="4.5" height="6.5" rx="1.6"/><rect x="16.5" y="14" width="4.5" height="6.5" rx="1.6"/></svg>';
function fmSayiYaz(){const b=$("#fmAkis");if(!b||!R.admin)return;let s=b.querySelector(".fm-akis-n");
  if(FMSY.n==null){if(s)s.remove();return}
  if(!s){s=document.createElement("span");s.className="fm-akis-n";b.appendChild(s)}
  s.innerHTML=`${FMS_IC}<b>${FMSY.n}</b>`;s.setAttribute("aria-label",`Şu an ${FMSY.n} kişi dinliyor`);s.title=`Şu an ${FMSY.n} kişi dinliyor (sadece yöneticiler görür)`}
function fmSayiSor(){clearTimeout(FMSY.t);
  if(!(REMOTE&&R.admin&&window.KDB&&KDB.adminFmDinleyen))return;
  const sonra=()=>{FMSY.t=setTimeout(fmSayiSor,30000)};
  if(document.hidden||!$("#fmAkis")){sonra();return}
  FMSY.son=Date.now();KDB.adminFmDinleyen().then(d=>{FMSY.n=d&&typeof d.kisi==="number"?d.kisi:null;fmSayiYaz()}).catch(()=>{}).finally(sonra)}
{const hapS=fmAkisHap;fmAkisHap=function(){const r=hapS.apply(this,arguments);try{if(R.admin){fmSayiYaz();if(!FMSY.t||Date.now()-FMSY.son>35000)fmSayiSor()}}catch(e){}return r}}
document.addEventListener("visibilitychange",()=>{if(!document.hidden&&R.admin&&Date.now()-FMSY.son>30000)fmSayiSor()});
