/* ============ KULİS FM: ŞU AN KİM DİNLİYOR (14 Aralık 2026) ============
   Giriş yapmış herkes Kulis FM penceresinde dinleyen sayısını ve altında takma ad listesini görür (yöneticiler panelde de).
   Liste canlıdır: biri dinlemeye başlayınca ya da durdurunca kendiliğinden değişir, yenilemeye gerek yok.
   Veri: RTDB fmDinle/{uid}/{cihaz}=zaman. E-postası doğrulanmış her üye okuyabilir.
   Eksi sayı (29 Aralık 2026) = bağlantısı kopmuş ama Durdur'a basmamış: telefonu kilitli ya da başka uygulamada, müzik çalıyor olabilir.
   Bunlar sayıya katılmaz; sadece yöneticiye, listenin altında "Ekranı kapalı, dinliyor olabilir" başlığıyla soluk görünür, 90 dakika sonra düşer.
   Dinleme sadece liste ekrandayken ve sekme görünürken açık kalır; ekran kapanınca bırakılır. */
const FMK={off:null,veri:null,ad:{},iste:{},bekle:0,html:new WeakMap()};
function fmKimHedefler(){return [...document.querySelectorAll("#fmDinleyen,#fmAdmDinleyen")].filter(e=>!e.closest("button"))}
function fmKimSure(ms){const dk=Math.floor(ms/6e4);if(dk<1)return"az önce";if(dk<60)return dk+" dk";const sa=Math.floor(dk/60),k=dk%60;return sa+" sa"+(k?" "+k+" dk":"")}
function fmKimListe(){
  const sinir=Date.now()-6*36e5,l=[];
  Object.entries(FMK.veri||{}).forEach(([u,o])=>{const ts=Object.values(o||{}).filter(t=>typeof t==="number"&&t>sinir);if(ts.length)l.push({u,n:ts.length,bas:Math.min(...ts)})});
  return l.sort((a,b)=>a.bas-b.bas);
}
function fmKimKopuk(){
  if(!(typeof R!=="undefined"&&R.admin))return[];
  const simdi=Date.now(),l=[];let cihaz=0;
  Object.entries(FMK.veri||{}).forEach(([u,o])=>{const v=Object.values(o||{}).filter(t=>typeof t==="number"),acik=v.filter(t=>t>simdi-6*36e5).length;cihaz+=acik;
    if(acik)return;const son=Math.max(0,...v.filter(t=>t<0).map(t=>-t));if(son>simdi-54e5)l.push({u,son})});
  l.sort((a,b)=>b.son-a.son);
  // kendi yayınımızda radyo sunucusundaki isimsiz bağlantı sayısından fazlası gösterilmez: gerisi kapatıp gitmiştir
  const ice=R.fm==="kendi"&&typeof FMSR!=="undefined"&&typeof FMSR.ice==="number"?Math.max(0,FMSR.ice-cihaz):l.length;
  return l.slice(0,ice);
}
function fmKimAdIste(u){
  if(FMK.ad[u]||FMK.iste[u])return;
  const yerel=U&&U[u];if(yerel&&yerel.n){FMK.ad[u]={n:yerel.n,c:yerel.c};return}
  FMK.iste[u]=1;
  KDB.getProfile(u).then(p=>{FMK.ad[u]=p&&p.n?{n:p.n,c:p.c}:{n:"Silinmiş hesap",c:""}}).catch(()=>{FMK.ad[u]={n:"Üye",c:""}})
    .finally(()=>{delete FMK.iste[u];fmKimCiz()});
}
function fmKimCiz(){try{
  const hedef=fmKimHedefler();if(!hedef.length||FMK.veri==null)return;
  const l=fmKimListe(),simdi=Date.now(),benim=(typeof KDB!=="undefined"&&KDB.uid)||"";
  // sayı da canlı güncellensin (sunucudan 15 sn'de bir gelen sayıyı beklemeden)
  const say={kisi:l.length,cihaz:l.reduce((t,x)=>t+x.n,0)},sayS=say.kisi+"/"+say.cihaz;
  if(typeof fmDinleyenYaz==="function"&&hedef.some(t=>t.dataset.fmks!==sayS)){fmDinleyenYaz(say);hedef.forEach(t=>t.dataset.fmks=sayS)}
  const kop=fmKimKopuk();l.concat(kop).forEach(x=>fmKimAdIste(x.u));
  const h=(l.length?l.map(x=>{const a=FMK.ad[x.u]||{n:"…",c:""},renk=/^#[0-9A-Fa-f]{6}$/.test(a.c||"")?a.c:"#7CC4FF";
      return `<button type="button" class="fm-kim-k" data-fmku="${esc(x.u)}" title="${esc(a.n)} · ${fmKimSure(simdi-x.bas)} önce başladı"><span class="fm-kim-av" style="background:${renk}">${esc((a.n||"?").charAt(0).toLocaleUpperCase("tr"))}</span><b>${esc(a.n)}${x.u===benim?" <em>(sen)</em>":""}</b><small>${fmKimSure(simdi-x.bas)}${x.n>1?" · "+x.n+" cihaz":""}</small></button>`}).join("")
    :`<span class="fm-kim-bos">Şu an kimse dinlemiyor</span>`)
    +(kop.length?`<span class="fm-kim-bas">Ekranı kapalı, dinliyor olabilir</span>`+kop.map(x=>{const a=FMK.ad[x.u]||{n:"…",c:""},renk=/^#[0-9A-Fa-f]{6}$/.test(a.c||"")?a.c:"#7CC4FF",s=fmKimSure(simdi-x.son);
      return `<button type="button" class="fm-kim-k kopuk" data-fmku="${esc(x.u)}" title="${esc(a.n)} · Kulis'ten ${s==="az önce"?s:s+" önce"} çıktı"><span class="fm-kim-av" style="background:${renk}">${esc((a.n||"?").charAt(0).toLocaleUpperCase("tr"))}</span><b>${esc(a.n)}</b><small>${s}</small></button>`}).join(""):"");
  hedef.forEach(t=>{
    let k=t.nextElementSibling;
    if(!k||!k.classList.contains("fm-kim")){k=document.createElement("div");k.className="fm-kim";k.setAttribute("aria-label","Şu an dinleyenler");t.after(k);
      k.addEventListener("click",e=>{const b=e.target.closest("[data-fmku]");if(!b)return;const u=b.dataset.fmku;
        if(U&&U[u]&&typeof showProfile==="function")showProfile(u);else toast("Bu üyenin profili henüz yüklenmedi")})}
    if(FMK.html.get(k)!==h){k.innerHTML=h;FMK.html.set(k,h)}
  });
}catch(e){}}
function fmKimBirak(){if(FMK.off){try{FMK.off()}catch(e){}FMK.off=null}FMK.veri=null}
function fmKimKontrol(){try{
  const ac=typeof R!=="undefined"&&R.uid&&REMOTE&&window.KDB&&KDB.adminFmKimDinle&&!document.hidden&&fmKimHedefler().length>0;
  if(!ac){if(FMK.off)fmKimBirak();return}
  if(!FMK.off&&Date.now()>FMK.bekle){
    FMK.off=KDB.adminFmKimDinle(v=>{
      // izin henüz yoksa (fmYetki sunucu çağrısıyla yazılır) bırak, 8 sn sonra yeniden dene
      if(v==null){fmKimBirak();FMK.bekle=Date.now()+8000;if(!R.admin)fmKimHedefler().forEach(t=>{const sp=t.querySelector("span");if(sp&&/sayılıyor/.test(sp.textContent))t.hidden=true});return}
      FMK.veri=v;fmKimCiz()});
  }
  fmKimCiz();// pencere yeniden açıldıysa listeyi hemen bas, süreler de tazelenir
}catch(e){}}
setInterval(fmKimKontrol,1500);
document.addEventListener("visibilitychange",fmKimKontrol);
