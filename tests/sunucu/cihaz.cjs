// Bir telefonun bildirimi tek hesaba gider (1 Ocak 2027, emülatörde): çıkış, hesap değiştirme, sırasız gelen olay, simgedeki sayı. Gerçek bildirim gitmez.
// Kullanım (CI): firebase emulators:exec --only auth,firestore,database --project kulis-1647d "node tests/sunucu/cihaz.cjs"
process.env.FIRESTORE_EMULATOR_HOST="127.0.0.1:8080"; process.env.FIREBASE_AUTH_EMULATOR_HOST="127.0.0.1:9099"; process.env.FIREBASE_DATABASE_EMULATOR_HOST="127.0.0.1:9000";
process.env.GCLOUD_PROJECT="kulis-1647d"; process.env.FIREBASE_CONFIG=JSON.stringify({projectId:"kulis-1647d"});
const path=require("path"),admin=require(path.join(__dirname,"../../functions/node_modules/firebase-admin"));
const F=require(path.join(__dirname,"../../functions/index.js")),db=admin.firestore();
const giden=[];Object.getPrototypeOf(admin.messaging()).sendEachForMulticast=async m=>{giden.push(m);return {successCount:m.tokens.length,failureCount:0,responses:m.tokens.map(()=>({success:true}))}};
const sorun=[];const k=(ad,ok,not="")=>{console.log((ok?"✅ ":"❌ ")+ad+(!ok&&not!==""?" — "+not:""));if(!ok)sorun.push(ad)};
const A="czA0000000000000000000000001",B="czB0000000000000000000000002",FTS=require(path.join(__dirname,"../../functions/node_modules/firebase-admin/lib/firestore")).Timestamp;
const IPH="kulis-app Mozilla/5.0 (iPhone; CPU iPhone OS 26_4 like Mac OS X)",AND="kulis-app Mozilla/5.0 (Linux; Android 15)";
const K=(u,t)=>db.doc(`users/${u}/push/${t}`),S=t=>db.doc(`cihazSahip/${t}`),var_=async r=>(await r.get()).exists,sahip=async t=>{const d=await S(t).get();return d.exists?d.get("uid"):null};
let saat=Date.now()-1e6;const yaz=(u,t,ua=IPH)=>K(u,t).set({ua,ts:FTS.fromMillis(saat+=1000)});
const geldi=async(u,t)=>F.cihazGeldi.run({data:await K(u,t).get(),params:{uid:u,token:t}});
const sil=async(u,t)=>{const d=await K(u,t).get();await K(u,t).delete();return()=>F.cihazGitti.run({data:d,params:{uid:u,token:t}})};
const say=()=>giden.map(m=>m.tokens.join()+":"+m.apns.payload.aps.badge).join(" ");
setTimeout(()=>{console.error("❌ 2 dakikada bitmedi");process.exit(1)},120e3);
(async()=>{
  await db.doc(`users/${A}/senkron/rozet`).set({n:19});await db.doc(`users/${B}/senkron/rozet`).set({n:2});
  await yaz(A,"t1");await yaz(A,"t2");await geldi(A,"t1");await geldi(A,"t2");k("Telefon ilk hesaba bağlandı, simgede 19",await sahip("t1")===A&&say()==="t1:19 t2:19",say());
  giden.length=0;await yaz(B,"t1");await geldi(B,"t1");
  k("Çıkış yapmadan başka hesaba girince eski kayıt düştü",!await var_(K(A,"t1"))&&await var_(K(B,"t1"))&&await sahip("t1")===B);
  k("Simgede yeni hesabın sayısı: 2",say()==="t1:2",say());k("Eski hesabın öbür telefonu duruyor",await var_(K(A,"t2"))&&await sahip("t2")===A);
  k("Düzeltme sessiz",giden.every(m=>!m.apns.payload.aps.alert&&!m.apns.payload.aps.sound&&!m.data&&!m.notification));
  giden.length=0;await F.cihazGitti.run({data:{data:()=>({ua:IPH})},params:{uid:A,token:"t1"}});k("Eski kaydın silinme olayı yeni hesabın sayısını bozmuyor",giden.length===0&&await sahip("t1")===B,say());
  await (await sil(B,"t1"))();k("Çıkınca simge 0, sahip kaydı kalktı",say()==="t1:0"&&await sahip("t1")===null,say());
  giden.length=0;await yaz(A,"t1");await geldi(A,"t1");k("Yeniden girince sayı geri geliyor",say()==="t1:19"&&await sahip("t1")===A,say());
  // silme olayı gecikti, kişi bu arada yeniden girdi
  giden.length=0;const gec=await sil(A,"t1");await yaz(A,"t1");await geldi(A,"t1");await gec();k("Geciken çıkış olayı yeni girişi bozmuyor",await sahip("t1")===A&&say()==="t1:19",say());
  // olaylar ters sırada: önce A, sonra B girdi; önce B'nin olayı işlendi
  await yaz(A,"t3");await yaz(B,"t3");await geldi(B,"t3");await geldi(A,"t3");k("Ters sırada gelen olayda son giren kalıyor",!await var_(K(A,"t3"))&&await var_(K(B,"t3"))&&await sahip("t3")===B);
  giden.length=0;await yaz(A,"t4",AND);await geldi(A,"t4");await yaz(B,"t4",AND);await geldi(B,"t4");await (await sil(B,"t4"))();k("Android'de kayıt taşınıyor, sayı gönderilmiyor",!await var_(K(A,"t4"))&&giden.length===0,say());
  // gönderim hata verse de kayıt düzgün kalır
  Object.getPrototypeOf(admin.messaging()).sendEachForMulticast=async()=>{throw new Error("deneme")};await yaz(A,"t5");await geldi(A,"t5");k("Gönderim hata verse de iş bitiyor",await sahip("t5")===A);
  console.log(sorun.length?`\n❌ ${sorun.length} sorun`:"\n✅ Hepsi geçti");process.exit(sorun.length?1:0);
})().catch(e=>{console.error(e);process.exit(1)});
