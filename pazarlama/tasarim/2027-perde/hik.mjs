import {createRequire} from "module";import {writeFileSync} from "fs";const {chromium}=createRequire("/opt/npm-tools/node_modules/")("playwright");
const [,,a,z,ad]=process.argv;const b=await chromium.launch({executablePath:"/usr/bin/google-chrome",args:["--use-gl=angle","--use-angle=swiftshader","--enable-unsafe-swiftshader"]});
const p=await b.newPage({viewport:{width:540,height:960},deviceScaleFactor:2});p.on("pageerror",e=>console.log("HATA",e.message));await p.goto("http://localhost:8790/hikaye.html");await p.waitForFunction("window.kare");await p.waitForTimeout(600);
const L=a==="t"?z.split(",").map(Number):Array.from({length:z-a},(_,i)=>+a+i);
for(const n of L){await p.evaluate(t=>kare(t),a==="t"?n:n/30);await p.screenshot({path:a==="t"?`h-${n}.png`:`f/${String(n).padStart(4,"0")}.jpg`,...(a==="t"?{}:{type:"jpeg",quality:96})})}
await b.close();
