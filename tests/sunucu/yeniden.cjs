// Banlanan yeni hesap açamasın + engelleyenlere haber (27 Aralık 2026, emülatörde). Gerçek bildirim gitmez.
// Kullanım (CI): firebase emulators:exec --only auth,firestore,database --project kulis-1647d "node tests/sunucu/yeniden.cjs"
process.env.FIRESTORE_EMULATOR_HOST="127.0.0.1:8080"; process.env.FIREBASE_AUTH_EMULATOR_HOST="127.0.0.1:9099"; process.env.FIREBASE_DATABASE_EMULATOR_HOST="127.0.0.1:9000";
process.env.GCLOUD_PROJECT="kulis-1647d"; process.env.FIREBASE_CONFIG=JSON.stringify({projectId:"kulis-1647d",databaseURL:"https://kulis-1647d-default-rtdb.europe-west1.firebasedatabase.app"});
const path=require("path"), F=require(path.join(__dirname,"../../functions/index.js")), admin=require(path.join(__dirname,"../../functions/node_modules/firebase-admin")), db=admin.firestore(), T=admin.firestore.Timestamp;
const sorun=[]; const k=(ad,ok,not="")=>{console.log((ok?"✅ ":"❌ ")+ad+(!ok&&not?" — "+String(not).slice(0,600):""));if(!ok)sorun.push(ad)};
const G=864e5, N=x=>x.repeat(32), u=x=>"yh"+x+"0000000000000000000000z", Y=u("Yon");
const mk=async(uid,email,o={})=>{await admin.auth().createUser({uid,email,emailVerified:true});if(o.profilsiz)return;
  await db.doc(`users/${uid}`).set({n:o.n||uid.slice(2,6),g:"Kadın",createdAt:o.eski?T.fromMillis(Date.now()-40*G):T.now()});await db.doc(`users/${uid}/private/info`).set({ad:o.ad||"Ad"+uid.slice(2,4),soyad:o.soyad||"Soyad",email,b:o.b||{d:1,m:2,y:1990}})};
const giris=(uid,no)=>F.erisimKaydi.run({auth:{uid,token:{}},data:{act:"giris",no},rawRequest:{headers:{"user-agent":"test","x-forwarded-for":"1.2.3.4"}}});
const kayit=(uid,email,no,tok={email_verified:true})=>F.kayitKontrol.run({auth:{uid,token:{email,...tok}},data:{no}}).then(r=>r,e=>({hata:e.code}));
const ban=(uid,sure)=>F.banla.run({auth:{uid:Y},data:{uid,reason:"Taciz / tehdit",aciklama:"Deneme için uzun açıklama",sure}}).then(r=>r,e=>({hata:String(e.message)}));
const kaldir=uid=>F.banKaldir.run({auth:{uid:Y},data:{uid}});
const iz=uid=>db.doc(`banIz/${uid}`).get(), hesap=uid=>admin.auth().getUser(uid).then(()=>true,()=>false), nf=async uid=>(await db.collection(`users/${uid}/notifs`).get()).docs;
(async()=>{
  await mk(Y,"yon@ornek.org");await db.doc("config/admins").set({uids:[Y]});
  await mk(u("Kotu"),"kotu.kisi@gmail.com",{n:"kotukisi",ad:"Ali Can",soyad:"Yılmaz",b:{d:3,m:4,y:1995},eski:true});
  await giris(u("Kotu"),N("a")); await giris(u("Kotu"),N("b"));
  // --- ban yokken kimse durmaz
  await mk(u("Temz"),"temiz@ornek.org",{profilsiz:true});
  k("Ban yokken yeni kişi serbest",!(await kayit(u("Temz"),"temiz@ornek.org",N("a"))).engel&&await hesap(u("Temz")));
  // --- engelleyenler
  const en=async(x,gun)=>{await mk(x,x+"@ornek.org",{eski:true});await db.doc(`users/${u("Kotu")}/engelleyen/${x}`).set({ts:T.fromMillis(Date.now()-gun*G)})};
  await en(u("Yeni"),2);await en(u("Eski"),45);await en(u("Sika"),1);await en(u("Kapa"),1);await en(u("Banl"),1);await en(u("Aski"),1);
  await db.doc("reports/r1").set({by:u("Sika"),target:u("Kotu"),status:"bekliyor"});await db.doc("reports/r2").set({by:u("Kapa"),target:u("Kotu"),status:"yoksayildi"});
  await db.doc(`bans/${u("Banl")}`).set({until:null});await db.doc(`users/${u("Aski")}`).update({askida:true});
  let r=await ban(u("Kotu"),"3g");
  k("Süreli banda engelleyene haber gitmiyor",r.ok&&!(await nf(u("Yeni"))).length,JSON.stringify(r));
  let z=await iz(u("Kotu")); k("Süreli banda iz bitiş tarihiyle yazılıyor",z.exists&&z.get("cihaz").length===2&&Math.abs(z.get("until").toMillis()-Date.now()-3*G)<12e4,JSON.stringify(z.data()));
  k("İzde açık e-posta, ad ya da numara yok",!/kotu|gmail|ali|yılmaz|1995|aaaa|bbbb/i.test(JSON.stringify([z.get("eposta"),z.get("kisi"),z.get("cihaz")])));
  r=await ban(u("Kotu"),"sinirsiz"); const h=await nf(u("Yeni"));
  k("Süresiz banda engelleyene tek haber gidiyor",r.ok&&h.length===1&&/uzaklaştırdık/.test(h[0].get("text")),JSON.stringify([r,h.length]));
  k("Haberde kim olduğu yok",h[0]&&!JSON.stringify([h[0].id,h[0].data()]).match(/kotukisi|yhKotu/)&&h[0].get("text").length<=180);
  k("45 gün önce engelleyene gitmiyor",!(await nf(u("Eski"))).length); k("Açık şikâyeti olana gitmiyor",!(await nf(u("Sika"))).length);
  k("Şikâyeti eskiden kapanmış olana gidiyor",(await nf(u("Kapa"))).length===1); k("Banlı ve askıdaki engelleyene gitmiyor",!(await nf(u("Banl"))).length&&!(await nf(u("Aski"))).length);
  await ban(u("Kotu"),"sinirsiz"); k("Aynı ban ikinci kez basılınca haber tekrarlanmıyor",(await nf(u("Yeni"))).length===1);
  // --- yeni hesap
  const dene=async(x,email,no)=>{await mk(u(x),email,{profilsiz:true});return kayit(u(x),email,no)};
  r=await dene("Chz1","bambaska@ornek.org",N("a")); k("Aynı cihazdan başka mail duruyor, yarım hesap siliniyor",r.engel==="cihaz"&&!(await hesap(u("Chz1"))),JSON.stringify(r));
  r=await dene("Chz2","bambaska2@ornek.org",N("b")); k("İkinci cihazı da tanıyor",r.engel==="cihaz",JSON.stringify(r));
  r=await dene("Mal1","kotukisi+2@googlemail.com",N("c")); k("Noktasız ve artılı Gmail duruyor",r.engel==="eposta"&&!(await hesap(u("Mal1"))),JSON.stringify(r));
  r=await dene("Mal2","kotukisi@ornek.org",N("c")); k("Başka sitedeki aynı ad serbest",!r.engel&&await hesap(u("Mal2")),JSON.stringify(r));
  r=await dene("Nosz","nosuz@ornek.org","<bozuk>"); k("Numarası olmayan ya da bozuk olan serbest",!r.engel,JSON.stringify(r));
  await mk(u("Uye1"),"uye1@ornek.org",{eski:true}); r=await kayit(u("Uye1"),"uye1@ornek.org",N("a")); k("Aynı cihazdaki eski üyeye dokunulmuyor",!r.engel&&await hesap(u("Uye1")),JSON.stringify(r));
  r=await F.kayitKontrol.run({data:{no:N("a")}}).then(()=>0,e=>e.code); k("Girişsiz sorulamıyor",r==="unauthenticated",r);
  r=await kayit(u("Mal2"),"kotukisi@gmail.com",N("a"),{email_verified:false}); k("Doğrulanmamış e-postayla sorulamıyor",r.hata==="unauthenticated"&&await hesap(u("Mal2")),JSON.stringify(r));
  // --- benzerlik: ekibe düşer, ceza yok
  await mk(u("Benz"),"benzer@ornek.org",{n:"benzer",ad:"ALİ  CAN",soyad:"yılmaz",b:{d:"3",m:"4",y:"1995"}}); await giris(u("Benz"),N("d"));
  let rp=await db.doc(`reports/yeniden_${u("Benz")}`).get();
  k("Adı ve doğum tarihi aynı olan ekibe düşüyor",rp.exists&&rp.get("status")==="bekliyor"&&/kotukisi/.test(rp.get("detay"))&&!/Ali|Yılmaz|1995/i.test(rp.get("detay")),JSON.stringify(rp.data()));
  k("Benzeyene otomatik ceza yok",!(await db.doc(`bans/${u("Benz")}`).get()).exists&&await hesap(u("Benz")));
  await rp.ref.update({status:"yoksayildi"}); await giris(u("Benz"),N("d")); k("Kapatılan kayıt yeniden açılmıyor",(await rp.ref.get()).get("status")==="yoksayildi");
  await mk(u("Fark"),"farkli@ornek.org",{ad:"Ali Can",soyad:"Yılmaz",b:{d:4,m:4,y:1995}}); await giris(u("Fark"),N("e")); k("Doğum tarihi farklıysa düşmüyor",!(await db.doc(`reports/yeniden_${u("Fark")}`).get()).exists);
  await giris(u("Uye1"),N("a")); k("Eski üye aynı cihazda olsa da ekibe düşmüyor",!(await db.doc(`reports/yeniden_${u("Uye1")}`).get()).exists);
  await mk(u("Kacn"),"kacan@ornek.org"); await giris(u("Kacn"),N("a")); k("Engeli atlayıp giren yeni üye ekibe düşüyor",(await db.doc(`reports/yeniden_${u("Kacn")}`).get()).exists);
  // --- ban kalkınca
  await kaldir(u("Kotu")); k("Ban kalkınca iz siliniyor",!(await iz(u("Kotu"))).exists);
  r=await dene("Son1","sonra@ornek.org",N("a")); k("Ban kalkınca aynı cihazdan üye olunabiliyor",!r.engel,JSON.stringify(r));
  await ban(u("Kotu"),"1s"); await db.doc(`banIz/${u("Kotu")}`).update({until:T.fromMillis(Date.now()-1e3)}); r=await dene("Son2","sonra2@ornek.org",N("a")); k("Süresi dolmuş iz kimseyi durdurmuyor",!r.engel,JSON.stringify(r));
  await db.doc(`bans/${u("Kotu")}`).update({until:T.fromMillis(Date.now()-1e3)}); await F.mektupAc.run({}).catch(e=>console.log("mektupAc",e.message)); k("Süresi dolan banın izi temizleniyor",!(await iz(u("Kotu"))).exists);
  // iz okunamazsa kayıt durmaz
  const c0=db.collection; Object.getPrototypeOf(db).constructor; db.collection=function(a){if(a==="banIz")throw new Error("deneme");return c0.call(db,a)}; r=await dene("Hata","hata@ornek.org",N("a")); db.collection=c0; k("Sunucu hatasında kayıt durmuyor",!r.engel&&!r.hata,JSON.stringify(r));
  console.log(sorun.length?"SORUN: "+sorun.join(" | "):"Hepsi geçti");process.exit(sorun.length?1:0);
})().catch(e=>{console.error(e);process.exit(1)});
