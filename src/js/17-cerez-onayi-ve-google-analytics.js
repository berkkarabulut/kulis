/* ============ ÇEREZ ONAYI ve GOOGLE ANALYTICS ============ */
const GA_ID="G-399L057981";
const consent=()=>{try{return localStorage.getItem("arcana_consent")}catch(e){return null}};
function loadGA(){
  if(!GA_ID||window.gtag||!/github\.io$|arcana|kulis/.test(location.hostname))return;
  const sc=document.createElement("script");sc.async=true;sc.src="https://www.googletagmanager.com/gtag/js?id="+GA_ID;document.head.appendChild(sc);
  window.dataLayer=window.dataLayer||[];window.gtag=function(){dataLayer.push(arguments)};
  gtag("js",new Date());gtag("config",GA_ID,{allow_google_signals:false,allow_ad_personalization_signals:false});
}
/* 27 Aralık 2026 (Berk: "izne bağlayalım"): iki ayrı izin var. İstatistik = Google Analytics (arcana_consent), reklam ölçümü = Meta Pikseli
   (kulis_izin_px). İkisi de baştan kapalıdır. Eski uyarıda "hayır" diyen ikisine de hayır demiş sayılır, tekrar sorulmaz.
   "Kabul et" diyen sadece istatistiğe izin vermişti: canlı sitede reklam ölçümü ona bir kez ayrıca sorulur. iPhone uygulamasında piksel yok. */
const PX_K="kulis_izin_px";
const pxVar=()=>!(typeof IOS_UYG!=="undefined"&&IOS_UYG);
const pxIzin=()=>{try{return localStorage.getItem(PX_K)||(consent()==="no"?"no":null)}catch(e){return null}};
const pxSorulsun=()=>pxVar()&&typeof pikselSite==="function"&&pikselSite()&&!pxIzin();
// izin yoksa Meta'nın daha önce bıraktığı çerezler de silinir
function pxTemizle(){
  try{const p=location.hostname.split(".");["_fbp","_fbc"].forEach(c=>{document.cookie=c+"=;path=/;max-age=0";
    for(let i=0;i<p.length-1;i++)document.cookie=c+"=;path=/;max-age=0;domain=."+p.slice(i).join(".")})}catch(e){}
  try{["lastExternalReferrer","lastExternalReferrerTime"].forEach(k=>localStorage.removeItem(k))}catch(e){}
}
function setConsent(ga,px){
  const pxAcik=!!window.fbq;
  try{localStorage.setItem("arcana_consent",ga?"yes":"no");if(pxVar())localStorage.setItem(PX_K,px?"yes":"no")}catch(e){}
  const c=$("#ckb");if(c)c.remove();
  if(ga)loadGA();
  if(px){if(typeof pikselYukle==="function")pikselYukle()}else pxTemizle();
  if((!ga&&window.gtag)||(!px&&pxAcik))location.reload();// çalışan ölçüm ancak sayfa yenilenince durur
}
function showConsent(force){
  if(!GA_ID||(!force&&consent()&&!pxSorulsun()))return;
  const old=$("#ckb");if(old)old.remove();
  const px=pxVar(),el=document.createElement("div");el.id="ckb";if(force)el.className="zorla";el.setAttribute("role","dialog");el.setAttribute("aria-label","Çerez tercihleri");
  const sec=(kutu,ad,alt)=>`<label class="ck-s">${kutu}<span><b>${ad}</b>${alt}</span></label>`;
  el.innerHTML=`<p><b>Çerez tercihin</b>İzin vermezsen de Kulis aynı şekilde çalışır. İtirafların, mesajların ve adın paylaşılmaz. <a href="cerez-politikasi.html" data-legal="cerez">Ayrıntılar</a></p>
    ${sec(`<input type="checkbox" id="ckGa"${consent()==="yes"?" checked":""}>`,"İstatistik","Hangi ekranların kullanıldığını Google Analytics ile görürüz.")}${px?sec(`<input type="checkbox" id="ckPx"${pxIzin()==="yes"?" checked":""}>`,"Reklam ölçümü","Reklamlarımızın işe yarayıp yaramadığını Meta Pikseli ile ölçeriz."):""}
    <div><button class="btn line" id="ckNo">Şimdilik hayır</button><button class="btn line" id="ckYes"></button></div>`;
  document.body.appendChild(el);
  const g=$("#ckGa"),x=$("#ckPx"),y=$("#ckYes"),secili=()=>g.checked||!!(x&&x.checked);
  const yaz=()=>{y.textContent=secili()?"Seçtiğimi kaydet":px?"Hepsini kabul et":"Kabul et"};yaz();g.onchange=yaz;if(x)x.onchange=yaz;
  y.onclick=()=>{const s=secili();setConsent(s?g.checked:true,!!x&&(s?x.checked:true));toast("Tercihin kaydedildi")};
  $("#ckNo").onclick=()=>setConsent(false,false);
}
if(consent()==="yes")loadGA();
setTimeout(()=>showConsent(),1200);
