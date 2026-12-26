/* ============ SON AKIŞ HEMEN EKRANDA (26 Aralık 2026) ============
   Berk: "siteyi herkes için hızlandır". Ölçüm: bugünkü 1.058 telefon açılışının %37'si 3 saniyeyi geçmiş. Üye her açılışta önce hesabının Google'da
   doğrulanmasını, sonra itirafların gelmesini bekliyordu; bu sırada "Kulis açılıyor…" ekranına ve gri kartlara bakıyordu.
   Artık akışın üstündeki birkaç itiraf, çizildiği hâliyle bu telefonda saklanır. index.html'deki küçük kod sayfa iner inmez onu ekrana koyar;
   gerçek akış gelince yerine geçer, okunan yer kaymaz. O kısa sürede kartlar okunur ama basılmaz (inert).
   Kurallar: sadece aynı üye (kulis_hizli ile aynı uid), en çok 24 saatlik kayıt, sadece düz açılış (bildirim ve giriş bağlantılarında yok).
   Çıkış yapınca, hesap silinince ya da banlanınca kulis_hizli ile birlikte silinir. Süre yazıları ("5 dk") eskidiği için boş saklanır. */
const ANLIK_K="kulis_anlik",ANLIK_N=4,ANLIK_EN=150000;
const ANLIK={son:0,t:0,geldi:false,sabit:null};
const anlikOku=()=>{try{const a=JSON.parse(localStorage.getItem(ANLIK_K)||"null"),h=JSON.parse(localStorage.getItem(HIZLI_K)||"null");
  return a&&h&&a.v===1&&a.uid===h.uid&&Date.now()>=a.t&&Date.now()-a.t<864e5?a:null}catch(e){return null}};
// gri kartların yerine: üye içeri girdi ama itiraflar daha gelmedi
function anlikKart(){if(ANLIK.geldi||R.akisOlmadi)return "";const a=anlikOku();return a&&a.uid===R.uid?`<div class="ak-anlik" inert>${a.kart}</div>`:""}
function anlikBitir(){document.documentElement.classList.remove("anlik")}
function anlikYaz(){
  try{
    if(!REMOTE||!R.uid||!state.me||!R.postsHam||!R.postsHam.length||state.tab!=="akis"||state.cat!=="hepsi"||state.sort!=="populer"||AKC.kirli||(typeof ARA==="string"&&ARA)||(typeof MSF!=="undefined"&&MSF.on))return;
    const v=$("#view");if(!v||v.querySelector(".ak-anlik,.ak-bekle")||Date.now()-ANLIK.son<6e4)return;
    const k=v.cloneNode(true),l=[...k.querySelectorAll("article.it")];if(!l.length)return;
    const ust=e=>{while(e.parentNode&&e.parentNode!==k)e=e.parentNode;return e};
    const ilk=ust(l[0]),son=ust(l[Math.min(ANLIK_N,l.length)-1]);
    k.querySelectorAll("video,iframe,audio,script").forEach(e=>e.remove());
    k.querySelectorAll(".it-top small").forEach(e=>{e.innerHTML="&nbsp;"});
    let bas="",kart="",yer=0;for(const e of [...k.children]){if(e===ilk)yer=1;if(yer)kart+=e.outerHTML;else bas+=e.outerHTML;if(e===son)break}
    if(bas.length+kart.length>ANLIK_EN)return;
    localStorage.setItem(ANLIK_K,JSON.stringify({v:1,uid:R.uid,t:Date.now(),bas,kart,pil:($("#premPill")||{}).outerHTML||"",pcs:document.documentElement.classList.contains("pc-sagli")?1:0}));ANLIK.son=Date.now();
  }catch(e){}
}
{const hs=hizliSil;hizliSil=function(){try{localStorage.removeItem(ANLIK_K)}catch(e){}return hs.apply(this,arguments)}}
// kişi saklı akışı okumaya başladıysa o kartlar gerçek akışta da aynı sırayla en üstte kalır; başa dönüp yenilenince normal sıraya geçer
{const as=akSirala;akSirala=function(l){const s=as.apply(this,arguments);if(!ANLIK.sabit||!s||!s.list)return s;
  const hepsi=[...(s.feat?[s.feat]:[]),...s.list],m=new Map(hepsi.map(p=>[p.id,p])),on=ANLIK.sabit.map(i=>m.get(i)).filter(Boolean),v=new Set(on);
  return {...s,feat:null,list:[...on,...hepsi.filter(p=>!v.has(p))]}}}
addEventListener("scroll",()=>{if(ANLIK.sabit&&scrollY<5)ANLIK.sabit=null},{passive:true});
{const va=vAkis;vAkis=function(){
  const a=$("#view .ak-anlik"),geldi=!!a&&!!R.postsHam;let geri=null;
  // üye içeri girdi, itiraflar yolda: ekrandaki saklı akışa dokunulmaz, bir an bile kaymaz
  if(a&&!geldi&&!R.akisOlmadi&&state.me&&a.parentNode===$("#view")&&!$("#view #akSon")&&state.cat==="hepsi"&&anlikOku())return;
  // gerçek akış geldi: ekrandaki saklı kartlar gider, okunan itiraf yerinden oynamaz. #akSon silinir ki f3 "yerinde güncelle" yoluna girmesin
  if(geldi){ANLIK.geldi=true;ANLIK.sabit=scrollY>40?[...a.querySelectorAll("article.it")].map(akKimlik).filter(Boolean):null;if(scrollY>40)geri=ekranCapa("#view article.it",akKimlik);const s=$("#view #akSon");if(s)s.remove()}
  const r=va.apply(this,arguments);if(geri)geri();
  if(R.postsHam){ANLIK.geldi=true;clearTimeout(ANLIK.t);ANLIK.t=setTimeout(()=>window.requestIdleCallback?requestIdleCallback(anlikYaz,{timeout:4000}):anlikYaz(),2500)}
  return r}}
// açılış bitti ya da başka bir ekran gerekiyor: üstteki ince çizgi kalkar
{const re=remoteEnterApp;remoteEnterApp=function(){const r=re.apply(this,arguments);anlikBitir();return r}}
{const rl=remoteLoading;remoteLoading=function(on){if(!on)anlikBitir();return rl.apply(this,arguments)}}
