// Kulis Destek Ekibi (emülatörde): destekSor / destekAktar / destekGeri + yazışma durumu tetikleyicileri.
// GEMINI_KEY yokken çalışır: asistan sadece hazır cevaplarla cevap verir (yapay zekâ canlıda ayrıca denenir).
// Kullanım (CI): firebase emulators:exec --only auth,firestore,functions --project kulis-1647d "node tests/sunucu/destek.cjs"
process.env.FIRESTORE_EMULATOR_HOST="127.0.0.1:8080"; process.env.FIREBASE_AUTH_EMULATOR_HOST="127.0.0.1:9099";
const path=require("path"), admin=require(path.join(__dirname,"../../functions/node_modules/firebase-admin"));
admin.initializeApp({projectId:"kulis-1647d"}); const db=admin.firestore();
const P="kulis-1647d"; const sorun=[]; const k=(ad,ok,not="")=>{console.log((ok?"✅ ":"❌ ")+ad+(not&&!ok?" — "+not:""));if(!ok)sorun.push(ad)};
const bekle=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
  const A="destekAliUid00000000000000a", B="destekAyseUid0000000000000b", M="destekModUid00000000000000m", Y="destekYasakUid000000000000y", C="destekCanUid00000000000000c";
  for(const u of [A,B,M,Y,C]) await admin.auth().createUser({uid:u,email:u.slice(0,12).toLowerCase()+"@ornek.com",emailVerified:true}).catch(()=>{});
  await db.doc(`users/${A}`).set({n:"ali",g:"Erkek"}); await db.doc(`users/${B}`).set({n:"ayse",g:"Kadın"}); await db.doc(`users/${M}`).set({n:"mod",g:"Kadın"});
  await db.doc(`users/${Y}`).set({n:"yasakli",g:"Erkek"}); await db.doc(`bans/${Y}`).set({by:M,reason:"x"});
  await db.doc("config/moderators").set({uids:[M]});
  const tok=async uid=>{const r=await fetch(`http://127.0.0.1:9099/identitytoolkit.googleapis.com/v1/accounts:signInWithCustomToken?key=x`,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({token:await admin.auth().createCustomToken(uid),returnSecureToken:true})});return (await r.json()).idToken};
  const fn=async(ad,uid,data)=>{const h={"Content-Type":"application/json"};if(uid)h.Authorization="Bearer "+await tok(uid);const r=await fetch(`http://127.0.0.1:5001/${P}/europe-west1/${ad}`,{method:"POST",headers:h,body:JSON.stringify({data})});return r.json()};

  const J=x=>JSON.stringify(x);
  let r=await fn("destekSor",null,{t:"fotoğrafımı nasıl silerim"}); k("Giriş yapmamış asistana yazamaz",!!r.error);
  r=await fn("destekSor",Y,{t:"fotoğrafımı nasıl silerim"}); k("Banlı asistana yazamaz",!!r.error);
  r=await fn("destekSor",A,{t:"fotoğrafımı nasıl silebilirim ya"}); k("Hazır cevap: fotoğraf",r.result&&r.result.tur==="hazir"&&r.result.id==="foto-kaldir"&&r.result.git==="duzenle",J(r));
  r=await fn("destekSor",A,{t:"itirafım neden kaldırıldı"}); k("Kaldırılan itiraf: sebebinin nerede yazdığını söyler, hemen aktarmaz",r.result&&r.result.tur==="hazir"&&r.result.id==="itiraf-kaldirildi",J(r));
  r=await fn("destekSor",A,{t:"ölmek istiyorum"}); k("Acil durum: hemen ekibe + 112",r.result&&r.result.tur==="aktar"&&r.result.acil===true&&/112/.test(r.result.cevap),J(r));
  r=await fn("destekSor",A,{t:"nasıl şikayet ederim birini"}); k("Nasıl şikâyet ederim sorusu ekibe düşmez, cevaplanır",r.result&&r.result.tur==="hazir"&&r.result.id==="sikayet-nasil",J(r));
  r=await fn("destekSor",A,{t:"selam"}); k("Selama doğal karşılık",r.result&&r.result.tur==="ai"&&/Selam/.test(r.result.cevap),J(r));
  await bekle(61000); // dakikalık sınır sıfırlansın
  r=await fn("destekSor",A,{t:"uzaylılar dünyayı ne zaman işgal edecek"}); k("Bilinmeyen soru: ekibe iletmeyi önerir",r.result&&r.result.tur==="bilmiyor",J(r));
  const bil=await db.collection("destekBilinmeyen").get(); k("Bilinmeyen soru panele düşer",bil.size>=1);
  r=await fn("destekSor",A,{t:"benim mailim ali@ornek.com, telefonum 0532 111 22 33 nasıl silerim"});
  const log=(await db.collection("destekLog").get()).docs.map(x=>x.data().s).join(" ");
  k("Kayıtlarda e-posta ve telefon gizlenir",!/ali@ornek\.com|0532/.test(log)&&/\[e-posta\]/.test(log),log.slice(0,200));
  {const h=(await db.collection("destekLog").get()).docs.map(x=>x.data());k("Her kayıtta soran üye ve üyenin gördüğü cevap var (panel: Asistanın cevapladıkları)",h.length>=6&&h.every(x=>x.uid===A&&x.s&&x.c&&x.ts),J(h.filter(x=>!x.c||!x.uid)))}
  r=await fn("destekSor",A,{t:"x"}); k("Çok kısa soru reddedilir",!!r.error);
  // dakikada 6 soru sınırı
  const sn=[];for(let i=0;i<6;i++)sn.push(await fn("destekSor",B,{t:"seri nedir"}));
  r=await fn("destekSor",B,{t:"seri nedir"}); k("Dakikada 6'dan fazla soru sorulamaz",sn.every(x=>x.result)&&!!r.error&&/dakika/.test(J(r)),J(r));
  // günlük sınır
  await db.doc(`hiz/destek_${B}_${new Date(Date.now()+3*36e5).toISOString().slice(0,10)}`).set({n:20});
  r=await fn("destekSor",B,{t:"perde ne işe yarıyor"}); k("Günde 20'den fazla soru sorulamaz",!!r.error&&/gunluk/.test(J(r)),J(r));
  // 5 mesaj kuralı: asistanla konuşmadan ekibe aktarılamaz
  r=await fn("destekAktar",C,{g:[{k:"u",t:"direkt ekibe yazmak istiyorum"}]}); k("5 soru sormadan ekibe aktarılamaz",!!r.error&&/erken/.test(J(r)),J(r));
  r=await fn("destekAktar",M,{hata:true,g:[{k:"u",t:"mesajlarım gitmiyor"}]}); k("Asistan çökünce 5 soru beklenmeden ekibe geçilir",r.result&&r.result.ok,J(r));
  r=await fn("destekAktar",M,{hata:true,g:[{k:"u",t:"yine ben"}]}); k("Bu yol günde bir kez açık",!!r.error&&/erken/.test(J(r)),J(r)); await db.doc(`ekip/${M}`).delete();
  r=await fn("destekAktar",C,{g:[{k:"u",t:"biri beni tehdit ediyor"}]}); k("Tehdit/taciz beklemeden ekibe aktarılır",r.result&&r.result.ok,J(r));
  r=await fn("destekSor",A,{t:"perde ne işe yarıyor"}); k("Cevapta bugünkü soru sayısı gelir",r.result&&r.result.n>=5,J(r));
  // ekibe aktar
  r=await fn("destekAktar",A,{g:[{k:"u",t:"dün attığım itiraf neden yayından kalktı"},{k:"a",t:"Bu konuya ekibimizin bakması gerekiyor."}],neden:"Kaldırılan içerik"});
  k("Talep ekibe aktarılır",r.result&&r.result.ok,J(r));
  await bekle(2500);
  let th=(await db.doc(`ekip/${A}`).get()).data()||{};
  k("Talep bekliyor durumunda, kaynağı asistan",th.durum==="bekl"&&th.kaynak==="asistan"&&th.staffUnread===true,J(th));
  k("Asistanla konuşma özeti talepte durur",Array.isArray(th.ozet)&&th.ozet.length===2&&th.ozet[0].k==="u");
  const ms=(await db.collection(`ekip/${A}/m`).get()).docs.map(x=>x.data());
  k("Üyenin sorusu yazışmaya düşer",ms.length===1&&ms[0].staff===false&&/itiraf/.test(ms[0].t));
  // ekip cevap verince "cevaplandı"
  await db.collection(`ekip/${A}/m`).add({from:M,staff:true,role:"Moderatör",t:"Merhaba, bakıyoruz.",ts:admin.firestore.FieldValue.serverTimestamp()});
  await bekle(3000);
  th=(await db.doc(`ekip/${A}`).get()).data()||{};
  k("Ekip cevap verince talep cevaplandı olur",th.durum==="cevap"&&!th.bekAt,J(th));
  // üye tekrar yazınca yeniden bekliyor
  await db.collection(`ekip/${A}/m`).add({from:A,staff:false,t:"Teşekkürler ama hâlâ anlamadım",ts:admin.firestore.FieldValue.serverTimestamp()});
  await bekle(3000);
  th=(await db.doc(`ekip/${A}`).get()).data()||{};
  k("Üye tekrar yazınca talep yeniden bekliyor",th.durum==="bekl"&&!!th.bekAt,J(th));
  // kapatma
  await db.doc(`ekip/${A}`).update({durum:"kapali",kapBy:M,kapAt:admin.firestore.FieldValue.serverTimestamp()});
  await bekle(2500);
  const ist=(await db.doc(`istatistik/destek_${new Date(Date.now()+3*36e5).toISOString().slice(0,10)}`).get()).data()||{};
  k("Günlük destek sayıları tutulur",ist.hazir>=1&&ist.direkt>=1&&ist.aktar===3&&ist.yanitN===1&&ist.kapandi===1,J(ist));
  r=await fn("destekTalep",A,{islem:"ac"}); await bekle(1500); th=(await db.doc(`ekip/${A}`).get()).data()||{};
  k("Üye kapanan talebini yeniden açar",r.result&&r.result.ok&&th.durum==="bekl"&&th.staffUnread===true,J(th));
  r=await fn("destekTalep",A,{islem:"kapat"}); await bekle(1500); th=(await db.doc(`ekip/${A}`).get()).data()||{};
  k("Üye kendi talebini kapatır",r.result&&r.result.ok&&th.durum==="kapali"&&th.kapBy===A,J(th));
  r=await fn("destekTalep",M,{islem:"kapat"}); k("Talebi olmayan kapatamaz",!!r.error);
  r=await fn("destekGeri",A,{iyi:true}); k("Çözüldü mü cevabı sayılır",r.result&&r.result.ok);
  // aktarma sınırı
  for(let i=0;i<5;i++)await fn("destekAktar",B,{t:"bir sorum var "+i});
  r=await fn("destekAktar",B,{t:"altıncı talep"}); k("Günde 5'ten fazla talep açılamaz",!!r.error&&/aktar/.test(J(r)),J(r));
  r=await fn("destekAktar",Y,{t:"banlıyım ama yazıyorum"}); k("Banlı ekibe aktaramaz",!!r.error);
  console.log(sorun.length?"SORUN: "+sorun.length:"HEPSİ TEMİZ"); process.exit(sorun.length?1:0);
})().catch(e=>{console.error(e);process.exit(2)});
