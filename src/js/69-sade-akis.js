/* ============ SADE AKIŞ (9 Aralık 2026) ============
   Amaç: telefonu açan kişi ilk bakışta itiraf görsün.
   - Burç kartı akıştan çıktı; üst barda kendi düğmesi var (Görünüm düğmesinin yeri, Görünüm Profilim'de duruyor).
   - Haftanın itirafı büyük kart yerine tek satır.
   - Kategori satırı ve arama kutusu şimdilik gizli (itiraf az, filtreler boş görünüyordu). İtirafların üstündeki etiketler duruyor.
     "Cevapları gör" gibi bir yerden kategoriye girilirse üstte "Tüm itiraflar" dönüş düğmesi çıkar.
   - "Ana ekrana ekle" kutusu ilk 20 saat çıkmaz. */

// burç akıştan çıktı
dailyCard=function(){return ""};

// haftanın itirafı: tek satır
haftaninKart=function(){
  const h=R.haftanin;if(!h||!h.pid||!h.t)return "";
  const ts=h.ts||0;if(ts&&Date.now()-ts>8*864e5)return "";
  return `<div class="hk-ince" data-hk="${esc(h.pid)}" role="button" tabindex="0" aria-label="Haftanın itirafını aç"><span class="hk-tac" aria-hidden="true">👑</span><span class="hk-m"><small>Haftanın ${esc(h.unvan||"İtiraf Yıldızı")} · ${h.anon?"Anonim":esc(h.n||"")}</small><b>“${esc(h.t)}”</b></span><span class="hk-ok" aria-hidden="true">${IC.chev}</span></div>`;
};

// 12 Aralık 2026: Berk'in isteğiyle "Haftanın İtiraf Kralı/Kraliçesi" satırı ana sayfadan kaldırıldı.
haftaninKart=function(){return ""};

// ana ekrana ekle: ilk 20 saat gösterme
{const ibSade=instBanner;instBanner=function(){
  try{let f=+localStorage.getItem("kulis_ilk_gorus")||0;if(!f){f=Date.now();localStorage.setItem("kulis_ilk_gorus",String(f))}if(Date.now()-f<20*36e5)return ""}catch(e){}
  return ibSade();
}}

// kategori satırı ve arama: gizli; kategorideyken dönüş düğmesi
{const vAkisSade=vAkis;vAkis=function(){vAkisSade();try{
  const v=$("#view");if(!v)return;
  const cats=v.querySelector(".cats");
  if(cats){
    if(state.cat==="hepsi")cats.remove();
    else{const ad=(CATS.find(c=>c[0]===state.cat)||[0,""])[1];
      cats.outerHTML=`<div class="kat-geri"><button class="kat-geri-b" data-cat="hepsi" type="button">${IC.back}Tüm itiraflar</button><b>${esc(ad)}</b></div>`}
  }
  const ara=$("#araK");if(ara&&!(typeof ARA==="string"&&ARA))ara.remove();
}catch(e){}}}

// üst bardaki burç düğmesi
function burcDugmesi(){
  const b=$("#topBurc");if(!b)return;
  const me=state.me,z=me&&Z[me.s];
  b.hidden=!z;
  if(z){const g=b.querySelector(".burc-g");if(g&&g.textContent!==z.g)g.textContent=z.g;b.setAttribute("aria-label",z.n+" burç yorumu");b.title=z.n+" burç yorumu"}
}
document.addEventListener("click",e=>{if(!e.target.closest("#topBurc"))return;if(!state.me||!Z[state.me.s])return;track("burc_ust");showDaily()});
{const rnBurc=render;render=function(){const r=rnBurc.apply(this,arguments);try{burcDugmesi()}catch(e){}return r}}

// günün sorusu: tek satır (soru + Cevapla); cevap varsa altta küçük "N cevabı gör"
qCard=function(){
  if(!state.me)return "";const q=todayQ();
  const n=allPosts().filter(p=>p.cat==="soru"&&p.q===q.t).length;
  const ks=typeof kulisSaatiAcik==="function"&&kulisSaatiAcik();
  return `<div class="qc qc-tek${ks?" qc-canli":""}"><div class="qc-tek-m"><small>${ks?`<span class="ks-nokta"></span>Kulis Saati · herkes burada`:"Günün sorusu"}${n?` · <button class="qc-see qc-tek-see" data-cat="soru">${n} cevabı gör</button>`:""}</small><b>${esc(q.t)}</b></div><button class="btn sm" id="qcGo">Cevapla</button></div>`;
};

// "Kulis'e hoş geldin" listesi akışta gösterilmez (Berk istemedi, 8 Aralık). İlk adım sayaçları yönetici hunisi için saymaya devam eder.
ilkKart=function(){
  if(!state.me||(typeof MSF!=="undefined"&&MSF.on))return;
  try{ilkDurum()}catch(e){}
  const k=$("#ilkKart");if(k)k.remove();
};
