// Silinen sohbetler (emülatörde, 23 Aralık 2026): mesajlar kaybolmaz, kapalı arşive taşınır; hesap silinince kopya da gider.
process.env.FIRESTORE_EMULATOR_HOST="127.0.0.1:8080"; process.env.FIREBASE_AUTH_EMULATOR_HOST="127.0.0.1:9099"; process.env.FIREBASE_STORAGE_EMULATOR_HOST="127.0.0.1:9199";
const path=require("path"), admin=require(path.join(__dirname,"../../functions/node_modules/firebase-admin"));
admin.initializeApp({projectId:"kulis-1647d"}); const db=admin.firestore(), KOVA="kulis-1647d.firebasestorage.app", kova=admin.storage().bucket(KOVA), T=admin.firestore.Timestamp;
const sorun=[]; const k=(ad,ok,not="")=>{console.log((ok?"✅ ":"❌ ")+ad+(not&&!ok?" — "+not:""));if(!ok)sorun.push(ad)};
const olana=async(f,sn=60)=>{for(let i=0;i<sn*2;i++){try{if(await f())return true}catch(e){}await new Promise(r=>setTimeout(r,500))}return false};
const url=p=>`https://firebasestorage.googleapis.com/v0/b/${KOVA}/o/${encodeURIComponent(p)}?alt=media&token=0a1b`, dosyaVar=async p=>(await kova.file(p).exists())[0];
(async()=>{
  const U=[..."abcdef"].map(x=>"arsivUye0000000000000000000"+x), [A,B,C,D,E,F]=U, cid=(x,y)=>[x,y].sort().join("_");
  for(const u of U)await db.doc(`users/${u}`).set({n:"u"+u.slice(-1),g:"Kadın"});
  const kur=async(x,y,status,n,ek={})=>{const c=cid(x,y);await db.doc(`chats/${c}`).set({members:[x,y].sort(),reqBy:x,status,match:false,n,last:"son",lastBy:x,lastAt:T.now()});
    for(let i=0;i<n;i+=400){const b=db.batch();for(let j=i;j<Math.min(n,i+400);j++)b.set(db.doc(`chats/${c}/messages/m${String(j).padStart(4,"0")}`),{uid:j%2?x:y,t:"mesaj "+j,ts:T.fromMillis(Date.now()-1e6+j*1000)});await b.commit()}
    for(const [id,v] of Object.entries(ek))await db.doc(`chats/${c}/messages/${id}`).set({ts:T.fromMillis(Date.now()-5000),t:"",...v});return c};
  const arsiv=async c=>(await db.collection("sohbetArsiv").where("cid","==",c).get()).docs, bitti=async c=>{const a=await arsiv(c);return a.length===1&&typeof a[0].get("mesaj")==="number"&&a[0]};
  for(const p of [`m/${A}/foto1.jpg`,`m/${B}/ses1.webm`,`m/${A}/tek1.jpg`,`m/${C}/istek.jpg`,`m/${D}/d.jpg`])await kova.file(p).save(Buffer.from("deneme"),{contentType:"image/jpeg",resumable:false});

  // 1) açık sohbet: 450 mesaj + fotoğraf + ses + açılmamış tek görünümlük
  const AB=await kur(A,B,"open",450,{f1:{uid:A,img:url(`m/${A}/foto1.jpg`)},s1:{uid:B,aud:url(`m/${B}/ses1.webm`),dur:3},t1:{uid:A,img:url(`m/${A}/tek1.jpg`),tek:true}});
  await db.doc(`chats/${AB}/oyunlar/o1`).set({k:"xox"}); await db.doc(`perde/${AB}`).set({members:[A,B],status:"acik"});
  await db.doc(`chats/${AB}`).delete();
  k("Silinen sohbet arşive taşındı",await olana(()=>bitti(AB))); let a=(await arsiv(AB))[0], m=await a.ref.collection("m").get(), g=id=>m.docs.find(d=>d.id===id).data();
  k("453 mesajın hepsi arşivde",m.size===453&&a.get("mesaj")===453,m.size+" / "+a.get("mesaj")); k("Metin, yazan ve saat aynen duruyor",g("m0007").t==="mesaj 7"&&g("m0007").uid===A&&!!g("m0007").ts.toMillis);
  k("Eski yerinde mesaj kalmadı",(await db.collection(`chats/${AB}/messages`).get()).empty);
  k("Fotoğraf arşive taşındı, eski adresi öldü",g("f1").imgYol&&!g("f1").img&&await dosyaVar(g("f1").imgYol)&&!(await dosyaVar(`m/${A}/foto1.jpg`)),JSON.stringify(g("f1")));
  k("Ses arşive taşındı",g("s1").audYol&&!g("s1").aud&&await dosyaVar(g("s1").audYol)&&!(await dosyaVar(`m/${B}/ses1.webm`)));
  k("Açılmamış tek görünümlük fotoğraf saklanmaz",!g("t1").img&&!g("t1").imgYol&&!(await dosyaVar(`m/${A}/tek1.jpg`)));
  k("Oyun ve perde kaydı silindi",await olana(async()=>(await db.collection(`chats/${AB}/oyunlar`).get()).empty&&!(await db.doc(`perde/${AB}`).get()).exists));

  // 2) aynı iki kişi yeniden yazışır: eski mesajlar geri gelmez, ikinci silme ayrı kopya olur
  await db.doc(`chats/${AB}`).set({members:[A,B].sort(),reqBy:A,status:"open",n:1}); await db.doc(`chats/${AB}/messages/yeni`).set({uid:A,t:"yeniden merhaba",ts:T.now()});
  k("Yeni sohbette eski mesaj yok",(await db.collection(`chats/${AB}/messages`).get()).size===1); await new Promise(r=>setTimeout(r,1500)); await db.doc(`chats/${AB}`).delete();
  k("İkinci silme ayrı kopya",await olana(async()=>{const l=await arsiv(AB);return l.length===2&&l.every(x=>typeof x.get("mesaj")==="number")&&l.reduce((t,x)=>t+x.get("mesaj"),0)===454}));

  // 3) reddedilen istek saklanmaz
  const CD=await kur(C,D,"wait",1,{r1:{uid:C,img:url(`m/${C}/istek.jpg`)}}); await db.doc(`chats/${CD}`).delete();
  k("Reddedilen isteğin mesajı ve fotoğrafı silinir",await olana(async()=>(await db.collection(`chats/${CD}/messages`).get()).empty&&!(await dosyaVar(`m/${C}/istek.jpg`)))); k("Reddedilen isteğin kopyası yok",(await arsiv(CD)).length===0);

  // 4) hesap silme: önceki kopyalar ve o anda silinen sohbetler
  await db.doc(`users/${B}`).delete();
  k("Hesap silinince eski sohbet kopyaları gider",await olana(async()=>(await arsiv(AB)).length===0&&(await a.ref.collection("m").limit(1).get()).empty)); k("Kopyanın dosyaları da gider",await olana(async()=>!(await kova.getFiles({prefix:"arsiv/"+a.id+"/"}))[0].length));
  const DE=await kur(D,E,"open",30,{f:{uid:D,img:url(`m/${D}/d.jpg`)}}); await Promise.all([db.doc(`chats/${DE}`).delete(),db.doc(`users/${E}`).delete()]);
  k("Sohbet ve hesap aynı anda silinince kopya kalmaz",await olana(async()=>(await db.collection(`chats/${DE}/messages`).get()).empty)); await new Promise(r=>setTimeout(r,6000));
  k("Aynı anda silmede arşiv ve dosya boş",(await arsiv(DE)).length===0&&!(await kova.getFiles({prefix:"arsiv/"+DE}))[0].length);
  const DF=await kur(D,F,"open",3); await db.doc(`chats/${DF}`).delete(); await olana(()=>bitti(DF)); k("Hesabı duran başka çiftin kopyası duruyor",(await arsiv(DF)).length===1);
  console.log(sorun.length?"SORUN: "+sorun.length:"HEPSİ TEMİZ"); process.exit(sorun.length?1:0);
})().catch(e=>{console.error(e);process.exit(2)});
