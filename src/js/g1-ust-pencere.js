/* ============ EN ÜSTTEKİ PENCERE (22 Aralık 2026) ============
   Geri tuşu ve Esc sadece en üstte duran pencereyi kapatır. Eskiden geri tuşu büyütülmüş fotoğrafı, fotoğraf önizlemesini, hikâyeyi
   ve küçük soru pencerelerini tanımıyordu: sohbette alttaki sohbeti kapatıyor, akışta ise siteden çıkarıyordu.
   63-geri-tusu.js ve 04-yardimci.js buradaki ustKapat'ı çağırır. Yeni tam ekran pencere eklenince UST_SEC'e yazılmalı. */
const UST_SEC="#callscr.open,#dsOnizle,#perdeOv,#ynk,#tekV,#hkV,#hkO,#mdOn,#kmOn,#kareKutu,#avYap,.cf-scrim,.ply-ekran,#oyEkran.acik,.ym-ort,#admYeni,#scrim.open,#legal.open,#adm.open,#chat.open";
const UST_VAZGEC="#pgN,#crN,#cfN,#hsN,#blN,#iksN";// dışına dokununca kapanmayan pencerelerin "vazgeç" butonu
// cinsiyet sorusu, sözleşme onayı gibi kapatılamayan pencere
const ustZorunlu=e=>e.classList.contains("cf-scrim")&&!e.onclick&&!e.querySelector(UST_VAZGEC);
function ustEleman(){let u=null,uz=-1;for(const e of document.querySelectorAll(UST_SEC)){if(e.hidden)continue;const z=+getComputedStyle(e).zIndex||0;if(z>=uz){u=e;uz=z}}return u}
// Bir pencere kapandıysa (ya da kapatılmaması gerekiyorsa) true: çağıran başka bir şey kapatmaz
function ustKapat(yol){
  const e=ustEleman();if(!e)return false;
  const bas=s=>{const b=e.querySelector(s);if(b)b.click();else e.remove()};
  switch(e.id){
    case "callscr":if(yol!=="esc")toast("Aramadayken geri gidilmez, kapatmak için kırmızı tuşa bas");return true;
    case "perdeOv":e.click();return true;
    case "dsOnizle":bas("#dsOnX");return true;
    case "ynk":if(e.classList.contains("acik"))ynkKapat(yol);return true;
    case "tekV":bas("#tekX");return true;
    case "hkV":hkKapat();return true;
    case "hkO":bas("#hkOX");return true;
    case "mdOn":bas("#mdX");return true;
    case "kmOn":bas("#kmX");return true;
    case "kareKutu":if(e._geri)e._geri();else e.hidden=true;return true;
    case "avYap":if(e._vazgec)e._vazgec();else e.remove();return true;
    case "oyEkran":oyEkranKapat();return true;
    case "scrim":tryCloseSheet();return true;
    case "legal":{const x=e.querySelector('[id="lgX"]');if(x)x.click();else e.classList.remove("open");return true}
    case "admYeni":if(yol==="esc")return false;if(typeof ypGeriTusu==="function")ypGeriTusu();else e.remove();return true;
    case "adm":if(yol==="esc")return false;if(typeof closeAdmin==="function")closeAdmin();else e.classList.remove("open");return true;
    case "chat":
      if($("#emoPanel"))emojiKapat();
      else if($("#araBar"))araKapat();
      else if(SECMOD){SECMOD=false;SECIM.clear();drawChat()}
      else if($("#dzBar"))duzenleBitir();
      else if($("#cvBar"))$("#cvX").click();
      else closeChat();
      return true;
  }
  if(e.classList.contains("ym-ort")){bas("[data-ympv]");return true}
  if(e.classList.contains("ply-ekran")){bas(".ply-web");return true}
  if(!ustZorunlu(e)){if(e.onclick)e.click();if(e.isConnected){const n=e.querySelector(UST_VAZGEC);if(n)n.click()}}
  return true}
// Hikâye izlerken arama gelirse hikâye kapanır, sesi zile karışmaz
{const si0=showIncoming;showIncoming=function(){const r=si0.apply(this,arguments);try{if(CALL.phase==="incoming"&&HKV)hkKapat(true)}catch(e){}return r}}
// Arama ekranı her pencerenin üstünde durur (22 Aralık 2026: şikâyet, GIF, oyun ya da profil penceresi açıkken gelen arama altta kalıyordu,
// cevaplanamıyordu). Tek istisna aramanın kendi izin penceresi: o, aramanın üstünde görünür.
{const mh0=medyaHata;medyaHata=function(){const r=mh0.apply(this,arguments);$("#scrim").classList.add("ar-ust");return r};
 const cu0=closeSheet;closeSheet=function(){$("#scrim").classList.remove("ar-ust");return cu0.apply(this,arguments)};
 const ou0=openSheet;openSheet=function(){$("#scrim").classList.remove("ar-ust");return ou0.apply(this,arguments)}}
