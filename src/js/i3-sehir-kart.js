/* ============ "NEREDE YAŞIYORSUN?" KARTI (31 Aralık 2026) ============
   Site sahibi: "onlara şimdi yolla, bildirim gitmesin". Şehrini seçmemiş eski üyeye Kulis'e girince alttan kart çıkar.
   - En fazla 2 kez: ilk girişte, seçmeden kapatana 7 gün sonra bir daha. Bildirim ve mail gitmez.
   - Açık sohbeti, aramayı, pencereyi, yazı yazanı bölmez. Yılbaşı perdesi ya da doğum günü ekranı bekleyen üyede önce onlar çıkar.
   - Çıktığı gün, izlenen hikâyeler listesine (hk) "shr-<gün>" diye yazılır: öbür cihazda baştan sayılmaz.
   Seçim ve kayıt a2b-sehir.js'te. Test: tests/site/sehir-kart.mjs */
const SHK={bos:0,is:false,t:0},SHK_ARA=7,SHK_KEZ=2;
const shkGun=()=>Math.floor((Date.now()+108e5)/864e5);// Türkiye günü
const shkGunler=()=>[...hkGorOku()].filter(x=>/^shr-\d+$/.test(x)).map(x=>+x.slice(4)).sort((a,b)=>a-b);
function shkSira(){const g=shkGunler();return g.length<SHK_KEZ&&(!g.length||shkGun()-g[g.length-1]>=SHK_ARA)}
// otomatik testlerde kendiliğinden çıkmaz, yoksa öteki testlerin tıkladığı yeri örter (b1-yenilikler.js ile aynı yol)
const shkTest=()=>{try{return !!navigator.webdriver&&localStorage.getItem("kulis_shk_test")!=="1"}catch(e){return false}};
function shkPerdeVar(){const s=Date.now(),g=hkGorOku();return s>=YY_BAS&&s<YY_SON&&!g.has(YY_ID)||!!(state.me&&dguBugun(state.me.b,s)&&!g.has(dguId(s)))}
function sehirKarti(){
  const t={il:"",gor:false};hkGorYaz("shr-"+shkGun());track("sehir_kart",{o:"gordu",n:shkGunler().length});
  openSheet(`<h3>Nerede yaşıyorsun?</h3><p class="muted" style="margin:6px 0 14px;line-height:1.5">Kulis'e ekleyeceğimiz yeni özellikleri planlıyoruz. Hangi şehirde kaç kişi olduğumuzu bilirsek işimiz kolaylaşır.</p>
    ${sehirBolum(t)}
    <div class="ed-foot"><button type="button" class="btn line" style="flex:1" id="shkSonra">Şimdi değil</button><button type="button" class="btn" style="flex:1" id="shkOk" disabled>Kaydet</button></div>`);
  const ok=$("#shkOk");sehirBagla(t,()=>{ok.disabled=!t.il},true);
  $("#shkSonra").onclick=()=>{track("sehir_kart",{o:"sonra"});closeSheet()};
  ok.onclick=()=>{if(!t.il||ok.disabled)return;ok.disabled=true;ok.textContent="Kaydediliyor…";
    sehirYaz({il:t.il,gor:t.gor}).then(()=>{track("sehir_kart",{o:"kaydetti"});if(ok.isConnected)closeSheet();toast("Şehrin kaydedildi, teşekkürler");if(state.tab==="ben")render()})
      .catch(e=>{toast("Şehrin kaydedilemedi. "+hataNeden(e));if(ok.isConnected){ok.disabled=false;ok.textContent="Kaydet"}})};
}
function shkBak(){
  const s=Date.now();if(SHK.is||!REMOTE||!R.uid||!state.me||shkTest())return;
  // ekran 8 saniye boş kalmadan çıkmaz: üye önce akışı görsün, başka pencere yeni kapandıysa üst üste binmesin
  if(!dguUygun()||shkPerdeVar()){SHK.bos=0;return}
  if(!SHK.bos){SHK.bos=s;return}if(s-SHK.bos<8000||!SNK.son&&s-SHK.bos<12000)return;
  if(sehrim().il||!shkSira()){clearInterval(SHK.t);return}
  SHK.is=true;const u=R.uid;
  sehirYukle().then(ok=>{SHK.is=false;if(!ok){SHK.bos=Date.now()+6e4;return}
    if(u!==R.uid)return;if(sehrim().il){clearInterval(SHK.t);return}
    if(!dguUygun()){SHK.bos=0;return}clearInterval(SHK.t);sehirKarti()});
}
SHK.t=setInterval(()=>{try{shkBak()}catch(e){console.warn("sehir-kart",e)}},1500);
