/* ============ ASTROLOG İLE ÜYE KAZANMA (14 Aralık 2026) ============
   Amaç: "Kulis Astroloğu'na ücretsiz sor" üye olmak için sebep olsun.
   - Akış'ta 2. itirafın altında Astrolog kartı (misafir ve üye). Üye kartı kapatabilir (3 gün görünmez).
   - Hikâyeler sırasının en başında "Astrolog" çemberi, burç düğmesinde astroloğa hiç girmemiş üyeye altın nokta.
   - Önce soru, sonra kayıt: misafir sorusunu yazar, Gönder'e basınca üyelik açılır; soru bu cihazda bekler
     (kulis_astro_bekleyen, 7 gün), üyelik bitince kendiliğinden astroloğa gider.
   - kulistr.com/astrolog (ya da ?astrolog) doğrudan soru ekranını açar.
   - Misafir duvarına ve karşılama ekranına astrolog satırı, burç yorumunun altına "sana özel" köprüsü, örnek soru-cevap.
   - Günde 1 soru (sunucu astroGun ile tutar; ek soru sayılmaz). Bugün sormuş üyede form kapalı, not çıkar.
   - Astrolog masası her sabah 10:00'da açılır; o saatte sunucu "astromasa" bildirimi atar (functions: astroMasa). */
const AK_BEKLEYEN="kulis_astro_bekleyen",AK_KART="kulis_astro_kart_kapat";
const AK={poll:null,gonderiliyor:false,link:false};
const akGordu=()=>{try{return !!localStorage.getItem("kulis_astro_gordu")}catch(e){return true}};
function akGorduYaz(){try{localStorage.setItem("kulis_astro_gordu","1")}catch(e){}document.body.classList.remove("as-tanit")}
function akBekleyenOku(){try{const x=JSON.parse(localStorage.getItem(AK_BEKLEYEN)||"null");if(!x||!x.metin)return null;if(Date.now()-(x.ts||0)>7*864e5){localStorage.removeItem(AK_BEKLEYEN);return null}return x}catch(e){return null}}
function akMisafirMi(){return !state.me||(typeof MSF!=="undefined"&&MSF.on)}
const AK_ORNEK=`<details class="as-ornek"><summary>${AS_IC}<span>Örnek bir soru ve cevap</span></summary>
  <div class="as-ornek-in"><p class="as-ornek-s"><small>Aşk · Örnek soru</small>3 aydır konuştuğum biri var. Bazen çok ilgili, bazen günlerce yazmıyor. Devam etmeli miyim?</p>
  <div class="as-cevap"><div class="as-cevap-b">${AS_IC}<b>Kulis Astroloğu</b></div><p>Koç burcusun, yükselenin Terazi. Koç belirsizliği hiç sevmez; seni en çok yoran şey onun gidip gelmesi değil, nerede durduğunu bilmemen. Terazi yükseleni de “ortamı bozmayayım” diye susturuyor seni. Bu hafta Ay senin burcundan geçiyor, cesaretin yüksek: ne hissettiğini kısa ve net söyle. Cevabı yine belirsiz kalırsa bu bir cevaptır, enerjini kendine çevir.</p></div>
  <p class="as-ornek-not">Bu bir örnek. Senin cevabın kendi burcuna, doğum haritana ve anlattıklarına göre yazılır.</p></div></details>`;

// ---- Akış kartı ----
function akKartGoster(){
  if(state.tab!=="akis")return false;
  if(akMisafirMi())return !!(typeof MSF!=="undefined"&&MSF.on&&MSF.hazir);
  try{if(Date.now()-(+localStorage.getItem(AK_KART)||0)<3*864e5&&!asYeni())return false}catch(e){}
  if(asGercek()&&!Array.isArray(R.astro))return false;// liste gelmeden karar verme
  const l=asListe();
  return !l.length||asYeni()>0;
}
function akKartHTML(){
  const m=akMisafirMi(),n=m?0:asYeni();
  if(n)return `<section class="as-akis cevap" aria-label="Kulis Astroloğu">
    <button type="button" class="as-akis-tam" data-akac="cevap"><span class="as-akis-i">${AS_IC}</span><span class="as-akis-m"><small>Kulis Astroloğu</small><b>Cevabın geldi</b><span>Sorunun yorumu hazır, okumak için dokun.</span></span><span class="as-giris-ok" aria-hidden="true">›</span></button></section>`;
  return `<section class="as-akis" aria-label="Kulis Astroloğu">
    <div class="as-akis-ust"><span class="as-akis-i">${AS_IC}</span><span class="as-akis-m"><small>Kulis Astroloğu${m?` · <em>Üyelere ücretsiz</em>`:R.acilis?` · <em>Ücretsiz</em>`:""}</small><b>Derdini anlat, yıldızlara birlikte bakalım</b></span>
      ${m?"":`<button type="button" class="as-akis-x" data-akkapat aria-label="Bu kartı kapat">${IC.close}</button>`}</div>
    <p class="as-akis-p">Aşk, iş, aile ya da aklını kurcalayan başka bir şey… Burcuna ve doğum haritana bakıp sadece sana özel bir yorum yazıyoruz. Soru da cevap da sende kalır, kimse görmez.</p>
    <button type="button" class="as-akis-yaz" data-akac="yaz"><span>Aklındakini yaz…</span><i>Astroloğa sor</i></button>
    <p class="as-akis-alt"><span class="as-saat" aria-hidden="true"></span>Astrolog masası her sabah 10:00'da açılır</p>
  </section>`;
}
function akKartYerlestir(){try{
  const v=$("#view");if(!v)return;
  const eski=v.querySelector(".as-akis");
  if(!akKartGoster()){if(eski)eski.remove();return}
  const l=v.querySelectorAll("article.it");if(!l.length)return;
  const yer=l[Math.min(1,l.length-1)];
  const d=document.createElement("div");d.innerHTML=akKartHTML();const el=d.firstElementChild;
  if(eski){if(eski.outerHTML===el.outerHTML&&eski.previousElementSibling===yer)return;eski.remove()}
  yer.after(el);
  el.querySelectorAll("[data-akac]").forEach(b=>b.onclick=()=>{try{track("astro_kart",{m:akMisafirMi()?1:0,t:b.dataset.akac})}catch(e){}showAstro()});
  const x=el.querySelector("[data-akkapat]");if(x)x.onclick=()=>{try{localStorage.setItem(AK_KART,String(Date.now()));track("astro_kart_kapat")}catch(e){}el.remove()};
}catch(e){}}
{const vAkisAk=vAkis;vAkis=function(){const r=vAkisAk.apply(this,arguments);akKartYerlestir();akNokta();return r}}
{const asRozetAk=asRozet;asRozet=function(){const r=asRozetAk.apply(this,arguments);try{if(state.tab==="akis")akKartYerlestir()}catch(e){}return r}}

// ---- Burç düğmesinde tanıtım noktası (astroloğa hiç girmemiş üye) ----
function akNokta(){document.body.classList.toggle("as-tanit",!!state.me&&!akMisafirMi()&&!akGordu())}

// ---- Hikâyeler sırasında Astrolog çemberi ----
{const hkAk=hkSiraEkle;hkSiraEkle=function(){const r=hkAk.apply(this,arguments);try{
  const s=$("#hkSira");if(!s||s.querySelector(".as-hk"))return r;
  const b=document.createElement("button");b.type="button";b.className="hk-c as-hk"+(akGordu()?" goruldu":"");b.setAttribute("aria-label","Kulis Astroloğu'na sor");
  b.innerHTML=`<span class="hl"><span class="hi"><span class="as-hk-i">${AS_IC}</span></span></span><b>Astrolog</b>`;
  b.onclick=()=>{try{track("astro_hikaye")}catch(e){}showAstro()};
  s.prepend(b);// her zaman en başta (Berk, 27 Aralık 2026)
}catch(e){}return r}}

// ---- Soru ekranı: misafir için önce soru, sonra kayıt; üyede örnek ve "gördü" işareti ----
{const saAk=showAstro;showAstro=function(odak){
  if(akMisafirMi()){akMisafirForm();return}
  akGorduYaz();return saAk.apply(this,arguments)}}
{const asCizAk=asCiz;asCiz=function(){const r=asCizAk.apply(this,arguments);try{const li=$("#asListe");if(li&&asAcik()&&!asListe().length&&!li.querySelector(".as-ornek"))li.innerHTML=AK_ORNEK}catch(e){}return r}}
function akMisafirForm(){
  const b0=akBekleyenOku();const konu0=(b0&&b0.konu)||"ask";
  openSheet(`<div id="akMsf" class="as-sayfa">
    <div class="as-ust"><span class="as-ikon">${AS_IC}</span><div><h2>Kulis Astroloğu</h2><small>Derdini anlat, yıldızlara birlikte bakalım</small></div></div>
    <ul class="as-msf-guven"><li>Üyelere ücretsiz</li><li>Sadece sen görürsün</li><li>Burcuna ve haritana özel</li></ul>
    <div class="as-form">
      <p class="as-et" id="akKonuEt">Ne hakkında?</p>
      <div class="as-konular" role="group" aria-labelledby="akKonuEt">${AS_KONU.map(([k,a])=>`<button type="button" data-akkonu="${k}" aria-pressed="${k===konu0}">${a}</button>`).join("")}</div>
      <label class="as-et" for="akIn">Anlat bakalım</label>
      <textarea id="akIn" maxlength="1500" rows="6" placeholder="Neye takıldın, ne yaşıyorsun? İçini dök. Burcuna ve doğum haritana bakıp sana özel yorumlayalım.">${esc((b0&&b0.metin)||"")}</textarea>
      <div class="as-alt"><small id="akSay">0/1500</small><button class="btn gold" id="akGo" disabled>Gönder</button></div>
      <p class="as-not">Gönder'e basınca 30 saniyede üye olursun, sorun kendiliğinden astroloğa gider. Astrolog masası her sabah 10:00'da açılır.</p>
    </div>
    <div class="as-ornek-y">${AK_ORNEK}</div>
    <p class="hint as-eglence">Yorumlar eğlence amaçlıdır.</p>
  </div>`);
  const sh=$("#sheet");sh.classList.add("as-sh");let konu=konu0;
  sh.querySelectorAll("[data-akkonu]").forEach(b=>b.onclick=()=>{konu=b.dataset.akkonu;sh.querySelectorAll("[data-akkonu]").forEach(x=>x.setAttribute("aria-pressed",x===b))});
  const t=$("#akIn"),go=$("#akGo"),say=()=>{$("#akSay").textContent=`${t.value.length}/1500`;go.disabled=t.value.trim().length<15};
  t.oninput=say;say();
  go.onclick=()=>{
    const metin=t.value.trim();if(metin.length<15){toast("Biraz daha anlat, en az 15 harf yazmalısın.");return}
    try{localStorage.setItem(AK_BEKLEYEN,JSON.stringify({konu,metin:metin.slice(0,1500),ts:Date.now()}))}catch(e){}
    try{track("astro_misafir_gonder",{k:konu})}catch(e){}
    closeSheet();akPollBasla();
    setTimeout(()=>{if(typeof MSF!=="undefined"&&MSF.on)misafirDuvar("astro");else if(typeof startOnb==="function"&&$("#onb").hidden)startOnb()},260);
  };
  try{track("astro_misafir_ac")}catch(e){}
}

// ---- Misafir duvarı: astrolog satırı; astro nedeniyle açılınca "sorun hazır" ----
{const mdAk=misafirDuvar;misafirDuvar=function(neden){const vardi=!!$("#msfDuvar");const r=mdAk.apply(this,arguments);try{
  const d=$("#msfDuvar");if(!d||vardi)return r;
  const h=d.querySelector("h2");
  if(neden==="astro"){const tz=d.querySelector(".msf-tease");if(tz)tz.remove();if(h)h.textContent="Sorunu göndermek için üye ol";h&&h.insertAdjacentHTML("afterend",`<div class="msf-as hazir"><span class="msf-as-ok" aria-hidden="true">✓</span><span><b>Sorun hazır.</b> Üye olur olmaz astroloğa gidecek, cevabı sadece sen göreceksin.</span></div>`)}
  else{const p=d.querySelector(".msf-kart > p");if(p)p.insertAdjacentHTML("afterend",`<div class="msf-as">${AS_IC}<span>Üye olunca <b>Kulis Astroloğu'na ücretsiz</b> soru sorabilirsin</span></div>`)}
}catch(e){}return r}}

// ---- Karşılama ekranı: astrolog şeridi (ilk çizim bu dosyadan önce olabildiği için doğrudan eklenir) ----
function akKarsilama(){try{const w=$("#onb .wel-steps");if(w&&!$("#onb .wel-astro"))w.insertAdjacentHTML("afterend",`<div class="wel-astro">${AS_IC}<span><b>Üyelere ücretsiz: Kulis Astroloğu</b><small>Derdini anlat, burcuna ve doğum haritana bakıp sana özel yorum yazalım.</small></span></div>`)}catch(e){}}
// kayıt ekranında bekleyen soru varsa üstte hatırlatma
{const doAk=drawOnb;drawOnb=function(){const r=doAk.apply(this,arguments);akKarsilama();try{
  const o=$("#onb");if(!o||o.hidden||!akBekleyenOku()||o.querySelector(".onb-as"))return r;
  o.insertAdjacentHTML("afterbegin",`<div class="onb-as" role="status">${AS_IC}<span>Sorun hazır. Üyeliğin bitince astroloğa gidecek.</span></div>`);
}catch(e){}return r}}

// ---- Burç sayfasının en altına "sana özel" köprüsü ----
{const bsAk=showBurcSayfa;showBurcSayfa=function(sign){const r=bsAk.apply(this,arguments);try{
  // üstte "Kulis Astroloğu'na sor" kartı var; köprü yorumların bittiği yere, sayfanın en altına gelir
  const a=$("#sheet .bs-govde");if(!a||$("#akKopru"))return r;
  const z=Z[BS.sign]||Z[sign];
  a.insertAdjacentHTML("afterend",`<button type="button" class="as-kopru" id="akKopru">${AS_IC}<span>Bu yorum bütün ${esc(z?z.n:"")} burçları için. <b>Sana özel olanı astroloğa sor</b></span><span class="as-giris-ok" aria-hidden="true">›</span></button>`);
  $("#akKopru").onclick=()=>{try{track("astro_kopru")}catch(e){}closeSheet();setTimeout(()=>showAstro(),260)};
}catch(e){}return r}}

// ---- Bekleyen soruyu üyelik bitince gönder ----
function akBekleyenGonder(){
  const x=akBekleyenOku();if(!x){akPollDur();return}
  if(AK.gonderiliyor||!state.me||(typeof MSF!=="undefined"&&MSF.on))return;
  const onb=$("#onb");if(onb&&!onb.hidden)return;// kayıt sürüyor
  const tamam=()=>{AK.gonderiliyor=false;try{localStorage.removeItem(AK_BEKLEYEN);track("astro_kanca_gitti",{k:x.konu})}catch(e){}akPollDur();
    toast("Sorun astroloğa ulaştı 🔮 Cevap gelince haber vereceğiz.");
    setTimeout(()=>{if(!$("#scrim").classList.contains("open")&&$("#onb").hidden)showAstro()},1400)};
  if(asGercek()){AK.gonderiliyor=true;
    KDB.astroSor(ASTRO_KONU_GECERLI(x.konu),x.metin).then(tamam).catch(e=>{AK.gonderiliyor=false;const m=String((e&&(e.message||e.code))||"");
      if(/profil|giris|unauthenticated|internal|unavailable|deadline/.test(m))return;// profil henüz hazır değil: sonra yine dene
      try{localStorage.removeItem(AK_BEKLEYEN);localStorage.setItem("kulis_astro_taslak",x.metin)}catch(e2){}akPollDur();toast(asHata(e))});
  }else if(!REMOTE){AS.demo.unshift({id:"d"+Date.now(),konu:x.konu,metin:x.metin,ts:Date.now(),son:Date.now(),durum:"bekl",okundu:true,cevap:null,ek:null,ekCevap:null});tamam()}
}
const ASTRO_KONU_GECERLI=k=>AS_KONU.some(y=>y[0]===k)?k:"genel";
function akPollBasla(){if(AK.poll)return;let n=0;AK.poll=setInterval(()=>{n++;akBekleyenGonder();if(n>400)akPollDur()},3000)}
function akPollDur(){if(AK.poll){clearInterval(AK.poll);AK.poll=null}}
if(akBekleyenOku())akPollBasla();

// ---- kulistr.com/astrolog: doğrudan soru ekranı ----
try{const q=new URLSearchParams(location.search);if(q.has("astrolog")||location.hash==="#astrolog"){AK.link=true;
  q.delete("astrolog");const yeni=location.pathname+(q.toString()?"?"+q:"")+(location.hash==="#astrolog"?"":location.hash);try{history.replaceState(history.state,"",yeni)}catch(e){}
  try{track("astro_link")}catch(e){}
  let n=0;const t=setInterval(()=>{n++;
    const msf=typeof MSF!=="undefined"&&MSF.on&&MSF.hazir,uye=state.me&&$("#onb").hidden&&!(typeof MSF!=="undefined"&&MSF.on);
    if(msf||uye){clearInterval(t);setTimeout(()=>showAstro(),400)}else if(n>40)clearInterval(t)},500)}}catch(e){}

// ---- Sabah 10:00 "astrolog masası açıldı" bildirimine dokununca soru ekranı ----
{const bgAk=bildirimeGit;bildirimeGit=function(n){if(n&&n.type==="astromasa"){try{if(!n.read){n.read=true;if(REMOTE&&KDB.markNotifsRead)KDB.markNotifsRead([n.id]).catch(()=>{})}closeSheet();setTimeout(()=>showAstro(),260)}catch(e){}return}return bgAk.apply(this,arguments)}}
NIC.astromasa="spark";
akKarsilama();

// ---- Günde 1 soru: bugün sormuş üyede gönder kapalı, altta not ----
const akGun=t=>new Date((+t||0)+3*36e5).toISOString().slice(0,10);
function akBugunSordu(){return !akMisafirMi()&&asListe().some(x=>x.ts&&akGun(x.ts)===akGun(Date.now()))}
function akGunNot(){const f=$("#asSayfa .as-form");if(!f)return;const v=akBugunSordu();let n=f.querySelector(".as-gun");
  if(v&&!n){f.insertAdjacentHTML("beforeend",`<p class="as-gun">Bugünlük soru hakkını kullandın. Yarın yine sorabilirsin. Cevap gelince bir ek soru hakkın da olacak.</p>`)}else if(!v&&n)n.remove();
  const b=$("#asGo");if(b&&v)b.disabled=true}
{const ssAk=asSayac;asSayac=function(){const r=ssAk.apply(this,arguments);try{akGunNot()}catch(e){}return r}}
{const cAk=asCiz;asCiz=function(){const r=cAk.apply(this,arguments);try{akGunNot()}catch(e){}return r}}
{const gAk=asGonder;asGonder=function(){if(akBugunSordu()){toast(asHata({message:"gunluk"}));return}return gAk.apply(this,arguments)}}
