/* ============ GÜNÜN SORUSU ============ */
// Liste tarihe bağlı (29 Aralık 2026): ilk soru 29 Aralık akşamının, sonrakiler sırayla ertesi akşamların. Son soru 28 Şubat 2027 akşamı.
// Kural: bir soru 2 ay dolmadan tekrar gelmez, sıra hiç aynı olmaz, dönenler en çok cevap alanlardan seçilir, aile sorusu konmaz.
// Yeni dönemin soruları listenin SONUNA eklenir, baştakiler silinmez (silinirse günler kayar). Test: tests/site/gunun-sorusu.mjs
const QUESTIONS=["Bir ilişkide asla affetmeyeceğin şey ne?","En son kime uzun uzun mesaj yazdın?","2026'da geride bırakmak istediğin tek şey ne?","2027'de ilk ne değişsin istersin?","Eski sevgilin bugün yazsa cevap verir misin?","Hoşlandığında ilk adımı sen mi atarsın, yoksa bekler misin?","Hangi huyun yüzünden en çok laf yiyorsun?","Gece 3'te uyanıksan sebebi genelde ne?","Birinden soğuman için ne yapması yeter?","En son neye boşuna para harcadın?","Çok sevip sonra dinleyemediğin bir şarkı var mı?","Sevdiğin biri için yaptığın en saçma şey neydi?","Şu an bir bilet alsan nereye giderdin?","Arkadaşlıkta seni en çok ne kırar?","Kıskanç mısın? En son neye bozuldun?","Bugün kendine bir söz versen ne olurdu?","İlk buluşmada neyi görünce kalkıp gidersin?","Hiç beklemediğin birinden iyilik gördün mü?","İnsanlar seni ilk görünce ne sanıyor?","Kimsenin bilmediği en büyük hayalin ne?","Mesajına saatlerce cevap gelmeyince ne düşünürsün?","Bir günlüğüne başka biri olsan kim olurdun?","Gizlice hâlâ takip ettiğin biri var mı?","Bir mesajı yazıp silip göndermediğin oldu mu? Kime?","En son ne için özür diledin?","Seni en son kim şaşırttı?","Ayrıldığın birinden sende kalan bir eşya var mı?","En çok özlediğin koku ne?","Hayır diyemediğin için başına ne geldi?","Birinin mesajını görüp bilerek cevap vermediğin oldu mu? Neden?","On yıl önceki haline tek cümle söylesen ne derdin?","Kendine en son ne zaman ‘aferin’ dedin?","Aşk mı, huzur mu? Neden?","Birine hiç söylemediğin bir iltifat var mı?","Seni en çabuk ne sinirlendirir?","En sevdiğin ama utandığın şarkı hangisi?","Uzaktan ilişki yürür mü, denedin mi?","Sence seni en iyi kim tanıyor?","Kaybettiğin bir arkadaşlığı geri getirmek ister miydin?","Çocukken sakladığın bir şey var mı?","Bir gün işe ya da okula gitmesen o günü nasıl geçirirdin?","Şu an hayatında bir şeyi bırakabilsen ne olurdu?","Sana söylenen en güzel söz neydi?","Hoşlandığın kişi bunu anlasın diye ne yaparsın?","Kimsenin bilmediği bir alışkanlığın?","Şu an aklından geçen kişi kim, adını vermeden anlat.","Başına gelen en kötü Sevgililer Günü nasıldı?","Sevgilin olsun istiyor musun, yoksa böyle iyi mi?","Bir günlüğüne görünmez olsan ne yapardın?","Kimin yanında kendin gibi olabiliyorsun?","En son kimi kıskandın?","En son hangi filmde ya da dizide gözün doldu?","Bir arkadaşına hiç söylemediğin gerçek ne?","Affettiğine pişman olduğun biri var mı?","En son kime ‘keşke’ dedin?","Tanımadığın birine içini döktüğün oldu mu?","Bugün seni gülümseten küçük bir şey?","Takıntı yaptığın saçma bir şey var mı?","Birine hâlâ kızgın mısın? Neden?","Seni tek kelimeyle anlatsalar hangi kelime olurdu?","İlk görüşte aşka inanır mısın, yaşadın mı?","Bu kıştan aklında ne kalacak?"];
const SORU_ILK=Math.floor((Date.parse("2026-12-29T21:00:00+03:00")-18*3600e3)/864e5)+1;
// Yedek: liste biter de yenisi eklenmezse kart boş kalmasın. Güne özel sorular atlanır, sıra değişir.
const SORU_GUNLUK=new Set(["2026'da geride bırakmak istediğin tek şey ne?","2027'de ilk ne değişsin istersin?","Başına gelen en kötü Sevgililer Günü nasıldı?","Bu kıştan aklında ne kalacak?"]);
// Günün sorusu her akşam 21:00'de (Kulis Saati başlarken, Türkiye saati) değişir, ertesi akşam 21:00'e kadar aynı kalır (12 Aralık 2026).
function todayQ(t=Date.now()){
  const n=Math.floor((t-18*3600e3)/864e5)+1,k=Math.max(0,n-SORU_ILK);
  if(k<QUESTIONS.length)return {i:k,t:QUESTIONS[k],day:n};
  const y=QUESTIONS.filter(q=>!SORU_GUNLUK.has(q)),j=(k-QUESTIONS.length)%y.length,e=(j^1)<y.length?j^1:j;
  return {i:QUESTIONS.indexOf(y[e]),t:y[e],day:n};
}
// Aynı soru aylar sonra yeniden sorulabilir: sadece bu dönemin (son 45 gün) cevabı sayılır, eski cevap yenisini engellemez.
function soruCevabi(p,q){return p.cat==="soru"&&p.q===q&&(!p.ts||p.ts>Date.now()-45*864e5)}
function qCard(){
  if(!state.me)return "";const q=todayQ();
  const n=allPosts().filter(p=>soruCevabi(p,q.t)).length;
  const ks=typeof kulisSaatiAcik==="function"&&kulisSaatiAcik();
  return `<div class="qc qc-ince${ks?" qc-canli":""}"><small>${ks?`<span class="ks-nokta"></span>Kulis Saati · şu an herkes burada`:"Günün sorusu"}</small><b>${esc(q.t)}</b><div class="qc-f"><span>${n?`${n} cevap`:"İlk cevabı sen yaz"}</span>${n?`<button class="qc-see" data-cat="soru">Cevapları gör</button>`:""}<button class="btn sm" id="qcGo">Cevapla</button></div></div>`;
}
function dailyCard(){
  const me=state.me;if(!me||!Z[me.s])return "";
  return `<button class="dh dh-ince" id="dhCard" style="--acc:${me.c||"#E8505B"}"><span class="dh-z">${Z[me.s].g}</span><span class="dh-t"><small>${Z[me.s].n} için bugün</small></span><span class="dh-sek">Günlük · Haftalık · Aylık</span><span class="dh-go">${IC.chev}</span></button>`;
}
function dots(n){return `<span class="dh-dots" aria-label="5 üzerinden ${n}">${[1,2,3,4,5].map(i=>`<i class="${i<=n?"on":""}"></i>`).join("")}</span>`}
function showDaily(sign,donem){
  sign=sign||state.me.s;donem=donem||"gun";if(donem!=="gun"&&burcKapali()){showPremium("burc");return}const z=Z[sign],d=new Date();
  const sek=`<div class="dh-sekme" role="tablist">${[["gun","Günlük"],["hafta","Haftalık"],["ay","Aylık"]].map(([k,l])=>`<button role="tab" data-dhd="${k}" aria-selected="${k===donem}">${l}</button>`).join("")}</div>`;
  const tarih=donem==="gun"?`${d.getDate()} ${AYLAR[d.getMonth()]} ${GUNLER[d.getDay()]}`:donem==="hafta"?haftaAraligi():`${AYLAR[d.getMonth()]} ${d.getFullYear()}`;
  let govde="";
  if(donem==="gun"){const r=daily(sign);govde=`<p class="dh-genel">${r.genel}</p>
    <div class="dh-sec"><div class="dh-st"><b>Aşk</b>${dots(r.puan.ask)}</div><p>${r.ask}</p></div>
    <div class="dh-sec"><div class="dh-st"><b>İş ve para</b>${dots(r.puan.is)}</div><p>${r.is}</p></div>
    <div class="dh-sec"><div class="dh-st"><b>Ruh hali</b>${dots(r.puan.ruh)}</div><p>${r.ruh}</p></div>
    <div class="dh-chips"><div><small>Şanslı renk</small><b>${r.renk}</b></div><div><small>Şanslı sayı</small><b>${r.sayi}</b></div><div><small>Günün uyumu</small><b>${Z[r.uyum].g} ${Z[r.uyum].n}</b></div></div>`}
  else if(donem==="hafta"){const r=haftalik(sign);govde=`<p class="dh-genel">${r.genel}</p>
    <div class="dh-sec"><div class="dh-st"><b>Aşk</b>${dots(r.puan.ask)}</div><p>${r.ask}</p></div>
    <div class="dh-sec"><div class="dh-st"><b>İş ve para</b>${dots(r.puan.is)}</div><p>${r.is}</p></div>
    <div class="dh-sec"><div class="dh-st"><b>Ruh hali</b>${dots(r.puan.ruh)}</div><p>${r.ruh}</p></div>
    <div class="dh-chips dh-chips2"><div><small>Haftanın en iyi günü</small><b>${r.iyi}</b></div><div><small>Yenilenme</small><b>Her Pazartesi</b></div></div>`}
  else{const r=aylik(sign);govde=`<p class="dh-genel">${r.genel}</p>
    <div class="dh-sec"><div class="dh-st"><b>Aşk</b>${dots(r.puan.ask)}</div><p>${r.ask}</p></div>
    <div class="dh-sec"><div class="dh-st"><b>İş ve para</b>${dots(r.puan.is)}</div><p>${r.is}</p></div>
    <div class="dh-chips dh-chips2"><div><small>Ayın öne çıkan günleri</small><b>${r.gunler[0]} ve ${r.gunler[1]} ${AYLAR[d.getMonth()]}</b></div><div><small>Yenilenme</small><b>Her ayın 1'i</b></div></div>`}
  openSheet(`<div class="sheet-head"><h2>Burç yorumu</h2></div>${sek}
    <p class="muted" style="font-size:13px;margin:0 0 14px">${tarih}</p>
    <div class="dh-pick" role="group" aria-label="Burç seç">${SIGNS.map(x=>`<button data-dhs="${x.k}" aria-pressed="${x.k===sign}" aria-label="${x.n}" title="${x.n}">${x.g}</button>`).join("")}</div>
    <div class="dh-hero"><span class="dh-big">${z.g}</span><div><h3>${z.n}</h3><small>${EL[z.e]} grubu${sign===state.me.s?", senin burcun":""}</small></div></div>
    ${govde}
    <p class="hint" style="margin-top:14px;text-align:center">Günlük yorum her gün, haftalık her Pazartesi, aylık her ayın 1'inde kendiliğinden yenilenir. Eğlence amaçlıdır.</p>`);
  $("#sheet").querySelectorAll("[data-dhs]").forEach(b=>b.onclick=()=>showDaily(b.dataset.dhs,donem));
  $("#sheet").querySelectorAll("[data-dhd]").forEach(b=>b.onclick=()=>showDaily(sign,b.dataset.dhd));
}


// haftalık ve aylık burç yorumu Premium'da, günlük herkese açık
function burcKapali(){return REMOTE&&!R.acilis&&!state.premium}
