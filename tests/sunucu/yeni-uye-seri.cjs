// Yeni üye tanıtım serisi (emülatörde): hangi gün kime ne gider, kime gitmez, ikinci kez gitmez.
// firebase emulators:exec --only auth,firestore --project kulis-1647d "node tests/sunucu/yeni-uye-seri.cjs"
process.env.FIRESTORE_EMULATOR_HOST="127.0.0.1:8080"; process.env.FIREBASE_AUTH_EMULATOR_HOST="127.0.0.1:9099";
process.env.GCLOUD_PROJECT="kulis-1647d"; process.env.FIREBASE_CONFIG=JSON.stringify({projectId:"kulis-1647d"});
const G=864e5, simdi=Date.now(), TR=t=>Math.floor((t+3*36e5)/G);
process.env.TANITIM_BAS_TEST=String(simdi-7.5*G);
process.env.REELS_GUN_TEST=new Date(simdi+3*36e5).toISOString().slice(0,10);
const path=require("path"), F=require(path.join(__dirname,"../../functions/index.js"));
const admin=require(path.join(__dirname,"../../functions/node_modules/firebase-admin")); const db=admin.firestore();
const sorun=[]; const k=(ad,ok,not="")=>{console.log((ok?"✅ ":"❌ ")+ad+(not&&!ok?" — "+not:""));if(!ok)sorun.push(ad)};
// n gün önceki TAKVİM gününün öğleni: testin çalıştığı saat sonucu değiştirmesin
const gunOnce=n=>admin.firestore.Timestamp.fromMillis((TR(simdi)-n)*G-3*36e5+(n?12*36e5:0));
const AND="kulis-app Mozilla/5.0 (Linux; Android 14)", IOS="kulis-app Mozilla/5.0 (iPhone; CPU iPhone OS 18_0)", WEB="Mozilla/5.0 (Linux; Android 14) Chrome";
const mk=async(uid,n,ua,ek={})=>{await db.doc(`users/${uid}`).set({n:uid.slice(0,8),g:"Kadın",createdAt:gunOnce(n),...ek});if(ua)await db.doc(`users/${uid}/push/tok${uid}`).set({ua})};
const al=async uid=>(await db.collection(`users/${uid}/notifs`).get()).docs.map(d=>d.data());
(async()=>{
  const u=x=>("tn"+x).padEnd(24,"0");
  await mk(u("gun0"),0,AND); await mk(u("gun1"),1,AND); await mk(u("gun2"),2,WEB); await mk(u("gun3and"),3,AND); await mk(u("gun3ios"),3,IOS);
  await mk(u("gun3web"),3,WEB); await mk(u("gun3yok"),3,null); await mk(u("gun5"),5,AND); await mk(u("gun5tik"),5,AND); await mk(u("gun7"),7,AND);
  await mk(u("eski"),8,AND); await mk(u("ban"),1,AND); await mk(u("askida"),1,AND,{askida:true}); await mk(u("guest"),1,AND,{guest:true});
  await db.doc(`bans/${u("ban")}`).set({by:"x",reason:"x"});
  // Instagram'a geçen üye: gerçek fonksiyon üzerinden
  await F.tanitimTik.run({auth:{uid:u("gun5tik"),token:{}},data:{}});
  k("Instagram'a geçiş kaydedildi",!!((await db.doc(`tanitim/${u("gun5tik")}`).get()).data()||{}).igTik);
  let red=false;try{await F.tanitimTik.run({data:{}})}catch(e){red=true}k("Girişsiz geçiş kaydı reddediliyor",red);
  await db.doc("config/genel").set({yeniUyeSeri:false}); await F.yeniUyeSeri.run({});
  k("Kapatma ayarı çalışıyor",(await al(u("gun1"))).length===0);
  await db.doc("config/genel").set({yeniUyeSeri:true}); await F.yeniUyeSeri.run({});
  const bek={gun0:"",gun1:"ig",gun2:"ig",gun3and:"puan",gun3ios:"",gun3web:"",gun3yok:"",gun5:"ig",gun5tik:"",gun7:"",eski:"",ban:"",askida:"",guest:""};
  for(const [a,t] of Object.entries(bek)){const l=await al(u(a));k(`${a}: ${t||"hiçbir şey"}`,t?l.length===1&&l[0].type===t:l.length===0,JSON.stringify(l.map(x=>x.type)))}
  const a1=(await al(u("gun1")))[0],a5=(await al(u("gun5")))[0];
  k("1. ve 5. gün metinleri farklı",a1.text!==a5.text);
  k("Bildirim okunmamış, tarihli, metni 180 karakterden kısa",a1.read===false&&!!a1.ts&&a1.text.length<180&&a5.text.length<180);
  await F.yeniUyeSeri.run({});
  k("İkinci çalışmada tekrar gitmedi",(await al(u("gun1"))).length===1&&(await al(u("gun3and"))).length===1&&(await al(u("gun5"))).length===1);
  // aynı üye ilerleyen günlerde: 1 → 3 → 5
  const y=u("yol");await mk(y,1,AND);await F.yeniUyeSeri.run({});await db.doc(`users/${y}`).update({createdAt:gunOnce(3)});await F.yeniUyeSeri.run({});
  await db.doc(`users/${y}`).update({createdAt:gunOnce(5)});await F.yeniUyeSeri.run({});await db.doc(`users/${y}`).update({createdAt:gunOnce(6)});await F.yeniUyeSeri.run({});
  const yl=(await al(y)).map(x=>x.type).sort().join();k("Bir üye toplam 3 bildirim alıyor: 2 Instagram, 1 puanlama",yl==="ig,ig,puan",yl);
  // tek seferlik Reels duyurusu: sadece seriden önceki üyeler, bir kez
  await db.doc("config/genel").set({reelsDuyuru:false});await F.reelsDuyuru.run({});k("Reels duyurusu kapatılabiliyor",(await al(u("eski"))).length===0);
  await db.doc("config/genel").set({});const once=(await al(u("gun1"))).length;await mk(u("eskiban"),9,AND);await db.doc(`bans/${u("eskiban")}`).set({by:"x",reason:"x"});
  await F.reelsDuyuru.run({});await F.reelsDuyuru.run({});const e=await al(u("eski"));
  k("Eski üyeye bir kez gitti, iki kez çalışsa da",e.length===1&&e[0].type==="ig",JSON.stringify(e.map(x=>x.type)));
  k("Yeni üyeye ve banlıya gitmedi",(await al(u("gun1"))).length===once&&(await al(u("eskiban"))).length===0);
  console.log(sorun.length?`\n❌ ${sorun.length} sorun`:"\n✅ Hepsi geçti");process.exit(sorun.length?1:0);
})().catch(e=>{console.error(e);process.exit(1)});
