/* ============ BAŞ HARF KUTUSU (24 Aralık 2026) ============
   Fotoğrafı ya da hazır görseli olmayan üyenin kutusu: kendi profil renginde gece, üstte kendi burcunun takımyıldızı, altta dağlar,
   ortada baş harfi. Çizim (renk, burç, boy) başına bir kez üretilir, sonra bellekten gelir. Harf ve gölgeler: 70-harf-avatar.css */
const _hg={},HARF_TON={"#FF8A65":["#1C1145","#8A2F6E","#FF8A65","#FFC09A"],"#7CC4FF":["#0B1240","#2E49B8","#5FB0FF","#B8E4FF"],"#2FBF97":["#07183A","#0F5F86","#2FBF97","#A6F2D3"],"#B39CFF":["#120C3E","#4B34B4","#A58CFF","#DCCFFF"],"#FF7EA8":["#1D0F48","#7E2B96","#FF7EA8","#FFC4D8"],"#F5B84B":["#24103F","#A03C62","#F5A94B","#FFE0A0"]};
function renkKat(a,b,t){const p=x=>[1,3,5].map(i=>parseInt(x.slice(i,i+2),16)),x=p(a),y=p(b);return "#"+x.map((v,i)=>Math.round(v+(y[i]-v)*t).toString(16).padStart(2,"0")).join("")}
// gece, orta, ufuk ve ışık tonu. Listede olmayan eski bir renk gelirse kendinden üretilir
function harfTon(c){c=/^#[0-9A-Fa-f]{6}$/.test(c||"")?c.toUpperCase():"#7CC4FF";return HARF_TON[c]||(HARF_TON[c]=[renkKat("#120C3E",c,.08),renkKat("#4B2F9A",c,.32),c,renkKat(c,"#FFFFFF",.55)])}
function harfGok(c,burc,buyuk){
  const ton=harfTon(c),k=ton[2]+ton[1]+burc+(buyuk?1:0);if(_hg[k])return _hg[k];
  const [k0,k1,k2,k3]=ton,[P,B]=CONST[burc]||CONST.koc;
  let t=hsh(burc+"gok")>>>0;const r=()=>{t=(Math.imul(t,1103515245)+12345)>>>0;return (t>>>8)%10000/10000},f=x=>+x.toFixed(1);
  const xs=P.map(p=>p[0]),ys=P.map(p=>p[1]),x0=Math.min(...xs),x1=Math.max(...xs),y0=Math.min(...ys),y1=Math.max(...ys),
    X=x=>f(13+(x-x0)/(x1-x0||1)*74),Y=y=>f(10+(y-y0)/(y1-y0||1)*52);
  let s="";for(let i=0,n=buyuk?46:12;i<n;i++)s+=`<circle cx="${f(r()*100)}" cy="${f(r()*70)}" r="${(buyuk?.25+r()*.6:.7+r()*.6).toFixed(2)}" opacity="${(.3+r()*.65).toFixed(2)}"/>`;
  const parla=(x,y,b)=>`<path d="M${x} ${f(y-b)}Q${x} ${y} ${f(x+b)} ${y}Q${x} ${y} ${x} ${f(y+b)}Q${x} ${y} ${f(x-b)} ${y}Q${x} ${y} ${x} ${f(y-b)}Z"/>`;
  // büyük parıltılar takımyıldıza en uzak üç boş yere
  const uzak=(x,y)=>Math.min(...P.map(p=>Math.hypot(X(p[0])-x,Y(p[1])-y)));
  if(buyuk)s+=[[82,15],[16,20],[50,9],[88,46],[12,50]].sort((a,b)=>uzak(...b)-uzak(...a)).slice(0,3).map(([x,y],i)=>parla(x,y,[4.6,3.4,2.4][i])).join("");
  const cizgi=B.map(([a,b])=>`M${X(P[a][0])} ${Y(P[a][1])}L${X(P[b][0])} ${Y(P[b][1])}`).join("");
  const nokta=P.map(([x,y],i)=>`<circle cx="${X(x)}" cy="${Y(y)}" r="${buyuk?4.6:5}" fill="url(#h)"/><circle cx="${X(x)}" cy="${Y(y)}" r="${buyuk?(i%3?1.35:1.8):2.2}" fill="#fff"/>`).join("");
  const svg=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${k0}"/><stop offset=".5" stop-color="${k1}"/><stop offset=".8" stop-color="${k2}"/><stop offset="1" stop-color="${k3}"/></linearGradient>
<radialGradient id="h"><stop offset="0" stop-color="${k3}" stop-opacity=".9"/><stop offset="1" stop-color="${k3}" stop-opacity="0"/></radialGradient><radialGradient id="p"><stop offset="0" stop-color="${k3}" stop-opacity=".7"/><stop offset="1" stop-color="${k2}" stop-opacity="0"/></radialGradient>
<radialGradient id="v" cx=".5" cy=".42" r=".75"><stop offset=".55" stop-color="#060A1C" stop-opacity="0"/><stop offset="1" stop-color="#060A1C" stop-opacity=".42"/></radialGradient>
<radialGradient id="m" gradientUnits="userSpaceOnUse" cx="50" cy="50" r="50"><stop offset=".3" stop-color="#fff" stop-opacity=".12"/><stop offset=".62" stop-color="#fff"/></radialGradient><mask id="k"><rect width="100" height="100" fill="url(#m)"/></mask></defs>
<rect width="100" height="100" fill="url(#g)"/><circle cx="50" cy="60" r="44" fill="url(#p)"/><g fill="#fff">${s}</g>
<g mask="url(#k)"><path d="${cizgi}" fill="none" stroke="${k3}" stroke-width="${buyuk?.9:1.6}" stroke-linecap="round" opacity=".85"/>${nokta}</g>
<path d="M0 78L16 63L27 72L44 58L58 71L74 57L88 69L100 61V100H0Z" fill="${renkKat(k1,k2,.35)}"/><path d="M0 88L14 77L30 86L48 74L66 86L82 75L100 85V100H0Z" fill="${renkKat(k0,k1,.62)}"/><path d="M0 96L20 87L40 95L62 86L84 95L100 89V100H0Z" fill="${k0}"/><rect width="100" height="100" fill="url(#v)"/></svg>`;
  return _hg[k]=`url("data:image/svg+xml,${encodeURIComponent(svg.replace(/\n/g,""))}")`}
// kutunun sınıfı, arka planı ve harfi (av, profil düzenleme ve alkış sırası buradan alır)
const harfSinif=(ph,boy)=>ph?"":` harfli${boy>=64?" harf-b":""}`;
const harfZemin=(c,burc,boy)=>{const t=harfTon(c);return `background:${esc(harfGok(c,burc,boy>=64))} center/cover;--k0:${t[0]};--k2:${t[2]};--k3:${t[3]}`};
const harfYaz=n=>`<span class="harf">${esc(String(n||"?").charAt(0).toLocaleUpperCase("tr"))}</span>`;
