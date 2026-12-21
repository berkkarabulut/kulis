/* ============ KULİS'TE NELER YENİ (13 Aralık 2026) ============
   Uygulamayı açan üyeye bir kere çıkan, kaydırmalı küçük tanıtım (en fazla 4 sayfa). Her sayfada özelliğe götüren düğme.
   Yeni sürümde YNK_SURUM değişince bir kez daha çıkar. Yeni kayıt olanlara çıkmaz (onlar ilk adımları görüyor).
   Kulis FM sayfası sadece radyo açıkken gösterilir. Misafirlere ve yönetim panelinde gösterilmez. */
const YNK_SURUM="2026-12-13";
const YNK_ANAHTAR="kulis_yenilik_gordu";
const YNK_IC={
  astro:'<svg viewBox="0 0 120 120" width="120" height="120" aria-hidden="true"><defs><radialGradient id="ynkA" cx="38%" cy="32%"><stop offset="0" stop-color="#fff" stop-opacity=".9"/><stop offset=".35" stop-color="#F3D9A8" stop-opacity=".55"/><stop offset="1" stop-color="#C9A227" stop-opacity=".15"/></radialGradient></defs><circle cx="60" cy="52" r="34" fill="url(#ynkA)" stroke="#E8C27A" stroke-width="2.5"/><path d="M36 96h48M42 88l-4 8M78 88l4 8M44 86h32" stroke="#E8C27A" stroke-width="3" stroke-linecap="round" fill="none"/><path d="M92 18l2.5 6 6 2.5-6 2.5-2.5 6-2.5-6-6-2.5 6-2.5zM24 30l1.6 4 4 1.6-4 1.6-1.6 4-1.6-4-4-1.6 4-1.6z" fill="#F3D9A8"/></svg>',
  fm:'<svg viewBox="0 0 120 120" width="120" height="120" aria-hidden="true"><circle cx="60" cy="60" r="40" fill="#1a1426" stroke="#FF8A65" stroke-width="3"/><circle cx="60" cy="60" r="28" fill="none" stroke="#FF8A65" stroke-opacity=".35" stroke-width="2"/><circle cx="60" cy="60" r="16" fill="none" stroke="#FF8A65" stroke-opacity=".35" stroke-width="2"/><circle cx="60" cy="60" r="6" fill="#FF8A65"/><path d="M98 34c6 7 9 16 9 26s-3 19-9 26M14 34c-6 7-9 16-9 26s3 19 9 26" stroke="#FF8A65" stroke-width="3" stroke-linecap="round" fill="none" opacity=".7"/></svg>',
  harita:'<svg viewBox="0 0 120 120" width="120" height="120" aria-hidden="true"><circle cx="60" cy="60" r="44" fill="none" stroke="#9FB8FF" stroke-width="2.5"/><circle cx="60" cy="60" r="30" fill="none" stroke="#9FB8FF" stroke-opacity=".45" stroke-width="2"/><path d="M60 16v88M16 60h88M29 29l62 62M91 29l-62 62" stroke="#9FB8FF" stroke-opacity=".3" stroke-width="1.5"/><circle cx="60" cy="16" r="5" fill="#F3D9A8"/><circle cx="96" cy="78" r="4" fill="#FF8A65"/><circle cx="30" cy="84" r="4" fill="#9FD8C4"/><circle cx="60" cy="60" r="7" fill="#9FB8FF"/></svg>',
  soru:'<svg viewBox="0 0 120 120" width="120" height="120" aria-hidden="true"><circle cx="60" cy="60" r="42" fill="none" stroke="#FF8A65" stroke-width="2.5"/><path d="M60 30v30l18 12" stroke="#F3D9A8" stroke-width="4" stroke-linecap="round" fill="none"/><text x="60" y="104" text-anchor="middle" font-size="15" font-weight="700" fill="#FF8A65" font-family="Inter,system-ui,sans-serif">21:00</text></svg>'
};
function ynkSayfalar(){
  const l=[
    {k:"astro",u:"Yepyeni",b:"Kulis Astroloğu",t:"Derdini anlat, astroloğumuz burcuna ve doğum haritana bakıp sana özel yorum yazsın. Sorunu da cevabı da sadece sen görürsün.",d:"Astroloğa sor",git:()=>{if(typeof showAstro==="function")showAstro()}},
    {k:"fm",u:"Canlı",b:"Kulis FM ve canlı sohbet",t:"Akış'ın üstündeki KULİS FM'e dokun, müzik çalsın. Dinlerken Kulis'te gezebilir, dinleyenlerle canlı sohbet edebilirsin.",d:"Kulis FM'i aç",git:()=>{if(typeof fmCal==="function"&&!FM.caliyor)fmCal();if(typeof fmCanliPencere==="function")fmCanliPencere()},kosul:()=>typeof R!=="undefined"&&!!R.fm},
    {k:"harita",u:"Yeni",b:"Burç haritan",t:"Doğum saatini ve ilini ekle, yükselen burcun ve Ay burcun çıksın. Astroloğun yorumları da daha net olur. Profilinde görünmez.",d:"Haritamı tamamla",git:()=>{if(typeof showAstro==="function")showAstro()}},
    {k:"soru",u:"Değişti",b:"Günün sorusu 21:00'de",t:"Günün sorusu artık gece yarısı değil, her akşam Kulis Saati başlarken yenileniyor. Akşam gel, ilk cevaplayan sen ol.",d:"Bugünün sorusunu gör",git:()=>{state.tab="akis";render();scrollTo(0,0);try{const q=todayQ();showConfess({q:q.t})}catch(e){}}}
  ];
  return l.filter(x=>!x.kosul||x.kosul()).slice(0,4);
}
const YNK={i:0,l:[]};
function ynkGordu(){try{return localStorage.getItem(YNK_ANAHTAR)===YNK_SURUM}catch(e){return true}}
function ynkIsaretle(){try{localStorage.setItem(YNK_ANAHTAR,YNK_SURUM)}catch(e){}}
function ynkKapat(neden){const o=$("#ynk");if(o){o.classList.remove("acik");setTimeout(()=>o.remove(),260)}ynkIsaretle();document.removeEventListener("keydown",ynkTus,true);try{track("yenilik_kapat",{n:neden||"",s:YNK.i+1})}catch(e){}}
function ynkTus(e){if(!$("#ynk"))return;if(e.key==="Escape"){e.preventDefault();ynkKapat("esc")}else if(e.key==="ArrowRight")ynkGit(YNK.i+1);else if(e.key==="ArrowLeft")ynkGit(YNK.i-1)}
function ynkGit(i){
  i=Math.max(0,Math.min(YNK.l.length-1,i));YNK.i=i;
  const o=$("#ynk");if(!o)return;
  o.querySelector(".ynk-serit").style.transform=`translateX(${-i*100}%)`;
  o.querySelectorAll(".ynk-nokta i").forEach((n,j)=>n.classList.toggle("on",j===i));
  o.querySelectorAll(".ynk-say").forEach((s,j)=>{s.setAttribute("aria-hidden",j!==i);s.querySelectorAll("button").forEach(b=>b.tabIndex=j===i?0:-1)});
  const ileri=$("#ynkIleri");if(ileri)ileri.textContent=i===YNK.l.length-1?"Kulis'e dön":"İleri";
  const geri=$("#ynkGeri");if(geri)geri.style.visibility=i?"visible":"hidden";
}
function showYenilikler(zorla){
  if(!zorla&&ynkGordu())return;
  if($("#yoAsk"))return; // sözleşme onayı ekranı varken üstüne açılma
  YNK.l=ynkSayfalar();YNK.i=0;if(!YNK.l.length)return;
  const eski=$("#ynk");if(eski)eski.remove();
  const o=document.createElement("div");o.id="ynk";o.className="ynk";o.setAttribute("role","dialog");o.setAttribute("aria-modal","true");o.setAttribute("aria-label","Kulis'te neler yeni");
  o.innerHTML=`<div class="ynk-kutu">
    <div class="ynk-ust"><span class="ynk-bas">Kulis'te neler yeni</span><button type="button" class="ynk-x" id="ynkX" aria-label="Kapat">${IC.close}</button></div>
    <div class="ynk-pencere"><div class="ynk-serit">${YNK.l.map((s,j)=>`<section class="ynk-say ynk-${s.k}" aria-hidden="${j!==0}" aria-label="${j+1}. sayfa, ${YNK.l.length} sayfadan">
      <div class="ynk-gorsel">${YNK_IC[s.k]}</div>
      <span class="ynk-etiket">${s.u}</span><h2>${s.b}</h2><p>${s.t}</p>
      <button type="button" class="btn gold ynk-dene" data-ynk="${j}" ${j?'tabindex="-1"':""}>${s.d}</button></section>`).join("")}</div></div>
    <div class="ynk-alt"><button type="button" class="ynk-geri" id="ynkGeri" style="visibility:hidden">Geri</button>
      <div class="ynk-nokta" aria-hidden="true">${YNK.l.map((_,j)=>`<i class="${j?"":"on"}"></i>`).join("")}</div>
      <button type="button" class="ynk-ileri" id="ynkIleri">${YNK.l.length>1?"İleri":"Kulis'e dön"}</button></div>
  </div>`;
  document.body.appendChild(o);
  requestAnimationFrame(()=>o.classList.add("acik"));
  $("#ynkX").onclick=()=>ynkKapat("x");
  o.onclick=e=>{if(e.target===o)ynkKapat("dis")};
  $("#ynkIleri").onclick=()=>{if(YNK.i>=YNK.l.length-1)ynkKapat("bitti");else ynkGit(YNK.i+1)};
  $("#ynkGeri").onclick=()=>ynkGit(YNK.i-1);
  o.querySelectorAll("[data-ynk]").forEach(b=>b.onclick=()=>{const s=YNK.l[+b.dataset.ynk];try{track("yenilik_dene",{k:s.k})}catch(e){}ynkKapat("dene");setTimeout(()=>{try{s.git()}catch(e){}},280)});
  // parmakla kaydırma
  const p=o.querySelector(".ynk-pencere");let x0=null,y0=null;
  p.addEventListener("touchstart",e=>{x0=e.touches[0].clientX;y0=e.touches[0].clientY},{passive:true});
  p.addEventListener("touchend",e=>{if(x0==null)return;const dx=e.changedTouches[0].clientX-x0,dy=e.changedTouches[0].clientY-y0;x0=null;if(Math.abs(dx)>45&&Math.abs(dx)>Math.abs(dy))ynkGit(YNK.i+(dx<0?1:-1))},{passive:true});
  document.addEventListener("keydown",ynkTus,true);
  setTimeout(()=>{const b=o.querySelector(".ynk-dene");b&&b.focus({preventScroll:true})},300);
  try{track("yenilik_ac",{n:YNK.l.length})}catch(e){}
}
// yeni kayıt olan bu sürümün tanıtımını görmesin
if(typeof ilkBasla==="function"){const ib=ilkBasla;ilkBasla=function(){ynkIsaretle();return ib.apply(this,arguments)}}
// açılışta: üye girişi tamamlandıktan, ekran oturduktan sonra; başka bir pencere ya da kayıt ekranı açıksa bekle
// otomatik test tarayıcılarında (navigator.webdriver) kendiliğinden açılmaz, yoksa testlerin tıklamalarını örter
const ynkOtoTest=()=>{try{return !!navigator.webdriver&&localStorage.getItem("kulis_ynk_test")!=="1"}catch(e){return false}};
{let deneme=0;const t=setInterval(()=>{deneme++;
  if(ynkGordu()||ynkOtoTest()||deneme>60){clearInterval(t);return}
  const uye=state.me&&!(typeof MSF!=="undefined"&&MSF.on)&&(!REMOTE||(typeof KDB!=="undefined"&&KDB&&KDB.uid));
  const mesgul=!$("#onb")||!$("#onb").hidden||$("#scrim").classList.contains("open")||$("#adm.open")||$("#chat.open")||document.querySelector(".cf-scrim");
  if(uye&&!mesgul&&deneme>=2){clearInterval(t);showYenilikler()}
},1500)}
