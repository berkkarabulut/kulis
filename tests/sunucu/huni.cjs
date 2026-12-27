// Huni sayımı (emülatörde): huniHesap aynı cihazı dönemde bir kez sayıyor mu, üye kaynakları hesaplardan doğru geliyor mu.
// Kullanım (CI): firebase emulators:exec --only auth,firestore,functions --project kulis-1647d "node tests/sunucu/huni.cjs"
process.env.FIRESTORE_EMULATOR_HOST="127.0.0.1:8080"; process.env.FIREBASE_AUTH_EMULATOR_HOST="127.0.0.1:9099";
const path=require("path"), admin=require(path.join(__dirname,"../../functions/node_modules/firebase-admin"));
admin.initializeApp({projectId:"kulis-1647d"}); const db=admin.firestore(); const TS=admin.firestore.Timestamp;
const P="kulis-1647d"; const sorun=[]; const k=(ad,ok,not="")=>{console.log((ok?"✅ ":"❌ ")+ad+(not&&!ok?" — "+not:""));if(!ok)sorun.push(ad)};
const gunOf=t=>new Date(t+3*36e5).toISOString().slice(0,10);
const tok=async uid=>{const r=await fetch(`http://127.0.0.1:9099/identitytoolkit.googleapis.com/v1/accounts:signInWithCustomToken?key=x`,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({token:await admin.auth().createCustomToken(uid),returnSecureToken:true})});return (await r.json()).idToken};
const cagir=async(uid,data)=>{const r=await fetch(`http://127.0.0.1:5001/${P}/europe-west1/huniHesap`,{method:"POST",headers:{"Content-Type":"application/json",...(uid?{Authorization:"Bearer "+await tok(uid)}:{})},body:JSON.stringify({data})});return r.json()};
(async()=>{
  const now=Date.now(), H=36e5, ADM="adminUid00000000000000000001", NORMAL="normalUid0000000000000000001";
  await db.doc("config/admins").set({uids:[ADM]});
  // tekil kayıtlar: kaydın gününe yazılır (sunucu da böyle yazar)
  const koy=(alan,cid,ts,ek)=>db.doc(`istatistik/${gunOf(ts)}/tekil/${alan}_${cid}`).set({ts,...(ek||{})});
  await koy("misafir","cihaza1",now-20*H);   // A: dün de geldi
  await koy("misafir","cihaza1",now-1*H);    // A: bugün de geldi → 24 saatte bir kez
  await koy("misafir","cihazb1",now-30*H);   // B: 24 saatin dışında
  await koy("misafir","cihazc1",now-2*H);    // C
  await koy("k_r5","cihaza1",now-20*H);
  await koy("sehir","cihaza1",now-20*H,{il:"Ankara"}); await koy("sehir","cihaza1",now-1*H,{il:"Ankara"}); await koy("sehir","cihazc1",now-2*H,{il:"İzmir"});
  await koy("sehir","cihazd1",now-2*H,{il:"Yurt dışı: Almanya"}); await koy("obBitti","cihazd1",now-2*H);
  await koy("obBitti","cihaza1",now-2*H);
  await koy("sehir","cihazbot1",now-2*H,{il:"Yurt dışı"});                                                       // sadece açtı: sahte
  await koy("sehir","cihazvpn1",now-2*H,{il:"Yurt dışı"}); await koy("gTik","cihazvpn1",now-2*H);              // bir şey yaptı: sayılır
  await koy("kw3","cihaza1",now-2*H);        // kelime kayıtları sayılmaz
  // eski gün: tekil kaydı yok, sadece günlük sayaç
  const eski=gunOf(now-8*24*H); await db.doc(`istatistik/${eski}`).set({misafir:50,k_r5:9,sehir:{"Yurt dışı":900}});
  // hesaplar
  const uye=async(uid,t,info,guest)=>{await db.doc(`users/${uid}`).set({n:uid.slice(0,6),createdAt:TS.fromMillis(t),...(guest?{guest:true}:{})});await db.doc(`users/${uid}/private/info`).set(info)};
  await uye("uyeBir000000000000000000001",now-3*H,{provider:"email",k:"r5"});
  await uye("uyeIki000000000000000000001",now-2*H,{provider:"google"});
  await uye("uyeUc0000000000000000000001",now-40*H,{provider:"google",k:"r6"});
  await uye("uyeDort00000000000000000001",now-1*H,{provider:"email",k:"zzz"});   // geçersiz kod sayılmaz
  await uye("misafir0000000000000000001",now-1*H,{provider:"email",k:"r5"},true); // misafir hesap sayılmaz

  let r=await cagir(null,{bas:now-24*H,bit:now}); k("Giriş yapmayan çağıramaz",!!r.error,JSON.stringify(r));
  r=await cagir(NORMAL,{bas:now-24*H,bit:now}); k("Yönetici olmayan çağıramaz",!!r.error,JSON.stringify(r));

  r=await cagir(ADM,{bas:now-24*H,bit:now}); const d=r.result||{};
  k("24 saat: aynı cihaz iki günde geldi ama bir kez sayıldı (misafir=2)",d.say&&d.say.misafir===2,JSON.stringify(d.say));
  k("24 saat: reklam linki tekil (k_r5=1)",d.say&&d.say.k_r5===1,JSON.stringify(d.say));
  k("Kelime kayıtları sayılmadı",d.say&&d.say.kw3===undefined);
  k("Şehir: cihaz başına bir kez (Ankara 1, İzmir 1)",d.sehir&&d.sehir.Ankara===1&&d.sehir["İzmir"]===1,JSON.stringify(d.sehir));
  k("Yurt dışı: ülke sayıldı, kaydı biten yabancı cihaz 1",d.sehir&&d.sehir["Yurt dışı: Almanya"]===1&&JSON.stringify(d.ydKayit)===JSON.stringify({Almanya:1}),JSON.stringify([d.sehir,d.ydKayit]));
  k("Eski ülkesiz kayıt: sadece açan sayılmaz, hareketi olan sayılır (1)",d.sehir&&d.sehir["Yurt dışı"]===1,JSON.stringify(d.sehir));
  k("24 saat: üye 3 (misafir hesap hariç)",d.uye&&d.uye.toplam===3,JSON.stringify(d.uye));
  k("24 saat: kaynaktan üye sadece r5=1",d.uye&&JSON.stringify(d.uye.kaynak)===JSON.stringify({r5:1}),JSON.stringify(d.uye&&d.uye.kaynak));
  k("Google/e-posta ayrımı (1 google, 2 e-posta)",d.uye&&d.uye.google===1&&d.uye.eposta===2,JSON.stringify(d.uye));

  r=await cagir(ADM,{bas:now-48*H,bit:now}); const d2=r.result||{};
  k("48 saat: üç farklı cihaz (misafir=3)",d2.say&&d2.say.misafir===3,JSON.stringify(d2.say));
  k("48 saat: üye 4, r6 kaynaktan 1",d2.uye&&d2.uye.toplam===4&&d2.uye.kaynak.r6===1,JSON.stringify(d2.uye));
  const toplamGun=Object.values(d2.gun||{}).reduce((a,x)=>a+(x.misafir||0),0);
  const beklenen=new Set([[gunOf(now-20*H),"a"],[gunOf(now-1*H),"a"],[gunOf(now-30*H),"b"],[gunOf(now-2*H),"c"]].map(x=>x.join(":"))).size;
  k(`Gün gün: her gün kendi içinde tekil (satır toplamı ${beklenen}, dönem 3)`,toplamGun===beklenen,JSON.stringify(d2.gun));

  const dun=gunOf(now-30*H);
  if(dun<gunOf(now)){const oz=await db.doc(`istatistik/${dun}/ozet/cid`).get();k("Biten günün cihaz listesi önbelleğe yazıldı",oz.exists&&typeof oz.data().j==="string")}
  r=await cagir(ADM,{bas:now-48*H,bit:now}); k("Önbellekten ikinci okuma aynı sonucu verir",JSON.stringify(r.result&&r.result.say)===JSON.stringify(d2.say),JSON.stringify(r.result&&r.result.say));

  r=await cagir(ADM,{bas:now-10*24*H,bit:now}); const d3=r.result||{};
  k("Eski gün günlük sayaçtan eklendi ve yaklaşık diye işaretlendi",d3.yaklasik&&d3.yaklasik.includes(eski)&&d3.say.misafir===3+50,JSON.stringify({y:d3.yaklasik,m:d3.say&&d3.say.misafir}));
  k("Eski gün reklam sayacı da eklendi",d3.say&&d3.say.k_r5===1+9,JSON.stringify(d3.say));

  // bugün tekil sayım açıkken kimse gelmemiş bir gün (sadece _t alanı var) günlük sayaçtan eklenmez
  const bos=gunOf(now-6*24*H); await db.doc(`istatistik/${bos}`).set({misafir:7,misafir_t:7});
  r=await cagir(ADM,{bas:now-10*24*H,bit:now}); k("Tekil sayımın olduğu günde günlük sayaca dönülmez",r.result&&r.result.say.misafir===3+50&&!r.result.yaklasik.includes(bos),JSON.stringify(r.result&&{m:r.result.say.misafir,y:r.result.yaklasik}));
  // App Store sayaçları (23 Aralık 2026): site gönderiyor, sunucu kabul edip tekil sayıyor mu; tanınmayan olay sayılmıyor mu
  const olay=(o,cid)=>fetch(`http://127.0.0.1:5001/${P}/europe-west1/misafirOlay`,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({data:{olay:o,cid}})}).then(r=>r.json());
  for(const o of ["apsBant","apsTanit","apsTik"]){await olay(o,"iphonecihaz1");await olay(o,"iphonecihaz1")}
  await olay("iosKurulum","iphonecihaz1"); await olay("iosActi","iphonecihaz1"); await olay("iosActi","iphonecihaz2"); await olay("uygKurulum","androidcihaz1"); await olay("uygActi","androidcihaz1");
  await olay("apsBant","iphonecihaz2"); await olay("uydurmaOlay","iphonecihaz1");
  r=await cagir(ADM,{bas:now-H,bit:Date.now()+1000}); const sy=(r.result&&r.result.say)||{};
  k("App Store bandını gören tekil sayılıyor (2 telefon)",sy.apsBant===2,JSON.stringify(sy));
  k("App Store penceresi ve App Store'a gitti sayılıyor (aynı telefon bir kez)",sy.apsTanit===1&&sy.apsTik===1,JSON.stringify(sy));
  k("iPhone ve Android kurulumları ayrı sayılıyor (kurulum 1/1, açan 2/1)",sy.iosKurulum===1&&sy.uygKurulum===1&&sy.iosActi===2&&sy.uygActi===1,JSON.stringify(sy));
  k("Tanınmayan olay sayılmıyor",sy.uydurmaOlay===undefined,JSON.stringify(sy));
  console.log(sorun.length?`\n❌ ${sorun.length} sorun`:"\n✅ Hepsi geçti");
  process.exit(sorun.length?1:0);
})().catch(e=>{console.error(e);process.exit(1)});
