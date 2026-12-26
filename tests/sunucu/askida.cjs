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
  console.log(sorun.length?"SORUN: "+sorun.length:"HEPSİ TEMİZ"); process.exit(sorun.length?1:0);
})().catch(e=>{console.error(e);process.exit(2)});
