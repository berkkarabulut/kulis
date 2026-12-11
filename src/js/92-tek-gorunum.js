/* ============ TEK GÖRÜNÜMLÜK FOTOĞRAF (WhatsApp gibi, 12 Aralık 2026) ============
   Gönderen: fotoğraf önizlemesinde "1" düğmesine basar (yeşil yanınca açık). Açıklama yazılmaz.
   Alıcı: baloncukta "Fotoğraf · Açmak için dokun" görür. Dokununca tam ekran açılır; fotoğraf yüklenir yüklenmez
   "açıldı" işaretlenir ve bağlantı silinir (dosyayı sunucu depodan siler). Kapatınca bir daha açılamaz, baloncuk "Açıldı" olur.
   Gönderen kendi tek görünümlüğünü açamaz, sadece "Tek görünümlük" / "Açıldı" durumunu görür.
   Görüntüleyicide sağ tık / basılı tut menüsü ve sürükleyip kaydetme kapalı (ekran görüntüsünü web'de engellemek mümkün değil). */
const TEK_IC=`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><circle cx="12" cy="12" r="9" stroke-dasharray="3.2 2.4"/><path d="M10.6 9.4L12.4 8v8" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
{const mhT=msgHTML;msgHTML=function(m,lk){
  if(!m||m.kind!=="tek"||m.mod||m.sil)return mhT(m,lk);
  const cls=`m ${m.me?"me":"them"} tek-m`;
  if(m.me)return `<div class="${cls}"><span class="tek-i${m.acildi?" acik":""}">${TEK_IC}</span><span><b>Fotoğraf</b><small>${m.acildi?"Açıldı":m.sending?"Gönderiliyor…":"Tek görünümlük"}</small></span></div>`;
  if(lk)return `<div class="m them ${lk?"locked":""}"><span style="opacity:.75">Fotoğraf gönderildi</span></div>`;
  if(m.acildi||!m.src)return `<div class="${cls}"><span class="tek-i acik">${TEK_IC}</span><span><b>Fotoğraf</b><small>Açıldı</small></span></div>`;
  return `<button class="${cls} tek-ac" data-tek="${esc(m.id||"")}" aria-label="Tek görünümlük fotoğrafı aç"><span class="tek-i">${TEK_IC}</span><span><b>Fotoğraf</b><small>Açmak için dokun · tek görünümlük</small></span></button>`;
}}
document.addEventListener("click",e=>{
  const b=e.target.closest&&e.target.closest("[data-tek]");if(!b)return;
  e.preventDefault();e.stopPropagation();
  const id=b.dataset.tek;let c=null,m=null;
  for(const ch of state.chats||[]){const x=(ch.msgs||[]).find(y=>y.id===id);if(x){c=ch;m=x;break}}
  if(!c||!m||!m.src||m.acildi)return;
  tekGoster(c,m);
},true);
function tekGoster(c,m){
  const eski=$("#tekV");if(eski)eski.remove();
  const g=document.createElement("div");g.id="tekV";g.className="tek-v";g.setAttribute("role","dialog");g.setAttribute("aria-modal","true");g.setAttribute("aria-label","Tek görünümlük fotoğraf");
  g.innerHTML=`<div class="tek-ust"><button class="md-x" id="tekX" aria-label="Kapat">${IC.close}</button><span class="tek-bas">${TEK_IC}<b>Tek görünümlük fotoğraf</b></span></div>
    <div class="tek-gorsel"><div class="tek-yuk">Yükleniyor…</div><img alt="" draggable="false" hidden></div>
    <p class="tek-not">Kapatınca bir daha açılamaz.</p>`;
  document.body.appendChild(g);
  const im=g.querySelector("img");let isaret=false;
  const isle=()=>{if(isaret)return;isaret=true;m.acildi=1;
    if(REMOTE&&window.KDB&&KDB.tekAcildi)KDB.tekAcildi(c.id,m.id).catch(er=>console.warn("tek",er));track("tek_foto_ac")};
  im.onload=()=>{im.hidden=false;const y=g.querySelector(".tek-yuk");if(y)y.remove();isle()};
  im.onerror=()=>{const y=g.querySelector(".tek-yuk");if(y)y.textContent="Fotoğraf açılamadı."};
  im.src=m.src;
  g.addEventListener("contextmenu",e=>e.preventDefault());
  const kapat=()=>{g.remove();removeEventListener("keydown",esk,true);if(isaret){m.src=null;if(typeof drawChat==="function"&&state.chats[openIdx]===c)drawChat()}};
  const esk=e=>{if(e.key==="Escape"){e.stopPropagation();kapat()}};addEventListener("keydown",esk,true);
  $("#tekX").onclick=kapat;
}
