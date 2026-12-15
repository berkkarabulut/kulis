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
  // itirafa alkış (15 Aralık 2026): her dokunuş 1, itiraf başına en fazla 5
  const alk=async(uid,pid,kez=1)=>{let x;for(let i=0;i<kez;i++)x=await fn("itirafAlkis",uid,{pid});return x};
  const alkN=async u=>(await db.collection(`users/${u}/notifs`).where("type","==","alkis").get()).docs.map(x=>x.data());
  r=await alk(B,"sp0"); k("İtirafı olmayan alkış veremez",r.error&&/itirafsiz/.test(r.error.message),JSON.stringify(r));
  await db.doc("posts/bp").set({uid:B,t:"B nin itirafı burada",cat:"kimse",r:{},cm:0,ts:T});
  r=await alk(B,"sp0"); k("İtiraf yazınca 1 alkış verilir, kese 29 kalır",r.result&&r.result.n===1&&r.result.kalan===29&&r.result.al===1,JSON.stringify(r));
  k("Alana hediye yazıldı (1)",(await db.doc(`users/${A}/private/sahne`).get()).data().hediye===1);
  k("İtirafın alkış sayısı yazıldı (1)",(await db.doc("posts/sp0").get()).data().al===1);
  let nl=await alkN(A);
  k("İlk alkışta bildirim gider, kimden geldiğini ve itirafı taşır",nl.length===1&&nl[0].from===B&&/itirafını alkışladı/.test(nl[0].text)&&nl[0].go.post==="sp0",JSON.stringify(nl));
  r=await alk(B,"sp0",4); k("Aynı itirafa 5'e kadar çıkar",r.result&&r.result.n===5&&r.result.kalan===25,JSON.stringify(r));
  k("Aynı itiraftaki sonraki alkışlar yeni bildirim atmaz",(await alkN(A)).length===1);
  r=await alk(B,"sp0"); k("Bir itirafa en fazla 5 alkış",r.error&&/itiraf/.test(r.error.message),JSON.stringify(r));
  r=await alk(B,"sp1",5); k("Aynı kişinin başka itirafına 5 daha (kişiye 10)",r.result&&r.result.n===5&&r.result.kalan===20,JSON.stringify(r));
  r=await alk(B,"sp2"); k("Aynı kişiye haftada en fazla 10",r.error&&/kisi/.test(r.error.message),JSON.stringify(r));
  r=await alk(A,"sp0"); k("Kendi itirafına veremez",r.error&&/kendine/.test(r.error.message),JSON.stringify(r));
  r=await alk(A,"yokyok"); k("Olmayan itirafa veremez",r.error&&/yok/.test(r.error.message),JSON.stringify(r));
  r=await alk(A,"../x"); k("Bozuk numara reddedilir",!!r.error);
  r=await alk(null,"sp0"); k("Giriş yapmadan veremez",!!r.error);
  k("Alkış alanın profil sayısı arttı (users.alkis)",(await db.doc(`users/${A}`).get()).data().alkis>=10,JSON.stringify((await db.doc(`users/${A}`).get()).data()));
  r=await fn("alkisVer",B,{to:A,m:5}); k("Profilden alkış artık kapalı",r.error&&/tasindi/.test(r.error.message),JSON.stringify(r));
  const Y="sahneUid00000000000000000yy",Z1="sahneUid00000000000000000zz",AS="sahneUid00000000000000000as",BN="sahneUid00000000000000000bn";
  for(const u of [Y,Z1,AS,BN]){await admin.auth().createUser({uid:u}).catch(()=>{});await db.doc(`users/${u}`).set({n:u.slice(-2),g:"Kadın"});await db.doc(`posts/p${u.slice(-2)}`).set({uid:u,t:"itiraf metni burada uzun",cat:"kimse",r:{},cm:0,ts:T})}
  await db.doc(`users/${AS}`).set({askida:true},{merge:true});
  await db.doc(`bans/${BN}`).set({by:"test"});
  await db.doc(`users/${Z1}/blocks/${A}`).set({ts:1});
  r=await alk(A,"pzz"); k("Seni engelleyenin itirafına veremez",r.error&&/engel/.test(r.error.message),JSON.stringify(r));
  await db.doc(`users/${A}/blocks/${Y}`).set({ts:1});
  r=await alk(A,"pyy"); k("Engellediğinin itirafına veremez",r.error&&/engel/.test(r.error.message),JSON.stringify(r));
  await db.doc(`users/${A}/blocks/${Y}`).delete();
  r=await alk(A,"pas"); k("Askıdaki hesabın itirafına veremez",r.error&&/yok/.test(r.error.message),JSON.stringify(r));
  r=await alk(A,"pbn"); k("Banlı hesabın itirafına veremez",r.error&&/yok/.test(r.error.message),JSON.stringify(r));
  r=await alk(BN,"sp0"); k("Banlı kişi alkış veremez",!!r.error,JSON.stringify(r));
  r=await alk(A,"pyy",4); k("Engel kalkınca verilir (4)",r.result&&r.result.n===4,JSON.stringify(r));
  k("Profil alkış sayısı yazıldı (4)",(await db.doc(`users/${Y}`).get()).data().alkis===4);
  // anonim itiraf: yazar Y; kimlik verene dönmez, profil sayısı anında artmaz
  await db.doc("posts/anp").set({anon:true,t:"anonim itiraf metni burada",cat:"kimse",r:{},cm:0,ts:T});await db.doc("anonOwners/anp").set({uid:Y});
  r=await alk(A,"anp"); k("Anonim itirafa alkış verilir",r.result&&r.result.n===1,JSON.stringify(r));
  k("Cevapta yazarın kimliği yok",!JSON.stringify(r).includes(Y),JSON.stringify(r));
  k("Anonim alkış profil sayısını anında değiştirmez (4)",(await db.doc(`users/${Y}`).get()).data().alkis===4);
  k("Anonim alkış yazarın hediye hanesine yazıldı (5)",(await db.doc(`users/${Y}/private/sahne`).get()).data().hediye===5);
  nl=await alkN(Y); k("Anonim itiraf bildirimi sahibine gider",nl.some(n=>n.from===A&&/anonim itirafını/.test(n.text)&&n.go.post==="anp"),JSON.stringify(nl));
  await db.doc("posts/anq").set({anon:true,t:"kendi anonim itirafım",cat:"kimse",r:{},cm:0,ts:T});await db.doc("anonOwners/anq").set({uid:A});
  r=await alk(A,"anq"); k("Kendi anonim itirafına veremez",r.error&&/kendine/.test(r.error.message),JSON.stringify(r));
  const kz=(await db.doc(`users/${A}/private/sahne`).get()).data().kese; k("Reddedilen denemeler keseden düşmedi (5)",kz.n===5,JSON.stringify(kz));
  // kese ve alma sınırı
  const C=["sahneUid00000000000000000c1","sahneUid00000000000000000c2","sahneUid00000000000000000c3"];
  for(const c of C){await admin.auth().createUser({uid:c}).catch(()=>{});await db.doc(`users/${c}`).set({n:c.slice(-2),g:"Kadın"});for(const j of [1,2])await db.doc(`posts/q${c.slice(-2)}${j}`).set({uid:c,t:"itiraf metni burada uzun",cat:"kimse",r:{},cm:0,ts:T})}
  await alk(B,"qc11",5);await alk(B,"qc12",5);await alk(B,"qc21",5);r=await alk(B,"qc22",5);
  k("Kese tam bitti (0)",r.result&&r.result.kalan===0,JSON.stringify(r));
  r=await alk(B,"qc31"); k("Haftalık 30 kese aşılamaz",r.error&&/kese/.test(r.error.message),JSON.stringify(r));
  const hf=(()=>{const x=new Date(Date.now()+3*36e5);x.setUTCDate(x.getUTCDate()-((x.getUTCDay()+6)%7));return x.toISOString().slice(0,10)})();
  await db.doc(`users/${A}/private/sahne`).set({alinan:{hafta:hf,n:50}},{merge:true});
  r=await alk(C[2],"sp2"); k("Bir kişi haftada en fazla 50 hediye alır",r.error&&/dolu/.test(r.error.message),JSON.stringify(r));
  await db.doc(`users/${B}/private/sahne`).set({kese:{hafta:"2000-01-03",n:30,kisi:{}}},{merge:true});
  r=await alk(B,"qc31"); k("Yeni haftada kese yeniden dolar",r.result&&r.result.kalan===29,JSON.stringify(r));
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
  k("Kendi sırası geliyor",r.result.ben&&r.result.ben.alkis===4&&r.result.ben.sira===L.findIndex(x=>x.u===Y)+1,JSON.stringify(r.result.ben));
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
