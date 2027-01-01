// Şikâyet, Bize anlat ve canlı destek kararları (27 Aralık 2026, emülatörde): functions/karar.js, icerikKaldir'in şikâyete bağlı yolu, sikayetSonucu, "Desteğe yaz".
// Kullanım (CI): firebase emulators:exec --only auth,firestore,functions --project kulis-1647d "node tests/sunucu/karar.cjs"
process.env.FIRESTORE_EMULATOR_HOST="127.0.0.1:8080"; process.env.FIREBASE_AUTH_EMULATOR_HOST="127.0.0.1:9099";
const path=require("path"), kok=path.join(__dirname,"../.."), admin=require(path.join(kok,"functions/node_modules/firebase-admin"));
admin.initializeApp({projectId:"kulis-1647d"}); const db=admin.firestore(), P="kulis-1647d", sorun=[], J=JSON.stringify;
const k=(ad,ok,not="")=>{console.log((ok?"✅ ":"❌ ")+ad+(not&&!ok?" — "+String(not).slice(0,500):""));if(!ok)sorun.push(ad)};
const bek=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
  const S="sahipUid000000000000000000s",Y="yoneticiUid0000000000000000y",D="moderatorUid000000000000000d",A="aylaUid0000000000000000000a",B="mertUid0000000000000000000b",C="canUid00000000000000000000c",E="esraUid0000000000000000000e",X="banliModUid0000000000000000x",IM="\n\nKulis Destek Ekibi";
  for(const [u,g] of [[S,"Erkek"],[Y,"Erkek"],[D,"Kadın"],[A,"Kadın"],[B,"Erkek"],[C,"Erkek"],[E,"Kadın"],[X,"Erkek"]]){await admin.auth().createUser({uid:u,email:u.slice(0,8).toLowerCase()+"@ornek.com",emailVerified:true}).catch(()=>{});await db.doc(`users/${u}`).set({n:u.replace(/Uid.*/,""),g})}
  await db.doc("config/admins").set({uids:[S]});await db.doc("config/mods").set({uids:[Y]});await db.doc("config/moderators").set({uids:[D,X]});await db.doc(`bans/${X}`).set({reason:"x"});
  const tok={},token=async uid=>tok[uid]||(tok[uid]=(await (await fetch(`http://127.0.0.1:9099/identitytoolkit.googleapis.com/v1/accounts:signInWithCustomToken?key=x`,{method:"POST",headers:{"Content-Type":"application/json"},body:J({token:await admin.auth().createCustomToken(uid),returnSecureToken:true})})).json()).idToken);
  const fn=async(ad,uid,data)=>(await fetch(`http://127.0.0.1:5001/${P}/europe-west1/${ad}`,{method:"POST",headers:{"Content-Type":"application/json",...(uid?{Authorization:"Bearer "+await token(uid)}:{})},body:J({data})})).json();
  const is=(u,i,o)=>fn("sikayetIslem",u,{is:i,...o}), oku=async p=>{const d=await db.doc(p).get();return d.exists?d.data():null}, bild=async(u,t)=>(await db.collection(`users/${u}/notifs`).get()).docs.map(d=>({id:d.id,...d.data()})).filter(x=>!t||x.type===t);
  const temizle=async()=>{for(const u of [A,B,C,D,E,Y])for(const d of (await db.collection(`users/${u}/notifs`).get()).docs)await d.ref.delete()};
  const bekle=async(f,ms=45000)=>{const t=Date.now();let v;while(Date.now()-t<ms){v=await f();if(v)return v;await bek(300)}return f()};
  let no=0;const sik=async(o={})=>{const id="r"+(++no);await db.doc(`reports/${id}`).set({by:A,key:"u:"+B,target:B,reason:"Taciz veya rahatsız etme",status:"bekliyor",ts:admin.firestore.Timestamp.now(),...o});return id};
  const M="Merhaba, yazdıklarınız bir üyemizi rahatsız ettiği için uyarı aldınız.",ED="Merhaba, şikâyetinizi inceledik ve gerekeni yaptık.";
  let r,n,id=await sik();
  // yetki
  for(const [ad,u] of [["giriş yapmamış",null],["sıradan üye",A],["şikâyet edilen",B],["banlı moderatör",X]]){for(const i of ["uyar","kapat","aktar","yaz","ac","ekip","uye","cevir","dmkapat","hedef"]){r=await is(u,i,{rid:id,uid:B,metin:M,eden:ED,sonuc:"yoksayildi",kime:D,kimi:C,sebep:"Taciz"});if(!r.error)k(`Yetkisiz yapamıyor: ${ad}, ${i}`,false,J(r))}}
  k("Yetkisiz kimse hiçbir işlemi yapamadı",(await oku("reports/"+id)).status==="bekliyor"&&!(await bild(B)).length);
  for(const [ad,o] of [["yol içeren kimlik",{rid:"r1/x"}],["olmayan şikâyet",{rid:"yok"}]]){r=await is(D,"kapat",{sonuc:"yoksayildi",metin:ED,...o});k("Reddediliyor: "+ad,!!r.error)}
  r=await is(D,"bilinmeyen",{rid:id});k("Bilinmeyen işlem reddediliyor",!!r.error);
  // uyar
  r=await is(D,"uyar",{rid:id,sebep:"Taciz",metin:"kısa",eden:ED});k("Kısa metinle uyarı gitmiyor",!!r.error&&!(await bild(B)).length);
  r=await is(D,"uyar",{rid:id,sebep:"Taciz ya da rahatsız etme",metin:M,eden:ED+IM});n=await bild(B);let v=await oku("reports/"+id);
  k("Uyarı üyeye gitti, sonunda imza var",r.result&&r.result.ok&&n.length===1&&n[0].type==="uyari"&&n[0].text===M+IM,J([r,n]));
  k("Kilit ekranında sebep yazmıyor",n[0]&&!/rahatsız/.test(n[0].tel)&&n[0].bas==="Uyarı aldınız",J(n));
  k("Uyarıda şikâyet eden ve uyaran yazmıyor",!J(n).includes(A)&&!J(n).includes(D),J(n));
  k("Uyarı şikâyeti kendiliğinden kapattı",v.status==="uyarildi"&&v.doneBy===D&&v.hedefMetin===M+IM,J(v));
  let h=await bekle(async()=>{const l=await bild(A,"rapor");return l.length?l:null});k("Şikâyet edene tek haber gitti, ceza yazmıyor",h&&h.length===1&&h[0].text===ED+IM&&!/uyar/i.test(h[0].text+h[0].tel),J(h));
  r=await is(D,"uyar",{rid:id,sebep:"x",metin:M,eden:ED});k("Kapanan şikâyetten ikinci uyarı gitmiyor",!!r.error&&(await bild(B)).length===1,J(r));
  r=await is(D,"uye",{uid:B});k("Uyarı sayısı tutuluyor",r.result&&r.result.uyari===1,J(r));
  r=await is(Y,"uyar",{uid:D,sebep:"x",metin:M});k("Ekip üyesi uyarılamıyor",!!r.error);
  r=await is(Y,"uyar",{uid:C,sebep:"x",metin:M});k("Şikâyet olmadan da uyarılıyor",r.result&&(await bild(C,"uyari")).length===1,J(r));
  // desteğe yaz: asistana takılmadan ekibe
  const un=(await bild(B,"uyari"))[0].id;
  r=await fn("destekAktar",B,{t:"Bu uyarı neden geldi?",g:[]});k("İtirazsız istek eski kurala takılıyor",!!r.error&&/erken/.test(J(r)),J(r));
  r=await fn("destekAktar",C,{t:"Başkasının bildirimi",g:[],itiraz:un});k("Başkasının bildirimiyle geçilemiyor",!!r.error&&/erken/.test(J(r)),J(r));
  r=await fn("destekAktar",B,{t:"Bu uyarı neden geldi?",g:[],itiraz:un});let e=await oku("ekip/"+B),de=await oku("destekEkip/"+B);
  k("Uyarı alan üyenin yazısı doğrudan ekibe düştü",r.result&&r.result.ok&&e&&e.durum==="bekl"&&/Bu uyarı neden/.test(e.last)&&/itiraz/.test(e.neden),J([r,e]));
  k("Bağlı şikâyet sadece ekibin belgesinde",de&&de.bag===id&&de.itiraz===true&&!J(e).includes(id),J([e,de]));
  // aktar (canlı destek + şikâyet)
  r=await is(D,"aktar",{dm:B,kime:Y,not:"Sen bakar mısın?"});de=await oku("destekEkip/"+B);k("Canlı destek aktarıldı, not sadece ekipte",r.result&&de.kimde===Y&&de.aktarNot==="Sen bakar mısın?"&&!J(await oku("ekip/"+B)).includes("bakar mısın"),J([r,de]));
  r=await is(D,"aktar",{dm:B,kime:A});k("Ekip dışına aktarılamıyor",!!r.error);r=await is(D,"aktar",{dm:B,kime:D});k("Kendine aktarılamıyor",!!r.error);
  r=await is(D,"ekip",{});k("Ekip listesi: kendisi yok, üyeler yok",r.result&&r.result.l.some(x=>x.uid===Y)&&!r.result.l.some(x=>[D,A,B].includes(x.uid)),J(r));
  // canlı destek kapat
  await db.doc("destekAd/"+Y).set({i:"Deneme",by:Y});
  r=await is(Y,"dmkapat",{uid:B,haber:true,metin:"Merhaba, talebinizi çözüldü olarak kapattık.",nas:"Sorun çözüldü",not:"Üyenin sorunu çözüldü."});await bek(2500);e=await oku("ekip/"+B);de=await oku("destekEkip/"+B);const ml=(await db.collection(`ekip/${B}/m`).orderBy("ts").get()).docs.map(d=>d.data());
  k("Yazışma kapandı ve kapalı kaldı",r.result&&e.durum==="kapali"&&ml.some(m=>m.kapat&&/kapattık/.test(m.t)&&m.ad==="Deneme"),J([r,e,ml]));k("Ekip notu üyenin okuduğu belgelerde yok",de.kapNot==="Üyenin sorunu çözüldü."&&!J([e,ml]).includes("Üyenin sorunu"),J([e,de]));
  // manuel kapat + yeniden aç
  await temizle();id=await sik();r=await is(D,"kapat",{rid:id,sonuc:"kapandi",metin:ED,nas:"Üyelerle konuştum"});k("Notsuz manuel kapatılamıyor",!!r.error);
  r=await is(D,"kapat",{rid:id,sonuc:"kapandi",haber:false,nas:"Üyelerle konuştum",not:"İki tarafla da konuşuldu."});await bek(2500);v=await oku("reports/"+id);k("Haber vermeden kapandı, bildirim gitmedi",v.status==="kapandi"&&v.kapNot==="İki tarafla da konuşuldu."&&!(await bild(A)).length,J(v));
  r=await is(D,"kapat",{rid:id,sonuc:"yoksayildi",metin:ED});k("Kapalı şikâyet ikinci kez kapatılamıyor",!!r.error);
  r=await is(D,"ac",{rid:id});v=await oku("reports/"+id);k("Yeniden açıldı, eski sonuç temizlendi",v.status==="inceleniyor"&&!v.kapNot&&!v.haberYok,J(v));
  r=await is(D,"kapat",{rid:id,sonuc:"banlandi",metin:ED});k("Ban yokken 'banlandı' diye kapatılamıyor",!!r.error);
  // ban + diğer şikâyetler
  const id2=await sik({by:E}),id3=await sik({by:E,konu:"Bize anlat"});await fn("banla",D,{uid:B,reason:"Taciz ya da rahatsız etme",aciklama:"Merhaba, hesabınız kapatıldı.\n\nKulis Destek Ekibi",sure:"1g"});const bn=await oku("bans/"+B);k("Ban metninin satırları korunuyor",/\n\nKulis Destek Ekibi$/.test((bn||{}).aciklama),J(bn));
  r=await is(D,"kapat",{rid:id,sonuc:"banlandi",metin:ED,hepsi:true});v=await oku("reports/"+id2);k("Hakkındaki diğer şikâyet de kapandı, Bize anlat açık kaldı",r.result&&r.result.diger===1&&v.status==="banlandi"&&(await oku("reports/"+id3)).status==="bekliyor",J([r,v]));
  h=await bekle(async()=>{const l=await bild(E,"rapor");return l.length?l:null});k("Diğer şikâyet edene de haber gitti",h&&h.length===1&&/gerekeni yaptık/.test(h[0].text),J(h));await db.doc("bans/"+B).delete();
  // silme: şikâyet açık kalır, sonra karar
  await temizle();const cid=[A,B].sort().join("_");await db.doc("chats/"+cid).set({members:[A,B].sort(),status:"open"});for(const m of ["m1","m2"])await db.doc(`chats/${cid}/messages/${m}`).set({uid:B,t:"kaba "+m,ts:admin.firestore.Timestamp.now()});
  id=await sik({key:"k:"+B,cid,msgs:[{id:"m1",w:"o",t:"kaba"}]});r=await fn("icerikKaldir",D,{tur:"mesaj",cid,mids:["m1","m2"],sebep:"taciz",rid:id,engelle:true,metin:"Merhaba, 2 mesajınızı kaldırdık, rahatsız edici ifadeler vardı."});v=await oku("reports/"+id);n=await bild(B,"kaldirildi");
  k("Silince şikâyet açık kaldı, 'silindi' yazıldı",r.result&&v.status==="inceleniyor"&&v.silindi==="2 mesaj silindi"&&v.silMids.length===2,J([r,v]));k("Silinen mesajın sahibine panelin metni gitti",n.length===1&&/rahatsız edici ifadeler vardı\.\n\nKulis Destek Ekibi$/.test(n[0].text),J(n));
  await bek(2500);k("Şikâyet edene henüz haber gitmedi",!(await bild(A,"rapor")).length);k("İkisinin konuşması kapandı",!!(await oku(`users/${A}/blocks/${B}`))&&!!(await bekle(async()=>(await oku(`users/${B}/engelleyen/${A}`)||{}).ekip===true)));
  r=await is(D,"kapat",{rid:id,sonuc:"kaldirildi",metin:ED});h=await bekle(async()=>{const l=await bild(A,"rapor");return l.length?l:null});k("Kapanınca tek haber gitti",h&&h.length===1,J(h));
  id=await sik({key:"k:"+B,cid});await db.doc(`users/${A}/blocks/${B}`).delete();await db.doc(`chats/${cid}/messages/m3`).set({uid:B,t:"x"});await fn("icerikKaldir",D,{tur:"mesaj",cid,mids:["m3"],sebep:"taciz",rid:id});k("Seçilmezse konuşma kapanmıyor",!(await oku(`users/${A}/blocks/${B}`)));
  // profil yazısı
  await db.doc("users/"+C).update({bio:"kötü yazı"});id=await sik({key:"u:"+C,target:C});r=await fn("icerikKaldir",D,{tur:"profil",uid:C,sebep:"hakaret",rid:id});k("Hakkında yazısı silindi, hesap duruyor",r.result&&(await oku("users/"+C)).bio===""&&(await oku("users/"+C)).n==="can",J(r));
  // anonim: sahibi ekibe sızmıyor
  await temizle();await db.doc("posts/an1").set({uid:"anon",anon:true,t:"Zor bir gece geçiriyorum",cat:"ask",r:{},cm:0,ts:admin.firestore.Timestamp.now()});await db.doc("anonOwners/an1").set({uid:E});id=await sik({key:"p:an1",target:null,reason:"Kendine zarar verme"});
  r=await is(D,"yaz",{rid:id,kime:"hedef",metin:"Merhaba, şu an güvende misiniz? Buradayız."});n=await bild(E,"ekipsoru");k("Anonim yazana destek mesajı gitti",r.result&&n.length===1&&!J(r).includes(E),J([r,n]));v=await oku("reports/"+id);k("Yazışma şikâyette, sahibi yazmıyor",v.yaz.length===1&&v.bekCevap===true&&!J(v).includes(E),J(v));
  r=await fn("sikayetCevap",A,{nid:n[0].id,t:"Ben cevaplıyorum"});k("Başkasının sorusuna cevap verilemiyor",!!r.error);r=await fn("sikayetCevap",E,{nid:n[0].id,t:"İyiyim, teşekkür ederim"});v=await oku("reports/"+id);k("Cevap şikâyete düştü, kimlik sızmıyor",r.result&&v.yaz.length===2&&v.yaz[1].k==="hedef"&&v.yeniCevap===true&&!J(v).includes(E)&&!(await oku("ekip/"+E)),J([r,v]));
  await fn("icerikKaldir",D,{tur:"itiraf",pid:"an1",sebep:"uyus",rid:id});const kn=(await bild(E,"kaldirildi"))[0];r=await fn("destekAktar",E,{t:"Neden silindi?",g:[],itiraz:kn&&kn.id});k("Anonim yazan desteğe yazınca şikâyete bağlanmıyor",r.result&&(await oku("destekEkip/"+E)).itiraz===true&&!(await oku("destekEkip/"+E)).bag,J([r,await oku("destekEkip/"+E)]));
  // itiraz ettiği yazı (1 Ocak 2027)
  r=await is(Y,"kalan",{uid:E});k("İtiraz: yönetici anonim yazıyı ve sebebini okuyor",r.result&&r.result.metin==="Zor bir gece geçiriyorum"&&r.result.anon===true&&/Uyuşturucu/.test(r.result.sebep)&&r.result.ts>0,J(r));
  r=await is(D,"kalan",{uid:E});k("İtiraz: moderatöre anonim yazı da anonim olduğu da söylenmiyor",J(r.result)===J({yok:true}),J(r));
  {const uz=("Uzun bir itiraf, kelime kelime sürüyor. ").repeat(12).trim();for(const [p,t] of [["ka1",uz],["ka2","Sonradan kaldırılan başka yazı"]]){await db.doc("posts/"+p).set({uid:A,t,cat:"ask",r:{},cm:0,ts:admin.firestore.Timestamp.now()});await fn("icerikKaldir",D,{tur:"itiraf",pid:p,sebep:"hakaret"})}
    const kl=await bild(A,"kaldirildi"),ilk=kl.find(x=>/^Uzun/.test(x.kal.metin));r=await fn("destekAktar",A,{t:"Argo yok ki geri gelsin",g:[],itiraz:ilk.id});
    r=await is(D,"kalan",{uid:A});k("İtiraz: moderatör adıyla yazılanı okuyor, doğru yazı ve tamamı geliyor",r.result&&r.result.metin===uz&&r.result.anon===false&&r.result.tur==="itiraf",J(r));
    await db.doc("destekEkip/"+A).update({itirazN:admin.firestore.FieldValue.delete()});r=await is(D,"kalan",{uid:A});k("İtiraz: bildirimi kayıtlı olmayan eski talepte son kaldırılan geliyor",r.result&&/^Sonradan/.test(r.result.metin),J(r));
    await db.doc("destekEkip/"+A).update({itiraz:false});await db.doc("ekip/"+A).update({neden:"Asistan çözemedi"});r=await is(D,"kalan",{uid:A});k("Destek balonundan yazanda da son kaldırılan yazısı geliyor",r.result&&/^Sonradan/.test(r.result.metin),J(r));
    const LA=(await oku("ekip/"+A)).lastAt;await db.doc("ekip/"+A).update({lastAt:admin.firestore.Timestamp.fromMillis(Date.now()+9*864e5)});r=await is(D,"kalan",{uid:A});k("7 günden eski kaldırma balondan yazanda çıkmıyor",J(r.result)===J({yok:true}),J(r));await db.doc("ekip/"+A).update({lastAt:LA});
    for(const [ad,u] of [["üye",A],["girişsiz",null],["banlı moderatör",X]]){r=await is(u,"kalan",{uid:A});k("İtiraz: okuyamıyor: "+ad,!!r.error,J(r))}
    r=await is(Y,"kalan",{uid:B});k("İtiraz: uyarıya itirazda yazı dönmüyor",J(r.result)===J({yok:true}),J(r));k("İtiraz bilgisi üyenin okuduğu belgede yok",!/itirazN|Uzun bir itiraf/.test(J(await oku("ekip/"+A))));}
  await is(D,"kapat",{rid:id,sonuc:"kaldirildi",metin:ED});r=await fn("sikayetCevap",E,{nid:n[0].id,t:"geç kaldım"});k("Kapanan konuya cevap yazılamıyor",!!r.error&&/kapali/.test(J(r)));
  // canlı destekten şikâyete
  r=await is(D,"cevir",{uid:E,kimi:C,sebep:"Taciz",detay:"Rahatsız ediyor"});v=r.result&&await oku("reports/"+r.result.rid);k("Şikâyete çevrildi, üye adına açıldı",v&&v.by===E&&v.target===C&&v.status==="bekliyor"&&(await oku("destekEkip/"+E)).bag===r.result.rid,J([r,v]));
  // Bize anlat: konu kilit ekranında anlaşılmıyor
  await temizle();id=await sik({by:E,key:"b:"+E,target:null,konu:"Bize anlat",reason:"Taciz"});r=await is(D,"hedef",{rid:id,uid:C});k("Bize anlat: kişi sonradan seçiliyor",r.result&&(await oku("reports/"+id)).target===C,J(r));
  // yanlış seçilen kişi düzeltilir (29 Aralık 2026)
  r=await is(D,"hedef",{rid:id,uid:C});k("Aynı kişi yeniden seçilemiyor",!!r.error);r=await is(Y,"hedef",{rid:id,uid:B});v=await oku("reports/"+id);
  k("Yanlış seçilen kişi değiştiriliyor, kimin değiştirdiği yazıyor",r.result&&v.target===B&&v.hedefBy===Y&&v.hedefler.length===2&&v.hedefler[1].eski===C,J([r,v]));
  r=await is(D,"hedef",{rid:id,uid:E});k("Yazanın kendisi seçilemiyor",!!r.error);
  {const a=await sik(),b2=await sik({konu:"Bize anlat",key:"k:"+B,msgs:[{w:"k",t:"selam"}]}),c=await sik({by:C,key:"u:"+B,destek:true}),d2=await sik({konu:"Bize anlat"});
    k("Sıradan şikâyette kişi değişmiyor",!!(await is(D,"hedef",{rid:a,uid:C})).error);k("Yazışması ekli kayıtta kişi değişmiyor",/kanit/.test(J(await is(D,"hedef",{rid:b2,uid:C}))));
    k("Canlı destekten çevrilen şikâyette kişi değişiyor",!!(await is(D,"hedef",{rid:c,uid:E})).result);k("Üyenin seçtiği kişi, yazışma ekli değilse değişiyor",!!(await is(D,"hedef",{rid:d2,uid:C})).result);
    for(const x of [a,b2,c,d2])await db.doc("reports/"+x).delete()}
  // kişi kendiliğinden bulunuyor (functions/anlat-kisi.js). Emülatörde görüntünün yazısı _testGor/sonuc'tan gelir
  {const T=admin.firestore.Timestamp,GU=`https://firebasestorage.googleapis.com/v0/b/x/o/d%2F${E}%2F1.jpg?alt=media`,mesaj=["Akşam yemekte ne yaptın bakalım","Bana numaranı atsana artık","Neden cevap yazmıyorsun söyle"];
    const soh=async(u,l,t)=>{const c=db.doc("chats/tst_"+u.slice(0,6));await c.set({members:[E,u].sort(),status:"open",lastAt:T.fromMillis(t)});for(const [i,m] of l.entries())await c.collection("messages").doc("m"+i).set({t:m,ts:T.fromMillis(t-i*1000)})/* uid yok: mesaj bildirimi ve seri işleri emülatörde takılıp sırayı tutmasın */};
    await soh(B,mesaj,Date.now()-9e6);await soh(C,["Günaydın nasılsın bugün","Kahve içmeye gidelim mi"],Date.now()-1e6);
    const an=o=>sik({by:E,key:"b:anlat",target:null,konu:"Bize anlat",reason:"Bize anlattı",detay:"Israrla yazıyor.",...o}),son=i=>bekle(async()=>{const x=await oku("reports/"+i);return x&&x.otoAt?x:null},150000);
    await db.doc("_testGor/sonuc").set({t:"mert\n"+mesaj.join("\n21:42\n")});let i1=await an({gor:[GU]});v=await son(i1);k("Görüntüdeki yazışmadan kişi kendiliğinden bulundu",v&&v.target===B&&v.oto.y==="gor"&&v.oto.n===3&&J(v.aday)===J([C]),J(v));k("Sohbetin mesajları kayda yazılmıyor",v&&!/numaran/.test(J(v)),J(v));
    await is(D,"hedef",{rid:i1,uid:C});v=await oku("reports/"+i1);k("Kendiliğinden seçilen de değiştiriliyor",v.target===C&&!v.oto,J(v));r=await fn("anlatKisiBul",D,{rid:i1});k("Ekibin seçtiğinin üstüne yazılmıyor",(await oku("reports/"+i1)).target===C,J(r));
    const i2=await an({gor:[GU.replace(E,A)]});v=await son(i2);k("Başkasının klasöründeki görüntü okunmuyor, kişi seçilmiyor, son yazıştıkları öneriliyor",v&&!v.target&&J(v.aday)===J([C,B]),J(v));
    // sohbeti silmiş olsa da bulunur (29 Aralık 2026, ilk gün canlıda bu yüzden bulamadı)
    {const c=db.doc("chats/tst_"+B.slice(0,6));for(const m of (await c.collection("messages").get()).docs)await m.ref.delete();await db.doc("sohbetArsiv/tst_1").set({members:[E,B].sort(),cid:c.id,silindi:T.now(),sonMesaj:T.fromMillis(Date.now()-9e6)});for(const [i,m] of mesaj.entries())await db.doc("sohbetArsiv/tst_1/m/m"+i).set({t:m,ts:T.now()});
      const i5=await an({gor:[GU]});v=await son(i5);k("Silinmiş sohbetten de kişi bulundu",v&&v.target===B&&v.oto.y==="gor",J(v));await db.doc("reports/"+i5).delete()}
    r=await fn("anlatKisiler",E,{});k("Formdaki liste: sildiği sohbetteki kişi de var, sadece kimlik",r.result&&J([...r.result.l].sort())===J([B,C].sort()),J(r));r=await fn("anlatKisiler",A,{});k("Başkasının sohbetleri listede çıkmıyor",r.result&&!r.result.l.includes(C),J(r));k("Giriş yapmadan liste alınmıyor",!!(await fn("anlatKisiler",null,{})).error);
    const i3=await an({detay:"mert'in yazdıklarından rahatsız oldum"});v=await son(i3);k("Yazısında adı geçen kişi bulundu",v&&v.target===B&&v.oto.y==="yazi",J(v));
    await temizle();await is(D,"yaz",{rid:i2,kime:"eden",metin:"Merhaba, o kişinin takma adını yazar mısınız?"});n=await bild(E,"ekipsoru");r=await fn("sikayetCevap",E,{nid:n[0].id,t:"adı mert"});v=await oku("reports/"+i2);k("Ekibin sorusuna adla cevap verince kişi seçiliyor",v.target===B&&v.oto.y==="yazi",J([r,v]));
    r=await fn("anlatKisiBul",A,{rid:i3});k("Sıradan üye aratamıyor",!!r.error);const i4=await sik();await bek(1500);k("Sıradan şikâyete dokunmuyor",!(await oku("reports/"+i4)).otoAt);
    for(const x of [i1,i2,i3,i4])await db.doc("reports/"+x).delete();await temizle()}
  await is(D,"kapat",{rid:id,sonuc:"yoksayildi",metin:"Merhaba, bize yazdığınız konuyu inceledik."});h=await bekle(async()=>{const l=await bild(E,"rapor");return l.length?l:null});k("Bize anlat sonucu: kilit ekranında konu yok",h&&h[0].bas==="Kulis Destek Ekibi"&&!/şikâyet|anlat/i.test(h[0].tel),J(h));
  // eski sürümdeki panel
  await temizle();id=await sik();await db.doc("reports/"+id).update({status:"kapandi",doneBy:D});h=await bekle(async()=>{const l=await bild(A,"rapor");return l.length?l:null});k("Eski panelden kapatılınca da yeni metin gidiyor",h&&h.length===1&&/^Merhaba, şikâyetinizi inceledik ve gerekeni yaptık/.test(h[0].text)&&/Kulis Destek Ekibi$/.test(h[0].text),J(h));
  console.log(sorun.length?"SORUN: "+sorun.length+"\n - "+sorun.join("\n - "):"HEPSİ TEMİZ"); process.exit(sorun.length?1:0);
})().catch(e=>{console.error(e);process.exit(2)});
