// İnceleme girişi (emülatörde): Meta inceleme hesabı sabit kodla girebiliyor mu, başka hiçbir şey bozulmadı mı.
// Kullanım (CI): firebase emulators:exec --only auth,firestore,functions --project kulis-1647d "node tests/sunucu/inceleme.cjs"
process.env.FIRESTORE_EMULATOR_HOST="127.0.0.1:8080"; process.env.FIREBASE_AUTH_EMULATOR_HOST="127.0.0.1:9099";
const path=require("path"), crypto=require("crypto"), admin=require(path.join(__dirname,"../../functions/node_modules/firebase-admin"));
admin.initializeApp({projectId:"kulis-1647d"}); const db=admin.firestore();
const P="kulis-1647d"; const sorun=[]; const k=(ad,ok,not="")=>{console.log((ok?"✅ ":"❌ ")+ad+(not&&!ok?" — "+not:""));if(!ok)sorun.push(ad)};
const ozet=s=>crypto.createHash("sha256").update(String(s)).digest("hex");
const fn=async(ad,data)=>{const r=await fetch(`http://127.0.0.1:5001/${P}/europe-west1/${ad}`,{method:"POST",headers:{"Content-Type":"application/json","X-Forwarded-For":"10.0.0."+Math.floor(Math.random()*250)},body:JSON.stringify({data:data||{}})});return r.json()};
const tokenUid=async t=>{const r=await fetch(`http://127.0.0.1:9099/identitytoolkit.googleapis.com/v1/accounts:signInWithCustomToken?key=x`,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({token:t,returnSecureToken:true})});const j=await r.json();if(!j.idToken)return null;return JSON.parse(Buffer.from(j.idToken.split(".")[1],"base64url").toString()).user_id||null};
const g=async p=>(await db.doc(p).get());
const hata=r=>r&&r.error?String(r.error.message||r.error.status):"";
(async()=>{
  const EM="inceleme@ornek.com", U="incelemeUid000000000000000a", KOD="482913", TUZ="tuz123";
  const NORMAL="normal@ornek.com", N="normalUid0000000000000000000";
  await admin.auth().createUser({uid:U,email:EM,emailVerified:true});
  await admin.auth().createUser({uid:N,email:NORMAL,emailVerified:true});
  await db.doc(`users/${U}`).set({n:"inceleme",g:"Erkek"}); await db.doc("nicks/inceleme").set({uid:U}); await db.doc(`users/${N}`).set({n:"normaluye",g:"Kadın"});
  const ayar=x=>db.doc("incelemeGiris/ayar").set({acik:true,email:EM,h:ozet(TUZ+":"+KOD),tuz:TUZ,bitis:Date.now()+864e5,yanlis:0,...(x||{})});
  const sonKodSil=()=>db.doc("_test/sonKod").delete();

  // 1) Ayar yokken her şey eskisi gibi
  await sonKodSil();
  let r=await fn("epostaKoduGonder",{kim:EM}); k("Ayar yokken kod maili gider (eski akış)",!!(r.result&&r.result.ref)&&(await g("_test/sonKod")).exists,JSON.stringify(r));
  r=await fn("epostaKoduGir",{ref:r.result.ref,kod:KOD==="000000"?"111111":"000000"}); k("Ayar yokken sabit kod işe yaramaz",!!hata(r),JSON.stringify(r));

  // 2) Ayar açık: inceleme hesabına mail gitmez, sabit kod çalışır
  await ayar(); await sonKodSil();
  r=await fn("epostaKoduGonder",{kim:EM});
  const ref=r.result&&r.result.ref;
  k("İnceleme hesabı için kod istenebiliyor",!!ref,JSON.stringify(r));
  k("İnceleme hesabına mail gönderilmedi",!(await g("_test/sonKod")).exists);
  r=await fn("epostaKoduGonder",{kim:"inceleme"}); k("Takma adla da istenebiliyor, adres yarım gösteriliyor",!!(r.result&&r.result.ref===ref&&r.result.hedef.includes("•")),JSON.stringify(r));
  r=await fn("epostaKoduGir",{ref,kod:"123456"}); k("Yanlış kodla girilemez",/yanlis/.test(hata(r)),JSON.stringify(r));
  k("Yanlış deneme sayıldı",(await g("incelemeGiris/ayar")).data().yanlis===1);
  r=await fn("epostaKoduGir",{ref,kod:KOD});
  k("Doğru sabit kodla giriş jetonu geliyor",!!(r.result&&r.result.token),JSON.stringify(r));
  k("Jeton doğru hesaba ait",r.result&&await tokenUid(r.result.token)===U);
  k("Yeni hesap açılmadı",r.result&&r.result.yeni===false);
  r=await fn("epostaKoduGir",{ref,kod:KOD}); k("Kod tekrar tekrar kullanılabiliyor (inceleme birkaç kez girebilsin)",!!(r.result&&r.result.token),JSON.stringify(r));
  k("Giriş sayısı tutuluyor",(await g("incelemeGiris/ayar")).data().girisSay===2);

  // 3) Başka hesaplar etkilenmez
  await sonKodSil();
  r=await fn("epostaKoduGonder",{kim:NORMAL}); const nref=r.result&&r.result.ref;
  const sk=(await g("_test/sonKod")).data();
  k("Normal üyeye kod maili yine gidiyor",!!nref&&sk&&sk.email===NORMAL,JSON.stringify(r));
  r=await fn("epostaKoduGir",{ref:nref,kod:KOD}); k("Sabit kod normal üyede çalışmaz",!!hata(r)&&!(r.result&&r.result.token),JSON.stringify(r));
  r=await fn("epostaKoduGir",{ref:nref,kod:sk.kod}); k("Normal üye kendi koduyla girer",!!(r.result&&r.result.token)&&await tokenUid(r.result.token)===N,JSON.stringify(r));
  r=await fn("girisKoduKullan",{kod:KOD}); k("'Giriş kodum var' sabit kodu kabul etmez",!!hata(r),JSON.stringify(r));

  // 4) Yönetici / moderatör hesabı bu yoldan asla girmez
  await ayar(); await db.doc("config/mods").set({uids:[U]});
  r=await fn("epostaKoduGir",{ref,kod:KOD}); k("Yönetici hesabı sabit kodla giremez",/yetkili/.test(hata(r))&&!(r.result&&r.result.token),JSON.stringify(r));
  await db.doc("config/mods").set({uids:[]}); await db.doc("config/moderators").set({uids:[U]});
  r=await fn("epostaKoduGir",{ref,kod:KOD}); k("Moderatör hesabı sabit kodla giremez",/yetkili/.test(hata(r)),JSON.stringify(r));
  await db.doc("config/moderators").set({uids:[]}); await db.doc("config/admins").set({uids:[U]});
  r=await fn("epostaKoduGir",{ref,kod:KOD}); k("Sahip hesabı sabit kodla giremez",/yetkili/.test(hata(r)),JSON.stringify(r));
  await db.doc("config/admins").set({uids:[]});

  // 5) Banlı hesap girmez
  await db.doc(`bans/${U}`).set({ts:Date.now(),until:null});
  r=await fn("epostaKoduGir",{ref,kod:KOD}); k("Banlı hesap giremez",/ban/.test(hata(r)),JSON.stringify(r));
  await db.doc(`bans/${U}`).delete();

  // 6) Süre dolunca ya da kapatılınca eski hale döner
  await ayar({bitis:Date.now()-1000}); await sonKodSil();
  r=await fn("epostaKoduGir",{ref,kod:KOD}); k("Süresi dolunca sabit kod çalışmaz",!!hata(r)&&!(r.result&&r.result.token),JSON.stringify(r));
  r=await fn("epostaKoduGonder",{kim:EM}); k("Süresi dolunca kod maili yine gider",!!(r.result&&r.result.ref)&&(await g("_test/sonKod")).exists,JSON.stringify(r));
  await ayar({acik:false});
  r=await fn("epostaKoduGir",{ref,kod:KOD}); k("Kapatılınca sabit kod çalışmaz",!!hata(r)&&!(r.result&&r.result.token),JSON.stringify(r));

  // 7) 100 yanlış denemede kendiliğinden kapanır
  await ayar({yanlis:99});
  r=await fn("epostaKoduGir",{ref,kod:"999999"}); k("100. yanlışta reddedilir",/yanlis/.test(hata(r)),JSON.stringify(r));
  k("100. yanlıştan sonra giriş kapandı",(await g("incelemeGiris/ayar")).data().acik===false);
  r=await fn("epostaKoduGir",{ref,kod:KOD}); k("Kapandıktan sonra doğru kod da işe yaramaz",!(r.result&&r.result.token),JSON.stringify(r));

  // 8) Hesap hiç yoksa e-postası doğrulanmış yeni hesap açılır
  await admin.auth().deleteUser(U); await ayar();
  r=await fn("epostaKoduGir",{ref,kod:KOD}); k("Hesap yoksa yeni hesap açılıp girilir",!!(r.result&&r.result.token&&r.result.yeni===true),JSON.stringify(r));
  const yeni=await admin.auth().getUserByEmail(EM).catch(()=>null); k("Yeni hesabın e-postası doğrulanmış",!!(yeni&&yeni.emailVerified));

  console.log(sorun.length?"SORUN: "+sorun.length:"HEPSİ TEMİZ"); process.exit(sorun.length?1:0);
})().catch(e=>{console.error(e);process.exit(2)});
