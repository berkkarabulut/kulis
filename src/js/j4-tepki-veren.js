/* ============ TEPKİ VERENLER (2 Ocak 2027) ============
   Berk: "itiraflara tepki verenleri ayrıca görebilsin herkes, Instagram'daki gibi", "eskileri de buna çevir, hepsi açık olsun".
   - Kartta tepkilerin altında satır: küçük resimler + "dumanlı, kedikahve ve 4 kişi daha". Kimler olduğu itirafın tv alanında gelir
     (son 6 kişi, sunucu yazar: functions/tepki-veren.js), ayrıca sunucuya sorulmaz. tv yoksa (misafir, eski sunucu) satır çıkmaz.
   - Dokununca liste: türüne göre ayırma, takip et. Bütün liste sunucudan gelir (KDB.tepkiVerenler).
   - Engelleşenler, askıdakiler ve silinen hesaplar görünmez. Anonim itirafın yazanı listeye hiç girmez.
   - Bir kerelik haber: adının göründüğünü her üye bir kez öğrenir (cihazda kulis_tepki_haber).
   Test: tests/site/tepki-veren.mjs */
const TV={iste:new Set(),t:0,yok:new Set(),sor:new Map(),liste:null,haber:0};
const TV_NE={begen:"Beğendi",bende:"Ben de dedi",saril:"Sarıldı",guldum:"Güldü",sevindim:"Sevindi",yok:"Yok artık dedi"};
const TV_IC=k=>{const r=REACTS.find(x=>x[0]===k);return r?(r[3]==="hug"?IC.sarilma:IC[r[3]]):""};
const tvGizli=u=>TV.yok.has(u)||!!(U[u]&&U[u].silindi)||(typeof askidaMi==="function"&&askidaMi({uid:u}));
// satırda görünecek kişiler: ben basılıysam en başta ben
function tvKisi(p){
  const my=state.react[p.id]||null,ham=Array.isArray(p.tv)?p.tv.filter(x=>x&&x.u&&TV_NE[x.k]):[];
  const l=ham.filter(x=>x.u!==R.uid&&!tvGizli(x.u)).map(x=>({u:x.u,k:x.k}));
  if(my&&TV_NE[my])l.unshift({u:"me",k:my});
  return l;
}
function tvSatir(p){
  if(!p||!Array.isArray(p.tv)||!state.me)return "";
  const l=tvKisi(p);if(!l.length)return "";
  tvAdIste(l.slice(0,3).map(x=>x.u));
  const ad=l.filter(x=>x.u==="me"||(U[x.u]&&U[x.u].n)).slice(0,2).map(x=>x.u==="me"?"Sen":U[x.u].n),top=Math.max(reactTotal(p),l.length),kalan=top-ad.length,b=ad.map(a=>`<b>${esc(a)}</b>`),sen=ad[0]==="Sen";
  // adlar uzunsa kısalır, kişi sayısı hep okunur
  const y=!ad.length?["",`${tepkiSayi(top)} kişi tepki verdi`]:kalan>0?[b.join(", "),`ve ${tepkiSayi(kalan)} kişi daha`]:ad.length>1?[b.join(" ve "),sen?"tepki verdiniz":"tepki verdi"]:[b[0],sen?"tepki verdin":"tepki verdi"];
  const r=l.filter(x=>x.u==="me"||U[x.u]).slice(0,3).map(x=>av(x.u,24,true)).join("");
  return `<button type="button" class="tv" data-tv="${p.id}" aria-label="Tepki verenleri gör"><span class="tv-r" aria-hidden="true">${r}</span><span class="tv-y">${y[0]?`<span class="tv-a">${y[0]}</span> `:""}<span class="tv-k">${y[1]}</span></span><svg class="tv-o" viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg></button>`;
}
/* ---- adı daha bilinmeyen üyeler: ekranda çizilenler toplanıp bir kez sorulur ---- */
function tvAdIste(l){
  if(!REMOTE||!window.KDB||!KDB.userPub)return;
  l.forEach(u=>{if(u!=="me"&&!(U[u]&&U[u].n)&&!TV.yok.has(u)&&!(TV.sor.get(u)>Date.now()))TV.iste.add(u)});
  if(TV.iste.size&&!TV.t)TV.t=setTimeout(async()=>{const y=[...TV.iste];TV.iste.clear();TV.t=0;if(await tvAdGetir(y))tvTaze()},150);
}
async function tvAdGetir(l){
  let n=0;await Promise.all(l.filter(u=>!(U[u]&&U[u].n)).map(async u=>{TV.sor.set(u,Date.now()+6e4);// cevap gelmezse bir dakika sonra yine sorulur
    let d;try{d=await KDB.userPub(u)}catch(e){}if(d&&d.n){putUser(u,d);n++}else if(d===null){TV.yok.add(u);n++}}));return n}
function tvTaze(){if($("#scrim").classList.contains("open")){tvPencere();TS.ciz=true}else if(state.me)rerender()}
// açık itiraf penceresi baştan çizilmez (yorum yazılıyor olabilir), sadece bu satır değişir
function tvPencere(){
  const a=$("#sheet article.it"),b=a&&a.querySelector("[data-react]");if(!b)return;
  const p=postBul(b.dataset.react.split(":")[0]),e=a.querySelector(".tv"),h=p?tvSatir(p):"";
  if(e){if(h)e.outerHTML=h;else e.remove()}else if(h)a.querySelector(".it-foot").insertAdjacentHTML("afterend",h)}
{const tp=tepkiPencere;tepkiPencere=function(){const r=tp.apply(this,arguments);tvPencere();return r}}
{const mp=mapPost;mapPost=function(p){const r=mp.apply(this,arguments);if(r&&p&&Array.isArray(p.tv))r.tv=p.tv;return r}}

/* ---- liste ---- */
function tvAc(id){
  const p=postBul(id);if(!p)return;try{track("tepki_liste")}catch(e){}
  const acik=$("#scrim").classList.contains("open")&&!!$("#sheet article.it");
  TV.liste={id,geri:acik,anon:!!p.anon,l:null,tur:"hep",hata:false};
  tvCiz(true);tvYukle(TV.liste)}
async function tvYukle(L){
  L.hata=false;let l;try{l=await KDB.tepkiVerenler(L.id)}catch(e){if(TV.liste===L){L.hata=true;tvCiz()}return}
  l=l.filter(x=>TV_NE[x[1]]).map(([u,k])=>({u:u===R.uid?"me":u,k}));
  const my=state.react[L.id];l=l.filter(x=>x.u!=="me");if(my&&TV_NE[my])l.unshift({u:"me",k:my});
  // ilk ekran hemen, gerisi arkadan
  for(let i=0;i<l.length;i+=40){await tvAdGetir(l.slice(i,i+40).map(x=>x.u).filter(u=>u!=="me"));if(TV.liste!==L)return;L.l=l.slice(0,i+40);L.top=l.length;tvCiz()}
  if(!l.length){L.l=[];tvCiz()}}
const tvAcikMi=()=>!!(TV.liste&&$("#scrim").classList.contains("open")&&$("#sheet .tv-l"));
function tvCiz(ilk){
  const L=TV.liste;if(!L||(!ilk&&!tvAcikMi()))return;
  const takip=u=>typeof krTakipte==="function"&&krTakipte(u),kare=typeof KR!=="undefined"&&KR.acik;
  const l=(L.l||[]).filter(x=>x.u==="me"||(U[x.u]&&U[x.u].n&&!tvGizli(x.u))).map((x,i)=>({...x,i,s:x.u==="me"?0:L.ilkTk&&L.ilkTk.includes(x.u)?1:2})).sort((a,b)=>a.s-b.s||a.i-b.i);
  const say=k=>l.filter(x=>x.k===k).length,tur=REACTS.map(x=>x[0]).filter(say);if(L.tur!=="hep"&&!tur.includes(L.tur))L.tur="hep";
  const gor=l.filter(x=>L.tur==="hep"||x.k===L.tur);
  const sekme=tur.length>1?`<div class="tv-s" role="group" aria-label="Tepki türü"><button type="button" data-tvs="hep" aria-pressed="${L.tur==="hep"}">Hepsi <b>${l.length}</b></button>${tur.map(k=>`<button type="button" data-tvs="${k}" aria-pressed="${L.tur===k}" aria-label="${REACTS.find(x=>x[0]===k)[1]}, ${say(k)} kişi">${TV_IC(k)}<b>${say(k)}</b></button>`).join("")}</div>`:"";
  const satir=x=>{const ben=x.u==="me",t=!ben&&takip(x.u);return `<li class="tv-i"><button type="button" class="tv-p"${ben?" disabled":` data-tvp="${x.u}"`}><span class="tv-av">${av(x.u,46,true)}<i class="${x.k}" aria-hidden="true">${TV_IC(x.k)}</i></span><span class="tv-m"><b>${ben?"Sen":esc(U[x.u].n)}</b><small>${ben?{begen:"Beğendin",bende:"Ben de dedin",saril:"Sarıldın",guldum:"Güldün",sevindim:"Sevindin",yok:"Yok artık dedin"}[x.k]:TV_NE[x.k]}</small></span></button>${!ben&&kare?`<button type="button" class="tv-t${t?" var":""}" data-tvt="${x.u}" aria-pressed="${t}">${t?"Takiptesin":"Takip et"}</button>`:""}</li>`};
  const ic=L.hata?`<div class="tv-b"><p>Liste açılmadı. İnternetini kontrol edip yeniden dene.</p><button type="button" class="btn sm" id="tvYine">Yeniden dene</button></div>`:!L.l?`<div class="tv-b" role="status"><p>Yükleniyor…</p></div>`:!gor.length?`<div class="tv-b"><p>Burada gösterebileceğimiz kimse yok.</p></div>`:`<ul class="tv-ul">${gor.map(satir).join("")}</ul>${L.top>(L.l||[]).length?`<p class="tv-d">Devamı geliyor…</p>`:""}`;
  openSheet(`<div class="sheet-head"><h2>Tepki verenler</h2></div><div class="tv-l">${sekme}${L.anon?`<p class="tv-n">Bu itiraf anonim. Yazanın kim olduğu bu listede de görünmez.</p>`:""}${ic}</div>`,!ilk);
  if(ilk){L.ilkTk=typeof KR!=="undefined"?[...KR.tk]:[];if(L.geri)sheetGuard=()=>{TV.liste=null;showPost(L.id);return true}}// itiraf penceresinden gelindiyse kapatınca oraya dönülür, yarım kalan yorum durur
}
document.addEventListener("click",e=>{
  const c=s=>e.target.closest&&e.target.closest(s);let b;
  if(b=c("[data-tv]")){e.preventDefault();e.stopPropagation();tvAc(b.dataset.tv)}
  else if(b=c("[data-tvs]")){TV.liste.tur=b.dataset.tvs;tvCiz();const y=$(`#sheet [data-tvs="${TV.liste.tur}"]`);if(y)y.focus({preventScroll:true})}
  else if(b=c("[data-tvp]")){const u=b.dataset.tvp;TV.liste=null;sheetGuard=null;showProfile(u)}
  else if(b=c("[data-tvt]"))krTakip(b.dataset.tvt);
  else if(c("#tvYine")){TV.liste.hata=false;tvCiz();tvYukle(TV.liste)}
},true);
// takip başka yerden değişirse ya da sunucu reddederse liste de değişir
if(typeof krTaze==="function"){const kt=krTaze;krTaze=function(){const r=kt.apply(this,arguments);if(tvAcikMi())tvCiz();return r}}

/* ---- bir kerelik haber ---- */
const tvHaberVar=()=>{try{return localStorage.getItem("kulis_tepki_haber")==="1"}catch(e){return true}};
function tvHaber(){
  const s=document.querySelector("#view .tv .tv-r");openSheet(`<div class="tv-h"><span class="tv-hr" aria-hidden="true">${s?[...s.querySelectorAll(".av")].map(x=>x.outerHTML).join(""):""}</span><h2>Kim tepki vermiş, artık görünüyor</h2><p>Bir itirafa tepki verdiğinde takma adın o itirafın listesinde çıkar ve bütün üyeler görür. Daha önce verdiğin tepkiler de buna dahil.</p><p>Adının çıkmasını istemediğin tepkiyi geri al, listeden hemen silinir.</p><button type="button" class="btn wide" id="tvTamam">Tamam</button></div>`);
  try{localStorage.setItem("kulis_tepki_haber","1")}catch(e){}$("#tvTamam").onclick=()=>closeSheet();try{track("tepki_haber")}catch(e){}}
// Akışta satır görünürken ve ekranda başka hiçbir pencere yokken çıkar
function tvHaberBak(){
  if(tvHaberVar()){clearInterval(TV.haber);return}
  if(!REMOTE||!state.me||document.hidden||state.tab!=="akis"||ipbOrtuk()||$("#chat.open")||$("#adm.open")||$(".callscr.open")||(typeof krMesgul==="function"&&krMesgul())||$(".r-balon"))return;
  const e=document.querySelector("#view .tv");if(!e)return;const r=e.getBoundingClientRect();if(r.top>innerHeight||r.bottom<0)return;
  clearInterval(TV.haber);tvHaber()}
TV.haber=setInterval(tvHaberBak,4000);
