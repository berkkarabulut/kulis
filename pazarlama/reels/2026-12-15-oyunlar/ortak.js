const $=id=>document.getElementById(id),cl=(x,a,b)=>Math.max(a,Math.min(b,x));
const ease=x=>{x=cl(x,0,1);return x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2};
// yumuşak giriş-çıkış (patlama/zıplama yok)
function g(el,t,a,b,d=.6,dy=30,dx=0){if(typeof el==="string")el=$(el);if(t<a-.01||t>b+.01){el.style.opacity=0;return 0}const i=ease((t-a)/d),o=1-ease((t-(b-d))/d),v=Math.min(i,o);el.style.opacity=v;el.style.transform=`translate(${(1-i)*dx}px,${(1-i)*dy}px)`;return v}
// ekran görüntüsü telefonu: x,y,w; kırp = görünen css yüksekliği (844 tam ekran)
function telHTML(id,src,x,y,w,kirp=844){const h=Math.round(w*kirp/390);return `<div class="tel" id="${id}" style="left:${x}px;top:${y}px;width:${w}px;height:${h}px"><img src="${src}"></div>`}
// arka plan: koyu mor, yavaş dolaşan yumuşak ışık lekeleri
function zemin(cx,t,renk=["#7B4DFF","#FF6FA0","#2FBF97"]){cx.fillStyle="#140C26";cx.fillRect(0,0,1080,1920);
  renk.forEach((c,k)=>{const x=540+330*Math.sin(t*.23+k*2.1),y=900+520*Math.cos(t*.17+k*1.7),r=620;const gr=cx.createRadialGradient(x,y,0,x,y,r);gr.addColorStop(0,c+"55");gr.addColorStop(1,c+"00");cx.fillStyle=gr;cx.fillRect(0,0,1080,1920)});
  const v=cx.createLinearGradient(0,0,0,1920);v.addColorStop(0,"rgba(10,6,20,.55)");v.addColorStop(.25,"rgba(10,6,20,0)");v.addColorStop(.75,"rgba(10,6,20,0)");v.addColorStop(1,"rgba(10,6,20,.7)");cx.fillStyle=v;cx.fillRect(0,0,1080,1920)}
// kapanış: J = jingle başı, fısıltı J+8.2
function kapanisHTML(baslik,cipler,not){return `<div class="k" id="z1" style="top:370px"><div id="logo"><img src="../logo.svg"></div></div>
<div class="k" id="z2" style="top:590px"><div class="bas" style="font-size:100px">${baslik}</div></div>
<div class="k" id="z3" style="top:850px">${cipler.map(c=>`<span class="cip">${c}</span>`).join("")}</div>
<div class="k" id="z4" style="top:1070px"><span class="hap">kulistr.com</span></div>
<div class="k" id="z5" style="top:1210px"><div class="bas" style="font-size:78px;color:#FFFFFF">Herkesin bir<br>kulisi var.</div></div>
${not?`<div class="k" id="z6" style="top:1445px"><div class="not">${not}</div></div>`:""}`}
function kapanis(t,J){g("z1",t,J,99,.8,24);g("z2",t,J+.4,99,.8,24);g("z3",t,J+1.4,99,.8,16);g("z4",t,J+2.6,99,.8,16);if($("z6"))g("z6",t,J+3.6,99,.8,10);g("z5",t,J+8.2,99,.9,16)}
