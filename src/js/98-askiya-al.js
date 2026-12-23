/* ============ HESABIMI ASKIYA AL (13 Aralık 2026) ============
   Kişi hesabını silmeden bir süreliğine kapatır. Askıdayken:
   - profili, adıyla ve anonim yazdığı itirafları ve yorumları kimseye görünmez, Keşfet'te ve Eşleş'te çıkmaz,
   - kimse ona yeni mesaj ya da istek atamaz (sunucu kuralı da engeller),
   - telefon bildirimleri gitmez.
   Hiçbir şey silinmez. Tekrar giriş yapınca "Hesabımı aç" der, her şey olduğu gibi geri gelir.
   Sunucu: hesapAskiya / hesapAc fonksiyonları, askida/{uid} listesi. */
R.askida=R.askida||new Set();
// ENGEL (23 Aralık 2026): engellenen üye, engelleyenin itiraflarını görüp beğenebiliyordu. Artık engel iki yönlü gizler: beni engelleyenin
// (R.engelleyen, sunucu yazar) ve benim engellediğimin itirafı, yorumu ve kartı hiçbir listeye girmez. Beğeni ve yorumu sunucu kuralı da reddeder.
// Ekip bundan muaf: biri moderatörü engelleyince itirafları denetimden kaçmasın. Anonim itirafta yazar bilinmez; gizlemek yazarı ele verirdi.
const engelEkip=()=>!!(R.admin||R.isMod);
const beniEngelledi=u=>!!(u&&!engelEkip()&&R.engelleyen&&R.engelleyen.has(u));
const engelMi=u=>!!(u&&!engelEkip()&&(beniEngelledi(u)||(R.blocks||[]).includes(u)));
function askidaMi(x){if(!x)return false;if(x.askida===true)return true;const u=x.uid;return !!(u&&u!==R.uid&&((R.askida&&R.askida.has(u))||engelMi(u)))}
// akışı ham listeden yeniden süz (askıdan ya da engelden çıkan geri gelir, giren kaybolur)
function akisSuz(){
  if(R.postsHam){const list=R.postsHam.filter(p=>!askidaMi(p));R.posts=list;const mapped=list.map(mapPost);R.mapped=mapped;state.myPosts=benimBirlestir(mapped);try{refreshStats()}catch(e){}}
  try{rerender()}catch(e){}
}
function engelDinle(){
  if(!KDB.listenEngelleyen||R.engelDinliyor)return;R.engelDinliyor=true;
  KDB.listenEngelleyen(ids=>{const yeni=new Set(ids||[]),eski=R.engelleyen||new Set();R.engelleyen=yeni;
    if(yeni.size!==eski.size||[...yeni].some(x=>!eski.has(x)))akisSuz()});
}
function askidaDinle(){
  if(!KDB.listenAskida||R.askidaDinliyor)return;R.askidaDinliyor=true;
  KDB.listenAskida(ids=>{
    const yeni=new Set(ids||[]),eski=R.askida||new Set();
    const ayni=yeni.size===eski.size&&[...yeni].every(x=>eski.has(x));R.askida=yeni;if(ayni)return;
    akisSuz();
    if(typeof openIdx!=="undefined"&&openIdx>=0)try{drawChat()}catch(e){}
  });
}
{const rsAski=remoteStartListeners;remoteStartListeners=function(){rsAski.apply(this,arguments);try{askidaDinle()}catch(e){}try{engelDinle()}catch(e){}}}

// Sohbette karşı taraf askıdaysa yazma kutusu yerine kısa bilgi
{const dcAski=drawChat;drawChat=function(){dcAski.apply(this,arguments);try{
  const c=state.chats[openIdx];if(!c||!R.askida||!R.askida.has(c.u))return;
  const k=$("#chatIn .composer");if(k)k.innerHTML=`<div class="aski-not" role="status">${ASKI_IC}<span>Bu hesap şu an askıda. Sahibi geri dönene kadar mesaj gönderilemez.</span></div>`;
}catch(e){}}}

const ASKI_IC='<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M10 9v6M14 9v6"/></svg>';

function askiyaAlOnay(){
  if(!REMOTE||!KDB.hesapAskiya)return;
  const g=document.createElement("div");g.className="cf-scrim";g.setAttribute("role","dialog");g.setAttribute("aria-modal","true");
  g.innerHTML=`<div class="cf"><h2>Hesabın askıya alınsın mı?</h2>
    <p class="muted" style="font-size:14px;margin:6px 0 10px">Ara vermek istediğinde hesabını silmek zorunda değilsin. Askıdayken:</p>
    <ul class="aski-liste">
      <li>Profilin, itirafların ve yorumların kimseye görünmez.</li>
      <li>Kimse sana yeni mesaj ya da istek atamaz.</li>
      <li>Hiçbir şey silinmez. Sohbetlerin, eşleşmelerin ve Premium'un yerinde kalır.</li>
      <li>İstediğin zaman tekrar giriş yapıp tek dokunuşla geri dönersin.</li>
    </ul>
    ${state.premUntil?`<p class="warn" style="margin:0 0 12px">Premium aboneliğin askıdayken de yenilenir. Ödemeyi durdurmak istersen Google Play > Ödemeler ve abonelikler'den iptal et.</p>`:""}
    <div style="display:grid;gap:8px"><button class="btn wide" id="askiY">Hesabımı askıya al</button><button class="btn line wide" id="askiN">Vazgeç</button></div></div>`;
  document.body.appendChild(g);
  const y=g.querySelector("#askiY");
  g.onclick=e=>{if(e.target===g)g.remove()};g.querySelector("#askiN").onclick=()=>g.remove();
  y.onclick=async()=>{y.disabled=true;y.textContent="Askıya alınıyor…";
    try{await KDB.hesapAskiya();try{track("hesap_askiya")}catch(e){}
      g.querySelector(".cf").innerHTML=`<h2>Hesabın askıda</h2><p class="muted" style="font-size:14px;margin:6px 0 16px">Kendine iyi bak. Döndüğünde aynı hesapla giriş yapman yeterli, her şey kaldığı yerde olacak.</p><button class="btn wide" id="askiTm">Tamam</button>`;
      const bit=async()=>{try{await KDB.signOut()}catch(e){}location.reload()};
      g.querySelector("#askiTm").onclick=bit;g.onclick=null;setTimeout(bit,8000)}
    catch(e){y.disabled=false;y.textContent="Hesabımı askıya al";toast("Askıya alınamadı. "+hataNeden(e))}};
}

// Askıdaki hesapla giriş yapınca: geri dön ya da çık
function askiAcEkrani(){
  $("#askiAc")&&$("#askiAc").remove();
  const g=document.createElement("div");g.className="cf-scrim";g.id="askiAc";g.setAttribute("role","alertdialog");g.setAttribute("aria-modal","true");
  g.innerHTML=`<div class="cf"><div class="aski-rozet">${ASKI_IC}</div><h2>Hesabın askıda</h2>
    <p class="muted" style="font-size:14px;margin:6px 0 16px">Hoş geldin. Hesabını açınca profilin, itirafların ve sohbetlerin herkese yeniden görünür, sana tekrar yazılabilir.</p>
    <div style="display:grid;gap:8px"><button class="btn wide" id="askiAcY">Hesabımı aç</button><button class="btn line wide" id="askiAcN">Şimdi değil, çıkış yap</button></div></div>`;
  document.body.appendChild(g);
  const y=g.querySelector("#askiAcY");
  g.querySelector("#askiAcN").onclick=async()=>{try{await KDB.signOut()}catch(e){}location.reload()};
  y.onclick=async()=>{y.disabled=true;y.textContent="Açılıyor…";
    try{await KDB.hesapAc();try{track("hesap_acildi")}catch(e){}location.reload()}
    catch(e){y.disabled=false;y.textContent="Hesabımı aç";toast("Açılamadı. "+hataNeden(e))}};
}
