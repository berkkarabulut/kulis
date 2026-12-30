const M=require("module"),o=M._load;M._load=(r,...a)=>r==="nodemailer"?{}:o(r,...a);
const p=require("/home/claude/kulis/functions/posta.js"),link="https://kulistr.com/?git=dogumgunu",kapat="https://kulistr.com/?kapat=ornek";
const m={to:"a@gmail.com",tur:"dogumgunu",konu:"Doğum günün kutlu olsun",kapat,text:"x",html:p.kalip({on:"Kulis'te perde bugün senin için açılıyor.",
 govde:p.baslikSatir("İyi ki doğdun, geceyolcusu")+p.metinSatir("Kulis'te perde bugün senin için açılıyor. Pastan sahnede hazır, mumu sen üfleyeceksin.\nDileğini içinden tut. Burada her şeyi itiraf edebilirsin, o hariç.\nNice yaşlara. Kulis ekibi")+p.satir(p.buton(link,"Mumu üfle"),"padding-bottom:26px"),
 alt:"Bu maili bugün doğum günün olduğu için gönderdik. Yılda bir kez gider.",kapat,kapatYazi:"Doğum günü maili gönderme"})};
console.error(p.kuralKontrol(m));require("fs").writeFileSync("/tmp/w/on/mail.html",m.html);
