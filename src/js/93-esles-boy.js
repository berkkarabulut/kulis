/* ============ EŞLEŞ KART BOYU EKRANA GÖRE (12 Aralık 2026) ============
   Kart (.deck) eskiden sabit 430px (FM bandı varken 370px) idi; küçük Android ekranlarda (360×740, 375×667…)
   kalp / geç / geri al düğmeleri alt menünün altında kalıyordu. Artık kart, düğmeler alt menünün en az 12px
   üstünde kalacak kadar kısalıyor (en az 240px — çok kısa ekranda 220px —, en fazla 430px). Ekran dönünce / klavye / pencere boyu değişince yeniden ölçülür. */
function deckBoyla(){try{
  if(state.tab!=="kesfet")return;
  const d=document.getElementById("deck");if(!d)return;
  const acts=document.querySelector(".sw-acts"),nav=document.querySelector(".nav .nav-in")||document.querySelector(".nav");
  const ust=d.getBoundingClientRect().top+window.scrollY;
  const navUst=nav&&nav.offsetParent!==null&&getComputedStyle(nav).display!=="none"?nav.getBoundingClientRect().top:window.innerHeight;
  const altPay=acts?Math.max(0,acts.getBoundingClientRect().bottom-d.getBoundingClientRect().bottom):84;
  const sigan=Math.floor(navUst-(navUst<window.innerHeight?24:12)-ust-altPay); // ortadaki İtiraf et düğmesi menünün üstüne taştığı için 24px pay
  const h=Math.max(window.innerHeight<600?190:240,Math.min(430,sigan));
  if(d.style.height!==h+"px")d.style.height=h+"px";
}catch(e){}}
{const vKesfetBoy=vKesfet;vKesfet=function(){vKesfetBoy();requestAnimationFrame(deckBoyla);setTimeout(deckBoyla,250);setTimeout(deckBoyla,1200)}}
addEventListener("resize",()=>requestAnimationFrame(deckBoyla));
if(window.visualViewport)visualViewport.addEventListener("resize",()=>requestAnimationFrame(deckBoyla));
setTimeout(deckBoyla,0);setTimeout(deckBoyla,1500);
