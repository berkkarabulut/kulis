/* ============ PC DÜZENİ (23 Aralık 2026) ============
   Bilgisayardan siteye girene geniş düzen: solda menü, ortada akış, sağda Günün sorusu ve burç; Mesajlar'da solda liste, sağda sohbet.
   Sadece bilgisayar tarayıcısında açılır (html.pc, kararı index.html'deki KULIS_PC verir). Telefon, tablet ve uygulamalar hiç etkilenmez.
   Kural: sayfadaki parçalar yer değiştirmez, aynı kodla aynı yere çizilir. Sağ sütundaki kutular (Günün sorusu, burç, beğenenler, Gökyüzü, FM)
   ekrana sabitlenir, burada sadece kaçıncı pikselde duracakları hesaplanır. Üst bardaki zil, ayar, yenile ve Premium gizli durur,
   sol menüdeki satırlar onlara basar. Görünüm css/67-pc.css'te. Test: tests/site/pc.mjs */
const PCD={kuruldu:false,sag:null,rail:{},t:0};
const PC_SAG={akis:["#view .qc","#view #auBurc","#view #akGok"],kesfet:["#view #likers","#view #gkBant","#view #fmSerit"]};
const PC_AS='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="10" r="6.5"/><path d="M7.5 20.5h9M9 16l-1.5 4.5M15 16l1.5 4.5"/></svg>';
const PC_GIR='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 4h4a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-4M10 16l4-4-4-4M14 12H4"/></svg>';
function pcSatir(id,svg,yazi,is){const b=document.createElement("button");b.type="button";b.className="pc-link";b.id=id;b.innerHTML=`${svg}<span>${yazi}</span><i class="pip" hidden></i>`;b.onclick=is;return b}
function pcKur(){
  if(PCD.kuruldu)return;PCD.kuruldu=true;const ic=s=>{const e=$(s+" svg");return e?e.outerHTML:""},r=PCD.rail;
  r.zil=pcSatir("pcZil",ic("#topBell"),"Bildirimler",()=>$("#topBell").click());
  $('.nav-in [data-tab="mesajlar"]').after(r.zil);
  const alt=document.createElement("div");alt.className="pc-alt";
  r.gir=pcSatir("pcGir",PC_GIR,"Giriş yap",()=>misafirKayit("giris"));r.gir.classList.add("top-gir-pc");
  r.prem=pcSatir("pcPrem",IC.spark,"Premium",()=>$("#premPill").click());
  r.yen=pcSatir("pcYen",typeof WY_IC==="string"?WY_IC:"","Yenile",()=>wyYenile(false));
  r.ayar=pcSatir("pcAyar",ic("#topAyar"),"Ayarlar",()=>$("#topAyar").click());
  alt.append(r.gir,r.prem,r.yen,r.ayar);$(".nav").append(alt);
  const s=PCD.sag=document.createElement("aside");s.className="pc-sag";s.setAttribute("aria-label","Kısayollar");
  s.innerHTML=`<button type="button" class="pc-ben" id="pcBen"></button><div class="pc-sag-alt"><button type="button" class="pc-as" id="pcAs"><span>${PC_AS}</span><span><b>Astroloğa sor</b><small></small></span></button>
    <p class="pc-son"><a href="kurallar.html" data-legal="kurallar">Topluluk kuralları</a><a href="kosullar.html" data-legal="kosullar">Kullanım koşulları</a><a href="gizlilik.html" data-legal="kvkk">Gizlilik</a><a href="/itiraf/">İtiraflar</a></p></div>`;
  document.body.append(s);
  $("#pcBen").onclick=()=>{if(state.tab!=="ben"){state.tab="ben";render();scrollTo(0,0)}};
  $("#pcAs").onclick=()=>{try{track("astro_pc")}catch(e){}showAstro()};
  const b=document.createElement("div");b.className="pc-bos";b.innerHTML='<div><img src="icons/icon-192.png" width="76" height="76" alt=""><b>Bir sohbet seç</b>Mesajların burada açılır.</div>';document.body.append(b);
  // üst bardaki zil sayısı, Premium yazısı değişince sol menü de değişir; sağdaki kutular değişince yerleri yeniden hesaplanır
  new MutationObserver(pcMenu).observe($(".top-r"),{childList:true,subtree:true,characterData:true,attributes:true,attributeFilter:["hidden","class"]});
  new MutationObserver(pcYer).observe($("#view"),{childList:true,subtree:true,characterData:true});
  addEventListener("load",pcYer);if(document.fonts&&document.fonts.ready)document.fonts.ready.then(pcYer);
}
function pcMenu(){if(!pcMi()||!PCD.kuruldu)return;try{
  const r=PCD.rail,p=$("#bellPip"),q=r.zil.querySelector(".pip"),v=p&&!p.hidden?p.textContent:"";if(q.textContent!==v)q.textContent=v;q.hidden=!v;r.zil.setAttribute("aria-label",$("#topBell").getAttribute("aria-label")||"Bildirimler");
  const uye=!!state.me,pp=$("#premPill"),y=r.prem.querySelector("span"),t=(pp.textContent||"").trim()||"Premium";if(y.textContent!==t)y.textContent=t;
  r.prem.hidden=!uye||pp.hidden;r.zil.hidden=r.ayar.hidden=!uye;r.gir.hidden=uye||!$("#topGir");r.yen.hidden=!uye;
}catch(e){}}
// sağ sütun: görünen kutular üstten alta dizilir, altına Astroloğa sor ve bağlantılar gelir
function pcYer(){
  const h=document.documentElement;if(!pcMi()||!PCD.kuruldu||!h.classList.contains("pc-sagli"))return;
  let y=114;for(const s of PC_SAG[state.tab]||[]){const e=document.querySelector(s);if(!e)continue;if(e.style.top!==y+"px")e.style.top=y+"px";const b=e.offsetHeight;if(b)y+=b+(e.classList.contains("qc")?18:4)}
  const a=PCD.sag.querySelector(".pc-sag-alt"),son=a.querySelector(".pc-son");a.style.top=y+"px";son.hidden=false;if(y+a.offsetHeight>innerHeight-24)son.hidden=true;
}
function pcSagDoldur(){const me=state.me;if(!me)return;const b=$("#pcBen"),z=Z[me.s],im=[me.n,me.s,me.c,me.photo,me.dg?1:0].join("|");
  if(b.dataset.im!==im){b.dataset.im=im;b.innerHTML=`${av("me",48,true)}<span><b>${esc(me.n)}${dgb("me")}</b><small>${z?z.n:""}</small></span><em>Profilim</em>`}
  const as=$("#pcAs"),yeni=typeof asYeni==="function"&&asYeni()>0;as.hidden=state.tab!=="akis"||typeof showAstro!=="function";as.classList.toggle("yeni",yeni);
  as.querySelector("b").textContent=yeni?"Cevabın geldi":"Astroloğa sor";as.querySelector("small").textContent=yeni?"Kulis Astroloğu sorunu yanıtladı":"Ücretsiz, cevabı sadece sen görürsün"}
function pcGuncelle(){try{
  const h=document.documentElement,on=KULIS_PC(),eski=h.classList.contains("pc");
  if(on)pcKur();
  if(on!==eski||on!==!!PCD.on){PCD.on=on;h.classList.toggle("pc",on);const m=$(".brand");if(on)$(".nav").prepend(m);else $(".top").prepend(m);
    document.querySelectorAll("#view .qc,#view #auBurc,#view #akGok,#view #likers,#view #gkBant,#view #fmSerit").forEach(e=>e.style.top="");kenarCiz()}
  const uye=!!state.me,mes=on&&uye&&state.tab==="mesajlar";
  h.classList.toggle("pc-mesaj",mes);h.classList.toggle("pc-profil",on&&uye&&state.tab==="ben");
  h.classList.toggle("pc-sagli",on&&(uye||h.classList.contains("anlik"))&&innerWidth>=1160&&(state.tab==="akis"||state.tab==="kesfet"));
  if(!on)return;
  if(mes){const c=openIdx>=0?state.chats[openIdx]:null,id=c?String(c.id||c.u):"";document.querySelectorAll("#view .row[data-cid]").forEach(e=>e.classList.toggle("pc-secili",!!id&&e.dataset.cid===id))}
  pcMenu();pcSagDoldur();pcYer();
}catch(e){console.warn("pc",e)}}
// Listeden başka sohbete geçince önceki sohbet telefondaki gibi önce kapanır (taslak, dinleyici, okundu bilgisi), sonra yenisi açılır
function pcSohbetGec(i){
  const c=state.chats[i];if(!c)return;
  if(!pcMi()){openChat(i);return}
  const odak=()=>{const t=$("#mIn");if(t&&!t.disabled)t.focus({preventScroll:true})};
  if(openIdx>=0){if(state.chats[openIdx]===c){odak();return}closeChat();i=state.chats.indexOf(c);if(i<0&&c.id)i=state.chats.findIndex(x=>x.id===c.id);if(i<0)return}
  openChat(i);odak();
}
{const rPc=render;render=function(){const r=rPc.apply(this,arguments);pcGuncelle();return r}}
{const vPc=vMesajlar;vMesajlar=function(){const r=vPc.apply(this,arguments);if(pcMi())pcGuncelle();return r}}
addEventListener("resize",()=>{clearTimeout(PCD.t);PCD.t=setTimeout(()=>{const o=PCD.on;pcGuncelle();if(o!==PCD.on&&state.me)render()},120)});
pcGuncelle();
