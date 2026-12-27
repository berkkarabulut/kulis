// İçerik kaldırma (23 Aralık 2026, emülatörde): ekip itiraf, yorum, mesaj, gerçek fotoğraf ya da astrolog sorusu kaldırınca içerik gidiyor mu,
// yazan üyeye sebebiyle tek bildirim düşüyor mu, anonim yazının sahibi ekibe sızıyor mu, yetkisiz kişi kaldırabiliyor mu.
// Kullanım (CI): firebase emulators:exec --only auth,firestore,functions --project kulis-1647d "node tests/sunucu/kaldirma.cjs"
process.env.FIRESTORE_EMULATOR_HOST="127.0.0.1:8080"; process.env.FIREBASE_AUTH_EMULATOR_HOST="127.0.0.1:9099";
const path=require("path"), fs=require("fs"), kok=path.join(__dirname,"../.."), admin=require(path.join(kok,"functions/node_modules/firebase-admin"));
admin.initializeApp({projectId:"kulis-1647d"}); const db=admin.firestore(), P="kulis-1647d", sorun=[];
const k=(ad,ok,not="")=>{console.log((ok?"✅ ":"❌ ")+ad+(not&&!ok?" — "+not:""));if(!ok)sorun.push(ad)};
(async()=>{
  const S="sahipUid000000000000000000s",Y="yoneticiUid0000000000000000y",D="moderatorUid000000000000000d",A="aylaUid0000000000000000000a",B="mertUid0000000000000000000b",C="canUid00000000000000000000c",X="banliModUid0000000000000000x";
  for(const u of [S,Y,D,A,B,C,X]){await admin.auth().createUser({uid:u,email:u.slice(0,8).toLowerCase()+"@ornek.com",emailVerified:true}).catch(()=>{});await db.doc(`users/${u}`).set({n:u.slice(0,5),g:"Kadın"})}
  await db.doc("config/admins").set({uids:[S]});await db.doc("config/mods").set({uids:[Y]});await db.doc("config/moderators").set({uids:[D,X]});await db.doc(`bans/${X}`).set({reason:"x"});
  const tok={};const token=async uid=>tok[uid]||(tok[uid]=(await (await fetch(`http://127.0.0.1:9099/identitytoolkit.googleapis.com/v1/accounts:signInWithCustomToken?key=x`,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({token:await admin.auth().createCustomToken(uid),returnSecureToken:true})})).json()).idToken);
  const fn=async(uid,data)=>(await fetch(`http://127.0.0.1:5001/${P}/europe-west1/icerikKaldir`,{method:"POST",headers:{"Content-Type":"application/json",...(uid?{Authorization:"Bearer "+await token(uid)}:{})},body:JSON.stringify({data})})).json();
  const var_=async p=>(await db.doc(p).get()).exists, bild=async u=>(await db.collection(`users/${u}/notifs`).get()).docs.map(d=>d.data()), temizle=async u=>{for(const d of (await db.collection(`users/${u}/notifs`).get()).docs)await d.ref.delete()};
  const itiraf=(id,x)=>db.doc(`posts/${id}`).set({t:"Sekiz yıldır aynı evdeyiz, artık konuşmuyoruz.",cat:"ask",r:{},cm:0,ts:admin.firestore.Timestamp.now(),...x});
  // liste aynı mı
  const oku=f=>fs.readFileSync(path.join(kok,f),"utf8"), sun=eval("({"+oku("functions/index.js").match(/const KALDIR_SEBEP = \{([\s\S]*?)\n\};/)[1]+"})"), site=eval(oku("src/js/e12-kaldirma-sebebi.js").match(/const KAL_SEBEP=(\[\[[\s\S]*?\]\]);/)[1]);
  k("Sebep listesi sitede ve sunucuda aynı",JSON.stringify(Object.entries(sun))===JSON.stringify(site));
  // yetki
  await itiraf("p1",{uid:A}); let r;
  for(const [ad,u] of [["giriş yapmamış",null],["sıradan üye",B],["itirafın sahibi",A],["banlı moderatör",X]]){r=await fn(u,{tur:"itiraf",pid:"p1",sebep:"hakaret"});k(`Yetkisiz kaldıramıyor: ${ad}`,!!r.error&&await var_("posts/p1"),JSON.stringify(r))}
  for(const [ad,v] of [["sebep yok",{}],["uydurma sebep",{sebep:"olmayan"}],["nesne özelliği",{sebep:"constructor"}],["Diğer, not yok",{sebep:"diger"}],["Diğer, kısa not",{sebep:"diger",not:"  kısa   "}]]){r=await fn(D,{tur:"itiraf",pid:"p1",...v});k(`Geçersiz istek reddediliyor: ${ad}`,!!r.error&&await var_("posts/p1"),JSON.stringify(r))}
  for(const [ad,v] of [["yol içeren kimlik",{tur:"itiraf",pid:"p1/comments/c1"}],["boş kimlik",{tur:"itiraf"}],["bilinmeyen tür",{tur:"uye",pid:"p1"}],["mesaj listesi boş",{tur:"mesaj",cid:"a_b",mids:[]}]]){r=await fn(D,{sebep:"hakaret",...v});k(`Geçersiz istek reddediliyor: ${ad}`,!!r.error&&await var_("posts/p1"),JSON.stringify(r))}
  k("Reddedilen isteklerde üyeye bildirim gitmiyor",!(await bild(A)).length);
  // itiraf
  r=await fn(D,{tur:"itiraf",pid:"p1",sebep:"ifsa",not:"Bir okulun   adı geçiyordu."}); let n=await bild(A);
  k("Moderatör itirafı kaldırdı, yazana tek bildirim düştü",!(await var_("posts/p1"))&&n.length===1&&r.result&&r.result.ok&&!r.result.yok,JSON.stringify({r,n}));
  k("Bildirimde sebep, not ve kaldırılan yazı var",n[0]&&n[0].type==="kaldirildi"&&n[0].bas==="İçeriğiniz kaldırıldı"&&n[0].text==="Merhaba, itirafınız kaldırıldı. Sebebi: Başkasını ifşa etme. Bir okulun adı geçiyordu.\n\nKulis Destek Ekibi"&&n[0].kal.sebep===sun.ifsa&&n[0].kal.not==="Bir okulun adı geçiyordu."&&/Sekiz yıldır/.test(n[0].kal.metin)&&n[0].read===false,JSON.stringify(n));
  k("Kilit ekranı metninde sebep yok",n[0].tel==="İtirafınız kaldırıldı. Sebebini görmek için dokunun.",n[0].tel);
  k("Bildirimde kaldıran ekip üyesi yok",!JSON.stringify(n).includes(D)&&!n[0].from);
  r=await fn(D,{tur:"itiraf",pid:"p1",sebep:"ifsa"});k("İki kez basılınca ikinci bildirim gitmiyor",r.result&&r.result.yok===true&&(await bild(A)).length===1,JSON.stringify(r));
  // aynı anda iki ekip üyesi
  await temizle(A);await itiraf("p2",{uid:A});const iki=await Promise.all([fn(D,{tur:"itiraf",pid:"p2",sebep:"cinsel"}),fn(Y,{tur:"itiraf",pid:"p2",sebep:"hakaret"})]);k("Aynı anda iki kişi kaldırınca tek bildirim",(await bild(A)).length===1&&iki.filter(x=>x.result&&x.result.yok===false).length===1,JSON.stringify(iki));
  // anonim itiraf: sahibi bulunuyor, ekibe söylenmiyor
  await temizle(A);await itiraf("an1",{uid:"anon",anon:true});await db.doc("anonOwners/an1").set({uid:A});r=await fn(D,{tur:"itiraf",pid:"an1",sebep:"hakaret"});n=await bild(A);
  k("Anonim itirafın sahibine haber gitti",n.length===1&&/^Merhaba, anonim itirafınız kaldırıldı/.test(n[0].text)&&!(await var_("posts/an1")),JSON.stringify(n));k("Anonim yazarın kimliği ekibe dönmüyor",!JSON.stringify(r).includes(A)&&Object.keys(r.result).sort().join()==="ok,yok",JSON.stringify(r));
  await itiraf("an2",{uid:"anon",anon:true});r=await fn(D,{tur:"itiraf",pid:"an2",sebep:"hakaret"});k("Sahip kaydı olmayan anonim itiraf da kaldırılıyor",r.result&&!(await var_("posts/an2")),JSON.stringify(r));
  await temizle(A);await itiraf("s1",{uid:A,cat:"soru",q:"Bugün ne oldu?"});await fn(D,{tur:"itiraf",pid:"s1",sebep:"reklam"});n=await bild(A);k("Günün sorusu cevabı doğru adla anılıyor",/^Merhaba, günün sorusuna cevabınız kaldırıldı/.test((n[0]||{}).text),JSON.stringify(n));
  // çocuk güvenliği: metin bildirime kopyalanmaz; uzun metin kısalır
  await temizle(A);await itiraf("c1",{uid:A});await fn(D,{tur:"itiraf",pid:"c1",sebep:"cocuk"});n=await bild(A);k("Çocuk güvenliği sebebinde yazı bildirime kopyalanmıyor",n.length===1&&!n[0].kal.metin,JSON.stringify(n));
  await temizle(A);await itiraf("u1",{uid:A,t:"😀 uzun ".repeat(60)});await fn(D,{tur:"itiraf",pid:"u1",sebep:"diger",not:"n".repeat(500)});n=await bild(A);k("Uzun yazı ve not kısalıyor",n[0]&&[...n[0].kal.metin].length<=160&&n[0].kal.not.length===300&&!/\uFFFD/.test(n[0].kal.metin),JSON.stringify(n).slice(0,300));
  // silinmiş hesap, kendi yazısı
  await itiraf("h1",{uid:"silinmisUid0000000000000000"});r=await fn(D,{tur:"itiraf",pid:"h1",sebep:"hakaret"});k("Hesabı silinmiş üyenin itirafı kaldırılıyor, boşa kayıt açılmıyor",r.result&&!(await var_("posts/h1"))&&!(await bild("silinmisUid0000000000000000")).length,JSON.stringify(r));
  await itiraf("m1",{uid:D});await fn(D,{tur:"itiraf",pid:"m1",sebep:"hakaret"});k("Ekip üyesi kendi yazısını kaldırınca kendine bildirim gitmiyor",!(await bild(D)).length&&!(await var_("posts/m1")));
  // yorum
  await temizle(A);await temizle(B);await itiraf("y1",{uid:A,cm:2});await db.doc("posts/y1/comments/cm1").set({uid:B,t:"kaba yorum"});await db.doc("posts/y1/comments/cm2").set({uid:"anon",anon:true,t:"anonim kaba yorum"});await db.doc("anonCmOwners/cm2").set({uid:C,pid:"y1"});
  await fn(D,{tur:"yorum",pid:"y1",cid:"cm1",sebep:"hakaret"});r=await fn(D,{tur:"yorum",pid:"y1",cid:"cm2",sebep:"taciz"});const p=(await db.doc("posts/y1").get()).data();n=await bild(B);const nc=await bild(C);
  k("Yorum kaldırılınca yorumu yazana haber gidiyor",n.length===1&&/^Merhaba, yorumunuz kaldırıldı/.test(n[0].text)&&n[0].kal.metin==="kaba yorum",JSON.stringify(n));k("Anonim yorumun sahibine haber gidiyor, kimliği dönmüyor",nc.length===1&&/^Merhaba, anonim yorumunuz/.test(nc[0].text)&&!JSON.stringify(r).includes(C),JSON.stringify(nc));k("Yorum sayacı doğru, itiraf sahibine haber gitmiyor",p.cm===0&&!(await bild(A)).length,JSON.stringify(p));
  await fn(D,{tur:"yorum",pid:"y1",cid:"cm1",sebep:"hakaret"});k("Olmayan yorumda sayaç eksiye düşmüyor",(await db.doc("posts/y1").get()).data().cm===0);
  // mesaj
  await temizle(A);await temizle(B);const cid=[A,B].sort().join("_");await db.doc(`chats/${cid}`).set({members:[A,B].sort(),status:"open"});const ms=(id,x)=>db.doc(`chats/${cid}/messages/${id}`).set({ts:admin.firestore.Timestamp.now(),...x});
  await ms("k1",{uid:B,t:"kaba bir mesaj"});await ms("k2",{uid:B,t:"",img:"https://x/y.jpg"});await ms("k3",{uid:A,t:"karşılık"});await ms("k4",{uid:B,t:"normal"});await new Promise(z=>setTimeout(z,1500));await temizle(A);await temizle(B);
  r=await fn(D,{tur:"mesaj",cid,mids:["k1","k2","k3","yok1"],sebep:"taciz"});const m=async id=>(await db.doc(`chats/${cid}/messages/${id}`).get()).data(),k1=await m("k1"),k2=await m("k2"),k4=await m("k4");n=(await bild(B)).filter(x=>x.type==="kaldirildi");const na=(await bild(A)).filter(x=>x.type==="kaldirildi");
  k("Seçilen mesajlar siliniyor, diğerleri duruyor",k1.mod===true&&k1.t===""&&k2.mod===true&&!k2.img&&k4.t==="normal"&&!k4.mod,JSON.stringify([r,k1,k2,k4]));k("Mesajları yazan herkese kendi mesajı için haber",n.length===1&&/^Merhaba, 2 mesajınız kaldırıldı/.test(n[0].text)&&na.length===1&&/^Merhaba, bir mesajınız kaldırıldı/.test(na[0].text)&&na[0].kal.metin==="karşılık",JSON.stringify([n,na]));
  r=await fn(D,{tur:"mesaj",cid,mids:["k1"],sebep:"taciz"});k("Zaten silinmiş mesaj için ikinci haber yok",r.result&&r.result.yok===true&&(await bild(B)).filter(x=>x.type==="kaldirildi").length===1);
  // gerçek fotoğraf: moderatör yapamaz, yönetici yapar; sahibinkini yönetici silemez
  await temizle(A);await db.doc(`users/${A}/gizli/foto`).set({av:`r/${A}/x.jpg`});await db.doc(`users/${S}/gizli/foto`).set({av:`r/${S}/x.jpg`});r=await fn(D,{tur:"foto",uid:A,sebep:"cinsel"});k("Moderatör gerçek fotoğraf silemiyor",!!r.error&&await var_(`users/${A}/gizli/foto`));
  r=await fn(Y,{tur:"foto",uid:A,sebep:"cinsel"});n=await bild(A);k("Yönetici siliyor, üyeye haber gidiyor",!(await var_(`users/${A}/gizli/foto`))&&n.length===1&&/^Merhaba, gerçek fotoğrafınız kaldırıldı/.test(n[0].text),JSON.stringify([r,n]));r=await fn(Y,{tur:"foto",uid:S,sebep:"cinsel"});k("Yönetici, site sahibinin fotoğrafını silemiyor",!!r.error&&await var_(`users/${S}/gizli/foto`));
  // astrolog sorusu
  await temizle(A);await db.doc("astro/q1").set({uid:A,metin:"Bu yıl iş değiştirsem mi?",durum:"bekl",ts:admin.firestore.Timestamp.now()});await db.doc("astroArsiv/q1").set({uid:A,metin:"x"});await fn(D,{tur:"astro",id:"q1",sebep:"reklam"});n=await bild(A);k("Astrolog sorusu kaldırılınca haber gidiyor, arşiv duruyor",!(await var_("astro/q1"))&&await var_("astroArsiv/q1")&&n.length===1&&/^Merhaba, astroloğa sorduğunuz soru kaldırıldı/.test(n[0].text),JSON.stringify(n));
  // ban eskisi gibi çalışıyor (son haber eklendi)
  await db.doc(`users/${C}/push/sahteanahtar`).set({ua:"kulis-app",ts:1});const bn=await (await fetch(`http://127.0.0.1:5001/${P}/europe-west1/banla`,{method:"POST",headers:{"Content-Type":"application/json",Authorization:"Bearer "+await token(Y)},body:JSON.stringify({data:{uid:C,reason:"Spam / reklam",aciklama:"Çok sayıda reklam mesajı attı",sure:"3g"}})})).json();
  k("Bildirim gönderilemese bile ban tamamlanıyor, telefon kaydı siliniyor",bn.result&&bn.result.ok&&await var_(`bans/${C}`)&&!(await var_(`users/${C}/push/sahteanahtar`)),JSON.stringify(bn));
  console.log(sorun.length?"SORUN: "+sorun.length+"\n - "+sorun.join("\n - "):"HEPSİ TEMİZ"); process.exit(sorun.length?1:0);
})().catch(e=>{console.error(e);process.exit(2)});
