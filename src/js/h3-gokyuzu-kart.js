/* ============ GÖKYÜZÜ BUTONU, DÖNEN KARTLAR, KART PAYLAŞMA (23 Aralık 2026) ============
   1) Akış'ta burç butonunun yanında Gökyüzü butonu (bilgisayarda sağ sütunda).
   2) Günün kartı ve Dün/Bugün/Yarın kartları yerinde dönerek açılır, 3 saniye sürer: kalkıp parlar, döner, yerine oturur.
   3) "Kartını paylaş": kart itirafın içinde görsel olarak durur. İtirafta "kart" alanı var (kart kodu, h3a-kart-deste.js: kart + 100 × söz).
      Üye yazı yazmazsa metin kartMetin() olur; kartı tanımayan ekranlar (eski sürüm, misafir, şikâyet) o metni gösterir. */
const KART_MS=3000;
// her kartın sembolü, TAROT sırasıyla (Kulis'in kendi çizimi)
const KART_IC=["M12 41L31 17M35 7a6 6 0 1 0 .1 0M8 41h32","M24 22v20M24 13c-3-5-11-5-11 0s8 5 11 0 11-5 11 0-8 5-11 0M18 42h12","M11 12v28M37 12v28M8 12h6M34 12h6M8 40h6M34 40h6M28 15a10 10 0 1 0 0 18 8 8 0 0 1 0-18","M24 40S8 30 8 19a8 8 0 0 1 16-3 8 8 0 0 1 16 3c0 11-16 21-16 21z","M9 36h30M10 31L7 14l9 8 8-12 8 12 9-8-3 17z","M24 6a7 7 0 1 0 .1 0M24 20v22M24 34h8M24 41h8","M18 14a10 10 0 1 0 .1 0M30 14a10 10 0 1 0 .1 0","M10 34l14-12 14 12M10 25l14-12 14 12M24 34v8","M24 6l15 5v12c0 10-7 16-15 19C16 39 9 33 9 23V11zM24 32s-7-4-7-9a3.6 3.6 0 0 1 7-1 3.6 3.6 0 0 1 7 1c0 5-7 9-7 9z","M18 14h12l4 6v18H14V20zM20 14a4 4 0 0 1 8 0M24 6v4M24 24c4 4 3 9 0 9s-4-5 0-9","M24 6a18 18 0 1 0 .1 0M24 19a5 5 0 1 0 .1 0M24 6v13M24 29v13M6 24h13M29 24h13M11 11l9 9M28 28l9 9M37 11l-9 9M20 28l-9 9","M24 8v32M16 40h16M10 14h28M10 14L5 27h10zM38 14l-5 13h10z","M10 8h28M24 8v14M24 40a5 5 0 1 0-.1 0M15 22h18l-9 8z","M13 7h22M13 41h22M15 7c0 10 9 11 9 17s-9 7-9 17M33 7c0 10-9 11-9 17s9 7 9 17","M24 7s9 11 9 18a9 9 0 0 1-18 0c0-7 9-18 9-18zM8 40c5-4 11 4 16 0s11 4 16 0","M20 26l8-8M17 21l-6 6a7 7 0 0 0 10 10l6-6M31 27l6-6a7 7 0 0 0-10-10l-6 6","M15 42V18h16v24M12 18v-6h5v3h4v-3h4v3h4v-3h5v6zM11 42h26M42 6l-5 8h5l-4 8M21 42v-8h4v8","M24 5l4 15 15 4-15 4-4 15-4-15-15-4 15-4zM11 11l4 4M37 11l-4 4M11 37l4-4M37 37l-4-4","M31 7a18 18 0 1 0 10 26A15 15 0 0 1 31 7zM36 15v6M33 18h6","M24 15a9 9 0 1 0 .1 0M24 4v6M24 38v6M4 24h6M38 24h6M10 10l4 4M34 34l4 4M38 10l-4 4M14 34l-4 4","M12 34V22a12 12 0 0 1 24 0v12l3 4H9zM20 42h8M24 6v4","M24 6a18 18 0 1 0 .1 0M6 24h36M24 6c-10 10-10 26 0 36M24 6c10 10 10 26 0 36"];
const kartMetin=i=>{const k=kartAl(i);return `Bugünkü kartım: ${k[0]}. ${k[2]}`};
// 24 Aralık sabahına kadar paylaşılanlarda metin "Günün kartım" diye başlıyor
const kartOtoMu=(i,t)=>kartVar(i)&&["Bugünkü","Günün"].some(b=>String(t||"").startsWith(`${b} kartım: ${kartAl(i)[0]}.`));
const kartSure=()=>{try{return matchMedia("(prefers-reduced-motion:reduce)").matches?0:KART_MS}catch(e){return KART_MS}};
const kartOnYuz=k=>`<span class="kt-y kt-on"><em>${k[1]}</em><svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${k.cizim}"/></svg><i>${kartNo(k.kod)<22?esc(k[0]):esc(k[0]).replace(" ","<br>")}</i></span>`;
const KART_SIRT='<span class="kt-y kt-arka"><svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round" aria-hidden="true"><path d="M24 6l3.6 14.4L42 24l-14.4 3.6L24 42l-3.6-14.4L6 24l14.4-3.6z"/><circle cx="24" cy="24" r="21"/></svg></span>';
function gkKartHTML(k,acik,kucuk){return `<span class="kt${acik?" don":""}${kucuk?" kucuk":""}" aria-hidden="true"><span class="kt-ic">${KART_SIRT}${kartOnYuz(k)}</span></span>`}
// kapalı kartı çevirir, dönüş bitince bitti() çalışır; pencere yeniden çizilmez
function kartCevir(kt,bitti){kt.classList.add("don","acil");setTimeout(()=>{if(!kt.isConnected)return;kt.classList.remove("acil");bitti()},kartSure())}
function gkYorumHTML(k,bitti){const y=gkHazir()?gkyYorum(k.kod,k.tur||0,[k[3],k[4],k[5]]):k[3]?[k[3],k[4],k[5]]:null;
  if(!y)return `<li>${bitti?"Kartın yorumu gelmedi, internetini kontrol edip pencereyi yeniden aç.":"Kartın yorumu geliyor…"}</li>`;
  return `<li><b class="nar">Gönülde</b> · ${esc(y[0])}</li><li><b class="nar">İşte</b> · ${esc(y[1])}</li><li><b class="alt">Kartın sorusu</b> · ${esc(y[2])}</li>`}
function gkYorumDoldur(k){const u=$("#gkYorum");if(u)u.innerHTML=gkYorumHTML(k,true)}
function gkAcikHTML(k){return `<div class="gk-kutu gk-acik kt-gel"><p class="kt-soz">“${esc(k[2])}”</p>
  <ul id="gkYorum">${gkYorumHTML(k)}</ul>
  ${REMOTE?`<button class="btn wide sm" id="gkItiraf" type="button">Kartını paylaş</button>`:""}</div>`}
function gkPaylasBagla(k){const e=$("#gkItiraf");if(e)e.onclick=()=>kartPaylas(k.kod)}
function gkGunCevir(k){
  const b=$("#gkKart"),kt=b&&b.querySelector(".kt"),alan=$("#gkKartAlan");if(!kt||kt.classList.contains("acil"))return;
  if(kt.classList.contains("don")){alan.scrollIntoView({behavior:"smooth",block:"center"});return}
  LSset("kulis_gk_acik",gkGun());try{track("gk_kart")}catch(e){}
  kartCevir(kt,()=>{b.querySelector(":scope>b").textContent=k[0];b.querySelector(":scope>span:last-child").textContent=k[2];
    alan.innerHTML=gkAcikHTML(k);gkPaylasBagla(k);akGokKur();
    const r=alan.getBoundingClientRect();if(r.bottom>innerHeight)alan.scrollIntoView({behavior:"smooth",block:"nearest"})});
}
const gkUcAcik=()=>{const ac=LS("kulis_gk_uc",{g:0,n:0});return ac.g===gkGun()?ac.n:0};
const GK_UC_BITTI="Üç kartın da açık. Yarın yenileri gelir.";
// açılan kartın sözü altında yazar; "bugün" geçen eski iki söz Dün ve Yarın kartında kısaltılır (yeni sözlerde gün adı geçmez)
const gkUcSoz=(k,i)=>i===1?k[2]:k[2].replace(", bugün dürüst ol.",".").replace(" Bugün açık ol.","");
const gkUcAd=(k,t,i)=>`${t}: ${k[0]}. ${gkUcSoz(k,i)}`;
function gkUcHTML(){const n=gkUcAcik();
  return `<div class="gk-uc">${["Dün","Bugün","Yarın"].map((t,i)=>{const k=gkKart(i+1);return `<button type="button" class="gk-uc-k" data-uc="${i}" ${i<n?"disabled":""} aria-label="${i<n?esc(gkUcAd(k,t,i)):t+": kapalı kart, çevirmek için dokun"}">${gkKartHTML(k,i<n,true)}<small>${t}</small>${i<n?`<span class="gk-uc-s">${esc(gkUcSoz(k,i))}</span>`:""}</button>`}).join("")}</div>
  <p class="gk-not" style="text-align:center">${burcKapali()&&n<3?"Dün, bugün ve yarın kartların Premium'da. Üstteki günün kartı hep açık.":n>=3?GK_UC_BITTI:"Aklındaki soruyu düşün, kartları sırayla çevir. Günde bir kez."}</p>`}
// biri dönerken sıradakine basılabilir
function gkUcBagla(){const u=$("#gkUc");u.querySelectorAll("[data-uc]").forEach(b=>b.onclick=()=>{
  if(burcKapali()){showPremium("gokyuzu");return}const n=gkUcAcik(),i=+b.dataset.uc;if(i!==n)return;LSset("kulis_gk_uc",{g:gkGun(),n:n+1});
  kartCevir(b.querySelector(".kt"),()=>{b.disabled=true;const k=gkKart(i+1);b.setAttribute("aria-label",gkUcAd(k,b.querySelector("small").textContent,i));
    if(!b.querySelector(".gk-uc-s"))b.insertAdjacentHTML("beforeend",`<span class="gk-uc-s kt-gel">${esc(gkUcSoz(k,i))}</span>`);if(i===2)u.querySelector(".gk-not").textContent=GK_UC_BITTI})})}

// ---- Akış'taki buton
function akGokKur(){
  const bb=$("#view #auBurc");let b=$("#akGok");if(!bb){if(b)b.remove();return}
  const acik=LS("kulis_gk_acik",0)===gkGun();
  if(!b){b=document.createElement("button");b.type="button";b.id="akGok";b.className="au-burc ak-gok";bb.after(b)}
  const yazi=acik?"Kart ve ay":"Kartın hazır";if(b.dataset.y===yazi)return;b.dataset.y=yazi;
  b.setAttribute("aria-label",acik?"Gökyüzü":"Gökyüzü, günün kartı hazır");
  b.innerHTML=`<span class="ak-ay" aria-hidden="true">${bsAySvg(bsAyEvresi().yas,24)}</span><span class="au-burc-m"><b>Gökyüzü</b><small>${yazi}</small></span>`;
}
document.addEventListener("click",e=>{if(!e.target.closest("#akGok"))return;try{track("gk_ac",{n:"akis"})}catch(er){}showGokyuzu()});
{const aus=akisUstKur;akisUstKur=function(){const r=aus.apply(this,arguments);try{akGokKur()}catch(e){}return r}}
setTimeout(()=>{try{akGokKur()}catch(e){}},0);

// ---- İtiraftaki kart görseli
{const mp=mapPost;mapPost=function(p){const r=mp.apply(this,arguments);try{if(r&&p&&kartVar(p.kart))r.kart=p.kart}catch(e){}return r}}
function kartGorsel(i,t){const k=kartAl(i);if(!k)return esc(t||"");return `${t&&!kartOtoMu(i,t)?`<p class="kg-yazi">${esc(t)}</p>`:""}<div class="kg"><span class="kt don kg-kt" aria-hidden="true"><span class="kt-ic">${kartOnYuz(k)}</span></span><div class="kg-m"><small>Bugünkü kartım</small><b>${esc(k[0])}</b><p>${esc(k[2])}</p></div></div>`}
{const ph=postHTML;postHTML=function(p,opts){const h=ph.apply(this,arguments);if(!p||!kartVar(p.kart))return h;
  return h.replace(/<blockquote[^>]*>([\s\S]*?)<\/blockquote>/,(m,ic)=>`<div class="kg-sar" ${opts&&opts.full?"":`data-open="${p.id}"`}>${kartOtoMu(p.kart,p.t)?"":`<p class="kg-yazi">${ic}</p>`}${kartGorsel(p.kart)}</div>`)}}

// itiraf alıntısı: profil, kaydedilenler, özelden yazma gibi küçük yerler. Kart paylaşımında yazı yerine küçük kart çizilir
function alinti(p,n){
  const t=String(p.t||""),kes=y=>n&&y.length>n?y.slice(0,n-2)+"…":y;
  if(p.kart==null)return `“${esc(kes(t))}”`;
  try{const k=kartAl(p.kart);if(!k)throw 0;
    return `<span class="kg-kucuk"><span class="kt don ktk" aria-hidden="true"><span class="kt-ic">${kartOnYuz(k)}</span></span><span class="kg-ky"><b>${esc(k[0])}</b><span>${esc(kes(kartOtoMu(p.kart,t)?k[2]:t))}</span></span></span>`}catch(e){return `“${esc(kes(t))}”`}
}
// hikâye görselindeki kart (tuval)
const KART_TUVAL_H=500;
function kartTuval(x,i,X,Y,W,SERIF,SANS){
  const k=kartAl(i),H=KART_TUVAL_H-20,kw=250,kh=392,kx=X+36,ky=Y+(H-kh)/2;x.save();
  rr(x,X,Y,W,H,36);const g=x.createLinearGradient(X,Y,X+W,Y+H);g.addColorStop(0,"#4a1526");g.addColorStop(.5,"#7a2338");g.addColorStop(1,"#3a1020");x.fillStyle=g;x.fill();
  x.shadowColor="rgba(0,0,0,.45)";x.shadowBlur=36;x.shadowOffsetY=14;rr(x,kx,ky,kw,kh,26);x.fillStyle="#F6EBDA";x.fill();x.shadowColor="transparent";
  rr(x,kx+12,ky+12,kw-24,kh-24,18);x.strokeStyle="rgba(122,35,56,.4)";x.lineWidth=2;x.stroke();
  x.textAlign="center";x.textBaseline="alphabetic";x.fillStyle="#7a2338";x.font=`500 36px ${SERIF}`;x.fillText(k[1],kx+kw/2,ky+64);
  let f=30;x.font=`700 ${f}px ${SANS}`;while(f>18&&x.measureText(k[0]).width>kw-40){f-=2;x.font=`700 ${f}px ${SANS}`}x.fillStyle="#2a1a24";x.fillText(k[0],kx+kw/2,ky+kh-36);
  x.save();x.translate(kx+kw/2-80,ky+kh/2-82);x.scale(160/48,160/48);x.strokeStyle="#7a2338";x.lineWidth=1.7;x.lineCap=x.lineJoin="round";x.stroke(new Path2D(k.cizim));x.restore();
  const tx=kx+kw+40,tw=X+W-36-tx;x.textAlign="left";x.font=`400 38px ${SERIF}`;const l=wrapLines(x,k[2],tw);let bf=64;x.font=`500 ${bf}px ${SERIF}`;while(bf>34&&x.measureText(k[0]).width>tw){bf-=2;x.font=`500 ${bf}px ${SERIF}`}
  let y=Y+(H-(46+bf+24+l.length*50))/2+30;x.fillStyle="#F0CFA0";x.font=`700 30px ${SANS}`;x.fillText("Bugünkü kartım",tx,y);y+=bf+10;x.fillStyle="#fff";x.font=`500 ${bf}px ${SERIF}`;x.fillText(k[0],tx,y);y+=58;x.fillStyle="rgba(255,255,255,.92)";x.font=`400 38px ${SERIF}`;l.forEach((s,n)=>x.fillText(s,tx,y+n*50));x.restore();
}

// ---- Kartını paylaş: normal itirafla aynı kurallar (15 dakika, yasaklı kelime, iletişim bilgisi), yazı isteğe bağlı
function kartPaylas(i){
  if(!REMOTE||!kartVar(i))return;
  if(!state.me){closeSheet();if(typeof misafirKayit==="function")misafirKayit();return}
  const sonTs=Math.max(0,...state.myPosts.filter(p=>p.u==="me").map(p=>p.ts||0)),kalan=POST_GAP_MS-(Date.now()-sonTs);
  if(sonTs&&kalan>0){toast(`15 dakikada bir itiraf atabilirsin. ${Math.ceil(kalan/60000)} dakika sonra tekrar dene.`);return}
  openSheet(`<div class="sheet-head"><h2 class="gk-bas">Kartını paylaş</h2><button class="x" id="gkX" aria-label="Kapat">${IC.close}</button></div>
    <p class="muted" style="font-size:14px;margin:0 0 12px">Akış'ta itiraf olarak görünür.</p>
    ${kartGorsel(i)}
    <div class="box kg-kutu"><textarea id="kgIn" maxlength="500" rows="2" placeholder="İstersen bir şey yaz" aria-label="Kartın üstüne yazı, isteğe bağlı"></textarea></div>
    <label class="anon-sw"><input type="checkbox" id="kgAnon"><span><b>Anonim paylaş</b><small>Takma adın bile görünmez, kimse sana yazamaz. Silmek istersen sadece sen silebilirsin.</small></span></label>
    <div id="kgWarn"></div>
    <button class="btn wide" id="kgGo" type="button" style="margin-top:12px">Paylaş</button>`);
  $("#gkX").onclick=closeSheet;
  const g=$("#kgGo"),uyar=m=>{const w=$("#kgWarn");if(w)w.innerHTML=m?`<p class="warn">${m}</p>`:""};
  $("#kgIn").oninput=()=>uyar("");
  g.onclick=async()=>{
    const y=$("#kgIn").value.trim(),anon=$("#kgAnon").checked,t=y||kartMetin(i);
    if(y){const bad=contactBlock(y);if(bad){uyar(`İtiraflarda ${bad} paylaşılamaz.`);return}const mc=modCheck(y,"itiraf");if(mc){uyar(mc);return}}
    g.disabled=true;
    try{
      if(anon)await KDB.anonPost(t,"kimse",i);else await KDB.addPost({t,cat:"kimse",kart:i},authorSnap());
      if($("#kgGo")===g)closeSheet();askPushOnce("itiraf");if(!anon&&KDB.logAccess)KDB.logAccess("itiraf");
      state.tab="akis";state.cat="hepsi";state.sort="yeni";render();scrollTo(0,0);toast(anon?"Kartın anonim olarak akışta":"Kartın akışta paylaşıldı");
      track("itiraf_yazildi",{kategori:"kart",...(anon?{anonim:1}:{})});
    }catch(e){
      g.disabled=false;const m=String(e&&e.message||"");
      if(/hiz/.test(m)){uyar("İki itiraf arasında en az 15 dakika olmalı.");return}
      if(/kelime/.test(m)){uyar("Yazında yasaklı bir kelime var.");return}
      if(e&&e.code==="permission-denied"){const son=KDB.sonItirafMs?await KDB.sonItirafMs():0,dk=Math.ceil((son+POST_GAP_MS-Date.now())/60e3);
        uyar(son&&dk>0?`İki itiraf arasında 15 dakika olmalı. ${dk} dakika sonra tekrar dene.`:"Kartın gönderilemedi. Yazında engellenen bir kelime olabilir.");return}
      uyar(esc(writeErr(e,"itiraf")));
    }
  };
}
