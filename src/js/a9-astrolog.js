/* ============ KULİS ASTROLOĞU (13 Aralık 2026) ============
   Akış'taki burç düğmesi → burç sayfası → "Kulis Astroloğu'na sor". Üye konusunu seçer (aşk, iş, aile, genel; tarot 14 Aralık 2026'da kaldırıldı),
   derdini anlatır; cevabı yönetim ekibi panelden yazar, bildirim gelir. Soru ve cevap sadece soranla ekipte, Akış'a düşmez.
   Her soruda bir ek soru hakkı var, ek soru da cevaplanınca konu kapanır. Şimdilik herkese ücretsiz (sonra Premium).
   Sınır (sunucu): aynı anda en fazla 2 cevap bekleyen soru, günde 1 yeni soru (ek soru buna sayılmaz).
   Beta ve yerel denemede sunucu olmadığı için sorular sadece bu cihazda tutulur (deneme modu). */
const AS_KONU=[["ask","Aşk"],["is","İş ve para"],["aile","Aile"],["genel","Genel"]];// 14 Aralık 2026: tarot kaldırıldı
const AS_KONU_AD=k=>(AS_KONU.find(x=>x[0]===k)||["","Genel"])[1];
const AS_IC='<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="10.5" r="6.5"/><path d="M8.6 9.2a3.6 3.6 0 0 1 3-2.6"/><path d="M7 19.5h10M8.5 17l-.8 2.5M15.5 17l.8 2.5"/><path d="M17.8 3.5l.5 1.2 1.2.5-1.2.5-.5 1.2-.5-1.2-1.2-.5 1.2-.5z"/></svg>';
const AS={konu:"ask",ekAcik:null,demo:[],dinle:false};
R.astro=null;
const asGercek=()=>REMOTE&&typeof KDB!=="undefined"&&KDB&&KDB.uid&&!KDB.isTest&&typeof KDB.astroSor==="function";
const asListe=()=>asGercek()?(R.astro||[]):AS.demo;
const asYeni=()=>asListe().filter(x=>x.okundu===false).length;
// astrolog ekranı şu an açık ve görünür mü (kapanan pencerenin içeriği sayfada kalabiliyor)
const asAcik=()=>!!$("#asSayfa")&&$("#scrim").classList.contains("open");
function asTarih(ts){if(!ts)return "şimdi";const d=new Date(ts),m=Math.floor((Date.now()-ts)/6e4);if(m<1)return "şimdi";if(m<60)return m+" dk önce";if(m<1440)return Math.floor(m/60)+" saat önce";return `${d.getDate()} ${AYLAR[d.getMonth()]}`}
function asMetin(t){return esc(t||"").replace(/\n/g,"<br>")}
// canlı dinleme: girişten sonra bir kez başlar
function asBasla(){
  if(AS.dinle||!asGercek()||!KDB.astroDinle)return;AS.dinle=true;
  KDB.astroDinle(l=>{R.astro=l;asRozet();if(asAcik())asCiz()});
}
function asRozet(){
  const n=asYeni(),b=$("#auBurc");
  // nokta CSS ile çizilir (body sınıfı): burç düğmesi yeniden çizilse de kaybolmaz
  document.body.classList.toggle("as-yeni",n>0);
  if(b){const l=b.getAttribute("aria-label")||"";const yeniL=l.replace(/ · astroloğun cevabı geldi$/,"")+(n>0?" · astroloğun cevabı geldi":"");if(yeniL!==l)b.setAttribute("aria-label",yeniL)}
  const g=$("#asGiris");if(g){const y=g.querySelector(".as-giris-y");if(y)y.hidden=!n;const s=g.querySelector("small");if(s)s.textContent=n?"Cevabın geldi, okumak için dokun":"Derdini anlat, sana özel yorum gelsin"}
}
function asKart(x){
  const kapali=x.durum==="kapali",bekl=x.durum==="bekl";
  const cv=(c,ek)=>c?`<div class="as-cevap"><div class="as-cevap-b">${AS_IC}<b>Kulis Astroloğu</b><small>${asTarih(c.ts)}</small></div><p>${asMetin(c.t)}</p></div>`:"";
  const bekle=`<div class="as-bekle"><span class="as-saat" aria-hidden="true"></span>Cevap bekleniyor · astrolog masası her sabah 10:00'da açılır</div>`;
  let ek="";
  if(x.ek)ek=`<div class="as-ek"><small>Ek sorun</small><p>${asMetin(x.ek.t)}</p></div>${x.ekCevap?cv(x.ekCevap):bekle}`;
  else if(x.durum==="cevap")ek=AS.ekAcik===x.id?`<div class="as-ekform"><textarea id="asEkIn" maxlength="600" rows="3" placeholder="Aklına takılan bir şey daha varsa yaz"></textarea>
      <div class="as-ekalt"><small>Bir ek soru hakkın var</small><button class="btn line" data-asekvaz="${x.id}">Vazgeç</button><button class="btn gold" data-asekgo="${x.id}" disabled>Gönder</button></div></div>`
    :`<button class="as-ekbtn" data-asek="${x.id}">Bir şey daha sormak istiyorum</button>`;
  return `<article class="as-kart${x.okundu===false?" yeni":""}" id="as_${x.id}">
    <div class="as-kart-u"><span class="as-konu">${esc(AS_KONU_AD(x.konu))}</span><small>${asTarih(x.ts)}</small><button class="as-sil" data-assil="${x.id}" aria-label="Bu soruyu sil">${IC.close}</button></div>
    <p class="as-soru">${asMetin(x.metin)}</p>
    ${x.cevap?cv(x.cevap):bekl?bekle:""}${ek}
    ${kapali?`<p class="as-kapandi">Bu konu kapandı. Yeni bir şey sormak istersen yukarıdan yazabilirsin.</p>`:""}
  </article>`;
}
function asCiz(){
  if(!asAcik())return;
  const l=asListe();
  const liste=$("#asListe"),evi=$("#asEkIn"),ekV=evi?evi.value:"";
  if(liste)liste.innerHTML=l.length?`<h3 class="as-bas">Soruların</h3>${l.map(asKart).join("")}`:"";
  const evi2=$("#asEkIn");if(evi2&&ekV){evi2.value=ekV;const g=$("#sheet [data-asekgo]");if(g)g.disabled=ekV.trim().length<5}
  asBagla();
  // ekranda görünen yeni cevapları okundu say
  const yeni=l.filter(x=>x.okundu===false);
  if(yeni.length){yeni.forEach(x=>{x.okundu=true;if(asGercek())KDB.astroOkudum(x.id)});setTimeout(asRozet,0)}
}
function asBagla(){
  const sh=$("#sheet");if(!sh)return;
  sh.querySelectorAll("[data-asek]").forEach(b=>b.onclick=()=>{AS.ekAcik=b.dataset.asek;asCiz();const t=$("#asEkIn");if(t)t.focus()});
  sh.querySelectorAll("[data-asekvaz]").forEach(b=>b.onclick=()=>{AS.ekAcik=null;asCiz()});
  const ein=$("#asEkIn"),ego=sh.querySelector("[data-asekgo]");
  if(ein&&ego){ein.oninput=()=>{ego.disabled=ein.value.trim().length<5};ego.onclick=()=>asEkGonder(ego.dataset.asekgo,ein.value,ego)}
  sh.querySelectorAll("[data-assil]").forEach(b=>b.onclick=()=>asSilSor(b.dataset.assil));
}
function asHata(e){
  const m=String((e&&(e.message||e.code))||"");
  if(/acik/.test(m))return "Cevap bekleyen 2 sorun var. Onlar yanıtlanınca yenisini sorabilirsin.";
  if(/gunluk/.test(m))return "Bugünlük soru hakkını kullandın. Yarın yine sorabilirsin.";
  if(/kelime/.test(m))return "Yazdığında uygun olmayan bir kelime var, biraz değiştirip tekrar dene.";
  if(/uzunluk/.test(m))return "Biraz daha anlat, en az 15 harf yazmalısın.";
  if(/ek/.test(m))return "Bu soru için ek soru hakkını kullandın.";
  if(/ban/.test(m))return "Hesabın askıda olduğu için soru soramazsın.";
  return "Gönderilemedi, internetini kontrol edip tekrar dene.";
}
function asGonder(){
  const t=$("#asIn"),b=$("#asGo");if(!t||!b)return;
  const metin=t.value.trim();if(metin.length<15){toast("Biraz daha anlat, en az 15 harf yazmalısın.");return}
  if(!asGercek()&&asListe().filter(x=>x.durum==="bekl").length>=2){toast(asHata({message:"acik"}));return}
  b.disabled=true;b.textContent="Gönderiliyor…";
  const bitti=()=>{t.value="";AS.taslak="";try{localStorage.removeItem("kulis_astro_taslak")}catch(e){}b.textContent="Astroloğa gönder";asSayac();toast("Sorun astroloğa ulaştı. Cevap gelince haber vereceğiz.");try{track("astro_sor",{k:AS.konu})}catch(e){}};
  if(asGercek())KDB.astroSor(AS.konu,metin).then(bitti).catch(e=>{b.disabled=false;b.textContent="Astroloğa gönder";if(/\bhak\b/.test(String((e&&e.message)||""))){astroHakBitti();return}toast(asHata(e))});
  else{AS.demo.unshift({id:"d"+Date.now(),konu:AS.konu,metin,ts:Date.now(),son:Date.now(),durum:"bekl",okundu:true,cevap:null,ek:null,ekCevap:null});bitti();asCiz()}
}
function asEkGonder(id,v,b){
  const metin=String(v||"").trim();if(metin.length<5)return;
  b.disabled=true;
  const bitti=()=>{AS.ekAcik=null;toast("Ek sorun astroloğa ulaştı.");asCiz()};
  if(asGercek())KDB.astroEk(id,metin).then(bitti).catch(e=>{b.disabled=false;toast(asHata(e))});
  else{const x=AS.demo.find(y=>y.id===id);if(x){x.ek={t:metin,ts:Date.now()};x.durum="bekl";x.son=Date.now()}bitti()}
}
function asSilSor(id){
  const x=asListe().find(y=>y.id===id);if(!x)return;
  const kutu=$("#as_"+id);if(!kutu||kutu.querySelector(".as-silsor"))return;
  kutu.insertAdjacentHTML("beforeend",`<div class="as-silsor"><span>Bu soru ve cevabı silinsin mi? Geri alınamaz.</span><button class="btn line" data-assilvaz>Vazgeç</button><button class="btn" data-assilevet>Sil</button></div>`);
  kutu.querySelector("[data-assilvaz]").onclick=()=>kutu.querySelector(".as-silsor").remove();
  kutu.querySelector("[data-assilevet]").onclick=()=>{
    if(asGercek())KDB.astroSil(id).then(()=>toast("Soru silindi")).catch(()=>toast("Silinemedi, tekrar dene"));
    else{AS.demo=AS.demo.filter(y=>y.id!==id);asCiz();toast("Soru silindi")}
  };
}
function asSayac(){const t=$("#asIn"),s=$("#asSay"),b=$("#asGo");if(!t)return;const n=t.value.length;if(s)s.textContent=`${n}/1500`;if(b)b.disabled=t.value.trim().length<15;try{localStorage.setItem("kulis_astro_taslak",t.value.slice(0,1500))}catch(e){}}
// ---- doğum saati ve ili: kayıtta alınmamış eski üyelere burada bir kere sorulur ----
AS.dg=undefined;AS.dgDuzenle=false;AS.dgForm={saat:"",yok:false,il:""};
function asDgYukle(){
  if(!asGercek()){AS.dg=(state.me&&state.me.dogum&&state.me.dogum.il)?state.me.dogum:null;return Promise.resolve(AS.dg)}
  if(AS.dg!==undefined)return Promise.resolve(AS.dg);
  return KDB.dogumOku().then(d=>{AS.dg=d&&d.il?d:null;return AS.dg}).catch(()=>{AS.dg=null;return null});
}
function asDgHTML(){
  if(AS.dg===undefined)return "";
  const f=AS.dgForm;
  if(AS.dg&&!AS.dgDuzenle)return `<div class="as-dg-ok">Doğum bilgin: <b>${AS.dg.saat?esc(AS.dg.saat):"saat bilinmiyor"} · ${esc(AS.dg.il)}</b><button type="button" id="asDgDeg">Değiştir</button></div>`;
  return `<section class="as-dg"><h3>Haritan daha net çıksın mı?</h3><p>${DOGUM_NOT}</p>
    <div class="dg-iki"><div><label class="lbl" for="asDgSaat">Doğum saatin</label><input id="asDgSaat" class="dg-in" type="time" value="${esc(f.yok?"":f.saat)}" ${f.yok?"disabled":""}></div>
    <div><label class="lbl" for="asDgIl">Doğduğun il</label><select id="asDgIl" class="dg-in"><option value="">Seç</option>${DOGUM_IL.map(x=>`<option${x===f.il?" selected":""}>${x}</option>`).join("")}</select></div></div>
    <button class="check dg-yok" id="asDgYok" role="checkbox" aria-checked="${f.yok}"><span class="bx">${f.yok?'<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="3"><path d="M5 12.5l4.2 4.2L19 7"/></svg>':""}</span><span style="font-size:14.5px">Doğum saatimi bilmiyorum</span></button>
    <div class="as-dg-alt"><button class="btn gold" id="asDgKaydet" ${f.il&&(f.yok||dogumSaatGecerli(f.saat))?"":"disabled"}>Kaydet</button>${AS.dgDuzenle?`<button type="button" class="lnk" id="asDgVaz">Vazgeç</button>`:""}</div></section>`;
}
function asDgCiz(){
  const y=$("#asDg");if(!y||!asAcik())return;y.innerHTML=asDgHTML();
  const ok=()=>{const b=$("#asDgKaydet");if(b){const f=AS.dgForm;b.disabled=!(f.il&&(f.yok||dogumSaatGecerli(f.saat)))}};
  const sa=$("#asDgSaat"),il=$("#asDgIl"),yk=$("#asDgYok");
  if(sa)sa.oninput=sa.onchange=()=>{AS.dgForm.saat=sa.value;ok()};
  if(il)il.onchange=()=>{AS.dgForm.il=il.value;ok()};
  if(yk)yk.onclick=()=>{AS.dgForm.yok=!AS.dgForm.yok;if(AS.dgForm.yok)AS.dgForm.saat="";asDgCiz()};
  const dg=$("#asDgDeg");if(dg)dg.onclick=()=>{AS.dgForm={saat:AS.dg.saat||"",yok:!AS.dg.saat,il:AS.dg.il};AS.dgDuzenle=true;asDgCiz()};
  const vz=$("#asDgVaz");if(vz)vz.onclick=()=>{AS.dgDuzenle=false;asDgCiz()};
  const kd=$("#asDgKaydet");if(kd)kd.onclick=()=>{
    const f=AS.dgForm,x={saat:f.yok?null:f.saat,il:f.il};kd.disabled=true;
    const bitti=()=>{AS.dg=x;AS.dgDuzenle=false;asDgCiz();toast("Doğum bilgin kaydedildi, haritan buna göre çıkacak");try{track("dogum_kaydet",{y:"astro"})}catch(e){}};
    if(asGercek())KDB.dogumKaydet(x).then(bitti).catch(()=>{kd.disabled=false;toast("Kaydedilemedi, tekrar dene")});
    else{state.me.dogum=x;save();bitti()}
  };
}
function showAstro(odak){
  if(!state.me){toast("Astroloğa sormak için önce üye ol");return}
  if(typeof MSF!=="undefined"&&MSF.on){toast("Astroloğa sormak için önce üye ol");return}
  asBasla();
  let taslak="";try{taslak=localStorage.getItem("kulis_astro_taslak")||""}catch(e){}
  const z=Z[state.me.s];
  openSheet(`<div id="asSayfa" class="as-sayfa">
    <div class="as-ust"><span class="as-ikon">${AS_IC}</span><div><h2>Kulis Astroloğu</h2><small>Derdini anlat, yıldızlara birlikte bakalım</small></div></div>
    <div id="asDg"></div>
    <div class="as-form">
      <p class="as-et" id="asKonuEt">Ne hakkında?</p>
      <div class="as-konular" role="group" aria-labelledby="asKonuEt">${AS_KONU.map(([k,a])=>`<button type="button" data-askonu="${k}" aria-pressed="${k===AS.konu}">${a}</button>`).join("")}</div>
      <label class="as-et" for="asIn">Anlat bakalım</label>
      <textarea id="asIn" maxlength="1500" rows="6" placeholder="Neye takıldın, ne yaşıyorsun? İçini dök. ${z?esc(z.n)+" burcuna ve ":"Burcuna ve "}doğum tarihine bakıp sana özel yorumlayalım.">${esc(taslak)}</textarea>
      <div class="as-alt"><small id="asSay">0/1500</small><button class="btn gold" id="asGo" disabled>Astroloğa gönder</button></div>
      <p class="as-not">Astrolog masası her sabah 10:00'da açılır, cevabın genelde 24 saat içinde gelir. Sorunu ve cevabı sadece sen görürsün, Akış'ta paylaşılmaz.</p>
    </div>
    <div id="asListe"></div>
    ${asGercek()?"":`<p class="hint" style="text-align:center">Deneme modu: sorular sadece bu cihazda duruyor.</p>`}
    <p class="hint as-eglence">Yorumlar eğlence amaçlıdır.</p>
  </div>`);
  const sh=$("#sheet");sh.classList.add("as-sh");
  sh.querySelectorAll("[data-askonu]").forEach(b=>b.onclick=()=>{AS.konu=b.dataset.askonu;sh.querySelectorAll("[data-askonu]").forEach(x=>x.setAttribute("aria-pressed",x===b))});
  const t=$("#asIn");t.oninput=asSayac;$("#asGo").onclick=asGonder;asSayac();
  asCiz();
  asDgYukle().then(asDgCiz);
  try{track("astro_ac")}catch(e){}
  if(odak)setTimeout(()=>{const k=$("#as_"+odak);if(k)k.scrollIntoView({block:"start",behavior:"smooth"})},120);
}
// burç sayfasına giriş kartı
if(typeof showBurcSayfa==="function"){const bsA=showBurcSayfa;showBurcSayfa=function(){const r=bsA.apply(this,arguments);try{
  const ust=$("#sheet .bs-ust");if(ust&&!$("#asGiris")&&state.me){const n=asYeni();
    let ilk=true;try{ilk=!localStorage.getItem("kulis_astro_gordu")}catch(e){}
    ust.insertAdjacentHTML("afterend",`<button type="button" class="as-giris" id="asGiris">${ilk?`<span class="as-giris-rozet">YENİ</span>`:""}<span class="as-giris-i">${AS_IC}</span><span class="as-giris-m"><b>Kulis Astroloğu'na sor</b><small>${n?"Cevabın geldi, okumak için dokun":"Derdini anlat, sana özel yorum gelsin"}</small></span><i class="as-giris-y"${n?"":" hidden"}>Cevap geldi</i><span class="as-giris-ok" aria-hidden="true">›</span></button>`);
    $("#asGiris").onclick=()=>{try{track("astro_giris");localStorage.setItem("kulis_astro_gordu","1")}catch(e){}showAstro()};asBasla();}
}catch(e){}return r}}
// bildirime dokununca ilgili soruya git
{const bgA=bildirimeGit;bildirimeGit=function(n){if(n&&n.type==="astro"){try{if(!n.read){n.read=true;if(REMOTE&&KDB.markNotifsRead)KDB.markNotifsRead([n.id]).catch(()=>{})}closeSheet();setTimeout(()=>showAstro(n.go&&n.go.astro),260)}catch(e){}return}return bgA.apply(this,arguments)}}
NIC.astro="spark";
// sayfa kapanınca özel sınıf kalksın
{const csA=closeSheet;closeSheet=function(){const r=csA.apply(this,arguments);try{$("#sheet").classList.remove("as-sh");AS.ekAcik=null}catch(e){}return r}}
// Akış'taki burç düğmesine cevap noktası
{const vA=vAkis;vAkis=function(){const r=vA.apply(this,arguments);try{asRozet()}catch(e){}return r}}
// girişten sonra dinlemeye başla (bekleyen cevap varsa düğmede nokta çıksın)
{let deneme=0;const t=setInterval(()=>{deneme++;if(asGercek()){asBasla();clearInterval(t)}else if(deneme>40)clearInterval(t)},1500)}
// test/deneme için: deneme modunda cevap yaz
window.__astroDemoCevap=(id,t)=>{const x=AS.demo.find(y=>y.id===id);if(!x)return false;if(!x.cevap){x.cevap={t,ts:Date.now()};x.durum="cevap"}else{x.ekCevap={t,ts:Date.now()};x.durum="kapali"}x.okundu=false;x.son=Date.now();asRozet();if(asAcik())asCiz();return true};

// Paketteki soru hakkı bitti: tek tek alınır. Yazdığı soru kaybolmasın diye saklanır, alınca kendiliğinden geri gelir
function astroHakBitti(){const t=$("#asIn"),m=t?t.value:"";track("astro_magaza");
  krediMagaza("astroSoru","Astroloğa soru","Paketindeki soru hakkını kullandın. Alacağın soru istediğin zaman kullanılır, süresi geçmez. 24 saatte cevap gelmezse hakkın geri verilir.",()=>{showAstro("soru");const y=$("#asIn");if(y&&m){y.value=m;y.oninput&&y.oninput()}})}
