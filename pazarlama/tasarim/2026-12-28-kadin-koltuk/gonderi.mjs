import {chromium} from "playwright";import fs from "fs";
import {CSS as C0} from "/home/claude/kulis/pazarlama/tasarim/2026-12-24-kadinlar-gonderi/font.mjs";
const CSS=C0.replace(/http:\/\/localhost:8765\/fnt\/([^)]+)/g,(m,f)=>"data:font/woff2;base64,"+fs.readFileSync("/tmp/w/fnt/"+f).toString("base64"));
const K=`<svg class="k" viewBox="112 88 356 332"><g fill="none" stroke-linecap="round" stroke-linejoin="round"><g stroke="currentColor" stroke-width="40"><path d="M140 112V396"/><path d="M152 292L272 132"/><path d="M200 244C232 300 262 350 300 380C332 404 372 400 392 372"/></g><path d="M372 238C368 196 392 164 426 166C462 168 478 206 466 236C456 258 440 266 436 286" stroke="#FF8A65" stroke-width="24"/></g><circle cx="404" cy="334" r="14" fill="#FF8A65"/><circle cx="410" cy="300" r="10" fill="#FF8A65"/></svg>`;
// koltuk: sırtlık + kapalı oturak + kolçak, 180 birim geniş, taban y=0
const koltuk=(x,y,s,d)=>`<g transform="translate(${x} ${y}) scale(${s})">
<ellipse cx="0" cy="4" rx="100" ry="13" fill="#08010d" opacity=".6"/>
<path d="M-74 -20 V-168 C-74 -214 -46 -226 0 -226 C46 -226 74 -214 74 -168 V-20Z" fill="url(#al)"/>
<path d="M-67 -20 V-166 C-67 -207 -42 -218 0 -218 C42 -218 67 -207 67 -166 V-20Z" fill="url(#sir)"/>
<path d="M-52 -60 V-162 C-52 -193 -34 -202 0 -202 C34 -202 52 -193 52 -162 V-60Z" fill="url(#sic)"/>
<path d="M-26 -196 C-30 -150 -30 -110 -26 -70 M26 -196 C30 -150 30 -110 26 -70 M0 -200 V-70" stroke="#2a0730" stroke-opacity=".35" stroke-width="4" fill="none"/>
<circle cx="-13" cy="-160" r="3.500" fill="#E9B45F"/><circle cx="13" cy="-160" r="3.500" fill="#E9B45F"/><circle cx="-13" cy="-125" r="3.500" fill="#E9B45F"/><circle cx="13" cy="-125" r="3.500" fill="#E9B45F"/>
<path d="M-60 -14 V-84 C-60 -100 -50 -106 -34 -107 H34 C50 -106 60 -100 60 -84 V-14 C60 -7 54 -4 46 -4 H-46 C-54 -4 -60 -7 -60 -14Z" fill="#1c0424" opacity=".55" transform="translate(0 -5)"/>
<path d="M-60 -14 V-82 C-60 -97 -50 -102 -34 -103 H34 C50 -102 60 -97 60 -82 V-14 C60 -7 54 -4 46 -4 H-46 C-54 -4 -60 -7 -60 -14Z" fill="url(#ot)"/>
<path d="M-50 -90 C-30 -98 30 -98 50 -90" stroke="#FFC9E6" stroke-opacity=".55" stroke-width="4" fill="none" stroke-linecap="round"/>
${[-1,1].map(q=>`<path d="M${q*62} 0 V-100 C${q*62} -112 ${q*90} -112 ${q*90} -100 V0Z" fill="#2a0a30"/><path d="M${q*57} -104 C${q*57} -120 ${q*95} -120 ${q*95} -104 C${q*95} -96 ${q*57} -96 ${q*57} -104Z" fill="url(#al)"/>`).join("")}
<path d="M-95 2 V-104 C-95 -117 -74 -117 -74 -112 V-168 C-74 -214 -46 -226 0 -226 C46 -226 74 -214 74 -168 V-112 C74 -117 95 -117 95 -104 V2Z" fill="#12021a" opacity="${d}"/></g>`;
let sayi=0;const sira=[[742,.70,.42],[826,.80,.28],[922,.915,.14],[1034,1.05,0]].map(([y,s,d])=>[-1.5,-.5,.5,1.5].map(i=>(sayi++,koltuk(540+i*204*s,y,s,d))).join("")).join("");
if(sayi!==16)throw 1;
const kivrim=Array.from({length:19},(_,i)=>{const x=i*60-30,b=(x-540)/540*46;return `<path d="M${x} -10 C${x+b*.2} 420 ${x+b} 760 ${x+b*.6} 1370 L${x+62+b*.6} 1370 C${x+62+b} 760 ${x+62+b*.2} 420 ${x+62} -10Z" fill="url(#kv${i%3})"/>`}).join("");
const kv=(id,a,b,c)=>`<linearGradient id="${id}" x1="0" x2="1"><stop offset="0" stop-color="${a}"/><stop offset=".3" stop-color="${b}"/><stop offset=".5" stop-color="${c}"/><stop offset=".74" stop-color="${b}"/><stop offset="1" stop-color="${a}"/></linearGradient>`;
const lg=(id,st,v=1)=>`<linearGradient id="${id}" x1="0" x2="${v?0:1}" y1="0" y2="${v?1:0}">${st.map(([o,c,p])=>`<stop offset="${o}" stop-color="${c}" ${p!=null?`stop-opacity="${p}"`:""}/>`).join("")}</linearGradient>`;
const direk=x=>`<g transform="translate(${x} 0)"><ellipse cx="0" cy="1084" rx="44" ry="11" fill="#05000a" opacity=".6"/><path d="M-38 1080 C-38 1066 38 1066 38 1080 C38 1090 -38 1090 -38 1080Z" fill="url(#al)"/><rect x="-7" y="905" width="14" height="168" fill="url(#al)"/><rect x="-13" y="912" width="26" height="12" rx="5" fill="url(#al)"/><circle cx="0" cy="892" r="17" fill="url(#top)"/></g>`;
const kalp="M0 30 C-46 -4 -36 -43 -15 -43 C-5 -43 0 -34 0 -28 C0 -34 5 -43 15 -43 C36 -43 46 -4 0 30Z";
const html=`<style>${CSS}*{box-sizing:border-box;margin:0}body{width:1080px;height:1350px;overflow:hidden;background:#12021a;font-family:Figtree;position:relative;text-align:center;color:#FFF3E8}svg.z{position:absolute;inset:0}
.wm{position:absolute;left:0;right:0;top:50px;font:italic 500 56px/1 Newsreader;display:flex;justify-content:center;align-items:flex-end;gap:3px}.k{height:47px;width:51px;margin-bottom:4px}
.n{position:absolute;left:0;right:0;top:122px;font:italic 500 350px/1 Newsreader;letter-spacing:-.04em;font-feature-settings:"lnum";background:linear-gradient(180deg,#FFF6E9 28%,#FFC2A8 58%,#FF8A65 84%);-webkit-background-clip:text;color:transparent;padding:0 60px 0 20px;filter:drop-shadow(0 6px 30px rgba(20,0,30,.75))}
h1{position:absolute;left:0;right:0;top:430px;font:italic 500 88px/1.05 Newsreader;letter-spacing:-.015em;text-shadow:0 3px 22px rgba(20,0,30,.9)}
.a{position:absolute;left:110px;right:110px;top:1112px;font:500 33px/1.35 Figtree;color:#FBE6E6}.b{position:absolute;left:60px;right:60px;top:1164px;font:italic 500 45px/1.15 Newsreader;color:#FFC9B0}
.hp{position:absolute;left:50%;transform:translateX(-50%);top:1246px;border:2px solid rgba(255,138,101,.75);color:#FFC2A8;border-radius:99px;padding:10px 28px;font-size:26px;font-weight:700;background:rgba(18,2,26,.5)}</style>
<svg class="z" viewBox="0 0 1080 1350"><defs>${kv("kv0","#1d0528","#541658","#7f2a72")}${kv("kv1","#20062b","#4b1352","#74246a")}${kv("kv2","#1b0426","#5a1a5e","#89307b")}
${lg("al",[[0,"#9c6420"],[.25,"#FFE3A0"],[.5,"#D0923A"],[.75,"#FFE0A0"],[1,"#9c6420"]],0)}${lg("sir",[[0,"#b4439a"],[.5,"#7c2378"],[1,"#3d0d45"]])}${lg("sic",[[0,"#d765b4"],[.55,"#97308a"],[1,"#571560"]])}${lg("ot",[[0,"#e06db8"],[.35,"#a5378f"],[1,"#4e1257"]])}
${lg("kr",[[0,"#12021a",.62],[.3,"#12021a",.38],[.6,"#12021a",.35],[.78,"#12021a",.8],[1,"#12021a",.97]])}${lg("ze",[[0,"#12021a",0],[.35,"#2a0a35",.9],[1,"#12021a",1]])}${lg("isk",[[0,"#FFE7C4",.5],[.5,"#FFC9A6",.17],[1,"#FFC9A6",.05]])}
<radialGradient id="top" cx=".35" cy=".3"><stop offset="0" stop-color="#FFF6D8"/><stop offset=".4" stop-color="#EDB95F"/><stop offset="1" stop-color="#8a5518"/></radialGradient><radialGradient id="hv"><stop offset="0" stop-color="#FFD9B0" stop-opacity=".5"/><stop offset="1" stop-color="#FF9E86" stop-opacity="0"/></radialGradient>
<linearGradient id="kg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#D9B8FF"/><stop offset="1" stop-color="#8A4FE0"/></linearGradient><filter id="b" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="26"/></filter><filter id="g" x="-40%" y="-40%" width="180%" height="180%"><feDropShadow dx="0" dy="8" stdDeviation="7" flood-color="#08000d" flood-opacity=".7"/></filter></defs>
<rect width="1080" height="1350" fill="#1d0528"/>${kivrim}<rect width="1080" height="1350" fill="url(#kr)"/><rect y="640" width="1080" height="710" fill="url(#ze)"/>
<path d="M430 -40 H650 L1010 1080 H70Z" fill="url(#isk)" filter="url(#b)"/><ellipse cx="540" cy="900" rx="500" ry="220" fill="url(#hv)"/>
${sira}
<g filter="url(#g)">${direk(92)}${direk(988)}<path d="M98 920 C300 1080 780 1080 982 920" fill="none" stroke="#5e0f2e" stroke-width="27" stroke-linecap="round"/><path d="M98 918 C300 1078 780 1078 982 918" fill="none" stroke="#c93a63" stroke-width="19" stroke-linecap="round"/><path d="M100 914 C300 1073 780 1073 980 914" fill="none" stroke="#ff9db3" stroke-opacity=".55" stroke-width="4" stroke-linecap="round"/></g>
<g transform="translate(540 1046) scale(1.12)" filter="url(#g)"><path d="${kalp}" fill="url(#al)" stroke="url(#al)" stroke-width="11" stroke-linejoin="round"/><path d="${kalp}" fill="url(#kg)"/><path d="M-24 -20 C-23 -30 -18 -34 -12 -34" stroke="#fff" stroke-opacity=".7" stroke-width="4" fill="none" stroke-linecap="round"/></g></svg>
<div class="wm">${K}<span>ulis</span></div><div class="n">16</div><h1>koltuk artık boş.</h1>
<p class="a">Kurallarımıza uymayan 16 kişinin hesabını kapattık.</p><p class="b">Kadınların rahat etmediği yerde biz de edemeyiz.</p><div class="hp">kulistr.com</div>`;
const b=await chromium.launch({executablePath:"/usr/bin/google-chrome"});const p=await b.newPage({viewport:{width:1080,height:1350},deviceScaleFactor:2});await p.setContent(html);await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(300);
console.log(await p.evaluate(()=>[...document.querySelectorAll(".wm,.n,h1,.a,.b,.hp")].map(e=>{const r=document.createRange();r.selectNodeContents(e);const q=r.getBoundingClientRect();return e.className+[q.left,q.right,q.top,q.bottom].map(Math.round)}).join(" | ")));
await p.screenshot({path:"kulis-16-koltuk.png"});await p.setViewportSize({width:1080,height:1350});await b.close();
