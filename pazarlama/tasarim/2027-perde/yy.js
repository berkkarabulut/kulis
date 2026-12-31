const IS_CAP=false,track=()=>{};
/* ============ 2027 AÇILIŞ PERDESİ, ÇİZİM (31 Aralık 2026) ============
   Sadece gösterileceği an indirilir. Ne zaman çıkacağı i1-yeni-yil.js'te.
   Kadife perde iki yana toplanır, sahnede ipe asılı 2026 durur; 6 yukarı çekilir, yerine 7 iner, "Mutlu yıllar" yazısı gelir.
   Perde WebGL ile çizilir. WebGL yoksa yyPerdeDuz aynı hareketi düz çizer. Rakamlar ve sahne: icons/yeniyil (kaynağı pazarlama/tasarim/2027-perde).
   Test: tests/site/yeni-yil.mjs */
const YY_VS="attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}";
const YY_FS=`#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
uniform vec2 R;uniform float P,T,D;
float h1(float n){return fract(sin(n*12.9898)*4375.54);}
float n1(float x){float i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(h1(i),h1(i+1.),f);}
float ez(float t){t=clamp(t,0.,1.);return t<.5?4.*t*t*t:1.-pow(-2.*t+2.,3.)/2.;}
const float BY=.60;
float kenar(float y,float ac){ // acik hâlin sınırı (0..1, yarım ekranın payı)
  float ust=mix(.80,.17,pow(smoothstep(0.,1.,y/BY),.72)),alt=mix(.17,.40,pow(clamp((y-BY)/(1.-BY),0.,1.),.6));
  float s=y<BY?ust:alt;return mix(1.04,s*D,ac);}
void main(){
  vec2 q=gl_FragCoord.xy/R;q.y=1.-q.y;float yan=q.x<.5?0.:1.;
  float x=(yan<.5?q.x:1.-q.x)*2.,y=q.y;
  float gec=.10*pow(y,1.6)*(1.-P);float ac=ez((P-gec)/(1.-.10));
  float sal=sin(T*1.7+y*3.+yan*2.)*.004*(1.+2.*y)+sin((P)*9.)*.02*y*P*(1.-P)*4.;
  float e=kenar(y,ac)+sal;
  float px=2./R.x;float al=1.-smoothstep(e-px,e+px,x);
  float en=R.x/R.y;float K=mix(6.,15.,smoothstep(.5,1.7,en));
  float u=x/e;
  float w=u*K+(n1(u*K*.7+yan*31.)-.5)*1.1+.10*sin(y*5.+u*9.+T*.6)*(1.-.5*ac);
  // kıvrım yüksekliği ve eğimi
  float f=w*6.2832,hh=.5+.5*sin(f),dh=cos(f)*K/e/2.2;
  dh+=cos(f*2.3+1.7+y*2.)*.35*K/e/2.2;
  float sk=mix(.30,.15,smoothstep(.5,1.7,en));vec3 N=normalize(vec3(-dh*sk*(yan<.5?1.:-1.)*.62,.10*sin(y*7.+w*2.)*ac,1.));
  vec3 L=normalize(vec3(yan<.5?.55:-.55,-.35,.75));float dl=max(dot(N,L),0.);
  float rim=pow(1.-N.z,1.6);
  vec3 koyu=vec3(.085,.006,.014),orta=vec3(.50,.035,.062),acik=vec3(.96,.30,.24);
  vec3 c=mix(koyu,orta,smoothstep(.02,.95,dl)*(.35+.65*hh));
  c+=acik*rim*dl*.62+acik*pow(dl,9.)*.13*hh;
  float tuy=h1(floor(gl_FragCoord.x*.7)+floor(gl_FragCoord.y*.35)*57.);c*=.95+.10*tuy; // kadife dokusu
  c*=.62+.5*smoothstep(1.,.25,abs(y-.42)*1.5);c*=mix(1.,.72,smoothstep(.75,1.,y));
  // bağ: kıvrımlar bağda sıkışır, altında gölge
  float by=(y-BY)*R.y/R.x;float bw=mix(.026,.010,smoothstep(.6,1.6,en));float bag=smoothstep(.80,.97,ac);
  float gol=exp(-pow((by-bw*2.2)/(bw*2.2),2.));c*=1.-.6*gol*bag;
  // etek ve kenar sırması
  float kp=(e-x)*R.x*.5/min(R.x,R.y*.75);float s1=smoothstep(.0,.002,kp)*(1.-smoothstep(.017,.019,kp));
  vec3 altin=mix(vec3(.36,.20,.05),vec3(1.,.80,.42),.5+.5*sin(y*R.y*.42));altin*=.55+.6*dl;
  c=mix(c,altin,s1);c*=1.-.45*smoothstep(.034,.019,kp)*(1.-s1)*step(.019,kp);
  float bb=(1.-smoothstep(bw*.85,bw,abs(by+.018*sin(u*3.1416))))*bag;
  float bur=.5+.5*sin((x*R.x*.5+ by*R.x)*.36);vec3 ip=mix(vec3(.34,.18,.04),vec3(1.,.82,.46),bur)*(1.-.55*pow(abs(by+.018*sin(u*3.1416))/bw,2.));
  c=mix(c,ip,bb);
  // üst saçak
  float gx=q.x*R.x/(min(R.x,R.y)*.26);float gi=fract(gx)-.5;float derin=(.074+.034*(1.-4.*gi*gi))*(1.+.0*T);
  float yy=y*R.y/min(R.y,R.x*2.1);float sac=1.-smoothstep(derin-.0015,derin,yy);
  float sf=sin((gi*(1.+yy*5.))*42.+yy*30.*sign(gi)*(1.-abs(gi)*2.));vec3 sc=mix(vec3(.10,.006,.016),vec3(.60,.05,.075),.5+.5*sf)*(.55+yy*6.)*(1.-.5*pow(abs(gi)*2.,6.));
  float sir=smoothstep(derin-.013,derin-.011,yy);sc=mix(sc,mix(vec3(.38,.21,.05),vec3(1.,.82,.45),.5+.5*sin(gl_FragCoord.x*.9)),sir);
  float golg=(1.-smoothstep(derin,derin+.05,yy));c*=1.-.6*golg;
  // yumuşak gölge: perdenin sahneye düşen gölgesi
  float ga=(1.-smoothstep(e,e+.10,x))*.55*(1.-al)+.5*golg*(1.-al);
  vec4 o=vec4(c*al,al+ga*(1.-al));o=mix(o,vec4(sc,1.),sac);
  gl_FragColor=o;}`;
function yyPerdeGL(cv){
  const gl=cv.getContext("webgl",{alpha:true,premultipliedAlpha:true,antialias:false});if(!gl)return null;
  const sh=(t,s)=>{const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(o)||"gl");return o};
  const p=gl.createProgram();gl.attachShader(p,sh(gl.VERTEX_SHADER,YY_VS));gl.attachShader(p,sh(gl.FRAGMENT_SHADER,YY_FS));gl.linkProgram(p);gl.useProgram(p);
  gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.bindAttribLocation(p,0,"a");gl.linkProgram(p);gl.useProgram(p);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);
  const U=n=>gl.getUniformLocation(p,n),r=U("R"),pp=U("P"),t=U("T"),d=U("D");
  return (P,T)=>{gl.viewport(0,0,cv.width,cv.height);gl.uniform2f(r,cv.width,cv.height);gl.uniform1f(pp,P);gl.uniform1f(t,T);
    gl.uniform1f(d,cv.width/cv.height>1?.62:.56);gl.drawArrays(gl.TRIANGLES,0,3)};
}
// WebGL açılmazsa: aynı süre ve hareketle, düz çizilmiş kıvrımlı perde
function yyPerdeDuz(cv){
  const c=cv.getContext("2d");if(!c)return null;
  return P=>{const W=cv.width,H=cv.height,e=P<.5?4*P*P*P:1-Math.pow(-2*P+2,3)/2,w=W*(.51-.36*e),n=9;c.clearRect(0,0,W,H);
    [0,1].forEach(s=>{for(let i=0;i<n;i++){const x=(s?W-w:0)+i*w/n,g=c.createLinearGradient(x,0,x+w/n,0);g.addColorStop(0,"#3E0710");g.addColorStop(.45,"#B02338");g.addColorStop(1,"#3E0710");c.fillStyle=g;c.fillRect(x,0,w/n+1,H)}
      c.fillStyle="#D4AF5A";c.fillRect(s?W-w:w-W*.008,0,W*.008,H)});
    c.fillStyle="#6E1020";c.fillRect(0,0,W,H*.075);c.fillStyle="#D4AF5A";c.fillRect(0,H*.075,W,H*.006)}}
// Resimler inmeden ekrana hiçbir şey konmaz. Dönen söz: true = gösterildi, false = resimler gelmedi, daha sonra yeniden denenir.
async function yeniYilPerdesi(uygunMu){
  const yol="icons/yeniyil/",ad=["2","0","6","7","sahne"];
  const indi=await Promise.race([Promise.all(ad.map(a=>new Promise((ok,no)=>{const i=new Image();i.onload=()=>(i.decode?i.decode():Promise.resolve()).then(ok,ok);i.onerror=no;i.src=yol+a+".webp"}))).then(()=>true,()=>false),new Promise(r=>setTimeout(()=>r(false),15e3))]);
  if(!indi||(uygunMu&&!uygunMu()))return false;
  const ov=document.createElement("div");ov.id="perdeOv";ov.className="yy";ov.setAttribute("role","dialog");ov.setAttribute("aria-label","Mutlu yıllar, 2027");
  const rk=(d,i,k)=>`<div class="yy-r" data-k="${k||""}" style="left:calc(var(--yg)*${(.023+i*.2145).toFixed(4)})"><img src="${yol}${d}.webp" alt=""></div>`;
  ov.innerHTML=`<div class="yy-sahne"></div><div class="yy-karart"></div><canvas class="yy-toz"></canvas><div class="yy-top" aria-hidden="true">${rk(2,0)}${rk(0,1)}${rk(2,2)}${rk(6,3,"6")}${rk(7,3,"7")}</div>
   <div class="yy-yazi"><b>Mutlu yıllar</b><span>İyi ki aramızdasın. 2027'nin perdesi senin için açıldı.</span></div><canvas class="yy-perde"></canvas><div class="yy-gec"><button type="button" class="yy-pay">${YY_IK}Paylaş</button><button type="button" class="yy-gir">Kulis'e gir</button></div>`;
  document.body.appendChild(ov);ov.querySelector(".yy-sahne").style.backgroundImage=`url(${yol}sahne.webp)`;
  const q=s=>ov.querySelector(s),pc=q(".yy-perde"),tc=q(".yy-toz"),sah=q(".yy-sahne"),R=[...ov.querySelectorAll(".yy-r")],c2=tc.getContext("2d");
  const az=matchMedia("(prefers-reduced-motion: reduce)").matches;
  let ciz=null,pcv=pc;try{ciz=yyPerdeGL(pc)}catch(e){console.warn("perde",e)}
  if(!ciz){const y=document.createElement("canvas");y.className="yy-perde";pc.replaceWith(y);pcv=y;ciz=yyPerdeDuz(y)}
  const boy=()=>{const w=innerWidth,h=innerHeight,k=Math.min(devicePixelRatio||1,1.6);[pcv,tc].forEach(c=>{c.width=Math.round(w*k);c.height=Math.round(h*k)});
    const g=Math.min(w*.84,h*.62,620);ov.style.setProperty("--yg",g+"px");ov.style.setProperty("--yt",Math.max(h*.20,h*.43-g*.24)+"px")};
  boy();addEventListener("resize",boy);
  // altın toz: yavaşça süzülür
  let s=7;const rs=()=>(s=(s*16807)%2147483647)/2147483647;
  const toz=Array.from({length:90},()=>({x:rs(),y:rs(),r:.5+rs()*rs()*2.4,v:.006+rs()*.018,f:rs()*6.28,p:.6+rs()*1.8}));
  const tozCiz=(t,g)=>{const W=tc.width,H=tc.height,k=W/innerWidth;c2.clearRect(0,0,W,H);c2.globalCompositeOperation="lighter";
    toz.forEach(d=>{const y=1-((d.y+t*d.v)%1),x=d.x+Math.sin(t*.35+d.f)*.02,a=g*(.25+.75*Math.pow(.5+.5*Math.sin(t*d.p+d.f),2)),r=d.r*k;
      const gr=c2.createRadialGradient(x*W,y*H,0,x*W,y*H,r*4);gr.addColorStop(0,`rgba(255,226,168,${a})`);gr.addColorStop(.22,`rgba(255,180,96,${a*.5})`);gr.addColorStop(1,"rgba(255,140,60,0)");c2.fillStyle=gr;c2.fillRect(x*W-r*4,y*H-r*4,r*8,r*8)})};
  const cl=x=>Math.max(0,Math.min(1,x)),ez=t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2,son=t=>1-Math.pow(1-t,3);
  // zaman çizelgesi (sn): 0,9 perde açılmaya başlar · 4,6 açık · 5,2 altı çekilir · 6,3 yedi iner · 8,2 yazı
  const Z=az?{a:.2,b:.9,c:.9,d:.9,s:1.2,x:9}:{a:.9,b:3.8,c:5.1,d:6.1,s:8.1,x:26};
  let bit=false,raf=0,t0=null;
  const bitir=()=>{if(bit)return;bit=true;ov.classList.add("yy-git");setTimeout(()=>{cancelAnimationFrame(raf);removeEventListener("resize",boy);ov.remove();try{const x=pcv.getContext("webgl");x&&x.getExtension("WEBGL_lose_context").loseContext()}catch(e){}},900)};
  const kare=t=>{
    const P=cl((t-Z.a)/Z.b);if(ciz)ciz(P,az?0:t);
    const isi=cl((t-Z.a-.8)/2.6);tozCiz(t,isi);sah.style.transform=`scale(${1.12-.10*ez(cl((t-Z.a)/6))})`;sah.style.opacity=.25+.75*isi;
    R.forEach((r,i)=>{const k=r.dataset.k;let y=0;const H=innerHeight;
      if(k==="6"){const p=cl((t-Z.c)/1.25);y=-H*.95*p*p*p+(p>0&&p<.35?Math.sin(p/.35*3.14)*8:0)}
      if(k==="7"){const p=cl((t-Z.d)/1.5);y=-H*.95*(1-son(p))}
      const sar=k==="7"?Math.exp(-Math.max(0,t-Z.d-1)*.8)*1.1:.0,a=az?0:Math.sin(t*1.15+i*.9)*.28+Math.sin((t-Z.d)*3.1)*sar*(t>Z.d?1:0);
      r.style.transform=`translateY(${y}px) rotate(${a*.32}deg)`;r.style.visibility=(k==="7"&&t<Z.d)||(k==="6"&&t>Z.c+1.25)?"hidden":""});
    ov.classList.toggle("yy-soz",t>Z.s);if(t>Z.x&&!ov.querySelector(".yy-pay2"))bitir()};
  const dng=n=>{if(t0===null)t0=n;if(!ov.isConnected){removeEventListener("resize",boy);return}kare((n-t0)/1000);raf=requestAnimationFrame(dng)};
  requestAnimationFrame(()=>{ov.classList.add("yy-gor");raf=requestAnimationFrame(dng)});
  q(".yy-pay").onclick=e=>{e.stopPropagation();yyPaylas(ov)};
  // geri tuşu (g1-ust-pencere.js) bu kutuya "tıklar": önce paylaşma penceresi, sonra perde kapanır
  ov.onclick=()=>{const p=q(".yy-pay2");if(p)p.kapat();else bitir()};return true;
}
/* ---- Paylaşma (31 Aralık 2026, Berk 07:12) ----
   Görsel hazır resim: icons/yeniyil/paylas.jpg (1080x1920, herkese aynı; içinde takma ad yok). Telefonun paylaşma ekranı dosya alıyorsa "Paylaş", yoksa "Görseli indir".
   Android uygulamasının içindeki tarayıcıda ikisi de yok: telefonun kendi tarayıcısında açılan sayfadan paylaşılır (functions/index.js yilbasiGorsel). */
const YY_IK='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 15V4m0 0L8 8m4-4 4 4M5 13v5a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-5"/></svg>';
const YY_SAYFA="https://europe-west1-kulis-1647d.cloudfunctions.net/yilbasiGorsel";
function yyPaylas(ov){
  if(ov.querySelector(".yy-pay2"))return;
  let and=false;try{and=IS_CAP&&!!window.Capacitor&&window.Capacitor.getPlatform()==="android"}catch(e){}
  const yol="icons/yeniyil/paylas.jpg",p=document.createElement("div");p.className="yy-pay2";p.setAttribute("role","dialog");p.setAttribute("aria-modal","true");p.setAttribute("aria-label","Yeni yılı paylaş");
  p.innerHTML=`<div class="yy-kart"><h2>Hikâyende paylaş</h2><img src="${yol}" alt="2027, Mutlu yıllar. 2026'da ne olduysa kuliste kaldı. Kulis, kulistr.com"><p>Görselde takma adın görünmez.</p>
    <div class="yy-bt">${and?`<a class="yy-dolu" href="${YY_SAYFA}" target="_blank" rel="noopener">${YY_IK}Paylaş</a>`:`<button type="button" class="yy-dolu yy-go" hidden>${YY_IK}Paylaş</button><a class="yy-dolu yy-dl" href="${yol}" download="kulis-2027.jpg">Görseli indir</a>`}<button type="button" class="yy-bos">Kapat</button></div></div>`;
  ov.appendChild(p);const q=s=>p.querySelector(s);
  p.kapat=()=>p.remove();p.onclick=e=>{e.stopPropagation();if(e.target===p)p.kapat()};q(".yy-bos").onclick=p.kapat;
  if(and){q(".yy-dolu").onclick=()=>track("yeni_yil_paylas");return}
  q(".yy-dl").onclick=()=>track("yeni_yil_paylas");
  fetch(yol).then(r=>{if(!r.ok)throw 0;return r.blob()}).then(b=>{const f=new File([b],"kulis-2027.jpg",{type:"image/jpeg"});
    if(!(navigator.canShare&&navigator.canShare({files:[f]})))return;const g=q(".yy-go");g.hidden=false;q(".yy-dl").className="yy-bos yy-dl";
    g.onclick=()=>{track("yeni_yil_paylas");navigator.share({files:[f],text:"Mutlu yıllar! https://kulistr.com"}).catch(()=>{})}}).catch(()=>{});
}
