/* Selfie mekânları: 360x450, arkası hafif bulanık (telefonun portre modu gibi). n: kimlik öneki. i: üstüne düşen ışık rengi */
const SM=(()=>{
const g=(id,x2,y2,d)=>`<linearGradient id="${id}" x1="0" y1="0" x2="${x2}" y2="${y2}">${d.map(([o,c])=>`<stop offset="${o}" stop-color="${c}"/>`).join("")}</linearGradient>`;
const r=i=>{const v=Math.sin(i*127.1+3.7)*43758.5;return v-Math.floor(v)};
const dik=(x,y,w,h,c,e="")=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}" ${e}/>`;
const top=(x,y,a,c,o=1)=>`<circle cx="${x}" cy="${y}" r="${a}" fill="${c}" opacity="${o}"/>`;
const cok=(k,f)=>Array.from({length:k},(_,i)=>f(i)).join("");
const isik=(n,x,y,a,c)=>`<circle cx="${x}" cy="${y}" r="${a*3.4}" fill="url(#${n}h)"/><circle cx="${x}" cy="${y}" r="${a}" fill="${c}"/>`;
const hale=(n,c)=>`<radialGradient id="${n}h"><stop offset="0" stop-color="${c}" stop-opacity=".75"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient>`;
const bul=(n,s,h)=>`<filter id="${n}b" x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation="${s}"/></filter><g filter="url(#${n}b)">${h}</g>`;
return[
{ad:"Kulis aynası",i:"#FFD9A0",c:n=>hale(n,"#FFE2A8")+g(n+"d",1,0,[[0,"#3A0F22"],[.5,"#6A1C36"],[1,"#2C0A1A"]])+
 bul(n,2.2,dik(-10,-10,380,470,`url(#${n}d)`)+cok(11,i=>`<path d="M${i*36-14} -10C${i*36+2} 130 ${i*36-16} 300 ${i*36-4} 460H${i*36+12}C${i*36+2} 300 ${i*36+18} 130 ${i*36+4} -10Z" fill="#1E0610" opacity=".45"/>`)+
  `<rect x="34" y="30" width="292" height="460" rx="16" fill="#4B2433" stroke="#C99A5B" stroke-width="12"/><rect x="46" y="42" width="268" height="440" rx="8" fill="#7D5160"/><path d="M60 470L190 44H262L120 470Z" fill="#fff" opacity=".09"/>`)+
 `<g>${cok(7,i=>isik(n,48+i*44,31,8.5,"#FFF6DD"))}${cok(8,i=>isik(n,33,76+i*50,8.5,"#FFF6DD")+isik(n,327,76+i*50,8.5,"#FFF6DD"))}</g>`},
{ad:"Sahil",i:"#FF9A62",c:n=>hale(n,"#FFE9B0")+g(n+"d",0,1,[[0,"#4B4A8F"],[.3,"#B5648F"],[.52,"#FF9166"],[.62,"#FFC77D"]])+g(n+"s",0,1,[[0,"#E88A6B"],[.5,"#5C5A92"],[1,"#2F3A6E"]])+
 bul(n,1.8,dik(-10,-10,380,470,`url(#${n}d)`)+top(262,232,84,`url(#${n}h)`)+top(262,232,30,"#FFF3CC")+`<path d="M-10 92C40 76 90 96 140 84S230 70 262 84 200 104 150 106-10 112-10 92ZM200 138C240 126 300 140 372 128V146C310 154 240 156 200 138Z" fill="#FFB39A" opacity=".45"/>`+
  dik(-10,262,380,120,`url(#${n}s)`)+cok(16,i=>dik(262-34+r(i)*40-i*1.5,266+i*6.5,26+r(i+5)*26+i,2.6,"#FFE3A6",`rx="1.300" opacity="${(.85-i*.04).toFixed(2)}"`))+`<path d="M-10 372C90 352 230 366 370 350V460H-10Z" fill="#D9A37C"/><path d="M-10 374C90 356 230 370 370 354" stroke="#FFF1DC" stroke-width="6" fill="none" opacity=".8"/>`)+
 `<g fill="none" stroke="#241B3C" stroke-linecap="round"><path d="M24 460C30 330 22 220 54 108" stroke-width="13"/>${[[-66,-6],[-58,34],[-22,62],[74,4],[66,42],[30,66],[14,-44],[-38,-42],[56,-34]].map(([a,b])=>`<path d="M54 108Q${54+a*.5} ${108+b*.5-26} ${54+a*1.25} ${108+b*1.25}" stroke-width="9"/>`).join("")}</g>`},
{ad:"Kafe",i:"#FFC27A",c:n=>hale(n,"#FFCF87")+g(n+"d",0,1,[[0,"#3B2319"],[1,"#7A4A30"]])+g(n+"w",0,1,[[0,"#9FC4CE"],[1,"#E7D9BE"]])+
 bul(n,2.6,dik(-10,-10,380,470,`url(#${n}d)`)+`<g><rect x="206" y="92" width="170" height="230" rx="6" fill="url(#${n}w)" stroke="#2A160E" stroke-width="10"/><path d="M290 92V322M206 200H376" stroke="#2A160E" stroke-width="7"/><path d="M212 322C230 260 262 250 284 322ZM300 322C316 240 356 250 372 322Z" fill="#6E8F6A"/></g>`+
  [110,170,230].map((y,k)=>dik(-10,y,188,8,"#2A160E")+cok(8,i=>{const h=18+r(i+k*9)*22;return dik(2+i*22,y-h,13,h,["#D98E4A","#E9D9BC","#8C4A33","#5F7F6B"][(i+k)%4],'rx="3"')})).join("")+dik(-10,322,380,140,"#4A2A1C")+dik(-10,318,380,10,"#A8693F"))+
 cok(3,i=>{const x=70+i*112,y=58+(i%2)*22;return `<path d="M${x} 0V${y-16}" stroke="#1E100A" stroke-width="3"/>`+top(x,y+8,62,`url(#${n}h)`)+`<path d="M${x-22} ${y+6}C${x-20} ${y-22} ${x+20} ${y-22} ${x+22} ${y+6}Z" fill="#1E100A"/>`+`<ellipse cx="${x}" cy="${y+7}" rx="15" ry="6" fill="#FFF0C4"/>`})},
{ad:"Gece şehri",i:"#7FA0FF",c:n=>hale(n,"#FFC46B")+g(n+"d",0,1,[[0,"#0B1030"],[.6,"#2A2C6B"],[1,"#7A4A8C"]])+
 bul(n,1.7,dik(-10,-10,380,470,`url(#${n}d)`)+cok(40,i=>top(r(i)*360,r(i+50)*150,.8+r(i+9)*1.2,"#fff",.8))+top(70,70,24,"#F5EBCB")+top(61,64,21,"#121739")+
  cok(10,i=>{const x=i*38-12,h=130+r(i+3)*170;return dik(x,450-h,34,h,i%2?"#141538":"#1B1C48")+cok(Math.floor(h/17),j=>cok(3,k=>r(i*31+j*7+k)>.42?dik(x+5+k*9.5,450-h+9+j*17,6,9,["#FFD98A","#FFB25E","#BFD4FF"][(i+j+k)%3]):""))}))+
 bul(n+"2",5,cok(15,i=>top(r(i+70)*360,330+r(i+80)*110,9+r(i+90)*13,["#FF7A6B","#FFC46B","#6BB8FF","#C98BFF"][i%4],.55)))},
{ad:"Odam",i:"#FFD3E4",c:n=>hale(n,"#FFE0A0")+g(n+"d",0,1,[[0,"#B9A6D9"],[1,"#8E7CB8"]])+
 bul(n,1.9,dik(-10,-10,380,470,`url(#${n}d)`)+`<rect x="24" y="118" width="88" height="116" rx="4" fill="#F6EEE4"/><circle cx="68" cy="164" r="26" fill="#E8705A"/><path d="M34 222C50 190 84 190 102 222Z" fill="#3F4B7C"/><rect x="256" y="104" width="78" height="62" rx="4" fill="#33406F"/><path d="M262 160L284 130 300 148 314 126 330 160Z" fill="#F2B84B"/>`+
  dik(238,212,132,9,"#6B4A34")+`<path d="M310 212C280 190 276 160 284 146 300 160 308 180 312 206 312 176 328 156 346 150 348 176 336 198 316 212Z" fill="#4F8A62"/><rect x="292" y="186" width="42" height="26" rx="5" fill="#E8EEF0"/>`+cok(4,i=>dik(246+i*11,186-i%2*6,9,26+i%2*6,["#E8505B","#F2B84B","#2F7F83","#F6F1E8"][i]))+
  `<path d="M-10 372C60 330 130 344 180 352S320 326 370 360V460H-10Z" fill="#F4E7EC"/><rect x="12" y="330" width="106" height="62" rx="24" fill="#FFFDF8"/><rect x="246" y="330" width="106" height="62" rx="24" fill="#F3B9C8"/>`)+
 `<path d="M-6 30C60 92 120 92 180 46S300 20 366 78" stroke="#5A4A7C" stroke-width="2" fill="none"/>`+[[18,50],[52,72],[88,81],[124,75],[158,59],[196,38],[236,34],[276,40],[314,53],[346,69]].map(([x,y])=>isik(n,x,y+5,4.6,"#FFF7DC")).join("")},
{ad:"Konser",i:"#E36BFF",c:n=>hale(n,"#FF8BE8")+g(n+"d",0,1,[[0,"#14062E"],[.7,"#4A1273"],[1,"#8C1E6E"]])+
 bul(n,2,dik(-10,-10,380,470,`url(#${n}d)`)+[[40,-60,90,"#4DD8FF"],[120,30,150,"#FF5FB8"],[240,210,330,"#9B6BFF"],[320,270,420,"#FFC46B"]].map(([x,a,b,c])=>`<path d="M${x-7} 0H${x+7}L${b} 400H${a}Z" fill="${c}" opacity=".28"/>`).join("")+dik(-10,14,380,8,"#0A0318")+cok(8,i=>isik(n,20+i*46,24,7,"#FFF")))+
 cok(46,i=>dik(r(i)*360,r(i+20)*330,4+r(i+2)*4,7,["#FF5FB8","#4DD8FF","#FFC46B","#fff"][i%4],`rx="1.500" opacity=".8" transform="rotate(${Math.round(r(i+7)*180)} ${Math.round(r(i)*360)} ${Math.round(r(i+20)*330)})"`))+
 cok(13,i=>{const x=i*30,y=352+r(i+4)*34;return i%3===1?`<path d="M${x-7} 460L${x-5} ${y-20}C${x-12} ${y-44} ${x+12} ${y-44} ${x+6} ${y-20}L${x+9} 460Z" fill="#0A0318"/>`:`<path d="M${x-26} 460C${x-26} ${y+36} ${x-12} ${y+32} ${x-10} ${y+24}A15 17 0 1 1 ${x+10} ${y+24}C${x+12} ${y+32} ${x+26} ${y+36} ${x+26} 460Z" fill="#0A0318"/>`})},
{ad:"İstanbul",i:"#FFB48A",c:n=>hale(n,"#FFE3B0")+g(n+"d",0,1,[[0,"#37477F"],[.45,"#B0719A"],[.72,"#FFB07E"]])+g(n+"s",0,1,[[0,"#C98A8E"],[1,"#35406F"]])+
 bul(n,1.3,dik(-10,-10,380,470,`url(#${n}d)`)+top(96,206,56,`url(#${n}h)`)+top(96,206,20,"#FFF1CF")+dik(-10,286,380,180,`url(#${n}s)`)+`<path d="M-10 290V250C30 236 50 262 84 254S150 236 180 250 250 226 290 236 340 222 370 232V290Z" fill="#4A3A68"/>`+
  cok(22,i=>dik(-8+i*17,236+r(i)*26,15,54-r(i)*26,["#3E3160","#55406F","#473663"][i%3]))+`<path d="M268 262V150H266V142H272V126C272 116 278 104 288 84 298 104 304 116 304 126V142H310V150H308V262Z" fill="#33285A"/><path d="M272 126H304M266 146H310" stroke="#6C5590" stroke-width="3"/><path d="M288 84V64" stroke="#33285A" stroke-width="3"/>`+
  cok(6,i=>dik(273+(i%3)*12,160+Math.floor(i/3)*30,6,11,"#FFD98A",'rx="3"'))+cok(26,i=>r(i)>.4?dik(-4+i*14,262+r(i+8)*18,4,5,"#FFD98A"):"")+cok(18,i=>dik(40+r(i)*110-i,296+i*7.5,30+r(i+4)*30,2.4,"#FFE3B0",'rx="1.200" opacity=".55"'))+`<path d="M150 318H214L204 332H162ZM176 318V304H196V318Z" fill="#2B2350"/>`)+
 [[40,96],[66,112],[150,74],[336,60],[214,104]].map(([x,y],i)=>`<path d="M${x-9-i%2*3} ${y-3}Q${x-4} ${y-8} ${x} ${y}Q${x+4} ${y-8} ${x+9+i%2*3} ${y-3}" stroke="#fff" stroke-width="2.600" fill="none" stroke-linecap="round" opacity=".9"/>`).join("")},
{ad:"Karlı dağ",i:"#BFE0FF",c:n=>g(n+"d",0,1,[[0,"#5E8FC9"],[.6,"#CFE4F5"]])+
 bul(n,1.6,dik(-10,-10,380,470,`url(#${n}d)`)+`<path d="M-10 300L74 142 128 226 196 104 282 244 322 190 370 268V460H-10Z" fill="#7F9DC4"/><path d="M74 142L44 200 66 192 80 210 100 184ZM196 104L154 182 178 172 196 196 216 168 240 178ZM322 190L302 218 322 214 340 222Z" fill="#fff"/><path d="M-10 344C60 306 150 330 220 320S330 300 370 318V460H-10Z" fill="#EAF3FB"/>`+
  cok(9,i=>{const x=i<5?i*26-4:262+(i-5)*28,y=330+r(i)*16,h=70+r(i+3)*44;return [0,1,2].map(k=>`<path d="M${x-24+k*5} ${y-k*h*.28}H${x+24-k*5}L${x} ${y-k*h*.28-h*.46}Z" fill="${k===2?"#4F8073":"#3A6A60"}"/>`).join("")+`<path d="M${x-13} ${y-h*.72}L${x} ${y-h} ${x+13} ${y-h*.72} ${x} ${y-h*.8}Z" fill="#fff"/>`}))+
 cok(44,i=>top(r(i)*360,r(i+30)*450,1.4+r(i+6)*2.8,"#fff",.85))}]})();
