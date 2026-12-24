/* ============ BAŞ HARF KUTUSU (24 Aralık 2026) ============
   Fotoğrafı ya da hazır görseli olmayan üyenin kutusu: gece gökyüzü kendi profil renginde, arkada kendi burcunun takımyıldızı,
   ortada baş harfi. Çizim (renk, burç, boy) başına bir kez üretilir, sonra bellekten gelir. Harf ayrı yazıdır: 70-harf-avatar.css */
const _hg={};
function renkKat(a,b,t){const p=x=>[1,3,5].map(i=>parseInt(x.slice(i,i+2),16)),x=p(a),y=p(b);return "#"+x.map((v,i)=>Math.round(v+(y[i]-v)*t).toString(16).padStart(2,"0")).join("")}
function harfGok(c,burc,buyuk){
  if(!/^#[0-9A-Fa-f]{6}$/.test(c||""))c="#7CC4FF";
  const k=c+burc+(buyuk?1:0);if(_hg[k])return _hg[k];
  let t=(typeof hsh==="function"?hsh(burc+"gok"):7)>>>0;const r=()=>{t=(Math.imul(t,1103515245)+12345)>>>0;return (t>>>8)%10000/10000},f=x=>+x.toFixed(1);
  const ac=renkKat(c,"#FFFFFF",.55),[P,B]=CONST[burc]||CONST.koc;
  // takımyıldız kutuya yayılır; harfin arkasında kalan yeri soldurulur
  const xs=P.map(p=>p[0]),ys=P.map(p=>p[1]),x0=Math.min(...xs),x1=Math.max(...xs),y0=Math.min(...ys),y1=Math.max(...ys),
    X=x=>f(13+(x-x0)/(x1-x0||1)*74),Y=y=>f(14+(y-y0)/(y1-y0||1)*68);
  let s="";for(let i=0,n=buyuk?46:12;i<n;i++)s+=`<circle cx="${f(r()*100)}" cy="${f(r()*100)}" r="${(buyuk?.25+r()*.6:.7+r()*.7).toFixed(2)}" opacity="${(.3+r()*.65).toFixed(2)}"/>`;
  const parla=(x,y,b)=>`<path d="M${x} ${y-b}Q${x} ${y} ${x+b} ${y}Q${x} ${y} ${x} ${y+b}Q${x} ${y} ${x-b} ${y}Q${x} ${y} ${x} ${y-b}Z"/>`;
  // büyük parıltılar takımyıldıza en uzak üç boş yere
  const uzak=(x,y)=>Math.min(...P.map(p=>Math.hypot(X(p[0])-x,Y(p[1])-y)));
  const yer=[[81,17],[17,80],[88,64],[12,50],[50,89],[50,10],[84,85],[16,16]].sort((a,b)=>uzak(...b)-uzak(...a)).slice(0,3);
  const cizgi=B.map(([a,b])=>`M${X(P[a][0])} ${Y(P[a][1])}L${X(P[b][0])} ${Y(P[b][1])}`).join("");
  const nokta=P.map(([x,y],i)=>`<circle cx="${X(x)}" cy="${Y(y)}" r="${buyuk?4.4:5}" fill="url(#h)"/><circle cx="${X(x)}" cy="${Y(y)}" r="${buyuk?(i%3?1.35:1.8):2.3}" fill="#fff"/>`).join("");
  const svg=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><defs><linearGradient id="g" x1=".2" y1="0" x2=".7" y2="1"><stop offset="0" stop-color="#0B1129"/><stop offset=".5" stop-color="${renkKat("#1A2354",c,.3)}"/><stop offset="1" stop-color="${renkKat("#2A2F6B",c,.82)}"/></linearGradient>
<radialGradient id="a"><stop offset="0" stop-color="${renkKat(c,"#FFFFFF",.2)}" stop-opacity=".75"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient><radialGradient id="b"><stop offset="0" stop-color="${renkKat(c,"#7A5CFF",.6)}" stop-opacity=".6"/><stop offset="1" stop-color="#7A5CFF" stop-opacity="0"/></radialGradient>
<radialGradient id="w"><stop offset="0" stop-color="#fff" stop-opacity=".2"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient><radialGradient id="h"><stop offset="0" stop-color="${ac}" stop-opacity=".85"/><stop offset="1" stop-color="${ac}" stop-opacity="0"/></radialGradient>
<radialGradient id="m" gradientUnits="userSpaceOnUse" cx="50" cy="50" r="50"><stop offset=".3" stop-color="#fff" stop-opacity=".1"/><stop offset=".64" stop-color="#fff"/></radialGradient><mask id="k"><rect width="100" height="100" fill="url(#m)"/></mask></defs>
<rect width="100" height="100" fill="url(#g)"/><ellipse cx="84" cy="96" rx="66" ry="44" fill="url(#a)"/><ellipse cx="14" cy="34" rx="52" ry="40" fill="url(#b)"/><ellipse cx="50" cy="50" rx="78" ry="17" fill="url(#w)" transform="rotate(-38 50 50)"/><g fill="#fff">${s}${buyuk?yer.map(([x,y],i)=>parla(x,y,[4.8,3.6,2.6][i])).join(""):""}</g>
<g mask="url(#k)"><path d="${cizgi}" fill="none" stroke="${ac}" stroke-width="${buyuk?.9:1.7}" stroke-linecap="round" opacity=".8"/>${nokta}</g></svg>`;
  return _hg[k]=`url("data:image/svg+xml,${encodeURIComponent(svg.replace(/\n/g,""))}")`}
// kutunun sınıfı, arka planı ve harfi (av, profil düzenleme ve alkış sırası buradan alır)
const harfSinif=(ph,boy)=>ph?"":` harfli${boy>=64?" harf-b":""}`;
const harfZemin=(c,burc,boy)=>`background:${esc(harfGok(c,burc,boy>=64))} center/cover;--c:${/^#[0-9A-Fa-f]{6}$/.test(c||"")?c:"#7CC4FF"}`;
const harfYaz=n=>`<span class="harf">${esc(String(n||"?").charAt(0).toLocaleUpperCase("tr"))}</span>`;
