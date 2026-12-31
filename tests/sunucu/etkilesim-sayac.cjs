// Kullanım (CI): firebase emulators:exec --only auth,firestore,functions --project kulis-1647d "node tests/sunucu/etkilesim-sayac.cjs"
// Emülatör testi: geçmiş sayımı + canlı sayaç, çift sayım yok
process.env.FIRESTORE_EMULATOR_HOST="127.0.0.1:8080"; process.env.FIREBASE_AUTH_EMULATOR_HOST="127.0.0.1:9099";
const admin=require(require("path").join(__dirname,"../../functions/node_modules/firebase-admin"));
admin.initializeApp({projectId:"kulis-1647d"}); const db=admin.firestore(); const TS=admin.firestore.Timestamp;
const P="kulis-1647d", bekle=ms=>new Promise(r=>setTimeout(r,ms));
const sorun=[]; const kontrol=(ad,ok,not="")=>{console.log((ok?"✅ ":"❌ ")+ad+(not?" — "+not:""));if(!ok)sorun.push(ad)};
const gun=t=>new Date(t+3*36e5).toISOString().slice(0,10);
(async()=>{
  const ADM="adminUid0000000000000000001", NOR="normalUid000000000000000001";
  await db.doc("config/admins").set({uids:[ADM]});
  const A="aliUid00000000000000000000a", B="ayseUid0000000000000000000b", C="canUid00000000000000000000c";
  const now=Date.now(), dun=now-864e5, onceki=now-3*864e5;
  // --- geçmiş veri (sayım başlamadan önce) ---
  await db.doc(`chats/${A}_${B}`).set({members:[A,B],match:true,status:"open"});
  await db.doc(`chats/${A}_${C}`).set({members:[A,C],match:false,status:"wait"});
  await db.doc(`perde/${A}_${B}`).set({members:[A,B],status:"acik",ts:TS.fromMillis(dun)});
  await db.doc(`perde/${A}_${C}`).set({members:[A,C],status:"istek",ts:TS.fromMillis(dun)});
  await db.doc("calls/c1").set({from:A,to:B,type:"audio",status:"end",answer:{type:"answer",sdp:"x"},ts:TS.fromMillis(dun)});
  await db.doc("calls/c2").set({from:A,to:B,type:"video",status:"miss",ts:TS.fromMillis(dun)});
  await db.doc("calls/c3").set({from:B,to:A,type:"video",status:"end",answer:{type:"answer",sdp:"x"},ts:TS.fromMillis(onceki)});
  const msg=(cid,id,d)=>db.doc(`chats/${cid}/messages/${id}`).set(d);
  await msg(`${A}_${B}`,"m1",{uid:A,t:"selam",ts:TS.fromMillis(dun)});
  await msg(`${A}_${B}`,"m2",{uid:B,t:"as",ts:TS.fromMillis(dun)});
  await msg(`${A}_${B}`,"m3",{uid:A,t:"nbr",ts:TS.fromMillis(dun)});
  await msg(`${A}_${B}`,"m4",{uid:A,kind:"call",ts:TS.fromMillis(dun)});      // sayılmaz
  await msg(`${A}_${B}`,"m5",{uid:"kulis",mod:true,t:"x",ts:TS.fromMillis(dun)}); // sayılmaz
  await msg(`${A}_${C}`,"m6",{uid:A,t:"merhaba",ts:TS.fromMillis(onceki)});
  await db.doc("ekip/x/messages/z").set({uid:A,t:"chats dışı",ts:TS.fromMillis(dun)}); // sayılmaz
  await bekle(4000); // tetikleyiciler çalışsın: sayım başlamadığı için bir şey yazmamalılar
  const once=(await db.doc(`istatistik/${gun(now)}`).get()).data()||{};
  kontrol("Sayım başlamadan canlı sayaç yazmıyor",!Object.keys(once).some(k=>k.startsWith("e_")),JSON.stringify(once));
  // --- geçmiş sayımı: yetkisiz ve yetkili çağrı ---
  const tok=async uid=>{const r=await fetch(`http://127.0.0.1:9099/identitytoolkit.googleapis.com/v1/accounts:signInWithCustomToken?key=x`,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({token:await admin.auth().createCustomToken(uid),returnSecureToken:true})});return (await r.json()).idToken};
  const cagir=async uid=>{const r=await fetch(`http://127.0.0.1:5001/${P}/europe-west1/etkGecmis`,{method:"POST",headers:{"Content-Type":"application/json",Authorization:"Bearer "+await tok(uid)},body:JSON.stringify({data:{}})});return r.json()};
  const yetkisiz=await cagir(NOR); kontrol("Normal üye geçmiş sayımını çalıştıramıyor",!!(yetkisiz.error&&/PERMISSION/.test(yetkisiz.error.status)),JSON.stringify(yetkisiz).slice(0,120));
  const r1=await cagir(ADM); kontrol("Yönetici geçmiş sayımını çalıştırdı",!!(r1.result&&r1.result.basla),JSON.stringify(r1).slice(0,200));
  const oku=async t=>(await db.doc(`istatistik/${gun(t)}`).get()).data()||{};
  let D=await oku(dun), O=await oku(onceki), B0=await oku(now);
  kontrol("Dün: 3 mesaj (arama kaydı, moderatör ve sohbet dışı hariç)",D.g_mesaj===3,JSON.stringify(D));
  kontrol("Dün: 2 mesajlaşan kişi",D.g_mk===2);
  kontrol("Dün: 1 sesli başlatılan + 1 bağlanan",D.g_ses===1&&D.g_sesOk===1);
  kontrol("Dün: 1 görüntülü başlatılan, 0 bağlanan (cevapsız)",D.g_vid===1&&D.g_vidOk===0);
  kontrol("Dün: 2 perde isteği, 1 açılan perde",D.g_perdeIstek===2&&D.g_perde===1);
  kontrol("3 gün önce: 1 mesaj, 1 görüntülü bağlanan",O.g_mesaj===1&&O.g_vid===1&&O.g_vidOk===1,JSON.stringify(O));
  kontrol("Bugün: 1 eşleşme, 1 mesaj isteği (sohbetin açıldığı an)",B0.g_esles===1&&B0.g_istek===1,JSON.stringify(B0));
  // --- tekrar çağrı çift saymamalı ---
  await cagir(ADM); D=await oku(dun);
  kontrol("İkinci çağrı aynı sonucu yazıyor (çift sayım yok)",D.g_mesaj===3&&D.g_mk===2);
  // --- sayım başladıktan sonra canlı sayaç ---
  await bekle(1200);
  await db.doc(`chats/${B}_${C}`).set({members:[B,C],match:true,status:"open"});
  await db.doc(`chats/${A}_${B}/messages/n1`).set({uid:A,t:"yeni",ts:TS.now()});
  await db.doc(`chats/${A}_${B}/messages/n2`).set({uid:A,t:"yeni2",ts:TS.now()});
  await db.doc(`chats/${A}_${B}/messages/n3`).set({uid:B,t:"yeni3",ts:TS.now()});
  await db.doc(`chats/${A}_${B}/messages/n4`).set({uid:A,kind:"call",ts:TS.now()});
  await db.doc(`perde/${B}_${C}`).set({members:[B,C],status:"istek",ts:TS.now()});
  await db.doc("calls/y1").set({from:A,to:B,type:"video",status:"ring",ts:TS.now()});
  await db.doc("calls/y2").set({from:A,to:B,type:"audio",status:"ring",ts:TS.now()});
  await bekle(2500);
  await db.doc(`perde/${B}_${C}`).update({status:"acik",ts:TS.now()});
  await db.doc("calls/y1").update({status:"accept",answer:{type:"answer",sdp:"y"}});
  await db.doc("calls/y1").update({status:"end"});
  await db.doc("calls/y2").update({status:"miss"});
  // emülatörde tetikleyiciler sırayla ve yavaş çalışır (bildirim fonksiyonları dışarı bağlanamayıp bekler): sonuç gelene kadar en çok 3 dakika bekle
  let Y={};for(let i=0;i<90;i++){await bekle(2000);Y=await oku(now);if(Y.e_mesaj>=3&&Y.e_mk>=2&&Y.e_perde>=1&&Y.e_vidOk>=1&&Y.e_ses>=1&&Y.e_esles>=1&&Y.e_perdeIstek>=1)break}
  await bekle(4000);Y=await oku(now);
  kontrol("Canlı: 1 eşleşme",Y.e_esles===1,JSON.stringify(Y));
  kontrol("Canlı: 3 mesaj, 2 mesajlaşan kişi",Y.e_mesaj===3&&Y.e_mk===2);
  kontrol("Canlı: 1 perde isteği, 1 açılan perde",Y.e_perdeIstek===1&&Y.e_perde===1);
  kontrol("Canlı: görüntülü 1 başlatılan 1 bağlanan, sesli 1 başlatılan 0 bağlanan",Y.e_vid===1&&Y.e_vidOk===1&&Y.e_ses===1&&!Y.e_sesOk);
  kontrol("Geçmiş alanlar canlı sayımla bozulmadı",Y.g_esles===1&&Y.g_istek===1);
  const tk=(await db.collection(`istatistik/${gun(now)}/tekil`).get()).docs.map(d=>d.id);
  kontrol("Tekil kayıtta hesap kimliği yok (özet)",tk.length===2&&tk.every(x=>/^mk_[0-9a-f]{24}$/.test(x)),tk.join(","));
  // aramadayken gelen arama: "seni aradı" bir kez, bağlanan sayılmaz
  await db.doc("calls/m1").set({from:A,to:B,type:"video",status:"ring",ts:TS.now()});await bekle(500);
  await db.doc("calls/m1").update({status:"decline",answer:{mesgul:true}});
  let mb;for(let i=0;i<60;i++){await bekle(1000);mb=await db.doc(`users/${B}/notifs/arama_m1`).get();if(mb.exists)break}
  await db.doc("calls/m1").update({status:"end"});await bekle(4000);
  const hep=(await db.collection(`users/${B}/notifs`).where("type","==","call").get()).docs;Y=await oku(now);
  kontrol("Meşgulken arama: 'seni aradı' bir kez, arayanla sohbete gider, bağlanan sayılmaz",mb.exists&&mb.data().from===A&&mb.data().text==="seni görüntülü aradı"&&hep.length===1&&Y.e_vidOk===1,hep.length+" "+JSON.stringify(mb.data()||{}));
  console.log(sorun.length?"SORUN: "+sorun.length:"HEPSİ TEMİZ"); process.exit(sorun.length?1:0);
})().catch(e=>{console.error(e);process.exit(2)});
