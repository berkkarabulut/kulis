/* ============ KULİS FM · YAKINDA (11 Aralık 2026) ============
   Akışın üstünde ince bir "Kulis FM · Çok yakında" şeridi. Dokununca ne olacağını anlatan pencere açılır.
   "Açılınca haber ver" bu cihazda işaretlenir (kulis_fm_haber); yayın açılınca duyuruyla herkese bildirilecek.
   Şerit kapatılırsa 5 gün görünmez. Yayın başlayınca bu dosya gerçek oynatıcıyla değişecek. */
const FM_IC='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="8" width="18" height="12" rx="2.5"/><path d="M7 8l9-5"/><circle cx="15.5" cy="14" r="2.6"/><path d="M6.5 12.5h4M6.5 15.5h4"/></svg>';
function fmSeritGoster(){try{return Date.now()>(+localStorage.getItem("kulis_fm_kapat")||0)}catch(e){return true}}
function fmSeritHTML(){
  return `<div class="fm-serit" id="fmSerit" role="button" tabindex="0" aria-label="Kulis FM, çok yakında. Ayrıntılar için dokun">
    <span class="fm-ik">${FM_IC}</span>
    <span class="fm-m"><span class="fm-rozet">ÇOK YAKINDA</span><b>Kulis FM</b><small>Gecenin sesi: itiraflar ve istek parçalar</small></span>
    <button class="fm-x" id="fmX" aria-label="Şeridi gizle">${IC.close}</button></div>`}
function fmPencere(){
  const haber=LS("kulis_fm_haber",false);track("fm_yakinda_ac");
  openSheet(`<div class="fm-p">
    <span class="fm-p-ik">${FM_IC}</span>
    <span class="fm-rozet">ÇOK YAKINDA</span>
    <h2>Kulis FM</h2>
    <p class="fm-p-alt">Gece olunca Kulis'te bir radyo açılacak. Dokun, sadece dinle. Herkes aynı anda aynı şarkıyı duyar, aynı itirafa kulak verir.</p>
    <ul class="fm-l">
      <li><b>Gecenin şarkıları</b><span>Gece yarısına yakışan, eşlik etmelik parçalar</span></li>
      <li><b>İtirafın yayında</b><span>Sen gönderirsen, sadece takma adınla okunur. Adın hiç geçmez.</span></li>
      <li><b>İstek parça</b><span>Birine şarkı armağan et, o bilir</span></li>
      <li><b>Canlı sohbet</b><span>Yayında konuşulanlara sen de katıl</span></li>
    </ul>
    <button class="btn wide" id="fmHaber" ${haber?"disabled":""}>${haber?"Haber vereceğiz ✓":"Açılınca haber ver"}</button>
    <p class="hint" style="text-align:center;margin-top:10px">Yayın saatlerini ilk sen öğren.</p></div>`);
  const b=$("#fmHaber");if(b&&!haber)b.onclick=()=>{LSset("kulis_fm_haber",true);track("fm_haber_ver");b.disabled=true;b.textContent="Haber vereceğiz ✓";toast("Tamam! Kulis FM açılınca ilk sen duyacaksın")};
}
function fmSeritEkle(){try{
  if(state.tab!=="akis"||!fmSeritGoster()||$("#fmSerit"))return;const v=$("#view");if(!v)return;
  const yer=v.querySelector(".hk-ince")||v.querySelector(".qc");
  const d=document.createElement("div");d.innerHTML=fmSeritHTML();const el=d.firstElementChild;
  if(yer&&yer.parentNode===v)yer.after(el);else v.prepend(el);
  el.onclick=e=>{if(e.target.closest("#fmX")){e.stopPropagation();try{localStorage.setItem("kulis_fm_kapat",String(Date.now()+5*864e5))}catch(x){}el.remove();track("fm_serit_kapat");return}fmPencere()};
  el.onkeydown=e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();fmPencere()}};
}catch(e){}}
{const vAkisFm=vAkis;vAkis=function(){vAkisFm();fmSeritEkle()}}
// ilk açılışta akış bu dosyadan önce çizilmiş olabilir
setTimeout(fmSeritEkle,0);
