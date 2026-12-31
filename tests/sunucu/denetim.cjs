// Denetim merkezi (emülatörde): hangi iş denetim kaydına ve canlı akışa düşüyor, anonim yazan hiçbir yoldan belli oluyor mu, mesaj içeriği sızıyor mu.
// Emülatör silenin kimliğini gerçek vermez (hep aynı sahte adres): silmeden önce _testKim/kim yazılır, denetim.js bunu sadece emülatörde okur.
process.env.FIRESTORE_EMULATOR_HOST="127.0.0.1:8080";process.env.FIREBASE_AUTH_EMULATOR_HOST="127.0.0.1:9099";process.env.FIREBASE_DATABASE_EMULATOR_HOST="127.0.0.1:9000";
const path=require("path"),M=require("module").createRequire(path.join(__dirname,"../../functions/index.js")),admin=M("firebase-admin"),{Timestamp,FieldValue}=M("firebase-admin/firestore");
const P="kulis-1647d",RT="https://kulis-1647d-default-rtdb.europe-west1.firebasedatabase.app";admin.initializeApp({projectId:P,databaseURL:RT});const db=admin.firestore(),rt=admin.database();
const sorun=[],k=(ad,ok,not="")=>{console.log((ok?"✅ ":"❌ ")+ad+(not&&!ok?" — "+not:""));if(!ok)sorun.push(ad)},bek=ms=>new Promise(r=>setTimeout(r,ms));
const BERK="yoneticiUid0000000000001",MOD="moderatorUid000000000001",A="aliUid0000000000000000001",B="buketUid00000000000000001",C="canerUid00000000000000001";
const akis=async()=>Object.values((await rt.ref("denetim/akis").get()).val()||{}),kay=async()=>(await db.collection("denetim").get()).docs.map(d=>({id:d.id,...d.data()}));
const temiz=async()=>{await rt.ref("denetim/akis").remove();for(const d of (await db.collection("denetim").get()).docs)await d.ref.delete()};
const bekle=async(f,n=40)=>{for(let i=0;i<n;i++){const x=await f();if(x)return x;await bek(400)}return null};
const K=kk=>bekle(async()=>(await kay()).find(x=>x.k===kk)),Q=kk=>bekle(async()=>(await akis()).find(x=>x.k===kk));
const kim=u=>u?db.doc("_testKim/kim").set({u}):db.doc("_testKim/kim").delete(),det=(x,a)=>((x&&x.d||[]).find(z=>z.a===a)||{}).v;
(async()=>{
  await db.doc("config/admins").set({uids:[BERK]});await db.doc("config/moderators").set({uids:[MOD]});await db.doc("config/moderation").set({words:["kotukelime"],re:""});
  const eski=Timestamp.fromMillis(Date.now()-5*864e5);
  for(const [u,n] of [[BERK,"berk"],[MOD,"moderatorum"],[A,"ali"],[B,"buket"],[C,"caner"]]){await admin.auth().createUser({uid:u,email:n+"@ornek.com",emailVerified:true}).catch(()=>{});await db.doc("users/"+u).set({n,g:"Erkek",createdAt:eski})}
  const tok=async uid=>{const r=await fetch("http://127.0.0.1:9099/identitytoolkit.googleapis.com/v1/accounts:signInWithCustomToken?key=x",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({token:await admin.auth().createCustomToken(uid),returnSecureToken:true})});return (await r.json()).idToken};
  const fn=async(ad,uid,data)=>{const r=await fetch(`http://127.0.0.1:5001/${P}/europe-west1/${ad}`,{method:"POST",headers:{"Content-Type":"application/json",...(uid?{Authorization:"Bearer "+await tok(uid)}:{})},body:JSON.stringify({data})});return r.json()};
  const ts=()=>FieldValue.serverTimestamp();await bek(3000);await temiz();let x,y,l;

  // --- canlı akış ---
  await db.doc("posts/p1").set({uid:A,t:"Bu benim itirafım işte",cat:"ask",r:{},cm:0,ts:ts(),a:{n:"ali"}});x=await Q("itiraf");k("Yeni itiraf canlıya düşer",x&&x.u===A&&x.t==="itiraf",JSON.stringify(x));
  const an=await fn("anonimItiraf",A,{t:"Kimse bilmesin diye anonim yazdım",cat:"kimse"});x=await Q("anonItiraf");k("Anonim itiraf yazarsız düşer",x&&!x.u&&!x.x,JSON.stringify([an,x]));
  await db.doc("posts/pEski").set({uid:B,t:"eski yazı askıdan döndü",cat:"ask",r:{},cm:0,ts:eski});await bek(2500);k("Askıdan dönen eski yazı yeni itiraf sayılmaz",(await akis()).filter(z=>z.k==="itiraf").length===1);
  await db.doc(`chats/${A}_${B}`).set({members:[A,B],reqBy:A,status:"open",match:false,lastAt:ts()});await db.collection(`chats/${A}_${B}/messages`).add({uid:A,t:"cok gizli mesaj metni",ts:ts()});x=await Q("mesaj");y=await Q("istek");k("Mesaj: sadece yazan görünür",x&&x.u===A&&Object.keys(x).sort().join()==="k,t,ts,u"&&y&&y.u===A,JSON.stringify([x,y]));
  await db.doc(`posts/p1/reactions/${B}`).set({k:"begen"});x=await Q("tepki");k("Tepki düşer",x&&x.u===B);
  await db.collection("posts/p1/comments").doc("cm1").set({uid:B,t:"yorum metni burada",ts:ts(),a:{n:"buket"}});x=await Q("yorum");k("Yorum düşer, metni düşmez",x&&x.u===B&&!x.x,JSON.stringify(x));
  // hata panelden silinse de telefon türü ve site sürümü burada kalır; telefonun modeli ve hatanın metni yazılmaz (27 Aralık 2026)
  const UA="Mozilla/5.0 (Linux; Android 14; SM-A045F Build/UP1A.231005.007; wv) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/131.0.0.0 Mobile Safari/537.36",hata=async v=>{await temiz();const r=await db.collection("errors").add({uid:A,msg:"gizli kalacak hata metni",where:"depo",ts:ts(),...v});await Q("hata");await r.delete();await bek(1500);return (await akis()).find(z=>z.k==="hata")};
  x=await hata({ua:UA,v:"496340c0c7"});k("Hata düşer, panelden silinince telefon türü ve site sürümü kalır",x&&x.u===A&&x.x==="depo"&&x.c==="Android 14 uygulama"&&x.v==="496340c0c7",JSON.stringify(x));
  k("Hatada telefonun modeli ve hatanın metni yazılmaz",x&&Object.keys(x).sort().join()==="c,k,t,ts,u,v,x"&&!/SM-A045F|gizli|Mozilla/.test(JSON.stringify(x)),JSON.stringify(x));
  x=await hata({});k("Telefonu ve sürümü olmayan hata da düşer",x&&x.x==="depo"&&!("c" in x)&&!("v" in x),JSON.stringify(x));
  x=await hata({ua:{a:1},v:"<b>"+"y z".repeat(200)});y=await hata({ua:UA,v:{a:1}});k("Üyenin cihazından gelen uydurma sürüm kırpılır, kaydı düşürmez",x&&/^[\w.-]{1,20}$/.test(x.v)&&y&&y.c==="Android 14 uygulama"&&!("v" in y),JSON.stringify([x,y]));
  let TT;try{TT=require("../../functions/telefon-turu.js")}catch(e){TT=()=>"dosya yok"}
  const IP="Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) ",turler=[[UA,"Android 14 uygulama"],[UA.replace("; wv",""),"Android 14 tarayıcı"],[UA+" Instagram 361.0.0.46.88 Android","Android 14 sosyal medya içi"],[IP+"Version/18.1 Mobile/15E148 Safari/604.1","iPhone 18 tarayıcı"],[IP+"Mobile/15E148 KulisIOS/12","iPhone 18 uygulama"],[IP+"Mobile/15E148 Instagram 361.0.0.32.82","iPhone 18 sosyal medya içi"],["Mozilla/5.0 (iPad; CPU OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Mobile/15E148 Safari/604.1","iPad 17 tarayıcı"],["Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) KulisIOS/12","iPad uygulama"],["Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36","Windows"],["Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15","Mac"],["Mozilla/5.0 (X11; Linux x86_64)","başka"],["",""],[null,""]];
  l=turler.filter(([a,b])=>TT(a)!==b).map(([a,b])=>b+" yerine "+TT(a));k("Telefon türü doğru ayrılıyor (uygulama, tarayıcı, Instagram içi)",!l.length,l.join(", "));await temiz();
  await fn("misafirOlay",null,{olay:"kayitAc",cid:"cihaz00001"});await fn("misafirOlay",null,{olay:"kayitAc",cid:"cihaz00001"});x=await Q("m_kayitAc");await bek(1000);k("Misafir kayıt ekranını açınca bir kez düşer, kimliği yok",x&&!x.u&&!x.x&&(await akis()).filter(z=>z.k==="m_kayitAc").length===1,JSON.stringify(x));
  // giriş hatasının sebebi (28 Aralık 2026)
  {const nd=async(olay,neden,ek)=>{await temiz();await fn("misafirOlay",null,{olay,cid:"nd"+Math.random().toString(36).slice(2),neden,v:"c3b74dab49",...ek});return await Q("m_"+olay)};
  for(const o of ["gHata","aHata","kodHata"]){x=await nd(o,"auth/account-exists-with-different-credential");k("Giriş hatasının sebebi ve sürümü düşer: "+o,x&&!x.u&&x.x==="auth/account-exists-with-different-credential"&&x.v==="c3b74dab49",JSON.stringify(x))}
  x=await nd("gHata","hata ali.veli@gmail.com https://a.b/c?t=1 +90 532 111 22 33 AbCdEf1234567890XyZ99 <img src=x> son");k("Sebepte e-posta, adres, telefon numarası, kimlik ve etiket kalmaz",x&&/^hata/.test(x.x)&&/son$/.test(x.x)&&!/ali|gmail|a\.b|532|AbCdEf|<|>/.test(x.x),JSON.stringify(x));
  x=await nd("aHata","ç ".repeat(400));k("Uzun sebep kırpılır",x&&x.x.length<=81,JSON.stringify(x));
  x=await nd("gHata",{a:1},{v:{b:1}});k("Uydurma sebep kaydı düşürmez",x&&!("x" in x)&&!("v" in x),JSON.stringify(x));
  x=await nd("gHata",undefined,{v:undefined});k("Eski sürümün sebepsiz hatası da düşer",x&&!("x" in x),JSON.stringify(x));
  x=await nd("kayitAc","sızmasın");k("Hata olmayan adımda sebep yazılmaz",x&&!("x" in x)&&!("c" in x)&&!("v" in x),JSON.stringify(x));await temiz()}
  await Promise.all(Array.from({length:60},(_,i)=>fn("misafirOlay",null,{olay:"kodGitti",cid:"sel"+i})));await bek(1500);l=(await akis()).filter(z=>/^m_/.test(z.k)).length;k("Misafir ucu akışı dolduramaz (sınır var)",l<=200&&l>1,String(l));

  // --- ban ---
  await temiz();let r=await fn("banla",MOD,{uid:C,reason:"Spam / reklam",aciklama:"Sürekli reklam linki atıyor",sure:"3g"});x=await K("ban");k("Ban: kim, kime, süre, sebep, açıklama",r.result&&x&&x.by===MOD&&x.byN==="moderatorum"&&x.he===C&&x.heN==="caner"&&det(x,"Süre")==="3 gün"&&det(x,"Sebep")==="Spam / reklam"&&/reklam linki/.test(det(x,"Açıklama")),JSON.stringify([r,x]));
  k("Ban canlıya da düşer",!!(await Q("ban")));k("Kayıt 90 gün sonra silinmek üzere işaretli",x&&Math.abs(x.sil.toMillis()-Date.now()-90*864e5)<3e5);
  r=await fn("banKaldir",BERK,{uid:C});x=await K("banKaldir");k("Ban kaldırma: kaldıran ve eski sebep",x&&x.by===BERK&&x.he===C&&det(x,"Ban sebebi")==="Spam / reklam",JSON.stringify(x));
  await fn("banKaldir",BERK,{uid:C});await bek(1200);k("Banı olmayanda ikinci kayıt oluşmaz",(await kay()).filter(z=>z.k==="banKaldir").length===1);

  // --- şikâyet ---
  await db.doc("reports/r1").set({by:A,key:"u:"+C,target:C,reason:"Taciz",konu:"Yazdığı mesajlar",detay:"Yazma dediğim halde yazıyor",status:"bekliyor",ts:ts()});x=await K("sikayet");k("Şikâyet: eden, edilen, neyi, neden",x&&x.by===A&&x.he===C&&det(x,"Sebep")==="Taciz"&&det(x,"Neyi")==="Yazdığı mesajlar"&&/Yazma dediğim/.test(det(x,"Anlatımı")),JSON.stringify(x));
  await db.doc("reports/r1").update({status:"inceleniyor",incBy:BERK});x=await K("sikInc");k("İncelemeye alan yazılır",x&&x.by===BERK);
  await db.doc("reports/r1").update({status:"banlandi",doneBy:MOD});x=await K("sikSonuc");await bek(2500);k("Sonuç ve sonuçlandıran bir kez yazılır",x&&x.by===MOD&&det(x,"Sonuç")==="Üye banlandı"&&det(x,"Şikâyet eden")==="ali"&&(await kay()).filter(z=>z.k==="sikSonuc").length===1,JSON.stringify(x));

  // --- silinenler ---
  await temiz();await kim(MOD);await db.doc("posts/p1/comments/cm1").delete();x=await K("yorumSil");k("Ekip yorumu sildi: silen, yazan, metin",x&&x.by===MOD&&x.he===B&&det(x,"Metin")==="yorum metni burada",JSON.stringify(x));
  await db.doc("posts/p1").delete();x=await K("itirafSil");k("Ekip itirafı sildi: silen, yazan, metin",x&&x.by===MOD&&x.he===A&&/benim itirafım/.test(det(x,"Metin")),JSON.stringify(x));
  await db.doc("posts/p2").set({uid:B,t:"kendi sileceğim itiraf",cat:"ask",r:{},cm:0,ts:ts(),a:{n:"buket"}});await kim(B);await db.doc("posts/p2").delete();x=await K("itirafSilK");k("Kendi sildiği itirafın metni saklanmaz",x&&x.by===B&&!/sileceğim/.test(JSON.stringify(x)),JSON.stringify(x));
  await kim(null);await db.doc("posts/p3").set({uid:B,t:"sunucunun sildiği",cat:"ask",r:{},cm:0,ts:ts()});await bek(500);await temiz();await db.doc("posts/p3").delete();await bek(3000);k("Sunucunun kendi sildiği kayda düşmez",(await kay()).length===0,JSON.stringify(await kay()));

  // --- anonim gizliliği ---
  const apid=an.result&&an.result.id;await temiz();
  const an2=await db.collection("posts").add({uid:"anon",anon:true,t:"ikinci anonim itiraf",cat:"kimse",r:{},cm:0,ts:ts(),a:{n:"Anonim"}});await db.doc("anonOwners/"+an2.id).set({uid:A});await bek(1500);await temiz();
  await kim(A);await an2.delete();await bek(3500);k("Anonim yazar kendi itirafını silince HİÇBİR kayıt düşmez",(await kay()).length===0&&(await akis()).length===0,JSON.stringify([await kay(),await akis()]));
  const an3=await db.collection("posts").add({uid:"anon",anon:true,t:"ekipten birinin anonimi",cat:"kimse",r:{},cm:0,ts:ts()});await db.doc("anonOwners/"+an3.id).set({uid:MOD});await bek(1500);await temiz();await kim(MOD);await an3.delete();await bek(3500);k("Ekip üyesi kendi anonimini silince de kayıt düşmez",(await kay()).length===0,JSON.stringify(await kay()));
  await db.collection("posts/"+apid+"/comments").doc("cmA").set({uid:B,t:"anonimin altına yorum",ts:ts(),a:{n:"buket"}});await bek(1500);await temiz();await kim(A);await db.doc(`posts/${apid}/comments/cmA`).delete();x=await K("yorumSilS");await bek(1000);l=JSON.stringify([await kay(),await akis()]);k("Anonim itiraf sahibi altındaki yorumu silince adı yazılmaz",x&&!x.by&&!x.byN&&!l.includes(A)&&!l.includes('"ali"'),l);
  await temiz();await kim(BERK);await db.doc("posts/"+apid).delete();x=await K("itirafSil");l=JSON.stringify([await kay(),await akis()]);k("Ekip anonim itirafı silince metin var, yazar yok",x&&x.by===BERK&&!x.he&&!x.heN&&det(x,"Yazan")==="Anonim"&&/Kimse bilmesin/.test(det(x,"Metin"))&&!l.includes(A)&&!l.includes('"ali"'),l);
  await fn("kelimeYakala",A,{i:0,an:true});x=await K("kelime");l=JSON.stringify([await kay(),await akis()]);k("Anonim yazarken yasaklı kelime: ad yazılmaz",x&&!x.by&&det(x,"Kelime")==="kotukelime"&&!l.includes(A)&&!l.includes('"ali"'),l);
  await temiz();await fn("kelimeYakala",C,{i:0});x=await K("kelime");k("Eski sürüm (bilgi yok): ad yazılmaz",x&&!x.by,JSON.stringify(x));
  await temiz();await fn("kelimeYakala",B,{i:0,an:false});x=await K("kelime");k("Adıyla yazarken yasaklı kelime: ad yazılır",x&&x.by===B,JSON.stringify(x));
  // askıya alma: anonimleri saklanırken akışa ve kayda iz düşmemeli
  await kim(null);const an4=await db.collection("posts").add({uid:"anon",anon:true,t:"askıya alınacak kişinin anonimi",cat:"kimse",r:{},cm:0,ts:Timestamp.fromMillis(Date.now()-864e5)});await db.doc("anonOwners/"+an4.id).set({uid:A});await db.doc(`users/${A}/anon/${an4.id}`).set({ts:1});await bek(1500);await temiz();
  await fn("hesapAskiya",A,{});x=await K("aski");await bek(2500);l=(await kay()).concat(await akis());k("Askıya alma yazılır, anonimlerinin kalktığı yazılmaz",x&&x.by===A&&l.every(z=>z.k==="aski"),JSON.stringify(l));
  await fn("hesapAc",A,{});x=await K("askiAc");await bek(2500);l=(await kay()).concat(await akis());k("Hesap açılınca anonimlerinin geri geldiği yazılmaz",x&&l.every(z=>/^aski/.test(z.k)),JSON.stringify(l));

  // --- ekip "içerik kaldır" ile sildi (sunucu siler): sebep kayda girer, iki satır oluşmaz ---
  await kim(null);await db.doc("posts/k1").set({uid:A,t:"kaldırılacak itiraf metni",cat:"ask",r:{},cm:1,ts:ts(),a:{n:"ali"}});await db.doc("posts/k1/comments/ky").set({uid:B,t:"kaldırılacak yorum",ts:ts(),a:{n:"buket"}});await db.doc("posts/k2").set({uid:"anon",anon:true,t:"kaldırılacak anonim",cat:"kimse",r:{},cm:0,ts:ts()});await db.doc("anonOwners/k2").set({uid:A});await db.doc("posts/k3").set({uid:"anon",anon:true,t:"moderatörün anonimi",cat:"kimse",r:{},cm:0,ts:ts()});await db.doc("anonOwners/k3").set({uid:MOD});
  await db.doc(`chats/${A}_${B}/messages/km`).set({uid:A,t:"kaldırılacak gizli mesaj",ts:ts()});await bek(1500);await temiz();
  await fn("icerikKaldir",MOD,{tur:"yorum",pid:"k1",cid:"ky",sebep:"hakaret"});x=await K("yorumSil");k("Kaldırılan yorum: silen, yazan, sebep",x&&x.by===MOD&&x.he===B&&/Hakaret/.test(det(x,"Sebep"))&&det(x,"Metin")==="kaldırılacak yorum",JSON.stringify(x));
  await fn("icerikKaldir",MOD,{tur:"itiraf",pid:"k1",sebep:"ifsa",not:"Arkadaşının adını yazmış"});x=await K("itirafSil");await bek(2500);k("Kaldırılan itiraf bir kez, sebep ve notla yazılır",x&&x.by===MOD&&x.he===A&&/ifşa/.test(det(x,"Sebep"))&&/adını yazmış/.test(det(x,"Not"))&&(await kay()).filter(z=>z.k==="itirafSil").length===1,JSON.stringify(await kay()));
  await temiz();await fn("icerikKaldir",MOD,{tur:"itiraf",pid:"k2",sebep:"cinsel"});x=await K("itirafSil");await bek(1500);l=JSON.stringify([await kay(),await akis()]);k("Kaldırılan anonim itirafın yazarı yazılmaz",x&&!x.he&&!l.includes(A)&&!l.includes('"ali"')&&det(x,"Yazan")==="Anonim",l);
  await temiz();await fn("icerikKaldir",MOD,{tur:"itiraf",pid:"k3",sebep:"cinsel"});await bek(3000);k("Ekip üyesi kendi anonimini kaldırınca satır açılmaz",(await kay()).length===0,JSON.stringify(await kay()));
  await fn("icerikKaldir",MOD,{tur:"mesaj",cid:`${A}_${B}`,mids:["km"],sebep:"taciz"});x=await K("mesajSil");await bek(2500);l=JSON.stringify([await kay(),await akis()]);k("Kaldırılan mesaj bir kez, içeriksiz ve karşı taraf yazılmadan",x&&x.he===A&&x.by===MOD&&(await kay()).length===1&&!/gizli/.test(l)&&!l.includes(B),l);

  // --- ekip işleri ---
  await temiz();await kim(BERK);await db.doc("config/moderators").set({uids:[MOD,C]});x=await K("yetkiVer");k("Yetki verme: kim, kime, ne",x&&x.by===BERK&&x.he===C&&det(x,"Yetki")==="Moderatör",JSON.stringify(x));
  await db.doc("config/moderators").set({uids:[MOD]});x=await K("yetkiAl");k("Yetki alma",x&&x.by===BERK&&x.he===C);
  await db.doc("config/moderation").set({words:["kotukelime","yenikelime"],re:""});x=await K("ayar");k("Yasaklı kelime ekleme",x&&det(x,"Eklenen")==="yenikelime"&&!det(x,"Çıkarılan"),JSON.stringify(x));
  await temiz();await db.doc("config/mail").set({key:"COK-GIZLI-ANAHTAR",gonderen:"bildirim@kulistr.com"});x=await K("ayar");k("Mail ayarı yazılır, anahtar asla yazılmaz",x&&!/GIZLI/.test(JSON.stringify(await kay())),JSON.stringify(x));
  await db.doc("config/mail").delete();await bek(1500);// sahte anahtar kalırsa sıradaki mesaj gerçek Brevo'ya bağlanmaya çalışır, Brevo yavaşken test takılır (24 Aralık 2026)
  await db.doc(`chats/${A}_${B}/messages/ms`).set({uid:A,t:"silinecek gizli mesaj",ts:ts()});await bek(1200);await temiz();await kim(MOD);await db.doc(`chats/${A}_${B}/messages/ms`).update({t:"",mod:true});x=await K("mesajSil");l=JSON.stringify([await kay(),await akis()]);k("Ekip mesaj sildi: içerik ve karşı taraf yazılmaz",x&&x.by===MOD&&x.he===A&&!/silinecek/.test(l)&&!l.includes(B),l);
  await db.doc("nicks/yeniali").set({uid:A});x=await K("takmaAd");k("Takma ad değişikliği yazılır",x&&x.by===A);

  // --- hesap silme ---
  await rt.ref(`nerede/${A}/o1`).set({e:"akis",ts:Date.now()});await rt.ref("denetim/akis").push({t:"itiraf",k:"itiraf",u:A,ts:Date.now()});await kim(null);await db.doc("users/"+A).delete();x=await K("hesapSil");
  const izi=await bekle(async()=>!(await rt.ref("nerede/"+A).get()).exists()&&!(await akis()).some(z=>z.u===A));k("Hesap silinince kayda düşer, canlı akıştaki izleri gider",x&&x.by===A&&x.byN==="ali"&&det(x,"Üyelik süresi")==="5 gün"&&izi,JSON.stringify(x));
  await db.doc("silinenler/"+B).set({by:BERK,ts:ts()});await db.doc("users/"+B).delete();x=await K("hesapSilY");k("Yönetici hesap silince silen yazılır",x&&x.by===BERK&&x.he===B&&x.heN==="buket",JSON.stringify(x));

  // --- süre dolunca temizlik ---
  await db.collection("denetim").doc("eskiKayit").set({k:"ban",sil:Timestamp.fromMillis(Date.now()-1000),ts:eski});await rt.ref("denetim/akis/eskiSatir").set({t:"itiraf",k:"itiraf",ts:Date.now()-8*864e5});await rt.ref("denetim/akis/yeniSatir").set({t:"itiraf",k:"itiraf",ts:Date.now()-6*864e5});
  process.env.FUNCTIONS_EMULATOR="true";const D=require("../../functions/denetim.js")({db,FV:FieldValue,FTS:Timestamp,logger:{warn:console.log},RTDB_URL:RT});await D.temizle();
  k("7 günden eski akış ve süresi dolan kayıt silinir, yenisi kalır",!(await db.doc("denetim/eskiKayit").get()).exists&&!(await rt.ref("denetim/akis/eskiSatir").get()).exists()&&(await rt.ref("denetim/akis/yeniSatir").get()).exists());
  console.log(sorun.length?"SORUN: "+sorun.length+"\n"+sorun.join("\n"):"HEPSİ TEMİZ");process.exit(sorun.length?1:0);
})().catch(e=>{console.error(e);process.exit(2)});
// 24 Aralık 2026: içerik kaldırma ve rekorlarla birlikte
