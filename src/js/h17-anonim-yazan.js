/* ============ ANONİM İTİRAFIN YAZANI (sadece yönetici) ============
   28 Aralık 2026, Berk: yönetici anonim itirafın "?" simgesine dokununca yazanın profili açılır. 29 Aralık: anonim yorumun maske simgesinde de aynı (denetim için). Üyede ve moderatörde hiçbir şey değişmez:
   dinleyici R.admin değilse hemen çıkar, sunucu (functions/anonim-yazan.js) da yönetici olmayana cevap vermez. Kartın çizimi değişmedi.
   Bu yoldan bakış "Profiline bakanlar"a düşmez: düşseydi yazan, anonim itirafından bulunduğunu anlardı. Test: tests/site/anonim-yazan.mjs */
{let mesgul=false;
document.addEventListener("click",async e=>{
  if(!REMOTE||R.admin!==true)return;
  if(!e.target.closest)return;
  const s=e.target.closest(".anon-who .anon-av"),y=s?null:e.target.closest("#cmListe .cm-anon .anon-cm-av");
  const d=s&&s.closest(".it-top").querySelector("[data-more]"),pid=d?d.dataset.more:y&&CM_DUR?CM_DUR.id:null,cid=y?y.closest(".cm").dataset.cid:undefined;if(!pid)return;
  e.preventDefault();e.stopPropagation();
  const p=postBul(pid),c=y&&p&&p.cm.find(x=>String(x.id)===cid);if(mesgul)return;
  if(y?c&&c.benim:p&&p.u==="me"){showProfile("me");return}
  mesgul=true;
  try{
    const k=await KDB.anonYazan(pid,cid);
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
  const c=document.createElement("style");c.textContent=".anon-who .anon-av,#cmListe .cm-anon .anon-cm-av{cursor:pointer}";document.head.appendChild(c)},1000)}}
