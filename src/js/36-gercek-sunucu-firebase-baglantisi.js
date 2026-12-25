/* ============ GERÇEK SUNUCU (Firebase) BAĞLANTISI ============ */
// Sadece REMOTE modda (beta adresi) çalışır. Demo sürümün davranışı değişmez.
const R={posts:[],cm:{},cmPid:null,chats:{},users:{},reports:null,admin:false,started:false,syncedMe:null,uid:null,real:{},perde:{}};
const cmN=p=>p.cmCount!=null?p.cmCount:p.cm.length;
function authorSnap(){const m=state.me;return {n:m.n,c:m.c,s:m.s,g:m.g,age:m.age,av:(m.photo&&String(m.photo).startsWith("preset:"))?m.photo:null}}
function monthTR(ts){const d=new Date(ts);return AYLAR[d.getMonth()]+" "+d.getFullYear()}
// Güvenlik: sunucudan gelen profil alanları HTML'e basılmadan önce süzülür (renk sadece #RRGGBB, görsel sadece hazır görsel)
const okRenk=v=>typeof v==="string"&&/^#[0-9A-Fa-f]{6}$/.test(v)?v:null,okGorsel=v=>typeof v==="string"&&/^preset:[a-z0-9]{1,8}$/.test(v)?avTemiz(v):null;
function temizProfil(d){d=d&&typeof d==="object"?d:{};const o={...d};o.c=okRenk(d.c);o.av=okGorsel(d.av);o.banner=okGorsel(d.banner);o.s=(typeof d.s==="string"&&Z[d.s])?d.s:null;o.g=["Kadın","Erkek","Belirtmeyeyim"].includes(d.g)?d.g:null;o.age=typeof d.age==="string"?d.age.slice(0,8):null;o.n=typeof d.n==="string"?d.n.slice(0,20):null;o.bio=typeof d.bio==="string"?d.bio.slice(0,120):null;return o}
/* kopya=true: itiraf/yorum içine yazıldığı anda kopyalanan yazar bilgisi (ad, avatar). Kişi sonradan adını değiştirmiş olabilir,
   o yüzden üyenin kendi kaydı (users) bir kez geldiyse kopya onun üstüne yazmaz; sadece henüz hiç bilgi yokken boşluğu doldurur. */
function putUser(uid,d,kopya){if(!uid||uid===R.uid)return;d=temizProfil(d);const o=U[uid]||{};
  if(kopya&&o._tam)return;if(!kopya&&d&&d.n)o._tam=true;const rl=R.real&&R.real[uid];if(rl){o.realAv=rl.av||null;o.realBn=rl.banner||null}U[uid]=Object.assign(o,{n:d.n||o.n||"kullanıcı",s:d.s||o.s||"koc",age:d.age||o.age||"",g:d.g||o.g||"Belirtmeyeyim",c:d.c||o.c||"#7CC4FF",bio:d.bio!=null?d.bio:(o.bio||""),photo:d.av||o.photo,banner:d.banner||o.banner,since:d.createdAt?monthTR(d.createdAt.toMillis?d.createdAt.toMillis():d.createdAt):(o.since||""),katilis:d.createdAt?(d.createdAt.toMillis?d.createdAt.toMillis():+d.createdAt)||o.katilis||0:(o.katilis||0),stat:o.stat||[0,0,0],dg:d.dg!=null?!!d.dg:!!o.dg,ls:Math.max(o.ls||0,typeof d.lastSeen==="number"?d.lastSeen:(d.lastSeen&&d.lastSeen.toMillis?d.lastSeen.toMillis():0))})}
// Üye listesi en yeni 200 kişiyi dinler; dışında kalanların güncel adı/avatarı kendi kaydından bir kez çekilir
const UT={bekle:new Set(),istendi:new Set(),zm:0,n:0};
function uyeTazele(uid){if(!uid||uid==="anon"||UT.istendi.has(uid)||typeof KDB==="undefined"||!KDB.userPub)return;UT.istendi.add(uid);UT.bekle.add(uid);clearTimeout(UT.zm);UT.zm=setTimeout(uyeTazeleGonder,400)}
function uyeTazeleGonder(){
  // akış artık üye listesinden önce geliyor: liste gelmeden tek tek sormak yüzlerce gereksiz okuma olurdu. Liste (en fazla 20 sn) beklenir, listede olanlar sorulmaz.
  if(R.uid&&!(R.usersRaw||[]).length&&UT.n++<20){clearTimeout(UT.zm);UT.zm=setTimeout(uyeTazeleGonder,1000);return}
  UT.bekle.forEach(u=>{if(U[u]&&U[u]._tam)UT.bekle.delete(u)});if(!UT.bekle.size)return;
  const l=[...UT.bekle].slice(0,40);l.forEach(u=>UT.bekle.delete(u));let degisti=false;
  Promise.all(l.map(u=>KDB.userPub(u).then(d=>{if(d){const eski=U[u]&&U[u].n;putUser(u,d);if(U[u]&&U[u].n!==eski)degisti=true}}).catch(()=>{})))
    .then(()=>{if(degisti){try{rerender()}catch(e){}}if(UT.bekle.size)UT.zm=setTimeout(uyeTazeleGonder,400)})}
// itirafta Enter ile inilen satırlar korunur (17 Aralık 2026); art arda 3+ boş satır ikiye indirilir ki biri ekranı boşlukla dolduramasın
const itMetin=t=>String(t||"").replace(/\r\n?/g,"\n").replace(/[ \t]+\n/g,"\n").replace(/\n{3,}/g,"\n\n");
function mapPost(p){
  if(p.anon){const m=!!(R.myAnon&&R.myAnon.has(p.id));return {id:p.id,feat:p.feat||0,anon:true,ag:p.a&&p.a.g||null,u:m?"me":"anon",uid:"anon",cat:p.cat,q:null,t:itMetin(p.t),ts:p.ts,ago:agoOf(p.ts),r:p.r||{bende:0,saril:0,yok:0},cm:R.cm[p.id]||[],cmCount:p.cm||0,al:typeof p.al==="number"&&p.al>0?p.al:0,today:dayKeyOf(Date.now())===dayKeyOf(p.ts)}}
  const mine=p.uid===R.uid;if(!mine&&p.a){putUser(p.uid,p.a,true);if(U[p.uid]&&!U[p.uid]._tam)uyeTazele(p.uid)}
  return {id:p.id,feat:p.feat||0,u:mine?"me":p.uid,uid:p.uid,cat:p.cat,q:p.q||null,t:itMetin(p.t),ts:p.ts,ago:agoOf(p.ts),r:p.r||{bende:0,saril:0,yok:0},cm:R.cm[p.id]||[],cmCount:p.cm||0,al:typeof p.al==="number"&&p.al>0?p.al:0,today:dayKeyOf(Date.now())===dayKeyOf(p.ts)}}
const dayKeyOf=ts=>{const d=new Date(ts);return d.getFullYear()+"-"+(d.getMonth()+1)+"-"+d.getDate()};
function refreshStats(){const by={};R.posts.forEach(p=>{const k=p.uid;by[k]=by[k]||[0,0,0];by[k][0]++;by[k][2]+=reactTotal(p)});Object.keys(U).forEach(k=>{U[k].stat=by[k]||[0,0,0]})}
/* ---- Ekranı yenile: sadece bulunduğun ekran tazelenir; sitenin yeni sürümü varsa aynı ekrana dönülerek yüklenir ---- */
// derleme her yayında sayfaya yeni bir sürüm kodu yazar (<meta name="kulis-ver">)
const pageVer=()=>{const m=document.querySelector('meta[name="kulis-ver"]');return m?m.content:""};
async function softRefresh(){
  const t0=Date.now();
  try{const h=await fetch(location.pathname+"?_="+t0,{cache:"no-store"}).then(r=>r.text());const v=(h.match(/<meta name="kulis-ver" content="([^"]+)"/)||[])[1]||"";
    const cur=pageVer();if(v&&cur&&v!==cur&&!/\{\{/.test(v)){try{sessionStorage.setItem("kulis_tab",JSON.stringify({tab:state.tab,y:scrollY}))}catch(e){}location.reload();return new Promise(()=>{})}}catch(e){}
  if(state.tab==="kesfet"&&typeof sw!=="undefined"&&sw.mode==="eslesme"&&typeof vEsles==="function")vEsles();else render();
  await new Promise(r=>setTimeout(r,Math.max(0,650-(Date.now()-t0))));
  toast("Güncellendi");
}
/* ---- Aşağı çekip yenile: her sayfada, sayfa en üstteyken aşağı çekince yenilenir ---- */
(function pullToRefresh(){
  const TH=78,MAX=130;let y0=null,x0=0,dy=0,active=false,busy=false;
  const ptr=document.getElementById("ptr"),txt=document.getElementById("ptrTxt");
  const blocked=t=>{
    if(busy)return true;
    if(document.querySelector("#scrim.open,#chat.open,#adm.open,#perdeOv,.cf-scrim,#callscr.open"))return true;
    const onb=document.getElementById("onb");if(onb&&!onb.hidden)return true;
    if(t&&t.closest&&t.closest("#swTop,textarea,input,select,[contenteditable],.no-ptr"))return true;
    // içi kaydırılabilen bir kutunun ortasındaysa dokunma
    for(let e=t;e&&e!==document.body;e=e.parentElement){if(e.scrollTop>0)return true}
    return (window.scrollY||document.documentElement.scrollTop)>2;
  };
  const show=d=>{const p=Math.min(1,d/TH);ptr.style.transition="none";txt.style.transition="none";
    ptr.style.transform=`translateY(${Math.min(d,MAX)*.6-40}px) rotate(${p*220}deg)`;ptr.style.opacity=Math.min(1,p*1.4);
    ptr.classList.toggle("go",d>=TH);txt.textContent=d>=TH?"Bırak, yenilensin":"Yenilemek için çek";
    txt.style.opacity=Math.max(0,p-.35);txt.style.transform=`translateY(${Math.min(d,MAX)*.6+18}px)`};
  const hide=()=>{ptr.style.transition="transform .3s,opacity .3s";txt.style.transition="opacity .2s";ptr.style.transform="translateY(-60px)";ptr.style.opacity=0;txt.style.opacity=0;ptr.classList.remove("go")};
  addEventListener("touchstart",e=>{if(e.touches.length!==1||blocked(e.target)){y0=null;return}y0=e.touches[0].clientY;x0=e.touches[0].clientX;dy=0;active=false},{passive:true});
  addEventListener("touchmove",e=>{if(y0==null)return;const t=e.touches[0],d=t.clientY-y0,dx=Math.abs(t.clientX-x0);
    if(!active){if(d<8)return;if(dx>d||(window.scrollY||0)>2){y0=null;return}active=true}
    dy=Math.max(0,d*.55);show(dy)},{passive:true});
  const end=()=>{if(y0==null||!active){y0=null;return}y0=null;active=false;
    if(dy>=TH){busy=true;ptr.style.transition="transform .25s";ptr.classList.remove("go");ptr.classList.add("spin");txt.textContent="Yenileniyor…";txt.style.opacity=1;
      try{navigator.vibrate&&navigator.vibrate(12)}catch(e){}
      softRefresh().then(()=>{busy=false;ptr.classList.remove("spin");hide();txt.textContent=""})}
    else hide()};
  addEventListener("touchend",end,{passive:true});addEventListener("touchcancel",()=>{y0=null;active=false;hide()},{passive:true});
})();
function rerender(){if(!state.me)return;if($("#chat").classList.contains("open"))return void render();render()}
