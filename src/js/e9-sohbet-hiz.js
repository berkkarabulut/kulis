/* ============ SOHBET HIZI (20 Aralık 2026) ============
   Şikâyet: "sohbete tıklayınca mesajlar çok geç geliyor, yazarken harfler çok yavaş akıyor". Kural: SOHBET-KURALLARI.md (WhatsApp/Telegram).
   1) Sohbet son 50 mesajla açılır (kulis-db.js listenMsgs). Yukarı kaydırıp başa yaklaşınca 50 eski mesaj daha gelir,
      okuduğun yer kaymaz (eklenen mesajlar kadar aşağı itilir, ekran oynamaz).
   2) Yazarken gelen mesaj, "görüldü" ya da gönderim durumu yüzünden ekran hemen yeniden hesaplanmaz: son tuştan 0,3 sn sonra
      (en geç 1,2 sn) bir kez yapılır. Harfler hiçbir zaman gelen değişiklik yüzünden takılmaz. */
let SOHBET_SON_TUS=0;
document.addEventListener("input",e=>{if(e.target&&(e.target.id==="mIn"||e.target.id==="oyMsgIn"))SOHBET_SON_TUS=performance.now()},true);
{let planT=null,planIlk=0,planC=null;
  window.sohbetCizPlan=function(c){
    if(state.chats[openIdx]!==c)return;
    const simdi=performance.now(),bos=simdi-SOHBET_SON_TUS;
    if(bos>300&&!planT){drawChat();return}
    planC=c;if(!planIlk)planIlk=simdi;clearTimeout(planT);
    const bekle=Math.max(0,Math.min(300-bos,1200-(simdi-planIlk)));
    planT=setTimeout(()=>{planT=null;planIlk=0;const k=planC;planC=null;if(k&&state.chats[openIdx]===k)drawChat()},bekle);
  };
}
// yukarı kaydırınca eski mesajlar (22 Aralık 2026'da yeniden yazıldı, test: tests/site/sohbet-eski.mjs)
// Eskiden "şimdi olmaz" denen an unutuluyordu: yükleme biter bitmez başa varan kişi, bir daha kaydırana kadar bekliyordu.
// Şimdi başa yakın duran kişi için uygun an gelince kendiliğinden yüklenir. Yükleme sürüyor mu bilgisi tek yerde: KDB.mesajYukleniyor().
// Okunan yeri burada kimse elle ayarlamaz: e4-sohbet-sabit.js ekrandaki mesajı yerinde tutar. Eskiden burada da ayarlanıyordu ve
// yüklenirken kaydırmaya devam eden kişi, yüklemenin başladığı yere geri atılıyordu.
{let bakT=0,sonBitis=0,deneme=0;
  const acik=()=>openIdx>=0?state.chats[openIdx]:null;
  const sonraBak=t=>{clearTimeout(bakT);bakT=setTimeout(eskiBak,t)};
  function eskiBak(){
    clearTimeout(bakT);
    const m=$("#msgs"),c=acik();
    if(!m||!c||!c._kaydirdi||!REMOTE||!window.KDB||!KDB.mesajDahaYukle)return;
    // kısa sohbette ya da kaydırılacak yer yokken tetiklenmez
    if(m.scrollTop>1200||m.scrollHeight<=m.clientHeight+20)return;
    // hepsi geldiyse biter; sunucu daha cevap vermediyse cevap gelince drawChat yeniden bakar
    if(c.hepsi!==false||c.eksik)return;
    const ara=200-(Date.now()-sonBitis);if(ara>0){sonraBak(ara+20);return}
    if(!KDB.mesajYukleniyor()){KDB.mesajDahaYukle();deneme++}
    sonraBak(Math.min(30000,2000*Math.pow(2,Math.max(0,deneme-1))));// hata verdiyse yeniden denenir (2, 4, 8… en çok 30 sn arayla)
  }
  document.addEventListener("scroll",e=>{const m=e.target;if(!m||m.id!=="msgs")return;const c=acik();if(!c)return;c._kaydirdi=1;
    if(m.scrollTop<=1200&&!(window.KDB&&KDB.mesajYukleniyor&&KDB.mesajYukleniyor()))eskiBak()},true);
  const dc=drawChat;drawChat=function(){
    const r=dc.apply(this,arguments);
    try{const c=acik();if(c){if(c.limN!==c._limC){c._limC=c.limN;sonBitis=Date.now();deneme=0}if(!(window.KDB&&KDB.mesajYukleniyor&&KDB.mesajYukleniyor()))eskiBak()}}catch(e){}
    return r};
  const cc=closeChat;closeChat=function(){clearTimeout(bakT);deneme=0;try{state.chats.forEach(x=>{x._kaydirdi=0;x._limC=0})}catch(e){}return cc.apply(this,arguments)};
}

/* (21 Aralık 2026) Sohbet açılınca telefondaki kopya eksikse (sohbet listesinde daha yeni mesaj var, sunucu daha cevap vermedi)
   eski bir mesaj en altta "son mesaj" gibi durmasın: en alta "Yeni mesajlar yükleniyor…" satırı konur, sunucu gelince kalkar. */
{const dcE=drawChat;drawChat=function(){const r=dcE.apply(this,arguments);
  try{const c=openIdx>=0?state.chats[openIdx]:null,m=$("#msgs");if(!m)return r;let s=m.querySelector(".msj-yuk");
    if(c&&c.eksik){const yazi=navigator.onLine===false?"Bağlantı bekleniyor…":"Yeni mesajlar yükleniyor…";
      if(!s){s=document.createElement("div");s.className="sys msj-yuk";s.setAttribute("role","status");s.innerHTML='<span class="msj-yuk-d" aria-hidden="true"></span><span></span>';
        const y=m.querySelector(".typing");y?y.before(s):m.appendChild(s)}
      s.lastElementChild.textContent=yazi;
      if(!c._eksikAlta){c._eksikAlta=1;m.scrollTop=m.scrollHeight}}
    else{if(s)s.remove();if(c)c._eksikAlta=0}}catch(e){}
  return r}}
