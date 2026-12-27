/* ============ GENEL İPUCU (9 Aralık 2026) ============
   Üyelere sitenin özelliklerini tek tek öğreten küçük baloncuk. Sıkmasın diye:
   - günde en fazla 1 ipucu, sayfa açıldıktan en az 25 saniye sonra,
   - kayıt ekranı, açık pencere, açık sohbet ya da yazı yazılırken asla,
   - her ipucu bir kez; kişi o özelliği zaten kullandıysa hiç çıkmaz,
   - misafirlere çıkmaz. Baloncuk 9 saniyede kendiliğinden kaybolur. */
const GIP_ACILIS=Date.now();
const gipGun=()=>Math.floor((Date.now()+3*36e5)/864e5);
const gipGordu=()=>LS("kulis_gip_gordu",[]);
function gipParla(el){if(!el)return;el.classList.remove("ip-parla");void el.offsetWidth;el.classList.add("ip-parla");setTimeout(()=>el.classList.remove("ip-parla"),2600)}
const GIP=[
  {k:"burc",t:"♈ Burcun her gün yeni",d:"Akışın üstündeki burç simgesine dokun, günlük, haftalık ve aylık yorumun orada.",
    uygun:()=>!!(state.me&&Z[state.me.s]&&$("#auBurc")),git:()=>{state.tab="akis";render();gipParla($("#auBurc"));setTimeout(()=>showDaily(),500)}},
  {k:"esles",t:"💘 Keşfet'te kaydır, eşleş",d:"Sana dokunan itirafı sağa kaydır. O da seni beğenirse sohbet kendiliğinden açılır.",
    uygun:()=>typeof sw==="undefined"||!sw.hist.length,git:()=>{state.tab="kesfet";render();scrollTo(0,0)}},
  {k:"soru",t:"❓ Günün sorusunu cevapladın mı?",d:"Her gün herkese aynı soru gelir. Cevabın akışta görünür, insanlar altına yazar.",
    uygun:()=>{try{const q=todayQ().t;return !(state.myPosts||[]).some(p=>p.cat==="soru"&&p.q===q)}catch(e){return false}},git:()=>{showConfess({q:todayQ().t})}},
  {k:"anonim",t:"🕶️ Tamamen anonim de yazabilirsin",d:"İtiraf ederken \"Anonim paylaş\"ı aç: takma adın bile görünmez, kimse sana yazamaz.",
    uygun:()=>REMOTE,git:()=>{showConfess();setTimeout(()=>{const a=$("#cfAnon");if(a)gipParla(a.closest("label")||a)},350)}},
  {k:"perde",t:"🎭 Perdeyi aç",d:"Sohbette herkes hazır avatar görür. Perdeyi açarsanız ikiniz de birbirinizin gerçek fotoğrafını görürsünüz.",
    uygun:()=>REMOTE&&(state.chats||[]).length>0,git:()=>{state.tab="mesajlar";render();scrollTo(0,0)}},
  {k:"bildirim",t:"🔔 Kimse yazınca haberin olsun",d:"Bildirimleri açarsan mesaj, eşleşme ve tepkiler site kapalıyken de telefonuna gelir.",
    uygun:()=>typeof pushState==="function"&&pushState()==="kapali",git:()=>{if(typeof turnPushOn==="function")turnPushOn()}},
  {k:"anaekran",t:"📱 Kulis'i ana ekranına ekle",d:"Uygulama gibi tek dokunuşla açılır, tam ekran çalışır.",
    uygun:()=>typeof isStandalone==="function"&&!isStandalone()&&typeof isMobile==="function"&&isMobile()&&!(typeof inAppBrowser==="function"&&inAppBrowser()),git:()=>{if(typeof installApp==="function")installApp()}},
  {k:"davet",t:"🎁 Arkadaşını getir, Premium kazan",d:"Davet linkinle gelen arkadaşın 2 farklı gün girince sana 1 hafta Premium.",
    uygun:()=>REMOTE&&typeof showInviteRemote==="function",git:()=>showInviteRemote()},
  {k:"bende",t:"🤝 \"Ben de\" de",d:"Bir itiraf sana tanıdık geldiyse altındaki el simgesine dokun. Yazan yalnız olmadığını görsün.",
    uygun:()=>!Object.values(state.react||{}).some(Boolean),git:()=>{state.tab="akis";render();const b=document.querySelector("#view article.it [data-react]");if(b){b.scrollIntoView({behavior:"smooth",block:"center"});gipParla(b)}}}];
// kişi bir özelliği kullanınca o ipucu bir daha çıkmasın
function gipKullandi(k){const g=gipGordu();if(!g.includes(k)){g.push(k);LSset("kulis_gip_gordu",g)}}
document.addEventListener("click",e=>{if(e.target.closest("#topBurc"))gipKullandi("burc");if(e.target.closest("#cfAnon"))gipKullandi("anonim");if(e.target.closest("#qcGo"))gipKullandi("soru")},true);
function gipMesgul(){
  if(!state.me||(typeof MSF!=="undefined"&&MSF.on))return true;
  if(document.visibilityState!=="visible")return true;
  const onb=$("#onb");if(onb&&!onb.hidden)return true;
  if($("#scrim")&&$("#scrim").classList.contains("open"))return true;
  if(document.querySelector(".cf-scrim,.wv-yardim,#msfDuvar,.uyg-ac,#gipB"))return true;
  const ch=$("#chatIn");if(ch&&ch.offsetParent!==null)return true;
  const a=document.activeElement;if(a&&/INPUT|TEXTAREA/.test(a.tagName))return true;
  return false;
}
function gipGoster(){
  if(Date.now()-GIP_ACILIS<25e3||LS("kulis_gip_gun",0)===gipGun()||gipMesgul())return;
  const g=gipGordu();
  const ip=GIP.find(x=>{if(g.includes(x.k))return false;try{return x.uygun()}catch(e){return false}});
  if(!ip)return;
  LSset("kulis_gip_gun",gipGun());gipKullandi(ip.k);track("ipucu",{k:ip.k});
  const b=document.createElement("div");b.id="gipB";b.className="gip";b.setAttribute("role","status");
  b.innerHTML=`<div class="gip-m"><small>Biliyor muydun?</small><b>${esc(ip.t)}</b><p>${esc(ip.d)}</p></div><div class="gip-d"><button class="btn sm gip-git" type="button">Göster</button><button class="gip-x" type="button" aria-label="İpucunu kapat">${IC.close}</button></div>`;
  document.body.appendChild(b);requestAnimationFrame(()=>b.classList.add("acik"));
  let zam=setTimeout(kapat,9000);
  function kapat(){clearTimeout(zam);b.classList.remove("acik");setTimeout(()=>b.remove(),260)}
  b.addEventListener("pointerenter",()=>clearTimeout(zam));b.addEventListener("pointerleave",()=>{clearTimeout(zam);zam=setTimeout(kapat,4000)});
  b.querySelector(".gip-x").onclick=()=>{track("ipucu_kapat",{k:ip.k});kapat()};
  b.querySelector(".gip-git").onclick=()=>{track("ipucu_git",{k:ip.k});kapat();try{ip.git()}catch(e){}};
}
setInterval(()=>{try{gipGoster()}catch(e){}},5000);

/* ============ ŞEHİR SAYACI (8 Aralık 2026) ============
   Her cihaz günde bir kez sunucuya "buradayım" der; sunucu IP'den ili bulup sadece il toplamını artırır (IP saklanmaz).
   Çerez gerektirmez, misafir ve üye herkes sayılır. Beta'da ve otomatik testte (SAYAC_GERCEK) çalışmaz.
   tr: cihazın saati Türkiye mi (1/0). Sunucu yabancı adresi bununla sınar (functions/konum.js), saklamaz. */
(function(){
  try{
    if(!REMOTE||/^\/beta/.test(location.pathname)||(typeof SAYAC_GERCEK!=="undefined"&&!SAYAC_GERCEK))return;
    const gun=Math.floor((Date.now()+3*36e5)/864e5);
    if(localStorage.getItem("kulis_sehir_gun")===String(gun))return;
    const saatTr=()=>{try{const z=Intl.DateTimeFormat().resolvedOptions().timeZone;return z?(/^(Europe|Asia)\/Istanbul$|^Turkey$/.test(z)?1:0):undefined}catch(e){return undefined}};
    setTimeout(()=>{try{
      const cid=typeof cihazId==="function"?cihazId():"";if(!cid)return;
      fetch("https://europe-west1-kulis-1647d.cloudfunctions.net/sehirSay",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({data:{cid,tr:saatTr()}}),keepalive:true})
        .then(r=>{if(r.ok)localStorage.setItem("kulis_sehir_gun",String(gun))}).catch(()=>{});
    }catch(e){}},5000);
  }catch(e){}
})();
