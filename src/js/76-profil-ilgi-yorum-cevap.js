/* ============ PROFİL: İLGİ ALANLARI VE ŞARKI · YORUMLARA İÇ İÇE CEVAP (Aralık 2026) ============
   Profil: en fazla 5 ilgi alanı ve "şu sıralar dinlediğim şarkı". Başkasının profilinde ortak ilgi alanları vurgulanır,
   buz kırıcı ortak ilgi alanını ya da şarkıyı kullanır.
   Yorumlar: cevaplar, cevap verilen yorumun hemen altında içeriden görünür (tek seviye). 2'den fazla cevap varsa
   "X cevap daha" ile açılır. Her parça kendi try/catch'i içinde. */
const ILGI=[["muzik","Müzik"],["film","Film"],["dizi","Dizi"],["kitap","Kitap"],["oyun","Oyun"],["spor","Spor"],["futbol","Futbol"],
  ["seyahat","Seyahat"],["yemek","Yemek"],["kahve","Kahve"],["dans","Dans"],["moda","Moda"],["sanat","Sanat"],["fotograf","Fotoğraf"],
  ["doga","Doğa"],["hayvan","Hayvanlar"],["teknoloji","Teknoloji"],["astroloji","Astroloji"],["felsefe","Felsefe"],["gecekusu","Gece kuşu"]];
const ILGI_AD=Object.fromEntries(ILGI);
const ilgiTemiz=l=>Array.isArray(l)?[...new Set(l.filter(k=>typeof k==="string"&&ILGI_AD[k]))].slice(0,5):[];
const sarkiTemiz=s=>typeof s==="string"?s.replace(/\s+/g," ").trim().slice(0,60):"";
const NOTA='<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18V5l11-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="17" cy="16" r="3"/></svg>';

// başkalarının profil verisi: ilgi ve şarkı (sadece belgede varsa; itiraf altındaki kısa yazar bilgisi silmesin)
{const puI=putUser;putUser=function(uid,d){const r=puI.apply(this,arguments);try{if(uid&&U[uid]&&d&&typeof d==="object"){if("ilgi" in d)U[uid].ilgi=ilgiTemiz(d.ilgi);if("sarki" in d)U[uid].sarki=sarkiTemiz(d.sarki)}}catch(e){}return r}}

function ilgiHTML(l,ortak){return l.map(k=>`<span class="ilgi-c${ortak&&ortak.includes(k)?" ortak":""}">${esc(ILGI_AD[k])}</span>`).join("")}
function ilgiBlok(u,benim){
  const l=ilgiTemiz(u.ilgi),s=sarkiTemiz(u.sarki);
  if(!l.length&&!s)return benim?`<button class="ilgi-ekle" id="ilgiDz">${IC.spark}İlgi alanlarını ve şarkını ekle</button>`:"";
  const benimL=ilgiTemiz(state.me&&state.me.ilgi),ortak=benim?null:l.filter(k=>benimL.includes(k));
  return `<div class="ilgi-blok">${l.length?`<div class="ilgi-l">${ilgiHTML(l,ortak)}</div>`:""}${s?`<div class="sarki">${NOTA}<span>${esc(s)}</span></div>`:""}${ortak&&ortak.length?`<small class="ilgi-ortak">${ortak.length===1?"1 ortak ilgi alanınız var":ortak.length+" ortak ilgi alanınız var"}</small>`:""}${benim?`<button class="dice ilgi-dz" id="ilgiDz">Düzenle</button>`:""}</div>`;
}
{const vbI=vBen;vBen=function(){const r=vbI.apply(this,arguments);try{
  if(!REMOTE||!state.me)return r;const bio=view.querySelector(".pro2 .bio");if(!bio||view.querySelector(".ilgi-blok,#ilgiDz"))return r;
  bio.insertAdjacentHTML("afterend",ilgiBlok(state.me,true));const b=$("#ilgiDz");if(b)b.onclick=ilgiDuzenle;
}catch(e){}return r}}
{const spI=showProfile;showProfile=function(k){const r=spI.apply(this,arguments);try{
  if(!REMOTE||!k||k==="me"||!U[k])return r;const bio=$("#sheet .bio");if(!bio||$("#sheet .ilgi-blok"))return r;
  const h=ilgiBlok(U[k],false);if(h)bio.insertAdjacentHTML("afterend",h);
}catch(e){}return r}}
function ilgiDuzenle(){
  if(!REMOTE||!state.me)return;
  let sec=ilgiTemiz(state.me.ilgi);
  openSheet(`<div class="sheet-head"><h2>İlgi alanların</h2><button class="x" id="ilX" aria-label="Kapat">${IC.close}</button></div>
    <p class="muted" style="font-size:14px;margin:0 0 12px">En fazla 5 tane seç. Profilinde görünür, ortak noktanız olanlar sohbete daha kolay başlar.</p>
    <div class="ilgi-l ilgi-sec" id="ilSec">${ILGI.map(([k,n])=>`<button class="ilgi-c" data-il="${k}" aria-pressed="${sec.includes(k)}">${esc(n)}</button>`).join("")}</div>
    <label class="ilgi-lbl" for="ilSarki">${NOTA}Şu sıralar dinlediğin şarkı</label>
    <input id="ilSarki" class="city-search" maxlength="60" autocomplete="off" placeholder="Örn. Sezen Aksu - Gidiyorum" value="${esc(sarkiTemiz(state.me.sarki))}" style="width:100%;padding:11px 12px">
    <div id="ilWarn"></div>
    <button class="btn wide" id="ilKaydet" style="margin-top:14px">Kaydet</button>`);
  $("#ilX").onclick=closeSheet;
  $("#ilSec").querySelectorAll("[data-il]").forEach(b=>b.onclick=()=>{const k=b.dataset.il;
    if(sec.includes(k))sec=sec.filter(x=>x!==k);else{if(sec.length>=5){toast("En fazla 5 ilgi alanı seçebilirsin");return}sec.push(k)}
    b.setAttribute("aria-pressed",sec.includes(k))});
  $("#ilKaydet").onclick=()=>{
    const s=sarkiTemiz($("#ilSarki").value),w=$("#ilWarn");
    if(s){const mc=modCheck(s,"profil");if(mc){w.innerHTML=`<p class="warn">${mc}</p>`;return}const bad=contactBlock(s);if(bad){w.innerHTML=`<p class="warn">Şarkı alanında ${bad} paylaşılamaz.</p>`;return}}
    const b=$("#ilKaydet");b.disabled=true;
    KDB.updateProfile({ilgi:sec,sarki:s}).then(()=>{state.me.ilgi=sec;state.me.sarki=s;closeSheet();toast("Profilin güncellendi");track("ilgi_kaydet",{n:sec.length,sarki:!!s});render()})
      .catch(e=>{b.disabled=false;toast("Kaydedilemedi: "+(e.code||e.message))});
  };
}
// buz kırıcı: profil üzerinden açılan sohbette ortak ilgi alanı / şarkı
{const boI=buzOneriler;buzOneriler=function(c){const l=boI.apply(this,arguments);try{
  if(!c||c.from||!Array.isArray(l))return l;const u=U[c.u]||{};
  const ortak=ilgiTemiz(u.ilgi).filter(k=>ilgiTemiz(state.me&&state.me.ilgi).includes(k));
  const yeni=[];
  if(ortak.length)yeni.push(`İkimiz de ${ILGI_AD[ortak[0]].toLocaleLowerCase("tr")} seviyoruz, en son neyle ilgilendin?`);
  const s=sarkiTemiz(u.sarki);if(s)yeni.push(`Profilindeki “${s.length>34?s.slice(0,32)+"…":s}” şarkısı güzel seçim, başka ne dinlersin?`);
  if(!yeni.length)return l;return yeni.concat(l).slice(0,3);
}catch(e){return l}}}

/* ---------- Yorumlara iç içe cevap ---------- */
const YC_GOSTER=2;
let YC_ACIK=new Set();
let YC_SON=null;
{const shY=showPost;showPost=function(id){YC_SON=id;return shY.apply(this,arguments)}}
// yorumlar canlı güncellenince ekran showPost'un iç sürümüyle yeniden çizilir (40-yonetici-paneli-sunucu.js); o yüzden yorum
// ekranını her açılışta (openSheet) yakalayıp ağacı kuruyoruz
{const osY=openSheet;openSheet=function(){const r=osY.apply(this,arguments);try{if($("#sheet #cmIn")){const id=(REMOTE&&R.cmPid)||YC_SON;if(id)yorumAgaci(id)}}catch(e){}return r}}
function yorumAgaci(id){
  const p=allPosts().find(x=>x.id===id);if(!p||!Array.isArray(p.cm))return;
  const cms=p.cm.map((c,i)=>({c,i})).filter(({i})=>!state.hidden.has("c:"+p.id+":"+i));
  const els=[...document.querySelectorAll("#sheet .cm")];
  if(!cms.length||els.length!==cms.length)return;// beklenmedik yapı: dokunma
  const kim={};cms.forEach((x,j)=>{x.el=els[j];x.key=String(x.c.id!=null?x.c.id:x.i);kim[x.key]=x});
  // kökü bul: cevabın cevabı da en üstteki yorumun altına girer
  const kok=x=>{let y=x,n=0;while(y.c.re&&y.c.re.id&&kim[String(y.c.re.id)]&&kim[String(y.c.re.id)]!==y&&n<8){y=kim[String(y.c.re.id)];n++}return y};
  const gruplar=new Map();
  cms.forEach(x=>{const k=kok(x);if(!gruplar.has(k.key))gruplar.set(k.key,{k,c:[]});if(k!==x)gruplar.get(k.key).c.push(x)});
  const kap=els[0].parentNode,son=document.createElement("span");son.hidden=true;kap.appendChild(son);
  els.forEach(e=>e.remove());
  gruplar.forEach(({k,c})=>{
    k.el.classList.remove("cm-re");kap.insertBefore(k.el,son);
    const acik=YC_ACIK.has(p.id+":"+k.key);
    c.forEach((x,j)=>{x.el.classList.add("cm-re","cm-ic");
      if(!acik&&c.length>YC_GOSTER+1&&j>=YC_GOSTER)x.el.hidden=true;
      kap.insertBefore(x.el,son)});
    if(!acik&&c.length>YC_GOSTER+1){const b=document.createElement("button");b.className="cm-daha";b.type="button";b.textContent=`${c.length-YC_GOSTER} cevap daha`;
      b.onclick=()=>{YC_ACIK.add(p.id+":"+k.key);c.forEach(x=>x.el.hidden=false);b.remove()};kap.insertBefore(b,son)}
  });
  son.remove();
}
