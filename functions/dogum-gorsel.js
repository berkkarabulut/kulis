// ---------------- Doğum günü görselini paylaşma sayfası (31 Aralık 2026) ----------------
// Android uygulamasının içindeki tarayıcı dosya paylaşamıyor ve indiremiyor. "Paylaş"a basınca bu sayfa telefonun kendi tarayıcısında açılır,
// görseli orada çizer ve telefonun paylaşma ekranına verir. Adres kulistr.com olamaz: uygulama kendi adresini kendi içinde açıyor.
// Takma ad (üye açtıysa) adresin # kısmında gelir; tarayıcı orayı sunucuya göndermez. Sayfa veritabanına dokunmaz.
// Çizim kodu src/js/gec/dogum-gunu.js'teki ile AYNI olmalı (tests/sunucu/dogum-gunu.cjs bakar).
function ciz() {
/*GORSEL*/
async function dguGorsel(kok,ad){
  const W=1080,H=1920,cv=document.createElement("canvas");cv.width=W;cv.height=H;const x=cv.getContext("2d");
  try{await Promise.race([Promise.all(["italic 500 100px Newsreader","600 34px Figtree","800 34px Figtree"].map(f=>document.fonts.load(f,"İşğ"))),new Promise(r=>setTimeout(r,4000))])}catch(e){}
  const im=await new Promise((r,e)=>{const i=new Image();i.crossOrigin="anonymous";i.onload=()=>r(i);i.onerror=e;i.src=kok+"icons/dogumgunu/paylas.jpg"});x.drawImage(im,0,0,W,H);
  const SR="Newsreader, Georgia, serif",SN="Figtree, system-ui, sans-serif",sat=ad?["İyi ki doğdun,",ad]:["Doğum günümü","Kulis unutmadı"],alt=ad?"Doğum günümü Kulis unutmadı.":"Ama dileğimi onlar dahi bilmiyor.";
  x.textAlign="center";x.textBaseline="alphabetic";let fs=112;for(;fs>40;fs-=4){x.font=`italic 500 ${fs}px ${SR}`;if(Math.max(...sat.map(t=>x.measureText(t).width))<=W-150)break}
  const lh=fs*1.1,y0=640-lh/2+fs*.1;x.shadowColor="rgba(8,2,4,.6)";x.shadowBlur=24;
  sat.forEach((t,i)=>{const w=x.measureText(t).width,g=x.createLinearGradient(W/2-w/2,0,W/2+w/2,60);g.addColorStop(0,"#FFF1D6");g.addColorStop(.55,"#FFC59B");g.addColorStop(1,"#FF8A65");x.fillStyle=g;x.fillText(t,W/2,y0+i*lh)});
  x.fillStyle="#FBEFD9";x.font=`600 38px ${SN}`;x.fillText(alt,W/2,y0+lh+84);x.shadowBlur=0;
  x.font=`800 42px ${SN}`;const uw=x.measureText("kulistr.com").width+84,ux=W/2-uw/2,uy=y0+lh+116;x.fillStyle="#FF8A65";x.beginPath();x.moveTo(ux+40,uy);x.arcTo(ux+uw,uy,ux+uw,uy+80,40);x.arcTo(ux+uw,uy+80,ux,uy+80,40);x.arcTo(ux,uy+80,ux,uy,40);x.arcTo(ux,uy,ux+uw,uy,40);x.closePath();x.fill();
  x.fillStyle="#2A0F05";x.fillText("kulistr.com",W/2,y0+lh+170);
  return cv;
}
/*GORSEL-SON*/
}
const KOD = ciz.toString().replace(/^function ciz\(\) \{/, "").replace(/\}$/, "");
const SAYFA = `<!DOCTYPE html><html lang="tr"><head><meta charset="utf-8"><title>Doğum gününü paylaş | Kulis</title>
<meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><meta name="theme-color" content="#0B1220"><link rel="icon" href="https://kulistr.com/icons/favicon-32.png">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Newsreader:ital,wght@1,500&family=Figtree:wght@400;600;700;800&display=swap">
<style>*{box-sizing:border-box}body{margin:0;min-height:100vh;background:#0B1220;color:#EEF3FF;font:16px/1.5 Figtree,system-ui,sans-serif;display:grid;place-items:center;padding:20px}main{width:100%;max-width:400px;text-align:center}
h1{font:italic 500 28px/1.2 Newsreader,Georgia,serif;margin:0 0 14px}img{display:block;height:min(62vh,600px);aspect-ratio:9/16;margin:0 auto 16px;border-radius:16px;background:#080204}
button,a{display:flex;align-items:center;justify-content:center;width:100%;min-height:50px;border:0;border-radius:99px;font:700 16px/1 Figtree,system-ui,sans-serif;text-decoration:none;cursor:pointer;margin-top:8px;background:#FF8A65;color:#2A0F05}
a.bos{background:#26304A;color:#EEF3FF}p{margin:0;color:#B9C4DC}[hidden]{display:none!important}</style></head><body><main><h1>Doğum gününü paylaş</h1><img id="g" alt="Doğum günü görseli"><p id="d">Görsel hazırlanıyor…</p>
<button id="p" type="button" hidden>Paylaş</button><a id="i" download="kulis-dogum-gunu.jpg" hidden>Görseli indir</a></main>
<script>${KOD.replace(/<\/script/gi, "<\\/script")}
(async()=>{const $=i=>document.getElementById(i);let ad="";try{ad=decodeURIComponent(location.hash.slice(1)).replace(/\\s+/g," ").trim().slice(0,20)}catch(e){}
try{const cv=await dguGorsel("https://kulistr.com/",ad),bl=await new Promise(r=>cv.toBlob(r,"image/jpeg",.92)),f=new File([bl],"kulis-dogum-gunu.jpg",{type:"image/jpeg"}),u=URL.createObjectURL(bl);
$("g").src=u;$("i").href=u;$("i").hidden=false;$("d").hidden=true;let v=false;try{v=!!(navigator.canShare&&navigator.canShare({files:[f]}))}catch(e){}
if(v){$("p").hidden=false;$("i").className="bos";$("p").onclick=()=>navigator.share({files:[f],text:"Doğum günümü Kulis unutmadı: https://kulistr.com"}).catch(()=>{})}
}catch(e){$("d").textContent="Görsel hazırlanamadı. Sayfayı yenileyip tekrar dene."}})()</script></body></html>`;
module.exports = { SAYFA, KOD };
