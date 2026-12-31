// Yılbaşı bildirimi (31 Aralık 2026 20:30) ve o akşamın 21:00 sorusu, emülatörde. Canlı veriye dokunmaz.
// firebase emulators:exec --only auth,firestore --project kulis-1647d "node tests/sunucu/yilbasi.cjs"
process.env.FIRESTORE_EMULATOR_HOST="127.0.0.1:8080"; process.env.FIREBASE_AUTH_EMULATOR_HOST="127.0.0.1:9099";
process.env.GCLOUD_PROJECT="kulis-1647d"; process.env.FIREBASE_CONFIG=JSON.stringify({projectId:"kulis-1647d"}); process.env.YILBASI_TEST="1";
const path=require("path"), F=require(path.join(__dirname,"../../functions/index.js"));
const admin=require(path.join(__dirname,"../../functions/node_modules/firebase-admin")), db=admin.firestore();
const sorun=[]; const k=(ad,ok,not="")=>{console.log((ok?"✅ ":"❌ ")+ad+(not&&!ok?" — "+not:""));if(!ok)sorun.push(ad)};
const u=x=>("yb"+x).padEnd(24,"0"), al=async x=>(await db.collection(`users/${u(x)}/notifs`).get()).docs.map(d=>d.data());
(async()=>{
  for(const [x,ek] of [["ayse",{}],["mert",{}],["ban",{}],["askida",{askida:true}],["misafir",{guest:true}],["resmi",{resmi:true}]])await db.doc(`users/${u(x)}`).set({n:x,g:"Kadın",...ek});
  await db.doc(`bans/${u("ban")}`).set({by:"x",reason:"x"}); await db.doc(`users/${u("ayse")}/push/t1`).set({ua:"x"});
  const say=async t=>Object.fromEntries(await Promise.all(["ayse","mert","ban","askida","misafir","resmi"].map(async x=>[x,(await al(x)).filter(z=>z.type===t).length])));
  await db.doc("config/genel").set({yilbasi:false}); await F.yilbasiKutlama.run({}); k("Kapatılabiliyor",Object.values(await say("duyuru")).every(x=>!x));
  await db.doc("config/genel").set({}); await F.yilbasiKutlama.run({}); await F.yilbasiKutlama.run({}); const s=await say("duyuru");
  k("Her üyeye bir kez, bildirimi kapalı olana da uygulama içinde",s.ayse===1&&s.mert===1,JSON.stringify(s)); k("Banlı, askıdaki, misafir ve resmî hesap almıyor",!s.ban&&!s.askida&&!s.misafir&&!s.resmi,JSON.stringify(s));
  const n=(await al("ayse"))[0]; k("Telefon metni 180 karakteri geçmiyor, uzunu uygulamada tam",n.tel.length<=180&&n.tel.endsWith("perde açılıyor.")&&n.text.length>300&&n.bas.length<=60&&/^Mutlu yıllar/.test(n.bas),n.tel.length+"/"+n.bas.length);
  k("Kaç kişiye gittiği yazılıyor",(await db.doc("tanitim/_yilbasi20261231").get()).get("gitti")===2);
  // 21:00: o akşam özel soru, başka akşam her zamanki metin
  const D=Date, git=async t=>{const f=D.parse(t)-D.now();global.Date=class extends D{constructor(...a){a.length?super(...a):super(D.now()+f)}static now(){return D.now()+f}};try{await F.kulisSaati.run({})}finally{global.Date=D}};
  await git("2026-12-31T21:00:00+03:00"); let q=(await al("ayse")).filter(z=>z.type==="kulissaati"); k("31 Aralık 21:00: yılın son sorusu",q.length===1&&q[0].bas==="Yılın son sorusu"&&/geride bırakmak/.test(q[0].text),JSON.stringify(q));
  await git("2027-01-01T21:00:00+03:00"); q=(await al("ayse")).filter(z=>z.type==="kulissaati"&&!z.bas); k("1 Ocak 21:00: her zamanki Kulis Saati",q.length===1&&!/geride/.test(q[0].text),JSON.stringify(q));
  console.log(sorun.length?"SORUN: "+sorun.length:"HEPSİ TEMİZ"); process.exit(sorun.length?1:0);
})().catch(e=>{console.error(e);process.exit(2)});
// son: 31 Aralık 2026
