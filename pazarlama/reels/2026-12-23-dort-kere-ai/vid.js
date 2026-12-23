// Yapay zekâ kliplerini kare kare sahneye basar. EX.klip kur4.py'den gelir; kareler f/<ad>/00001.jpg (30 fps, süresi ayarlanmış).
(function(){
const C=x=>Math.max(0,Math.min(1,x)),O=(t,a,b)=>C((t-a)/(b-a)),eio=x=>x<.5?2*x*x:1-Math.pow(-2*x+2,2)/2,eo=x=>1-Math.pow(1-x,3);
const S={};const no=(k,t)=>{let i=Math.round((t-k.a)*30);i=Math.max(0,Math.min(k.n-1,i));if(k.ters)i=k.n-1-i;return i+1},yol=(k,t)=>`f/${k.ad}/${String(no(k,t)).padStart(5,"0")}.jpg`;
window.hazirla=async t=>{const is=EX.klip.filter(k=>t>=k.a&&t<=k.b).map(k=>yol(k,t));for(const y in S)if(!is.includes(y))delete S[y];await Promise.all(is.map(async y=>{if(!S[y]){const m=new Image();m.src=y;await m.decode();S[y]=m}}))};
const kk=document.createElement("canvas");kk.width=270;kk.height=480;const kx=kk.getContext("2d");
CFG.drawBG=(c,t)=>{EX.klip.forEach(k=>{if(t<k.a||t>k.b)return;const m=S[yol(k,t)];if(!m)return;const al=k.gir?eio(O(t,k.a,k.a+k.gir)):1;c.save();c.globalAlpha=al;
  if(k.flu){const f=eio(O(t,k.a,k.a+1.1));kx.filter=`blur(${1+k.flu*f}px)`;kx.drawImage(m,-14,-25,298,530);c.imageSmoothingQuality="high";c.drawImage(kk,0,0,1080,1920);c.fillStyle=`rgba(7,9,20,${.58*f})`;c.fillRect(0,0,1080,1920)}
  else c.drawImage(m,0,0,1080,1920);
  const u=k.ust===undefined?.62:k.ust;let g=c.createLinearGradient(0,0,0,760);g.addColorStop(0,`rgba(6,8,18,${u})`);g.addColorStop(.55,`rgba(6,8,18,${u*.6})`);g.addColorStop(1,"rgba(6,8,18,0)");c.fillStyle=g;c.fillRect(0,0,1080,760);
  g=c.createLinearGradient(0,1240,0,1920);g.addColorStop(0,"rgba(6,8,18,0)");g.addColorStop(1,"rgba(6,8,18,.7)");c.fillStyle=g;c.fillRect(0,1240,1080,680);c.restore()})};
/* yazılıp silinen mesaj kutusu + itiraf kartı */
const Y=EX.yazi,I=EX.itiraf;
document.addEventListener("DOMContentLoaded",()=>{});
window.ekle=()=>{const d=document.createElement("div");d.innerHTML=`<div id="kutu"><span id="kt"></span><i id="imlec"></i></div>
 <div id="kart"><div class="ust"><img src="logo.svg"><b>ayisigi</b><span>şimdi</span></div><p>Gece ikide sana<br>yazıp yazıp siliyorum.</p></div>${I.yorum.map((y,i)=>`<div class="yrm" id="y${i}" style="top:${y.top}px"><b style="background:${y.renk}">${y.ad[0].toUpperCase()}</b><div><u>${y.ad}</u>${y.m}</div></div>`).join("")}`;
 document.body.insertBefore(d,document.getElementById("fade"))};
const eski=window.frame;
window.sar=()=>{const f=window.frame,$=i=>document.getElementById(i);window.frame=t=>{f(t);
  const o=eio(Math.min(O(t,Y.a,Y.a+.5),1-O(t,Y.b-.5,Y.b)));$("kutu").style.opacity=o;$("kutu").style.transform=`translateY(${(1-eo(O(t,Y.a,Y.a+.7)))*24}px)`;
  let s="",son=0;for(const [a,m] of Y.adim){if(t>=a){s=m;son=a}}$("kt").textContent=s;$("imlec").style.opacity=t-son<.35?1:(Math.sin(t*6.5)>-.1?1:0);
  const k=eio(Math.min(O(t,I.a,I.a+.7),1-O(t,I.b-.6,I.b)));$("kart").style.opacity=k;$("kart").style.transform=`translateY(${(1-eo(O(t,I.a,I.a+.9)))*30}px)`;
  I.yorum.forEach((y,i)=>{const e=$("y"+i),q=eio(Math.min(O(t,y.a,y.a+.6),1-O(t,I.b-.6,I.b)));e.style.opacity=q;e.style.transform=`translateY(${(1-eo(O(t,y.a,y.a+.8)))*26}px)`})}};
})();
