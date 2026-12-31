/* ============ MESAJLAR KİLİDİ (27 Aralık 2026) ============
   İstek (Berk): "itiraf atıp silen ve mesajlaşanlar var, onları engelle", "itiraf atmazsa mesajlaşma ekranını kullanamaz".
   İtiraf kapısı kapalı olan üye (96-itiraf-kapisi.js: hiç yazmamış ya da silmiş) Mesajlar'da sohbetleri yerine "itiraf yaz" ekranını görür,
   sohbet ve istek hiçbir yoldan açılmaz. Sohbetler silinmez, itiraf yazınca geri gelir. Karşı tarafa bir şey söylenmez.
   Kulis Destek Ekibi ve "Bize anlat" açık kalır: yardım istemek itiraf şartına bağlı değil.
   Bu dosya en sonda durmalı: vMesajlar ve openChat'i saran bütün parçaların dışında kalır. */
function mkKapali(){try{return !!state.me&&itirafKapisiKapali()}catch(e){return false}}
function mkCiz(){
  const n=istekListesi().length,sil=REMOTE&&itkSilmis();
  view.innerHTML=`<h1 class="h2s">Mesajlar</h1>
   <div class="itk mk-kilit" id="mkKilit"><div class="cf-ic">${IC.lock}</div><h2>${sil?"Yayında itirafın kalmadı":"Önce bir itiraf yaz"}</h2>
   <p class="muted">${!sil&&n?`${n} kişi sana yazmak istiyor. Okuyup cevaplamak için önce bir itiraf yaz.`:"Mesajlaşmak için yayında bir itirafın olmalı."} ${state.chats.length?"Sohbetlerin duruyor, itiraf yazınca geri açılır. ":""}İstersen anonim yaz, kimse senin olduğunu bilmez.</p>
   <button class="btn gold wide" type="button" id="mkYaz">İtirafımı yaz</button></div>
   ${REMOTE&&R.ekip?`<button class="row ekip-row" id="ekipRow"><span class="av ekip-av" style="width:46px;height:46px">🛡️</span><span class="t"><b>Kulis Destek Ekibi</b><div>${R.ekip.lastStaff?"":"Sen: "}${esc(R.ekip.last||"")}</div></span><span class="meta">${R.ekip.userUnread?'<span class="dot"></span>':""}</span></button>`:""}
   ${kdAcik()?`<button class="row istek-row kd-row" id="kdRow" type="button"><span class="istek-ic">${KD_IC}</span><span class="t"><b>Bize anlat</b><div>Canını sıkan biri varsa ekibe yaz</div></span><span class="meta"><span class="istek-ok">${IC.chev}</span></span></button>`:""}`;
  $("#mkYaz").onclick=()=>showConfess();
  const e=$("#ekipRow");if(e)e.onclick=openEkip;
  const k=$("#kdRow");if(k)k.onclick=()=>showBizeAnlat();
}
{const vm=vMesajlar;vMesajlar=function(){if(!mkKapali())return vm.apply(this,arguments);mkCiz();if(pcMi())pcGuncelle()}}
{const oc=openChat;openChat=function(){if(!mkKapali())return oc.apply(this,arguments);itkPencere("sohbet")}}
{const si=showIstekler;showIstekler=function(){if(!mkKapali())return si.apply(this,arguments);itkPencere("sohbet")}}
// kilit değişince: açık sohbet kapanır, ekran yeniden çizilir
function mkDegisti(){try{
  if(mkKapali()&&openIdx>=0)closeChat();
  if(state.tab==="mesajlar")render();else itkYenile();
}catch(e){console.warn("mesajKilidi",e)}}
{const y=itkYenile;itkYenile=function(){const r=y.apply(this,arguments);try{if(state.tab==="mesajlar"&&!!$("#mkKilit")!==mkKapali()){if(mkKapali()&&openIdx>=0)closeChat();render()}}catch(e){}return r}}
if(REMOTE){const g=remoteEnterApp;remoteEnterApp=function(){const r=g.apply(this,arguments);try{
  if(KDB.listenItirafDurum&&KDB.uid){const u=KDB.uid;KDB.listenItirafDurum(v=>{if(KDB.uid!==u)return;const yeni=v===true?u:false,hic=v==="hic"?u:false;if(ITK.silmis===yeni&&ITK.hic===hic)return;ITK.silmis=yeni;ITK.hic=hic;if(!yeni&&!hic)ITK.durum=null,ITK.sor=false;mkDegisti()})}
}catch(e){console.warn("mesajKilidi",e)}return r}}
