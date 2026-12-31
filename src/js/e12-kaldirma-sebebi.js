/* ============ İÇERİK KALDIRILINCA SEBEBİYLE HABER (23 Aralık 2026) ============
   İstek (Berk): "Kulis'te itirafı silinince kullanıcıya bildirim gitmiyor. Bu gibi şeylerde bildirim gitsin ve sebebini okuyabilsin."
   - Ekip bir itirafı, yorumu, mesajı, gerçek fotoğrafı ya da astrolog sorusunu kaldırırken sebep seçer (kaldirSor). Sebepsiz kaldırılamaz.
   - Silmeyi ve bildirimi sunucu birlikte yapar (functions/index.js icerikKaldir). Anonim yazının sahibi ekibe söylenmez.
   - Üye bildirime dokununca sebebi, ekibin notunu ve kaldırılan yazısını okur (kaldirmaDetay). Kilit ekranında sebep yazmaz.
   Sebep listesi sunucudaki KALDIR_SEBEP ile aynı olmalı (tests/sunucu/kaldirma.cjs karşılaştırır). */
const KAL_SEBEP=[["taciz","Taciz ya da rahatsız etme"],["tehdit","Tehdit ya da şantaj"],["cinsel","Cinsel içerik"],["ifsa","Başkasını ifşa etme"],["iletisim","İletişim bilgisi paylaşma"],["hakaret","Hakaret ya da nefret söylemi"],["para","Para ya da kişisel bilgi isteme"],["sahte","Sahte hesap ya da dolandırıcılık"],["reklam","Spam ya da reklam"],["uyus","Uyuşturucuya özendirme"],["yas","18 yaşından küçük olabilir"],["cocuk","Çocuk güvenliği"],["diger","Topluluk Kuralları'na uymuyor"]];
// Silinen yazının sahibine giden hazır metinler (27 Aralık 2026, Berk'in onayladığı liste). Sebep seçilince kutuya kendiliğinden gelir.
const KAL_METIN={taciz:"karşınızdaki kişiyi rahatsız eden ifadeler içerdiği için kaldırdık.",tehdit:"tehdit sayılan ifadeler içerdiği için kaldırdık.",cinsel:"uygunsuz cinsel içerik olduğu için kaldırdık.",ifsa:"başka birinin kişisel bilgilerini içerdiği için kaldırdık. Bu bilgileri çıkarıp yeniden paylaşabilirsiniz.",iletisim:"telefon numarası ya da sosyal medya hesabı içerdiği için kaldırdık. Bu bilgileri çıkarıp yeniden paylaşabilirsiniz.",hakaret:"hakaret içerdiği için kaldırdık. Saygılı bir dille yeniden yazabilirsiniz.",para:"para ya da kişisel bilgi istendiği için kaldırdık.",sahte:"başka birine ait olduğu için kaldırdık. Kendi fotoğrafınızı ve bilgilerinizi ekleyebilirsiniz.",reklam:"reklam içerdiği için kaldırdık.",uyus:"uyuşturucuya özendirdiği için kaldırdık.",yas:"18 yaş kuralımıza uymadığı için kaldırdık.",cocuk:"çocuk güvenliği kurallarımıza aykırı olduğu için kaldırdık.",diger:"Topluluk Kuralları'mıza uymadığı için kaldırdık. Kurallara uygun şekilde yeniden paylaşabilirsiniz."};
const KAL_NE={itiraf:"itirafınızı",anonItiraf:"anonim itirafınızı",yorum:"yorumunuzu",anonYorum:"anonim yorumunuzu",mesaj:"mesajınızı",foto:"gerçek fotoğrafınızı",astro:"astroloğa sorduğunuz soruyu",profil:"profilinizdeki hakkında yazısını"};
const EKIP_IMZA="Kulis Destek Ekibi",imzaKoy=t=>{const g=imzasiz(t);return g?g+"\n\n"+EKIP_IMZA:""},imzasiz=t=>String(t||"").replace(/\s*Kulis Destek Ekibi\.?\s*$/,"").trim();
const kalMetin=(sebep,ne)=>KAL_METIN[sebep]?imzaKoy(`Merhaba, ${ne||KAL_NE.itiraf} ${KAL_METIN[sebep]}`):"";
const KAL_TUR={itiraf:"İtiraf",yorum:"Yorum",mesaj:"Seçilen mesajlar",foto:"Gerçek fotoğraf",astro:"Soru",profil:"Hakkında yazısı"};
// şikâyetin ya da banın sebebinden hazır seçim. Emin olunmayanlarda boş kalır, ekip kendisi seçer.
function kalSebepBul(t){t=lowTR(String(t||""));
  return /istismar|çocuk güv/.test(t)?"cocuk":/taciz|rahatsız|zorba/.test(t)?"taciz":/tehdit|şantaj/.test(t)?"tehdit":/cinsel|müstehcen/.test(t)?"cinsel":/ifşa|kişisel bilgilerini/.test(t)?"ifsa":/iletişim/.test(t)?"iletisim":/hakaret|nefret/.test(t)?"hakaret":/sahte|dolandır/.test(t)?"sahte":/para /.test(t)?"para":/spam|reklam/.test(t)?"reklam":/uyuşturucu/.test(t)?"uyus":/18 yaş|reşit/.test(t)?"yas":""}
// Sebep penceresi: {sebep,metin} döner, vazgeçilirse null. Akışta itiraf ve yorum silerken açılır; şikâyetten silme panelin kendi penceresinde (gec/karar.js).
function kaldirSor(o){o=o||{};return new Promise(res=>{
  let sebep=o.sebep||"",el=false;const ad=KAL_TUR[o.tur]||"İçerik",ne=o.ne||KAL_NE[o.tur],w=document.createElement("div");w.className="ym-ort kal-ort";
  w.innerHTML=`<div class="ym-pen kal-pen" role="dialog" aria-modal="true" aria-labelledby="kalB"><h3 id="kalB">${ad} neden kaldırılıyor?</h3>
    <p>Yazan üyeye aşağıdaki metin gider. Kimin kaldırdığı ve kimin şikâyet ettiği yazmaz. ${o.tur==="mesaj"?"Mesajlar":ad} geri getirilemez.</p>
    <div class="ym-ban-k" id="kalS">Sebep</div><div class="sik-cips kal-cips" role="radiogroup" aria-labelledby="kalS">${KAL_SEBEP.map(([k,n])=>`<button type="button" class="sik-cip" role="radio" data-kal="${k}" aria-checked="${k===sebep}" aria-pressed="${k===sebep}">${k==="diger"?"Diğer":esc(n)}</button>`).join("")}</div>
    <label class="ym-ban-k" for="kalNot">Yazan kişiye gidecek <small id="kalZor"></small></label>
    <textarea id="kalNot" class="ym-ban-t" maxlength="500" rows="6" placeholder="Sebep seçince metin hazır gelir"></textarea>
    <div class="kal-alt"><button type="button" class="ym-p-vaz" id="kalVaz" data-ympv>Vazgeç</button><button type="button" class="btn ym-p-ana tehlike" id="kalOk">Kaldır ve haber ver</button></div></div>`;
  document.body.appendChild(w);const q=x=>w.querySelector(x),ta=q("#kalNot"),ok=q("#kalOk");
  const kapa=v=>{w.remove();document.removeEventListener("keydown",tus,true);res(v)},tus=e=>{if(e.key==="Escape"){e.stopPropagation();e.preventDefault();kapa(null)}};document.addEventListener("keydown",tus,true);
  const guncel=()=>{const az=imzasiz(ta.value).length<10;q("#kalZor").textContent=!sebep?"":el?"sen düzelttin":"sebebe göre hazır geldi";ok.disabled=!sebep||az;ok.textContent=!sebep?"Sebep seç":az?"Metni yaz":"Kaldır ve haber ver"};
  const yaz=()=>{el=false;ta.value=kalMetin(sebep,ne);guncel()};
  w.querySelectorAll("[data-kal]").forEach(b=>b.onclick=()=>{sebep=b.dataset.kal;w.querySelectorAll("[data-kal]").forEach(x=>{x.setAttribute("aria-checked",x===b);x.setAttribute("aria-pressed",x===b)});yaz()});
  ta.oninput=()=>{el=true;guncel()};w.onclick=e=>{if(e.target===w&&!el)kapa(null)};q("#kalVaz").onclick=()=>kapa(null);ok.onclick=()=>kapa({sebep,metin:imzaKoy(ta.value)});yaz()})}
// Üyenin bildirime dokununca gördüğü pencereler: kaldırılan içerik, uyarı, ekibin sorusu
const ekipPen=(n,bas,ic)=>`<div class="nf-detay kal-detay"><div class="nf-detay-ust"><span class="nf-sys">${IC.flag||IC.spark}</span><div><h2>${esc(bas)}</h2><small class="muted">${agoOf(n.ts)}</small></div></div><p class="nf-detay-t kal-yazi">${esc(n.text||"")}</p>${ic}</div>`;
const kalIki=`<button class="btn wide" id="kalTamam" type="button">Tamam</button><div class="kal-iki"><button class="btn line" data-legal="kurallar" type="button">Kuralları oku</button><button class="btn line" id="kalItiraz" type="button">Desteğe yaz</button></div>`;
const kalBagla=n=>{$("#kalTamam").onclick=closeSheet;$("#kalItiraz").onclick=()=>{closeSheet();setTimeout(()=>itirazYaz(n),260)}};
function kaldirmaDetay(n){const k=n.kal||{},eski=!/^Merhaba/.test(n.text||""),sat=(b,d,c)=>d?`<div class="kal-sat"><small>${b}</small><p class="${c||""}">${esc(d)}</p></div>`:"";
  openSheet(ekipPen(n,k.ne?k.ne+" kaldırıldı":"İçeriğiniz kaldırıldı",(eski&&k.sebep?sat("Sebebi",k.sebep,"kal-seb")+sat("Ekibin notu",k.not):"")+sat(k.tur==="mesaj"?"Kaldırılan mesaj":"Kaldırılan yazı",k.metin,"kal-metin")+`<p class="muted kal-ip">Bir yanlışlık olduğunu düşünüyorsanız Kulis Destek Ekibi'ne yazın, yeniden bakalım.</p>`+kalIki));kalBagla(n)}
function uyariDetay(n){openSheet(ekipPen(n,"Uyarı aldınız",`<p class="muted kal-ip">Bir yanlışlık olduğunu düşünüyorsanız Kulis Destek Ekibi'ne yazın, yeniden bakalım.</p>`+kalIki));kalBagla(n)}
// "Desteğe yaz": yazı asistana uğramadan doğrudan ekibe düşer (sunucu bildirimin bu üyeye ait olduğuna bakar). Eskiden asistanda kalıyor, ekip görmüyordu.
function itirazYaz(n){
  openSheet(`<div class="nf-detay"><h2>Kulis Destek Ekibi'ne yaz</h2><p class="muted" style="font-size:14px;margin:6px 0 12px">Yazdığınız doğrudan ekibimize düşer. Cevabımız bildirimle gelir.</p><textarea id="itzT" class="ek-yaz" rows="5" maxlength="1000" placeholder="Ne olduğunu kısaca yazın" aria-label="Mesajınız"></textarea><button class="btn wide" id="itzGo" type="button" disabled>Gönder</button></div>`);
  const t=$("#itzT"),g=$("#itzGo");t.oninput=()=>{g.disabled=t.value.trim().length<2};
  g.onclick=()=>{const v=t.value.trim();if(v.length<2)return;g.disabled=true;g.textContent="Gönderiliyor…";
    KDB.destekAktar({t:v,g:[],itiraz:n.id}).then(()=>{if(!R.ekip)R.ekip={durum:"bekl",staffUnread:true,last:v};else R.ekip.durum="bekl";closeSheet();toast("Yazınız ekibimize ulaştı");setTimeout(()=>dsAc("talep"),280);try{track("destek_itiraz")}catch(e){}})
      .catch(e=>{const c=String(e&&(e.message||e.code)||"");g.disabled=false;g.textContent="Tekrar gönder";toast(/aktar/.test(c)?"Bugün çok fazla talep gönderdiniz. info@kulistr.com adresine yazabilirsiniz.":"Gönderilemedi, yazdıklarınız duruyor. Tekrar deneyin.")})}}
// Ekibin sorusu: cevap şikâyetin içine düşer, canlı desteğe karışmaz
function ekipSoruDetay(n){
  openSheet(ekipPen(n,"Kulis Destek Ekibi",`<label class="kal-cv" for="ekcT">Cevabınız</label><textarea id="ekcT" class="ek-yaz" rows="4" maxlength="1000" placeholder="Buraya yazın"></textarea><button class="btn wide" id="ekcGo" type="button" disabled>Gönder</button><button class="btn line wide" id="ekcX" type="button">Sonra yazarım</button>`));
  const t=$("#ekcT"),g=$("#ekcGo");t.oninput=()=>{g.disabled=t.value.trim().length<2};$("#ekcX").onclick=closeSheet;
  g.onclick=()=>{const v=t.value.trim();if(v.length<2)return;g.disabled=true;g.textContent="Gönderiliyor…";
    KDB.sikayetCevap(n.id,v).then(()=>{closeSheet();toast("Cevabınız bize ulaştı, teşekkür ederiz")}).catch(e=>{const c=String(e&&(e.message||e.code)||"");g.disabled=false;g.textContent="Tekrar gönder";
      if(/kapali/.test(c)){closeSheet();toast("Bu konu sonuçlandı. Eklemek istediğiniz varsa desteğe yazabilirsiniz.")}else toast(/cok/.test(c)?"Bu konuya daha fazla cevap yazılamıyor.":"Gönderilemedi, yazdıklarınız duruyor. Tekrar deneyin.")})}}
if(typeof NIC!=="undefined"){NIC.kaldirildi="flag";NIC.uyari="flag";NIC.ekipsoru="dm";NIC.rapor="flag"}
