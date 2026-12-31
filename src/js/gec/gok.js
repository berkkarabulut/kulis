/* ============ GÖKYÜZÜ SAHNESİ VE BEŞ YENİ BÖLÜM (geç parça, 31 Aralık 2026) ============
   1) Bu gece göğünde ne var  2) Gün batımı Türkiye'yi geziyor  3) Gökyüzü sorusu  4) Doğduğun gecenin göğü  5) Yeni ay dileği
   SAYFA işaretli parçalar functions/gok-gorsel-kod.js'e kopyalanır (node build/gok-sayfa.mjs): Android uygulamasının paylaşma sayfası aynı görseli çizer.
   Hepsi üyenin yaşadığı şehre göre (gkIl, a5-gokyuzu.js); seçmeyende Ankara. Konumlar burada hesaplanır, dışarıya istek gitmez.
   Gezegen: JPL'in yaklaşık yörünge değerleri (1800-2050). Ay: Astronomical Almanac'ın kısa formülü, hata yarım dereceden az.
   Doğum yeri ve saati Kulis Astroloğu ile aynı kayıtta (users/{uid}/private/dogum). Dilek, Geleceğe mektup altyapısını kullanır (a6-mektup.js). */
/*SAYFA*/
const GD=Math.PI/180,g360=x=>((x%360)+360)%360,gokGun=t=>t/864e5-10957.5;
const GOK_YOR={Merkür:[.38709927,3.7e-7,.20563593,1.906e-5,7.00497902,-.00594749,252.2503235,149472.67411175,77.45779628,.16047689,48.33076593,-.12534081],Venüs:[.72333566,3.9e-6,.00677672,-4.107e-5,3.39467605,-.0007889,181.9790995,58517.81538729,131.60246718,.00268329,76.67984255,-.27769418],
 Dünya:[1.00000261,5.62e-6,.01671123,-4.392e-5,-.00001531,-.01294668,100.46457166,35999.37244981,102.93768193,.32327364,0,0],Mars:[1.52371034,1.847e-5,.0933941,7.882e-5,1.84969142,-.00813131,-4.55343205,19140.30268499,-23.94362959,.44441088,49.55953891,-.29257343],
 Jüpiter:[5.202887,-.00011607,.04838624,-.00013253,1.30439695,-.00183714,34.39644051,3034.74612775,14.72847983,.21252668,100.47390909,.20469106],Satürn:[9.53667594,-.0012506,.05386179,-.00050991,2.48599187,.00193609,49.95424423,1222.49362201,92.59887831,-.41897216,113.66242448,-.28867794]};
const GOK_RENK={Merkür:"#D9CBB8",Venüs:"#FFF6DC",Mars:"#FF9B6A",Jüpiter:"#FFE3B5",Satürn:"#F3D58A"},GOK_BOY={Merkür:2.4,Venüs:5,Mars:3,Jüpiter:4.4,Satürn:3};
function gokYor(ad,T){const y=GOK_YOR[ad],v=i=>y[i]+y[i+1]*T,a=v(0),e=v(2),I=v(4)*GD,L=v(6),p=v(8),O=v(10)*GD,M=g360(L-p)*GD,w=p*GD-O;let E=M+e*Math.sin(M);for(let i=0;i<6;i++)E-=(E-e*Math.sin(E)-M)/(1-e*Math.cos(E));
  const x=a*(Math.cos(E)-e),q=a*Math.sqrt(1-e*e)*Math.sin(E),cw=Math.cos(w),sw=Math.sin(w),cO=Math.cos(O),sO=Math.sin(O),cI=Math.cos(I),sI=Math.sin(I);
  return [(cw*cO-sw*sO*cI)*x+(-sw*cO-cw*sO*cI)*q,(cw*sO+sw*cO*cI)*x+(-sw*sO+cw*cO*cI)*q,sw*sI*x+cw*sI*q]}
const gokEk=(lo,la)=>{const e=23.4393*GD,l=lo*GD,b=la*GD;return {ra:g360(Math.atan2(Math.sin(l)*Math.cos(e)-Math.tan(b)*Math.sin(e),Math.cos(l))/GD),dec:Math.asin(Math.sin(b)*Math.cos(e)+Math.cos(b)*Math.sin(e)*Math.sin(l))/GD}};
function gokTut(t){const T=gokGun(t)/36525,s=(a,b)=>Math.sin((a+b*T)*GD);
  return {lo:g360(218.32+481267.881*T+6.29*s(135,477198.87)-1.27*s(259.3,-413335.36)+.66*s(235.7,890534.22)+.21*s(269.9,954397.74)-.19*s(357.5,35999.05)-.11*s(186.5,966404.03)),la:5.13*s(93.3,483202.02)+.28*s(228.2,960400.89)-.28*s(318.3,6003.15)-.17*s(217.6,-407332.21)}}
const gokGunesLo=t=>{const e=gokYor("Dünya",gokGun(t)/36525);return g360(Math.atan2(-e[1],-e[0])/GD+1.397*gokGun(t)/36525)};
// ad: Güneş, Ay ya da gezegen → sağ açıklık ve dik açıklık
function gokYer(ad,t){if(ad==="Ay"){const m=gokTut(t);return gokEk(m.lo,m.la)}if(ad==="Güneş")return gokEk(gokGunesLo(t),0);
  const T=gokGun(t)/36525,e=gokYor("Dünya",T),p=gokYor(ad,T),x=p[0]-e[0],y=p[1]-e[1],z=p[2]-e[2];return gokEk(g360(Math.atan2(y,x)/GD+1.397*T),Math.atan2(z,Math.hypot(x,y))/GD)}
// ufka göre: yük (derece) ve yön (kuzey 0, doğu 90)
function gokUfuk(q,t,k){const H=(280.46061837+360.98564736629*gokGun(t)+k[1]-q.ra)*GD,f=k[0]*GD,d=q.dec*GD,s=Math.sin(d)*Math.sin(f)+Math.cos(d)*Math.cos(f)*Math.cos(H);
  return {yuk:Math.asin(s)/GD,yon:g360(Math.atan2(-Math.cos(d)*Math.sin(H),Math.sin(d)*Math.cos(f)-Math.cos(d)*Math.sin(f)*Math.cos(H))/GD)}}
function gokBak(ad,t,k){const u=gokUfuk(gokYer(ad,t),t,k);if(ad==="Ay")u.yuk-=.95*Math.cos(u.yuk*GD);return u}
/*SAYFA-SON*/
const gokKonum=il=>GK_YER[DOGUM_IL.indexOf(il||gkIl())]||GK_YER[6];
const gokSS=t=>{const d=new Date(t+108e5);return String(d.getUTCHours()).padStart(2,"0")+":"+String(d.getUTCMinutes()).padStart(2,"0")};
const GOK_YON=["kuzeyde","kuzeydoğuda","doğuda","güneydoğuda","güneyde","güneybatıda","batıda","kuzeybatıda"],gokYonAd=y=>GOK_YON[Math.round(y/45)%8];
// Ay'ın Güneş'ten uzaklığı (0 yeni ay, 180 dolunay) ve sıradaki evre anı
/*SAYFA*/
const gokEvre=t=>g360(gokTut(t).lo-gokGunesLo(t));
/*SAYFA-SON*/
function gokEvreAni(hedef,t){let a=t+g360(hedef-gokEvre(t))/12.19*864e5;for(let i=0;i<8;i++){let f=g360(gokEvre(a)-hedef);if(f>180)f-=360;a-=f/12.19*864e5}return a}
// bu gece: gün batımından gün doğumuna. Gece yarısından sonra bakan o anki geceyi görür
function gokGece(t){const g=gkGunes(t);if(t<g.dogus)return {bas:gkGunes(t-864e5).batis,son:g.dogus};return {bas:g.batis,son:gkGunes(t+864e5).dogus}}
let GOK_BG=null;
function gokBuGece(t){
  const n=gokGece(t),il=gkIl(),an=il+n.bas;if(GOK_BG&&GOK_BG.an===an)return GOK_BG;const k=gokKonum(),l=[],AD=12*6e4;
  for(const ad of ["Venüs","Jüpiter","Mars","Satürn"]){let b=0,s=0,iyi=null;for(let x=n.bas;x<=n.son;x+=AD){if(gokBak("Güneş",x,k).yuk>-7)continue;const u=gokBak(ad,x,k);if(u.yuk<8)continue;if(!b)b=x;s=x;if(!iyi||u.yuk>iyi.yuk)iyi={...u,t:x}}
    if(b&&s-b>=24*6e4)l.push({ad,bas:b,son:s,iyi,ilk:gokBak(ad,b,k),hep:s-b>84e5*4})}
  let dog=0,bat=0,o=null;for(let x=n.bas;x<=n.son;x+=5*6e4){const y=gokBak("Ay",x,k).yuk>-.3;if(o===false&&y&&!dog)dog=x;if(o===true&&!y&&!bat)bat=x;o=y}
  return GOK_BG={an,bas:n.bas,son:n.son,gez:l,ay:{dog,bat,ilk:gokBak("Ay",n.bas,k).yuk>0}}}
function gokAyYazi(a){return a.dog?`Ay ${gokSS(a.dog)} sularında doğuyor`:a.bat?`Ay ${gokSS(a.bat)} sularına kadar gökte`:a.ilk?"Ay bütün gece gökte":"Bu gece Ay görünmüyor"}
function gokGezYazi(x,g){const bastan=x.bas-g.bas<90*6e4,sona=g.son-x.son<90*6e4;return bastan&&sona?`Hava kararınca ${gokYonAd(x.ilk.yon)}, bütün gece görünür`:bastan?`Hava kararınca ${gokYonAd(x.ilk.yon)}, ${gokSS(x.son)} sularına kadar`:sona?`${gokSS(x.bas)} sularında ${gokYonAd(x.ilk.yon)} belirir, sabaha kadar görünür`:`${gokSS(x.bas)} ile ${gokSS(x.son)} arası, ${gokYonAd(x.iyi.yon)}`}
// her yıl aynı günlerde: ay, gün, ad, açıklama (en yoğun gece)
const GOK_YAGMUR=[[1,3,"Quadrantid","Saatte onlarca kayan yıldız"],[4,22,"Lirid","Yılın bahar göktaşı yağmuru"],[5,5,"Eta Kova","Sabaha karşı daha iyi görünür"],[8,12,"Perseid","Yazın en meşhur kayan yıldızları"],[10,21,"Orionid","Gece yarısından sonra"],[11,17,"Leonid","Hızlı ve parlak geçer"],[12,13,"Geminid","Yılın en kalabalık yağmuru"]];
function gokOlay(t){const d=new Date(t+108e5),l=[];for(const y of [d.getUTCFullYear(),d.getUTCFullYear()+1])for(const [a,g,ad,n] of GOK_YAGMUR){const f=Math.round((Date.UTC(y,a-1,g)-Date.UTC(d.getUTCFullYear(),d.getUTCMonth(),d.getUTCDate()))/864e5);if(f>=0&&f<=14)l.push({f,b:"Kayan yıldızlar",n:`${ad} yağmuru ${f===0?"bu gece":f===1?"yarın gece":`${g} ${AYLAR[a-1]} gecesi`} en yoğun. ${n}, şehir ışığından uzak dur.`})}
  const tf=Math.ceil((Date.UTC(2027,7,2)-Date.UTC(d.getUTCFullYear(),d.getUTCMonth(),d.getUTCDate()))/864e5);
  if(tf>=0&&tf<=60){const [y,s]=GOK_TUTULMA.split(";")[Math.max(0,DOGUM_IL.indexOf(gkIl()))].split(",");l.push({f:tf,b:"Güneş tutulması",n:`2 Ağustos'ta ${gkEk(gkIl())} Güneş'in %${y}'i kapanacak, en çok ${s} sularında. Tutulma gözlüğü olmadan bakma.`})}
  const dl=gokEvreAni(180,t-864e5/2),yn=gokEvreAni(0,t-864e5/2),e=dl<yn?["Dolunay",dl]:["Yeni ay",yn],x=new Date(e[1]+108e5);l.push({f:99,b:e[0],n:`${x.getUTCDate()} ${AYLAR[x.getUTCMonth()]}, saat ${gokSS(e[1])} sularında.`});return l.sort((a,b)=>a.f-b.f)}

// ---- görseller
/*SAYFA*/
const GOK_G={};
const gokResim=a=>GOK_G[a]||(GOK_G[a]=new Promise((ok,no)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=()=>{delete GOK_G[a];no(new Error("görsel inmedi: "+a))};if(window.GOK_KOK)i.crossOrigin="anonymous";i.src=`${window.GOK_KOK||""}icons/gok/${a}.webp`}));
/*SAYFA-SON*/
const gokHava=y=>y>5?"gunduz":y>-4.5?"batis":y>-12?"alaca":"gece";
function gokTuval(c){const r=c.getBoundingClientRect(),d=Math.min(3,window.devicePixelRatio||1),W=Math.max(1,r.width),H=Math.max(1,r.height);if(c.width!==Math.round(W*d))c.width=Math.round(W*d);if(c.height!==Math.round(H*d))c.height=Math.round(H*d);const x=c.getContext("2d");x.setTransform(d,0,0,d,0,0);x.clearRect(0,0,W,H);return {x,W,H}}
/*SAYFA*/
// Ay'ı evresiyle çizer: gölgeli yarı üstüne koyulur, kenarı yumuşak
function gokAyCiz(x,img,cx,cy,r,evre,soluk,hale=r*4.2){
  const c=document.createElement("canvas"),S=Math.ceil(r*6);c.width=c.height=S;const y=c.getContext("2d"),R=S/2,k=Math.cos(evre*GD),art=evre<180;
  y.drawImage(img,0,0,S,S);y.globalCompositeOperation="source-atop";y.fillStyle=soluk?"rgba(120,165,215,.55)":"rgba(6,10,26,.93)";y.filter=`blur(${S*.012}px)`;
  y.beginPath();y.moveTo(R,-4);if(art){y.lineTo(-4,-4);y.lineTo(-4,S+4);y.lineTo(R,S+4)}else{y.lineTo(S+4,-4);y.lineTo(S+4,S+4);y.lineTo(R,S+4)}
  const sag=art?k>0:k<0;y.ellipse(R,R,Math.abs(k)*R,R,0,Math.PI/2,-Math.PI/2,sag);y.closePath();y.fill();
  const il=(1-k)/2;x.save();if(!soluk){const g=x.createRadialGradient(cx,cy,r*.6,cx,cy,hale);g.addColorStop(0,`rgba(214,226,255,${.34*il+.04})`);g.addColorStop(1,"rgba(214,226,255,0)");x.fillStyle=g;x.fillRect(cx-hale,cy-hale,hale*2,hale*2)}
  x.globalAlpha=soluk?.7:1;x.drawImage(c,cx-r,cy-r,r*2,r*2);x.restore()}
function gokParla(x,cx,cy,r,renk){const g=x.createRadialGradient(cx,cy,0,cx,cy,r*5);g.addColorStop(0,renk);g.addColorStop(.16,renk+"99");g.addColorStop(1,renk+"00");x.fillStyle=g;x.fillRect(cx-r*5,cy-r*5,r*10,r*10);x.fillStyle="#fff";x.beginPath();x.arc(cx,cy,r*.62,0,7);x.fill()}
/*SAYFA-SON*/
// sahnenin göğüne Ay, Güneş ve gezegenleri gerçek yerine koyar. Güneye bakılıyor: solda doğu, sağda batı
async function gokSahne(kap,t){
  const k=gokKonum(),gy=gokBak("Güneş",t,k).yuk,h=gokHava(gy);kap.dataset.t=t;
  const r=kap.querySelector(".gok-resim");if(r&&r.dataset.h!==h){const eski=r.dataset.h;r.dataset.h=h;if(eski){const y=r.cloneNode();y.className="gok-resim gok-gelen";y.style.backgroundImage=`url(icons/gok/${h}.webp)`;y.onanimationend=()=>{if(r.dataset.h===h)r.style.backgroundImage=y.style.backgroundImage;y.remove()};r.after(y)}else r.style.backgroundImage=`url(icons/gok/${h}.webp)`}
  let ay;try{ay=await gokResim("ay")}catch(e){return}if(!kap.isConnected||+kap.dataset.t!==t)return;const c=kap.querySelector("canvas"),{x,W,H}=gokTuval(c),ust=H*.08,alt=H*(+kap.dataset.ufuk||.47),yer=u=>({x:W*(.05+.9*(u.yon-62)/236),y:alt-(alt-ust)*Math.min(1,Math.max(0,u.yuk)/66)}),kutu=[];
  x.font="600 11px Figtree, system-ui, sans-serif";x.textAlign="center";x.lineJoin="round";
  const yaz=(ad,p,r)=>{const w=x.measureText(ad).width/2+3;let y=p.y+r+13;const cx=Math.min(W-w-4,Math.max(w+4,p.x));for(let i=0;i<4&&kutu.some(b=>Math.abs(b.x-cx)<b.w+w&&Math.abs(b.y-y)<13);i++)y+=13;kutu.push({x:cx,y,w});x.strokeStyle="rgba(6,10,26,.55)";x.lineWidth=3;x.strokeText(ad,cx,y);x.fillStyle="#fff";x.fillText(ad,cx,y)};
  const gor=[];const gu=gokBak("Güneş",t,k);if(gu.yuk>0&&gu.yon>58&&gu.yon<302){const p=yer(gu),g=x.createRadialGradient(p.x,p.y,0,p.x,p.y,60);g.addColorStop(0,"rgba(255,252,236,1)");g.addColorStop(.16,"rgba(255,246,210,.95)");g.addColorStop(.3,"rgba(255,236,180,.35)");g.addColorStop(1,"rgba(255,236,180,0)");x.fillStyle=g;x.fillRect(p.x-60,p.y-60,120,120)}
  const m=gokBak("Ay",t,k);if(m.yuk>1&&m.yon>58&&m.yon<302){const p=yer(m),R=Math.max(13,H*.055);gokAyCiz(x,ay,p.x,p.y,R,gokEvre(t),gy>-1);gor.push("Ay");yaz("Ay",p,R)}
  if(gy<-4)for(const ad of ["Venüs","Jüpiter","Mars","Satürn"]){const u=gokBak(ad,t,k);if(u.yuk<3||u.yon<58||u.yon>302)continue;const p=yer(u);gokParla(x,p.x,p.y,GOK_BOY[ad],GOK_RENK[ad]);gor.push(ad);yaz(ad,p,GOK_BOY[ad])}
  c.setAttribute("aria-label",gor.length?`Gökyüzünde: ${gor.join(", ")}`:"Gökyüzü");return gor}
const gokSahneHTML=(sinif,ic,ufuk)=>`<div class="gok-sahne ${sinif}" data-ufuk="${ufuk||.47}"><div class="gok-resim"></div><canvas role="img"></canvas>${ic}</div>`;

// ---- 1) Bu gece
function gokOzet(){const g=gokBuGece(Date.now()),x=[...g.gez].sort((a,b)=>["Venüs","Jüpiter","Mars","Satürn"].indexOf(a.ad)-["Venüs","Jüpiter","Mars","Satürn"].indexOf(b.ad))[0];return x?`${x.ad} ${gokGezYazi(x,g).replace(/^H/,"h")}. ${gokAyYazi(g.ay)}.`:gokAyYazi(g.ay)+"."}
function gokGeceAc(){
  const g=gokBuGece(Date.now()),s=Date.now(),t0=Math.max(g.bas-36e5,Math.min(g.son,s<g.bas?g.bas+54e5:s)),bas=g.bas-36e5,adim=6e5,n=Math.round((g.son+18e5-bas)/adim);try{track("gk_gok",{n:"gece"})}catch(e){}
  openSheet(`${gokSahneHTML("gok-buyuk",`<div class="gok-ust"><small>${esc(gkIl())}</small><b id="gokSaatY"></b></div><div class="gok-yonler" aria-hidden="true"><span>Doğu</span><span>Güney</span><span>Batı</span></div>`,.5)}
    <input type="range" class="gok-kaydir" id="gokKay" min="0" max="${n}" value="${Math.round((t0-bas)/adim)}" aria-label="Gecenin saati"><div class="gk-gun-y" style="margin-top:2px"><span>${gokSS(bas)}</span><span>Parmağını kaydır, gece ilerlesin</span><span>${gokSS(bas+n*adim)}</span></div>
    <h2 class="gok-bas">Bu gece ${gkEk(gkIl())}</h2>
    <div class="gok-liste">${[{ad:"Ay",y:gokAyYazi(g.ay).replace(/^Ay (.)/,(_,c)=>c.toLocaleUpperCase("tr"))+`. ${bsAyEvresi().ad}, %${bsAyEvresi().ill} aydınlık.`,r:"#DCE6FF"},...g.gez.map(x=>({ad:x.ad,y:gokGezYazi(x,g)+".",r:GOK_RENK[x.ad]}))].map(x=>`<div><i style="background:${x.r};box-shadow:0 0 10px ${x.r}"></i><span><b>${x.ad}</b><small>${x.y}</small></span></div>`).join("")}</div>
    ${g.gez.length?"":`<p class="gk-not">Bu gece çıplak gözle rahat görünen gezegen yok.</p>`}
    <h4 class="bs-h" style="margin-top:22px">Yaklaşanlar</h4><div class="gok-liste">${gokOlay(s).map(o=>`<div><span><b>${o.b}</b><small>${o.n}</small></span></div>`).join("")}</div>
    <p class="hint" style="margin-top:12px">Yerler şehrine göre hesaplanır. Bulut varsa göremezsin.</p>
    <button class="dice" id="gkGeri" type="button" style="margin-top:10px">Gökyüzü'ne dön</button>`);
  {const kx=$("#gkX");if(kx)kx.onclick=closeSheet}$("#gkGeri").onclick=()=>showGokyuzu();
  const kap=$("#sheet .gok-sahne"),y=$("#gokKay"),ciz=()=>{const t=bas+y.value*adim;$("#gokSaatY").textContent=gokSS(t);y.setAttribute("aria-valuetext",gokSS(t));gokSahne(kap,t)};y.oninput=ciz;ciz()}

// ---- 2) Gün batımı Türkiye'yi geziyor
const gokTR=()=>GOK_TR.split("/").map(h=>h.split(" ").map(p=>p.split(",").map(Number)));
function gokBatisSira(t){const l=DOGUM_IL.slice(0,-1).map((il,i)=>({il,k:GK_YER[i],b:gokBatisSaat(GK_YER[i],t)})).filter(x=>x.il!=="KKTC").sort((a,b)=>a.b-b.b);return {l,ilk:l[0],son:l.at(-1)}}
// gkGunes'in şehir verilebilen hâli: sadece batış
function gokBatisSaat(k,t){const g=Math.floor((t+108e5)/864e5)*864e5-108e5;let a=g+12*36e5,b=g+22*36e5;for(let i=0;i<18;i++){const o=(a+b)/2;gokBak("Güneş",o,k).yuk>-.833?a=o:b=o}return a}
function gokHaritaCiz(c,t){
  const {x,W,H}=gokTuval(c),L=[25.4,45.1],B=[35.6,42.4],cf=Math.cos(39*GD),o=Math.min((W-20)/((L[1]-L[0])*cf),(H-20)/(B[1]-B[0])),ox=(W-(L[1]-L[0])*cf*o)/2,oy=(H-(B[1]-B[0])*o)/2,P=(b,e)=>[ox+(b-L[0])*cf*o,oy+(B[1]-e)*o],yol=new Path2D();
  for(const h of gokTR()){h.forEach((p,i)=>{const [a,b]=P(p[0],p[1]);i?yol.lineTo(a,b):yol.moveTo(a,b)});yol.closePath()}
  // gün, alacakaranlık, gece rengi: küçük tuvalde Güneş'in yüksekliğine göre boyanır, büyütülür
  const n=64,m=32,k=document.createElement("canvas");k.width=n;k.height=m;const y=k.getContext("2d"),im=y.createImageData(n,m),q=gokYer("Güneş",t),R=[[-9,[17,26,66]],[-6,[52,44,112]],[-3.5,[132,66,128]],[-1.5,[226,98,92]],[0,[255,158,84]],[2.5,[255,206,122]],[7,[222,208,146]],[22,[140,184,134]]];
  for(let j=0;j<m;j++)for(let i=0;i<n;i++){const u=gokUfuk(q,t,[B[1]-(oy>0?(j+.5)/m*(B[1]-B[0]):0),L[0]+(i+.5)/n*(L[1]-L[0])]).yuk;let r=R[0][1];for(let z=1;z<R.length;z++)if(u>=R[z-1][0]){const f=Math.min(1,(u-R[z-1][0])/(R[z][0]-R[z-1][0]));r=R[z-1][1].map((v,w)=>v+(R[z][1][w]-v)*f)}const a=(j*n+i)*4;im.data.set([r[0],r[1],r[2],255],a)}
  y.putImageData(im,0,0);x.save();x.shadowColor="rgba(255,176,120,.35)";x.shadowBlur=22;x.fillStyle="#1a2450";x.fill(yol);x.restore();x.save();x.clip(yol);x.imageSmoothingQuality="high";const [a0,b0]=P(L[0],B[1]);x.drawImage(k,a0,b0,(L[1]-L[0])*cf*o,(B[1]-B[0])*o);x.restore();x.strokeStyle="rgba(255,255,255,.38)";x.lineWidth=1;x.stroke(yol);
  const ben=sehrim().il?gkIl():"";DOGUM_IL.slice(0,-1).forEach((il,i)=>{if(il==="KKTC"&&il!==ben)return;const e=GK_YER[i],u=gokUfuk(q,t,e).yuk,[a,b]=P(e[1],e[0]),yn=Math.min(1,Math.max(0,(1-u)/5));if(yn>0){const r=/^(İstanbul|Ankara|İzmir)$/.test(il)?9:5.5,g=x.createRadialGradient(a,b,0,a,b,r);g.addColorStop(0,`rgba(255,226,150,${.95*yn})`);g.addColorStop(.3,`rgba(255,190,96,${.55*yn})`);g.addColorStop(1,"rgba(255,170,80,0)");x.fillStyle=g;x.fillRect(a-r,b-r,r*2,r*2)}else{x.fillStyle="rgba(60,50,30,.35)";x.beginPath();x.arc(a,b,1.1,0,7);x.fill()}
    if(il===ben){x.strokeStyle="#fff";x.lineWidth=2;x.beginPath();x.arc(a,b,6,0,7);x.stroke();x.font="700 12px Figtree, system-ui, sans-serif";const w=x.measureText(il).width/2+8,cx=Math.min(W-w-3,Math.max(w+3,a)),yy=b<H*.35?b+22:b-13;x.fillStyle="rgba(8,12,30,.78)";rr(x,cx-w,yy-13,w*2,19,9.5);x.fill();x.fillStyle="#fff";x.textAlign="center";x.fillText(il,cx,yy+1)}})}
function gokBatisYazi(t,s){const il=gkIl(),b=gokBatisSaat(gokKonum(),t);if(t<s.ilk.b)return `Güneş ilk ${gkEk(s.ilk.il)}, ${gokSS(s.ilk.b)} sularında batacak. ${gkEk(il)} ${gokSS(b)}.`;if(t<s.son.b){const n=s.l.filter(x=>x.b<=t);return `Güneş şu an ${n.at(-1).il} tarafında batıyor. ${gkEk(il)} ${t<b?gokSS(b)+" sularında batacak":gokSS(b)+" sularında battı"}.`}return `Bugün güneş en son ${gkEk(s.son.il)} battı, saat ${gokSS(s.son.b)}. ${gkEk(il)} ${gokSS(b)}.`}
let GOK_OYN=0;
function gokBatisOyna(){const c=$("#gokHarita"),b=$("#gokIzle"),y=$("#gokHaritaS");if(!c||!b)return;cancelAnimationFrame(GOK_OYN);const s=gokBatisSira(Date.now()),a=s.ilk.b-30*6e4,z=s.son.b+45*6e4,T=11e3,t0=performance.now();b.disabled=true;try{track("gk_gok",{n:"batis"})}catch(e){}
  const k=n=>{if(!c.isConnected)return;const o=Math.min(1,(n-t0)/T),t=a+(z-a)*o;gokHaritaCiz(c,t);y.textContent=gokSS(t);if(o<1)GOK_OYN=requestAnimationFrame(k);else{b.disabled=false;b.textContent="Yeniden izle"}};GOK_OYN=requestAnimationFrame(k)}

// ---- 3) Gökyüzü sorusu: üyenin şehrinde güneş batınca açılır, gece yarısına kadar durur. Cevap normal itiraf olarak gider
// Günün sorusu'ndan ayrı durur: her soru gökle ilgilidir. 60 soru, aynı soru 2 ay dolmadan gelmez ve sıra tekrar etmez. Aile sorusu konmaz.
// Dolunay, yeni ay ve kayan yıldız gecelerinin kendi soruları var, o gece gerçekten gökte ne varsa o sorulur.
const GOK_SORU=["Şu an başını kaldırsan ne görüyorsun?", "En son ne zaman yıldızlara uzun uzun baktın?", "Bir yıldıza birinin adını verecek olsan kimin adını verirdin?", "Samanyolu'nu çıplak gözle gördün mü? Neredeydi?", "Bu akşamki gün batımını kiminle izlemek isterdin?", "Gördüğün en güzel gün batımı hangi şehirdeydi?", "Gün doğumu mu, gün batımı mı?", "Ay'a bir not bıraksan ne yazardın?", "Ay'a bakınca aklına kim geliyor?", "Bir geceliğine başka bir şehrin göğüne baksan hangisini seçerdin?", "Bulutları en son neye benzettin?", "Gece yağmur sesi mi, açık gök mü?", "Başka bir gezegene taşınsan yanına kimi alırdın?", "Yıldızların altında uyudun mu hiç? Nasıldı?", "Uzayda bizden başka birileri var mı sence?", "Ay'a tek yön bilet verseler gider miydin?", "Gökyüzünün en çok hangi rengini seviyorsun?", "Uçak penceresinden gördüğün en güzel şey neydi?", "Şimşek çakınca korkar mısın, pencereye mi koşarsın?", "Bütün şehrin ışıkları sönse de yıldızlar görünse, o gece ne yapardın?", "Göğe bakınca kendini küçük mü hissediyorsun, rahatlıyor musun?", "Hoşlandığın kişi bir gezegen olsa hangisi olurdu?", "Şu an seninle aynı Ay'a bakmasını istediğin biri var mı?", "Çatıda bir akşam geçirecek olsan yanında ne olurdu?", "Gökkuşağını en son nerede gördün?", "Bu akşamın göğüne bir şarkı seçsen hangisi olurdu?", "Sis mi, kar mı, yıldızlı gece mi?", "Gökte şekil çizebilsen neyin takımyıldızını yapardın?", "Güneş bugün bir saat geç batsa o saati neye harcardın?", "Bugün hava senin ruh hâline benziyor muydu?", "Pencerenden gök mü görünüyor, karşı apartman mı?", "Balkonda geçirdiğin en güzel gece hangisiydi?", "Göğe bakmak için en iyi yer neresi sence?", "Astronot olsan yukarıda en çok neyi özlerdin?", "Uzaydan tek bir fotoğraf çekme hakkın olsa nereyi çekerdin?", "Ay mı olmak isterdin, Güneş mi?", "Geçen bir uçak görünce nereye gittiğini merak eder misin?", "Karanlıktan korkar mıydın? Şimdi nasıl?", "Yıldızlı bir gecede yola çıksan nereye sürerdin?", "Hangi mevsimin göğünü seviyorsun?", "Kar yağarken gecenin kızıllaştığını fark ettin mi hiç?", "Uzaylılar gelse onları ilk nereye götürürdün?", "Kutup ışıklarını görmek için soğukta kaç saat beklerdin?", "Yeni bir gezegen bulsan adını ne koyardın?", "Güneş batarken genelde neredesin?", "Gün batımı deniz kenarında mı güzel, dağ başında mı?", "Teleskobun olsa ilk neye bakardın?", "Ay'a ilk sen çıksaydın ilk cümlen ne olurdu?", "Gökte gördüğün en garip şey neydi?", "Fırtınada dışarıda olmayı mı seversin, battaniyenin altını mı?", "Şehir ışıkları mı, yıldızlar mı?", "Bir gün hava hiç kararmasa ne yapardın?", "Gün doğumunu en son ne zaman gördün? Uyumamış mıydın, erken mi kalkmıştın?", "Geceyi mi daha çok yaşıyorsun, gündüzü mü?", "Doğduğun gecenin göğüne baktın mı? Sana ne çıktı?", "Telefonunda kaç tane gün batımı fotoğrafı var?", "Burcunun takımyıldızını gökte bulabilir misin?", "Bulutların üstünde bir gün geçirsen yanına ne alırdın?", "Hilal mi, dolunay mı?", "Göğe bakıp birine mesaj attığın oldu mu?"];
const GOK_SORU_OZEL={"dolunay": ["Bu gece dolunay var. Uykun kaçıyor mu?", "Ay bu gece tam yuvarlak. Kime göstermek isterdin?", "Dolunay gecesi yaptığın en garip şey neydi?"], "yeniay": ["Bu gece Ay görünmüyor. Karanlıkta en çok ne düşünürsün?", "Yeni ay başladı. Ay büyürken hayatında ne büyüsün istersin?"], "yagmur": ["Bu gece kayan yıldızlar var. Bir tane görsen ne dilerdin?", "Kayan yıldız görünce tuttuğun bir dilek gerçekleşti mi?"]};
const gokTrGun=t=>Math.floor((t+108e5)/864e5),GOK_SORU_ILK=gokTrGun(Date.UTC(2026,11,31));
function gokSoruBugun(t){
  const g=gokTrGun(t),d=new Date(t+108e5),og=g*864e5-108e5,ev=h=>gokTrGun(gokEvreAni(h,og))===g,n=Math.max(0,g-GOK_SORU_ILK),oz=k=>GOK_SORU_OZEL[k][Math.floor(g/29.53)%GOK_SORU_OZEL[k].length];
  if(ev(180))return oz("dolunay");if(ev(0))return oz("yeniay");if(GOK_YAGMUR.some(y=>y[0]===d.getUTCMonth()+1&&y[1]===d.getUTCDate()))return oz("yagmur");
  const N=GOK_SORU.length,x=n%N,tur=Math.floor(n/N);return GOK_SORU[((tur%2?x^1:x)*7+4)%N]}
const gokSoruAcik=t=>t>=gokBatisSaat(gokKonum(),t);
// son bir gündeki itirafı bugünün sorusuyla başlıyorsa cevaplamıştır
const gokSoruCevap=()=>state.myPosts.some(p=>String(p.t||"").startsWith(gokSoruBugun(Date.now())+"\n")&&(p.ts||0)>Date.now()-864e5);
function gokSoruHTML(t){const a=gokSoruAcik(t),c=gokSoruCevap();return `<div class="gok-kart gok-soru" style="--gok-r:url(icons/gok/${a?"alaca":"batis"}.webp)"><small>Gökyüzü sorusu</small>${a?`<b>${esc(gokSoruBugun(t))}</b><p>${c?"Cevabın akışta. Yarın gün batımında yenisi gelir.":"Gece yarısına kadar açık."}</p>${c||!REMOTE?"":`<button type="button" class="btn sm" id="gokCevap">Cevapla</button>`}`:`<b>Güneş batınca açılacak</b><p>${gkEk(gkIl())} bugün ${gokSS(gokBatisSaat(gokKonum(),t))}. Soru gece yarısına kadar durur.</p>`}</div>`}
function gokSoruCevapla(){
  const q=gokSoruBugun(Date.now());if(!state.me){closeSheet();if(typeof misafirKayit==="function")misafirKayit();return}
  closeSheet();setTimeout(()=>{showConfess();const t=$("#cfIn"),g=$("#cfGo"),h=$("#sheet h2");if(!t||!g||!h)return;h.textContent="Gökyüzü sorusu";const m=$("#sheet .mk-mod");if(m)m.remove();h.insertAdjacentHTML("afterend",`<p class="gok-q">“${esc(q)}”</p>`);
    t.placeholder="Cevabın…";t.maxLength=490-q.length;const gir=t.oninput,at=g.onclick;t.oninput=()=>{gir();g.disabled=t.value.trim().length<2;const c=$("#cnt");if(c)c.textContent=`${t.value.length} / ${t.maxLength}`};t.oninput();g.textContent="Cevabı paylaş";
    // itiraf penceresi metni basılan anda okur: soru o an başa eklenir, kutuda sadece cevap kalır
    g.onclick=()=>{const v=t.value;t.value=q+"\n"+v.trim();try{at()}finally{t.value=v}}},220)}

// ---- 4) Doğduğun gecenin göğü: başının üstündeki gök, gerçek yıldızlarla. Kuzey yukarıda, doğu solda (göğe yatarak bakar gibi)
/*SAYFA*/
function gokDisk(x,cx,cy,R,t,k,ay,buyuk){
  const pr=u=>{const r=R*(90-u.yuk)/90,a=u.yon*GD;return [cx-r*Math.sin(a),cy-r*Math.cos(a)]},g=x.createRadialGradient(cx,cy-R*.2,R*.1,cx,cy,R);g.addColorStop(0,"#1b2c66");g.addColorStop(.7,"#0c1638");g.addColorStop(1,"#0a1230");
  x.save();x.beginPath();x.arc(cx,cy,R,0,7);x.fillStyle=g;x.fill();x.clip();const o=R/170;
  x.strokeStyle="rgba(150,185,255,.34)";x.lineWidth=.8*o;const ad=[];for(const s of GOK_TAKIM.split(";")){const [a,l]=s.split(":");let top=[0,0,0];for(const h of l.split("/")){let on=null;for(const p of h.split(" ")){const [r,d]=p.split(",").map(Number),u=gokUfuk({ra:r,dec:d},t,k);if(u.yuk>0){const q=pr(u);if(on){x.beginPath();x.moveTo(...on);x.lineTo(...q);x.stroke()}on=q;top[0]+=q[0];top[1]+=q[1];top[2]++}else on=null}}if(top[2]>4)ad.push([a,top[0]/top[2],top[1]/top[2]])}
  for(const s of GOK_YILDIZ.split(";")){const [r,d,m,c]=s.split(",").map(Number),u=gokUfuk({ra:r,dec:d},t,k);if(u.yuk<0)continue;const [a,b]=pr(u),b1=Math.max(.45,(4.6-m)*.42)*o;x.fillStyle=c===1?"#FFD2A6":c===2?"#CFE0FF":"#fff";if(m<1.6){x.globalAlpha=.22;x.beginPath();x.arc(a,b,b1*2.6,0,7);x.fill()}x.globalAlpha=Math.min(1,.45+(4.4-m)*.2);x.beginPath();x.arc(a,b,b1,0,7);x.fill()}x.globalAlpha=1;
  const kt=[],yz=(a,q,px,rk,dy)=>{if(o<.5)return;x.font=`600 ${px*o}px Figtree, system-ui, sans-serif`;x.textAlign="center";const w=x.measureText(a).width/2,uz=Math.hypot(q[0]-cx,q[1]+dy-cy)+w;if(uz>R-4*o)q=[cx+(q[0]-cx)*(R-4*o-w)/Math.max(1,uz-w+w*.2),q[1]];if(kt.some(z=>Math.abs(z[0]-q[0])<z[2]+w+3*o&&Math.abs(z[1]-q[1]-dy)<px*o*1.15))return;kt.push([q[0],q[1]+dy,w]);x.fillStyle=rk;x.fillText(a,q[0],q[1]+dy)};
  const m=gokBak("Ay",t,k);if(m.yuk>0){const q=pr(m);gokAyCiz(x,ay,q[0],q[1],11*o,gokEvre(t));yz("Ay",q,10,"#fff",22*o)}
  for(const a of ["Venüs","Jüpiter","Mars","Satürn","Merkür"]){const u=gokBak(a,t,k);if(u.yuk<0)continue;const q=pr(u);gokParla(x,q[0],q[1],GOK_BOY[a]*.85*o,GOK_RENK[a]);yz(a,q,10,"#fff",15*o)}
  if(buyuk)for(const [a,p,q] of ad)yz(a,[p,q],8.5,"rgba(176,201,255,.72)",0);
  x.restore();x.strokeStyle="rgba(255,214,170,.55)";x.lineWidth=1.4*o;x.beginPath();x.arc(cx,cy,R,0,7);x.stroke();x.font=`700 ${10*o}px Figtree, system-ui, sans-serif`;x.textAlign="center";x.textBaseline="middle";x.fillStyle="rgba(255,224,190,.9)";for(const [h,a,b] of [["K",0,-1],["G",0,1],["D",-1,0],["B",1,0]])x.fillText(h,cx+a*(R+10*o),cy+b*(R+10*o));x.textBaseline="alphabetic"}
/*SAYFA-SON*/
// Türkiye yerel saatini o günün yaz saatiyle çevirir
function gokYerelUtc(b,s){const [h,m]=s.split(":").map(Number),u=Date.UTC(b.y,b.m-1,b.d,h,m),f=new Intl.DateTimeFormat("en-GB",{timeZone:"Europe/Istanbul",year:"numeric",month:"numeric",day:"numeric",hour:"numeric",minute:"numeric",hourCycle:"h23"}),o=x=>{const p=Object.fromEntries(f.formatToParts(x).map(q=>[q.type,+q.value]));return Date.UTC(p.year,p.month-1,p.day,p.hour,p.minute)-x};return u-o(u-o(u))}
function gokDogum(dg){const b=state.me&&state.me.b;if(!b||!b.y||!dg||!dg.il)return null;let s=dg.saat||"23:00",t=gokYerelUtc(b,s);const k=GK_YER[DOGUM_IL.indexOf(dg.il)]||GK_YER[6];let gece=!dg.saat,gy=gokBak("Güneş",t,k).yuk;
  // gündüz doğanın göğünde yıldız görünmezdi: o günün gecesi (23:00) çizilir, doğduğu an yazıyla söylenir
  if(dg.saat&&gy>-6){gece=true;t=gokYerelUtc(b,"23:00")}return {t,k,il:dg.il,saat:dg.saat,gy,gece}}
const gokEvreAd=e=>e<8||e>352?"yeni ay":e<82?"hilal":e<98?"ilk dördün":e<172?"şişkin ay":e<188?"dolunay":e<262?"küçülen ay":e<278?"son dördün":"ince hilal";
function gokDogumYazi(d){const l=["Venüs","Jüpiter","Mars","Satürn","Merkür"].filter(a=>gokBak(a,d.t,d.k).yuk>5),m=gokBak("Ay",d.t,d.k),e=gokEvre(d.t),il=Math.round((1-Math.cos(e*GD))*50);
  return `${d.saat&&d.gece?(d.gy>0?"Sen doğduğunda güneş gökteydi. Hava kararınca gök böyleydi. ":"Sen doğduğunda hava daha tam kararmamıştı. O gece gök böyleydi. "):""}${m.yuk>0?`Ay ${gokYonAd(m.yon)}${/a$/.test(gokYonAd(m.yon))?"ydı":"ydi"}, %${il} aydınlıktı (${gokEvreAd(e)}).`:`Ay ufkun altındaydı, evresi ${gokEvreAd(e)}.`} ${l.length?`Tepende ${l.length>1?l.slice(0,-1).join(", ")+" ve "+l.at(-1):l[0]} vardı.`:"Görünen gezegen yoktu."}`}
async function gokDogumAc(duzenle){
  try{track("gk_gok",{n:"dogum"})}catch(e){}if(!state.me){closeSheet();if(typeof misafirKayit==="function")misafirKayit();return}
  await asDgYukle();const dg=AS.dg;if(!dg||duzenle){gokDogumForm(dg);return}
  const d=gokDogum(dg);if(!d){toast("Doğum tarihin bu cihazda bulunamadı");return}let ay;try{ay=await gokResim("ay")}catch(e){toast("Görsel inmedi, internetini kontrol edip tekrar dene");return}
  openSheet(`<div class="gok-dogum" style="--gok-r:url(icons/gok/gece.webp)"><h2>Doğduğun gecenin göğü</h2><p>${esc(d.il)}${d.gece?"":" · "+d.saat}</p><canvas id="gokDiskC" role="img" aria-label="Doğduğun gecenin yıldız haritası"></canvas></div>
    <p class="bs-p" style="margin-top:14px">${gokDogumYazi(d)}</p>
    <button class="btn wide" id="gokPay" type="button">Görselini hazırla</button><p class="hint" style="margin:10px 0">Görselde doğum tarihin ve takma adın yazmaz.</p>
    <div style="display:flex;gap:10px"><button class="btn line sm" style="flex:1" id="gokDuz" type="button">Doğum bilgimi değiştir</button><button class="btn line sm" style="flex:1" id="gkGeri" type="button">Gökyüzü'ne dön</button></div>`);
  const {x,W,H}=gokTuval($("#gokDiskC"));gokDisk(x,W/2,H/2,Math.min(W,H)/2-22,d.t,d.k,ay,true);
  {const kx=$("#gkX");if(kx)kx.onclick=closeSheet}$("#gkGeri").onclick=()=>showGokyuzu();$("#gokDuz").onclick=()=>gokDogumAc(true);$("#gokPay").onclick=()=>gokDogumPaylas(d,ay)}
function gokDogumForm(dg){
  const f={saat:dg&&dg.saat||"",yok:!!(dg&&!dg.saat),il:dg&&dg.il||""};
  openSheet(`<div class="sheet-head"><h2>Doğduğun gecenin göğü</h2><button class="x" id="gkX" aria-label="Kapat">${IC.close}</button></div>
    <p class="muted" style="margin:0 0 14px;line-height:1.5">Doğduğun yer ve saat, o an tepende hangi yıldızların olduğunu belirler. Kulis Astroloğu'na soru sorarsan doğum haritan da bununla çıkar. Diğer üyeler görmez.</p>
    <label class="lbl" for="gokIl">Doğduğun il</label><select id="gokIl" class="dg-in"><option value="">Seç</option>${DOGUM_IL.filter(x=>x!=="Yurt dışı").concat("Yurt dışı").map(x=>`<option${x===f.il?" selected":""}>${x}</option>`).join("")}</select>
    <label class="lbl" for="gokSa" style="margin-top:14px">Doğum saatin</label><input id="gokSa" class="dg-in" type="time" value="${esc(f.saat)}">
    <button type="button" class="set-row" id="gokYok" role="switch" aria-checked="${f.yok}" style="border-bottom:0"><span><b>Saatimi bilmiyorum</b><small>O günün gecesini çizeriz.</small></span><i class="tgl"><i></i></i></button>
    <button class="btn wide" id="gokKaydet" type="button" style="margin-top:14px">Göğümü göster</button><button class="dice" id="gkGeri" type="button" style="margin-top:12px">Gökyüzü'ne dön</button>`);
  const il=$("#gokIl"),sa=$("#gokSa"),yk=$("#gokYok"),kd=$("#gokKaydet"),bak=()=>{sa.disabled=f.yok;yk.setAttribute("aria-checked",f.yok);kd.disabled=!(f.il&&(f.yok||dogumSaatGecerli(f.saat)))};bak();
  il.onchange=()=>{f.il=il.value;bak()};sa.oninput=sa.onchange=()=>{f.saat=sa.value;bak()};yk.onclick=()=>{f.yok=!f.yok;if(f.yok){f.saat="";sa.value=""}bak()};{const kx=$("#gkX");if(kx)kx.onclick=closeSheet}$("#gkGeri").onclick=()=>showGokyuzu();
  kd.onclick=()=>{const x={saat:f.yok?null:f.saat,il:f.il};kd.disabled=true;kd.textContent="Kaydediliyor…";(asGercek()?KDB.dogumKaydet(x):Promise.resolve()).then(()=>{AS.dg=x;try{track("dogum_kaydet",{y:"gokyuzu"})}catch(e){}if(kd.isConnected)gokDogumAc()}).catch(()=>{toast("Kaydedilemedi, tekrar dene");if(kd.isConnected){kd.disabled=false;kd.textContent="Göğümü göster"}})}}
/*SAYFA*/
async function gokDogumTuval(d,ay){
  try{await Promise.all(['italic 400 90px Newsreader','700 34px Figtree'].map(f=>document.fonts.load(f)))}catch(e){}const bg=await gokResim("gece"),W=1080,H=1920,c=document.createElement("canvas");c.width=W;c.height=H;const x=c.getContext("2d");
  x.fillStyle="#040818";x.fillRect(0,0,W,H);const h=1310,w=bg.width*h/bg.height;x.drawImage(bg,(W-w)/2,H-h,w,h);const g=x.createLinearGradient(0,H-h,0,H-h+620);g.addColorStop(0,"#040818");g.addColorStop(1,"rgba(4,8,24,0)");x.fillStyle=g;x.fillRect(0,H-h-2,W,640);
  const S="Newsreader, Georgia, serif",F="Figtree, system-ui, sans-serif";drawLogo(x,W/2-44,150,88);x.textAlign="center";x.fillStyle="#fff";x.font=`italic 400 84px ${S}`;x.fillText("Doğduğum gecenin göğü",W/2,350);x.fillStyle="#FFD9B0";x.font=`700 36px ${F}`;x.fillText(d.il,W/2,415);
  gokDisk(x,W/2,880,400,d.t,d.k,ay,true);x.textAlign="center";x.shadowColor="rgba(0,0,0,.6)";x.shadowBlur=18;x.fillStyle="#fff";x.font=`italic 400 58px ${S}`;x.fillText("Seninki nasıldı?",W/2,1545);x.font=`700 34px ${F}`;x.fillText("kulistr.com",W/2,1610);return c}
/*SAYFA-SON*/
// adresin # kısmı sunucuya gitmez
const GOK_SAYFA="https://europe-west1-kulis-1647d.cloudfunctions.net/gokGorsel";
async function gokDogumPaylas(d,ay){const b=$("#gokPay");if(b){b.disabled=true;b.textContent="Hazırlanıyor…"}let blob;try{blob=await new Promise(async r=>(await gokDogumTuval(d,ay)).toBlob(r,"image/jpeg",.9))}catch(e){toast("Görsel hazırlanamadı, tekrar dene");if(b){b.disabled=false;b.textContent="Görselini hazırla"}return}
  if(!b||!b.isConnected)return;const file=new File([blob],"kulis-dogdugum-gece.jpg",{type:"image/jpeg"}),url=URL.createObjectURL(blob),can=!!(navigator.canShare&&navigator.canShare({files:[file]}));let and=false;try{and=IS_CAP&&!!window.Capacitor&&window.Capacitor.getPlatform()==="android"}catch(e){}
  openSheet(`<div class="sheet-head"><h2>Görselin hazır</h2></div><div class="sh-prev"><img src="${url}" alt="Doğduğum gecenin göğü görseli"></div><div style="display:grid;gap:8px;margin-top:12px">${and?`<a class="btn wide" id="gokDis" target="_blank" rel="noopener" href="${GOK_SAYFA}#${encodeURIComponent([d.t,d.k[0],d.k[1],d.il].join("|"))}">${IC.share}Paylaş</a>`:`${can?`<button class="btn wide" id="gokGo">${IC.share}Paylaş</button>`:""}<a class="btn ${can?"line":""} wide" href="${url}" download="kulis-dogdugum-gece.jpg">Görseli indir</a>`}</div>`);
  const dis=$("#gokDis");if(dis)dis.onclick=()=>{try{track("gk_gok",{n:"dogum_paylas"})}catch(e){}};
  const g=$("#gokGo");if(g)g.onclick=()=>{try{track("gk_gok",{n:"dogum_paylas"})}catch(e){}navigator.share({files:[file],text:"Doğduğum gecenin göğü: https://kulistr.com"}).catch(()=>{})}}

// ---- 5) Yeni ay dileği: yeni aydan sonraki 4 gün yazılır, dolunayda açılır
function gokDilekHal(t){const once=gokEvreAni(0,t-26*864e5),son=once>t?gokEvreAni(0,t-31*864e5):once,ac=son<=t&&t-son<4*864e5;return {ac,yeni:ac?son:gokEvreAni(0,t),dolu:gokEvreAni(180,ac?t:gokEvreAni(0,t))}}
const gokGunAd=t=>{const d=new Date(t+108e5);return `${d.getUTCDate()} ${AYLAR[d.getUTCMonth()]}`};
function gokDilekAc(){
  if(!state.me){closeSheet();if(typeof misafirKayit==="function")misafirKayit();return}const h=gokDilekHal(Date.now()),ac=Math.floor((h.dolu+108e5)/864e5)*864e5-108e5+20*36e5;
  openSheet(`<div class="gok-dilek" style="--gok-r:url(icons/gok/alaca.webp)"><canvas id="gokHilal" aria-hidden="true"></canvas><h2>Yeni ay dileği</h2><p>${h.ac?`Dileğini yaz, mühürle. ${gokGunAd(ac)} dolunayında açılsın.`:`Dilekler yeni ayda yazılır. Sıradaki yeni ay ${gokGunAd(h.yeni)}.`}</p></div>
    ${h.ac?`<textarea id="gokDil" class="mk-metin" rows="4" maxlength="500" placeholder="Bu ay gerçekleşmesini istediğim şey…" aria-label="Dileğin" style="margin-top:14px"></textarea><div id="gokUy"></div><button class="btn wide" id="gokMuh" type="button" disabled style="margin-top:12px">Mühürle</button><p class="hint" style="margin-top:10px">Kimse görmez. Dolunaya kadar sen de okuyamazsın.</p>`:`<p class="bs-p" style="margin-top:14px">Ay o gece hiç görünmez, sonra her akşam biraz büyür. Yazdığın dilek ${gokGunAd(h.dolu)} dolunayına kadar mühürlü kalır, o akşam sana gelir.</p>`}
    <button class="dice" id="gkGeri" type="button" style="margin-top:12px">Gökyüzü'ne dön</button>`);
  {const kx=$("#gkX");if(kx)kx.onclick=closeSheet}$("#gkGeri").onclick=()=>showGokyuzu();gokResim("ay").then(i=>{const c=$("#gokHilal");if(c){const {x,W,H}=gokTuval(c);gokAyCiz(x,i,W/2,H/2,Math.min(W,H)/2-22,38,false,Math.min(W,H)/2)}}).catch(()=>{});
  const t=$("#gokDil"),g=$("#gokMuh");if(!t)return;t.oninput=()=>{g.disabled=t.value.trim().length<3};
  g.onclick=()=>{const v=t.value.trim(),mc=modCheck(v,"itiraf");if(mc){$("#gokUy").innerHTML=`<p class="warn">${mc}</p>`;return}g.disabled=true;g.textContent="Mühürleniyor…";
    KDB.mektupYaz(v,"",ac,"mavi",MK_SIMGE.mavi,true).then(()=>{try{track("gk_gok",{n:"dilek"})}catch(e){}mkYukle();if(g.isConnected)showGokyuzu();toast(`Dileğin mühürlendi, ${gokGunAd(ac)} akşamı açılacak`)}).catch(e=>{if(g.isConnected){g.disabled=false;g.textContent="Mühürle";$("#gokUy").innerHTML=`<p class="warn">Mühürlenemedi. ${esc(hataNeden(e))}</p>`}})}}

// ---- Gökyüzü penceresindeki yerleri doldurur (showGokyuzu ve şehir değişince çağrılır)
function gokKur(){
  const a=$("#gokUst"),b=$("#gokAlt");if(!a||!b)return;const t=Date.now(),g=gokBuGece(t),s=gokBatisSira(t),h=gokDilekHal(t),kr=t>g.bas||t<g.son-864e5;
  a.innerHTML=`<button type="button" class="gok-ac" aria-label="Bu gece ${esc(gkEk(gkIl()))} gökyüzü">${gokSahneHTML("",`<div class="gok-ust"><small>${esc(gkIl())}</small><b>${gokSS(t)}</b></div><div class="gok-alt"><b>Bu gece ${esc(gkEk(gkIl()))}</b><span>${gokOzet()}</span></div>`)}</button>${gokSoruAcik(t)?gokSoruHTML(t):""}`;
  a.querySelector(".gok-ac").onclick=gokGeceAc;gokSahne(a.querySelector(".gok-sahne"),t);
  b.innerHTML=`<h4 class="bs-h">Gün batımı Türkiye'yi geziyor</h4><div class="gok-harita"><span id="gokHaritaS">${gokSS(t)}</span><canvas id="gokHarita" role="img" aria-label="Güneşin battığı yerleri gösteren Türkiye haritası"></canvas><p>${gokBatisYazi(t,s)}</p><button type="button" id="gokIzle">Bugünün gün batımını izle</button></div>
    ${gokSoruAcik(t)?"":gokSoruHTML(t)}
    <div class="gok-iki"><button type="button" class="gok-kart" id="gokDogB" style="--gok-r:url(icons/gok/gece.webp)"><canvas id="gokDogC" aria-hidden="true"></canvas><b>Doğduğun gecenin göğü</b><p>O gece tepende hangi yıldızlar vardı?</p></button>
      <button type="button" class="gok-kart" id="gokDilB" style="--gok-r:url(icons/gok/alaca.webp)"><canvas id="gokDilC" aria-hidden="true"></canvas><b>Yeni ay dileği</b><p>${h.ac?"Bugün yazabilirsin.":gokGunAd(h.yeni)+" gecesi açılıyor."}</p></button></div>`;
  gokHaritaCiz($("#gokHarita"),t);$("#gokIzle").onclick=gokBatisOyna;$("#gokDogB").onclick=()=>gokDogumAc();$("#gokDilB").onclick=gokDilekAc;const cv=$("#gokCevap");if(cv)cv.onclick=gokSoruCevapla;
  gokResim("ay").then(i=>{const c=$("#gokDogC"),d=$("#gokDilC");if(c){const {x,W,H}=gokTuval(c),dg=AS.dg&&gokDogum(AS.dg);gokDisk(x,W/2,H/2,Math.min(W,H)/2-9,dg?dg.t:g.bas+144e5,dg?dg.k:gokKonum(),i,false)}if(d){const {x,W,H}=gokTuval(d);gokAyCiz(x,i,W/2,H/2,Math.min(W,H)/2-18,h.ac?38:gokEvre(t),false,Math.min(W,H)/2)}}).catch(()=>{});
}
