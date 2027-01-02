// Kurucu görevlerinin kapanışı (emülatörde): kim alır, kim almaz, iki kez çalışınca ne olur, görevler kapanınca yeni bitiren olur mu. Gerçek bildirim ve mail gitmez.
process.env.FIRESTORE_EMULATOR_HOST="127.0.0.1:8080"; process.env.FIREBASE_AUTH_EMULATOR_HOST="127.0.0.1:9099"; process.env.FIREBASE_DATABASE_EMULATOR_HOST="127.0.0.1:9000";
process.env.GCLOUD_PROJECT="kulis-1647d"; process.env.FIREBASE_CONFIG=JSON.stringify({projectId:"kulis-1647d"});
const path=require("path"),fx=p=>path.join(__dirname,"../../functions/",p),admin=require(fx("node_modules/firebase-admin")),posta=require(fx("posta.js"));
const mailler=[];posta.smtpVar=()=>true;posta.postaGonder=async(m,p)=>{if(posta.kuralBak)posta.kuralBak(p);mailler.push(p)};
const F=require(fx("index.js")),{grup,METIN}=require(fx("kurucu-odul.js")),db=admin.firestore(),T=admin.firestore.Timestamp;
const giden=[];Object.getPrototypeOf(admin.messaging()).sendEachForMulticast=async m=>{giden.push(m);return {successCount:m.tokens.length,failureCount:0,responses:m.tokens.map(()=>({success:true}))}};
let hata=0;const k=(ad,ok,not="")=>{console.log((ok?"✅ ":"❌ ")+ad+(!ok&&not!==""?" — "+not:""));if(!ok)hata++},G=864e5,now=Date.now(),gun=i=>new Date(now-i*G+108e5).toISOString().slice(0,10);
setTimeout(()=>{console.error("❌ 4 dakikada bitmedi");process.exit(1)},240e3);
const al=async p=>{const d=await db.doc(p).get();return d.exists?d.data():null},id=n=>("ko"+n+"0000000000000000000000000000").slice(0,28);
// kim: [görev sayısı 6/5/4, kaç gün önce girdi, ek]
const U={tam:[6,0],tamuzak:[6,9],bes:[5,0],bessinir:[5,2.9],besuzak:[5,3.2],dort:[4,0],yontam:[6,0,{yon:1}],yonbos:[0,0,{yon:1}],yoniki:[2,9,{yon2:1}],yonbes:[5,0,{yon2:1}],modbos:[0,0,{mod:1}],bantam:[6,0,{ban:1}],banbes:[5,0,{ban:1}],yonban:[0,0,{yon:1,ban:1}],askida:[5,0,{u:{askida:true}}],silen:[5,0,{bekle:1}],misafir:[5,0,{u:{guest:true}}],mailsiz:[5,0,{s:{mailHaber:false}}],mailkapali:[6,0,{s:{mail:false}}],gizli:[5,8,{s:{songor:false},rt:1}],onceden:[6,0,{once:1}],elleli:[5,0,{elle:1}]};
(async()=>{
  for(const g of ["gorev","eksik","ekip"]){const t=METIN[g],h=JSON.stringify(t);k(`Metin ${g}: tarih, ay, kart, "yazacağız" yok`,!/mart|şubat|nisan|yakında|kart bilgi|yazaca|yazdık|düğme|—/i.test(h),h);k(`Konu ${g}: yasak kelime yok, 80 harfi geçmiyor`,t.konu.length<=80&&!/bedava|ücretsiz|kazan(dın|din)?(?![a-zçğıöşü])|tıkla|kampanya/i.test(t.konu),t.konu)}
  k("Grup: 5/6 tam 3 gün içinde",grup({say:5,son:now-3*G+5},now)==="eksik"&&grup({say:5,son:now-3*G-5},now)===""&&grup({say:5,son:0},now)==="");
  await db.doc("config/genel").set({acilis:true});await db.doc("config/mail").set({gizli:"x"});await db.doc("config/admins").set({uids:Object.keys(U).filter(n=>(U[n][2]||{}).yon).map(id)});await db.doc("config/mods").set({uids:["yoniki","yonbes"].map(id)});await db.doc("config/moderators").set({uids:[id("modbos")]});
  for(const [n,[s,g,e={}]] of Object.entries(U)){const u=id(n),gunler=Array.from({length:s>=6?15:6},(_,i)=>gun(i));
    await admin.auth().createUser({uid:u,email:n+"@gmail.com",emailVerified:true}).catch(()=>{});
    await db.doc("users/"+u).set({n,lastSeen:T.fromMillis(now-g*G),createdAt:T.fromMillis(now-20*G),...(s>=4?{av:"a",banner:"b",bio:"merhaba ben"}:{}),...(e.u||{})});
    if(s>=4){await db.doc(`users/${u}/push/tok_${n}`).set({ua:"kulis-app Android"});for(const i of [1,3,6])await db.collection("posts").add({uid:u,t:"yeterince uzun bir deneme itirafı yazısı",ts:T.fromMillis(now-i*G)})}
    await db.doc(`users/${u}/private/gorev`).set(s?{gunler,anaEkran:true,paylas:s>=5}:{gunler:[]});
    if(e.ban)await db.doc("bans/"+u).set({reason:"Spam"});if(e.bekle)await db.doc("ayrilis/"+u).set({tur:"bekle"});if(e.s)await db.doc(`users/${u}/settings/main`).set(e.s);
    if(e.rt)await require(fx("node_modules/firebase-admin/lib/database")).getDatabaseWithUrl("https://kulis-1647d-default-rtdb.europe-west1.firebasedatabase.app").ref("gizliSon/"+u).set(now-36e5).catch(x=>console.log("rtdb",x.message));
    if(e.once)await db.doc("premiumHediye/gorev_"+u).set({uid:u,ay:1,gun:30,by:"gorev",ts:T.now(),nerede:"banka"}).then(()=>db.doc("premiumBanka/"+u).set({gun:30,hediye:30}));
    if(e.elle)await db.doc("premiumHediye/elle0000000000001").set({uid:u,ay:2,gun:61,by:id("yontam"),ts:T.now(),nerede:"banka"}).then(()=>db.doc("premiumBanka/"+u).set({gun:61,hediye:61}))}
  const kos=async is=>{const r=db.collection("kurucuOdul").doc();await r.set({is});await F.kurucuOdul.run({data:await r.get(),params:{id:r.id}});return (await r.get()).data()};
  let r=await kos("say");k("Sayım: kimseye bir şey yazmadı",!r.hata&&giden.length===0&&!mailler.length&&!(await al("premiumBanka/"+id("bes")))&&!(await al("config/genel")).gorevKapali,JSON.stringify(r));
  k("Sayım doğru",r.sonuc.gorev===5&&r.sonuc.eksik>=4&&r.sonuc.ekip===3&&r.sonuc.yoneticiToplam===4&&r.sonuc.ban===3,JSON.stringify(r.sonuc));const say=r.sonuc.gorev+r.sonuc.eksik+r.sonuc.ekip;
  r=await kos("gonder");console.log("   gönderim:",JSON.stringify(r));const nt=n=>al(`users/${id(n)}/notifs/kurucu_odul`),bn=async n=>((await al("premiumBanka/"+id(n)))||{}).gun||0;
  k("Herkes bir hediye, bir bildirim aldı",r.sonuc.hediye===say&&r.sonuc.bildirim===say&&!r.sonuc.hata);
  for(const n of ["tam","tamuzak","yontam","mailkapali","onceden"])k(n+": 1 ay, kazandın",await bn(n)===30&&(await nt(n)).bas===METIN.gorev.bas,await bn(n));
  for(const n of ["bes","bessinir","mailsiz"])k(n+": 1 ay, hediye ediyoruz",await bn(n)===30&&(await nt(n)).bas===METIN.eksik.bas,await bn(n));
  k("elle 2 ay alan 5/6: üstüne 1 ay",await bn("elleli")===91,await bn("elleli"));for(const n of ["yoniki","yonbes"])k(n+": ikinci yönetici listesi de alır",await bn(n)===30&&/ekibindesin/.test((await nt(n)).text));k("yonbos: yönetici metni",await bn("yonbos")===30&&/ekibindesin/.test((await nt("yonbos")).text));
  for(const n of ["besuzak","dort","modbos","bantam","banbes","yonban","askida","silen","misafir"])k(n+": almadı",await bn(n)===0&&!(await nt(n)));
  const kime=mailler.map(m=>m.to.split("@")[0]);k("Mail: kapatana gitmedi, ötekilere birer tane",!kime.includes("mailsiz")&&!kime.includes("mailkapali")&&["tam","bes","yonbos","onceden"].every(n=>kime.filter(x=>x===n).length===1),kime.join());
  k("Mailde çıkış linki ve hediye butonu var",mailler.every(m=>/^https:/.test(m.kapat)&&/Hediyeni gör/.test(m.html)&&/git=ben/.test(m.html)&&m.toplu));
  const a=mailler.length;r=await kos("gonder");k("İkinci çalıştırma: yeni hediye, bildirim, mail yok",await bn("tam")===30&&await bn("bes")===30&&r.sonuc.bildirim===0&&mailler.length===a,JSON.stringify(r.sonuc));
  const nd=(await db.doc(`users/${id("bes")}/notifs/kurucu_odul`).get());giden.length=0;await F.bildirimTelefona.run({data:nd,params:{uid:id("bes"),nid:"kurucu_odul"}});k("Telefona düşen yazı doğru",giden.length===1&&JSON.stringify(giden[0]).includes(METIN.eksik.tel),JSON.stringify(giden[0]||{}).slice(0,200));
  // kapandıktan sonra biri altıncıyı bitirirse
  await db.doc(`users/${id("dort")}/private/gorev`).set({gunler:Array.from({length:15},(_,i)=>gun(i)),anaEkran:true,paylas:true});
  const d=await F.gorevDurum.run({auth:{uid:id("dort"),token:{}},data:{}});k("Kapandıktan sonra bitiren ödül almaz, site kapalı olduğunu görür",d.kapali===true&&await bn("dort")===0&&!(await al(`users/${id("dort")}/private/gorev`)).tamam,JSON.stringify(d));
  const gh=id("dort");await db.doc(`users/${gh}/private/gorev`).set({gunler:[gun(1)]});await F.gorevDurum.run({auth:{uid:gh,token:{}},data:{}});k("Giriş günü sayımı sürüyor",(await al(`users/${gh}/private/gorev`)).gunler.length===2);
  console.log(hata?`\n${hata} SORUN`:"\nHEPSİ TEMİZ");process.exit(hata?1:0);
})().catch(e=>{console.error(e);process.exit(1)});
