/* ============ DOĞUM GÜNÜ EKRANI ============
   Kadife perde (yılbaşı perdesiyle aynı çizim) açılır, karanlık sahnede tek mumlu pasta durur. Üye dokunup mumu üfler,
   sahne ışığı yanar, "İyi ki doğdun" çıkar. Sonra paylaşma görseli. Yaş hiçbir yerde yazmaz; paylaşılan görselde takma ad
   sadece üye isterse yazar (Kulis'teki adı sosyal medyasına kendiliğinden bağlanmasın). */
const DG_VS="attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}";
const DG_FS=`#ifdef GL_FRAGMENT_PRECISION_HIGH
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
function dgPerdeGL(cv){
  const gl=cv.getContext("webgl",{alpha:true,premultipliedAlpha:true,antialias:false,preserveDrawingBuffer:!!window.dgKare});if(!gl)return null;
  const sh=(t,s)=>{const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(o)||"gl");return o};
  const p=gl.createProgram();gl.attachShader(p,sh(gl.VERTEX_SHADER,DG_VS));gl.attachShader(p,sh(gl.FRAGMENT_SHADER,DG_FS));gl.linkProgram(p);gl.useProgram(p);
  gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.bindAttribLocation(p,0,"a");gl.linkProgram(p);gl.useProgram(p);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);
  const U=n=>gl.getUniformLocation(p,n),r=U("R"),pp=U("P"),t=U("T"),d=U("D");
  return (P,T)=>{gl.viewport(0,0,cv.width,cv.height);gl.uniform2f(r,cv.width,cv.height);gl.uniform1f(pp,P);gl.uniform1f(t,T);
    gl.uniform1f(d,cv.width/cv.height>1?.40:.50);gl.drawArrays(gl.TRIANGLES,0,3)};
}

// Alev ve duman: uç noktası (0,0) olan küçük tuval. U: üfleme (0-1), S: sönünce geçen saniye (<0: yanıyor)
const DG_AFS=`precision mediump float;
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#endif
uniform vec2 R;uniform float T,U,S;
void main(){
  vec2 p=gl_FragCoord.xy/R;p=vec2((p.x-.5)*3.2,p.y*6.4-1.0);
  vec4 o=vec4(0.);
  if(S<0.){
    float boy=(1.05+.06*sin(T*7.3)+.04*sin(T*12.7))*(1.-.45*U);
    float y=(p.y+.10)/boy,eg=(.05*sin(T*3.1)+.03*sin(T*8.3+1.))*(1.-U)+U*(.95+.12*sin(T*31.));
    float x=p.x-eg*pow(max(y,0.),1.6);
    float yy=clamp(y,0.,1.),en=.52*pow(yy,.55)*pow(1.-yy,.80)+.0001;
    float ic=(y>0.&&y<1.)?1.:0.;float d=abs(x)/en;
    float g=ic*smoothstep(1.,.45,d);float k=ic*smoothstep(.72,.05,d)*smoothstep(.02,.32,yy)*smoothstep(1.,.62,yy);
    vec3 c=mix(vec3(1.,.36,.06),vec3(1.,.74,.26),smoothstep(1.,.3,d));c=mix(c,vec3(1.,.97,.82),k);
    c=mix(c,vec3(.22,.34,1.),(1.-smoothstep(.0,.20,yy))*.65);
    float a=g*(.55+.45*smoothstep(.0,.25,yy))*(1.-.25*U);
    float r=length((p-vec2(eg*.4,.42))*vec2(1.,.85));float h=(.42*exp(-r*r*2.6)+.16*exp(-r*r*.75))*(1.-.4*U)*(.94+.06*sin(T*9.));
    float kn=smoothstep(1.6,.9,abs(p.x))*smoothstep(-1.,-.45,p.y);h*=kn;
    o=vec4(c*a+vec3(1.,.50,.18)*h,max(a,h*.35));
  }else{
    float y=p.y,bas=S*1.7,top=0.;
    for(int i=0;i<3;i++){float f=float(i);
      float gen=.05+.26*smoothstep(0.,5.,y)+.02*f;
      float x=p.x-(.12*sin(y*1.5-S*1.5+f*.8)+.17*sin(y*.8-S*.9+f*2.1))*smoothstep(.0,3.5,y)*(1.+.5*f)-(f-1.)*.07*smoothstep(.5,4.,y);
      top+=exp(-x*x/(gen*gen))*(.34-.07*f)*(.7+.3*sin(y*3.-S*2.6+f*1.7));}
    top*=smoothstep(-.02,.10,y)*smoothstep(bas,bas-1.6,y)*exp(-max(0.,S-1.2)*.75)*smoothstep(5.4,2.6,y)*smoothstep(1.6,1.,abs(p.x));
    float kor=exp(-dot(p,p)*160.)*exp(-S*1.4);
    o=vec4(vec3(.86,.80,.78)*top+vec3(1.,.35,.08)*kor,top*.9);
  }
  gl_FragColor=o;}`;
function dgAlevGL(cv){
  const gl=cv.getContext("webgl",{alpha:true,premultipliedAlpha:true,antialias:false,preserveDrawingBuffer:true});if(!gl)return null;
  const sh=(t,s)=>{const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(o)||"gl");return o};
  const p=gl.createProgram();gl.attachShader(p,sh(gl.VERTEX_SHADER,DG_VS));gl.attachShader(p,sh(gl.FRAGMENT_SHADER,DG_AFS));gl.bindAttribLocation(p,0,"a");gl.linkProgram(p);gl.useProgram(p);
  gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);
  const u=n=>gl.getUniformLocation(p,n),r=u("R"),t=u("T"),f=u("U"),s=u("S");
  return(T,U,S)=>{gl.viewport(0,0,cv.width,cv.height);gl.uniform2f(r,cv.width,cv.height);gl.uniform1f(t,T);gl.uniform1f(f,U);gl.uniform1f(s,S);gl.drawArrays(gl.TRIANGLES,0,3)};
}
// Pastanın görseldeki yeri (çizimden ölçüldü): mum ucu, ayağın altı, bir birimin boyu
const DG_YER={"dik": {"w": 1080, "h": 1920, "alev": [0.5044, 0.5387], "alt": 0.8912, "birim": 0.1227}, "yatay": {"w": 1920, "h": 1200, "alev": [0.7337, 0.345], "alt": 0.9089, "birim": 0.1962}};
const DG_IK={pay:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 15V4m0 0L8 8m4-4 4 4M5 13v5a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-5"/></svg>',x:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>'};
const dgKac=s=>String(s||"").replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"})[c]);
// Metin takımları (31 Aralık 2026). a: perde açılınca, b: mum sönünce, c: paylaşılan görsel. Canlıya seçilen tek takım gider.
const DG_SOZ={
  neseli:{a:["Pasta hazır,","üfleyen lazım"],a2:"Tek mum koyduk, yaşını karıştırmayalım.",b2:"Tek nefeste söndü, dileğin tuttu say.",c:["Pastam Kulis'ten,","dileğim benden"],c2:"Bugün benim doğum günüm."},
  sir:{a:["Şşş,","dilek vakti"],a2:"İçinden söyle, kimse duymaz. Sonra mumu üfle.",b2:"Dileğini duymadık. İyi ki aramızdasın.",c:["Doğum günümü","Kulis'te kutladım"],c2:"Dileğimi onlara bile söylemedim."},
  sicak:{a:["Biz de seni","bekliyorduk"],a2:"Pastan hazır. Bir dilek tut, mumu üfle.",b2:"İyi ki aramızdasın.",c:["Bugün Kulis'te","benim günüm"],c2:"Pastam geldi, mumu üfledim."}
};
function dogumGunuEkrani(o){
  o=o||{};if(document.getElementById("dgOv"))return;const sz=DG_SOZ[o.soz]||DG_SOZ.neseli;
  const yol=o.yol||"",ov=document.createElement("div");ov.id="dgOv";ov.setAttribute("role","dialog");ov.setAttribute("aria-modal","true");ov.setAttribute("aria-label","Doğum günün kutlu olsun");
  ov.innerHTML=`<img class="dg-im dg-isik" alt=""><img class="dg-im dg-mum" alt=""><div class="dg-karart"></div><canvas class="dg-toz"></canvas><canvas class="dg-alev"></canvas>
   <div class="dg-yazi dg-y1"><b>${sz.a.join("<br>")}</b><span>${sz.a2}</span></div>
   <div class="dg-yazi dg-y2" aria-live="polite"><b>İyi ki doğdun${o.ad?`,<br>${dgKac(o.ad)}`:""}</b><span>${sz.b2}</span></div>
   <canvas class="dg-perde"></canvas>
   <div class="dg-alt dg-b1"><button type="button" class="dg-dolu dg-ufle">Mumu üfle</button></div>
   <div class="dg-alt dg-b2"><button type="button" class="dg-dolu dg-pay">${DG_IK.pay}Paylaş</button><button type="button" class="dg-bos dg-gir">Kulis'e gir</button></div>
   <button type="button" class="dg-kapat" aria-label="Kapat">${DG_IK.x}</button>`;
  document.body.appendChild(ov);
  const q=s=>ov.querySelector(s),pc=q(".dg-perde"),tc=q(".dg-toz"),ac=q(".dg-alev"),im=[q(".dg-isik"),q(".dg-mum")],kr=q(".dg-karart"),c2=tc.getContext("2d");
  const az=matchMedia("(prefers-reduced-motion: reduce)").matches;
  let perde=null,alev=null;try{perde=dgPerdeGL(pc)}catch(e){console.warn("perde",e)}try{alev=dgAlevGL(ac)}catch(e){console.warn("alev",e)}
  let kip="";
  const boy=()=>{const w=innerWidth,h=innerHeight,k=window.dgKare?(devicePixelRatio||1):Math.min(devicePixelRatio||1,1.6);
    [pc,tc].forEach(c=>{c.width=Math.round(w*k);c.height=Math.round(h*k)});
    const yn=w/h>=1.15?"yatay":"dik";if(yn!==kip){kip=yn;im[0].src=`${yol}${kip}-isik.webp`;im[1].src=`${yol}${kip}-mum.webp`}
    ov.classList.toggle("dg-yatay",kip==="yatay");
    const Y=DG_YER[kip],s=Math.max(w/Y.w,h/Y.h),W=Y.w*s,H=Y.h*s,altBos=kip==="dik"?88:h*.05;
    const ox=(W-w)/2,oy=Math.max(0,Math.min(H-h,Y.alt*H-(h-altBos)));
    im.forEach(i=>{i.style.width=W+"px";i.style.height=H+"px";i.style.left=-ox+"px";i.style.top=-oy+"px"});
    const ax=Y.alev[0]*W-ox,ay=Y.alev[1]*H-oy,b=Y.birim*H*.30; // alevin boyu
    ac.style.width=b*3.2+"px";ac.style.height=b*6.4+"px";ac.style.left=ax-b*1.6+"px";ac.style.top=ay-b*5.4+"px";ac.width=Math.round(b*3.2*k*1.2);ac.height=Math.round(b*6.4*k*1.2);
    const yz=ov.querySelectorAll(".dg-yazi");
    // uzun takma ad perdeye değmesin: satır sığana kadar yazı küçülür
    yz.forEach(y=>{const b=y.querySelector("b");b.style.fontSize="";let f=parseFloat(getComputedStyle(b).fontSize);b.style.whiteSpace="nowrap";b.style.display="inline-block";while(f>18&&b.offsetWidth>y.clientWidth)b.style.fontSize=(f-=1)+"px";b.style.display="";b.style.whiteSpace=""});
    if(kip==="dik")yz.forEach(y=>{y.style.top="auto";y.style.bottom=h-ay+b*1.25+Math.max(14,h*.035)+"px"});
    else{const m=h*.46;yz.forEach(y=>{y.style.bottom="auto";y.style.top=m-y.offsetHeight/2-24+"px"});ov.querySelectorAll(".dg-alt").forEach((a,i)=>{a.style.top=m+yz[i].offsetHeight/2+"px"})}
    if(kip==="dik")ov.querySelectorAll(".dg-alt").forEach(a=>a.style.top="");
  };
  boy();addEventListener("resize",boy);
  let sd=7;const rs=()=>(sd=(sd*16807)%2147483647)/2147483647;
  const toz=Array.from({length:70},()=>({x:rs(),y:rs(),r:.5+rs()*rs()*2.2,v:.006+rs()*.016,f:rs()*6.28,p:.6+rs()*1.6}));
  const tozCiz=(t,g)=>{const W=tc.width,H=tc.height,k=W/innerWidth;c2.clearRect(0,0,W,H);if(g<=0)return;c2.globalCompositeOperation="lighter";
    toz.forEach(d=>{const y=1-((d.y+t*d.v)%1),x=d.x+Math.sin(t*.35+d.f)*.02,a=g*(.2+.7*Math.pow(.5+.5*Math.sin(t*d.p+d.f),2)),r=d.r*k;
      const gr=c2.createRadialGradient(x*W,y*H,0,x*W,y*H,r*4);gr.addColorStop(0,`rgba(255,226,168,${a})`);gr.addColorStop(.22,`rgba(255,180,96,${a*.5})`);gr.addColorStop(1,"rgba(255,140,60,0)");c2.fillStyle=gr;c2.fillRect(x*W-r*4,y*H-r*4,r*8,r*8)})};
  const cl=x=>Math.max(0,Math.min(1,x)),yu=x=>{x=cl(x);return x*x*(3-2*x)};
  // sn: 0,8 perde açılır, 4,8 yazı ve buton. Üfleyince: 0,45 söner, 1,1 karanlık, 1,3-3,0 ışık yanar, 2,4 yazı. Dokunmayan için 16. saniyede kendisi söner.
  const Z=az?{a:.1,b:.4,y:.6}:{a:.8,b:3.8,y:4.8},OTO=16;
  let uf=null,bit=false,raf=0,t0=null,son=0;
  const ufle=()=>{if(uf===null&&son>=Z.y-.6)uf=son};
  const bitir=()=>{if(bit)return;bit=true;ov.classList.add("dg-git");document.removeEventListener("keydown",tus);setTimeout(()=>{cancelAnimationFrame(raf);removeEventListener("resize",boy);[pc,ac].forEach(c=>{const g=c.getContext("webgl");const x=g&&g.getExtension("WEBGL_lose_context");x&&x.loseContext()});ov.remove();o.bitti&&o.bitti()},700)};
  document.fonts&&document.fonts.ready.then(()=>bit||boy());
  const tus=e=>{if(document.getElementById("dgPay"))return;if(e.key==="Escape")bitir()};document.addEventListener("keydown",tus);
  const kare=t=>{son=t;
    if(uf===null&&t>OTO)uf=t;
    const P=cl((t-Z.a)/Z.b);if(perde)perde(P,az?0:t);else pc.style.display="none";
    const u=uf===null?-1:t-uf,U=u<0?0:yu(u/.45),S=u<.45?-1:u-.45;
    if(alev)alev(az?0:t,U,S);
    const isik=u<0?0:yu((u-1.3)/1.7),kar=u<0?0:yu((u-.35)/.35)*.80*(1-yu((u-1.2)/1.3));
    im[1].style.opacity=(1-isik)*(u<0&&!az?.95+.05*Math.sin(t*7.3)*Math.sin(t*2.9):1);kr.style.opacity=kar;
    tozCiz(t,Math.max(.25*yu((t-2)/2)*(u<0?1:1-yu(u*2)),isik));
    ov.classList.toggle("dg-a1",t>Z.y&&u<.1);ov.classList.toggle("dg-a2",u>2.3);if(u>=.1)ov.classList.add("dg-s");
  };
  q(".dg-ufle").onclick=e=>{e.stopPropagation();ufle()};ov.onclick=()=>ufle();
  q(".dg-kapat").onclick=e=>{e.stopPropagation();bitir()};q(".dg-gir").onclick=e=>{e.stopPropagation();bitir()};
  q(".dg-pay").onclick=e=>{e.stopPropagation();dgPaylas(o)};
  if(window.dgKare){ov.classList.add("dg-gor");window.dgCiz=(t,u)=>{uf=u===undefined?null:u;kare(t)};return ov}
  const dng=n=>{if(t0===null)t0=n;kare((n-t0)/1000);if(!bit||ov.isConnected)raf=requestAnimationFrame(dng)};
  Promise.race([Promise.all(im.map(i=>i.decode().catch(()=>{}))),new Promise(r=>setTimeout(r,2500))]).then(()=>{boy();ov.classList.add("dg-gor");raf=requestAnimationFrame(dng)});
  return ov;
}
/* ---- Paylaşma görseli: 1080x1920. Yazılar Instagram'ın üst çubuğu ile alt cevap kutusunun dışında kalır ---- */
if(typeof rr==="undefined"){window.rr=function rr(ctx,x,y,w,h,r){ctx.beginPath();ctx.moveTo(x+r,y);ctx.arcTo(x+w,y,x+w,y+h,r);ctx.arcTo(x+w,y+h,x,y+h,r);ctx.arcTo(x,y+h,x,y,r);ctx.arcTo(x,y,x+w,y,r);ctx.closePath()}}
async function dgGorsel(o){
  o=o||{};const sz=DG_SOZ[o.soz]||DG_SOZ.neseli;const yol=o.yol||"",W=1080,H=1920,cv=document.createElement("canvas");cv.width=W;cv.height=H;const x=cv.getContext("2d");
  try{await Promise.all(["italic 500 100px Newsreader","600 34px Figtree","700 34px Figtree"].map(f=>document.fonts.load(f,"İşğ")))}catch(e){}
  const yukle=s=>new Promise((r,e)=>{const i=new Image();i.onload=()=>r(i);i.onerror=e;i.src=s});
  const [isik,mum]=await Promise.all([yukle(yol+"dik-isik.webp"),yukle(yol+"dik-mum.webp")]);
  x.drawImage(isik,0,0,W,H);x.globalCompositeOperation="lighter";x.globalAlpha=.22;x.drawImage(mum,0,0,W,H);x.globalAlpha=1;
  const Y=DG_YER.dik,b=Y.birim*H*.30,ac=document.createElement("canvas");ac.width=Math.round(b*3.2*1.5);ac.height=Math.round(b*6.4*1.5);
  x.globalCompositeOperation="source-over";
  try{const f=dgAlevGL(ac);if(f){f(1.2,0,-1);x.drawImage(ac,Y.alev[0]*W-b*1.6,Y.alev[1]*H-b*5.4,b*3.2,b*6.4)}}catch(e){}
  let g=x.createLinearGradient(0,0,0,1000);g.addColorStop(0,"rgba(8,2,4,.62)");g.addColorStop(.6,"rgba(8,2,4,.34)");g.addColorStop(1,"rgba(8,2,4,0)");x.fillStyle=g;x.fillRect(0,0,W,1000);
  const SR='Newsreader, Georgia, serif',SN='Figtree, system-ui, sans-serif';x.textAlign="center";x.textBaseline="alphabetic";
  // marka: şekilli K + "ulis" büyük, altında ne sitesi olduğu
  x.font=`italic 500 150px ${SR}`;const uw0=x.measureText("ulis").width,kh=126,kg=kh*350/326,x0=(W-kg-4-uw0)/2,ty=372;
  x.save();x.translate(x0,ty-kh+3);x.scale(kh/326,kh/326);x.translate(-112,-90);x.lineCap="round";x.lineJoin="round";
  const cz=(p,c,w)=>{x.strokeStyle=c;x.lineWidth=w;x.stroke(new Path2D(p))};
  cz("M140 112V396","#FFF6EC",38);cz("M152 292L272 132","#FFF6EC",38);cz("M200 244C232 300 262 350 300 380C332 404 372 400 392 372","#FFF6EC",38);
  [[404,334,13,1],[410,300,10,.8],[412,270,8,.6]].forEach(([a,b,r,g])=>{x.globalAlpha=g;x.fillStyle="#FF8A65";x.beginPath();x.arc(a,b,r,0,7);x.fill()});x.globalAlpha=1;
  cz("M372 238C368 196 392 164 426 166C462 168 478 206 466 236C456 258 440 266 436 286","#FF8A65",22);
  x.translate(430,214);x.scale(.55,.55);x.fillStyle="#E25C8F";x.fill(new Path2D("M0 22s-22-13-22-29a12 12 0 0 1 22-6 12 12 0 0 1 22 6c0 16-22 29-22 29z"));x.restore();
  x.textAlign="left";x.fillStyle="#FFF6EC";x.fillText("ulis",x0+kg+4,ty);x.textAlign="center";
  x.fillStyle="#FFC59B";x.font=`700 40px ${SN}`;x.fillText("İtiraf & Sohbet",W/2,440);
  const sat=o.adYaz&&o.ad?["İyi ki doğdun,",o.ad]:sz.c;
  let fs=112;for(;fs>60;fs-=4){x.font=`italic 500 ${fs}px ${SR}`;if(Math.max(...sat.map(t=>x.measureText(t).width))<=W-150)break}
  const lh=fs*1.1,y0=640-lh/2+fs*.1;x.shadowColor="rgba(8,2,4,.6)";x.shadowBlur=24;
  sat.forEach((t,i)=>{const w=x.measureText(t).width,gr=x.createLinearGradient(W/2-w/2,0,W/2+w/2,60);gr.addColorStop(0,"#FFF1D6");gr.addColorStop(.55,"#FFC59B");gr.addColorStop(1,"#FF8A65");x.fillStyle=gr;x.fillText(t,W/2,y0+i*lh)});
  x.fillStyle="#FBEFD9";x.font=`600 38px ${SN}`;x.fillText(sz.c2,W/2,y0+lh+84);
  x.shadowBlur=0;x.font=`800 42px ${SN}`;const uw=x.measureText("kulistr.com").width+84;rr(x,W/2-uw/2,y0+lh+116,uw,80,40);x.fillStyle="#FF8A65";x.fill();x.fillStyle="#2A0F05";x.fillText("kulistr.com",W/2,y0+lh+170);
  return cv;
}
function dgPaylas(o){
  if(document.getElementById("dgPay"))return;
  const p=document.createElement("div");p.id="dgPay";p.setAttribute("role","dialog");p.setAttribute("aria-modal","true");p.setAttribute("aria-label","Doğum gününü paylaş");
  p.innerHTML=`<div class="dg-kart"><h2>Doğum gününü paylaş</h2><img class="dg-on" alt="Paylaşılacak görsel">${o.ad?`<label><span>Takma adım yazsın<small>Kapalıyken görselde Kulis'teki adın görünmez.</small></span><input type="checkbox" role="switch"></label>`:""}
    <div class="dg-bt"><button type="button" class="dg-dolu dg-go" hidden>${DG_IK.pay}Paylaş</button><a class="dg-dl dg-dolu" download="kulis-dogum-gunu.jpg">Görseli indir</a><button type="button" class="dg-bos dg-vz">Kapat</button></div></div>`;
  document.body.appendChild(p);requestAnimationFrame(()=>p.classList.add("dg-gor"));
  const q=s=>p.querySelector(s),ch=q("input");let url="",dosya=null,sira=0;
  const kapa=()=>{document.removeEventListener("keydown",tus);p.classList.remove("dg-gor");setTimeout(()=>{p.remove();url&&URL.revokeObjectURL(url)},260)};
  const tus=e=>{if(e.key==="Escape")kapa()};document.addEventListener("keydown",tus);
  const ciz=async()=>{const n=++sira,cv=await dgGorsel({...o,adYaz:!!(ch&&ch.checked)}),bl=await new Promise(r=>cv.toBlob(r,"image/jpeg",.92));if(n!==sira||!p.isConnected)return;
    url&&URL.revokeObjectURL(url);url=URL.createObjectURL(bl);dosya=new File([bl],"kulis-dogum-gunu.jpg",{type:"image/jpeg"});q(".dg-on").src=url;const d=q(".dg-dl");d.href=url;
    const v=!!(navigator.canShare&&navigator.canShare({files:[dosya]}));q(".dg-go").hidden=!v;q(".dg-go").style.display=v?"":"none";d.className="dg-dl "+(v?"dg-bos":"dg-dolu")};
  ciz();if(ch)ch.onchange=ciz;
  if(o.deneme)[q(".dg-go"),q(".dg-dl")].forEach(b=>b.addEventListener("click",e=>{e.preventDefault();e.stopImmediatePropagation();b.textContent="Önizlemede kapalı, sitede çalışacak"},true));q(".dg-go").onclick=()=>{navigator.share({files:[dosya],text:"Doğum günümü Kulis'te kutladım: https://kulistr.com"}).catch(()=>{})};
  q(".dg-vz").onclick=kapa;p.onclick=e=>{if(e.target===p)kapa()};
}
