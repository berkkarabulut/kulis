// 22 Aralık 2026 App Store seti: ana ekran, metro ve havalanan harfler. EX kur.py'den gelir, motor.js'ten önce yüklenir.
(function(){
const C=x=>Math.max(0,Math.min(1,x)),O=(t,a,b)=>C((t-a)/(b-a)),eio=x=>x<.5?2*x*x:1-Math.pow(-2*x+2,2)/2,eo=x=>1-Math.pow(1-x,3),L=(a,b,x)=>a+(b-a)*x;
function rnd(i){const x=Math.sin(i*91.7+17.3)*43758.5453;return x-Math.floor(x)}
const K=window.CFG,logo=new Image();logo.src="logo.svg";
const FX=[];K.drawFX=(c,t,cur)=>FX.forEach(f=>f(c,t,cur));
function rr(c,x,y,w,h,r){c.beginPath();c.roundRect(x,y,w,h,r)}
/* ---------- ANA EKRAN ---------- */
if(EX.home){const h=EX.home;
 const AP=[["Mesaj","#3F7A63"],["Galeri","#A5613F"],["Banka","#3C5C93"],["Takvim","#8E4350"],["Harita","#4F7F86"],["Market","#A27B34"],["Müzik","#7C4A8C"],["Posta","#3E6FA0"],["Notlar","#97803B"],["Kulis",""],["Haber","#59627A"],["Kargo","#8A5B3A"],["Okul","#46708A"],["Hava","#4A6FB0"],["Rehber","#6B7280"],["Oyun","#7A4E63"]];
 const S=148,X=[205,428,652,875],Y=[700,910,1120,1330],KI=9;
 const G={ // sade çizgi simgeler (hepsi uydurma uygulama)
  Mesaj:c=>{rr(c,-36,-30,72,50,16);c.stroke();c.beginPath();c.moveTo(-14,20);c.lineTo(-20,36);c.lineTo(4,20);c.stroke()},
  Galeri:c=>{rr(c,-36,-32,72,64,12);c.stroke();c.beginPath();c.moveTo(-32,22);c.lineTo(-8,-4);c.lineTo(10,14);c.lineTo(20,4);c.lineTo(34,20);c.stroke();c.beginPath();c.arc(16,-14,6,0,7);c.stroke()},
  Banka:c=>{c.beginPath();c.moveTo(-36,-10);c.lineTo(0,-34);c.lineTo(36,-10);c.closePath();c.stroke();for(const x of[-24,0,24]){c.beginPath();c.moveTo(x,-2);c.lineTo(x,22);c.stroke()}c.beginPath();c.moveTo(-36,32);c.lineTo(36,32);c.stroke()},
  Takvim:c=>{rr(c,-34,-28,68,62,12);c.stroke();c.beginPath();c.moveTo(-34,-8);c.lineTo(34,-8);c.moveTo(-16,-38);c.lineTo(-16,-22);c.moveTo(16,-38);c.lineTo(16,-22);c.stroke()},
  Harita:c=>{c.beginPath();c.arc(0,-8,24,Math.PI*.85,Math.PI*2.15);c.lineTo(0,36);c.closePath();c.stroke();c.beginPath();c.arc(0,-8,8,0,7);c.stroke()},
  Market:c=>{c.beginPath();c.moveTo(-38,-28);c.lineTo(-26,-28);c.lineTo(-16,14);c.lineTo(26,14);c.lineTo(34,-14);c.lineTo(-22,-14);c.stroke();for(const x of[-10,20]){c.beginPath();c.arc(x,28,5,0,7);c.stroke()}},
  "Müzik":c=>{c.beginPath();c.moveTo(-14,24);c.lineTo(-14,-26);c.lineTo(26,-34);c.lineTo(26,16);c.stroke();c.beginPath();c.arc(-24,24,10,0,7);c.stroke();c.beginPath();c.arc(16,16,10,0,7);c.stroke()},
  Posta:c=>{rr(c,-38,-26,76,54,10);c.stroke();c.beginPath();c.moveTo(-34,-20);c.lineTo(0,8);c.lineTo(34,-20);c.stroke()},
  Notlar:c=>{rr(c,-28,-36,56,72,10);c.stroke();for(const y of[-14,2,18]){c.beginPath();c.moveTo(-14,y);c.lineTo(14,y);c.stroke()}},
  Haber:c=>{rr(c,-36,-30,72,60,8);c.stroke();rr(c,-24,-18,22,20,3);c.stroke();for(const y of[-16,-2]){c.beginPath();c.moveTo(8,y);c.lineTo(24,y);c.stroke()}c.beginPath();c.moveTo(-24,16);c.lineTo(24,16);c.stroke()},
  Kargo:c=>{c.beginPath();c.moveTo(0,-36);c.lineTo(34,-18);c.lineTo(34,20);c.lineTo(0,38);c.lineTo(-34,20);c.lineTo(-34,-18);c.closePath();c.moveTo(-34,-18);c.lineTo(0,0);c.lineTo(34,-18);c.moveTo(0,0);c.lineTo(0,38);c.stroke()},
  Okul:c=>{c.beginPath();c.moveTo(-40,-8);c.lineTo(0,-28);c.lineTo(40,-8);c.lineTo(0,12);c.closePath();c.moveTo(-22,4);c.lineTo(-22,24);c.quadraticCurveTo(0,38,22,24);c.lineTo(22,4);c.stroke()},
  Hava:c=>{c.beginPath();c.arc(-8,-10,15,0,7);c.stroke();c.beginPath();c.arc(-10,18,12,Math.PI*.5,Math.PI*1.4);c.arc(8,10,16,Math.PI*1.15,Math.PI*1.9);c.arc(24,20,10,Math.PI*1.4,Math.PI*.5);c.closePath();c.stroke()},
  Rehber:c=>{c.beginPath();c.arc(0,-14,15,0,7);c.stroke();c.beginPath();c.arc(0,38,30,Math.PI*1.08,Math.PI*1.92);c.stroke()},
  Oyun:c=>{rr(c,-38,-22,76,44,22);c.stroke();c.beginPath();c.moveTo(-26,0);c.lineTo(-10,0);c.moveTo(-18,-8);c.lineTo(-18,8);c.stroke();c.beginPath();c.arc(18,-5,3,0,7);c.arc(26,6,3,0,7);c.stroke()}};
 FX.push((c,t,curtain)=>{if(t>h.bit)return;
  const ex=eio(O(t,h.tap+.15,h.tap+1.5));
  const zoom=1+.03*O(t,0,h.tap);
  if(t<h.tap+1.6){c.save();
   let g=c.createLinearGradient(0,0,500,1920);g.addColorStop(0,"#1B2346");g.addColorStop(.5,"#33264F");g.addColorStop(1,"#0F1428");c.fillStyle=g;c.fillRect(0,0,1080,1920);
   for(let k=0;k<4;k++){c.fillStyle=["rgba(255,138,101,.10)","rgba(120,90,170,.22)","rgba(40,36,84,.55)","rgba(16,18,42,.75)"][k];c.beginPath();c.moveTo(0,1920);for(let x=0;x<=1080;x+=40)c.lineTo(x,900+k*230+Math.sin(x*.004+k*1.7)*90+Math.sin(x*.0021+k)*70);c.lineTo(1080,1920);c.fill()}
   const dim=.72*eio(O(t,h.haric,h.haric+1));
   c.translate(540,1000);c.scale(zoom,zoom);c.translate(-540,-1000);
   AP.forEach((a,i)=>{const x=X[i%4],y=Y[i>>2],ku=i===KI;c.save();c.globalAlpha=ku?1:1-dim;
     if(ku){const gl=eio(O(t,h.haric,h.haric+1.2)),n=.8+.2*Math.sin(t*3);const r=c.createRadialGradient(x,y,40,x,y,260);r.addColorStop(0,`rgba(255,138,101,${.55*gl*n})`);r.addColorStop(1,"rgba(255,138,101,0)");c.fillStyle=r;c.fillRect(x-270,y-270,540,540)}
     c.shadowColor="rgba(0,0,0,.4)";c.shadowBlur=26;c.shadowOffsetY=10;rr(c,x-S/2,y-S/2,S,S,36);
     if(ku){c.fillStyle="#0E1424";c.fill();c.shadowColor="transparent";c.save();c.clip();c.drawImage(logo,x-S/2,y-S/2,S,S);c.restore()}
     else{const q=c.createLinearGradient(0,y-S/2,0,y+S/2);q.addColorStop(0,a[1]);q.addColorStop(1,a[1]+"B0");c.fillStyle="#1A2036";c.fill();c.fillStyle=q;c.fill();c.shadowColor="transparent";c.strokeStyle="rgba(255,255,255,.88)";c.lineWidth=5;c.lineCap=c.lineJoin="round";c.save();c.translate(x,y);G[a[0]](c);c.restore()}
     c.textAlign="center";const ly=y+S/2+36,m=eio(O(t,h.ad+i*.09,h.ad+i*.09+.5));
     c.font="500 27px DS";c.shadowColor="rgba(0,0,0,.6)";c.shadowBlur=8;c.shadowOffsetY=2;
     c.globalAlpha=(ku?1:1-dim)*(1-m);c.fillStyle="#EDEFFA";c.fillText(a[0],x,ly);
     if(!ku){c.globalAlpha=(1-dim)*m;c.font="700 27px DS";c.fillStyle="#FFC9AE";c.fillText("Elif Kaya",x,ly)}
     else{const m2=eio(O(t,h.haric+.7,h.haric+1.3));c.globalAlpha=(1-m2)*m;c.fillStyle="#EDEFFA";c.fillText("Kulis",x,ly);c.globalAlpha=m2;c.font="700 29px DS";c.fillStyle="#FF9E7E";c.fillText("ayisigi",x,ly)}
     c.restore()});
   c.restore()}
  // simge büyüyüp kadife perdeye dönüşür, sonra açılır
  if(ex>0){const kx=540+(X[1]-540)*zoom,ky=1000+(Y[2]-1000)*zoom,w=L(S,1090,ex),hh=L(S,1930,ex),cx=L(kx,540,ex),cy=L(ky,960,ex);
    const op=eio(O(t,h.ac,h.ac+2.2)),al=1-O(t,h.bit-.8,h.bit);
    c.save();rr(c,cx-w/2,cy-hh/2,w,hh,L(36,0,ex));c.clip();c.globalAlpha=al;if(op<=0){c.fillStyle="#12060C";c.fillRect(0,0,1080,1920)}
    const s=L(.2,1,ex);c.save();c.translate(cx,cy);c.scale(s,s);c.translate(-540,-960);curtain(c,al,op,t);c.restore();
    const lo=1-O(t,h.tap+.5,h.tap+1.3);if(lo>0){c.globalAlpha=lo;c.fillStyle="#0E1424";c.fillRect(0,0,1080,1920);const z=L(S,420,ex);c.drawImage(logo,cx-z/2,cy-z/2,z,z)}
    c.restore()}
 });}
/* ---------- METRO ---------- */
if(EX.metro)EX.metro.forEach(m=>FX.push((c,t)=>{if(t<m.a||t>m.b)return;
  const al=Math.min(m.ilk?1:eio(O(t,m.a,m.a+.8)),1-eio(O(t,m.b-.8,m.b))),gun=m.gun,u=t-m.a;
  c.save();c.globalAlpha=al;const sh=Math.sin(t*9.3)*1.2+Math.sin(t*5.1)*1.4,z=1+.045*O(t,m.a,m.b);c.translate(540,1000+sh);c.scale(z,z);c.translate(-540,-1000);
  let g=c.createLinearGradient(0,0,0,1920);if(gun){g.addColorStop(0,"#2B2C46");g.addColorStop(.6,"#3B3350");g.addColorStop(1,"#17162A")}else{g.addColorStop(0,"#121626");g.addColorStop(.6,"#1B1A30");g.addColorStop(1,"#090B14")}c.fillStyle=g;c.fillRect(-60,-60,1200,2040);
  // tavan ışığı
  g=c.createLinearGradient(0,240,0,330);g.addColorStop(0,"rgba(255,232,205,0)");g.addColorStop(.5,gun?"rgba(255,240,220,.75)":"rgba(255,226,196,.6)");g.addColorStop(1,"rgba(255,232,205,0)");c.fillStyle=g;c.fillRect(-60,225,1200,110);
  // pencereler
  const WY=610,WH=450;[[-90,400],[340,400],[770,400]].forEach(([wx,ww],k)=>{c.save();rr(c,wx,WY,ww,WH,44);c.fillStyle="#05070E";c.fill();c.clip();
    if(gun){const q=c.createLinearGradient(0,WY,0,WY+WH);q.addColorStop(0,"#7C8FC4");q.addColorStop(.55,"#F3B79A");q.addColorStop(1,"#FFD9B0");c.fillStyle=q;c.fillRect(wx,WY,ww,WH);
      const s=c.createRadialGradient(760,WY+260,10,760,WY+260,330);s.addColorStop(0,"rgba(255,246,226,.95)");s.addColorStop(.12,"rgba(255,232,196,.6)");s.addColorStop(1,"rgba(255,220,180,0)");c.fillStyle=s;c.fillRect(wx,WY,ww,WH);
      [[.35,"rgba(120,104,150,.55)",150,60],[.8,"rgba(66,58,98,.85)",250,130]].forEach(([sp,col,w0,h0],r)=>{c.fillStyle=col;for(let i=-2;i<14;i++){const W=w0*1.05,px=i*W-((t*220*sp)%W),id=i+Math.floor(t*220*sp/W)+r*50,H=h0*(.5+rnd(id)*1.1);c.fillRect(px,WY+WH-H,W*(.6+.35*rnd(id+.4)),H);if(r&&rnd(id+.7)>.72){c.beginPath();c.arc(px+W*.3,WY+WH-H,W*.2,Math.PI,0);c.fill();c.fillRect(px+W*.72,WY+WH-H-90,9,110)}}})}
    else{const q=c.createLinearGradient(0,WY,0,WY+WH);q.addColorStop(0,"#070B18");q.addColorStop(1,"#0F1428");c.fillStyle=q;c.fillRect(wx,WY,ww,WH);
      for(let i=0;i<9;i++){const y=WY+40+i*46+rnd(i)*20,len=160+rnd(i+3)*340,v=900+rnd(i+5)*900,px=1300-((t*v+rnd(i)*2600)%2600);const q2=c.createLinearGradient(px,0,px+len,0),co=i%3?"255,196,150":"170,196,255",o=.12+.22*rnd(i+8);q2.addColorStop(0,`rgba(${co},${o})`);q2.addColorStop(1,`rgba(${co},0)`);c.fillStyle=q2;c.fillRect(px,y,len,3+rnd(i+2)*5)}
      const lx=1500-((t*1100)%3400),q3=c.createRadialGradient(lx,WY+110,0,lx,WY+110,260);q3.addColorStop(0,"rgba(255,220,170,.75)");q3.addColorStop(.2,"rgba(255,200,150,.25)");q3.addColorStop(1,"rgba(255,200,150,0)");c.fillStyle=q3;c.fillRect(wx,WY,ww,WH)}
    c.fillStyle="rgba(255,255,255,.045)";c.beginPath();c.moveTo(wx+60,WY);c.lineTo(wx+170,WY);c.lineTo(wx+20,WY+WH);c.lineTo(wx-90,WY+WH);c.fill();c.restore();
    rr(c,wx,WY,ww,WH,44);c.strokeStyle=gun?"#575273":"#2B3048";c.lineWidth=12;c.stroke()});
  // boru ve tutamaklar
  c.strokeStyle=gun?"#A9A4BD":"#5D6480";c.lineWidth=12;c.lineCap="round";c.beginPath();c.moveTo(-40,545);c.lineTo(1120,545);c.stroke();
  [150,330,750,930].forEach((x,i)=>{const s=Math.sin(t*1.9+i*.5)*.07;c.save();c.translate(x,545);c.rotate(s);c.strokeStyle=gun?"#6B6684":"#3B4058";c.lineWidth=10;c.beginPath();c.moveTo(0,6);c.lineTo(0,62);c.stroke();c.strokeStyle=gun?"#D8D2E4":"#8A90AC";c.lineWidth=9;c.beginPath();c.arc(0,90,27,0,7);c.stroke();c.restore()});
  // koltuklar ve zemin
  g=c.createLinearGradient(0,1480,0,1700);g.addColorStop(0,gun?"#2A2740":"#12162A");g.addColorStop(1,"#07080F");c.fillStyle=g;c.fillRect(-60,1490,1200,500);
  [[-60,330,1],[810,330,-1]].forEach(([x,w,d])=>{c.fillStyle=gun?"#7A3B4A":"#4A2434";rr(c,x,1235,w,74,26);c.fill();c.fillStyle=gun?"#93485A":"#5B2C3E";rr(c,d>0?x-10:x+w-62,960,72,320,34);c.fill();c.fillStyle="rgba(0,0,0,.35)";c.fillRect(x+20,1309,w-40,180)});
  c.fillStyle=gun?"#C5C0D4":"#737A98";c.fillRect(534,545,13,950);c.fillStyle="rgba(255,255,255,.25)";c.fillRect(537,545,3,950);
  // insanlar (yandan, oturan)
  const kisi=(x,d,o)=>{c.save();c.translate(x,0);c.scale(d,1);c.lineCap=c.lineJoin="round";const n=Math.sin(t*1.6+x)*3,ln=(w,s,p)=>{c.strokeStyle=s;c.lineWidth=w;c.beginPath();p.forEach((q,i)=>i?c.lineTo(q[0],q[1]):c.moveTo(q[0],q[1]));c.stroke()};
    ln(66,o.pant2,[[10,1215],[172,1218],[180,1440]]);ln(66,o.pant,[[0,1210],[150,1212],[150,1440]]);
    c.fillStyle=o.ayak;rr(c,112,1446,118,46,22);c.fill();rr(c,146,1440,112,44,22);c.fill();
    c.fillStyle=o.mont;c.beginPath();c.moveTo(-62,1250);c.quadraticCurveTo(-84+o.kambur*-10,1080,-46+o.kambur*18,975+n);c.quadraticCurveTo(-6+o.kambur*26,928+n,46+o.kambur*34,972+n);c.quadraticCurveTo(82,1090,74,1250);c.closePath();c.fill();
    c.strokeStyle="rgba(255,214,180,"+(gun?.5:.16)+")";c.lineWidth=5;c.beginPath();c.moveTo(46+o.kambur*34,974+n);c.quadraticCurveTo(82,1090,74,1240);c.stroke();
    // baş
    c.save();c.translate(8+o.kambur*34,952+n);c.rotate(o.bas);
    ln(44,o.ten,[[0,6],[4,-46]]);c.fillStyle=o.ten;c.beginPath();c.ellipse(12,-104,52,61,0,0,7);c.fill();c.beginPath();c.moveTo(58,-112);c.quadraticCurveTo(76,-94,60,-88);c.fill();
    c.fillStyle=o.sac;if(o.uzun){c.beginPath();c.moveTo(48,-142);c.quadraticCurveTo(28,-188,-22,-172);c.quadraticCurveTo(-76,-150,-64,-70);c.quadraticCurveTo(-66,-10,-44,26);c.quadraticCurveTo(-14,24,-14,-30);c.quadraticCurveTo(-22,-86,6,-122);c.quadraticCurveTo(26,-134,48,-142);c.fill()}
    else{c.beginPath();c.moveTo(56,-136);c.quadraticCurveTo(38,-184,-16,-172);c.quadraticCurveTo(-62,-154,-46,-74);c.quadraticCurveTo(-34,-62,-24,-74);c.quadraticCurveTo(-18,-112,6,-124);c.quadraticCurveTo(34,-128,56,-136);c.fill()}
    if(gun&&(t*.31+x*.01)%1>.045){c.fillStyle="rgba(40,24,28,.9)";c.beginPath();c.ellipse(41,-108,4.5,6.5,0,0,7);c.fill()}else{c.strokeStyle="rgba(40,24,28,.75)";c.lineWidth=4;c.beginPath();c.arc(38,-108,8,.15,Math.PI-.15);c.stroke();}
    if(o.yas){const k=(t*.45)%1;c.fillStyle=`rgba(200,226,255,${.9*(1-k)})`;c.beginPath();c.ellipse(42,-94+k*46,4,7,0,0,7);c.fill()}
    c.restore();
    if(o.atki){c.fillStyle="#4E9A6B";c.beginPath();c.ellipse(12+o.kambur*34,946+n,58,27,o.bas*.5,0,7);c.fill();c.fillStyle="#3E8258";rr(c,24+o.kambur*30,950+n,38,128,14);c.fill();c.fillStyle="rgba(255,255,255,.14)";for(let i=0;i<3;i++)c.fillRect(24+o.kambur*30,1010+i*22+n,38,6)}
    if(o.canta){c.fillStyle="#8B5A3C";rr(c,44,1110,122,96,18);c.fill();c.strokeStyle="#6E4630";c.lineWidth=9;c.beginPath();c.arc(105,1112,34,Math.PI,0);c.stroke()}
    // kol: uz=0 kucakta, 1 karşıya uzanıyor
    const ox=16+o.kambur*22,oy=1010+n,ex2=L(66,96,o.uz),ey=L(1112,1068,o.uz),hx=L(118,236,o.uz),hy=L(1150,1034,o.uz)+(o.uz?Math.sin(t*2.2)*2:0);
    if(o.pecete){c.save();c.translate(hx+26,hy-10);c.rotate(-.12);c.shadowColor="rgba(255,240,220,.8)";c.shadowBlur=30;c.fillStyle="#FFF8F0";rr(c,-14,-26,76,50,9);c.fill();c.shadowColor="transparent";c.fillStyle="#F2A98C";c.fillRect(-14,-8,76,13);c.restore()}
    ln(46,o.mont2,[[ox,oy],[ex2,ey],[hx,hy]]);c.fillStyle=o.ten;c.beginPath();c.arc(hx+16,hy,20,0,7);c.fill();c.restore()};
  const gel=gun?eio(O(t,m.uzat,m.uzat+2.6)):0,bak=gun?eio(O(t,m.uzat+.6,m.uzat+2.4)):0;
  kisi(205,1,{pant:"#2C3452",pant2:"#222943",ayak:"#D9CFC6",mont:gun?"#C46A4C":"#8E4A38",mont2:gun?"#D67C5C":"#A2573F",ten:"#E2AE8E",sac:"#2A1A1E",uzun:1,kambur:.1,bas:gun?0:L(.02,.1,O(t,m.a+2.6,m.a+4)),canta:!gun,uz:.72*gel,pecete:gun});
  kisi(875,-1,{pant:"#3A3F55",pant2:"#2D3145",ayak:"#4A4F66",mont:gun?"#4C5A86":"#353F63",mont2:gun?"#5B6A98":"#414C74",ten:"#D9A384",sac:"#1B1518",uzun:0,kambur:gun?L(.5,.15,bak):.95,bas:gun?L(.34,.02,bak):.5+Math.sin(t*2.1)*.012,atki:1,uz:0,yas:!gun});
  // ışık ve kenar karartma
  if(gun){const q=c.createLinearGradient(980,560,200,1500);q.addColorStop(0,"rgba(255,214,170,.28)");q.addColorStop(1,"rgba(255,214,170,0)");c.fillStyle=q;c.fillRect(-60,-60,1200,2040)}
  const v=c.createRadialGradient(540,1050,430,540,1050,1150);v.addColorStop(0,"rgba(0,0,0,0)");v.addColorStop(1,"rgba(3,4,10,.82)");c.fillStyle=v;c.fillRect(-60,-60,1200,2040);
  const tp=c.createLinearGradient(0,300,0,560);tp.addColorStop(0,"rgba(8,10,20,.72)");tp.addColorStop(1,"rgba(8,10,20,0)");c.fillStyle=tp;c.fillRect(-60,-60,1200,620);
  c.restore()}));
/* ---------- HAVALANAN HARFLER ---------- */
if(EX.harf){const h=EX.harf;let H=null;
 const kur=c=>{const src=[...h.kaynak.replace(/ /g,"")],F='italic 600 88px CT';c.font=F;const hed=[];h.hedef.forEach((s,r)=>{const w=c.measureText(s).width;let x=540-w/2;[...s].forEach((ch,i)=>{const q=c.measureText(s.slice(0,i)).width,cw=c.measureText(ch).width;if(ch!==" ")hed.push([ch,x+q+cw/2,860+r*116])})});
   H=src.map((ch,i)=>{const j=i<hed.length?i:-1;return{ch,sx:h.kx?h.kx-170+(i*83)%340:210+(i*83)%660,sy:(h.ky||1240)+rnd(i)*60,h:j>=0?hed[(i*7)%hed.length]:null,i}});const kul=new Set(H.filter(q=>q.h).map(q=>q.h));hed.filter(q=>!kul.has(q)).forEach((q,k)=>H.push({ch:h.kaynak.replace(/ /g,"")[k*3%src.length],sx:h.kx?h.kx-170+rnd(k+60)*340:200+rnd(k+60)*680,sy:h.ky||1260,h:q,i:90+k}))};
 FX.push((c,t)=>{if(t<h.a-.2||t>h.b)return;if(!H)kur(c);const al=Math.min(eio(O(t,h.a-.2,h.a+.5)),1-eio(O(t,h.b-.7,h.b)));
  c.save();c.globalAlpha=al;let g=c.createRadialGradient(540,920,60,540,920,1100);g.addColorStop(0,"#1E1A34");g.addColorStop(1,"#070A14");c.fillStyle=g;if(!h.seffaf)c.fillRect(0,0,1080,1920);
  const M=eio(O(t,h.topla,h.topla+2.2));g=c.createRadialGradient(540,920,0,540,920,560);g.addColorStop(0,`rgba(255,138,101,${.22*M})`);g.addColorStop(1,"rgba(255,138,101,0)");c.fillStyle=g;c.fillRect(0,300,1080,1200);
  c.textAlign="center";c.textBaseline="alphabetic";
  H.forEach(q=>{const d=rnd(q.i+.3)*.9,u=t-h.a-d;if(u<0)return;const up=eo(C(u/3.2)),fx=q.sx+Math.sin(u*1.1+q.i)*46+Math.sin(u*.5+q.i*2)*40,fy=q.sy-up*((h.ky?430:230)+rnd(q.i+.6)*520)-u*10,k=eio(O(t,h.topla+rnd(q.i+.8)*.7,h.topla+1.6+rnd(q.i+.8)*.7));
   const x=q.h?L(fx,q.h[1],k):fx,y=q.h?L(fy,q.h[2],k):fy-k*160,rot=Math.sin(u*.9+q.i*3)*.5*(1-k),sz=L(54,88,q.h?k:0),op=C(u/.5)*(q.h?1:1-k);
   c.save();c.translate(x,y);c.rotate(rot);c.shadowColor=`rgba(255,158,126,${.75})`;c.shadowBlur=L(18,26,k);
   if(k<1){c.globalAlpha=al*op*(1-k);c.font=`500 ${sz}px DS`;c.fillStyle="#C9D6F5";c.fillText(q.ch,0,0)}
   if(q.h&&k>0){c.globalAlpha=al*op*k;c.font=`italic 600 ${sz}px CT`;const gr=c.createLinearGradient(0,-70,0,12);gr.addColorStop(0,"#FFF1E4");gr.addColorStop(1,"#FF9E7E");c.fillStyle=gr;c.fillText(q.h[0],0,0)}
   c.restore()});
  for(let i=0;i<46;i++){const y=(rnd(i+2)*1700-(t-h.a)*(26+rnd(i)*40)+17000)%1700+120;c.globalAlpha=al*(.1+.25*rnd(i+4));c.fillStyle="#FFD2B8";c.beginPath();c.arc(rnd(i)*1080+Math.sin(t+i)*14,y,1.5+rnd(i+9)*2.5,0,7);c.fill()}
  c.restore()});}
/* ---------- PERDE (kapanış) ---------- */
if(EX.curtain){const k=EX.curtain;FX.push((c,t,curtain)=>{if(t<k.a)return;let a=eio(O(t,k.a,k.a+.7));if(t>K.close)a*=L(1,k.fadeTo,O(t,K.close,K.close+1.2));curtain(c,a,L(1,0,eio(O(t,k.a,k.b))),t)})}
})();
