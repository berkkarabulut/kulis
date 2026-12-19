// Video 2: iki şehir, iki balkon, aynı gökyüzü, kayan yıldız. EX.gok = {araliklar:[[a,b,tilt0,tilt1],...], kayan:t}
(function(){if(typeof EX==="undefined"||!EX.gok)return;
const C=x=>Math.max(0,Math.min(1,x)),O=(t,a,b)=>C((t-a)/(b-a)),eio=x=>x<.5?2*x*x:1-Math.pow(-2*x+2,2)/2,lerp=(a,b,x)=>a+(b-a)*x;
function R(i){const x=Math.sin(i*91.7+17.3)*43758.5453;return x-Math.floor(x)}
const W=1080,H=2500,K=window.CFG,G=EX.gok;
let L=null;
function mk(){const c=document.createElement("canvas");c.width=W;c.height=H;return c}
function build(){
  L={};
  // gökyüzü
  const s=mk(),x=s.getContext("2d");let g=x.createLinearGradient(0,0,0,H);
  g.addColorStop(0,"#03050F");g.addColorStop(.35,"#0A1230");g.addColorStop(.7,"#1A1D44");g.addColorStop(.86,"#2E2248");g.addColorStop(1,"#3A2440");x.fillStyle=g;x.fillRect(0,0,W,H);
  // şehir ışık kirliliği: solda sıcak, sağda soğuk
  let r=x.createRadialGradient(180,2350,0,180,2350,900);r.addColorStop(0,"rgba(255,150,90,.45)");r.addColorStop(1,"rgba(255,150,90,0)");x.fillStyle=r;x.fillRect(0,1200,W,1300);
  r=x.createRadialGradient(900,2300,0,900,2300,900);r.addColorStop(0,"rgba(110,170,255,.35)");r.addColorStop(1,"rgba(110,170,255,0)");x.fillStyle=r;x.fillRect(0,1200,W,1300);
  // samanyolu bandı
  const b=mk(),y=b.getContext("2d");
  for(let i=0;i<5000;i++){const u=R(i*3.1),v=(R(i*7.7)-.5)*(R(i*1.3)*.9+.1);const px=u*W,py=200+u*900+v*420;y.fillStyle=`rgba(225,220,255,${.05+R(i*5.3)*.22})`;y.fillRect(px,py,1.3,1.3)}
  for(let i=0;i<40;i++){const u=R(i+99),px=u*W,py=200+u*900+(R(i+7)-.5)*160;const rr=y.createRadialGradient(px,py,0,px,py,160);rr.addColorStop(0,`rgba(170,150,230,${.015+R(i+3)*.025})`);rr.addColorStop(1,"rgba(170,150,230,0)");y.fillStyle=rr;y.fillRect(px-160,py-160,320,320)}
  x.filter="blur(1.2px)";x.drawImage(b,0,0);x.filter="none";x.drawImage(b,0,0);
  for(let i=0;i<1400;i++){const px=R(i+.13)*W,py=R(i+.71)*1900,a=.15+R(i+.37)*.6,sz=.6+R(i+.53)*1.6;x.fillStyle=`rgba(245,242,255,${a*(1-py/2300)})`;x.beginPath();x.arc(px,py,sz,0,7);x.fill()}
  L.sky=s;
  // şehirler (arka: puslu, ön: koyu)
  const skyline=(ctx,x0,x1,base,hmin,hmax,seed,col,win,warm)=>{let px=x0,k=0;while(px<x1){const w=50+R(seed+k)*80,h=hmin+R(seed+k+.3)*(hmax-hmin);ctx.fillStyle=col;ctx.fillRect(px,base-h,w+1,h+400);
      if(R(seed+k+.9)<.25){ctx.fillRect(px+w/2-2,base-h-60,3,60)}
      for(let wy=base-h+16;wy<base+380;wy+=30)for(let wx=px+8;wx<px+w-12;wx+=18){if(R(seed+wx*.13+wy*.071)<win){ctx.fillStyle=warm?`rgba(255,${180+R(wx+wy)*50|0},110,${.45+R(wy*wx)*.5})`:`rgba(${170+R(wx+wy)*40|0},210,255,${.35+R(wy*wx)*.5})`;ctx.fillRect(wx,wy,8,12)}}
      ctx.fillStyle=col;px+=w+2;k++}};
  const c1=mk(),a1=c1.getContext("2d");skyline(a1,-20,560,1960,150,330,3,"#2A1E36",.08,true);skyline(a1,520,1100,1930,160,360,7,"#18263C",.07,false);
  const c2=mk(),a2=c2.getContext("2d");
  skyline(a2,-20,470,2120,120,300,11,"#120B1A",.13,true);skyline(a2,610,1100,2060,150,380,17,"#08111D",.12,false);
  // cami: kubbe + iki minare (sol şehir)
  a2.fillStyle="#120B1A";a2.beginPath();a2.arc(330,1960,92,Math.PI,0);a2.fill();a2.fillRect(230,1960,200,200);a2.beginPath();a2.arc(250,2010,46,Math.PI,0);a2.fill();a2.beginPath();a2.arc(410,2010,46,Math.PI,0);a2.fill();
  [[195,1720],[465,1740]].forEach(([mx,my])=>{a2.fillRect(mx-11,my,22,460);a2.fillRect(mx-17,my+120,34,10);a2.beginPath();a2.moveTo(mx-12,my);a2.lineTo(mx,my-70);a2.lineTo(mx+12,my);a2.fill()});
  a2.beginPath();a2.moveTo(330,1868);a2.lineTo(330,1838);a2.lineWidth=4;a2.strokeStyle="#120B1A";a2.stroke();
  // su deposu + anten (sağ şehir)
  a2.fillStyle="#08111D";a2.fillRect(850,1780,110,70);a2.beginPath();a2.ellipse(905,1780,58,18,0,0,7);a2.fill();[870,940].forEach(px=>a2.fillRect(px,1850,6,220));a2.fillRect(1010,1640,5,420);
  L.c1=c1;L.c2=c2;
  // balkonlar
  const c3=mk(),z=c3.getContext("2d");const SIL="#040509";
  const balkon=(x0,x1,y)=>{z.fillStyle=SIL;z.fillRect(x0,y,x1-x0,22);z.fillRect(x0,y-128,x1-x0,9);for(let px=x0+6;px<x1;px+=28)z.fillRect(px,y-126,6,126);z.fillRect(x0,y+22,x1-x0,400)};
  // sol: kız oturuyor, battaniye, ince belli bardak, saksı
  balkon(-20,470,2240);z.fillStyle=SIL;
  z.beginPath();z.moveTo(150,2240);z.quadraticCurveTo(140,2090,190,2030);z.quadraticCurveTo(250,2000,290,2050);z.quadraticCurveTo(320,2130,330,2240);z.fill();// battaniyeli gövde
  z.beginPath();z.arc(232,1985,40,0,7);z.fill();z.beginPath();z.arc(205,1955,26,0,7);z.fill();// baş + topuz
  z.fillRect(360,2170,90,10);z.fillRect(400,2180,8,60);// sehpa
  z.beginPath();z.moveTo(384,2170);z.lineTo(380,2140);z.quadraticCurveTo(394,2150,388,2122);z.lineTo(408,2122);z.quadraticCurveTo(402,2150,416,2140);z.lineTo(412,2170);z.fill();// ince belli
  z.fillRect(40,2160,70,80);for(let i=0;i<7;i++){z.beginPath();z.ellipse(75+(i-3)*12,2140-R(i)*40,8,40,(i-3)*.25,0,7);z.fill()}// saksı
  // sağ: adam ayakta, korkuluğa yaslanmış, bardak korkulukta
  balkon(620,1100,2150);z.fillStyle=SIL;
  z.beginPath();z.moveTo(800,2150);z.lineTo(812,1960);z.quadraticCurveTo(840,1900,900,1905);z.quadraticCurveTo(950,1920,958,1990);z.lineTo(960,2150);z.fill();
  z.beginPath();z.arc(880,1860,42,0,7);z.fill();
  z.beginPath();z.moveTo(812,1990);z.quadraticCurveTo(760,2010,742,2022);z.lineTo(746,2034);z.quadraticCurveTo(790,2030,830,2010);z.fill();// kol korkulukta
  z.beginPath();z.moveTo(700,2022);z.lineTo(697,1994);z.quadraticCurveTo(709,2002,704,1978);z.lineTo(722,1978);z.quadraticCurveTo(717,2002,729,1994);z.lineTo(726,2022);z.fill();
  L.c3=c3;
}
function vis(t){let v=0;for(const [a,b] of G.araliklar)v=Math.max(v,Math.min(eio(O(t,a,a+1.2)),1-eio(O(t,b-1.0,b))));return v}
function tilt(t){for(const [a,b,t0,t1] of G.araliklar)if(t>=a-1&&t<=b+.1)return lerp(t0,t1,eio(O(t,a+.4,a+3.2)));return 0}
K.drawFX=function(fx,t){const v=vis(t);if(v<=0)return;if(!L)build();
  const ty=tilt(t);// 0 = balkonlar görünür (alt), 1 = gökyüzü (üst)
  const cam=lerp(H-1920,140,ty);
  fx.save();fx.globalAlpha=v;
  fx.drawImage(L.sky,0,-cam*1.0);
  // parıldayan yıldızlar
  for(let i=0;i<60;i++){const px=R(i+5.5)*W,py=R(i+2.2)*1700-cam,tw=.5+.5*Math.sin(t*2+i*3.3);if(py<-20||py>1940)continue;fx.fillStyle=`rgba(255,250,240,${.6*tw})`;fx.beginPath();fx.arc(px,py,1.6+tw,0,7);fx.fill()}
  // ay
  const mx=820,my=1080-cam;const hr=fx.createRadialGradient(mx,my,0,mx,my,420);hr.addColorStop(0,"rgba(255,244,225,.32)");hr.addColorStop(.3,"rgba(255,230,200,.10)");hr.addColorStop(1,"rgba(255,230,200,0)");fx.fillStyle=hr;fx.fillRect(mx-420,my-420,840,840);
  const mg=fx.createRadialGradient(mx-24,my-24,10,mx,my,88);mg.addColorStop(0,"#FFFBF2");mg.addColorStop(1,"#E9DECB");fx.fillStyle=mg;fx.beginPath();fx.arc(mx,my,88,0,7);fx.fill();
  fx.fillStyle="rgba(170,160,150,.22)";[[-28,-18,20],[24,12,14],[-8,34,10],[30,-32,8],[-40,22,7]].forEach(([dx,dy,rr])=>{fx.beginPath();fx.arc(mx+dx,my+dy,rr,0,7);fx.fill()});
  // kayan yıldız
  const k=O(t,G.kayan,G.kayan+1.6);if(k>0&&k<1){const e=eio(k),sx=lerp(-80,1200,e),sy=lerp(600,1150,e)-cam+ (H-1920-cam)*0;
    const dx=1280,dy=550,ln=Math.hypot(dx,dy),ux=dx/ln,uy=dy/ln,tl=420*Math.sin(Math.PI*k);
    const gr=fx.createLinearGradient(sx,sy,sx-ux*tl,sy-uy*tl);gr.addColorStop(0,"rgba(255,250,240,.95)");gr.addColorStop(.2,"rgba(255,210,180,.5)");gr.addColorStop(1,"rgba(255,180,150,0)");
    fx.strokeStyle=gr;fx.lineWidth=5;fx.lineCap="round";fx.beginPath();fx.moveTo(sx,sy);fx.lineTo(sx-ux*tl,sy-uy*tl);fx.stroke();
    const gl=fx.createRadialGradient(sx,sy,0,sx,sy,40);gl.addColorStop(0,"rgba(255,250,240,.9)");gl.addColorStop(1,"rgba(255,250,240,0)");fx.fillStyle=gl;fx.fillRect(sx-40,sy-40,80,80)}
  // şehirler (hafif paralaks)
  fx.drawImage(L.c1,0,-cam*1.0+30*ty);
  // pus
  const hz=fx.createLinearGradient(0,1700-cam,0,2100-cam);hz.addColorStop(0,"rgba(60,40,80,0)");hz.addColorStop(1,"rgba(60,40,80,.35)");fx.fillStyle=hz;fx.fillRect(0,1700-cam,W,500);
  fx.drawImage(L.c2,0,-cam*1.0+60*ty);
  // antende kırmızı ışık
  const bl=(Math.sin(t*3)>.6)?1:.15;fx.fillStyle=`rgba(255,70,60,${bl})`;fx.beginPath();fx.arc(1012,1636-cam+60*ty,6,0,7);fx.fill();
  // balkon ışıkları
  [[230,2120,"rgba(255,170,110,.20)"],[880,2010,"rgba(140,190,255,.16)"]].forEach(([x,y,c])=>{const g=fx.createRadialGradient(x,y-cam+100*ty-220,0,x,y-cam+100*ty-220,330);g.addColorStop(0,c);g.addColorStop(1,"rgba(0,0,0,0)");fx.fillStyle=g;fx.fillRect(x-330,y-550-cam+100*ty,660,660)});
  fx.drawImage(L.c3,0,-cam*1.0+100*ty-220);
  // çay buharı
  [[398,2116],[713,1972]].forEach(([x,y],j)=>{for(let i=0;i<3;i++){fx.strokeStyle="rgba(255,245,235,.16)";fx.lineWidth=3;fx.beginPath();for(let q=0;q<=24;q++){const yy=y-q*5-cam+100*ty-220;fx.lineTo(x+i*6-6+Math.sin(t*1.6+q*.35+i+j)*7*(q/24),yy)}fx.stroke()}});
  const vg=fx.createRadialGradient(540,960,560,540,960,1300);vg.addColorStop(0,"rgba(0,0,0,0)");vg.addColorStop(1,"rgba(0,0,0,.55)");fx.fillStyle=vg;fx.fillRect(0,0,W,1920);
  fx.restore()};
})();
