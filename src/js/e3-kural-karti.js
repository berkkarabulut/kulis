/* ============ KULİS YÖNETİMİ KURAL KARTI (19 Aralık 2026) ============
   Ana akışın en üstünde, sıralama satırının hemen altında sabit bir duyuru kartı: topluluk kurallarını kısaca hatırlatır.
   Metni ve açık/kapalı durumu yönetici panelinden (Yayın > Kural kartı) değişir, config/kural'da durur.
   Üye kartı kapatınca o ay bir daha görmez; ay değişince ya da yönetici metni yeniden yayınlayınca (v artar) tekrar çıkar.
   Belge yoksa varsayılan metin gösterilir. Misafirlere ve kategori/arama süzgecinde gösterilmez. */
const KURAL_VARS={acik:true,v:1,b:"Burası hepimizin güvenli alanı",
  t:"Kulis'te içini dökebilirsin ama kimseyi incitmeden. Gerçek isim, telefon, adres ya da fotoğraf paylaşarak kimseyi ifşa etme. Hakaret, taciz ve tehdit yok. Rahatsız olduğun bir şey görürsen itiraftaki üç nokta menüsünden bildir, ekibimiz bakar."};
R.kural=null;R.kuralY=false;
const kuralAyi=()=>{try{return new Date().toLocaleDateString("sv-SE",{timeZone:"Europe/Istanbul"}).slice(0,7)}catch(e){return new Date().toISOString().slice(0,7)}};
function kuralVeri(){const k=R.kural;return k&&k.b&&k.t?k:KURAL_VARS}
function kuralAnahtar(){return "kulis_kural_"+kuralAyi()+"_"+(kuralVeri().v||1)}
function kuralGoster(){
  if(!REMOTE||!R.uid||!R.kuralY)return false;
  if(typeof MSF!=="undefined"&&MSF.on)return false;
  if(state.tab!=="akis"||state.cat!=="hepsi")return false;
  if(typeof ARA!=="undefined"&&ARA)return false;
  const k=kuralVeri();if(k.acik===false)return false;
  try{if(localStorage.getItem(kuralAnahtar()))return false}catch(e){}
  return true;
}
function kuralKartHTML(k){
  return `<article class="krl" id="krlKart" aria-label="Kulis Yönetimi duyurusu">
    <div class="krl-u"><img class="krl-av" src="icons/icon-192.png" width="40" height="40" alt=""><span class="krl-k"><b>Kulis Yönetimi <i class="krl-rz" aria-label="Resmi hesap">✓</i></b><small>📌 Sabit duyuru</small></span>
      <button type="button" class="krl-x" data-krlkapa aria-label="Duyuruyu kapat">${IC.close||"×"}</button></div>
    <h3>${esc(k.b)}</h3><p>${esc(k.t).replace(/\n/g,"<br>")}</p>
    <div class="krl-a"><button type="button" class="krl-tam" data-legal="kurallar">Topluluk kurallarının tamamı</button><button type="button" class="btn sm krl-tmm" data-krlkapa>Anladım</button></div>
  </article>`;
}
function kuralYerlestir(){
  const eski=document.getElementById("krlKart");
  if(!kuralGoster()){if(eski)eski.remove();return}
  const fh=document.querySelector("#view .feed-head");if(!fh)return;
  if(eski){if(eski.previousElementSibling===fh)return;eski.remove()}
  fh.insertAdjacentHTML("afterend",kuralKartHTML(kuralVeri()));
  const kart=document.getElementById("krlKart");
  kart.querySelectorAll("[data-krlkapa]").forEach(b=>b.onclick=()=>{try{localStorage.setItem(kuralAnahtar(),"1")}catch(e){}
    kart.classList.add("krl-git");setTimeout(()=>kart.remove(),220);if(typeof track==="function")track("kural_kart_kapat");toast("Tamam, bu ay bir daha göstermeyeceğiz")});
}
{const rKrl=render;render=function(){const r=rKrl.apply(this,arguments);try{kuralYerlestir()}catch(e){console.warn("kural",e)}return r}}
{let basladi=false;const t=setInterval(()=>{if(basladi)return;if(REMOTE&&window.KDB&&KDB.listenKural&&R.uid){basladi=true;clearInterval(t);
  KDB.listenKural(d=>{R.kural=d;R.kuralY=true;try{kuralYerlestir()}catch(e){}})}},1500)}
