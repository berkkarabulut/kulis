/* ============ MESAJ SAATİ ============
   Her mesajın sağ altında gönderildiği saat (08:22). Gün değişince araya "Bugün / Dün / 9 Aralık" ayracı.
   Sadece görüntü: veritabanına dokunmaz, saat mesajın zaten kayıtlı olan ts alanından okunur. */
const SAAT_FMT=ts=>{try{return new Date(ts).toLocaleTimeString("tr-TR",{hour:"2-digit",minute:"2-digit"})}catch(e){return ""}};
const GUN_ANAHTAR=ts=>{const d=new Date(ts);return d.getFullYear()+"-"+d.getMonth()+"-"+d.getDate()};
function gunYazi(ts){
  const d=new Date(ts),bas=x=>{const y=new Date(x);y.setHours(0,0,0,0);return y.getTime()};
  const fark=Math.round((bas(Date.now())-bas(ts))/864e5);
  if(fark<=0)return "Bugün";
  if(fark===1)return "Dün";
  if(fark<7){const w=d.toLocaleDateString("tr-TR",{weekday:"long"});return w.charAt(0).toLocaleUpperCase("tr-TR")+w.slice(1)}
  const o={day:"numeric",month:"long"};if(d.getFullYear()!==new Date().getFullYear())o.year="numeric";
  return d.toLocaleDateString("tr-TR",o);
}
// ilk (en dıştaki) elemanın kapanış etiketinin yerini bulur; içinde başka div olsa da doğru yeri verir
function disKapanis(h){
  const re=/<(\/?)div\b[^>]*>/g;let d=0,x;
  while((x=re.exec(h))){if(x[1]){d--;if(d===0)return x.index}else d++}
  return -1;
}
let GUN_SON=null;
{const mhS=msgHTML;msgHTML=function(m,lk){
  let h=mhS(m,lk);
  try{
    if(!m||!m.ts||typeof m.ts!=="number")return h;
    let ayrac="";const g=GUN_ANAHTAR(m.ts);
    if(g!==GUN_SON){GUN_SON=g;ayrac=`<div class="gun-ayrac"><span>${esc(gunYazi(m.ts))}</span></div>`}
    if(lk)return ayrac+h;// kilitli mesajda saat gösterilmez
    const s=SAAT_FMT(m.ts);if(!s)return ayrac+h;
    if(m.kind==="call"&&/^<div class="callmsg">/.test(h)){const i=disKapanis(h);if(i>0)h=h.slice(0,i)+`<span class="m-st">· ${s}</span>`+h.slice(i);return ayrac+h}
    if(!/^<div[^>]*class="m /.test(h))return ayrac+h;
    if(h.includes('<span class="m-ed">düzenlendi</span>')){h=h.replace('<span class="m-ed">düzenlendi</span>',`<span class="m-ed">düzenlendi · ${s}</span>`);return ayrac+h}
    const i=disKapanis(h);if(i<0)return ayrac+h;
    const ust=/^<div[^>]*class="m [^"]*\bmedia\b/.test(h)&&!/class="voice"/.test(h);
    h=h.slice(0,i)+`<span class="m-st${ust?" ust":""}">${s}</span>`+h.slice(i);
    return ayrac+h;
  }catch(e){return h}
}}
{const dcS=drawChat;drawChat=function(){GUN_SON=null;return dcS.apply(this,arguments)}}
