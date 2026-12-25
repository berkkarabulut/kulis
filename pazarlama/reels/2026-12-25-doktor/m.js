const $=i=>document.getElementById(i),cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),ss=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)},lerp=(a,b,k)=>a+(b-a)*k,eo=x=>1-(1-cl(x))**3;
const rnd=i=>{const x=Math.sin(i*127.1+311.7)*43758.5453;return x-Math.floor(x)};
const c=$('cv').getContext('2d'),fx=$('fx').getContext('2d'),c1=$('c1').getContext('2d'),c2=$('c2').getContext('2d'),vc=$('vh').getContext('2d');
const N=window.ADET;const IM={};const yol=(a,i)=>`f/${a}/${String(cl(Math.round(i),0,N[a]-1)+1).padStart(5,'0')}.jpg`;
// hangi anda hangi klip karesi
function lst(t){const L=[];if(t<Z.sun)L.push(['teyze',Math.abs(t)*25]);else if(t<Z.fay)L.push(['sunucu',(t-Z.sun)*25]);else if(t<Z.hab)L.push(['fayans',(t-Z.fay)*25]);
 else if(t<Z.gaz)L.push(['teyze',30+(t-Z.hab)*21]);else if(t<Z.mut);else if(t<Z.dok)L.push(['mutfak',(t-Z.mut)*25]);else if(t<Z.mu2)L.push(['doktor',(t-Z.dok)*25+20],['mutfak',(Z.dok-Z.mut)*25]);
 else if(t<Z.fa2)L.push(['mutfak',N.mutfak-1-(Z.fa2-t)*25]);else if(t<Z.kul)L.push(['fayans',15+(t-Z.fa2)*25]);if(t>=Z.kor-.4&&t<Z.J+.6)L.push(['koridor',(t-Z.kor-.3)*25]);return L.map(([a,i])=>[a,yol(a,Math.max(0,i))])}
const map=t=>{if(t>=Z.rew&&t<Z.mut){const x=(t-Z.rew)/(Z.mut-Z.rew);return lerp(Z.rew-.05,.4,x*x*(3-2*x))}return t};
window.hazirla=async t=>{const L=lst(map(t)).map(x=>x[1]);const q=Q.length?[...new Set(Q.filter(x=>Math.abs(x[0]-t)<.6||x[0]<=t).slice(-3).map(x=>`app/f${String(x[1]).padStart(3,'0')}.jpg`))]:[];
 for(const k in IM)if(!L.includes(k)&&!k.startsWith('app'))delete IM[k];
 await Promise.all([...L,...(t>Z.kul-1&&t<Z.kor+1?q:[])].map(async y=>{if(!IM[y]){const m=new Image();m.src=y;await m.decode();IM[y]=m}}))};
// altyazılar: [yazı, üst, punto, a, b]
const C=[['Gülünce yer kayıyor diyorum,',1108,79,.15,1.62],['kimse inanmıyor kızım!',1098,92,1.7,3.35],['Vallahi kayıyor!',1092,104,3.45,4.75],
 ['Hanımefendi!',1092,108,Z.sun+.02,Z.sun+.92],['Bakın, size açık açık söylüyorum...',1052,84,Z.sun+.96,Z.sun+3.14],['Böyle bir doktor aslında yok!',1098,86,Z.sun+3.18,Z.sun+5.2],['Reji!',1092,108,Z.sun+5.24,Z.fay],
 ['Fayansları gösterin bana!',1098,92,Z.fay+.04,Z.fay+1.6],
 ['Fayans ustaları şaşkın!',1300,104,Z.gaz+.75,Z.rew-.05],['Üç ay önce...',1210,112,Z.mut+.55,Z.dok-.1],
 ['Herkes yok dedi.',360,92,Z.kul+.35,33.85],['Peki ya o adam gerçekse?',360,88,34.05,Z.cht+.1],
 ['Üç aydır Kulis’te başka kadınlarla<br>perde açıyormuş!',1342,70,Z.kor+2.45,Z.J-.1],
 ['Kayan fayanslardan<br>Kulis sorumlu değildir.',900,92,Z.J+1.5,Z.J+6.0],['Herkesin bir kulisi var.',930,84,Z.J+6.3,99]];
$('caps').innerHTML=C.map((q,i)=>`<div class="cap" id="k${i}" style="top:${q[1]}px;font-size:${q[2]}px">${q[0]}</div>`).join('');
const sig=(e,w)=>{const k=Math.min(1.1,w/e.offsetWidth);e.style.transform=`scaleX(${k})`};
function perde(g,a,o,t){if(a<=0)return;g.save();g.globalAlpha=a;const top=120,bot=1935,sw=Math.sin(t*1.3)*6;
 for(const d of [-1,1]){const wH=lerp(560,-40,o),F=9;if(wH<=0)continue;for(let f=F-1;f>=0;f--){const x0=f/F,x1=(f+1)/F,px=u=>d<0?u*wH:1080-u*wH,S=26;g.beginPath();
  for(let s=0;s<=S;s++){const y=lerp(top,bot,s/S),q=(o*Math.sin(Math.PI*s/S*.9)*90+sw*s/S)*x0;g.lineTo(px(x0)+(d<0?-1:1)*q,y)}for(let s=S;s>=0;s--){const y=lerp(top,bot,s/S),q=(o*Math.sin(Math.PI*s/S*.9)*90+sw*s/S)*x1;g.lineTo(px(x1)+(d<0?-1:1)*q,y)}
  g.closePath();const r=g.createLinearGradient(px(x0),0,px(x1),0);r.addColorStop(0,'#3A0A14');r.addColorStop(.45,'#8E1E2C');r.addColorStop(.6,'#AE2E3C');r.addColorStop(1,'#3A0A14');g.fillStyle=r;g.fill()}}
 const uy=lerp(0,-260,ss(.35,1,o));g.translate(0,uy);const v=g.createLinearGradient(0,top-40,0,top+90);v.addColorStop(0,'#2A0610');v.addColorStop(1,'#7A1824');g.fillStyle=v;g.beginPath();g.moveTo(0,-20);g.lineTo(1080,-20);g.lineTo(1080,top+60);for(let i=12;i>=0;i--){const x=i*90;g.quadraticCurveTo(x+45,top+115,x,top+60)}g.closePath();g.fill();g.fillStyle='rgba(255,200,120,.6)';g.fillRect(0,top+52,1080,4);g.restore()}
const ciz=(g,m,x,y,w,h,z=1,ox=.5,oy=.45)=>{if(m)g.drawImage(m,x-w*(z-1)*ox,y-h*(z-1)*oy,w*z,h*z)};
function sahne(t){
 const L=Object.fromEntries(lst(t).map(([a,y])=>[a,IM[y]])),v=(i,b)=>$(i).style.display=b?'block':'none';
 const tv=t<Z.hab;v('tv',tv);v('hb',t>=Z.hab&&t<Z.gaz);v('gz',t>=Z.gaz&&t<Z.mut);v('dk',t>=Z.dok&&t<Z.mu2);v('kl',t>=Z.kul&&t<Z.kor+.05);v('bu',t>=Z.kor+1&&t<Z.J+.6);
 c.fillStyle='#07050a';c.fillRect(0,0,1080,1920);
 if(t<Z.sun)ciz(c,L.teyze,0,0,1080,1920,1+.05*t/Z.sun+.05*ss(4.5,5.7,t),.42,.42);
 else if(t<Z.fay){const m=L.sunucu;if(m)ciz(c,m,0,0,1080,1080*m.height/m.width,1+.045*(t-Z.sun)/5.8,.5,.4)}
 else if(t<Z.hab)ciz(c,L.fayans,0,-120,1080,1920,1+.04*(t-Z.fay)/2.7);
 else if(t>=Z.mut&&t<Z.dok)ciz(c,L.mutfak,0,0,1080,1920);
 else if(t>=Z.mu2&&t<Z.fa2)ciz(c,L.mutfak,0,0,1080,1920,1.12+.05*(t-Z.mu2),.5,.38);
 else if(t>=Z.fa2&&t<Z.kul)ciz(c,L.fayans,0,0,1080,1920,1.1);
 if(tv){let e='ÜÇ AYDIR BU DOKTORU ARIYOR',b='“GÜLÜNCE YER KAYIYOR!”',g=0;if(t>=Z.fay){e='REJİDEN CANLI GÖRÜNTÜ';b='FAYANSLAR KAYIYOR!';g=Z.fay}else if(t>=Z.sun+3.2){e='STÜDYO BUZ KESTİ';b='“BÖYLE BİR DOKTOR YOK!”';g=Z.sun+3.2}else if(t>=Z.sun){e='SUNUCU DAYANAMADI';b='CANLI YAYINDA GERGİN AN!';g=Z.sun}
  if($('et').textContent!=e){$('et').textContent=e;$('ba').textContent=b;sig($('ba'),955)}const k=g?eo((t-g)/.35):1;$('ba').parentNode.style.clipPath=`inset(0 ${(1-k)*100}% 0 0)`;$('nok').style.opacity=(t%1)<.6?1:.25;$('saat').textContent=t<Z.fay?'15:42':'15:43';$('ky').style.left=(60-t*150)+'px'}
 if(t>=Z.hab&&t<Z.gaz){const q=t-Z.hab;const m=L.teyze;if(m)c1.drawImage(m,250,600,600,600,0,0,454,454);$('pr').style.left=((q*700)%1700-300)+'px';$('ky2').style.left=(60-q*170)+'px';$('soru').style.opacity=.55+.45*Math.sin(q*5);
  const h=document.querySelectorAll('#hb .bs,#hb .cer,#hb .ad');h.forEach((e,i)=>{const k=eo((q-.12*i)/.5);e.style.transform=i==0?`translateY(${(1-k)*60}px)`:`translateX(${(1-k)*(e.style.left?-520:520)}px)`;e.style.opacity=i==0?k:1})}
 if(t>=Z.gaz&&t<Z.mut){[[0,.05,-9,-46,-6],[1,.72,7.5,44,34],[2,1.4,-1.5,0,46]].forEach(([i,a,r,x,y])=>{const q=(t-Z.gaz-a)/.26,k=q<=0?0:q>=1?1:q*q,e=$('g'+i);e.style.opacity=q>0?cl(q*3):0;const o=q>1?Math.exp(-(q-1)*3)*Math.sin((q-1)*7)*.006:0;e.style.transform=`translate(${x}px,${y-(1-k)*260}px) rotate(${r+(1-k)*(i%2?16:-16)}deg) scale(${[.94,.92,.87][i]+(1-k)*.75+o})`;e.style.filter=`blur(${(1-k)*5}px)`})}
 if(t>=Z.dok&&t<Z.mu2){c.save();c.filter='blur(26px) brightness(.5)';ciz(c,L.mutfak,0,0,1080,1920,1.1);c.restore();const q=t-Z.dok,k=eo(q/.45);if(L.doktor)c2.drawImage(L.doktor,0,0,680,1209);$('dt').style.transform=`translateY(${(1-k)*220}px) rotate(${-2.5+q*.9}deg) scale(${.94+.03*q})`;$('dt').style.opacity=cl(q/.2)}
 if(t>=Z.kul&&t<Z.kor+.05){let i=0;while(i+1<Q.length&&Q[i+1][0]<=t)i++;const src=n=>`app/f${String(n).padStart(3,'0')}.jpg`,A=src(Q[i][1]);if(!$('pa').src.endsWith(A))$('pa').src=A;const nx=Q[i+1],B=nx&&!nx[2]&&nx[1]<3?eo((t-nx[0]+.3)/.3):0;if(B>0){if(!$('pb').src.endsWith(src(nx[1])))$('pb').src=src(nx[1]);$('pb').style.opacity=B}else $('pb').style.opacity=0;
  const s=2.1,W=390*s,H=844*s;const gl=Q.find(x=>x[2]=='gel')[0];let T=lerp(-150,-255,ss(33.7,34.4,t));T=lerp(T,330,ss(Z.cht-.35,Z.cht+.25,t));T=lerp(T,-205,ss(gl+.1,gl+.75,t));T=lerp(T,-205,ss(Z.per-.1,Z.per+.6,t));const k=eo((t-Z.kul)/.6);
  const z=1+.05*ss(Z.per+.2,Z.per+1.4,t);$('ph').style.cssText=`left:${540-W/2}px;top:${T}px;width:${W}px;height:${H}px;border-radius:92px;transform-origin:50% ${(620*s)}px;opacity:${k};transform:translateY(${(1-k)*70}px) scale(${z})`;
  $('scr').style.opacity=t<Z.cht+.2?ss(Z.kul+.1,Z.kul+.5,t)*(1-ss(Z.cht-.3,Z.cht,t)):0;
  const tx=540-W/2+250.4*s,ty=-205+620.6*s,p=ss(TAP-.75,TAP-.1,t);$('tap').style.left=$('ring').style.left=lerp(900,540+(tx-540)*z,p)+'px';$('tap').style.top=$('ring').style.top=lerp(1500,ty,p)+'px';$('tap').style.opacity=cl((t-TAP+.8)/.2)*(1-ss(TAP+.2,TAP+.5,t));$('tap').style.transform=`scale(${1-.16*Math.sin(Math.PI*cl((t-TAP+.1)/.28))})`;$('ring').style.opacity=t>TAP?1-cl((t-TAP)/.5):0;$('ring').style.transform=`scale(${1+cl((t-TAP)/.5)*1.2})`}
 fx.clearRect(0,0,1080,1920);
 if(t>=Z.kor-.6&&t<Z.kor+1.9){const a=ss(Z.kor-.6,Z.kor-.1,t),o=ss(Z.kor+.1,Z.kor+1.6,t);perde(fx,a,o,t)}
 if(t>=Z.kor&&t<Z.J+.6){ciz(c,L.koridor,0,0,1080,1920,1+.05*(t-Z.kor)/6,.5,.42);const g=c.createLinearGradient(0,1000,0,1920);g.addColorStop(0,'rgba(6,8,18,0)');g.addColorStop(.5,'rgba(6,8,18,.62)');g.addColorStop(1,'rgba(6,8,18,.85)');c.fillStyle=g;c.fillRect(0,1000,1080,920)}
 if(t>=Z.kor+1){const k=eo((t-Z.kor-1)/.35),e=$('bu');if(!e.dataset.s){e.dataset.s=1;sig($('bs2'),955)}e.children[1].style.clipPath=`inset(0 ${(1-k)*100}% 0 0)`;e.children[0].style.transform=`translateX(${(1-k)*-400}px)`}
 $('kr').style.opacity=ss(Z.J-.1,Z.J+.9,t);
 $('lg').style.opacity=ss(Z.J+1.15,Z.J+1.95,t);$('u1').style.opacity=ss(Z.J+2.6,Z.J+3.3,t);$('u2').style.opacity=ss(Z.J+2.9,Z.J+3.6,t);
}
function vhs(t,g){vc.clearRect(0,0,1080,1920);if(g<=0)return;const n=Math.floor(t*30);
 vc.fillStyle=`rgba(0,0,0,${.2*g})`;for(let y=0;y<1920;y+=6)vc.fillRect(0,y,1080,2);
 for(let b=0;b<5;b++){const y=((rnd(b+3)*1920+t*(900+b*260))%2100)-90,h=26+rnd(n+b)*70;vc.fillStyle=`rgba(235,240,255,${.16*g})`;vc.fillRect(0,y,1080,h);for(let k=0;k<70;k++){vc.fillStyle=`rgba(255,255,255,${(.25+rnd(n*7+k+b*91)*.6)*g})`;vc.fillRect(rnd(n*13+k*3+b)*1080,y+rnd(n*5+k*11+b)*h,20+rnd(k+n)*120,3)}}
 vc.fillStyle=`rgba(60,120,255,${.07*g})`;vc.fillRect(0,0,1080,1920);
 vc.globalAlpha=g;vc.font='700 92px "DejaVu Sans Mono"';vc.fillStyle='#fff';vc.shadowColor='#000';vc.shadowBlur=16;vc.shadowBlur=0;vc.fillStyle='rgba(10,12,60,.82)';vc.fillRect(50,1106,560,132);vc.fillStyle='#fff';vc.fillText('◀◀ GERİ',78,1204);vc.shadowBlur=0;vc.globalAlpha=1}
const fSVG=document.createElementNS('http://www.w3.org/2000/svg','svg');fSVG.setAttribute('width',0);fSVG.setAttribute('height',0);document.body.appendChild(fSVG);
window.frame=t=>{const r=t>=Z.rew&&t<Z.mut,m=map(t);sahne(m);
 const g=r?Math.min(1,(t-Z.rew)/.12):t>=Z.mut&&t<Z.mut+.45?1-(t-Z.mut)/.45:0;$('vh').style.display=g>0?'block':'none';vhs(t,g);
 const n=Math.floor(t*30);for(const i of ['cv','tv','hb','gz','dk','kl','fx','bu','caps'])$(i).style.filter='';document.body.style.setProperty('--x','0');
 const ky=r?(rnd(n)-.5)*26*g:0;for(const i of ['cv','tv','hb','gz'])$(i).style.transform=ky?`translateX(${ky}px)`:'';
 let so=0,sy=0;C.forEach((q,i)=>{const a=ss(q[3],q[3]+(q[4]>90||q[3]>Z.J?.7:.14),m),b=q[4]>90?1:1-ss(q[4]-.12,q[4],m);const e=$('k'+i);const w=r?0:1;e.style.opacity=a*b*w;e.style.transform=`translateY(${(1-a)*14}px)`;const sk=(m<Z.rew||i==9)&&a*b*w;if(sk>so){so=sk;sy=q[1]+e.offsetHeight/2-190}});$('sk').style.opacity=so*(m<Z.rew?1:.8);$('sk').style.top=sy+'px'};

// program açılışı: t = -AC .. 0
const AC=1.8,kn=$('kn').getContext('2d'),eskiF=window.frame;
window.frame=t=>{eskiF(t);const a=$('ac'),on=t<0;a.style.display=on?'block':'none';$('kn').style.display='none';if(!on)return;const q=t+AC,x=cl((q-1.42)/.38),e=x*x*x;
 a.style.transform=`translateY(${-1990*e}px)`;const k=eo(q/.9);a.children[0].style.transform=`translateX(${q*60}px)`;a.children[1].style.transform=`rotate(-3deg) scale(${.9+.1*k+.02*q})`;a.children[2].style.transform='rotate(-3deg)';
 const b=eo((q-.3)/.45);a.children[3].style.transform=`translateX(${(1-b)*-1080}px)`;a.children[4].style.transform=`translateX(${(1-b)*1080}px)`;
 const n=1-ss(.1,.32,q);if(n>0){$('kn').style.display='block';$('kn').style.opacity=n;const d=kn.createImageData(180,320);let s=Math.floor(q*25)*7919+17;for(let i=0;i<d.data.length;i+=4){s=(s*1103515245+12345)&0x7fffffff;const v=40+(s>>16)%150;d.data[i]=v;d.data[i+1]=v;d.data[i+2]=v+14;d.data[i+3]=255}kn.putImageData(d,0,0)}};
