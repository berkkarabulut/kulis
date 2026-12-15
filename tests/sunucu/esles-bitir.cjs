// Silinen eşleşme (emülatörde): eslesmeBitir + anonBegen / anonBegenTara / anonGeriBegen 30 günlük bekleme kontrolü.
// Kullanım (CI): firebase emulators:exec --only auth,firestore,functions --project kulis-1647d "node tests/sunucu/esles-bitir.cjs"
process.env.FIRESTORE_EMULATOR_HOST="127.0.0.1:8080"; process.env.FIREBASE_AUTH_EMULATOR_HOST="127.0.0.1:9099";
const path=require("path"), admin=require(path.join(__dirname,"../../functions/node_modules/firebase-admin"));
admin.initializeApp({projectId:"kulis-1647d"}); const db=admin.firestore();
const P="kulis-1647d"; const sorun=[]; const k=(ad,ok,not="")=>{console.log((ok?"✅ ":"❌ ")+ad+(not&&!ok?" — "+not:""));if(!ok)sorun.push(ad)};
const var_=async yol=>(await db.doc(yol).get()).exists;
(async()=>{
  const A="esAliUid000000000000000000a", B="esAyseUid00000000000000000b", C="esCanUid000000000000000000c", D="esDenizUid0000000000000000d", X="esYabanciUid00000000000000x";
  for(const u of [A,B,C,D,X]) await admin.auth().createUser({uid:u,email:u.slice(0,10).toLowerCase()+"@ornek.com",emailVerified:true}).catch(()=>{});
  for(const [u,n,g] of [[A,"ali","Erkek"],[B,"ayse","Kadın"],[C,"can","Erkek"],[D,"deniz","Kadın"],[X,"yabanci","Erkek"]]) await db.doc(`users/${u}`).set({n,c:"#8EC5FF",g});
  const tok=async uid=>{const r=await fetch(`http://127.0.0.1:9099/identitytoolkit.googleapis.com/v1/accounts:signInWithCustomToken?key=x`,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({token:await admin.auth().createCustomToken(uid),returnSecureToken:true})});return (await r.json()).idToken};
  const fn=async(ad,uid,data)=>{const h={"Content-Type":"application/json"};if(uid)h.Authorization="Bearer "+await tok(uid);const r=await fetch(`http://127.0.0.1:5001/${P}/europe-west1/${ad}`,{method:"POST",headers:h,body:JSON.stringify({data})});return r.json()};
  const cid=(x,y)=>x<y?x+"_"+y:y+"_"+x, TS=admin.firestore.FieldValue.serverTimestamp();
  // A ile B: karşılıklı beğeniyle eşleşmiş, birkaç mesaj yazmışlar. B'nin anonim itirafı var, A onu da beğenmiş.
  const AB=cid(A,B), PID="esAnonItiraf00000000001";
  await db.doc(`likes/${A}_${B}`).set({from:A,to:B,pid:null,ts:TS}); await db.doc(`likes/${B}_${A}`).set({from:B,to:A,pid:null,ts:TS});
  await db.doc(`posts/${PID}`).set({anon:true,t:"anonim deneme itirafı",cat:"kimse",ts:TS}); await db.doc(`anonOwners/${PID}`).set({uid:B});
  await db.doc(`anonBegeni/${PID}_${A}`).set({ts:TS}); await db.doc(`users/${B}/anonBegenen/${A}`).set({from:A,pid:PID,ts:TS});
  await db.doc(`chats/${AB}`).set({members:[A,B].sort(),reqBy:A,status:"open",match:true,from:null,last:"selam",lastBy:A,lastAt:TS});
  await db.doc(`chats/${AB}/messages/m1`).set({uid:A,t:"selam",ts:TS});
  // C ile D: eşleşme değil, normal mesaj isteği sohbeti
  const CD=cid(C,D); await db.doc(`chats/${CD}`).set({members:[C,D].sort(),reqBy:C,status:"open",match:false,from:null,last:"x",lastBy:C,lastAt:TS});

  let r=await fn("eslesmeBitir",X,{cids:[AB]}); k("Sohbette olmayan biri başkasının eşleşmesini bitiremez",await var_(`chats/${AB}`)&&!(await var_(`eslesBitis/${AB}`)),JSON.stringify(r));
  r=await fn("eslesmeBitir",null,{cids:[AB]}); k("Giriş yapmamış bitiremez",!!(r&&r.error)&&await var_(`chats/${AB}`));
  r=await fn("eslesmeBitir",A,{cids:[AB,"bozuk/id","",AB+"x"]}); k("Eşleşmeyi bitirdi",r.result&&r.result.n===1,JSON.stringify(r));
  const bt=(await db.doc(`eslesBitis/${AB}`).get()).data()||{};
  const kalan=bt.until?bt.until.toMillis()-Date.now():0;
  k("Bekleme kaydı açıldı, 30 gün sürüyor",JSON.stringify(bt.members)===JSON.stringify([A,B].sort())&&bt.by===A&&kalan>29.9*864e5&&kalan<30.1*864e5,JSON.stringify(bt));
  k("Sohbet iki taraftan da silindi",!(await var_(`chats/${AB}`)));
  k("Mesajlar Firebase'de duruyor (sohbet geçmişi silinmiyor)",await var_(`chats/${AB}/messages/m1`));
  k("İki yöndeki beğeniler silindi",!(await var_(`likes/${A}_${B}`))&&!(await var_(`likes/${B}_${A}`)));
  k("Anonim itirafa olan beğeni ve 'seni beğenenler' kaydı silindi",!(await var_(`anonBegeni/${PID}_${A}`))&&!(await var_(`users/${B}/anonBegenen/${A}`)));
  const bildirim=await db.collection(`users/${B}/notifs`).get(); k("Karşı tarafa bildirim gitmedi",bildirim.empty);

  // günlük tarama ve anonim beğeni eşleşmeyi geri getiremez
  await db.doc(`likes/${B}_${A}`).set({from:B,to:A,pid:null,ts:TS}); // eski sürüm uygulamadan kalan bir beğeni olsa bile
  r=await fn("anonBegen",A,{pid:PID}); k("Bekleme sürerken anonim itirafı beğenmek eşleşme açmıyor",!(await var_(`chats/${AB}`))&&!(await var_(`anonBegeni/${PID}_${A}`)),JSON.stringify(r));
  k("Bekleme sürerken anonim beğeni bildirimi de gitmiyor",(await db.collection(`users/${B}/notifs`).get()).empty);
  await db.doc(`anonBegeni/${PID}_${A}`).set({ts:TS}); // eski kalıntı
  r=await fn("anonBegenTara",B,{}); k("Günlük tarama bekleme sürerken eşleşmeyi geri getirmiyor",!(await var_(`chats/${AB}`))&&r.result&&r.result.eslesti===0,JSON.stringify(r));
  await db.doc(`users/${B}/anonBegenen/${A}`).set({from:A,pid:PID,ts:TS}); await db.doc(`likes/${A}_${B}`).delete().catch(()=>{});
  r=await fn("anonGeriBegen",B,{from:A}); k("'Seni beğenenler'den geri beğenmek bekleme sürerken eşleşme açmıyor",!(await var_(`chats/${AB}`))&&r.result&&r.result.cid===null,JSON.stringify(r));

  // süre dolunca normal
  await db.doc(`eslesBitis/${AB}`).update({until:admin.firestore.Timestamp.fromMillis(Date.now()-1000)});
  await db.doc(`users/${B}/anonBegenen/${A}`).set({from:A,pid:PID,ts:TS});
  r=await fn("anonGeriBegen",B,{from:A}); k("30 gün dolunca geri beğenince yeniden eşleşiyor",r.result&&r.result.cid===AB&&await var_(`chats/${AB}`),JSON.stringify(r));

  // eşleşme olmayan sohbet: eskisi gibi sadece silinir, bekleme yok
  r=await fn("eslesmeBitir",C,{cids:[CD]}); k("Normal sohbet silinir, bekleme kaydı açılmaz",!(await var_(`chats/${CD}`))&&!(await var_(`eslesBitis/${CD}`)),JSON.stringify(r));
  // ---- 13 Aralık 2026 öncesi silinen eşleşmeler (bekleme kaydı yok, beğeniler duruyor): geri açılmamalı ----
  const E="esEsraUid00000000000000000e", F="esFeritUid0000000000000000f", G="esGulUid000000000000000000g", H="esHakanUid0000000000000000h", I="esIpekUid00000000000000000i", J="esJaleUid00000000000000000j", K="esKeremUid0000000000000000k";
  for(const u of [E,F,G,H,I,J,K]) await admin.auth().createUser({uid:u,email:u.slice(0,10).toLowerCase()+"@ornek.com",emailVerified:true}).catch(()=>{});
  for(const [u,n,g] of [[E,"esra","Kadın"],[F,"ferit","Erkek"],[G,"gul","Kadın"],[H,"hakan","Erkek"],[I,"ipek","Kadın"],[J,"jale","Kadın"],[K,"kerem","Erkek"]]) await db.doc(`users/${u}`).set({n,c:"#8EC5FF",g});
  // 1) günlük tarama: E, F'nin anonim itirafını beğenmiş; ikisi eskiden eşleşmiş (karşılıklı beğeni), sohbeti silinmiş
  const EF=cid(E,F), PF="esAnonItiraf00000000002";
  await db.doc(`posts/${PF}`).set({anon:true,t:"F'nin anonim itirafı",cat:"kimse",ts:TS}); await db.doc(`anonOwners/${PF}`).set({uid:F});
  await db.doc(`likes/${E}_${F}`).set({from:E,to:F,pid:null,ts:TS}); await db.doc(`likes/${F}_${E}`).set({from:F,to:E,pid:null,ts:TS});
  await db.doc(`anonBegeni/${PF}_${E}`).set({ts:TS});
  r=await fn("anonBegenTara",F,{}); k("Eski silinmiş eşleşmeyi günlük tarama geri açmıyor",!(await var_(`chats/${EF}`))&&r.result&&r.result.eslesti===0,JSON.stringify(r));
  k("Eski silinmiş eşleşme 30 gün beklemeye alındı ve beğeniler silindi",await var_(`eslesBitis/${EF}`)&&!(await var_(`likes/${E}_${F}`))&&!(await var_(`likes/${F}_${E}`))&&!(await var_(`anonBegeni/${PF}_${E}`)));
  k("Eski eşleşme için kimseye bildirim gitmedi",(await db.collection(`users/${E}/notifs`).get()).empty&&(await db.collection(`users/${F}/notifs`).get()).empty);
  // 2) açılışta günde bir: G ile H eski eşleşme (sohbet yok) -> kapanır; G ile K sohbeti duran eşleşme -> dokunulmaz; G->J tek yönlü beğeni -> dokunulmaz
  const GH=cid(G,H), GK=cid(G,K), GJ=cid(G,J);
  await db.doc(`likes/${G}_${H}`).set({from:G,to:H,pid:null,ts:TS}); await db.doc(`likes/${H}_${G}`).set({from:H,to:G,pid:null,ts:TS});
  await db.doc(`likes/${G}_${K}`).set({from:G,to:K,pid:null,ts:TS}); await db.doc(`likes/${K}_${G}`).set({from:K,to:G,pid:null,ts:TS});
  await db.doc(`chats/${GK}`).set({members:[G,K].sort(),reqBy:G,status:"open",match:true,from:null,last:null,lastBy:G,lastAt:TS});
  await db.doc(`likes/${G}_${J}`).set({from:G,to:J,pid:null,ts:TS});
  r=await fn("bitenEslesmeler",G,{}); k("Açılış taraması eski silinmiş eşleşmeyi kapattı",r.result&&r.result.kapandi===1&&await var_(`eslesBitis/${GH}`)&&!(await var_(`likes/${H}_${G}`)),JSON.stringify(r));
  k("Sohbeti duran eşleşmeye dokunulmadı",await var_(`chats/${GK}`)&&await var_(`likes/${K}_${G}`)&&!(await var_(`eslesBitis/${GK}`)));
  k("Tek yönlü beğeniye dokunulmadı",await var_(`likes/${G}_${J}`)&&!(await var_(`eslesBitis/${GJ}`)));
  r=await fn("bitenEslesmeler",null,{}); k("Giriş yapmamış açılış taramasını çalıştıramaz",!!(r&&r.error));
  // 3) anonim beğeni: I, J'nin anonim itirafını beğeniyor; ikisi eskiden eşleşmiş, sohbet silinmiş -> eşleşme açılmaz
  const IJ=cid(I,J), PJ="esAnonItiraf00000000003";
  await db.doc(`posts/${PJ}`).set({anon:true,t:"J'nin anonim itirafı",cat:"kimse",ts:TS}); await db.doc(`anonOwners/${PJ}`).set({uid:J});
  await db.doc(`likes/${I}_${J}`).set({from:I,to:J,pid:null,ts:TS}); await db.doc(`likes/${J}_${I}`).set({from:J,to:I,pid:null,ts:TS});
  r=await fn("anonBegen",I,{pid:PJ}); k("Eski eşleşmede anonim beğeni eşleşmeyi geri açmıyor",!(await var_(`chats/${IJ}`))&&await var_(`eslesBitis/${IJ}`),JSON.stringify(r));
  // 4) yeni, normal eşleşme hâlâ çalışıyor: K, J'nin anonim itirafını beğeniyor, J de K'yı beğenmişti (K'nın J'ye eski beğenisi yok)
  await db.doc(`likes/${J}_${K}`).set({from:J,to:K,pid:null,ts:TS});
  r=await fn("anonBegen",K,{pid:PJ}); k("Yazar önceden beğenmiş olsa da anonim beğeni kendiliğinden eşleşme açmıyor (kimlik gizli kalıyor)",r.result&&!r.result.cid&&!r.result.uid&&!(await var_(`chats/${cid(J,K)}`)),JSON.stringify(r));
  k("Beğeni yazarın 'Seni beğenenler' listesine düştü",await var_(`users/${J}/anonBegenen/${K}`));
  r=await fn("anonBegenTara",J,{}); k("Günlük tarama da eşleşme açmıyor",r.result&&r.result.eslesti===0&&!(await var_(`chats/${cid(J,K)}`)),JSON.stringify(r));
  r=await fn("anonGeriBegen",J,{from:K}); k("Yazar geri beğenince eşleşme açılıyor",r.result&&r.result.cid===cid(J,K)&&await var_(`chats/${cid(J,K)}`),JSON.stringify(r));
  // eski kayıt taşıma: sahip önceden beğenmiş + eski anonBegeni kaydı -> tarama sadece listeye taşır
  const L2=("esL2"+"0".repeat(30)).slice(0,27), PL="esAnonItiraf00000000004";
  await admin.auth().createUser({uid:L2,email:"l2@ornek.com",emailVerified:true}).catch(()=>{}); await db.doc(`users/${L2}`).set({n:"l2",g:"Erkek"});
  await db.doc(`posts/${PL}`).set({anon:true,t:"J'nin ikinci anonim itirafı",cat:"kimse",ts:TS}); await db.doc(`anonOwners/${PL}`).set({uid:J});
  await db.doc(`likes/${J}_${L2}`).set({from:J,to:L2,pid:null,ts:TS}); await db.doc(`anonBegeni/${PL}_${L2}`).set({ts:TS});
  r=await fn("anonBegenTara",J,{}); k("Eski anonim beğeni taramada eşleşmeye dönmüyor, listeye taşınıyor",r.result&&r.result.eslesti===0&&!(await var_(`chats/${cid(J,L2)}`))&&await var_(`users/${J}/anonBegenen/${L2}`),JSON.stringify(r));

  console.log(sorun.length?"SORUN: "+sorun.length:"HEPSİ TEMİZ"); process.exit(sorun.length?1:0);
})().catch(e=>{console.error(e);process.exit(2)});
