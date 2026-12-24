// Admin bildirimi: kime gider, hangi tür kapatılabilir, ayarı kim değiştirebilir (emülatörde)
const path=require("path"), admin=require(path.join(__dirname,"../../functions/node_modules/firebase-admin"));
process.env.FIRESTORE_EMULATOR_HOST="127.0.0.1:8080";process.env.FIREBASE_AUTH_EMULATOR_HOST="127.0.0.1:9099";
admin.initializeApp({projectId:"kulis-1647d"});const db=admin.firestore();
const P="kulis-1647d"; const sorun=[]; const k=(ad,ok,not="")=>{console.log((ok?"✅ ":"❌ ")+ad+(not&&!ok?" — "+not:""));if(!ok)sorun.push(ad)};
const bekle=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
  const S="admBildirimSahip0000000001",Y="admBildirimYonet0000000001",M="admBildirimModer0000000001",U="admBildirimUye00000000001";
  for(const u of [S,Y,M,U]){await admin.auth().createUser({uid:u}).catch(()=>{});await db.doc(`users/${u}`).set({n:u.slice(10,15),g:"Erkek"})}
  await db.doc("config/admins").set({uids:[S]});await db.doc("config/mods").set({uids:[Y]});await db.doc("config/moderators").set({uids:[M]});
  const tok=async uid=>{const r=await fetch(`http://127.0.0.1:9099/identitytoolkit.googleapis.com/v1/accounts:signInWithCustomToken?key=x`,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({token:await admin.auth().createCustomToken(uid),returnSecureToken:true})});return (await r.json()).idToken};
  const fn=async(ad,uid,data)=>{const h={"Content-Type":"application/json"};if(uid)h.Authorization="Bearer "+await tok(uid);const r=await fetch(`http://127.0.0.1:5001/${P}/europe-west1/${ad}`,{method:"POST",headers:h,body:JSON.stringify({data:data||{}})});return r.json()};
  const son=async(tur,n=1)=>{for(let i=0;i<40;i++){const s=(await db.collection("_testAdminBildir").where("tur","==",tur).get()).docs.map(d=>d.data());if(s.length>=n)return s;await bekle(250)}return (await db.collection("_testAdminBildir").where("tur","==",tur).get()).docs.map(d=>d.data())};
  const temizle=async()=>{const s=await db.collection("_testAdminBildir").get();await Promise.all(s.docs.map(d=>d.ref.delete()))};

  let r=await fn("adminBildirimAyar",U,{}); k("Sıradan üye ayarları göremez",!!r.error);
  r=await fn("adminBildirimAyar",M,{}); k("Moderatör ayarları görür ama sahip değil",r.result&&r.result.sahip===false&&r.result.ekip.length===3,JSON.stringify(r));
  r=await fn("adminBildirimAyar",M,{kaydet:1,uids:[M]}); k("Moderatör ayarı değiştiremez",!!r.error);
  r=await fn("adminBildirimAyar",S,{}); k("Sahip görür, varsayılan ek alıcı yok",r.result&&r.result.sahip===true&&r.result.uids.length===0&&r.result.turler.sikayet,JSON.stringify(r));

  await db.collection("reports").add({by:U,reason:"Taciz",detay:"Bana üç gündür yazıyor",status:"bekliyor",ts:admin.firestore.FieldValue.serverTimestamp()});
  let l=await son("sikayet"); k("Şikâyet gelince sadece sahibe gider",l.length===1&&JSON.stringify(l[0].alici)===JSON.stringify([S])&&/Taciz/.test(l[0].metin)&&/üç gündür yazıyor/.test(l[0].metin)&&/Bekleyen şikâyet: 1/.test(l[0].metin),JSON.stringify(l));

  r=await fn("adminBildirimAyar",S,{kaydet:1,uids:[M,U,"uydurmaUid00000000"],kapali:{satin:true,uydurma:true}});
  k("Sahip moderatörü ekler, ekipte olmayan eklenemez",r.result&&JSON.stringify(r.result.uids)===JSON.stringify([M])&&r.result.kapali.satin===true&&!r.result.kapali.uydurma,JSON.stringify(r));
  await temizle();
  await db.collection("astro").add({uid:U,konu:"ask",durum:"bekl",son:admin.firestore.FieldValue.serverTimestamp()});
  l=await son("astro"); k("Astroloğa soru: sahip + seçilen moderatöre gider",l.length===1&&JSON.stringify(l[0].alici)===JSON.stringify([M,S].sort())&&/yeni soru/.test(l[0].metin)&&/aşk/.test(l[0].metin),JSON.stringify(l));
  await db.collection("purchases").doc("testtoken1").set({uid:U,productId:"kulis_tam_aylik"});await bekle(2500);
  l=(await db.collection("_testAdminBildir").where("tur","==","satin").get()).docs; k("Kapatılan tür (satın alma) gitmez",l.length===0);
  await db.collection(`ekip/${U}/m`).add({t:"Merhaba, hesabım açılmıyor",ts:Date.now()});
  l=await son("ekip"); k("Üye ekibe yazınca bildirim gider, adıyla",l.length===1&&/hesabım açılmıyor/.test(l[0].metin),JSON.stringify(l));
  await db.collection(`ekip/${U}/m`).add({t:"Ekipten cevap",staff:true,ts:Date.now()});await bekle(2000);
  l=(await db.collection("_testAdminBildir").where("tur","==","ekip").get()).docs; k("Ekibin kendi cevabı bildirim olmaz",l.length===1);
  await db.doc(`bans/${U}`).set({by:M,reason:"Spam",n:"x"});
  l=await son("ban"); k("Moderatör banlayınca sahibe gider, banlayana gitmez",l.length===1&&JSON.stringify(l[0].alici)===JSON.stringify([S])&&/Spam/.test(l[0].metin),JSON.stringify(l));
  // site alarmı: tek kişinin hatası haber olmaz, iki ayrı kişi itiraf atamayınca bir kez gider, kimin olduğu yazmaz
  const hata=u=>db.collection("errors").add({uid:u,msg:"itiraf reddedildi: permission-denied",where:"itiraf",ts:admin.firestore.FieldValue.serverTimestamp()});
  await hata(U);await hata(U);await bekle(2500); l=(await db.collection("_testAdminBildir").where("tur","==","alarm").get()).docs; k("Alarm: tek kişinin hatasında çalmıyor",l.length===0);
  await hata(Y); l=await son("alarm"); await hata(M);await bekle(2000); l=(await db.collection("_testAdminBildir").where("tur","==","alarm").get()).docs.map(d=>d.data());
  k("Alarm: iki kişi itiraf atamayınca bir kez çalıyor, isim yazmıyor",l.length===1&&/2 kişi itiraf gönderemedi/.test(l[0].metin)&&!l[0].metin.includes(U.slice(10,15))&&l[0].alici.includes(S),JSON.stringify(l));
  await db.doc("config/moderators").set({uids:[]});await temizle();
  await db.collection("reports").add({by:U,reason:"Sahte hesap",status:"bekliyor",ts:admin.firestore.FieldValue.serverTimestamp()});
  l=await son("sikayet"); k("Ekipten çıkarılan kişiye artık gitmez",l.length===1&&JSON.stringify(l[0].alici)===JSON.stringify([S]),JSON.stringify(l));
  console.log(sorun.length?"SORUN: "+sorun.length:"HEPSİ TEMİZ"); process.exit(sorun.length?1:0);
})().catch(e=>{console.error(e);process.exit(2)});
