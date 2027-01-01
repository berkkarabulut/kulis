/* SELFIE MEKÂNLARI. 360x450. c: arka (uzak bulanık, yakın net), o: öndeki masa, tezgâh, korkuluk (avatarın önünde durur).
   i: üstüne vuran ışık, r: avatarın renk çarpanı [kırmızı, yeşil, mavi], y: gittiği yere göre avatar yüksekliği */
const SA=(()=>{
const g=(id,x2,y2,d)=>`<linearGradient id="${id}" x1="0" y1="0" x2="${x2}" y2="${y2}">${d.map(([o,c])=>`<stop offset="${o}" stop-color="${c}"/>`).join("")}</linearGradient>`;
const r=i=>{const v=Math.sin(i*127.1+3.7)*43758.5;return v-Math.floor(v)},F=v=>+v.toFixed(1);
const dik=(x,y,w,h,c,e="")=>`<rect x="${F(x)}" y="${F(y)}" width="${F(w)}" height="${F(h)}" fill="${c}" ${e}/>`;
const top=(x,y,a,c,o=1)=>`<circle cx="${F(x)}" cy="${F(y)}" r="${F(a)}" fill="${c}"${o<1?` opacity="${o}"`:""}/>`;
const oval=(x,y,a,b,c,e="")=>`<ellipse cx="${F(x)}" cy="${F(y)}" rx="${a}" ry="${b}" fill="${c}" ${e}/>`;
const yol=(d,c,e="")=>`<path d="${d}" fill="${c}" ${e}/>`,ciz=(d,c,w,e="")=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${e}/>`;
const cok=(k,f)=>Array.from({length:k},(_,i)=>f(i)).join("");
const hale=(n,c,ad="h")=>`<radialGradient id="${n}${ad}"><stop offset="0" stop-color="${c}" stop-opacity=".8"/><stop offset=".4" stop-color="${c}" stop-opacity=".25"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient>`;
const isik=(n,x,y,a,c,ad="h")=>top(x,y,a*3.6,`url(#${n}${ad})`)+top(x,y,a,c);
const bul=(n,s,h)=>`<filter id="${n}" x="-8%" y="-8%" width="116%" height="116%"><feGaussianBlur stdDeviation="${s}"/></filter><g filter="url(#${n})">${h}</g>`;
const yz=(x,y,b,t,c,e="")=>`<text x="${x}" y="${y}" font-size="${b}" fill="${c}" font-family="Figtree,Arial,sans-serif" font-weight="700" ${e}>${t}</text>`;
const g1=(x,y,a,h)=>`<g transform="translate(${x} ${y}) scale(${a})">${h}</g>`;
const T=["#F2CDB0","#E0AE88","#B98058","#8A5A3C"],HR=["#2B1D17","#54301D","#1D1A20","#8A5632","#B5532A"];
/* arkadaki insan: 0,0 çene altı. sac: 0 kısa, 1 uzun, 2 topuz, 3 örtü, 4 kıvırcık. yon: baktığı taraf */
const kisi=(x,y,k,{t=0,s=0,h=0,c="#4F7FC8",yon=0,ek=""}={})=>{const ten=T[t],hc=s===3?c:HR[h],d=yon*5;return g1(x,y,k,
 (s===1?yol("M-25 -44C-28 -8 -30 14 -24 34H24C30 14 28 -8 25 -44Z",hc):s===4?cok(9,i=>top(-26+(i%5)*13,-58+Math.floor(i/5)*16,13,hc)):s===2?top(-d,-82,11,hc):"")+
 yol("M-8 -14H8V12H-8Z","#00000022")+yol("M-9 -16H9V10H-9Z",ten)+yol("M-46 92C-48 40 -38 18 -12 8 -4 14 4 14 12 8 38 18 48 40 46 92Z",c)+yol("M12 8C38 18 48 40 46 92H20C24 60 22 30 12 8Z","#000",'opacity=".16"')+
 oval(0,-38,20,25,ten)+yol(`M${6+d} -62C22 -56 22 -26 8 -14 16 -30 14 -48 ${6+d} -62Z`,"#000",'opacity=".1"')+
 (s===3?yol("M0 -70C-28 -70 -30 -36 -25 -12 -18 8 18 8 25 -12 30 -36 28 -70 0 -70ZM0 -56C15 -56 17 -40 15 -28 12 -16 -12 -16 -15 -28 -17 -40 -15 -56 0 -56Z",c,'fill-rule="evenodd"'):yol("M-21 -38C-26 -72 26 -74 21 -38 19 -48 14 -54 4 -54 -8 -54 -18 -50 -21 -38Z",hc))+
 top(-7+d,-38,1.9,"#2A1712")+top(7+d,-38,1.9,"#2A1712")+ciz(`M${-5+d} -25Q${d} -21 ${5+d} -25`,"#8C4A3A",2)+ek)};
const bardak=(x,y,k,c="#F7F1E7",s="#4A2A1A")=>g1(x,y,k,ciz("M14 -18C26 -18 26 -2 13 -3",c,5)+yol("M-15 -24H15L12 2C11 6 -11 6 -12 2Z",c)+yol("M6 -24H15L12 2C11 5 6 6 2 6 8 -2 8 -14 6 -24Z","#000",'opacity=".12"')+oval(0,-24,15,4,"#fff")+oval(0,-23.5,12,2.8,s));
const kitap=(x,y,w,h,c)=>dik(x,y,w,h,c,'rx="2"')+dik(x+w-Math.min(9,w*.4),y+Math.min(1.5,h*.2),Math.min(9,w*.4),h-2*Math.min(1.5,h*.2),"#F4EBDA")+dik(x+4,y+h/2-1,w*.4,2,"#fff",'opacity=".5"');
const bitki=(x,y,k,c="#4F8A62",s="#C96F4A")=>g1(x,y,k,[[-22,-46,-20],[-10,-62,-6],[6,-64,8],[22,-48,22],[-30,-26,-26],[30,-28,26]].map(([a,b,q],i)=>yol(`M0 -8C${a-10} ${b+20} ${a-8} ${b+6} ${a} ${b} ${a+9} ${b+8} ${a+8} ${b+24} 0 -8Z`,c,i%2?'opacity=".82"':"")).join("")+yol("M-15 -14H15L11 12H-11Z",s)+yol("M4 -14H15L11 12H3Z","#000",'opacity=".15"')+dik(-17,-18,34,7,s,'rx="2"'));
const agac=(x,y,k,a="#4E9454",b="#3F8048",c="#6DB36A")=>g1(x,y,k,yol("M-8 56C-5 20 -6 0 -10 -18L0 -8 9 -20C6 4 7 30 11 56Z","#6E4A30")+top(-28,-32,31,b)+top(28,-34,31,b)+top(0,-22,32,a)+top(-16,-58,31,a)+top(18,-60,30,a)+top(0,-76,26,c)+cok(9,i=>top(-36+r(i+4)*66,-84+r(i+14)*66,4+r(i)*4,c,.75)));
const masa=(y,a,b)=>`<path d="M-10 ${y}H370V460H-10Z" fill="${a}"/><path d="M-10 ${y}H370V${y+5}H-10Z" fill="#fff" opacity=".28"/>`+cok(7,i=>ciz(`M${-10+r(i)*200} ${y+12+i*6}Q${120+r(i+3)*80} ${y+9+i*6} ${240+r(i+7)*130} ${y+13+i*6}`,b,1.6,'opacity=".5"'));
const golge=(x,y,a)=>oval(x,y,a,a*.16,"#000",'opacity=".22"');
return{g,r,F,dik,top,oval,yol,ciz,cok,hale,isik,bul,yz,g1,kisi,bardak,kitap,bitki,agac,masa,golge}})();
