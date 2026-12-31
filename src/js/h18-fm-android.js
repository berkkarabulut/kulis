/* ============ KULİS FM: ANDROID UYGULAMASINDA KİLİT EKRANI (30 Aralık 2026) ============
   Android arka plandaki uygulamayı bir süre sonra donduruyor, radyo susuyordu. Uygulamanın yeni sürümü (KulisRadyo.java) radyo çalarken
   telefona "müzik çalıyor" der; bildirimde ve kilit ekranında Kulis FM oynatıcısı çıkar. Eski sürümde ve tarayıcıda bu dosya hiçbir şey yapmaz.
   Durum: 2 çalıyor, 1 duraklatıldı (kilit ekranından ya da telefon araya girince; oradan yeniden başlatılabilir), 0 kapandı.
   YouTube kanalında çalışmaz: orada ses arka planda zaten durur. */
const FMA={son:-1,bekle:false};
const fmaVar=()=>{try{return !!window.KulisEkran&&typeof window.KulisEkran.radyo==="function"}catch(e){return false}};
function fmaDurum(){
  const k=fmKanal();if(!k||k.yt)return 0;
  if(FM.caliyor||FM.yukleniyor){FMA.bekle=false;return 2}
  return FMA.bekle||(FM.ses&&FM.ses.getAttribute("src"))?1:0;
}
function fmaYaz(){
  if(!fmaVar())return;const d=fmaDurum();if(d===FMA.son)return;FMA.son=d;
  try{window.KulisEkran.radyo(d,d?String((fmKanal()||{}).alt||""):"")}catch(e){}
}
{const c=fmCiz;fmCiz=function(){const r=c.apply(this,arguments);fmaYaz();return r}}
// bildirimden, kilit ekranından, kulaklıktan gelen tuşlar
window.kulisRadyoKomut=k=>{
  if(k==="cal"){if(!(FM.caliyor||FM.yukleniyor))fmCal()}
  else if(k==="dur"){if(FM.caliyor||FM.yukleniyor){FMA.bekle=true;fmDurdur()}}
  else if(k==="kapat"){FMA.bekle=false;fmDurdur()}
};
fmaYaz();// sayfa yenilendiyse önceki sayfadan kalan bildirim kalksın
