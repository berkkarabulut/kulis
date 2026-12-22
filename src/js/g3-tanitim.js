/* ============ YENİ ÜYE TANITIMI: INSTAGRAM VE PUANLAMA (23 Aralık 2026) ============
   Takvim (üye olunan gün = 0):
   1. gün 18:30 Instagram bildirimi + Kulis'e girince bir kez Instagram penceresi
   3. gün 18:30 puanlama bildirimi (sadece Android uygulaması) + uygulamada mağazanın yıldız penceresi (Android ve iPhone)
   5. gün 18:30 ikinci Instagram bildirimi, sadece Instagram'a hiç geçmemiş olana
   Bildirimleri sunucu atar (functions: yeniUyeSeri). Pencereler günde en fazla bir pencere kuralına uyar (popupHakki),
   ekranda başka pencere, sohbet, hikâye ya da arama varken açılmaz. Eski üyeler bildirim serisini almaz, pencereleri bir kez görür.
   Sayaçlar: igPop (pencereyi gördü), igTik (Instagram'a geçti), puanPop (yıldız penceresi istendi), puanTik (mağaza sayfasına gitti). */
const IG_URL="https://www.instagram.com/kulistrsohbet/",IG_POP="kulis_ig_pop",IG_TIK="kulis_ig_tik";
const IG_IC='<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4" width="18" height="16" rx="4"/><path d="M10 9l5 3-5 3z"/></svg>';
const trGunNo=t=>Math.floor((t+3*36e5)/864e5);// Türkiye takvim günü
function tnSay(o){try{if(typeof msfSay==="function")msfSay(o)}catch(e){}try{track("tanitim_"+o)}catch(e){}}
function igTiklandi(yer){
  LSset(IG_TIK,Date.now());tnSay("igTik");try{track("ig_"+yer)}catch(e){}
  if(REMOTE&&window.KDB&&KDB.tanitimTik&&R.uid)KDB.tanitimTik();
}
function igPencere(yer){
  LSset(IG_POP,Date.now());popupKullan();tnSay("igPop");
  openSheet(`<div class="bs-p ad-p ig-p">
    <img class="ad-ik" src="icons/icon-192.png" width="76" height="76" alt="">
    <span class="ad-etk ig-etk">@kulistrsohbet</span>
    <h2>Kısa filmlerimiz Instagram'da</h2>
    <p class="muted">Birkaç günde bir yeni hikâye çıkıyor, hepsini biz yazıyoruz. Takip edersen yenisini görürsün, takip etmeden de izleyebilirsin.</p>
    <div class="bs-b"><a class="btn wide ad-indir" id="igGit" href="${IG_URL}" target="_blank" rel="noopener">Instagram'da takip et</a><button class="btn line wide" id="igSonra" type="button">Sonra</button></div></div>`);
  $("#igGit").addEventListener("click",()=>{igTiklandi(yer||"pencere");setTimeout(closeSheet,400)});
  $("#igSonra").onclick=()=>closeSheet();
}
// Bildirime dokununca: Instagram penceresi / mağazanın yorum sayfası
{const tnGit=bildirimeGit;bildirimeGit=function(n){
  if(n&&(n.type==="ig"||n.type==="puan")){
    try{
      if(!n.read){n.read=true;if(REMOTE&&window.KDB&&KDB.markNotifsRead)KDB.markNotifsRead([n.id]).catch(()=>{})}
      closeSheet();if(openIdx>=0)closeChat();
      if(n.type==="ig")setTimeout(()=>igPencere("bildirim"),300);
      else{puanMagazaGit("bildirim");if(IS_CAP)location.href=puanMagaza();else window.open(puanMagaza(),"_blank","noopener")}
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
    w.querySelector("#pfIg").addEventListener("click",()=>igTiklandi("profil"))}}catch(e){}return r}}
// Kaçıncı gün: üyelik tarihi cihazda bir kez öğrenilir (tek okuma), sonra saklanır
async function uyeGunu(){
  const k="kulis_uye_ts_"+R.uid;let t=LS(k,0);
  if(!t){const p=await KDB.userPub(R.uid);const c=p&&p.createdAt;t=c?(c.toMillis?c.toMillis():+c)||0:0;if(t)LSset(k,t)}
  return t?trGunNo(Date.now())-trGunNo(t):-1;
}
// Karar: bu an hangi pencere açılmalı (saf fonksiyon, testte denenir)
function tanitimSec(o){
  if(!o.hak||!o.bos||o.gun<1)return "";
  if(o.puanVar&&o.gun>=PUAN_GUN&&!o.sorun&&puanZamani(o.simdi,o.puanSon,o.puanListe)&&(o.sure>=25e3||o.sohbetBitti))return "puan";
  if(!o.igPop&&!o.igTik&&o.sure>=45e3)return "ig";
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
      puanSon:LS("kulis_puan_soruldu",0),puanListe:LS("kulis_puan_liste",[]),igPop:LS(IG_POP,0),igTik:LS(IG_TIK,0)});
    if(s==="puan"){popupKullan();puanlaAc("oto")}
    else if(s==="ig")igPencere("pencere");
  },2000);
}
