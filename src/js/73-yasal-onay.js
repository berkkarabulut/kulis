/* ============ YASAL METİN ONAYI ============ */
// Kayıtta onay users/{uid}/private/onay_<YASAL_SURUM> belgesine yazılır (kim, hangi sürüm, sunucu saati).
// Metinler güncellenip YASAL_SURUM değişince, eski sürümü onaylamış üyeye bir kez yeniden onay ekranı çıkar.
const yasalOnayAnahtar=()=>"kulis_onay_"+(KDB&&KDB.uid||"");
function yasalOnayKaydet(){try{localStorage.setItem(yasalOnayAnahtar(),YASAL_SURUM)}catch(e){}}
function yasalOnayKontrol(){
  if(!REMOTE||!window.KDB||!KDB.uid||!KDB.onayVarMi||$("#yoAsk"))return;
  try{if(localStorage.getItem(yasalOnayAnahtar())===YASAL_SURUM)return}catch(e){}
  KDB.onayVarMi(YASAL_SURUM).then(var_=>{if(var_)yasalOnayKaydet();else yasalOnayEkrani()}).catch(()=>{});
}
function yasalOnayEkrani(){
  if($("#yoAsk"))return;
  // "Kulis'te neler yeni" açıksa kaldır (görüldü sayılmaz, sonraki açılışta çıkar): iki pencere üst üste binmesin (21 Ara 2026)
  {const y=$("#ynk");if(y)y.remove()}
  // kendiliğinden açılmış tanıtım penceresi altta kalmasın; onay o günün tek penceresi sayılır (23 Ara 2026)
  if($("#scrim.open")&&$("#sheet .ad-p"))closeSheet();
  popupKullan();
  let ok=false;
  const g=document.createElement("div");g.className="cf-scrim";g.id="yoAsk";g.setAttribute("role","dialog");g.setAttribute("aria-modal","true");g.setAttribute("aria-labelledby","yoBas");
  const ciz=()=>{g.innerHTML=`<div class="cf yo-cf"><h2 id="yoBas">Sözleşmelerimizi güncelledik</h2>
    <p class="muted" style="font-size:14px;margin:6px 0 10px">Kulis'i kullanmaya devam etmek için güncel metinlere göz atıp onaylaman gerekiyor.</p>
    <ul class="yo-list"><li>Güvenlik için Kulis'te yaptığın işlemlerin türü ve saati kaydedilecek (itiraf, yorum, mesaj gibi). Mesajının içi, kime yazdığın ve anonim yazdıklarının sahibi bu kayda girmez.</li><li>Sildiğin sohbetlerin bir kopyası, şikâyet olursa bakılabilsin diye saklanacak. Hesabını silersen kopyalar da silinir.</li><li>Aramalar artık şifreli bir aktarma sunucusundan geçiyor, karşı taraf IP adresini görmüyor. Aramalar yine kaydedilmiyor.</li><li>Kulis Astroloğu'na sorduğun sorular ve cevapları 2 yıl saklanıyor.</li></ul>
    <button class="check" id="yoCk" role="checkbox" aria-checked="${ok}"><span class="bx">${ok?'<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="3"><path d="M5 12.5l4.2 4.2L19 7"/></svg>':""}</span><span style="font-size:14px"><a href="kosullar.html" data-legal="kosullar">Kullanım Koşulları ve Üyelik Sözleşmesi</a>'ni ve <a href="kurallar.html" data-legal="kurallar">Topluluk Kuralları</a>'nı okudum, kabul ediyorum. <a href="gizlilik.html" data-legal="kvkk">KVKK Aydınlatma Metni</a>'ni okudum.</span></button>
    <div style="display:grid;gap:8px;margin-top:14px"><button class="btn wide" id="yoOk" ${ok?"":"disabled"}>Onaylıyorum, devam et</button><button class="btn line wide" id="yoNo">Kabul etmiyorum</button></div></div>`;
    g.querySelector("#yoCk").onclick=e=>{if(e.target.closest("[data-legal]"))return;ok=!ok;ciz()};
    g.querySelector("#yoNo").onclick=hayir;
    const b=g.querySelector("#yoOk");
    b.onclick=()=>{if(!ok)return;b.disabled=true;b.textContent="Kaydediliyor…";
      KDB.onayVer(YASAL_SURUM).then(()=>{yasalOnayKaydet();g.remove();toast("Teşekkürler, onayın kaydedildi");try{track("yasal_onay",{surum:YASAL_SURUM})}catch(e){}})
      .catch(e=>{b.disabled=false;b.textContent="Onaylıyorum, devam et";
        // aynı sürüm daha önce kaydedilmişse (başka cihazdan) belge zaten vardır: yazma reddedilir ama onay yerindedir
        KDB.onayVarMi(YASAL_SURUM).then(v=>{if(v){yasalOnayKaydet();g.remove()}else toast("Onay kaydedilemedi, internet bağlantını kontrol edip tekrar dene")}).catch(()=>toast("Onay kaydedilemedi, internet bağlantını kontrol edip tekrar dene"))})};
  };
  const hayir=()=>{g.innerHTML=`<div class="cf yo-cf"><h2>Onay vermeden devam edilemiyor</h2>
    <p class="muted" style="font-size:14px;margin:6px 0 14px">Güncel metinleri kabul etmeden Kulis'i kullanamazsın. Kabul etmiyorsan hesabını silebilirsin. Sorun yaşadığın bir madde varsa <a href="mailto:${CONTACT_EMAIL}">${CONTACT_EMAIL}</a> adresine yazabilirsin.</p>
    <div style="display:grid;gap:8px"><button class="btn wide" id="yoGeri">Metinlere geri dön</button><button class="btn line wide" id="yoSil">Hesabımı silmek istiyorum</button></div></div>`;
    g.querySelector("#yoGeri").onclick=ciz;
    g.querySelector("#yoSil").onclick=()=>{g.remove();confirmDeleteAccount();
      // silmekten vazgeçerse onay ekranı geri gelsin
      const bk=setInterval(()=>{if(!$("#delY")){clearInterval(bk);if(window.KDB&&KDB.uid)yasalOnayKontrol()}},600)};
  };
  ciz();document.body.appendChild(g);
}
