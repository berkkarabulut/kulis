// Kadın üyeleri koruyan işler (24 Aralık 2026, emülatörde): reddedilen istek 30 gün bekliyor mu, 2 farklı kadın engelleyince ekibe düşüyor mu,
// 3 gün sonraki soru ve kadınlara giden duyuru doğru kişilere, bir kez gidiyor mu. Canlı veriye dokunmaz.
// firebase emulators:exec --only auth,firestore --project kulis-1647d "node tests/sunucu/kadin.cjs"
process.env.FIRESTORE_EMULATOR_HOST="127.0.0.1:8080"; process.env.FIREBASE_AUTH_EMULATOR_HOST="127.0.0.1:9099";
process.env.GCLOUD_PROJECT="kulis-1647d"; process.env.FIREBASE_CONFIG=JSON.stringify({projectId:"kulis-1647d"});
const G=864e5, simdi=Date.now(); process.env.KADIN_GUN_TEST=new Date(simdi+3*36e5).toISOString().slice(0,10);
const path=require("path"), F=require(path.join(__dirname,"../../functions/index.js"));
const admin=require(path.join(__dirname,"../../functions/node_modules/firebase-admin")), db=admin.firestore(), {Timestamp:TS}=require(path.join(__dirname,"../../functions/node_modules/firebase-admin/firestore"));
const sorun=[]; const k=(ad,ok,not="")=>{console.log((ok?"✅ ":"❌ ")+ad+(not&&!ok?" — "+not:""));if(!ok)sorun.push(ad)};
const u=x=>("kd"+x).padEnd(24,"0"), al=async x=>(await db.collection(`users/${u(x)}/notifs`).get()).docs.map(d=>d.data()), v=async p=>(await db.doc(p).get()).data();
const mk=(x,g,ek={})=>db.doc(`users/${u(x)}`).set({n:x,g,...ek});
(async()=>{
  for(const [x,g,ek] of [["ayse","Kadın"],["elif","Kadın"],["derya","Kadın"],["ban","Kadın"],["askida","Kadın",{askida:true}],["misafir","Kadın",{guest:true}],["mert","Erkek"],["can","Erkek"],["efe","Erkek"],["patron","Erkek"]])await mk(x,g,ek);
  await db.doc("config/admins").set({uids:[u("patron")]}); await db.doc(`bans/${u("ban")}`).set({by:"x",reason:"x"});
  // ---- 1) reddedilen istek ----
  const cid=(a,b)=>[u(a),u(b)].sort().join("_"), sil=async(a,b,c,kim)=>F.istekRed.run({params:{cid:cid(a,b)},authId:kim,data:{data:()=>({members:[u(a),u(b)].sort(),reqBy:u(b),status:"wait",match:false,...c})}});
  await sil("ayse","mert",{},u("ayse")); let e=await v(`eslesBitis/${cid("ayse","mert")}`);
  k("Reddedince 30 günlük bekleme yazılıyor, sadece reddedilene",!!e&&e.kim===u("mert")&&e.by===u("ayse")&&Math.abs(e.until.toMillis()-Date.now()-30*G)<6e4,JSON.stringify(e));
  await sil("ayse","can",{},u("can")); k("Gönderen kendi isteğini silerse bekleme yok",!(await v(`eslesBitis/${cid("ayse","can")}`)));
  await sil("ayse","can",{status:"open"},u("ayse")); k("Açık sohbet silinince bekleme yok",!(await v(`eslesBitis/${cid("ayse","can")}`)));
  await sil("ayse","can",{},"firebase-adminsdk@kulis.iam.gserviceaccount.com"); k("Sunucu silerse (hesap silme) bekleme yok",!(await v(`eslesBitis/${cid("ayse","can")}`)));
  await db.doc(`eslesBitis/${cid("ayse","efe")}`).set({members:[u("ayse"),u("efe")].sort(),by:u("ayse"),until:TS.fromMillis(simdi+20*G)});
  await sil("ayse","efe",{},u("ayse")); k("Süren eşleşme beklemesi bozulmuyor",!(await v(`eslesBitis/${cid("ayse","efe")}`)).kim);
  // ---- 2) dikkat ----
  const eng=async(a,b,ac=true)=>{const r=db.doc(`users/${u(a)}/blocks/${u(b)}`);ac?await r.set({ts:1}):await r.delete();await F.engelAynasi.run({params:{uid:u(a),other:u(b)}})}, D=x=>v(`reports/dikkat_${u(x)}`);
  await eng("ayse","mert"); k("1 kadın engelleyince düşmüyor",!(await D("mert")));
  await eng("can","mert"); k("Erkeğin engellemesi sayılmıyor",!(await D("mert")));
  await eng("elif","mert"); let d=await D("mert"); k("2 farklı kadın engelleyince ekibe düşüyor",!!d&&d.status==="bekliyor"&&d.sayi===2&&d.target===u("mert")&&d.dikkat===true,JSON.stringify(d));
  k("Kimin engellediği kayda yazılmıyor",!JSON.stringify(d).includes(u("ayse"))&&!JSON.stringify(d).includes(u("elif")));
  await db.doc(`reports/dikkat_${u("mert")}`).update({status:"yoksayildi",doneAt:TS.now()});
  await eng("elif","mert",false); await eng("elif","mert"); k("Ekip kapattıktan sonra aynı iki kadınla yeniden düşmüyor",(await D("mert")).status==="yoksayildi");
  await eng("derya","mert"); d=await D("mert"); k("Üçüncü kadın engelleyince yeniden düşüyor",d.status==="bekliyor"&&d.sayi===3&&!d.doneAt,JSON.stringify(d));
  await eng("ayse","efe"); await eng("elif","efe"); await eng("elif","efe",false); k("Engel kalkıp 1'e inince açık iş kalkıyor",!(await D("efe")));
  await eng("ayse","patron"); await eng("elif","patron"); k("Ekip üyesi listeye düşmüyor",!(await D("patron")));
  // ---- 3) 3 gün sonra soru ----
  const R=(id,o)=>db.doc("reports/"+id).set({by:u("ayse"),key:"k:"+u("can"),target:u("can"),reason:"Bize anlattı",status:"kapandi",doneAt:TS.fromMillis(simdi-3.5*G),...o});
  await R("s1",{}); await R("s2",{by:u("elif"),doneAt:TS.fromMillis(simdi-2*G)}); await R("s3",{by:u("mert")}); await R("s4",{by:u("elif"),status:"banlandi"});
  await R("s5",{by:u("elif"),key:"p:itiraf1"}); await R("s6",{by:u("derya"),key:"b:anlat",target:null}); await R("s7",{by:u("elif"),target:u("ban"),key:"u:"+u("ban")});
  await F.kadinSor.run({}); await F.kadinSor.run({});
  let n=await al("ayse"); k("3 gün önce kapanan konu bir kez soruluyor",n.length===1&&n[0].go.sor3==="s1"&&n[0].go.u===u("can"),JSON.stringify(n));
  k("Kilit ekranında konu belli olmuyor",n[0]&&n[0].tel==="Sana bir şey soracağız, dokun.");
  n=await al("derya"); k("Kişi seçmeden yazana da soruluyor",n.length===1&&n[0].go.sor3==="s6"&&!n[0].go.u);
  k("Yeni kapanan, banlanan ve itiraf şikâyetinde sorulmuyor",(await al("elif")).length===0,JSON.stringify(await al("elif"))); k("Erkek üyeye sorulmuyor",(await al("mert")).length===0);
  // ---- 4) tek seferlik duyuru ----
  const say=async()=>Object.fromEntries(await Promise.all(["ayse","elif","derya","ban","askida","misafir","mert","can"].map(async x=>[x,(await al(x)).filter(z=>z.type==="duyuru").length])));
  await db.doc("config/genel").set({kadinDuyuru:false}); await F.kadinDuyuru.run({}); k("Duyuru kapatılabiliyor",Object.values(await say()).every(x=>!x));
  await db.doc("config/genel").set({kadinDuyuru:true}); await F.kadinDuyuru.run({}); await F.kadinDuyuru.run({}); const s=await say();
  k("Duyuru sadece kadın üyelere, bir kez gidiyor",s.ayse===1&&s.elif===1&&s.derya===1&&!s.mert&&!s.can,JSON.stringify(s)); k("Banlı, askıdaki ve misafir almıyor",!s.ban&&!s.askida&&!s.misafir,JSON.stringify(s));
  n=(await al("ayse")).find(z=>z.type==="duyuru"); k("Başlık, metin ve pencere doğru",n.bas==="Kulis | Kadınları önemsiyoruz 💜"&&n.text.startsWith("Birisi sizi huzursuz ediyor")&&n.text.length<=180&&n.go.anlat===1,JSON.stringify(n));
  d=await v("duyurular/"+n.did); k("Duyuru geçmişine sayısıyla yazılıyor",d&&d.kisi===3&&d.hedef==="kadin",JSON.stringify(d));
  // ---- 5) panelden "Kadınlara" ----
  const gonder=(x,data)=>F.duyuruGonder.run({auth:{uid:u(x),token:{email_verified:true}},data});
  let red=false; try{await gonder("mert",{hedef:"kadin",metin:"deneme metni"})}catch(x){red=true} k("Yetkisi olmayan kadınlara duyuru gönderemiyor",red);
  const r=await gonder("patron",{hedef:"kadin",metin:"ikinci duyuru",kanal:"bildirim"}); n=(await al("ayse")).find(z=>z.text==="ikinci duyuru");
  k("Panelden giden duyuru sadece kadınlara",!!n&&!(await al("mert")).some(z=>z.text==="ikinci duyuru")&&r.gitti>=3,JSON.stringify(r)); k("Pencere istenmezse sade duyuru",n&&!n.go&&!n.bas);
  await gonder("patron",{hedef:"deneme",metin:"bana dene",pencere:true}); n=(await al("patron")).find(z=>z.text==="bana dene"); k("Önce bana gönder: pencereli geliyor",n&&n.go.anlat===1&&!!n.bas&&!n.did);
  console.log(sorun.length?"SORUN: "+sorun.length+"\n"+sorun.join("\n"):"HEPSİ TEMİZ"); process.exit(sorun.length?1:0);
})().catch(e=>{console.error(e);process.exit(2)});
// son: 24 Aralık 2026
