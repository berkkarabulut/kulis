/* ============ SELFİE, HİKÂYE, TAKİP (2 Ocak 2027) ============
   Berk: avatarla selfie çekilsin, akışta gönderi ya da profilde hikâye olsun; üyeler birbirini takip etsin; akışa "Takip ettiklerin" gelsin; sohbette avatar çıkartması.
   Günün sorusu ve cevapları eskisi gibi kalır, oraya selfie girmez (Berk, 1 Ocak 23:39).
   - Selfie bir itiraf kaydıdır (cat "selfie", p.kare). İtiraf SAYILMAZ: state.myPosts'a girmez, itiraf kapısını açmaz, Eşleş kartı olmaz. Günde 3.
   - Hikâyeler, takip ve görülenler tek istekle gelir (kareIs "akis"): açılışta, 5 dakikada bir ve sekmeye dönünce. Sunucu: functions/kare.js.
   - Kapatmak gerekirse: config/genel.kare = false. Site 5 dakika içinde eski hâline döner (bölüm yeni açılışta hiç gelmez).
   Kamera, hikâye ekranı, çıkartma: gec/kare.js (gerekince iner). Test: tests/site/kare.mjs */
const KR={acik:false,meydan:false,/* Berk, 1 Ocak 23:38: beklesin */tk:[],takipci:null,yakin:[],hk:[],benim:[],an:0,tAn:0,gorB:new Set(),gorT:0,say:0,kpr:null,yuk:false};
const KR_IC={kam:'<path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/>',arti:'<path d="M12 5v14M5 12h14"/>',kalp:'<path d="M12 20s-7-4.5-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.5-7 10-7 10z"/>',mey:'<path d="M4 20V9l8-5 8 5v11M4 12h16M9 20v-5h6v5"/>',sag:'<path d="M9 6l6 6-6 6"/>',yildiz:'<path d="M12 3.500l2.600 5.400 5.900.800-4.300 4.100 1 5.900L12 16.900 6.800 19.700l1-5.900L3.500 9.700l5.900-.800z"/>',kisi:'<circle cx="10" cy="8" r="4"/><path d="M3 20c0-7 14-7 14 0M19 8v6M16 11h6"/>',ok:'<path d="M5 12.5l4.500 4.500L19 7.500"/>'};
const krIc=(k,w=20)=>`<svg viewBox="0 0 24 24" width="${w}" height="${w}" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${KR_IC[k]}</svg>`;
const krYayin=()=>{const t=Date.now();return KR.hk.filter(h=>h.bitis>t&&!state.hidden.has("u:"+h.k))};
const krGizli=()=>{try{return JSON.parse(localStorage.getItem("kulis_hk_gizle")||"[]")}catch(e){return []}};
function krGizle(k){try{localStorage.setItem("kulis_hk_gizle",JSON.stringify([...new Set([...krGizli(),k])].slice(-200)))}catch(e){}krTaze()}
const krHik=k=>KR.acik?krYayin().filter(h=>h.k===k&&!(k!=="me"&&krGizli().includes(k))):[];
const krHal=k=>{const h=krHik(k);return h.length?h.every(x=>x.gor)?" kr-hal gorulmus":" kr-hal":""};
const krKod=u=>/^preset:y1/.test(String((u||{}).photo||""));
const krAvatarli=()=>Object.keys(U).filter(k=>krKod(U[k]));// kendi yaptığı avatarı olanlar
const krTakipte=k=>KR.tk.includes(k);
const krEkip=()=>!!(R.admin||R.isMod);
const krMesgul=()=>{const e=document.querySelector("#kareKutu");return !!(e&&!e.hidden)};
function krTaze(){if(state.tab==="akis"||state.tab==="ben")rerender();const s=$("#sheet .kpr");if(s&&KR.kpr)kareKisi(KR.kpr)}
// sunucunun cevabı üyeye ne diyecek
function krNeden(e,ne){const m=String(e&&e.message||""),c=String(e&&e.code||"");
  if(/gunluk/.test(m))return ne==="selfie"?"Bugünkü 3 selfie hakkın doldu, yarın yine çekebilirsin.":"Bugün 10 hikâye paylaştın, yarın yenilerini ekleyebilirsin.";
  if(/kelime/.test(m))return "Yazıda izin verilmeyen bir kelime var, onu değiştir.";
  if(/iletisim/.test(m))return "Telefon numarası, sosyal medya adı ve link yazılamaz.";
  if(/bahset/.test(m))return "Sadece karşılıklı takipleştiğin birinden bahsedebilirsin.";
  if(/\bban\b/.test(m))return "Hesabın kısıtlı olduğu için şu an paylaşamazsın.";
  if(/sinir/.test(m))return ne==="takip"?"En fazla 500 kişiyi takip edebilirsin.":"Listen doldu.";
  if(/not-found/.test(c)||/\byok\b/.test(m))return ne==="takip"?"Bu kişi takip edilemiyor.":"Bu hikâye artık yok.";
  return "Olmadı. "+hataNeden(e)}
// üye listesinde olmayan kişinin adı ve avatarı kendi kaydından gelir
async function krKisiler(l){const y=[...new Set(l)].filter(k=>k&&k!=="me"&&!(U[k]&&U[k].n)).slice(0,60);await Promise.all(y.map(k=>KDB.userPub(k).then(d=>{if(d)putUser(k,d)}).catch(()=>{})))}
function krCoz(h){let v;try{v=JSON.parse(h.v)}catch(e){return null}const me=h.k===R.uid,b=h.b||{},oy=h.oy||{};
  const og=(v.og||[]).map((o,i)=>{const c=oy[i]||{},x={...o};if(o.t==="anket"||o.t==="test"){x.sec=o.s;x.n=[0,1,2].map(j=>+c[j]||0);if(b.oy&&b.oy[i]!=null)x.oy=b.oy[i]}
    if(o.t==="kay"){if(c.n)x.ort=Math.round(c.t/c.n);if(b.oy&&b.oy[i]!=null)x.oy=b.oy[i]}if(o.t==="soru"&&b.cv&&b.cv[i])x.oy=1;return x});
  return {...v,og,id:h.id,k:me?"me":h.k,ben:me?1:0,ts:h.ts,bitis:h.bitis,alt:agoOf(h.ts),nGor:h.n||0,s:b.e==="❤️",gor:me||h.b?1:0,kim:h.kim==="t"?"Takipçilerin":h.kim==="y"?"Yakınların":""}}
// açılışta, 5 dakikada bir, sekmeye dönünce. Hikâye izlenirken liste değişmez
async function krYukle(zorla){if(!REMOTE||!window.KDB||!KDB.kareIs||!KDB.uid||!state.me||KR.yuk||!zorla&&(Date.now()-KR.an<5*60e3||krMesgul()))return;
  const u=KDB.uid;KR.yuk=true;try{const r=await KDB.kareIs("akis");if(KDB.uid!==u)return;KR.an=Date.now();if(r.kapali){if(KR.acik)kareKapat();return}
    KR.tk=r.tk||[];KR.hk=(r.l||[]).map(krCoz).filter(Boolean).sort((a,b)=>a.ts-b.ts);await krKisiler([...KR.hk.map(h=>h.k),...KR.tk,...KR.hk.flatMap(h=>h.og.map(o=>o.u))]);KR.hk=KR.hk.filter(h=>h.k==="me"||U[h.k]);if(KDB.uid!==u)return;
    if(!KR.acik)kareSiteAc();else if(!krMesgul())krTaze()}catch(e){KR.an=Date.now()-4*60e3;console.warn("kare",e&&(e.code||e.message))}finally{KR.yuk=false}}
function krTakip(k){const i=KR.tk.indexOf(k),n=(userOf(k)||{}).n||"Üye",ac=i<0;if(ac)KR.tk.push(k);else KR.tk.splice(i,1);krTaze();
  KDB.kareIs("takip",{k,acik:ac}).then(()=>{toast(ac?`${n} artık "Takip ettiklerin" akışında`:`${n} takipten çıktı`);KR.an=0;krYukle()}).catch(e=>{const j=KR.tk.indexOf(k);if(ac&&j>=0)KR.tk.splice(j,1);if(!ac&&j<0)KR.tk.push(k);krTaze();toast(krNeden(e,"takip"))})}
async function krTakipciYukle(zorla){if(!zorla&&Date.now()-KR.tAn<5*60e3)return;KR.tAn=Date.now();try{const r=await KDB.kareIs("takipciler");KR.takipci=r.l||[];KR.yakin=r.yakin||[];await krKisiler([...KR.takipci,...KR.yakin]);const e=$("#krTks");if(e)e.textContent=KR.takipci.length}catch(e){KR.tAn=0}}
// kamera ekranı buraya sorar: kabul edilirse true
async function krGonderi(v,de){try{await KDB.kareIs("selfie",v)}catch(e){de(krNeden(e,"selfie"));return false}try{track("selfie")}catch(e){}
  state.tab="akis";state.cat="hepsi";state.sort="yeni";render();scrollTo(0,0);setTimeout(()=>toast("Selfie'n akışta"),150);return true}
async function krHikaye(h,kim,de){try{await KDB.kareIs("paylas",{h,kim})}catch(e){de(krNeden(e,"hikaye"));return false}try{track("hikaye_uye")}catch(e){}
  await krYukle(true);state.tab="ben";render();scrollTo(0,0);setTimeout(()=>toast("Hikâyen profilinde, 24 saat kalacak"),150);return true}
function krGor(h){if(h.ben)return;KR.gorB.add(h.id);clearTimeout(KR.gorT);KR.gorT=setTimeout(krGorYaz,2500)}
function krGorYaz(){const ids=[...KR.gorB];KR.gorB.clear();if(ids.length)KDB.kareIs("gor",{ids}).catch(()=>{})}
// itirafı olmayan üye izler ama karışamaz (itiraf kapısı, 96-itiraf-kapisi.js)
function krIzin(){if(!itirafKapisiKapali())return true;const e=document.querySelector("#kareKutu");if(e&&e._geri)e._geri();itkPencere("tepki");return false}
function krOy(h,i,v){KDB.kareIs("oy",{id:h.id,i,v}).then(r=>{const c=(r.oy||{})[i]||{},o=h.og[i];o.n=[0,1,2].map(j=>+c[j]||0);if(c.n)o.ort=Math.round(c.t/c.n);const e=document.querySelector("#kareKutu");if(e&&!e.hidden)kareAc("ciz",h)}).catch(e=>console.warn("hikaye-oy",e&&e.message))}
function krTepki(h,e,de){KDB.kareIs("tepki",{id:h.id,e}).then(()=>{if(de)de("Tepkin gitti")}).catch(x=>{if(de)de(krNeden(x))})}
async function krCevap(h,i,c,de){try{await KDB.kareIs("cevap",{id:h.id,i,c});return true}catch(e){de(krNeden(e));return false}}
// cevap yazısı sohbete gider; sohbet yoksa normal mesaj isteği ekranı, yazı içinde hazır
function krHikayeyeYaz(h,m,de,kapat){const c=state.chats.find(c=>c.u===h.k&&c.status==="open"),t="Hikâyene: "+m;
  if(c){const bad=typeof contactBlock==="function"&&contactBlock(m);if(bad){de("Mesajda "+bad+" paylaşılamaz");return}KDB.sendMsg(c.id,t).then(()=>de("Sohbete gitti")).catch(e=>de("Gitmedi. "+hataNeden(e)));return}
  kapat();startDM(h.k);let n=0;const z=setInterval(()=>{const e=$("#dmIn");if(e){clearInterval(z);e.value=t.slice(0,300);e.dispatchEvent(new Event("input",{bubbles:true}))}else if(++n>20)clearInterval(z)},150)}
async function krSikayet(h,sebep,de){try{await KDB.kareIs("sikayet",{id:h.id,sebep});KR.hk=KR.hk.filter(x=>x!==h);return true}catch(e){de(krNeden(e));return false}}
async function krHikSil(h,de){try{await KDB.kareIs("sil",{id:h.id});KR.hk=KR.hk.filter(x=>x.id!==h.id);if(R.krP)R.krP=R.krP.filter(x=>x.id!==h.id);return true}catch(e){de(krNeden(e));return false}}
async function krPanelTamam(h,de){try{await KDB.kareIs("tamam",{id:h.id});if(R.krP)R.krP=R.krP.map(x=>x.id===h.id?{...x,sk:[],gizli:false,tamam:true}:x).filter(x=>x.bitis>Date.now());return true}catch(e){de(krNeden(e));return false}}
async function krGorenler(h){try{const r=await KDB.kareIs("gorenler",{id:h.id});await krKisiler(r.l.map(x=>x.k));const l=r.l.filter(x=>U[x.k]);h.nGor=r.l.length;h.gor2=l.map(x=>[x.k,x.e]);
  h.og.forEach((o,i)=>{const c=(r.oy||{})[i]||{};if(o.t==="soru")o.cv=l.filter(x=>x.cv[i]).map(x=>[x.k,x.cv[i]]);if(o.t==="anket"||o.t==="test")o.n=[0,1,2].map(j=>+c[j]||0);if(c.n&&o.t==="kay")o.ort=Math.round(c.t/c.n)});return true}catch(e){return false}}
// selfie ve hikâye kendi yaptığın avatarla çekilir. Yoksa önce avatar yapılır, bitince kaldığı yerden sürer
function krAvatar(f){if(krKod(state.me)){f();return}
  openSheet(`<h2>Önce avatarını yap</h2><p class="muted" style="margin:8px 0 16px">Selfie ve hikâye kendi yaptığın avatarla çekiliyor. Saçını, yüzünü, kıyafetini seç, bir dakika sürmez.</p><button class="btn wide" id="krAvY">Avatarımı yap</button>`);
  $("#krAvY").onclick=()=>{closeSheet();avatarYap({g:["Kadın","Erkek"].includes(state.me.g)?state.me.g:null,photo:state.me.photo},kod=>{state.me.photo=kod;save();render();toast("Avatarın kaydedildi");setTimeout(f,200)})}}

/* ---- akış: selfie kartı ---- */
{const mp=mapPost;mapPost=function(p){const r=mp.apply(this,arguments);if(p&&p.cat==="selfie"){r.kare=p.kare&&typeof p.kare==="object"?p.kare:{};if(r.t==="Selfie")r.t=""}return r}}
// kendi selfie'leri itiraf listesine karışmaz: itiraf sayısı, kapı, 15 dakika ve "son itirafın" soruları onlara bakmaz
{const bb=benimBirlestir;benimBirlestir=function(){const l=bb.apply(this,arguments);KR.benim=l.filter(p=>p.kare);return l.filter(p=>!p.kare)}}
{const pb0=postBul;postBul=function(id){return pb0.apply(this,arguments)||KR.benim.find(x=>x.id===id)||null}}
{const wh=who;who=function(k){const h=wh.apply(this,arguments),c=krHal(k);return c?h.replace('<span class="av',`<span data-krh="${esc(k)}" class="av${c}`):h}}
const krFoto=(p,ek="",yatay)=>`<div class="kr-f${yatay?" yatay":""}"${yatay?` data-open="${p.id}"`:""} data-krk="${esc(p.kare.v||p.u)}" data-kro="${esc(JSON.stringify({...p.kare,v:0}))}" aria-label="${esc((userOf(p.u)||{}).n||"")} selfie'si">${ek}</div>`;
{const ph=postHTML;postHTML=function(p,opts){const h=ph.apply(this,arguments);if(!p||!p.kare)return h;
  return h.replace(/<blockquote[\s\S]*?<\/blockquote>/,()=>`${p.t?`<p class="kr-y">${esc(p.t)}</p>`:""}<div class="kr-sc">${krFoto(p,p.u==="me"||!KR.acik?"":`<button type="button" class="kr-sen" data-krsen="${p.id}">${krIc("kam",17)}Sen de çek</button>`,!(opts&&opts.full))}</div>`)}}
{const al=alinti;alinti=function(p){return p&&p.kare&&!p.t?"Selfie":al.apply(this,arguments)}}
// resimler ekrana yaklaşınca çizilir
const KR_IO="IntersectionObserver" in window?new IntersectionObserver(l=>l.forEach(x=>{if(!x.isIntersecting)return;KR_IO.unobserve(x.target);krCiz(x.target)}),{rootMargin:"500px"}):null;
async function krCiz(e){try{if(e.dataset.krc!=null){const g=await kareCikart(e.dataset.krk,+e.dataset.krc);if(g)e.innerHTML=`<img src="${g}" alt="Avatar çıkartması" width="150" height="150">`;return}
  const r=await kareResim(e.dataset.krk,JSON.parse(e.dataset.kro),e.classList.contains("yatay"),(g=>g<=400?400:g<=800?800:1080)(e.clientWidth*Math.min(3,devicePixelRatio||1)));if(!r||!(r.r||r.h))return;const d=document.createElement("div");d.className="kr-r";if(r.r){const i=new Image();i.alt="";i.src=r.r;try{await i.decode()}catch(x){}d.append(i)}else{d.style.filter=r.f==="none"?"":r.f;d.innerHTML=r.h}e.querySelectorAll(".kr-r").forEach(x=>x.remove());e.prepend(d)}catch(x){}}
function krTara(){document.querySelectorAll("[data-krk]:not([data-krd])").forEach(e=>{e.dataset.krd=1;if(KR_IO)KR_IO.observe(e);else krCiz(e)})}
{let b=0;new MutationObserver(()=>{if(b)return;b=requestAnimationFrame(()=>{b=0;krTara()})}).observe(document.body,{childList:true,subtree:true})}

/* ---- "Takip ettiklerin" ---- */
function kareSiteAc(){if(KR.acik)return;KR.acik=true;if(!AU_SIRA.some(x=>x[0]==="takip"))AU_SIRA.splice(1,0,["takip","Takip ettiklerin","Sadece onların paylaştıkları"]);if(!krMesgul())rerender()}
function kareKapat(){KR.acik=false;const i=AU_SIRA.findIndex(x=>x[0]==="takip");if(i>=0)AU_SIRA.splice(i,1);if(state.sort==="takip")state.sort="populer";rerender()}
{const rs=remoteStartListeners;remoteStartListeners=function(){const r=rs.apply(this,arguments);if(KR.uid!==KDB.uid){KR.uid=KDB.uid;Object.assign(KR,{tk:[],takipci:null,yakin:[],hk:[],benim:[],an:0,tAn:0});setTimeout(()=>krYukle(true),1200)}return r}}
setInterval(()=>{if(!document.hidden)krYukle()},60e3);document.addEventListener("visibilitychange",()=>{if(document.hidden)krGorYaz();else krYukle()});
{const si=showIncoming;showIncoming=function(){const r=si.apply(this,arguments);try{if(CALL.phase==="incoming"&&krMesgul())kareAc("sustur")}catch(e){}return r}}
{const qk=qCard;qCard=function(){KR.say=1;try{return qk.apply(this,arguments)}finally{KR.say=0}}}// cevap sayısı süzgece takılmasın
{const ap=allPosts;allPosts=function(){const l=ap();return KR.acik&&!KR.say&&state.sort==="takip"&&state.tab==="akis"&&state.cat!=="soru"?l.filter(p=>!p.anon&&(p.u==="me"||krTakipte(p.u))):l}}
{const va=vAkis;vAkis=function(){const r=va.apply(this,arguments);if(KR.acik)try{krAkis()}catch(e){console.warn("kare",e)}return r}}
function krAkis(){const v=$("#view");if(!v||state.tab!=="akis"||!state.me)return;
  if(state.sort==="takip"&&!KR.tk.length&&state.cat!=="soru"){v.querySelectorAll("article.it,.feat,.empty,.bos").forEach(e=>e.remove());const d=document.createElement("div");d.className="kr-bos";d.innerHTML=`<span>${krIc("kisi",26)}</span><b>Kimseyi takip etmiyorsun</b><p>Birinin profiline girip "Takip et" dersen itirafları ve selfie'leri burada birikir.</p>`;v.querySelector(".feed-head").after(d)}}

/* ---- hikâye şeridi: Astrolog hep başta, sonra sen, sonra takip ettiklerin ---- */
{const sh=hkSiraEkle;hkSiraEkle=function(){const r=sh.apply(this,arguments);try{krSira()}catch(e){}return r}}
function krSira(){const s=$("#hkSira");if(!KR.acik||!s||s.querySelector(".kr-hk"))return;const k=[["me",krHik("me").length?"Hikâyen":"Hikâye ekle"],...KR.tk.filter(k=>U[k]&&krHik(k).length).map(k=>[k,userOf(k).n])],as=s.querySelector(".as-hk"),f=document.createElement("template");
  f.innerHTML=k.map(([u,a])=>{const h=krHik(u),g=h.length&&h.every(x=>x.gor);return `<button type="button" class="hk-c kr-hk${!h.length?" kr-ekle":g?" goruldu":""}" ${h.length?`data-krh="${esc(u)}"`:'data-krhe="1"'}><span class="hl"><span class="hi">${av(u,58,true)}</span>${h.length?"":`<i>${krIc("arti",14)}</i>`}</span><b>${esc(a)}</b></button>`}).join("");
  if(as)as.after(f.content);else s.prepend(f.content)}

/* ---- profilim ve başkasının profili ---- */
{const vb=vBen;vBen=function(){const r=vb.apply(this,arguments);if(KR.acik)try{krBen()}catch(e){console.warn("kare",e)}return r}}
const krKareler=k=>k==="me"?KR.benim:[...new Map([...((typeof PK_CEP!=="undefined"&&PK_CEP[k]||{}).l||[]),...(R.mapped||[]).filter(p=>p.u===k)].filter(p=>p.kare&&!state.hidden.has("p:"+p.id)).map(p=>[p.id,p])).values()].sort((a,b)=>(b.ts||0)-(a.ts||0));
const krIzgara=(l,b)=>l.length?`<div class="kr-iz">${l.slice(0,9).map(p=>`<button type="button" data-open="${p.id}" aria-label="Selfie'yi aç">${krFoto(p)}</button>`).join("")}</div>`:b||"";
function krBen(){const w=$("#view .pf-icerik");if(!w||w.querySelector(".kr-pf"))return;const a=w.querySelector(".pf-av .av"),h=krHal("me"),l=krKareler("me");
  if(a&&h){a.className+=h;a.dataset.krh="me"}
  const d=document.createElement("div");d.className="kr-pf";d.innerHTML=`<div class="kr-say"><button type="button" data-krl="1"><b id="krTks">${KR.takipci?KR.takipci.length:"…"}</b> takipçin</button><button type="button" data-krl="0"><b>${KR.tk.length}</b> takip ettiğin</button></div><div class="kr-ik2"><button type="button" class="btn line" data-krhe="1">${krIc("arti",18)}Hikâye ekle</button><button type="button" class="btn line" data-krs="1">${krIc("kam",18)}Selfie çek</button></div>`;
  (w.querySelector(".pf-dugme")||w.lastElementChild).after(d);krTakipciYukle();
  const b=w.querySelector("#pfBenim"),bs=b&&b.closest(".pf-baslik");if(bs&&l.length){const e=document.createElement("div");e.innerHTML=`<div class="pf-baslik"><h3>Selfie'lerim</h3></div>${krIzgara(l)}`;bs.before(e)}}
{const sp=showProfile;showProfile=function(k){KR.kpr=k;const r=sp.apply(this,arguments);if(KR.acik&&k!=="me"&&k!==KULIS_HESAP){kareKisi(k);setTimeout(()=>kareKisi(k),400);setTimeout(()=>kareKisi(k),1500)}return r}}
function kareKisi(k){const s=$("#sheet .kpr");if(!s||KR.kpr!==k||!KR.acik)return;const a=s.querySelector(".ust .av .av")||s.querySelector(".ust .av"),h=krHal(k);if(a&&h&&!a.dataset.krh){a.className+=h;a.dataset.krh=k}
  const t=krTakipte(k),ey=s.querySelector(".eylem");if(!ey)return;let b=s.querySelector(".kr-tb");if(!b){b=document.createElement("button");b.type="button";b.dataset.krt=k;ey.before(b)}b.className="btn wide kr-tb"+(t?" line":"");b.setAttribute("aria-pressed",t);b.innerHTML=krIc(t?"ok":"kisi",18)+(t?"Takip ediyorsun":"Takip et");
  ey.classList.add("kr-ey");const l=krKareler(k),ls=s.querySelector("#pkListe");if(l.length&&ls&&!s.querySelector(".kr-iz")){const e=document.createElement("div");e.innerHTML=`<h3 class="kr-b">Selfie'leri</h3>${krIzgara(l)}`;ls.before(e)}}
async function krListe(t){if(t&&!KR.takipci)await krTakipciYukle(true);const l=(t?KR.takipci||[]:KR.tk).filter(k=>U[k]);openSheet(`<div class="sheet-head"><h2>${t?"Takipçilerin":"Takip ettiklerin"}</h2></div>${t?'<p class="muted" style="font-size:14px;margin:-4px 0 10px">Kaç kişinin seni takip ettiğini sadece sen görürsün. Yıldızladıkların yakınların olur: hikâyeni istersen sadece onlara gösterirsin, haberleri olmaz.</p>':""}${l.map(k=>`<div class="kr-ls">${who(k)}<span>${t?`<button type="button" class="kr-yk" data-kry="${esc(k)}" aria-pressed="${KR.yakin.includes(k)}" aria-label="Yakınlarına ekle">${krIc("yildiz",22)}</button>`:""}<button type="button" class="btn line sm" data-krx="${esc(k)}" data-krxt="${t?1:0}">${t?"Çıkar":"Takibi bırak"}</button></span></div>`).join("")||`<p class="empty">Henüz kimse yok.</p>`}`)}

/* ---- itiraf penceresi, sohbet çıkartması, Meydan ---- */
{const sc=showConfess;showConfess=function(opt){const r=sc.apply(this,arguments);if(KR.acik)try{const k=$("#sheet .box.big");if(k&&!(opt&&opt.q)&&!$("#sheet .kr-cf")){const b=document.createElement("button");b.type="button";b.className="kr-cf";b.dataset.krs="1";b.innerHTML=`<span>${krIc("kam",22)}</span><span><b>Avatarınla selfie çek</b><small>Yüzün görünmez, akışta paylaşırsın</small></span>${krIc("sag",18)}`;k.before(b)}}catch(e){}return r}}
// Çıkartma düz mesaj olarak gider ("Çıkartma: Âşık 😍"): bildirimde, mailde ve eski sürümde okunur kalır, sohbette yazanın avatarıyla çizilir. Sıra gec/kare.js CS ile aynı
const KR_CKA=["Selam 👋","Kahkaha 😂","Âşık 😍","Ağlayan 😢","Uykulu 😴","Kızgın 😠","Gülmekten ağlayan 🤣","Havalı 😎","Şaşkın 😲","Beğendim 👍","Uykusuz ☕","Utangaç ☺️","Şüpheci 🤔","Öpücük 😘","Sus 🤫","Yıldız gözlü 🤩"],krCkNo=t=>{const m=/^Çıkartma: (.+)$/.exec(String(t||"").trim());return m?KR_CKA.indexOf(m[1]):-1};
function krCkGonder(c,i){const t="Çıkartma: "+KR_CKA[i],re=cevapAl(),om={me:true,t,re};c.msgs.push(om);drawChat();try{track("cikartma")}catch(x){}
  KDB.sendMsg(c.id,t,re).catch(e=>{c.msgs=c.msgs.filter(x=>x!==om);drawChat();if(e&&e.code==="permission-denied"&&!state.premium&&(c.srvN||0)>=FREE_LIMIT){if(e.yerel)KDB.bekleyenSil(e.yerel);showPremium("sohbet");return}toast(writeErr(e,"mesaj"))})}
{const gs=gifSec;gifSec=function(c){const r=gs.apply(this,arguments);if(KR.acik&&$("#gifQ"))try{const d=document.createElement("div"),v=krKod(state.me);d.className="kr-ct";d.innerHTML=`<h3 class="gif-b">Avatar çıkartmaların</h3>${v?`<div class="kr-cs">${KR_CKA.map((a,i)=>`<button type="button" data-krk="me" data-krc="${i}" aria-label="${esc(a)}"></button>`).join("")}</div>`:`<button type="button" class="btn line wide" data-krya="1" style="margin-bottom:14px">Avatarını yap, çıkartman olsun</button>`}`;
  d.onclick=e=>{if(e.target.closest("[data-krya]")){krAvatar(()=>gifSec(c));return}const b=e.target.closest("[data-krc]");if(!b)return;closeSheet();krCkGonder(c,+b.dataset.krc)};$("#sheet .gif-p").prepend(d)}catch(e){}return r}}
{const dc=drawChat;drawChat=function(){const r=dc.apply(this,arguments);try{const c=state.chats[openIdx];if(c)document.querySelectorAll(".msgs .m:not(.kr-ckm)").forEach(m=>{const t=[...m.childNodes].find(x=>x.nodeType===3&&x.textContent.trim()),n=t?krCkNo(t.textContent):-1,ben=m.classList.contains("me");if(n<0||!krKod(ben?state.me:U[c.u]))return;const s=document.createElement("span");s.className="kr-ckr";s.dataset.krk=ben?"me":c.u;s.dataset.krc=n;s.setAttribute("aria-label",KR_CKA[n]);t.replaceWith(s);m.classList.add("kr-ckm")})}catch(e){}return r}}
// üç nokta ve paylaş: "itiraf" yerine "selfie"
{const sm=showMore;showMore=function(id){const r=sm.apply(this,arguments),p=postBul(id);if(p&&p.kare){const e=$("#mE");if(e)e.remove();$("#sheet").querySelectorAll(".menu button").forEach(b=>b.childNodes.forEach(x=>{if(x.nodeType===3)x.textContent=x.textContent.replace("İtirafı sil","Selfie'yi sil").replace("itirafı sil","selfie'yi sil").replace("İtirafı şikâyet et","Selfie'yi şikâyet et")}));
  const d=$("#mD");if(d)d.onclick=()=>{openSheet(`<h2>Selfie silinsin mi?</h2><p class="muted" style="margin:8px 0 16px">Selfie'n, altındaki yorumlar ve tepkiler kalıcı olarak silinir.</p><div style="display:grid;gap:8px"><button class="btn wide" id="krSl">Sil</button><button class="btn line wide" onclick="closeSheet()">Vazgeç</button></div>`);$("#krSl").onclick=()=>{closeSheet();KDB.deletePost(id).then(()=>{KR.benim=KR.benim.filter(x=>x.id!==id);toast("Selfie'n silindi");rerender()}).catch(e=>toast("Silinemedi. "+hataNeden(e)))}}}return r}}
{const ss=showShare;showShare=function(id){const p=postBul(id);if(p&&p.kare){kareAc("disari",p);return}return ss.apply(this,arguments)}}
{const vk=vKesfet;vKesfet=function(){const r=vk.apply(this,arguments);if(KR.acik&&KR.meydan)try{const h=$("#view .ks-head");if(h&&!$("#view .kr-my")){const b=document.createElement("button");b.type="button";b.className="kr-my";b.dataset.krm="1";b.innerHTML=`<span class="kr-my-i">${krIc("mey",22)}</span><span><b>Meydan</b><small>Köşe kafede 9 kişi oturuyor</small></span><span class="kr-my-a">${krAvatarli().slice(0,4).map(k=>av(k,30,true)).join("")}</span>`;h.before(b)}}catch(e){}return r}}

document.addEventListener("click",e=>{if(!KR.acik)return;const b=e.target.closest("[data-krh],[data-krhe],[data-krs],[data-krsen],[data-krt],[data-krl],[data-krx],[data-kry],[data-krm]");if(!b)return;const d=b.dataset;e.preventDefault();e.stopPropagation();
  if(d.krh)kareAc("izle",d.krh);else if(d.krhe){krTakipciYukle();krAvatar(()=>kareAc("hikaye"))}else if(d.krs){closeSheet();krAvatar(()=>kareAc("gonderi"))}
  else if(d.krsen){const p=allPosts().find(x=>x.id===d.krsen);if(p)krAvatar(()=>kareAc("gonderi",p.kare))}else if(d.krt)krTakip(d.krt);else if(d.krl)krListe(d.krl==="1");else if(d.krm)kareAc("meydan");
  else if(d.kry){const k=d.kry,a=!KR.yakin.includes(k);if(a)KR.yakin.push(k);else KR.yakin=KR.yakin.filter(x=>x!==k);b.setAttribute("aria-pressed",a);KDB.kareIs("yakin",{k,acik:a}).catch(x=>{KR.tAn=0;toast(krNeden(x))})}
  else if(d.krx){const k=d.krx;if(d.krxt==="1"){KR.takipci=KR.takipci.filter(x=>x!==k);KR.yakin=KR.yakin.filter(x=>x!==k);KDB.kareIs("cikar",{k}).then(()=>toast("Takipçilerinden çıktı, haberi olmaz")).catch(x=>{KR.tAn=0;toast(krNeden(x))})}else krTakip(k);krListe(d.krxt==="1")}},true);
