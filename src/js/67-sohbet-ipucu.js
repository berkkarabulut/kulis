/* ============ SOHBETTE GÜNLÜK İPUCU ============
   Günde en fazla bir kez, açık bir sohbette bir özelliğin ipucu KENDİ TUŞUNDAN iner: oklu küçük bir baloncuk
   ve tuşun etrafında hafif bir parlama. Perde en az bilinen özellik olduğu için öncelikli: ilk ipucu her zaman perde,
   sonra günaşırı perde, arada diğerleri (sesli arama, mesaja tepki, GIF). O sohbette tuşu olmayan ipucu atlanır.
   Baloncuk kapatılınca, tuşa basılınca ya da 12 saniye sonra kaybolur. Yazı yazarken çıkmaz. */
const IPUCU_LISTE={
  perde:{t:"🎭 Perdeyi aç ne demek?",d:"Burada herkes hazır avatar görür, gerçek fotoğrafın perde arkasında saklı. Bu tuşa dokun; o da kabul ederse ikiniz de birbirinizin gerçek fotoğrafını görürsünüz.",
    tus:c=>c.msgs.length>=4&&REMOTE&&perdeState(c.u)==="yok"?$("#pdB"):null},
  sesli:{t:"📞 Yazmaktan yoruldun mu?",d:"Buradan sesli ara, numaranı paylaşmadan konuşun.",
    tus:c=>c.msgs.length>=4?$('#chatIn .chat-h [data-media="call"]'):null},
  tepki:{t:"💬 Mesaja uzun bas",d:"Emojiyle tepki bırak ya da alıntılayıp cevapla. Bilgisayarda sağ tıkla.",
    tus:()=>{const l=[...document.querySelectorAll("#msgs .m.them:not(.locked)")];return l.length?l[l.length-1]:null}},
  gif:{t:"✨ Söze gerek yok, GIF at",d:"Buraya dokun, aradığını yaz.",tus:()=>$("#gifB")}};
const IPUCU_SIRA=["perde","sesli","perde","tepki","perde","gif"];
const ipucuGun=()=>Math.floor((Date.now()-new Date().getTimezoneOffset()*6e4)/864e5);
function ipucuSec(c){
  const ilk=!LS("kulis_ipucu_perde",0),n=IPUCU_SIRA.length,bas=ipucuGun()%n;
  const sira=ilk?["perde",...IPUCU_SIRA]:IPUCU_SIRA.map((_,i)=>IPUCU_SIRA[(bas+i)%n]);
  for(const k of sira){const x=IPUCU_LISTE[k];try{const t=x.tus(c);if(t&&t.offsetWidth)return {k,x,t}}catch(e){}}
  return null;
}
let IPUCU_T=null,IPUCU_TUS=null;const IPUCU_BAK=new WeakSet();
function ipucuKapat(){clearTimeout(IPUCU_T);if(IPUCU_TUS){IPUCU_TUS.classList.remove("ip-parla");IPUCU_TUS=null}
  const el=$("#ipKart");if(!el)return;el.id="";el.classList.remove("show");setTimeout(()=>el.remove(),200)}
function ipucuYerlestir(){
  const k=$("#ipKart"),t=IPUCU_TUS,kutu=$("#chatIn");if(!k||!t||!kutu)return;
  if(!t.isConnected){ipucuKapat();return}
  const kr=kutu.getBoundingClientRect(),tr=t.getBoundingClientRect(),w=Math.min(290,kr.width-24);
  k.style.width=w+"px";
  const merkez=tr.left+tr.width/2-kr.left,sol=Math.max(12,Math.min(kr.width-w-12,merkez-w/2));
  k.style.left=sol+"px";k.style.setProperty("--ok",Math.max(18,Math.min(w-18,merkez-sol))+"px");
  // tuş ekranın üst yarısındaysa baloncuk altına iner, alt yarısındaysa üstüne çıkar
  const alta=tr.top+tr.height/2<kr.top+kr.height/2;
  k.classList.toggle("ust",!alta);
  if(alta){k.style.top=(tr.bottom-kr.top+10)+"px";k.style.bottom=""}
  else{k.style.top="";k.style.bottom=(kr.bottom-tr.top+10)+"px"}
}
function ipucuGoster(c,zorla,sec){
  if(!zorla&&LS("kulis_ipucu_gun","")===yerelGun())return;
  if(openIdx<0||state.chats[openIdx]!==c||c.status!=="open"||$("#ipKart"))return;
  if(!zorla&&($("#scrim").classList.contains("open")||($("#mIn")&&$("#mIn").value.trim())))return;
  const s=sec||ipucuSec(c);if(!s)return;const {k:ad,x,t}=s;
  LSset("kulis_ipucu_gun",yerelGun());if(ad==="perde")LSset("kulis_ipucu_perde",1);
  const k=document.createElement("div");
  k.id="ipKart";k.className="ip-kart";k.setAttribute("role","status");k.dataset.k=ad;
  k.innerHTML=`<span class="ip-m"><b>${x.t}</b><small>${x.d}</small></span><button class="ip-x" id="ipX" aria-label="İpucunu kapat">${IC.close}</button>`;
  $("#chatIn").appendChild(k);IPUCU_TUS=t;t.classList.add("ip-parla");
  ipucuYerlestir();requestAnimationFrame(()=>k.classList.add("show"));
  $("#ipX").onclick=e=>{e.stopPropagation();ipucuKapat()};
  k.onclick=()=>ipucuKapat();
  // tuşa basılınca (ya da mesaja uzun basılınca) ipucu işini yapmış olur
  t.addEventListener("pointerdown",ipucuKapat,{once:true});
  IPUCU_T=setTimeout(ipucuKapat,12000);
}
addEventListener("resize",ipucuYerlestir);
document.addEventListener("scroll",e=>{if(e.target&&e.target.id==="msgs")ipucuYerlestir()},true);
{
  const dcIp=drawChat;
  drawChat=function(){
    dcIp();
    // başlık/mesaj yeniden çizildiyse tuş yenilenmiş olabilir: aynı tuşu yeniden bul, parlamayı taşı
    const kk=$("#ipKart");
    if(kk){if(IPUCU_TUS&&!IPUCU_TUS.isConnected){const c0=state.chats[openIdx],y=c0&&IPUCU_LISTE[kk.dataset.k].tus(c0);
        if(y){IPUCU_TUS=y;y.classList.add("ip-parla");y.addEventListener("pointerdown",ipucuKapat,{once:true})}else IPUCU_TUS=null}
      if(IPUCU_TUS)ipucuYerlestir();else ipucuKapat()}
    const c=state.chats[openIdx];if(!c||IPUCU_BAK.has(c))return;
    // sohbet açıldıktan biraz sonra (kişi ekrana yerleşsin, tuşlar yüklensin) bir kez bakılır
    IPUCU_BAK.add(c);setTimeout(()=>{IPUCU_BAK.delete(c);ipucuGoster(c)},2500);
  };
  const ccIp=closeChat;closeChat=function(){ipucuKapat();return ccIp()};
}
