// Ekran görüntüsünden kişi bulma (29 Aralık 2026): functions/anlat-kisi.js. Görüntü uydurma bir konuşmadır, üye verisi yok. Emülatör istemez.
const fs=require("fs"),path=require("path"),{oku,gorPuan,kesinMi,adiGecen}=require("../../functions/anlat-kisi.js"),sorun=[],J=JSON.stringify;
const k=(ad,ok,not="")=>{console.log((ok?"✅ ":"❌ ")+ad+(ok?"":" — "+not));if(!ok)sorun.push(ad)};
(async()=>{
  const [t]=await oku([fs.readFileSync(path.join(__dirname,"gor/sohbet.jpg"))]);k("Görüntüdeki yazı okunuyor",/bahaneyi/.test(t)&&/neredeydin/.test(t),t);
  const asil={u:"a",n:"Deneme42",m:["Dün akşam neredeydin sen","Annemle dışarıdaydım, yorgunum bugün","Hep aynı bahaneyi söylüyorsun bana","Fotoğrafını atsana bir kere görelim","İstemiyorum, lütfen ısrar etme"]},
    benzer={u:"b",n:"denemeci",m:["Bir daha yazma","Dün akşam çok güzeldi","nasılsın bugün","Annemle konuştum şimdi"]},baska={u:"c",n:"yengeç",m:["Kahve içelim mi hafta sonu","İyi geceler tatlı rüyalar"]};
  let p=gorPuan(t,[benzer,baska,asil]);k("Doğru kişi bulunuyor",p[0].u==="a"&&p[0].say>=4&&kesinMi(p),J(p));
  p=gorPuan(t,[benzer,baska]);k("Asıl kişi listede yoksa kimse seçilmiyor",!kesinMi(p),J(p));
  p=gorPuan(t,[asil,{...asil,u:"d",n:"baska"}]);k("İki kişi birbirine yakınsa kimse seçilmiyor",!kesinMi(p),J(p));
  k("Boş görüntüde kimse seçilmiyor",!kesinMi(gorPuan("",[asil]))&&!kesinMi([]));
  k("Ad kelime olarak aranıyor, içinde geçen sayılmıyor",J(adiGecen("ısrarla yazıyor, Deneme42'nin mesajları",[asil,{u:"x",n:"srar"},{u:"y",n:"yazı"}]).map(x=>x.u))===J(["a"]));
  if(sorun.length){console.log("\nSORUN: "+sorun.join(", "));process.exit(1)}console.log("\nHepsi tamam");process.exit(0);
})();
