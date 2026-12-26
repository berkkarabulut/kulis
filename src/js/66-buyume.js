/* ============ BÜYÜME VE TUTUNDURMA (Aralık 2026) ============
   1) Burç uyum linki: kulistr.com/?uyum=takmaad&b=burç. Gelen kişi burcunu seçer, uyum yüzdesini görür, üye olmaya çağrılır.
      Üyeler Profilim'den kendi linkini hikâye görseliyle paylaşır.
   2) İtiraf cevap linki: kendi itirafını paylaşırken kulistr.com/?soru=takmaad&i=itiraf linki; gelen kişi o itirafı görür, anonim cevap yazar.
   3) Mesaj isteğinde hazır ilk cümleler (itirafa ve burç uyumuna göre).
   4) Bildirim iznini doğru anda isteme: ilk yeni bildirim (tepki, yorum, mesaj…) geldiğinde, 3 günde en fazla bir kez.
   5) Haftanın itirafı kartı (İtiraf Kralı/Kraliçesi): config/haftanin, akışın en üstünde.
   6) Kulis Saati şeridi: her akşam 21:00-21:45 arası akışın üstünde. */

// ---------- 1) Burç uyum linki ----------
const UYUM_Q=(()=>{try{const q=new URLSearchParams(location.search),n=q.get("uyum"),b=q.get("b");return n&&/^[\wçğıöşüÇĞİÖŞÜ.\-]{3,20}$/.test(n)&&Z[b]?{n,b}:null}catch(e){return null}})();
const uyumLink=()=>state.me?`https://kulistr.com/?uyum=${encodeURIComponent(state.me.n)}&b=${state.me.s}`:"https://kulistr.com/";
function uyumSayfasi(){
  if(!UYUM_Q||$("#uyumS"))return;
  try{msfSay("uyumSayfa")}catch(e){}track("uyum_sayfa");
  const z=Z[UYUM_Q.b];
  const el=document.createElement("div");el.id="uyumS";el.className="soru-s";el.setAttribute("role","dialog");el.setAttribute("aria-modal","true");el.setAttribute("aria-label","Burç uyumu");
  const sec=()=>{el.querySelector(".soru-k").innerHTML=`<div class="soru-logo">Kulis<span>.</span></div>
    <h1><b>@${esc(UYUM_Q.n)}</b> <span class="uy-z">${z.g} ${esc(z.n)}</span><br>Seninle uyumu yüzde kaç?</h1>
    <p class="muted">Burcunu seç, hemen gör. Üye olman gerekmez.</p>
    <div class="uy-grid">${SIGNS.map(s=>`<button class="uy-b" data-uy="${s.k}"><span>${s.g}</span>${esc(s.n)}</button>`).join("")}</div>
    <button class="dice" id="uyKapat" style="margin:16px auto 0;display:flex">Kulis'e göz at</button>`;
    el.querySelectorAll("[data-uy]").forEach(b=>b.onclick=()=>sonuc(b.dataset.uy));el.querySelector("#uyKapat").onclick=kapat};
  const sonuc=k=>{const p=uyum(UYUM_Q.b,k);track("uyum_sonuc");
    el.querySelector(".soru-k").innerHTML=`<div class="soru-logo">Kulis<span>.</span></div>
    <div class="uy-sonuc"><div class="uy-ikili"><span>${Z[k].g}</span><i>+</i><span>${z.g}</span></div>
      <div class="uy-yuzde" style="--p:${p}"><b id="uyP">0</b><small>%</small></div>
      <h1>Sen ${esc(Z[k].n)}, <b>@${esc(UYUM_Q.n)}</b> ${esc(z.n)}</h1>
      <p class="muted">${esc(uyumText(k,UYUM_Q.b,p))}</p></div>
    <button class="btn gold wide" id="uyKatil" style="margin-top:14px">${state.me?"Sana uyumlu kişileri keşfet":"Üye ol, sana uyumlu kişilerle eşleş"}</button>
    <button class="btn line wide" id="uyLink" style="margin-top:8px">${state.me?"Kendi uyum linkini paylaş":"Kendi uyum linkini al"}</button>
    <button class="dice" id="uyTekrar" style="margin:12px auto 0;display:flex">Başka burç dene</button>`;
    let n=0;const iv=setInterval(()=>{n=Math.min(p,n+Math.ceil(p/18));const e=$("#uyP");if(!e){clearInterval(iv);return}e.textContent=n;if(n>=p)clearInterval(iv)},40);
    el.querySelector("#uyTekrar").onclick=sec;
    const katil=()=>{try{msfSay("uyumKatil")}catch(e){}track("uyum_katil");kapat();
      if(state.me){state.tab="kesfet";render();return}
      if(typeof misafirKayit==="function"&&MSF.on)misafirKayit();else if(typeof startOnb==="function")startOnb()};
    el.querySelector("#uyKatil").onclick=katil;
    el.querySelector("#uyLink").onclick=()=>{if(state.me){kapat();uyumPaylas()}else katil()}};
  const kapat=()=>{el.remove();document.documentElement.style.overflow="";try{history.replaceState(null,"",location.pathname)}catch(e){}};
  el.innerHTML=`<div class="soru-k"></div>`;document.body.appendChild(el);document.documentElement.style.overflow="hidden";sec();
}
if(UYUM_Q){if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",()=>setTimeout(uyumSayfasi,300));else setTimeout(uyumSayfasi,300)}
async function uyumStory(){
  try{await Promise.all(['italic 400 100px Newsreader','700 34px Figtree'].map(f=>document.fonts.load(f)))}catch(e){}
  const W=1080,H=1920,cv=document.createElement("canvas");cv.width=W;cv.height=H;const x=cv.getContext("2d");
  const SERIF='Newsreader, Georgia, serif',SANS='Figtree, system-ui, sans-serif',z=Z[state.me.s];
  x.fillStyle="#0B1220";x.fillRect(0,0,W,H);
  const glow=(cx,cy,r,c)=>{const g=x.createRadialGradient(cx,cy,0,cx,cy,r);g.addColorStop(0,c);g.addColorStop(1,"rgba(11,18,32,0)");x.fillStyle=g;x.fillRect(0,0,W,H)};
  glow(860,360,820,"rgba(255,138,101,.32)");glow(180,1600,820,"rgba(185,166,240,.24)");
  for(let i=0;i<70;i++){x.globalAlpha=.15+((i*37)%50)/100;x.fillStyle="#EEF3FF";x.beginPath();x.arc((i*263)%W,(i*571)%H,2+(i%3),0,7);x.fill()}x.globalAlpha=1;
  drawLogo(x,W/2-60,150,120);
  x.textAlign="center";x.fillStyle="#EEF3FF";x.font=`italic 400 88px ${SERIF}`;x.fillText("Kulis",W/2,380);
  x.font=`italic 400 92px ${SERIF}`;x.fillText("Benimle burç uyumun",W/2,600);
  x.fillStyle="#FF8A65";x.fillText("yüzde kaç? 💫",W/2,710);
  x.fillStyle="rgba(238,243,255,.08)";rr(x,240,820,600,600,300);x.fill();
  x.strokeStyle="#FF8A65";x.lineWidth=10;x.beginPath();x.arc(W/2,1120,290,0,7);x.stroke();
  x.fillStyle="#EEF3FF";x.font=`400 240px ${SANS}`;x.fillText(z.g.replace("︎",""),W/2,1150);
  x.font=`700 56px ${SANS}`;x.fillText(z.n,W/2,1335);
  x.fillStyle="#B9A6F0";x.font=`700 42px ${SANS}`;x.fillText("Linke dokun, burcunu seç ↓",W/2,1560);
  x.fillStyle="#EEF3FF";x.font=`700 36px ${SANS}`;x.fillText(uyumLink().replace("https://",""),W/2,1640);
  return cv;
}
async function uyumPaylas(){
  if(!state.me||!Z[state.me.s])return;track("uyum_link_ac");
  openSheet(`<div class="sheet-head"><h2>Burç uyum linkin</h2></div><div class="sh-prev"><div class="sh-load">Görsel hazırlanıyor…</div></div>`);
  const cv=await uyumStory(),blob=await new Promise(r=>cv.toBlob(r,"image/jpeg",.9));
  const file=new File([blob],"kulis-burc-uyumu.jpg",{type:"image/jpeg"}),url=URL.createObjectURL(blob),link=uyumLink();
  const canShare=!!(navigator.canShare&&navigator.canShare({files:[file]}));
  const box=$("#sheet .sh-prev");if(!box)return;box.innerHTML=`<img src="${url}" alt="Burç uyum linki hikâye görseli">`;
  box.insertAdjacentHTML("afterend",`<p class="hint" style="margin:12px 0">Görseli hikâyene koy, üstüne "Bağlantı" çıkartmasıyla linkini ekle. Gelenler burcunu seçip seninle uyumunu görür: <b>${esc(link.replace("https://",""))}</b></p>
    <div style="display:grid;gap:8px">${canShare?`<button class="btn wide" id="uyGo">${IC.share}Görseli paylaş</button>`:""}<button class="btn line wide" id="uyKp">Linki kopyala</button><a class="dice" href="${url}" download="kulis-burc-uyumu.jpg" style="margin:4px auto 0;display:flex">Görseli indir</a></div>`);
  const go=$("#uyGo");if(go)go.onclick=async()=>{track("uyum_link_paylas");try{await navigator.share({files:[file],text:"Benimle burç uyumun yüzde kaç? "+link})}catch(e){}};
  $("#uyKp").onclick=async()=>{track("uyum_link_kopya");try{await navigator.clipboard.writeText(link);toast("Linkin kopyalandı. Hikâyene bağlantı çıkartmasıyla ekle.")}catch(e){toast(link)}};
}
// Profilim: kısayolların altında uyum linki düğmesi
function uyumProfilBtn(){
  if(!state.me||!REMOTE||$("#uyPro"))return;const row=$("#pkRow")||$("#view .pro-wrap .stats");if(!row)return;
  const b=document.createElement("button");b.id="uyPro";b.className="uy-pro";b.innerHTML=`<span>${Z[state.me.s]?Z[state.me.s].g:"💫"}</span><div><b>Burç uyum linkini paylaş</b><small>Takipçilerin burcunu seçsin, seninle uyumunu görsün</small></div>`;
  b.onclick=uyumPaylas;row.after(b);
}
{const vBenUy=vBen;vBen=function(){vBenUy();try{uyumProfilBtn()}catch(e){}}}

// ---------- 2) İtiraf cevap linki ----------
window.SORU_I=null;
const SORU_I=(()=>{try{const v=new URLSearchParams(location.search).get("i");return v&&/^[A-Za-z0-9]{10,40}$/.test(v)?v:null}catch(e){return null}})();
if(SORU_N&&SORU_I){const ss0=soruSayfasi;soruSayfasi=function(){const r=ss0.apply(this,arguments);const el=$("#soruS");if(!el||el.dataset.i)return r;el.dataset.i=1;
  const h=el.querySelector("h1");if(h)h.innerHTML=`<b>@${esc(SORU_N)}</b> bu itirafına<br>ne diyorsun?`;
  const p=el.querySelector("p.muted");if(p)p.textContent="Anonim cevap ver. Kim olduğun hiçbir zaman görünmez.";
  const t=el.querySelector("#soruIn");if(t)t.placeholder="Aklından geçeni yaz…";
  soruKdb().then(K=>K.itirafOzet(SORU_I)).then(o=>{if(!o||!o.t||!$("#soruS"))return;const q=document.createElement("blockquote");q.className="soru-it";q.textContent="“"+o.t+"”";
    const hh=$("#soruS h1");if(hh)hh.after(q)}).catch(()=>{});
  return r}}
window.SORU_I=SORU_I;
function cevapLinki(p){return `https://kulistr.com/?soru=${encodeURIComponent(state.me.n)}&i=${encodeURIComponent(p.id)}`}
{const shw0=showShare;showShare=async function(id){await shw0(id);
  const p=allPosts().find(x=>x.id===id);if(!REMOTE||!p||p.u!=="me"||p.anon||!state.me||String(p.id).startsWith("tmp"))return;
  const kutu=$("#sheet .sh-prev");if(!kutu||$("#cvLink"))return;
  const w=document.createElement("div");w.className="cv-link";w.id="cvLink";
  w.innerHTML=`<b>🔗 Anonim cevap linki</b><small>Hikâyene bağlantı çıkartmasıyla ekle. Gelenler bu itirafına anonim cevap yazar, cevaplar "Anonim sorular"a düşer.</small><button class="btn line sm" id="cvKp">Linki kopyala</button>`;
  const alt=$("#sheet .sh-prev ~ div")||kutu;alt.after(w);
  $("#cvKp").onclick=async()=>{track("cevap_link_kopya");const l=cevapLinki(p);try{await navigator.clipboard.writeText(l);toast("Cevap linkin kopyalandı")}catch(e){toast(l)}}}}

// ---------- 3) Mesaj isteğinde hazır ilk cümleler ----------
{const sdm0=startDM;startDM=function(k,fromId){const r=sdm0(k,fromId);try{
  const t=$("#dmIn");if(!t||$("#dmOn"))return r;
  const u=U[k]||{},me=state.me||{},p=fromId?allPosts().find(x=>x.id===fromId):null,on=[];
  if(p&&p.t){const ilk=p.t.split(/[.!?…]/)[0].trim(),kisa=ilk.length>38?ilk.slice(0,36).trim()+"…":ilk;on.push(`“${kisa}” kısmını okuyunca yazmadan duramadım.`)}
  if(Z[u.s]&&Z[me.s]){const yz=uyumKisi(k);on.push(yz>=60?`Seninle %${yz} uyumlu çıktık, sence doğru mu? 😄`:`Seninle sadece %${yz} uyumlu çıktık ama ben yine de yazayım dedim 😄`)}
  on.push(p?"Bunu yazmak cesaret ister. Biraz konuşalım mı?":"Selam! İtiraflarını okudum, seninle konuşmak istedim.");
  const el=document.createElement("div");el.className="buz";el.id="dmOn";el.setAttribute("aria-label","İlk mesaj önerileri");
  el.innerHTML=on.slice(0,3).map(o=>`<button class="buz-c" type="button">${esc(o)}</button>`).join("");
  t.closest(".box").before(el);
  el.querySelectorAll(".buz-c").forEach(b=>b.onclick=()=>{t.value=b.textContent;t.dispatchEvent(new Event("input"));t.focus();track("dm_oneri")});
}catch(e){}return r}}

// ---------- 4) Bildirim iznini doğru anda iste ----------
const PI_ACILIS=Date.now();
function pushIzinSor(){
  if(!REMOTE||!state.me||typeof pushState!=="function"||pushState()!=="kapali")return;
  if(R.pushSoruldu||LS("kulis_push_sor",0)>Date.now()||$(".cf-scrim")||($("#scrim")&&$("#scrim").classList.contains("open")))return;
  const yeni=(state.notifs||[]).find(n=>!n.read&&n.ts>PI_ACILIS-5*60e3&&["react","cm","like","super","match","req","dm","soru","perde","kilometre"].includes(n.type));
  if(!yeni)return;
  R.pushSoruldu=true;LSset("kulis_push_sor",Date.now()+3*864e5);track("push_an_sor",{tur:yeni.type});bldSay("bldGor");
  const ne={react:"itirafına tepki geldi",cm:"itirafına yorum geldi",like:"biri seni beğendi",super:"süper beğeni aldın",match:"yeni eşleşmen var",req:"mesaj isteğin var",dm:"yeni mesajın var",soru:"anonim sorun var",perde:"perde haberi var",kilometre:"itirafın çok tepki aldı"}[yeni.type]||"yeni bildirimin var";
  openSheet(`<div style="text-align:center;padding:6px 4px"><div style="font-size:44px">🔔</div><h2 style="margin:8px 0 6px">Az önce ${esc(ne)}!</h2>
    <p class="muted" style="font-size:14.5px;margin-bottom:16px">Bundan sonra site kapalıyken de telefonuna haber vereyim mi? Gecenin bir yarısı rahatsız etmem, sessiz saatleri Ayarlar'dan seçebilirsin.</p>
    <div style="display:grid;gap:8px"><button class="btn wide" id="piEv">Evet, haber ver</button><button class="btn line wide" id="piHy">Şimdilik hayır</button></div></div>`);
  $("#piEv").onclick=()=>{closeSheet();turnPushOn()};$("#piHy").onclick=()=>{track("push_an_hayir");closeSheet()};
}
{const rnPi=render;render=function(){const r=rnPi.apply(this,arguments);try{setTimeout(pushIzinSor,900)}catch(e){}return r}}

// ---------- 5) Haftanın itirafı ----------
function haftaninKart(){
  const h=R.haftanin;if(!h||!h.pid||!h.t)return "";
  const ts=h.ts||0;if(ts&&Date.now()-ts>8*864e5)return "";
  return `<div class="hk-kart" data-hk="${esc(h.pid)}" role="button" tabindex="0"><div class="hk-ust"><span>👑</span><b>Haftanın ${esc(h.unvan||"İtiraf Yıldızı")}</b><small>${h.anon?"Anonim":esc(h.n||"")}</small></div><p>“${esc(h.t)}${h.t.length>=160?"…":""}”</p><small class="hk-alt">${h.puan||0} tepki · Oku ve sen de tepki ver</small></div>`;
}
{const reaHk=remoteEnterApp;remoteEnterApp=function(a,b){const r=reaHk(a,b);
  if(window.KDB&&KDB.haftanin)KDB.haftanin().then(h=>{if(h&&h.pid){R.haftanin=h;if(state.tab==="akis")render()}}).catch(()=>{});
  return r}}
// ---------- 6) Kulis Saati ----------
function kulisSaatiAcik(){const d=new Date(Date.now()+3*36e5),h=d.getUTCHours(),m=d.getUTCMinutes();return h===21&&m<45}
function kulisSaatiSerit(){
  // 4 Aralık: ayrı şerit kaldırıldı, Kulis Saati artık Günün sorusu kartında canlı etiket olarak görünüyor (qCard).
  return "";
  return `<div class="ks-serit" id="ksSerit"><span class="ks-nokta"></span><div><b>Kulis Saati</b><small>Şu an herkes burada. Günün sorusunu cevapla, bir itiraf bırak.</small></div><button class="btn sm" id="ksGo">Cevapla</button></div>`;
}
{const vAkisB=vAkis;vAkis=function(){vAkisB();try{
  if(typeof MSF!=="undefined"&&MSF.on)return;
  const ek=kulisSaatiSerit()+haftaninKart();if(!ek)return;
  const v=$("#view");if(!v)return;v.insertAdjacentHTML("afterbegin",ek);
  const g=$("#ksGo");if(g)g.onclick=()=>{track("kulis_saati_tik");const q=$("#qcGo");if(q)q.click();else showConfess()};
  const hk=v.querySelector("[data-hk]");if(hk){const ac=()=>{track("haftanin_ac");const id=hk.dataset.hk;if(allPosts().some(p=>p.id===id))showPost(id);else toast("Bu itiraf akışta yüklenince açılır")};hk.onclick=ac;hk.onkeydown=e=>{if(e.key==="Enter")ac()}}
}catch(e){}}}
// bildirim simgeleri ve ayar etiketi
try{NIC.kulissaati="spark";NIC.haftanin="spark";const hz=NOTIF_KINDS.find(k=>k[0]==="hatirla");if(hz)hz[1]="Hatırlatmalar (Kulis Saati, birkaç gün girmeyince, seri bozulmak üzereyken)"}catch(e){}

// ---------- 7) Reklam kaynağı sayacı ----------
// ?k=b1 gibi bir linkle gelindiyse "k_b1" sayılır (cihaz başına günde bir). Üye olunca sunucu "uye_k_b1" sayar. Admin › Huni › Kaynaklar.
try{if(KAYNAK_YENI&&typeof msfSay==="function")msfSay("k_"+KAYNAK_YENI)}catch(e){}
