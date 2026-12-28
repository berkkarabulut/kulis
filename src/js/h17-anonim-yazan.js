/* ============ ANONİM İTİRAFIN YAZANI (sadece yönetici) ============
   28 Aralık 2026, Berk: yönetici anonim itirafın "?" simgesine dokununca yazanın profili açılır. Üyede ve moderatörde hiçbir şey değişmez:
   dinleyici R.admin değilse hemen çıkar, sunucu (functions/anonim-yazan.js) da yönetici olmayana cevap vermez. Kartın çizimi değişmedi.
   Bu yoldan bakış "Profiline bakanlar"a düşmez: düşseydi yazan, anonim itirafından bulunduğunu anlardı. Test: tests/site/anonim-yazan.mjs */
{let mesgul=false;
document.addEventListener("click",async e=>{
  if(!REMOTE||R.admin!==true)return;
  const s=e.target.closest&&e.target.closest(".anon-who .anon-av"),d=s&&s.closest(".it-top").querySelector("[data-more]");if(!d)return;
  e.preventDefault();e.stopPropagation();
  const p=postBul(d.dataset.more);if(mesgul)return;
  if(p&&p.u==="me"){showProfile("me");return}
  mesgul=true;
  try{
    const k=await KDB.anonYazan(d.dataset.more);
    if(k===R.uid){showProfile("me");return}
    if(k&&!U[k]){const v=await KDB.userPub(k);if(v)putUser(k,v)}
    if(!k||!U[k]){toast("Yazanın profili bulunamadı");return}
    ZIY_SON[k]=new Date().toDateString();
    showProfile(k);
  }catch(x){console.warn("anonYazan",x&&(x.code||x.message));toast("Profil açılamadı, tekrar dene")}
  finally{mesgul=false}
},true);
// iPhone, tıklanır görünmeyen öğede dokunmayı saymıyor: imleç sadece yöneticide değişir
{let n=0;const t=setInterval(()=>{if(++n>120)return clearInterval(t);if(!(REMOTE&&R.admin===true))return;clearInterval(t);
  const c=document.createElement("style");c.textContent=".anon-who .anon-av{cursor:pointer}";document.head.appendChild(c)},1000)}}
