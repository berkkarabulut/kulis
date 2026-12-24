/* ============ İPUCU BALONCUKLARI (13 Aralık 2026) ============
   Eski alttan çıkan "Biliyor muydun?" kartı ve sohbetteki perde kartı kalktı. Artık her ipucu kendi düğmesinin
   hemen yanında küçük bir baloncuk olarak çıkar:
   - düğme ekranda görünüyorsa çıkar, aynı anda tek baloncuk,
   - 5,5 saniyede kendi gider (alttaki çizgi kalan süreyi gösterir); altındaki şeye dokunmayı engellemez,
   - her ipucu en fazla 2 kez, aynı gün aynısı tekrar çıkmaz, günde en fazla 3 baloncuk, aralarında en az 90 saniye,
   - kişi o düğmeyi bir kez kullandıysa o ipucu bir daha hiç çıkmaz,
   - yazı yazılırken, pencere açıkken, kayıt ekranında ve misafirlere çıkmaz. */
const IPB_ACILIS=Date.now(),IPB_SURE=5500,IPB_ARA=90e3,IPB_GUNLUK=3,IPB_EN_FAZLA=2;
const ipbGun=()=>Math.floor((Date.now()+3*36e5)/864e5);
const ipbKayit=()=>{const x=LS("kulis_ipb",{});return x&&typeof x==="object"&&!Array.isArray(x)?x:{}};
const ipbYaz=x=>LSset("kulis_ipb",x);
const ipbSohbet=()=>{const c=typeof openIdx!=="undefined"&&openIdx>=0?state.chats[openIdx]:null;return c&&c.status==="open"&&$("#chatIn")&&$("#chatIn").offsetParent!==null?c:null};
const ipbMsj=c=>(c&&c.msgs||[]).filter(m=>!m.sil&&!m.mod).length;
// k: anahtar, h: hedef düğme, ne zaman uygun, t/d: başlık ve açıklama. Sıra önceliktir.
const IPB=[
  {k:"perde",t:"Perdeyi aç",d:"İkiniz de kabul edince birbirinizin gerçek fotoğrafını görürsünüz.",
    h:()=>{const c=ipbSohbet();return c&&REMOTE&&perdeState(c.u)==="yok"&&ipbMsj(c)>=4?$("#pdB"):null}},
  {k:"sesli",t:"Sesli ara",d:"Numaranı paylaşmadan konuşun. Aramaları Ayarlar'dan kapatabilirsin.",
    h:()=>{const c=ipbSohbet();return c&&ipbMsj(c)>=6?$('#chatIn .chat-h [data-media="call"]'):null}},
  {k:"tepki",t:"Mesaja basılı tut",d:"Tepki bırak, alıntılayıp cevapla. Bilgisayarda sağ tıkla.",
    h:()=>{const c=ipbSohbet();if(!c||ipbMsj(c)<3)return null;const l=[...document.querySelectorAll("#msgs .m.them:not(.locked)")];return l.length?l[l.length-1]:null}},
  {k:"gif",t:"GIF gönder",d:"Söze gerek yoksa buraya dokun, aradığını yaz.",h:()=>ipbSohbet()?$("#gifB"):null},
  {k:"bildir",t:"Rahatsız mı oldun?",d:"Bu bayrakla konuşmayı ekibe bildir. Kimin bildirdiği görünmez.",
    h:()=>{const c=ipbSohbet();return c&&ipbMsj(c)>=10?$("#cRep"):null}},
  {k:"burc",t:"Burcun her gün yeni",d:"Günlük, haftalık ve aylık yorumun burada.",h:()=>state.tab==="akis"?$("#auBurc"):null},
  {k:"sira",t:"Sıralamayı değiştir",d:"Senin için seçilenler, en yeniler ya da haftanın en iyileri.",h:()=>state.tab==="akis"?$("#auSira"):null},
  {k:"fm",t:"Kulis FM",d:"Dokun, herkesle aynı anda aynı şarkıyı dinle.",h:()=>state.tab==="akis"?$("#fmAkis"):null},
  {k:"bende",t:"“Ben de” de",d:"Sana tanıdık gelen itirafa dokun, yazan yalnız olmadığını görsün.",
    h:()=>state.tab==="akis"&&!Object.values(state.react||{}).some(Boolean)?document.querySelector('#view article.it [data-react$=":bende"]'):null},
  {k:"soru",t:"Günün sorusu",d:"Herkese aynı soru gelir, cevabın akışta görünür.",
    h:()=>{if(state.tab!=="akis")return null;try{const q=todayQ().t;if((state.myPosts||[]).some(p=>p.cat==="soru"&&p.q===q))return null}catch(e){return null}return $("#qcGo")}},
  {k:"istek",t:"Mesaj istekleri",d:"Tanımadığın kişilerin mesajları burada bekler. Açsan bile karşı taraf gördüğünü bilmez.",h:()=>state.tab==="mesajlar"?$("#istekRow"):null},
  {k:"avatar",t:"Avatarını seç",d:"Herkes bunu görür. Gerçek fotoğrafın perde arkasında kalır.",h:()=>state.tab==="ben"?($("#pfDuzenle")||$("#editPro")):null},
  {k:"perdekart",t:"Perde arkası",d:"Gerçek fotoğrafını buraya koy. Sadece perdeyi birlikte açtığın kişiler görür.",h:()=>state.tab==="ben"?($("#pfPerde")||$("#perdeCard")):null},
  {k:"kapak",t:"Kapağını değiştir",d:"Profilinin üst kısmı senin sahnen.",h:()=>state.tab==="ben"?$("#covBtn"):null},
  {k:"esles",t:"Kaydır, eşleş",d:"Sana dokunan itirafı sağa kaydır. O da seni beğenirse sohbet açılır.",
    h:()=>state.tab==="kesfet"&&(typeof sw==="undefined"||!sw.hist||!sw.hist.length)?document.querySelector("#deck .swc"):null}];

function ipbGorunur(el){if(!el||!el.isConnected||!el.offsetWidth)return false;const r=el.getBoundingClientRect();return r.top>56&&r.bottom<innerHeight-90&&r.left>=-2&&r.right<=innerWidth+2}
function ipbMesgul(){
  if(!state.me||(typeof MSF!=="undefined"&&MSF.on))return true;
  if(document.visibilityState!=="visible")return true;
  const onb=$("#onb");if(onb&&!onb.hidden)return true;
  if($("#scrim")&&$("#scrim").classList.contains("open"))return true;
  if(document.querySelector(".cf-scrim,.wv-yardim,#msfDuvar,.uyg-ac,#auMenu,#ipKart,#perdeOv"))return true;
  const a=document.activeElement;if(a&&/INPUT|TEXTAREA/.test(a.tagName))return true;
  if($("#mIn")&&$("#mIn").value.trim())return true;
  return false;
}
let IPB_ACIK=null;// {k,el,tus,t}
// baloncuk açıkken üste pencere gelirse baloncuk hemen çekilir (yeni üyede "Kulis'i ekle" penceresinin üstünde kalıyordu)
const ipbOrtuk=()=>{const s=$("#scrim"),o=$("#onb");return !!(s&&s.classList.contains("open"))||!!(o&&!o.hidden)||!!document.querySelector(".cf-scrim,.wv-yardim,#msfDuvar,.uyg-ac,#perdeOv,#hkO,#admYeni")};
try{const g=new MutationObserver(()=>{if(IPB_ACIK&&ipbOrtuk())ipbKapat()}),s=$("#scrim");if(s)g.observe(s,{attributes:true,attributeFilter:["class"]});g.observe(document.body,{childList:true})}catch(e){}
function ipbKapat(){if(!IPB_ACIK)return;const {el,tus,t}=IPB_ACIK;IPB_ACIK=null;clearTimeout(t);
  if(tus)tus.classList.remove("ipb-parla");el.classList.remove("acik");setTimeout(()=>el.remove(),220)}
function ipbYerlestir(){
  if(!IPB_ACIK)return;const {el,tus}=IPB_ACIK;
  if(!tus.isConnected||!ipbGorunur(tus)){ipbKapat();return}
  const r=tus.getBoundingClientRect(),w=Math.min(268,innerWidth-24);el.style.width=w+"px";
  const mx=r.left+r.width/2,sol=Math.max(12,Math.min(innerWidth-w-12,mx-w/2));
  el.style.left=sol+"px";el.style.setProperty("--ok",Math.max(16,Math.min(w-16,mx-sol))+"px");
  const h=el.offsetHeight||96,alta=r.bottom+h+14<innerHeight-80||r.top<innerHeight/2;
  el.classList.toggle("ust",!alta);
  el.style.top=(alta?r.bottom+10:r.top-h-10)+"px";
}
function ipbKullandi(k){const x=ipbKayit(),o=x[k]||{};if(o.u)return;o.u=1;x[k]=o;ipbYaz(x);if(IPB_ACIK&&IPB_ACIK.k===k)ipbKapat()}
function ipbGoster(ip,tus){
  const x=ipbKayit(),o=x[ip.k]||{};o.n=(o.n||0)+1;o.g=ipbGun();x[ip.k]=o;
  const gg=x._g&&x._g.d===ipbGun()?x._g:{d:ipbGun(),n:0};gg.n++;x._g=gg;x._son=Date.now();ipbYaz(x);
  try{track("ipucu",{k:ip.k})}catch(e){}
  const el=document.createElement("div");el.className="ipb";el.setAttribute("role","status");el.style.setProperty("--sure",IPB_SURE+"ms");
  el.innerHTML=`<b>${esc(ip.t)}</b><p>${esc(ip.d)}</p><i class="ipb-cizgi" aria-hidden="true"><i></i></i>`;
  document.body.appendChild(el);tus.classList.add("ipb-parla");
  IPB_ACIK={k:ip.k,el,tus,t:setTimeout(ipbKapat,IPB_SURE)};
  ipbYerlestir();setTimeout(()=>{el.classList.add("acik");ipbYerlestir()},30);
  el.onclick=e=>{e.stopPropagation();ipbKapat()};
  tus.addEventListener("pointerdown",()=>ipbKullandi(ip.k),{once:true});
}
function ipbBak(){
  if(IPB_ACIK){if(ipbOrtuk())ipbKapat();else ipbYerlestir();return}
  if(Date.now()-IPB_ACILIS<15e3||ipbMesgul())return;
  const x=ipbKayit();if(x._son&&Date.now()-x._son<IPB_ARA)return;if(x._g&&x._g.d===ipbGun()&&x._g.n>=IPB_GUNLUK)return;
  for(const ip of IPB){const o=x[ip.k]||{};if(o.u||(o.n||0)>=IPB_EN_FAZLA||o.g===ipbGun())continue;
    let t=null;try{t=ip.h()}catch(e){}
    if(t&&ipbGorunur(t)){ipbGoster(ip,t);return}}
}
setInterval(()=>{try{ipbBak()}catch(e){}},2500);
addEventListener("resize",()=>{try{ipbYerlestir()}catch(e){}});
addEventListener("scroll",()=>{try{ipbYerlestir()}catch(e){}},{passive:true,capture:true});
// kişi o özelliği kullanınca ipucu bir daha çıkmaz (baloncuk çıkmamış olsa da)
document.addEventListener("click",e=>{const t=e.target;if(!t||!t.closest)return;
  [["#pdB","perde"],['[data-media="call"]',"sesli"],["#gifB","gif"],["#cRep","bildir"],["#auBurc","burc"],["#auSira","sira"],["#fmAkis","fm"],['[data-react$=":bende"]',"bende"],["#qcGo","soru"],["#istekRow","istek"],["#editPro","avatar"],["#perdeCard","perdekart"],["#covBtn","kapak"]]
    .forEach(([s,k])=>{if(t.closest(s))ipbKullandi(k)})},true);
{const tabIpb=render;render=function(){const r=tabIpb.apply(this,arguments);try{if(IPB_ACIK&&!IPB_ACIK.tus.isConnected)ipbKapat()}catch(e){}return r}}
// eski ipucu kartları kapalı: alttan çıkan genel kart, sohbetteki eski baloncuk ve perde daveti kartı
gipGoster=function(){};
ipucuGoster=function(){};
perdeDavet=function(){const e=$("#pdDavet");if(e)e.remove()};
