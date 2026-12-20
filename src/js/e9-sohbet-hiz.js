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
// yukarı kaydırınca eski mesajlar
{let yukleniyor=false,yukZaman=0,sonBitis=0;
  document.addEventListener("scroll",e=>{
    const m=e.target;if(!m||m.id!=="msgs"||!REMOTE||!window.KDB||!KDB.mesajDahaYukle)return;
    if(m.scrollTop>1200||yukleniyor||Date.now()-sonBitis<500)return;
    // kısa sohbette (hepsi geldi) ya da kaydırılacak yer yokken tetiklenmez. Yön şartı kaldırıldı (21 Aralık):
    // bazı ekranlarda ikinci yüklemeyi kaçırıyordu; başa yakınken aşağı kaydırmak da önden yükleme sayılır.
    const c=openIdx>=0?state.chats[openIdx]:null;if(!c||c.hepsi!==false||c.eksik)return;
    if(m.scrollHeight<=m.clientHeight+20)return;
    c._kaydirdi=1;
    yukleniyor=true;yukZaman=Date.now();c._yukAlt=m.scrollHeight-m.scrollTop;c._yukSay=c.msgs.filter(x=>x.id).length;
    if(!KDB.mesajDahaYukle()){yukleniyor=false;c._yukAlt=null}
  },true);
  const dc=drawChat;drawChat=function(){
    const c=openIdx>=0?state.chats[openIdx]:null;
    const r=dc.apply(this,arguments);
    try{if(c&&c._yukAlt!=null){const yeni=c.msgs.filter(x=>x.id).length;
      if(yeni>c._yukSay||c.hepsi===true||Date.now()-yukZaman>8000){
        const m=$("#msgs");if(m&&yeni>c._yukSay){const alt=c._yukAlt;m.scrollTop=m.scrollHeight-alt;requestAnimationFrame(()=>{if(m.isConnected)m.scrollTop=m.scrollHeight-alt})}
        c._yukAlt=null;yukleniyor=false;sonBitis=Date.now()}}}catch(e){yukleniyor=false}
    try{const m=$("#msgs");if(m&&c&&c._kaydirdi&&!yukleniyor&&c.hepsi===false&&!c.eksik&&m.scrollTop<300&&m.scrollHeight>m.clientHeight+20)setTimeout(()=>{if(m.isConnected&&m.scrollTop<300)m.dispatchEvent(new Event("scroll"))},550)}catch(e){}
    return r};
  const cc=closeChat;closeChat=function(){yukleniyor=false;try{state.chats.forEach(x=>{x._yukAlt=null})}catch(e){}return cc.apply(this,arguments)};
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
