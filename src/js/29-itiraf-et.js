/* ============ İTİRAF ET ============ */
// İtiraf sınırı: günlük sınır şimdilik kapalı, iki itiraf arası 15 dk. POST_LIMIT_ON=true yapınca normal üye günde 1, Premium sınırsız.
const POST_LIMIT_ON=false, POST_GAP_MS=15*60e3;
// Yazma kutusunun altındaki ön uyarı (28 Aralık 2026, metni Berk onayladı). Günün sorusu'nda ve Gelecekteki bana'da çıkmaz. Test: tests/site/itiraf-uyari.mjs
const ITIRAF_UYARI="Bu alan kişisel itiraflar içindir. Tanışma ve arayış ilanları, hakaret, cinsel içerik ve iletişim bilgisi içeren paylaşımlar yayından kaldırılır, paylaşan kullanıcı Kulis'ten süresiz uzaklaştırılabilir.";
function showConfess(opt={}){
  const QM=!!opt.q;
  const today=state.myPosts.filter(p=>p.today&&p.cat!=="soru").length, limit=!POST_LIMIT_ON||state.premium?Infinity:1;
  if(QM&&state.myPosts.some(p=>p.cat==="soru"&&p.q===opt.q)){toast("Bugünün sorusunu zaten cevapladın");return}
  // iki itiraf arasında 15 dakika (sunucu da aynı kuralı uygular)
  const lastTs=Math.max(0,...state.myPosts.map(p=>p.ts||0)),wait=POST_GAP_MS-(Date.now()-lastTs);
  if(REMOTE&&lastTs&&wait>0){toast(`15 dakikada bir itiraf atabilirsin. ${Math.ceil(wait/60000)} dakika sonra tekrar dene.`);return}
  if(!QM&&today>=limit){openSheet(`<h2>Bugünlük bu kadar</h2><p class="muted" style="margin:8px 0 16px">Yeni itiraf için yarını bekle ya da Premium ile hemen yaz.</p>${state.premium?"":`<button class="btn gold wide" id="gp">Premium ile hemen yaz</button>`}`);const g=$("#gp");if(g)g.onclick=()=>showPremium("itiraf");return}
  // itiraf türü seçimi kaldırıldı; sunucu bir tür istediği için hepsi "kimse" olarak kaydedilir
  let cat=QM?"soru":"kimse";const MIN=QM?3:15;
  openSheet(`<h2>${QM?"Günün sorusu":"İtiraf et"}</h2>${QM?`<p style="font-family:var(--display);font-style:italic;font-size:19px;margin:8px 0 6px">“${esc(opt.q)}”</p>`:""}<p class="muted" style="font-size:14px;margin:6px 0 12px">Takma adınla görünür: ${esc(state.me.n)}, ${Z[state.me.s].n}. Gerçek adın hiçbir yerde görünmez.</p>
   <div class="box big"><textarea id="cfIn" maxlength="500"${QM?"":' aria-describedby="cfBilgi"'} placeholder="${QM?"Cevabın…":"Kimseye söyleyemediğin şey…"}"></textarea></div>
   <div class="row" style="border:0;padding:6px 2px 0"><span class="hint" style="margin:0" id="cnt">0 / 500</span></div>
   ${QM?"":`<p class="hint cf-bilgi" id="cfBilgi">${ITIRAF_UYARI}</p>`}
   ${REMOTE&&!QM?`<label class="anon-sw"><input type="checkbox" id="cfAnon"><span><b>Anonim paylaş</b><small>Takma adın bile görünmez, kimse sana yazamaz. Silmek istersen sadece sen silebilirsin.</small></span></label>`:""}
   <div id="cfWarn"></div>
   <button class="btn wide" id="cfGo" disabled style="margin-top:12px">${QM?"Cevabı paylaş":"İtirafı paylaş"}</button>`);
  const t=$("#cfIn"),g=$("#cfGo");
  t.oninput=()=>{$("#cnt").textContent=`${t.value.length} / 500`;g.disabled=t.value.trim().length<MIN;$("#cfWarn").innerHTML=""};
  setTimeout(()=>t.focus(),250);
  g.onclick=()=>{const v=t.value.trim(),bad=contactBlock(v);if(bad){$("#cfWarn").innerHTML=`<p class="warn">İtiraflarda ${bad} paylaşılamaz.</p>`;return}
    const mc=modCheck(v,"itiraf");if(mc){$("#cfWarn").innerHTML=`<p class="warn">${mc}</p>`;return}
    const anonOn=!!($("#cfAnon")&&$("#cfAnon").checked);
    if(REMOTE&&anonOn){g.disabled=true;KDB.anonPost(v,cat).then(()=>{closeSheet();askPushOnce("itiraf");state.tab="akis";state.cat="hepsi";state.sort="yeni";render();scrollTo(0,0);toast("Anonim itirafın akışta");track("itiraf_yazildi",{kategori:cat,anonim:1})}).catch(e=>{g.disabled=false;const m=String(e&&e.message||"");if(!/hiz|kelime/.test(m)&&e&&/internal|permission|invalid|not-found|unknown/.test(String(e.code)))try{reportError("anonim itiraf reddedildi: "+e.code+" uzunluk="+v.length,"itiraf")}catch(x){}toast(/hiz/.test(m)?"İki itiraf arasında en az 15 dakika olmalı.":/kelime/.test(m)?"İtirafında yasaklı bir kelime var.":"Anonim itiraf gönderilemedi: "+(e.code||m))});return}
    if(REMOTE){g.disabled=true;const basari=()=>{closeSheet();askPushOnce("itiraf");KDB.logAccess&&KDB.logAccess("itiraf");state.tab="akis";state.cat=QM?"soru":"hepsi";state.sort="yeni";render();scrollTo(0,0);toast("İtirafın akışta paylaşıldı");track("itiraf_yazildi",{kategori:cat})};
      const gonder=()=>KDB.addPost(QM?{t:v,cat,q:opt.q}:{t:v,cat},authorSnap());
      // "15 dakika" yazısı sadece gerçekten 15 dakika dolmadıysa çıksın; değilse bir kez daha dene, olmazsa doğru sebebi söyle ve kaydet
      gonder().then(basari).catch(async e=>{
        if(!e||e.code!=="permission-denied"){g.disabled=false;toast(writeErr(e,"itiraf"));return}
        const son=KDB.sonItirafMs?await KDB.sonItirafMs():0,kalan=Math.ceil((son+15*60e3-Date.now())/60e3);
        if(son&&kalan>0){g.disabled=false;toast(`İki itiraf arasında 15 dakika olmalı. ${kalan} dakika sonra tekrar dene.`);return}
        await new Promise(r=>setTimeout(r,1500));
        gonder().then(basari).catch(e2=>{g.disabled=false;
          try{reportError(`itiraf reddedildi: ${e2&&e2.code} uzunluk=${v.length} kat=${cat} son=${son?Math.round((Date.now()-son)/60e3)+"dk":"yok"} yazar=${JSON.stringify(authorSnap())}`,"itiraf")}catch(x){}
          toast("İtirafın gönderilemedi. İçinde engellenen bir kelime olabilir, birkaçını değiştirip tekrar dene.")})});return}
    const p={id:"m"+Date.now(),u:"me",cat,t:v,ago:"Şimdi",r:{bende:0,saril:0,yok:0},cm:[],today:true,day:dayKey(),ts:Date.now()};
    state.myPosts.unshift(p);closeSheet();
    state.tab="akis";state.cat="hepsi";state.sort="yeni";render();scrollTo(0,0);toast("İtirafın akışta paylaşıldı");track("itiraf_yazildi",{kategori:cat});
    if(!DEMO)return;
    setTimeout(()=>{p.r.saril+=3;p.r.bende+=5;p.cm.push({u:"dumanli",t:"Bunu yazdığın için cesursun. Yalnız değilsin.",ago:"Şimdi",ts:Date.now()});notify("cm","dumanli","itirafına yorum yaptı: “Bunu yazdığın için cesursun.”",{post:p.id});notify("react",null,"8 kişi itirafına tepki verdi",{post:p.id});render()},5000);
    setTimeout(()=>{const k=["dumanli","eskiplak","sessizlimon","mavimerdiven"].find(x=>!state.chats.some(c=>c.u===x)&&!state.requests.some(r=>r.u===x));if(!k)return;state.requests.push({u:k,first:"İtirafını okudum, çok tanıdık geldi. Biraz konuşmak ister misin?",from:p.t});notify("req",k,"itirafını okudu ve sana mesaj isteği gönderdi",{tab:"mesajlar"});toast("Yeni bir mesaj isteğin var");render()},9000);};
}
