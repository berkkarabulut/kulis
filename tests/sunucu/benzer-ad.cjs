// Benzer takma ad (31 Aralık 2026, emülatörde): ad alınınca, bırakılınca ve değişince adIz kaydı doğru mu.
// Kullanım (CI): firebase emulators:exec --only auth,firestore,database,functions --project kulis-1647d "node tests/sunucu/benzer-ad.cjs"
process.env.FIRESTORE_EMULATOR_HOST="127.0.0.1:8080";
const path=require("path"), admin=require(path.join(__dirname,"../../functions/node_modules/firebase-admin")); admin.initializeApp({projectId:"kulis-1647d"}); const db=admin.firestore();
const sorun=[], k=(ad,ok,not="")=>{console.log((ok?"✅ ":"❌ ")+ad+(!ok&&not?" — "+not:""));if(!ok)sorun.push(ad)}, uyu=t=>new Promise(r=>setTimeout(r,t));
const A="aylaUid0000000000000000000a", B="mertUid0000000000000000000b";
const bekle=async(id,u)=>{let v;for(let i=0;i<80;i++){const d=await db.doc("adIz/"+id).get();v=d.exists?[...d.data().u].sort().join():"";if(v===[...u].sort().join())return [true];await uyu(250)}return [false,v]};
(async()=>{
  await db.doc("nicks/efedemir").set({uid:A}); k("Ad alınınca kayıt yazılıyor",...await bekle("efedemir",[A]));
  await db.doc("nicks/efedemır").set({uid:B}); k("Eski benzer ad varsa ikisi de listede",...await bekle("efedemir",[A,B]));
  await db.doc("nicks/efedemir").delete(); k("Biri bırakınca öbürü durur",...await bekle("efedemir",[B]));
  await db.doc("nicks/efedemır").delete(); k("İkisi de bırakınca ad boşa çıkar",...await bekle("efedemir",[]));
  await db.doc("nicks/ışık.1").set({uid:A}); k("Noktalı, ı'lı ad",...await bekle("işik.1",[A]));
  await db.doc("nicks/kaya").set({uid:A}); await uyu(3000); k("i ve ı olmayan ada kayıt açılmaz",!(await db.doc("adIz/kaya").get()).exists);
  console.log(sorun.length?`\n${sorun.length} sorun`:"\nHepsi tamam"); process.exit(sorun.length?1:0);
})().catch(e=>{console.error(e);process.exit(1)});
