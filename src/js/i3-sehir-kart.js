/* ============ "NEREDE YAŞIYORSUN?" KARTI (31 Aralık 2026) ============
   Şehrini seçmemiş eski üyeye Kulis'e girince alttan kart çıkar. Bildirim ve mail gitmez.
   - Zorunlu (Berk, 31 Aralık 14:27: "şimdi değile tıklamasın, mecbur tutuyoruz"): çarpısı yok; dışına dokunmak, aşağı çekmek ve geri tuşu kapatmaz.
     Şehrini göstermek istemeyen "Profilimde gözüksün"ü kapalı bırakır.
   - Tek istisna: kayıt hata verirse "Sonra dene" çıkar ve kart kapanabilir, yoksa üye bağlantı ya da sunucu yüzünden Kulis'e giremez. 10 dakika sonra ya da sonraki girişte yeniden sorar.
   - Açık sohbeti, aramayı, pencereyi, yazı yazanı bölmez. Yılbaşı perdesi ya da doğum günü ekranı bekleyen üyede önce onlar çıkar.
   - Bildirim izni sorulacak üyede önce o sorulur (55-bildirim-iste.js, 20 saniye boş ekran bekler), kapanınca bu kart çıkar. 45 saniyede sorulmadıysa beklenmez.
   Seçim ve kayıt a2b-sehir.js'te. Test: tests/site/sehir-kart.mjs */
const SHK={bos:0,ara:0,bld:0,is:false,t:0};
// otomatik testlerde kendiliğinden çıkmaz, yoksa öteki testlerin tıkladığı yeri örter (b1-yenilikler.js ile aynı yol)
const shkTest=()=>{try{return !!navigator.webdriver&&localStorage.getItem("kulis_shk_test")!=="1"}catch(e){return false}};
function shkPerdeVar(){const s=Date.now(),g=hkGorOku();return s>=YY_BAS&&s<YY_SON&&!g.has(YY_ID)||!!(state.me&&dguBugun(state.me.b,s)&&!g.has(dguId(s)))}
async function shkBildirimVar(){
  if(!R.pushOk||bldOto()||bldElleKapali()||LS("kulis_push_sor",0)>=Date.now())return false;
  if(!SHK.bld)SHK.bld=Date.now();if(Date.now()-SHK.bld>45e3)return false;
  try{return (IS_CAP&&R.bldIzin?R.bldIzin:await bldIzin())==="sor"}catch(e){return false}}
function sehirKarti(){
  const t={il:"",gor:false};let olmadi=false;track("sehir_kart",{o:"gordu"});
  openSheet(`<h3>Nerede yaşıyorsun?</h3><p class="muted" style="margin:6px 0 14px;line-height:1.5">Kulis'e ekleyeceğimiz yeni özellikleri planlıyoruz. Hangi şehirde kaç kişi olduğumuzu bilirsek işimiz kolaylaşır. Şehrini profilinde gösterip göstermemek sana kalmış.</p>
    ${sehirBolum(t)}
    <div class="ed-foot"><button type="button" class="btn line" style="flex:1;display:none" id="shkSonra">Sonra dene</button><button type="button" class="btn" style="flex:1" id="shkOk" disabled>Kaydet</button></div>`);
  const ok=$("#shkOk"),x=$("#sheet .sh-kb");if(x)x.style.display="none";sheetGuard=()=>!olmadi;
  const kapat=()=>{SHK.ara=Date.now()+6e5;closeSheet()};
  sehirBagla(t,()=>{ok.disabled=!t.il},true);
  $("#shkSonra").onclick=()=>{track("sehir_kart",{o:"olmadi"});kapat()};
  ok.onclick=()=>{if(!t.il||ok.disabled)return;ok.disabled=true;ok.textContent="Kaydediliyor…";
    // bağlantı yokken kayıt cevap vermeden bekler: 12 saniye sonra kart kapanabilir olur
    Promise.race([sehirYaz({il:t.il,gor:t.gor}),new Promise((_,r)=>setTimeout(()=>r({code:"unavailable"}),12e3))]).then(()=>{track("sehir_kart",{o:"kaydetti"});if(ok.isConnected)closeSheet();toast("Şehrin kaydedildi, teşekkürler");if(state.tab==="ben")render()})
      .catch(e=>{toast("Şehrin kaydedilemedi. "+hataNeden(e));if(ok.isConnected){olmadi=true;SHK.ara=Date.now()+6e5;if(x)x.style.display="";$("#shkSonra").style.display="";ok.disabled=false;ok.textContent="Kaydet"}})};
}
function shkBak(){
  const s=Date.now();if(SHK.is||s<SHK.ara||!REMOTE||!R.uid||!state.me||shkTest())return;
  // ekran 8 saniye boş kalmadan çıkmaz: üye önce akışı görsün, başka pencere yeni kapandıysa üst üste binmesin
  if(!dguUygun()||shkPerdeVar()){SHK.bos=0;return}
  if(!SHK.bos){SHK.bos=s;return}if(s-SHK.bos<8000||!SNK.son&&s-SHK.bos<12000)return;
  if(sehrim().il){clearInterval(SHK.t);return}
  SHK.is=true;const u=R.uid;
  Promise.all([sehirYukle(),shkBildirimVar()]).then(([ok,bld])=>{SHK.is=false;if(bld)return;if(!ok){SHK.bos=Date.now()+6e4;return}
    if(u!==R.uid)return;if(sehrim().il){clearInterval(SHK.t);return}
    if(!dguUygun()){SHK.bos=0;return}sehirKarti()});
}
SHK.t=setInterval(()=>{try{shkBak()}catch(e){console.warn("sehir-kart",e)}},1500);
