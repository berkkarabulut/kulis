/* ============ SOHBET OYUNLARI · 2. PARTİ ============
   4'lü Bağla, Beni Ne Kadar Tanıyorsun, Burç Uyumu, Doğruluk mu Cesaret mi, Emojiyle Bul.
   Altyapı (davet, kabul, sonuç kartı, oyun ekranı, kurallar) c2-sohbet-oyun.js'te; burada sadece oyunların kendisi var. */
Object.assign(OY_TUR,{
  tani:{ad:"Beni Ne Kadar Tanıyorsun?",kisa:"5 soru · uyum testi",bolum:"tan",renk:["#FF8FC2","#E0459A","#A8125A"],
    ikon:'<path d="M24 40S8 31 8 19a8 8 0 0 1 16-3 8 8 0 0 1 16 3c0 12-16 21-16 21z"/>',
    sonucMetni:o=>{const s=taniSkor(o);return `🎮 Beni Ne Kadar Tanıyorsun bitti · %${s.uyum} uyum`},
    sonucKart:o=>{const s=taniSkor(o),me=R.uid,ot=oyKarisi(o);return {rozet:`%${s.uyum} UYUM`,orta:`<div class="oy-sonuc-not">Sen ${s.bil[me]||0}/5 bildin · ${esc(oyAd(ot))} ${s.bil[ot]||0}/5 bildi</div>`}}},
  burc:{ad:"Burç Uyumu",kisa:"yıldızlar ne diyor?",bolum:"tan",renk:["#6F7BFF","#4049D6","#262C8F"],etiket:"YENİ",anlik:true,
    ikon:'<path d="M24 6l3.5 10.5L38 20l-10.5 3.5L24 34l-3.5-10.5L10 20l10.5-3.5z"/><path d="M38 34l1.5 4.5L44 40l-4.5 1.5L38 46l-1.5-4.5L32 40l4.5-1.5z"/>',
    sonucMetni:o=>`🎮 Burç Uyumu · %${o.st.p||0}`,
    sonucKart:o=>({rozet:`%${o.st.p||0} UYUM`,orta:`<div class="oy-sonuc-not">${esc(burcAd(o.st.s&&o.st.s[o.by]))} · ${esc(burcAd(o.st.s&&o.st.s[o.to]))}</div>`})},
  dc:{ad:"Doğruluk mu Cesaret mi",kisa:"sırayla sor · kaçmak yok",bolum:"tan",renk:["#4BE3A0","#14B877","#0B7A4E"],
    ikon:'<path d="M20 6h8v6h-8zM18 12h12v28a4 4 0 0 1-4 4h-4a4 4 0 0 1-4-4z" transform="rotate(-30 24 24)"/>',
    sonucMetni:o=>`🎮 Doğruluk mu Cesaret mi bitti · ${(o.st.h||[]).length} tur`,
    sonucKart:o=>({rozet:`${(o.st.h||[]).length} TUR`,orta:`<div class="oy-sonuc-not">${(o.st.h||[]).filter(x=>x.k==="d").length} doğruluk, ${(o.st.h||[]).filter(x=>x.k==="c").length} cesaret</div>`})},
  dort:{ad:"4'lü Bağla",kisa:"taşları diz",bolum:"kap",renk:["#5CA8FF","#2563EB","#1A3F9E"],
    ikon:'<circle cx="14" cy="36" r="6"/><circle cx="26" cy="36" r="6"/><circle cx="38" cy="36" r="6"/><circle cx="26" cy="22" r="6"/><circle cx="38" cy="22" r="6"/><circle cx="38" cy="8" r="6"/>'},
  emoji:{ad:"Emojiyle Bul",kisa:"film, dizi, şarkı, atasözü",bolum:"gul",renk:["#FFD45C","#F2A516","#A86A00"],
    ikon:'<circle cx="24" cy="24" r="17"/><path d="M17 28a8 8 0 0 0 14 0M18 19h.01M30 19h.01"/>'}
});
// menüde sıra: bölümler içinde bu sırayla
{const sira=["acil","bumu","tani","burc","dc","xox","dort","yalan","emoji"],yeni={};sira.forEach(k=>{if(OY_TUR[k])yeni[k]=OY_TUR[k]});Object.keys(OY_TUR).forEach(k=>{if(!yeni[k])yeni[k]=OY_TUR[k]});Object.keys(OY_TUR).forEach(k=>delete OY_TUR[k]);Object.assign(OY_TUR,yeni)}

/* ---------- Beni Ne Kadar Tanıyorsun ---------- */
const TANI_SORU=[["Gece mi sabah mı?",["Gece","Sabah"]],["Çay mı kahve mi?",["Çay","Kahve"]],["Tatil için?",["Deniz","Dağ","Şehir"]],
  ["En çok neyi saklarsın?",["Duygularımı","Geçmişimi","Hayallerimi"]],["Kızınca ne yaparsın?",["Susarım","Söylerim","Uzaklaşırım"]],
  ["Hafta sonu planı?",["Evde dizi","Arkadaşlarla dışarı","Yalnız yürüyüş"]],["Mesajlaşma tarzın?",["Uzun uzun","Kısa kısa","Sesli mesaj"]],
  ["Aşkta sen?",["İlk adımı atarım","Beklerim","Belli etmem"]],["Sabah ilk iş?",["Telefona bakarım","Çay/kahve","Biraz daha uyurum"]],
  ["Seni en hızlı ne güldürür?",["Saçma şakalar","Komik videolar","Biri sakarlık yapınca"]],["Kalabalıkta sen?",["Ortamın neşesi","Köşede izleyen","Tek kişiyle derin sohbet"]],
  ["Hediye olarak?",["Sürpriz bir şey","İstediğim bir şey","Birlikte bir anı"]],["Üzülünce?",["Müzik açarım","Biriyle konuşurum","Uyurum"]],
  ["Kavgadan sonra?",["İlk ben yazarım","Onun yazmasını beklerim","İkimiz de yazmayız"]],["Bir süper gücün olsa?",["Görünmezlik","Zamanda yolculuk","Akıl okumak"]],
  ["Telefonun şarjı?",["Hep %100","%50 civarı","Hep %5'te"]],["Film seçerken?",["Romantik","Korku","Komedi"]],["Seni en iyi ne anlatır?",["Sakin","Dağınık","Meraklı"]]];
function taniSkor(o){const c=o.st.c||{},q=o.st.q||[],a=c[o.by]||"",b=c[o.to]||"",bil={};
  // her cevap 2 karakter: [kendi cevabı][karşı tarafın cevabı için tahmini]
  bil[o.by]=0;bil[o.to]=0;
  for(let i=0;i<q.length;i++){const ka=a[2*i],ta=a[2*i+1],kb=b[2*i],tb=b[2*i+1];if(ta!=null&&kb!=null&&ta===kb)bil[o.by]++;if(tb!=null&&ka!=null&&tb===ka)bil[o.to]++}
  return {bil,uyum:Math.round((bil[o.by]+bil[o.to])/(2*(q.length||5))*100)}}
OY_KURAL.tani={bas:()=>({st:{q:oySec("tani",oySira(TANI_SORU),5),c:{}},sira:""}),
  hamle(o,ken,tah,n){const me=oyBen();if(o.du!=="aktif")return null;const q=o.st.q||[],c={...(o.st.c||{})},ben=c[me]||"";
    if(ben.length!==2*n||n>=q.length)return null;const ops=(TANI_SORU[q[n]]||[0,[]])[1].length;if(!(ken>=0&&ken<ops&&tah>=0&&tah<ops))return null;
    c[me]=ben+String(ken)+String(tah);const st={...o.st,c},ot=c[oyKarisi(o)]||"";
    if(c[me].length>=2*q.length&&ot.length>=2*q.length){const s=taniSkor({...o,st}),a=s.bil[o.by],b=s.bil[o.to];return {st,du:"bitti",kaz:a===b?"b":(a>b?o.by:o.to)}}
    return {st}}};
OY_EKRAN.tani=function(o){const me=R.uid,ot=oyKarisi(o),q=o.st.q||[],c=o.st.c||{},a=c[me]||"",b=c[ot]||"";
  if(o.du==="davet"||o.du==="red"||o.du==="iptal")return oyOyuncular(o)+oyDavetGovde(o);
  const n=Math.floor(a.length/2);
  if(o.du==="bitti"||n>=q.length){const s=taniSkor(o),bitti=o.du==="bitti";
    const l=q.map((qi,i)=>{const S=TANI_SORU[qi]||["?",[]],ken=a[2*i],tah=a[2*i+1],okn=b[2*i],otah=b[2*i+1];
      const bildin=tah!=null&&okn!=null&&tah===okn;
      return `<li class="${bildin?"ayni":""}"><span>${esc(S[0])}</span><b>${okn!=null?esc(S[1][+okn]||""):"…"}</b><i>${okn==null?'<span class="bek">…</span>':bildin?OY_TIK:esc(S[1][+tah]||"")}</i></li>`}).join("");
    return (bitti?oyOyuncular(o,`<b class="oy-skor">${s.bil[me]} – ${s.bil[ot]}</b>`):"")+`<div class="oy-tani-son">${bitti?`<div class="oy-kalp"><svg viewBox="0 0 210 190" aria-hidden="true"><path d="M105 186S12 132 12 64A46 46 0 0 1 105 40a46 46 0 0 1 93 24c0 68-93 122-93 122z" fill="#A8125A"/><path d="M105 176S12 122 12 54A46 46 0 0 1 105 30a46 46 0 0 1 93 24c0 68-93 122-93 122z" fill="#FF4F9A"/></svg><div><b>%${s.uyum}</b><small>UYUM</small></div></div>
      <p class="oy-ortala oy-tani-alt">Sen ${s.bil[me]}/5 bildin · ${esc(oyAd(ot))} ${s.bil[ot]}/5 bildi</p>`:`<div class="oy-bekle"><p>Sen bitirdin</p><p class="oy-kucuk">${esc(oyAd(ot))} ${Math.floor(b.length/2)}/${q.length} soruyu bitirdi. O da bitirince sonuç çıkar.</p></div>`}
      <div class="oy-ilerle" style="margin-top:14px">${esc(oyNin(oyAd(ot)))} cevapları, yanında senin tahminin</div><ul class="oy-liste">${l}</ul></div>`+oyRovansHTML(o)}
  const S=TANI_SORU[q[n]]||["?",[]],secK=SOY.tani&&SOY.tani.n===n&&SOY.tani.gid===o.id?SOY.tani.k:null;
  return `<div class="oy-tani${secK==null?"":" tahminde"}"><div class="oy-ilerle">SORU ${n+1} / ${q.length}</div>${oySerit(q.length,j=>j<n?"dolu":j===n?"simdi":"")}<div class="oy-kim">${oyYuz(secK==null?me:ot,72)}<b>${secK==null?"Kendin için cevapla":`${esc(oyAd(ot))} ne derdi?`}</b></div><h3 class="oy-baslik kucuk">${esc(S[0])}</h3>
    ${secK==null?`<div class="oy-secenek">${S[1].map((x,i)=>`<button type="button" class="oy-sec-b" data-tken="${i}">${esc(x)}</button>`).join("")}</div>`
      :`<p class="oy-kucuk oy-ortala">Sen “${esc(S[1][secK])}” dedin</p><div class="oy-secenek tahmin">${S[1].map((x,i)=>`<button type="button" class="oy-sec-b" data-ttah="${i}">${esc(x)}</button>`).join("")}</div><div class="oy-alt-b"><button type="button" class="oy-b2" id="taniGeri">Kendi seçimimi değiştir</button></div>`}
    <div class="oy-kucuk oy-ortala" style="margin-top:14px">${esc(oyAd(ot))} ${Math.floor(b.length/2)}/${q.length} soruyu bitirdi</div></div>`};
OY_BAGLA.tani=function(o,c){oyDavetBagla(o);oyRovansBagla(o,c);const n=Math.floor(((o.st.c||{})[R.uid]||"").length/2);
  document.querySelectorAll("#oyEkran [data-tken]").forEach(b=>b.onclick=()=>{SOY.tani={gid:o.id,n,k:+b.dataset.tken};oyEkranCiz(oyBul(o.id)||o)});
  const g=$("#taniGeri");if(g)g.onclick=()=>{SOY.tani=null;oyEkranCiz(oyBul(o.id)||o)};
  document.querySelectorAll("#oyEkran [data-ttah]").forEach(b=>b.onclick=()=>{const k=SOY.tani&&SOY.tani.k;if(k==null)return;const t=+b.dataset.ttah;
    document.querySelectorAll("#oyEkran [data-ttah]").forEach(x=>x.disabled=true);
    oyYaz(o,x=>OY_KURAL.tani.hamle(x,k,t,n)).then(y=>{if(y){SOY.tani=null;const g2=oyBul(o.id);if(g2)oyEkranCiz(g2)}else document.querySelectorAll("#oyEkran [data-ttah]").forEach(x=>x.disabled=false)})})};

/* ---------- Burç Uyumu ---------- */
const burcAd=k=>Z[k]?Z[k].n:"Burç";
function burcCubuk(p,k){let h=0;for(const ch of k)h=(h*31+ch.charCodeAt(0))%997;return Math.max(5,Math.min(98,p+(h%15)-7))}
OY_KURAL.burc={bas:(by,to)=>{const a=(state.me&&state.me.s)||"koc",b=(U[to]&&U[to].s)||"koc",p=uyum(a,b);
  return {st:{s:{[by]:a,[to]:b},p,b:{sohbet:burcCubuk(p,"s"+a+b),ask:burcCubuk(p,"a"+b+a),kavga:Math.max(5,Math.min(95,100-p+((p*7)%13)-6))}},sira:""}}};
OY_EKRAN.burc=function(o){const me=R.uid,ot=oyKarisi(o),st=o.st||{},s=st.s||{},p=st.p||0,B=st.b||{};
  if(o.du==="davet"||o.du==="red"||o.du==="iptal")return oyOyuncular(o)+oyDavetGovde(o);
  const rozet=(uid,renk)=>{const k=s[uid];return `<div class="oy-burc-r"><div class="oy-burc-ic" style="--a:${renk[0]};--b:${renk[1]};--c:${renk[2]}"><span>${Z[k]?Z[k].g:"?"}</span></div><b>${esc(burcAd(k))}</b><small>${esc(oyAd(uid))}</small></div>`};
  const cub=(ad,v,r)=>`<div class="oy-cubuk"><div><span>${ad}</span><b>%${v}</b></div><i><em style="width:${v}%;background:${r}"></em></i></div>`;
  if(o.du==="aktif")return `<div class="oy-bekle"><p>Yıldızlar hesaplanıyor…</p><button type="button" class="oy-b3" id="burcAc">Sonucu aç</button></div>`;
  return `<div class="oy-burc"><div class="oy-burc-ust"><svg class="oy-takim" viewBox="0 0 340 150" aria-hidden="true"><path d="M8 40L54 96 118 62 170 104 226 58 288 98 332 34"/><g><circle cx="8" cy="40" r="3"/><circle cx="54" cy="96" r="2.4"/><circle cx="118" cy="62" r="3"/><circle cx="170" cy="104" r="4"/><circle cx="226" cy="58" r="3"/><circle cx="288" cy="98" r="2.4"/><circle cx="332" cy="34" r="3"/></g></svg>${rozet(me,["#FF8F75","#FF5A3C","#B8381F"])}<svg class="oy-burc-kalp" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s-8-5-8-11a4.5 4.5 0 0 1 8-3 4.5 4.5 0 0 1 8 3c0 6-8 11-8 11z" fill="#FF4F9A" stroke="#fff" stroke-width="1.5"/></svg>${rozet(ot,["#5CC6FF","#2A8BF2","#1A5FB0"])}</div>
    <div class="oy-buyuk altin">%${p}</div><div class="oy-ortala oy-burc-baslik">${p>=80?"Yıldızlar sizden yana!":p>=60?"Fena değil, kıvılcım var":p>=40?"Biraz emek ister":"Zıtlar çekişir derler"}</div>
    <p class="oy-kucuk oy-ortala">${esc(uyumText(s[me]||"koc",s[ot]||"koc",p))}</p>
    <div class="oy-cubuklar">${cub("Sohbet uyumu",B.sohbet||p,"linear-gradient(90deg,#5CF2A8,#14B877)")}${cub("Romantizm",B.ask||p,"linear-gradient(90deg,#FF8FC2,#FF4F9A)")}${cub("Kavga riski",B.kavga||50,"linear-gradient(90deg,#FFE7A3,#FFC93C)")}</div>
    <p class="oy-kucuk oy-ortala" style="opacity:.7">Eğlence amaçlıdır</p></div><div class="oy-alt-b"><button type="button" class="oy-b3" id="oyBaska">Başka oyun</button></div>`};
OY_BAGLA.burc=function(o,c){oyDavetBagla(o);oyRovansBagla(o,c);const b=$("#burcAc");if(b)b.onclick=()=>{b.disabled=true;oyYaz(o,x=>x.du==="aktif"?{du:"bitti",kaz:"b",sira:""}:null).then(y=>{if(!y)b.disabled=false})}};

/* ---------- Doğruluk mu Cesaret mi ---------- */
const DC_D=["En son ne zaman yalan söyledin, kime?","Kimseye söylemediğin bir korkun var mı?","İlk aşkını anlat, kısaca.","En son kimi stalkladın?","Telefonunda en son kimin fotoğrafına baktın?",
  "Hayatında en çok pişman olduğun mesaj?","Biriyle ilgili ilk izlenimin tamamen yanlış çıktı mı?","En utanç verici takma adın neydi?","Bir sırrını bana verecek olsan hangisi?","En son ne zaman ağladın?",
  "Birinden hoşlandığını nasıl belli edersin?","Hiç birini kıskandın mı? Kimi?","Hayatında en cesur yaptığın şey?","Ailene söylemediğin bir şey var mı?","Bir günlüğüne kim olmak isterdin?",
  "Eski sevgiline hâlâ yazdığın oldu mu?","İnsanlarda en çok neye sinir olursun?","En büyük hayalin ne?","Hiç bir sınavda kopya çektin mi?","Bana ilk yazdığında ne düşündün?",
  "En son kime 'seni özledim' dedin?","Kendinde en çok neyi seviyorsun?","Hangi alışkanlığından vazgeçemiyorsun?","Hiç birini ghostladın mı?","Şu an aklından geçen ilk şey?"];
const DC_C=["Bir sonraki mesajını sadece emojiyle yaz.","Bana içten bir iltifat et.","En son çektiğin fotoğrafı tek cümleyle anlat (gönderme, anlat).","Bir sonraki mesajını şiir gibi yaz.","En sevdiğin şarkının adını ve neden sevdiğini söyle.",
  "Bana bir lakap tak.","Bugün yaptığın en saçma şeyi anlat.","Klavyende en son kopyaladığın şeyi yaz (kişisel bilgi değilse).","Bir dakika boyunca sadece soru sorarak konuş.","Bana bir sır ver ama yarısı yalan olsun.",
  "En kötü espirini yap.","Şu an üstünde ne var, abartarak anlat.","Bana bir film öner ve 3 kelimeyle anlat.","Çocukken en çok neye ağladığını itiraf et.","Bir sonraki 3 mesajında hiç 'e' harfi kullanma.",
  "Bana bir tekerleme yaz.","En son aradığın şeyi söyle (kişisel bilgi değilse).","Bir ünlüye benziyor musun? Kime?","Şu an bulunduğun yeri 5 kelimeyle anlat (adres verme).","Bana en sevdiğin yemeğin tarifini tek cümleyle ver."];
OY_KURAL.dc={bas:(by)=>({st:{k:"",p:-1,h:[]},sira:by}),
  sec(o,k){const me=oyBen();if(o.du!=="aktif"||o.sira!==me||o.st.k)return null;const L=k==="d"?DC_D:DC_C,son=(o.st.h||[]).slice(-12).filter(x=>x.k===k).map(x=>x.p);
    const aday=L.map((x,i)=>i).filter(i=>!son.includes(i));return {st:{...o.st,k,p:oySec("dc"+k,aday,1)[0]}}},
  cevap(o,t,pas){const me=oyBen();if(o.du!=="aktif"||o.sira!==me||!o.st.k)return null;const h=(o.st.h||[]).concat([{u:me,k:o.st.k,p:o.st.p,c:pas?"":String(t).slice(0,160),pas:!!pas}]).slice(-20);
    return {st:{...o.st,k:"",p:-1,h},sira:oyKarisi(o)}},
  bitir(o){if(o.du!=="aktif")return null;if(o.st.k)return null;return {du:"bitti",kaz:"b",sira:""}}};
OY_EKRAN.dc=function(o){const me=R.uid,ot=oyKarisi(o),st=o.st||{},h=st.h||[];
  if(o.du==="davet"||o.du==="red"||o.du==="iptal")return oyOyuncular(o)+oyDavetGovde(o);
  const metin=x=>(x.k==="d"?DC_D:DC_C)[x.p]||"";
  const satir=x=>`<li><small>${esc(oyAd(x.u))} · ${x.k==="d"?"Doğruluk":"Cesaret"}</small><b>${esc(metin(x))}</b>${x.pas?'<em class="pas">pas geçti</em>':x.c?`<span>${esc(x.c)}</span>`:'<em>yaptım dedi</em>'}</li>`;
  const eski=h.slice(-8,-1).reverse(),gecmis=h.length?`<ul class="oy-dc-l">${satir(h[h.length-1])}</ul>${eski.length?`<details class="oy-eski"><summary>Önceki turlar (${eski.length})</summary><ul class="oy-dc-l">${eski.map(satir).join("")}</ul></details>`:""}`:"";
  if(o.du==="bitti")return oyOyuncular(o,`<b class="oy-skor">${h.length}</b><small>tur</small>`)+oyDurumHap(`${h.length} tur oynadınız`,"beyaz")+`<div class="oy-dc"><ul class="oy-dc-l">${h.slice().reverse().map(x=>`<li><small>${esc(oyAd(x.u))} · ${x.k==="d"?"Doğruluk":"Cesaret"}</small><b>${esc(metin(x))}</b>${x.pas?'<em class="pas">pas geçti</em>':x.c?`<span>${esc(x.c)}</span>`:'<em>yaptım dedi</em>'}</li>`).join("")}</ul></div>`+oyRovansHTML(o);
  const ben=o.sira===me;let orta;
  if(!st.k)orta=ben?`<h3 class="oy-baslik">Sıra sende!</h3><div class="oy-dc-sec"><button type="button" class="oy-dc-b dc-d" data-dc="d"><span class="oy-deste" aria-hidden="true"><i></i><i></i><i>?</i></span>Doğruluk</button><button type="button" class="oy-dc-b dc-c" data-dc="c"><span class="oy-deste" aria-hidden="true"><i></i><i></i><i>!</i></span>Cesaret</button></div>`
    :`<div class="oy-bekle"><p>${esc(oyAd(ot))} seçiyor…</p><p class="oy-kucuk">Doğruluk mu cesaret mi?</p></div>`;
  else orta=`<div class="oy-soru-kart"><span class="oy-soru-etk${st.k==="c"?" yesil":""}">${st.k==="d"?"DOĞRULUK":"CESARET"}</span><div class="oy-soru">${esc((st.k==="d"?DC_D:DC_C)[st.p]||"")}</div><small>${ben?"Senin sıran":esc(oyAd(ot))+" cevaplıyor…"}</small></div>
    ${ben?`<div class="oy-cevap ben"><small>Cevabın${st.k==="c"?" (istersen boş bırak)":""}</small><textarea id="dcIn" maxlength="160" rows="2" placeholder="${st.k==="d"?"Dürüst ol…":"Yaptığını anlat…"}"></textarea></div>
      <div class="oy-alt-b iki"><button type="button" class="oy-b3" id="dcGo">${st.k==="d"?"Gönder":"Yaptım!"}</button><button type="button" class="oy-b2" id="dcPas">Pas geç</button></div>`:""}`;
  return `${oyOyuncular(o,`<span class="oy-kacinci">Tur ${h.length+1}</span>`)}<div class="oy-dc">${orta}${gecmis}
    ${!st.k?`<div class="oy-alt-b"><button type="button" class="oy-b2" id="dcBitir">Oyunu bitir</button></div>`:""}</div>`};
OY_BAGLA.dc=function(o,c){oyDavetBagla(o);oyRovansBagla(o,c);
  document.querySelectorAll("#oyEkran [data-dc]").forEach(b=>b.onclick=()=>oyYaz(o,x=>OY_KURAL.dc.sec(x,b.dataset.dc)));
  const g=$("#dcGo");if(g)g.onclick=()=>{const v=(($("#dcIn")||{}).value||"").trim();if(o.st.k==="d"&&!v){toast("Bir cevap yaz ya da pas geç");return}
    if(v){const mc=modCheck(v,"mesaj");if(mc){toast(mc);return}const bad=contactBlock(v);if(bad){toast(`${bad} paylaşılamaz`);return}}
    g.disabled=true;oyYaz(o,x=>OY_KURAL.dc.cevap(x,v,false)).then(y=>{if(!y)g.disabled=false})};
  const p=$("#dcPas");if(p)p.onclick=()=>oyYaz(o,x=>OY_KURAL.dc.cevap(x,"",true));
  const bt=$("#dcBitir");if(bt)bt.onclick=()=>{if(!confirm("Oyunu bitirelim mi?"))return;oyYaz(o,x=>OY_KURAL.dc.bitir(x))}};

/* ---------- 4'lü Bağla ---------- */
// sütunlar alttan yukarı: her sütun "R"/"Y" dizisi (R: davet eden, kırmızı; Y: sarı)
function dortKazanan(k){const at=(x,y)=>(k[x]||"")[y]||"";
  for(let x=0;x<7;x++)for(let y=0;y<6;y++){const v=at(x,y);if(!v)continue;
    for(const [dx,dy] of [[1,0],[0,1],[1,1],[1,-1]]){const h=[[x,y]];for(let i=1;i<4;i++){if(at(x+dx*i,y+dy*i)!==v)break;h.push([x+dx*i,y+dy*i])}if(h.length===4)return {v,h}}}
  return null}
OY_KURAL.dort={bas:(by)=>({st:{k:["","","","","","",""],r:by},sira:by}),
  hamle(o,s){const me=oyBen();if(o.du!=="aktif"||o.sira!==me)return null;const k=(o.st.k||[]).slice();if(s<0||s>6||(k[s]||"").length>=6)return null;
    const t=o.st.r===me?"R":"Y";k[s]=(k[s]||"")+t;const st={...o.st,k,s},w=dortKazanan(k);
    if(w)return {st,du:"bitti",kaz:me,sira:""};if(k.every(x=>x.length>=6))return {st,du:"bitti",kaz:"b",sira:""};return {st,sira:oyKarisi(o)}}};
OY_EKRAN.dort=function(o){const me=R.uid,ot=oyKarisi(o),sk=oySkor("dort");
  const ust=oyOyuncular(o,`<b class="oy-skor">${sk[me]||0} – ${sk[ot]||0}</b>`);
  if(o.du==="davet"||o.du==="red"||o.du==="iptal")return ust+oyDavetGovde(o);
  const k=o.st.k||[],w=o.du==="bitti"?dortKazanan(k):null,kaz=new Set((w?w.h:[]).map(([x,y])=>x+","+y)),benR=o.st.r===me;
  const sutun=[0,1,2,3,4,5,6].map(x=>{const col=k[x]||"",dolu=col.length>=6,acik=o.du==="aktif"&&o.sira===me&&!dolu;
    return `<button type="button" class="oy-sutun" data-dort="${x}" aria-label="Sütun ${x+1}${dolu?", dolu":""}"${acik?"":" disabled"}>${[5,4,3,2,1,0].map(y=>{const v=col[y]||"";return `<span class="oy-tas4 ${v==="R"?"t-r":v==="Y"?"t-y":""}${kaz.has(x+","+y)?" kazan":""}${o.st.s===x&&y===col.length-1?" son"+(SOY.dortSon===o.id+col.length+x?"":" dus"):""}" style="--y:${5-y}"></span>`}).join("")}</button>`}).join("");
  const benim=benR?"t-r":"t-y";let hap;
  if(o.du==="bitti")hap=o.kaz==="b"?oyDurumHap("Berabere!","beyaz"):o.kaz===me?oyDurumHap("Kazandın!","sari"):oyDurumHap(`${esc(oyAd(ot))} kazandı`,"mavi");
  else hap=o.sira===me?oyDurumHap(`Sıra sende! <span class="oy-mini-tas ${benim}"></span>`,"turuncu"):oyDurumHap(`${esc(oyAd(ot))} oynuyor…`,"soluk");
  return ust+`<div class="oy-dort-tepsi"><div class="oy-dort">${sutun}</div></div>`+hap+(o.du==="aktif"&&o.sira===me?`<p class="oy-kucuk oy-ortala" style="margin-top:10px">Bir sütuna dokun, taş aşağı düşsün</p>`:"")+oyRovansHTML(o)};
OY_BAGLA.dort=function(o,c){SOY.dortSon=o.id+((o.st.k||[])[o.st.s]||"").length+o.st.s;oyDavetBagla(o);oyRovansBagla(o,c);document.querySelectorAll("#oyEkran [data-dort]").forEach(b=>b.onclick=()=>{const s=+b.dataset.dort;document.querySelectorAll("#oyEkran [data-dort]").forEach(x=>x.disabled=true);oyYaz(o,x=>OY_KURAL.dort.hamle(x,s))})};

/* ---------- Emojiyle Bul ---------- */
const EMOJI_BUL=[["🦁👑🌅","Aslan Kral","Film"],["🚢🧊💔","Titanik","Film"],["🧊🐘🦥","Buz Devri","Film"],["⚡👓🧙","Harry Potter","Film"],["🐠🔍🌊","Kayıp Balık Nemo","Film"],
  ["🤠🚀🧸","Oyuncak Hikâyesi","Film"],["🟢👹🏰","Shrek","Film"],["🦖🏝️🚙","Jurassic Park","Film"],["🐀👨‍🍳🍲","Ratatuy","Film"],["❄️👸⛄","Karlar Ülkesi","Film"],
  ["🎈🏠👴","Yukarı Bak","Film"],["🔵🌳👽","Avatar","Film"],["🦇🌃🃏","Batman","Film"],["💊🕶️💻","Matrix","Film"],["🏴‍☠️🌊⚓","Karayip Korsanları","Film"],
  ["💍🌋🧙","Yüzüklerin Efendisi","Film"],["🏫📚😜","Hababam Sınıfı","Film"],["👽🛸🧔","G.O.R.A.","Film"],["📺🏔️👨‍👩‍👧","Vizontele","Film"],["🕷️🧑🏙️","Örümcek Adam","Film"],
  ["🧟‍♂️🔫🏚️","The Walking Dead","Dizi"],["🐉👑❄️","Game of Thrones","Dizi"],["🧪💰🚐","Breaking Bad","Dizi"],["🦑🎮💵","Squid Game","Dizi"],["🔴🎭💰","La Casa de Papel","Dizi"],
  ["☕👫🛋️","Friends","Dizi"],["🌉🏙️😂","Avrupa Yakası","Dizi"],["🍂🍂👨‍👩‍👧‍👧","Yaprak Dökümü","Dizi"],["🐺🏞️🕶️","Kurtlar Vadisi","Dizi"],["🧛‍♂️🌙❤️","Alacakaranlık","Film"]];
OY_KURAL.emoji={bas:(by)=>{const sira=oySec("emoji",oySira(EMOJI_BUL),6);return {st:{q:sira,i:0,s:[],p:{}},sira:by}},
  // s[i]: o turda seçilen şık metni (doğruysa puan); şıklar her tur için q[i]'den türetilir ve iki tarafta aynıdır
  cevap(o,secim,n){const me=oyBen();if(o.du!=="aktif"||o.sira!==me)return null;const i=o.st.i||0;if(i!==n)return null;const q=o.st.q||[];if(i>=q.length)return null;
    const E=EMOJI_BUL[q[i]],dogru=secim===E[1],p={...(o.st.p||{})};if(dogru)p[me]=(p[me]||0)+20;const s=(o.st.s||[]).concat([secim]);const st={...o.st,s,p,i:i+1};
    if(i+1>=q.length){const a=p[o.by]||0,b=p[o.to]||0;return {st,du:"bitti",kaz:a===b?"b":(a>b?o.by:o.to),sira:""}}
    return {st,sira:oyKarisi(o)}}};
function emojiSiklar(o,i){const q=o.st.q||[],E=EMOJI_BUL[q[i]];if(!E)return [];
  // şıklar oyuna göre sabit: oyun kimliği + tur numarasından türetilir (iki tarafta aynı sıra)
  let h=0;for(const ch of o.id+":"+i)h=(h*31+ch.charCodeAt(0))%100003;
  const digerleri=EMOJI_BUL.filter(x=>x!==E&&x[2]===E[2]).map(x=>x[1]),sec=[];
  for(let j=0;sec.length<3&&j<digerleri.length*3;j++){const x=digerleri[(h+j*7)%digerleri.length];if(!sec.includes(x))sec.push(x)}
  const l=[E[1],...sec],r=h%4;return l.map((x,k)=>l[(k+r)%l.length])}
OY_EKRAN.emoji=function(o){const me=R.uid,ot=oyKarisi(o),st=o.st||{},q=st.q||[],i=st.i||0,p=st.p||{};
  const ust=oyOyuncular(o,`<b class="oy-skor">${p[me]||0} – ${p[ot]||0}</b>`);
  if(o.du==="davet"||o.du==="red"||o.du==="iptal")return ust+oyDavetGovde(o);
  const onceki=i>0?(()=>{const E=EMOJI_BUL[q[i-1]],s=(st.s||[])[i-1],dogru=s===E[1],kim=(i-1)%2===0?o.by:o.to;
    return `<div class="oy-sonuc-kutu${dogru?" iyi":""}"><b>${dogru?"+20":"0"}</b><span>${esc(oyAd(kim))} ${E[0]} için “${esc(s||"")}” dedi${dogru?", bildi!":`. Doğrusu: ${esc(E[1])}`}</span></div>`})():"";
  if(o.du==="bitti"){const hap=o.kaz==="b"?oyDurumHap("Berabere!","beyaz"):o.kaz===me?oyDurumHap("Kazandın!","sari"):oyDurumHap(`${esc(oyAd(ot))} kazandı`,"mavi");return ust+hap+`<ul class="oy-liste oy-emoji-l">${q.map((x,j)=>{const E=EMOJI_BUL[x]||["?","?"],s=(st.s||[])[j],d=s===E[1],kim=j%2===0?o.by:o.to;return `<li class="${d?"ayni":""}"><em>${E[0]}</em><b>${esc(E[1])}</b><i>${esc(oyAd(kim))} ${d?OY_TIK:"bilemedi"}</i></li>`}).join("")}</ul>`+oyRovansHTML(o)}
  const E=EMOJI_BUL[q[i]]||["?","?","?"],ben=o.sira===me,siklar=emojiSiklar(o,i);
  return ust+`<div class="oy-ilerle">TUR ${i+1} / ${q.length} · ${esc(E[2]).toLocaleUpperCase("tr")}</div>${oySerit(q.length,j=>j===i?"simdi":j>i?"":(st.s||[])[j]===(EMOJI_BUL[q[j]]||[])[1]?"ayni":"farkli")}<div class="oy-emoji-kart" aria-label="Emoji bulmacası">${E[0]}</div>
    ${ben?`<div class="oy-emoji-sik">${siklar.map(x=>`<button type="button" class="oy-sec-b" data-emoji="${esc(x)}">${esc(x)}</button>`).join("")}</div>`
      :`<div class="oy-bekle" style="margin-top:16px"><p>${esc(oyAd(ot))} düşünüyor…</p></div>`}${onceki}`};
OY_BAGLA.emoji=function(o,c){oyDavetBagla(o);oyRovansBagla(o,c);const n=o.st.i||0;document.querySelectorAll("#oyEkran [data-emoji]").forEach(b=>b.onclick=()=>{document.querySelectorAll("#oyEkran [data-emoji]").forEach(x=>x.disabled=true);oyYaz(o,x=>OY_KURAL.emoji.cevap(x,b.dataset.emoji,n)).then(y=>{if(!y)document.querySelectorAll("#oyEkran [data-emoji]").forEach(x=>x.disabled=false)})})};
