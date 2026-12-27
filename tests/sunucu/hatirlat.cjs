// Kaydı yarım kalanlara hatırlatma (emülatörde): kime gider, kime gitmez, ikinci kez gitmez.
// Kullanım (CI): firebase emulators:exec --only auth,firestore --project kulis-1647d "node tests/sunucu/hatirlat.cjs"
process.env.FIRESTORE_EMULATOR_HOST="127.0.0.1:8080"; process.env.FIREBASE_AUTH_EMULATOR_HOST="127.0.0.1:9099";
process.env.GCLOUD_PROJECT="kulis-1647d"; process.env.FIREBASE_CONFIG=JSON.stringify({projectId:"kulis-1647d"});
process.env.HATIRLAT_TEST_MS="0"; // testte "en az 1 saat" beklemesi yok
const giden=[];const f0=global.fetch;
global.fetch=async(u,o)=>{if(String(u).includes("api.brevo.com")){const b=JSON.parse(o.body);giden.push({to:b.to[0].email,konu:b.subject,html:b.htmlContent,tag:b.tags[0]});return {ok:true,status:201,text:async()=>""}}return f0(u,o)};
const path=require("path"), F=require(path.join(__dirname,"../../functions/index.js"));
const admin=require(path.join(__dirname,"../../functions/node_modules/firebase-admin")); const db=admin.firestore();
const sorun=[]; const k=(ad,ok,not="")=>{console.log((ok?"✅ ":"❌ ")+ad+(not&&!ok?" — "+not:""));if(!ok)sorun.push(ad)};
const TS=admin.firestore.FieldValue.serverTimestamp(), eski=ms=>admin.firestore.Timestamp.fromMillis(Date.now()-ms);
(async()=>{
  await db.doc("config/mail").set({key:"test",gonderen:"bildirim@kulistr.com"});
  const mk=async(uid,email,profil)=>{await admin.auth().createUser({uid,email,emailVerified:true});if(profil)await db.doc(`users/${uid}`).set({n:uid.slice(0,6),g:"Kadın",createdAt:TS})};
  await mk("htYarim00000000000000000000a","yarim@ornek.org",false);   // A: profili yok → gider
  await mk("htTamam00000000000000000000b","tamam@ornek.org",true);    // üye → gitmez
  await mk("htEkip000000000000000000000c","ekip@ornek.org",false);    // ekip → gitmez
  await mk("htBanli00000000000000000000d","banli@ornek.org",false);   // banlı → gitmez
  await db.doc("config/admins").set({uids:["htEkip000000000000000000000c"]});
  await db.doc("bans/htBanli00000000000000000000d").set({by:"x",reason:"x"});
  await db.doc("incelemeGiris/ayar").set({email:"inceleme@ornek.org"});
  await mk("htIncel00000000000000000000e","inceleme@ornek.org",false); // inceleme hesabı → gitmez
  await mk("htSilen00000000000000000000f","silen@ornek.org",false);   // hesabını silmiş → gitmez
  await db.doc("silinenler/htSilen00000000000000000000f").set({kim:"kendisi",ts:TS});
  // B: kod istemiş, hiç girmemiş
  await db.doc("epostaKod/b1").set({email:"kodgirmedi@gmail.com",h:"x",exp:Date.now()-1000,ts:eski(2*3600e3)});        // → gider
  await db.doc("epostaKod/b2").set({email:"yenikod@ornek.org",h:"x",exp:Date.now()+600e3,ts:TS});                    // kodu hâlâ geçerli → gitmez
  await db.doc("epostaKod/b3").set({email:"cokeski@ornek.org",h:"x",exp:Date.now()-20*864e5,ts:eski(20*864e5)});    // 14 günden eski → gitmez
  await db.doc("epostaKod/b5").set({email:"bilinmez@ornek.org",h:"x",exp:Date.now()-1000,ts:eski(2*3600e3)});        // büyük sağlayıcı değil → gitmez (20 Aralık 2026)
  await db.doc("epostaKod/b4").set({email:"tamam@ornek.org",h:"x",exp:Date.now()-1000,ts:eski(2*3600e3)});          // hesabı var → B'den gitmez
  await F.kayitHatirlat.run({});
  const kim=giden.map(g=>g.to).sort();
  k("Profili yarım kalana (A) hatırlatma gitti",kim.includes("yarim@ornek.org"),JSON.stringify(kim));
  k("Kod isteyip girmeyene (B) hatırlatma gitti",kim.includes("kodgirmedi@gmail.com"),JSON.stringify(kim));
  k("B hatırlatması büyük sağlayıcı olmayan adrese gitmedi",!kim.includes("bilinmez@ornek.org"),JSON.stringify(kim));
  k("15 günden eski kod kaydı silindi",!(await db.doc("epostaKod/b3").get()).exists);
  k("Üye olana, ekipten olana, banlıya ve inceleme hesabına gitmedi",!kim.some(e=>["tamam@ornek.org","ekip@ornek.org","banli@ornek.org","inceleme@ornek.org"].includes(e)),JSON.stringify(kim));
  k("Hesabını silene \"profilin yarım kaldı\" maili gitmedi",!kim.includes("silen@ornek.org"),JSON.stringify(kim));
  k("Kodu hâlâ geçerli olana ve 14 günden eskiye gitmedi",!kim.includes("yenikod@ornek.org")&&!kim.includes("cokeski@ornek.org"),JSON.stringify(kim));
  k("Toplam tam 2 mail gitti",giden.length===2,JSON.stringify(kim));
  const a=giden.find(g=>g.to==="yarim@ornek.org")||{},b=giden.find(g=>g.to==="kodgirmedi@gmail.com")||{};
  k("A maili doğru konu ve metinle",a.konu==="Kulis'te yerin hazır, 1 dakikan kaldı"&&/profilin yarım kaldı/.test(a.html)&&a.tag==="hatirlat-A",a.konu);
  k("B maili doğru konu ve metinle",b.konu==="Kulis giriş kodun ulaştı mı?"&&/Spam ya da Gereksiz/.test(b.html)&&b.tag==="hatirlat-B",b.konu);
  k("Mailde 'bir daha göndermeyeceğiz' notu var, boş abonelik linki yok",/tek seferlik bir hatırlatma/.test(a.html)&&!/href=""/.test(a.html));
  k("Mailde kişinin e-postası ya da kod yazmıyor",!/yarim@ornek\.org/.test(a.html)&&!/kodgirmedi@gmail\.com/.test(b.html));
  giden.length=0; await F.kayitHatirlat.run({});
  k("İkinci çalışmada aynı kişilere tekrar gitmedi",giden.length===0,JSON.stringify(giden.map(g=>g.to)));
  const s=(await db.doc(`mailSayac/${new Date(Date.now()+3*3600e3).toISOString().slice(0,10)}`).get()).data()||{};
  k("Otomatik mail kotasından düştü (giriş kodları için yer kalır)",s.oto===2&&s.top===2,JSON.stringify(s));
  console.log(sorun.length?`\n❌ ${sorun.length} sorun`:"\n✅ Hepsi geçti");process.exit(sorun.length?1:0);
})().catch(e=>{console.error(e);process.exit(1)});
