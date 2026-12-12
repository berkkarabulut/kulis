/* ============ GÜNÜN SORUSU ============ */
const QUESTIONS=["En son kime yalan söyledin ve neden?","Hâlâ unutamadığın bir cümle var mı?","Kimseye söylemediğin bir korkun ne?","Geri dönebilsen hangi gün olurdu?","Birinden hâlâ özür bekliyor musun?","En son ne zaman ağladın?","İlk aşkın şimdi ne yapıyor sence?","Ailene hiç söyleyemediğin şey ne?","Şu an aklından geçen kişi kim, adını vermeden anlat.","Hayatında en çok pişman olduğun karar?","Bir günlüğüne görünmez olsan ne yapardın?","En son kimi kıskandın?","Biri sana ‘seni seviyorum’ dese şu an kim olmasını isterdin?","İş yerinde/okulda kimseye söyleyemediğin şey ne?","Eski sevgiline son bir mesaj atabilsen ne yazardın?","En utanç verici anın hangisi?","Kimsenin bilmediği bir yeteneğin var mı?","Bir arkadaşına hiç söylemediğin gerçek ne?","Gece uyumadan önce en çok ne düşünüyorsun?","Hayatında birine ‘keşke’ dediğin an?","Telefonunda kimseye göstermediğin şey ne?","Bugün seni gülümseten küçük bir şey?","Birine hâlâ kızgın mısın? Neden?","İlk görüşte aşka inanır mısın, yaşadın mı?","En son ne zaman yalnız hissettin?","Kendinde değiştirmek istediğin tek şey ne?","Hiç kimseye anlatmadığın bir sırrın?","Annene/babana söyleyemediğin bir teşekkür var mı?","Gizlice hâlâ takip ettiğin biri var mı?","Bir günlüğüne başka biri olsan kim olurdun?","En büyük hayalin ne, kimse bilmiyor olsa bile?","Bugün kimseye anlatamadığın ne oldu?","Bir ilişkide asla affetmeyeceğin şey ne?","Seni en son kim şaşırttı?","Bir mesajı yazıp silip göndermediğin oldu mu? Kime?","Çocukken sakladığın bir şey var mı?","Kendine en son ne zaman ‘aferin’ dedin?","Hiç birinin mesajını görüp cevap vermedin mi? Neden?","En çok özlediğin koku ne?","Şu an hayatında bir şeyi bırakabilsen ne olurdu?","Bir yabancıya söylemesi daha kolay olan şey ne?","En sevdiğin ama utandığın şarkı hangisi?","Kimsenin bilmediği bir alışkanlığın?","Birine hiç söylemediğin bir iltifat var mı?","Sence seni en iyi kim tanıyor?"];
// Günün sorusu her akşam 21:00'de (Kulis Saati başlarken, Türkiye saati) değişir, ertesi akşam 21:00'e kadar aynı kalır (12 Aralık 2026).
function todayQ(){const n=Math.floor((Date.now()-18*3600e3)/864e5)+1;return {i:n%QUESTIONS.length,t:QUESTIONS[n%QUESTIONS.length],day:n}}
function qCard(){
  if(!state.me)return "";const q=todayQ();
  const n=allPosts().filter(p=>p.cat==="soru"&&p.q===q.t).length;
  const ks=typeof kulisSaatiAcik==="function"&&kulisSaatiAcik();
  return `<div class="qc qc-ince${ks?" qc-canli":""}"><small>${ks?`<span class="ks-nokta"></span>Kulis Saati · şu an herkes burada`:"Günün sorusu"}</small><b>${esc(q.t)}</b><div class="qc-f"><span>${n?`${n} cevap`:"İlk cevabı sen yaz"}</span>${n?`<button class="qc-see" data-cat="soru">Cevapları gör</button>`:""}<button class="btn sm" id="qcGo">Cevapla</button></div></div>`;
}
function dailyCard(){
  const me=state.me;if(!me||!Z[me.s])return "";
  return `<button class="dh dh-ince" id="dhCard" style="--acc:${me.c||"#E8505B"}"><span class="dh-z">${Z[me.s].g}</span><span class="dh-t"><small>${Z[me.s].n} için bugün</small></span><span class="dh-sek">Günlük · Haftalık · Aylık</span><span class="dh-go">${IC.chev}</span></button>`;
}
function dots(n){return `<span class="dh-dots" aria-label="5 üzerinden ${n}">${[1,2,3,4,5].map(i=>`<i class="${i<=n?"on":""}"></i>`).join("")}</span>`}
function showDaily(sign,donem){
  sign=sign||state.me.s;donem=donem||"gun";const z=Z[sign],d=new Date();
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

