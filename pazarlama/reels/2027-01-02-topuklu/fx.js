// Tavan ve apartman sahneleri. EX.tavan / EX.cephe = [başla, bit, 1. vuruş, 2. vuruş]
const _im={};["tavan","lamba","cephe"].forEach(k=>{_im[k]=new Image();_im[k].src=k+".png"});
const _c=x=>Math.max(0,Math.min(1,x)),_s=(a,b,t)=>{const q=_c((t-a)/(b-a));return q*q*(3-2*q)};
const _r=i=>{const x=Math.sin(i*127.1+311.7)*43758.5453;return x-Math.floor(x)};
function _yaz(c,m,x,y,a,p){if(a<=0)return;c.save();c.globalAlpha=a;c.font=`italic 600 ${p}px "Crimson Text",CT,serif`;c.textAlign="center";c.shadowColor="rgba(0,0,0,.9)";c.shadowBlur=26;const g=c.createLinearGradient(0,y-p,0,y);g.addColorStop(0,"#FFF6EC");g.addColorStop(1,"#FFA585");c.fillStyle=g;c.fillText(m,x,y);c.restore()}
function _vur(t,v){let s=0;for(const k of v){const q=t-k;if(q>=0)s+=Math.exp(-q*9)*Math.sin(q*70)}return s}
function _kadin(c,x,y,h,t,irkil){ // pencere silüeti, omuzdan yukarı değil boydan
  c.save();c.translate(x,y);c.scale(h,h);c.beginPath();
  c.arc(0,-.86,.075,0,7);c.fill();c.beginPath();c.arc(.035,-.965,.042,0,7);c.fill();
  c.beginPath();c.moveTo(-.10,-.74);c.quadraticCurveTo(0,-.80,.10,-.74);c.quadraticCurveTo(.075,-.55,.07,-.46);c.lineTo(.17,-.06);c.lineTo(-.17,-.06);c.lineTo(-.07,-.46);c.quadraticCurveTo(-.075,-.55,-.10,-.74);c.fill();
  c.lineWidth=.05;c.lineCap="round";c.lineJoin="round";c.beginPath();c.moveTo(-.085,-.71);c.lineTo(-.19+.04*irkil,-.56-.08*irkil);c.lineTo(-.06-.0*irkil,-.60-.17*irkil);c.stroke();c.beginPath();c.moveTo(.085,-.71);c.lineTo(.19-.04*irkil,-.56-.08*irkil);c.lineTo(.06,-.60-.17*irkil);c.stroke();
  c.restore()}
function _adam(c,x,y,h,yk){ // süpürge sapıyla tavana vuruyor
  c.save();c.translate(x,y);c.scale(h,h);c.beginPath();c.arc(-.02,-.80,.08,0,7);c.fill();
  c.beginPath();c.moveTo(-.13,-.68);c.quadraticCurveTo(0,-.74,.12,-.68);c.lineTo(.10,0);c.lineTo(-.12,0);c.closePath();c.fill();
  c.lineWidth=.06;c.lineCap="round";c.lineJoin="round";const g=-.05*yk;
  c.beginPath();c.moveTo(.10,-.65);c.lineTo(.23,-.62+g);c.lineTo(.17,-.80+g);c.stroke();c.beginPath();c.moveTo(-.10,-.64);c.lineTo(.02,-.50+g);c.lineTo(.17,-.60+g);c.stroke();
  c.lineWidth=.022;c.beginPath();c.moveTo(.17,-.20+g);c.lineTo(.17,-1.12+g);c.stroke();c.beginPath();c.moveTo(.10,.0+g*.6);c.lineTo(.24,.0+g*.6);c.lineTo(.20,-.20+g);c.lineTo(.14,-.20+g);c.closePath();c.fill();c.restore()}
CFG.drawFX=function(c,t){
  const T=EX.tavan,V=EX.cephe;
  if(t>T[0]&&t<T[1]){const v=[T[2],T[3]],a=_s(T[0],T[0]+.5,t)*(1-_s(T[1]-.5,T[1],t)),s=_vur(t,v),z=1.03+.03*(t-T[0])/(T[1]-T[0]);
    c.save();c.globalAlpha=a;c.translate(540,960+s*9);c.scale(z,z);c.translate(-540,-960);c.drawImage(_im.tavan,0,0);
    let w=.006*Math.sin(t*1.4);for(const k of v){const q=t-k;if(q>0)w+=.085*Math.exp(-q*.55)*Math.sin(q*4.6)}
    c.save();c.translate(543,677);c.rotate(w);c.translate(-543,-677);c.drawImage(_im.lamba,0,0);c.restore();
    for(let i=0;i<90;i++){const k=v[i%2],q=t-k-_r(i+9)*.35;if(q<=0)continue;const x=543+(_r(i)-.5)*620+Math.sin(q*2+i)*8*q,y=520+_r(i+3)*200+q*(120+_r(i+5)*160)+90*q*q,o=_c(1.25-q*.42)*(.25+.5*_r(i+7));if(o<=0)continue;c.fillStyle=`rgba(226,224,240,${o})`;c.beginPath();c.arc(x,y,1.2+_r(i+11)*3,0,7);c.fill()}
    const g=c.createRadialGradient(540,860,300,540,900,1200);g.addColorStop(0,"rgba(6,6,16,.12)");g.addColorStop(1,"rgba(4,4,12,.82)");c.fillStyle=g;c.fillRect(-60,-60,1200,2040);c.restore();
    v.forEach((k,i)=>_yaz(c,"tak",i?690:400,i?430:500,a*_s(k-.02,k+.12,t)*(1-_s(k+1.5,k+2.2,t)),118))}
  if(t>V[0]&&t<V[1]){const v=[V[2],V[3]],a=_s(V[0],V[0]+.6,t)*(1-_s(V[1]-.6,V[1],t)),s=_vur(t,v),z=1.42-.26*_s(V[0],V[1],t);
    c.save();c.globalAlpha=a;c.translate(540,1000+s*3);c.scale(z,z);c.translate(-540,-950);c.drawImage(_im.cephe,0,0);
    [[646,893,"#FFB066"],[1012,1260,"#FF9A5C"]].forEach(([y0,y1,r],i)=>{c.save();c.beginPath();c.rect(408,y0,262,y1-y0-6);c.clip();c.globalCompositeOperation="multiply";const g=c.createRadialGradient(540,y0+60,10,540,y0+100,230);g.addColorStop(0,"#FFE2B8");g.addColorStop(1,r);c.fillStyle=g;c.fillRect(408,y0,262,y1-y0);c.globalCompositeOperation="source-over";c.fillStyle=c.strokeStyle="rgba(38,14,20,.93)";
      if(i==0){const q=v.map(k=>_s(k,k+.08,t)*(1-_s(k+.1,k+.3,t))).reduce((x,y)=>x+y,0);const ir=_s(v[0],v[0]+.25,t);const yr=t<v[0]?Math.sin((t-V[0])*2.1)*34:26;_kadin(c,540+yr,y1+34-8*q,262,t,ir)}
      else{let yk=0;for(const k of v)yk+=_s(k-.28,k,t)*(1-_s(k,k+.22,t));_adam(c,500,y1+22,238,yk)}
      c.restore()});
    // pencere çubuğu ve korkuluk silüetin önünde kalsın
    c.restore();
    c.save();c.globalAlpha=a;const g=c.createRadialGradient(540,960,420,540,960,1250);g.addColorStop(0,"rgba(4,5,16,0)");g.addColorStop(1,"rgba(4,5,16,.8)");c.fillStyle=g;c.fillRect(0,0,1080,1920);const h=c.createLinearGradient(0,0,0,640);h.addColorStop(0,"rgba(4,5,16,.85)");h.addColorStop(1,"rgba(4,5,16,0)");c.fillStyle=h;c.fillRect(0,0,1080,640);c.restore();
    v.forEach((k,i)=>_yaz(c,"tak",i?860:225,1010,a*_s(k-.02,k+.12,t)*(1-_s(k+1.4,k+2.0,t)),84))}
};
