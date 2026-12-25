/* ============ AKIŞTA TANITIM KARTI (26 Aralık 2026) ============
   Berk: "Şimdiden reklamı demo edeceğiz, akışa Instagram hesabımızı koyalım." İleride reklam alınırsa aynı kart kullanılacak.
   - Sadece üyeye, "Senin için" ve "Yeni"de, 6. itirafın altında, akışta bir tane. Misafire çıkmaz (onun işi üye olmak), aramada ve kategoride çıkmaz.
   - Üye olduğu gün çıkmaz. Kapatan 14 gün, Instagram'a geçen 30 gün görmez. Yönetici her zaman görür, kapatırsa sayfayı yenileyene kadar gider.
   - etiket: kendi hesabımızsa "Kulis'ten". Dışarıdan alınan reklamda "Reklam" yazılır ve Play Console'da "reklam içeriyor" beyanı işaretlenir.
   - Kart bir kez kurulur, akış yeniden çizilince aynı kart yerine konur (resim yanıp sönmez). f3-canli-ekran.js'ten önce yüklenir ki okurken sayfa kaymasın.
   Sayaçlar: rkGor (kartın yarısı 1 sn ekranda kaldı, cihaz başına günde bir), rkTik (Instagram'a geçti), rkKapat. Test: tests/site/akis-reklam.mjs */
const RK_KART={id:"ig-doktor",etiket:"Kulis'ten",ad:"kulistrsohbet",resim:"icons/reklam/doktor.webp",alt:"Mutfakta telefonuna gülümseyen teyze",
  baslik:"Bu teyze üç aydır bir doktor arıyor",metin:"Adam gülünce yer kayıyormuş. Sonunu Instagram'da izle.",buton:"Instagram'da takip et"};
const RK={SIRA:6,el:null,kapali:false,go:null,t:0};
const RK_KAPAT="kulis_rk_kapat",RK_TIK="kulis_rk_tik",RK_GOR="kulis_rk_gor";
function rkGoster(){
  if(!RK_KART||RK.kapali||!state.me||state.tab!=="akis"||state.cat!=="hepsi"||state.sort==="hafta"||(typeof ARA==="string"&&ARA)||(typeof MSF!=="undefined"&&MSF.on))return false;
  if(REMOTE&&R.admin)return true;
  const s=Date.now();if(s-(+LS(RK_KAPAT,0)||0)<14*864e5||s-(+LS(RK_TIK,0)||0)<30*864e5)return false;
  if(REMOTE){const t=+LS("kulis_uye_ts_"+R.uid,0)||0;if(!t){rkGunSor();return false}if(trGunNo(s)<=trGunNo(t))return false}
  return true;
}
// üyelik günü cihazda yoksa bir kez sorulur (tek okuma, sonra saklanır)
function rkGunSor(){if(RK.soruldu||!window.KDB||!KDB.userPub||!R.uid)return;RK.soruldu=true;uyeGunu().then(g=>{if(g>0)rkYerlestir()}).catch(()=>{RK.soruldu=false})}
const rkSay=o=>{try{if(typeof msfSay==="function")msfSay(o)}catch(e){}try{track("akis_reklam",{o,id:RK_KART.id})}catch(e){}};
function rkKur(){
  const k=RK_KART,e=document.createElement("section");e.className="rk";e.setAttribute("aria-label",k.etiket+": "+k.ad);
  e.innerHTML=`<div class="rk-ust"><img src="icons/icon-192.png" width="36" height="36" alt=""><span class="rk-kim"><b>${esc(k.ad)}</b><small>${esc(k.etiket)}</small></span><button type="button" class="rk-x" aria-label="Bu kartı kapat">${IC.close}</button></div>
    <a class="rk-git" href="${IG_URL}" target="_blank" rel="noopener"><span class="rk-res"><img src="${k.resim}" width="900" height="720" alt="${esc(k.alt)}" decoding="async"><i aria-hidden="true"><svg viewBox="0 0 24 24" width="24" height="24" fill="currentColor"><path d="M8 5.2v13.6a.8.8 0 0 0 1.2.7l10.6-6.8a.8.8 0 0 0 0-1.4L9.2 4.5A.8.8 0 0 0 8 5.2z"/></svg></i></span>
    <span class="rk-yazi"><b>${esc(k.baslik)}</b><span>${esc(k.metin)}</span></span><span class="btn wide rk-b">${esc(k.buton)}</span></a>`;
  e.querySelector(".rk-git").addEventListener("click",()=>{LSset(RK_TIK,Date.now());rkSay("rkTik");igTiklandi("akis")});
  e.querySelector(".rk-x").addEventListener("click",()=>{RK.kapali=true;LSset(RK_KAPAT,Date.now());rkSay("rkKapat");e.remove()});
  if("IntersectionObserver" in window){RK.go=new IntersectionObserver(l=>{clearTimeout(RK.t);
    if(l[l.length-1].intersectionRatio>=.5&&LS(RK_GOR,"")!==yerelGun())RK.t=setTimeout(()=>{if(document.hidden||!e.isConnected)return;LSset(RK_GOR,yerelGun());rkSay("rkGor")},1000)},{threshold:[0,.5]});RK.go.observe(e)}
  return e}
function rkYerlestir(){try{
  const v=$("#view");if(!v)return;
  if(!rkGoster()){if(RK.el&&RK.el.isConnected)RK.el.remove();return}
  const l=[...v.querySelectorAll("article.it")],yer=l[RK.SIRA-1];if(!yer){if(RK.el)RK.el.remove();return}
  const hedef=yer.closest(".boost-wrap,.feat")||yer;
  if(!RK.el)RK.el=rkKur();
  if(RK.el.previousElementSibling!==hedef)hedef.after(RK.el);
}catch(e){}}
{const vAkisRk=vAkis;vAkis=function(){const r=vAkisRk.apply(this,arguments);rkYerlestir();return r}}
