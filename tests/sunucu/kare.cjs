// Avatar selfie'si, üye hikâyesi ve takip (2 Ocak 2027, emülatörde): functions/kare.js. Selfie itiraf sayılmıyor mu, hikâyeyi sadece görmesi gereken mi görüyor, süzgeçler, engel, şikâyet, silme.
// Kullanım (CI): firebase emulators:exec --only auth,firestore,database,functions --project kulis-1647d "node tests/sunucu/kare.cjs"
process.env.FIRESTORE_EMULATOR_HOST="127.0.0.1:8080"; process.env.FIREBASE_AUTH_EMULATOR_HOST="127.0.0.1:9099"; process.env.FIREBASE_DATABASE_EMULATOR_HOST="127.0.0.1:9000";
const path=require("path"), admin=require(path.join(__dirname,"../../functions/node_modules/firebase-admin"));
admin.initializeApp({projectId:"kulis-1647d",databaseURL:"https://kulis-1647d-default-rtdb.europe-west1.firebasedatabase.app"}); const db=admin.firestore(), TS=admin.firestore.Timestamp;
const P="kulis-1647d", sorun=[], k=(ad,ok,not="")=>{console.log((ok?"✅ ":"❌ ")+ad+(!ok&&not!==""?" — "+(typeof not==="string"?not:JSON.stringify(not)).slice(0,400):""));if(!ok)sorun.push(ad)}, uyu=t=>new Promise(r=>setTimeout(r,t));
const U=n=>(n+"Uid00000000000000000000000000").slice(0,28), A=U("ayla"),B=U("mert"),C=U("cem"),D=U("deniz"),E=U("ekip"),F=U("fatma"),G=U("gamze"),H=U("hakan");
const KOD="y1"+"0".repeat(67), O={poz:0,ifade:1,yer:2,fil:0,x:0,y:0,z:1,ayna:0,v:KOD}, hik=(og=[],ek={})=>({o:O,fo:{x:180,yy:318,k:1,r:0},zem:1,og,cz:[],...ek}), ck=(t,o={})=>({t,x:100,yy:100,k:1,r:0,...o});
(async()=>{
  await db.doc("config/mods").set({uids:[E]}); await db.doc("config/moderation").set({re:"yasakkelime"}); await db.doc("itirafDurum/_liste").set({y:{}});
  for(const u of [A,B,C,D,E,F,G,H]){await admin.auth().createUser({uid:u,email:u.slice(0,8).toLowerCase()+"@ornek.com",emailVerified:true}).catch(()=>{});await db.doc(`users/${u}`).set({n:u.slice(0,5),g:"Kadın",s:"koc",c:"#fff",age:"25-34",av:"preset:"+KOD,createdAt:TS.now()})}
  const T={}, tok=async uid=>T[uid]||(T[uid]=(await(await fetch(`http://127.0.0.1:9099/identitytoolkit.googleapis.com/v1/accounts:signInWithCustomToken?key=x`,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({token:await admin.auth().createCustomToken(uid),returnSecureToken:true})})).json()).idToken);
  const fn=async(uid,is,o={})=>{const r=await fetch(`http://127.0.0.1:5001/${P}/europe-west1/kareIs`,{method:"POST",headers:{"Content-Type":"application/json",...(uid?{Authorization:"Bearer "+await tok(uid)}:{})},body:JSON.stringify({data:{is,...o}})});const j=await r.json();return j.result!==undefined?j.result:{hata:j.error&&j.error.message||"?"}};
  const olana=async(f,ist=true,n=60)=>{for(let i=0;i<n;i++){if(!!(await f())===ist)return true;await uyu(500)}return false};
  const taze=()=>uyu(15500); // sunucu listeyi 15 sn bellekte tutar (emülatörde birden çok örnek olabilir)
  // --- selfie ---
  let r=await fn(null,"akis"); k("Giriş yapmayan kullanamıyor",!!r.hata,r);
  r=await fn(A,"yokBoyle"); k("Tanınmayan iş reddediliyor",!!r.hata,r); r=await fn(A,"constructor"); k("Nesne adıyla çağrı reddediliyor",!!r.hata,r);
  k("Hiç itirafı olmayan başta kilitli",await olana(async()=>(await db.doc(`itirafDurum/${A}`).get()).exists));
  r=await fn(A,"selfie",{o:O,y:"  Beş dakika\nmola "}); const s1=r.id, sd=s1&&(await db.doc(`posts/${s1}`).get()).data();
  k("Selfie akışa düşüyor",!!sd&&sd.cat==="selfie"&&sd.uid===A&&sd.kare.v===KOD&&sd.kare.yer===2&&sd.a.n==="aylaU"&&sd.cm===0,r);
  r=await fn(A,"selfie",{o:O}); k("Yazısız selfie'nin yazısı 'Selfie'",r.id&&(await db.doc(`posts/${r.id}`).get()).get("t")==="Selfie",r);
  await uyu(6000); k("Selfie itiraf şartını açmıyor",(await db.doc(`itirafDurum/${A}`).get()).exists);
  await db.doc("posts/itirafA0000000001").set({uid:A,t:"gerçek bir itiraf metni",cat:"kimse",r:{},cm:0,ts:TS.now()}); k("Gerçek itiraf açıyor",await olana(async()=>(await db.doc(`itirafDurum/${A}`).get()).exists,false));
  await db.doc("posts/itirafA0000000001").delete(); k("İtirafı silince selfie'si dursa da kilitleniyor",await olana(async()=>(await db.doc(`itirafDurum/${A}`).get()).exists));
  for(const [ad,o] of [["poz sınır dışı",{...O,poz:999}],["mekân eksi",{...O,yer:-1}],["kesirli ifade",{...O,ifade:1.5}],["bozuk avatar kodu",{...O,v:"y1<svg onload=1>"}],["kod yok",{...O,v:undefined}],["sayı yerine yazı",{...O,x:"5"}],["boş",null]]){r=await fn(A,"selfie",{o});k("Bozuk selfie reddediliyor: "+ad,!!r.hata,r)}
  r=await fn(A,"selfie",{o:O,y:"YasakKelime var"}); k("Yasaklı kelime",r.hata==="kelime",r); for(const t of["0532 123 45 67 ara","insta: ayla","bak kulis-ornek.com","@aylaninhesabi"]){r=await fn(A,"selfie",{o:O,y:t});k("İletişim bilgisi: "+t,r.hata==="iletisim",r)}
  r=await fn(A,"selfie",{o:O,y:"x".repeat(121)}); k("121 harf reddediliyor",r.hata==="uzunluk",r);
  r=await fn(A,"selfie",{o:O}); k("3. selfie oluyor",!!r.id&&r.kalan===0,r); await db.doc(`posts/${r.id}`).delete(); r=await fn(A,"selfie",{o:O}); k("4. selfie olmuyor, silmek hakkı geri vermiyor",r.hata==="gunluk",r);
  const y2=await Promise.all([1,2,3,4,5].map(()=>fn(H,"selfie",{o:O}))); k("Aynı anda 5 istek: sadece 3'ü geçiyor",y2.filter(x=>x.id).length===3,y2);
  // --- takip ---
  r=await fn(B,"takip",{k:A,acik:true}); k("Takip",r.ok,r); await fn(A,"takip",{k:B,acik:true}); r=await fn(A,"takip",{k:A,acik:true}); k("Kendini takip edemiyor",!!r.hata,r); r=await fn(A,"takip",{k:U("yokkisi"),acik:true}); k("Olmayan üye takip edilemiyor",!!r.hata,r);
  r=await fn(A,"takipciler"); k("Takipçi listesi",r.l&&r.l.join()===B,r);
  // --- hikâye: kim görür ---
  r=await fn(A,"paylas",{kim:"h",h:hik([ck("konum",{y:"Ankara"}),ck("anket",{y:"Çay mı?",s:["Evet","Hayır"]}),ck("soru",{y:"Sor bakalım"}),ck("kay",{y:"Ne kadar?",em:"☕"})])}); const h1=r.id; k("Hikâye paylaşılıyor",!!h1&&r.kalan===9,r);
  r=await fn(A,"paylas",{kim:"t",h:hik()}); const h2=r.id; r=await fn(A,"yakin",{k:D,acik:true}); r=await fn(A,"paylas",{kim:"y",h:hik()}); const h3=r.id; await taze();
  const gor=async u=>{const x=await fn(u,"akis");return (x.l||[]).map(h=>({[h1]:"herkes",[h2]:"takip",[h3]:"yakin"}[h.id])).filter(Boolean).sort().join()};
  k("Sahibi hepsini görüyor",await gor(A)==="herkes,takip,yakin",await gor(A)); k("Takipçi ikisini görüyor",await gor(B)==="herkes,takip",await gor(B)); k("Yakını, takip etmiyorsa ikisini görüyor",await gor(D)==="herkes,yakin",await gor(D)); k("Yabancı sadece herkese açığı görüyor",await gor(C)==="herkes",await gor(C));
  for(const is of["tepki","oy","cevap","sikayet"]){r=await fn(C,is,{id:h2,e:"🔥",i:1,v:0,c:"x",sebep:"Diğer"});k("Göremediği hikâyeye karışamıyor: "+is,r.hata==="yok",r)}
  r=await fn(C,"akis"); k("Yabancıya sayı ve hedef kitle gitmiyor",r.l.every(h=>h.n===undefined&&h.kim===undefined&&h.oy===undefined),r.l.map(h=>({...h,v:0})));
  // --- içerik denetimi ---
  for(const [ad,og,ek] of [["tanınmayan çıkartma",[ck("script",{y:"x"})]],["proto çıkartma",[ck("__proto__",{})]],["21 çıkartma",Array.from({length:21},()=>ck("ayni"))],["uzun anket",[ck("anket",{y:"x".repeat(61),s:["a","b"]})]],["tek seçenekli anket",[ck("anket",{y:"x",s:["a"]})]],["sonsuz konum",[ck("ayni",{x:"NaN"})]],["çizgi çok uzun",[],{cz:[{c:"#FFFFFF",n:0,p:Array.from({length:3001},()=>[1,1])}]}],["bozuk saat",[ck("saat",{y:"<b>"})]],["zemin yok",[],{zem:9}]]){r=await fn(F,"paylas",{kim:"h",h:hik(og,ek)});k("Bozuk hikâye reddediliyor: "+ad,!!r.hata,r)}
  r=await fn(F,"paylas",{kim:"h",h:hik([ck("yazi",{y:"yasakkelime",f:0,c:"#FFFFFF",z:0})])}); k("Hikâye yazısında yasaklı kelime",r.hata==="kelime",r); r=await fn(F,"paylas",{kim:"h",h:hik([ck("yazi",{y:"05321",f:0,c:"#FFFFFF",z:0}),ck("yazi",{y:"234567",f:0,c:"#FFFFFF",z:0})])}); k("İki parçaya bölünmüş numara",r.hata==="iletisim",r);
  r=await fn(F,"paylas",{kim:"h",h:hik([ck("bahset",{u:A})])}); k("Takipleşmediğinden bahsedemiyor",r.hata==="bahset",r); r=await fn(A,"paylas",{kim:"h",h:hik([ck("bahset",{u:B})])}); k("Karşılıklı takipleştiğinden bahsediyor",!!r.id,r); await fn(A,"sil",{id:r.id});
  r=await fn(F,"paylas",{kim:"h",h:hik([ck("emoji",{y:"🔥",fazla:"<script>",b:1})],{cz:[{c:"kotu",n:0,w:999,p:[[1,2],[3,4]]}]})}); const hf=JSON.parse((await db.doc(`hikaye/${r.id}`).get()).get("v")); k("Fazla alan düşüyor, renk ve kalınlık sabit",!hf.og[0].fazla&&hf.cz[0].c==="#FFFFFF"&&hf.cz[0].w===6,hf); const fid=r.id;
  // --- görme, oy, cevap ---
  await fn(B,"gor",{ids:[h1,h2,h3,"yok"]}); await fn(B,"gor",{ids:[h1]}); let d=(await db.doc(`hikaye/${h1}`).get()).data(); k("Görülme bir kez sayılıyor",d.n===1,d.n); k("Göremediği hikâyede görülme yazılmıyor",!((await db.doc(`hikaye/${h3}`).get()).get("n")));
  r=await fn(B,"oy",{id:h1,i:1,v:0}); k("Ankete oy",r.oy&&r.oy[1][0]===1,r); r=await fn(B,"oy",{id:h1,i:1,v:1}); k("İkinci oy olmuyor",r.hata==="oy",r); r=await fn(B,"oy",{id:h1,i:1,v:5}); k("Olmayan seçenek",!!r.hata,r); r=await fn(B,"oy",{id:h1,i:0,v:0}); k("Konuma oy verilemiyor",!!r.hata,r); r=await fn(B,"oy",{id:h1,i:3,v:80}); await fn(C,"oy",{id:h1,i:3,v:40}); d=(await db.doc(`hikaye/${h1}`).get()).data(); k("Kaydırma ortalaması",d.oy[3].n===2&&d.oy[3].t===120,d.oy);
  const oy5=await Promise.all([1,2,3,4].map(()=>fn(D,"oy",{id:h1,i:1,v:1}))); d=(await db.doc(`hikaye/${h1}`).get()).data(); k("Aynı anda 4 oy: bir tanesi sayılıyor",d.oy[1][1]===1,[oy5,d.oy]);
  r=await fn(B,"cevap",{id:h1,i:2,c:"En son neye güldün?"}); k("Soru kutusuna cevap",r.ok,r); r=await fn(B,"cevap",{id:h1,i:2,c:"yasakkelime"}); k("Cevapta yasaklı kelime",r.hata==="kelime",r); r=await fn(B,"tepki",{id:h1,e:"😍"}); k("Tepki",r.ok,r); r=await fn(B,"tepki",{id:h1,e:"küfür"}); k("Listede olmayan tepki",!!r.hata,r);
  r=await fn(A,"gorenler",{id:h1}); const gb=(r.l||[]).find(x=>x.k===B); k("Sahibi görenleri, tepkiyi ve cevabı görüyor",r.l&&r.l.length===3&&gb.e==="😍"&&gb.cv[2]==="En son neye güldün?",r); r=await fn(B,"gorenler",{id:h1}); k("Başkası görenleri göremiyor",!!r.hata,r);
  r=await fn(B,"akis"); const hb=r.l.find(h=>h.id===h1); k("Kendi oyu ve cevabı geri geliyor",hb&&hb.b.oy[1]===0&&hb.b.cv[2]===1&&hb.b.e==="😍"&&!!hb.oy,hb&&hb.b);
  // --- engel ---
  await db.doc(`users/${A}/blocks/${B}`).set({ts:TS.now()}); k("Engelleyince takip iki yönde bitiyor",await olana(async()=>!((await db.doc(`takip/${B}`).get()).get("l")||[]).includes(A)&&!((await db.doc(`takip/${A}`).get()).get("l")||[]).includes(B))); k("Engellenen hikâyeyi görmüyor",await gor(B)==="",await gor(B)); r=await fn(B,"takip",{k:A,acik:true}); k("Engellenen takip edemiyor",!!r.hata,r); r=await fn(A,"gorenler",{id:h1}); k("Engellenen görenlerde çıkmıyor",!r.l.some(x=>x.k===B),r);
  // --- şikâyet ve ekip ---
  r=await fn(C,"panel"); k("Üye paneli açamıyor",!!r.hata,r); r=await fn(C,"sil",{id:h1}); k("Üye başkasının hikâyesini silemiyor",!!r.hata,r); r=await fn(C,"sikayet",{id:h1,sebep:"Uydurma"}); k("Uydurma sebep",!!r.hata,r);
  await fn(C,"sikayet",{id:h1,sebep:"Diğer"}); await fn(C,"sikayet",{id:h1,sebep:"Diğer"}); await fn(D,"sikayet",{id:h1,sebep:"Cinsel içerik"}); d=(await db.doc(`hikaye/${h1}`).get()).data(); k("Aynı kişi iki kez sayılmıyor, 2 şikâyette gizlenmiyor",Object.keys(d.sk).length===2&&!d.gizli,d.sk);
  const rp=(await db.collection("reports").where("target","==",A).get()).docs.map(x=>x.data()); k("Şikâyet ekibin ekranına düşüyor",rp.length===2&&rp[0].key==="u:"+A&&rp[0].konu==="Hikâyesi"&&/Ankara/.test(rp[0].preview),rp);
  await fn(F,"sikayet",{id:h1,sebep:"Diğer"}); await taze(); k("3 şikâyette üyelerden gizleniyor",await gor(G)==="",await gor(G)); k("Sahibi görmeye devam ediyor",/herkes/.test(await gor(A)));
  r=await fn(E,"panel"); let ph=(r.l||[]).find(h=>h.id===h1); k("Panelde gizli ve sebepleriyle",ph&&ph.gizli&&ph.sk.length===3&&!JSON.stringify(r).includes('"'+C+'"'),ph); await fn(E,"tamam",{id:h1}); await taze(); k("'Sorun yok' deyince geri açılıyor",await gor(G)==="herkes",await gor(G));
  await fn(G,"sikayet",{id:h1,sebep:"Diğer"}); d=(await db.doc(`hikaye/${h1}`).get()).data(); k("Ekip baktıysa yeni şikâyette kendiliğinden gizlenmiyor",d.gizli===false,d);
  r=await fn(E,"sil",{id:h1}); k("Ekip siliyor",r.ok&&!(await db.doc(`hikaye/${h1}`).get()).exists&&(await db.collection(`hikaye/${h1}/g`).get()).empty,r); const bn=(await db.collection(`users/${A}/notifs`).get()).docs.map(x=>x.data()).find(x=>x.type==="kaldirildi"); k("Üyeye haber gidiyor",!!bn&&/hikâyeyi/.test(bn.text),bn); const dk=(await db.collection("denetim").where("k","==","hikayeSil").get()).docs.map(x=>x.data()); k("Denetim kaydında kimin sildiği yazıyor",dk.length===1&&dk[0].by===E&&dk[0].he===A,dk);
  // --- süre, askı, ban, hesap silme ---
  await db.doc(`hikaye/${h2}`).update({bitis:TS.fromMillis(Date.now()-1000)}); r=await fn(A,"gorenler",{id:h2}); await taze(); k("Süresi dolan görünmüyor",!/takip/.test(await gor(A)),await gor(A));
  await db.doc(`askida/${F}`).set({ts:TS.now()}); await taze(); r=await fn(C,"akis"); k("Askıdaki üyenin hikâyesi görünmüyor",!r.l.some(h=>h.id===fid),r.l.map(h=>h.id)); await db.doc(`askida/${F}`).delete(); await db.doc(`bans/${F}`).set({reason:"x"}); await taze(); r=await fn(C,"akis"); k("Banlı üyenin hikâyesi görünmüyor",!r.l.some(h=>h.id===fid)); r=await fn(F,"selfie",{o:O}); k("Banlı selfie atamıyor",r.hata==="ban",r);
  await fn(C,"takip",{k:A,acik:true}); await db.doc(`users/${A}`).delete(); k("Hesap silinince hikâyeleri, listeleri ve takipçilerdeki adı gidiyor",await olana(async()=>(await db.collection("hikaye").where("uid","==",A).get()).empty&&!(await db.doc(`takip/${A}`).get()).exists&&!((await db.doc(`takip/${C}`).get()).get("l")||[]).includes(A)));
  // --- acil kapatma ---
  await db.doc("config/genel").set({kare:false},{merge:true}); await taze(); r=await fn(C,"akis"); k("config/genel.kare=false: bölüm kapanıyor",r.kapali===true&&!r.l,r);
  // --- sitedeki listelerle aynı mı (sayılar) ---
  const fs=require("fs"),oku=f=>fs.readFileSync(path.join(__dirname,"../../src/js/"+f),"utf8"),vm=require("vm"),S=require("../../functions/kare.js").SINIR,c=vm.createContext({console,Math}); vm.runInContext(oku("04-avatarlar.js").replace(/^AVATARS\.push.*$/mg,"")+oku("04c-avatar-yap.js")+oku("gec/kare-eller.js")+oku("gec/kare-sahne.js")+oku("gec/kare-cizim.js")+";globalThis.N={poz:SFC.POZ.length,ifade:SFC.IFADE.length,yer:SM.length}",c); k("Poz, ifade, mekân sayıları sitedekiyle aynı",["poz","ifade","yer"].every(a=>c.N[a]===S[a]),[c.N,S]);
  console.log(sorun.length?"SORUN: "+sorun.length:"HEPSİ TEMİZ"); process.exit(sorun.length?1:0);
})().catch(e=>{console.error(e);process.exit(2)});
