// Sahip / yönetici / moderatör ayrımı (emülatörde): sunucu fonksiyonlarında sahibe özel işlemler.
// Kullanım (CI): firebase emulators:exec --only auth,firestore,database,functions --project kulis-1647d "node tests/sunucu/yetki.cjs"
process.env.FIRESTORE_EMULATOR_HOST="127.0.0.1:8080"; process.env.FIREBASE_AUTH_EMULATOR_HOST="127.0.0.1:9099"; process.env.FIREBASE_DATABASE_EMULATOR_HOST="127.0.0.1:9000";
const path=require("path"), admin=require(path.join(__dirname,"../../functions/node_modules/firebase-admin"));
admin.initializeApp({projectId:"kulis-1647d",databaseURL:"https://kulis-1647d-default-rtdb.europe-west1.firebasedatabase.app"}); const db=admin.firestore();
const P="kulis-1647d"; const sorun=[]; const k=(ad,ok,not="")=>{console.log((ok?"✅ ":"❌ ")+ad+(not&&!ok?" — "+not:""));if(!ok)sorun.push(ad)};
(async()=>{
  const SAHIP="sahipUid0000000000000000001", YON="yonUid000000000000000000001", MOD="modUid000000000000000000001", A="aliUid00000000000000000000a";
  await db.doc("config/admins").set({uids:[SAHIP]}); await db.doc("config/mods").set({uids:[YON]}); await db.doc("config/moderators").set({uids:[MOD]});
  for(const u of [SAHIP,YON,MOD,A]){await admin.auth().createUser({uid:u,email:u.slice(0,8).toLowerCase()+"@ornek.com",emailVerified:true}).catch(()=>{});await db.doc(`users/${u}`).set({n:u.slice(0,6),g:"Erkek"})}
  const tok=async uid=>{const r=await fetch(`http://127.0.0.1:9099/identitytoolkit.googleapis.com/v1/accounts:signInWithCustomToken?key=x`,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({token:await admin.auth().createCustomToken(uid),returnSecureToken:true})});return (await r.json()).idToken};
  const fn=async(ad,uid,data)=>{const r=await fetch(`http://127.0.0.1:5001/${P}/europe-west1/${ad}`,{method:"POST",headers:{"Content-Type":"application/json",Authorization:"Bearer "+await tok(uid)},body:JSON.stringify({data})});return r.json()};
  const red=r=>!!(r&&r.error&&/PERMISSION/.test(r.error.status||""));
  let r=await fn("duyuruGonder",YON,{hedef:"herkes",metin:"herkese deneme",kanal:"bildirim"}); k("Yönetici herkese duyuru gönderebilir",r.result&&!r.error,JSON.stringify(r));
  r=await fn("duyuruGonder",MOD,{hedef:"herkes",metin:"herkese deneme",kanal:"bildirim"}); k("Moderatör herkese duyuru gönderemez",red(r),JSON.stringify(r));
  r=await fn("duyuruGonder",YON,{hedef:"kisi",uid:A,metin:"kişiye deneme",kanal:"bildirim"}); k("Yönetici bir kişiye duyuru gönderebilir",r.result&&!r.error,JSON.stringify(r));
  r=await fn("duyuruGonder",SAHIP,{hedef:"herkes",metin:"herkese deneme",kanal:"bildirim"}); k("Sahip herkese duyuru gönderebilir",r.result&&!r.error,JSON.stringify(r));
  r=await fn("mailDeneme",YON,{}); k("Yönetici mail denemesine yetkili",!red(r),JSON.stringify(r));
  r=await fn("mailDeneme",SAHIP,{}); k("Sahip mail denemesine yetkili (ayar yoksa 'ayarsiz')",!red(r),JSON.stringify(r));
  r=await fn("adminAppCheck",YON,{zorla:true}); k("Yönetici bot korumasını değiştirebilir",!red(r),JSON.stringify(r));
  r=await fn("adminAppCheck",YON,{}); k("Yönetici bot koruması durumunu okuyabilir",!red(r),JSON.stringify(r));
  r=await fn("adminAppCheck",SAHIP,{zorla:false}); k("Sahip bot korumasını değiştirebilir",!red(r),JSON.stringify(r));
  // üyenin nereden girdiği (22 Aralık 2026)
  r=await fn("erisimKaydi",A,{act:"giris",cihaz:"ios_uyg"}); let ch=(await db.doc(`users/${A}/private/cihaz`).get()).data()||{}; k("Girişte cihaz yazılır",ch.son==="ios_uyg"&&ch.l&&ch.l.ios_uyg>0,JSON.stringify([r,ch]));
  r=await fn("erisimKaydi",A,{act:"giris",cihaz:"uydurma<b>"}); ch=(await db.doc(`users/${A}/private/cihaz`).get()).data()||{}; k("Uydurma cihaz adı yazılmaz, tarayıcı bilgisinden bulunur",ch.son==="bilgisayar"&&Object.keys(ch.l).sort().join()==="bilgisayar,ios_uyg",JSON.stringify(ch));
  r=await fn("erisimKaydi",MOD,{act:"mesaj",cihaz:"ios_uyg"}); k("Giriş dışındaki kayıtlarda cihaz yazılmaz",!(await db.doc(`users/${MOD}/private/cihaz`).get()).exists);
  r=await fn("adminBildirimDurum",YON,{}); k("Yönetici üyenin cihazını en son girilenden başlayarak görür",r.result&&r.result.durum[A]&&JSON.stringify((r.result.durum[A].giris||[]).map(x=>x[0]))==='["bilgisayar","ios_uyg"]'&&!r.result.durum[YON].giris,JSON.stringify(r).slice(0,300));
  r=await fn("adminBildirimDurum",MOD,{}); k("Moderatör cihaz listesini alamaz",red(r),JSON.stringify(r).slice(0,200));
  // şikâyet durumları ve sayıları (22 Aralık 2026)
  { const T=n=>admin.firestore.Timestamp?admin.firestore.Timestamp.fromMillis(n):new Date(n), sohbet=(o,f)=>db.doc(`chats/${[MOD,o].sort().join("_")}`).set(Object.assign({members:[MOD,o].sort(),reqBy:MOD,status:"wait",match:false,lastAt:T(Date.now()-864e5)},f));
    await sohbet("k1",{}); await sohbet("k2",{status:"open"}); await sohbet("k3",{status:"open",match:true}); await sohbet("k4",{reqBy:"k4"}); await sohbet("k5",{lastAt:T(Date.now()-40*864e5)});
    const rr=db.doc("reports/sik1"); await rr.set({by:A,key:"u:"+MOD,target:MOD,reason:"Spam",status:"bekliyor",ts:new Date()});
    r=await fn("sikayetOzet",MOD,{id:"sik1"}); k("Şikâyet kartı: son 30 günün istekleri doğru sayılıyor (eşleşme, eski ve gelen istek sayılmıyor)",r.result&&r.result.istek===2&&r.result.kabul===1&&r.result.uyari===0&&Object.keys(r.result).length===3,JSON.stringify(r));
    r=await fn("sikayetOzet",A,{id:"sik1"}); k("Sıradan üye şikâyet sayılarını alamaz",red(r),JSON.stringify(r));
    const say=async()=>(await db.collection(`users/${A}/notifs`).where("type","==","rapor").get()).docs.map(d=>d.data().text), bek=ms=>new Promise(z=>setTimeout(z,ms)), olana=async n=>{for(let i=0;i<30&&(await say()).length<n;i++)await bek(400);return say()};
    await rr.update({status:"inceleniyor"}); await bek(2500); k("İncelemeye alınınca şikâyet edene bildirim gitmez",(await say()).length===0);
    await rr.update({status:"kapandi"}); let l=await olana(1); k("Kapanınca şikâyet edene sonuç gider",l.length===1&&/gerekeni yaptık/.test(l[0]),JSON.stringify(l));
    await bek(1500); await rr.update({status:"inceleniyor"}); await rr.update({status:"kapandi"}); await bek(3000); k("Yeniden açılıp aynı sonuçla kapanınca ikinci bildirim gitmez",(await say()).length===1,JSON.stringify(await say()));
    await rr.update({status:"inceleniyor"}); await bek(500); await rr.update({status:"banlandi"}); l=await olana(2); k("Sonuç değişirse yeni sonuç gider",l.length===2&&l.every(x=>/gerekeni yaptık/.test(x)&&/Kulis Destek Ekibi$/.test(x)&&!/uzaklaştır|banlan/.test(x)),JSON.stringify(l)); }
  r=await fn("banla",MOD,{uid:A,reason:"Spam / reklam",sure:"1g"}); k("Açıklamasız ban reddedilir",!!r.error&&/aciklama/.test(r.error.message),JSON.stringify(r));
  r=await fn("banla",MOD,{uid:A,reason:"Spam / reklam",aciklama:"kısa",sure:"1g"}); k("10 karakterden kısa açıklama reddedilir",!!r.error,JSON.stringify(r));
  r=await fn("banla",MOD,{uid:A,reason:"Spam / reklam",aciklama:"Sürekli reklam linki atıyor"}); k("Süresiz (seçilmemiş) ban reddedilir",!!r.error&&/sure/.test(r.error.message),JSON.stringify(r));
  r=await fn("banla",MOD,{uid:A,reason:"Spam / reklam",aciklama:"Sürekli reklam linki atıyor",sure:"2g"}); k("Listede olmayan süre reddedilir",!!r.error,JSON.stringify(r));
  r=await fn("banla",MOD,{uid:A,reason:"Spam / reklam",aciklama:"Sürekli reklam linki atıyor",sure:"3g"}); k("Moderatör sebepli 3 günlük ban atabilir",r.result&&r.result.ok,JSON.stringify(r));
  let b=await db.doc(`bans/${A}`).get(); const ub=b.data().until&&b.data().until.toMillis();
  k("Ban sebebi, açıklama, banlayan ve 3 gün sonrası kayda geçti",b.exists&&b.data().reason==="Spam / reklam"&&b.data().aciklama==="Sürekli reklam linki atıyor"&&b.data().by===MOD&&Math.abs(ub-(Date.now()+3*864e5))<120e3,JSON.stringify(b.data()));
  k("Süreli banda hesap kapatılmaz (süre bitince girebilsin)",(await admin.auth().getUser(A)).disabled===false);
  r=await fn("banla",YON,{uid:A,reason:"Taciz / tehdit",aciklama:"Tehdit mesajları, kalıcı",sure:"sinirsiz"}); k("Sınırsız ban atılır",r.result&&r.result.ok&&r.result.until===null,JSON.stringify(r));
  b=await db.doc(`bans/${A}`).get(); k("Sınırsız banda bitiş yok ve hesap kapatılır",b.data().until===null&&(await admin.auth().getUser(A)).disabled===true,JSON.stringify(b.data()));
  for(const s of ["1s","12s","1g","1h","1a","1y"]){r=await fn("banla",YON,{uid:A,reason:"Diğer",aciklama:"Süre denemesi için açıklama",sure:s});if(!(r.result&&r.result.ok))k("Süre "+s+" kabul edilir",false,JSON.stringify(r))}
  k("Bütün süreler kabul edildi ve son ban 1 yıl",Math.abs((await db.doc(`bans/${A}`).get()).data().until.toMillis()-(Date.now()+365*864e5))<120e3);
  r=await fn("banKaldir",YON,{uid:A}); k("Ban kaldırılır",r.result&&r.result.ok&&!(await db.doc(`bans/${A}`).get()).exists&&(await admin.auth().getUser(A)).disabled===false,JSON.stringify(r));
  r=await fn("banla",YON,{uid:MOD,reason:"x",aciklama:"Ekip üyesi deneme açıklaması",sure:"1g"}); k("Ekip üyesi banlanamaz",!!(r.error),JSON.stringify(r));
  console.log(sorun.length?"SORUN: "+sorun.length:"HEPSİ TEMİZ"); process.exit(sorun.length?1:0);
})().catch(e=>{console.error(e);process.exit(2)});
