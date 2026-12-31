// Radyo ve stüdyo sahneleri. EX.radyo=[başla,bit,açılma,b1,b2,b3,b3bit]  EX.studyo=[başla,bit]
const _im={};["radyo0","radyo1","studyo1"].forEach(k=>{_im[k]=new Image();_im[k].src=k+".png"});
const _c=x=>Math.max(0,Math.min(1,x)),_s=(a,b,t)=>{const q=_c((t-a)/(b-a));return q*q*(3-2*q)};
const _r=i=>{const x=Math.sin(i*127.1+311.7)*43758.5453;return x-Math.floor(x)};
function _balon(c,L,t,a,b){const o=_s(a,a+.16,t)*(1-_s(b,b+.16,t));if(o<=0)return;const p=60,h=L.length*76+56;c.save();c.globalAlpha=o;c.font=`700 ${p}px "DM Sans",DM,sans-serif`;const w=Math.max(...L.map(m=>c.measureText(m).width))+96,y=742-h+(1-_s(a,a+.22,t))*16;c.shadowColor="rgba(0,0,0,.5)";c.shadowBlur=34;c.shadowOffsetY=12;c.fillStyle="#FFF5E8";c.beginPath();c.roundRect(540-w/2,y,w,h,46);c.moveTo(508,y+h-2);c.lineTo(540,y+h+32);c.lineTo(572,y+h-2);c.fill();c.shadowColor="transparent";c.fillStyle="#2A1510";c.textAlign="center";L.forEach((m,i)=>c.fillText(m,540,y+84+i*76));c.restore()}
CFG.drawFX=function(c,t){
  const R=EX.radyo,V=EX.studyo;
  if(t>R[0]&&t<R[1]){const a=_s(R[0],R[0]+.5,t)*(1-_s(R[1]-.5,R[1],t)),z=1.0+.07*_s(R[0],R[1],t),ac=_s(R[2],R[2]+.5,t)*(t<R[2]+.4?(.75+.25*Math.sin(t*70)):1)*(.96+.04*Math.sin(t*7));
    c.save();c.globalAlpha=a;c.translate(540,1080);c.scale(z,z);c.translate(-540,-1080);c.drawImage(_im.radyo0,0,0);c.globalAlpha=a*ac;c.drawImage(_im.radyo1,0,0);c.globalAlpha=a;
    // ibre: istasyonu arar, durur
    const q=t-R[2],x=360+(650-360)*_s(.5,1.1,q)-70*_s(1.15,1.4,q)+22*_s(1.45,1.7,q);c.fillStyle="#D8261C";c.shadowColor="rgba(120,20,0,.6)";c.shadowBlur=8;c.fillRect(x-4,1252,8,116);c.shadowBlur=0;
    // müzik başlayınca kumaştan ışık nabzı
    if(t>R[7]){const n=_s(R[7],R[7]+.5,t),g=c.createRadialGradient(540,1050,40,540,1050,460);g.addColorStop(0,`rgba(255,180,100,${n*(.16+.10*Math.sin((t-R[7])*2*Math.PI*1.6))})`);g.addColorStop(1,"rgba(255,180,100,0)");c.globalCompositeOperation="lighter";c.fillStyle=g;c.fillRect(60,700,960,760);c.globalCompositeOperation="source-over"}
    c.restore();c.save();c.globalAlpha=a;const g=c.createRadialGradient(540,1050,430,540,1000,1250);g.addColorStop(0,"rgba(3,4,12,0)");g.addColorStop(1,"rgba(3,4,12,.75)");c.fillStyle=g;c.fillRect(0,0,1080,1920);c.restore();
    _balon(c,["Saat üçü on geçiyor."],t,R[3],R[4]-.2);_balon(c,["Sıradaki şarkı,"],t,R[4],R[5]-.2);_balon(c,["“söylemem gülersin”","diyene."],t,R[5],R[6])}
  if(t>V[0]&&t<V[1]){const a=_s(V[0],V[0]+.6,t)*(1-_s(V[1]-.6,V[1],t)),z=1.12-.06*_s(V[0],V[1],t);
    c.save();c.globalAlpha=a;c.translate(540,1200);c.scale(z,z);c.translate(-540,-985);c.drawImage(_im.studyo1,0,0);
    // mikserdeki ışıklar müzikle oynasın
    c.globalCompositeOperation="lighter";for(let i=0;i<12;i++){const n=Math.abs(Math.sin(t*(3+_r(i)*4)+i*1.7));const x=172+i*62,y=1570-n*70;const g=c.createRadialGradient(x,y,0,x,y,26);g.addColorStop(0,`rgba(110,255,130,${.42*n})`);g.addColorStop(1,"rgba(110,255,130,0)");c.fillStyle=g;c.fillRect(x-26,y-26,52,52)}
    const k=.06+.05*Math.sin(t*2.2),g2=c.createRadialGradient(540,530,20,540,530,620);g2.addColorStop(0,`rgba(255,50,30,${k*2})`);g2.addColorStop(1,"rgba(255,50,30,0)");c.fillStyle=g2;c.fillRect(0,0,1080,1300);c.globalCompositeOperation="source-over";c.restore();
    c.save();c.globalAlpha=a;const g=c.createRadialGradient(540,1050,430,540,1000,1250);g.addColorStop(0,"rgba(3,4,12,0)");g.addColorStop(1,"rgba(3,4,12,.8)");c.fillStyle=g;c.fillRect(0,0,1080,1920);const h=c.createLinearGradient(0,0,0,660);h.addColorStop(0,"rgba(4,4,10,1)");h.addColorStop(.2,"rgba(4,4,10,.96)");h.addColorStop(1,"rgba(4,4,10,0)");c.fillStyle=h;c.fillRect(0,0,1080,660);c.restore()}
};
