/* ============ YÖNETİM > PAYLAŞIM TAKVİMİ (1 Ocak 2027) ============
   Berk: "hangi gün hangi reelsler var görebilsin admin ekibi, tarihe göre, hikayeler ayrı postlar ayrı reelsler ayrı", "tıklayıp izleyebilecek".
   İki panel de AYNI çizimi kullanır: ptHTML listeyi, ptAc izleme penceresini yapar. Pano bunlara YP_KOPRU üzerinden erişir.
   Liste ve dosya adresleri sunucudan gelir (KDB.adminPaylasim, functions/paylasim-takvim.js). Kaynağı pazarlama/takvim.json, nasıl doldurulduğu: bilgi/panel.md
   Kayıt: {g gün, s saat, t reels|hikaye|post, b ad, y paylaşım yazısı, d dosyalar, k kapak, ig Instagram kodu, n not, bos 1 = o saate daha bir şey konmadı}
   Sitede giden bildirimler (t:"bildirim") de listededir: düzenli olanları sunucu ekler, tek seferlik olanlar takvim.json'dan gelir. d.duzen: kişisine göre gidenler.
   Pencere .ym-ort sınıfındadır: geri tuşu ve Esc kendiliğinden çalışır. */
const PT_TUR=[["reels","Reels","Reels yok"],["hikaye","Hikâyeler","Hikâye yok"],["post","Postlar","Post yok"]];
const PT={sc:null,gun:null};
const PT_CSS=`.pt{--p1:var(--s1,var(--yuzey));--p2:var(--s2,var(--yuzey2));--pl:var(--ln,var(--cizgi));--pi:var(--ink,var(--kagit));--pm:var(--mu,var(--soluk));--pc:var(--ac,var(--nar));--po:var(--onac,var(--on-nar));color:var(--pi)}
.pt button{font:inherit;color:inherit;text-align:left;background:none;border:0;cursor:pointer}
.pt-s{display:flex;gap:8px;overflow-x:auto;scrollbar-width:none;margin:0 -16px 18px;padding:2px 16px}.pt-s::-webkit-scrollbar{display:none}
.pt .pt-g{flex:none;width:58px;min-height:76px;padding:8px 2px;border:1px solid var(--pl);border-radius:14px;background:var(--p1);text-align:center;line-height:1.2}
.pt-g small,.pt-g b,.pt-g i{display:block}.pt-g small{font-size:12.5px;color:var(--pm)}.pt-g b{font-size:20px;font-weight:700;margin:2px 0}.pt-g i{font-style:normal;font-size:12.5px;color:var(--pm)}
.pt .pt-g[aria-pressed=true]{background:var(--pc);border-color:var(--pc);color:var(--po)}.pt-g[aria-pressed=true] small,.pt-g[aria-pressed=true] i{color:inherit}
.pt-b{font:700 18px/1.35 Figtree,system-ui,sans-serif;margin:0 0 2px}.pt-o{margin:0;color:var(--pm);font-size:14.5px}
.pt-h{display:flex;align-items:baseline;gap:8px;font:700 16px/1.4 Figtree,system-ui,sans-serif;margin:24px 0 10px}.pt-h span{font-weight:600;color:var(--pm)}
.pt-l{display:grid;grid-template-columns:repeat(auto-fill,minmax(104px,1fr));gap:14px 10px;align-items:start}
.pt .pt-k{display:block;min-width:0;width:100%}.pt-r{position:relative;display:block;aspect-ratio:9/16;border-radius:12px;overflow:hidden;background:var(--p2);border:1px solid var(--pl)}.pt-r.po{aspect-ratio:4/5}
.pt-r img{display:block;width:100%;height:100%;object-fit:cover}.pt-r svg{position:absolute;left:6px;bottom:6px;width:34px;height:34px;padding:8px;border-radius:50%;background:rgba(3,6,14,.62);color:#fff}
.pt-r em{position:absolute;right:6px;top:6px;padding:2px 8px;border-radius:9px;background:rgba(3,6,14,.68);color:#fff;font:600 12.5px/1.5 Figtree,system-ui,sans-serif}
.pt-r.ys{display:grid;place-items:center;padding:10px;text-align:center;font-size:13px;line-height:1.35;color:var(--pm);border-style:dashed}
.pt-k>b{display:block;margin-top:7px;font-size:14px;font-weight:600;line-height:1.3;overflow-wrap:anywhere}.pt-k>small{display:block;margin-top:1px;font-size:13px;color:var(--pm);font-variant-numeric:tabular-nums}
.pt-y{margin:0;color:var(--pm);font-size:14.5px}.pt-n{margin:26px 0 0;color:var(--pm);font-size:13.5px;line-height:1.5;text-wrap:pretty}
.pt-k:focus-visible .pt-r,.pt-g:focus-visible{outline:2px solid var(--pc);outline-offset:2px}
.pt-bl{border:1px solid var(--pl);border-radius:12px;background:var(--p1);overflow:hidden}.pt-bl>*{display:flex;gap:12px;width:100%;padding:12px 14px;border-bottom:1px solid var(--pl)}.pt .pt-bl>button{border-bottom:1px solid var(--pl)}.pt .pt-bl>:last-child{border-bottom:0}
.pt-bs{flex:none;width:44px;font-weight:600;font-size:14px;font-variant-numeric:tabular-nums;line-height:1.45}.pt-bi{flex:1;min-width:0;overflow-wrap:anywhere}.pt-bi b{display:block;font-weight:600;font-size:15px;line-height:1.35}.pt-bi span{display:block;margin-top:2px;font-size:14.5px;line-height:1.45;white-space:pre-line}.pt-bi small{display:block;margin-top:3px;font-size:13.5px;color:var(--pm)}.pt-bl img{flex:none;width:54px;height:72px;object-fit:cover;border-radius:8px}
.pt-d{margin-top:10px;border:1px solid var(--pl);border-radius:12px;background:var(--p1);overflow:hidden}.pt-d summary{min-height:48px;padding:12px 14px;font-weight:600;font-size:15px;cursor:pointer}.pt-d .pt-bl{border:0;border-top:1px solid var(--pl);border-radius:0}.pt-d .pt-bs{width:76px}
@media(min-width:700px){.pt-l{grid-template-columns:repeat(auto-fill,minmax(132px,1fr))}}`;
const ptTarih=(g,o)=>new Date(g+"T12:00:00+03:00").toLocaleDateString("tr-TR",{timeZone:"Europe/Istanbul",...o});
const ptBugun=()=>new Date(Date.now()+108e5).toISOString().slice(0,10);
const ptAn=x=>Date.parse(`${x.g}T${x.s}:00+03:00`);
// adresler sadece kendi depomuzdan gelir, başka bir şey gelirse gösterilmez
const ptUrl=u=>typeof u==="string"&&/^https:\/\/firebasestorage\.googleapis\.com\//.test(u)?u:"";
// Seçili gün listede yoksa bugün, bugün de yoksa sıradaki gün, o da yoksa son gün
function ptSec(l,gun){const g=[...new Set(l.map(x=>x.g))].sort(),b=ptBugun();return{g,s:g.includes(gun)?gun:g.includes(b)?b:g.find(x=>x>b)||g[g.length-1]}}
// olay: gün butonunun hangi panelin tıklamasına bağlanacağı ("v2f" = Pano, "ptg" = Klasik Panel)
function ptHTML(d,gun,olay){
  const l=(d&&Array.isArray(d.l)?d.l:[]).map((x,i)=>({...x,i}));
  if(!l.length)return `<style>${PT_CSS}</style><div class="pt"><p class="pt-y">Takvimde henüz paylaşım yok.</p></div>`;
  const {g,s}=ptSec(l,gun),b=ptBugun(),bu=l.filter(x=>x.g===s).sort((x,y)=>x.s<y.s?-1:x.s>y.s?1:0),say=k=>l.filter(x=>x.g===k&&!x.bos&&x.t!=="bildirim").length,simdi=Date.now();
  const kart=x=>{const im=ptUrl(x.k),v=x.t==="reels",n=(x.d||[]).length,var_=n||x.ig;
    return `<button class="pt-k" data-pt="${x.i}"${x.bos?" disabled":""}><span class="pt-r${x.t==="post"?" po":""}${im?"":" ys"}">${im?`<img src="${esc(im)}" alt="" loading="lazy">`:x.bos?"Daha hazır değil":var_?"Instagram'da izle":"Görseli panelde yok"}${v&&im?'<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5.500v13l11-6.500z"/></svg>':""}${n>1?`<em>${n} görsel</em>`:""}</span><b>${esc(x.b)}</b><small>${esc(x.s)}${!x.bos&&ptAn(x)>simdi?", daha çıkmadı":""}</small></button>`};
  const bl=bu.filter(x=>x.t==="bildirim"),hg=new Date(s+"T12:00:00Z").getUTCDay(),dz=s>=(d.bas||"9")?(d.duzen||[]).filter(x=>x[3]==null||x[3]===hg):[];
  const bsat=x=>{const im=ptUrl(x.k),e=im?"button":"div";return `<${e} ${im?`data-pt="${x.i}"`:""}><span class="pt-bs">${esc(x.s)}</span><span class="pt-bi"><b>${esc(x.b)}</b>${x.y?`<span>${esc(x.y)}</span>`:""}${x.soru&&typeof todayQ==="function"?`<small>O akşamın sorusu: ${esc(todayQ(ptAn(x)+6e4).t)}</small>`:""}<small>${esc(x.kime||"")}${ptAn(x)>simdi?`${x.kime?", ":""}daha gitmedi`:""}</small></span>${im?`<img src="${esc(im)}" alt="" loading="lazy">`:""}</${e}>`};
  const top=bu.filter(x=>!x.bos&&x.t!=="bildirim"),sirada=top.find(x=>ptAn(x)>simdi);
  setTimeout(ptKaydir,0);
  return `<style>${PT_CSS}</style><div class="pt"><div class="pt-s scroll" role="group" aria-label="Gün seç" data-pts="${s}">${g.map(k=>`<button class="pt-g" data-${olay}="${olay==="v2f"?"pt:":""}${k}" aria-pressed="${k===s}" aria-label="${ptTarih(k,{day:"numeric",month:"long",weekday:"long"})}, ${say(k)} paylaşım"><small>${k===b?"Bugün":ptTarih(k,{weekday:"short"})}</small><b>${+k.slice(8)}</b><i>${ptTarih(k,{month:"short"})}</i></button>`).join("")}</div>
  <p class="pt-b">${ptTarih(s,{day:"numeric",month:"long",weekday:"long"})}</p><p class="pt-o">${top.length} paylaşım${bl.length?`, ${bl.length} bildirim`:""} var.${s===b&&sirada?` Sıradaki, saat ${esc(sirada.s)}: ${esc(sirada.b)}`:""}</p>
  ${PT_TUR.map(([k,ad,yok])=>{const y=bu.filter(x=>x.t===k);return `<section data-ptt="${k}"><h3 class="pt-h">${ad} <span>${y.filter(x=>!x.bos).length}</span></h3>${y.length?`<div class="pt-l">${y.map(kart).join("")}</div>`:`<p class="pt-y">${yok}.</p>`}</section>`}).join("")}
  <section data-ptt="bildirim"><h3 class="pt-h">Sitede giden bildirimler <span>${bl.length}</span></h3>${bl.length?`<div class="pt-bl">${bl.map(bsat).join("")}</div>`:`<p class="pt-y">${s<(d.bas||"")?"Bu günün bildirimleri kayıtlı değil.":"Bildirim yok."}</p>`}${dz.length?`<details class="pt-d" data-d="ptdz"><summary>Kişisine göre gidenler (${dz.length})</summary><div class="pt-bl">${dz.map(x=>`<div><span class="pt-bs">${esc(x[0])}</span><span class="pt-bi"><b>${esc(x[1])}</b><small>${esc(x[2])}</small></span></div>`).join("")}</div></details>`:""}</section>
  <p class="pt-n">Saatler paylaşım planındaki saatlerdir. Panel, paylaşımın Instagram'da gerçekten çıkıp çıkmadığını kontrol etmez.${s<"2026-12-28"?" 28 Aralık'tan önceki günlerde sadece Reels'ler kayıtlı, hikâye ve postlar yok.":""} Liste en son ${d.guncel?ptTarih(d.guncel,{day:"numeric",month:"long"}):"—"} tarihinde güncellendi.</p></div>`}
// Gün şeridi: gün değişince seçili gün ortaya gelir, ekran kendi yenilenince şerit elle kaydırıldığı yerde kalır
function ptKaydir(){const f=$("#admYeni"),b=[document];try{if(f&&f.contentDocument)b.push(f.contentDocument)}catch(e){}
  for(const dc of b){const s=dc.querySelector(".pt-s");if(!s||s.ptHazir)continue;s.ptHazir=true;
    if(PT.gun===s.dataset.pts&&PT.sc!=null)s.scrollLeft=PT.sc;else{const x=s.querySelector("[aria-pressed=true]");if(x)s.scrollLeft=x.offsetLeft-s.offsetLeft-(s.clientWidth-x.offsetWidth)/2}
    PT.gun=s.dataset.pts;PT.sc=s.scrollLeft;s.addEventListener("scroll",()=>{PT.sc=s.scrollLeft},{passive:true})}}
function ptKlasik(){
  const yen=()=>{if($("#adm.open")&&ADM.tab==="paylasim")openAdminRemote()};
  if(!PT.yuk&&window.KDB&&KDB.adminPaylasim&&(!PT.d||Date.now()-PT.at>3e5)&&!(PT.hata&&Date.now()-PT.at<6e4)){PT.yuk=true;KDB.adminPaylasim().then(d=>{if(!d||!Array.isArray(d.l))throw 0;PT.d=d;PT.hata=false}).catch(()=>{PT.hata=true}).then(()=>{PT.yuk=false;PT.at=Date.now();yen()})}
  if(!PT.d)return `<p class="muted" style="font-size:14px;padding:18px 4px">${PT.hata?"Takvim şu an okunamadı. Bir dakika sonra yeniden dene.":"Yükleniyor…"}</p>`;
  setTimeout(()=>{document.querySelectorAll("#adm [data-ptg]").forEach(b=>b.onclick=()=>{ADM.ptGun=b.dataset.ptg;openAdminRemote()});document.querySelectorAll("#adm [data-pt]").forEach(b=>b.onclick=()=>ptAc(PT.d,+b.dataset.pt))},0);
  return `<p class="ym-ara">Instagram ve Facebook'ta hangi gün ne çıkıyor, sitede hangi bildirim gidiyor. Dokun, izle.</p>`+ptHTML(PT.d,ADM.ptGun,"ptg")}
// ---- izleme penceresi: Reels'te video, postta yana kayan görseller, hikâyede tek görsel; altında paylaşım yazısı ----
function ptAc(d,i){
  const x=d&&d.l&&d.l[i];if(!x||x.bos||$("#ptV"))return;
  const u=(x.d||[]).map(ptUrl).filter(Boolean),vid=x.t==="reels",ig=/^[\w-]{8,16}$/.test(x.ig||"")?`https://www.instagram.com/${vid?"reel":"p"}/${x.ig}/`:"";
  const w=document.createElement("div");w.className="ym-ort pt-v";w.id="ptV";w.setAttribute("role","dialog");w.setAttribute("aria-modal","true");w.setAttribute("aria-label",x.b);
  w.innerHTML=`<header><span><b>${esc(x.b)}</b><small>${ptTarih(x.g,{day:"numeric",month:"long",weekday:"long"})}, ${esc(x.s)}</small></span><button data-ympv aria-label="Kapat">${IC.close}</button></header>
  <div class="pt-m">${!u.length?`<p>${ig?"Bu videonun dosyası panelde yok. Instagram'da izleyebilirsin.":"Bu paylaşımın görseli panelde yok."}</p>`:vid?`<video src="${esc(u[0])}" ${ptUrl(x.k)?`poster="${esc(x.k)}"`:""} controls autoplay playsinline controlslist="nodownload"></video>`:`<div class="pt-sl">${u.map((a,n)=>`<img src="${esc(a)}" alt="${esc(x.b)}, ${n+1}. görsel"${n>1?' loading="lazy"':""}>`).join("")}</div>${u.length>1?`<button class="pt-ok sol" hidden aria-label="Önceki görsel">‹</button><button class="pt-ok sag" aria-label="Sonraki görsel">›</button><em class="pt-sy">1 / ${u.length}</em>`:""}`}</div>
  ${x.y||x.n||ig?`<footer>${x.n?`<small>${esc(x.n)}</small>`:""}${x.y?`<p>${esc(x.y)}</p>`:""}<div>${x.y?'<button class="btn line sm" data-ptk>Yazıyı kopyala</button>':""}${ig?`<a class="btn line sm" href="${ig}" target="_blank" rel="noopener">Instagram'da aç</a>`:""}</div></footer>`:""}`;
  const kapat=()=>{const v=w.querySelector("video");if(v){v.pause();v.removeAttribute("src");v.load()}w.remove();const f=$("#admYeni");if(f)try{f.contentWindow.focus()}catch(e){}};
  w.querySelector("[data-ympv]").onclick=kapat;
  const v=w.querySelector("video"),m=w.querySelector(".pt-m"),s=w.querySelector(".pt-sl");
  const bozuk=()=>{if(w.isConnected)m.innerHTML=`<p>${vid?"Video":"Görsel"} açılamadı. İnternetini kontrol edip yeniden dene.</p>`};
  if(v)v.onerror=bozuk;
  if(s){if(u.length===1)s.firstElementChild.onerror=bozuk;
    if(u.length>1){const sy=w.querySelector(".pt-sy"),no=()=>Math.round(s.scrollLeft/(s.clientWidth||1)),sol=w.querySelector(".sol"),sag=w.querySelector(".sag"),yaz=()=>{const n=no();sy.textContent=`${n+1} / ${u.length}`;sol.hidden=!n;sag.hidden=n>=u.length-1},git=y=>s.scrollTo({left:(no()+y)*s.clientWidth,behavior:matchMedia("(prefers-reduced-motion:reduce)").matches?"auto":"smooth"});
      s.addEventListener("scroll",yaz,{passive:true});sol.onclick=()=>git(-1);sag.onclick=()=>git(1);requestAnimationFrame(yaz);w.addEventListener("keydown",e=>{if(e.key==="ArrowLeft")git(-1);if(e.key==="ArrowRight")git(1)})}}
  const k=w.querySelector("[data-ptk]");if(k)k.onclick=()=>(navigator.clipboard?navigator.clipboard.writeText(x.y):Promise.reject()).then(()=>toast("Yazı kopyalandı")).catch(()=>toast("Kopyalanamadı"));
  document.body.appendChild(w);w.querySelector("[data-ympv]").focus({preventScroll:true})}
