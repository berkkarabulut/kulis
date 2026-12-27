/* ============ CANLI DESTEK: HAZIR CEVAPLAR (24 Aralık 2026) ============
   Yazışma ekranı iki panelde de aynı yerden çizilir (admin.js, ADM.dm), burası onun parçaları:
   - Mesaj kutusuna / ve kısayol yazılır: "/kod" + boşluk metni kutuya getirir. Kısayolu bilmeyen / yazıp üyenin derdini yazar, listeden seçer.
     Metin kendiliğinden GİTMEZ, son sözü gönderen kişi söyler.
   - Geniş ekranda sağda konu konu liste, solda bekleyenler. Telefonda kutunun yanındaki / butonu aynı listeyi açar.
   - Ekip notu (n) sadece ekibe görünür, üyeye giden metne asla karışmaz.
   - {isim}: üyeye sırayla İpek, Vera, Aylin. Bir üyeye verilen isim değişmez (destekIsim/{uid}), cevabı kim yazarsa yazsın.
   Kayıt: config/hazirCevap {l:[{k kısayol, g konu, b ne zaman, t metin, n not, i işlem, p premium gelene kadar gizli}]}.
   Hiç kısayollu kayıt yoksa hazir-liste.js'teki başlangıç listesi kullanılır; ilk kayıtla birlikte hepsi veritabanına geçer. */
const HZ_EN=300;
const hzDuz=s=>String(s==null?"":s).toLocaleLowerCase("tr").replace(/ı/g,"i").replace(/ş/g,"s").replace(/ğ/g,"g").replace(/ü/g,"u").replace(/ö/g,"o").replace(/ç/g,"c").replace(/â/g,"a").replace(/î/g,"i").replace(/û/g,"u").normalize("NFD").replace(/[\u0300-\u036f]/g,"");
const hzKod=s=>hzDuz(s).replace(/[^a-z0-9]/g,"").slice(0,20);
function hzBosKod(l,s){const t=hzKod(s)||"cevap";let k=t,i=2;while(l.some(x=>x.k===k))k=t.slice(0,17)+i++;return k}
// Kayıttaki listeyi bugünkü şekle getirir. Eski kayıtlar ({b,t}) kaybolmaz, "Diğer" konusuna girer.
function hzNorm(l){
  // panelde kayıtlı eski cevaplarda da adres info@ olsun (27 Aralık 2026)
  l=(Array.isArray(l)?l:[]).filter(x=>x&&x.t).map(x=>/kulistrinfo@gmail\.com/i.test(x.t)?{...x,t:String(x.t).replace(/info@kulistr\.com ya da kulistrinfo@gmail\.com/gi,"info@kulistr.com").replace(/kulistrinfo@gmail\.com/gi,"info@kulistr.com")}:x);
  if(l.some(x=>x.k))return l.filter(x=>x.k).map(x=>({k:String(x.k),g:x.g||"Diğer",b:x.b||x.k,t:String(x.t),n:x.n||"",i:x.i||"",p:x.p?1:0}));
  const y=HZ_VARS.map(x=>({k:x[0],g:x[1],b:x[2],t:x[3],n:"",i:x[4]||"",p:x[5]?1:0}));
  l.forEach(x=>y.push({k:hzBosKod(y,x.b),g:"Diğer",b:String(x.b||"Cevap"),t:String(x.t),n:"",i:"",p:0}));
  return y}
function hazirYukle(){if(R.hazir||R.hazirY||!KDB.hazirCevap)return;R.hazirY=true;
  const ver=l=>{R.hazir=hzNorm(l);R.hazirY=false;if(ADM.hzDuz&&$("#adm.open"))openAdminRemote();else hzCiz()};
  KDB.hazirCevap().then(ver).catch(()=>ver([]))}
const hzListe=()=>(R.hazir||[]).filter(x=>!x.p);
// Arama sırası: kısayol aynısı, kısayolun başı, başlıkta kelime başı, sonra (3 harften itibaren) içinde geçenler
function hzBul(q,l){
  l=l||hzListe();const d=hzDuz(q).trim();if(!d)return l;const dk=d.replace(/[^a-z0-9]/g,"");
  const p=c=>{const b=hzDuz(c.b);return dk&&c.k===dk?0:dk&&c.k.startsWith(dk)?1:(" "+b).includes(" "+d)?2:d.length>2&&(b.includes(d)||(dk&&c.k.includes(dk)))?3:d.length>2&&(hzDuz(c.t).includes(d)||hzDuz(c.g).includes(d))?4:9};
  return l.map((c,n)=>[c,n,p(c)]).filter(x=>x[2]<9).sort((a,b)=>a[2]-b[2]||a[1]-b[1]).map(x=>x[0])}
// Kutunun sonundaki yarım kısayol: "Merhaba /ko" → "ko". Adres (https://…/itiraf) ve 24/7 kısayol sayılmaz.
const hzParca=s=>{const m=/(^|\s)\/([^\s/]*)$/.exec(s||"");return m?m[2]:null};
const hzAd=()=>(R.dsIsim||{})[ADM.dm]||"";
const hzMetin=t=>hzAd()?String(t).replace(/\{isim\}/g,hzAd()):String(t);

/* ---------- üyenin mesajına uyanlar: yapay zekâ yok, kelime bakar ---------- */
const HZ_UYAN=[["zarar",/intihar|kendime zarar|olmek isti|yasamak istemi|canima kiy/],["tehdit",/tehdit|santaj/],["calindi",/hesab\S* .{0,16}(calin|baskasi|ele gec|girmis)|baskasi hesab/],["ifsa",/(bilgi|numara|adres|fotograf|adim)\S* .{0,22}(yaymis|yayiyor|paylasmis|paylasiyor|ifsa)/],
  ["para",/para (ist|gonder|at)|iban|dolandir/],["yas",/\b1[0-7] yasindayim/],["cocuk",/resit degil|yasi kucuk|yasindan kucuk|\b1[0-7] yasinda\b/],["kodisteyen",/kod\S* ist(iyor|edi)/],
  ["kod",/kod\S*.{0,16}(gelm|yok|ulasm|alam)|mail gelm/],["kodhata",/kod\S*.{0,18}(yanlis|hata|kabul|gecersiz|calism|olmuyor)/],["digercihaz",/(baska|yeni|diger|obur) (telefon|cihaz|bilgisayar)|telefon\S* degis/],["sifre",/sifre|parola/],["pencere",/pencere.{0,12}acilm|google.{0,20}(acilm|girem|girmiyor)/],
  ["mailsil",/(hesab|uyelig)\S* .{0,10}sil.{0,30}(girem|giris yap)/],["hesapsil",/(hesab|uyelig|kaydim)\S* .{0,12}(sil|kapat(mak|abilir|ir))/],["askiya",/(hesab|uyelig)\S* .{0,12}(sil|dondur|askiya)|ara ver/],["banitiraz",/banlan|ban yed|yasaklan|hesab\S* .{0,14}(kapatil|kapanmis)/],
  ["fotosil",/(foto|resm|resim|avatar)\S* .{0,14}(sil|kaldir|degis)/],["addegis",/(takma ad|nick|isim|ismi|adim|kullanici ad)\S* .{0,14}degis/],["adolmuyor",/(takma ad|nick|kullanici ad)\S* .{0,20}(olmuyor|kabul|alinmis)/],["cinsiyet",/cinsiyet/],["rozet",/rozet|mavi tik|dogrula/],["gercekad",/gercek (ad|isim|ism)|adim.{0,12}gorun|kim oldugum/],
  ["ilkitiraf",/(mesaj|yorum|tepki)\S* .{0,10}(atam|yazam|gonderem|yapam|verem|birakam)/],["gitmiyor",/mesaj\S* .{0,14}(gitmi|iletilmi|ulasmi)/],["filtre",/itiraf\S* .{0,14}(gonderil|paylasil|gitmi|atam|paylasam)/],["15dk",/(ikinci|yeni|bir daha|tekrar) itiraf|15 dakika/],["google",/google.{0,30}(itiraf|cik|gorun)|itiraf\S*.{0,20}google/],["itirafsil",/itiraf\S* .{0,12}(sil|kaldir)/],["itirafduzenle",/itiraf\S* .{0,12}(duzenl|degistir)/],["mesajduzenle",/mesaj\S* .{0,12}(duzenl|degistir)/],["mesajsil",/mesaj\S* .{0,12}sil/],["sohbetsil",/sohbet\S* .{0,20}(sil|geri|gitmis|kaybol)/],["anonim",/anonim|gizli yaz/],["istek",/mesaj iste|istek\S* .{0,10}(nerede|gor)/],["kimyazar",/(herkes|kimse|erkekler) .{0,14}yazma|kim(ler)? yazabil/],["goruldu",/goruldu|son gorulme|okundu/],["tekfoto",/tek (gorun|sefer)|bir kez/],
  ["rahatsiz",/rahatsiz|taciz|kufur ed|sapik|israr/],["engelle",/engelle/],["engelkaldir",/engel\S* .{0,6}(kaldir|ac)/],["eksiksikayet",/sikayet\S* .{0,14}(gitmi|gonderilm|olmuyor)/],["sonuc",/sikayet\S* .{0,16}(ne oldu|sonuc|bakil)/],["sikayet",/sikayet|bildirmek/],
  ["odedim",/(odeme yap|para odedim|satin aldim|ucret cekil|kartimdan)/],["fiyat",/ne kadar|fiyat|kac (lira|tl|para)/],["premium",/premium/],["ucretsiz",/ucretli|ucretsiz|bedava|parali/],["davet",/davet/],["kurucu",/kurucu/],
  ["eslesmiyor",/eslesem|eslesmi|kimse cikmi/],["esles",/esles/],["perdeguven",/perde.{0,20}guven/],["perde",/perde/],["aramakapat",/(aran|beni ara)\S*.{0,14}(kapat|istemi)/],["arama",/(arama|goruntulu|sesli|kamera|mikrofon)/],
  ["bildirim",/bildirim\S* .{0,10}(gelm|almi|yok)/],["mailkapat",/mail\S* .{0,16}(gelmesin|kapat|istemi)/],["donuyor",/donuyor|dondu|acilmi|yavas|kasi|kapaniyor|yuklenm/],["cihaz",/hata|calismi|sorun|bozuk/],
  ["astrocevap",/astrolog\S* .{0,24}(cevap|gelm)/],["astrolog",/astrolog/],["burc",/burc/],["fm",/\bfm\b|radyo/],["seri",/\bseri/],["oyun",/oyun/],["alkis",/alkis/],["arkaplan",/arka ?plan|tema|karanlik|koyu/],["uygulama",/uygulama|app store|play store/],["kvkk",/kvkk|verilerim/],["mail",/mail adres|e-?posta adres/],["robot",/robot|bot mu|yapay zeka/],["kizgin",/rezalet|berbat|sacma|yeter art|biktim/],["oneri",/oneri|onerim|eklen(se|ebilir)|keske/],["rica",/tesekkur|sag ?ol|eyvallah/],["merhaba",/^(merhaba|selam|slm|mrb|iyi (gunler|aksamlar))\W*$/]];
function hzOneri(msgs,ozet){
  const l=hzListe(),son=[];for(let i=(msgs||[]).length-1;i>=0&&son.length<4;i--){if(msgs[i].staff)break;son.push(msgs[i].t)}
  if(!son.length&&!(msgs||[]).length)(ozet||[]).filter(m=>m.k==="u").slice(-3).forEach(m=>son.push(m.t));
  const c=[],ekle=k=>{const x=l.find(y=>y.k===k);if(x&&!c.includes(x)&&c.length<3)c.push(x)};
  son.map(hzDuz).forEach(s=>HZ_UYAN.forEach(([k,r])=>{if(r.test(s))ekle(k)}));
  (son.length?["detay","bekle","ekran"]:["duzeldi","baska","gorusuruz"]).forEach(ekle);return c}

/* ---------- yazışma ekranı parçaları ---------- */
const hzGenis=()=>innerWidth>=1000;
const HZ_IC={yukari:'<svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" stroke-width="2.400" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 19V5"/><path d="m5 12 7-7 7 7"/></svg>',
  duzen:'<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 20h9"/><path d="M16.500 3.500a2.100 2.100 0 0 1 3 3L7 19l-4 1 1-4z"/></svg>'};
function hzYazHTML(){
  return `<div class="hzc-not" id="hzNot" hidden></div>
    <div class="hzc-on" id="hzOn"></div>
    <div class="hzc-kap"><div class="hzc-menu" id="hzMenu" role="listbox" aria-label="Hazır cevaplar" hidden></div>
      <div class="hzc-sat"><button type="button" class="hzc-bol" id="hzBol" aria-label="Hazır cevapları aç" aria-pressed="false">/</button>
      <div class="box ek-in"><textarea id="admEkIn" rows="2" maxlength="1000" placeholder="${hzGenis()?"Cevabını yaz ya da / ile hazır cevap çağır":"Cevabını yaz"}" aria-label="Cevabını yaz" aria-controls="hzMenu">${esc(ADM.dmDraft||"")}</textarea><button class="go hzc-git" id="admEkGo" aria-label="Gönder"><span>Gönder</span>${HZ_IC.yukari}</button></div></div></div>`}
function hzYanHTML(){
  const kl=[...new Set(hzListe().map(x=>x.g))],l=hzListe();if(ADM.hzKat&&!kl.includes(ADM.hzKat))ADM.hzKat="";
  return `<div class="hzc-yb"><b>Hazır cevaplar</b>${R.admin?`<button type="button" class="hzc-duz" data-hzduz>Düzenle</button>`:""}</div>
    <input type="search" class="city-search" id="hzAra" placeholder="Üye ne diyor? Kod gelmiyor, engel…" aria-label="Hazır cevaplarda ara" value="${esc(ADM.hzAra||"")}">
    <select class="city-search" id="hzKat" aria-label="Konu seç"><option value="">Bütün konular (${l.length})</option>${kl.map(k=>`<option value="${esc(k)}"${ADM.hzKat===k?" selected":""}>${esc(k)} (${l.filter(x=>x.g===k).length})</option>`).join("")}</select>
    <div class="hzc-lst" id="hzList"></div>`}
function hzListHTML(){
  if(!R.hazir)return `<p class="hint">Yükleniyor…</p>`;
  const l=hzBul(ADM.hzAra||"").filter(x=>!ADM.hzKat||x.g===ADM.hzKat);
  return l.length?l.map((c,i)=>`${!ADM.hzAra&&(!i||l[i-1].g!==c.g)?`<h4>${esc(c.g)}</h4>`:""}<button type="button" class="hzc-krt" data-hzk="${esc(c.k)}"><span><b>${esc(c.b)}</b><i>/${esc(c.k)}</i></span><small>${esc(hzMetin(c.t))}</small>${c.n?`<em>Not: ${esc(c.n)}</em>`:""}</button>`).join(""):`<p class="hint">Buna uyan hazır cevap yok. Başka bir kelimeyle ara.</p>`}
function hzSolHTML(){
  const l=(R.ekipList||[]).filter(x=>cdDurum(x)==="bekl"||x.id===ADM.dm).sort((a,b)=>cdDk(b)-cdDk(a));
  return `<b class="hzc-sb">Cevap bekleyenler</b>${l.map(x=>{const b=cdDurum(x)==="bekl",oz=Array.isArray(x.ozet)?x.ozet:[];return `<button type="button" class="hzc-kisi" data-hzdm="${esc(x.id)}" aria-pressed="${x.id===ADM.dm}">${cdAv(x.id,36)}<span><span><b>${esc(admName(x.id))}</b>${b?`<i class="${cdRenk(x)}">${esc(cdBekle(x))}</i>`:""}</span><small>${esc(x.lastStaff?"Cevaplandı":x.last||(oz.find(m=>m.k==="u")||{}).t||"")}</small></span></button>`}).join("")}`}
// Mesaj kutusuna dokunmadan çevresini tazeler (yazarken imleç ve metin yerinde kalsın)
function hzCiz(){
  const ei=$("#admEkIn"),y=$("#hzList");if(y)y.innerHTML=hzListHTML();
  const kt=$("#hzKat");if(kt&&kt.options.length<2&&R.hazir){const g=document.createElement("div");g.innerHTML=hzYanHTML();kt.innerHTML=g.querySelector("#hzKat").innerHTML}
  const s=$("#hzSol");if(s){const h=hzSolHTML();if(s._h!==h){s._h=h;s.innerHTML=h;s.querySelectorAll("[data-hzdm]").forEach(b=>b.onclick=()=>{const id=b.dataset.hzdm;if(id===ADM.dm)return;if(ADM.gom)ADM.gom.dm=id;ADM.dmAc(id)})}}
  const ad=$("#hzAd");if(ad){const h=hzAd()?`Bu üyeye adın <b>${esc(hzAd())}</b>`:"";if(ad.innerHTML!==h)ad.innerHTML=h}
  if(!ei)return;
  const n=$("#hzNot"),x=ADM.hzNot;if(n){n.hidden=!(x&&(x.n||x.i));n.innerHTML=x&&(x.n||x.i)?`<span>${x.n?`<b>Ekip notu, üye görmez:</b> ${esc(x.n)}`:"<b>Bu cevabın yanında ban da gerekebilir.</b>"}</span>${x.i==="ban"?`<button type="button" id="hzBan">Üyeyi banla</button>`:""}`:"";
    const bn=$("#hzBan");if(bn)bn.onclick=()=>admBanPencere(ADM.dm)}
  const o=$("#hzOn");if(o){const th=(R.ekipList||[]).find(z=>z.id===ADM.dm)||{},l=R.hazir?hzOneri(ADM.dmMsgs,th.ozet):[];const h=l.map(c=>`<button type="button" data-hzk="${esc(c.k)}">${esc(c.b)}</button>`).join("");if(o._h!==h){o._h=h;o.innerHTML=h}}
  hzMenuCiz()}
function hzMenuCiz(){
  const ei=$("#admEkIn"),m=$("#hzMenu"),bl=$("#hzBol");if(!ei||!m)return;
  const q=hzParca(ei.value),acik=q!==null&&!ADM.hzGizle;m.hidden=!acik;if(bl)bl.setAttribute("aria-pressed",acik);if(!acik){m.innerHTML="";return}
  const l=R.hazir?hzBul(q):[];ADM.hzI=Math.max(0,Math.min(ADM.hzI||0,l.length-1));
  m.innerHTML=!R.hazir?`<p>Yükleniyor…</p>`:l.length?l.map((c,i)=>`<button type="button" role="option" data-hzk="${esc(c.k)}" aria-selected="${i===ADM.hzI}"><i>/${esc(c.k)}</i><span><b>${esc(c.b)}</b><small>${esc(hzMetin(c.t))}</small></span></button>`).join(""):`<p>Bu kısayol yok. Üyenin derdini yazarak da arayabilirsin.</p>`;
  // yer: üstte ne kadar boşluk varsa o kadar, başlığın altına girmesin
  const vv=window.visualViewport,ust=m.parentElement.getBoundingClientRect().top-(vv?vv.offsetTop:0),bas=document.querySelector("#adm .ym-gomb"),bh=bas?bas.offsetHeight:0;
  m.style.maxHeight=Math.max(150,Math.min(400,ust-bh-14))+"px";hzSecGor()}
function hzSecGor(){const m=$("#hzMenu"),s=m&&m.querySelector('[aria-selected="true"]');if(!s)return;if(s.offsetTop<m.scrollTop)m.scrollTop=s.offsetTop-6;else if(s.offsetTop+s.offsetHeight>m.scrollTop+m.clientHeight)m.scrollTop=s.offsetTop+s.offsetHeight-m.clientHeight+6}
// Kutunun boyu görünmeyen bir kopyada ölçülür. Eskiden her harfte önce "auto"ya küçülüyordu: sayfa o an kısalıyor, iPhone'da
// ekran yukarı kaçıp yazılan yer alt menünün arkasında kalıyordu (25 Aralık 2026). Sohbetteki grow() ile aynı yol.
let HZ_AYNA=null;
function hzOlc(ei){
  if(!HZ_AYNA||!HZ_AYNA.isConnected){HZ_AYNA=document.createElement("textarea");HZ_AYNA.setAttribute("aria-hidden","true");HZ_AYNA.tabIndex=-1;HZ_AYNA.rows=1;
    HZ_AYNA.style.cssText="position:fixed;left:-9999px;top:0;visibility:hidden;height:auto;min-height:0;max-height:none;overflow:hidden;pointer-events:none";document.body.appendChild(HZ_AYNA)}
  const a=HZ_AYNA,cs=getComputedStyle(ei);
  ["fontFamily","fontSize","fontWeight","fontStyle","lineHeight","letterSpacing","wordSpacing","textTransform","paddingTop","paddingBottom","paddingLeft","paddingRight","borderTopWidth","borderBottomWidth","borderLeftWidth","borderRightWidth","borderStyle","boxSizing","whiteSpace","tabSize"].forEach(k=>a.style[k]=cs[k]);
  a.style.width=ei.offsetWidth+"px";a.value=ei.value;return a.scrollHeight}
function hzBoyut(ei){const h=Math.min(200,Math.max(44,hzOlc(ei)))+"px";if(ei.style.height!==h)ei.style.height=h}
// Yazı kutusunun altı, alt menünün (klavye açıksa klavyenin) kaç piksel altında kalıyor. 0 ya da eksi: tamamı görünüyor.
function hzTasan(){
  const el=$("#adm"),k=el&&el.querySelector(".hzc-sat");if(!k)return 0;
  const alt=el.querySelector(".adm-alt"),orta=hzGenis()&&el.querySelector(".hzc-orta"),vv=window.visualViewport;
  return k.getBoundingClientRect().bottom+8-Math.min(vv?vv.offsetTop+vv.height:innerHeight,alt&&alt.offsetHeight?alt.getBoundingClientRect().top:innerHeight,orta?orta.getBoundingClientRect().bottom:innerHeight)}
function hzGor(){const f=hzTasan();if(f>1)(hzGenis()&&$("#adm .hzc-orta")||$("#adm")).scrollTop+=Math.ceil(f)}
const hzYaziyor=()=>!!document.activeElement&&document.activeElement.id==="admEkIn";
function hzYaz(v){const ei=$("#admEkIn");if(!ei)return;ei.value=v;ADM.dmDraft=v;hzBoyut(ei);ei.focus({preventScroll:true});ei.setSelectionRange(v.length,v.length)}
function hzKoy(k){
  const c=(R.hazir||[]).find(x=>x.k===k),ei=$("#admEkIn");if(!c||!ei)return;
  const v=ei.value,t=hzMetin(c.t);let on="";
  if(hzParca(v)!==null)on=v.replace(/\/[^\s/]*$/,"");else if(v.trim()&&v!==ADM.hzSon)on=v.replace(/\s*$/,"")+"\n";// elle yazılmış metin silinmez, altına eklenir
  if((on+t).length>1000){toast("Mesaj çok uzadı, en fazla 1000 harf olabilir");return}
  ADM.hzI=0;ADM.hzNot={n:c.n,i:c.i};ADM.hzSon=on+t;hzYaz(on+t);hzCiz();if(!hzGenis())document.querySelector("#adm .hzc-kap").scrollIntoView({block:"nearest"})}
function hzYazildi(ei){// her harfte
  const v=ei.value,m=/(^|\s)\/([^\s/]+)\s$/.exec(v);ADM.hzGizle=false;ADM.hzI=0;
  if(m){const c=hzListe().find(x=>x.k===hzKod(m[2])&&hzKod(m[2])===hzDuz(m[2]));if(c){ei.value=v.replace(/\s$/,"");hzKoy(c.k);return}}
  if(!v)ADM.hzNot=null;hzBoyut(ei);if(!v)hzCiz();else hzMenuCiz();hzGor()}
function hzTus(e){// true dönerse tuş kullanıldı
  const m=$("#hzMenu");if(!m||m.hidden||e.isComposing)return false;const l=[...m.querySelectorAll("[data-hzk]")];
  const git=i=>{e.preventDefault();ADM.hzI=i;l.forEach((b,j)=>b.setAttribute("aria-selected",j===i));hzSecGor();return true};
  if(e.key==="Escape"){e.preventDefault();e.stopPropagation();ADM.hzGizle=true;hzMenuCiz();return true}
  if(!l.length)return false;
  if(e.key==="ArrowDown")return git((ADM.hzI+1)%l.length);if(e.key==="ArrowUp")return git((ADM.hzI+l.length-1)%l.length);
  if((e.key==="Enter"&&!e.shiftKey)||e.key==="Tab"){e.preventDefault();hzKoy(l[ADM.hzI||0].dataset.hzk);return true}
  return false}
// Göndermeden önce son kontrol: yarım kısayol ya da boş kalmış {isim} üyeye gitmesin
function hzGonderilmez(v){
  if(/^\/[^\s/]*$/.test(v)){toast("Kısayol tamamlanmadı, mesaj gönderilmedi");return true}
  if(/\{isim\}/.test(v)){hzIsimAl(ADM.dm);toast("Destek adı daha gelmedi, birkaç saniye sonra tekrar gönder");return true}
  return false}
function hzGitti(){ADM.hzNot=null;ADM.hzSon=null;ADM.hzI=0;const ei=$("#admEkIn");if(ei)hzBoyut(ei);hzCiz();if(hzYaziyor())hzGor()}
function hzIsimAl(uid){
  R.dsIsim=R.dsIsim||{};if(!uid||R.dsIsim[uid]||!KDB.destekIsim||(R.dsIsimY||(R.dsIsimY={}))[uid])return;R.dsIsimY[uid]=1;
  KDB.destekIsim(uid).then(i=>{if(typeof i!=="string"||!i)return;R.dsIsim[uid]=i;if(ADM.dm!==uid)return;
    if(/\{isim\}/.test(ADM.dmDraft||"")){const ei=$("#admEkIn");if(ei){const v=hzMetin(ei.value);if(ADM.hzSon===ei.value)ADM.hzSon=v;ei.value=v;ADM.dmDraft=v}}hzCiz()}).catch(()=>{}).then(()=>{delete R.dsIsimY[uid]})}
function hzDmAcildi(uid){ADM.hzNot=null;ADM.hzSon=null;ADM.hzI=0;ADM.hzGizle=false;ADM.hzDuz=false;hzIsimAl(uid)}
// Geniş ekranda üç sütun ekrana tam otursun, sayfa değil sütunlar kaysın
function hzBoy(){const k=document.querySelector("#adm .hzc-uc");if(!k)return;if(!hzGenis()){k.style.height="";return}
  const a=$("#adm"),alt=a.querySelector(".adm-alt");k.style.height=Math.max(460,innerHeight-(k.getBoundingClientRect().top+a.scrollTop)-(alt?alt.offsetHeight:0)-14)+"px"}
function hazirBagla(){
  hazirYukle();const el=$("#adm");if(!el)return;
  if(!el._hz){el._hz=true;// tek dinleyici: liste, öneri ve menü yeniden çizilse de çalışır
    el.addEventListener("click",e=>{const k=e.target.closest("[data-hzk]");if(k)hzKoy(k.dataset.hzk);else if(e.target.closest("[data-hzduz]"))hzDuzenle()});
    el.addEventListener("mousedown",e=>{if(e.target.closest("[data-hzk],#hzBol"))e.preventDefault()});// telefonda klavye kapanmasın
    let gen=hzGenis();addEventListener("resize",()=>{if(!$("#adm.open"))return;if(gen!==hzGenis()){gen=hzGenis();if(ADM.dm||ADM.hzDuz){openAdminRemote();return}}hzBoy();hzMenuCiz();if(hzYaziyor())hzGor()});
    setInterval(()=>{if($("#adm.open")&&ADM.dm&&$("#hzSol"))hzCiz()},5000)}
  const a=$("#hzAra");if(a)a.oninput=()=>{ADM.hzAra=a.value;$("#hzList").innerHTML=hzListHTML();$("#hzList").scrollTop=0};
  const k=$("#hzKat");if(k)k.onchange=()=>{ADM.hzKat=k.value;ADM.hzAra="";if(a)a.value="";$("#hzList").innerHTML=hzListHTML();$("#hzList").scrollTop=0};
  const bl=$("#hzBol");if(bl)bl.onclick=()=>{const ei=$("#admEkIn"),v=ei.value;ADM.hzI=0;
    if(hzParca(v)!==null&&!ADM.hzGizle)hzYaz(v.replace(/\/[^\s/]*$/,""));else{ADM.hzGizle=false;if(hzParca(v)===null)hzYaz(v&&!/\s$/.test(v)?v+" /":v+"/")}hzMenuCiz()};
  if(ADM.hzDuz)hzDuzBagla();else if(ADM.dm){hzBoy();const ei=$("#admEkIn");if(ei)hzBoyut(ei);hzCiz()}}
// Panel kendini yenileyince yazılan alan ve imleç kaybolmasın
const HZ_ALAN=["admEkIn","hzAra","hzDAra","hzfK","hzfB","hzfG","hzfT","hzfN"];
function hzOdakAl(){const a=document.activeElement;return a&&HZ_ALAN.includes(a.id)?{id:a.id,s:a.selectionStart,e:a.selectionEnd,y:($("#hzList")||{}).scrollTop,d:($("#hzDList")||{}).scrollTop}:{y:($("#hzList")||{}).scrollTop,d:($("#hzDList")||{}).scrollTop}}
function hzOdakVer(o){if(!o)return;const l=$("#hzList"),d=$("#hzDList");if(l&&o.y)l.scrollTop=o.y;if(d&&o.d)d.scrollTop=o.d;const e=o.id&&document.getElementById(o.id);if(!e)return;e.focus({preventScroll:true});try{e.setSelectionRange(o.s,o.e)}catch(x){}}

/* ---------- düzenleme ekranı (sadece yönetici) ---------- */
function hzDuzenle(){if(!R.admin)return;ADM.hzDuz=true;ADM.hzF=null;ADM.hzFk=null;ADM.hzDAra="";openAdminRemote();$("#adm").scrollTop=0}
const hzDegisti=()=>{const f=ADM.hzF;if(!f)return false;const e=(R.hazir||[]).find(x=>x.k===ADM.hzFk)||{k:"",g:"",b:"",t:"",n:"",i:"",p:0};return ["k","g","b","t","n","i","p"].some(a=>(f[a]||"")!==(e[a]||""))};
async function hzBirak(){return !hzDegisti()||await admOnay("Kaydetmeden çıkılsın mı?","Bu cevapta yaptığın değişiklik kaybolur.","Çık")}
async function hzDuzGeri(){if(!(await hzBirak()))return;if(ADM.hzF&&!hzGenis()){ADM.hzF=null;ADM.hzFk=null}else{ADM.hzDuz=false;ADM.hzF=null;ADM.hzFk=null}openAdminRemote()}
function hzDListHTML(){const l=hzBul(ADM.hzDAra||"",R.hazir||[]);
  return l.length?l.map(c=>`<button type="button" class="hzc-ds" data-hzsec="${esc(c.k)}" aria-pressed="${c.k===ADM.hzFk}"><i>/${esc(c.k)}</i><span><b>${esc(c.b)}</b><small>${esc(c.g)}${c.p?" · Premium açılınca":""}${c.n?" · notu var":""}</small></span></button>`).join(""):`<p class="hint">Buna uyan cevap yok.</p>`}
function hzDuzHTML(){
  hazirYukle();if(!R.hazir)return `<p class="hint">Yükleniyor…</p>`;
  const f=ADM.hzF,pr=R.hazir.filter(x=>x.p).length,kl=[...new Set(R.hazir.map(x=>x.g))];
  return `<div class="cd-bas hzc-dbas"><button class="cd-geri" id="hzGeri" aria-label="Geri">‹</button><h3>Hazır cevaplar</h3></div>
  <div class="hzc-iki${f?" formlu":""}"><section class="hzc-dl"><div class="hzc-ust"><button type="button" class="btn" id="hzYeni">Yeni cevap</button><button type="button" class="btn line" id="hzXl">Excel'den yükle</button><input type="file" id="hzXlF" accept=".xlsx" hidden></div>
    <input type="search" class="city-search" id="hzDAra" placeholder="Kısayol ya da konu ara" aria-label="Cevaplarda ara" value="${esc(ADM.hzDAra||"")}">
    <p class="hint">${R.hazir.length} cevap var${pr?`, ${pr} tanesi Premium satışını bekliyor`:""}.</p><div class="hzc-dlst" id="hzDList">${hzDListHTML()}</div></section>
  <section class="hzc-form">${f?`<label>Kısayol<span class="hzc-kod"><i>/</i><input id="hzfK" maxlength="20" autocapitalize="none" autocorrect="off" autocomplete="off" spellcheck="false" value="${esc(f.k)}"></span><small id="hzfKB"></small></label>
    <label>Üye ne diyor, ne zaman kullanılır<input class="city-search" id="hzfB" maxlength="60" value="${esc(f.b)}"></label>
    <label>Konu<input class="city-search" id="hzfG" maxlength="40" list="hzKonu" value="${esc(f.g)}"><datalist id="hzKonu">${kl.map(k=>`<option value="${esc(k)}">`).join("")}</datalist></label>
    <label>Üyeye gidecek mesaj<textarea class="city-search" id="hzfT" rows="6" maxlength="600">${esc(f.t)}</textarea><small>{isim} yazan yere sırayla İpek, Vera ya da Aylin gelir. Bir üye hep aynı ismi görür.</small></label>
    <label class="hzc-sari">Ekip notu, üye görmez<textarea class="city-search" id="hzfN" rows="2" maxlength="300" placeholder="Cevap verene uyarı, örneğin: kart bilgisi isteme">${esc(f.n)}</textarea></label>
    <label class="hzc-tik"><input type="checkbox" id="hzfI"${f.i==="ban"?" checked":""}>Yanında "Üyeyi banla" butonu çıksın</label>
    <label class="hzc-tik"><input type="checkbox" id="hzfP"${f.p?" checked":""}>Premium satışı başlayana kadar gizle</label>
    <div class="hzc-son"><button type="button" class="btn" id="hzKay">Kaydet</button>${ADM.hzFk?`<button type="button" class="btn line hzc-sil" id="hzSil">Sil</button>`:""}</div>`:`<p class="hint">Değiştirmek istediğin cevabı listeden seç.</p>`}</section></div>`}
function hzDuzBagla(){
  const f=ADM.hzF,g=$("#hzGeri");if(g)g.onclick=hzDuzGeri;
  const sec=async k=>{if(!(await hzBirak()))return;const c=(R.hazir||[]).find(x=>x.k===k);ADM.hzFk=c?k:null;ADM.hzF=c?{...c}:{k:"",g:"",b:"",t:"",n:"",i:"",p:0};openAdminRemote();if(!hzGenis())$("#adm").scrollTop=0;if(!c){const b=$("#hzfK");if(b)b.focus()}};
  const bagL=()=>document.querySelectorAll("#adm [data-hzsec]").forEach(b=>b.onclick=()=>sec(b.dataset.hzsec));bagL();
  const y=$("#hzYeni");if(y)y.onclick=()=>sec(null);
  const a=$("#hzDAra");if(a)a.oninput=()=>{ADM.hzDAra=a.value;$("#hzDList").innerHTML=hzDListHTML();bagL()};
  const xb=$("#hzXl"),xf=$("#hzXlF");if(xb&&xf){xb.onclick=()=>xf.click();xf.onchange=()=>{const d=xf.files[0];xf.value="";if(d)hzExcelAl(d)}}
  if(!f||!$("#hzfK"))return;
  const kay=$("#hzKay"),kb=$("#hzfKB"),kk=$("#hzfK");
  const bak=()=>{const c=R.hazir.find(x=>x.k===f.k&&x.k!==ADM.hzFk);kb.textContent=!f.k?"Kısayol boş kalamaz.":c?`Bu kısayol "${c.b}" cevabında kullanılıyor.`:`Yazışmada /${f.k} yazınca bu mesaj gelir.`;kb.className=!f.k||c?"kotu":"";kay.disabled=!f.k||!!c||f.b.trim().length<2||f.t.trim().length<2};
  kk.oninput=()=>{const v=hzKod(kk.value);if(v!==kk.value)kk.value=v;f.k=v;bak()};
  [["B","b"],["G","g"],["T","t"],["N","n"]].forEach(([i,x])=>{const e=document.getElementById("hzf"+i);e.oninput=()=>{f[x]=e.value;bak()}});
  const bi=$("#hzfI"),bp=$("#hzfP");bi.onchange=()=>{f.i=bi.checked?"ban":""};bp.onchange=()=>{f.p=bp.checked?1:0};bak();
  kay.onclick=()=>{const eski=ADM.hzFk,yeni={k:f.k,g:f.g.trim()||"Diğer",b:f.b.trim(),t:f.t.trim(),n:f.n.trim(),i:f.i||"",p:f.p?1:0};kay.disabled=true;
    hzKaydet(l=>{if(l.some(x=>x.k===yeni.k&&x.k!==eski))throw new Error("Bu kısayolu az önce başkası kullandı");const i=eski?l.findIndex(x=>x.k===eski):-1;
      if(i>=0){l=l.slice();l[i]=yeni;return l}const son=l.map(x=>x.g).lastIndexOf(yeni.g);l=l.slice();l.splice(son<0?l.length:son+1,0,yeni);return l},"Kaydedildi, bütün ekipte geçerli").then(ok=>{if(!ok){kay.disabled=false;return}ADM.hzFk=yeni.k;ADM.hzF={...yeni};openAdminRemote()})};
  const si=$("#hzSil");if(si)si.onclick=async()=>{if(!(await admOnay("Bu hazır cevap silinsin mi?",`/${ADM.hzFk} kısayolu bütün ekipte kalkar.`,"Sil")))return;const k=ADM.hzFk;if(await hzKaydet(l=>l.filter(x=>x.k!==k),"Silindi")){ADM.hzF=null;ADM.hzFk=null;openAdminRemote()}}}
// Kayıt her zaman veritabanındaki SON listenin üstüne yapılır: iki yönetici aynı anda düzenlerse birbirininkini silmez
function hzKaydet(fn,msj){
  let son;return KDB.hazirCevapDegis(l=>{const y=fn(hzNorm(l));if(y.length>HZ_EN)throw new Error(`En fazla ${HZ_EN} hazır cevap olabilir`);if(!y.length)throw new Error("Liste boş kalamaz");return son=y})
    .then(()=>{R.hazir=son;toast(msj);return true}).catch(e=>{toast("Kaydedilemedi: "+(e.message||e.code));return false})}
