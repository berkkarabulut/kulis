/* ============ AKIŞ SENİ TANISIN (24 Aralık 2026) ============
   Berk: "Twitter gibi yap." Eskiden her açılışta en çok tepki alan aynı itiraflar üstte duruyordu, 150 itiraftan eskisine ulaşılamıyordu.
   1) "Senin için" (eski adı Popüler, anahtarı hâlâ "populer"): konuşulan itiraf öne çıkar ama eskidikçe iner. Gördüğün, tepki verdiğin ve
      kendi itirafın geride kalır; gördüğün itirafa sonradan çok yorum geldiyse biraz geri yükselir. Aynı kişi üst üste gelmez.
      Haftanın en iyileri (2 Ocak 2027, eski "Haftanın" listesi): son 7 günün en çok tepki ve yorum alan 10 itirafından görmediklerin
      her 5 karttan birine serpilir (4., 9., 14. ...). Gördüğün bir daha öne çıkmaz.
   2) Sıra bir kez kurulur, okurken değişmez. Sayfa açılınca, aşağı çekip yenileyince, 15 dakikadan uzun ayrılıp dönünce yeniden kurulur.
      Bu arada gelen yeni itiraf en üste girer; aşağıdayken "3 yeni itiraf" butonu çıkar.
   3) Sona gelince daha eskiler yüklenir (KDB.eskiItiraflar), en başa kadar inilir. Eskiler canlı dinlenmez, Eşleş'e girmez.
   Görülenler sadece bu cihazda durur (kulis_gor), sunucuya yazılmaz. Test: tests/site/akis-sira.mjs */
const GOR={u:"",m:{},t:0,once:new Set(),kirli:false};
function gorYukle(){
  const u=(typeof R!=="undefined"&&R.uid)||"";if(GOR.u===u&&GOR.t)return;
  GOR.u=u;GOR.t=1;GOR.m={};try{const x=JSON.parse(localStorage.getItem("kulis_gor")||"null");if(x&&x.u===u&&x.m)GOR.m=x.m}catch(e){}}
function gorKaydet(){
  if(!GOR.kirli)return;GOR.kirli=false;
  let k=Object.entries(GOR.m);if(k.length>700){k=k.sort((a,b)=>b[1][0]-a[1][0]).slice(0,600);GOR.m=Object.fromEntries(k)}
  try{localStorage.setItem("kulis_gor",JSON.stringify({u:GOR.u,m:GOR.m}))}catch(e){}}
function gorEkle(id){const p=akPost(id);gorYukle();GOR.m[id]=[Math.round(Date.now()/1000),p?cmN(p):0];GOR.kirli=true}
const akPost=id=>(typeof allPosts==="function"?allPosts():[]).find(p=>p.id===id);
// ekranda yarısından çoğu iki ölçüm (yaklaşık 1,5 sn) üst üste duran itiraf görülmüş sayılır; hızlı kaydırıp geçilen sayılmaz
setInterval(()=>{try{
  if(document.hidden||!state.me||state.tab!=="akis"||$("#scrim").classList.contains("open")||$("#chat").classList.contains("open")){GOR.once.clear();return}
  const H=innerHeight,su=new Set();
  for(const e of document.querySelectorAll("#view article.it")){const r=e.getBoundingClientRect();if(r.bottom<60)continue;if(r.top>H)break;
    const g=Math.min(r.bottom,H-70)-Math.max(r.top,60);if(g>=r.height*.55||g>=H*.45){const id=akKimlik(e);if(id)su.add(id)}}
  su.forEach(id=>{if(GOR.once.has(id)&&!GOR.m[id])gorEkle(id)});GOR.once=su;gorKaydet();
}catch(e){}},750);
{const spG=showPost;showPost=function(id){try{gorEkle(id);if(REMOTE&&window.KDB&&KDB.eskiTazele)KDB.eskiTazele(id)}catch(e){}return spG.apply(this,arguments)}}

/* ---- puan ve sıra ---- */
const SIRA={yer:null,ust:0,alt:0,feat:null,sort:"",ilk:0,bilinen:new Set()};
const akYas=p=>p.ts?Math.max(0,(Date.now()-p.ts)/36e5):24;
const akIlgi=p=>reactTotal(p)+1.5*cmN(p)+.3*Math.min(20,+p.al||0);
function akPuan(p){
  const h=akYas(p);let s=(akIlgi(p)+3)/Math.pow(h+4,1.1);
  if(p.u==="me")return h<.5?1e6-h:s*.15;
  const g=GOR.m[p.id];
  if(state.react[p.id])s*=.1;else if(g)s*=cmN(p)-(g[1]||0)>=3?.5:.12;
  return s}
function akHafta(list){
  const puan=p=>reactTotal(p)*2+cmN(p);
  return list.filter(p=>p.ts&&Date.now()-p.ts<7*864e5&&puan(p)>=6).sort((a,b)=>puan(b)-puan(a)).slice(0,10).filter(p=>p.u!=="me"&&!GOR.m[p.id]&&!state.react[p.id]).map(p=>p.id)}
function akSiraKur(list){
  gorYukle();SIRA.yer=new Map();SIRA.ust=0;SIRA.feat=null;
  const l=list.map(p=>({p,s:akPuan(p)})).sort((a,b)=>b.s-a.s||(b.p.ts||0)-(a.p.ts||0));
  // "Bugün en çok sarılan": gerçekten son 24 saatin itirafı ve daha görmediğin; yoksa hiç çıkmaz
  if(state.cat==="hepsi"&&l.length>2){let f=null;for(const {p} of l){if(p.u==="me"||GOR.m[p.id]||state.react[p.id]||(p.ts&&akYas(p)>24)||reactTotal(p)<3)continue;if(!f||reactTotal(p)>reactTotal(f))f=p}SIRA.feat=f&&f.id}
  // aynı kişi art arda gelmesin: son üç itirafta adı geçen varsa sıradaki ilk başka kişi öne alınır (en fazla 12 kişi ileri bakılır)
  const kim=x=>x.p.anon||x.p.u==="me"?null:x.p.u,son=[],hafta=akHafta(list).filter(id=>id!==SIRA.feat);let i=0;
  while(l.length){let k=0;while(k<12&&k<l.length&&kim(l[k])&&son.includes(kim(l[k])))k++;if(k>=l.length||k>=12)k=0;
    if(i%5===3)for(const id of hafta){const j=l.findIndex(x=>x.p.id===id);if(j>=0&&!(kim(l[j])&&son.includes(kim(l[j])))){k=j;break}}
    const [x]=l.splice(k,1);SIRA.yer.set(x.p.id,i++);son.push(kim(x));if(son.length>3)son.shift()}
  SIRA.alt=i}
// list: çizilecek itiraflar. Dönen: {list, feat}. Kurulu sıra korunur; yeni gelen en üste, sonradan yüklenen eski en alta eklenir.
function akSirala(list){
  // açılışta önce cihazdaki kopya, birkaç saniye sonra sunucudaki hâli gelir: yeni itiraf geldiyse sıra bir daha kurulur (beğenince kart yerinden oynamaz)
  if(!SIRA.ilk&&list.length)SIRA.ilk=Date.now();
  if(!SIRA.yer||SIRA.sort!==state.sort||(Date.now()-SIRA.ilk<8000&&scrollY<200&&list.some(p=>!SIRA.yer.has(p.id))))akSiraKur(list);SIRA.sort=state.sort;
  const yeni=list.filter(p=>!SIRA.yer.has(p.id)),eski=x=>REMOTE&&window.KDB&&KDB.akisEskiMi&&KDB.akisEskiMi(x.id)===true;
  yeni.filter(p=>!eski(p)).sort((a,b)=>(a.ts||0)-(b.ts||0)).forEach(p=>SIRA.yer.set(p.id,--SIRA.ust));
  yeni.filter(eski).sort((a,b)=>(b.ts||0)-(a.ts||0)).forEach(p=>SIRA.yer.set(p.id,SIRA.alt++));
  list=[...list].sort((a,b)=>SIRA.yer.get(a.id)-SIRA.yer.get(b.id));
  const i=SIRA.feat?list.findIndex(p=>p.id===SIRA.feat):-1;
  return {list,feat:i>=0?list.splice(i,1)[0]:null}}
function akSiraSifirla(){SIRA.yer=null}
{const srH=softRefresh;softRefresh=function(){akSiraSifirla();return srH.apply(this,arguments)}}
{let g=0;document.addEventListener("visibilitychange",()=>{if(document.hidden){g=Date.now();gorKaydet();return}
  if(!g||Date.now()-g<15*60e3||state.tab!=="akis"||scrollY>400)return;akSiraSifirla();if(state.me&&!$("#scrim").classList.contains("open"))render()})}
addEventListener("pagehide",gorKaydet);

/* ---- aşağıdayken gelen yeni itiraf sayısı ---- */
const akMisafir=()=>typeof MSF!=="undefined"&&MSF.on;
function akYeniKapat(){const b=$("#akYeni");if(b)b.remove()}
function akYeniBak(){
  if(state.tab!=="akis"||akMisafir()||!REMOTE||scrollY<600||(typeof ARA==="string"&&ARA)){akYeniKapat();return}
  const n=akListe().filter(p=>p.u!=="me"&&!SIRA.bilinen.has(p.id)&&!(KDB.akisEskiMi&&KDB.akisEskiMi(p.id)===true)).length;
  if(!n){akYeniKapat();return}
  let b=$("#akYeni");if(!b){b=document.createElement("button");b.id="akYeni";b.type="button";b.className="ak-yeni";b.setAttribute("aria-live","polite");document.body.appendChild(b);
    b.onclick=()=>{akYeniKapat();try{track("akis_yeni")}catch(e){}scrollTo({top:0,behavior:"instant"});AKC.n=AKC.PARCA;vAkis()}}
  const t=document.querySelector(".top"),alt=t?t.getBoundingClientRect().bottom:0;b.style.top=Math.max(0,alt)+12+"px";
  b.textContent=n>99?"99+ yeni itiraf":n+" yeni itiraf"}
{const ayH=akYama;akYama=function(){const r=ayH.apply(this,arguments);try{akYeniBak()}catch(e){}return r}}
addEventListener("scroll",()=>{if($("#akYeni")&&(scrollY<600||state.tab!=="akis"))akYeniKapat()},{passive:true});
{const rnH=render;render=function(){const r=rnH.apply(this,arguments);if(state.tab!=="akis")akYeniKapat();return r}}

/* ---- sona gelince daha eskiler ---- */
const AKESK={is:false,bitti:false,hata:false};
const eskAcik=()=>REMOTE&&!!state.me&&!akMisafir()&&!!R.postsHam&&!!window.KDB&&!!KDB.eskiItiraflar&&state.tab==="akis";
function eskCiz(){
  const son=$("#view #akSon");if(!son)return;let k=$("#akEski");
  if(!eskAcik()||AKC.kalan.length||(!akListe().length&&AKESK.bitti)){if(k)k.remove();return}
  if(!k){k=document.createElement("div");k.id="akEski";k.className="ak-eski";son.after(k)}
  const ara=typeof ARA==="string"&&ARA;
  k.innerHTML=AKESK.bitti?`<p>${ara?"Bütün itiraflara bakıldı.":"En başa geldin, bütün itiraflar bu kadar."}</p>`
    :AKESK.is?'<span class="ak-don" aria-hidden="true"></span><p role="status">Daha eski itiraflar geliyor</p>'
    :`${AKESK.hata?"<p>Eski itiraflar yüklenemedi, internetine bak.</p>":""}<button type="button" class="btn line">${AKESK.hata?"Tekrar dene":ara?"Daha eskilerde de ara":"Daha eski itiraflar"}</button>`;
  const b=k.querySelector("button");if(b)b.onclick=()=>eskiGetir(true)}
async function eskiGetir(elle){
  if(AKESK.is||AKESK.bitti||!eskAcik()||(AKESK.hata&&!elle))return;
  const ara=typeof ARA==="string"&&ARA;if(ara&&!elle)return;// aramada kendiliğinden bütün geçmişi okumasın
  AKESK.is=true;AKESK.hata=false;eskCiz();
  try{let eklenen=0;
    for(let i=0;i<4&&!eklenen;i++){const r=await KDB.eskiItiraflar(ara?90:30);
      if(!r||!Array.isArray(r.idler)){AKESK.bitti=true;break}
      AKESK.bitti=!!r.bitti;const v=new Set([...document.querySelectorAll("#view article.it")].map(akKimlik).concat(AKC.kalan.map(p=>p.id))),ids=new Set(r.idler);
      const l=akListe().filter(p=>ids.has(p.id));eklenen=l.length;const ek=l.filter(p=>!v.has(p.id));
      if(ek.length&&state.tab==="akis"){if(state.sort==="populer"&&SIRA.yer)ek.forEach(p=>{if(!SIRA.yer.has(p.id))SIRA.yer.set(p.id,SIRA.alt++)});ek.forEach(p=>SIRA.bilinen.add(p.id));AKC.kalan.push(...ek)}
      if(AKESK.bitti)break}
  }catch(e){AKESK.hata=true;console.warn("eskiItiraflar",e&&e.code)}
  finally{AKESK.is=false}
  if(state.tab==="akis"){akYetis();eskCiz()}}
addEventListener("scroll",()=>{if(state.tab!=="akis"||AKC.kalan.length||AKESK.is||AKESK.bitti)return;
  if(scrollY>300&&document.documentElement.scrollHeight-scrollY-innerHeight<1800)eskiGetir()},{passive:true});
{const adH=akDevamEkle;akDevamEkle=function(){const r=adH.apply(this,arguments);if(r&&!AKC.kalan.length)eskCiz();return r}}
{const vaH=vAkis;vAkis=function(){const r=vaH.apply(this,arguments);try{if(!AKC.kirli)SIRA.bilinen=new Set(akListe().map(p=>p.id));eskCiz();if(scrollY<600)akYeniKapat()}catch(e){}return r}}
// eskiler Eşleş kartlarına karışmaz: deste eskisi gibi son itiraflardan kurulur
{const spH=swipePool;swipePool=function(){const l=spH.apply(this,arguments);return REMOTE&&window.KDB&&KDB.akisEskiMi?l.filter(c=>KDB.akisEskiMi(c.id)!==true):l}}
// eski itirafta tepki, yorum, alkış, düzenleme ve silmeden sonra kart yeniden okunur
{const rsH=remoteStartListeners;remoteStartListeners=function(){const ilk=!R.started,r=rsH.apply(this,arguments);
  if(ilk&&KDB.eskiTazele)["react","addComment","anonYorum","deleteComment","itirafAlkis","editPost","deletePost","icerikKaldir"].forEach(ad=>{const f=KDB[ad];if(typeof f!=="function")return;
    KDB[ad]=function(a){const s=f.apply(KDB,arguments),id=typeof a==="string"?a:a&&a.pid;if(id){if(ad==="react"&&KDB.eskiTepki)KDB.eskiTepki(id,arguments[1],arguments[2]);// sayı sunucuyu beklemeden değişir
      Promise.resolve(s).then(()=>KDB.eskiTazele(id),()=>KDB.eskiTazele(id)).catch(()=>{})}return s}});
  return r}}
