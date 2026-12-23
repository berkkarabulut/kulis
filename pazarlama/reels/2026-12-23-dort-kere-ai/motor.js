// Bölüm 2 ustası: ortak sahne motoru. window.CFG her videonun kendi html'inde tanımlı.
const $=id=>document.getElementById(id);
const C=x=>Math.max(0,Math.min(1,x)),O=(t,a,b)=>C((t-a)/(b-a));
const eio=x=>x<.5?2*x*x:1-Math.pow(-2*x+2,2)/2,eo=x=>1-Math.pow(1-x,3);
const win=(t,a,b,f=.5)=>Math.min(O(t,a,a+f),1-O(t,b-f,b));
const lerp=(a,b,x)=>a+(b-a)*x;
function rnd(i){const x=Math.sin(i*127.1+311.7)*43758.5453;return x-Math.floor(x)}
const K=CFG;K.lock=K.lock||{date:"",time:"",ntf:[],until:-5};
document.body.insertAdjacentHTML("beforeend",`
<canvas id="bg" width="1080" height="1920"></canvas>
<div id="lock"><div id="lkDate">${K.lock.date}</div><div id="lkTime">${K.lock.time}</div></div>
${K.lock.ntf.map((n,i)=>`<div class="nt" id="n${i}" style="top:${n.top}px"><div class="ic"><img src="logo.svg"></div><div class="tx"><div class="h"><span>KULİS</span><span>${n.ago}</span></div><div class="t">${n.title}</div><div class="b">${n.body}</div></div></div>`).join("")}
<div id="phone"><img id="pa"><img id="pb" style="opacity:0"><div id="blur"></div><div id="vurgu"></div></div>
<canvas id="fx" width="1080" height="1920"></canvas><div id="scrim"></div>
<div id="band"></div>
${K.caps.map((c,i)=>`<div class="${c.sub?"sub":"cap"}" id="c${i}" style="top:${c.top}px;${c.size?`font-size:${c.size}px;`:""}${c.koyu?"filter:drop-shadow(0 0 30px rgba(20,0,6,.95)) drop-shadow(0 4px 14px rgba(0,0,0,.9));":""}">${c.text}</div>`).join("")}
<div id="tag"></div>
<div class="chk" id="k1" style="top:640px"><b>✓</b>Gerçek adın kimseye görünmez</div>
<div class="chk" id="k2" style="top:715px"><b>✓</b>Kimin yazacağına sen karar verirsin</div>
<div class="chk" id="k3" style="top:790px"><b>✓</b>Şimdilik her şey ücretsiz</div>
<div id="logo"><img src="logo.svg"></div>
<div class="pill" id="url" style="top:1135px">App Store ve Google Play'de</div>
<div class="sub" id="url2" style="top:1235px;font-size:36px;letter-spacing:1px">kulistr.com</div>
<div class="cap" id="motto" style="top:640px;font-size:80px">Herkesin bir kulisi var.</div>
<div id="tap"></div><div id="ring"></div><div id="fade"></div>`);
const SEQ=K.seq;SEQ.forEach(s=>{new Image().src=s[1]});
const ctx=$("bg").getContext("2d"),fx=$("fx").getContext("2d");
function sky(t){
  const g=ctx.createLinearGradient(0,0,0,1920);g.addColorStop(0,K.bgTop||"#0B1220");g.addColorStop(1,K.bgBot||"#1A1230");ctx.fillStyle=g;ctx.fillRect(0,0,1080,1920);
  const w=ctx.createRadialGradient(540,1050,0,540,1050,950);w.addColorStop(0,"rgba(255,138,101,.09)");w.addColorStop(1,"rgba(255,138,101,0)");ctx.fillStyle=w;ctx.fillRect(0,0,1080,1920);
  for(let i=0;i<110;i++){const x=rnd(i)*1080,y=rnd(i+.5)*1700,tw=.55+.45*Math.sin(t*1.3+i*2.1),a=(.15+rnd(i+.9)*.45)*tw;
    ctx.fillStyle=`rgba(240,236,255,${a})`;ctx.beginPath();ctx.arc(x+Math.sin(t*.05+i)*3,y,1+rnd(i+.2)*2.2,0,7);ctx.fill()}
  // yavaş süzülen toz
  for(let i=0;i<26;i++){const x=(rnd(i+3)*1080+t*(8+rnd(i)*10))%1080,y=(rnd(i+7)*1920-t*(14+rnd(i+1)*12)+1920*4)%1920;
    ctx.fillStyle=`rgba(255,214,190,${.05+rnd(i+5)*.08})`;ctx.beginPath();ctx.arc(x,y,2+rnd(i+9)*3,0,7);ctx.fill()}
  const v=ctx.createRadialGradient(540,960,520,540,960,1250);v.addColorStop(0,"rgba(0,0,0,0)");v.addColorStop(1,"rgba(0,0,0,.6)");ctx.fillStyle=v;ctx.fillRect(0,0,1080,1920);
}
// kadife perde: o=0 kapalı, 1 açık. a = görünürlük
function curtain(c,a,o,t){
  if(a<=0)return;c.save();c.globalAlpha=a;
  const sp=c.createRadialGradient(540,1000,0,540,1000,760);sp.addColorStop(0,"rgba(255,214,170,.28)");sp.addColorStop(1,"rgba(255,214,170,0)");c.fillStyle=sp;c.fillRect(0,0,1080,1920);
  const top=170,bot=window.PERDE_ALT||1760,sway=Math.sin(t*1.3)*6;
  const side=dir=>{const wH=lerp(560,150,o);const folds=9;
    for(let f=folds-1;f>=0;f--){const x0=f/folds,x1=(f+1)/folds;const px=u=>dir<0?u*wH:1080-u*wH;
      c.beginPath();const S=26;
      for(let s=0;s<=S;s++){const y=lerp(top,bot,s/S);const g=(o*Math.sin(Math.PI*s/S*.9)*70+sway*s/S)*x0;c.lineTo(px(x0)+(dir<0?-1:1)*g,y)}
      for(let s=S;s>=0;s--){const y=lerp(top,bot,s/S);const g=(o*Math.sin(Math.PI*s/S*.9)*70+sway*s/S)*x1;c.lineTo(px(x1)+(dir<0?-1:1)*g,y)}
      c.closePath();const gr=c.createLinearGradient(px(x0),0,px(x1),0);
      gr.addColorStop(0,"#3A0A14");gr.addColorStop(.45,"#8E1E2C");gr.addColorStop(.6,"#AE2E3C");gr.addColorStop(1,"#3A0A14");c.fillStyle=gr;c.fill()}
    const sh=c.createLinearGradient(0,bot-280,0,bot);sh.addColorStop(0,"rgba(0,0,0,0)");sh.addColorStop(1,"rgba(0,0,0,.5)");c.fillStyle=sh;const w2=window.PERDE_ALT?lerp(545,140,o):lerp(560,220,o);c.fillRect(dir<0?0:1080-w2,bot-280,w2,280)};
  side(-1);side(1);
  const vg=c.createLinearGradient(0,top-40,0,top+90);vg.addColorStop(0,"#2A0610");vg.addColorStop(1,"#7A1824");c.fillStyle=vg;
  c.beginPath();c.moveTo(0,0);c.lineTo(1080,0);c.lineTo(1080,top+60);for(let i=12;i>=0;i--){const x=i*90;c.quadraticCurveTo(x+45,top+115,x,top+60)}c.closePath();c.fill();
  c.fillStyle="rgba(255,200,120,.6)";c.fillRect(0,top+52,1080,4);
  // spot ışığında toz
  for(let i=0;i<30;i++){const x=380+rnd(i)*320+Math.sin(t*.4+i)*20,y=(rnd(i+2)*1300+300-t*20+1300*5)%1300+300;c.fillStyle=`rgba(255,230,200,${.12*rnd(i+4)})`;c.beginPath();c.arc(x,y,2,0,7);c.fill()}
  c.restore();
}
function setCap(i,t){const c=K.caps[i],e=$("c"+i);const o=win(t,c.a,c.b,.55);e.style.opacity=o;e.style.transform=`translateY(${(1-eo(O(t,c.a,c.a+.8)))*(c.sub?14:24)}px)`;if(!c.koyu)e.style.filter=`blur(${(1-eo(O(t,c.a,c.a+.6)))*6}px)`}
function phoneAt(t){for(const p of K.phone){if(t>=p.a&&t<p.b){const v=eo(O(t,p.a,p.a+.6))*(1-O(t,p.b-.6,p.b));
  let T=p.T,S=p.S;if(p.to&&t>p.to.t){const m=eio(O(t,p.to.t,p.to.t+1));T=lerp(p.T,p.to.T,m);S=lerp(p.S,p.to.S,m)}
  T+=(1-eo(O(t,p.a,p.a+.8)))*60;return{v,T,S}}}return{v:0,T:480,S:.92}}
const PX=(x,S)=>540+(x*640/390-320)*S,PY=(y,T,S)=>T+y*640/390*S;
function seqAt(t){let i=0;while(i+1<SEQ.length&&SEQ[i+1][0]<=t)i++;return i}
window.frame=function(t){
  sky(t);fx.clearRect(0,0,1080,1920);
  if(K.drawBG)K.drawBG(ctx,t);
  // kilit ekranı
  const lk=1-O(t,K.lock.until-.7,K.lock.until);$("lock").style.opacity=lk;
  K.lock.ntf.forEach((n,i)=>{const k=eo(O(t,n.t,n.t+.9)),e=$("n"+i);e.style.opacity=k*lk;e.style.transform=`translateY(${(1-k)*-36}px)`;e.style.filter=`blur(${O(t,K.lock.until-.8,K.lock.until)*10}px)`});
  // telefon
  const P=phoneAt(t),ph=$("phone");let dv=0;for(const [a,b] of (K.dim||[]))dv=Math.max(dv,win(t,a,b,.55));dv=eio(dv);
  let Sx=P.S,Ty=P.T,dx=0,zv=0;const Z=K.zoom;
  if(Z&&t>Z.a-.1&&t<Z.b+.1){zv=eio(Math.min(O(t,Z.a,Z.a+1.0),1-O(t,Z.b-1.0,Z.b)));const S2=P.S*Z.z;
    Sx=lerp(P.S,S2,zv);Ty=lerp(P.T,820-Z.cy*640/390*S2,zv);dx=lerp(0,-(Z.cx*640/390-320)*S2,zv);
    const v=$("vurgu"),s=640/390,r=Z.r;v.style.cssText=`left:${r[0]*s}px;top:${r[1]*s}px;width:${r[2]*s}px;height:${r[3]*s}px;opacity:${eio(O(t,Z.a+.8,Z.a+1.4))*(1-O(t,Z.b-1.1,Z.b-.6))}`}
  else $("vurgu").style.opacity=0;
  ph.style.opacity=P.v;ph.style.top=Ty+"px";ph.style.transform=`translateX(${dx}px) scale(${Sx*(1-.05*dv)})`;ph.style.boxShadow=zv>0?`0 0 0 12px #161B28,0 0 0 14px #2A3142,0 40px 120px rgba(0,0,0,.7),0 0 ${140+80*zv}px rgba(255,138,101,${.10+.15*zv})`:"";ph.style.filter=dv>0?`brightness(${1-.7*dv}) blur(${dv*6}px)`:"none";$("scrim").style.opacity=dv*P.v;
  const i=seqAt(t),pa=$("pa"),pb=$("pb");const A=SEQ[i][1];if(!pa.src.endsWith(A))pa.src=A;
  const nx=SEQ[i+1];if(nx&&nx[2]&&t>nx[0]-.3){if(!pb.src.endsWith(nx[1]))pb.src=nx[1];pb.style.opacity=eio(O(t,nx[0]-.3,nx[0]))}else pb.style.opacity=0;
  // bulanık mesaj
  const bl=$("blur");if(K.blur&&t>=K.blur.t){const r=K.blur.r,s=640/390;bl.style.cssText=`left:${r[0]*s-8}px;top:${r[1]*s-8}px;width:${r[2]*s+16}px;height:${r[3]*s+16}px;opacity:${eo(O(t,K.blur.t,K.blur.t+.9))}`}else bl.style.opacity=0;
  $("band").style.opacity=0;
  // parmak
  let tp=null;for(const [a,x,y] of K.taps){if(t>a-.9&&t<a+.7){tp=[a,x,y];break}}
  const te=$("tap"),rg=$("ring");
  if(tp){const [a,x,y]=tp;const m=eio(O(t,a-.9,a-.15));const T0=!x&&!y&&window.EX0;const X=lerp(860,T0?T0[0]:PX(x,P.S),m),Y=lerp(1780,T0?T0[1]:PY(y,P.T,P.S),m);
    te.style.opacity=win(t,a-.9,a+.7,.25);te.style.left=X+"px";te.style.top=Y+"px";te.style.transform=`scale(${1-.14*Math.sin(Math.PI*O(t,a-.12,a+.15))})`;
    rg.style.opacity=(t>a?1:0)*(1-O(t,a,a+.6))*.9;rg.style.left=X+"px";rg.style.top=Y+"px";rg.style.transform=`scale(${1+O(t,a,a+.6)*1.3})`}
  else{te.style.opacity=0;rg.style.opacity=0}
  if(K.hover)K.hover(t,te,P,PX,PY);
  K.caps.forEach((c,i)=>setCap(i,t));
  if(K.tag){const g=K.tag.find(x=>t>=x.a&&t<x.b);const e=$("tag");if(g){e.textContent=g.t;e.style.opacity=win(t,g.a,g.b,.4)}else e.style.opacity=0}
  if(K.drawFX)K.drawFX(fx,t,curtain);
  // kapanış
  const Ca=K.close;
  ["k1","k2","k3"].forEach((k,j)=>{$(k).style.opacity=win(t,Ca+1.0+j*.45,Ca+7.2,.5);$(k).style.transform=`translateX(${(1-eo(O(t,Ca+1+j*.45,Ca+1.8+j*.45)))*-20}px)`});
  const lo=eo(O(t,Ca+2.6,Ca+3.5));$("logo").style.opacity=lo*(1-O(t,Ca+7.0,Ca+7.6));$("logo").style.transform=`translateY(${(1-lo)*20}px)`;
  $("url").style.opacity=eo(O(t,Ca+3.2,Ca+4.0))*(1-O(t,Ca+7.0,Ca+7.6));
  $("url2").style.opacity=$("url").style.opacity;const mo=$("motto");mo.style.opacity=win(t,Ca+7.6,K.dur-.2,.8);
  $("fade").style.opacity=O(t,K.dur-1.4,K.dur);
};
frame(0);
