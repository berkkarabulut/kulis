/* ============ SOHBET SABİT (20 Aralık 2026) ============
   Bildirim: "fotoğraf gelince sohbette konuşmalar yukarı kayıyor".
   Sebepler: (1) fotoğrafın yeri önceden ayrılmıyordu: yüklenene kadar 0 px, yüklenince birden 300 px oluyordu;
   (2) yukarıda okurken üstteki eski fotoğraflar yüklenince okunan yer aşağı itiliyordu (iPhone Safari'de tarayıcının kendi
   "yerinde tut" özelliği yok); (3) gönderdiğin fotoğraf sunucu adresiyle değişince baştan yükleniyordu.
   Çözüm:
   - Fotoğrafın boyu baştan belli: yeni yüklenen fotoğrafın eni-boyu dosya adında (_800x1000.jpg), eskiler için
     bu cihazda bir kez görülen oran saklanır. Bilinmeyen fotoğraf için kare bir yer ayrılır.
   - Okunan yer sabit: mesaj alanının içeriği büyüyüp küçülünce (fotoğraf/GIF yüklendi, mesaj değişti) en alttaysan en altta
     kalırsın, yukarıda okuyorsan ekranın en üstündeki mesaj piksel piksel aynı yerde kalır.
   - Gönderdiğin fotoğraf: önizlemedeki görsel sunucu adresi gelince de kullanılır, baştan yüklenmez.
   Sadece görüntü: veritabanına, mesajlara ve kurallara dokunulmaz. */

/* ---------- 1) fotoğraf oranları ---------- */
const FOTO_ORAN=(()=>{try{const o=JSON.parse(localStorage.getItem("kulis_foto_oran")||"{}");return o&&typeof o==="object"?o:{}}catch(e){return {}}})();
const FOTO_YEREL={};// sunucu adresi → bu cihazda zaten açılmış önizleme (blob:) adresi
// aynı dosyanın adresi token'a göre değişebilir: anahtar "?" öncesi
function fotoAnahtar(src){src=String(src||"");if(src.startsWith("blob:"))return src;return src.split("?")[0].slice(-160)}
function fotoAdBoyu(src){const m=String(src||"").match(/_(\d{2,5})x(\d{2,5})\.(?:jpe?g|png|webp)(?:[?#]|$)/i);return m?(+m[1])/(+m[2]):0}
let fotoOranYaz=0;
function fotoOranKaydet(src,w,h){
  if(!src||!(w>0)||!(h>0))return;const k=fotoAnahtar(src),r=Math.round(w/h*1e4)/1e4;if(FOTO_ORAN[k]===r)return;
  FOTO_ORAN[k]=r;if(k.startsWith("blob:"))return;// blob adresi sayfa kapanınca geçersiz: diske yazılmaz
  clearTimeout(fotoOranYaz);fotoOranYaz=setTimeout(()=>{try{
    const ks=Object.keys(FOTO_ORAN).filter(x=>!x.startsWith("blob:"));const o={};ks.slice(-600).forEach(x=>o[x]=FOTO_ORAN[x]);// en fazla 600 fotoğraf
    localStorage.setItem("kulis_foto_oran",JSON.stringify(o))}catch(e){}},400)}
function fotoOran(src){return fotoAdBoyu(src)||FOTO_ORAN[fotoAnahtar(src)]||0}
// gönderilen fotoğraf: sunucu adresi gelince önizlemedeki görsel kullanılsın (baştan yüklenmesin)
function fotoYerelBagla(url,yerel){if(!url||!yerel)return;FOTO_YEREL[fotoAnahtar(url)]=yerel;const r=FOTO_ORAN[fotoAnahtar(yerel)];if(r&&!fotoAdBoyu(url))FOTO_ORAN[fotoAnahtar(url)]=r}
// ekrandaki boy: fotoğraf en fazla 240×320, GIF 200 genişlik
function fotoBoy(r,gif){if(!(r>0))return null;let w,h;
  if(gif){w=200;h=Math.round(200/r)}else{w=240;h=Math.round(240/r);if(h>320){h=320;w=Math.round(320*r)}}
  return {w:Math.max(60,w),h:Math.max(40,h)}}

{const mhSb=msgHTML;msgHTML=function(m,lk){
  let h=mhSb(m,lk);
  try{
    if(!m||lk||m.mod||m.sil||!(m.kind==="img"||m.kind==="gif")||h.indexOf("<img ")<0||h.indexOf(" media")<0)return h;
    const gif=m.kind==="gif",i=h.indexOf("<img "),son=h.indexOf(">",i);if(son<0)return h;
    let tag=h.slice(i,son);const sm=tag.match(/ src="([^"]*)"/);if(!sm)return h;
    const asil=sm[1].replace(/&amp;/g,"&"),yerel=!gif&&FOTO_YEREL[fotoAnahtar(asil)];
    if(yerel)tag=tag.replace(sm[0],` src="${esc(yerel)}"`);
    const b=fotoBoy(fotoOran(asil)||(yerel?fotoOran(yerel):0),gif);
    tag+=` data-foto="${esc(asil)}"`+(b?` width="${b.w}" height="${b.h}" style="width:${b.w}px;height:auto;aspect-ratio:${b.w}/${b.h}"`:` class="foto-yuk${gif?" gif-yuk":""}"`);
    h=h.slice(0,i)+tag+h.slice(son);
  }catch(e){}
  return h}}

/* ---------- 2) fotoğraf yüklenince: oranı sakla, yeri ayrılmamışsa şimdi ayır ---------- */
document.addEventListener("load",e=>{
  const im=e.target;if(!im||im.tagName!=="IMG"||!im.naturalWidth)return;
  const kutu=im.closest&&im.closest("#msgs");if(!kutu)return;
  const asil=im.dataset.foto||im.getAttribute("src");fotoOranKaydet(asil,im.naturalWidth,im.naturalHeight);
  if(im.getAttribute("src")!==asil)fotoOranKaydet(im.getAttribute("src"),im.naturalWidth,im.naturalHeight);
  if(im.classList.contains("foto-yuk")){const b=fotoBoy(im.naturalWidth/im.naturalHeight,im.classList.contains("gif-yuk"));
    if(b){im.classList.remove("foto-yuk","gif-yuk");if(!im.className)im.removeAttribute("class");im.setAttribute("width",b.w);im.setAttribute("height",b.h);im.style.width=b.w+"px";im.style.height="auto";im.style.aspectRatio=b.w+"/"+b.h}}
},true);

/* ---------- 3) yeniden çizimde yüklü görseli koru (60-sohbet-akici.js çağırır) ---------- */
// yeni çizilen öğedeki her görsel için, kaldırılacak eski öğelerde aynı adresi gösteren <img> varsa o taşınır:
// baştan yüklenmez, boyu bir an bile 0 olmaz. havuz: kaldırılacak eski öğelerdeki görseller
function medyaHavuz(liste){const h=[];try{liste.forEach(x=>{if(x&&x.querySelectorAll)x.querySelectorAll("img").forEach(i=>h.push(i))})}catch(e){}return h}
function medyaKoru(havuz,yeni){
  try{if(!havuz.length||!yeni||!yeni.querySelectorAll)return;
    yeni.querySelectorAll("img").forEach(y=>{
      const src=y.getAttribute("src"),j=havuz.findIndex(x=>x.getAttribute("src")===src);if(j<0)return;
      const e=havuz.splice(j,1)[0];
      // yeni çizimdeki özellikleri (boy, sınıf, adres) eskiye aktar, sonra eskiyi yerine koy
      [...y.attributes].forEach(a=>{if(a.name!=="src"&&e.getAttribute(a.name)!==a.value)e.setAttribute(a.name,a.value)});
      [...e.attributes].forEach(a=>{if(a.name!=="src"&&!y.hasAttribute(a.name))e.removeAttribute(a.name)});
      y.replaceWith(e)});
  }catch(e){}}

/* ---------- 4) okunan yer sabit ---------- */
// En alta kilit hâlâ geçerli mi? Kişi yukarı kaydırdıysa ama kaydırma olayı henüz işlenmediyse (fotoğraf tam o an yüklendi)
// kilit burada açılır; yoksa kişi yukarı kaydırırken sohbet onu en alta geri çekiyordu.
function kilitGecerli(b){if(!b._kilit)return false;
  if(!b._prog&&typeof b._sonY==="number"&&b.scrollTop<b._sonY-4&&b.scrollHeight-b.scrollTop-b.clientHeight>40){b._kilit=false;return false}
  return true}
// Çapa: ekranın en üstünde görünen mesaj ve onun içerikteki yeri (kaydırmadan bağımsız). Çapanın üstünde bir şey büyüyüp
// küçülünce (fotoğraf/GIF yüklendi, mesaj değişti) çapa içerikte kayar; kaydırma o kadar düzeltilir, ekranda hiçbir şey oynamaz.
// Kişinin kendi kaydırması içerikteki yeri değiştirmez, o yüzden düzeltmeyle çakışmaz.
// Çapa hep kimliği olan bir mesajdır (gün ayracı değil): eski mesajlar yüklenince ayraç listenin başında kalıp çapayı şaşırtıyordu.
// sonra: çapa listeden kalkarsa (silinen mesaj) yerine geçecek sıradaki mesajlar (22 Aralık 2026).
const SBT={el:null,mid:null,idx:-1,y:0,sonra:[],kutu:null};
const sbtY=(b,el)=>el.getBoundingClientRect().top-b.getBoundingClientRect().top+b.scrollTop;
function sbtSec(b){// görünen ilk mesajı çapa yap
  const bt=b.getBoundingClientRect().top,ch=b.children;let sec=null,i=0;
  for(;i<ch.length;i++){const x=ch[i];if(!x.offsetHeight)continue;if(x.getBoundingClientRect().bottom>bt+1){sec=x;break}}
  const kimlikli=j=>{for(;j<ch.length;j++)if(ch[j].dataset&&ch[j].dataset.mid&&ch[j].offsetHeight)return j;return -1};
  if(sec&&!sec.dataset.mid){const j=kimlikli(i);if(j>=0){i=j;sec=ch[j]}}
  SBT.sonra=[];for(let j=sec?kimlikli(i+1):-1;j>=0&&SBT.sonra.length<8;j=kimlikli(j+1))SBT.sonra.push([ch[j].dataset.mid,sbtY(b,ch[j])]);
  SBT.kutu=b;SBT.el=sec;SBT.mid=sec&&sec.dataset?(sec.dataset.mid||null):null;SBT.idx=sec?i:-1;SBT.y=sec?sbtY(b,sec):0}
function sbtDuzelt(b,kaydirma){b=b||$("#msgs");if(!b)return;
  if(SBT.kutu!==b){sbtSec(b);return}
  // kişi kaydırırken en alta çekme yapılmaz (kilidi 47-mesaj-tepki.js kaydırmaya göre açar/kapatır)
  if(!kaydirma&&kilitGecerli(b)){if(b.scrollHeight-b.scrollTop-b.clientHeight>1){b._prog=true;b.scrollTop=b.scrollHeight;b._sonY=b.scrollTop;requestAnimationFrame(()=>b._prog=false)}sbtSec(b);return}
  let el=SBT.el&&SBT.el.isConnected&&SBT.el.parentNode===b?SBT.el:null;
  if(!el&&SBT.mid)el=b.querySelector(`:scope>[data-mid="${CSS.escape(SBT.mid)}"]`);
  let y0=SBT.y;
  for(const [m,y] of SBT.sonra){if(el)break;el=b.querySelector(`:scope>[data-mid="${CSS.escape(m)}"]`);if(el)y0=y}
  if(!el&&SBT.idx>=0)el=b.children[SBT.idx]||null;
  if(el){const fark=sbtY(b,el)-y0;
    if(Math.abs(fark)>=.5){b._prog=true;b.scrollTop+=fark;requestAnimationFrame(()=>b._prog=false)}}
  sbtSec(b)}
function sbtBagla(){
  const b=$("#msgs");if(!b||b._sbtBagli)return;b._sbtBagli=1;sbtSec(b);
  // kaydırınca: önce (varsa) bekleyen boy değişimini düzelt, sonra yeni çapayı seç
  b.addEventListener("scroll",()=>{if(!b._prog)sbtDuzelt(b,true)},{passive:true});
  if(typeof ResizeObserver!=="function")return;
  const ro=new ResizeObserver(()=>{if(b.isConnected)sbtDuzelt(b)});
  ro.observe(b);[...b.children].forEach(x=>ro.observe(x));
  new MutationObserver(l=>l.forEach(r=>r.addedNodes.forEach(n=>{if(n.nodeType===1&&n.parentNode===b)ro.observe(n)}))).observe(b,{childList:true});
}
{const dcSb=drawChat;drawChat=function(){
  const b0=$("#msgs");
  const kay0=typeof OKY!=="undefined"?OKY.kaydi:true;
  const r=dcSb.apply(this,arguments);
  try{const b=$("#msgs");if(!b)return r;
    if(b!==b0||!b._sbtBagli){sbtBagla();return r}
    // okunmamış ayracına atlandıysa ya da en alta inildiyse yeni yer budur
    if((!kay0&&OKY.kaydi)||(typeof SOHBET_SON_ALTA!=="undefined"&&SOHBET_SON_ALTA)){sbtSec(b);return r}
    sbtDuzelt(b);
  }catch(e){}
  return r}}
{const ocSb=openChat;openChat=function(){const r=ocSb.apply(this,arguments);try{sbtBagla()}catch(e){}return r}}
