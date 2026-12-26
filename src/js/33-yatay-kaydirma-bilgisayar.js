/* ============ YATAY KAYDIRMA (bilgisayar) ============
   Bu listedekilerin oku ve kenar gölgesi kendi kutusunda durur; tutup çekme ve tekerlek hepsinde aşağıdaki fareKaydir'den gelir. */
const HS_SEL=".cats,.picker,.rk-ray";
function enhanceScroller(el){
  if(el.dataset.hs)return;el.dataset.hs="1";
  const wrap=document.createElement("div");wrap.className="hs-wrap";el.parentNode.insertBefore(wrap,el);wrap.appendChild(el);
  const mk=(dir)=>{const b=document.createElement("button");b.type="button";b.className="hs-btn hs-"+dir;b.tabIndex=-1;b.setAttribute("aria-hidden","true");
    b.innerHTML=dir==="l"?'<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><path d="M15 18l-6-6 6-6"/></svg>':'<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><path d="M9 6l6 6-6 6"/></svg>';
    b.onclick=e=>{e.stopPropagation();el.scrollBy({left:(dir==="l"?-1:1)*Math.max(160,el.clientWidth*.7),behavior:"smooth"})};wrap.appendChild(b);return b};
  mk("l");mk("r");
  const upd=()=>{const max=el.scrollWidth-el.clientWidth-2;wrap.classList.toggle("can-l",el.scrollLeft>2);wrap.classList.toggle("can-r",el.scrollLeft<max)};
  el.addEventListener("scroll",upd,{passive:true});requestAnimationFrame(upd);
  if(window.ResizeObserver)new ResizeObserver(upd).observe(el);
}
function enhanceAll(){document.querySelectorAll(HS_SEL).forEach(enhanceScroller)}
new MutationObserver(()=>enhanceAll()).observe(document.body,{childList:true,subtree:true});

/* ---- FARE: yana kayan bütün şeritler (26 Aralık 2026) ----
   Telefonda parmakla kayan şeritler bilgisayarda kilitliydi: çubukları gizli, fareyle tutulmuyordu. Şerit listesi tutulmaz; farenin
   üstünde durduğu öğe yana taşıyorsa kendiliğinden devreye girer, yeni eklenen şerit de çalışır: iki yanda ok, tutup çekme, tekerlek.
   Sadece fareyle çalışır (pointerType "mouse"), dokunmaya karışmaz. Yönetim panelinin çerçevesi için de çağrılır (yonetim-yeni.js).
   Test: tests/site/fare.mjs */
function fareKaydir(D){
  if(!D||!D.body||D.__fareKay)return;D.__fareKay=1;const W=D.defaultView;let el=null,ok=null,cekti=false,basili=false,son=0,izin=false;
  const bul=t=>{for(let e=t&&t.nodeType===1?t:t&&t.parentElement;e&&e!==D.body&&e!==D.documentElement;e=e.parentElement){
      if(e.scrollWidth-e.clientWidth<5||!e.clientWidth)continue;const s=W.getComputedStyle(e);if(!/auto|scroll/.test(s.overflowX))continue;
      if(/auto|scroll/.test(s.overflowY)&&e.scrollHeight-e.clientHeight>4)continue;// aşağı kayan kutu, şerit değil
      if(e.dataset.hs)return e;if(e.offsetHeight-e.clientHeight-parseFloat(s.borderTopWidth)-parseFloat(s.borderBottomWidth)>3)return null;// çubuğu zaten görünüyor
      return e}return null};
  const kur=()=>{const st=D.createElement("style");st.textContent=".fk-ok{position:fixed;z-index:2147483000;width:34px;height:34px;padding:0;margin:0;border-radius:50%;border:1px solid var(--cizgi,var(--ln,#8884));background:var(--sheet,var(--s1,#fff));color:var(--kagit,var(--ink,#111));display:grid;place-items:center;cursor:pointer;box-shadow:0 4px 14px rgba(0,0,0,.35);visibility:hidden;opacity:0}.fk-ok.var{visibility:visible;opacity:1}.fk-ok svg{width:17px;height:17px;display:block}.fk-cek,.fk-cek *{cursor:grabbing!important;user-select:none!important;-webkit-user-select:none!important}.fk-cek{scroll-snap-type:none!important;scroll-behavior:auto!important}";D.head.appendChild(st);
    ok=[["l","M15 18l-6-6 6-6",-1],["r","M9 6l6 6-6 6",1]].map(([a,yol,yon])=>{const b=D.createElement("button");b.type="button";b.className="fk-ok fk-"+a;b.tabIndex=-1;b.setAttribute("aria-hidden","true");
      b.innerHTML=`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="${yol}"/></svg>`;
      for(const o of ["pointerdown","mousedown"])b.addEventListener(o,e=>{e.stopPropagation();e.preventDefault()});
      b.onclick=e=>{e.stopPropagation();if(el&&el.isConnected)el.scrollBy({left:yon*Math.max(160,el.clientWidth*.7),behavior:"smooth"});else birak()};D.body.appendChild(b);return b})};
  const ciz=()=>{if(!el)return;if(!el.isConnected)return birak();if(el.dataset.hs&&W.matchMedia("(hover:hover) and (pointer:fine)").matches)return;/* kendi oku görünüyor; fareli iPad ve dokunmatik laptopta gizli kalır, o zaman buradaki ok çıkar */const r=el.getBoundingClientRect(),max=el.scrollWidth-el.clientWidth,x=el.scrollLeft,y=r.top+r.height/2-17+"px";
    ok[0].style.top=ok[1].style.top=y;ok[0].style.left=Math.max(0,r.left)+3+"px";ok[1].style.left=Math.min(D.documentElement.clientWidth,r.right)-37+"px";
    ok[0].classList.toggle("var",x>16);ok[1].classList.toggle("var",x<max-2)};
  const teker=e=>{const n=Date.now(),e0=e.currentTarget;if(n-son>300)izin=true;son=n;// sayfa kayarken şerit farenin altına denk gelirse sayfayı durdurmasın; kartlı yüksek şerit (Instagram, hikâyeler) tekerleği hiç tutmaz, akış orada takılıyordu
    if(!izin||e.ctrlKey||e.shiftKey||e0.clientHeight>80||Math.abs(e.deltaY)<=Math.abs(e.deltaX))return;const max=e0.scrollWidth-e0.clientWidth;
    if((e.deltaY>0&&e0.scrollLeft<max-1)||(e.deltaY<0&&e0.scrollLeft>1)){e.preventDefault();e0.scrollLeft+=e.deltaY*(e.deltaMode===1?16:1)}};
  const birak=()=>{if(!el)return;el.removeEventListener("wheel",teker);el=null;ok.forEach(b=>b.classList.remove("var"))};
  const sec=e=>{if(e===el)return ciz();birak();if(!e)return;if(!ok)kur();el=e;el.addEventListener("wheel",teker,{passive:false});ciz()};
  D.addEventListener("pointerover",e=>{if(e.pointerType!=="mouse"||basili||(e.target.closest&&e.target.closest(".fk-ok")))return;sec(bul(e.target))},{passive:true});
  D.documentElement.addEventListener("pointerleave",()=>{if(!basili)birak()});
  D.addEventListener("scroll",e=>{if(!el)return;if(e.target===el)ciz();else if(e.target===D||e.target.contains(el))birak()},{capture:true,passive:true});
  D.addEventListener("wheel",e=>{if(!el||!el.contains(e.target)){son=Date.now();izin=false}},{capture:true,passive:true});
  W.addEventListener("resize",birak);
  D.addEventListener("pointerdown",e=>{cekti=false;if(e.pointerType!=="mouse"||e.button!==0||!e.target.closest||e.target.closest(".fk-ok,input,textarea,select"))return;const k=bul(e.target);if(!k)return;
    const x0=e.clientX,s0=k.scrollLeft;basili=true;
    const git=v=>{if(!v.buttons)return bit();const dx=v.clientX-x0;if(!cekti&&Math.abs(dx)>5){cekti=true;k.classList.add("fk-cek")}if(cekti)k.scrollLeft=s0-dx};
    const bit=()=>{basili=false;W.removeEventListener("pointermove",git);W.removeEventListener("pointerup",bit);W.removeEventListener("pointercancel",bit);k.classList.remove("fk-cek");setTimeout(()=>{cekti=false},0)};
    W.addEventListener("pointermove",git);W.addEventListener("pointerup",bit);W.addEventListener("pointercancel",bit)},true);
  W.addEventListener("click",e=>{if(cekti){cekti=false;e.preventDefault();e.stopPropagation()}},true);// çekip bırakınca altındaki butona basılmış sayılmasın
  D.addEventListener("dragstart",e=>{if(basili)e.preventDefault()});
}
fareKaydir(document);
