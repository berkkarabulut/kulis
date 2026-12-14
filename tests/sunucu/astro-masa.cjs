// Astrolog masası (emülatörde): her sabah 10:00 bildirimi kime gider, kime gitmez.
// Kullanım (CI): firebase emulators:exec --only auth,firestore,functions --project kulis-1647d "node tests/sunucu/astro-masa.cjs"
process.env.FIRESTORE_EMULATOR_HOST="127.0.0.1:8080"; process.env.FIREBASE_AUTH_EMULATOR_HOST="127.0.0.1:9099";
process.env.GCLOUD_PROJECT="kulis-1647d"; process.env.FIREBASE_CONFIG=JSON.stringify({projectId:"kulis-1647d"});
const path=require("path"), F=require(path.join(__dirname,"../../functions/index.js"));
const admin=require(path.join(__dirname,"../../functions/node_modules/firebase-admin")); const db=admin.firestore();
const sorun=[]; const k=(ad,ok,not="")=>{console.log((ok?"✅ ":"❌ ")+ad+(not&&!ok?" — "+not:""));if(!ok)sorun.push(ad)};
const say=async uid=>(await db.collection(`users/${uid}/notifs`).where("type","==","astromasa").get()).size;
(async()=>{
  const [ACIK,BEKL,YAKIN,ESKI,BAN,PUSHYOK]=["amAcik","amBekl","amYakin","amEski","amBan","amPushYok"].map(x=>(x+"0".repeat(28)).slice(0,28));
  for(const u of [ACIK,BEKL,YAKIN,ESKI,BAN,PUSHYOK]) await db.doc(`users/${u}`).set({n:u.slice(0,8),s:"koc",g:"Kadın"});
  for(const u of [ACIK,BEKL,YAKIN,ESKI,BAN]) await db.doc(`users/${u}/push/tok1`).set({t:"x",ts:Date.now()});
  await db.collection("astro").add({uid:BEKL,durum:"bekl",ts:new Date(Date.now()-3*864e5),metin:"x"});
  await db.collection("astro").add({uid:YAKIN,durum:"cevap",ts:new Date(),metin:"x"});
  await db.doc(`astroGun/${YAKIN}`).set({gun:new Date(Date.now()+3*3600e3).toISOString().slice(0,10)});
  await db.doc(`astroGun/${ESKI}`).set({gun:"2000-01-01"});
  await db.collection("astro").add({uid:ESKI,durum:"kapali",ts:new Date(Date.now()-5*864e5),metin:"x"});
  await db.doc(`bans/${BAN}`).set({by:"x",reason:"x"});
  await F.astroMasa.run({});
  k("Bildirimi açık, sorusu olmayan üyeye gider",await say(ACIK)===1);
  k("Eski sorusu kapanmış üyeye de gider",await say(ESKI)===1);
  k("Cevap bekleyen sorusu olana gitmez",await say(BEKL)===0);
  k("Bugünkü soru hakkını kullanmış olana gitmez",await say(YAKIN)===0);
  k("Banlıya gitmez",await say(BAN)===0);
  k("Bildirimi kapalıya (push yok) gitmez",await say(PUSHYOK)===0);
  const n=(await db.collection(`users/${ACIK}/notifs`).where("type","==","astromasa").get()).docs[0].data();
  k("Bildirim metni ve alanları doğru",/Astrolog|astrolog|Yıldız|masa/.test(n.text)&&n.read===false&&n.go===null,JSON.stringify(n));
  await db.doc("config/genel").set({astroMasa:false},{merge:true});
  await F.astroMasa.run({});
  k("Panelden kapatılınca kimseye gitmez",await say(ACIK)===1);
  console.log(sorun.length?`\n${sorun.length} sorun`:"\nHepsi geçti");process.exit(sorun.length?1:0);
})().catch(e=>{console.error(e);process.exit(1)});
