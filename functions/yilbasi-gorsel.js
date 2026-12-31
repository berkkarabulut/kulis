// ---------------- Yılbaşı görselini paylaşma sayfası (31 Aralık 2026) ----------------
// Android uygulamasının içindeki tarayıcı dosya paylaşamıyor ve indiremiyor. Perdede "Paylaş"a basınca bu sayfa telefonun kendi tarayıcısında açılır.
// Adres kulistr.com olamaz: uygulama kendi adresini kendi içinde açıyor. Görsel herkese aynı, sayfaya üye bilgisi gelmez, veritabanına dokunmaz.
// Ocak ortasında silinebilir. Test: tests/site/yeni-yil.mjs
const SAYFA = `<!DOCTYPE html><html lang="tr"><head><meta charset="utf-8"><title>Yeni yılı paylaş | Kulis</title>
<meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><meta name="theme-color" content="#160508"><link rel="icon" href="https://kulistr.com/icons/favicon-32.png">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Newsreader:ital,wght@1,500&family=Figtree:wght@400;700&display=swap">
<style>*{box-sizing:border-box}body{margin:0;min-height:100vh;background:#160508;color:#FBEFD9;font:16px/1.5 Figtree,system-ui,sans-serif;display:grid;place-items:center;padding:20px}main{width:100%;max-width:400px;text-align:center}
h1{font:italic 500 28px/1.2 Newsreader,Georgia,serif;margin:0 0 14px}img{display:block;height:min(60vh,600px);aspect-ratio:9/16;margin:0 auto 16px;border-radius:16px;background:#080204}
button,a{display:flex;align-items:center;justify-content:center;width:100%;min-height:50px;border:0;border-radius:99px;font:700 16px/1 Figtree,system-ui,sans-serif;text-decoration:none;cursor:pointer;margin-top:8px;background:#FF8A65;color:#2A0F05}
a.bos{background:#3A2024;color:#FBEFD9}p{margin:0;color:#E6CFC0}[hidden]{display:none!important}</style></head><body><main><h1>Hikâyende paylaş</h1><img id="g" alt="2027, Mutlu yıllar" src="https://kulistr.com/icons/yeniyil/paylas.jpg"><p id="d">Görsel hazırlanıyor…</p>
<button id="p" type="button" hidden>Paylaş</button><a id="i" download="kulis-2027.jpg" hidden>Görseli indir</a></main>
<script>(async()=>{const $=i=>document.getElementById(i);
try{const r=await fetch("https://kulistr.com/icons/yeniyil/paylas.jpg");if(!r.ok)throw 0;const bl=await r.blob(),f=new File([bl],"kulis-2027.jpg",{type:"image/jpeg"});
$("i").href=URL.createObjectURL(bl);$("i").hidden=false;$("d").hidden=true;let v=false;try{v=!!(navigator.canShare&&navigator.canShare({files:[f]}))}catch(e){}
if(v){$("p").hidden=false;$("i").className="bos";$("p").onclick=()=>navigator.share({files:[f],text:"Mutlu yıllar! https://kulistr.com"}).catch(()=>{})}
}catch(e){$("d").textContent="Görsel hazırlanamadı. Sayfayı yenileyip tekrar dene."}})()</script></body></html>`;
module.exports = { SAYFA };
