/* ============ KLAVYE SABİT ============
   Sohbette klavye açılıp kapanırken ya da yazarken ekran oynamasın:
   - Mesaj alanının boyu değişince (klavye açıldı/kapandı, yazı kutusu bir satır büyüdü, üstüne bir çubuk eklendi)
     okuduğun yer ALTTAN sabit kalır: en alttaysan en altta kalırsın, yukarıda okuyorsan aynı mesajı görmeye devam edersin.
   - Klavye açıkken html'e "klavye-acik" eklenir (26-klavye.css: ev çubuğu boşluğu kalkar, başlık ve yazı kutusu incelir).
   Not: Klavyenin hemen üstündeki ok ve tik çubuğu iPhone'un kendi çubuğu; web sitesinden kaldırılamıyor. */
{
  const kok=document.documentElement;
  let enBuyuk=0,gozlenen=null,sonH=0,ro=null;
  const klavyeBak=()=>{
    const vv=window.visualViewport,ch=document.getElementById("chat");
    if(!vv||!ch||!ch.classList.contains("open")){kok.classList.remove("klavye-acik");return}
    enBuyuk=Math.max(enBuyuk,innerHeight,vv.height);
    const ae=document.activeElement,yaziyor=!!ae&&(ae.tagName==="TEXTAREA"||ae.tagName==="INPUT");
    kok.classList.toggle("klavye-acik",yaziyor&&vv.height<enBuyuk*.8);
  };
  // yazı kutusu boşsa hep tek satır boyuna dönsün (gönderdikten sonra büyük kalmasın)
  const kutuSifirla=()=>{const t=document.getElementById("mIn");if(t&&!t.value&&t.style.height)t.style.height=""};
  // altMesafe: görünen alanın alt kenarı ile sohbetin en altı arasındaki mesafe. Boy değişince bu korunur.
  let altMesafe=0;
  const olc=m=>{altMesafe=Math.max(0,m.scrollHeight-m.scrollTop-m.clientHeight)};
  const msgsBagla=()=>{kutuSifirla();
    const m=document.getElementById("msgs");if(m===gozlenen)return;
    if(ro&&gozlenen)ro.unobserve(gozlenen);
    gozlenen=m;if(!m||!window.ResizeObserver)return;sonH=m.clientHeight;olc(m);
    if(!ro)ro=new ResizeObserver(()=>{
      const m=gozlenen;if(!m||!m.isConnected)return;
      const h=m.clientHeight;if(h===sonH||h<=0)return;sonH=h;
      const hedef=Math.max(0,m.scrollHeight-h-altMesafe);
      if(Math.abs(m.scrollTop-hedef)>1){m._prog=true;m.scrollTop=hedef;requestAnimationFrame(()=>m._prog=false)}
    });
    ro.observe(m);
    // kişi kaydırınca ya da mesaj eklenince mesafeyi güncelle (boy değişimi sırasında tarayıcının kendi kaydırmasını sayma)
    m.addEventListener("scroll",()=>{if(m.clientHeight===sonH)olc(m)},{passive:true});
    new MutationObserver(()=>{if(m.clientHeight===sonH)olc(m)}).observe(m,{childList:true,subtree:true});
  };
  const vv=window.visualViewport;
  if(vv)vv.addEventListener("resize",klavyeBak);
  addEventListener("focusin",()=>{kutuSifirla();klavyeBak()});addEventListener("focusout",()=>setTimeout(klavyeBak,0));
  // ekran döndürülünce "tam boy" yeniden ölçülsün
  addEventListener("orientationchange",()=>{enBuyuk=0;setTimeout(klavyeBak,400)});
  {const dc=drawChat;drawChat=function(){const r=dc.apply(this,arguments);msgsBagla();return r}}
  {const oc=openChat;openChat=function(){const r=oc.apply(this,arguments);msgsBagla();klavyeBak();return r}}
  {const cc=closeChat;closeChat=function(){const r=cc.apply(this,arguments);kok.classList.remove("klavye-acik");return r}}
}
