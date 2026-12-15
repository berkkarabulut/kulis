// Kulis FM canlı sohbet (emülatörde): fmSohbetYaz / fmSohbetSil / fmSustur + RTDB kuralları.
// Kullanım (CI): firebase emulators:exec --only auth,firestore,database,functions --project kulis-1647d "node tests/sunucu/fm-sohbet.cjs"
process.env.FIRESTORE_EMULATOR_HOST="127.0.0.1:8080"; process.env.FIREBASE_AUTH_EMULATOR_HOST="127.0.0.1:9099"; process.env.FIREBASE_DATABASE_EMULATOR_HOST="127.0.0.1:9000";
const path=require("path"), admin=require(path.join(__dirname,"../../functions/node_modules/firebase-admin"));
const RTDB="https://kulis-1647d-default-rtdb.europe-west1.firebasedatabase.app";
admin.initializeApp({projectId:"kulis-1647d",databaseURL:RTDB}); const db=admin.firestore(), rdb=admin.database();
const P="kulis-1647d", NS="kulis-1647d-default-rtdb"; const sorun=[]; const k=(ad,ok,not="")=>{console.log((ok?"✅ ":"❌ ")+ad+(not&&!ok?" — "+not:""));if(!ok)sorun.push(ad)};
const bekle=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
  const ADM="adminUid0000000000000000001", MOD="modUid000000000000000000002", A="aliUid00000000000000000000a", B="ayseUid0000000000000000000b", C="canUid00000000000000000000c", BAN="banUid00000000000000000000d", YOK="profilsizUid0000000000000e", DG="dogrusuzUid00000000000000x";
  await db.doc("config/admins").set({uids:[ADM]}); await db.doc("config/moderators").set({uids:[MOD]});
  for(const u of [A,B,C,BAN,YOK,ADM,MOD]) await admin.auth().createUser({uid:u,email:u.slice(0,8).toLowerCase()+"@ornek.com",emailVerified:true}).catch(()=>{});
  await admin.auth().createUser({uid:DG,email:"dg@ornek.com",emailVerified:false}).catch(()=>{});
  for(const [u,n,c] of [[A,"ali","#8EC5FF"],[B,"ayse","#F7B9AA"],[C,"can","kirmizi"],[BAN,"banli",""],[DG,"dogrusuz",""],[ADM,"yonetici",""],[MOD,"moderator",""]]) await db.doc(`users/${u}`).set({n,c,g:"Erkek"});
  await db.doc(`bans/${BAN}`).set({reason:"test"});
  await db.doc("config/moderation").set({re:"kotukelime"});
  await db.doc("config/genel").set({fm:""});
  const tok=async uid=>{const r=await fetch(`http://127.0.0.1:9099/identitytoolkit.googleapis.com/v1/accounts:signInWithCustomToken?key=x`,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({token:await admin.auth().createCustomToken(uid),returnSecureToken:true})});return (await r.json()).idToken};
  const rt=async(uid,yol,yontem,veri)=>{const t=uid?await tok(uid):"";const r=await fetch(`http://127.0.0.1:9000/${yol}.json?ns=${NS}${t?"&auth="+t:""}`,{method:yontem,headers:{"Content-Type":"application/json"},body:veri===undefined?undefined:JSON.stringify(veri)});return r.status};
  const fn=async(ad,uid,data)=>{const h={"Content-Type":"application/json"};if(uid)h.Authorization="Bearer "+await tok(uid);const r=await fetch(`http://127.0.0.1:5001/${P}/europe-west1/${ad}`,{method:"POST",headers:h,body:JSON.stringify({data})});return r.json()};
  const hata=(r,re)=>!!(r&&r.error&&(re.test(r.error.message||"")||re.test(r.error.status||"")));
  const mesajlar=async()=>{const v=(await rdb.ref("fmSohbet").get()).val()||{};return Object.entries(v).map(([id,m])=>({id,...m}))};

  // yayın kapalı
  let r=await fn("fmSohbetYaz",A,{t:"merhaba"}); k("Yayın kapalıyken yazılamıyor",hata(r,/kapali/),JSON.stringify(r));
  await db.doc("config/genel").set({fm:"kendi"});
  // normal yazma
  r=await fn("fmSohbetYaz",A,{t:"  merhaba\u0007   kulis  fm ",n:"yonetici",c:"#000000",u:B}); k("Üye yazabiliyor",r.result&&r.result.id,JSON.stringify(r));
  let L=await mesajlar(); let m=L.find(x=>x.u===A);
  k("Takma ad profilden geliyor (başkası adına yazılamıyor)",m&&m.n==="ali"&&m.u===A&&m.c==="#8EC5FF",JSON.stringify(m));
  k("Boşluk ve kontrol karakterleri temizlendi",m&&m.t==="merhaba kulis fm",JSON.stringify(m&&m.t));
  k("Zaman damgası sunucudan",m&&Math.abs(m.ts-Date.now())<60e3);
  r=await fn("fmSohbetYaz",A,{t:"hemen ikinci"}); k("5 sn dolmadan ikinci mesaj reddediliyor",hata(r,/hiz|RESOURCE/),JSON.stringify(r));
  await bekle(5200);
  r=await fn("fmSohbetYaz",A,{t:"5 sn sonra"}); k("5 sn sonra yazabiliyor",r.result&&r.result.id,JSON.stringify(r));
  r=await fn("fmSohbetYaz",B,{t:""}); k("Boş mesaj reddediliyor",hata(r,/uzunluk|INVALID/),JSON.stringify(r));
  r=await fn("fmSohbetYaz",B,{t:"x".repeat(201)}); k("201 harf reddediliyor",hata(r,/uzunluk|INVALID/),JSON.stringify(r));
  r=await fn("fmSohbetYaz",B,{t:"bu bir kotukelime içerir"}); k("Yasaklı kelime reddediliyor",hata(r,/kelime/),JSON.stringify(r));
  r=await fn("fmSohbetYaz",C,{t:"renk bozuk"}); L=await mesajlar(); m=L.find(x=>x.u===C); k("Geçersiz renk boş kaydediliyor",m&&m.c==="",JSON.stringify(m));
  r=await fn("fmSohbetYaz",BAN,{t:"selam"}); k("Banlı yazamıyor",hata(r,/ban|PERMISSION/),JSON.stringify(r));
  r=await fn("fmSohbetYaz",YOK,{t:"selam"}); k("Profili olmayan yazamıyor",hata(r,/profil|FAILED/),JSON.stringify(r));
  r=await fn("fmSohbetYaz",DG,{t:"selam"}); k("E-postası doğrulanmamış yazamıyor",hata(r,/giris|UNAUTH/),JSON.stringify(r));
  r=await fn("fmSohbetYaz",null,{t:"selam"}); k("Giriş yapmamış yazamıyor",hata(r,/giris|UNAUTH/),JSON.stringify(r));
  // RTDB kuralları
  k("Üye sohbeti okuyabiliyor",await rt(A,"fmSohbet","GET")===200);
  k("Doğrulanmamış okuyamıyor",await rt(DG,"fmSohbet","GET")!==200);
  k("Giriş yapmamış okuyamıyor",await rt(null,"fmSohbet","GET")!==200);
  k("İstemci doğrudan mesaj yazamıyor",await rt(A,"fmSohbet/sahte","PUT",{u:A,n:"x",t:"x",ts:1})!==200);
  k("İstemci mesaj silemiyor",await rt(A,"fmSohbet","DELETE")!==200);
  k("İstemci kendi susturmasını kaldıramıyor",await rt(A,`fmSustur/${A}`,"DELETE")!==200);
  k("Susturma listesi okunamıyor",await rt(A,"fmSustur","GET")!==200);
  k("Hız kaydı değiştirilemiyor",await rt(A,`fmSohbetSon/${A}`,"PUT",0)!==200);
  // yetki
  L=await mesajlar(); const bm=L.find(x=>x.u===A);
  r=await fn("fmSohbetSil",B,{id:bm.id}); k("Normal üye mesaj silemiyor",hata(r,/yetki|PERMISSION/),JSON.stringify(r));
  r=await fn("fmSohbetSil",B,{hepsi:true}); k("Normal üye sohbeti temizleyemiyor",hata(r,/yetki|PERMISSION/),JSON.stringify(r));
  r=await fn("fmSustur",B,{uid:A,dk:10}); k("Normal üye susturamıyor",hata(r,/yetki|PERMISSION/),JSON.stringify(r));
  // susturma
  r=await fn("fmSustur",MOD,{uid:B,dk:10}); k("Moderatör susturabiliyor",r.result&&r.result.ok,JSON.stringify(r));
  r=await fn("fmSohbetYaz",B,{t:"susturuldum mu"}); k("Susturulan yazamıyor",hata(r,/susturuldu/),JSON.stringify(r));
  r=await fn("fmSustur",ADM,{uid:B,dk:0}); k("Susturma kaldırılabiliyor",r.result&&r.result.ok,JSON.stringify(r));
  await bekle(5200); r=await fn("fmSohbetYaz",B,{t:"geri geldim"}); k("Susturma kalkınca yazabiliyor",r.result&&r.result.id,JSON.stringify(r));
  await rdb.ref(`fmSustur/${C}`).set(Date.now()-1000);
  await bekle(5200); r=await fn("fmSohbetYaz",C,{t:"süre doldu"}); k("Süresi dolan susturma engel olmuyor",r.result&&r.result.id,JSON.stringify(r));
  r=await fn("fmSustur",MOD,{uid:ADM,dk:10}); k("Yönetici susturulamıyor",hata(r,/yonetici|FAILED/),JSON.stringify(r));
  r=await fn("fmSustur",ADM,{uid:ADM,dk:10}); k("Kendini susturamıyor",hata(r,/uid|INVALID/),JSON.stringify(r));
  r=await fn("fmSustur",ADM,{uid:B,dk:-5}); k("Geçersiz süre reddediliyor",hata(r,/sure|INVALID/),JSON.stringify(r));
  // silme
  r=await fn("fmSohbetSil",MOD,{id:bm.id}); L=await mesajlar(); k("Moderatör tek mesaj silebiliyor",r.result&&!L.some(x=>x.id===bm.id),JSON.stringify(r));
  r=await fn("fmSohbetSil",ADM,{uid:B}); L=await mesajlar(); k("Bir kişinin bütün mesajları silinebiliyor",r.result&&!L.some(x=>x.u===B)&&L.some(x=>x.u===A||x.u===C),JSON.stringify(r));
  r=await fn("fmSohbetSil",ADM,{id:"../../config"}); k("Bozuk kimlikle silme reddediliyor",hata(r,/id|INVALID/),JSON.stringify(r));
  // budama: 105 eski mesaj + 1 yeni => en fazla 100, en yeni duruyor
  const toplu={}; for(let i=0;i<105;i++){const kk=rdb.ref("fmSohbet").push().key;toplu[kk]={u:C,n:"can",c:"",t:"eski "+i,ts:Date.now()-1e6+i}}
  await rdb.ref("fmSohbet").update(toplu);
  await bekle(5200); r=await fn("fmSohbetYaz",A,{t:"en yeni mesaj"}); L=await mesajlar();
  k("En fazla 100 mesaj tutuluyor",L.length<=100,String(L.length)); k("En yeni mesaj silinmedi",L.some(x=>x.t==="en yeni mesaj"));
  r=await fn("fmSohbetSil",ADM,{hepsi:true}); L=await mesajlar(); k("Yönetici sohbeti temizleyebiliyor",r.result&&L.length===0,JSON.stringify(r));
  // yayın kapanınca yine yazılamıyor
  await db.doc("config/genel").set({fm:""}); await bekle(5200);
  r=await fn("fmSohbetYaz",A,{t:"kapandı mı"}); k("Yayın kapanınca yazılamıyor",hata(r,/kapali/),JSON.stringify(r));
  await db.doc("config/genel").set({fm:"cfm"});
  r=await fn("fmSohbetYaz",A,{t:"noel"}); k("Noel kanalında da yazılabiliyor",r.result&&r.result.id,JSON.stringify(r));
  // ---- emoji tepkileri (fmTepki) ----
  await db.doc("config/genel").set({fm:"kendi"}); await bekle(5200);
  r=await fn("fmSohbetYaz",B,{t:"tepki denemesi"}); const tid=r.result&&r.result.id; k("Tepki için mesaj yazıldı",!!tid,JSON.stringify(r));
  const tep=async()=>((await rdb.ref(`fmSohbet/${tid}/r`).get()).val()||{});
  r=await fn("fmTepki",A,{id:tid,e:2}); k("Üye emoji bırakabiliyor",r.result&&r.result.ok&&(await tep())[A]===2,JSON.stringify(r));
  r=await fn("fmTepki",A,{id:tid,e:3}); k("Hemen ikinci tepki hız sınırına takılıyor",hata(r,/hiz|RESOURCE/),JSON.stringify(r));
  await bekle(800); r=await fn("fmTepki",A,{id:tid,e:0}); let tv=await tep(); k("Tepki değiştirilebiliyor (kişi başı tek)",tv[A]===0&&Object.keys(tv).length===1,JSON.stringify(tv));
  r=await fn("fmTepki",C,{id:tid,e:0}); tv=await tep(); k("Başka üye de aynı emojiyi bırakabiliyor",tv[C]===0&&tv[A]===0,JSON.stringify(tv));
  await bekle(800); r=await fn("fmTepki",A,{id:tid,e:null}); tv=await tep(); k("Tepki kaldırılabiliyor",tv[A]===undefined&&tv[C]===0,JSON.stringify(tv));
  await bekle(800); r=await fn("fmTepki",A,{id:tid,e:6}); k("Geçersiz emoji reddediliyor",hata(r,/emoji|INVALID/),JSON.stringify(r));
  r=await fn("fmTepki",A,{id:tid,e:"1"}); k("Sayı olmayan emoji reddediliyor",hata(r,/emoji|INVALID/),JSON.stringify(r));
  r=await fn("fmTepki",A,{id:"../../fmSustur",e:1}); k("Bozuk kimlik reddediliyor",hata(r,/id|INVALID/),JSON.stringify(r));
  r=await fn("fmTepki",A,{id:"-Nyokboylebirmesaj1",e:1}); k("Olmayan mesaja tepki verilemiyor",hata(r,/mesaj|NOT_FOUND/),JSON.stringify(r));
  r=await fn("fmTepki",BAN,{id:tid,e:1}); k("Banlı tepki veremiyor",hata(r,/ban|PERMISSION/),JSON.stringify(r));
  r=await fn("fmTepki",DG,{id:tid,e:1}); k("Doğrulanmamış tepki veremiyor",hata(r,/giris|UNAUTH/),JSON.stringify(r));
  r=await fn("fmTepki",null,{id:tid,e:1}); k("Giriş yapmamış tepki veremiyor",hata(r,/giris|UNAUTH/),JSON.stringify(r));
  await rdb.ref(`fmSustur/${C}`).set(Date.now()+60e3); await bekle(800);
  r=await fn("fmTepki",C,{id:tid,e:1}); k("Susturulan tepki veremiyor",hata(r,/susturuldu/),JSON.stringify(r));
  await rdb.ref(`fmSustur/${C}`).remove();
  k("İstemci tepkiyi doğrudan yazamıyor",await rt(A,`fmSohbet/${tid}/r/${A}`,"PUT",1)!==200);
  k("İstemci başkasının tepkisini silemiyor",await rt(A,`fmSohbet/${tid}/r/${C}`,"DELETE")!==200);
  k("Tepki hız kaydı değiştirilemiyor",await rt(A,`fmTepkiSon/${A}`,"PUT",0)!==200);
  r=await fn("fmSohbetYaz",B,{t:"x"}); await bekle(5200);
  r=await fn("fmSohbetYaz",B,{t:"tepkiler duruyor mu"}); tv=await tep(); k("Yeni mesaj yazılınca eski tepkiler duruyor",tv[C]===0,JSON.stringify(tv));
  await db.doc("config/genel").set({fm:""}); await bekle(800);
  r=await fn("fmTepki",A,{id:tid,e:1}); k("Yayın kapalıyken tepki verilemiyor",hata(r,/kapali/),JSON.stringify(r));
  console.log(sorun.length?"SORUN: "+sorun.length:"HEPSİ TEMİZ"); process.exit(sorun.length?1:0);
})().catch(e=>{console.error(e);process.exit(2)});
