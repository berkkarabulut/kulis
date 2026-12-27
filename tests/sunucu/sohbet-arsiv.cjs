// Silinen sohbetler (emülatörde, 23 Aralık 2026): mesajlar kaybolmaz, kapalı arşive taşınır; hesap silinince kopya 2 yıl daha durur (24 Aralık 2026).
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

  // 4) hesap silme: kopyalar 2 yıl daha durur, süre dolunca gider
  const FTS=T, G=864e5, YIL2=730*G, yakin=t=>Math.abs(t.toMillis()-Date.now()-YIL2)<10*60e3;
  const yokEt=async r=>{await kova.deleteFiles({prefix:`arsiv/${r.id}/`,force:true});await db.recursiveDelete(r)};
  const YS=require("../../functions/yasal-sakla.js")({db,admin,FV:admin.firestore.FieldValue,FTS,logger:console,BUCKET:KOVA,arsivYokEt:yokEt,onDocumentDeleted:()=>null});
  const sil=async u=>{const b=db.batch();b.delete(db.doc(`users/${u}/private/info`));b.delete(db.doc(`users/${u}`));await b.commit()};
  for(const u of U)await db.doc(`users/${u}/private/info`).set({ad:"Ad"+u.slice(-1),soyad:"Soyad",email:u.slice(-1)+"@ornek.com",b:"1990-01-01"});
  k("Hesaplar açıkken kopyanın silinme günü yok",(await arsiv(AB)).every(x=>!x.get("sil")));
  await db.collection("reports").doc("s1").set({by:C,target:D,key:"k:"+D,reason:"Taciz",status:"kapandi",ts:T.now()});
  await db.collection("reports").doc("s2").set({ekip:true,target:F,key:"u:"+F,reason:"Fotoğraf",status:"yoksayildi",ts:T.now()});
  for(const s of ["2026-12-25","2026-12-27"])await db.doc(`users/${B}/private/onay_${s}`).set({surum:s,ts:T.now(),yol:"kayit"});
  await sil(B);
  const {adresOzet}=require(path.join(__dirname,"../../functions/posta.js"));
  k("Onay kaydı 2 yıl saklanıyor: iki sürüm, tarih, e-postanın özeti; ad ve e-posta yok",await olana(async()=>{const x=(await db.doc(`onaySakla/${B}`).get()).data();return x&&x.onay.length===2&&x.onay.every(o=>o.ts)&&x.eposta===adresOzet("b@ornek.com")&&yakin(x.sil)&&!JSON.stringify(x).includes("b@ornek")&&!("ad" in x)}));
  k("Onay belgeleri hesaptan silindi",await olana(async()=>!(await db.doc(`users/${B}/private/onay_2026-12-25`).get()).exists));
  k("Hesap silinince kopyalar duruyor, 2 yıl sonrasına tarih yazılıyor",await olana(async()=>{const l=await arsiv(AB);return l.length===2&&l.every(x=>x.get("sil")&&yakin(x.get("sil")))}));
  k("Mesajlar ve dosyalar yerinde",(await a.ref.collection("m").get()).size===453&&await dosyaVar(g("f1").imgYol)&&await dosyaVar(g("s1").audYol));
  const ilk=(await arsiv(AB))[0].get("sil").toMillis(); await sil(A); await new Promise(r=>setTimeout(r,6000));
  k("Öbür hesap da silinince süre uzamıyor",(await arsiv(AB)).find(x=>x.get("sil").toMillis()===ilk)!==undefined&&(await arsiv(AB)).length===2);
  k("Şikâyete karışmayanın adı ve e-postası saklanmıyor",!(await db.doc(`yasalSakla/${A}`).get()).exists&&!(await db.doc(`yasalSakla/${B}`).get()).exists&&!(await db.doc(`users/${B}/private/info`).get()).exists);
  // sohbet ve hesap aynı anda silinir (üyenin gerçek silme yolu)
  const DE=await kur(D,E,"open",30,{f:{uid:D,img:url(`m/${D}/d.jpg`)}}); await Promise.all([db.doc(`chats/${DE}`).delete(),sil(D)]);
  k("Aynı anda silmede mesajların hepsi ve fotoğraf arşivde",await olana(async()=>{const x=await bitti(DE);if(!x||x.get("mesaj")!==31||!x.get("sil")||!yakin(x.get("sil")))return false;const f=(await x.ref.collection("m").doc("f").get()).data();return f.imgYol&&await dosyaVar(f.imgYol)}));
  k("Şikâyet edilenin adı, e-postası ve takma adı 2 yıl saklanıyor",await olana(async()=>{const x=(await db.doc(`yasalSakla/${D}`).get()).data();return x&&x.email==="d@ornek.com"&&x.ad==="Add"&&x.takmaAd==="ud"&&yakin(x.sil)}));
  await sil(C); k("Şikâyet edenin bilgisi de saklanıyor",await olana(async()=>((await db.doc(`yasalSakla/${C}`).get()).data()||{}).email==="c@ornek.com"));
  await db.doc(`bans/${E}`).set({by:"x",reason:"Taciz",ts:T.now()}); await sil(E); k("Banlının bilgisi de saklanıyor",await olana(async()=>((await db.doc(`yasalSakla/${E}`).get()).data()||{}).email==="e@ornek.com"));
  await sil(F); await new Promise(r=>setTimeout(r,6000)); k("Otomatik kontrolde sorun çıkmayanın bilgisi saklanmıyor",!(await db.doc(`yasalSakla/${F}`).get()).exists);
  // reşit olmadığı için kapatılan hesap: saklanmaz; başka şikâyete karıştıysa durur
  const [G1,H1,K1]=["g","h","k"].map(x=>"arsivUye0000000000000000000"+x);for(const u of [G1,H1,K1]){await db.doc(`users/${u}`).set({n:"u",g:"Erkek"});await db.doc(`users/${u}/private/info`).set({ad:"Yas",email:"y@ornek.com"})}
  await db.doc(`bans/${G1}`).set({by:"x",reason:"Reşit olmayan kullanıcı",ts:T.now()});await db.doc(`bans/${H1}`).set({by:"x",reason:"Reşit olmayan kullanıcı",ts:T.now()});await db.collection("reports").doc("s3").set({by:K1,target:H1,key:"k:"+H1,reason:"Taciz veya rahatsız etme",status:"kapandi",ts:T.now()});
  const GK=await kur(G1,K1,"open",3),HK=await kur(H1,K1,"open",3);await db.doc(`chats/${GK}`).delete();await db.doc(`chats/${HK}`).delete();await olana(async()=>await bitti(GK)&&await bitti(HK));await sil(G1);await sil(H1);
  k("Reşit olmayanın mesaj kopyası siliniyor",await olana(async()=>(await arsiv(GK)).length===0));await new Promise(r=>setTimeout(r,5000));k("Reşit olmayanın kimliği saklanmıyor",!(await db.doc(`yasalSakla/${G1}`).get()).exists);
  k("Tacizden şikâyet edildiyse kanıt duruyor",await olana(async()=>{const l=await arsiv(HK);return l.length===1&&!!l[0].get("sil")&&(await db.doc(`yasalSakla/${H1}`).get()).exists}));
  k("Reşit olmayanın onay kaydı saklanmıyor",!(await db.doc(`onaySakla/${G1}`).get()).exists);
  // süresi dolanlar
  await kova.file(`m/${A}/artik.jpg`).save(Buffer.from("x"),{resumable:false}); await db.doc("chats/duran").set({members:[E,"baskaUye000000000000000001"],status:"open"}); await kova.file(`m/${E}/duran.jpg`).save(Buffer.from("x"),{resumable:false});
  await YS.temizle(Date.now()); k("Süresi dolmadan hiçbir şey silinmiyor",(await arsiv(AB)).length===2&&(await db.doc(`yasalSakla/${D}`).get()).exists&&await dosyaVar(`m/${A}/artik.jpg`));
  await YS.temizle(Date.now()+3*G); k("Arşive girmeyen artık dosyalar 2 gün sonra gidiyor",!(await dosyaVar(`m/${A}/artik.jpg`))&&(await arsiv(AB)).length===2);
  k("Karşı tarafta duran sohbetin fotoğrafı silinmiyor",await dosyaVar(`m/${E}/duran.jpg`));
  await YS.temizle(Date.now()+YIL2+G); k("2 yıl dolunca kopya, dosyalar ve kimlik gidiyor",(await arsiv(AB)).length===0&&(await arsiv(DE)).length===0&&(await a.ref.collection("m").limit(1).get()).empty&&!(await kova.getFiles({prefix:"arsiv/"+a.id+"/"}))[0].length&&(await db.collection("yasalSakla").get()).empty);
  k("2 yıl dolunca onay kaydı da gidiyor",(await db.collection("onaySakla").get()).empty);
  console.log(sorun.length?"SORUN: "+sorun.length:"HEPSİ TEMİZ"); process.exit(sorun.length?1:0);
})().catch(e=>{console.error(e);process.exit(2)});
