// Büyük telefon + kamera + parmak motoru (2026-12-15 v2)
// Telefon: x 220–860, y 480–1510. Ekran görüntüleri 390x844 css.
const PX=220,PY=480,PW=640,PH=1030,SK=PW/390;
let K=[],T=[],C=[];
function motor(k,t,c){K=k;T=t;C=c;
  const tel=document.createElement("div");tel.id="tel2";tel.style.cssText=`position:absolute;left:${PX}px;top:${PY}px;width:${PW}px;height:${PH}px;border-radius:56px;overflow:hidden;background:#0E0A18;box-shadow:0 0 0 3px rgba(255,255,255,.10),0 0 0 14px #07040D,0 40px 100px rgba(0,0,0,.6);opacity:0`;
  const ad=[...new Set(K.map(x=>x[1]))];
  tel.innerHTML=ad.map(a=>a.startsWith("#")?"":`<div class="ly" data-ad="${a}" style="position:absolute;left:0;top:0;width:390px;height:844px;transform-origin:0 0;opacity:0"><img src="../img/${a}.jpg" style="width:390px;height:844px;display:block"></div>`).join("");
  $("s").appendChild(tel);
  ad.filter(a=>a.startsWith("#")).forEach(a=>{const el=$(a.slice(1));el.classList.add("ly");el.dataset.ad=a;el.style.cssText+=";position:absolute;left:0;top:0;width:390px;height:844px;transform-origin:0 0;opacity:0;overflow:hidden";tel.appendChild(el)});
  const p=document.createElement("div");p.id="parmak";p.innerHTML=`<i></i><b></b>`;$("s").appendChild(p);
  const al=document.createElement("div");al.id="altyazi";$("s").appendChild(al);
}
function kamera(t){let i=0;for(let j=0;j<K.length;j++)if(t>=K[j][0])i=j;
  const c=K[i],o=i>0?K[i-1]:c,q=ease((t-c[0])/.8);
  return {fx:o[2]+(c[2]-o[2])*q,fy:o[3]+(c[3]-o[3])*q,z:o[4]+(c[4]-o[4])*q,i}}
const ekr=(cam,x,y)=>[PX+PW/2+(x-cam.fx)*SK*cam.z,PY+PH/2+(y-cam.fy)*SK*cam.z];
function telCiz(t,a,b){const tel=$("tel2");const v=t<a||t>b?0:Math.min(ease((t-a)/.8),1-ease((t-(b-.7))/.7));tel.style.opacity=v;tel.style.transform=`translateY(${(1-ease((t-a)/.8))*60}px)`;
  const cam=kamera(t);
  // katmanlar: geçerli ve bir önceki (çapraz geçiş .3 sn)
  const cur=K[cam.i],prev=cam.i>0?K[cam.i-1]:null,f=ease((t-cur[0])/.3);
  tel.querySelectorAll(".ly").forEach(el=>{const ad=el.dataset.ad;let op=0;if(ad===cur[1])op=prev&&prev[1]!==ad?f:1;else if(prev&&ad===prev[1])op=1;
    el.style.opacity=op;el.style.zIndex=ad===cur[1]?2:1;
    el.style.transform=`translate(${PW/2-cam.fx*SK*cam.z}px,${PH/2-cam.fy*SK*cam.z}px) scale(${SK*cam.z})`});
  // parmak
  const p=$("parmak");let pv=0,px=760,py=1700,bas=0,hal=0;
  for(let j=0;j<T.length;j++){const [tt,x,y]=T[j];if(t>=tt-.8&&t<=tt+.6){const c2=kamera(tt),[ex,ey]=ekr(c2,x,y);
      const prv=j>0&&T[j-1][0]>tt-2.2?ekr(kamera(T[j-1][0]),T[j-1][1],T[j-1][2]):[ex+160,ey+340];
      const m=ease((t-(tt-.8))/.6);px=prv[0]+(ex-prv[0])*m;py=prv[1]+(ey-prv[1])*m;
      pv=Math.min(ease((t-(tt-.8))/.3),1-ease((t-(tt+.3))/.3));bas=t>=tt-.08&&t<tt+.18?1:0;hal=t>=tt?cl((t-tt)/.55,0,1):0}}
  p.style.opacity=pv*v;p.style.left=px+"px";p.style.top=py+"px";
  p.querySelector("i").style.transform=`translate(-50%,-50%) scale(${bas?.86:1})`;
  const r=p.querySelector("b");r.style.opacity=hal>0&&hal<1?(1-hal)*.8:0;r.style.transform=`translate(-50%,-50%) scale(${1+hal*1.1})`;
  // alt yazı (telefonun üstünde)
  const al=$("altyazi");let h="",av=0;for(const [a2,b2,m2] of C)if(t>=a2&&t<=b2){h=m2;av=Math.min(ease((t-a2)/.4),1-ease((t-(b2-.35))/.35))}
  if(al.dataset.h!==h){al.innerHTML=h;al.dataset.h=h}al.style.opacity=av;al.style.transform=`translateY(${(1-Math.min(1,ease((t-(C.find(x=>x[2]===h)||[0])[0])/.4)))*16}px)`;
}
