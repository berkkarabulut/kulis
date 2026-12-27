/* ARAMA SAHNESİ: arama ekranının arkasındaki kişiye özel çizim; callDraw (26-sesli-goruntulu-arama) çağırır.
   Sahne: 1) takma addaki konu, 2) KENDİ ADIYLA yazdığı itiraflarda en çok geçen konu, 3) takma addan sabit seçim.
   Anonim itiraf asla kullanılmaz (yazanı belli eder), hüzünlü ve özel konular sayılmaz. Stil: css/85-arama-sahne.css */
// "=": tek başına ya da AZ_EK ile geçmeli ("aycan"da ay sayılmaz). "*": sadece takma adda aranır (3 ay önce)
const AZ_SOZ={
gece:"gece mehtap hilal karanlik ruya =*ay =luna =uyku",
yildiz:"yildiz galaksi uzay gezegen =gok",
deniz:"deniz okyanus dalga sahil mavi yelken gemi =*yaz =plaj =sea",
yagmur:"yagmur bulut semsiye firtina simsek sonbahar",
orman:"orman agac yaprak doga =cam =kurt =kamp",
cicek:"cicek ciceg papatya menekse lavanta bahar bahce yasemin =*gul =*gulum =*lale",
kahve:"kahve =cay =fincan",
muzik:"muzik muzig sarki gitar piyano melodi konser keman =nota =dans =*caz",
kedi:"kedi =pati =minnos",
ates:"*ates *alev kivilcim volkan somine =mum =*kor",
kar:"kardelen kartopu kartanesi =kar =kis =buz",
sehir:"sehir ankara istanbul izmir sokak sokag =isik =isiklar",
yol:"yolcu yolculuk gezgin seyahat tatil =yol =rota",
perde:"perde sahne tiyatro sinema kulis =film =dizi",
safak:"gunes safak sabah gunbatimi =col =*sun",
dag:"daglar zirve doruk kartal =dag",
kitap:"kitap kitab roman siir kutuphane edebiyat =okul =ders =kalem",
fener:"fener lamba *umut *hayal *dilek",
balon:"balon ozgur ruzgar marti *ucan =kus =kuslar"};
const AZ_EK="(tozu|isigi|kizi|cocugu|adami|tanesi|perisi|kusu|sesi|cicegi|yuzlu|l[ae]r|can[iı]m|ci|cu|sever)";
const AZ_UZUN=/^(l[ae]r)?(i|u|in|un|nin|nun|si|su|yi|yu|m|im|um|a|e|ya|ye|[dt][ae]n?|y?l[ae])?$/,AZ_KISA=/^(l[ae]r)?([dt][ae]n?)?$/;
const AZ_HUZUN=/olum|olmek|vefat|cenaze|mezar|hasta|kanser|ameliyat|ayril|bosan|intihar|aldat|ihanet|taciz|tecavuz|siddet|dayak|kurtaj|hamile|kaybett|depres|yalniz|agla|borc|kumar/;
const azSade=s=>String(s||"").toLocaleLowerCase("tr").replace(/[çğıöşüâîû]/g,c=>"cgiosuaiu"["çğıöşüâîû".indexOf(c)]);
const AZ_LIST=Object.entries(AZ_SOZ).flatMap(([k,v])=>v.split(" ").map(x=>({k,w:x.replace(/\W/g,""),tek:x[0]==="=",ad:x.includes("*")})));
function azAd(n){
  const p=azSade(String(n||"").replace(/([a-zçğıöşü])([A-ZÇĞİÖŞÜ])/g,"$1 $2")).split(/[^a-z]+/).filter(Boolean);let b=null;
  for(const s of p)for(const o of AZ_LIST){
    const t=s.replace(/performans|norman/g,"");
    if((o.tek?new RegExp(`^${AZ_EK}?${o.w}${AZ_EK}?$`).test(t):t.includes(o.w))&&(!b||o.w.length>b.w.length))b=o}
  return b&&b.k;
}
function azItiraf(uid){
  const say={};let b=null;
  for(const x of (REMOTE?(R.mapped||[]):POSTS).filter(x=>x&&x.u===uid&&!x.anon)){
    const t=azSade(x.t);if(/öld|ölü/i.test(x.t)||AZ_HUZUN.test(t))continue;
    for(const s of t.split(/[^a-z]+/))for(const o of AZ_LIST)if(!o.ad&&s.startsWith(o.w)&&(o.w.length<4?AZ_KISA:AZ_UZUN).test(s.slice(o.w.length))){say[o.k]=(say[o.k]||0)+1;break}}
  for(const k in AZ_SOZ)if(say[k]&&(!b||say[k]>say[b]))b=k;
  return b;
}
let azNo=0;
function arSahne(uid){
  const u=U[uid]||{},ad=String(u.n||uid),id="asz"+(++azNo);let t=2166136261;for(const c of ad)t=Math.imul(t^c.codePointAt(0),16777619)>>>0;
  let a=t;const t0=t%300,O=v=>Math.round(v*10)/10,rs=()=>{a=a+0x6D2B79F5|0;let q=Math.imul(a^a>>>15,1|a);q=q+Math.imul(q^q>>>7,61|q)^q;return((q^q>>>14)>>>0)/4294967296},
  F=(x,y)=>O(x+rs()*(y-x)),N=(x,y)=>Math.floor(x+rs()*(y-x+1)),renk=(h,s,l,p)=>`hsl(${O(h)} ${s}% ${O(l)}% / ${O(p*100)}%)`,
  K=(d,s,l,p=1)=>renk(H+d,s,l,p),A=(l,p=1,d=0)=>renk(V+d,88,l,p),
  P=(d,c)=>`<path d="${d}" fill="${c}"/>`,W=(y,c)=>P(`M-999 ${y}H1400V990H-999Z`,c),
  L=(d,c,w)=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}"/>`,
  C=(x,y,r,c)=>`<circle cx="${O(x)}" cy="${O(y)}" r="${O(r)}" fill="${c}"/>`,G=(x,y,r)=>C(x,y,r,`url(#${id}g)`),Q=(x,y,r,g)=>G(x,y,g)+C(x,y,r,A(80)),
  E=(y,a,b,c)=>`<ellipse cy="${y}" rx="${a}" ry="${b}" fill="${c}"/>`,M=(x,y,o=1)=>`<g transform="translate(${x} ${y}) scale(${o})">`,
  S=(k,i)=>`class="asz-${k}${i?" asz-t":""}"`,
  Y=m=>[1.6,2.6].map((w,i)=>{let d="";for(let j=0;j<m/(i?3:1.5);j++)d+=`M${F(-30,420)} ${F(15,560)}h0`;return`<g${i?' class="asz-y"':""}>${L(d,K(0,60,90,i?.85:.5),w)}</g>`}).join(""),
  T=(y,g,c,m=4)=>{let e=O(y+F(-g,g)),d="M-35 990V"+e;for(let i=1;i<=m;i++){const x=O(-35+(i-.5)*460/m),v=O(y+F(-g,g));d+=`C${x} ${e} ${x} ${v} ${O(-35+i*460/m)} ${v}`;e=v}return P(d+"V990Z",c)},
  TT=y=>[20,14,8].map((l,i)=>T(y+i*52,30-i*6,K(i*7,36,l))).join(""),
  D=(y,g,c)=>P(`M-955 990V${y}${`q11.5 -${g} 23 0t23 0`.repeat(50)}V990Z`,c),
  B=(x,y,s,c)=>M(x,y,s)+`<g class="asz-s">${P("M-62 22a20 20 0 0 1 4 -39a30 30 0 0 1 54 -14a24 24 0 0 1 40 12a21 21 0 0 1 24 41Z",c)}</g></g>`;
  // sahne: [renk tonu, () => [arka, aynalanan zemin, ön, aynalanan ön]]
  const AZ={
gece:[248,()=>{const x=F(75,315),y=F(355,395),r=F(30,46);return[G(x,y,r*3.6)+P(`M${x} ${y-r}A${r} ${r} 0 1 0 ${x+r} ${y+r*.2}A${r*.8} ${r*.8} 0 0 1 ${x} ${y-r}Z`,A(84)),Y(34)+TT(560)]}],
yildiz:[232,()=>{const n=N(6,8),q=[];for(let i=0;i<n;i++)q.push([O(45+i*300/(n-1)+F(-12,12)),O(430+(i%2?1:-1)*F(15,95))]);return[`<g transform="rotate(${F(-34,-18)} 195 450)"><ellipse cx="195" cy="450" rx="420" ry="95" fill="url(#${id}g)" opacity=".45"/></g>`,Y(75)+T(700,26,K(0,40,8)),L(`M${q.map(a=>a.join(" ")).join("L")}`,A(80,.4),1.2)+q.map(a=>G(a[0],a[1],20)+C(a[0],a[1],F(2,4),A(88))).join("")+`<g class="asz-k">${L(`M${F(230,330)} 330l70 -34`,A(90,.8),1.6)}</g>`]}],
deniz:[205,()=>{const x=F(100,290),y=520,r=F(34,54);let t="",d="";for(let i=0;i<9;i++)d+=`M${O(x-F(8,40))} ${536+i*14}h${F(18,62)}`;for(let i=0;i<4;i++)t+=`<g ${S("s",i%2)}>${D(568+i*42,7+i*2,K(i*4,55,20-i*3.6))}</g>`;const b=F(90,300),o=F(.7,1.15);return["",Y(14),G(x,y,r*3.4)+C(x,y,r,A(72))+W(520,K(0,50,22))+L(d,A(78,.5),2.4)+M(b,590,o)+`<g class="asz-u">${P("M-30 0H32L22 13H-20Z",K(0,40,8))+P("M0 -5V-62Q30 -30 27 -5Z",A(86))+P("M-4 -5V-50Q-24 -26 -23 -5Z",A(70))}</g></g>`+t]}],
yagmur:[214,()=>{let d="";for(let i=0;i<20;i++){const x=F(-60,450),y=F(0,211),l=F(10,22);for(let k=-1;k<4;k++)d+=`M${x} ${O(y+k*211)}l-${O(l*.18)} ${l}`}const u=F(120,270),y=F(500,540);return[G(u,y,150),B(F(20,130),F(365,385),1.2,K(0,22,30))+B(F(230,370),F(385,410),1,K(0,22,25))+`<g class="asz-y2">${L(d,K(0,60,82,.34),1.4)}</g>`+T(690,10,K(0,35,10)),`<g transform="translate(${u} ${y}) rotate(${F(-14,14)}) scale(${F(.95,1.25)})"><g class="asz-u">${L("M0 -50V56a11 11 0 0 1-22 0",K(0,20,78),3)+P("M-66 0C-60 -66 60 -66 66 0Q50 -12 33 0Q17 -12 0 0Q-17 -12 -33 0Q-50 -12 -66 0Z",A(64))+P("M-33 0Q-28 -42 0 -49Q28 -42 33 0Q17 -12 0 0Q-17 -12 -33 0Z",A(52))}</g></g>`]}],
orman:[158,()=>{const x=F(90,300);let t="";[[560,120,30,20],[620,150,38,13],[690,170,46,7]].forEach(([y,b,g,l],i)=>{let d="";for(let a=-50;a<450;a+=g*F(.75,1.1)){const h=b*F(.55,1),w=g*.62;d+=`M${O(a-w)} ${y+20}L${O(a-w*.35)} ${O(y-h*.4)}H${O(a-w*.62)}L${O(a)} ${O(y-h)}L${O(a+w*.62)} ${O(y-h*.4)}H${O(a+w*.35)}L${O(a+w)} ${y+20}Z`}t+=P(d+`M-50 ${y+18}H450V990H-50Z`,K(i*6,32,l))});let b="";for(let i=0;i<9;i++){const x=F(20,370),y=F(480,690);b+=`<g ${S("y",i%2)}>${G(x,y,13)+C(x,y,1.9,A(86))}</g>`}return[Q(x,F(375,415),F(26,40),190),Y(16)+t,b]}],
cicek:[318,()=>{const n=N(5,6),p=N(5,8);let s="";for(let i=0;i<n;i++){const x=O(30+i*330/(n-1)+F(-10,10)),y=O((i%2?590:480)+F(-45,45)),r=F(19,31),e=F(-24,24);let d="";for(let k=0;k<p;k++){const a=k*6.283/p,u=v=>`${O(Math.cos(a+v[0])*r*v[1])} ${O(Math.sin(a+v[0])*r*v[1])}`,g=2.6/p;d+=`M0 0C${u([-g,.7])} ${u([-g,1.25])} ${u([0,1.2])}C${u([g,1.25])} ${u([g,.7])} 0 0Z`}s+=`<g ${S("s",i%2)}>${L(`M${x} ${y}Q${O(x+e)} ${O(y+110)} ${O(x+e*.4)} 850V990`,K(-190,28,24),3)+P(`M${O(x+e*.55)} ${O(y+130)}q${e<0?-34:34} -34 ${e<0?-48:48} -14q${e<0?14:-14} 24 ${e<0?48:-48} 14Z`,K(-190,30,22))}<g transform="translate(${x} ${y})">${P(d,A(F(60,76),1,(i%3-1)*16))+C(0,0,r*.27,A(88,1,24))}</g></g>`}return[G(195,520,230),Y(16)+T(720,16,K(-190,30,9)),s]}],
kahve:[2,()=>{let b="";for(let i=0;i<9;i++)b+=C(F(-20,410),F(320,560),F(12,38),A(F(55,75),F(.07,.2),F(-10,20)));const x=F(165,225),o=F(1,1.22);return["",b+W(640,K(0,38,24))+W(644,K(0,38,11)),G(x,560,170)+M(x,648,o)+`${E(4,84,11,A(48))}${E(1,66,7,A(38))}${L("M48 -62c34 -8 38 34 -6 36",A(62),8)+P("M-54 -78H54C54 -32 38 0 18 0H-18C-38 0 -54 -32 -54 -78Z",A(66))}${E(-78,54,8,A(80))}${E(-77,47,5.5,K(0,50,16))}${[-22,0,22].map((a,i)=>`<g ${S("b",i%2)}>${L(`M${a} -96c-16 -20 16 -30 0 -${N(50,64)}s10 -26 2 -44`,A(90,.42),5)}</g>`).join("")}</g>`]}],
muzik:[282,()=>{const y=F(430,470),e=F(18,34)*(t0%2||-1),w=x=>y+Math.cos((x+35)*.0205)*e;let l="",t="",s="";for(let i=0;i<5;i++){let d="";for(let x=-35;x<=425;x+=10)d+=(d?"L":"M")+x+" "+O(w(x)+i*13);l+=d}const n=5;for(let i=0;i<n;i++){const x=O(42+i*305/(n-1)),a=O(w(x)+N(0,4)*13),c=i%2;s+=M(x,a)+`<g ${S("u",c)}><ellipse rx="9.5" ry="7" transform="rotate(-20)" fill="${A(72)}"/>${L(c?"M8.5 -2V-46q3 13 15 18":"M8.5 -2V-44",A(72),2.6)}</g></g>`}for(let i=0;i<21;i++){const h=F(16,110)*(1-Math.abs(i-10)/20);t+=`<rect ${S("e",i%3>1)} x="${-24+i*21.5}" y="${O(712-h)}" width="9" height="${O(h+20)}" rx="4.5" fill="${A(58+i%3*5,.62,i-10)}"/>`}return[G(195,y+30,230),t+L(l,A(84,.3),1.2),s]}],
kedi:[262,()=>{const x=F(130,250),r=F(76,98),k=K(0,34,6),y=N(0,1)?1:-1;return[G(x+F(-20,20),500,220)+C(x+F(-22,22),F(490,515),r,A(74)),Y(30)+W(632,K(0,34,27))+W(637,K(0,34,11)),`<g transform="translate(${x} 634) scale(${O(y*F(1,1.2))} 1.1)"><g class="asz-q">${L("M22 -6C58 0 44 34 60 54q8 9 16 1",k,10)}</g>${P("M-36 1C-49 -30 -36 -62 -19 -73C-28 -82 -29 -93 -27 -101L-25 -122L-11 -109Q0 -112 11 -109L25 -122L27 -101C29 -93 28 -82 19 -73C36 -62 49 -30 36 1Z",k)}</g>`]}],
ates:[14,()=>{const x=F(150,240),o=F(.95,1.25);let s="";for(let i=0;i<10;i++)s+=`<g ${S("b",i%2)}>${C(x+F(-70,70),F(390,560),F(1.2,2.8),A(78,1,12))}</g>`;return[G(x,610,260),Y(24)+T(600,34,K(8,36,11))+T(672,8,K(0,40,7)),s+M(x,676,o)+`${L("M-48 8L44 -12M48 8L-44 -12",K(6,40,30),13)}<g class="asz-a">${P("M0 0C-46 0 -48 -44 -26 -68C-24 -54 -16 -50 -12 -56C-20 -84 -2 -108 10 -124C8 -98 40 -76 38 -40C37 -14 24 0 0 0Z",A(56,1,-4))}</g><g class="asz-a asz-t">${P("M0 0C-28 0 -32 -26 -16 -46C-13 -36 -6 -36 -4 -42C-8 -60 4 -72 10 -84C10 -62 27 -50 25 -26C24 -8 16 0 0 0Z",A(68,1,16))+P("M1 0C-14 0 -14 -16 -4 -28C2 -36 4 -40 5 -48C8 -34 15 -28 14 -14C13 -4 8 0 1 0Z",A(84,1,28))}</g></g>`]}],
kar:[212,()=>{const kar=(n,w)=>{let d="";for(let i=0;i<n;i++){const x=F(-35,425),y=F(0,211);for(let k=-1;k<4;k++)d+=`M${x} ${O(y+k*211)}h0`}return L(d,K(0,50,92,.6),w)},x=F(80,300),c=K(0,34,10);let a="";for(let i=0;i<6;i++){const u=F(-20,410),h=F(50,92);if(Math.abs(u-x)>62)a+=`M${u-h*.3} 640L${u} ${O(640-h)}L${O(u+h*.3)} 640Z`}return[C(F(60,330),F(350,390),F(20,32),K(0,50,84,.9)),T(585,30,K(0,30,30))+P(a,K(-20,30,17))+T(636,14,K(0,32,45)),M(x,652,F(.95,1.25))+`${G(0,-22,90)+P("M20 -78h12v30h-12zM-38 0V-42H38V0Z",c)+P("M-52 -36L0 -80L52 -36L45 -30L0 -66L-45 -30Z",K(0,40,84))+P("M-25 -32h18v18h-18zM8 0v-32h17V0z",A(72,1,16))}</g>`,`<g class="asz-d">${kar(15,3.6)}</g><g class="asz-d asz-t">${kar(20,2.2)}</g>`]}],
sehir:[236,()=>{let t="";[[500,26],[585,14]].forEach(([y,l],i)=>{let d="",p="";for(let x=-35;x<425;){const w=Math.min(N(28,52),425-x),h=N(0,110),u=y+h-40;d+=`M${x} 990V${u}h${w}V990Z`;if(w>34&&F(0,1)>.6)d+=`M${x+w/2-1} ${u}v-26h2v26Z`;for(let a=x+8;a<x+w-6;a+=9)for(let b=u+12;b<705;b+=15)if(F(0,1)<(i?.36:.2))p+=`M${a} ${b}v4`;x+=w}t+=P(d,K(i*6,36,l))+`<g${i?' class="asz-y"':""}><path d="${p}" stroke="${A(74,i?.85:.45,12)}" class="asz-w"/></g>`});const x=F(70,320);return[Q(x,F(355,400),F(24,42),210),Y(20)+t]}],
yol:[268,()=>{const x=F(150,240),y=545,s=N(0,1)?1:-1,a=O(x+s*70),b=O(x-s*60);return[G(x,y,230)+C(x,y-14,F(36,52),A(70)),Y(18)+T(526,18,K(0,34,20))+W(y,K(0,34,12)),P(`M${x-3} ${y}C${a} 590 ${b-60} 640 60 990H350C${b+110} 690 ${a+30} 600 ${x+3} ${y}Z`,K(0,22,24))+`<path d="M${x} ${y}C${a+12} 594 ${b+22} 660 205 990" fill="none" stroke="${A(80,.85)}" stroke-width="3" stroke-dasharray="5 9"/>`+[0,1,2,3].map(i=>{const h=18+i*17,u=s>0?x-28-i*32:x+28+i*32,v=y+12+i*30;return L(`M${u} ${v}v-${h}h${s*h*.3}`,K(0,26,38),1.4+i*.4)+G(u+s*h*.3,v-h,9+i*5)+C(u+s*h*.3,v-h,1.6+i*.7,A(86))}).join("")]}],
perde:[348,()=>{const x=F(170,220);let k=["","",""];const g=F(26,34);for(let i=0;i<30;i++)[-1,1].forEach(s=>{const e=s<0?92:298,u=e+s*i*g,v=F(-6,6);k[i%3]+=`M${O(u)} -5C${O(u-s*10+v)} 300 ${O(u+s*12)} 520 ${O(u+s*4+v)} 716H${O(u+s*(g+5))}C${O(u+s*(g+12))} 520 ${O(u+s*(g-8))} 300 ${O(u+s*(g+1))} -5Z`});let t="";for(let i=0;i<9;i++)t+=`<g ${S("b",i%2)}>${C(x+F(-60,60),F(400,640),F(1,2.4),A(88,.8))}</g>`;return[W(716,K(20,34,12))+P(`M${x-16} -10H${x+16}L${x+104} 712H${x-104}Z`,A(82,.15))+`<ellipse cx="${x}" cy="714" rx="106" ry="17" fill="${A(76,.42)}"/>`+t,"",P(k[0],K(0,58,27))+P(k[1],K(2,58,19))+P(k[2],K(-3,58,23))]}],
safak:[338,()=>{const x=F(130,260),r=F(60,84),y=F(480,510);let k="";for(let i=0;i<4;i++){const u=F(50,330),v=F(345,430),s=F(6,11);k+=`M${u-s} ${v-s*.4}q${s*.6} -${s*.5} ${s} ${s*.4}q${s*.4} -${s*.9} ${s} -${s*.4}`}return[G(x,y,r*3)+C(x,y,r*1.5,A(64,.16))+C(x,y,r*1.22,A(66,.22))+C(x,y,r,A(68)),[[545,30,30],[600,26,21],[655,20,13],[715,14,8]].map(([a,b,l],i)=>T(a,b,K(i*7,40,l),3)).join(""),`<g class="asz-u">${L(k,A(88,.8),1.8)}</g>`]}],
dag:[222,()=>{const dizi=(y,n,h,l,kar)=>{let d="M-35 844V"+y,c="",w=460/n;for(let i=0;i<n;i++){const x=O(-35+w*(i+F(.4,.6))),t=O(y-h*F(.6,1)),b=O(-35+w*(i+1)),k=y-t;d+=`L${x} ${t}L${b} ${y}`;if(kar)c+=`M${x} ${t}L${O(x+w*.15)} ${O(t+k*.3)}l${O(-w*.08)} ${O(-k*.05)}l${O(-w*.07)} ${O(k*.1)}l${O(-w*.08)} ${O(-k*.1)}L${O(x-w*.13)} ${O(t+k*.29)}Z`}return P(d+"V990Z",K(0,34,l))+(kar?P(c,A(86,.9)):"")},x=F(70,320);return[Q(x,F(345,390),F(20,34),200),Y(28)+dizi(600,N(2,3),N(170,215),27,1)+dizi(650,N(3,4),130,17)+T(690,14,K(0,36,8))]}],
kitap:[28,()=>{const x=F(175,215);let s="";for(let i=0;i<11;i++){const a=F(-90,90),y=F(-250,-80),r=F(3,8);s+=`<g ${S("y",i%2)}>${P(`M${a} ${y-r}Q${a} ${y} ${a+r} ${y}Q${a} ${y} ${a} ${y+r}Q${a} ${y} ${a-r} ${y}Q${a} ${y} ${a} ${y-r}Z`,A(F(74,88)))}</g>`}return[G(x,560,250),Y(14)+T(690,6,K(0,36,9)),`<g transform="translate(${x} 672) scale(${F(1,1.2)})">${P("M0 -20L-120 -280H120Z",A(80,.1))+s+P("M-104 -46Q-50 -40 0 -6Q50 -40 104 -46V6Q50 4 0 24Q-50 4 -104 6Z",A(44))+P("M0 -12C-22 -44 -64 -52 -96 -52V-2C-60 -4 -24 0 0 16Z",A(86))+P("M0 -12C22 -44 64 -52 96 -52V-2C60 -4 24 0 0 16Z",A(78))+L("M-80 -38Q-46 -36 -18 -18M-80 -26Q-46 -24 -18 -6M80 -38Q46 -36 18 -18M80 -26Q46 -24 18 -6",K(0,30,40,.5),2)}</g>`]}],
fener:[256,()=>{let s="";const n=N(6,8);for(let i=0;i<n;i++){const x=O(48+(i*137+t0)%300),y=O(335+i*300/n+F(-12,12)),o=F(.55,.8)+i/n*.5;s+=`<g transform="translate(${x} ${y}) scale(${O(o*10)/10})"><g ${S("u",i%2)}>${G(0,0,66)+P("M-17 22C-26 -6 -22 -30 0 -32C22 -30 26 -6 17 22Z",A(F(60,70),1,F(-6,16)))+P("M-9 22C-12 0 -8 -14 0 -15C8 -14 12 0 9 22Z",A(86,.8,16))+P("M-17 21H17V25H-17Z",A(38))}</g></g>`}return["",Y(30)+TT(630),s]}],
balon:[196,()=>{let s="";const n=N(2,3);for(let i=0;i<n;i++){const x=[F(110,150),F(270,310),F(190,230)][i],y=[F(400,440),F(490,520),F(585,600)][i],o=[1.15,.8,.5][i]*F(.9,1.1),e=i*22;s+=`<g transform="translate(${x} ${y}) scale(${o})"><g ${S("u",i%2)}>${L("M-15 50L-8 74M15 50L8 74",A(80,.7),1.6)+P("M0 -62C74 -62 62 14 16 54H-16C-62 14 -74 -62 0 -62Z",A(62,1,e))+P("M0 -62C36 -56 32 14 8 54H-8C-32 14 -36 -56 0 -62Z",A(80,1,e))+P("M0 -62C12 -56 11 14 3 54H-3C-11 14 -12 -56 0 -62Z",A(56,1,e))+P("M-10 73H10L8 88H-8Z",K(0,34,14))}</g></g>`}return[G(F(100,290),600,240),Y(14)+B(F(0,90),F(500,560),1,K(0,30,34,.7))+B(F(300,400),F(380,430),.8,K(0,30,32,.7))+TT(630),s]}]
  },adlar=Object.keys(AZ),k=azAd(u.n)||azItiraf(uid)||adlar[((t^t>>>15)>>>0)%adlar.length],[ton,ciz]=AZ[k],H=ton+F(-22,22),V=14+F(-16,28);
  const[arka,zemin="",on="",ust=""]=ciz(),kat=(s,i)=>s&&`<g id="${id+i}">${s}</g>`+["-70 0) scale(-1 1","850 0) scale(-1 1","920 0","-920 0"].map(y=>`<use class="asz-yan" href="#${id+i}" transform="translate(${y})"/>`).join("");
  return{k,html:`<svg class="asz" viewBox="194 0 2 844"><defs><linearGradient id="${id}s" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="844"><stop stop-color="${K(-8,42,9)}"/><stop offset=".42" stop-color="${K(0,44,17)}"/><stop offset=".72" stop-color="${K(16,42,28)}"/></linearGradient><radialGradient id="${id}g"><stop stop-color="${A(66,.5)}"/><stop offset=".45" stop-color="${A(62,.17)}"/><stop offset="1" stop-color="${A(60,0)}"/></radialGradient></defs>${P("M-999 -400H1400V990H-999Z",`url(#${id}s)`)+arka+kat(zemin,"z")+on+kat(ust,"u")}</svg>`};
}
