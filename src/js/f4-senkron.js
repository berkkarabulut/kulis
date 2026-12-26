/* ============ CİHAZLAR ARASI AYNI (22 Aralık 2026) ============
   Şikâyet: "itirafı beğeniyorum, başka cihazdan girince gözükmeyebiliyor". Sebepler:
   (1) Tepkinin sunucuya yazılması başarısız olunca (iki cihaz çakışınca ya da internet tekleyince) bu cihazda yine basılı kalıyordu.
   (2) "Ben buna basmış mıydım" her itiraf için oturumda bir kez soruluyordu: cevap gelmezse bir daha sorulmuyor, site açıkken
       öbür cihazda yapılan değişiklik görünmüyordu. */
/* ---- tepki yaz: son istenen hâl sunucuya yazılana kadar denenir, olmazsa ekran sunucudaki hâle döner ---- */
const TEPKI_YAZ={};// itiraf -> {sunucu, istenen, is}
const TEPKI_HABER=new Set();
function tepkiSec(id,k){
  const T=TEPKI_YAZ[id]||(TEPKI_YAZ[id]={});
  if(!T.is)T.sunucu=state.react[id]||null;
  T.istenen=state.react[id]=state.react[id]===k?null:k;
  if(!T.is)tepkiYazCalis(id,T);
}
async function tepkiYazCalis(id,T){
  T.is=true;let deneme=0;
  try{while(T.istenen!==T.sunucu){
    const nk=T.istenen,ok=T.sunucu;
    try{await KDB.react(id,nk,ok);T.sunucu=nk;deneme=0;
      const pp=(R.mapped||[]).find(x=>x.id===id);if(nk&&!ok&&pp&&pp.u!=="me"&&!pp.anon&&!TEPKI_HABER.has(id)){TEPKI_HABER.add(id);KDB.notify(pp.uid,"react",REACT_BILDIRIM[nk],{post:id})}
    }catch(e){
      deneme++;let g;try{g=await KDB.benimTepkim(id)}catch(x){g=undefined}
      if(g!==undefined)T.sunucu=g||null;// öbür cihaz değiştirmiş olabilir: gerçek hâlden devam
      if(deneme>=3){if(T.istenen!==T.sunucu){T.istenen=T.sunucu;state.react[id]=T.sunucu;try{saveData()}catch(x){}toast("Tepkin kaydedilemedi, tekrar dene");tepkiCiz(id)}break}
      await new Promise(r=>setTimeout(r,500*deneme));
    }}}
  finally{T.is=false;T.bitti=Date.now();state.react[id]=T.sunucu;try{saveData()}catch(x){}
    TS.bekleyen.add(id);tepkiSorPlan(4500)}// öbür cihazda da birkaç saniye içinde basılmış olabilir
}
function tepkiCiz(id){try{if($("#scrim").classList.contains("open")){if(CM_DUR&&CM_DUR.id===id&&$("#cmIn"))showPost(id)}else if(state.me)render()}catch(e){}}

/* ---- tepkilerimi oku: itirafın tepki sayısı her değiştiğinde (öbür cihazda basmış olabilirim) o itiraf için yeniden sorulur ---- */
const TEPKI_SORULDU=new Map();// itiraf -> sorulduğu andaki sayılar
const TS={bekleyen:new Set(),t:0,ara:0,is:false};
// Sadece ekrana çizilmiş itiraflar sorulur (24 Aralık 2026): her açılışta 150 itirafın hepsi tek tek soruluyordu, her soru para yazıyor.
// Kaydırdıkça, itiraf ya da profil açılınca yeni çizilenler de sorulur. Çizilmemiş itirafın sayısı değişirse çizildiği an sorulur.
function tepkilerimiYukle(list){
  if(!REMOTE||!KDB.benimTepkim||!R.uid)return;
  TS.liste=new Map();list.forEach(p=>{if(p&&p.id)TS.liste.set(p.id,p)});tepkiGorunen()}
function tepkiGorunen(){
  if(!TS.liste||!REMOTE||!window.KDB||!KDB.benimTepkim||!R.uid)return;
  const ids=new Set();document.querySelectorAll("#view [data-react],#view [data-alkis],#sheet [data-react],#sheet [data-alkis]").forEach(e=>ids.add((e.dataset.react||e.dataset.alkis).split(":")[0]));
  const l=[];ids.forEach(id=>{const p=TS.liste.get(id)||(R.mapped||[]).find(x=>x.id===id);if(p)l.push(p)});
  if(l.length)tepkiSorListe(l)}
{let t=0;const g=new MutationObserver(()=>{if(TS.liste&&!t)t=setTimeout(()=>{t=0;try{tepkiGorunen()}catch(e){console.warn("tepkiGorunen",e)}},150)});
  [$("#view"),$("#sheet")].forEach(e=>{if(e)g.observe(e,{childList:true,subtree:true})})}
function tepkiSorListe(list){
  let ilk=false;
  list.forEach(p=>{if(!p||!p.id)return;const s=JSON.stringify(p.r||{});if(TEPKI_SORULDU.get(p.id)===s)return;
    const T=TEPKI_YAZ[p.id];if(T&&(T.is||Date.now()-(T.bitti||0)<4000)){TEPKI_SORULDU.set(p.id,s);tepkiSonraSor(p.id);return}// büyük ihtimalle bu cihazdaki tepkim; öbür cihaz da olabilir, biraz sonra yine de sorulur
    if(!TEPKI_SORULDU.has(p.id))ilk=true;TEPKI_SORULDU.set(p.id,s);TS.bekleyen.add(p.id)});
  if(TS.bekleyen.size)tepkiSorPlan(ilk?0:2000);
  alkisSor(list);
}
// Tepkimden sonraki 4 saniyede gelen değişiklik benimki sanılıp geçiliyordu; öbür cihaz tam o arada geri aldıysa tepki burada basılı
// kalıyordu (24 Aralık 2026). Son değişiklikten 4,5 saniye sonra o itiraf bir kez daha sorulur.
const TEPKI_SONRA={};
function tepkiSonraSor(id){clearTimeout(TEPKI_SONRA[id]);TEPKI_SONRA[id]=setTimeout(()=>{delete TEPKI_SONRA[id];TS.bekleyen.add(id);tepkiSorPlan(100)},4500)}
function tepkiSorPlan(ms){clearTimeout(TS.t);TS.t=setTimeout(tepkiSor,ms)}
async function tepkiSor(){
  if(TS.is||document.hidden||!TS.bekleyen.size||!R.uid)return;TS.is=true;const uid=R.uid;let degisti=false,olmadi=false;
  try{while(TS.bekleyen.size&&!olmadi){
    const ids=[...TS.bekleyen].slice(0,40);ids.forEach(id=>TS.bekleyen.delete(id));
    const sonuc=await Promise.all(ids.map(id=>KDB.benimTepkim(id).then(k=>[id,k||null]).catch(()=>[id,undefined])));
    if(R.uid!==uid)return;
    sonuc.forEach(([id,k])=>{if(k===undefined){TS.bekleyen.add(id);olmadi=true;return}
      if(TEPKI_YAZ[id]&&TEPKI_YAZ[id].is)return;if((state.react[id]||null)!==k){state.react[id]=k;degisti=true}});
  }}finally{TS.is=false}
  if(degisti){try{saveData()}catch(e){}if(!$("#scrim").classList.contains("open")||!R.cmPid)rerender();else tepkiPencere()}
  if(olmadi){TS.ara=Math.min(120e3,(TS.ara||4000)*2);tepkiSorPlan(TS.ara)}else TS.ara=0;
}
// açık itiraf penceresi baştan çizilmez (yorum yazılıyor olabilir), sadece tepki satırı yenilenir; akıştaki kart pencere kapanınca
function tepkiPencere(){
  TS.ciz=true;const k=$("#sheet .it .reacts"),b=k&&k.querySelector("[data-react]");if(!b||k.querySelector(".r-balon"))return;
  const id=b.dataset.react.split(":")[0],p=typeof postBul==="function"?postBul(id):null;if(p)k.innerHTML=tepkiSatiri(p,state.react[id])+(typeof alkisButon==="function"?alkisButon(p):"")}
{const csT=closeSheet;closeSheet=function(){const r=csT.apply(this,arguments);if(TS.ciz){TS.ciz=false;setTimeout(()=>{if(state.me)rerender()},0)}return r}}
addEventListener("online",()=>{if(TS.bekleyen.size)tepkiSorPlan(500)});
document.addEventListener("visibilitychange",()=>{if(!document.hidden&&TS.bekleyen.size)tepkiSorPlan(800)});

/* ---- alkışladıklarım: alkış sayısı değişen itiraflarda kendi kaydım okunur ---- */
const ALK_SOR=new Map();
async function alkisSor(list){
  if(!KDB.benimAlkisim)return;const l=[];
  list.forEach(p=>{const al=typeof p.al==="number"?p.al:0;if(!al||p.uid===R.uid||ALK_SOR.get(p.id)===al)return;ALK_SOR.set(p.id,al);if(ALK.bekle[p.id])return;l.push(p.id)});
  for(let i=0;i<l.length;i+=30)await Promise.all(l.slice(i,i+30).map(id=>KDB.benimAlkisim(id).then(n=>{if(typeof n!=="number"||ALK.bekle[id])return;const v=alkVerdim();if((v[id]||0)===n)return;if(n)v[id]=n;else delete v[id];alkKaydet();alkCiz(id)})
    .catch(e=>{if(!(e&&e.code==="permission-denied"))ALK_SOR.delete(id)})));
}

/* ---- hesaba bağlı küçük kayıtlar: zilde görülenler, gizlediğin (şikâyet ettiğin) içerikler, izlediğin hikâyeler ---- */
const SNK={son:null,bekle:{},t:0};
function senkronYaz(d){
  if(!REMOTE||typeof R==="undefined"||!R.uid||!window.KDB||!KDB.senkronYaz)return;
  const s=SNK.son||{},b=SNK.bekle;
  if(d.zil&&d.zil>Math.max(s.zil||0,b.zil||0))b.zil=d.zil;
  for(const k of ["gizli","hk"])if(d[k]){const v=new Set(s[k]||[]),y=d[k].filter(x=>!v.has(x));if(y.length)b[k]=[...new Set([...(b[k]||[]),...y])]}
  if(!Object.keys(b).length)return;
  clearTimeout(SNK.t);SNK.t=setTimeout(()=>{const g=SNK.bekle;SNK.bekle={};Promise.resolve(KDB.senkronYaz(g)).catch(e=>console.warn("senkron",e&&e.code))},700);
}
// şikâyet edilen içerik bir daha gösterilmez. Yorum sırasıyla değil kimliğiyle saklanır: araya yorum silinince başka yorum gizleniyordu
function icerikGizle(key){
  let k=key;if(key.startsWith("c:")){const[,pid,i]=key.split(":"),p=typeof postBul==="function"?postBul(pid):null,c=p&&p.cm[+i];if(c&&c.id&&REMOTE)k="ci:"+c.id}
  state.hidden.add(k);if(/^(p|ci):/.test(k))senkronYaz({gizli:[k]})}
function senkronGeldi(d){
  SNK.son=d||{};let ciz=false;
  (SNK.son.gizli||[]).forEach(k=>{if(!state.hidden.has(k)){state.hidden.add(k);ciz=true}});
  if((SNK.son.zil||0)>ZIL_SON){ZIL_SON=SNK.son.zil;ciz=true}
  try{const g=hkGorOku(),y=(SNK.son.hk||[]).filter(x=>!g.has(x));if(y.length){localStorage.setItem("kulis_hk_gor",JSON.stringify([...g,...y].slice(-300)));ciz=true}}catch(e){}
  if(ciz&&state.me)rerender();
}
{const rsS=remoteStartListeners;remoteStartListeners=function(){const ilk=!R.started,r=rsS.apply(this,arguments);
  if(ilk&&KDB.listenSenkron)try{KDB.listenSenkron(senkronGeldi);
    setTimeout(()=>{try{const h=[...hkGorOku()].slice(-100);if(h.length)senkronYaz({hk:h})}catch(e){}},6000)// bu cihazda daha önce izlenenler
  }catch(e){}return r}}

/* ---- profilim başka cihazda değişti: canlı üye listesinde kendi satırım da gelir ---- */
function profilSenkron(list,kopya){try{
  if(kopya)return;// cihazdaki eski kopya, sunucudan gelen yeni profili geri almasın
  const u=state.me&&R.syncedMe&&list.find(x=>x.id===R.uid);if(!u||!u.n)return;
  const m=state.me,sim=JSON.stringify({n:m.n,c:m.c,bio:m.bio,photo:m.photo,banner:m.banner,g:m.g});
  if(sim!==R.syncedMe||$("#scrim").classList.contains("open"))return;// burada kaydedilmemiş değişiklik ya da açık düzenleme var
  const y=meFrom({...u},null),fark=["n","c","bio","ilgi","sarki","photo","banner","dg"].filter(k=>JSON.stringify(m[k])!==JSON.stringify(y[k]));
  if(Array.isArray(u.niyet)&&JSON.stringify(u.niyet)!==JSON.stringify(m.niyet||[])){m.niyet=niyetTemiz(u.niyet);fark.push("niyet")}
  if(!fark.length)return;
  fark.forEach(k=>{if(k!=="niyet")m[k]=y[k]});
  R.syncedMe=JSON.stringify({n:m.n,c:m.c,bio:m.bio,photo:m.photo,banner:m.banner,g:m.g});
  try{const h=hizliOku(R.uid);if(h)hizliYaz({...h.pub,...u},h.priv)}catch(e){}// bir sonraki anında açılış da yeni hâliyle
  if(state.tab==="ben")render();
}catch(e){console.warn("profilSenkron",e)}}

/* ---- başka cihazda kaydırdığım kartlar: uygulamaya dönünce ve Keşfet açılınca sadece yeni olanlar okunur ---- */
{let is=false;const taze=()=>{if(is||!REMOTE||!window.KDB||!R.uid||!R.hafta||!R.haftaTs||document.hidden||Date.now()-R.haftaTs<60e3)return;
    is=true;const t=Date.now(),once=R.haftaTs;KDB.kaydirdiklarim(once-30e3).then(s=>{R.haftaTs=t;let y=0;(s||[]).forEach(id=>{if(!R.hafta.has(id)){R.hafta.add(id);y++}});
      if(y&&state.tab==="kesfet"&&document.querySelector("#deck")&&!sw.busy&&!document.querySelector(".swc.drag"))vEsles()}).catch(()=>{}).finally(()=>{is=false})};
  document.addEventListener("visibilitychange",()=>{if(!document.hidden)setTimeout(taze,1500)});
  const vkS=vKesfet;vKesfet=function(){const r=vkS.apply(this,arguments);taze();return r}}
