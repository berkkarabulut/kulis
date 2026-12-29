/* ============ KULİS FM: ÇALAN ŞARKININ ADI (16 Aralık 2026) ============
   Kendi yayınımızda (R.fm==="kendi") BUTT, Spotify'da çalan şarkının adını Icecast'e gönderir.
   Site bunu radyo sunucusunun durum sayfasından (status-json.xsl) okur ve gösterir:
   - Kulis FM penceresinde başlığın altında "🎵 Şarkı – Sanatçı"
   - Akış'taki radyo şeridinde, dinlerken "Çalıyor" yerine şarkının adı
   Sadece radyo ekranda görünürken ve sekme açıkken 15 sn'de bir sorulur. Şarkı adı gelmezse hiçbir şey görünmez. */
const FMSR={ad:"",t:0,son:0};
const FMSR_URL="https://radyo.kulistr.online/status-json.xsl";
function fmSarkiTemizle(t){
  t=String(t||"").replace(/\s+/g," ").trim();
  if(!t||/^(spotify( free| premium)?|advertisement|reklam|unknown|-)$/i.test(t))return "";
  return t.replace(/\s+-\s+/," – ").slice(0,90);
}
function fmSarkiGerek(){
  if(R.fm!=="kendi"||document.hidden)return false;
  return !!($("#fmCp")&&$("#scrim").classList.contains("open"))||!!$("#fmAkis")||FM.caliyor;
}
async function fmSarkiSor(){
  clearTimeout(FMSR.t);
  try{
    if(R.fm!=="kendi"){if(FMSR.ad){FMSR.ad="";fmSarkiBas()}return}
    if(fmSarkiGerek()){
      FMSR.son=Date.now();
      const r=await fetch(FMSR_URL+"?_="+Date.now(),{cache:"no-store"});
      const j=await r.json();let s=j&&j.icestats&&j.icestats.source;
      if(Array.isArray(s))s=s.find(x=>/\/kulis$/.test(x.listenurl||""))||s[0];
      if(s&&typeof s.listeners==="number"&&s.listeners!==FMSR.ice){FMSR.ice=s.listeners;try{fmDinleyenYaz(FMSR.son_d)}catch(e){}}
      let ad="";
      if(s){// Icecast 2.5 şarkı adını metadata.x_icy_title'da ve playlist'in son satırında veriyor; eski sürümler title'da
        const md=s.metadata||{},tl=s.playlist&&Array.isArray(s.playlist.trackList)?s.playlist.trackList:[],son=tl.length?tl[tl.length-1]:null;
        const t=fmSarkiTemizle(md.x_icy_title||s.title||s["display-title"]||(son&&son.title)),a=fmSarkiTemizle(s.artist);
        ad=a&&t&&!t.includes(a)?t+" – "+a:(t||a)}
      if(ad!==FMSR.ad){FMSR.ad=ad;fmSarkiBas()}
    }
  }catch(e){}
  finally{FMSR.t=setTimeout(fmSarkiSor,15000)}
}
function fmSarkiBas(){try{
  const ad=R.fm==="kendi"?FMSR.ad:"";
  const cp=$("#fmCp");
  if(cp){let p=cp.querySelector(".fm-p-sarki");
    if(!ad){if(p)p.remove()}
    else{if(!p){p=document.createElement("p");p.className="fm-p-sarki";const once=cp.querySelector(".fm-p-konu")||cp.querySelector("h2");if(once)once.after(p)}
      p.innerHTML=`<span aria-hidden="true">🎵</span> <span>${esc(ad)}</span>`;p.setAttribute("aria-label","Şu an çalan şarkı: "+ad)}}
  const y=document.querySelector("#fmAkis .fm-akis-y");
  if(y&&FM.caliyor&&ad)y.innerHTML=`🎵 ${esc(ad)}`;
}catch(e){}}
{const h=fmAkisHap;fmAkisHap=function(){const r=h.apply(this,arguments);fmSarkiBas();return r}}
{const p=fmCanliPencere;fmCanliPencere=function(){const r=p.apply(this,arguments);fmSarkiBas();if(Date.now()-FMSR.son>5000)fmSarkiSor();return r}}
document.addEventListener("visibilitychange",()=>{if(!document.hidden&&Date.now()-FMSR.son>15000)fmSarkiSor()});
setTimeout(fmSarkiSor,3000);

// Yöneticiye radyo sunucusunun gerçek bağlantı sayısı da görünsün: üye olmadan dinleyenler (misafir, KulisFM sayfası) listede adıyla çıkmaz.
{const y0=fmDinleyenYaz;fmDinleyenYaz=function(d){FMSR.son_d=d;y0.apply(this,arguments);
  try{if(!d||R.fm!=="kendi"||typeof FMSR.ice!=="number")return;const fark=Math.max(0,FMSR.ice-(d.cihaz||d.kisi||0));
    document.querySelectorAll("#fmDinleyen span,#fmAdmDinleyen span").forEach(e=>{e.insertAdjacentHTML("beforeend",` <small class="fm-ice">· radyoya toplam ${FMSR.ice} bağlantı var${fark?`, ${fark} tanesinin adı kesin değil (ekranı kapalı üye, girişsiz dinleyen ya da kopmuş bağlantı)`:""}</small>`)})}catch(e){}}}
