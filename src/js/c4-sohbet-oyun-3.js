/* ============ SOHBET OYUNLARI · 3. PARTİ ============
   Amiral Battı, Balon Patlat (adam asmacanın balonlu hali), Kelime Zinciri, Çiz Bakalım.
   Not: Kelime Zinciri ve Çiz Bakalım'da sıra sitede tutulur (süre dolunca bekleyen taraf da turu geçirebilsin diye
   sunucu kuralındaki "sira" boş bırakılır). */
Object.assign(OY_TUR,{
  amiral:{ad:"Amiral Battı",kisa:"gemileri batır",bolum:"kap",renk:["#3CC3F0","#0E7BC2","#073D66"],
    ikon:'<path d="M8 32h32l-5 8H13zM16 32V16h14l4 8H16M24 16V8"/><path d="M6 44c4-3 6-3 10 0s6 3 10 0 6-3 10 0 6 3 10 0"/>'},
  balon:{ad:"Balon Patlat",kisa:"kelimeyi bul",bolum:"kap",renk:["#FFA06B","#F0605A","#A8322E"],
    ikon:'<ellipse cx="18" cy="18" rx="9" ry="11"/><ellipse cx="32" cy="16" rx="9" ry="11"/><path d="M18 29q-2 8 2 16M32 27q2 9-2 18"/>',
    sonucKart:o=>{const p=o.st.p||{},me=R.uid,ot=oyKarisi(o);return {rozet:o.kaz==="b"?"BERABERE":o.kaz===me?"KAZANDIN":"KAYBETTİN",orta:`<div class="oy-sonuc-skor">${p[me]||0}<small>– ${p[ot]||0} balon</small></div>`}}},
  zincir:{ad:"Kelime Zinciri",kisa:"son harften devam",bolum:"gul",renk:["#FF8F5C","#E8456A","#A01F44"],
    ikon:'<rect x="4" y="16" width="20" height="14" rx="7"/><rect x="24" y="16" width="20" height="14" rx="7"/>',
    sonucMetni:o=>`🎮 Kelime Zinciri bitti · ${(o.st.w||[]).length} kelimelik zincir`,
    sonucKart:o=>{const me=R.uid;return {rozet:o.kaz==="b"?"BERABERE":o.kaz===me?"KAZANDIN":"KAYBETTİN",orta:`<div class="oy-sonuc-skor">${(o.st.w||[]).length}<small>kelimelik zincir</small></div>`}}},
  ciz:{ad:"Çiz Bakalım",kisa:"çiz, tahmin et",bolum:"gul",renk:["#4BE3A0","#11A06C","#0B6A48"],etiket:"YENİ",
    ikon:'<path d="M10 38l4-12L34 6l8 8-20 20zM30 10l8 8"/>',
    sonucKart:o=>{const p=o.st.p||{},me=R.uid,ot=oyKarisi(o);return {rozet:o.kaz==="b"?"BERABERE":o.kaz===me?"KAZANDIN":"KAYBETTİN",orta:`<div class="oy-sonuc-skor">${p[me]||0}<small>– ${p[ot]||0} puan</small></div>`}}}
});
{const sira=["acil","bumu","tani","burc","dc","xox","dort","amiral","balon","yalan","emoji","zincir","ciz"],yeni={};sira.forEach(k=>{if(OY_TUR[k])yeni[k]=OY_TUR[k]});Object.keys(OY_TUR).forEach(k=>{if(!yeni[k])yeni[k]=OY_TUR[k]});Object.keys(OY_TUR).forEach(k=>delete OY_TUR[k]);Object.assign(OY_TUR,yeni)}
const oyKucuk=s=>String(s||"").toLocaleLowerCase("tr").trim();
const oyBuyuk=s=>String(s||"").toLocaleUpperCase("tr").trim();

/* ---------- Amiral Battı ---------- */
// 8x8 deniz, gemiler: 4, 3, 3, 2. Hücre numarası y*8+x. İsabet eden tekrar atar, karavana atınca sıra geçer.
const AM_GEMI=[4,3,3,2],AM_N=8;
function amirDiz(){for(let d=0;d<200;d++){const dolu=new Set(),g=[];let ok=true;
  for(const L of AM_GEMI){let yer=null;for(let t=0;t<100&&!yer;t++){const yat=Math.random()<.5,x=Math.floor(Math.random()*(yat?AM_N-L+1:AM_N)),y=Math.floor(Math.random()*(yat?AM_N:AM_N-L+1));
      const h=[];for(let i=0;i<L;i++)h.push(yat?y*AM_N+x+i:(y+i)*AM_N+x);
      // gemiler birbirine değmesin (köşe dahil)
      if(h.every(c=>{const cx=c%AM_N,cy=Math.floor(c/AM_N);for(let dx=-1;dx<=1;dx++)for(let dy=-1;dy<=1;dy++){const nx=cx+dx,ny=cy+dy;if(nx>=0&&ny>=0&&nx<AM_N&&ny<AM_N&&dolu.has(ny*AM_N+nx))return false}return true}))yer=h}
    if(!yer){ok=false;break}yer.forEach(c=>dolu.add(c));g.push(yer)}
  if(ok)return g}
  return [[0,1,2,3],[16,17,18],[32,33,34],[48,49]]}
function amirBatanlar(gemiler,atislar){const a=new Set(atislar||[]);return (gemiler||[]).filter(g=>g.every(c=>a.has(c)))}
OY_KURAL.amiral={bas:()=>({st:{g:{},a:{},h:{}},sira:""}),
  diz(o,g){const me=oyBen();if(o.du!=="aktif"||(o.st.h||{})[me])return null;return {st:{...o.st,g:{...(o.st.g||{}),[me]:g}}}},
  hazir(o){const me=oyBen(),ot=oyKarisi(o);if(o.du!=="aktif")return null;const g=(o.st.g||{})[me];if(!g||(o.st.h||{})[me])return null;
    const h={...(o.st.h||{}),[me]:true};const y={st:{...o.st,h}};if(h[ot])y.sira=o.by;return y},
  ates(o,c){const me=oyBen(),ot=oyKarisi(o);if(o.du!=="aktif"||o.sira!==me)return null;const h=o.st.h||{};if(!h[me]||!h[ot])return null;
    const ben=((o.st.a||{})[me]||[]);if(c<0||c>=AM_N*AM_N||ben.includes(c))return null;
    const a={...(o.st.a||{}),[me]:ben.concat([c])},gem=(o.st.g||{})[ot]||[],vurdu=gem.some(g=>g.includes(c)),st={...o.st,a};
    if(amirBatanlar(gem,a[me]).length===gem.length&&gem.length)return {st,du:"bitti",kaz:me,sira:""};
    return {st,sira:vurdu?me:ot}}};
// gemi hücresi: gövdenin neresi (baş, orta, kıç) ve yönü; hücreler birleşip tek gemi gibi görünür
function amirGovde(gemiler){const m={};(gemiler||[]).forEach(g=>g.forEach((c,i)=>{m[c]=(g[1]-g[0]===1?"yat":"dik")+(i===0?" bas":i===g.length-1?" kic":"")}));return m}
// son atışın sonucu: "İsabet", "Karavana", "Battı"
function amirSonuc(gemiler,atislar){const a=atislar||[];if(!a.length)return "";const c=a[a.length-1],g=(gemiler||[]).find(x=>x.includes(c));return !g?"Karavana":g.every(x=>a.includes(x))?"Gemi battı!":"İsabet!"}
function amirIzgara(gemiler,atislar,ac,sec,goster){const gv=amirGovde(gemiler),son=(atislar||[]).slice(-1)[0],lab=!!ac||arguments.length>5;const a=new Set(atislar||[]),gh=new Set((gemiler||[]).flat()),bat=new Set(amirBatanlar(gemiler,atislar).flat());
  let h=lab?"<u></u>"+[..."ABCDEFGH"].map(x=>`<u>${x}</u>`).join(""):"";for(let c=0;c<AM_N*AM_N;c++){if(lab&&c%AM_N===0)h+=`<u>${c/AM_N+1}</u>`;const vur=a.has(c)&&gh.has(c),kar=a.has(c)&&!gh.has(c),gor=!!goster&&gh.has(c);
    const sinif=bat.has(c)?"bat":vur?"vur":kar?"kar":gor?"gemi":"";
    h+=ac&&!a.has(c)?`<button type="button" class="oy-am-k${sec===c?" sec":""}" data-am="${c}" aria-label="${"ABCDEFGH"[c%AM_N]}${Math.floor(c/AM_N)+1}"></button>`
      :`<span class="oy-am-k ${sinif}${gh.has(c)&&(gor||bat.has(c))?" "+gv[c]:""}${c===son?" sonat":""}">${vur||bat.has(c)?'<i></i>':kar?"<b></b>":""}</span>`}
  return h}
OY_EKRAN.amiral=function(o){const me=R.uid,ot=oyKarisi(o),st=o.st||{},h=st.h||{},g=st.g||{},a=st.a||{};
  if(o.du==="davet"||o.du==="red"||o.du==="iptal")return oyOyuncular(o)+oyDavetGovde(o);
  if(o.du==="aktif"&&(!h[me]||!h[ot])){
    if(!h[me]){const benim=g[me]||SOY.amDiz||(SOY.amDiz=amirDiz());
      return oyOyuncular(o)+`<div class="oy-amiral"><h3 class="oy-baslik kucuk">Gemilerini diz</h3><p class="oy-kucuk oy-ortala">Beğenmezsen karıştır. Hazır olunca savaş başlar.</p>
        <div class="oy-am-izgara buyuk">${amirIzgara(benim,[],false,null,true,1)}</div></div>
        <div class="oy-alt-b iki"><button type="button" class="oy-b2" id="amKaristir">Karıştır</button><button type="button" class="oy-b3" id="amHazir">Hazırım</button></div>`}
    return oyOyuncular(o)+`<div class="oy-bekle"><p>Gemilerin hazır</p><p class="oy-kucuk">${esc(oyAd(ot))} gemilerini diziyor…</p></div><div class="oy-am-izgara buyuk">${amirIzgara(g[me],[],false,null,true,1)}</div>`}
  const benAt=a[me]||[],oAt=a[ot]||[],sec=SOY.amSec&&SOY.amSec.gid===o.id?SOY.amSec.c:null,sira=o.du==="aktif"&&o.sira===me;
  const batik=amirBatanlar(g[ot],benAt).length,kayip=amirBatanlar(g[me],oAt).length;
  const filo=(gem,at)=>(gem||[]).map(x=>`<span class="oy-am-f${x.every(c=>(at||[]).includes(c))?" bat":""}">${x.map(()=>"<i></i>").join("")}</span>`).join("");
  let hap;if(o.du==="bitti")hap=o.kaz===me?oyDurumHap("Kazandın!","sari"):oyDurumHap(`${esc(oyAd(ot))} kazandı`,"mavi");
  else{const sb=amirSonuc(g[ot],benAt),so=amirSonuc(g[me],oAt);hap=sira?oyDurumHap(`${sb&&sb!=="Karavana"?sb+" Bir atış daha":so?`${esc(oyAd(ot))}: ${so.replace("!","").toLocaleLowerCase("tr")}. Sıra sende`:"Sıra sende, nişan al"}`,"turuncu"):oyDurumHap(`${sb==="Karavana"?"Karavana. ":""}${esc(oyAd(ot))} nişan alıyor`,"soluk")}
  return oyOyuncular(o,`<b class="oy-skor">${batik} – ${kayip}</b><small>batan gemi</small>`)+hap+`<div class="oy-amiral">
    <div class="oy-am-izgara buyuk deniz">${amirIzgara(g[ot]||[],benAt,sira,sec,o.du==="bitti",1)}</div>
    <div class="oy-am-alt"><div class="oy-am-mini"><div class="oy-am-izgara kucuk">${amirIzgara(g[me],oAt,false,null,true)}</div><small>Senin denizin</small></div><div class="oy-am-sag"><small>Kalan hedefler</small><div class="oy-am-filo">${filo(g[ot],benAt)}</div>${sira?`<button type="button" class="oy-b3" id="amAtes"${sec==null?" disabled":""}>${sec==null?"Bir kare seç":`${"ABCDEFGH"[sec%AM_N]}${Math.floor(sec/AM_N)+1} ateş`}</button>`:""}</div></div></div>`+oyRovansHTML(o)};
OY_BAGLA.amiral=function(o,c){oyDavetBagla(o);oyRovansBagla(o,c);
  const k=$("#amKaristir");if(k)k.onclick=()=>{SOY.amDiz=amirDiz();oyEkranCiz(oyBul(o.id)||o)};
  const hz=$("#amHazir");if(hz)hz.onclick=async()=>{hz.disabled=true;const g=SOY.amDiz||amirDiz();
    const y=await oyYaz(o,x=>{const d=OY_KURAL.amiral.diz(x,g);if(!d)return null;return OY_KURAL.amiral.hazir({...x,st:d.st})});if(!y)hz.disabled=false;else SOY.amDiz=null};
  document.querySelectorAll("#oyEkran [data-am]").forEach(b=>b.onclick=()=>{SOY.amSec={gid:o.id,c:+b.dataset.am};oyEkranCiz(oyBul(o.id)||o)});
  const at=$("#amAtes");if(at)at.onclick=()=>{const s=SOY.amSec;if(!s||s.gid!==o.id)return;at.disabled=true;SOY.amSec=null;oyYaz(o,x=>OY_KURAL.amiral.ates(x,s.c))}};

/* ---------- Balon Patlat ---------- */
const BL_HARF="ABCÇDEFGĞHIİJKLMNOÖPRSŞTUÜVYZ",BL_CAN=6,BL_KELIME=/^[A-PR-VYZÇĞIİÖŞÜ]{3,12}$/;// klavyede olmayan Q, W, X'li kelime hiç bulunamazdı
// iki tur: önce davet eden kelime seçer, karşı taraf bulur; sonra tersi. Puan: kalan balon sayısı.
OY_KURAL.balon={bas:(by)=>({st:{r:[],p:{}},sira:by}),
  kelime(o,k,ip){const me=oyBen();if(o.du!=="aktif"||o.sira!==me)return null;const r=(o.st.r||[]).slice(),son=r[r.length-1];if(son&&!son.son)return null;if(r.length>=2)return null;
    const w=oyBuyuk(k).replace(/\s+/g,"");if(!BL_KELIME.test(w))return null;r.push({by:me,k:w,ip:String(ip||"").slice(0,40),t:""});return {st:{...o.st,r},sira:oyKarisi(o)}},
  tahmin(o,h){const me=oyBen();if(o.du!=="aktif"||o.sira!==me)return null;const r=(o.st.r||[]).slice(),i=r.length-1,R0=r[i];if(!R0||R0.son||R0.by===me)return null;
    if(!BL_HARF.includes(h)||R0.t.includes(h))return null;const t=R0.t+h,yanlis=[...t].filter(x=>!R0.k.includes(x)).length,bitti=[...R0.k].every(x=>t.includes(x)),patti=yanlis>=BL_CAN;
    const yeni={...R0,t};const st={...o.st,r};r[i]=yeni;
    if(!bitti&&!patti)return {st};
    const p={...(o.st.p||{})};p[me]=(p[me]||0)+(bitti?BL_CAN-yanlis:0);yeni.son=1;st.p=p;
    if(r.length>=2){const a=p[o.by]||0,b=p[o.to]||0;return {st,du:"bitti",kaz:a===b?"b":(a>b?o.by:o.to),sira:""}}
    return {st,sira:me}}};// tur bitti: şimdi bulan kişi kelime seçer
function balonCiz(can,yanlis){const renk=["#FF6B4A","#FFC93C","#5CF2A8","#3DB2FF","#FF6FAE","#B48CFF"];let s="";
  for(let i=0;i<can;i++){const x=30+i*56,y=16+(i%2)*20,pat=i<yanlis,c=renk[i];
    s+=pat?`<g opacity=".35"><path d="M${x} ${y+60}q-7 24 2 54M${x} ${y+60}l-7-11M${x} ${y+60}l8-10M${x} ${y+60}l0-14" stroke="${c}" stroke-width="3" stroke-linecap="round"/></g>`
      :`<g class="oy-bln" style="--i:${i}"><path d="M${x} ${y+62}q-7 24 2 52" stroke="rgba(255,255,255,.55)" stroke-width="1.6" fill="none"/><path d="M${x-5} ${y+66}l5-7 5 7z" fill="${c}"/><ellipse cx="${x}" cy="${y+30}" rx="25" ry="31" fill="${c}"/><path d="M${x+8} ${y+3}a25 31 0 0 1-10 57 31 34 0 0 0 10-57z" fill="#000" opacity=".12"/><ellipse cx="${x-10}" cy="${y+16}" rx="5" ry="8" fill="#fff" opacity=".55" transform="rotate(18 ${x-10} ${y+16})"/><g fill="none" stroke="#2A1530" stroke-width="2.4" stroke-linecap="round"><path d="M${x-7} ${y+30}v2M${x+7} ${y+30}v2"/><path d="${can-yanlis<=2?`M${x-5} ${y+43}q5-5 10 0`:`M${x-5} ${y+39}q5 5 10 0`}"/></g></g>`}
  return `<svg class="oy-balonlar" viewBox="0 0 340 152" role="img" aria-label="${can-yanlis} balon kaldı">${s}</svg>`}
OY_EKRAN.balon=function(o){const me=R.uid,ot=oyKarisi(o),st=o.st||{},r=st.r||[],p=st.p||{},son=r[r.length-1];
  const ust=oyOyuncular(o,`<b class="oy-skor">${p[me]||0} – ${p[ot]||0}</b>`);
  if(o.du==="davet"||o.du==="red"||o.du==="iptal")return ust+oyDavetGovde(o);
  const turAd=`TUR ${Math.min(r.length+(son&&son.son?1:0),2)||1} / 2`;
  const ozet=R0=>{const y=[...R0.t].filter(x=>!R0.k.includes(x)).length,bul=[...R0.k].every(x=>R0.t.includes(x));
    return `<div class="oy-sonuc-kutu${bul?" iyi":""}"><b>${bul?"+"+(BL_CAN-y):"0"}</b><span>${esc(oyAd(R0.by===o.by?o.to:o.by))} “${esc(R0.k)}” kelimesini ${bul?"buldu":"bulamadı"}</span></div>`};
  if(o.du==="bitti")return ust+r.map(ozet).join("")+(o.kaz==="b"?oyDurumHap("Berabere!","beyaz"):o.kaz===me?oyDurumHap("Kazandın!","sari"):oyDurumHap(`${esc(oyAd(ot))} kazandı`,"mavi"))+oyRovansHTML(o);
  // kelime seçme sırası
  if(!son||son.son){const onceki=son?ozet(son):"";
    if(o.sira===me)return ust+`${onceki}<div class="oy-ilerle">${turAd}</div><h3 class="oy-baslik kucuk">Bir kelime seç</h3><p class="oy-kucuk oy-ortala">${esc(oyAd(ot))} bulmaya çalışacak. 3–12 harf, boşluksuz.</p>
      <div class="oy-balon-g"><input id="blK" maxlength="12" autocomplete="off" autocapitalize="characters" placeholder="Örn. KULİS"><input id="blI" maxlength="40" autocomplete="off" placeholder="İpucu (isteğe bağlı): Bir uygulama"></div><div class="oy-alt-b iki"><button type="button" class="oy-b2" id="blOner">Bana kelime öner</button><button type="button" class="oy-b3" id="blGo">Gönder</button></div>`;
    return ust+`${onceki}<div class="oy-bekle"><p>${esc(oyAd(ot))} bir kelime seçiyor…</p></div>`}
  // tahmin
  const yanlis=[...son.t].filter(x=>!son.k.includes(x)).length,bulan=son.by!==me;
  const slot=[...son.k].map(x=>`<span class="oy-harf-k${son.t.includes(x)||!bulan?" acik":""}">${son.t.includes(x)||!bulan?esc(x):""}</span>`).join("");
  const kl=[...BL_HARF].map(h=>{const dene=son.t.includes(h),var_=son.k.includes(h);return `<button type="button" class="oy-tus${dene?(var_?" iyi":" kotu"):""}" data-bl="${h}"${dene||!bulan||o.sira!==me?" disabled":""}>${h}</button>`}).join("");
  return ust+`<div class="oy-ilerle">${turAd}</div><p class="oy-kucuk oy-ortala">${bulan?`${esc(oyAd(ot))} bir kelime seçti`:`${esc(oyAd(ot))} senin kelimeni arıyor`}${son.ip?` · İpucu: <b>${esc(son.ip)}</b>`:""}</p>
    ${balonCiz(BL_CAN,yanlis)}<div class="oy-harfler">${slot}</div><div class="oy-klavye">${kl}</div>`};
OY_BAGLA.balon=function(o,c){oyDavetBagla(o);oyRovansBagla(o,c);
  const on=$("#blOner");if(on)on.onclick=()=>{const i=oySec("balon",oySira(BL_ONER),1)[0],[k,ip]=BL_ONER[i];$("#blK").value=oyBuyuk(k);$("#blI").value=ip;
    const g=LS(OY_GOR,{})||{};g.balon=(g.balon||[]).filter(x=>x!==i).concat([i]);LSset(OY_GOR,g)};
  const g=$("#blGo");if(g)g.onclick=()=>{const k=oyBuyuk(($("#blK")||{}).value).replace(/\s+/g,""),ip=(($("#blI")||{}).value||"").trim();
    if(!BL_KELIME.test(k)){toast(/[QWX]/.test(k)?"Q, W ve X harfleri tahmin klavyesinde yok, başka bir kelime seç":"3–12 harfli, sadece harflerden oluşan bir kelime yaz");return}
    for(const v of [k,ip].filter(Boolean)){const mc=modCheck(v,"mesaj");if(mc){toast(mc);return}const bad=contactBlock(v);if(bad){toast(`${bad} paylaşılamaz`);return}}
    g.disabled=true;oyYaz(o,x=>OY_KURAL.balon.kelime(x,k,ip)).then(y=>{if(!y)g.disabled=false})};
  document.querySelectorAll("#oyEkran [data-bl]").forEach(b=>b.onclick=()=>{b.disabled=true;oyYaz(o,x=>OY_KURAL.balon.tahmin(x,b.dataset.bl))})};

/* ---------- Kelime Zinciri ---------- */
const ZN_SURE=25,ZN_CAN=3;
function znHarf(w){const k=oyKucuk(w);const s=k.slice(-1);return s==="ğ"?k.slice(-2,-1):s}
// zincir her oyunda başka harfle başlar (hep aynı ilk kelimeyle açılmasın)
const ZN_ILK="abcçdefghiklmnoöpsştuvyz";
OY_KURAL.zincir={bas:(by,to)=>({st:{w:[],s:by,can:{[by]:ZN_CAN,[to]:ZN_CAN},l:ZN_ILK[Math.floor(Math.random()*ZN_ILK.length)],bt:0},sira:""}),
  // l: gereken ilk harf ("" = serbest), bt: sıranın başladığı an (bekleyen taraf süre dolunca turu geçirebilir)
  yaz(o,w){const me=oyBen();if(o.du!=="aktif"||o.st.s!==me)return null;const k=oyKucuk(w);if(!/^[a-zçğıöşü]{2,20}$/.test(k))return null;
    if(o.st.l&&k[0]!==o.st.l)return null;if((o.st.w||[]).some(x=>x.k===k))return null;
    return {st:{...o.st,w:(o.st.w||[]).concat([{u:me,k}]).slice(-60),s:oyKarisi(o),l:znHarf(k),bt:Date.now()}}},
  kacir(o,kim){// kim: sırası olan; kendisi pas geçer ya da süresi dolmuşsa karşı taraf işaretler
    if(o.du!=="aktif"||o.st.s!==kim)return null;const can={...(o.st.can||{})};can[kim]=Math.max(0,(can[kim]||0)-1);const ot=kim===o.by?o.to:o.by;
    const st={...o.st,can,s:ot,bt:Date.now()};if(can[kim]<=0)return {st,du:"bitti",kaz:ot};return {st}}};
OY_EKRAN.zincir=function(o){const me=R.uid,ot=oyKarisi(o),st=o.st||{},w=st.w||[],can=st.can||{};
  const kalp=n=>[0,1,2].map(i=>`<i class="${i<n?"":"can-bos"}"></i>`).join("");
  const canEk=u=>`<span class="oy-can" role="img" aria-label="${can[u]||0} can">${kalp(can[u]||0)}</span>`,ust=oyOyuncular(o,o.du==="aktif"?`<span class="oy-zsure" id="znBar" style="--p:100"><b id="znSn">${ZN_SURE}</b></span><small>${w.length} kelime</small>`:`<b class="oy-skor">${w.length}</b><small>kelime</small>`,{[me]:canEk(me),[ot]:canEk(ot)},st.s);
  if(o.du==="davet"||o.du==="red"||o.du==="iptal")return oyOyuncular(o)+oyDavetGovde(o);
  const zincir=w.slice(-5).map(x=>`<div class="oy-zk${x.u===me?" ben":""}">${esc(oyBuyuk(x.k).slice(0,-1))}<b>${esc(oyBuyuk(x.k).slice(-1))}</b></div>`).join("");
  if(o.du==="bitti")return ust+(o.kaz===me?oyDurumHap("Kazandın!","sari"):oyDurumHap(`${esc(oyAd(ot))} kazandı`,"mavi"))+`<div class="oy-zincir">${zincir}</div>`+oyRovansHTML(o);
  const ben=st.s===me,harf=st.l?oyBuyuk(st.l):"";
  return ust+`<div class="oy-zincir">${zincir||`<p class="oy-kucuk oy-ortala">Zincir boş. ${ben?"İlk kelimeyi sen yaz!":esc(oyAd(ot))+" ilk kelimeyi yazacak."}</p>`}</div>
    ${ben?`<div class="oy-zn-sira"><div class="oy-zn-harf">${harf||"?"}</div><div><b>Sıra sende!</b><span>${harf?`“${harf}” harfiyle başlayan bir kelime yaz`:"Herhangi bir kelimeyle başla"}</span></div></div>
      <div class="oy-zn-g"><input id="znIn" maxlength="20" autocomplete="off" autocapitalize="none" placeholder="${harf?harf+" ile başla…":"Bir kelime yaz…"}" enterkeyhint="send"><button type="button" class="oy-b3 kucuk" id="znGo">Gönder</button></div>
      <button type="button" class="oy-zn-pas" id="znPas">Pas geç, 1 can gider</button>`
      :`<div class="oy-bekle"><p>${esc(oyAd(ot))} düşünüyor…</p><p class="oy-kucuk">“${harf||"?"}” harfiyle bir kelime bulmalı</p></div>`}`};
OY_BAGLA.zincir=function(o,c){oyDavetBagla(o);oyRovansBagla(o,c);clearInterval(SOY.znT);if(o.du!=="aktif")return;
  const st=o.st||{},me=R.uid,ben=st.s===me,bas=oyYerelBas(o.id+":zn",st.bt||o.at)||Date.now(),kim=st.s;
  const tik=()=>{const kalan=Math.max(0,ZN_SURE-Math.floor((Date.now()-bas)/1000)),sn=$("#znSn"),br=$("#znBar");if(sn)sn.textContent=kalan;if(br){br.style.setProperty("--p",kalan/ZN_SURE*100);br.classList.toggle("az",kalan<=7)}
    // süre doldu: sırası olan pas geçmiş sayılır. Sırası olanın sitesi yazar; o kapalıysa 5 sn sonra bekleyen taraf yazar.
    if(kalan<=0&&!SOY.znYazdi){const gec=Math.floor((Date.now()-bas)/1000)-ZN_SURE;if(ben||gec>=5){SOY.znYazdi=1;oyYaz(o,x=>x.st.s===kim&&(x.st.bt||0)===(st.bt||0)?OY_KURAL.zincir.kacir(x,kim):null).finally(()=>{SOY.znYazdi=0})}}};
  tik();SOY.znT=setInterval(()=>{if(!SOY.acik||!$("#znSn")){clearInterval(SOY.znT);return}tik()},500);
  const go=$("#znGo"),inp=$("#znIn");
  const gonder=()=>{const v=oyKucuk(inp.value);if(!/^[a-zçğıöşü]{2,20}$/.test(v)){toast("Sadece harflerden oluşan bir kelime yaz");return}
    if(st.l&&v[0]!==st.l){toast(`Kelime “${oyBuyuk(st.l)}” ile başlamalı`);return}if((st.w||[]).some(x=>x.k===v)){toast("Bu kelime zincirde zaten var");return}
    const mc=modCheck(v,"mesaj");if(mc){toast(mc);return}go.disabled=true;oyYaz(o,x=>OY_KURAL.zincir.yaz(x,v)).then(y=>{if(!y)go.disabled=false})};
  if(go){go.onclick=gonder;inp.onkeydown=e=>{if(e.key==="Enter"){e.preventDefault();gonder()}};if(!SOY.mesgul)setTimeout(()=>{if(document.activeElement!==$("#oyMsg"))inp.focus({preventScroll:true})},50)}
  const pas=$("#znPas");if(pas)pas.onclick=()=>{pas.disabled=true;oyYaz(o,x=>OY_KURAL.zincir.kacir(x,me))}};
{const kapZ=oyEkranKapat;oyEkranKapat=function(){clearInterval(SOY.znT);clearInterval(SOY.czT);return kapZ.apply(this,arguments)}}

/* ---------- Çiz Bakalım ---------- */
const CZ_KELIME=["ev","kedi","araba","güneş","ağaç","balık","çiçek","uçak","gözlük","şemsiye","kalp","yıldız","bulut","top","kitap","saat","telefon","pizza","dondurma","bisiklet",
  "gemi","köpek","elma","muz","anahtar","kapı","sandalye","masa","gitar","kale","dağ","yılan","kuş","kelebek","örümcek","robot","roket","şapka","ayakkabı","bardak",
  "şişe","mum","hediye","pasta","balon","köprü","tren","kalem","makas","çanta","taç","ay","şimşek","kardan adam","tavşan","fil","zürafa","çadır","deniz","kahve"];
const CZ_RENK=["#2B1B7A","#FF6B4A","#FFC93C","#14B877","#3DB2FF","#FF6FAE"],CZ_SURE=90,CZ_TUR=4,CZ_SINIR=7000;
// çizgiler: [renk, "x,y x,y ..."] (0–99 arası), hepsi en fazla 7000 karakter (sunucu kuralı: oyun durumu en fazla 8000)
const czMetin=o=>JSON.stringify(o.st.c||[]).length;
OY_KURAL.ciz={bas:(by,to)=>{const k=oySec("ciz",oySira(CZ_KELIME),CZ_TUR);return {st:{q:k,i:0,c:[],g:[],p:{},bt:0,son:null},sira:""}},
  cizen:(o,i)=>(i%2===0?o.by:o.to),
  basla(o){if(o.du!=="aktif"||o.st.bt)return null;return {st:{...o.st,bt:Date.now()}}},
  cizgi(o,cz){const me=oyBen(),i=o.st.i||0;if(o.du!=="aktif"||OY_KURAL.ciz.cizen(o,i)!==me)return null;const c=(o.st.c||[]).concat([cz]);if(JSON.stringify(c).length>CZ_SINIR)return null;return {st:{...o.st,c}}},
  temizle(o){const me=oyBen(),i=o.st.i||0;if(o.du!=="aktif"||OY_KURAL.ciz.cizen(o,i)!==me)return null;return {st:{...o.st,c:[]}}},
  tahmin(o,t){const me=oyBen(),i=o.st.i||0,cz=OY_KURAL.ciz.cizen(o,i);if(o.du!=="aktif"||cz===me)return null;const k=CZ_KELIME[(o.st.q||[])[i]]||"";
    const n=x=>oyKucuk(x).replace(/\s+/g," ");if(n(t)===n(k)){const p={...(o.st.p||{})};p[me]=(p[me]||0)+10;p[cz]=(p[cz]||0)+5;return OY_KURAL.ciz.sonraki(o,{...o.st,p},{k,bil:me})}
    return {st:{...o.st,g:(o.st.g||[]).concat([String(t).slice(0,30)]).slice(-6)}}},
  sonraki(o,st,son){const i=(st.i||0)+1;st={...st,son:son||{k:CZ_KELIME[(st.q||[])[st.i||0]]||"",bil:""}};
    if(i>=(st.q||[]).length){const p=st.p||{},a=p[o.by]||0,b=p[o.to]||0;return {st,du:"bitti",kaz:a===b?"b":(a>b?o.by:o.to)}}
    return {st:{...st,i,c:[],g:[],bt:0}}},
  // süre dolunca tur geçer. Sürenin dolduğuna site karar verir (iki telefonun saati farklı olabilir), burada sadece tur başlamış mı bakılır.
  sure(o){if(o.du!=="aktif"||!o.st.bt)return null;return OY_KURAL.ciz.sonraki(o,{...o.st},null)}};
function czSVG(c){return (c||[]).map(([r,p])=>`<polyline points="${esc(p)}" fill="none" stroke="${CZ_RENK[r]||CZ_RENK[0]}" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>`).join("")}
function czCizgiEl(r,pts){const e=document.createElementNS("http://www.w3.org/2000/svg","polyline");e.setAttribute("fill","none");e.setAttribute("stroke",CZ_RENK[r]||CZ_RENK[0]);
  e.setAttribute("stroke-width","1.6");e.setAttribute("stroke-linecap","round");e.setAttribute("stroke-linejoin","round");if(pts)e.setAttribute("points",pts);return e}
// Çizgiyi sadeleştirir (Ramer–Douglas–Peucker): şekil aynı kalır, nokta sayısı ve gönderilen veri çok azalır
function czSade(n,e){if(n.length<3)return n;const a=n[0],b=n[n.length-1],dx=b[0]-a[0],dy=b[1]-a[1],L=Math.hypot(dx,dy);let m=-1,mi=0;
  for(let j=1;j<n.length-1;j++){const d=L<.5?Math.hypot(n[j][0]-a[0],n[j][1]-a[1]):Math.abs(dy*n[j][0]-dx*n[j][1]+b[0]*a[1]-b[1]*a[0])/L;if(d>m){m=d;mi=j}}
  if(m<=e)return [a,b];return czSade(n.slice(0,mi+1),e).slice(0,-1).concat(czSade(n.slice(mi),e))}
function czTahHTML(st,ben){const gs=(st.g||[]).map(g=>`<span class="oy-ciz-t">${esc(g)}</span>`).join("");return ben?(gs?`<small>Tahminler:</small>${gs}`:'<small>Tahminler burada görünecek</small>'):gs}

/* Çizgiler parmak kalkmayı beklemeden ~0,3 sn'lik parçalar halinde yola çıkar. Aynı anda tek gönderim olur; o sürerken
   biriken parçalar bir sonraki gönderimde topluca gider (çizgi kaybolmaz, sıra bozulmaz, karşı taraf çizimi canlı görür). */
function czKuyruk(it){(SOY.czKuy=SOY.czKuy||[]).push(it);czGonder()}
async function czGonder(){
  if(SOY.czGidiyor||!SOY.czKuy||!SOY.czKuy.length||!SOY.cid)return;
  const gid=SOY.czKuy[0].gid,paket=SOY.czKuy.filter(x=>x.gid===gid);SOY.czKuy=SOY.czKuy.filter(x=>x.gid!==gid);
  SOY.czGidiyor=1;let dolu=[],hata=null;
  try{await oySureli(KDB.oyunYaz(SOY.cid,gid,x=>{dolu=[];let st=x.st,deg=false;
      for(const it of paket){if((st.i||0)!==it.i)continue;const y=it.t==="s"?OY_KURAL.ciz.temizle({...x,st}):OY_KURAL.ciz.cizgi({...x,st},it.v);
        if(y){st=y.st;deg=true}else if(it.t==="c")dolu.push(it)}
      return deg?{st}:null}),15000)}
  catch(e){hata=e}
  SOY.czGidiyor=0;
  if(hata){const k=hata.code||"";
    // bağlantı ya da çakışma: iki kez daha dene, olmazsa çizgileri geri al
    const tekrar=paket.filter(x=>(x.n=(x.n||0)+1)<=2);
    if(tekrar.length&&k!=="permission-denied"&&k!=="not-found"){SOY.czKuy=tekrar.concat(SOY.czKuy||[]);setTimeout(czGonder,600);return}
    paket.forEach(x=>{if(x.bek){x.bek.el&&x.bek.el.remove();SOY.czBek=(SOY.czBek||[]).filter(b=>b!==x.bek)}});
    if(k!=="permission-denied"&&k!=="not-found")toast(oyHata(hata))}
  else{paket.forEach(x=>{if(x.bek)x.bek.gitti=1});
    if(dolu.length){dolu.forEach(x=>{if(x.bek){x.bek.el&&x.bek.el.remove();SOY.czBek=(SOY.czBek||[]).filter(b=>b!==x.bek)}});
      const g=oyBul(gid);if(g&&g.du==="aktif"&&OY_KURAL.ciz.cizen(g,g.st.i||0)===R.uid)toast("Kâğıt doldu, temizleyip devam et")}
    const o2=oyBul(gid);if(o2&&SOY.acik===gid)OY_YAMA.ciz(o2)}
  if(SOY.czKuy&&SOY.czKuy.length)czGonder()}
// tahminler de sıraya girer: üst üste yazılan tahmin kaybolmaz, çizgi gönderimini beklemez
function czTahminGonder(gid,i,v){SOY.czTS=(SOY.czTS||Promise.resolve()).then(async()=>{
  try{const y=await oySureli(KDB.oyunYaz(SOY.cid,gid,x=>(x.st.i||0)===i?OY_KURAL.ciz.tahmin(x,v):null));
    if(y&&y.du==="bitti"){const o=oyBul(gid);if(o){KDB.oyunSonucKarti(SOY.cid,gid,"ciz",oySonucMetni({...o,...y,st:y.st})).catch(()=>{});track("oyun_bitti_ciz")}}}
  catch(e){toast(oyHata(e))}})}

OY_EKRAN.ciz=function(o){const me=R.uid,ot=oyKarisi(o),st=o.st||{},i=st.i||0,p=st.p||{},cizen=OY_KURAL.ciz.cizen(o,i),ben=cizen===me,k=CZ_KELIME[(st.q||[])[i]]||"";
  const ust=oyOyuncular(o,`<b class="oy-skor">${p[me]||0} – ${p[ot]||0}</b>`);
  if(o.du==="davet"||o.du==="red"||o.du==="iptal")return ust+oyDavetGovde(o);
  const son=st.son?`<div class="oy-sonuc-kutu${st.son.bil?" iyi":""}"><b>${st.son.bil?"+10":"0"}</b><span>${st.son.bil?`${esc(oyAd(st.son.bil))} “${esc(st.son.k)}” kelimesini bildi!`:`Süre doldu, kelime “${esc(st.son.k)}” idi`}</span></div>`:"";
  if(o.du==="bitti")return ust+son+(o.kaz==="b"?oyDurumHap("Berabere!","beyaz"):o.kaz===me?oyDurumHap("Kazandın!","sari"):oyDurumHap(`${esc(oyAd(ot))} kazandı`,"mavi"))+oyRovansHTML(o);
  const renk=SOY.czRenk||0;
  return ust+`<div class="oy-ciz-bas"><div><b>${ben?`Çiz: “${esc(oyBuyuk(k))}”`:`${esc(oyAd(ot))} çiziyor`}</b><small>TUR ${i+1} / ${CZ_TUR} · ${ben?"Harf ya da kelime yazmak yok!":"Ne olduğunu tahmin et"}</small></div><div class="oy-ciz-sure"><b id="czSn">${CZ_SURE}</b></div></div>
    ${son&&!(st.c||[]).length?son:""}
    <div class="oy-ciz-kagit${ben?" ben":""}" id="czKagit"><svg viewBox="0 0 100 100" preserveAspectRatio="none" id="czSvg"><g id="czSrv">${czSVG(st.c)}</g><g id="czYer"></g></svg>${!ben?`<span class="oy-ciz-ipucu">${[...k].map(x=>x===" "?"&nbsp;":"_").join(" ")} (${k.replace(/ /g,"").length} harf)</span>`:""}</div>
    ${ben?`<div class="oy-ciz-renk">${CZ_RENK.map((r,j)=>`<button type="button" class="oy-ciz-r${j===renk?" sec":""}" data-czr="${j}" style="background:${r}" aria-label="Renk ${j+1}"></button>`).join("")}<button type="button" class="oy-b2" id="czSil">Temizle</button></div>
      <div class="oy-ciz-tah">${czTahHTML(st,true)}</div>`
      :`<div class="oy-zn-g"><input id="czIn" maxlength="30" autocomplete="off" placeholder="Tahminini yaz…" enterkeyhint="send"><button type="button" class="oy-b3 kucuk" id="czGo">Tahmin</button></div><div class="oy-ciz-tah">${czTahHTML(st,false)}</div>`}`};
// Aynı tur sürerken gelen güncelleme (çizgi, tahmin, skor, mesaj) ekranı baştan kurmaz, yerinde işlenir.
OY_YAMA.ciz=function(o){const e=$("#oyEkran"),k=SOY.czEk,svg=$("#czSrv");if(!e||!k||!svg||k.gid!==o.id||o.du!=="aktif")return false;
  const me=R.uid,st=o.st||{},i=st.i||0,ben=OY_KURAL.ciz.cizen(o,i)===me;if(k.i!==i||k.ben!==ben)return false;
  // Çiz Bakalım'da renk, Temizle ve Tahmin butonları gönderim sürerken de açık kalır (hepsi sıraya girer)
  const gv=e.querySelector(".oy-govde");if(gv&&gv.classList.contains("bekliyor")){gv.classList.remove("bekliyor");gv.querySelectorAll("button").forEach(b=>b.disabled=false)}
  const p=st.p||{},ot=oyKarisi(o),sk=e.querySelector(".oy-skor");if(sk)sk.textContent=`${p[me]||0} – ${p[ot]||0}`;
  const cm=JSON.stringify(st.c||[]);if(cm!==k.cm){k.cm=cm;svg.innerHTML=czSVG(st.c)}
  if((st.c||[]).length){const sk2=e.querySelector(".oy-ciz-bas + .oy-sonuc-kutu");if(sk2)sk2.remove()}
  // sunucuya ulaşıp karşıya giden çizgilerin geçici kopyası silinir (sunucudaki zaten çizili)
  const var_=new Set((st.c||[]).map(z=>z[1]));
  SOY.czBek=(SOY.czBek||[]).filter(b=>{if(b.gid===o.id&&b.gitti&&var_.has(b.v[1])){b.el&&b.el.remove();return false}return true});
  const t=e.querySelector(".oy-ciz-tah");if(t){const h=czTahHTML(st,ben);if(t.innerHTML!==h)t.innerHTML=h}
  const c=state.chats[openIdx];if(c){const h=oySonHTML(o,c),es=e.querySelector(".oy-son"),yz=e.querySelector(".oy-yaz");
    if(es){if(!h)es.remove();else if(es.outerHTML!==h)es.outerHTML=h}else if(h&&yz)yz.insertAdjacentHTML("beforebegin",h)}
  return true};
OY_BAGLA.ciz=function(o,c){oyDavetBagla(o);oyRovansBagla(o,c);clearInterval(SOY.czT);SOY.czEk=null;if(o.du!=="aktif")return;
  const st=o.st||{},me=R.uid,i=st.i||0,ben=OY_KURAL.ciz.cizen(o,i)===me;
  SOY.czEk={gid:o.id,i,ben,cm:JSON.stringify(st.c||[])};
  // sayaç: turun süresi çizen ekrana gelince başlar
  const tik=()=>{const sn=$("#czSn");if(!sn)return;const g=oyBul(o.id)||o,gs=g.st||{};if(g.du!=="aktif"||(gs.i||0)!==i)return;
    if(ben&&!gs.bt&&!SOY.czBas&&!SOY.mesgul){SOY.czBas=1;oyYaz(g,x=>(x.st.i||0)===i?OY_KURAL.ciz.basla(x):null).finally(()=>{SOY.czBas=0})}
    const bas=oyYerelBas(o.id+":cz"+i,gs.bt),gecen=gs.bt?Math.floor((Date.now()-bas)/1000):0,kalan=Math.max(0,CZ_SURE-gecen);sn.textContent=kalan;
    // süre doldu: çizenin sitesi turu geçirir; o kapalıysa 5 sn sonra tahmin eden geçirir
    if(gs.bt&&kalan<=0&&!SOY.czYaz&&(ben||gecen-CZ_SURE>=5)){SOY.czYaz=1;const bt=gs.bt;oyYaz(g,x=>(x.st.i||0)===i&&x.st.bt===bt?OY_KURAL.ciz.sure(x):null).finally(()=>{SOY.czYaz=0})}};
  tik();SOY.czT=setInterval(()=>{if(!SOY.acik||!$("#czSn")){clearInterval(SOY.czT);return}tik()},500);
  if(ben){
    const kg=$("#czKagit"),yer=$("#czYer");if(!kg||!yer)return;
    // yolda olan (henüz karşıya ulaşmamış) çizgiler ekranda kalsın
    (SOY.czBek||[]).filter(b=>b.gid===o.id&&b.i===i).forEach(b=>{b.el=czCizgiEl(b.v[0],b.v[1]);yer.appendChild(b.el)});
    document.querySelectorAll("#oyEkran [data-czr]").forEach(b=>b.onclick=()=>{SOY.czRenk=+b.dataset.czr;document.querySelectorAll("#oyEkran [data-czr]").forEach(x=>x.classList.toggle("sec",x===b))});
    const sl=$("#czSil");if(sl)sl.onclick=()=>{// kâğıt hemen temizlenir, silme isteği çizgilerle aynı sıradan gider
      (SOY.czBek||[]).filter(b=>b.gid===o.id).forEach(b=>b.el&&b.el.remove());SOY.czBek=(SOY.czBek||[]).filter(b=>b.gid!==o.id);
      const sv=$("#czSrv");if(sv)sv.innerHTML="";if(SOY.czEk)SOY.czEk.cm="[]";czKuyruk({gid:o.id,i,t:"s"})};
    let nok=null,el=null,devam=false,parT=0,renk=0;
    const yer2=e=>{const r=kg.getBoundingClientRect();return [Math.max(0,Math.min(99,Math.round((e.clientX-r.left)/r.width*100))),Math.max(0,Math.min(99,Math.round((e.clientY-r.top)/r.height*100)))]};
    const ciz=()=>el.setAttribute("points",nok.map(x=>x.join(",")).join(" "));
    // elde olan parçayı yola çıkarır; çizgi sürüyorsa yeni parça son noktadan devam eder
    const parca=bitti=>{if(!nok)return;let n=nok;
      if(n.length===1){if(devam){el.remove();nok=null;el=null;return}n=[n[0],[Math.min(99,n[0][0]+1),n[0][1]]]}
      n=czSade(n,.6);if(n.length>150)n=n.filter((x,j)=>j%Math.ceil(n.length/150)===0||j===n.length-1);
      const veri=[renk,n.map(x=>x.join(",")).join(" ")];el.setAttribute("points",veri[1]);
      const bek={gid:o.id,i,v:veri,el};(SOY.czBek=SOY.czBek||[]).push(bek);czKuyruk({gid:o.id,i,t:"c",v:veri,bek});
      if(bitti){nok=null;el=null;devam=false;return}
      const sonN=nok[nok.length-1];nok=[sonN];el=czCizgiEl(renk);yer.appendChild(el);ciz();devam=true;parT=Date.now()};
    kg.onpointerdown=e=>{e.preventDefault();if(nok)parca(true);kg.setPointerCapture&&kg.setPointerCapture(e.pointerId);renk=SOY.czRenk||0;
      nok=[yer2(e)];devam=false;parT=Date.now();el=czCizgiEl(renk);yer.appendChild(el);ciz()};
    kg.onpointermove=e=>{if(!nok)return;const p=yer2(e),s=nok[nok.length-1];if(Math.abs(p[0]-s[0])+Math.abs(p[1]-s[1])<2)return;nok.push(p);ciz();
      if(nok.length>=3&&Date.now()-parT>=300)parca(false)};
    kg.onpointerup=()=>parca(true);kg.onpointercancel=()=>parca(true);
  }else{const g=$("#czGo"),inp=$("#czIn");if(!g)return;
    const gonder=()=>{const v=(inp.value||"").trim();if(!v)return;const mc=modCheck(v,"mesaj");if(mc){toast(mc);return}inp.value="";czTahminGonder(o.id,i,v)};
    g.onclick=gonder;inp.onkeydown=e=>{if(e.key==="Enter"){e.preventDefault();gonder()}}}};
{const kapC=oyEkranKapat;oyEkranKapat=function(){SOY.czEk=null;return kapC.apply(this,arguments)}}
