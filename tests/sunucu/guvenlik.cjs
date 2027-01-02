// Güvenlik (emülatörde, 23 Aralık 2026): anonim yazar hiçbir cevaptan, hiçbir okunabilir kayıttan bulunamasın; ban, IP kaydı, önceden açılmış hesap.
// Yeni bir sunucu fonksiyonu anonim itirafa dokunuyorsa buraya da senaryosu eklenir.
process.env.FIRESTORE_EMULATOR_HOST="127.0.0.1:8080"; process.env.FIREBASE_AUTH_EMULATOR_HOST="127.0.0.1:9099"; process.env.FIREBASE_DATABASE_EMULATOR_HOST="127.0.0.1:9000";
const path=require("path"), crypto=require("crypto"), admin=require(path.join(__dirname,"../../functions/node_modules/firebase-admin"));
admin.initializeApp({projectId:"kulis-1647d",databaseURL:"https://kulis-1647d-default-rtdb.europe-west1.firebasedatabase.app"}); const db=admin.firestore();
const P="kulis-1647d"; const sorun=[]; const k=(ad,ok,not="")=>{console.log((ok?"✅ ":"❌ ")+ad+(not&&!ok?" — "+not:""));if(!ok)sorun.push(ad)};
const J=JSON.stringify;
(async()=>{
  const S="gvSoran0000000000000000000s", Y="gvYazar0000000000000000000y", B="gvBaska0000000000000000000b", yil=new Date().getFullYear();
  for(const [u,g,yas] of [[S,"Erkek",30],[Y,"Kadın",29],[B,"Kadın",33]]){await admin.auth().createUser({uid:u,email:u.slice(0,7).toLowerCase()+"@ornek.com",emailVerified:true}).catch(()=>{});await db.doc(`users/${u}`).set({n:u.slice(0,7),g});await db.doc(`users/${u}/private/info`).set({b:{d:1,m:1,y:yil-yas}})}
  const post=async(id,uid)=>{await db.doc(`posts/${id}`).set({uid:"anon",anon:true,t:"kimse bilmesin diye yazıyorum",cat:"kimse",r:{},cm:0,ts:admin.firestore.Timestamp.now(),a:{n:"Anonim",g:"Kadın"}});await db.doc(`anonOwners/${id}`).set({uid});await db.doc(`users/${uid}/anon/${id}`).set({ts:1})};
  const PY=[..."123"].map(i=>"gvAnonY00000000"+i), PB="gvAnonB000000001"; for(const p of PY)await post(p,Y); await post(PB,B);
  for(let i=0;i<3;i++)await db.doc("posts/gvAdli0000000"+i).set({uid:Y,t:"adıyla yazılmış itiraf metni",cat:"kimse",r:{},cm:0,ts:admin.firestore.Timestamp.now()});
  await db.doc("posts/gvSoranItiraf01").set({uid:S,t:"soranın kendi itirafı burada",cat:"kimse",r:{},cm:0,ts:admin.firestore.Timestamp.now()});
  const tok=async uid=>{const r=await fetch(`http://127.0.0.1:9099/identitytoolkit.googleapis.com/v1/accounts:signInWithCustomToken?key=x`,{method:"POST",headers:{"Content-Type":"application/json"},body:J({token:await admin.auth().createCustomToken(uid),returnSecureToken:true})});return (await r.json()).idToken};
  const fn=async(ad,uid,data,ek)=>{const h={"Content-Type":"application/json",...(ek||{})};if(uid)h.Authorization="Bearer "+await tok(uid);const r=await fetch(`http://127.0.0.1:5001/${P}/europe-west1/${ad}`,{method:"POST",headers:h,body:J({data:data||{}})});return r.json()};
  const okunan=async()=>{const o=[];for(const c of await db.doc(`users/${S}`).listCollections())(await c.get()).docs.forEach(d=>o.push([d.ref.path,d.data()]));(await db.collection("posts").where("anon","==",true).get()).docs.forEach(d=>o.push([d.ref.path,d.data()]));return J(o)};
  const sil=async p=>db.doc(p).delete();

  // --- alkış
  let r=await fn("itirafAlkis",S,{pid:PY[0]}); const norm=J(r.result);
  k("Anonim itirafa alkış verilir",r.result&&r.result.n===1,J(r));
  k("Soranın okuyabildiği hiçbir kayıtta yazar yok",!(await okunan()).includes(Y));
  await db.doc(`users/${S}/private/sahne`).set({kese:{kisi:{[Y]:3}}},{merge:true});
  await fn("itirafAlkis",S,{pid:PB}); k("Eski birikmiş alıcı listesi ilk alkışta siliniyor",!(await okunan()).includes(Y)&&!(await okunan()).includes(B));
  await db.doc(`users/${S}/blocks/${Y}`).set({ts:1});
  const n0=(await db.collection(`users/${Y}/notifs`).get()).size;
  r=await fn("itirafAlkis",S,{pid:PY[1]}); const r2=await fn("itirafAlkis",S,{pid:PB});
  k("Yazarı engellemişken cevap başkasınınkiyle aynı biçimde (hata yok)",r.result&&r2.result&&r.result.n===1&&r.result.al===1&&J(Object.keys(r.result))===J(Object.keys(r2.result)),J([r,r2]));
  k("Engelliyken yazara bildirim gitmez",(await db.collection(`users/${Y}/notifs`).get()).size===n0);
  await sil(`users/${S}/blocks/${Y}`); await db.doc(`users/${Y}/blocks/${S}`).set({ts:1});
  r=await fn("itirafAlkis",S,{pid:PY[1]}); k("Yazar soranı engellemişken de hata yok",r.result&&r.result.n===2,J(r));
  await sil(`users/${Y}/blocks/${S}`);
  await db.doc(`users/${S}/private/sahne`).set({kese:{n:0}},{merge:true});
  for(let i=0;i<5;i++)await fn("itirafAlkis",S,{pid:"gvAdli00000000"}); for(let i=0;i<5;i++)r=await fn("itirafAlkis",S,{pid:"gvAdli00000001"});
  k("Adlı itiraflarda kişiye 10 sınırı sürüyor, anonim alkışlar ona sayılmıyor",r.result&&r.result.n===5,J(r));
  r=await fn("itirafAlkis",S,{pid:"gvAdli00000002"}); k("11. alkış adlı itirafta reddedilir",r.error&&/kisi/.test(r.error.message),J(r));
  r=await fn("itirafAlkis",S,{pid:PY[2]}); k("Kişi sınırı dolmuşken aynı kişinin anoniminde hata çıkmaz",r.result&&r.result.n===1,J(r));

  // --- mesaj isteği / tanıdık
  await db.doc(`chats/${[S,Y].sort().join("_")}`).set({members:[S,Y].sort(),reqBy:S,status:"wait"});
  r=await fn("anonTanidik",S); k("Mesaj isteği atınca anonim itiraflar söylenmez",r.result&&r.result.pids.length===0,J(r));
  const a1=await fn("anonBegen",S,{pid:PY[0]}), a2=await fn("anonBegen",S,{pid:PB}); k("Beğeni cevabı tanıdıkta da yabancıda da aynı",J(a1)===J(a2),J([a1,a2]));

  // --- yaş
  const bul=async o=>{const l=[];for(let a=18;a<=45;a++){await db.doc(`users/${S}/settings/main`).set({yasMin:a,yasMax:a});const x=(await fn("eslesYas",S,{uids:[Y],pids:[PY[0]]})).result;if(o==="u"?x.u[Y]:x.p[PY[0]])l.push(a)}return l};
  let l=await bul("u"); k("Üyenin tam yaşı bulunamaz (en az 3 yıllık dilim)",l.length===3&&l.includes(29),J(l));
  l=await bul("p"); k("Anonim yazarın tam yaşı bulunamaz (5 yıllık dilim)",l.length===5&&l.includes(29),J(l));
  await sil(`users/${S}/settings/main`);

  // --- ban
  await db.doc("config/genel").set({acilis:true}); await db.doc(`bans/${S}`).set({until:admin.firestore.Timestamp.fromMillis(Date.now()+36e5)});
  for(const [f,d] of [["anonimItiraf",{t:"banlıyken yazılan itiraf metni",cat:"kimse"}],["anonimYorum",{pid:PB,t:"banlı yorum"}],["superBegen",{to:B}],["oneCikar",{pid:"gvSoranItiraf01"}],["perdeFoto",{uid:S}],["itirafAlkis",{pid:PB}],["anonBegen",{pid:PB}],["astroSor",{konu:"ask",metin:"banlıyken sorulan bir soru"}]]){r=await fn(f,S,d);k(`Süreli banlı ${f} kullanamaz`,r.error&&/ban/.test(r.error.message),J(r))}
  await sil(`bans/${S}`);

  // --- anonim kart paylaşımı
  for(const x of [78,99,178,378,400,-1,1.5,"3",{}]){r=await fn("anonimItiraf",B,{t:"geçersiz kart denemesi metni",cat:"kimse",kart:x});k("Geçersiz kart anonim gitmez: "+J(x),r.error&&/kart/.test(r.error.message),J(r))}
  r=await fn("anonimItiraf",B,{t:"",cat:"kimse",kart:4}); k("Boş metinli kart gitmez",r.error&&/uzunluk/.test(r.error.message),J(r));
  r=await fn("anonimItiraf",B,{t:"Of",cat:"kimse",kart:21}); k("Kısa yazılı anonim kart gider",!!(r.result&&r.result.id),J(r));
  if(r.result){const x=(await db.doc("posts/"+r.result.id).get()).data(); k("Anonim kartta yazarın kimliği yok",x.kart===21&&x.uid==="anon"&&!J(x).includes(B),J(x))}

  // --- yasal giriş kaydı
  await fn("erisimKaydi",S,{act:"giris"},{"X-Forwarded-For":"9.9.9.9, 85.100.1.1"});
  l=(await db.collection("accessLogs").where("uid","==",S).get()).docs.map(d=>d.data().ip); k("Yasal kayda uydurma IP yazılamaz",l.length===1&&!l[0].includes("9.9.9.9"),J(l));

  // --- kurbanın mailiyle önceden açılmış hesap
  const oz=s=>crypto.createHash("sha256").update(s).digest("hex"), mail="gv.kurban@ornek.com", ref=oz("kod:"+mail).slice(0,40);
  const gir=async()=>{await db.doc(`epostaKod/${ref}`).set({email:mail,h:oz(ref+":123456"),exp:Date.now()+3e5,deneme:0});return fn("epostaKoduGir",null,{ref,kod:"123456"})};
  const sifreyle=async()=>(await (await fetch(`http://127.0.0.1:9099/identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=x`,{method:"POST",headers:{"Content-Type":"application/json"},body:J({email:mail,password:"saldirgan123",returnSecureToken:true})})).json());
  const eski=(await admin.auth().createUser({email:mail,password:"saldirgan123",emailVerified:false})).uid;
  k("Hazırlık: saldırgan şifresiyle giriyor",!!(await sifreyle()).idToken);
  r=await gir(); k("Kurban kodla girer",r.result&&!!r.result.token,J(r)); k("Saldırganın şifresi artık çalışmaz",!(await sifreyle()).idToken);
  k("Kurban temiz hesapta",(await admin.auth().getUserByEmail(mail)).uid!==eski);
  const u2=await admin.auth().getUserByEmail(mail); await admin.auth().updateUser(u2.uid,{emailVerified:false,password:"saldirgan123"}); await db.doc(`users/${u2.uid}`).set({n:"kurban",g:"Kadın"});
  r=await gir(); k("Profili olan doğrulanmamış hesap korunur ama şifresi düşer",r.result&&(await admin.auth().getUserByEmail(mail)).uid===u2.uid&&!(await sifreyle()).idToken,J(r));
  r=await gir(); k("Normal üye kodla girmeye devam eder",r.result&&!!r.result.token&&r.result.yeni===false,J(r));

  // --- yönetici damgası
  const bekle=async(f)=>{for(let i=0;i<40;i++){if(await f())return true;await new Promise(z=>setTimeout(z,500))}return false}, dam=async u=>!!((await admin.auth().getUser(u)).customClaims||{}).yon;
  await db.doc("config/mods").set({uids:[B]}); k("Yönetici yapılana damga konur",await bekle(()=>dam(B))); k("Üyede damga yok",!(await dam(S)));
  await db.doc("config/mods").set({uids:[]}); k("Yöneticilikten çıkınca damga kalkar",await bekle(async()=>!(await dam(B))));

  // --- yorum sayısıyla oynanamaz (29 Aralık 2026)
  {const p="gvSayac00000001", pr=db.doc("posts/"+p), cm=async()=>(await pr.get()).get("cm"), ol=n=>bekle(async()=>(await cm())===n), FV=require(path.join(__dirname,"../../functions/node_modules/firebase-admin/lib/firestore")).FieldValue, dur=ms=>new Promise(z=>setTimeout(z,ms));
  const yorum=async(id,i=1)=>{const b=db.batch();b.set(pr.collection("comments").doc(id),{uid:B,t:"yorum",ts:FV.serverTimestamp()});b.update(pr,{cm:FV.increment(i)});await b.commit()}, yorumSil=async id=>{const b=db.batch();b.delete(pr.collection("comments").doc(id));b.update(pr,{cm:FV.increment(-1)});await b.commit()};
  await pr.set({uid:Y,t:"sayaç denemesi itirafı burada",cat:"kimse",r:{},cm:0,ts:FV.serverTimestamp()});
  await Promise.all(["a","b","c","d","e"].map(x=>yorum(x))); await dur(3000); k("Aynı anda 5 yorum: sayı 5",(await cm())===5,String(await cm()));
  await yorumSil("a"); await dur(2500); k("Yorum silinince 4",(await cm())===4,String(await cm()));
  await pr.update({cm:FV.increment(-1)}); k("Yorum silmeden düşürülen sayı geri düzeliyor",await ol(4),String(await cm()));
  await pr.update({cm:FV.increment(1)}); k("Yorum yazmadan artırılan sayı geri düzeliyor",await ol(4),String(await cm()));
  await db.doc("askidaAnon/c_z").set({uid:S,yol:`posts/${p}/comments/z`,veri:{t:"x"}}); await yorum("f"); await pr.update({cm:FV.increment(1)}); await dur(3000); k("Askıdaki üyenin bekleyen anonim yorumu sayıdan düşmüyor",(await cm())===6,String(await cm()));
  await db.doc("askidaAnon/c_z").delete(); await db.doc("askidaAnon/c_y").set({uid:S,yol:"posts/gvSayac000000012/comments/y",veri:{t:"x"}}); await pr.update({cm:FV.increment(-1)}); await dur(2500); k("Başka itirafın bekleyen yorumu karışmıyor",(await cm())===5,String(await cm()));
  const tep=async(u,yeni,eski,art=1)=>{const b=db.batch(),rr=pr.collection("reactions").doc(u),x={};if(eski)x["r."+eski]=FV.increment(-1);if(yeni)x["r."+yeni]=FV.increment(art);b.update(pr,x);if(yeni)b.set(rr,{k:yeni,uid:u});else b.delete(rr);await b.commit()}, r=async()=>(await pr.get()).get("r"), ro=f=>bekle(async()=>f(await r())), kutla=async()=>(await db.collection(`users/${Y}/notifs`).where("type","==","kilometre").get()).docs.map(d=>d.get("text"));
  await tep("t1","begen"); await dur(1500); k("Tepki yorum sayısına dokunmuyor",(await cm())===5&&(await r()).begen===1,J(await r()));
  // --- tepki sayısıyla oynanamaz (2 Ocak 2027)
  await pr.update({"r.begen":FV.increment(60)}); k("Basan yokken artan tepki sayısı geri düzeliyor",await ro(x=>x.begen===1),J(await r())); await dur(1500); k("Uydurma sayı kutlama bildirimi göndermiyor",!(await kutla()).length,J(await kutla()));
  await pr.update({"r.begen":FV.increment(-1)}); k("Geri almadan düşen sayı düzeliyor",await ro(x=>x.begen===1),J(await r())); await pr.update({"r.saril":7}); k("Hiç basılmamış türe yazılan sayı siliniyor",await ro(x=>!x.saril),J(await r()));
  await tep("t2","bende",null,5); k("Bir kişi 5 kişilik sayılamıyor",await ro(x=>x.bende===1),J(await r()));
  await Promise.all(["t3","t4","t5"].map(u=>tep(u,"guldum"))); await dur(3000); let x=await r(); k("Aynı anda 3 kişi: sayı 3, hepsi duruyor",x.guldum===3&&x.begen===1&&x.bende===1,J(x)); let kb=await kutla(); k("5 gerçek tepkide kutlama bir kez gidiyor",kb.length===1&&/5 kişi/.test(kb[0]),J(kb));
  await tep("t3","sevindim","guldum"); await tep("t4",null,"guldum"); await dur(2500); x=await r(); k("Tepki değişince ve geri alınınca sayı doğru",x.guldum===1&&x.sevindim===1&&x.begen===1&&x.bende===1,J(x));
  const once=(await pr.get()).updateTime.toMillis(); await dur(1500); k("Sayı doğruyken itirafa boşuna yazılmıyor",(await pr.get()).updateTime.toMillis()===once);
  const yr=pr.collection("comments").doc("b"), oyla=async(u,v,eski,art=1)=>{const b=db.batch(),y={};if(eski)y[eski]=FV.increment(-1);if(v)y[v]=FV.increment(art);b.update(yr,y);if(v)b.set(yr.collection("oy").doc(u),{k:v});else b.delete(yr.collection("oy").doc(u));await b.commit()}, yo=f=>bekle(async()=>{const d=(await yr.get()).data();return f(d.up||0,d.down||0)});
  await oyla("o1","up",null,9); k("Yorumda bir beğeni 9 sayılamıyor",await yo((u,d)=>u===1&&!d),J((await yr.get()).data())); await Promise.all([oyla("o2","up"),oyla("o3","down")]); await dur(2500); k("Yorum beğenileri doğru sayılıyor",await yo((u,d)=>u===2&&d===1)); await oyla("o2","down","up"); await oyla("o1",null,"up"); await dur(2500); k("Yorum beğenisi değişince ve geri alınınca doğru",await yo((u,d)=>u===0&&d===2),J((await yr.get()).data()));
  await pr.update({cm:FV.increment(-1)}); await pr.delete(); await dur(2000); k("Silinen itiraf geri oluşmuyor",!(await pr.get()).exists);}
  console.log(sorun.length?"SORUN: "+sorun.length:"HEPSİ TEMİZ"); process.exit(sorun.length?1:0);
})().catch(e=>{console.error(e);process.exit(2)});
