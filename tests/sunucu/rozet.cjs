// Uygulama simgesindeki sayı, sunucu tarafı (emülatörde): hangi bildirim kaç artırır, telefona hangi sayı gider, site düzeltince iPhone'a sessiz düzeltme gider mi.
// Gerçek bildirim gitmez: gönderme işlevi yakalanır. Kullanım (CI): firebase emulators:exec --only auth,firestore,database --project kulis-1647d "node tests/sunucu/rozet.cjs"
process.env.FIRESTORE_EMULATOR_HOST="127.0.0.1:8080"; process.env.FIREBASE_AUTH_EMULATOR_HOST="127.0.0.1:9099"; process.env.FIREBASE_DATABASE_EMULATOR_HOST="127.0.0.1:9000";
process.env.GCLOUD_PROJECT="kulis-1647d"; process.env.FIREBASE_CONFIG=JSON.stringify({projectId:"kulis-1647d"});
const path=require("path"),admin=require(path.join(__dirname,"../../functions/node_modules/firebase-admin"));
const F=require(path.join(__dirname,"../../functions/index.js")),db=admin.firestore();
const giden=[];Object.getPrototypeOf(admin.messaging()).sendEachForMulticast=async m=>{giden.push(m);return {successCount:m.tokens.length,failureCount:0,responses:m.tokens.map(()=>({success:true}))}};
const sorun=[];const k=(ad,ok,not="")=>{console.log((ok?"✅ ":"❌ ")+ad+(!ok&&not!==""?" — "+not:""));if(!ok)sorun.push(ad)};
const TS=admin.firestore.FieldValue.serverTimestamp(),A="rzA0000000000000000000000001",B="rzB0000000000000000000000002",C="rzC0000000000000000000000003",cid=[A,B].sort().join("_");
const R=db.doc(`users/${A}/senkron/rozet`),say=async()=>{const d=await R.get();return d.exists?d.get("n"):null};
const son=()=>giden[giden.length-1]||{},aps=m=>((m.apns||{}).payload||{}).aps||{};
setTimeout(()=>{console.error("❌ 3 dakikada bitmedi");process.exit(1)},180e3);
(async()=>{
  for(const [u,n] of [[A,"ayse"],[B,"mert"],[C,"can"]])await db.doc(`users/${u}`).set({n,g:"Kadın",createdAt:TS,lastSeen:TS});
  await db.doc(`users/${A}/push/iph`).set({ua:"kulis-app Mozilla/5.0 (iPhone; CPU iPhone OS 26_4 like Mac OS X)",ts:TS});
  await db.doc(`users/${A}/push/ipad`).set({ua:"kulis-app Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)",ts:TS});
  await db.doc(`users/${A}/push/and`).set({ua:"kulis-app Mozilla/5.0 (Linux; Android 15)",ts:TS});
  await db.doc(`users/${A}/push/web`).set({ua:"Mozilla/5.0 (Windows NT 10.0)",ts:TS});
  const bild=async(uid,v)=>{const ref=db.collection(`users/${uid}/notifs`).doc();await ref.set({read:false,ts:TS,...v});await F.bildirimTelefona.run({data:await ref.get(),params:{uid,nid:ref.id}});return ref};
  await bild(A,{type:"react",from:B,text:"itirafına tepki verdi",go:{post:"p"}});
  k("İlk bildirim: sayı 1, iPhone'a 1 gitti",await say()===1&&aps(son()).badge===1&&aps(son()).alert.body.includes("tepki"),JSON.stringify(aps(son())));
  k("Web'e giden veride sayı var ve yazı",son().data.rozet==="1"&&son().data.title&&Object.values(son().data).every(x=>typeof x==="string"),JSON.stringify(son().data));
  k("Dört cihaza da gitti",son().tokens.length===4,son().tokens);
  await bild(A,{type:"kulissaati",text:"Kulis Saati başladı"});k("Kulis'ten gelen bildirim de sayılıyor: 2",await say()===2&&aps(son()).badge===2,await say());
  await db.doc(`chats/${cid}`).set({members:[A,B].sort(),reqBy:A,status:"open",last:"x",lastBy:B,lastAt:TS,n:1});
  const mesaj=async t=>{const ref=db.collection(`chats/${cid}/messages`).doc();await ref.set({uid:B,t,ts:TS});await F.mesajBildirimi.run({data:await ref.get(),params:{cid,mid:ref.id}})};
  await mesaj("selam");k("Mesaj gelince 3",await say()===3&&aps(son()).badge===3,await say());
  await mesaj("orada mısın");await mesaj("alo");k("Aynı kişinin 2. ve 3. mesajı sayıyı artırmıyor (Mesajlar'daki gibi sohbet başına 1)",await say()===3&&aps(son()).badge===3,await say());
  k("Android'de bu bildirimin adedi 3",son().android.notification.notificationCount===3,JSON.stringify(son().android));
  // aynı anda gelenler kaybolmaz
  await Promise.all([1,2,3,4,5].map(i=>bild(A,{type:"cm",from:C,text:"yorum "+i,go:{post:"p"}})));k("Aynı anda 5 bildirim: 8",await say()===8,await say());
  // site okundu yazınca
  const degis=async(o,y)=>{if(o)await R.set(o);const once=await R.get();await R.set(y);await F.rozetDuzelt.run({data:{before:once,after:await R.get()},params:{uid:A}})};
  giden.length=0;await degis({n:8,k:"sunucu",ts:TS},{n:0,k:"site",ts:TS});
  k("Okuyunca iPhone ve iPad'e 0 gitti, Android ve web'e gitmedi",giden.length===1&&aps(son()).badge===0&&[...son().tokens].sort().join()==="ipad,iph",JSON.stringify(giden));
  k("Düzeltme sessiz: yazı ve ses yok",!aps(son()).alert&&!aps(son()).sound&&!son().notification&&!son().data);
  giden.length=0;await degis({n:2,k:"sunucu",ts:TS},{n:2,k:"site",ts:TS});k("Sayı aynıysa düzeltme gitmiyor",giden.length===0);
  await degis({n:2,k:"site",ts:TS},{n:3,k:"sunucu",ts:TS});k("Sunucunun kendi artırması ayrıca düzeltme göndermiyor",giden.length===0);
  // bildirimi olmayan cihaz
  await bild(C,{type:"react",from:B,text:"itirafına tepki verdi",go:{post:"p"}});k("Bildirimi açık olmayan üyeye kayıt açılmıyor",!(await db.doc(`users/${C}/senkron/rozet`).get()).exists&&giden.length===0);
  console.log(sorun.length?`\n❌ ${sorun.length} sorun`:"\n✅ Hepsi geçti");process.exit(sorun.length?1:0);
})().catch(e=>{console.error(e);process.exit(1)});
