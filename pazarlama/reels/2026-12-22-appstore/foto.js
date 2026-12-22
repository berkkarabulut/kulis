// Sinematik fotoğraf sahneleri: yavaş kamera, tren sallantısı, geçen ışık, toz, renk ve kenar karartma. EX.foto / EX.arka kur.py'den gelir.
(function(){
const C=x=>Math.max(0,Math.min(1,x)),O=(t,a,b)=>C((t-a)/(b-a)),eio=x=>x<.5?2*x*x:1-Math.pow(-2*x+2,2)/2,L=(a,b,x)=>a+(b-a)*x;
function rnd(i){const x=Math.sin(i*71.3+9.1)*43758.5453;return x-Math.floor(x)}
const I={},al=s=>{if(!I[s]){I[s]=new Image();I[s].src="foto/"+s+".jpg"}return I[s]};[...(EX.foto||[]),...(EX.arka||[])].forEach(f=>al(f.src));
function ciz(c,im,z,px,py){if(!im.naturalWidth)return;const s=Math.max(1080/im.naturalWidth,1920/im.naturalHeight)*z,w=im.naturalWidth*s,h=im.naturalHeight*s;c.imageSmoothingQuality="high";c.drawImage(im,(1080-w)*px,(1920-h)*py,w,h)}
const gor=(f,t)=>Math.min(f.ilk?1:eio(O(t,f.a,f.a+(f.gir||.8))),1-eio(O(t,f.b-(f.cik||.8),f.b)));
/* telefonun arkası: flu ve koyu fotoğraf */
const B={};CFG.drawBG=(c,t)=>(EX.arka||[]).forEach(f=>{if(t<f.a||t>f.b)return;const im=al(f.src);if(!im.naturalWidth)return;
  if(!B[f.src]){const k=document.createElement("canvas");k.width=270;k.height=480;const x=k.getContext("2d");x.filter=`blur(${f.flu||5}px)`;const s=Math.max(290/im.naturalWidth,500/im.naturalHeight);x.drawImage(im,(270-im.naturalWidth*s)/2,(480-im.naturalHeight*s)/2,im.naturalWidth*s,im.naturalHeight*s);B[f.src]=k}
  c.save();c.globalAlpha=gor(f,t)*(f.guc||.6);const z=1.08+.05*Math.sin(t*.12);c.translate(540+Math.sin(t*.17)*14,960);c.scale(z,z);c.drawImage(B[f.src],-540,-960,1080,1920);c.globalAlpha=gor(f,t);
  const v=c.createRadialGradient(540,960,420,540,960,1200);v.addColorStop(0,"rgba(8,10,22,.12)");v.addColorStop(1,"rgba(6,8,18,.78)");c.fillStyle=v;c.fillRect(-700,-1100,2500,3200);c.restore();
  if(f.yagmur)yagmur(c,t,gor(f,t)*.8)});
function yagmur(c,t,a){c.save();c.lineCap="round";for(let i=0;i<34;i++){const v=60+rnd(i)*170,y=(rnd(i+2)*2100+t*v)%2100-90,x=rnd(i+5)*1080+Math.sin(y*.02+i)*5,l=30+rnd(i+7)*80,g=c.createLinearGradient(0,y-l,0,y);g.addColorStop(0,"rgba(200,215,255,0)");g.addColorStop(1,`rgba(215,226,255,${.26*a})`);c.strokeStyle=g;c.lineWidth=2+rnd(i+3)*2.4;c.beginPath();c.moveTo(x,y-l);c.lineTo(x,y);c.stroke();c.fillStyle=`rgba(235,240,255,${.4*a})`;c.beginPath();c.ellipse(x,y,2.6+rnd(i)*1.6,4+rnd(i)*2,0,0,7);c.fill()}c.restore()}
/* tam ekran fotoğraf sahneleri */
const eski=CFG.drawFX;CFG.drawFX=(c,t,cur)=>{(EX.foto||[]).forEach(f=>{if(t<f.a||t>f.b)return;const a=gor(f,t),k=eio(O(t,f.a-1,f.b+1)),im=al(f.src);
  c.save();c.globalAlpha=a;c.save();
  if(f.tren){c.translate(540,960+Math.sin(t*9.3)*1.1+Math.sin(t*5.1)*1.6);c.rotate(Math.sin(t*2.3)*.0012);c.translate(-540,-960)}
  ciz(c,im,L(f.z[0],f.z[1],k),L(f.p[0],f.p[2],k),L(f.p[1],f.p[3],k));c.restore();
  if(f.tren){const T=f.tren==="gun"?2.3:1.55,u=((t+.4)%T)/T,x=L(1700,-700,u),q=c.createLinearGradient(x-330,0,x+330,260),r=f.tren==="gun"?"255,214,160":"190,214,255",o=(f.tren==="gun"?.20:.17)*Math.sin(Math.PI*u);q.addColorStop(0,`rgba(${r},0)`);q.addColorStop(.5,`rgba(${r},${o})`);q.addColorStop(1,`rgba(${r},0)`);c.globalCompositeOperation="screen";c.fillStyle=q;c.fillRect(0,0,1080,1920);c.globalCompositeOperation="source-over"}
  if(f.ekran){const q=c.createRadialGradient(f.ekran[0],f.ekran[1],0,f.ekran[0],f.ekran[1],620),o=.10+.03*Math.sin(t*2.1)+.02*Math.sin(t*7.7);q.addColorStop(0,`rgba(160,190,255,${o})`);q.addColorStop(1,"rgba(160,190,255,0)");c.globalCompositeOperation="screen";c.fillStyle=q;c.fillRect(0,0,1080,1920);c.globalCompositeOperation="source-over"}
  if(f.yagmur)yagmur(c,t,.7);
  for(let i=0;i<24;i++){const x=(rnd(i+3)*1080+t*(8+rnd(i)*12))%1080,y=(rnd(i+7)*1920-t*(10+rnd(i+1)*12)+1920*6)%1920;c.fillStyle=`rgba(255,226,200,${.05+rnd(i+5)*.12})`;c.beginPath();c.arc(x,y,1.5+rnd(i+9)*3,0,7);c.fill()}
  if(f.koyu){c.fillStyle=`rgba(7,9,20,${f.koyu})`;c.fillRect(0,0,1080,1920)}
  let g=c.createLinearGradient(0,0,0,760);g.addColorStop(0,"rgba(6,8,18,.86)");g.addColorStop(.55,"rgba(6,8,18,.55)");g.addColorStop(1,"rgba(6,8,18,0)");c.fillStyle=g;c.fillRect(0,0,1080,760);
  g=c.createLinearGradient(0,1420,0,1920);g.addColorStop(0,"rgba(6,8,18,0)");g.addColorStop(1,"rgba(6,8,18,.82)");c.fillStyle=g;c.fillRect(0,1420,1080,500);
  c.restore()});const ust=Math.max(0,...(EX.foto||[]).filter(f=>t>=f.a&&t<=f.b).map(f=>gor(f,t))),sc=document.getElementById("scrim");if(ust>0)sc.style.opacity=sc.style.opacity*(1-ust);eski(c,t,cur)};
})();
