/* ============ GÖRDÜĞÜM GÖRÜLMÜŞ KALSIN (24 Aralık 2026) ============
   Şikâyet (Berk): "Bildirimleri zamanında okudum ama her girdiğimde yine gösteriyor. Çok önce açılan perdenin ya da eşleşmenin
   animasyonu bir anda çıkıyor." Sebepler:
   1) İçinde mesaj olmayan eşleşmeye bakınca "gördüm" bilgisi sadece o cihazda kalıyordu, öbür cihazda hep 1 görünüyordu.
      Artık her sohbette en son görülen an hesaba yazılır (users/{ben}/sohbetAyar/{sohbet}.g). Sadece sahibi okur: okundu bilgisini
      kapatmış üyede de çalışır, karşı tarafa bir şey göstermez. Değer sohbetin sunucudaki lastAt'idir, cihaz saati karışmaz.
   2) Sohbet kapandıktan sonra düşen mesaj bildirimi, okunmuş sohbeti yine okunmamış gösteriyordu.
   3) Perde animasyonu: cihazdaki eski kopyadan sonra sunucudan gelen haftalar önceki açılış "yeni" sayılıyordu.
      İzlenen son açılış hesaba yazılır (senkron/ana.pz); 24 saatten eski ya da başka cihazda izlenmiş perde sessizce açılır.
   4) Beğeninin cevabı uygulamadan çıkıp dönünce gelirse eşleşme ekranı alakasız anda açılıyordu.
   Test: tests/site/gorulen.mjs */
const GRL={yaz:{},t:0,okt:0,eski:new Set(),dm:{},gizli:0,bas:Date.now()};
document.addEventListener("visibilitychange",()=>{if(document.hidden){GRL.gizli=Date.now();gorduGonder()}});
addEventListener("pagehide",()=>gorduGonder());

/* ---- sohbet görüldü ---- */
const gorduZaman=c=>c&&c.id?Math.max(GRL.yaz[c.id]||0,+sAyar(c.id).g||0):0;
const sohbetGordumMu=c=>!!(c&&c.lastAt&&gorduZaman(c)>=c.lastAt);
function gorduYaz(cid,ts){if(!(ts>0)||(GRL.yaz[cid]||0)>=ts||(+sAyar(cid).g||0)>=ts)return;GRL.yaz[cid]=ts;GRL.gonder=GRL.gonder||{};GRL.gonder[cid]=ts;clearTimeout(GRL.t);GRL.t=setTimeout(gorduGonder,1200)}
function gorduGonder(){
  clearTimeout(GRL.t);const g=GRL.gonder;if(!g||!REMOTE||!window.KDB||!KDB.sohbetAyar)return;GRL.gonder=null;
  Object.keys(g).forEach(cid=>Promise.resolve(KDB.sohbetAyar(cid,{g:Math.round(g[cid])})).catch(e=>{if(GRL.yaz[cid]===g[cid])delete GRL.yaz[cid];console.warn("gordu",e&&e.code)}))}
// ekranda açık duran sohbet
function gorduBak(){try{
  if(!REMOTE||!state.me||document.hidden||openIdx<0||!$("#chat").classList.contains("open"))return;
  const c=state.chats[openIdx];if(c&&c.id&&c.lastBy&&c.lastBy!==R.uid&&c.lastAt)gorduYaz(c.id,c.lastAt)}catch(e){}}
{const dcG=drawChat;drawChat=function(){const r=dcG.apply(this,arguments);gorduBak();return r}}
{const ocG=openChat;openChat=function(){const r=ocG.apply(this,arguments);gorduBak();return r}}
{const ccG=closeChat;closeChat=function(){const r=ccG.apply(this,arguments);gorduGonder();return r}}
document.addEventListener("visibilitychange",()=>{if(!document.hidden)gorduBak()});

{const soG=sohbetOkunmamis;sohbetOkunmamis=function(c){
  if(sohbetGordumMu(c))return false;
  // hesaptaki kayıt gelmeden boş eşleşmeye "1" yazılıp hemen silinmesin
  if(REMOTE&&c&&c.last==null&&!SAYAR_GELDI&&Date.now()-GRL.bas<9000)return false;
  return soG.apply(this,arguments)}}
{const osG=okunmamisSayi;okunmamisSayi=function(c){return sohbetGordumMu(c)?0:osG.apply(this,arguments)}}
{const zoG=zildeOkundu;zildeOkundu=function(n){
  if(zoG.apply(this,arguments))return true;
  if(!mesajBildirimi(n)||!String(n.id||"").startsWith("dm_"))return false;
  return sohbetGordumMu(state.chats.find(c=>c.id===n.id.slice(3)))}}

// çizimden sonra: (1) bu cihazda daha önce bakılmış boş eşleşmeler hesaba taşınır (2) görülmüş sohbetin geç düşen bildirimi okundu yazılır
function gorduTopla(){
  if(!REMOTE||!SAYAR_GELDI||!state.me||!window.KDB)return;
  try{const s=LS("kulis_seen",{});let n=0;
    state.chats.forEach(c=>{if(n>=30||!c.id||c.last!=null||!c.lastAt||c.lastBy===R.uid||GRL.eski.has(c.id)||sohbetGordumMu(c))return;
      if((s[c.id]||0)>=c.lastAt){GRL.eski.add(c.id);n++;gorduYaz(c.id,c.lastAt)}})}catch(e){}
  try{const l=(state.notifs||[]).filter(x=>!x.read&&String(x.id||"").startsWith("dm_")&&GRL.dm[x.id]!==x.ts&&sohbetGordumMu(state.chats.find(c=>c.id===x.id.slice(3))));
    if(l.length){l.forEach(x=>{GRL.dm[x.id]=x.ts;x.read=true});if(KDB.markNotifsRead)KDB.markNotifsRead(l.map(x=>x.id)).catch(()=>{})}}catch(e){}
}
{const rnG=render;render=function(){const r=rnG.apply(this,arguments);clearTimeout(GRL.okt);GRL.okt=setTimeout(gorduTopla,900);return r}}

/* ---- perde animasyonu ---- */
const PRD={son:undefined,bekle:0,t:0};
const gorunurBekle=()=>document.hidden?new Promise(r=>{const f=()=>{if(!document.hidden){document.removeEventListener("visibilitychange",f);r()}};document.addEventListener("visibilitychange",f)}):Promise.resolve();
const sureli=(p,ms)=>Promise.race([p,new Promise((_,r)=>setTimeout(()=>r(new Error("sure")),ms))]);
async function perdeOynasinMi(p){
  if(p.bk)return true;// perdeyi şu an bu cihazda ben kabul ettim
  PRD.bekle++;
  try{
    await gorunurBekle();
    let son;try{son=await sureli(KDB.perdeSon(),6000)}catch(e){son=undefined}
    const yas=Date.now()-p.ts;
    if(typeof son==="number")return p.ts>son&&yas<864e5;
    return yas<6e5;// hesapta kayıt yok ya da okunamadı: sadece az önce açılan perde oynar
  }finally{PRD.bekle--;perdeZamanPlan()}
}
function perdeZamanPlan(){clearTimeout(PRD.t);PRD.t=setTimeout(perdeZamanYaz,2500)}
async function perdeZamanYaz(){
  if(!REMOTE||!R.perdeReady||PRD.bekle||document.hidden||!window.KDB||!KDB.perdeSon||!KDB.senkronYaz)return;
  const son=Math.max(1,...Object.values(R.perde).filter(p=>p.status==="acik"&&!p.bk).map(p=>p.ts||0));// hiç perde yoksa 1: "kayıt var, izlenen yok"
  if(PRD.son!=null&&PRD.son>=son)return;
  try{const v=await KDB.perdeSon();if(v!=null&&v>=son){PRD.son=v;return}await KDB.senkronYaz({pz:son});PRD.son=son}catch(e){}
}

/* ---- eşleşme ekranı: sadece beğendiğin anda ---- */
function eslesmeGoster(c,t0,geri){
  const gec=document.hidden||GRL.gizli>=t0||Date.now()-t0>2e4||$("#chat").classList.contains("open")||(!geri&&state.tab!=="kesfet");
  if(!gec){showMatch(c,geri);return}
  toast(`${(U[c.u]&&U[c.u].n)||"Biri"} ile eşleştin, Mesajlar'da seni bekliyor`)}
