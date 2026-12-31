/* ============ DESTEĞE EKRAN GÖRÜNTÜSÜ (28 Aralık 2026) ============
   Berk: "canlı desteğe ekran görüntüsü atılamıyor, kolayca görüntü alabileceği bir yapı da olabilir."
   Yazışmadaki görüntü butonu iki yol açar:
   1. Sorunu ekranda göster: destek penceresi kapanır, altta küçük bir kart kalır. Üye sorunlu ekrana gider, "Görüntüyü al"a basar.
      Telefonun ekranı değil, Kulis'in o anki ekranı yeniden çizilir (icons/arac/html2canvas-pro, sadece burada ve o an yüklenir).
      Kulis'in dışını (Google'ın giriş penceresi gibi) çekemez.
      Başka üyelerin fotoğrafı görüntüye girmez: sadece sitenin kendi çizimleri kalır (gorTemizle).
   2. Fotoğraflardan seç.
   İkisinde de gönderilmeden önce önizleme açılır, üye istemediği yeri parmağıyla karalar. Karalama resme işlenir, altı geri gelmez.
   29 Aralık 2026: şikâyet ve "Bize anlat" da aynı yolu kullanır (GOR_H: görüntü nereye gidecek, vazgeçince nereye dönülecek).
   Gönderme: destekte e2-destek.js dsEkipYaz, formlarda gorFormYukle (dosya d/{uid}/). Test: tests/site/destek-uye.mjs */
const GOR_METIN="Ekran görüntüsü";// eski sürümü açık olan ekip üyesi mesajı yazı olarak bunu görür
let GOR_KUT=null,GOR_H=null;
const GOR_DESTEK={kap:()=>$("#dsIc"),kapat:()=>dsKapat(),don:()=>dsAc("talep"),al:b=>dsEkipYaz(GOR_METIN,b)};
function gorKutuphane(){
  if(window.html2canvas)return Promise.resolve(window.html2canvas);
  return GOR_KUT||(GOR_KUT=new Promise((ok,no)=>{const s=document.createElement("script");s.src="icons/arac/html2canvas-pro-2.7.0.min.js";s.onload=()=>window.html2canvas?ok(window.html2canvas):no(new Error("araç"));s.onerror=()=>{s.remove();no(new Error("araç"))};document.head.appendChild(s)}).catch(e=>{GOR_KUT=null;throw e}));
}
const gorSec=(id,ic,b,t,on)=>`<button type="button" class="ds-gsec${on?" on":""}" id="${id}"><i>${dsIc(ic,22)}</i><span><b>${b}</b><small>${t}</small></span></button>`;
function dsGorSec(h){
  GOR_H=h||GOR_DESTEK;const ic=GOR_H.kap();if(!ic||$("#dsGorP"))return;
  try{document.activeElement&&document.activeElement.blur()}catch(e){}
  const p=document.createElement("div");p.id="dsGorP";p.className="ds-gp";
  p.innerHTML=`<div class="ds-gp-ic" role="dialog" aria-label="Ekran görüntüsü ekle"><h3>Ekran görüntüsü ekle</h3>
    ${gorSec("dsGorCek","kare","Sorunu ekranda göster","Sorunun olduğu ekrana gidin, tek dokunuşla görüntüsünü alalım.",true)}
    ${gorSec("dsGorDosya","gorsel","Fotoğraflardan seç","Önceden aldığınız ekran görüntüsünü gönderin.")}
    <p>Görüntüyü sadece Kulis Destek Ekibi görür.</p><button type="button" class="ds-ikincil" id="dsGorX">Vazgeç</button><input type="file" id="dsGorF" accept="image/*" hidden></div>`;
  ic.appendChild(p);gorKutuphane().catch(()=>{});
  p.onclick=e=>{if(e.target===p)p.remove()};p.querySelector("#dsGorX").onclick=()=>p.remove();
  p.querySelector("#dsGorCek").onclick=()=>{GOR_H.kapat();setTimeout(gorKart,280)};
  const f=p.querySelector("#dsGorF");p.querySelector("#dsGorDosya").onclick=()=>f.click();
  f.onchange=async()=>{const d=f.files[0];f.value="";if(!d)return;
    if(!/^image\//.test(d.type)){toast("Lütfen bir görüntü seçin");return}
    try{const b=await shrinkImg(d),u=URL.createObjectURL(b),im=new Image();im.src=u;await new Promise((ok,no)=>{im.onload=ok;im.onerror=no});
      const cv=document.createElement("canvas");cv.width=im.naturalWidth;cv.height=im.naturalHeight;cv.getContext("2d").drawImage(im,0,0);URL.revokeObjectURL(u);p.remove();gorOnizle(cv,false)}
    catch(e){toast("Bu görüntü açılamadı")}};
}
/* ---------- altta duran kart: üye sorunlu ekrana giderken eşlik eder ---------- */
function gorKart(){
  if($("#dsYakala"))return;
  const k=document.createElement("div");k.id="dsYakala";k.className="ds-yakala";k.setAttribute("role","region");k.setAttribute("aria-label","Ekran görüntüsü alma");
  k.innerHTML=`<p>Sorunun göründüğü ekrana gidin, hazır olunca görüntüyü alın.</p><div><button type="button" class="ds-ikincil" id="dsYakX">Vazgeç</button><button type="button" class="ds-git" id="dsYakAl">${dsIc("kare",20)}<span>Görüntüyü al</span></button></div>`;
  document.body.appendChild(k);
  // üye gezmeye başlayınca yazı kapanır, kart küçülür: altındaki ekranı kapatmasın
  const kucul=e=>{if(!k.contains(e.target))k.classList.add("kucuk")};
  document.addEventListener("pointerdown",kucul,true);
  k._bit=()=>{document.removeEventListener("pointerdown",kucul,true);k.remove()};
  k.querySelector("#dsYakX").onclick=()=>{k._bit();GOR_H.don()};
  k.querySelector("#dsYakAl").onclick=async()=>{
    const b=k.querySelector("#dsYakAl"),x=k.querySelector("#dsYakX");b.disabled=x.disabled=true;b.querySelector("span").textContent="Hazırlanıyor";
    await new Promise(r=>setTimeout(r,60));
    try{const cv=await Promise.race([gorCek(),new Promise((_,no)=>setTimeout(()=>no(new Error("süre")),15000))]);k._bit();gorOnizle(cv,true)}
    catch(e){console.warn("destek görüntü",e);try{track("destek_goruntu_olmadi")}catch(_){}
      k._bit();GOR_H.don();toast("Görüntü alınamadı. Telefonunuzla ekran görüntüsü alıp Fotoğraflardan seç ile gönderebilirsiniz.")}
  };
}
/* ---------- ekranı çizme ---------- */
const gorBizim=u=>{try{const a=new URL(u,location.href);return a.origin===location.origin&&/\/(icons|assets|veri)\//.test(a.pathname)}catch(e){return false}};
// kopya sayfada: sitenin kendi çizimi olmayan her resim gri kutu olur
function gorTemizle(d){
  const bos="data:image/svg+xml,"+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="8" height="8"><rect width="8" height="8" fill="#7C879E"/></svg>');
  d.querySelectorAll("img").forEach(i=>{const u=i.currentSrc||i.src;if(!u||gorBizim(u)||/^data:image\/svg/.test(u))return;i.removeAttribute("srcset");i.src=bos});
  d.querySelectorAll("image").forEach(i=>{const u=i.getAttribute("href")||i.getAttribute("xlink:href")||"";if(u&&!gorBizim(u))i.remove()});
  d.querySelectorAll("[style*='url(']").forEach(e=>{const l=[...e.style.cssText.matchAll(/url\(["']?([^"')]+)/g)].map(m=>m[1]);if(l.some(u=>!u.startsWith("#")&&!gorBizim(u))){e.style.backgroundImage="none";e.style.backgroundColor="#7C879E"}});
}
async function gorCek(){
  const h2c=await gorKutuphane(),w=innerWidth,h=innerHeight;
  const cv=await h2c(document.body,{x:scrollX,y:scrollY,width:w,height:h,windowWidth:document.documentElement.clientWidth,windowHeight:h,scale:Math.min(2,1600/Math.max(w,h),Math.max(1,devicePixelRatio||1)),
    backgroundColor:getComputedStyle(document.body).backgroundColor,logging:false,useCORS:false,allowTaint:false,imageTimeout:3000,
    ignoreElements:e=>e.id==="dsYakala"||e.id==="dsBalon"||e.id==="toast"||e.tagName==="VIDEO"||e.tagName==="CANVAS"||e.tagName==="IFRAME",onclone:gorTemizle});
  if(!cv||!cv.width||!cv.height)throw new Error("boş");
  cv.getContext("2d").getImageData(0,0,1,1);// okunamıyorsa (yabancı resim karıştıysa) burada hata verir
  return cv;
}
/* ---------- önizleme ve karalama ---------- */
function gorOnizle(cv,cekildi){
  const eski=$("#dsOnizle");if(eski)eski.remove();
  const g=document.createElement("div");g.id="dsOnizle";g.className="ds-onizle";g.setAttribute("role","dialog");g.setAttribute("aria-modal","true");g.setAttribute("aria-labelledby","dsOnB");
  g.innerHTML=`<header><button type="button" class="ds-ikon" id="dsOnX" aria-label="Vazgeç"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg></button><b id="dsOnB">Göndermeden önce bakın</b><i></i></header>
    <div class="ds-on-kap"></div><footer><p>Görünmesini istemediğiniz yeri parmağınızla karalayın.${cekildi?" Diğer üyelerin fotoğraflarını biz kapattık.":""}</p><div><button type="button" class="ds-ikincil" id="dsOnG" disabled>Geri al</button><button type="button" class="ds-git" id="dsOnY">${dsIc("yukari",19)}<span>Gönder</span></button></div></footer>`;
  const kap=g.querySelector(".ds-on-kap"),asil=document.createElement("canvas");asil.width=cv.width;asil.height=cv.height;asil.getContext("2d").drawImage(cv,0,0);
  cv.removeAttribute("style");cv.className="ds-on-cv";cv.setAttribute("aria-label","Gönderilecek görüntü");kap.appendChild(cv);document.body.appendChild(g);
  const x=cv.getContext("2d"),yol=[];let cur=null;const geri=g.querySelector("#dsOnG");
  try{x.setTransform(1,0,0,1,0,0)}catch(e){}
  const kal=()=>Math.max(16,cv.width/cv.getBoundingClientRect().width*24);
  const ciz=y=>{x.strokeStyle=x.fillStyle="#000";x.lineWidth=y.k;x.lineCap=x.lineJoin="round";x.beginPath();x.moveTo(y.n[0][0],y.n[0][1]);y.n.forEach(n=>x.lineTo(n[0],n[1]));if(y.n.length===1)x.lineTo(y.n[0][0]+.1,y.n[0][1]);x.stroke()};
  const hep=()=>{x.clearRect(0,0,cv.width,cv.height);x.drawImage(asil,0,0);yol.forEach(ciz);geri.disabled=!yol.length};
  const yer=e=>{const r=cv.getBoundingClientRect();return [(e.clientX-r.left)*cv.width/r.width,(e.clientY-r.top)*cv.height/r.height]};
  cv.onpointerdown=e=>{e.preventDefault();try{cv.setPointerCapture(e.pointerId)}catch(_){}cur={k:kal(),n:[yer(e)]};yol.push(cur);hep()};
  cv.onpointermove=e=>{if(!cur)return;cur.n.push(yer(e));ciz(cur)};
  cv.onpointerup=cv.onpointercancel=()=>{cur=null};
  geri.onclick=()=>{yol.pop();hep()};
  const h=GOR_H||GOR_DESTEK,bit=()=>{g.remove();h.don()};
  g.querySelector("#dsOnX").onclick=bit;
  g.querySelector("#dsOnY").onclick=async()=>{const b=g.querySelector("#dsOnY");b.disabled=true;
    try{const k=Math.min(1,1600/Math.max(cv.width,cv.height)),s=document.createElement("canvas");s.width=Math.round(cv.width*k);s.height=Math.round(cv.height*k);s.getContext("2d").drawImage(cv,0,0,s.width,s.height);
      const blob=await new Promise(r=>s.toBlob(r,"image/jpeg",.85));if(!blob)throw new Error("görsel");blob._w=s.width;blob._h=s.height;if(h===GOR_DESTEK){bit();h.al(blob)}else{h.al(blob);bit()}try{track("destek_goruntu",{y:cekildi?"cek":"sec"})}catch(e){}}
    catch(e){b.disabled=false;toast("Görüntü hazırlanamadı, tekrar deneyin")}};
}
/* ---------- formdaki görüntüler (şikâyet, Bize anlat) ---------- */
// l: [{blob,src,url}] en fazla 3. Gönderirken yüklenir; yüklenemezse form durur, tekrar denemede yüklenmiş olan yeniden yüklenmez.
const GOR_COK=3;
function gorFormHTML(l){return `<div class="sk2-gor">${l.map((g,i)=>`<span class="sk2-gk"><button type="button" data-gorac="${i}" aria-label="${i+1}. görüntüyü büyüt"><img src="${esc(g.src)}" alt="Eklediğiniz ${i+1}. görüntü"></button><button type="button" class="sk2-gx" data-gorsil="${i}" aria-label="${i+1}. görüntüyü kaldır"><svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg></button></span>`).join("")}${l.length<GOR_COK?`<button type="button" class="sk2-ekle" data-gorekle>${dsIc("gorsel",20)}<span>${l.length?"Bir tane daha":"Ekran görüntüsü ekle"}</span></button>`:""}</div>`}
function gorFormBagla(kap,l,h,yenile){
  kap.querySelectorAll("[data-gorac]").forEach(b=>b.onclick=()=>zoomImg(l[b.dataset.gorac].src));
  kap.querySelectorAll("[data-gorsil]").forEach(b=>b.onclick=()=>{const [g]=l.splice(+b.dataset.gorsil,1);if(g)URL.revokeObjectURL(g.src);yenile()});
  const e=kap.querySelector("[data-gorekle]");if(e)e.onclick=()=>dsGorSec({...h,al:b=>{if(l.length<GOR_COK)l.push({blob:b,src:URL.createObjectURL(b)})}});
}
async function gorFormYukle(l){if(!REMOTE)return [];for(const g of l)if(!g.url)g.url=await KDB.upload("d",g.blob,"jpg");return l.map(g=>g.url)}
