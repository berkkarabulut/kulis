/* ============ KULİS FM · 4. KANAL: YOUTUBE VİDEOSU (13 Aralık 2026) ============
   "Karlı Yılbaşı" kanalı bir YouTube videosunu (11 saatlik kar + yılbaşı ambiyansı) Kulis FM gibi çalar.
   YouTube kuralı gereği oynatıcı gizlenmez: Kulis FM penceresinde büyük, pencere kapanınca köşede küçük görünür
   (sohbet ve başka pencereler açıkken onların altında kalır). Video bitince başa sarar.
   Radyodan farkı: telefonda ekran kilitlenince ya da başka uygulamaya geçince YouTube sesi durdurur.
   Oynatıcı, kanal açıkken sayfa yüklendikten birkaç saniye sonra hazırlanır ki Oynat'a basınca hemen başlasın;
   tarayıcı izin vermezse videonun üstündeki oynat tuşuna bir kez dokunmak yeter. */
FM_KANAL.kar={ad:"Karlı Yılbaşı",alt:"Kar yağıyor, şömine çıtırdıyor, yılbaşı havası",yt:"Gy2qoHLsReM",canli:true,site:"https://www.youtube.com/watch?v=Gy2qoHLsReM",kaynak:"Oasis8k (YouTube)"};
const FMY={p:null,hazir:false,yukle:null,kutu:null,raf:0,zaman:0,isinma:0};
const fmYtMi=()=>{const k=fmKanal();return !!(k&&k.yt)};
function fmYtApi(){
  if(FMY.yukle)return FMY.yukle;
  FMY.yukle=new Promise(res=>{
    if(window.YT&&YT.Player)return res(true);
    const once=window.onYouTubeIframeAPIReady;window.onYouTubeIframeAPIReady=()=>{try{once&&once()}catch(e){}res(true)};
    const s=document.createElement("script");s.src="https://www.youtube.com/iframe_api";s.async=true;s.onerror=()=>{FMY.yukle=null;res(false)};document.head.appendChild(s);
  });
  return FMY.yukle;
}
function fmYtKutu(){
  if(FMY.kutu)return FMY.kutu;
  const d=document.createElement("div");d.id="fmYt";d.className="fm-yt";
  d.innerHTML='<div class="fm-yt-ic"><div id="fmYtP"></div></div><button class="fm-yt-ac" type="button" aria-label="Kulis FM penceresini aç"></button><button class="fm-yt-x" type="button" aria-label="Durdur">'+IC.close+'</button>';
  d.querySelector(".fm-yt-ac").onclick=()=>fmCanliPencere();
  d.querySelector(".fm-yt-x").onclick=e=>{e.stopPropagation();fmDurdur()};
  document.body.appendChild(d);FMY.kutu=d;return d;
}
function fmYtHazirla(){
  const k=fmKanal();if(!k||!k.yt)return Promise.resolve(null);
  if(FMY.hazir&&FMY.p)return Promise.resolve(FMY.p);
  if(FMY.bekle)return FMY.bekle;
  FMY.bekle=fmYtApi().then(ok=>{
    if(!ok){FMY.bekle=null;return null}
    fmYtKutu();
    return new Promise(res=>{
      FMY.p=new YT.Player("fmYtP",{videoId:k.yt,width:"100%",height:"100%",
        playerVars:Object.assign({playsinline:1,rel:0,modestbranding:1,controls:1,iv_load_policy:3},k.canli?{}:{loop:1,playlist:k.yt}),
        events:{
          onReady:()=>{FMY.hazir=true;try{FMY.p.setVolume(Math.round(fmYtSes()*100))}catch(e){}fmYtYerlestir();res(FMY.p)},
          onStateChange:fmYtDurum,
          onError:()=>{const vardi=FM.caliyor||FM.yukleniyor;fmKes();if(vardi)toast("Video şu an açılamadı, birazdan yeniden dene")}
        }});
    });
  });
  return FMY.bekle;
}
function fmYtSes(){let v=+LS("kulis_fm_ses",0.8);return v>=0&&v<=1?v:0.8}
function fmYtDurum(e){
  if(!fmYtMi())return;const d=e&&e.data;
  if(d===1){clearTimeout(FMY.zaman);FM.caliyor=true;FM.yukleniyor=false;fmKayit(true);fmCiz()}
  else if(d===3){if(FM.caliyor){FM.yukleniyor=true;fmCiz()}}
  else if(d===2){if(FM.caliyor||FM.yukleniyor){FM.caliyor=false;FM.yukleniyor=false;fmKayit(false);fmCiz()}}
  fmYtYerlestir();
}
// kutunun yeri: pencere açıksa penceredeki yerin tam üstünde (pencereyle birlikte kayar), değilse köşede küçük
function fmYtYerlestir(){
  const d=FMY.kutu;if(!d)return;
  const yer=$("#fmYtYer"),acik=yer&&$("#scrim").classList.contains("open");
  const goster=fmYtMi()&&FMY.p&&(acik||FM.caliyor||FM.yukleniyor);
  d.classList.toggle("gor",!!goster);d.classList.toggle("pen",!!(goster&&acik));
  document.body.classList.toggle("fm-yt-mini",!!(goster&&!acik));
  if(goster&&acik){
    const r=yer.getBoundingClientRect(),s=$("#sheet").getBoundingClientRect();
    d.style.left=r.left+"px";d.style.top=r.top+"px";d.style.width=r.width+"px";d.style.height=r.height+"px";
    const ust=Math.max(0,s.top-r.top),alt=Math.max(0,r.bottom-s.bottom);
    d.style.clipPath=`inset(${ust}px 0 ${alt}px 0 round 16px)`;
    d.style.visibility=ust>=r.height||alt>=r.height?"hidden":"";
    if(!FMY.raf)FMY.raf=requestAnimationFrame(()=>{FMY.raf=0;fmYtYerlestir()});
  }else{d.style.left=d.style.top=d.style.width=d.style.height=d.style.clipPath=d.style.visibility=""}
}
// --- mevcut Kulis FM işlerine YouTube kolu ---
{const c0=fmCal;fmCal=function(){
  if(!fmYtMi())return c0.apply(this,arguments);
  const k=fmKanal();FM.yukleniyor=true;fmCiz();fmYtKutu();
  const bas=p=>{if(!p){fmKes();toast("Video açılamadı, bir daha dokun");return}try{p.setVolume(Math.round(fmYtSes()*100));p.playVideo()}catch(e){}fmYtYerlestir()};
  if(FMY.hazir)bas(FMY.p);else fmYtHazirla().then(bas);
  clearTimeout(FMY.zaman);FMY.zaman=setTimeout(()=>{if(FM.yukleniyor&&!FM.caliyor){FM.yukleniyor=false;fmCiz();if(!$("#fmYtYer"))fmCanliPencere();fmYtYerlestir();toast("Başlamadıysa videonun üstündeki oynat tuşuna bir kez dokun")}},6000);
  fmYtYerlestir();track("fm_dinle",{k:R.fm});
}}
{const k0=fmKes;fmKes=function(){
  clearTimeout(FMY.zaman);
  if(FMY.p&&FMY.hazir){try{FMY.p.pauseVideo()}catch(e){}}
  const r=k0.apply(this,arguments);fmYtYerlestir();return r;
}}
{const p0=fmCanliPencere;fmCanliPencere=function(){
  const r=p0.apply(this,arguments);
  if(!fmYtMi())return r;
  const k=fmKanal(),cp=$("#fmCp");if(!cp)return r;
  const sahne=cp.querySelector(".fm-p-sahne");
  if(sahne)sahne.outerHTML=`<div class="fm-yt-yer" id="fmYtYer" style="background-image:url('https://i.ytimg.com/vi/${k.yt}/hqdefault.jpg')"><span class="fm-yt-bekle">${FM_YUK}</span></div>`;
  const alt=cp.querySelector(".fm-p-alt");if(alt)alt.textContent=k.alt+". Dinlerken Kulis'te gezebilirsin, görüntü köşede küçük pencerede durur. Telefon kilitlenince ses durur.";
  const kay=cp.querySelector(".fm-kaynak");if(kay)kay.innerHTML=`Görüntü ve ses: <a href="${k.site}" target="_blank" rel="noopener">${esc(k.kaynak||k.ad)}</a>`;
  const s=$("#fmSesCubuk");if(s){const o=s.oninput;s.oninput=function(){o&&o.apply(this,arguments);try{if(FMY.p&&FMY.hazir)FMY.p.setVolume(Math.round(Math.max(0,Math.min(1,s.value/100))*100))}catch(e){}}}
  const sh=$("#sheet");if(sh&&!sh.dataset.fmyt){sh.dataset.fmyt=1;sh.addEventListener("scroll",fmYtYerlestir,{passive:true})}
  fmYtHazirla().then(fmYtYerlestir);fmYtYerlestir();
  return r;
}}
{const a0=fmAyarGeldi;fmAyarGeldi=function(fm){
  const r=a0.apply(this,arguments);
  if(!fmYtMi()&&FMY.p){try{FMY.p.destroy()}catch(e){}FMY.p=null;FMY.hazir=false;FMY.bekle=null;const i=$(".fm-yt-ic");if(i)i.innerHTML='<div id="fmYtP"></div>'}
  if(fmYtMi())fmYtIsit();
  fmYtYerlestir();return r;
}}
{const k1=closeSheet;closeSheet=function(){const r=k1.apply(this,arguments);setTimeout(fmYtYerlestir,0);setTimeout(fmYtYerlestir,350);return r}}
addEventListener("resize",fmYtYerlestir);
// kanal açıksa oynatıcıyı önceden hazırla (sayfa açılışını yavaşlatmasın diye biraz sonra)
function fmYtIsit(){if(FMY.p||FMY.isinma)return;FMY.isinma=setTimeout(()=>{FMY.isinma=0;if(fmYtMi())fmYtHazirla()},4000)}
