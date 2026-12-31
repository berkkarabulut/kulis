import {createRequire} from "module";const {chromium}=createRequire("/opt/npm-tools/node_modules/")("playwright");
const [,,ad,a,z,mod]=process.argv,dg=ad==="dogum",FPS=30;
const b=await chromium.launch({executablePath:"/usr/bin/google-chrome",args:["--use-gl=angle","--use-angle=swiftshader","--enable-unsafe-swiftshader"]});
const p=await b.newPage({viewport:{width:432,height:768},deviceScaleFactor:2.5});p.on("pageerror",e=>console.log("HATA",e.message));await p.goto("http://localhost:8795/"+ad+".html");await p.evaluate(()=>document.fonts.ready);
await p.evaluate(dg=>dg?dogumGunuEkrani({ad:"geceyolcusu"}):yeniYilPerdesi(),dg);
const T=dg?{u:8.0,p:13.2,tam:17.6,son:22.6}:{p:13.4,tam:17.8,son:22.6},PAY=dg?".dgu-pay":".yy-pay",IMG=dg?".dgu-on":".yy-pay2 img, .yy-kart img";
let u=false,py=false,tm=false;const N=Math.round(T.son*FPS),liste=mod==="t"?a.split(",").map(x=>Math.round(+x*FPS)):null,son=liste?Math.max(...liste):+z;
for(let n=0;n<=son&&n<N;n++){const t=n/FPS;
  if(dg&&!u&&t>=T.u){u=true;await p.evaluate(()=>document.querySelector(".dgu-ufle").click())}
  if(!py&&t>=T.p){py=true;await p.evaluate(s=>document.querySelector(s).click(),PAY);await p.waitForFunction(s=>{const i=document.querySelector(s);return i&&i.complete&&i.naturalWidth>0},IMG,{polling:100,timeout:60000});await p.waitForTimeout(150)}
  if(!tm&&t>=T.tam-.4){tm=true;await p.evaluate(async s=>{const i=document.getElementById("tam");i.src=document.querySelector(s).src;await i.decode()},IMG)}
  const cek=liste?liste.includes(n):n>=+a;
  if(!cek&&!liste&&n<+a-1&&n%6)continue;
  await p.evaluate(([t,T,dg,PAY])=>{adim(t);if(dg)parmak(t,T.u,".dgu-ufle");if(!dg||t>T.p-1)parmak(t,T.p,PAY);const i=document.getElementById("tam"),g=yu((t-T.tam)/.7);i.style.opacity=g;i.style.transform=`scale(${1+.03*cl((t-T.tam)/5)})`;document.getElementById("kara").style.opacity=yu((t-T.son+.6)/.55)},[t,T,dg,PAY]);
  if(cek)await p.screenshot({path:liste?`t-${ad}-${(n/FPS).toFixed(1)}.jpg`:`f${dg?1:2}/${String(n).padStart(4,"0")}.jpg`,type:"jpeg",quality:95})}
await b.close();
