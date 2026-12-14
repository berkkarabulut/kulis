const $=id=>document.getElementById(id),cl=(x,a,b)=>Math.max(a,Math.min(b,x));
const ease=x=>{x=cl(x,0,1);return x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2};
const eo=x=>{x=cl(x,0,1);return 1-Math.pow(1-x,3)};
function g(el,t,a,b,d=.55,dy=36,dx=0){if(typeof el==="string")el=$(el);if(t<a-.01||t>b+.01){el.style.opacity=0;return 0}const i=ease((t-a)/d),o=1-ease((t-(b-d))/d),v=Math.min(i,o);el.style.opacity=v;el.style.transform=`translate(${(1-i)*dx}px,${(1-i)*dy}px)`;return v}
let _r=7;const rnd=()=>{_r=(_r*16807)%2147483647;return _r/2147483647};
// kapanış: J = jingle başlangıcı. Fısıltı J+8.2'de, yazı onunla birlikte
function kapanisHTML(baslik,cipler,not){return `<div class="k" id="z1" style="top:380px"><div id="logo"><img src="../logo.svg"></div></div>
<div class="k" id="z2" style="top:600px"><div class="bas" style="font-size:104px">${baslik}</div></div>
<div class="k" id="z3" style="top:850px">${cipler.map(c=>`<span class="cip">${c}</span>`).join("")}</div>
<div class="k" id="z4" style="top:1060px"><span class="hap">kulistr.com/astrolog</span></div>
<div class="k" id="z5" style="top:1190px"><div class="bas" style="font-size:84px;color:#FFD9C9">Herkesin bir<br>kulisi var.</div></div>
<div class="k" id="z6" style="top:1440px"><div class="not">${not||"Yorumlar eğlence amaçlıdır."}</div></div>`}
function kapanis(t,J){g("z1",t,J,99,.8,30);g("z2",t,J+.4,99,.8,30);g("z3",t,J+1.4,99,.8,20);g("z4",t,J+2.6,99,.8,20);g("z6",t,J+3.6,99,.8,10);g("z5",t,J+8.2,99,.9,20)}
// yıldızlı gece + sahne ışığı + yan perdeler
const YS=[];for(let i=0;i<160;i++)YS.push({x:rnd()*1080,y:rnd()*1920,s:.6+rnd()*2.2,w:rnd()*6.28,h:.6+rnd()*1.6});
function gece(cx,t,opt={}){cx.clearRect(0,0,1080,1920);for(const f of YS){cx.globalAlpha=(opt.yildiz??1)*(.25+.55*(.5+.5*Math.sin(t*f.h+f.w)));cx.fillStyle="#fff";cx.beginPath();cx.arc(f.x,f.y,f.s,0,6.283);cx.fill()}cx.globalAlpha=1;
  if(opt.isik!==false){const sp=cx.createRadialGradient(540,-200,40,540,700,1100);sp.addColorStop(0,"rgba(255,220,200,.10)");sp.addColorStop(1,"rgba(0,0,0,0)");cx.fillStyle=sp;cx.beginPath();cx.moveTo(380,-50);cx.lineTo(700,-50);cx.lineTo(1000,1600);cx.lineTo(80,1600);cx.closePath();cx.fill()}
  if(opt.perde!==false)for(const s of [-1,1]){const x0=s<0?0:1080;const gr=cx.createLinearGradient(x0,0,x0-s*120,0);gr.addColorStop(0,"rgba(120,22,40,.85)");gr.addColorStop(1,"rgba(120,22,40,0)");cx.fillStyle=gr;cx.fillRect(s<0?0:960,0,120,1920)}}
const GL={koc:"♈",boga:"♉",ikizler:"♊",yengec:"♋",aslan:"♌",basak:"♍",terazi:"♎",akrep:"♏",yay:"♐",oglak:"♑",kova:"♒",balik:"♓"};
const BA={koc:"Koç",boga:"Boğa",ikizler:"İkizler",yengec:"Yengeç",aslan:"Aslan",basak:"Başak",terazi:"Terazi",akrep:"Akrep",yay:"Yay",oglak:"Oğlak",kova:"Kova",balik:"Balık"};
const BZ=Object.keys(GL);const gl=z=>GL[z]+"︎";
