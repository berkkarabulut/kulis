/* ============ EŞLEŞ'TE YAŞ ARALIĞI (17 Aralık 2026) ============
   Ayarlar > Kimler bana yazabilir > Yaş aralığı artık Eşleş'i de etkiler, iki yönlü: kartın sahibinin yaşı senin aralığında,
   senin yaşın da onun aralığında olmalı. Yaşlar sunucuda karşılaştırılır (eslesYas); kimseye yaş gitmez, sadece "uygun / değil".
   Kontrol edilmemiş kart gösterilmez; kontrol sürerken deste "hazırlanıyor" der. Sunucuya ulaşılamazsa Eşleş boş kalmasın diye
   kartlar süzülmeden gösterilir (anonim beğeni ve geri beğenide sunucu yine kontrol eder). Uyumlu kişiler ve Seni beğenenler de süzülür. */
if(REMOTE){
  const YZ={u:new Map(),p:new Map(),bekle:false,anahtar:"",hata:0,sonra:0};
  const yzAnahtar=()=>{const s=R.settings||{};return (KDB.uid||"")+"|"+(+s.yasMin||YAS_ALT)+"-"+(+s.yasMax||YAS_UST)};
  const yzTaze=()=>{const a=yzAnahtar();if(YZ.anahtar!==a){YZ.u.clear();YZ.p.clear();YZ.anahtar=a;YZ.hata=0}};
  const yzHataVar=()=>YZ.hata&&Date.now()-YZ.hata<5*60e3;
  const yzKart=c=>{const v=c.anon?YZ.p.get(c.id):YZ.u.get(c.u);return v===true||(v===undefined&&yzHataVar())};
  window.yasUygunMu=uid=>{yzTaze();return YZ.u.get(uid)};
  const spY=swipePool;
  const hamHavuz=()=>{try{return spY()}catch(e){return []}};
  swipePool=function(){yzTaze();return hamHavuz().filter(yzKart)};
  // seni beğenenler: yaşı uymayan şeritte ve listede görünmez
  const bgY=begenGecildi;begenGecildi=function(uid){yzTaze();if(YZ.u.get(uid)===false)return true;return bgY.apply(this,arguments)};
  yasOk=function(k){yzTaze();return YZ.u.get(k)!==false};
  function yzSor(uids,pids,sonra){
    yzTaze();
    uids=[...new Set(uids)].filter(k=>k&&k!=="anon"&&k!=="me"&&!YZ.u.has(k)).slice(0,300);
    pids=[...new Set(pids)].filter(id=>id&&!YZ.p.has(id)).slice(0,300);
    if(!uids.length&&!pids.length)return;
    if(YZ.bekle){YZ.sonra=1;return}
    if(!KDB.uid||!KDB.eslesYas)return;
    YZ.bekle=true;const a=YZ.anahtar;
    KDB.eslesYas(uids,pids).then(r=>{if(YZ.anahtar!==a)return;
      const u=(r&&r.u)||{},p=(r&&r.p)||{};uids.forEach(k=>YZ.u.set(k,u[k]===true));pids.forEach(id=>YZ.p.set(id,p[id]===true));YZ.hata=0})
    .catch(e=>{YZ.hata=Date.now();console.warn("eslesYas",e&&e.code)})
    .finally(()=>{YZ.bekle=false;YZ.sonra=0;if(sonra)sonra()});
  }
  const desteBos=()=>!document.querySelector("#deck")||(!sw.busy&&!document.querySelector(".swc.drag"));
  const veY=vEsles;
  vEsles=function(){
    const r=veY.apply(this,arguments);
    try{
      yzTaze();if(!KDB.uid||!swTarget())return r;
      const ham=hamHavuz(),eksikU=ham.filter(c=>!c.anon).map(c=>c.u),eksikP=ham.filter(c=>c.anon).map(c=>c.id);
      const lk=[...LIKED_ME];
      const sor=[...eksikU,...lk].filter(k=>!YZ.u.has(k)),sorP=eksikP.filter(id=>!YZ.p.has(id));
      if((sor.length||sorP.length)&&!yzHataVar())yzSor(sor,sorP,()=>{if(state.tab==="kesfet"&&sw.mode==="eslesme"&&desteBos())vEsles()});
      // kontrol sürüyor ve gösterilecek kart henüz yok: "bitti" yerine "hazırlanıyor"
      const deck=$("#deck");
      if(deck&&YZ.bekle&&!swipePool().length&&ham.length&&!deck.querySelector("#swPrem")){
        deck.innerHTML=`<div class="swc end"><div class="cf-ic">${IC.spark}</div><h2>Kartlar hazırlanıyor</h2><p class="muted">Yaş aralığına uyan itiraflar seçiliyor, birkaç saniye sürer.</p></div>`;
        const ac=$("#ksBody .sw-acts");if(ac)ac.remove();
      }
      const s0=R.settings||{},kisitli=!((+s0.yasMin||YAS_ALT)<=YAS_ALT&&(+s0.yasMax||YAS_UST)>=YAS_UST);
      if(deck&&!YZ.bekle&&kisitli&&!swipePool().length&&ham.length&&!deck.querySelector("#swPrem")){
        deck.innerHTML=`<div class="swc end"><div class="cf-ic">${IC.spark}</div><h2>Yaş aralığına uyan kart kalmadı</h2><p class="muted">Seçtiğin yaşlarda şu an kaydıracak itiraf yok. Aralığı biraz genişletirsen daha çok kart görürsün.</p><button class="btn wide" id="yasGenis">Yaş aralığını değiştir</button></div>`;
        const g=$("#yasGenis");if(g)g.onclick=()=>{R.ayarAc="gizlilik";showSettings();setTimeout(()=>{const y=$("#yasAra");if(y)y.scrollIntoView({block:"center",behavior:"smooth"})},250)};
      }
      // yaş aralığı kısıtlıysa Eşleş'in altında küçük not + değiştir
      const s=R.settings||{},mn=+s.yasMin||YAS_ALT,mx=+s.yasMax||YAS_UST,body=$("#ksBody");
      if(body&&!(mn<=YAS_ALT&&mx>=YAS_UST)&&!$("#yasEsles")){
        const b=document.createElement("button");b.type="button";b.id="yasEsles";b.className="yas-esles";
        b.innerHTML=`Yaş aralığın: <b>${yasAraYazi(mn,mx)}</b><span>Değiştir</span>`;
        b.onclick=()=>{R.ayarAc="gizlilik";showSettings();setTimeout(()=>{const y=$("#yasAra");if(y)y.scrollIntoView({block:"center",behavior:"smooth"})},250)};
        const h=body.querySelector("p.hint");if(h)h.after(b);else body.appendChild(b);
      }
    }catch(e){console.warn("esles-yas",e)}
    return r;
  };
  // Uyumlu kişiler: listedekilerin yaşı da sorulur, cevap gelince liste yenilenir
  const vuY=vUyumlu;
  vUyumlu=function(){
    const r=vuY.apply(this,arguments);
    try{yzTaze();if(!KDB.uid||yzHataVar())return r;const tg=swTarget();
      const sor=Object.keys(U).filter(k=>k!=="anon"&&U[k]&&!U[k].silindi&&(!tg||U[k].g===tg)&&!YZ.u.has(k));
      if(sor.length)yzSor(sor,[],()=>{if(state.tab==="kesfet"&&sw.mode==="uyum"&&$("#ksBody"))vUyumlu()});
    }catch(e){}
    return r;
  };
}
