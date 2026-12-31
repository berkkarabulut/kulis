// Doğum günü bildirimi, maili ve paylaşma sayfası (31 Aralık 2026), emülatörde. Canlı veriye dokunmaz, gerçek mail gitmez. Paylaşma sayfası da burada.
// firebase emulators:exec --only auth,firestore --project kulis-1647d "node tests/sunucu/dogum-gunu.cjs"
process.env.FIRESTORE_EMULATOR_HOST="127.0.0.1:8080"; process.env.FIREBASE_AUTH_EMULATOR_HOST="127.0.0.1:9099";
process.env.GCLOUD_PROJECT="kulis-1647d"; process.env.FIREBASE_CONFIG=JSON.stringify({projectId:"kulis-1647d"});
const T=s=>String(Date.parse(s+"+03:00")), gun=s=>{process.env.DOGUM_SIMDI_TEST=T(s)};
gun("2027-03-14T10:00:00");
const path=require("path"),fs=require("fs"),kok=path.join(__dirname,"../.."),F=require(path.join(kok,"functions/index.js")),D=require(path.join(kok,"functions/dogum-gunu.js")),posta=require(path.join(kok,"functions/posta.js"));
const admin=require(path.join(kok,"functions/node_modules/firebase-admin")),db=admin.firestore(),FV=admin.firestore.FieldValue;
const sorun=[]; const k=(ad,ok,not="")=>{console.log((ok?"✅ ":"❌ ")+ad+(not&&!ok?" — "+not:""));if(!ok)sorun.push(ad)};
const u=x=>("dg"+x).padEnd(24,"0"), BG={d:14,m:3,y:1998};
const mk=async(a,b,ek={},ua="kulis-app Android")=>{const x=u(a);await db.doc(`users/${x}`).set({n:a,g:"Kadın",createdAt:FV.serverTimestamp(),...ek});if(b)await db.doc(`users/${x}/private/info`).set({ad:"A",soyad:"B",email:a+"@ornek.com",b});await db.doc(`users/${x}/push/t${x}`).set({ua})};
const al=async(a,tur)=>(await db.collection(`users/${u(a)}/notifs`).get()).docs.map(d=>d.data()).filter(n=>!tur||n.type===tur);
(async()=>{
  // ---- gün hesabı ----
  const b=(d,m,s)=>D.bugunMu({d,m,y:2000},+T(s));
  k("Günü gününe: önceki gece değil, 00:00'da evet, 23:59'da evet, ertesi gün değil",!b(14,3,"2027-03-13T23:59:59")&&b(14,3,"2027-03-14T00:00:00")&&b(14,3,"2027-03-14T23:59:00")&&!b(14,3,"2027-03-15T00:00:00"));
  k("31 Aralık 2026'dan önce hiç kimseye",!b(30,12,"2026-12-30T10:00:00")&&b(31,12,"2026-12-31T10:00:00")&&b(1,1,"2027-01-01T10:00:00")&&b(1,1,"2028-01-01T10:00:00"));
  k("29 Şubat: 2027'de 28 Şubat, 2028'de 29 Şubat",b(29,2,"2027-02-28T10:00:00")&&!b(29,2,"2027-03-01T10:00:00")&&!b(29,2,"2028-02-28T10:00:00")&&b(29,2,"2028-02-29T10:00:00")&&b(28,2,"2028-02-28T10:00:00")&&!b(28,2,"2028-02-29T10:00:00"));
  k("Tarihi eksik ya da bozuk kayıt",!D.bugunMu(null,Date.now())&&!D.bugunMu({},+T("2027-03-14T10:00:00"))&&!D.bugunMu({d:14},+T("2027-03-14T10:00:00")));
  // site ile sunucu aynı günü buluyor (kopya kural)
  { const s=fs.readFileSync(path.join(kok,"src/js/i2-dogum-gunu.js"),"utf8"),a=s.indexOf("const dguGun="),z=s.indexOf("const dguId="),site=new Function(`const DGU_BAS=${T("2026-12-31T00:00:00")};${s.slice(a,z)};return dguBugun`)();let fark=0;
    for(let t=+T("2026-12-30T00:30:00");t<+T("2029-01-05T00:00:00");t+=864e5)for(const x of [{d:1,m:1},{d:2,m:1},{d:28,m:2},{d:29,m:2},{d:1,m:3},{d:31,m:12},{d:14,m:3}])if(site(x,t)!==D.bugunMu(x,t))fark++;k("Site ve sunucu iki yıl boyunca aynı günü buluyor",fark===0,String(fark)) }
  // ---- kime gider ----
  await mk("bugun",BG); await mk("yarin",{d:15,m:3,y:1990}); await mk("tarihsiz",null); await mk("banli",BG); await db.doc(`bans/${u("banli")}`).set({by:"x",reason:"x"});
  await mk("askida",BG,{askida:true}); await mk("misafir",BG,{guest:true}); await mk("resmi",BG,{resmi:true}); await mk("bildirimsiz",BG); await db.recursiveDelete(db.collection(`users/${u("bildirimsiz")}/push`));
  await db.doc("config/genel").set({dogumGunu:false}); await F.dogumGunu.run({}); k("Kapatma ayarı çalışıyor",(await al("bugun")).length===0);
  await db.doc("config/genel").set({}); await F.dogumGunu.run({});
  for(const [a,n] of Object.entries({bugun:1,bildirimsiz:1,yarin:0,tarihsiz:0,banli:0,askida:0,misafir:0,resmi:0}))k(`${a}: ${n?"kutlama":"hiçbir şey"}`,(await al(a)).length===n,JSON.stringify(await al(a)));
  const n=(await al("bugun"))[0];k("Bildirim okunmamış, tarihli, telefona sığıyor",n.type==="dogum"&&n.read===false&&!!n.ts&&n.text.length<180&&n.text===D.METIN);
  await F.dogumGunu.run({});k("Aynı gün ikinci çalışmada tekrar gitmiyor",(await al("bugun")).length===1);
  // ---- Astrolog masası ----
  await F.astroMasa.run({});k("Astrolog bildirimi doğum günü olana gitmiyor, ötekine gidiyor",(await al("bugun","astromasa")).length===0&&(await al("yarin","astromasa")).length===1,JSON.stringify([(await al("bugun","astromasa")).length,(await al("yarin","astromasa")).length]));
  gun("2028-03-14T10:00:00");await F.dogumGunu.run({});k("Ertesi yıl yeniden gidiyor",(await al("bugun","dogum")).length===2);
  gun("2026-12-30T10:00:00");await mk("aralik",{d:30,m:12,y:1990});await F.dogumGunu.run({});k("Başlangıçtan önce kimseye gitmiyor",(await al("aralik")).length===0);
  gun("2026-12-31T10:00:00");await mk("bugunbas",{d:31,m:12,y:1990});await F.dogumGunu.run({});k("İlk gün, 31 Aralık 2026'da gidiyor",(await al("bugunbas")).length===1);
  // ---- mail: gerçek gönderici yerine sahte kuyruk ----
  { const giden=[],kur=(sonuc)=>D({db,FV,logger:{info(){},warn(){}},onSchedule:(o,f)=>f,onRequest:(o,f)=>f,banli:async x=>(await db.doc(`bans/${x}`).get()).exists,mailAyari:async()=>({gizli:"x"}),otoAcik:()=>true,ekipSeti:async()=>({ekip:new Set()}),seriGonder:async(m,uid,an,ma,ek,oz)=>{giden.push({uid,an,oz});return sonuc}});
    const F0=process.env.FIRESTORE_EMULATOR_HOST;gun("2029-03-14T10:00:00");delete process.env.FIRESTORE_EMULATOR_HOST;try{await kur(true).dogumGunu()}finally{process.env.FIRESTORE_EMULATOR_HOST=F0}
    k("Mail doğum günü olanlara, yıllık anahtarla ve takma adıyla isteniyor",giden.length===2&&giden.every(g=>g.an==="dogum2029"&&/^İyi ki doğdun, /.test(g.oz.baslik)),JSON.stringify(giden));
    const o=giden[0].oz,kp="https://europe-west1-kulis-1647d.cloudfunctions.net/mailKapat?u=a&t=b&k=haber",html=posta.kalip({on:o.on,govde:posta.baslikSatir(o.baslik)+posta.metinSatir(o.metin)+posta.satir(posta.buton(o.link,o.buton),""),alt:o.alt,kapat:kp});
    let kk="";try{kk=posta.kuralKontrol({to:"a@gmail.com",konu:o.konu,html,text:o.metin,tur:giden[0].an,kapat:kp}).konu}catch(e){kk="HATA "+e.message}k("Mail kurallardan geçiyor, konusu değişmiyor",kk==="Doğum günün kutlu olsun",kk);
    giden.length=0;gun("2030-03-14T10:00:00");delete process.env.FIRESTORE_EMULATOR_HOST;try{await kur("kota").dogumGunu()}finally{process.env.FIRESTORE_EMULATOR_HOST=F0}
    k("Mail kotası dolunca durur, bildirim yine gider",giden.length===1&&(await al("bildirimsiz","dogum")).some(x=>x)&&(await db.doc(`tanitim/${u("bildirimsiz")}`).get()).get("dogum")===2030) }
  // ---- paylaşma sayfası ----
  const kes=s=>s.slice(s.indexOf("/*GORSEL*/"),s.indexOf("/*GORSEL-SON*/")),g1=kes(fs.readFileSync(path.join(kok,"src/js/gec/dogum-gunu.js"),"utf8")),g2=kes(fs.readFileSync(path.join(kok,"functions/dogum-gorsel.js"),"utf8"));
  k("Görseli çizen kod sitede ve sayfada aynı",g1.length>1000&&g1===g2);
  const c={h:{}},res={status(x){c.s=x;return this},set(a,v){c.h[a]=v;return this},send(x){c.b=x;return this}};await F.dogumGorsel({method:"GET",headers:{},query:{},on(){}},Object.assign(res,{on(){},setHeader(a,v){c.h[a]=v},getHeader(){},end(){}}));
  k("Sayfa geliyor, kodu bozuk değil",/Doğum gününü paylaş/.test(c.b||"")&&(()=>{try{new Function(c.b.match(/<script>([\s\S]*)<\/script>/)[1]);return true}catch(e){return false}})());
  // sayfadaki takma ad: harf eksilmesin (31 Aralık: "s" harfleri yutuluyordu)
  { const kod=(c.b.match(/<script>([\s\S]*)<\/script>/)||[])[1]||"",dene=async ad=>{let gelen=null;const el={style:{}},f=new Function("document","location","URL","File","navigator",kod.replace(/async function dguGorsel\(kok,ad\)\{/,"async function dguGorsel(kok,ad){globalThis.__ad=ad;throw 1;"));f({getElementById:()=>el},{hash:"#"+encodeURIComponent(ad)},URL,class{},{});await new Promise(r=>setTimeout(r,20));gelen=globalThis.__ad;return gelen};
    const adlar=["geceyolcusu","sessiz_Şule","İğdeSs","a  b","\\s+"],son=[];for(const a of adlar)son.push(await dene(a));k("Sayfa takma adı harf harf doğru yazıyor",JSON.stringify(son)===JSON.stringify(["geceyolcusu","sessiz_Şule","İğdeSs","a b","\\s+"]),JSON.stringify(son)) }
  console.log(sorun.length?`❌ ${sorun.length} sorun: ${sorun.join(" | ")}`:"✅ hepsi temiz");process.exit(sorun.length?1:0);
})().catch(e=>{console.error(e);process.exit(1)});
// Berk 31 Aralık 00:50'de onayladı.
