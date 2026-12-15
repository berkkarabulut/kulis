// Sohbet serisi (emülatörde): iki kişinin her gün yazışmasıyla büyüyen seri, kopma ve "Seriyi kurtar".
// Kullanım (CI): firebase emulators:exec --only auth,firestore,functions --project kulis-1647d "node tests/sunucu/sohbet-seri.cjs"
process.env.FIRESTORE_EMULATOR_HOST="127.0.0.1:8080"; process.env.FIREBASE_AUTH_EMULATOR_HOST="127.0.0.1:9099";
const path=require("path"), admin=require(path.join(__dirname,"../../functions/node_modules/firebase-admin"));
admin.initializeApp({projectId:"kulis-1647d"}); const db=admin.firestore();
const P="kulis-1647d"; const sorun=[]; const k=(ad,ok,not="")=>{console.log((ok?"✅ ":"❌ ")+ad+(not&&!ok?" — "+not:""));if(!ok)sorun.push(ad)};
const bekle=ms=>new Promise(r=>setTimeout(r,ms));
const G=864e5, gun=ms=>new Date(ms+3*36e5).toISOString().slice(0,10);
// Türkiye saatiyle bugünün öğlesi: gün sınırına yakın çalışınca test şaşmasın
const ogle=(()=>{const t=gun(Date.now());return Date.parse(t+"T12:00:00+03:00")})();
(async()=>{
  const A="srAliUid0000000000000000a", B="srAyseUid000000000000000b", C="srCanUid00000000000000000c", D="srDenizUid000000000000000d";
  for(const u of [A,B,C,D]) await admin.auth().createUser({uid:u,email:u.slice(0,10).toLowerCase()+"@ornek.com",emailVerified:true}).catch(()=>{});
  for(const [u,n] of [[A,"ali"],[B,"ayse"],[C,"can"],[D,"deniz"]]) await db.doc(`users/${u}`).set({n,c:"#8EC5FF",g:"Kadın"});
  const tok=async uid=>{const r=await fetch(`http://127.0.0.1:9099/identitytoolkit.googleapis.com/v1/accounts:signInWithCustomToken?key=x`,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({token:await admin.auth().createCustomToken(uid),returnSecureToken:true})});return (await r.json()).idToken};
  const fn=async(ad,uid,data)=>{const h={"Content-Type":"application/json"};if(uid)h.Authorization="Bearer "+await tok(uid);const r=await fetch(`http://127.0.0.1:5001/${P}/europe-west1/${ad}`,{method:"POST",headers:h,body:JSON.stringify({data})});return r.json()};
  const cid=(x,y)=>x<y?x+"_"+y:y+"_"+x;
  const ac=async(x,y,status="open")=>db.doc(`chats/${cid(x,y)}`).set({members:[x,y].sort(),reqBy:x,status,match:false,from:null,last:null,lastBy:x,lastAt:admin.firestore.Timestamp.now()});
  const yaz=async(c,u,ms,ek={})=>{await db.collection(`chats/${c}/messages`).add({uid:u,t:"mesaj",ts:admin.firestore.Timestamp.fromMillis(ms),...ek});
    if(ek.sil)return bekle(4000);for(let i=0;i<60;i++){const d=(await db.doc(`chats/${c}`).get()).data()||{};if(d.status!=="open")return bekle(4000);if(d.seri&&d.seri.g&&d.seri.g[u]>=gun(ms))return;await bekle(500)}console.log("  (uyarı: tetikleyici 30 sn içinde işlemedi)")};
  const seri=async c=>((await db.doc(`chats/${c}`).get()).data()||{}).seri||{};
  const AB=cid(A,B), AC=cid(A,C), AD=cid(A,D), BC=cid(B,C);
  await ac(A,B); await ac(A,C); await ac(A,D); await ac(B,C,"wait");

  // 1) Tek taraf yazınca sayılmaz, ikisi yazınca 1 olur, aynı gün tekrar yazmak sayıyı artırmaz
  const g4=ogle-4*G, g3=ogle-3*G, g2=ogle-2*G, g1=ogle-G;
  await yaz(AB,A,g4); await bekle(1500);
  let s=await seri(AB);
  k("Sadece bir taraf yazınca seri başlamıyor",(s.n||0)===0&&s.g&&s.g[A]===gun(g4),JSON.stringify(s));
  await yaz(AB,B,g4); await bekle(1500);
  s=await seri(AB); k("İkisi de aynı gün yazınca seri 1",s.n===1&&s.gun===gun(g4),JSON.stringify(s));
  await yaz(AB,A,g4+60e3); await yaz(AB,B,g4+120e3); await bekle(1500);
  s=await seri(AB); k("Aynı gün tekrar yazmak sayıyı artırmıyor",s.n===1,JSON.stringify(s));
  // 2) art arda günler
  await yaz(AB,A,g3); await yaz(AB,B,g3); await yaz(AB,B,g2); await yaz(AB,A,g2); await bekle(2000);
  s=await seri(AB); k("Üç gün art arda yazınca seri 3",s.n===3&&s.gun===gun(g2)&&s.en===3,JSON.stringify(s));
  // 3) dün kaçtı, bugün ikisi yazınca 1'e düşer, eski sayı "kopan" olarak saklanır
  await yaz(AB,A,ogle); await yaz(AB,B,ogle); await bekle(2000);
  s=await seri(AB); k("Bir gün kaçınca seri 1'den başlıyor",s.n===1&&s.gun===gun(ogle),JSON.stringify(s));
  k("Kopan seri saklanıyor (kurtarılabilsin)",s.kopan&&s.kopan.n===3&&s.kopan.gun===gun(ogle),JSON.stringify(s));
  k("En uzun seri korunuyor",s.en===3,JSON.stringify(s));
  // 4) kurtarma
  let r=await fn("seriKurtar",C,{cid:AB}); k("Sohbette olmayan kişi kurtaramaz",!!(r&&r.error),JSON.stringify(r));
  r=await fn("seriKurtar",null,{cid:AB}); k("Giriş yapmamış kurtaramaz",!!(r&&r.error));
  r=await fn("seriKurtar",A,{cid:AB}); s=await seri(AB);
  k("Kurtarınca seri kaldığı yerden devam ediyor (3 + bugün = 4)",r.result&&r.result.n===4&&s.n===4&&s.gun===gun(ogle)&&!s.kopan,JSON.stringify(r)+" "+JSON.stringify(s));
  k("Kurtarma hakkı bu ay için kullanıldı olarak yazıldı",((await db.doc(`users/${A}/meta/seriKurtar`).get()).data()||{}).ay===gun(Date.now()).slice(0,7));
  await bekle(3000);
  k("Karşı tarafa 'serinizi kurtardı' bildirimi gitti",(await db.collection(`users/${B}/notifs`).where("type","==","seri").get()).size===1);
  r=await fn("seriKurtar",A,{cid:AB}); k("Kurtarılmış seri tekrar kurtarılamaz",!!(r&&r.error),JSON.stringify(r));
  // 5) dün kaçmış, bugün henüz kimse yazmamış seri: kurtarınca dün sayılmış olur, bugün yazınca büyür
  await db.doc(`chats/${AC}`).update({seri:{n:5,gun:gun(g2),en:5,g:{[A]:gun(g2),[C]:gun(g2)}}});
  r=await fn("seriKurtar",A,{cid:AC}); k("Aynı ay ikinci kurtarma reddediliyor (ayda 1 hak)",r.error&&/hak/.test(JSON.stringify(r.error)),JSON.stringify(r));
  r=await fn("seriKurtar",C,{cid:AC}); s=await seri(AC);
  k("Dün kaçan seri kurtarılınca dün sayılmış oluyor",r.result&&s.n===5&&s.gun===gun(g1),JSON.stringify(r)+" "+JSON.stringify(s));
  await yaz(AC,A,ogle); await yaz(AC,C,ogle); await bekle(2000);
  s=await seri(AC); k("Kurtarılan seri bugün yazınca 6 oluyor",s.n===6&&s.gun===gun(ogle),JSON.stringify(s));
  // 6) iki gün kaçan seri kurtarılamaz, 3 günden kısa seri kurtarılamaz
  await db.doc(`chats/${AD}`).update({seri:{n:8,gun:gun(ogle-3*G),en:8,g:{}}});
  r=await fn("seriKurtar",D,{cid:AD}); k("İki gün kaçan seri kurtarılamaz",r.error&&/kurtarilamaz/.test(JSON.stringify(r.error)),JSON.stringify(r));
  await db.doc(`chats/${AD}`).update({seri:{n:2,gun:gun(g2),en:2,g:{}}});
  r=await fn("seriKurtar",D,{cid:AD}); k("3 günden kısa seri kurtarılamaz",r.error&&/kurtarilamaz/.test(JSON.stringify(r.error)),JSON.stringify(r));
  // 7) istek aşamasındaki (kabul edilmemiş) sohbette seri tutulmaz; silinmiş/olmayan mesaj tetiklemez
  await yaz(BC,B,ogle); await yaz(BC,C,ogle); await bekle(1500);
  s=await seri(BC); k("Kabul edilmemiş istekte seri tutulmuyor",!s.n&&!s.g,JSON.stringify(s));
  await yaz(AD,A,ogle,{sil:true}); await yaz(AD,D,ogle,{sil:true}); await bekle(1500);
  s=await seri(AD); k("Silinmiş mesajlar seriyi etkilemiyor",s.n===2&&s.gun===gun(g2),JSON.stringify(s));
  // 8) seri alanı sadece iki üyenin günlerini tutar
  s=await seri(AB); k("Seri kaydında sadece iki üyenin günü var",Object.keys(s.g||{}).sort().join()===[A,B].sort().join(),JSON.stringify(s.g));

  console.log(sorun.length?`\n${sorun.length} senaryo TUTMADI`:"\nTüm senaryolar tamam");
  process.exit(sorun.length?1:0);
})().catch(e=>{console.error(e);process.exit(1)});
