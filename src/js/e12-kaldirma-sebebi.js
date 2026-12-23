/* ============ İÇERİK KALDIRILINCA SEBEBİYLE HABER (23 Aralık 2026) ============
   İstek (Berk): "Kulis'te itirafı silinince kullanıcıya bildirim gitmiyor. Bu gibi şeylerde bildirim gitsin ve sebebini okuyabilsin."
   - Ekip bir itirafı, yorumu, mesajı, gerçek fotoğrafı ya da astrolog sorusunu kaldırırken sebep seçer (kaldirSor). Sebepsiz kaldırılamaz.
   - Silmeyi ve bildirimi sunucu birlikte yapar (functions/index.js icerikKaldir). Anonim yazının sahibi ekibe söylenmez.
   - Üye bildirime dokununca sebebi, ekibin notunu ve kaldırılan yazısını okur (kaldirmaDetay). Kilit ekranında sebep yazmaz.
   Sebep listesi sunucudaki KALDIR_SEBEP ile aynı olmalı (tests/sunucu/kaldirma.cjs karşılaştırır). */
const KAL_SEBEP=[["taciz","Taciz, tehdit ya da zorbalık"],["hakaret","Hakaret ya da nefret söylemi"],["cinsel","Cinsel içerik"],["ifsa","Başkasının kişisel bilgilerini paylaşma"],["iletisim","İletişim bilgisi paylaşma"],["para","Para ya da kişisel bilgi isteme"],["sahte","Sahte hesap ya da dolandırıcılık"],["reklam","Spam ya da reklam"],["cocuk","Çocuk güvenliğine aykırı içerik"],["diger","Topluluk Kuralları'na uymuyor"]];
const KAL_TUR={itiraf:"İtiraf",yorum:"Yorum",mesaj:"Seçilen mesajlar",foto:"Gerçek fotoğraf",astro:"Soru"};
const KAL_NOT_MIN=10;
// şikâyetin ya da banın sebebinden hazır seçim. Emin olunmayanlarda boş kalır, ekip kendisi seçer.
function kalSebepBul(t){t=lowTR(String(t||""));
  return /istismar/.test(t)?"cocuk":/taciz|tehdit|şantaj|zorba/.test(t)?"taciz":/cinsel|müstehcen/.test(t)?"cinsel":/ifşa/.test(t)?"ifsa":/hakaret|nefret/.test(t)?"hakaret":/sahte|dolandır/.test(t)?"sahte":/para /.test(t)?"para":/spam|reklam/.test(t)?"reklam":""}
// Sebep penceresi: {sebep,not} döner, vazgeçilirse null. Yönetim panelinin de üstünde açılır.
function kaldirSor(o){o=o||{};return new Promise(res=>{
  let sebep=o.sebep||"";const ad=KAL_TUR[o.tur]||"İçerik",w=document.createElement("div");w.className="ym-ort kal-ort";
  w.innerHTML=`<div class="ym-pen kal-pen" role="dialog" aria-modal="true" aria-labelledby="kalB"><h3 id="kalB">${ad} neden kaldırılıyor?</h3>
    <p>Üyeye bildirim gider, seçtiğin sebebi ve yazdığın notu okur. Kimin kaldırdığı ve kimin şikâyet ettiği yazmaz. ${o.tur==="mesaj"?"Mesajlar":ad} geri getirilemez.</p>
    <div class="ym-ban-k" id="kalS">Sebep</div><div class="sik-cips kal-cips" role="radiogroup" aria-labelledby="kalS">${KAL_SEBEP.map(([k,n])=>`<button type="button" class="sik-cip" role="radio" data-kal="${k}" aria-checked="${k===sebep}" aria-pressed="${k===sebep}">${k==="diger"?"Diğer":esc(n)}</button>`).join("")}</div>
    <label class="ym-ban-k" for="kalNot">Üyeye not <small id="kalZor"></small></label>
    <textarea id="kalNot" class="ym-ban-t" maxlength="300" rows="2" placeholder="Örn: İtirafında bir okulun adı geçiyordu. Okulun adını yazmadan yeniden paylaşabilirsin."></textarea>
    <div class="ym-ban-say" id="kalSay"></div>
    <div class="kal-alt"><button type="button" class="ym-p-vaz" id="kalVaz">Vazgeç</button><button type="button" class="btn ym-p-ana tehlike" id="kalOk">Kaldır ve haber ver</button></div></div>`;
  document.body.appendChild(w);const q=x=>w.querySelector(x),ta=q("#kalNot"),ok=q("#kalOk"),temiz=()=>ta.value.replace(/\s+/g," ").trim();
  const kapa=v=>{w.remove();document.removeEventListener("keydown",tus,true);res(v)},tus=e=>{if(e.key==="Escape"){e.stopPropagation();e.preventDefault();kapa(null)}};document.addEventListener("keydown",tus,true);
  const guncel=()=>{const zor=sebep==="diger",n=temiz().length;q("#kalZor").textContent=zor?`(zorunlu, en az ${KAL_NOT_MIN} karakter)`:"(istersen)";
    const eksik=zor&&n<KAL_NOT_MIN;q("#kalSay").textContent=eksik?`${n}/${KAL_NOT_MIN}`:`${ta.value.length}/300`;q("#kalSay").classList.toggle("eksik",eksik);
    ok.disabled=!sebep||eksik;ok.textContent=!sebep?"Sebep seç":eksik?"Not yaz":"Kaldır ve haber ver"};
  w.querySelectorAll("[data-kal]").forEach(b=>b.onclick=()=>{sebep=b.dataset.kal;w.querySelectorAll("[data-kal]").forEach(x=>{x.setAttribute("aria-checked",x===b);x.setAttribute("aria-pressed",x===b)});guncel()});
  ta.oninput=guncel;w.onclick=e=>{if(e.target===w&&!temiz())kapa(null)};q("#kalVaz").onclick=()=>kapa(null);ok.onclick=()=>kapa({sebep,not:temiz()});guncel()})}
// Üyenin bildirime dokununca gördüğü pencere
function kaldirmaDetay(n){const k=n.kal||{},sat=(b,d,c)=>d?`<div class="kal-sat"><small>${b}</small><p class="${c||""}">${esc(d)}</p></div>`:"";
  openSheet(`<div class="nf-detay kal-detay"><div class="nf-detay-ust"><span class="nf-sys">${IC.flag||IC.spark}</span><div><h2>${k.ne?esc(k.ne)+" kaldırıldı":"İçeriğin kaldırıldı"}</h2><small class="muted">${agoOf(n.ts)}</small></div></div>
    ${k.sebep?sat("Sebebi",k.sebep,"kal-seb")+sat("Ekibin notu",k.not)+sat(k.tur==="mesaj"?"Kaldırılan mesajın":"Kaldırılan yazın",k.metin,"kal-metin"):`<p class="nf-detay-t">${esc(n.text||"")}</p>`}
    <p class="muted kal-ip">Kurallara uymayan paylaşımlar tekrarlanırsa hesabın kısıtlanabilir. Bir yanlışlık olduğunu düşünüyorsan Destek Ekibi'ne yaz, yeniden bakalım.</p>
    <button class="btn wide" id="kalTamam" type="button">Tamam</button><div class="kal-iki"><button class="btn line" data-legal="kurallar" type="button">Kuralları oku</button><button class="btn line" id="kalItiraz" type="button">Desteğe yaz</button></div></div>`);
  $("#kalTamam").onclick=closeSheet;$("#kalItiraz").onclick=()=>{closeSheet();setTimeout(()=>dsAc(),260)}}
if(typeof NIC!=="undefined")NIC.kaldirildi="flag";
