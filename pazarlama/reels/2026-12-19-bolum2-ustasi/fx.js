// Her videonun özel efekt anı (EX kur.py'den gelir). motor.js'ten önce yüklenir, CFG'ye kanca ekler.
(function(){
const C=x=>Math.max(0,Math.min(1,x)),O=(t,a,b)=>C((t-a)/(b-a)),eio=x=>x<.5?2*x*x:1-Math.pow(-2*x+2,2)/2,lerp=(a,b,x)=>a+(b-a)*x;
function rnd(i){const x=Math.sin(i*91.7+17.3)*43758.5453;return x-Math.floor(x)}
const K=window.CFG;
if(EX.curtain){const c=EX.curtain;
  K.drawFX=function(fx,t,curtain){if(t<c.a)return;
    let a=eio(O(t,c.a,c.a+.9));if(t>K.close)a*=lerp(1,c.fadeTo,O(t,K.close,K.close+1.2));
    const o=lerp(c.o0,c.o1,eio(O(t,c.ta,c.tb)));
    if(c.leak){// aralıktan sızan ışık
      const w=40+o*900,g=fx.createLinearGradient(540-w,0,540+w,0);g.addColorStop(0,"rgba(255,200,150,0)");g.addColorStop(.5,`rgba(255,214,170,${.32*a})`);g.addColorStop(1,"rgba(255,200,150,0)");fx.fillStyle=g;fx.fillRect(0,170,1080,1590)}
    curtain(fx,a,o,t)}}
if(EX.sky){const s=EX.sky;
  K.drawFX=function(fx,t){if(t<s.a)return;let a=eio(O(t,s.a,s.a+1.2));if(t>K.close)a*=lerp(1,0,O(t,K.close,K.close+1.2));
    fx.save();fx.globalAlpha=a;
    // iki şehir: sol sıcak, sağ soğuk
    let g=fx.createLinearGradient(0,0,0,1920);g.addColorStop(0,"#0A1024");g.addColorStop(1,"#2A1A38");fx.fillStyle=g;fx.fillRect(0,0,540,1920);
    g=fx.createLinearGradient(0,0,0,1920);g.addColorStop(0,"#081428");g.addColorStop(1,"#14304A");fx.fillStyle=g;fx.fillRect(540,0,540,1920);
    for(let i=0;i<120;i++){const x=rnd(i)*1080,y=rnd(i+.4)*1300,tw=.5+.5*Math.sin(t*1.2+i*1.7);fx.fillStyle=`rgba(240,236,255,${(.12+rnd(i+.8)*.4)*tw})`;fx.beginPath();fx.arc(x,y,1+rnd(i+.1)*1.8,0,7);fx.fill()}
    // ay ve yıldız ortak
    const mx=420,my=760+Math.sin(t*.15)*6;let r=fx.createRadialGradient(mx,my,0,mx,my,330);r.addColorStop(0,"rgba(255,240,220,.35)");r.addColorStop(1,"rgba(255,240,220,0)");fx.fillStyle=r;fx.fillRect(0,300,1080,900);
    fx.fillStyle="#FFF4E6";fx.beginPath();fx.arc(mx,my,96,0,7);fx.fill();fx.fillStyle="rgba(200,190,180,.25)";[[-30,-20,18],[25,15,12],[-10,35,9]].forEach(([dx,dy,rr])=>{fx.beginPath();fx.arc(mx+dx,my+dy,rr,0,7);fx.fill()});
    const sx=720,sy=660,tw=1+.25*Math.sin(t*3.1),sa=eio(O(t,s.a+.8,s.a+2.2));
    r=fx.createRadialGradient(sx,sy,0,sx,sy,120*tw);r.addColorStop(0,`rgba(255,230,210,${.9*sa})`);r.addColorStop(.15,`rgba(255,170,130,${.4*sa})`);r.addColorStop(1,"rgba(255,138,101,0)");fx.fillStyle=r;fx.fillRect(sx-200,sy-200,400,400);
    fx.strokeStyle=`rgba(255,236,220,${.7*sa})`;fx.lineWidth=2;fx.beginPath();fx.moveTo(sx-70*tw,sy);fx.lineTo(sx+70*tw,sy);fx.moveTo(sx,sy-70*tw);fx.lineTo(sx,sy+70*tw);fx.stroke();
    fx.fillStyle=`rgba(255,250,245,${sa})`;fx.beginPath();fx.arc(sx,sy,7,0,7);fx.fill();
    // binalar
    const bld=(x0,x1,seed,col,winc,bx)=>{let x=x0;let k=0;while(x<x1){const w=70+rnd(seed+k)*90,h=260+rnd(seed+k+.3)*380;fx.fillStyle=col;fx.fillRect(x,1920-h-200,w,h+200);
        for(let wy=1920-h-160;wy<1900;wy+=46)for(let wx=x+14;wx<x+w-20;wx+=30){if(rnd(seed+wx*.13+wy*.07)<.12){fx.fillStyle=winc;fx.fillRect(wx,wy,14,20)}}
        fx.fillStyle=col;x+=w+4;k++}};
    bld(-20,540,3,"#140E22","rgba(255,190,120,.55)");bld(540,1100,9,"#0B1828","rgba(170,210,255,.45)");
    // ayrım çizgisi
    fx.fillStyle="rgba(255,214,196,.22)";fx.fillRect(539,900,2,1020);
    // iki balkon, iki siluet
    const balkon=(x,y,dir,glow)=>{fx.fillStyle="#05060C";fx.fillRect(x-110,y,220,16);for(let i=0;i<9;i++)fx.fillRect(x-104+i*26,y-70,5,70);fx.fillRect(x-110,y-74,220,6);
      const L=fx.createRadialGradient(x,y-120,0,x,y-120,240);L.addColorStop(0,glow);L.addColorStop(1,"rgba(0,0,0,0)");fx.fillStyle=L;fx.fillRect(x-260,y-380,520,500);
      fx.fillStyle="#05060C";fx.beginPath();fx.arc(x+dir*10,y-180,26,0,7);fx.fill();fx.beginPath();fx.moveTo(x-34+dir*10,y-72);fx.quadraticCurveTo(x+dir*10,y-200,x+34+dir*10,y-72);fx.fill();
      // çay bardağı buharı
      for(let i=0;i<3;i++){fx.strokeStyle=`rgba(255,240,230,${.18})`;fx.lineWidth=3;fx.beginPath();const bx=x+dir*60+i*8;for(let k=0;k<=20;k++){const yy=y-80-k*5;fx.lineTo(bx+Math.sin(t*1.5+k*.4+i)*6,yy)}fx.stroke()}};
    balkon(270,1460,1,"rgba(255,170,110,.28)");balkon(810,1380,-1,"rgba(140,190,255,.22)");
    // bakış çizgileri (yıldıza giden noktalı ışık)
    const la=eio(O(t,s.a+3.2,s.a+5.0));fx.setLineDash([6,16]);fx.lineDashOffset=-t*30;fx.lineWidth=3;
    [[280,1280],[800,1200]].forEach(([x,y])=>{fx.strokeStyle=`rgba(255,200,170,${.55*la})`;fx.beginPath();fx.moveTo(x,y);fx.lineTo(lerp(x,sx,la),lerp(y,sy,la));fx.stroke()});
    fx.setLineDash([]);fx.restore()}}
if(EX.moon){const ds=EX.moon;
  K.drawBG=function(c,t){let k=0;ds.forEach((d,i)=>{if(t>=d)k=i});const PH=[.15,.32,.5,.7,.95],ph=PH[Math.min(k,4)];const a=.85*O(t,ds[0]-.5,ds[0]+.5)*(1-O(t,K.close-.5,K.close+.5));if(a<=0)return;
    const x=900,y=410,r=54,ch=O(t,ds[k],ds[k]+1.2);
    c.save();c.globalAlpha=a;const g=c.createRadialGradient(x,y,0,x,y,170);g.addColorStop(0,"rgba(255,236,210,.25)");g.addColorStop(1,"rgba(255,236,210,0)");c.fillStyle=g;c.fillRect(x-180,y-180,360,360);
    c.save();c.beginPath();c.arc(x,y,r,0,7);c.clip();c.fillStyle="#FFF1DE";c.fillRect(x-r,y-r,2*r,2*r);
    const prev=PH[Math.max(0,Math.min(k,4)-1)];const p=lerp(prev,ph,eio(ch));c.fillStyle="rgba(14,20,38,.92)";c.beginPath();c.arc(x-r*2*p,y,r*1.02,0,7);c.fill();c.restore();c.restore()}}
if(EX.hover){const h=EX.hover;
  K.hover=function(t,te,P,PX,PY){if(t<h.a-.9||t>h.b)return;
    const ok=[PX(h.ok[0],P.S),PY(h.ok[1],P.T,P.S)],no=[PX(h.no[0],P.S),PY(h.no[1],P.T,P.S)];
    const m=eio(O(t,h.a-.9,h.a));let X=lerp(860,no[0],m),Y=lerp(1780,no[1]+20,m);
    if(t>h.a){const s=(t-h.a);const w=.5-.5*Math.cos(s*1.25);X=lerp(no[0],ok[0],w);Y=lerp(no[1],ok[1],w)+20-12*Math.sin(s*2.5)}
    te.style.opacity=Math.min(O(t,h.a-.9,h.a-.5),1-O(t,h.b-.6,h.b))*.9;te.style.left=X+"px";te.style.top=Y+"px";te.style.transform="scale(.92)"}}
})();
