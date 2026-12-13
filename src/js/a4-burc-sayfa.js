/* ============ BURÇ SAYFASI (13 Aralık 2026) ============
   Burca dokununca açılan dolu sayfa: Bugün / Bu hafta / Bu ay / 2027 sekmeleri, tılsımlar, "kulis" kartı,
   uyum testi, o burçtan bugün en çok tepki alan itiraf, haftanın üç kelimesi. Eski burç penceresinin yerine geçer.
   Günlük, haftalık ve aylık metinler eskisi gibi kendiliğinden yenilenir. 2027 yazıları gerçek gökyüzü olaylarına dayanır
   (Jüpiter Temmuz sonunda Aslan'dan Başak'a, Satürn ve Neptün bütün yıl Koç'ta, Mars ve Merkür retroları, tutulmalar). */
const BS_TARIH={koc:"21 Mart – 19 Nisan",boga:"20 Nisan – 20 Mayıs",ikizler:"21 Mayıs – 20 Haziran",yengec:"21 Haziran – 22 Temmuz",aslan:"23 Temmuz – 22 Ağustos",basak:"23 Ağustos – 22 Eylül",
  terazi:"23 Eylül – 22 Ekim",akrep:"23 Ekim – 21 Kasım",yay:"22 Kasım – 21 Aralık",oglak:"22 Aralık – 19 Ocak",kova:"20 Ocak – 18 Şubat",balik:"19 Şubat – 20 Mart"};
const BS_NIT=["Öncü","Sabit","Değişken"];
const BS_IN={koc:"Koç'un",boga:"Boğa'nın",ikizler:"İkizler'in",yengec:"Yengeç'in",aslan:"Aslan'ın",basak:"Başak'ın",terazi:"Terazi'nin",akrep:"Akrep'in",yay:"Yay'ın",oglak:"Oğlak'ın",kova:"Kova'nın",balik:"Balık'ın"};
const BS_COK={koc:"Koçlar",boga:"Boğalar",ikizler:"İkizler",yengec:"Yengeçler",aslan:"Aslanlar",basak:"Başaklar",terazi:"Teraziler",akrep:"Akrepler",yay:"Yaylar",oglak:"Oğlaklar",kova:"Kovalar",balik:"Balıklar"};
const BS_YON={koc:"Mars",boga:"Venüs",ikizler:"Merkür",yengec:"Ay",aslan:"Güneş",basak:"Merkür",terazi:"Venüs",akrep:"Plüton",yay:"Jüpiter",oglak:"Satürn",kova:"Uranüs",balik:"Neptün"};
const BS_KULIS={
  koc:["Korkusuz, hızlı, her işe ilk o atılır.","Tartışmayı kazandıktan sonra eve gidip haklı mıydım diye üç saat düşünür."],
  boga:["Sakin, kararlı, kimse onu yerinden oynatamaz.","Sevdiği kafede başka masaya oturtulunca bütün günü bozulur."],
  ikizler:["Herkesle konuşur, her konudan anlar.","Aynı anda dört sohbet yürütür, hiçbirinde ne dediğini hatırlamaz."],
  yengec:["Güçlü görünür, herkesin derdini dinler.","Altı yıl önceki bir mesajın ekran görüntüsünü hâlâ saklar."],
  aslan:["Işıklar hep onun üstünde, özgüveni tavan.","Hikâyesine bakmayan arkadaşının adını aklının bir köşesine yazar."],
  basak:["Düzenli, titiz, her şeyi planlamış.","Gönderdiği mesajı gönderdikten sonra yazım hatası için dört kez okur."],
  terazi:["Zarif, dengeli, herkesle arası iyi.","Ne yiyeceğine karar veremediği için yemeği soğutur."],
  akrep:["Gizemli, sakin, hiçbir şey belli etmez.","Görüldü atıp cevap vermez, ama sen çevrimiçi olunca anında fark eder."],
  yay:["Özgür, neşeli, her yere gitmeye hazır.","Bir sonraki seyahatini planlarken bu ayın kirasını unutur."],
  oglak:["Soğukkanlı, planlı, her şey kontrol altında.","İlk mesajı on dört kez yazıp siler, sonra “naber” atar."],
  kova:["Farklı, fikirleri hep bir adım önde.","Herkese “ben duygusal biri değilim” der, gece üçte duygusal şarkı listesi yapar."],
  balik:["Hassas, hayalperest, herkesi anlar.","Kafasında kurduğu senaryoda üç kere evlenip boşanmıştır, karşı taraftan habersiz."]};
const BS_KELIME=["Sabır","Söz","Dinlenmek","Cesaret","Sadelik","Merak","Affetmek","Odak","Şefkat","Sınır","Cömertlik","Dürüstlük","Oyun","Sessizlik","Adım","Güven","Hafiflik","Sabah","Teşekkür","Yürüyüş","Bırakmak","Hatırlamak","Denge","Kahkaha"];
const BS_RENK=[["Bordo","#6E2A3A"],["Lacivert","#1E2C5A"],["Altın sarısı","#C9A227"],["Zümrüt yeşili","#2E8B6E"],["Lila","#9C7BD3"],["Krem","#E9DCC2"],["Gece mavisi","#22305E"],["Mercan","#FF8A65"],["Gümüş gri","#A9B2C3"],["Turuncu","#E8823A"],["Bej","#CDB894"],["Vişne","#8E1F3A"]];
const BS_EV=["kendinle, imajınla ve yeni başlangıçlarınla","para, kazanç ve kendine verdiğin değerle","iletişim, kısa yollar ve yakın çevrenle","evin, ailen ve iç huzurunla",
  "aşk, keyif ve yaratıcılığınla","iş düzenin, günlük rutinlerin ve sağlığınla","ilişkilerin ve ortaklıklarınla","ortak para, derin bağlar ve dönüşümle",
  "eğitim, uzak yerler ve inançlarınla","kariyerin, hedeflerin ve görünürlüğünle","arkadaşların, toplulukların ve umutlarınla","iç dünyan, dinlenme ve kapanışlarla"];
const BS_YIL={
  koc:["Satürn yıl boyunca senin burcunda. 2027 bir sınav yılı ama sonunda daha sağlam bir sen var.","Acele etme, ama durma da."],
  boga:["Gökyüzü 2027'de senden yavaşlamanı değil, köklenmeni istiyor.","Bırakmadığın şey seni de tutar."],
  ikizler:["Uranüs burcunda; hayatının bir köşesi beklenmedik biçimde yenileniyor.","Fikrini değiştirmek zayıflık değil."],
  yengec:["2027 sana güvenli limanını yeniden kurmayı öğretiyor.","Her kapıyı açık tutmak zorunda değilsin."],
  aslan:["Yılın ilk yarısı sahne hâlâ senin; Jüpiter burcundan çıkmadan ışığını iyi kullan.","Alkış güzel, ama kendi sesin daha güzel."],
  basak:["Temmuz sonunda Jüpiter burcuna geliyor; 12 yılda bir gelen büyüme dönemin başlıyor.","Mükemmel olmasın, başlasın."],
  terazi:["Satürn ilişkiler alanında; 2027 kimin gerçekten yanında olduğunu netleştiriyor.","Hayır demek de bir denge."],
  akrep:["Yılın ilk yarısı kariyer, ikinci yarısı arkadaşlar; sahnen genişliyor.","Herkese değil, doğru kişiye açıl."],
  yay:["Yıl seni uzaklara, yeni öğrenmelere ve yeni bir bakış açısına çağırıyor.","Yolda olmak da bir varış."],
  oglak:["Satürn ev ve aile alanında; 2027 temeli yeniden atma yılı.","Yük taşımak zorunda olduğunu sandığın şeyleri bir kere tart."],
  kova:["Jüpiter yılın yarısında ilişkiler alanında; yeni bir ortaklık kapıda olabilir.","Yakın olmak, kendinden vazgeçmek değil."],
  balik:["Neptün ve Satürn para alanında; 2027 hayallerini somut bir bütçeye bağlıyor.","Rüyanın da bir planı olur."]};
const bsEv=(gezegenIdx,i)=>((gezegenIdx-i+12)%12);// 0 tabanlı ev numarası (bütün burç evleri)
function bsYilHTML(sign){
  const z=Z[sign],i=z.i,[giris,cumle]=BS_YIL[sign];
  const jA=bsEv(4,i),jB=bsEv(5,i),sat=bsEv(0,i);
  return `<p class="bs-alinti">“${cumle}”</p>
    <p class="bs-p">${giris}</p>
    <div class="bs-yil-kart"><small>Ocak – Temmuz · Jüpiter Aslan'da</small><p>Şans ve büyüme gezegeni ${jA+1}. evinde: ${BS_EV[jA]} ilgili konular kolaylaşıyor. Bir kapı açılırsa düşünmeden kapatma.</p></div>
    <div class="bs-yil-kart"><small>Temmuz sonu – Aralık · Jüpiter Başak'ta</small><p>Jüpiter ${jB+1}. evine geçiyor; ilgin ${BS_EV[jB]} ilgili alana kayıyor. Yılın ikinci yarısında emeğinin karşılığını burada görürsün.</p></div>
    <div class="bs-yil-kart"><small>Bütün yıl · Satürn Koç'ta</small><p>Disiplin gezegeni ${sat+1}. evinde: ${BS_EV[sat]} ilgili konularda sabır ve sorumluluk istiyor. Kestirme yol yok, ama attığın her adım kalıcı.</p></div>
    <h4 class="bs-h">2027'nin önemli tarihleri</h4>
    <ul class="bs-tarih">
      <li><b>10 Ocak – 1 Nisan</b><span>Mars retrosu: eski işlere, yarım kalan planlara dönüş</span></li>
      <li><b>6 Şubat</b><span>Kova'da halkalı Güneş tutulması</span></li>
      <li><b>9 Şubat – 3 Mart</b><span>Merkür retrosu (Balık): mesajları iki kere oku</span></li>
      <li><b>20 Şubat</b><span>Başak'ta Ay tutulması</span></li>
      <li><b>10 Haziran – 4 Temmuz</b><span>Merkür retrosu (Yengeç): eski dostlar, eski konular</span></li>
      <li><b>Temmuz sonu</b><span>Jüpiter Başak'a geçiyor</span></li>
      <li><b>2 Ağustos</b><span>Aslan'da tam Güneş tutulması, yılın en büyük gökyüzü olayı</span></li>
      <li><b>7 – 28 Ekim</b><span>Merkür retrosu (Akrep): sırlar ve yüzleşmeler</span></li>
    </ul>`;
}
function bsAyEvresi(){const syn=29.530588853,ref=Date.UTC(2000,0,6,18,14),yas=(((Date.now()-ref)/864e5)%syn+syn)%syn,ill=(1-Math.cos(2*Math.PI*yas/syn))/2;
  const ad=yas<1.85?"Yeni ay":yas<5.54?"Hilal":yas<9.23?"İlk dördün":yas<12.92?"Şişkin ay":yas<16.61?"Dolunay":yas<20.3?"Küçülen ay":yas<23.99?"Son dördün":yas<27.68?"Balsamik ay":"Yeni ay";
  const not=yas<14.77?"Büyüyen ay: başlamak ve eklemek için iyi bir dönem.":"Küçülen ay: bırakmak, toparlamak ve bitirmek için iyi bir dönem.";
  return {yas,ill:Math.round(ill*100),ad,not,dolunay:Math.round(((14.77-yas)+syn)%syn)}}
function bsAySvg(y,s){const syn=29.530588853,f=y/syn,r=16,c=20,k=Math.cos(2*Math.PI*f)*r,sag=f<.5;
  return `<svg viewBox="0 0 40 40" width="${s}" height="${s}" aria-hidden="true"><circle cx="${c}" cy="${c}" r="${r}" fill="var(--yuzey2)"/><path d="M${c} ${c-r} A${r} ${r} 0 0 ${sag?1:0} ${c} ${c+r} A${Math.abs(k)} ${r} 0 0 ${(sag?k>0:k<0)?0:1} ${c} ${c-r}z" fill="var(--kagit)"/></svg>`}
function bsNoktalar(n){return `<span class="bs-nk" aria-label="5 üzerinden ${n}">${[1,2,3,4,5].map(x=>`<i class="${x<=n?"dolu":""}"></i>`).join("")}</span>`}
function bsItiraf(sign){
  const gun=Date.now()-36e5*36;const l=(R.mapped||allPosts()).filter(p=>!p.anon&&p.u!=="me"&&p.uid&&U[p.uid]&&U[p.uid].s===sign&&p.ts&&p.ts>gun-6*864e5);
  if(!l.length)return null;return l.sort((a,b)=>reactTotal(b)-reactTotal(a))[0]}
const BS={sign:null,donem:"gun",uyum:null};
function showBurcSayfa(sign,donem){
  sign=sign||(state.me&&state.me.s)||"koc";donem=donem||"gun";BS.sign=sign;BS.donem=donem;
  const z=Z[sign],benim=state.me&&state.me.s===sign,d=new Date();
  const sek=[["gun","Bugün"],["hafta","Bu hafta"],["ay","Bu ay"],["yil","2027"]];
  let govde="";
  const meter=(a,n)=>`<div class="bs-met"><small>${a}</small>${bsNoktalar(n)}</div>`;
  if(donem==="gun"){const r=daily(sign),ay=bsAyEvresi(),h=hsh(dayKey()+sign+"saat"),saat=String(18+h%6).padStart(2,"0")+":"+String((h>>3)%6*10).padStart(2,"0");
    const renk=BS_RENK.find(x=>x[0]===r.renk)||BS_RENK[hsh(dayKey()+sign+"rk")%BS_RENK.length];
    const iyi=SIGNS.filter(x=>x.k!==sign).map(x=>({k:x.k,p:uyum(sign,x.k)})).sort((a,b)=>b.p-a.p).slice(0,3);
    const kel=[0,1,2].map(n=>BS_KELIME[hsh(haftaKey()+sign+"kl"+n)%BS_KELIME.length]).filter((x,i,a)=>a.indexOf(x)===i);
    const it=bsItiraf(sign),uy=BS.uyum&&BS.uyum!==sign?BS.uyum:iyi[0].k,up=uyum(sign,uy);
    govde=`<blockquote class="bs-alinti">“${r.genel}”</blockquote>
      <div class="bs-metler">${meter("Gönül",r.puan.ask)}${meter("İş ve para",r.puan.is)}${meter("İç dünya",r.puan.ruh)}</div>
      <div class="bs-kart bs-ay">${bsAySvg(ay.yas,40)}<div><b>Gökyüzünde şu an</b><small>${ay.ad}, %${ay.ill} aydınlık. ${ay.not}</small></div></div>
      <div class="bs-sec"><small class="bs-k">En iyi anlaştığın burçlar</small><div class="bs-cipler">${iyi.map(x=>`<button type="button" class="bs-cip" data-bsu="${x.k}">${Z[x.k].g} ${Z[x.k].n}</button>`).join("")}</div></div>
      <h4 class="bs-h">Bugünün tılsımları</h4>
      <div class="bs-uclu"><div class="bs-kart"><small>Saat</small><b>${saat}</b></div><div class="bs-kart"><small>Renk</small><b class="bs-renk"><i style="background:${renk[1]}"></i>${renk[0]}</b></div><div class="bs-kart"><small>Sayı</small><b>${r.sayi}</b></div></div>
      <h4 class="bs-h">${BS_IN[sign]} kulisi</h4>
      <div class="bs-kart bs-kulis"><div><small>Sahnede</small><p>${BS_KULIS[sign][0]}</p></div><div><small class="nar">Kuliste</small><p>${BS_KULIS[sign][1]}</p></div></div>
      <h4 class="bs-h">Uyum testi</h4>
      <div class="bs-kart"><div class="bs-uy-sec" role="group" aria-label="Burç seç">${SIGNS.filter(x=>x.k!==sign).map(x=>`<button type="button" data-bsu="${x.k}" aria-pressed="${x.k===uy}">${x.g} ${x.n}</button>`).join("")}</div>
        <div class="bs-uy"><svg viewBox="0 0 80 80" width="84" height="84" role="img" aria-label="Uyum yüzde ${up}"><circle cx="40" cy="40" r="33" fill="none" stroke="var(--yuzey2)" stroke-width="7"/><circle cx="40" cy="40" r="33" fill="none" stroke="var(--nar)" stroke-width="7" stroke-linecap="round" stroke-dasharray="${(2*Math.PI*33*up/100).toFixed(1)} 207.3" transform="rotate(-90 40 40)"/><text x="40" y="46" text-anchor="middle" fill="currentColor" font-family="Newsreader,Georgia,serif" font-size="20">%${up}</text></svg>
          <ul><li><span>Element</span><b>${z.e===Z[uy].e?`İkisi de ${EL[z.e].toLocaleLowerCase("tr")}`:`${EL[z.e]} · ${EL[Z[uy].e]}`}</b></li><li><span>Tempo</span><b>${BS_NIT[z.i%3]===BS_NIT[Z[uy].i%3]?`İkisi de ${BS_NIT[z.i%3].toLocaleLowerCase("tr")}`:`${BS_NIT[z.i%3]} · ${BS_NIT[Z[uy].i%3]}`}</b></li><li><span>Yöneticiler</span><b>${BS_YON[sign]} · ${BS_YON[uy]}</b></li></ul></div>
        <p class="bs-uy-not">${uyumText(sign,uy,up)}</p></div>
      ${it?`<h4 class="bs-h">Bu hafta ${BS_COK[sign]} ne itiraf etti</h4><button type="button" class="bs-kart bs-it" data-bsit="${it.id}"><p>“${esc(it.t.length>160?it.t.slice(0,158)+"…":it.t)}”</p><small>${esc((U[it.uid]||{}).n||"")} · ${it.ago||""}${reactTotal(it)?` · ${reactTotal(it)} tepki`:""}</small></button>`:""}
      <h4 class="bs-h">Haftanın üç kelimesi</h4><div class="bs-cipler">${kel.map(x=>`<span class="bs-kelime">${x}</span>`).join("")}</div>`}
  else if(donem==="hafta"){const r=haftalik(sign);govde=`<p class="muted bs-tarihce">${haftaAraligi()}</p><blockquote class="bs-alinti">“${r.genel}”</blockquote>
      <div class="bs-metler">${meter("Gönül",r.puan.ask)}${meter("İş ve para",r.puan.is)}${meter("İç dünya",r.puan.ruh)}</div>
      <div class="bs-blok"><b>Gönül</b><p>${r.ask}</p></div><div class="bs-blok"><b>İş ve para</b><p>${r.is}</p></div><div class="bs-blok"><b>İç dünya</b><p>${r.ruh}</p></div>
      <div class="bs-uclu iki"><div class="bs-kart"><small>Haftanın en iyi günü</small><b>${r.iyi}</b></div><div class="bs-kart"><small>Yenilenir</small><b>Her Pazartesi</b></div></div>`}
  else if(donem==="ay"){const r=aylik(sign);govde=`<p class="muted bs-tarihce">${AYLAR[d.getMonth()]} ${d.getFullYear()}</p><blockquote class="bs-alinti">“${r.genel}”</blockquote>
      <div class="bs-blok"><b>Gönül</b><p>${r.ask}</p></div><div class="bs-blok"><b>İş ve para</b><p>${r.is}</p></div>
      <div class="bs-uclu iki"><div class="bs-kart"><small>Öne çıkan günler</small><b>${r.gunler[0]} ve ${r.gunler[1]} ${AYLAR[d.getMonth()]}</b></div><div class="bs-kart"><small>Yenilenir</small><b>Her ayın 1'i</b></div></div>`}
  else govde=bsYilHTML(sign);
  openSheet(`<div class="bs-ust"><div class="bs-hero"><span class="bs-glyph" aria-hidden="true">${z.g}</span><div><h2>${z.n}</h2><small>${BS_TARIH[sign]}${benim?" · senin burcun":""}</small>
      <div class="bs-rozet"><span>${EL[z.e]}</span><span>${BS_NIT[z.i%3]}</span><span>Yöneticisi ${BS_YON[sign]}</span></div></div></div>
      <button class="x" id="bsX" aria-label="Kapat">${IC.close}</button></div>
    <div class="bs-burclar" role="group" aria-label="Burç seç">${SIGNS.map(x=>`<button type="button" data-bss="${x.k}" aria-pressed="${x.k===sign}" aria-label="${x.n}" title="${x.n}">${x.g}</button>`).join("")}</div>
    <div class="bs-sekme" role="tablist">${sek.map(([k,l])=>`<button role="tab" data-bsd="${k}" aria-selected="${k===donem}">${l}</button>`).join("")}</div>
    <div class="bs-govde">${govde}</div>
    ${REMOTE&&benim?`<button class="btn wide bs-cta" id="bsCta">Keşfet'te seninle uyumlu itiraflar</button>`:""}
    <p class="hint" style="margin-top:14px;text-align:center">Günlük yorum her gün, haftalık her Pazartesi, aylık her ayın 1'inde yenilenir. Ay evresi hesaplanır. Yorumlar eğlence amaçlıdır.</p>`);
  const sh=$("#sheet");sh.classList.add("bs-sayfa");
  $("#bsX").onclick=closeSheet;
  sh.querySelectorAll("[data-bss]").forEach(b=>b.onclick=()=>{BS.uyum=null;showBurcSayfa(b.dataset.bss,donem)});
  sh.querySelectorAll("[data-bsd]").forEach(b=>b.onclick=()=>{try{track("burc_sekme",{d:b.dataset.bsd})}catch(e){}showBurcSayfa(sign,b.dataset.bsd)});
  sh.querySelectorAll("[data-bsu]").forEach(b=>b.onclick=()=>{BS.uyum=b.dataset.bsu;const y=sh.scrollTop;showBurcSayfa(sign,"gun");$("#sheet").scrollTop=y});
  const it=sh.querySelector(".bs-it");if(it)it.onclick=()=>{closeSheet();setTimeout(()=>showPost(it.dataset.bsit),250)};
  const cta=$("#bsCta");if(cta)cta.onclick=()=>{closeSheet();state.tab="kesfet";render();scrollTo(0,0)};
}
{const shEski=showDaily;showDaily=function(sign,donem){try{showBurcSayfa(sign,donem)}catch(e){console.warn("burç sayfası",e);shEski(sign,donem)}}}
// sayfa kapanınca özel sınıf kalksın
{const csB=closeSheet;closeSheet=function(){const r=csB.apply(this,arguments);try{$("#sheet").classList.remove("bs-sayfa")}catch(e){}return r}}
