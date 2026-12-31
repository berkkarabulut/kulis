// İtirafını silen üyenin kilidi (27 Aralık 2026, emülatörde): silince itirafDurum/{uid} yazılıyor, yeni itiraf yazınca kalkıyor mu; anonim itiraf sayılıyor mu;
// kilitli kişi Eşleş süzgecinden düşüyor, geri beğeniyle eşleşme açılmıyor mu; ekip, askıdaki ve hiç yazmamış üye kilitlenmiyor mu; hesap silinince kayıt kalıyor mu.
// Kullanım (CI): firebase emulators:exec --only auth,firestore,database,functions --project kulis-1647d "node tests/sunucu/itiraf-durum.cjs"
process.env.FIRESTORE_EMULATOR_HOST="127.0.0.1:8080"; process.env.FIREBASE_AUTH_EMULATOR_HOST="127.0.0.1:9099"; process.env.FIREBASE_DATABASE_EMULATOR_HOST="127.0.0.1:9000";
const path=require("path"), admin=require(path.join(__dirname,"../../functions/node_modules/firebase-admin"));
admin.initializeApp({projectId:"kulis-1647d",databaseURL:"https://kulis-1647d-default-rtdb.europe-west1.firebasedatabase.app"}); const db=admin.firestore();
const P="kulis-1647d", sorun=[], k=(ad,ok,not="")=>{console.log((ok?"✅ ":"❌ ")+ad+(not&&!ok?" — "+not:""));if(!ok)sorun.push(ad)}, uyu=t=>new Promise(r=>setTimeout(r,t));
(async()=>{
  const A="aylaUid0000000000000000000a", B="mertUid0000000000000000000b", E="ekipUid0000000000000000000e", S="askiUid0000000000000000000s", H="hicUid00000000000000000000h";
  await db.doc("config/mods").set({uids:[E]});
  for(const u of [A,B,E,S,H]){await admin.auth().createUser({uid:u,email:u.slice(0,7).toLowerCase()+"@ornek.com",emailVerified:true}).catch(()=>{});await db.doc(`users/${u}`).set({n:u.slice(0,6),g:u===A?"Kadın":"Erkek"});await db.doc(`users/${u}/private/info`).set({b:{d:1,m:1,y:1996}})}
  const tok=async uid=>{const r=await fetch(`http://127.0.0.1:9099/identitytoolkit.googleapis.com/v1/accounts:signInWithCustomToken?key=x`,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({token:await admin.auth().createCustomToken(uid),returnSecureToken:true})});return (await r.json()).idToken};
  const fn=async(ad,uid,data)=>{const r=await fetch(`http://127.0.0.1:5001/${P}/europe-west1/${ad}`,{method:"POST",headers:{"Content-Type":"application/json",Authorization:"Bearer "+await tok(uid)},body:JSON.stringify({data:data||{}})});return r.json()};
  const kilit=async u=>(await db.doc(`itirafDurum/${u}`).get()).exists, listede=async u=>!!((await db.doc("itirafDurum/_liste").get()).get("l")||{})[u], olana=async(u,ist)=>{for(let i=0;i<80;i++){if(await kilit(u)===ist&&await listede(u)===ist)return true;await uyu(250)}return false};
  const yaz=(id,u,anon)=>{const b=db.batch();b.set(db.doc("posts/"+id),{uid:anon?"anon":u,...(anon?{anon:true}:{}),t:"deneme itirafı metni",cat:"kimse",r:{},cm:0,ts:admin.firestore.Timestamp.now()});if(anon){b.set(db.doc("anonOwners/"+id),{uid:u});b.set(db.doc(`users/${u}/anon/${id}`),{ts:1})}return b.commit()}, sil=id=>db.doc("posts/"+id).delete();
  await yaz("pA00000000000001",A); await yaz("pA00000000000002",A,true); await yaz("pB00000000000001",B); await uyu(3000);
  k("İtirafı olan kilitlenmiyor",!(await kilit(A)));
  await sil("pA00000000000001"); await uyu(5000); k("Adlısını silince anonimi durduğu için kilit yok",!(await kilit(A)));
  await sil("pA00000000000002"); k("Son itirafı (anonim) silinince kilit geliyor",await olana(A,true));
  await uyu(31000); /* eslesYas listeyi 30 sn bellekte tutar */ let r=await fn("eslesYas",B,{uids:[A,H]}); k("Kilitli kişi Eşleş ve Uyumlu kişiler süzgecinden düşüyor, diğeri kalıyor",r.result&&r.result.u[A]===false&&r.result.u[H]===true,JSON.stringify(r));
  await db.doc(`users/${B}/anonBegenen/${A}`).set({from:A,pid:"pB00000000000001",ts:1}); await db.doc(`users/${A}/anonBegenen/${B}`).set({from:B,pid:"x",ts:1});
  r=await fn("anonGeriBegen",B,{from:A}); k("Kilitli kişinin eski beğenisi geri beğenilince eşleşme açılmıyor",!!r.error&&!(await db.doc(`chats/${[A,B].sort().join("_")}`).get()).exists,JSON.stringify(r));
  r=await fn("anonGeriBegen",A,{from:B}); k("Kilitli kişi de geri beğenemiyor",!!r.error,JSON.stringify(r));
  k("Eski beğeni silinmiyor",(await db.doc(`users/${B}/anonBegenen/${A}`).get()).exists);
  await yaz("pB00000000000002",B,true); r=await fn("anonBegen",A,{pid:"pB00000000000002"}); k("Kilitli kişi anonim itirafı beğenemiyor",!!r.error,JSON.stringify(r));
  await yaz("pA00000000000003",A,true); k("Yeni itiraf (anonim) yazınca kilit kalkıyor",await olana(A,false));
  r=await fn("anonGeriBegen",B,{from:A}); k("Kilit kalkınca eşleşme açılıyor",!!(r.result&&r.result.cid),JSON.stringify(r));
  await sil("pA00000000000003"); await olana(A,true); await yaz("pA00000000000004",A); k("Adıyla yazınca da kilit kalkıyor",await olana(A,false));
  for(let i=0;i<4;i++){await sil("pA00000000000004");await yaz("pA00000000000004",A)} await uyu(9000); k("Peş peşe sil-yaz: son durum açık",!(await kilit(A)));
  await yaz("pE00000000000001",E); await sil("pE00000000000001"); await yaz("pS00000000000001",S); await db.doc(`users/${S}`).update({askida:true}); await sil("pS00000000000001"); await uyu(6000);
  k("Ekip kilitlenmiyor",!(await kilit(E))); k("Askıdaki hesap kilitlenmiyor",!(await kilit(S))); k("Hiç yazmamış üyeye kayıt yazılmıyor",!(await kilit(H)));
  await sil("pA00000000000004"); await olana(A,true); await db.doc(`users/${A}`).delete(); k("Hesap silinince kilit kaydı da gidiyor",await olana(A,false));
  // --- Hiç yazmamış ya da hesabını silip dönmüş üye (31 Aralık 2026) ---
  const Y=async()=>(await db.doc("itirafDurum/_liste").get()).get("y"), hicMi=async u=>!!((await Y())||{})[u]&&(await db.doc(`itirafDurum/${u}`).get()).get("hic")===true, bekleHic=async(u,ist)=>{for(let i=0;i<80;i++){if(await hicMi(u)===ist&&(ist||!(await kilit(u))))return true;await uyu(250)}return false};
  const uye=u=>db.doc(`users/${u}`).set({n:u.slice(0,6),g:"Erkek",createdAt:admin.firestore.Timestamp.now()});
  k("Kurulum yapılmadan hiç yazmayan kısmı kapalı",(await Y())===undefined,JSON.stringify(await Y()));
  await db.doc("itirafDurum/_liste").update({y:{}});
  const N="yeniUid0000000000000000000n", M="modaUid0000000000000000000m", R1="resmUid0000000000000000000r";
  await admin.auth().createUser({uid:N,email:"yeni@ornek.com",emailVerified:true}); await db.doc(`users/${N}/private/info`).set({b:{d:1,m:1,y:1996}}); await uye(N);
  k("Yeni üye itiraf yazana kadar kilitli (hic)",await bekleHic(N,true)); k("Hiç yazmayan 'silen' listesinde değil",!(await listede(N)));
  await uyu(31000); r=await fn("eslesYas",B,{uids:[N]}); k("Hiç yazmayan başkalarına görünmeye devam ediyor",r.result&&r.result.u[N]===true,JSON.stringify(r));
  r=await fn("anonBegen",N,{pid:"pB00000000000002"}); k("Hiç yazmayan anonim itirafı beğenemiyor",!!r.error&&r.error.message==="itirafsiz",JSON.stringify(r));
  r=await fn("superBegen",N,{to:B}); k("Hiç yazmayan süper beğeni atamıyor",!!r.error&&r.error.message==="itirafsiz",JSON.stringify(r));
  await yaz("pN00000000000001",N,true); k("İlk itirafını (anonim) yazınca açılıyor",await bekleHic(N,false));
  // xalıd hâli: itiraf yazmış, hesabını silmiş, aynı hesapla yeniden üye olmuş; eski itirafının izi (anon listesi, postAt) duruyor
  await db.doc(`users/${N}/meta/rl`).set({postAt:admin.firestore.Timestamp.now()}); await sil("pN00000000000001"); await db.doc(`users/${N}`).delete(); await uyu(6000); k("Hesap silinince kayıt kalmıyor",!(await kilit(N))&&!(await hicMi(N)));
  await uye(N); k("Hesabını silip dönen, eski izi dursa da kilitli",await bekleHic(N,true));
  await db.doc(`users/${N}`).delete(); await uye(N); await uyu(9000); k("Silip hemen dönenin kilidi de yerinde",await bekleHic(N,true));
  await db.doc("config/mods").set({uids:[E,N]}); k("Ekibe alınan açılıyor",await bekleHic(N,false));
  await db.doc("config/mods").set({uids:[E]}); k("Ekipten çıkan, itirafı yoksa yeniden kilitleniyor",await bekleHic(N,true));
  await yaz("pN00000000000002",N); k("Adıyla yazınca açılıyor",await bekleHic(N,false)); await sil("pN00000000000002"); k("Sonra silerse 'silen' kilidi geliyor",await olana(N,true)&&!(await hicMi(N)));
  await uye(M); await yaz("pM00000000000001",M); await uyu(6000); k("Üye olup hemen yazan kilitli kalmıyor",await bekleHic(M,false));
  await db.doc(`users/${M}`).update({askida:true}); await sil("pM00000000000001"); k("Askıdayken itirafı kalmayan, dönünce mesaj atamasın diye kilitleniyor",await bekleHic(M,true));
  await db.doc(`users/${R1}`).set({n:"resmi",resmi:true}); await uyu(5000); k("Resmi hesap kilitlenmiyor",!(await kilit(R1)));
  console.log(sorun.length?"SORUN: "+sorun.length:"HEPSİ TEMİZ"); process.exit(sorun.length?1:0);
})().catch(e=>{console.error(e);process.exit(2)});
