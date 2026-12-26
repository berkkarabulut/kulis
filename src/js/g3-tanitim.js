/* ============ INSTAGRAM VE PUANLAMA (23 Aralık 2026, düzenli hâli 26 Aralık 2026) ============
   Bildirimleri sunucu atar (functions: yeniUyeSeri, her akşam 18:30; üye olunan gün = 0):
   Instagram 1, 3, 5. gün, sonra haftada bir. Puanlama 2, 4. gün, sonra haftada bir (sadece Android uygulaması).
   Pencereler günde en fazla bir tane çıkar (popupHakki), ekranda başka pencere, sohbet, hikâye ya da arama varken açılmaz:
   - 1. günden sonra bir kez Instagram penceresi, 2. günden sonra mağazanın kendi yıldız penceresi (Android ve iPhone)
   - dokunulmamış Instagram ya da puanlama bildirimi varsa girişte onun penceresi (telefon bildirimi kapalı olan da görsün)
   "Takip et / Zaten takip ediyorum" ve "Puanla / Puan verdim"e basan bir daha rahatsız edilmez.
   iPhone uygulamasında kendi puan notumuz AÇILMAZ: Apple yasaklıyor (5.6.1). Orada mağazanın penceresi ve Profilim/Ayarlar satırı var.
   Sayaçlar: igPop, igTik, igZaten, puanPop (mağaza penceresi istendi), puanNot (notu gördü), puanTik (mağazaya gitti), puanVerdi. */
const IG_URL="https://www.instagram.com/kulistrsohbet/",IG_POP="kulis_ig_pop",IG_TIK="kulis_ig_tik";
const IG_IC='<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4" width="18" height="16" rx="4"/><path d="M10 9l5 3-5 3z"/></svg>';
const PN_IC='<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" aria-hidden="true"><path d="M12 3.6l2.6 5.3 5.8.8-4.2 4.1 1 5.8-5.2-2.7-5.2 2.7 1-5.8-4.2-4.1 5.8-.8z"/></svg>';
const trGunNo=t=>Math.floor((t+3*36e5)/864e5);// Türkiye takvim günü
function tnSay(o){try{if(typeof msfSay==="function")msfSay(o)}catch(e){}try{track("tanitim_"+o)}catch(e){}}
function igTiklandi(yer){
  LSset(IG_TIK,Date.now());tnSay("igTik");try{track("ig_"+yer)}catch(e){}
  if(yer!=="akis"&&yer!=="video")igTakip();// Reels açmak takip sayılmaz
}
const IG_TAKIP="kulis_ig_takip",PUAN_TIK="kulis_puan_tik";
function igTakip(){LSset(IG_TAKIP,Date.now());if(REMOTE&&window.KDB&&KDB.tanitimTik&&R.uid)KDB.tanitimTik("ig")}
const bldOkundu=n=>{if(n&&!n.read){n.read=true;if(REMOTE&&window.KDB&&KDB.markNotifsRead)KDB.markNotifsRead([n.id]).catch(()=>{})}};
// Puanlama notu (Android): metinler Berk'in onayladığı hâli, kadına ve erkeğe ayrı
const PUAN_NOT={
  k:["Ekipten küçük bir rica 💜","Kulis'e gelmeye çekinen bir kadın önce mağazadaki puanımıza bakıyor. Haklı da, bizi tanımıyor. Ama sen içeridesin, buranın nasıl bir yer olduğunu en iyi sen biliyorsun.","Bir dakikan varsa sen de puanını bırak, belki senin sayende biri daha içini döker 💜"],
  e:["Ekipten küçük bir rica","Yeni gelen üyeler önce puanımıza bakıyor. Senin dönüşün bizim için çok kıymetli.","Bir dakikan varsa puanını bırak."]};
function puanPencere(){
  if(IOS_UYG)return;
  const [b,m,c]=PUAN_NOT[state.me&&state.me.g==="Kadın"?"k":"e"];popupKullan();tnSay("puanNot");
  openSheet(`<div class="bs-p ad-p ig-p pn-p">
    <img class="ad-ik" src="icons/icon-192.png" width="76" height="76" alt="">
    <h2>${esc(b)}</h2><p class="muted">${esc(m)}</p><p class="muted">${esc(c)}</p>
    <div class="bs-b"><a class="btn wide ad-indir" id="pnGit" href="${puanMagaza()}" target="_blank" rel="noopener">Google Play'de puanla</a><button class="btn line wide" id="pnVerdim" type="button">Puan verdim</button><button class="btn line wide tn-sonra" id="pnSonra" type="button">Sonra</button></div></div>`);
  $("#pnGit").addEventListener("click",()=>{puanMagazaGit("not");setTimeout(closeSheet,400)});
  $("#pnVerdim").onclick=()=>{tnSay("puanVerdi");LSset(PUAN_TIK,Date.now());if(REMOTE&&window.KDB&&KDB.tanitimTik&&R.uid)KDB.tanitimTik("puan");closeSheet();toast("Teşekkür ederiz 💜")};
  $("#pnSonra").onclick=()=>closeSheet();
}
function igPencere(yer,reel){
  LSset(IG_POP,Date.now());popupKullan();tnSay("igPop");
  openSheet(`<div class="bs-p ad-p ig-p">
    <img class="ad-ik" src="icons/icon-192.png" width="76" height="76" alt="">
    <span class="ad-etk ig-etk">@kulistrsohbet</span>
    <h2>Kısa filmlerimiz Instagram'da</h2>
    <p class="muted">Birkaç günde bir yeni hikâye çıkıyor, hepsini biz yazıyoruz. Takip edersen yenisini görürsün, takip etmeden de izleyebilirsin.</p>
    <div class="bs-b"><a class="btn wide ad-indir" id="igGit" href="${IG_URL}" target="_blank" rel="noopener">Instagram'da takip et</a>${/^[\w-]{6,20}$/.test(reel||"")?`<a class="btn line wide" id="igVideo" href="https://www.instagram.com/reel/${reel}/" target="_blank" rel="noopener">Videoyu izle</a>`:""}<button class="btn line wide" id="igZaten" type="button">Zaten takip ediyorum</button><button class="btn line wide tn-sonra" id="igSonra" type="button">Sonra</button></div></div>`);
  $("#igGit").addEventListener("click",()=>{igTiklandi(yer||"pencere");setTimeout(closeSheet,400)});
  if($("#igVideo"))$("#igVideo").addEventListener("click",()=>{igTiklandi("video");setTimeout(closeSheet,400)});
  $("#igZaten").onclick=()=>{tnSay("igZaten");igTakip();closeSheet();toast("Teşekkür ederiz 🧡")};
  $("#igSonra").onclick=()=>closeSheet();
}
// Bildirime dokununca: Instagram penceresi / mağazanın yorum sayfası
{const tnGit=bildirimeGit;bildirimeGit=function(n){
  if(n&&(n.type==="ig"||n.type==="puan")){
    try{
      bldOkundu(n);closeSheet();if(openIdx>=0)closeChat();
      if(n.type==="ig")setTimeout(()=>igPencere("bildirim",n.r),300);
      else if(IOS_UYG){puanMagazaGit("bildirim");location.href=puanMagaza()}
      else setTimeout(puanPencere,300);
    }catch(e){console.warn("tanitim",e)}
    return}
  return tnGit.apply(this,arguments)}}
NIC.ig="spark";NIC.puan="spark";
// Ayarlar ve Profilim'de sabit satır
{const ssIg=showSettings;showSettings=function(){const r=ssIg.apply(this,arguments);try{
  if(!$("#igSatir")){const ref=$("#puanlaSatir")||$("#girisKoduAl")||$("#sheet .btn.wide");if(ref){
    ref.insertAdjacentHTML("beforebegin",`<a class="set-row" id="igSatir" href="${IG_URL}" target="_blank" rel="noopener" style="margin-top:14px"><span><b>Instagram'da Kulis</b><small>@kulistrsohbet, kısa filmler ve duyurular</small></span></a>`);
    if($("#puanlaSatir"))$("#puanlaSatir").style.marginTop="0";
    $("#igSatir").addEventListener("click",()=>igTiklandi("ayar"))}}}catch(e){}return r}}
{const vbIg=vBen;vBen=function(){const r=vbIg.apply(this,arguments);try{const w=$("#view .pf-icerik");
  if(w&&!w.querySelector("#pfIg")){w.insertAdjacentHTML("beforeend",`<a class="pf-anaekran pf-ig" id="pfIg" href="${IG_URL}" target="_blank" rel="noopener"><span>${IG_IC}</span><span><b>Instagram'da Kulis</b><small>@kulistrsohbet, kısa filmlerimiz burada</small></span>${pfIc("sag",16)}</a>`);
    w.querySelector("#pfIg").addEventListener("click",()=>igTiklandi("profil"))}
  // Mağazada puanla: sadece uygulamada (iPhone'da App Store, Android'de Google Play). İsteyen kendi basar.
  if(w&&IS_CAP&&!w.querySelector("#pfPuan")){w.insertAdjacentHTML("beforeend",`<a class="pf-anaekran pf-ig" id="pfPuan" href="${puanMagaza()}" target="_blank" rel="noopener"><span>${PN_IC}</span><span><b>${IOS_UYG?"App Store'da":"Google Play'de"} puanla</b><small>Yıldız verip yorum yazabilirsin</small></span>${pfIc("sag",16)}</a>`);
    w.querySelector("#pfPuan").addEventListener("click",()=>puanMagazaGit("profil"))}}catch(e){}return r}}
// Kaçıncı gün: üyelik tarihi cihazda bir kez öğrenilir (tek okuma), sonra saklanır
async function uyeGunu(){
  const k="kulis_uye_ts_"+R.uid;let t=LS(k,0);
  if(!t){const p=await KDB.userPub(R.uid);const c=p&&p.createdAt;t=c?(c.toMillis?c.toMillis():+c)||0:0;if(t)LSset(k,t)}
  return t?trGunNo(Date.now())-trGunNo(t):-1;
}
// Son 7 günde gelen, dokunulmamış tanıtım bildirimi
const tnBekleyen=t=>(state.notifs||[]).find(n=>n.type===t&&!n.read&&Date.now()-(n.ts||0)<7*864e5);
// Karar: bu an hangi pencere açılmalı (saf fonksiyon, testte denenir)
function tanitimSec(o){
  if(!o.hak||!o.bos||o.gun<1)return "";
  if(o.puanVar&&o.gun>=PUAN_GUN&&!o.sorun&&puanZamani(o.simdi,o.puanSon,o.puanListe)&&(o.sure>=25e3||o.sohbetBitti))return "puan";
  if(o.puanBld&&!o.puanTik&&!o.sorun&&o.sure>=25e3)return "puanNot";
  if(!o.igPop&&!o.igTik&&o.sure>=45e3)return "ig";
  if(o.igBld&&!o.igTakip&&o.sure>=25e3)return "igBld";
  return "";
}
let tnSohbet=0;
{const ccTn=closeChat;closeChat=function(){const acik=openIdx>=0,r=ccTn.apply(this,arguments);if(acik)tnSohbet=Date.now();return r}}
{const oto=()=>{try{return !!navigator.webdriver&&localStorage.getItem("kulis_tanitim_test")!=="1"}catch(e){return false}};
  let gun=null,soruldu=false,bas=0;
  const t=setInterval(()=>{
    if(oto()){clearInterval(t);return}
    if(!REMOTE||!state.me||!R.uid||!window.KDB||!KDB.userPub)return;
    // şikâyet ya da engelleme olan günü işaretle
    if(!KDB._tnSar){KDB._tnSar=true;["report","block"].forEach(a=>{const f=KDB[a];if(typeof f==="function")KDB[a]=function(){try{LSset("kulis_sorun_gun",yerelGun())}catch(e){}return f.apply(KDB,arguments)}})}
    if(document.hidden){bas=0;return}
    if(!bas)bas=Date.now();
    if(!popupHakki())return;
    if(!soruldu){soruldu=true;uyeGunu().then(g=>{gun=g}).catch(()=>{setTimeout(()=>{soruldu=false},6e4)});return}
    if(gun===null)return;
    const s=tanitimSec({simdi:Date.now(),gun,hak:true,bos:ekranBos()&&!$("#callscr.open")&&!document.querySelector("#hkV,.cf-scrim"),sure:Date.now()-bas,
      sohbetBitti:tnSohbet&&Date.now()-tnSohbet>1500&&Date.now()-tnSohbet<2e4,puanVar:puanVar(),sorun:LS("kulis_sorun_gun","")===yerelGun(),
      puanSon:LS("kulis_puan_soruldu",0),puanListe:LS("kulis_puan_liste",[]),igPop:LS(IG_POP,0),igTik:LS(IG_TIK,0),igTakip:LS(IG_TAKIP,0),puanTik:LS(PUAN_TIK,0),igBld:!!tnBekleyen("ig"),puanBld:IS_CAP&&!IOS_UYG&&!!tnBekleyen("puan")});
    if(s==="puan"){popupKullan();puanlaAc("oto")}
    else if(s==="ig")igPencere("pencere");
    else if(s==="puanNot"){bldOkundu(tnBekleyen("puan"));puanPencere()}
    else if(s==="igBld"){const n=tnBekleyen("ig");bldOkundu(n);igPencere("pencere",n.r)}
  },2000);
}
