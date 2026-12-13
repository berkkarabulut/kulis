// Kulis Astroloğu (emülatörde): astroSor / astroEk / astroCevap + astro/{id} kuralları.
// Kullanım (CI): firebase emulators:exec --only auth,firestore,functions --project kulis-1647d "node tests/sunucu/astro.cjs"
process.env.FIRESTORE_EMULATOR_HOST="127.0.0.1:8080"; process.env.FIREBASE_AUTH_EMULATOR_HOST="127.0.0.1:9099";
const path=require("path"), admin=require(path.join(__dirname,"../../functions/node_modules/firebase-admin"));
admin.initializeApp({projectId:"kulis-1647d"}); const db=admin.firestore();
const P="kulis-1647d"; const sorun=[]; const k=(ad,ok,not="")=>{console.log((ok?"✅ ":"❌ ")+ad+(not&&!ok?" — "+not:""));if(!ok)sorun.push(ad)};
(async()=>{
  const A="astroAliUid000000000000000a", B="astroAyseUid00000000000000b", M="astroModUid000000000000000m", N="astroYeniUid00000000000000n", Y="astroYasakUid0000000000000y";
  for(const u of [A,B,M,N,Y]) await admin.auth().createUser({uid:u,email:u.slice(0,12).toLowerCase()+"@ornek.com",emailVerified:true}).catch(()=>{});
  await db.doc(`users/${A}`).set({n:"ali",c:"#8EC5FF",s:"akrep",g:"Erkek"}); await db.doc(`users/${A}/private/info`).set({ad:"Ali",soyad:"Yılmaz",email:"x@y.com",b:{d:3,m:11,y:1999}});
  await db.doc(`users/${B}`).set({n:"ayse",c:"#F7B9AA",s:"koc",g:"Kadın"}); await db.doc(`users/${M}`).set({n:"moderator",s:"yay",g:"Kadın"});
  await db.doc(`users/${Y}`).set({n:"yasakli",s:"koc",g:"Erkek"}); await db.doc(`bans/${Y}`).set({by:M,reason:"x"});
  await db.doc("config/moderators").set({uids:[M]}); await db.doc("config/moderation").set({re:"\\bküfürlü\\b"});
  const tok=async uid=>{const r=await fetch(`http://127.0.0.1:9099/identitytoolkit.googleapis.com/v1/accounts:signInWithCustomToken?key=x`,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({token:await admin.auth().createCustomToken(uid),returnSecureToken:true})});return (await r.json()).idToken};
  const fn=async(ad,uid,data)=>{const h={"Content-Type":"application/json"};if(uid)h.Authorization="Bearer "+await tok(uid);const r=await fetch(`http://127.0.0.1:5001/${P}/europe-west1/${ad}`,{method:"POST",headers:h,body:JSON.stringify({data})});return r.json()};
  // Firestore REST ile kullanıcı gözünden okuma/yazma (kurallar devrede)
  const FS=`http://127.0.0.1:8080/v1/projects/${P}/databases/(default)/documents`;
  const oku=async(uid,yol)=>{const r=await fetch(`${FS}/${yol}`,{headers:{Authorization:"Bearer "+await tok(uid)}});return r.status};
  const yamala=async(uid,yol,alanlar)=>{const f={};for(const [k2,v] of Object.entries(alanlar))f[k2]=typeof v==="boolean"?{booleanValue:v}:{stringValue:String(v)};const q=Object.keys(alanlar).map(x=>"updateMask.fieldPaths="+x).join("&");const r=await fetch(`${FS}/${yol}?${q}`,{method:"PATCH",headers:{Authorization:"Bearer "+await tok(uid),"Content-Type":"application/json"},body:JSON.stringify({fields:f})});return r.status};
  const sil=async(uid,yol)=>{const r=await fetch(`${FS}/${yol}`,{method:"DELETE",headers:{Authorization:"Bearer "+await tok(uid)}});return r.status};
  const sorgu=async(uid,alan,deger)=>{const r=await fetch(`${FS}:runQuery`,{method:"POST",headers:{Authorization:"Bearer "+await tok(uid),"Content-Type":"application/json"},body:JSON.stringify({structuredQuery:{from:[{collectionId:"astro"}],where:alan?{fieldFilter:{field:{fieldPath:alan},op:"EQUAL",value:{stringValue:deger}}}:undefined,limit:50}})});return r.status};

  let r=await fn("astroSor",null,{konu:"ask",metin:"giriş yapmadan soru soruyorum burada"}); k("Giriş yapmamış soru soramaz",!!r.error);
  r=await fn("astroSor",Y,{konu:"ask",metin:"banlı biri olarak soru soruyorum burada"}); k("Banlı soru soramaz",!!r.error&&/ban/.test(JSON.stringify(r)));
  r=await fn("astroSor",A,{konu:"uydurma",metin:"yanlış konuyla bir soru soruyorum"}); k("Listede olmayan konu reddedilir",!!r.error);
  r=await fn("astroSor",A,{konu:"ask",metin:"kısa"}); k("Çok kısa soru reddedilir",!!r.error&&/uzunluk/.test(JSON.stringify(r)));
  r=await fn("astroSor",A,{konu:"ask",metin:"x".repeat(1501)}); k("Çok uzun soru reddedilir",!!r.error);
  r=await fn("astroSor",A,{konu:"ask",metin:"bu çok küfürlü bir soru metni olsun"}); k("Yasaklı kelimeli soru reddedilir",!!r.error&&/kelime/.test(JSON.stringify(r)));
  r=await fn("astroSor",N,{konu:"ask",metin:"profilim yok ama soru soruyorum"}); k("Profili olmayan soru soramaz",!!r.error);
  r=await fn("astroSor",A,{konu:"ask",metin:"Sevgilimle çok tartışıyoruz.\nAyrılmalı mıyım?"});
  const id1=r.result&&r.result.id; k("Soru gönderildi",!!id1,JSON.stringify(r));
  const d1=(await db.doc(`astro/${id1}`).get()).data()||{};
  k("Soruda takma ad, burç, cinsiyet, doğum ve yaş var; gerçek ad yok",d1.uid===A&&d1.n==="ali"&&d1.s==="akrep"&&d1.g==="Erkek"&&d1.dogum==="3.11.1999"&&typeof d1.yas==="number"&&d1.yas>=26&&!JSON.stringify(d1).includes("Yılmaz")&&d1.durum==="bekl"&&d1.konu==="ask"&&d1.metin.includes("\n"),JSON.stringify(d1));
  k("Soran kendi sorusunu okuyabilir",await oku(A,`astro/${id1}`)===200);
  k("Başka üye okuyamaz",await oku(B,`astro/${id1}`)===403);
  k("Moderatör okuyabilir",await oku(M,`astro/${id1}`)===200);
  k("Üye kendi sorularını listeleyebilir",await sorgu(A,"uid",A)===200);
  k("Üye başkasının sorularını listeleyemez",await sorgu(B,"uid",A)===403);
  k("Üye bütün soruları listeleyemez",await sorgu(B)===403);
  k("Moderatör bütün soruları listeleyebilir",await sorgu(M)===200);
  k("Üye cevabı kendisi yazamaz",await yamala(A,`astro/${id1}`,{durum:"cevap"})===403);
  k("Üye sorusunun metnini değiştiremez",await yamala(A,`astro/${id1}`,{metin:"değişti"})===403);
  k("Başkası 'okudum' diyemez",await yamala(B,`astro/${id1}`,{okundu:true})===403);
  r=await fn("astroEk",A,{id:id1,metin:"cevap gelmeden ek soru"}); k("Cevap gelmeden ek soru sorulamaz",!!r.error);
  r=await fn("astroCevap",A,{id:id1,metin:"kendi soruma kendim cevap"}); k("Üye cevap yazamaz",!!r.error&&/yetki/.test(JSON.stringify(r)));
  r=await fn("astroCevap",B,{id:id1,metin:"başkasının sorusuna cevap"}); k("Başka üye cevap yazamaz",!!r.error);
  r=await fn("astroCevap",M,{id:id1,metin:"Akrep burcu olarak bu hafta acele etme."}); k("Moderatör cevap yazdı",r.result&&r.result.ok,JSON.stringify(r));
  let d=(await db.doc(`astro/${id1}`).get()).data();
  k("Cevap kaydedildi, durum 'cevaplandı', okunmadı",d.durum==="cevap"&&d.cevap&&d.cevap.t.includes("Akrep")&&d.cevap.by===M&&d.okundu===false);
  let nf=(await db.collection(`users/${A}/notifs`).where("type","==","astro").get()).docs.map(x=>x.data());
  k("Sorana bildirim gitti, ilgili soruya götürüyor",nf.length===1&&nf[0].go&&nf[0].go.astro===id1&&nf[0].from===null&&/Astroloğu/.test(nf[0].text),JSON.stringify(nf));
  r=await fn("astroCevap",M,{id:id1,metin:"ikinci kez cevap"}); k("Cevaplanmış soruya tekrar cevap yazılamaz",!!r.error&&/cevaplanmis/.test(JSON.stringify(r)));
  k("Soran 'okudum' diyebilir",await yamala(A,`astro/${id1}`,{okundu:true})===200);
  k("Soran 'okudum' işaretini geri alamaz",await yamala(A,`astro/${id1}`,{okundu:false})===403);
  r=await fn("astroEk",B,{id:id1,metin:"başkasının sorusuna ek soru"}); k("Başkası ek soru soramaz",!!r.error);
  r=await fn("astroEk",A,{id:id1,metin:"Peki ne zaman?"}); k("Ek soru gönderildi",r.result&&r.result.ok,JSON.stringify(r));
  d=(await db.doc(`astro/${id1}`).get()).data(); k("Ek soru kaydedildi, tekrar cevap bekliyor",d.durum==="bekl"&&d.ek&&d.ek.t==="Peki ne zaman?");
  r=await fn("astroEk",A,{id:id1,metin:"ikinci ek soru"}); k("İkinci ek soru sorulamaz",!!r.error);
  r=await fn("astroCevap",M,{id:id1,metin:"Ay sonuna doğru netleşir."}); d=(await db.doc(`astro/${id1}`).get()).data();
  k("Ek cevap yazıldı, konu kapandı",r.result&&r.result.ok&&d.durum==="kapali"&&d.ekCevap&&d.ekCevap.t.includes("Ay sonuna"));
  nf=(await db.collection(`users/${A}/notifs`).where("type","==","astro").get()).docs; k("Ek cevapta da bildirim gitti",nf.length===2);
  r=await fn("astroEk",A,{id:id1,metin:"kapanan konuya ek soru"}); k("Kapanan konuya ek soru sorulamaz",!!r.error);
  // sınırlar
  const r2=await fn("astroSor",A,{konu:"is",metin:"İş yerinde terfi alacak mıyım acaba?"}), r3=await fn("astroSor",A,{konu:"genel",metin:"Bu yıl taşınmalı mıyım, ne dersiniz?"});
  k("İkinci ve üçüncü soru gönderildi",!!(r2.result&&r3.result));
  r=await fn("astroSor",A,{konu:"aile",metin:"Cevap bekleyen iki sorum varken bir tane daha"}); k("Cevap bekleyen 2 soru varken yenisi sorulamaz",!!r.error&&/acik/.test(JSON.stringify(r)));
  await fn("astroCevap",M,{id:r2.result.id,metin:"Terfi kapıda görünüyor."});
  r=await fn("astroSor",A,{konu:"aile",metin:"24 saatte dördüncü soruyu soruyorum"}); k("24 saatte 3'ten fazla soru sorulamaz",!!r.error&&/gunluk/.test(JSON.stringify(r)),JSON.stringify(r));
  // silme
  k("Başkası soruyu silemez",await sil(B,`astro/${id1}`)===403);
  k("Soran kendi sorusunu silebilir",await sil(A,`astro/${id1}`)===200&&!(await db.doc(`astro/${id1}`).get()).exists);
  k("Moderatör soruyu silebilir",await sil(M,`astro/${r3.result.id}`)===200);
  r=await fn("astroCevap",M,{id:"yokBoyleBirSoru000001",metin:"olmayan soruya cevap"}); k("Olmayan soruya cevap yazılamaz",!!r.error);
  console.log(sorun.length?"SORUN: "+sorun.length:"HEPSİ TEMİZ"); process.exit(sorun.length?1:0);
})().catch(e=>{console.error(e);process.exit(2)});
