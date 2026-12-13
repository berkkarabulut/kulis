/* ============ WEB: ÜSTTE YENİLE DÜĞMESİ (13 Aralık 2026) ============
   Sadece tarayıcıdan (ve ana ekrana eklenmiş web sürümünden) girenlere görünür; Android/iPhone uygulamasında (IS_CAP) yoktur.
   Basınca sitenin en yeni sürümünü önbelleği atlayarak açar, kişi aynı sekmeye ve aynı yere döner.
   Yazdığı bir şey varsa önce sorar, yazısı gitmesin. */
const WY_IC='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 11a8 8 0 1 0-2.3 5.7"/><path d="M20 4v7h-7"/></svg>';
function wyYenile(zorla){
  try{if(!zorla&&typeof oyMesgul==="function"&&oyMesgul()){
    openSheet(`<h2>Sayfa yenilensin mi?</h2><p class="muted" style="margin:8px 0 16px">Yazmakta olduğun bir şey var. Yenilersen yazdığın silinir.</p><div style="display:grid;gap:8px"><button class="btn wide" id="wyY">Yine de yenile</button><button class="btn line wide" id="wyN">Vazgeç</button></div>`);
    $("#wyN").onclick=closeSheet;$("#wyY").onclick=()=>{closeSheet();wyYenile(true)};return}}catch(e){}
  const b=$("#topYenile");if(b){b.classList.add("donuyor");b.disabled=true}
  try{track("web_yenile")}catch(e){}
  try{sessionStorage.setItem("kulis_tab",JSON.stringify({tab:state.tab,y:scrollY}))}catch(e){}
  const git=v=>{try{const u=new URL(location.href);u.searchParams.set("_v",v||String(Date.now()));location.replace(u.toString())}catch(e){location.reload()}};
  const sw=navigator.serviceWorker&&navigator.serviceWorker.getRegistration?navigator.serviceWorker.getRegistration().then(r=>r&&r.update()).catch(()=>{}):Promise.resolve();
  Promise.race([sw,new Promise(r=>setTimeout(r,1500))]).then(()=>typeof oySayfaSurumu==="function"?Promise.race([oySayfaSurumu(),new Promise(r=>setTimeout(()=>r(""),2500))]):"").then(v=>git(v&&!/\{\{/.test(v)?v:"")).catch(()=>git(""));
}
function wyKur(){
  if(IS_CAP)return;const r=$(".top .top-r");if(!r||$("#topYenile"))return;
  const b=document.createElement("button");b.className="icon-btn web-yenile";b.id="topYenile";b.type="button";
  b.setAttribute("aria-label","Sayfayı yenile");b.title="Yenile";b.innerHTML=WY_IC;b.onclick=()=>wyYenile(false);
  const ayar=$("#topAyar");r.insertBefore(b,ayar||r.firstChild);
}
wyKur();
