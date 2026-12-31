/* ============ YAŞADIĞIN ŞEHİR (31 Aralık 2026) ============
   Yeni üye kayıtta (cinsiyet ekranı) seçmeden geçemez (Berk, 31 Aralık); eski üye Profili düzenle'de seçer, seçilen şehir değişir ama boşaltılamaz.
   "Profilimde gözüksün" işareti kapalı gelir.
   Asıl kayıt uyeSehir/{uid} {il, gor}: sahibi ve yönetim okur. Herkesin okuduğu users.sehir sadece "gözüksün" denirse dolar.
   Kaydetme 20-fotograf.js'teki commit ile olur; etiketler a7-profilim.js ve b4-profil-yeni.js'te. */
const sehirTemiz=v=>typeof v==="string"&&DOGUM_IL.includes(v)?v:"";
const SHR={uid:null,v:null,is:null};
const sehrim=()=>SHR.uid===R.uid&&SHR.v||{il:"",gor:false};
// kendi kaydı oturumda bir kez okunur; okunamazsa sonraki açılışta yeniden denenir
function sehirYukle(){
  if(!REMOTE||!R.uid||typeof KDB==="undefined"||!KDB.sehirOku)return Promise.resolve(false);
  if(SHR.uid===R.uid&&SHR.v)return Promise.resolve(true);
  if(SHR.is&&SHR.isUid===R.uid)return SHR.is;
  const u=SHR.isUid=R.uid;
  return SHR.is=Promise.resolve().then(()=>KDB.sehirOku()).then(d=>{if(u!==R.uid)return false;if(SHR.uid!==u||!SHR.v){SHR.uid=u;SHR.v={il:sehirTemiz(d&&d.il),gor:!!(d&&d.gor)}}return true}).catch(e=>{console.warn("sehir",e&&(e.code||e.message));return false}).then(r=>{SHR.is=null;return r});
}
function sehirYaz(x){const eski=sehrim(),u=R.uid;SHR.uid=u;SHR.v={il:x.il,gor:!!x.il&&x.gor};
  return KDB.sehirKaydet(SHR.v).catch(e=>{if(R.uid===u)SHR.v=eski;throw e})}
{const puS=putUser;putUser=function(uid,d){const r=puS.apply(this,arguments);try{if(uid&&U[uid]&&d&&typeof d==="object"&&"sehir" in d)U[uid].sehir=sehirTemiz(d.sehir)}catch(e){}return r}}
{const vbS=vBen;vBen=function(){const r=vbS.apply(this,arguments);try{if(REMOTE&&state.me&&!SHR.v)sehirYukle().then(ok=>{if(ok&&state.tab==="ben"&&!$("#scrim").classList.contains("open"))render()})}catch(e){}return r}}
// kayıt bitince: hesap açıldıktan sonra yazılır, yazılamazsa bir kez daha dener. Kaydı hiçbir durumda bozmaz; olmazsa Profilim'de "Şehrini seç" kalır
function sehirKayitta(t){if(!t||!sehirTemiz(t.il))return;const x={il:t.il,gor:!!t.gor},u=R.uid;
  sehirYaz(x).catch(()=>new Promise(r=>setTimeout(r,4000)).then(()=>{if(R.uid===u&&!sehrim().il)return sehirYaz(x)})).catch(e=>{console.warn("sehir-kayit",e);reportError("kayıt sonrası şehir: "+String(e&&(e.code||e.message)||e).slice(0,200),"kayit")})}
// Profili düzenle ve kayıttaki bölüm. t: taslak {il, gor}
const sehirBolum=t=>`<div class="ed-sec" id="secSehir"><div class="ed-h"><b>Yaşadığın şehir</b></div>
    <select id="shIl" class="dg-in" style="margin-top:0" aria-label="Yaşadığın şehir"><option value=""${sehrim().il?" disabled":""}>Seç</option>${DOGUM_IL.map(x=>`<option${x===t.il?" selected":""}>${x}</option>`).join("")}</select>
    <button type="button" class="set-row" id="shGor" role="switch" aria-checked="${!!(t.il&&t.gor)}" style="border-bottom:0;margin-top:4px;${t.il?"":"display:none"}"><span><b>Profilimde gözüksün</b><small id="shNot">${sehirNot(t)}</small></span><i class="tgl"><i></i></i></button></div>`;
const sehirNot=t=>t.gor?"Profiline bakan herkes şehrini görür.":"Kapalıyken diğer üyeler görmez, sadece Kulis yönetimi görür.";
function sehirBagla(t,degisti,yeni){
  const s=$("#shIl"),g=$("#shGor");if(!s||!g)return;
  const ciz=()=>{s.value=t.il;g.style.display=t.il?"":"none";g.setAttribute("aria-checked",!!(t.il&&t.gor));$("#shNot").textContent=sehirNot(t)};
  s.onchange=()=>{t.il=sehirTemiz(s.value);if(!t.il)t.gor=false;t.el=true;ciz();degisti()};
  g.onclick=()=>{t.gor=!t.gor;t.el=true;ciz();degisti()};
  // kayıt daha okunmadıysa okununca yerine oturur; üye o arada seçtiyse onunki kalır
  if(!yeni&&(!SHR.v||SHR.uid!==R.uid)){s.disabled=true;sehirYukle().then(ok=>{if(!s.isConnected)return;if(!ok){s.title="Şu an okunamadı";return}if(!t.el)Object.assign(t,sehrim());s.disabled=false;ciz();degisti()})}
}
