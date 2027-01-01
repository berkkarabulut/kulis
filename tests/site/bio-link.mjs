// Instagram profilindeki linkten gelen "ig" sayılır (1 Ocak 2027): Instagram linke utm_content=link_in_bio ekler. Reklam kodu varsa o geçerlidir.
// Kullanım: derlenmiş site 8765'te açıkken  node tests/site/bio-link.mjs   (CHROME=/usr/bin/google-chrome)
import pw from "playwright";
const U=process.env.HEDEF_URL||"http://127.0.0.1:8765/";
const b=await pw.chromium.launch(process.env.CHROME?{executablePath:process.env.CHROME}:{});
const UA="Mozilla/5.0 (Linux; Android 14; Pixel 7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36";
const T=[["bio","?utm_source=ig&utm_medium=social&utm_content=link_in_bio&fbclid=abc","ig"],["bio+reklam kodu","?k=b3&utm_source=ig&utm_content=link_in_bio","b3"],["kodsuz","",null],["hikaye utm","?utm_source=ig&utm_medium=social&utm_content=link_in_story",null],["baska site bio","?utm_source=tt&utm_content=link_in_bio",null],["bozuk kod","?k=zzz",null],["kt","?kt=r5","r5"]];
let h=0;for(const ua of [UA,UA+" Instagram 350.0"])for(const [ad,q,bek] of T){const c=await b.newContext({userAgent:ua,isMobile:true,viewport:{width:390,height:797},serviceWorkers:"block"});const hata=[];
 await c.route(u=>u.hostname!==new URL(U).hostname,r=>{return r.abort()});
 const p=await c.newPage();p.on("pageerror",e=>hata.push(e.message));await p.goto(U+q);await p.waitForFunction(()=>typeof kaynakAl==="function"&&typeof msfSay==="function");await p.waitForTimeout(1500);
 const r=await p.evaluate(()=>[kaynakAl(),KAYNAK_YENI,location.pathname+location.search]);const ok=r[0]===bek&&!/link_in_bio|[?&]k=/.test(bek==="ig"?r[2]:"")&&!hata.length;h+=!ok;console.log(ok?"✅":"❌",ad,JSON.stringify(r),hata.join());await c.close()}
await b.close();console.log(h?h+" hata":"14/14 geçti");process.exit(h?1:0)
