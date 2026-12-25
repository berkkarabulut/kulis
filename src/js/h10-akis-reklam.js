/* ============ AKIŞTA INSTAGRAM ŞERİDİ (26 Aralık 2026) ============
   Berk: "Akışa Instagram hesabımızı koyalım", "metinler Instagram'dan gelsin, Reels metinlerinin özeti olsun, 3 Reels yan yana, kaydırılabilir olsun."
   - Sadece üyeye, "Senin için" ve "Yeni"de, 6. itirafın altında, akışta bir tane. Misafire çıkmaz (onun işi üye olmak), aramada ve kategoride çıkmaz.
   - Üç Reels: ilki hep en yenisi, diğer ikisi her gün değişir. Dokununca o Reels açılır, "Takip et" profile gider.
   - Üye olduğu gün çıkmaz. Kapatan 14 gün, "Takip et"e basan 30 gün görmez. Yönetici her zaman görür, kapatırsa sayfayı yenileyene kadar gider.
   - YENİ REELS PAYLAŞILINCA: RK_REELS'in en başına satırı eklenir (Instagram kodu, kapak, açıklamanın en fazla 85 harflik özeti);
     kapak 216x288 webp, icons/reklam/ ve beta/icons/reklam/ içine konur.
   - etiket: kendi hesabımız olduğu için "Kulis'ten". Dışarıdan alınan reklamda "Reklam" yazılır ve Play Console'daki reklam beyanı değişir.
   - Şerit bir kez kurulur, akış yeniden çizilince aynısı yerine konur (resim yanıp sönmez, kaydırdığın yerde kalır). f3-canli-ekran.js'ten önce yüklenir ki okurken sayfa kaymasın.
   Sayaçlar: rkGor (yarısı 1 sn ekranda kaldı, cihaz başına günde bir), rkTik (Reels açtı), rkTakip, rkKapat. Test: tests/site/akis-sira.mjs (BOLUM=reklam) */
// üstteki not: Berk "üyemiz çok ama takipçimiz az gibi bir şey yazalım" dedi. Sayı verilmez.
const RK_NOT="Burada içinizi döküyorsunuz, Instagram'da bizi tanımazdan geliyorsunuz 🙈";
const RK_ETIKET="Kulis'ten",RK_REELS=[
  ["DhYbsO4ub7D","doktor","Teyze, gülünce yer kaydıran doktoru üç aydır arıyor. Adam meğer Kulis'teymiş."],
  ["DhVxSPiBkyr","deniz","Engellendiği gece sohbeti en başa kadar kaydırıyor. 02:11'e iki kere bak."],
  ["DhTQ_fKgKUO","dort-kere","Saat 02:13. Yazıyor, siliyor, yine yazıyor. En son kime yazıp sildin?"],
  ["DhQvalEB8E5","metro","Metroda ağlayana peçeteyi uzatamadı, akşam yazdı. Altına biri “o bendim” dedi."],
  ["DhIYZdFRpTu","perde","Bir hafta her akşam 22.10'da yazıştılar. Yedinci akşam perde isteği geldi."],
  ["DhIYTXNxXGc","balkon","Gece 03:04, iki yabancı iki ayrı balkonda. Yıldız kayınca aynı anda yazdılar."],
  ["DhIYFX0xl-_","sarki","Her gece aynı şarkıyla uyuyordu. Bir yabancı “söyleme, tahmin edicem” dedi."],
  ["Dg-m7B4xZAA","olu-sohbet","“Selam”, “iyi sen”, “hmm”, “aynen”… Sohbet ölmeden araya bir oyun giriyor."],
  ["Dg-nEUDA9Fm","nokta","Saat 23:58, seri bitti bitecek. Tek bir nokta atıp kurtarıyor."]];
const RK={SIRA:6,el:null,gun:-1,kapali:false,t:0};
const RK_KAPAT="kulis_rk_kapat",RK_TAKIP="kulis_rk_takip",RK_GOR="kulis_rk_gor";
// en yeni Reels + sıradaki iki tanesi; gün değişince ikili de değişir
function rkUclu(gun){const [ilk,...d]=RK_REELS,n=d.length;if(n<3)return RK_REELS.slice(0,3);const i=gun*2%n;return [ilk,d[i],d[(i+1)%n]]}
function rkGoster(){
  if(!RK_REELS.length||RK.kapali||!state.me||state.tab!=="akis"||state.cat!=="hepsi"||state.sort==="hafta"||(typeof ARA==="string"&&ARA)||(typeof MSF!=="undefined"&&MSF.on))return false;
  if(REMOTE&&R.admin)return true;
  const s=Date.now();if(s-(+LS(RK_KAPAT,0)||0)<14*864e5||s-(+LS(RK_TAKIP,0)||0)<30*864e5)return false;
  if(REMOTE){const t=+LS("kulis_uye_ts_"+R.uid,0)||0;if(!t){rkGunSor();return false}if(trGunNo(s)<=trGunNo(t))return false}
  return true;
}
// üyelik günü cihazda yoksa bir kez sorulur (tek okuma, sonra saklanır)
function rkGunSor(){if(RK.soruldu||!window.KDB||!KDB.userPub||!R.uid)return;RK.soruldu=true;uyeGunu().then(g=>{if(g>0)rkYerlestir()}).catch(()=>{RK.soruldu=false})}
const rkSay=(o,id)=>{try{if(typeof msfSay==="function")msfSay(o)}catch(e){}try{track("akis_reklam",{o,id:id||""})}catch(e){}};
function rkKur(){
  const e=document.createElement("section");e.className="rk";e.setAttribute("aria-label",RK_ETIKET+": Instagram videolarımız");
  e.innerHTML=`<div class="rk-ust"><span class="rk-kim"><b>@kulistrsohbet</b><small>${esc(RK_ETIKET)}</small></span><a class="rk-takip" href="${IG_URL}" target="_blank" rel="noopener" aria-label="Instagram'da takip et">Takip et</a><button type="button" class="rk-x" aria-label="Instagram videolarını kapat">${IC.close}</button></div>
    <p class="rk-not">${esc(RK_NOT)}</p>
    <div class="rk-ray">${rkUclu(RK.gun).map(([k,r,m])=>`<a class="rk-kart" data-rk="${k}" href="https://www.instagram.com/reel/${k}/" target="_blank" rel="noopener"><span class="rk-res"><img src="icons/reklam/${r}.webp" width="216" height="288" alt="" decoding="async" draggable="false"><i aria-hidden="true"><svg viewBox="0 0 24 24" width="14" height="14" fill="currentColor"><path d="M8 5.2v13.6a.8.8 0 0 0 1.2.7l10.6-6.8a.8.8 0 0 0 0-1.4L9.2 4.5A.8.8 0 0 0 8 5.2z"/></svg></i></span><span class="rk-m"><span>${esc(m)}</span><b>Videoyu izle</b></span></a>`).join("")}</div>`;
  e.querySelectorAll(".rk-kart").forEach(a=>a.addEventListener("click",()=>{rkSay("rkTik",a.dataset.rk);igTiklandi("akis")}));
  e.querySelector(".rk-takip").addEventListener("click",()=>{LSset(RK_TAKIP,Date.now());rkSay("rkTakip");igTiklandi("akis_takip")});
  e.querySelector(".rk-x").addEventListener("click",()=>{RK.kapali=true;LSset(RK_KAPAT,Date.now());rkSay("rkKapat");e.remove()});
  if("IntersectionObserver" in window)new IntersectionObserver(l=>{clearTimeout(RK.t);
    if(l[l.length-1].intersectionRatio>=.5&&LS(RK_GOR,"")!==yerelGun())RK.t=setTimeout(()=>{if(document.hidden||!e.isConnected)return;LSset(RK_GOR,yerelGun());rkSay("rkGor")},1000)},{threshold:[0,.5]}).observe(e);
  return e}
function rkYerlestir(){try{
  const v=$("#view");if(!v)return;
  if(!rkGoster()){if(RK.el&&RK.el.isConnected)RK.el.remove();return}
  const yer=v.querySelectorAll("article.it")[RK.SIRA-1];if(!yer){if(RK.el)RK.el.remove();return}
  const hedef=yer.closest(".boost-wrap,.feat")||yer,g=trGunNo(Date.now());
  if(!RK.el||RK.gun!==g){if(RK.el)RK.el.remove();RK.gun=g;RK.el=rkKur()}
  if(RK.el.previousElementSibling!==hedef){const r=RK.el.querySelector(".rk-ray"),x=RK.kay||0;hedef.after(RK.el);r.scrollLeft=x;r.onscroll=()=>{if(r.isConnected)RK.kay=r.scrollLeft}}
}catch(e){}}
{const vAkisRk=vAkis;vAkis=function(){const r=vAkisRk.apply(this,arguments);rkYerlestir();return r}}
