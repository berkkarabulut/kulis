// Emülatör testi: adminGorevDurum + gorevDurum (refactor sonrası) davranışı
process.env.FIRESTORE_EMULATOR_HOST="127.0.0.1:8080"; process.env.FIREBASE_AUTH_EMULATOR_HOST="127.0.0.1:9099";
const path=require("path");
const admin=require(path.join(__dirname,"../../functions/node_modules/firebase-admin"));
admin.initializeApp({projectId:"kulis-1647d"});const db=admin.firestore();const TS=admin.firestore.Timestamp;
const sorun=[];const kontrol=(ad,ok,not="")=>{console.log((ok?"✅ ":"❌ ")+ad+(not?" — "+not:""));if(!ok)sorun.push(ad)};
const trGun=ms=>new Date(ms+3*36e5).toISOString().slice(0,10);
const FN="http://127.0.0.1:5001/kulis-1647d/europe-west1/";
async function token(uid){
  await admin.auth().createUser({uid,email:uid.slice(0,10).toLowerCase()+"@x.com",emailVerified:true}).catch(()=>{});
  const ct=await admin.auth().createCustomToken(uid);
  const r=await fetch("http://127.0.0.1:9099/identitytoolkit.googleapis.com/v1/accounts:signInWithCustomToken?key=x",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({token:ct,returnSecureToken:true})});
  return (await r.json()).idToken}
async function cagir(ad,uid,data={}){const h={"content-type":"application/json"};if(uid)h.authorization="Bearer "+await token(uid);
  const r=await fetch(FN+ad,{method:"POST",headers:h,body:JSON.stringify({data})});return {st:r.status,j:await r.json()}}
(async()=>{
  const ADM="adminUid0000000000000000001",TAM="tamamUid000000000000000001",YAK="yakinUid000000000000000001",BOS="bosUid00000000000000000001";
  await db.doc("config/admins").set({uids:[ADM]});
  const now=Date.now(),gunler=n=>Array.from({length:n},(_,i)=>trGun(now-(n-i)*864e5));
  // TAM: her şey tamam
  await db.doc(`users/${TAM}`).set({n:"tamamci",av:"a1",banner:"b1",bio:"merhaba ben",g:"Kadın"});
  await db.doc(`users/${TAM}/push/t1`).set({ua:"iPhone"});
  for(const i of [1,3,6])/* üst üste değil: 3 farklı gün yeter */await db.collection("posts").add({uid:TAM,t:"bu bir deneme itirafıdır uzun yeterince",ts:TS.fromMillis(now-i*864e5)});
  await db.doc(`users/${TAM}/private/gorev`).set({gunler:gunler(15),anaEkran:true,paylas:true});
  // YAK: 4/6 — itiraf serisi 1, gün 7
  await db.doc(`users/${YAK}`).set({n:"yakinci",av:"a1",banner:"b1",bio:"selam millet"});
  await db.doc(`users/${YAK}/push/t1`).set({ua:"Android"});
  await db.collection("posts").add({uid:YAK,t:"bu bir deneme itirafıdır uzun yeterince",ts:TS.fromMillis(now-864e5)});
  await db.collection("posts").add({uid:YAK,t:"aynı gün yazılan ikinci itiraf, gün sayılmaz",ts:TS.fromMillis(now-864e5)});
  await db.doc(`users/${YAK}/private/gorev`).set({gunler:gunler(7),anaEkran:true,paylas:true});
  // BOS: hiçbir şey
  await db.doc(`users/${BOS}`).set({n:"bosta"});
  await db.doc(`users/${ADM}`).set({n:"yonetici"});

  // yetkisiz
  let r=await cagir("adminGorevDurum",null);kontrol("Girişsiz çağrı reddedilir",r.st!==200,JSON.stringify(r.j).slice(0,80));
  r=await cagir("adminGorevDurum",BOS);kontrol("Yönetici olmayan reddedilir",r.st!==200&&/yetki|PERMISSION/i.test(JSON.stringify(r.j)),JSON.stringify(r.j).slice(0,80));
  // yönetici
  r=await cagir("adminGorevDurum",ADM);kontrol("Yönetici listeyi alır",r.st===200&&Array.isArray(r.j.result.liste),"durum "+r.st);
  const L=Object.fromEntries((r.j.result.liste||[]).map(x=>[x.uid,x]));
  kontrol("4 üye listede",Object.keys(L).length===4,String(Object.keys(L).length));
  kontrol("tamamci: Hak etti",L[TAM]&&L[TAM].tamam===true&&Object.values(L[TAM].gorevler).every(Boolean));
  kontrol("tamamci: 15 gün, üst üste olmayan 3 itiraf günü",L[TAM]&&L[TAM].gunSay===15&&L[TAM].itirafGun===3&&L[TAM].itirafSeri===1);
  const ys=L[YAK]?Object.values(L[YAK].gorevler).filter(Boolean).length:-1;
  kontrol("yakinci: 4/6, hak etmedi",ys===4&&L[YAK].tamam===false,"görev "+ys);
  kontrol("yakinci: eksikler itiraf ve gün",L[YAK]&&!L[YAK].gorevler.itiraf&&!L[YAK].gorevler.gun&&L[YAK].gunSay===7&&L[YAK].itirafGun===1);
  kontrol("bosta: 0/6, profil eksikleri listede",L[BOS]&&Object.values(L[BOS].gorevler).filter(Boolean).length===0&&L[BOS].profilEksik.length===3);
  kontrol("Takma adlar geliyor",L[TAM]&&L[TAM].n==="tamamci");
  kontrol("Gizli bilgi sızmıyor (e-posta yok)",!JSON.stringify(r.j).includes("@x.com"));
  // salt okuma: yönetici çağrısı kimsenin kaydına yazmamalı
  const gT=(await db.doc(`users/${TAM}/private/gorev`).get()).data(),gB=await db.doc(`users/${BOS}/private/gorev`).get();
  kontrol("Yönetici çağrısı yazmaz (tamam işareti eklemedi)",!gT.tamam&&!gT.tamamTs);
  kontrol("Yönetici çağrısı yazmaz (boş üyeye kayıt açmadı)",!gB.exists);
  // üyenin kendi gorevDurum'u (refactor sonrası) aynı çalışıyor mu
  r=await cagir("gorevDurum",TAM,{});const s=r.j.result||{};
  kontrol("Üye kendi görevini görür (6/6 tamam)",r.st===200&&s.tamam===true&&Object.values(s.gorevler||{}).every(Boolean),"durum "+r.st);
  const gT2=(await db.doc(`users/${TAM}/private/gorev`).get()).data();
  kontrol("Üye çağrısı tamam işaretini yazar",gT2.tamam===true&&!!gT2.tamamTs);
  kontrol("Bugün sayıldı (16. gün)",gT2.gunler.length===16&&s.gunSay===16);
  r=await cagir("gorevDurum",BOS,{bildir:"anaEkran"});
  kontrol("Boş üye: ana ekran bildirimi işlenir",r.st===200&&r.j.result.gorevler.anaEkran===true&&r.j.result.tamam===false);
  r=await cagir("gorevDurum",YAK,{});kontrol("Yakın üye: 4/6 ve 8 gün",r.st===200&&Object.values(r.j.result.gorevler).filter(Boolean).length===4&&r.j.result.gunSay===8);
  // tekrar yönetici: tamam tarihi artık dolu
  r=await cagir("adminGorevDurum",ADM);const T2=(r.j.result.liste||[]).find(x=>x.uid===TAM);
  kontrol("Hak etme tarihi listede",T2&&typeof T2.tamamTs==="number"&&Math.abs(T2.tamamTs-Date.now())<120e3);
  console.log(sorun.length?`\n${sorun.length} SORUN`:"\nHEPSİ TEMİZ");process.exit(sorun.length?1:0);
})().catch(e=>{console.error(e);process.exit(1)});
