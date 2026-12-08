/* ============ MESAJ SESİ ("Tık tık") ============
   Kulis ekranda açıkken (akış, keşfet, profil, mesaj listesi, başka bir sohbet) yeni mesaj ya da mesaj isteği gelince
   kısa iki notalı "tık tık" çalar, Android'de minik titreşim olur. Ses dosyası yok, tarayıcıda üretilir.
   Çalmadığı durumlar: mesajı atanın sohbeti açıksa (orada ileride ayrı, daha yumuşak ses olacak), Kulis arka plandaysa
   (o zaman telefonun kendi bildirimi çalar), aramadayken, kişi sesi ayarlardan kapattıysa, kendi mesajında.
   Art arda gelen mesajlarda en fazla 1,5 saniyede bir çalar. iPhone'da telefonun sessiz anahtarına uyar.
   Ayar bu cihaza özel tutulur (sunucuya yazılmaz). */
const SES_LS="kulis_mesaj_sesi";
const sesAcik=()=>LS(SES_LS,true)!==false;
let SES_CTX=null,SES_SON=0,SES_ILK=true;const SES_GOR={};
function sesCtx(){
  const C=window.AudioContext||window.webkitAudioContext;if(!C)return null;
  if(!SES_CTX){try{if(navigator.audioSession)navigator.audioSession.type="ambient"}catch(e){}try{SES_CTX=new C()}catch(e){return null}}
  if(SES_CTX.state==="suspended")SES_CTX.resume().catch(()=>{});
  return SES_CTX;
}
// tarayıcılar ilk dokunuştan önce ses çaldırmaz: ilk dokunuşta ses motoru hazırlanır
["pointerdown","keydown"].forEach(ev=>addEventListener(ev,function ac(){if(sesAcik())sesCtx();if(SES_CTX&&SES_CTX.state==="running")removeEventListener(ev,ac,true)},{passive:true,capture:true}));
function tikTik(seviye){
  const c=sesCtx();if(!c||c.state!=="running")return false;
  const t0=c.currentTime+0.02,out=c.createGain();out.gain.value=seviye||0.32;out.connect(c.destination);
  const nota=(f,at,r)=>[[1,1],[4,.25],[10,.05]].forEach(([m,g])=>{
    const o=c.createOscillator(),gg=c.createGain(),st=t0+at,bit=st+9.2*r/Math.sqrt(m);
    o.type="sine";o.frequency.value=f*m;
    gg.gain.setValueAtTime(0.0001,st);gg.gain.linearRampToValueAtTime(g,st+0.003);gg.gain.exponentialRampToValueAtTime(0.0001,bit);
    o.connect(gg);gg.connect(out);o.start(st);o.stop(bit+0.02);
  });
  nota(1318.5,0,0.07);nota(1760,0.095,0.08);
  return true;
}
function mesajSesiCal(){
  const simdi=Date.now();if(simdi-SES_SON<1500)return;SES_SON=simdi;
  if(!tikTik())return;
  try{navigator.vibrate&&navigator.vibrate(18)}catch(e){}
  if(!LS("kulis_ses_not",0)){LSset("kulis_ses_not",1);setTimeout(()=>{try{toast("Mesaj sesini Ayarlar › Bildirimler'den kapatabilirsin")}catch(e){}},700)}
}
// sohbet listesi her güncellendiğinde çağrılır (38-perde.js): yeni gelen mesajı bulur
function mesajSesiKontrol(list,me,acikId){
  let cal=false;const simdi=Date.now();
  for(const c of list||[]){
    const t=c.lastAt||0,once=SES_GOR[c.id];SES_GOR[c.id]=Math.max(once||0,t);
    if(SES_ILK)continue;
    if(!c.lastBy||c.lastBy===me||t<=(once||0))continue;
    if(simdi-t>60000)continue;          // eski mesaj (bağlantı yeni kurulduysa topluca gelenler) çalmaz
    if(c.id===acikId)continue;          // o sohbet açık: sohbet içi ses şimdilik yok
    cal=true;
  }
  SES_ILK=false;
  if(!cal||!sesAcik()||document.visibilityState!=="visible")return;
  try{if(typeof CALL!=="undefined"&&CALL&&CALL.id)return}catch(e){}
  mesajSesiCal();
}
// Ayarlar › Bildirimler: "Mesaj sesi" düğmesi (bu cihaza özel)
{
  const ss0=showSettings;
  showSettings=function(){
    const r=ss0.apply(this,arguments);
    try{
      const yer=$('#sheet [data-set="onizlemeGizle"]');if(!yer||$("#sesSet"))return r;
      yer.insertAdjacentHTML("afterend",`<button class="set-row" id="sesSet" role="switch" aria-checked="${sesAcik()}"><span><b>Mesaj sesi</b><small>Kulis açıkken mesaj gelince kısa bir ses çalar. Bu ayar sadece bu cihaz için geçerli.</small></span><i class="tgl"><i></i></i></button>`);
      $("#sesSet").onclick=e=>{const b=e.currentTarget,on=b.getAttribute("aria-checked")!=="true";b.setAttribute("aria-checked",on);LSset(SES_LS,on);if(on){sesCtx();setTimeout(()=>tikTik(),60)}};
    }catch(e){}
    return r;
  };
}
