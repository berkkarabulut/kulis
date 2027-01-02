// Kulis Sahne Görevleri (emülatörde): gün sayımı, 7/7 ödülü, tek ödül, 4 hafta sınırı, 10 gün sonra yenilenme, kim göremez. Gerçek bildirim gitmez.
process.env.FIRESTORE_EMULATOR_HOST="127.0.0.1:8080"; process.env.FIREBASE_AUTH_EMULATOR_HOST="127.0.0.1:9099"; process.env.FIREBASE_DATABASE_EMULATOR_HOST="127.0.0.1:9000";
process.env.GCLOUD_PROJECT="kulis-1647d"; process.env.FIREBASE_CONFIG=JSON.stringify({projectId:"kulis-1647d"});
const path=require("path"),admin=require(path.join(__dirname,"../../functions/node_modules/firebase-admin")),F=require(path.join(__dirname,"../../functions/index.js")),db=admin.firestore(),T=admin.firestore.Timestamp;
let hata=0;const k=(ad,ok,not="")=>{console.log((ok?"✅ ":"❌ ")+ad+(!ok&&not!==""?" — "+(typeof not==="string"?not:JSON.stringify(not)):""));if(!ok)hata++};
setTimeout(()=>{console.error("❌ 4 dakikada bitmedi");process.exit(1)},240e3);
const G=864e5,now=Date.now(),id=n=>("sg"+n+"0000000000000000000000000000").slice(0,28),gun=i=>new Date(now-i*G+108e5).toISOString().slice(0,10),bas=i=>Date.parse(gun(i)+"T00:00:00+03:00"),al=async p=>{const d=await db.doc(p).get();return d.exists?d.data():null};
const cagir=n=>F.sahneGorev.run({auth:{uid:id(n),token:{}},data:{}}),AV="preset:y113001001101100cb000009000600200100000100500d000007002004004001003";
const uye=async(n,o={})=>{await db.doc("users/"+id(n)).set({n,av:AV,banner:"b",bio:"merhaba ben",ilgi:["muzik"],lastSeen:T.now(),...o});await db.doc("uyeSehir/"+id(n)).set({il:"Ankara"})};
const itiraf=(n,i,o={})=>db.collection("posts").add({uid:id(n),t:"yeterince uzun bir deneme itirafı yazısı",cat:"kimse",ts:T.fromMillis(now-i*G),...o});
const tam=async(n,i0=6,o={})=>{for(const i of [0,1,2,3,4])await itiraf(n,i,i<3?{cat:"soru",q:"soru "+i}:{});await db.doc("sahneGorev/"+id(n)).set({bas:bas(i0),tur:1,bitti:false,takipBas:["eski"],tepki:[0,1,2,3,4].map(gun),yorum:[0,1,2,3,4].map(gun),...o});await db.doc("takip/"+id(n)).set({l:["eski","y1","y2","y3"]});await db.collection("hikaye").add({uid:id(n),ts:T.fromMillis(now-30*36e5)})};
(async()=>{
  await db.doc("config/admins").set({uids:[id("yon")]});await db.doc("config/genel").set({acilis:true});await uye("ali");
  k("Kurucu görevleri kapanmadan açılmaz",(await cagir("ali")).yok===true);await db.doc("config/genel").set({acilis:true,gorevKapali:true});
  let red="";await F.sahneGorev.run({auth:null,data:{}}).catch(e=>red=e.message);k("Girişsiz reddedilir",red==="giris",red);
  let r=await cagir("ali");k("İlk açılış: dönem bugün başlar, 10 gün sürer",r.son===bas(0)+10*G&&r.tur===1&&!r.bitti,r);k("Profili tam olanın görevi yeşil gelir, kalanı boş",r.gorevler.profil&&Object.values(r.gorevler).filter(Boolean).length===1,r);
  // tetikler
  const p=await itiraf("baska",0),kendi=await itiraf("ali",0),ev=(pid,u)=>({params:{pid,uid:u},time:new Date().toISOString()});await F.sahneTepki.run(ev(kendi.id,id("ali")));r=await cagir("ali");k("Kendi itirafına tepki sayılmaz",r.sayi.tepki===0,r.sayi);
  const an=await db.collection("posts").add({anon:true,t:"x",ts:T.now()});await db.doc("anonOwners/"+an.id).set({uid:id("ali")});await F.sahneTepki.run(ev(an.id,id("ali")));k("Kendi anonim itirafına tepki sayılmaz",(await cagir("ali")).sayi.tepki===0);
  await F.sahneTepki.run(ev(p.id,id("ali")));await F.sahneTepki.run(ev(p.id,id("ali")));r=await cagir("ali");k("Aynı gün iki tepki tek gün",r.sayi.tepki===1,r.sayi);
  const yor=async(t,o={})=>{const c=p.collection("comments").doc();await c.set({uid:id("ali"),t,ts:T.now(),...o});await F.sahneYorum.run({data:await c.get(),params:{pid:p.id,cid:c.id}});return c};
  await yor("aynen");k("10 harften kısa yorum sayılmaz",(await cagir("ali")).sayi.yorum===0);const ac=p.collection("comments").doc();await ac.set({anon:true,t:"anonim ama uzun yorum",ts:T.now()});await db.doc("anonCmOwners/"+ac.id).set({uid:id("ali")});await F.sahneYorum.run({data:await ac.get(),params:{pid:p.id,cid:ac.id}});k("Anonim yorum sahibine sayılır",(await cagir("ali")).sayi.yorum===1);await yor("bu da yeterince uzun");k("Aynı gün iki yorum tek gün",(await cagir("ali")).sayi.yorum===1);
  // takip: dönem başındakiler sayılmaz
  await db.doc("sahneGorev/"+id("ali")).set({takipBas:["a","b"]},{merge:true});await db.doc("takip/"+id("ali")).set({l:["a","b","c","d"]});k("Takipte sadece yeniler sayılır",(await cagir("ali")).sayi.takip===2);
  // eksik profil
  await db.doc("users/"+id("eksik")).set({n:"eksik",av:"preset:k3"});r=await cagir("eksik");k("Profil eksikleri listeleniyor",r.eksik.join()==="avatar,kapak,sehir,ilgi,cumle",r.eksik);
  await uye("selfi");for(let i=0;i<5;i++)await itiraf("selfi",i,{cat:"selfie"});await itiraf("selfi",0,{t:"kısa"});await itiraf("selfi",0,{cat:"soru",gs:"gök"});await db.doc("sahneGorev/"+id("selfi")).set({bas:bas(6),tur:1});r=await cagir("selfi");k("Selfie ve kısa yazı itiraf sayılmaz, Gökyüzü sorusu Günün sorusu sayılmaz",r.sayi.itiraf===1&&r.sayi.soru===0,r.sayi);
  // ödül
  await uye("tam");await tam("tam");r=await cagir("tam");k("7/7: 1 hafta verildi",r.bitti&&r.hafta===1&&Object.values(r.gorevler).every(Boolean),r);let b=await al("premiumBanka/"+id("tam"));k("7 gün bankaya yazıldı",b.gun===7&&b.sahne===7&&!b.hediye,b);
  const nt=await al(`users/${id("tam")}/notifs/sahne_1`);k("Bildirim: kazandın, yeni dönem tarihi, tarih sözü yok",nt&&/1 hafta Premium Gold kazandın/.test(nt.bas)&&/günü başlıyor/.test(nt.text)&&!/mart|yakında/i.test(nt.text),nt);
  await Promise.all([cagir("tam"),cagir("tam"),cagir("tam")]);k("Tekrar açınca ikinci ödül yok",(await al("premiumBanka/"+id("tam"))).gun===7);
  await uye("yaris");await tam("yaris");await Promise.all(Array.from({length:6},()=>cagir("yaris")));k("Aynı anda altı istekte tek ödül",(await al("premiumBanka/"+id("yaris"))).gun===7,await al("premiumBanka/"+id("yaris")));
  // 10 gün sonra yenilenir
  await db.doc("sahneGorev/"+id("tam")).set({bas:bas(10)},{merge:true});r=await cagir("tam");k("10 gün dolunca yenilenir, eski günler sayılmaz",r.tur===2&&!r.bitti&&r.gorevler.profil&&!r.gorevler.hikaye&&r.sayi.takip===0&&r.sayi.tepki===1&&r.sayi.itiraf===1,r);
  await db.collection("hikaye").add({uid:id("tam"),ts:T.now()});k("Yeni dönemde bugün koyulan hikâye sayılır",(await cagir("tam")).gorevler.hikaye===true);
  await uye("dokuz");await db.doc("sahneGorev/"+id("dokuz")).set({bas:bas(9),tur:3});k("10. gün hâlâ aynı dönem",(await cagir("dokuz")).tur===3);
  // sınır
  await uye("dolu");await tam("dolu",6,{hafta:3});r=await cagir("dolu");k("4. hafta verilir, sınır dolar",r.hafta===4&&r.dolu&&/üst sınıra/.test((await al(`users/${id("dolu")}/notifs/sahne_1`)).text),r);await uye("dolu2");await tam("dolu2",6,{hafta:4});r=await cagir("dolu2");k("4 haftası olan 5.yi alamaz",r.dolu&&!r.bitti&&!(await al("premiumBanka/"+id("dolu2"))),r);
  // kim göremez
  await uye("hed");await tam("hed");await db.doc("premiumBanka/"+id("hed")).set({gun:30,hediye:30});k("Premium hediyesi olan görmez",(await cagir("hed")).yok===true);
  await uye("dav");await tam("dav");await db.doc("premiumBanka/"+id("dav")).set({gun:14});r=await cagir("dav");b=await al("premiumBanka/"+id("dav"));k("Davet haftası olan görür ve kazanır",r.bitti&&b.gun===21&&b.sahne===7,b);
  await uye("yon");await tam("yon");await db.doc("premiumBanka/"+id("yon")).set({gun:30,hediye:30});r=await cagir("yon");k("Hediyeli yönetici görür, ödül almaz",r.ekip&&!r.bitti&&(await al("premiumBanka/"+id("yon"))).gun===30,r);
  await uye("ban");await tam("ban");await db.doc("bans/"+id("ban")).set({reason:"Spam"});k("Banlı görmez",(await cagir("ban")).yok===true);await uye("mis",{guest:true});k("Misafir görmez",(await cagir("mis")).yok===true);
  // duyuru
  const dy=async is=>{const r=db.collection("sahneDuyuru").doc();await r.set({is});await F.sahneDuyuru.run({data:await r.get(),params:{id:r.id}});return (await r.get()).data()};
  let d=await dy("say");k("Duyuru sayımı kimseye gitmez",d.sonuc.aday>0&&d.sonuc.gitti===0&&!(await al(`users/${id("ali")}/notifs/sahne_duyuru`)),d);d=await dy("gonder");k("Duyuru görebilene gitti; hediyeli, banlı, misafire gitmedi",d.sonuc.gitti===d.sonuc.aday&&!!(await al(`users/${id("ali")}/notifs/sahne_duyuru`))&&!(await al(`users/${id("hed")}/notifs/sahne_duyuru`))&&!(await al(`users/${id("ban")}/notifs/sahne_duyuru`))&&!(await al(`users/${id("mis")}/notifs/sahne_duyuru`)),d);k("Duyuru ikinci kez gitmez",(await dy("gonder")).sonuc.gitti===0);
  const pl=(await F.adminPremiumlar.run({auth:{uid:id("yon"),token:{}},data:{}})).l,bul=n=>pl.find(x=>x.uid===id(n));k("Premiumlar: görevden kazanan davet sayılmaz",bul("tam").sahne===1&&!bul("tam").davet&&bul("dav").davet&&bul("dav").sahne===1,[bul("tam"),bul("dav")]);
  await db.doc("config/genel").set({sahneGorev:false},{merge:true});k("Kapatma anahtarı çalışıyor",(await cagir("ali")).yok===true);await db.doc("config/genel").set({sahneGorev:true,acilis:false},{merge:true});k("Premium açılınca kendiliğinden kapanır",(await cagir("ali")).yok===true);
  console.log(hata?`\n${hata} SORUN`:"\nHEPSİ TEMİZ");process.exit(hata?1:0);
})().catch(e=>{console.error(e);process.exit(1)});
