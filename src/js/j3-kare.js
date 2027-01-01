/* ============ SELFİE, HİKÂYE, TAKİP (1 Ocak 2027) ============
   Berk: avatarla selfie çekilsin, akışta gönderi ya da profilde hikâye olsun; üyeler birbirini takip etsin; akışa "Takip ettiklerin" gelsin;
   günün sorusuna selfie'yle cevap verilsin (sadece gönderi olur, hikâye olmaz); soru cevapları güzel dursun.
   KR.acik kapalıyken sitede hiçbir şey değişmez. Kamera, hikâye ekranı, çıkartma ve Meydan: gec/kare.js (gerekince iner).
   Selfie bir itiraf kaydı gibi gelir, yanında p.kare = {poz, ifade, yer, fil, x, y, z, ayna} durur; resim her telefonda çizilir. */
const KR={acik:false,tk:[],takipci:[],hk:[],suz:"hepsi"};
const KR_IC={kam:'<path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/>',arti:'<path d="M12 5v14M5 12h14"/>',kalp:'<path d="M12 20s-7-4.5-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.5-7 10-7 10z"/>',mey:'<path d="M4 20V9l8-5 8 5v11M4 12h16M9 20v-5h6v5"/>',sag:'<path d="M9 6l6 6-6 6"/>',kisi:'<circle cx="10" cy="8" r="4"/><path d="M3 20c0-7 14-7 14 0M19 8v6M16 11h6"/>',ok:'<path d="M5 12.5l4.500 4.500L19 7.500"/>'};
const krIc=(k,w=20)=>`<svg viewBox="0 0 24 24" width="${w}" height="${w}" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${KR_IC[k]}</svg>`;
const krHik=k=>KR.acik?KR.hk.filter(h=>h.k===k):[];
const krHal=k=>{const h=krHik(k);return h.length?h.every(x=>x.gor)?" kr-hal gorulmus":" kr-hal":""};
const krAvatarli=()=>Object.keys(U).filter(k=>String(U[k].photo||"").startsWith("preset:y1"));// kendi yaptığı avatarı olanlar
const krTakipte=k=>KR.tk.includes(k);
function krTaze(){if(state.tab==="akis"||state.tab==="ben")render();const s=$("#sheet .kpr");if(s&&KR.kpr)kareKisi(KR.kpr)}
function krTakip(k){const i=KR.tk.indexOf(k),n=(userOf(k)||{}).n;if(i<0)KR.tk.push(k);else KR.tk.splice(i,1);
  toast(i<0?`${n} artık "Takip ettiklerin" akışında`:`${n} takipten çıktı`);try{if(window.KDB&&KDB.takip)KDB.takip(k,i<0)}catch(e){}krTaze()}
function krHikaye(h){KR.hk.unshift(h);state.tab="ben";render();scrollTo(0,0)}
function krGonderi(v){if(window.KDB&&KDB.karePaylas)KDB.karePaylas(v);state.tab="akis";state.cat=v.q?"soru":"hepsi";state.sort="yeni";render();scrollTo(0,0);toast(v.q?"Cevabın soru sayfasında":"Selfie'n akışta")}

/* ---- akış: selfie kartı ve soru cevabı ---- */
{const mp=mapPost;mapPost=function(p){const r=mp.apply(this,arguments);if(p&&p.kare&&KR.acik)r.kare=p.kare;return r}}
{const wh=who;who=function(k){const h=wh.apply(this,arguments),c=krHal(k);return c?h.replace('<span class="av',`<span data-krh="${esc(k)}" class="av${c}`):h}}
const krFoto=(p,ek="")=>`<div class="kr-f" data-krk="${esc(p.u)}" data-kro="${esc(JSON.stringify(p.kare))}" role="img" aria-label="${esc((userOf(p.u)||{}).n||"")} selfie'si">${ek}</div>`;
const krBand=p=>`<div class="kr-sb"><small>Günün sorusu</small><p class="it-q">${esc(p.q)}</p></div>`;
{const ph=postHTML;postHTML=function(p,opts){let h=ph.apply(this,arguments);if(!KR.acik||!p||!(p.kare||p.cat==="soru"&&p.q))return h;
  const q=p.cat==="soru"&&p.q?krBand(p):"";h=h.replace(/<p class="it-q">[\s\S]*?<\/p>/,"").replace('<span class="it-cat">Günün sorusu</span>',"");
  if(p.kare)return h.replace(/<blockquote[\s\S]*?<\/blockquote>/,()=>`<div class="kr-sc${q?" var":""}">${q}${krFoto(p,p.u==="me"?"":`<button type="button" class="kr-sen" data-krsen="${p.id}">${krIc("kam",18)}Sen de çek</button>`)}</div>${p.t?`<p class="kr-y">${esc(p.t)}</p>`:""}`);
  return h.replace(/<blockquote class="([^"]*)"/,(m,c)=>`<div class="kr-sc var">${q}<blockquote class="${c}${p.t.length<45?" kr-kisa":""}"`).replace("</blockquote>","</blockquote></div>")}}
{const al=alinti;alinti=function(p){return p&&p.kare&&!p.t?"Selfie":al.apply(this,arguments)}}
// resimler ekrana yaklaşınca çizilir
const KR_IO="IntersectionObserver" in window?new IntersectionObserver(l=>l.forEach(x=>{if(!x.isIntersecting)return;KR_IO.unobserve(x.target);krCiz(x.target)}),{rootMargin:"500px"}):null;
async function krCiz(e){try{if(e.dataset.krc!=null){const g=await kareCikart(e.dataset.krk,+e.dataset.krc);if(g)e.innerHTML=`<img src="${g}" alt="Avatar çıkartması" width="150" height="150">`;return}
  const r=await kareResim(e.dataset.krk,JSON.parse(e.dataset.kro));if(!r||!r.h)return;const d=document.createElement("div");d.className="kr-r";d.style.filter=r.f==="none"?"":r.f;d.innerHTML=r.h;e.querySelectorAll(".kr-r").forEach(x=>x.remove());e.prepend(d)}catch(x){}}
function krTara(){document.querySelectorAll("[data-krk]:not([data-krd])").forEach(e=>{e.dataset.krd=1;if(KR_IO)KR_IO.observe(e);else krCiz(e)})}
{let b=0;new MutationObserver(()=>{if(!KR.acik||b)return;b=requestAnimationFrame(()=>{b=0;krTara()})}).observe(document.body,{childList:true,subtree:true})}

/* ---- "Takip ettiklerin" ---- */
function kareSiteAc(){if(KR.acik)return;KR.acik=true;AU_SIRA.splice(1,0,["takip","Takip ettiklerin","Sadece onların paylaştıkları"]);if(R.posts){R.mapped=R.posts.map(mapPost);state.myPosts=benimBirlestir(R.mapped)}render()}
{const qk=qCard;qCard=function(){KR.say=1;try{return qk.apply(this,arguments)}finally{KR.say=0}}}// cevap sayısı süzgece takılmasın
{const ap=allPosts;allPosts=function(){const l=ap();return KR.acik&&!KR.say&&state.sort==="takip"&&state.tab==="akis"&&state.cat!=="soru"?l.filter(p=>!p.anon&&(p.u==="me"||krTakipte(p.u))):l}}
{const va=vAkis;vAkis=function(){const r=va.apply(this,arguments);if(KR.acik)try{krAkis()}catch(e){console.warn("kare",e)}return r}}
function krAkis(){const v=$("#view");if(!v||state.tab!=="akis"||!state.me)return;
  if(state.sort==="takip"&&!KR.tk.length&&state.cat!=="soru"){v.querySelectorAll("article.it,.feat,.empty,.bos").forEach(e=>e.remove());const d=document.createElement("div");d.className="kr-bos";d.innerHTML=`<span>${krIc("kisi",26)}</span><b>Kimseyi takip etmiyorsun</b><p>Birinin profiline girip "Takip et" dersen itirafları ve selfie'leri burada birikir.</p>`;v.querySelector(".feed-head").after(d)}
  const qg=v.querySelector("#qcGo");if(qg&&!v.querySelector(".kr-qk")){const b=document.createElement("button");b.type="button";b.className="kr-qk";b.dataset.krq="1";b.setAttribute("aria-label","Selfie'yle cevapla");b.innerHTML=krIc("kam",21);qg.before(b)}
  if(state.cat==="soru")krSoru(v)}

/* ---- soru sayfası: soru üstte, cevaplar duvarda ---- */
function krSoru(v){const q=todayQ().t,l=allPosts().filter(p=>soruCevabi(p,q)).sort((a,b)=>reactTotal(b)-reactTotal(a)),hd=v.querySelector(".feed-head");if(!hd)return;
  const bugun=new Set(l.map(p=>p.id));v.querySelectorAll("article.it").forEach(a=>{const o=a.querySelector("[data-more]");if(o&&bugun.has(o.dataset.more))(a.closest(".feat,.boost-wrap")||a).remove()});
  const qc=v.querySelector(".qc");if(qc)qc.style.display="none";const sf=l.filter(p=>p.kare).length,g=KR.suz==="foto"?l.filter(p=>p.kare):KR.suz==="yazi"?l.filter(p=>!p.kare):l,benim=l.some(p=>p.u==="me");
  const kart=(p,i,bas)=>`<button type="button" class="kr-cv${p.kare?" foto":" r"+i%4}${bas?" bas":""}" data-open="${p.id}">${p.kare?krFoto(p):`<span class="kr-tir" aria-hidden="true">“</span>`}<span class="kr-ci">${p.t?`<q class="${p.t.length<30?"b":p.t.length<80?"o":"k"}">${esc(p.t)}</q>`:""}<span class="kr-ck">${av(p.u,26,true)}<b>${esc(userOf(p.u).n)}</b><em>${krIc("kalp",14)}${reactTotal(p)}</em></span></span></button>`;
  const ilk=KR.suz==="hepsi"&&g.length>2?g[0]:null,kl=[[],[]],boy=[0,0];g.filter(p=>p!==ilk).forEach((p,i)=>{const s=boy[0]<=boy[1]?0:1;kl[s].push(kart(p,i));boy[s]+=p.kare?230:90+p.t.length*1.5});
  const d=document.createElement("section");d.className="kr-sp";d.innerHTML=`<div class="kr-sh"><small>Günün sorusu</small><h2>${esc(q)}</h2><div class="kr-kim">${l.slice(0,5).map(p=>av(p.u,30,true)).join("")}<span>${l.length?`${l.length} kişi cevapladı`:"İlk cevap senden gelsin"}</span></div>${benim?`<p class="kr-tm">${krIc("ok",18)}Cevabın burada</p>`:`<div class="kr-ik"><button type="button" data-krq="1">${krIc("kam",19)}Selfie'yle</button><button type="button" data-krq="0">${IC.edit}Yazarak</button></div>`}</div>
   ${sf&&sf<l.length?`<div class="kr-sz" role="group" aria-label="Cevapları süz">${[["hepsi","Hepsi",l.length],["foto","Selfie'li",sf],["yazi","Yazılı",l.length-sf]].map(([k,a,n])=>`<button type="button" data-krsz="${k}" aria-pressed="${KR.suz===k}">${a} ${n}</button>`).join("")}</div>`:""}
   ${ilk?`<h3 class="kr-b">En çok tepki alan</h3>${kart(ilk,0,true)}`:""}<div class="kr-dv"><div>${kl[0].join("")}</div><div>${kl[1].join("")}</div></div>${v.querySelector("article.it")?`<h3 class="kr-b">Önceki sorular</h3>`:""}`;
  const geri=hd.previousElementSibling;(geri&&/Tüm itiraflar/.test(geri.textContent)?geri:hd).after(d);hd.hidden=true;if(!v.querySelector("article.it"))v.querySelectorAll(".empty").forEach(e=>e.remove())}

/* ---- hikâye şeridi: Astrolog hep başta, sonra sen, sonra takip ettiklerin ---- */
{const sh=hkSiraEkle;hkSiraEkle=function(){const r=sh.apply(this,arguments);try{krSira()}catch(e){}return r}}
function krSira(){const s=$("#hkSira");if(!KR.acik||!s||s.querySelector(".kr-hk"))return;const k=[["me",krHik("me").length?"Hikâyen":"Hikâye ekle"],...KR.tk.filter(k=>krHik(k).length).map(k=>[k,userOf(k).n])],as=s.querySelector(".as-hk"),f=document.createElement("template");
  f.innerHTML=k.map(([u,a])=>{const h=krHik(u),g=h.length&&h.every(x=>x.gor);return `<button type="button" class="hk-c kr-hk${!h.length?" kr-ekle":g?" goruldu":""}" ${h.length?`data-krh="${esc(u)}"`:'data-krhe="1"'}><span class="hl"><span class="hi">${av(u,58,true)}</span>${h.length?"":`<i>${krIc("arti",14)}</i>`}</span><b>${esc(a)}</b></button>`}).join("");
  if(as)as.after(f.content);else s.prepend(f.content)}

/* ---- profilim ve başkasının profili ---- */
{const vb=vBen;vBen=function(){const r=vb.apply(this,arguments);if(KR.acik)try{krBen()}catch(e){console.warn("kare",e)}return r}}
const krKareler=k=>allPosts().filter(p=>p.u===k&&p.kare&&!p.anon);
const krIzgara=(l,b)=>l.length?`<div class="kr-iz">${l.slice(0,9).map(p=>`<button type="button" data-open="${p.id}" aria-label="Selfie'yi aç">${krFoto(p)}</button>`).join("")}</div>`:b||"";
function krBen(){const w=$("#view .pf-icerik");if(!w||w.querySelector(".kr-pf"))return;const a=w.querySelector(".pf-av .av"),h=krHal("me"),l=krKareler("me");
  if(a&&h){a.className+=h;a.dataset.krh="me"}
  const d=document.createElement("div");d.className="kr-pf";d.innerHTML=`<div class="kr-say"><button type="button" data-krl="1"><b>${KR.takipci.length}</b> takipçin</button><button type="button" data-krl="0"><b>${KR.tk.length}</b> takip ettiğin</button></div><div class="kr-ik2"><button type="button" class="btn line" data-krhe="1">${krIc("arti",18)}Hikâye ekle</button><button type="button" class="btn line" data-krs="1">${krIc("kam",18)}Selfie çek</button></div>`;
  (w.querySelector(".pf-dugme")||w.lastElementChild).after(d);
  const b=w.querySelector("#pfBenim"),bs=b&&b.closest(".pf-baslik");if(bs&&l.length){const e=document.createElement("div");e.innerHTML=`<div class="pf-baslik"><h3>Selfie'lerim</h3></div>${krIzgara(l)}`;bs.before(e)}}
{const sp=showProfile;showProfile=function(k){KR.kpr=k;const r=sp.apply(this,arguments);if(KR.acik&&k!=="me"){kareKisi(k);setTimeout(()=>kareKisi(k),350)}return r}}
function kareKisi(k){const s=$("#sheet .kpr");if(!s||KR.kpr!==k)return;const a=s.querySelector(".ust .av .av")||s.querySelector(".ust .av"),h=krHal(k);if(a&&h&&!a.dataset.krh){a.className+=h;a.dataset.krh=k}
  const t=krTakipte(k),ey=s.querySelector(".eylem");if(!ey)return;let b=s.querySelector(".kr-tb");if(!b){b=document.createElement("button");b.type="button";b.dataset.krt=k;ey.before(b)}b.className="btn wide kr-tb"+(t?" line":"");b.setAttribute("aria-pressed",t);b.innerHTML=krIc(t?"ok":"kisi",18)+(t?"Takip ediyorsun":"Takip et");
  ey.classList.add("kr-ey");const l=krKareler(k),ls=s.querySelector("#pkListe");if(l.length&&ls&&!s.querySelector(".kr-iz")){const e=document.createElement("div");e.innerHTML=`<h3 class="kr-b">Selfie'leri</h3>${krIzgara(l)}`;ls.before(e)}}
function krListe(t){const l=t?KR.takipci:KR.tk;openSheet(`<div class="sheet-head"><h2>${t?"Takipçilerin":"Takip ettiklerin"}</h2></div>${t?'<p class="muted" style="font-size:14px;margin:-4px 0 10px">Kaç kişinin seni takip ettiğini sadece sen görürsün.</p>':""}${l.map(k=>`<div class="kr-ls">${who(k)}<button type="button" class="btn line sm" data-krx="${esc(k)}" data-krxt="${t?1:0}">${t?"Çıkar":"Takibi bırak"}</button></div>`).join("")||`<p class="empty">Henüz kimse yok.</p>`}`)}

/* ---- itiraf penceresi, sohbet çıkartması, Meydan ---- */
{const sc=showConfess;showConfess=function(opt){const r=sc.apply(this,arguments);if(KR.acik)try{const k=$("#sheet .box.big");if(k&&!$("#sheet .kr-cf")){const b=document.createElement("button");b.type="button";b.className="kr-cf";if(opt&&opt.q)b.dataset.krq="1";else b.dataset.krs="1";b.innerHTML=`<span>${krIc("kam",22)}</span><span><b>${opt&&opt.q?"Selfie'yle cevapla":"Avatarınla selfie çek"}</b><small>${opt&&opt.q?"Cevabın soruyla birlikte akışa düşer":"Yüzün görünmez, akışta paylaşırsın"}</small></span>${krIc("sag",18)}`;k.before(b)}}catch(e){}return r}}
const KR_CK=/^\[çıkartma:(\d{1,2})\]/;
{const gs=gifSec;gifSec=function(c){const r=gs.apply(this,arguments);if(KR.acik&&$("#gifQ"))try{const d=document.createElement("div");d.className="kr-ct";d.innerHTML=`<h3 class="gif-b">Avatar çıkartmaların</h3><div class="kr-cs">${Array.from({length:16},(_,i)=>`<button type="button" data-krk="me" data-krc="${i}" aria-label="Çıkartma ${i+1}"></button>`).join("")}</div>`;
  d.onclick=e=>{const b=e.target.closest("[data-krc]");if(!b)return;closeSheet();KDB.sendMsg(c.id,`[çıkartma:${b.dataset.krc}]`);try{track("cikartma")}catch(x){}};$("#sheet .gif-p").prepend(d)}catch(e){}return r}}
{const dc=drawChat;drawChat=function(){const r=dc.apply(this,arguments);if(KR.acik)try{const c=state.chats[openIdx];document.querySelectorAll(".msgs .m:not(.kr-ckm)").forEach(m=>{const t=m.firstChild,x=t&&t.nodeType===3&&KR_CK.exec(t.textContent);if(!x)return;const s=document.createElement("span");s.className="kr-ckr";s.dataset.krk=m.classList.contains("me")?"me":c.u;s.dataset.krc=x[1];t.replaceWith(s);m.classList.add("kr-ckm")})}catch(e){}return r}}
{const vk=vKesfet;vKesfet=function(){const r=vk.apply(this,arguments);if(KR.acik)try{const h=$("#view .ks-head");if(h&&!$("#view .kr-my")){const b=document.createElement("button");b.type="button";b.className="kr-my";b.dataset.krm="1";b.innerHTML=`<span class="kr-my-i">${krIc("mey",22)}</span><span><b>Meydan</b><small>Köşe kafede 9 kişi oturuyor</small></span><span class="kr-my-a">${krAvatarli().slice(0,4).map(k=>av(k,30,true)).join("")}</span>`;h.before(b)}}catch(e){}return r}}

document.addEventListener("click",e=>{if(!KR.acik)return;const b=e.target.closest("[data-krh],[data-krhe],[data-krs],[data-krq],[data-krsen],[data-krsz],[data-krt],[data-krl],[data-krx],[data-krm]");if(!b)return;const d=b.dataset;e.preventDefault();e.stopPropagation();
  if(d.krh)kareAc("izle",d.krh);else if(d.krhe)kareAc("hikaye");else if(d.krs){closeSheet();kareAc("gonderi")}else if(d.krq==="1"){closeSheet();if(state.myPosts.some(p=>soruCevabi(p,todayQ().t)))toast("Bugünün sorusunu zaten cevapladın");else kareAc("soru",todayQ().t)}else if(d.krq)showConfess({q:todayQ().t});
  else if(d.krsen){const p=allPosts().find(x=>x.id===d.krsen);if(p)kareAc("gonderi",p.kare)}else if(d.krsz){KR.suz=d.krsz;vAkis()}else if(d.krt)krTakip(d.krt);else if(d.krl)krListe(d.krl==="1");else if(d.krm)kareAc("meydan");
  else if(d.krx){if(d.krxt==="1"){KR.takipci=KR.takipci.filter(k=>k!==d.krx);toast("Takipçilerinden çıktı, haberi olmaz")}else krTakip(d.krx);krListe(d.krxt==="1")}},true);
