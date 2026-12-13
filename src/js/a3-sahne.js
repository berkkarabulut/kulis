/* ============ SAHNE YOLCULUĞU (13 Aralık 2026) ============
   Kalıcı basamak: Seyirci → Figüran → Oyuncu → Başrol → Yıldız → Usta → Efsane. Puanın adı alkış.
   Alkışı sunucu (sahneDurum) hesaplar; günlük sınırlar var, basamak düşmez. Başkaları sadece basamağın adını görür. */
const SAHNE_AD=["Seyirci","Figüran","Oyuncu","Başrol","Yıldız","Usta","Efsane"];
const SAHNE_KAYNAK=[["gun","Kulis'e uğradığın her gün","Günde bir kez","+10"],["itiraf","İtiraf paylaşmak","Günde en fazla 2 itiraf sayılır","+15"],
  ["sohbet","Yeni biriyle gerçek sohbet","İkiniz de yazınca, en az 6 mesajlık sohbet","+20"],["tepki","İtiraflarına gelen tepkiler","Her tepki 1, bir itiraf için en fazla 30","+1"]];
R.sahne=LS("kulis_sahne",null);
{const puS=putUser;putUser=function(uid,d){const r=puS.apply(this,arguments);try{if(uid&&U[uid]&&d&&typeof d==="object"&&typeof d.sahne==="number")U[uid].sahne=Math.max(0,Math.min(6,d.sahne|0))}catch(e){}return r}}
let SAHNE_SON=0;
function sahneYukle(zorla){
  if(!REMOTE||!KDB.sahneDurum||!R.uid)return;if(!zorla&&Date.now()-SAHNE_SON<10*6e4)return;SAHNE_SON=Date.now();
  KDB.sahneDurum().then(d=>{if(!d)return;R.sahne=d;LSset("kulis_sahne",d);if(state.tab==="ben")render()}).catch(()=>{const ilk=!R.sahneHata;SAHNE_SON=Date.now()-9*6e4;R.sahneHata=true;if(ilk&&state.tab==="ben")render()});
}
function sahneAmpuller(b){return SAHNE_AD.map((_,i)=>`<span class="sh-amp${i<=b?" yan":""}"></span>`).join("")}
function sahneKartHTML(){
  const d=R.sahne;if(!d)return `<button class="sh-kart sh-bos" id="shKart" type="button"><span class="sh-k-ust">Sahne yolculuğun</span><b>${R.sahneHata?"Şu an hesaplanamadı, tekrar denemek için dokun":"Hesaplanıyor…"}</b></button>`;
  const kalan=d.sonraki?d.sonraki-d.alkis:0;
  return `<button class="sh-kart" id="shKart" type="button" aria-label="Sahne yolculuğun: ${SAHNE_AD[d.b]}, ${d.alkis} alkış. Ayrıntılar">
    <span class="sh-k-ust">Sahne yolculuğun · ${d.b+1}. basamak</span>
    <span class="sh-k-orta"><b>${SAHNE_AD[d.b]}</b><small>${d.alkis} alkış${d.sonraki?` · ${SAHNE_AD[d.b+1]}'e ${kalan} kaldı`:" · en üst basamak"}</small></span>
    <span class="sh-amps" aria-hidden="true">${sahneAmpuller(d.b)}</span></button>`;
}
function sahneDetay(){
  const d=R.sahne;if(!d)return;
  openSheet(`<div class="sheet-head"><h2>Sahne yolculuğun</h2><button class="x" id="shX" aria-label="Kapat">${IC.close}</button></div>
    <div class="sh-buyuk"><small>${d.b+1}. basamak</small><b>${SAHNE_AD[d.b]}</b><p>${d.alkis} alkış${d.sonraki?` · ${SAHNE_AD[d.b+1]}'e ${d.sonraki-d.alkis} alkış kaldı`:" · en üst basamaktasın"}</p>
      <div class="sh-amps buyuk" aria-label="7 basamaktan ${d.b+1}'i">${sahneAmpuller(d.b)}</div><div class="sh-uclar"><span>Seyirci</span><span>Efsane</span></div></div>
    <h3 class="sh-bas">Alkış nasıl toplanır</h3>
    <p class="muted" style="font-size:13px;margin:0 0 6px">Günlük sınırlar var, kimse mesaj yağdırarak öne geçemez. Basamağın hiç düşmez.</p>
    <ul class="sh-liste">${SAHNE_KAYNAK.map(([k,a,b,p])=>`<li><span>${a}<small>${b}</small></span><b>${p}</b><em>${(d.parca&&d.parca[k])||0}</em></li>`).join("")}</ul>
    <p class="hint" style="text-align:center;margin-top:12px">Başkaları profilinde sadece basamağının adını görür. Alkış sayın ve ayrıntılar yalnızca sende.</p>`);
  $("#shX").onclick=closeSheet;
}
{const vbS=vBen;vBen=function(){const r=vbS.apply(this,arguments);try{
  if(!REMOTE||!state.me||view.querySelector("#shKart"))return r;sahneYukle();
  const yer=view.querySelector(".pro-btns")||view.querySelector(".pro2 .badges");if(!yer)return r;
  yer.insertAdjacentHTML("afterend",sahneKartHTML());const k=$("#shKart");if(k)k.onclick=()=>{if(!R.sahne){R.sahneHata=false;sahneYukle(true);render();return}try{track("sahne_ac")}catch(e){}sahneDetay()};
}catch(e){}return r}}
{const spS=showProfile;showProfile=function(k){const r=spS.apply(this,arguments);try{
  if(!REMOTE||!k||k==="me"||!U[k]||typeof U[k].sahne!=="number")return r;const bd=$("#sheet .badges");if(!bd||bd.querySelector(".sh-rozet"))return r;
  bd.insertAdjacentHTML("beforeend",`<span class="bd sh-rozet">${SAHNE_AD[U[k].sahne]}</span>`);
}catch(e){}return r}}
setTimeout(()=>{try{sahneYukle()}catch(e){}},8000);
