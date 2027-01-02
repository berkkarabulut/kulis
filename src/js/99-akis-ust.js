/* ============ AKIŞ ÜSTÜ (13 Aralık 2026) ============
   - Popüler / Yeni / Haftanın üç düğme yerine tek seçmeli düğme (her açılışta Popüler).
   - 2 Ocak 2027, site sahibi: menüde sıra Yeni, Senin için, Takip ettiklerin (j3-kare.js ekler). "Haftanın" kalktı, Senin için'e harmanlandı (h6-akis-sira.js).
   - Boşalan yere burç düğmesi: kişinin burcu + "Bugünün yorumu", dokununca burç yorumu açılır.
   - Üst barda burç ikonu kalktı, yerine Ayarlar dişlisi geldi. */
state.sort="populer";// her açılışta "Senin için" (sırası: h6-akis-sira.js)
const AU_SIRA=[["yeni","Yeni","Az önce yazılanlar"],["populer","Senin için","Haftanın en iyileri burada"]];
const AU_OK='<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';
const AU_ASAGI='<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>';
function akisUstKur(){
  const h=document.querySelector("#view .feed-head");if(!h)return;
  h.classList.add("au-head");
  const sg=h.querySelector(".seg2");
  const ad=(AU_SIRA.find(x=>x[0]===state.sort)||AU_SIRA[0])[1];
  if(sg){const b=document.createElement("button");b.type="button";b.id="auSira";b.className="au-sira";b.setAttribute("aria-haspopup","menu");b.setAttribute("aria-expanded","false");
    b.setAttribute("aria-label","Sıralama: "+ad);b.innerHTML=`<span>${ad}</span>${AU_ASAGI}`;sg.replaceWith(b)}
  const z=state.me&&Z[state.me.s];let bb=$("#auBurc");
  if(z){if(!bb){bb=document.createElement("button");bb.type="button";bb.id="auBurc";bb.className="au-burc";const s=$("#auSira");if(s)s.after(bb);else h.prepend(bb)}
    bb.setAttribute("aria-label",z.n+" burcunun bugünkü yorumu");
    bb.innerHTML=`<span class="au-burc-g" aria-hidden="true">${z.g}</span><span class="au-burc-m"><b>${esc(z.n)}</b><small>${document.documentElement.classList.contains("pc")?"Bugünün yorumu":"Yorumun"}</small></span>`}
  else if(bb&&!document.documentElement.classList.contains("anlik"))bb.remove();
}
function auMenuKapat(){const m=$("#auMenu");if(m)m.remove();const b=$("#auSira");if(b)b.setAttribute("aria-expanded","false")}
function auMenuAc(btn){
  if($("#auMenu")){auMenuKapat();return}
  const m=document.createElement("div");m.id="auMenu";m.className="au-menu";m.setAttribute("role","menu");
  m.innerHTML=AU_SIRA.map(([k,a,d])=>`<button type="button" role="menuitemradio" aria-checked="${state.sort===k}" data-au="${k}"><span><b>${a}</b><small>${d}</small></span>${state.sort===k?AU_OK:""}</button>`).join("");
  document.body.appendChild(m);
  const r=btn.getBoundingClientRect();m.style.left=Math.max(8,r.left)+"px";m.style.top=(r.bottom+scrollY+6)+"px";
  btn.setAttribute("aria-expanded","true");
  m.querySelectorAll("[data-au]").forEach(x=>x.onclick=e=>{e.stopPropagation();const k=x.dataset.au;auMenuKapat();if(state.sort!==k){state.sort=k;try{track("akis_sira",{k})}catch(er){}vAkis()}});
  const ilk=m.querySelector('[aria-checked="true"]')||m.querySelector("button");ilk&&ilk.focus({preventScroll:true});
}
document.addEventListener("click",e=>{
  const s=e.target.closest("#auSira");if(s){e.stopPropagation();auMenuAc(s);return}
  if(e.target.closest("#auBurc")){if(!state.me||!Z[state.me.s])return;try{track("burc_akis")}catch(er){}if(typeof gipKullandi==="function")gipKullandi("burc");showDaily();return}
  if($("#auMenu")&&!e.target.closest("#auMenu"))auMenuKapat();
},true);
document.addEventListener("keydown",e=>{if(e.key==="Escape"&&$("#auMenu")){auMenuKapat();const b=$("#auSira");b&&b.focus()}});
addEventListener("scroll",()=>{if($("#auMenu"))auMenuKapat()},{passive:true});
{const vAkisAu=vAkis;vAkis=function(){auMenuKapat();vAkisAu.apply(this,arguments);try{akisUstKur()}catch(e){}}}
setTimeout(()=>{try{akisUstKur()}catch(e){}},0);
