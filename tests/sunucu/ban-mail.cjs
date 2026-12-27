// Süresiz ban sebebi maili (24 Aralık 2026, emülatörde): kime gider, kime gitmez, ikinci kez gitmez, mail gidemezse ban yine tamamlanır mı.
// Gerçek mail gitmez (Brevo çağrısı yakalanır). Kullanım (CI): firebase emulators:exec --only auth,firestore,database --project kulis-1647d "node tests/sunucu/ban-mail.cjs"
process.env.FIRESTORE_EMULATOR_HOST="127.0.0.1:8080"; process.env.FIREBASE_AUTH_EMULATOR_HOST="127.0.0.1:9099"; process.env.FIREBASE_DATABASE_EMULATOR_HOST="127.0.0.1:9000";
process.env.GCLOUD_PROJECT="kulis-1647d"; process.env.FIREBASE_CONFIG=JSON.stringify({projectId:"kulis-1647d",databaseURL:"https://kulis-1647d-default-rtdb.europe-west1.firebasedatabase.app"});
let giden=[],patla=false;const f0=global.fetch;
global.fetch=async(u,o)=>{if(String(u).includes("api.brevo.com")){if(patla)return {ok:false,status:500,text:async()=>"hata"};const b=JSON.parse(o.body);giden.push({to:b.to[0].email,konu:b.subject,html:b.htmlContent,text:b.textContent,bas:b.headers||{}});return {ok:true,status:201,text:async()=>""}}return f0(u,o)};
const path=require("path"), F=require(path.join(__dirname,"../../functions/index.js")), admin=require(path.join(__dirname,"../../functions/node_modules/firebase-admin")), db=admin.firestore();
const sorun=[]; const k=(ad,ok,not="")=>{console.log((ok?"✅ ":"❌ ")+ad+(not&&!ok?" — "+String(not).slice(0,600):""));if(!ok)sorun.push(ad)};
(async()=>{
  const Y="bmYonetici0000000000000000y", u=x=>"bm"+x+"00000000000000000000z";
  const mk=async(uid,email,dogru=true)=>{await admin.auth().createUser({uid,...(email?{email,emailVerified:dogru}:{})});await db.doc(`users/${uid}`).set({n:uid.slice(2,8),g:"Kadın"})};
  await mk(Y,"yonetici@ornek.org");await db.doc("config/admins").set({uids:[Y]});await mk(u("A"),"ayla@ornek.org");await mk(u("B"),"mert@ornek.org");await mk(u("C"),"can@ornek.org",false);await mk(u("D"),null);await mk(u("E"),"ece@ornek.org");
  const ban=(uid,sure,o={})=>F.banla.run({auth:{uid:Y},data:{uid,reason:"Taciz / tehdit",aciklama:"Üç kişiye tehdit mesajı attı",sure,...o}}).then(r=>r,e=>({hata:String(e.message||e)}));
  const kayit=async uid=>{const l=(await db.collection("denetim").where("k","==","ban").get()).docs.map(d=>d.data()).filter(x=>x.he===uid);return JSON.stringify(l)}, al=()=>giden.splice(0);
  let r=await ban(u("A"),"sinirsiz"); k("Mail ayarı yokken ban yine tamamlanıyor",r.ok&&(await db.doc(`bans/${u("A")}`).get()).exists&&!al().length,JSON.stringify(r)); await db.doc(`bans/${u("A")}`).delete();
  await db.doc("config/mail").set({key:"test"});
  r=await ban(u("A"),"sinirsiz"); let g=al(),b=(await db.doc(`bans/${u("A")}`).get()).data();
  k("Süresiz banda sebep maili kişinin kendi adresine gidiyor",r.ok&&g.length===1&&g[0].to==="ayla@ornek.org",JSON.stringify([r,g]));
  k("Mailde sebep, açıklama ve itiraz yolu var",g[0]&&["Taciz / tehdit","Üç kişiye tehdit mesajı attı","bu maili yanıtla"].every(x=>g[0].html.includes(x)&&g[0].text.includes(x)));
  k("Konuda sebep yok, banlayan ve üyenin adı mailde yok",g[0]&&g[0].konu==="Kulis hesabınız hakkında"&&![Y,"Yoneti","yonetici@","ayla"].some(x=>(g[0].html+g[0].text).includes(x)),g[0]&&g[0].text);
  k("Hesap kapalı, ban kaydı tam",(await admin.auth().getUser(u("A"))).disabled&&b.until===null&&b.mail===true&&b.reason==="Taciz / tehdit",JSON.stringify(b)); k("Denetim kaydında mailin gittiği yazıyor",/Sebep maili.*Gitti/.test(await kayit(u("A"))),await kayit(u("A")));
  await ban(u("A"),"sinirsiz"); k("Aynı ban ikinci kez basılınca mail tekrarlanmıyor",!al().length); await ban(u("A"),"sinirsiz",{aciklama:"Yeni açıklama yazıldı buraya"}); k("Karar değişirse yeni mail gidiyor",al().length===1);
  for(const s of ["1s","3g","1y"]){r=await ban(u("B"),s);k(`Süreli banda mail gitmiyor (${s})`,r.ok&&!al().length,JSON.stringify(r))}
  r=await ban(u("C"),"sinirsiz");k("Doğrulanmamış adrese gitmiyor, ban tamam",r.ok&&!al().length&&/doğrulanmış mail adresi yok/.test(await kayit(u("C"))),await kayit(u("C"))); r=await ban(u("D"),"sinirsiz");k("Mail adresi olmayan hesap da banlanıyor",r.ok&&!al().length,JSON.stringify(r));
  patla=true;r=await ban(u("E"),"sinirsiz");patla=false;b=(await db.doc(`bans/${u("E")}`).get()).data();k("Mail sunucusu hata verirse ban yine tamam",r.ok&&!b.mail&&(await admin.auth().getUser(u("E"))).disabled&&/Gitmedi/.test(await kayit(u("E"))),JSON.stringify([r,b])); await ban(u("E"),"sinirsiz");k("Gidemeyen mail yeniden banlayınca deneniyor",al().length===1);
  r=await F.banla.run({auth:{uid:u("B")},data:{uid:u("A"),reason:"x",aciklama:"Yetkisiz kişi deniyor",sure:"sinirsiz"}}).then(()=>0,e=>e.code);k("Yetkisiz kişi ne ban ne mail atabiliyor",r==="permission-denied"&&!al().length,r);
  const s=(await db.doc(`mailSayac/${new Date(Date.now()+3*36e5).toISOString().slice(0,10)}`).get()).data()||{};k("Günlük mail sayacına işleniyor, toplu mail payından düşmüyor",s.top>=3&&!s.oto,JSON.stringify(s));
  console.log(sorun.length?"SORUN: "+sorun.length+"\n - "+sorun.join("\n - "):"HEPSİ TEMİZ"); process.exit(sorun.length?1:0);
})().catch(e=>{console.error(e);process.exit(2)});
