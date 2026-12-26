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
  // ---- 1) Bugün kime ne gider ----
  const T=n=>simdi-n*G;
  await mk(u("gun0"),0,AND); await mk(u("gun1"),1,AND); await mk(u("gun2and"),2,AND); await mk(u("gun2web"),2,WEB); await mk(u("gun2ios"),2,IOS); await mk(u("gun2iki"),2,AND);
  await db.doc(`users/${u("gun2iki")}/push/ios`).set({ua:IOS}); await mk(u("gun3yok"),3,null); await mk(u("gun5tik"),5,WEB); await mk(u("eskitik"),5,WEB); await mk(u("puantik"),6,AND);
  await mk(u("eski"),20,AND); await mk(u("eskiweb"),20,WEB); await mk(u("ban"),1,AND); await mk(u("askida"),1,AND,{askida:true}); await mk(u("guest"),1,AND,{guest:true}); await mk(u("resmi"),1,AND,{resmi:true});
  await mk(u("yokoldu"),40,AND,{lastSeen:admin.firestore.Timestamp.fromMillis(T(31))}); await mk(u("kapali"),1,AND); await db.doc(`users/${u("kapali")}/settings/main`).set({n:{duyuru:false}});
  await mk(u("erkek"),2,AND,{g:"Erkek"});
  await db.doc(`bans/${u("ban")}`).set({by:"x",reason:"x"});
  await F.tanitimTik.run({auth:{uid:u("gun5tik"),token:{}},data:{}}); await F.tanitimTik.run({auth:{uid:u("puantik"),token:{}},data:{tur:"puan"}});
  await db.doc(`tanitim/${u("eskitik")}`).set({ig1:T(4),igTik:T(4)}); await db.doc(`tanitim/${u("puantik")}`).set({takip:1},{merge:true});
  const tk=(await db.doc(`tanitim/${u("gun5tik")}`).get()).data()||{},tp=(await db.doc(`tanitim/${u("puantik")}`).get()).data()||{};
  k("Takip ve puan ayrı ayrı kaydediliyor",!!tk.takip&&!tk.puanTik&&!!tp.puanTik,JSON.stringify([tk,tp]));
  let red=false;try{await F.tanitimTik.run({data:{}})}catch(e){red=true}k("Girişsiz geçiş kaydı reddediliyor",red);
  await db.doc("config/genel").set({yeniUyeSeri:false}); await F.yeniUyeSeri.run({});
  k("Kapatma ayarı çalışıyor",(await al(u("gun1"))).length===0);
  await db.doc("config/genel").set({yeniUyeSeri:true}); await F.yeniUyeSeri.run({});
  const bek={gun0:"",gun1:"ig",gun2and:"ig",gun2web:"ig",gun2ios:"ig",gun2iki:"ig",gun3yok:"ig",gun5tik:"",eskitik:"",puantik:"",ban:"",askida:"",guest:"",resmi:"",yokoldu:"",kapali:"",erkek:"ig"};
  for(const [a,t] of Object.entries(bek)){const l=await al(u(a));k(`${a}: ${t||"hiçbir şey"}`,t?l.length===1&&l[0].type===t:l.length===0,JSON.stringify(l.map(x=>x.type)))}
  const a1=(await al(u("gun1")))[0];k("Bildirim okunmamış, tarihli, metni kısa",a1.read===false&&!!a1.ts&&a1.text.length<180);
  await F.yeniUyeSeri.run({});k("Aynı gün ikinci çalışmada tekrar gitmedi",(await al(u("gun1"))).length===1&&(await al(u("gun2and"))).length===1);
  const gun=new Date(simdi+3*36e5).toISOString().slice(0,10),kp=(await db.collection(`istatistik/${gun}/tekil`).get()).docs.map(d=>d.id),say=a=>kp.filter(x=>x.startsWith(a+"_")).length;
  k("Panel sayıları: giden ve duyuruyu kapatan",say("igBld")===Object.values(bek).filter(x=>x==="ig").length&&say("duyKapat")===1&&!kp.some(x=>x.includes(u("gun1"))),JSON.stringify([say("igBld"),say("puanBld"),say("duyKapat")]));
  const eg=(await al(u("eski"))).map(x=>x.type).join(),ew=(await al(u("eskiweb"))).length;
  k("Eski Android üyesi haftalık düzene puanlamayla giriyor; web'dekine puanlama gitmiyor",eg==="puan"&&ew<=1,JSON.stringify([eg,ew]));
  // ---- 2) 45 günü gün gün oynat ----
  const gec=async(fark,is)=>{process.env.TANITIM_SIMDI_TEST=String(simdi+fark);try{return await is()}finally{delete process.env.TANITIM_SIMDI_TEST}};
  const sil=async()=>{for(const kol of ["users","tanitim"])for(const d of (await db.collection(kol).get()).docs)await db.recursiveDelete(d.ref)};await sil();
  const kisi={and:[AND],web:[WEB],ios:[IOS],takip:[AND],puan:[AND]};for(const a in kisi)await mk(u("s"+a),0,kisi[a][0],a==="web"?{g:"Erkek"}:{});await mk(u("serkek"),0,AND,{g:"Erkek"});await mk(u("seski"),30,AND);
  const gunluk={};const her=[...Object.keys(kisi),"erkek","eski"];her.forEach(a=>gunluk[a]=[]);const once={};
  for(let n=0;n<=45;n++)await gec(n*G,async()=>{
    if(n===6)await F.tanitimTik.run({auth:{uid:u("stakip"),token:{}},data:{}});if(n===6)await F.tanitimTik.run({auth:{uid:u("spuan"),token:{}},data:{tur:"puan"}});
    await F.yeniUyeSeri.run({});
    for(const a of her){const l=(await db.collection(`users/${u("s"+a)}/notifs`).get()).docs,e=once[a]||new Set();l.filter(x=>!e.has(x.id)).forEach(x=>gunluk[a].push([n,x.get("type"),x.get("text"),x.get("r")||""]));once[a]=new Set(l.map(x=>x.id))}});
  const gn=(a,t)=>gunluk[a].filter(x=>x[1]===t).map(x=>x[0]).join();
  k("Android kadın: Instagram 1, 3, 5, sonra haftada bir",gn("and","ig")==="1,3,5,12,19,26,33,40",gn("and","ig"));
  k("Android kadın: puanlama 2, 4, sonra haftada bir",gn("and","puan")==="2,4,11,18,25,32,39",gn("and","puan"));
  k("Web ve iPhone: Instagram aynı, puanlama yok",gn("web","ig")===gn("and","ig")&&gn("ios","ig")===gn("and","ig")&&!gn("web","puan")&&!gn("ios","puan"),gn("web","ig")+" / "+gn("ios","ig"));
  k("Takip eden: 6. günden sonra Instagram yok, puanlama sürüyor",gn("takip","ig")==="1,3,5"&&gn("takip","puan")===gn("and","puan"),JSON.stringify([gn("takip","ig"),gn("takip","puan")]));
  k("Puan veren: 6. günden sonra puanlama yok, Instagram sürüyor",gn("puan","puan")==="2,4"&&gn("puan","ig")===gn("and","ig"),JSON.stringify([gn("puan","ig"),gn("puan","puan")]));
  k("Eski üye: ikisi de haftada bir, ayrı günlerde",(()=>{for(const t of ["ig","puan"]){const l=gn("eski",t).split(",").map(Number);if(l.length<5||l.some((x,i)=>i&&x-l[i-1]!==7))return false}return true})(),JSON.stringify([gn("eski","ig"),gn("eski","puan")]));
  k("Kimseye bir günde iki tane gitmiyor",her.every(a=>new Set(gunluk[a].map(x=>x[0])).size===gunluk[a].length));
  const ri=gunluk.and.filter(x=>x[1]==="ig").map(x=>x[3]);k("Her Instagram bildirimi başka Reels",!ri[0]&&new Set(ri.slice(1)).size===ri.length-1&&ri[1]==="DhYbsO4ub7D",ri.join());
  k("Kadına ve erkeğe ayrı puanlama metni",gunluk.and.filter(x=>x[1]==="puan").every(x=>/💜/.test(x[2]))&&gunluk.erkek.filter(x=>x[1]==="puan").length===7&&gunluk.erkek.filter(x=>x[1]==="puan").every(x=>/dönüşün/.test(x[2])&&!/kadın|💜/.test(x[2])));
  k("Hiçbir metin 180'i geçmiyor, 5 yıldız istemiyor",her.every(a=>gunluk[a].every(x=>x[2].length<=180&&!/5 yıldız|beş yıldız/i.test(x[2]))));
  await sil();await mk(u("gun1"),1,AND);await mk(u("eski"),9,AND);
  // tek seferlik Reels duyurusu: sadece seriden önceki üyeler, bir kez
  await db.doc("config/genel").set({reelsDuyuru:false});await F.reelsDuyuru.run({});k("Reels duyurusu kapatılabiliyor",(await al(u("eski"))).length===0);
  await db.doc("config/genel").set({});const onceki=(await al(u("gun1"))).length;await mk(u("eskiban"),9,AND);await db.doc(`bans/${u("eskiban")}`).set({by:"x",reason:"x"});
  await F.reelsDuyuru.run({});await F.reelsDuyuru.run({});const e=await al(u("eski"));
  k("Eski üyeye bir kez gitti, iki kez çalışsa da",e.length===1&&e[0].type==="ig",JSON.stringify(e.map(x=>x.type)));
  k("Yeni üyeye ve banlıya gitmedi",(await al(u("gun1"))).length===onceki&&(await al(u("eskiban"))).length===0);
  console.log(sorun.length?`\n❌ ${sorun.length} sorun`:"\n✅ Hepsi geçti");process.exit(sorun.length?1:0);
})().catch(e=>{console.error(e);process.exit(1)});
