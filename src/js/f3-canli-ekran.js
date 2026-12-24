/* ============ CANLI EKRAN (22 Aralık 2026) ============
   Şikâyet: "okurken sayfa kayıyor", "site yavaş". Sebep: her beğeni, yorum, bildirim ve mesajda açık ekran baştan çiziliyordu.
   1) Akış: okurken (biraz aşağıdayken) ekran baştan çizilmez, sadece değişen itiraf yerinde güncellenir. Yeni itiraflar ve
      sıralama, kişi başa dönünce gelir. Kaydırdıkça itirafların devamı eklenir.
   2) Bir liste yine de baştan çizilirse ekranda duran satır yerinden oynamaz (ekranCapa).
   3) Mesaj ve bildirim gelince akış hiç çizilmez, sadece üstteki ve alttaki sayılar değişir (hafifCiz).
   4) Bildirimler penceresi açıkken gelen bildirim listenin başına düşer. Test: tests/site/canli-ekran.mjs */

// secici: satırlar, kimlik: satırın değişmeyen kimliği, kutu: kaydırılan kutu (yoksa sayfa). Çizimden önce çağrılır, dönen işlev çizimden sonra.
function ekranCapa(secici,kimlik,kutu){
  const ust=kutu?kutu.getBoundingClientRect().top:0,l=[];
  for(const e of document.querySelectorAll(secici)){const r=e.getBoundingClientRect();if(!r.height||r.bottom<=ust+1)continue;const k=kimlik(e);if(k)l.push([k,r.top]);if(l.length>=8)break}
  return ()=>{if(!l.length)return;const m=new Map();for(const e of document.querySelectorAll(secici)){const k=kimlik(e);if(k&&!m.has(k))m.set(k,e)}
    const b=l.find(([k])=>m.has(k));if(!b)return;const fark=m.get(b[0]).getBoundingClientRect().top-b[1];
    if(Math.abs(fark)>=1){if(kutu)kutu.scrollTop+=fark;else scrollBy({top:fark,behavior:"instant"})}}
}
const akKimlik=e=>{const b=e.querySelector("[data-more]");return b?b.dataset.more:null};
const akListe=()=>allPosts().filter(p=>(state.cat==="hepsi"||p.cat===state.cat)&&!state.hidden.has("p:"+p.id));
const akSade=h=>h.replace(/<small>[^<]*<\/small>/g,"");// "18 dk" yazısı her dakika değişir, onun için itiraf yeniden kurulmaz

// kaydırdıkça devamı
function akDevamEkle(){
  const son=$("#view #akSon");if(!son||state.tab!=="akis"||!AKC.kalan.length)return false;
  const l=AKC.kalan.splice(0,12);AKC.n+=l.length;son.insertAdjacentHTML("beforebegin",l.map(p=>akYaz(p)).join(""));return true}
function akYetis(){let n=0;while(n++<12&&document.documentElement.scrollHeight-scrollY-innerHeight<2200&&akDevamEkle());}
function akYereGit(y){let n=0;while(n++<20&&document.documentElement.scrollHeight<y+innerHeight+200&&akDevamEkle());scrollTo(0,y)}
{let t=0;addEventListener("scroll",()=>{
  if(state.tab!=="akis")return;if(AKC.kalan.length)akYetis();
  // okurken ertelenen yeni itiraflar: kişi başa dönünce çizilir
  if(AKC.kirli&&scrollY<200){clearTimeout(t);t=setTimeout(()=>{const a=document.activeElement;if(AKC.kirli&&scrollY<200&&state.tab==="akis"&&!(a&&/^(INPUT|TEXTAREA)$/.test(a.tagName)&&a.closest("#view")))vAkis()},60)}
},{passive:true})}

// yerinde güncelleme
function akYama(){
  const m=new Map(akListe().map(p=>[p.id,p])),geri=ekranCapa("#view article.it",akKimlik);let sil=false;
  document.querySelectorAll("#view article.it").forEach(e=>{const id=akKimlik(e),p=id&&m.get(id);
    if(!p){if(id){(e.closest(".boost-wrap,.feat,.wk")||e).remove();sil=true}return}
    const h=postHTML(p),o=AKC.son.get(id);if(h===o)return;AKC.son.set(id,h);
    const d=document.createElement("template");d.innerHTML=h;const y=d.content.firstElementChild;
    if(o&&akSade(h)===akSade(o)){const a=e.querySelector(".it-top small"),b=y.querySelector(".it-top small");if(a&&b)a.textContent=b.textContent;return}
    e.replaceChildren(...y.childNodes)});
  AKC.kalan=AKC.kalan.map(p=>m.get(p.id)).filter(Boolean);
  AKC.kirli=true;if(sil)akYetis();geri();
}
{const vAk=vAkis;vAkis=function(){
  const cizili=!!$("#view #akSon"),ayni=cizili&&AKC.imza===akImza();
  if(ayni&&AKC.hafif)return;
  if(ayni&&scrollY>400&&state.sort!=="hafta"&&!(typeof MSF!=="undefined"&&MSF.on)){akYama();return}
  const geri=ayni&&scrollY>150?ekranCapa("#view article.it",akKimlik):null;
  const r=vAk.apply(this,arguments);if(geri)geri();akYetis();return r}}
{const vMs=vMesajlar;vMesajlar=function(){
  const geri=scrollY>150&&$("#view .row[data-cid]")?ekranCapa("#view .row[data-cid]",e=>e.dataset.cid):null;
  const r=vMs.apply(this,arguments);if(geri)geri();return r}}
// Keşfet: bir üye çevrimiçi olunca ya da bir itiraf beğenilince kartlar baştan kuruluyordu, tam o an kaydırılan kart elden kaçıyordu.
// Kartlar değişmediyse dokunulmaz; kişi kartı tutuyorsa çizim parmağını çekene kadar bekler.
const KES={im:"",t:0};
function kesImza(){
  if(sw.mode==="uyum")return "uyum|"+Object.keys(U).filter(k=>genderOk(k)&&yasOk(k)&&!askidaMi({uid:k})).map(k=>k+U[k].n+uyumKisi(k)+(U[k].bio||"")+(U[k].av||"")).join("|");
  const p=swipePool(),b=[...LIKED_ME].filter(k=>!sw.matched.has(k));if(!p.length)return "";/* boş deste (hazırlanıyor, bitti) hep yeniden çizilir */return ["kart",swTarget(),...p.slice(0,2).map(c=>c.id+c.t+(U[c.u]?U[c.u].n:"")),b.join(),state.premium,sw.used>=FREE_SWIPES,state.myPosts.length?1:0].join("|")}
const kesTutuyor=()=>!!document.querySelector("#view #deck .swc.drag")||!!sw.busy;
function kesBekle(){clearTimeout(KES.t);KES.t=setTimeout(()=>{if(state.tab!=="kesfet")return;if(kesTutuyor())kesBekle();else vKesfet()},350)}
{const vk=vKesfet;vKesfet=function(){
  if(REMOTE&&state.me&&$("#view #ksBody")&&$("#ksBody").children.length){if(kesTutuyor()){kesBekle();return}
    let im="";try{im=kesImza()}catch(e){}if(im&&im===KES.im)return;
    if(sw.mode==="uyum"&&scrollY>150&&KES.im.startsWith("uyum")){const geri=ekranCapa("#ksBody .row[data-prof]",e=>e.dataset.prof),r=vk.apply(this,arguments);geri();return r}}
  return vk.apply(this,arguments)}}
{const ve=vEsles;vEsles=function(){if(document.querySelector("#view #deck .swc.drag")){kesBekle();return}
  const r=ve.apply(this,arguments);try{if(REMOTE&&state.me)KES.im=kesImza()}catch(e){}return r}}
{const vu=vUyumlu;vUyumlu=function(){const r=vu.apply(this,arguments);try{if(REMOTE&&state.me)KES.im=kesImza()}catch(e){}return r}}
// mesaj/bildirim geldi: akıştaysa sadece sayılar
function hafifCiz(){AKC.hafif=true;try{render()}finally{AKC.hafif=false}}

// ---- bildirimler penceresi açıkken gelenler ----
const BC={ts:new Map()};
{const sn=showNotifs;showNotifs=function(){const r=sn.apply(this,arguments);BC.ts=new Map((state.notifs||[]).map(n=>[n.id,n.ts||0]));const s=$("#sheet");if(s){const h=s.querySelector(".sheet-head");if(h)h.dataset.bildirim="1"}return r}}
function bildirimCanli(){try{
  const s=$("#sheet"),bas=s&&s.querySelector('.sheet-head[data-bildirim]');if(!bas||!$("#scrim").classList.contains("open"))return;
  const yeni=(state.notifs||[]).filter(n=>!BC.ts.has(n.id)||(n.ts||0)>BC.ts.get(n.id));if(!yeni.length)return;
  if(!s.querySelector("[data-nf]")){showNotifs();return}// boş pencereydi
  const geri=ekranCapa("#sheet [data-nf]",e=>e.dataset.nf,s);
  let h=[...s.querySelectorAll(".nf-h")].find(x=>x.textContent==="Yeni");
  if(!h){h=document.createElement("h3");h.className="nf-h";h.textContent="Yeni";const ilk=s.querySelector(".nf-h,[data-nf]");ilk.before(h)}
  yeni.sort((a,b)=>(a.ts||0)-(b.ts||0)).forEach(n=>{const e=s.querySelector(`[data-nf="${CSS.escape(n.id)}"]`);if(e)e.remove();
    const d=document.createElement("template");d.innerHTML=notifRow({...n,read:false});const b=d.content.firstElementChild;b.onclick=()=>{const x=state.notifs.find(y=>y.id===n.id);if(x)bildirimeGit(x)};h.after(b);BC.ts.set(n.id,n.ts||0)});
  geri();
  // görülen bildirim zilde okundu sayılır (mesaj bildirimi sadece zilde, e5-okunmamis.js)
  const ids=[];yeni.forEach(n=>{if(typeof mesajBildirimi==="function"&&mesajBildirimi(n))ZIL_GORDU[n.id]=Math.max(ZIL_GORDU[n.id]||0,n.ts||0);else if(!n.read){n.read=true;ids.push(n.id)}});
  if(typeof zildeGorulduYaz==="function")zildeGorulduYaz();if(ids.length&&REMOTE&&KDB.markNotifsRead)KDB.markNotifsRead(ids).catch(()=>{});
  $("#bellPip").hidden=true;
}catch(e){console.warn("bildirimCanli",e)}}
