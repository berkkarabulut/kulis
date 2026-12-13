/* ============ İtiraf ve yorum saatleri her çizimde tazelenir (13 Aralık 2026) ============
   "18 dk", "Şimdi" gibi yazılar itiraf sunucudan ilk geldiğinde bir kez hesaplanıyordu; aşağı çekip yenileyince
   ya da sayfada beklerken hep aynı kalıyordu. Artık her çizimden ve itiraf açılmadan önce gerçek zamandan yeniden hesaplanır. */
function zamanTazele(){try{
  const posts=[...(R.mapped||[]),...((state&&state.myPosts)||[])];
  posts.forEach(p=>{if(p&&p.ts)p.ago=agoOf(p.ts);(p&&Array.isArray(p.cm)?p.cm:[]).forEach(c=>{if(c&&c.ts)c.ago=agoOf(c.ts)})});
  Object.values(R.cm||{}).forEach(l=>(Array.isArray(l)?l:[]).forEach(c=>{if(c&&c.ts)c.ago=agoOf(c.ts)}));
}catch(e){}}
{const rZ=render;render=function(){zamanTazele();return rZ.apply(this,arguments)}}
{const spZ=showPost;showPost=function(){zamanTazele();return spZ.apply(this,arguments)}}
// sayfa uzun süre açık kaldıysa geri dönünce (sekmeye/uygulamaya dönüş) yazılar tazelensin; yazı yazılırken ya da pencere açıkken dokunulmaz
let ZT_SON=Date.now();
document.addEventListener("visibilitychange",()=>{if(document.visibilityState!=="visible")return;if(Date.now()-ZT_SON<60e3)return;ZT_SON=Date.now();
  try{const a=document.activeElement;if(a&&/^(TEXTAREA|INPUT)$/.test(a.tagName))return;if($("#scrim").classList.contains("open")||$("#chat").classList.contains("open"))return;render()}catch(e){}});
