// Site alarmı (24 Aralık 2026): ne zaman çalar, ne zaman susar, site kapanınca ve düzelince ne olur. Emülatör gerekmez, bellekte sahte veritabanı.
// Kullanım: npm install --prefix functions ; node tests/sunucu/alarm.cjs
const path=require("path"),B=new Map(),bildirim=[],sorun=[];
const k=(ad,ok,not="")=>{console.log((ok?"✅ ":"❌ ")+ad+(not&&!ok?" — "+not:""));if(!ok)sorun.push(ad)};
const snap=v=>({exists:v!==undefined,data:()=>JSON.parse(JSON.stringify(v))}),doc=y=>({y,get:async()=>snap(B.get(y)),set:async v=>{B.set(y,v)}});
let kilit=Promise.resolve();
const db={doc,runTransaction:f=>{const p=kilit.then(()=>f({get:async r=>snap(B.get(r.y)),set:(r,v)=>B.set(r.y,v)}));kilit=p.catch(()=>{});return p}};
const A=require(path.join(__dirname,"../../functions/alarm.js"))({db,logger:{error(){},warn(){}},adminBildir:async(t,m)=>{bildirim.push([t,m]);return 1},SITE:"https://ornek.test/"});
const D=60e3,al=()=>bildirim.splice(0),h=(uid,where,msg="x")=>({uid,where,msg});
(async()=>{
  let t=1e12;
  await A.hataGeldi(h("a","itiraf"),t);await A.hataGeldi(h("a","itiraf"),t+D);k("Tek kişinin hatası alarm çalmıyor",!al().length);
  await A.hataGeldi(h("b","itiraf"),t+2*D);let b=al();k("İkinci kişi de itiraf atamayınca çalıyor",b.length===1&&b[0][0]==="alarm"&&/2 kişi itiraf gönderemedi/.test(b[0][1]),JSON.stringify(b));
  for(const u of "cdef")await A.hataGeldi(h(u,"itiraf"),t+3*D);k("Aynı sorun için üst üste çalmıyor",!al().length);
  await A.hataGeldi(h("g","itiraf"),t+130*D);await A.hataGeldi(h("h","itiraf"),t+131*D);k("Sorun 2 saat sonra sürüyorsa yeniden çalıyor",al().length===1);
  await A.hataGeldi(h("a","mesaj"),t);await A.hataGeldi(h("b","mesaj"),t+40*D);await A.hataGeldi(h("c","mesaj"),t+80*D);k("Saatlere yayılmış tek tük hatalar çalmıyor",!al().length);
  await Promise.all("abc".split("").map(u=>A.hataGeldi(h(u,"mesaj"),t+300*D)));k("Aynı anda gelen hatalar doğru sayılıyor",al().length===1);
  for(const u of "abcdefgh"){await A.hataGeldi(h(u,"js","Failed to fetch"),t);await A.hataGeldi(h(u,"promise","unavailable"),t);await A.hataGeldi(h(u,"arama","gelen arama düştü: meşgul (live)"),t);await A.hataGeldi(h(u,"baska","x"),t)}k("İnternet kopması ve meşgul arama alarm sayılmıyor",!al().length);
  for(const u of "abcdefgh")await A.hataGeldi(h(u,"js","hata "+"qwertyui"["abcdefgh".indexOf(u)]+" başka"),t);k("Herkeste farklı kod hatası varsa çalmıyor",!al().length);
  for(const u of "abcde")await A.hataGeldi(h(u,"js","x is not defined @ app.js:"+Math.random()*1e4),t);k("5 kişide aynı kod hatası çıkınca çalıyor",al().length===1);
  await A.hataGeldi({where:"itiraf",msg:"x"},t);k("Kimliği olmayan kayıt sayılmıyor",!al().length);
  const js="x".repeat(2e5),iyi=async u=>({ok:true,text:async()=>String(u).endsWith(".js")?js:'<meta name="kulis-ver" content="1"><script src="assets/app.abc.js"></script>'}),kotu=async()=>{throw new Error("ulaşılamadı")};let n=0;const teklemis=async u=>{if(!n++)throw new Error("x");return iyi(u)};
  const N=(getir,simdi)=>A.nabiz({getir,bekle:1,simdi});
  k("Site açıkken sessiz",(await N(iyi,t))==="acik"&&!al().length);k("Bir kez tekleyip açılan site alarm çalmıyor",(await N(teklemis,t))==="acik"&&!al().length);
  k("Site açılmayınca çalıyor",(await N(kotu,t))==="kapali"&&/Site açılmıyor/.test(al()[0][1]));k("Kapalı kaldıkça yarım saatte bir tekrarlamıyor",(await N(kotu,t+30*D))==="suruyor"&&!al().length);
  k("Düzelince haber veriyor",(await N(iyi,t+60*D))==="duzeldi"&&/60 dakika/.test(al()[0][1]));k("Sonra yine sessiz",(await N(iyi,t+90*D))==="acik"&&!al().length);
  k("Kod dosyası eksikse de çalıyor",(await N(async u=>String(u).endsWith(".js")?{ok:false,status:404}:iyi(u),t+99*D))==="kapali"&&al().length===1);
  console.log(sorun.length?"SORUN: "+sorun.length+"\n - "+sorun.join("\n - "):"HEPSİ TEMİZ");process.exit(sorun.length?1:0);
})().catch(e=>{console.error(e);process.exit(2)});
