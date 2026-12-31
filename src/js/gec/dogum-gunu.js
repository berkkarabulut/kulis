/* ============ DOĞUM GÜNÜ EKRANI, ÇİZİM (31 Aralık 2026) ============
   Sadece gösterileceği an indirilir. Ne zaman çıkacağı i2-dogum-gunu.js'te.
   Kadife perde açılır, karanlık sahnede tek mumlu pasta durur. Üye dokunup mumu üfler, sahne ışığı yanar, "İyi ki doğdun" çıkar; sonra paylaşma görseli.
   Yaş hiçbir yerde yazmaz. Paylaşılan görselde takma ad sadece üye açarsa yazar: Kulis'teki adı sosyal medya hesabına kendiliğinden bağlanmasın.
   Pasta 3B çizildi (pazarlama/tasarim/dogum-gunu/pasta.py). Metinleri Berk seçti (31 Aralık 00:47). */
const DGU_YOL="icons/dogumgunu/";
const DGU_VS="attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}";
const DGU_FS=`#ifdef GL_FRAGMENT_PRECISION_HIGH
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
function dguPerdeGL(cv){
  const gl=cv.getContext("webgl",{alpha:true,premultipliedAlpha:true,antialias:false,preserveDrawingBuffer:false});if(!gl)return null;
  const sh=(t,s)=>{const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(o)||"gl");return o};
  const p=gl.createProgram();gl.attachShader(p,sh(gl.VERTEX_SHADER,DGU_VS));gl.attachShader(p,sh(gl.FRAGMENT_SHADER,DGU_FS));gl.linkProgram(p);gl.useProgram(p);
  gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.bindAttribLocation(p,0,"a");gl.linkProgram(p);gl.useProgram(p);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);
  const U=n=>gl.getUniformLocation(p,n),r=U("R"),pp=U("P"),t=U("T"),d=U("D");
  return (P,T)=>{gl.viewport(0,0,cv.width,cv.height);gl.uniform2f(r,cv.width,cv.height);gl.uniform1f(pp,P);gl.uniform1f(t,T);
    gl.uniform1f(d,cv.width/cv.height>1?.40:.50);gl.drawArrays(gl.TRIANGLES,0,3)};
}

// WebGL açılmazsa: aynı süre ve hareketle, düz çizilmiş kıvrımlı perde
function dguPerdeDuz(cv){
  const c=cv.getContext("2d");if(!c)return null;
  return P=>{const W=cv.width,H=cv.height,e=P<.5?4*P*P*P:1-Math.pow(-2*P+2,3)/2,w=W*(.51-.42*e),n=9;c.clearRect(0,0,W,H);
    [0,1].forEach(s=>{for(let i=0;i<n;i++){const x=(s?W-w:0)+i*w/n,g=c.createLinearGradient(x,0,x+w/n,0);g.addColorStop(0,"#3E0710");g.addColorStop(.45,"#B02338");g.addColorStop(1,"#3E0710");c.fillStyle=g;c.fillRect(x,0,w/n+1,H)}
      c.fillStyle="#D4AF5A";c.fillRect(s?W-w:w-W*.008,0,W*.008,H)});
    c.fillStyle="#6E1020";c.fillRect(0,0,W,H*.075);c.fillStyle="#D4AF5A";c.fillRect(0,H*.075,W,H*.006)}}
function dguAlevDuz(cv){
  const c=cv.getContext("2d");if(!c)return null;
  return(T,U,S)=>{const W=cv.width,H=cv.height,b=H/6.4,x=W/2,y=H-b;c.clearRect(0,0,W,H);if(S>=0||U>.6)return;
    const g=c.createRadialGradient(x,y-b*.4,0,x,y-b*.4,b*1.2);g.addColorStop(0,"rgba(255,150,60,.5)");g.addColorStop(1,"rgba(255,140,60,0)");c.fillStyle=g;c.fillRect(0,0,W,H);
    const e=Math.sin(T*3.1)*b*.05+U*b*.5;c.fillStyle="#FFC766";c.beginPath();c.moveTo(x,y);c.bezierCurveTo(x-b*.34,y-b*.3,x-b*.12+e,y-b*.7,x+e,y-b);c.bezierCurveTo(x+b*.12+e,y-b*.7,x+b*.34,y-b*.3,x,y);c.fill()}}
// Alev ve duman: uç noktası (0,0) olan küçük tuval. U: üfleme (0-1), S: sönünce geçen saniye (<0: yanıyor)
const DGU_AFS=`precision mediump float;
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
function dguAlevGL(cv){
  const gl=cv.getContext("webgl",{alpha:true,premultipliedAlpha:true,antialias:false,preserveDrawingBuffer:false});if(!gl)return null;
  const sh=(t,s)=>{const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(o)||"gl");return o};
  const p=gl.createProgram();gl.attachShader(p,sh(gl.VERTEX_SHADER,DGU_VS));gl.attachShader(p,sh(gl.FRAGMENT_SHADER,DGU_AFS));gl.bindAttribLocation(p,0,"a");gl.linkProgram(p);gl.useProgram(p);
  gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);
  const u=n=>gl.getUniformLocation(p,n),r=u("R"),t=u("T"),f=u("U"),s=u("S");
  return(T,U,S)=>{gl.viewport(0,0,cv.width,cv.height);gl.uniform2f(r,cv.width,cv.height);gl.uniform1f(t,T);gl.uniform1f(f,U);gl.uniform1f(s,S);gl.drawArrays(gl.TRIANGLES,0,3)};
}
// Pastanın görseldeki yeri (çizimden ölçüldü): mum ucu, ayağın altı, bir birimin boyu
const DGU_YER={"dik": {"w": 1080, "h": 1920, "alev": [0.5044, 0.5387], "alt": 0.8912, "birim": 0.1227}, "yatay": {"w": 1920, "h": 1200, "alev": [0.7337, 0.345], "alt": 0.9089, "birim": 0.1962}};
const DGU_IK={pay:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 15V4m0 0L8 8m4-4 4 4M5 13v5a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-5"/></svg>',x:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>'};
const DGU_SOZ={a:["Şşş,","dilek vakti"],a2:"İçinden söyle, kimse duymaz. Sonra mumu üfle.",b2:"Dileğini duymadık. İyi ki aramızdasın.",c:["Doğum günümü","Kulis unutmadı"],c2:"Ama dileğimi onlar dahi bilmiyor."};
// Açık perdenin y yüksekliğinde (0-1) örttüğü pay (yarım ekranın payı) ve saçağın boyu (px): DGU_FS'teki hesapla aynı. Yazı perdenin altına girmesin.
function dguKenar(y,yatay){const by=.6,u=Math.min(1,y/by),s=u*u*(3-2*u);return (y<by?.8-.63*Math.pow(s,.72):.17+.23*Math.pow(Math.min(1,(y-by)/(1-by)),.6))*(yatay?.40:.50)}
const dguSacak=(w,h)=>.11*Math.min(h,w*2.1);
// Resimler inmeden ekrana hiçbir şey konmaz. Dönen söz: true = gösterildi, false = resimler gelmedi, daha sonra yeniden denenir.
async function dogumGunuEkrani(o){
  o=o||{};const yn0=innerWidth/innerHeight>=1.15?"yatay":"dik";
  const indi=await Promise.race([Promise.all(["mum","isik"].map(a=>new Promise((ok,no)=>{const i=new Image();i.onload=()=>(i.decode?i.decode():Promise.resolve()).then(ok,ok);i.onerror=no;i.src=DGU_YOL+yn0+"-"+a+".webp"}))).then(()=>true,()=>false),new Promise(r=>setTimeout(()=>r(false),15e3))]);
  if(!indi||(o.uygunMu&&!o.uygunMu())||document.getElementById("perdeOv"))return false;
  const sz=DGU_SOZ;
  const ov=document.createElement("div");ov.id="perdeOv";ov.className="dgu";ov.setAttribute("role","dialog");ov.setAttribute("aria-modal","true");ov.setAttribute("aria-label","Doğum günün kutlu olsun");
  ov.innerHTML=`<img class="dgu-im dgu-isik" alt=""><img class="dgu-im dgu-mum" alt=""><div class="dgu-karart"></div><canvas class="dgu-toz"></canvas><canvas class="dgu-alev"></canvas>
   <div class="dgu-yazi dgu-y1"><b>${sz.a.join("<br>")}</b><span>${sz.a2}</span></div>
   <div class="dgu-yazi dgu-y2" aria-live="polite"><b>İyi ki doğdun${o.ad?`,<br>${esc(o.ad)}`:""}</b><span>${sz.b2}</span></div>
   <canvas class="dgu-perde"></canvas>
   <div class="dgu-alt dgu-b1"><button type="button" class="dgu-dolu dgu-ufle">Mumu üfle</button></div>
   <div class="dgu-alt dgu-b2"><button type="button" class="dgu-dolu dgu-pay">${DGU_IK.pay}Paylaş</button><button type="button" class="dgu-bos dgu-gir">Kulis'e gir</button></div>
   <button type="button" class="dgu-kapat" aria-label="Kapat">${DGU_IK.x}</button>`;
  document.body.appendChild(ov);
  const q=s=>ov.querySelector(s),pc=q(".dgu-perde"),tc=q(".dgu-toz"),ac=q(".dgu-alev"),im=[q(".dgu-isik"),q(".dgu-mum")],kr=q(".dgu-karart"),c2=tc.getContext("2d");
  const az=matchMedia("(prefers-reduced-motion: reduce)").matches;
  let perde=null,alev=null,pcv=pc,acv=ac;try{perde=dguPerdeGL(pc)}catch(e){console.warn("perde",e)}try{alev=dguAlevGL(ac)}catch(e){console.warn("alev",e)}
  if(!perde){const y=document.createElement("canvas");y.className="dgu-perde";pc.replaceWith(y);pcv=y;perde=dguPerdeDuz(y)}
  if(!alev){const y=document.createElement("canvas");y.className="dgu-alev";ac.replaceWith(y);acv=y;alev=dguAlevDuz(y)}
  let kip="";
  const boy=()=>{const w=innerWidth,h=innerHeight,k=Math.min(devicePixelRatio||1,1.6);
    [pcv,tc].forEach(c=>{c.width=Math.round(w*k);c.height=Math.round(h*k)});
    const yn=w/h>=1.15?"yatay":"dik";if(yn!==kip){kip=yn;im[0].src=`${DGU_YOL}${kip}-isik.webp`;im[1].src=`${DGU_YOL}${kip}-mum.webp`}
    ov.classList.toggle("dgu-yatay",kip==="yatay");
    const Y=DGU_YER[kip],s=Math.max(w/Y.w,h/Y.h),W=Y.w*s,H=Y.h*s,altBos=kip==="dik"?88:h*.05;
    const ox=(W-w)/2,oy=Math.max(0,Math.min(H-h,Y.alt*H-(h-altBos)));
    im.forEach(i=>{i.style.width=W+"px";i.style.height=H+"px";i.style.left=-ox+"px";i.style.top=-oy+"px"});
    const ax=Y.alev[0]*W-ox,ay=Y.alev[1]*H-oy,b=Y.birim*H*.30; // alevin boyu
    acv.style.width=b*3.2+"px";acv.style.height=b*6.4+"px";acv.style.left=ax-b*1.6+"px";acv.style.top=ay-b*5.4+"px";acv.width=Math.round(b*3.2*k*1.2);acv.height=Math.round(b*6.4*k*1.2);
    const yz=ov.querySelectorAll(".dgu-yazi");
    // uzun takma ad perdeye değmesin: satır sığana kadar yazı küçülür
    yz.forEach(y=>{const b=y.querySelector("b");b.style.fontSize="";let f=parseFloat(getComputedStyle(b).fontSize);b.style.whiteSpace="nowrap";b.style.display="inline-block";while(f>18&&b.offsetWidth>y.clientWidth)b.style.fontSize=(f-=1)+"px";b.style.display="";b.style.whiteSpace="";y._f=f});
    if(kip==="dik")yz.forEach(y=>{y.style.top="auto";y.style.bottom=h-ay+b*1.25+Math.max(12,h*.03)+"px";
      // saçağın altında ve iki perdenin arasında kalsın
      const m=y.querySelector("b"),r=document.createRange();r.selectNodeContents(m);
      for(let f=y._f;f>16;f-=1){const ust=h-parseFloat(y.style.bottom)-y.offsetHeight,en=w*(1-dguKenar(Math.max(0,(ust+f*.6)/h),false))-14;if(ust>=dguSacak(w,h)+2&&r.getBoundingClientRect().width<=en)break;m.style.fontSize=f-1+"px"}
      // geniş yazı tipinde başlık küçülmesi yetmezse alt yazı da küçülür
      const sp=y.querySelector("span");sp.style.fontSize="";for(let f=parseFloat(getComputedStyle(sp).fontSize);f>12&&h-parseFloat(y.style.bottom)-y.offsetHeight<dguSacak(w,h)+2;f-=.5)sp.style.fontSize=f-.5+"px"});
    else{const m=h*.46;yz.forEach(y=>{y.style.bottom="auto";y.style.top=m-y.offsetHeight/2-24+"px"});ov.querySelectorAll(".dgu-alt").forEach((a,i)=>{a.style.top=m+yz[i].offsetHeight/2+"px"})}
    if(kip==="dik")ov.querySelectorAll(".dgu-alt").forEach(a=>a.style.top="");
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
  const bitir=()=>{if(bit)return;bit=true;ov.classList.add("dgu-git");document.removeEventListener("keydown",tus);setTimeout(()=>ov.remove(),700)};
  // ekran nasıl kalkarsa kalksın (buton, geri tuşu, gelen arama) arkada iş kalmasın
  const topla=()=>{cancelAnimationFrame(raf);removeEventListener("resize",boy);document.removeEventListener("keydown",tus);[pcv,acv].forEach(c=>{try{const x=c.getContext("webgl");x&&x.getExtension("WEBGL_lose_context").loseContext()}catch(e){}})};
  const tus=e=>{if(e.key==="Escape"&&!q(".dgu-pay2"))bitir()};document.addEventListener("keydown",tus);
  document.fonts&&document.fonts.ready.then(()=>bit||!ov.isConnected||boy());
  const kare=t=>{son=t;
    if(uf===null&&t>OTO)uf=t;
    const P=cl((t-Z.a)/Z.b);if(perde)perde(P,az?0:t);
    const u=uf===null?-1:t-uf,U=u<0?0:yu(u/.45),S=u<.45?-1:u-.45;
    if(alev)alev(az?0:t,U,S);
    const isik=u<0?0:yu((u-1.3)/1.7),kar=u<0?0:yu((u-.35)/.35)*.80*(1-yu((u-1.2)/1.3));
    im[1].style.opacity=(1-isik)*(u<0&&!az?.95+.05*Math.sin(t*7.3)*Math.sin(t*2.9):1);kr.style.opacity=kar;
    tozCiz(t,Math.max(.25*yu((t-2)/2)*(u<0?1:1-yu(u*2)),isik));
    ov.classList.toggle("dgu-a1",t>Z.y&&u<.1);ov.classList.toggle("dgu-a2",u>2.3);if(u>=.1)ov.classList.add("dgu-s");
  };
  q(".dgu-ufle").onclick=e=>{e.stopPropagation();ufle()};// g1-ust-pencere.js geri tuşunda bu kutuya kendi "tıklar" (isTrusted değil): önce paylaşma penceresi, sonra ekran kapanır
  ov.onclick=e=>{if(e.isTrusted)return ufle();const p=q(".dgu-pay2");if(p)p.kapat();else bitir()};
  q(".dgu-kapat").onclick=e=>{e.stopPropagation();bitir()};q(".dgu-gir").onclick=e=>{e.stopPropagation();bitir()};
  q(".dgu-pay").onclick=e=>{e.stopPropagation();dguPaylas(ov,o)};
  const dng=n=>{if(t0===null)t0=n;if(!ov.isConnected){topla();return}kare((n-t0)/1000);raf=requestAnimationFrame(dng)};
  requestAnimationFrame(()=>{ov.classList.add("dgu-gor");raf=requestAnimationFrame(dng)});
  return true;
}
/* ---- Paylaşma görseli, 1080x1920 ----
   Zemin (sahne, pasta, logo, "İtiraf & Sohbet") hazır resim: icons/dogumgunu/paylas.jpg. Üstüne sadece yazı çizilir.
   Yazılar Instagram'ın üst çubuğu ile alt cevap kutusunun dışında kalır. AYNI KOD functions/dogum-gorsel.js'te de var
   (Android uygulamasında paylaşma sayfası); tests/sunucu/dogum-gunu.cjs ikisinin aynı olduğuna bakar. */
/*GORSEL*/
async function dguGorsel(kok,ad){
  const W=1080,H=1920,cv=document.createElement("canvas");cv.width=W;cv.height=H;const x=cv.getContext("2d");
  try{await Promise.race([Promise.all(["italic 500 100px Newsreader","600 34px Figtree","800 34px Figtree"].map(f=>document.fonts.load(f,"İşğ"))),new Promise(r=>setTimeout(r,4000))])}catch(e){}
  const im=await new Promise((r,e)=>{const i=new Image();i.crossOrigin="anonymous";i.onload=()=>r(i);i.onerror=e;i.src=kok+"icons/dogumgunu/paylas.jpg"});x.drawImage(im,0,0,W,H);
  const SR="Newsreader, Georgia, serif",SN="Figtree, system-ui, sans-serif",sat=ad?["İyi ki doğdun,",ad]:["Doğum günümü","Kulis unutmadı"],alt=ad?"Doğum günümü Kulis unutmadı.":"Ama dileğimi onlar dahi bilmiyor.";
  x.textAlign="center";x.textBaseline="alphabetic";let fs=112;for(;fs>40;fs-=4){x.font=`italic 500 ${fs}px ${SR}`;if(Math.max(...sat.map(t=>x.measureText(t).width))<=W-150)break}
  const lh=fs*1.1,y0=640-lh/2+fs*.1;x.shadowColor="rgba(8,2,4,.6)";x.shadowBlur=24;
  sat.forEach((t,i)=>{const w=x.measureText(t).width,g=x.createLinearGradient(W/2-w/2,0,W/2+w/2,60);g.addColorStop(0,"#FFF1D6");g.addColorStop(.55,"#FFC59B");g.addColorStop(1,"#FF8A65");x.fillStyle=g;x.fillText(t,W/2,y0+i*lh)});
  x.fillStyle="#FBEFD9";x.font=`600 38px ${SN}`;x.fillText(alt,W/2,y0+lh+84);x.shadowBlur=0;
  x.font=`800 42px ${SN}`;const uw=x.measureText("kulistr.com").width+84,ux=W/2-uw/2,uy=y0+lh+116;x.fillStyle="#FF8A65";x.beginPath();x.moveTo(ux+40,uy);x.arcTo(ux+uw,uy,ux+uw,uy+80,40);x.arcTo(ux+uw,uy+80,ux,uy+80,40);x.arcTo(ux,uy+80,ux,uy,40);x.arcTo(ux,uy,ux+uw,uy,40);x.closePath();x.fill();
  x.fillStyle="#2A0F05";x.fillText("kulistr.com",W/2,y0+lh+170);
  return cv;
}
/*GORSEL-SON*/
/* ---- Paylaşma penceresi ----
   Telefonun paylaşma ekranı dosya alabiliyorsa "Paylaş"; yoksa "Görseli indir". Android uygulamasının içindeki tarayıcıda ikisi de yok:
   görsel, telefonun kendi tarayıcısında açılan küçük sayfadan paylaşılır (functions/dogum-gorsel.js). Takma ad adresin # kısmında gider, sunucuya ulaşmaz. */
const DGU_SAYFA="https://europe-west1-kulis-1647d.cloudfunctions.net/dogumGorsel";
function dguPaylas(ov,o){
  if(ov.querySelector(".dgu-pay2"))return;
  let and=false;try{and=IS_CAP&&!!window.Capacitor&&window.Capacitor.getPlatform()==="android"}catch(e){}
  const p=document.createElement("div");p.className="dgu-pay2";p.setAttribute("role","dialog");p.setAttribute("aria-modal","true");p.setAttribute("aria-label","Doğum gününü paylaş");
  p.innerHTML=`<div class="dgu-kart"><h2>Doğum gününü paylaş</h2><div class="sh-prev dgu-onk"><img class="dgu-on" alt="Paylaşılacak görsel"></div>${o.ad?`<label><span>Takma adım yazsın<small>Kapalıyken görselde Kulis'teki adın görünmez.</small></span><input type="checkbox" role="switch"></label>`:""}
    <p class="dgu-yok" hidden>Görsel hazırlanamadı. İnternetini kontrol edip yeniden dene.</p>
    <div class="dgu-bt">${and?`<a class="dgu-dolu dgu-dis" target="_blank" rel="noopener">${DGU_IK.pay}Paylaş</a>`:`<button type="button" class="dgu-dolu dgu-go" hidden>${DGU_IK.pay}Paylaş</button><a class="dgu-dl dgu-dolu" download="kulis-dogum-gunu.jpg">Görseli indir</a>`}<button type="button" class="dgu-bos dgu-vz">Kapat</button></div></div>`;
  ov.appendChild(p);requestAnimationFrame(()=>p.classList.add("dgu-gor2"));
  const q=s=>p.querySelector(s),ch=q("input");let url="",dosya=null,sira=0;
  const kapat=()=>{document.removeEventListener("keydown",tus);p.classList.remove("dgu-gor2");setTimeout(()=>{p.remove();url&&URL.revokeObjectURL(url)},260)};p.kapat=kapat;
  const tus=e=>{if(e.key==="Escape")kapat()};document.addEventListener("keydown",tus);
  const ciz=async()=>{const n=++sira,ad=ch&&ch.checked?o.ad:"";if(and)q(".dgu-dis").href=DGU_SAYFA+(ad?"#"+encodeURIComponent(ad):"");
    let bl=null;try{const cv=await dguGorsel("",ad);bl=await new Promise(r=>cv.toBlob(r,"image/jpeg",.92))}catch(e){}
    if(n!==sira||!p.isConnected)return;q(".dgu-yok").hidden=!!bl;if(!bl)return;
    const eski=url;url=URL.createObjectURL(bl);dosya=new File([bl],"kulis-dogum-gunu.jpg",{type:"image/jpeg"});q(".dgu-on").src=url;eski&&setTimeout(()=>URL.revokeObjectURL(eski),500);if(and)return;
    let v=false;try{v=!!(navigator.canShare&&navigator.canShare({files:[dosya]}))}catch(e){}
    q(".dgu-go").hidden=!v;const d=q(".dgu-dl");d.href=url;d.className="dgu-dl "+(v?"dgu-bos":"dgu-dolu")};
  ciz();if(ch)ch.onchange=ciz;
  if(and)q(".dgu-dis").onclick=()=>track("dogum_paylas");
  else{q(".dgu-go").onclick=()=>{track("dogum_paylas");navigator.share({files:[dosya],text:"Doğum günümü Kulis unutmadı: https://kulistr.com"}).catch(()=>{})};q(".dgu-dl").onclick=()=>track("dogum_paylas")}
  q(".dgu-vz").onclick=kapat;p.onclick=e=>{e.stopPropagation();if(e.target===p)kapat()};
}
