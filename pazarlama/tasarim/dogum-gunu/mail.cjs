const M=require("module"),o=M._load;M._load=(r,...a)=>r==="nodemailer"?{}:o(r,...a);
const p=require("/home/claude/kulis/functions/posta.js"),link="https://kulistr.com/?git=dogumgunu",kapat="https://kulistr.com/?kapat=ornek";
const m={to:"a@gmail.com",tur:"dogumgunu",konu:"Doğum günün kutlu olsun",kapat,text:"x",html:p.kalip({on:"Kulis'te senin için bir mum yaktık.",
 govde:p.baslikSatir("İyi ki doğdun, geceyolcusu")+p.metinSatir("Doğum gününü unutmadık. Kulis'te senin için bir mum yaktık, üflemesi sende.\nDileğini içinden söyle, biz bile duymayalım.\nNice yaşlara. Kulis ekibi")+p.satir(p.buton(link,"Mumu üfle"),"padding-bottom:26px"),
 alt:"Bu maili bugün doğum günün olduğu için gönderdik. Yılda bir kez gider.",kapat,kapatYazi:"Doğum günü maili gönderme"})};
console.error(p.kuralKontrol(m));require("fs").writeFileSync("/tmp/w/on/mail.html",m.html);
