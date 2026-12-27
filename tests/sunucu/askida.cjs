// Hesabımı askıya al / aç (emülatörde): fonksiyonlar doğru işaretleri koyup kaldırıyor mu, başkası kullanabiliyor mu.
// Kullanım (CI): firebase emulators:exec --only auth,firestore,database,functions --project kulis-1647d "node tests/sunucu/askida.cjs"
process.env.FIRESTORE_EMULATOR_HOST="127.0.0.1:8080"; process.env.FIREBASE_AUTH_EMULATOR_HOST="127.0.0.1:9099"; process.env.FIREBASE_DATABASE_EMULATOR_HOST="127.0.0.1:9000";
const path=require("path"), admin=require(path.join(__dirname,"../../functions/node_modules/firebase-admin"));
admin.initializeApp({projectId:"kulis-1647d",databaseURL:"https://kulis-1647d-default-rtdb.europe-west1.firebasedatabase.app"}); const db=admin.firestore();
const P="kulis-1647d"; const sorun=[]; const k=(ad,ok,not="")=>{console.log((ok?"✅ ":"❌ ")+ad+(not&&!ok?" — "+not:""));if(!ok)sorun.push(ad)};
(async()=>{
  const A="askiUid0000000000000000000a", B="bobUid000000000000000000000b";
  for(const u of [A,B]){await admin.auth().createUser({uid:u,email:u.slice(0,8).toLowerCase()+"@ornek.com",emailVerified:true}).catch(()=>{});await db.doc(`users/${u}`).set({n:u.slice(0,6),g:"Erkek"})}
  await db.doc("posts/pa1").set({uid:A,t:"adıyla yazılmış itiraf metni",cat:"kimse",r:{},cm:0,ts:1});
  await db.doc("posts/pb1").set({uid:B,t:"başkasının itirafı burada",cat:"kimse",r:{},cm:0,ts:1});
  await db.doc("posts/pan").set({uid:"anon",anon:true,t:"anonim itiraf metni burada",cat:"kimse",r:{},cm:0,ts:1});
  await db.doc(`users/${A}/anon/pan`).set({ts:1});
  await db.doc("posts/pb1/comments/cmA").set({uid:"anon",anon:true,t:"anonim yorum",ts:1});
  await db.doc(`users/${A}/anonCm/cmA`).set({pid:"pb1",ts:1});
  await db.doc(`users/${A}/push/t1`).set({token:"x"});
  const tok=async uid=>{const r=await fetch(`http://127.0.0.1:9099/identitytoolkit.googleapis.com/v1/accounts:signInWithCustomToken?key=x`,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({token:await admin.auth().createCustomToken(uid),returnSecureToken:true})});return (await r.json()).idToken};
  const fn=async(ad,uid,data)=>{const h={"Content-Type":"application/json"};if(uid)h.Authorization="Bearer "+await tok(uid);const r=await fetch(`http://127.0.0.1:5001/${P}/europe-west1/${ad}`,{method:"POST",headers:h,body:JSON.stringify({data:data||{}})});return r.json()};
  const g=async p=>(await db.doc(p).get());

  let r=await fn("hesapAskiya",null); k("Giriş yapmadan askıya alınamaz",!!(r&&r.error),JSON.stringify(r));
  r=await fn("hesapAskiya",A); k("Askıya alma çalışır",r.result&&r.result.ok,JSON.stringify(r));
  k("Profilde askida işareti var",(await g(`users/${A}`)).data().askida===true);
  k("askida/ listesine eklendi",(await g(`askida/${A}`)).exists);
  k("Adıyla yazdığı itiraf işaretlendi",(await g("posts/pa1")).data().askida===true);
  k("Anonim itirafı yayından kalktı, işaret bırakmadı",!(await g("posts/pan")).exists);
  k("Anonim yorumu yayından kalktı",!(await g("posts/pb1/comments/cmA")).exists);
  k("İkisi de saklandı",(await db.collection("askidaAnon").where("uid","==",A).get()).size===2);
  k("Başkasının itirafına dokunulmadı",(await g("posts/pb1")).data().askida===undefined);
  k("Telefon bildirim kaydı silindi",!(await g(`users/${A}/push/t1`)).exists);
  k("Adıyla yazdığı silinmedi, anonimin metni saklıda",(await g("posts/pa1")).exists&&(await g("askidaAnon/p_pan")).data().veri.t==="anonim itiraf metni burada");
  r=await fn("hesapAskiya",A); k("İkinci kez askıya almak saklananı bozmaz",(await g("askidaAnon/p_pan")).data().veri.t==="anonim itiraf metni burada");
  k("B askıda değil",!(await g(`askida/${B}`)).exists);

  r=await fn("hesapAc",A); k("Hesabı açma çalışır",r.result&&r.result.ok,JSON.stringify(r));
  k("Profildeki işaret kalktı",(await g(`users/${A}`)).data().askida===undefined);
  k("askida/ listesinden çıktı",!(await g(`askida/${A}`)).exists);
  k("İtiraf işaretleri kalktı",(await g("posts/pa1")).data().askida===undefined&&(await g("posts/pan")).data().askida===undefined);
  k("Anonim itiraf ve yorum aynen geri geldi",(await g("posts/pan")).data().t==="anonim itiraf metni burada"&&(await g("posts/pan")).data().ts===1&&(await g("posts/pb1/comments/cmA")).data().t==="anonim yorum"&&(await g("posts/pb1/comments/cmA")).data().askida===undefined);
  k("Saklanan kayıt kalmadı",(await db.collection("askidaAnon").get()).size===0);
  k("İtiraf metinleri yerinde",(await g("posts/pa1")).data().t==="adıyla yazılmış itiraf metni");
  // ---- silmekten vazgeçip askıya alan ve neden gittiği (26 Aralık 2026) ----
  const bek=ms=>new Promise(r=>setTimeout(r,ms)),bekle=async f=>{for(let i=0;i<60;i++){const v=await f();if(v)return v;await bek(500)}return null};
  k("Ayarlardan askıya alan sayılmaz",!(await g(`ayrilis/${A}`)).exists);
  await fn("hesapAskiya",A,{silerken:true});let y=await g(`ayrilis/${A}`);k("Silerken askıya alan sayılır",y.exists&&y.get("tur")==="aski"&&!y.get("don"));
  await fn("hesapAc",A);k("Geri döndüğü yazılır",!!(await g(`ayrilis/${A}`)).get("don"));
  const T=admin.firestore.Timestamp,yaz=(u,o)=>db.doc("ayrilis/"+u).set({tur:"sil",ts:T.now(),...o});
  await yaz(A,{neden:"bildirim",not:"günde on bildirim geliyordu"});await db.doc("users/"+A).delete();
  y=await bekle(async()=>{const d=await g("silinenler/"+A);return d.exists&&d.get("kim")&&d});k("Sebep ve açıklama silinenler kaydına geçer",y&&y.get("neden")==="bildirim"&&y.get("not")==="günde on bildirim geliyordu"&&y.get("kim")==="kendisi"&&y.get("n")===A.slice(0,6),y&&JSON.stringify(y.data()));
  k("ayrilis kaydı kalmaz",await bekle(async()=>!(await g("ayrilis/"+A)).exists));
  // yönetici silerse üyenin yarım kalmış sebebi yazılmaz
  await yaz(B,{neden:"hata",not:"yarım"});await db.doc("silinenler/"+B).set({by:"yon",ts:T.now()});await db.doc("users/"+B).delete();
  y=await bekle(async()=>{const d=await g("silinenler/"+B);return d.get("kim")&&d});k("Yönetici silince sebep yazılmaz",y&&y.get("kim")==="yonetici"&&y.get("neden")===undefined&&y.get("not")===undefined,y&&JSON.stringify(y.data()));
  // 30 gün: takma ad ve açıklama gider, sebep kalır; sebep yazmayan eski sürüm de silinebilir; yarıda kalan sebep bir gün sonra gider
  const G=864e5,es=T.fromMillis(Date.now()-31*G),C="cemUid000000000000000000000c";
  await db.doc("silinenler/eski1").set({n:"eskiad",not:"eski açıklama",neden:"kimse",ts:es});await db.doc("silinenler/yeni1").set({n:"yeniad",not:"yeni açıklama",neden:"kimse",ts:T.fromMillis(Date.now()-29*G)});
  await yaz("yarimEski",{neden:"hata",not:"x",ts:T.fromMillis(Date.now()-2*G)});await yaz("yarimYeni",{neden:"hata",not:"x"});await db.doc("ayrilis/donduran").set({tur:"aski",ts:es});
  await db.doc("users/"+C).set({n:"cem",g:"Erkek"});await bek(500);await db.doc("users/"+C).delete();
  y=await bekle(async()=>{const d=await g("silinenler/"+C);return d.exists&&d});k("Sebep göndermeyen eski sürümde silme çalışır",y&&y.get("neden")===undefined&&y.get("kim")==="kendisi");
  k("30 günü geçenin adı ve açıklaması silinir, sebebi kalır",await bekle(async()=>{const d=(await g("silinenler/eski1")).data();return d.n===""&&d.not===""&&d.neden==="kimse"}));
  k("29 günlük kayıt durur",(await g("silinenler/yeni1")).get("not")==="yeni açıklama");
  k("Yarıda kalan eski sebep silinir, yenisi ve askıya alanlar durur",await bekle(async()=>!(await g("ayrilis/yarimEski")).exists)&&(await g("ayrilis/yarimYeni")).exists&&(await g("ayrilis/donduran")).exists);
  // ---- silme isteği 90 gün bekler, dönen aynı hesapla devam eder (27 Aralık 2026) ----
  const SLB=require("../../functions/silme-bekle.js")({db,admin,FV:admin.firestore.FieldValue,FTS:T,logger:console}), D="demUid000000000000000000000d", E="ecemUid00000000000000000000e", cid=[D,E].sort().join("_");
  const kur=async()=>{await admin.auth().createUser({uid:D,email:"dem@ornek.com",emailVerified:true}).catch(()=>{});await db.doc("users/"+E).set({n:"ecem",g:"Kadın"});
    await db.doc("users/"+D).set({n:"Dem",g:"Erkek",createdAt:T.fromMillis(Date.now()-10*G)});await db.doc("nicks/dem").set({uid:D});await db.doc(`users/${D}/private/info`).set({ad:"D"});await db.doc("posts/pd1").set({uid:D,t:"dem yazdı",ts:1});
    await db.doc("posts/pdan").set({uid:"anon",anon:true,t:"dem anonim",ts:1});await db.doc(`users/${D}/anon/pdan`).set({ts:1});await db.doc(`chats/${cid}`).set({members:[D,E].sort(),reqBy:D,status:"open",n:1});await db.doc(`chats/${cid}/messages/m1`).set({uid:D,t:"selam",ts:T.now()});await db.doc("likes/ld").set({from:D,to:E})};
  await kur();
  r=await fn("hesapAskiya",D,{sil:true,neden:"hata",not:"  çok   yavaş "});y=await g("ayrilis/"+D);const gun=ts=>Math.round((ts-Date.now())/G);
  k("Silme isteği 90 gün sonrasını yazar",r.result&&gun(r.result.sil)===90&&y.get("tur")==="bekle"&&gun(y.get("sil").toMillis())===90,JSON.stringify(r));
  k("Sebep saklanır, açıklama temizlenir",y.get("neden")==="hata"&&y.get("not")==="çok yavaş");
  k("Sahibi göreceği tarih yazıldı",gun((await g(`users/${D}/private/silme`)).get("sil").toMillis())===90);
  k("Hesap gizlendi, sohbet ve giriş kaydı duruyor",(await g("users/"+D)).get("askida")===true&&(await g("askida/"+D)).exists&&!(await g("posts/pdan")).exists&&(await g(`chats/${cid}`)).exists&&!!(await admin.auth().getUser(D)));
  await SLB.temizle();k("Süresi dolmadan silinmez",(await g("users/"+D)).exists);
  k("Süresi dolmamış hesap doğrudan çağrılsa da silinmez",!(await SLB.kaliciSil(D))&&(await g("users/"+D)).exists);
  r=await fn("hesapAc",D);y=await g("ayrilis/"+D);
  k("Dönen: aynı hesap, takma ad, itiraflar ve sohbet yerinde",r.result&&r.result.ok&&(await g("users/"+D)).get("askida")===undefined&&(await g("users/"+D)).get("n")==="Dem"&&(await g("posts/pd1")).get("askida")===undefined&&(await g("posts/pdan")).get("t")==="dem anonim"&&(await g(`chats/${cid}/messages/m1`)).get("t")==="selam",JSON.stringify(r));
  k("Dönenin silmesi iptal, açıklaması gitti",y.get("tur")==="dondu"&&y.get("not")===undefined&&y.get("sil")===undefined&&!!y.get("don")&&!(await g(`users/${D}/private/silme`)).exists);
  await SLB.temizle(Date.now()+400*G);k("Dönen hesap sonradan silinmez",(await g("users/"+D)).exists);
  await fn("hesapAskiya",D,{sil:true,neden:"uydurma",not:"x"});k("Listede olmayan sebep 'başka' yazılır",(await g("ayrilis/"+D)).get("neden")==="baska");
  await db.doc("ayrilis/"+D).update({ist:T.fromMillis(Date.now()-31*G)});await SLB.temizle();y=await g("ayrilis/"+D);k("Açıklama 30 gün sonra gider, bekleme sürer",y.get("not")===""&&y.get("tur")==="bekle"&&(await g("users/"+D)).exists);
  await db.doc("ayrilis/"+D).update({ist:T.fromMillis(Date.now()-90*G),sil:T.fromMillis(Date.now()-1000)});await db.doc("users/"+D).update({createdAt:T.fromMillis(Date.now()-100.5*G)});
  const s1=await SLB.temizle();k("Süresi dolan silindi",s1.silindi===1&&!(await g("users/"+D)).exists,JSON.stringify(s1));
  r=await fn("hesapAc",D);k("Silinen hesap yarım geri açılmaz",!!r.error&&!(await g("users/"+D)).exists,JSON.stringify(r));
  k("Takma ad, gizli bilgi, itiraf, beğeni ve sohbet gitti",!(await g("nicks/dem")).exists&&!(await g(`users/${D}/private/info`)).exists&&!(await g(`users/${D}/private/silme`)).exists&&!(await g("posts/pd1")).exists&&!(await g("likes/ld")).exists&&!(await g(`chats/${cid}`)).exists&&!(await g("askida/"+D)).exists);
  k("Karşı tarafın hesabı duruyor",(await g("users/"+E)).exists);
  y=await bekle(async()=>{const d=await g("silinenler/"+D);return d.exists&&d.get("kim")&&d});k("Silinenler kaydı: kendisi, 10 gün üye kaldı (bekleme sayılmaz)",y&&y.get("kim")==="kendisi"&&y.get("gun")===10&&y.get("neden")==="baska",y&&JSON.stringify(y.data()));
  k("Saklanan anonim yazısı da gitti",await bekle(async()=>(await db.collection("askidaAnon").where("uid","==",D).get()).empty));
  k("Giriş kaydı (e-posta) silindi",await bekle(()=>admin.auth().getUser(D).then(()=>false,()=>true)));
  k("Mesaj arşive taşındı, 2 yıl süresi yazıldı",await bekle(async()=>{const a=await db.collection("sohbetArsiv").where("cid","==",cid).get();return a.size===1&&a.docs[0].get("sil")&&gun(a.docs[0].get("sil").toMillis())>725}));
  // banlının giriş kaydı durur
  const Z="zanUid000000000000000000000z";await admin.auth().createUser({uid:Z,email:"zan@ornek.com"});await db.doc("users/"+Z).set({n:"zan"});await db.doc("bans/"+Z).set({by:"y",reason:"x"});await bek(300);await db.doc("users/"+Z).delete();await bekle(async()=>(await g("silinenler/"+Z)).get("kim"));await bek(3000);
  k("Banlının giriş kaydı durur",!!(await admin.auth().getUser(Z).catch(()=>null)));
  console.log(sorun.length?"SORUN: "+sorun.length:"HEPSİ TEMİZ"); process.exit(sorun.length?1:0);
})().catch(e=>{console.error(e);process.exit(2)});
