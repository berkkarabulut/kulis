// Emülatör testi: premiumHediye, adminPremiumlar, premiumHediyeSil ve açılış dönemi kapanınca günlerin hesaba geçmesi (2 Ocak 2027)
process.env.FIRESTORE_EMULATOR_HOST="127.0.0.1:8080"; process.env.FIREBASE_AUTH_EMULATOR_HOST="127.0.0.1:9099";
const path=require("path");
const admin=require(path.join(__dirname,"../../functions/node_modules/firebase-admin"));
admin.initializeApp({projectId:"kulis-1647d"});const db=admin.firestore(),TS=admin.firestore.Timestamp;
const sorun=[];const kontrol=(ad,ok,not="")=>{console.log((ok?"✅ ":"❌ ")+ad+(ok||not===""?"":" — "+not));if(!ok)sorun.push(ad)};
const FN="http://127.0.0.1:5001/kulis-1647d/europe-west1/",bek=ms=>new Promise(r=>setTimeout(r,ms)),G=864e5;
const bekle=async(f,s=25)=>{for(let i=0;i<s*2;i++){const v=await f();if(v)return v;await bek(500)}return null};
const T={};
async function token(uid){if(T[uid])return T[uid];
  await admin.auth().createUser({uid,email:uid.slice(0,10).toLowerCase()+"@x.com",emailVerified:true}).catch(()=>{});
  const ct=await admin.auth().createCustomToken(uid);
  const r=await fetch("http://127.0.0.1:9099/identitytoolkit.googleapis.com/v1/accounts:signInWithCustomToken?key=x",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({token:ct,returnSecureToken:true})});
  return T[uid]=(await r.json()).idToken}
async function cagir(ad,uid,data={}){const h={"content-type":"application/json"};if(uid)h.authorization="Bearer "+await token(uid);
  const r=await fetch(FN+ad,{method:"POST",headers:h,body:JSON.stringify({data})});return {st:r.status,j:await r.json()}}
const al=async p=>{const d=await db.doc(p).get();return d.exists?d.data():null},kim=n=>`hid${n}0000000000000000000000000`.slice(0,24)+n;
let no=0;const yeniId=()=>("abcdef0123456789abcd"+(1000+no++)),red=(r,k)=>r.st!==200&&JSON.stringify(r.j).includes(k);
(async()=>{
  const ADM=kim("Adm"),MOD=kim("Mod"),A=kim("Ali"),B=kim("Bur"),BAN=kim("Ban"),D=kim("Dav"),S=kim("Sat"),SIL=kim("Sil");
  await db.doc("config/admins").set({uids:[ADM]});await db.doc("config/moderators").set({uids:[MOD]});await db.doc("config/genel").set({acilis:true});
  for(const [u,n] of [[ADM,"yonetici"],[MOD,"moderator"],[A,"ali"],[B,"burcu"],[BAN,"banli"],[D,"davetli"],[S,"satinalan"],[SIL,"silinecek"]])await db.doc("users/"+u).set({n});
  await db.doc("bans/"+BAN).set({reason:"Spam"});await db.doc("premiumBanka/"+D).set({gun:14,son:"davet"});
  const H=(k,d)=>cagir("premiumHediye",k,{uid:A,ay:1,id:yeniId(),metin:"",...d});
  // yetki ve geçersiz istek
  kontrol("Girişsiz hediye edilemez",red(await H(null),"giris"));
  kontrol("Üye hediye edemez, kendine de",red(await H(A),"yetki"));
  kontrol("Moderatör hediye edemez",red(await H(MOD),"yetki"));
  kontrol("Liste yönetici olmayana kapalı",red(await cagir("adminPremiumlar",MOD),"yetki")&&red(await cagir("adminPremiumlar",null),"giris"));
  for(const ay of [0,13,-1,1.5,"3",null])kontrol("Geçersiz ay reddedilir: "+JSON.stringify(ay),red(await H(ADM,{ay}),"ay"));
  kontrol("Geçersiz id reddedilir",red(await H(ADM,{id:"a/b"}),"id"));
  kontrol("Banlıya hediye edilmez",red(await H(ADM,{uid:BAN}),"ban"));
  kontrol("Olmayan üyeye hediye edilmez",red(await H(ADM,{uid:kim("Yok")}),"uye"));
  kontrol("Reddedilenlerden hiçbir şey yazılmadı",!(await al("premiumBanka/"+A))&&!(await al("premiumBanka/"+BAN))&&(await db.collection("premiumHediye").get()).empty);
  // açılış dönemi: bankada birikir
  const id=yeniId();let r=await H(ADM,{id,metin:"Sana 1 ay hediye"});
  kontrol("Hediye bankaya yazıldı",r.st===200&&r.j.result.nerede==="banka"&&r.j.result.zaten===false,JSON.stringify(r.j));
  kontrol("1 ay 30 gün",(await al("premiumBanka/"+A)).gun===30&&(await al("premiumBanka/"+A)).hediye===30);
  const nt=await al(`users/${A}/notifs/hediye_${id}`);kontrol("Bildirim doğru gitti, gönderen yazmıyor",nt&&nt.text==="Sana 1 ay hediye"&&nt.type==="hediye"&&!nt.from&&/1 ay/.test(nt.tel));
  r=await Promise.all([1,2,3].map(()=>H(ADM,{id,metin:"Sana 1 ay hediye"})));
  kontrol("Aynı istek tekrar gelince ikinci hediye yazılmaz",r.every(x=>x.st===200&&x.j.result.zaten)&&(await al("premiumBanka/"+A)).gun===30);
  kontrol("Aynı id başka ayla kabul edilmez",red(await H(ADM,{id,ay:5}),"id"));
  const id2=yeniId();await Promise.all([1,2,3].map(()=>H(ADM,{id:id2,uid:B,ay:12})));
  kontrol("Aynı anda üç kez basılan hediye bir kez yazılır, 12 ay 365 gün",(await al("premiumBanka/"+B)).gun===365,JSON.stringify(await al("premiumBanka/"+B)));
  kontrol("Bildirim kapalıysa bildirim gitmez",(await db.collection(`users/${B}/notifs`).get()).empty);
  await H(ADM,{uid:D,ay:2});kontrol("Davet günlerinin üstüne eklenir, ayrı sayılır",(({gun,hediye})=>gun===75&&hediye===61)(await al("premiumBanka/"+D)));
  const dn=await al("denetim/ph_"+id);kontrol("Denetim kaydına düştü",dn&&dn.k==="premiumHediye"&&dn.by===ADM&&dn.he===A&&dn.d.some(x=>x.v==="1 ay"));
  await H(ADM,{uid:SIL,ay:1});
  r=(await cagir("adminPremiumlar",ADM)).j.result;const b=u=>r.l.find(x=>x.uid===u);
  kontrol("Liste doğru: hediye, davet, veren",r.acilis===true&&b(A).ay===1&&b(A).bekleyen===30&&b(A).n==="ali"&&b(A).v[0].by===ADM&&!b(A).davet&&b(D).davet&&b(D).ay===2&&r.l.length===4,JSON.stringify(r.l));
  // hesap silinince kayıt kalmaz
  await db.doc("users/"+SIL).delete();
  kontrol("Silinen üyenin hediye kaydı ve günleri gider",await bekle(async()=>!(await al("premiumBanka/"+SIL))&&(await db.collection("premiumHediye").where("uid","==",SIL).get()).empty));
  // Kurucu görevlerini bitirene 1 ay kendiliğinden yazılır (2 Ocak 2027)
  const GY=kim("Gyn"),GE=kim("Gel"),GO=kim("Gon"),GB=kim("Gbt"),GS=kim("Gst"),tm=x=>TS.fromMillis(Date.now()-x);
  for(const u of [GY,GE,GO,GB,GS])await db.doc("users/"+u).set({n:u.slice(0,6)});
  const gv=(u,d)=>db.doc(`users/${u}/private/gorev`).set(d),G6={tamam:true,tamamTs:tm(2*G)};
  await gv(GY,G6);await gv(GE,G6);await gv(GO,{tamam:true,tamamTs:tm(36e5)});await gv(GB,{});await gv(GS,G6);
  await H(ADM,{uid:GE,ay:1});                                                     // bitirdikten sonra elle hediye almış
  await db.doc("premiumHediye/eskihediye000000001").set({uid:GO,ay:2,gun:61,by:ADM,ts:tm(5*G),nerede:"banka"});   // bitirmeden önce, başka sebeple almış
  await Promise.all([1,2,3].map(()=>cagir("gorevDurum",GY)));
  kontrol("Görevleri bitirene 1 ay yazılır, aynı anda üç açılışta bir kez",(await al("premiumBanka/"+GY)).gun===30&&(await al("premiumHediye/gorev_"+GY)).by==="gorev",JSON.stringify(await al("premiumBanka/"+GY)));
  await cagir("gorevDurum",GY);kontrol("Sonraki açılışlarda ikinci kez yazılmaz",(await al("premiumBanka/"+GY)).gun===30&&(await al(`users/${GY}/private/gorev`)).odul==="verildi");
  await cagir("gorevDurum",GE);kontrol("Bitirdikten sonra elle hediye alana bir daha yazılmaz",(await al("premiumBanka/"+GE)).gun===30&&!(await al("premiumHediye/gorev_"+GE)));
  await cagir("gorevDurum",GO);kontrol("Bitirmeden önce başka hediye alan hakkını alır",(await al("premiumBanka/"+GO)).gun===30&&!!(await al("premiumHediye/gorev_"+GO)));
  await cagir("gorevDurum",GB);kontrol("Görevleri bitirmeyene yazılmaz",!(await al("premiumBanka/"+GB)));
  await db.doc("bans/"+GS).set({reason:"Spam"});await cagir("gorevDurum",GS);kontrol("Banlıya yazılmaz, hakkı yanmaz",!(await al("premiumBanka/"+GS))&&!(await al(`users/${GS}/private/gorev`)).odul);
  r=(await cagir("adminPremiumlar",ADM)).j.result;kontrol("Premiumlar ekranında görevden geldiği belli",r.l.find(x=>x.uid===GY).v[0].by==="gorev"&&r.l.find(x=>x.uid===GY).ay===1);
  // satış başlayınca hesaba geçer
  const t0=Date.now();await db.doc("config/genel").set({acilis:false});
  kontrol("Satış başlayınca banka boşalır",await bekle(async()=>(await db.collection("premiumBanka").get()).empty,40));
  const pa=await al(`users/${A}/private/premium`),pd=await al(`users/${D}/private/premium`);
  kontrol("Günler hesaba geçti",pa&&pa.active===true&&Math.abs(pa.until-t0-30*G)<6e4&&Math.abs(pd.until-t0-75*G)<6e4&&(await al("users/"+A)).prem===true,JSON.stringify(pa));
  kontrol("Görev ödülü de hesaba bir kez geçti",Math.abs((await al(`users/${GY}/private/premium`)).until-t0-30*G)<6e4);
  kontrol("Başlayınca haber gider, gün yazar",await bekle(async()=>(await db.collection(`users/${A}/notifs`).get()).docs.some(d=>/Toplam 30 gün/.test(d.data().text))));
  // satış açıkken hediye: süren Premium'un üstüne biner, satın alınan paket değişmez
  r=await H(ADM,{uid:A,ay:3});kontrol("Satış açıkken doğrudan hesaba, üstüne ekler",r.j.result.nerede==="hesap"&&(await al(`users/${A}/private/premium`)).until===pa.until+91*G);
  const u0=Date.now()+10*G;await db.doc(`users/${S}/private/premium`).set({active:true,until:u0,productId:"kulis_sohbet_aylik",tier:"sohbet",state:"SUBSCRIPTION_STATE_ACTIVE"});await db.doc("users/"+S).set({prem:true},{merge:true});
  await H(ADM,{uid:S,ay:1});const ps=await al(`users/${S}/private/premium`);kontrol("Satın alanın paketi değişmez, süresi uzar",ps.until===u0+30*G&&ps.tier==="sohbet"&&ps.productId==="kulis_sohbet_aylik");
  await db.doc(`users/${S}/private/premium`).set({until:t0-G},{merge:true});await H(ADM,{uid:S,ay:1});const pb=await al(`users/${S}/private/premium`);
  kontrol("Süresi bitmişse bugünden başlar, Kulis Tam olur",pb.active&&pb.tier==="tam"&&Math.abs(pb.until-Date.now()-30*G)<6e4);
  r=(await cagir("adminPremiumlar",ADM)).j.result;kontrol("Listede bitiş tarihi var",r.acilis===false&&r.l.find(x=>x.uid===A).until===pa.until+91*G&&r.l.find(x=>x.uid===A).bekleyen===0);
  console.log(sorun.length?`\n${sorun.length} SORUN: ${sorun.join(" | ")}`:"\nHepsi yeşil");process.exit(sorun.length?1:0);
})().catch(e=>{console.error(e);process.exit(1)});
