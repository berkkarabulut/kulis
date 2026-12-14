// Tekrar eşleşme/beğeni bildirimi (emülatörde): eşleşmiş ikilinin diğer itirafları ve bildirim tekrar kilidi.
// Kullanım (CI): firebase emulators:exec --only auth,firestore,functions --project kulis-1647d "node tests/sunucu/tekrar-eslesme.cjs"
process.env.FIRESTORE_EMULATOR_HOST="127.0.0.1:8080"; process.env.FIREBASE_AUTH_EMULATOR_HOST="127.0.0.1:9099";
const path=require("path"), admin=require(path.join(__dirname,"../../functions/node_modules/firebase-admin"));
admin.initializeApp({projectId:"kulis-1647d"}); const db=admin.firestore();
const P="kulis-1647d"; const sorun=[]; const k=(ad,ok,not="")=>{console.log((ok?"✅ ":"❌ ")+ad+(not&&!ok?" — "+not:""));if(!ok)sorun.push(ad)};
const bekle=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
  const A="teAliUid000000000000000000a", B="teAyseUid00000000000000000b", X="teYabanciUid00000000000000x", Y="teYeliz0000000000000000000y";
  for(const u of [A,B,X,Y]) await admin.auth().createUser({uid:u,email:u.slice(0,10).toLowerCase()+"@ornek.com",emailVerified:true}).catch(()=>{});
  for(const [u,n,g] of [[A,"ali","Erkek"],[B,"ayse","Kadın"],[X,"yabanci","Erkek"],[Y,"yeliz","Kadın"]]) await db.doc(`users/${u}`).set({n,c:"#8EC5FF",g});
  const tok=async uid=>{const r=await fetch(`http://127.0.0.1:9099/identitytoolkit.googleapis.com/v1/accounts:signInWithCustomToken?key=x`,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({token:await admin.auth().createCustomToken(uid),returnSecureToken:true})});return (await r.json()).idToken};
  const fn=async(ad,uid,data)=>{const h={"Content-Type":"application/json"};if(uid)h.Authorization="Bearer "+await tok(uid);const r=await fetch(`http://127.0.0.1:5001/${P}/europe-west1/${ad}`,{method:"POST",headers:h,body:JSON.stringify({data})});return r.json()};
  const cid=(x,y)=>x<y?x+"_"+y:y+"_"+x, TS=admin.firestore.FieldValue.serverTimestamp();
  const notifs=async(u,from,type)=>(await db.collection(`users/${u}/notifs`).get()).docs.filter(d=>(!from||d.get("from")===from)&&(!type||d.get("type")===type)).length;
  // A ile B eşleşmiş (sohbet açık). B'nin 3 anonim itirafı, A'nın 1 anonim itirafı, Y'nin 1 anonim itirafı var.
  await db.doc(`likes/${A}_${B}`).set({from:A,to:B,pid:null,ts:TS}); await db.doc(`likes/${B}_${A}`).set({from:B,to:A,pid:null,ts:TS});
  await db.doc(`chats/${cid(A,B)}`).set({members:[A,B].sort(),reqBy:A,status:"open",match:true,from:null,last:null,lastBy:A,lastAt:TS});
  const PB=["teB1000000000000001","teB2000000000000002","teB3000000000000003"], PA="teA1000000000000001", PY="teY1000000000000001";
  for(const p of PB){await db.doc(`posts/${p}`).set({anon:true,t:"B'nin anonim itirafı",ts:TS});await db.doc(`anonOwners/${p}`).set({uid:B})}
  await db.doc(`posts/${PA}`).set({anon:true,t:"A'nın anonim itirafı",ts:TS}); await db.doc(`anonOwners/${PA}`).set({uid:A});
  await db.doc(`posts/${PY}`).set({anon:true,t:"Y'nin anonim itirafı",ts:TS}); await db.doc(`anonOwners/${PY}`).set({uid:Y});

  // 1) Eşleş'te gizlenecek itiraflar
  let r=await fn("anonTanidik",A,{}); const sA=new Set((r.result&&r.result.pids)||[]);
  k("A, eşleştiği B'nin bütün anonim itiraflarını gizli listede alıyor",PB.every(p=>sA.has(p)),JSON.stringify(r));
  k("A'nın gizli listesinde eşleşmediği Y'nin itirafı yok",!sA.has(PY)&&!sA.has(PA));
  r=await fn("anonTanidik",B,{}); const sB=new Set((r.result&&r.result.pids)||[]);
  k("B de A'nın anonim itirafını gizli listede alıyor (karşılıklı)",sB.has(PA)&&!PB.some(p=>sB.has(p)),JSON.stringify(r));
  r=await fn("anonTanidik",X,{}); k("Kimseyle eşleşmemiş X için liste boş",r.result&&r.result.pids.length===0,JSON.stringify(r));
  r=await fn("anonTanidik",null,{}); k("Giriş yapmamış listeyi alamaz",!!(r&&r.error));
  r=await fn("anonTanidik",A,{}); k("Listede itirafın sahibi dönmüyor, sadece numaralar",r.result&&Object.keys(r.result).join()==="pids"&&r.result.pids.every(p=>typeof p==="string"));

  // 2) Eşleşmiş A, B'nin başka itiraflarını beğenirse: bildirim yok, yeni kayıt yok
  for(const p of PB){r=await fn("anonBegen",A,{pid:p});}
  await bekle(4000);
  k("Eşleşmiş A'nın beğenileri B'ye 'beğendi' bildirimi göndermiyor",await notifs(B,A,"like")===0);
  k("Eşleşmiş A'nın beğenileri B'ye 'eşleştiniz' bildirimi göndermiyor",await notifs(B,A,"match")===0);
  k("Beğeni kaydı da yazılmadı",!(await db.doc(`anonBegeni/${PB[0]}_${A}`).get()).exists&&r.result&&r.result.tanidik===true,JSON.stringify(r));

  // 3) Eşleşmemiş X, B'nin 3 itirafını art arda beğenirse: tek beğeni bildirimi
  for(const p of PB){r=await fn("anonBegen",X,{pid:p});}
  await bekle(5000);
  k("Eşleşmemiş X'in ilk beğenisi B'ye bildirim olarak gidiyor",await notifs(B,X,"like")>=1);
  k("X'in art arda 3 beğenisinden B'nin listesinde tek bildirim kalıyor",await notifs(B,X,"like")===1,String(await notifs(B,X,"like")));
  k("X'in beğeni kayıtları duruyor (Seni beğenenler bozulmadı)",(await db.doc(`anonBegeni/${PB[2]}_${X}`).get()).exists&&(await db.doc(`users/${B}/anonBegenen/${X}`).get()).exists);

  // 4) Bildirim tekrar kilidi (istemciden gelen çift eşleşme bildirimi dahil)
  const yaz=(to,from,type,text)=>db.collection(`users/${to}/notifs`).add({from,type,text,go:null,ts:TS,read:false});
  await yaz(Y,X,"match","ile eşleştin"); await bekle(1500); await yaz(Y,X,"match","ile eşleştin");
  await bekle(4000); k("Aynı kişiden ikinci 'eşleştiniz' bildirimi silindi",await notifs(Y,X,"match")===1,String(await notifs(Y,X,"match")));
  await Promise.all([yaz(Y,A,"match","ile eşleştin"),yaz(Y,A,"match","ile eşleştin")]);
  await bekle(5000); k("Aynı anda düşen iki eşleşme bildiriminden tam biri kalıyor",await notifs(Y,A,"match")===1,String(await notifs(Y,A,"match")));
  await yaz(Y,X,"cm","yorum yaptı"); await yaz(Y,X,"cm","yorum yaptı");
  await bekle(4000); k("Yorum gibi diğer bildirimlere kilit dokunmuyor",await notifs(Y,X,"cm")===2);
  await yaz(Y,B,"like","beğendi"); await bekle(4000); k("Başka kişiden gelen beğeni etkilenmiyor",await notifs(Y,B,"like")===1);
  // eski bildirim süreyi aşınca yenisi gider: beğenide 6 saat
  const es=await db.collection(`users/${B}/notifs`).where("from","==",X).get();
  for(const d of es.docs) await d.ref.delete();
  await yaz(B,X,"like","beğendi"); await bekle(4000); k("Eski bildirim silinince yeni beğeni yine geliyor",await notifs(B,X,"like")===1);

  console.log(sorun.length?`\n❌ ${sorun.length} sorun`:"\n✅ Hepsi geçti"); process.exit(sorun.length?1:0);
})().catch(e=>{console.error(e);process.exit(1)});
