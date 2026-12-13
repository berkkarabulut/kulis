// Sahne yolculuğu (emülatörde): alkış hesabı, günlük sınırlar, basamak profilde.
process.env.FIRESTORE_EMULATOR_HOST="127.0.0.1:8080"; process.env.FIREBASE_AUTH_EMULATOR_HOST="127.0.0.1:9099"; process.env.FIREBASE_DATABASE_EMULATOR_HOST="127.0.0.1:9000";
const path=require("path"), admin=require(path.join(__dirname,"../../functions/node_modules/firebase-admin"));
admin.initializeApp({projectId:"kulis-1647d",databaseURL:"https://kulis-1647d-default-rtdb.europe-west1.firebasedatabase.app"}); const db=admin.firestore();
const P="kulis-1647d"; const sorun=[]; const k=(ad,ok,not="")=>{console.log((ok?"✅ ":"❌ ")+ad+(not&&!ok?" — "+not:""));if(!ok)sorun.push(ad)};
(async()=>{
  const A="sahneUid000000000000000000a", B="sahneUid000000000000000000b";
  for(const u of [A,B]){await admin.auth().createUser({uid:u,email:u.slice(0,9).toLowerCase()+u.slice(-1)+"@ornek.com",emailVerified:true}).catch(()=>{});await db.doc(`users/${u}`).set({n:u.slice(0,6),g:"Erkek"})}
  const T=admin.firestore.Timestamp.fromMillis(Date.now()-3600e3);
  // aynı gün 4 itiraf: sadece 2'si sayılır; bir itirafta 50 tepki: 30'u sayılır
  for(let i=0;i<4;i++)await db.doc(`posts/sp${i}`).set({uid:A,t:"itiraf metni burada uzun",cat:"kimse",r:i===0?{bende:50}:{bende:2},cm:0,ts:T});
  await db.doc(`chats/${A}_${B}`).set({members:[A,B],status:"open",n:8});
  await db.doc(`chats/${A}_x`).set({members:[A,"x"],status:"wait",n:9});
  const tok=async uid=>{const r=await fetch(`http://127.0.0.1:9099/identitytoolkit.googleapis.com/v1/accounts:signInWithCustomToken?key=x`,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({token:await admin.auth().createCustomToken(uid),returnSecureToken:true})});return (await r.json()).idToken};
  const fn=async(ad,uid,data)=>{const h={"Content-Type":"application/json"};if(uid)h.Authorization="Bearer "+await tok(uid);const r=await fetch(`http://127.0.0.1:5001/${P}/europe-west1/${ad}`,{method:"POST",headers:h,body:JSON.stringify({data:data||{}})});return r.json()};
  let r=await fn("sahneDurum",null); k("Giriş yapmadan hesaplanmaz",!!(r&&r.error));
  r=await fn("sahneDurum",A); const d=r.result||{};
  k("İtiraf: aynı gün en fazla 2 sayılır",d.parca&&d.parca.itiraf===2,JSON.stringify(d));
  k("Tepki: her 2 tepki 1, bir itiraftan en fazla 10 (10+1+1+1=13)",d.parca&&d.parca.tepki===13,JSON.stringify(d));
  k("Sadece açık ve en az 6 mesajlı sohbet sayılır",d.parca&&d.parca.sohbet===1,JSON.stringify(d));
  k("Roller: İlk Replik, Buz Kıran, Alkış Alan açık",JSON.stringify(d.roller)==='["ilkreplik","buzkiran","alkisalan"]',JSON.stringify(d.roller));
  k("Ham sayaçlar (4 itiraf, 56 tepki)",d.sayac&&d.sayac.itiraf===4&&d.sayac.tepki===56,JSON.stringify(d.sayac));
  k("Alkış doğru: 5 + 20 + 10 + 13 + 75 = 123",d.alkis===123,JSON.stringify(d));
  k("Basamak Figüran (1)",d.b===1);
  k("Kese 30/30",d.kese&&d.kese.kalan===30);
  const r2=await fn("sahneDurum",A); k("Aynı gün tekrar çağırınca gün sayısı artmaz",r2.result&&r2.result.parca.gun===1,JSON.stringify(r2));
  await db.doc(`users/${A}/private/sahne`).set({gunSay:99,sonGun:"2000-01-01"},{merge:true});
  const r3=await fn("sahneDurum",A); k("Yeni gün sayılır, 3 gün rolü açılır, basamak Oyuncu (693)",r3.result&&r3.result.parca.gun===100&&r3.result.alkis===693&&r3.result.b===2&&r3.result.roller.includes("perdearkasi"),JSON.stringify(r3));
  k("Basamak profile yazıldı",(await db.doc(`users/${A}`).get()).data().sahne===2);
  // rol takma
  r=await fn("sahneRolTak",A,{rol:"buzkiran"}); k("Açık rol takılır",r.result&&r.result.ok&&(await db.doc(`users/${A}`).get()).data().rol==="buzkiran",JSON.stringify(r));
  r=await fn("sahneRolTak",A,{rol:"yazar"}); k("Kilitli rol takılamaz",!!r.error&&(await db.doc(`users/${A}`).get()).data().rol==="buzkiran",JSON.stringify(r));
  r=await fn("sahneRolTak",A,{rol:"uydurma"}); k("Olmayan rol takılamaz",!!r.error);
  r=await fn("sahneRolTak",B,{rol:"buzkiran"}); k("Hiç hesaplanmamış kişi rol takamaz",!!r.error);
  r=await fn("sahneRolTak",A,{rol:null}); k("Rol çıkarılır",r.result&&(await db.doc(`users/${A}`).get()).data().rol===undefined,JSON.stringify(r));
  await fn("sahneRolTak",A,{rol:"buzkiran"});
  // hediye alkış
  r=await fn("alkisVer",B,{to:A,m:5}); k("Eşleşene 5 alkış verilir, kese 25 kalır",r.result&&r.result.kalan===25,JSON.stringify(r));
  k("Alana hediye yazıldı",(await db.doc(`users/${A}/private/sahne`).get()).data().hediye===5);
  let nl=(await db.collection(`users/${A}/notifs`).where("type","==","alkis").get()).docs.map(x=>x.data());
  k("Adıyla verince bildirim kimden geldiğini taşıyor",nl.length===1&&nl[0].from===B&&/5 alkış/.test(nl[0].text),JSON.stringify(nl));
  r=await fn("alkisVer",B,{to:A,m:10}); k("Bir kişiye haftada en fazla 10",r.error&&/kisi/.test(r.error.message),JSON.stringify(r));
  r=await fn("alkisVer",B,{to:A,m:5,gizli:true}); k("Gizli 5 daha verilir (toplam 10)",r.result&&r.result.kalan===20,JSON.stringify(r));
  nl=(await db.collection(`users/${A}/notifs`).where("type","==","alkis").get()).docs.map(x=>x.data());
  k("Gizli bildirimde kimden yok",nl.some(n=>n.from===null&&/Biri sana 5/.test(n.text)),JSON.stringify(nl));
  r=await fn("alkisVer",A,{to:A,m:5}); k("Kendine veremez",!!r.error);
  r=await fn("alkisVer",A,{to:"x".repeat(12),m:5}); k("Olmayan kişiye veremez",r.error&&/yok/.test(r.error.message),JSON.stringify(r));
  k("Alkış alanın profil sayısı da arttı (users.alkis)",(await db.doc(`users/${A}`).get()).data().alkis>=10,JSON.stringify((await db.doc(`users/${A}`).get()).data()));
  // profilden alkış: sohbet şartı yok
  const Y="sahneUid00000000000000000yy",Z1="sahneUid00000000000000000zz",AS="sahneUid00000000000000000as",BN="sahneUid00000000000000000bn";
  for(const u of [Y,Z1,AS,BN]){await admin.auth().createUser({uid:u}).catch(()=>{});await db.doc(`users/${u}`).set({n:u.slice(-2),g:"Kadın"})}
  await db.doc(`users/${AS}`).set({askida:true},{merge:true});
  await db.doc(`bans/${BN}`).set({by:"test"});
  r=await fn("alkisVer",A,{to:Y,m:5}); k("Sohbeti olmayan birine profilinden alkış verilir",r.result&&r.result.kalan===25,JSON.stringify(r));
  nl=(await db.collection(`users/${Y}/notifs`).where("type","==","alkis").get()).docs.map(x=>x.data());
  k("Sohbet yoksa bildirim sahne ekranına gider",nl.length===1&&nl[0].go&&nl[0].go.sahne===1&&nl[0].from===A,JSON.stringify(nl));
  k("Profil alkış sayısı yazıldı (5)",(await db.doc(`users/${Y}`).get()).data().alkis===5);
  await db.doc(`users/${Z1}/blocks/${A}`).set({ts:1});
  r=await fn("alkisVer",A,{to:Z1,m:5}); k("Seni engelleyene veremez",r.error&&/engel/.test(r.error.message),JSON.stringify(r));
  await db.doc(`users/${A}/blocks/${Y}`).set({ts:1});
  r=await fn("alkisVer",A,{to:Y,m:5}); k("Engellediğine veremez",r.error&&/engel/.test(r.error.message),JSON.stringify(r));
  await db.doc(`users/${A}/blocks/${Y}`).delete();
  r=await fn("alkisVer",A,{to:AS,m:5}); k("Askıdaki hesaba veremez",r.error&&/yok/.test(r.error.message),JSON.stringify(r));
  r=await fn("alkisVer",A,{to:BN,m:5}); k("Banlı hesaba veremez",r.error&&/yok/.test(r.error.message),JSON.stringify(r));
  r=await fn("alkisVer",BN,{to:A,m:5}); k("Banlı kişi alkış veremez",!!r.error,JSON.stringify(r));
  const kz=(await db.doc(`users/${A}/private/sahne`).get()).data().kese; k("Reddedilen denemeler keseden düşmedi (25)",kz.n===5,JSON.stringify(kz));
  r=await fn("alkisVer",B,{to:A,m:7}); k("Sadece 5 ya da 10",!!r.error);
  r=await fn("alkisVer",null,{to:A,m:5}); k("Giriş yapmadan veremez",!!r.error);
  const C=["sahneUid00000000000000000c1","sahneUid00000000000000000c2","sahneUid00000000000000000c3"];
  for(const c of C){await admin.auth().createUser({uid:c}).catch(()=>{});await db.doc(`users/${c}`).set({n:c.slice(-2),g:"Kadın"});await db.doc(`chats/${[B,c].sort().join("_")}`).set({members:[B,c],status:"open",n:2})}
  r=await fn("alkisVer",B,{to:C[0],m:10}); k("Başka eşleşene 10 (kese 10)",r.result&&r.result.kalan===10,JSON.stringify(r));
  r=await fn("alkisVer",B,{to:C[1],m:10}); k("Kese tam bitti (0)",r.result&&r.result.kalan===0,JSON.stringify(r));
  r=await fn("alkisVer",B,{to:C[2],m:5}); k("Haftalık 30 kese aşılamaz",r.error&&/kese/.test(r.error.message),JSON.stringify(r));
  const hf=(()=>{const x=new Date(Date.now()+3*36e5);x.setUTCDate(x.getUTCDate()-((x.getUTCDay()+6)%7));return x.toISOString().slice(0,10)})();
  await db.doc(`users/${A}/private/sahne`).set({alinan:{hafta:hf,n:48}},{merge:true});
  await db.doc(`chats/${[A,C[2]].sort().join("_")}`).set({members:[A,C[2]],status:"open",n:2});
  r=await fn("alkisVer",C[2],{to:A,m:5}); k("Bir kişi haftada en fazla 50 hediye alır",r.error&&/dolu/.test(r.error.message),JSON.stringify(r));
  await db.doc(`users/${B}/private/sahne`).set({kese:{hafta:"2000-01-03",n:30,kisi:{}}},{merge:true});
  r=await fn("alkisVer",B,{to:C[2],m:5}); k("Yeni haftada kese yeniden dolar",r.result&&r.result.kalan===25,JSON.stringify(r));
  const r5=await fn("sahneDurum",A); k("Alınan hediye alkışa eklenir (693 + 10 = 703)",r5.result&&r5.result.parca.hediye===10&&r5.result.alkis===703&&r5.result.rol==="buzkiran",JSON.stringify(r5));
  await db.doc(`users/${A}/private/sahne`).set({gunSay:0,sonGun:"1999-01-01"},{merge:true});
  const r4=await fn("sahneDurum",A); k("Basamak düşmez",r4.result&&r4.result.b===2,JSON.stringify(r4));
  k("Artık açık olmayan rol profilden düşer (Buz Kıran hâlâ açık, kalır)",(await db.doc(`users/${A}`).get()).data().rol==="buzkiran");
  // alkış sıralaması
  k("Son hesaplanan alkış profile yazıldı",(await db.doc(`users/${A}`).get()).data().alkis===r4.result.alkis,JSON.stringify([(await db.doc(`users/${A}`).get()).data().alkis,r4.result.alkis]));
  await db.doc(`users/${AS}`).set({alkis:9999},{merge:true});await db.doc(`users/${BN}`).set({alkis:8888},{merge:true});
  r=await fn("alkisSirasi",null); k("Giriş yapmadan sıralama yok",!!r.error);
  r=await fn("alkisSirasi",Y); const L=r.result&&r.result.liste||[];
  k("Sıralamada en üstte A",L[0]&&L[0].u===A&&L[0].alkis===r4.result.alkis&&L[0].b===2&&L[0].rol==="buzkiran",JSON.stringify(r).slice(0,400));
  k("Askıdaki ve banlı hesap sıralamada yok",!L.some(x=>x.u===AS||x.u===BN),JSON.stringify(L.map(x=>x.u)));
  k("Sıralama büyükten küçüğe",L.every((x,i)=>!i||L[i-1].alkis>=x.alkis));
  k("Kendi sırası geliyor",r.result.ben&&r.result.ben.alkis===5&&r.result.ben.sira===L.findIndex(x=>x.u===Y)+1,JSON.stringify(r.result.ben));
  k("Listede e-posta ya da gizli bilgi yok",L.every(x=>Object.keys(x).every(t=>["u","n","c","s","g","av","alkis","b","rol"].includes(t))));
  // geçmiş giriş günleri: kurucu görevlerinin kaydından alınır, bir kez
  const E="sahneUid00000000000000000ee";await admin.auth().createUser({uid:E}).catch(()=>{});await db.doc(`users/${E}`).set({n:"eee",g:"Kadın"});
  const gecmis=[];for(let i=1;i<=12;i++)gecmis.push(new Date(Date.now()+3*36e5-i*864e5).toISOString().slice(0,10));
  await db.doc(`users/${E}/private/gorev`).set({gunler:[...gecmis,gecmis[0]]});
  let e1=await fn("sahneDurum",E); k("Geçmiş 12 gün + bugün = 13 gün, Müdavim açık",e1.result&&e1.result.parca.gun===13&&e1.result.roller.includes("mudavim"),JSON.stringify(e1));
  e1=await fn("sahneDurum",E); k("Aynı gün tekrar çağırınca geçmiş ikinci kez eklenmez",e1.result&&e1.result.parca.gun===13,JSON.stringify(e1));
  const F="sahneUid00000000000000000ff";await admin.auth().createUser({uid:F}).catch(()=>{});await db.doc(`users/${F}`).set({n:"fff",g:"Erkek"});
  await db.doc(`users/${F}/private/sahne`).set({gunSay:1,sonGun:new Date(Date.now()+3*36e5).toISOString().slice(0,10),enYuksek:0});
  await db.doc(`users/${F}/private/gorev`).set({gunler:gecmis.slice(0,5)});
  e1=await fn("sahneDurum",F); k("Bugün zaten sayılmış eski kayıt da geçmişi alır (5 + bugün = 6)",e1.result&&e1.result.parca.gun===6,JSON.stringify(e1));
  console.log(sorun.length?"SORUN: "+sorun.length:"HEPSİ TEMİZ"); process.exit(sorun.length?1:0);
})().catch(e=>{console.error(e);process.exit(2)});
