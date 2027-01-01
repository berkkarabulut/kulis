/* ============ KAYIT ============ */
const ADJ=["gece","sessiz","mavi","yorgun","kırmızı","eski","yarım","uykusuz","gizli","son"],NOUN=["kuşu","limon","plak","kaptan","mektup","vapur","fener","defter","sokak","bilet"];
const rndNick=()=>ADJ[Math.floor(Math.random()*ADJ.length)]+NOUN[Math.floor(Math.random()*NOUN.length)];
const ob={step:0,provider:null,kapi:"kaydol",kimMod:"eposta",email:"",ad:"",soyad:"",tel:"",kod:"",codeSent:false,n:"",c:COLORS[0],d:0,m:0,y:0,g:null,ok:false,inst:true,saat:"",saatYok:false,il:"",sh:{il:"",gor:false}};
// Doğum ili listesi (13 Aralık 2026): yükselen burç için il merkezinin konumu sunucuda tutulur. Yurt dışı seçilirse yükselen hesaplanmaz.
const DOGUM_IL=["Adana","Adıyaman","Afyonkarahisar","Ağrı","Aksaray","Amasya","Ankara","Antalya","Ardahan","Artvin","Aydın","Balıkesir","Bartın","Batman","Bayburt","Bilecik","Bingöl","Bitlis","Bolu","Burdur","Bursa","Çanakkale","Çankırı","Çorum","Denizli","Diyarbakır","Düzce","Edirne","Elazığ","Erzincan","Erzurum","Eskişehir","Gaziantep","Giresun","Gümüşhane","Hakkari","Hatay","Iğdır","Isparta","İstanbul","İzmir","Kahramanmaraş","Karabük","Karaman","Kars","Kastamonu","Kayseri","Kırıkkale","Kırklareli","Kırşehir","Kilis","Kocaeli","Konya","Kütahya","Malatya","Manisa","Mardin","Mersin","Muğla","Muş","Nevşehir","Niğde","Ordu","Osmaniye","Rize","Sakarya","Samsun","Siirt","Sinop","Sivas","Şanlıurfa","Şırnak","Tekirdağ","Tokat","Trabzon","Tunceli","Uşak","Van","Yalova","Yozgat","Zonguldak","KKTC","Yurt dışı"];
const DOGUM_NOT="Doğum saatini ve ilini yükselen burcunu, Ay burcunu ve burç haritanı çıkarmak için kullanıyoruz. Kulis Astroloğu da yorumlarını buna göre yazıyor. Profilinde görünmez, kimseyle paylaşılmaz.";
const dogumSaatGecerli=v=>/^([01]\d|2[0-3]):[0-5]\d$/.test(v||"");
// ad ve soyad zorunlu (en az 2 harf)
const adSoyadOk=()=>ob.ad.trim().length>=2&&ob.soyad.trim().length>=2;
const dogumTamam=()=>!!ob.il&&(ob.saatYok||dogumSaatGecerli(ob.saat));
function dogumAlanHTML(){return `<div class="dg-blok">
    <div class="dg-iki"><div><label class="lbl" for="dgSaat">Doğum saatin</label><input id="dgSaat" class="dg-in" type="time" value="${esc(ob.saatYok?"":ob.saat)}" ${ob.saatYok?"disabled":""}></div>
    <div><label class="lbl" for="dgIl">Doğduğun il</label><select id="dgIl" class="dg-in"><option value="">Seç</option>${DOGUM_IL.map(x=>`<option${x===ob.il?" selected":""}>${x}</option>`).join("")}</select></div></div>
    <button class="check dg-yok" id="dgYok" role="checkbox" aria-checked="${ob.saatYok}"><span class="bx">${ob.saatYok?'<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="3"><path d="M5 12.5l4.2 4.2L19 7"/></svg>':""}</span><span style="font-size:14.5px">Doğum saatimi bilmiyorum</span></button>
    <p class="hint dg-not">${DOGUM_NOT}</p></div>`}
const STEPS=5;
const GOOGLE_SVG=`<svg width="20" height="20" viewBox="0 0 48 48"><path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z"/><path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"/><path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z"/><path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z"/></svg>`;
/* E-posta kodu ile giriş/üyelik: e-posta ya da takma ad → maile 6 haneli kod (10 dk) → kodu yaz, gir */
const kimOk=v=>{v=String(v||"").trim();return v.includes("@")?/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v):/^@?[^\s@/]{3,16}$/.test(v)};
// 16 Aralık 2026: yeni gelenler "takma adın" sorusunu "takma ad seç" sanıp hata alıyordu. Önce e-posta sorulur, takma adla giriş ayrı bir linkle açılır.
const kimGecerli=v=>ob.kimMod==="takma"?kimOk(v):(String(v||"").includes("@")&&kimOk(v));
const kimUyariMetni=v=>{v=String(v||"").trim();return ob.kimMod!=="takma"&&v.length>=3&&!v.includes("@")?"E-posta adresini tam yaz (örnek: ad@gmail.com).":""};
// Yapıştırılan metinden ("123 456" ya da "Kulis giriş kodun: 123456") 6 haneli kodu alır. Kutuda maxlength 6 olunca boşluklu kodun son rakamı düşüyordu.
const kodAl=v=>{v=String(v||"");const m=v.match(/(?:^|\D)(\d{3})[\s-]?(\d{3})(?!\d)/);return m?m[1]+m[2]:v.replace(/\D/g,"").slice(0,6)};
// Sık yapılan yazım hataları (gmail.con, gmial.com…): kod yanlış adrese gidince kişi boşuna bekliyor. Sadece öneri, engel değil.
const POSTA_ALAN=["gmail.com","hotmail.com","outlook.com","icloud.com","yahoo.com","yandex.com","windowslive.com"];
const POSTA_DOGRU=/^(gmail\.com|googlemail\.com|ymail\.com|mail\.com|email\.com|gmx\.(com|net|de|at|ch)|hotmail\.(com(\.tr)?|co\.uk|fr|de|it|es|nl|be|se)|outlook\.(com(\.tr)?|fr|de|es|it|at|dk|be)|yahoo\.(com(\.tr)?|co\.uk|fr|de|it|es)|yandex\.(com(\.tr)?|ru)|icloud\.com|windowslive\.com|live\.(com|nl|fr|de|com\.tr)|msn\.com|me\.com|proton\.me)$/;
function harfFarki(a,b){if(a===b)return 0;if(Math.abs(a.length-b.length)>1)return 2;let i=0;while(i<a.length&&a[i]===b[i])i++;const x=a.slice(i),y=b.slice(i);
  if(x.slice(1)===y.slice(1)||x.slice(1)===y||x===y.slice(1))return 1;if(x.length===y.length&&x[0]===y[1]&&x[1]===y[0]&&x.slice(2)===y.slice(2))return 1;return 2}
function epostaOneri(v){v=String(v||"").trim().toLowerCase();const m=v.match(/^([^\s@]+)@([^\s@]+\.[^\s@]{2,})$/);if(!m||POSTA_DOGRU.test(m[2]))return "";
  const d=m[2].replace(/\.(com?|con|cmo|ocm|vom|xom|cm|om|comm)$/,".com");
  const al=POSTA_DOGRU.test(d)?d:/^gmail\.com\.tr$/.test(d)?"gmail.com":POSTA_ALAN.find(x=>harfFarki(d,x)===1);return al&&al!==m[2]?m[1]+"@"+al:""}
const kodYeniKalan=()=>Math.max(0,Math.ceil(((ob.kodGon||0)+60e3-Date.now())/1000));
function kimUyariCiz(u){const on=epostaOneri(ob.kim),m=on?"":kimUyariMetni(ob.kim);u.hidden=!m&&!on;
  if(!on){u.innerHTML=m?esc(m)+` Zaten üyeysen <button class="lnk" type="button" id="kimGir">Giriş yap</button>`:"";const g=$("#kimGir");if(g)g.onclick=()=>kapiGec("giris",true);return}u.innerHTML=`<span>Adresin <b>${esc(on)}</b> olabilir mi?</span> <button class="lnk" type="button" id="kimOneri">Evet, düzelt</button>`;
  $("#kimOneri").onclick=()=>{ob.kim=on;const k=$("#kim");if(k)k.value=on;kimUyariCiz(u);const b=$("#obN");if(b)b.disabled=!kimGecerli(ob.kim)}}
function kodSureMetni(){const k=Math.max(0,Math.ceil(((ob.kodBitis||0)-Date.now())/1000));return k>0?`Kod ${Math.floor(k/60)}:${String(k%60).padStart(2,"0")} dakika daha geçerli.`:"Kodun süresi doldu. Tekrar gönder'e basıp yenisini iste."}
let kodSaat=null;
function kodSaatKur(){clearInterval(kodSaat);kodSaat=setInterval(()=>{const s=$("#kodSure"),y=$("#kodYeni");if(!s){clearInterval(kodSaat);return}
  s.textContent=kodSureMetni();if(y&&!y.dataset.gid){const k=kodYeniKalan();y.disabled=k>0;y.textContent=k>0?`Tekrar gönder (${k})`:"Tekrar gönder"}},1000)}
function kodHata(e,gonder){const c=String(e&&(e.message||e.code)||""),cd=String(e&&e.code||"");
  if(/ban/.test(c))return "Bu hesap kapatılmış.";
  if(gonder){if(/takma/.test(c))return "Bu takma adla bir hesap bulamadık. Yazımını kontrol et ya da e-postanı yaz.";
    if(/eposta/.test(c))return "Bu e-posta adresi geçersiz görünüyor, kontrol et.";
    if(/kota/.test(c))return "Şu an kod gönderemiyoruz. Birkaç dakika sonra tekrar dene ya da Google ile gir.";
    if(/cok|resource-exhausted/.test(c+cd))return "Çok fazla kod istendi. Biraz bekleyip tekrar dene.";
    return "Kod gönderilemedi. İnternetini kontrol edip tekrar dene."}
  if(/yanlis/.test(c)){const k=e&&e.details&&e.details.kalan;return k?`Kod yanlış. ${k} deneme hakkın kaldı.`:"Kod yanlış."}
  if(/yandi/.test(c))return "Çok fazla yanlış deneme oldu, kod iptal edildi. Yeni kod iste.";
  if(/sure|gecersiz/.test(c))return "Kodun süresi dolmuş ya da kullanılmış. Yeni kod iste.";
  if(/cok|resource-exhausted/.test(c+cd))return "Çok fazla deneme oldu. Biraz bekleyip tekrar dene.";
  return "Giriş olmadı. İnternetini kontrol edip tekrar dene."}
// 17 Aralık 2026: Instagram'ın tarayıcısından maile bakmaya çıkan kişi geri dönünce sayfa yenileniyor, kod ekranı kayboluyordu.
// Bekleyen kod (sadece ref, maskeli adres ve süreler; kodun kendisi değil) cihazda kod süresi boyunca saklanır, dönünce ekran kaldığı yerden açılır.
const KOD_LS="kulis_kodBekle";
function kodKaydet(){try{localStorage.setItem(KOD_LS,JSON.stringify({kodRef:ob.kodRef,kodHedef:ob.kodHedef,kodBitis:ob.kodBitis,kodGon:ob.kodGon,kim:ob.kim,kimMod:ob.kimMod,kapi:ob.kapi}))}catch(e){}}
function kodSil(){try{localStorage.removeItem(KOD_LS)}catch(e){}}
function kodBekleyen(){try{const o=JSON.parse(localStorage.getItem(KOD_LS)||"null");if(o&&o.kodRef&&o.kodBitis>Date.now())return o;kodSil()}catch(e){}return null}
async function kodIste(yeniden){
  const kim=String(ob.kim||"").trim();const b=$(yeniden?"#kodYeni":"#obN");if(b){b.disabled=true;b.dataset.gid=1}
  try{if(typeof msfSay==="function")msfSay("kodIste")}catch(e){}
  try{const r=await KDB.kodGonder(kim);Object.assign(ob,{kodRef:r.ref,kodHedef:r.hedef,kodBitis:Date.now()+(r.sure||600)*1000,kodGon:Date.now(),kod:""});kodKaydet();
    try{track("kod_istendi",{takma:!kim.includes("@")})}catch(e){}try{if(typeof msfSay==="function")msfSay("kodGitti")}catch(e){}
    drawOnb();if(yeniden)toast("Yeni kod gönderildi. En son gelen kodu yaz.")}
  catch(e){if(b){b.disabled=false;delete b.dataset.gid}try{if(typeof msfSay==="function")msfSay(/zaman|ag$/.test(String(e&&e.message))?"kodAg":"kodHata",girisNeden(e))}catch(x){}toast(kodHata(e,true));
    if(!yeniden){const k=$("#kim");if(k)k.focus()}}}
// "Giriş kodum var" kutusuna maile gelen kod yazılırsa da girsin: bu cihazda bekleyen mail kodu varsa o da denenir (22 Aralık 2026: uygulamada buraya yazılan kodların çoğu "yanlış" çıkıyordu)
async function girisKoduDene(kod){
  try{return await KDB.girisKoduIleGir(kod)}
  catch(e){const b=kodBekleyen();if(!b||!/not-found|gecersiz/.test(String(e&&(e.code||"")+" "+(e.message||""))))throw e;
    let r;try{r=await KDB.kodIleGir(b.kodRef,kod)}catch(x){if(/yandi|sure|gecersiz/.test(String(x&&x.message)))kodSil();if(banDetay(x)){kodSil();throw x}throw e}
    kodSil();try{if(typeof msfSay==="function")msfSay("kodGirdi")}catch(x){}return r.user}}
// Doğru kodu yazan banlı kişi: "hesap kapatılmış" yazısı yerine sebebi ve bitiş tarihi olan pencere (27 Aralık 2026)
const banDetay=e=>e&&e.message==="ban"&&e.details&&typeof e.details==="object"?e.details:null;
async function kodIleGir(){
  const b=$("#obN");if(!b||b.dataset.gid)return;b.disabled=true;b.dataset.gid=1;
  try{const r=await KDB.kodIleGir(ob.kodRef,ob.kod);clearInterval(kodSaat);kodSil();Object.assign(ob,{kodRef:null,kod:"",kim:""});
    try{track("kod_giris",{yeni:r.yeni})}catch(e){}try{if(typeof msfSay==="function")msfSay("kodGirdi")}catch(e){}
    $("#onb").hidden=true;const g=$("#msfGeri");g&&g.remove();remoteAfterAuth(r.user,"email")}
  catch(e){delete b.dataset.gid;if(banDetay(e)){clearInterval(kodSaat);kodSil();showBanned(e.details);return}const c=String(e&&(e.message||e.code)||"");toast(kodHata(e,false));
    if(/yandi|sure|gecersiz/.test(c)){kodSil();ob.kod="";ob.kodRef=null;ob.kodBitis=0;ob.kodGon=0;clearInterval(kodSaat);drawOnb()}
    else{ob.kod="";const i=$("#epIn");if(i){i.value="";i.focus()}b.disabled=true}}}
// Takma ad kutusu: boşluk, "/" ve "@" yazılamaz ("/" sunucuda kaydı en son adımda patlatıyordu, "@" olan adla girilemiyordu)
const nickTemiz=v=>String(v||"").replace(/[\s\/\\@]/g,"").toLocaleLowerCase("tr");
// Takma adda 31 ve 69 geçemez, en fazla 3 rakam olur, ad sadece rakamdan oluşamaz (Berk, 27 Aralık 2026). Aynısı sunucu kuralında (adBizden) ve KDB.nickFree'de.
// i ile ı aynı sayılır, benzeri olan ad "alınmış" der (31 Aralık 2026, KDB.nickFree ve functions/benzer-ad.js).
// Eskiden alınmış adlar durur, sahibi profilini düzenler. nickSebep: ad neden olmuyor (boşsa sorun yok).
// Yasaklı kelimeli ad (31 Aralık 2026): sunucu son adımda reddediyordu, kişi sebebini göremiyordu. Liste kayda başlarken gelir (kayitSur); gelmezse sitedeki hazır liste bakar.
// Hesap bilgisini düzenleyen kişinin değişmeyen adına karışılmaz.
const nickKelime=v=>{if(!v||ob.editing&&state.me&&v===state.me.n)return false;if(bannedHit(v))return true;try{return !!(REMOTE&&R.mod&&R.mod.re&&new RegExp(R.mod.re,"s").test(v.toLowerCase()))}catch(e){return false}};
// Şehir adı ve emoji (Berk, 1 Ocak 2027): 81 ilin adı hiçbir yazılışla alınamaz (ankara06, ankaralı, İSTANBUL, an.ka.ra, 1zmir). Başka kelimenin içinde geçen kısa adlar
// (van, ordu, muş, kars, aydın...) tek başına, ekiyle ya da rakamla yazılınca sayılır: "nirvana", "gümüş", "aydınlık" serbest. Aynı liste sunucu kuralında (adSehir, adHarf), ikisi birlikte değişir.
const NICK_IL=/adana|adiyaman|afyon|aksaray|amasya|ankara|antalya|ardahan|artvin|balikesir|bartin|batman|bayburt|bilecik|bingol|bitlis|burdur|bursa|canakkale|cankiri|corum|diyarbakir|duzce|edirne|elazig|erzincan|erzurum|eskisehir|antep|giresun|gumushane|hakkari|igdir|isparta|istanbul|izmir|izmit|maras|karabuk|karaman|kastamonu|kayseri|kirikkale|kirklareli|kirsehir|kocaeli|konya|kutahya|malatya|manisa|mardin|mersin|mugla|nevsehir|nigde|osmaniye|sakarya|adapazari|samsun|sinop|sivas|urfa|sirnak|tekirdag|trabzon|tunceli|yalova|yozgat|zonguldak|antakya|lefkosa|magusa/,NICK_IL_KISA=/(^|[^a-z])(agri|aydin|bolu|denizli|hatay|kars|kilis|mus|ordu|rize|siirt|tokat|usak|van|girne)(l[iu]|kizi?|oglu)?([^a-z]|$)/;
const nickSade=v=>v.toLocaleLowerCase("tr").normalize("NFKD").replace(/\p{M}/gu,"").replace(/ı/g,"i");
const nickSehir=v=>{const s=nickSade(v),b=s.replace(/[\s._-]/g,"");return NICK_IL.test(b.replace(/0/g,"o").replace(/1/g,"i").replace(/3/g,"e").replace(/4/g,"a"))||NICK_IL_KISA.test(s)||NICK_IL_KISA.test(b)};
const nickIsaret=v=>!/^[\p{L}\p{Mn}\p{Mc}\p{Nd}\s._-]*$/u.test(v)||/[ツッヅ]/.test(v);
const nickAyni=v=>!!(ob.editing&&state.me&&v===state.me.n);
const nickSebep=v=>{v=String(v||"").trim();return nickKelime(v)?"Bu takma ad kullanılamaz. Başka bir ad dene.":!nickAyni(v)&&nickIsaret(v)?"Takma adında emoji ya da işaret olamaz. Harf ve rakam kullan.":!nickAyni(v)&&nickSehir(v)?"Takma adında şehir adı olamaz. Başka bir ad dene.":/31|69/.test(v)?"Takma adında 31 ya da 69 olamaz. Başka bir ad dene.":v.length>=3&&/^[0-9._-]*[0-9][0-9._-]*$/.test(v)?"Takma ad sadece rakamdan oluşamaz. Harf de ekle.":/([0-9].*){4}/.test(v)?"Takma adında en fazla 3 rakam olabilir.":""};
const nickYasak=v=>!!nickSebep(v);
const NICK_BILGI="En az 3 karakter, en fazla 3 rakam, boşluksuz. Herkes seni bu adla görür.";
const nickUygun=v=>{v=String(v||"").trim();return v.length>=3&&!/^\.+$|^__/.test(v)&&!nickYasak(v)};
// Alınmış takma ad hemen bu adımda söylenir; eskiden bütün kayıt bitince söyleyip kişiyi geri atıyordu (22 Aralık 2026)
async function nickKontrol(){const b=$("#obN"),n=ob.n.trim();if(!b||b.dataset.gid)return;if(nickYasak(n)){nickUyar(nickSebep(n));b.disabled=true;return}b.disabled=true;b.dataset.gid=1;
  let bos=true;try{bos=await Promise.race([KDB.nickFree(n),new Promise(r=>setTimeout(()=>r(true),4000))])}catch(e){}
  if(ob.step!==1||!$("#nk"))return;delete b.dataset.gid;b.disabled=!nickUygun(ob.n);if(ob.n.trim()!==n)return;
  if(bos===false){nickAlinmis();return}
  ob.step=2;drawOnb();$("#onb").scrollTop=0}
function nickAlinmis(){if(nickYasak(ob.n))return;nickUyar("Bu takma ad alınmış. Sonuna bir şey ekle ya da başka bir ad dene.")}
function nickUyar(m){const h=$("#nkBilgi"),i=$("#nk");if(h){h.textContent=m;h.classList.add("nk-dolu")}if(i){i.setAttribute("aria-invalid","true");i.focus()}}
const range=(a,b,f=x=>x)=>Array.from({length:b-a+1},(_,i)=>[a+i,f(a+i)]);
function wheel(id,items,sel){return `<div class="wheel" id="${id}" tabindex="0" aria-label="${id}"><div class="pad"></div>${items.map(([v,l])=>`<button data-v="${v}" class="${v==sel?"sel":""}" tabindex="-1">${l}</button>`).join("")}<div class="pad"></div></div>`}
function bindWheel(id,cb){const w=document.getElementById(id);if(!w)return;const bs=[...w.querySelectorAll("button")];w.scrollTop=Math.max(0,bs.findIndex(b=>b.classList.contains("sel")))*40;let tm;
  w.addEventListener("scroll",()=>{const i=Math.min(bs.length-1,Math.max(0,Math.round(w.scrollTop/40)));bs.forEach((b,j)=>b.classList.toggle("sel",j===i));clearTimeout(tm);tm=setTimeout(()=>cb(+bs[i].dataset.v),90)},{passive:true});
  bs.forEach((b,j)=>b.onclick=()=>w.scrollTo({top:j*40,behavior:"smooth"}));
  w.addEventListener("keydown",e=>{const i=Math.round(w.scrollTop/40);if(e.key==="ArrowDown"){e.preventDefault();w.scrollTo({top:(i+1)*40,behavior:"smooth"})}if(e.key==="ArrowUp"){e.preventDefault();w.scrollTo({top:(i-1)*40,behavior:"smooth"})}})}
// Doğum tarihi boş gelir (31 Aralık 2026): hazır gelen 12 Mart 1997'ye dokunmadan geçenler yanlış burç ve yanlış doğum günüyle üye oluyordu. 0 = seçilmedi.
const tarihTam=()=>!!(ob.d&&ob.m&&ob.y),yasTamam=()=>tarihTam()&&ageOf(ob.y,ob.m,ob.d)>=18;
const tarihGun=()=>new Date(ob.y||2000,ob.m||1,0).getDate();// ay ya da yıl seçilmediyse en uzun hâli (31 gün, 29 Şubat)
function tarihEksik(){const l=[!ob.d&&"günü",!ob.m&&"ayı",!ob.y&&"yılı"].filter(Boolean),t=l.length>1?l.slice(0,-1).join(", ")+" ve "+l[l.length-1]:l[0]||"";return t?t[0].toLocaleUpperCase("tr")+t.slice(1)+" seç":""}
function burcKutu(){if(!ob.d||!ob.m)return `<div class="g glyph sb-yok">?</div><div><b style="font-size:17px">Burcun</b><div class="muted" style="font-size:13px">Günü ve ayı seçince burada görünecek</div></div>`;
  const sign=Z[signOf(ob.m,ob.d)];return `<div class="g glyph">${sign.g}</div><div><b style="font-size:17px">${sign.n}</b><div class="muted" style="font-size:13px">${EL[sign.e]} grubu</div></div>`}
function ageOf(y,m,d){const n=new Date();let a=n.getFullYear()-y;if(n.getMonth()+1<m||(n.getMonth()+1===m&&n.getDate()<d))a--;return a}
const ageBand=a=>a<20?"18-19":a<25?"20-24":a<30?"25-29":a<35?"30-34":a<40?"35-39":"40+";
function startOnb(edit){ob.editing=!!(edit&&state.me);if(edit&&state.me)Object.assign(ob,{step:1,n:state.me.n,c:state.me.c,g:state.me.g,ok:true,ad:state.me.ad||"",soyad:state.me.soyad||"",email:state.me.email||"",provider:state.me.provider||"email",codeSent:true,kod:"000000",photo:state.me.photo},state.me.b);$("#onb").hidden=false;drawOnb()}
// iPhone uygulaması mı? (Apple ile giriş sadece orada görünür; Android'de ve sitede yok)
const IOS_APP=()=>{try{const C=window.Capacitor;return !!(C&&C.isNativePlatform&&C.isNativePlatform()&&C.getPlatform&&C.getPlatform()==="ios")}catch(e){return false}};
const APPLE_SVG=`<svg width="18" height="20" viewBox="0 0 17 20" fill="currentColor" aria-hidden="true"><path d="M14.1 10.6c0-2.6 2.1-3.8 2.2-3.9-1.2-1.8-3.1-2-3.7-2-1.6-.2-3.1.9-3.9.9-.8 0-2.1-.9-3.4-.9C3.6 4.8 2 5.8 1.1 7.4c-1.9 3.2-.5 8 1.3 10.6.9 1.3 1.9 2.7 3.3 2.6 1.3-.1 1.8-.8 3.4-.8 1.6 0 2 .8 3.4.8 1.4 0 2.3-1.3 3.2-2.6 1-1.5 1.4-2.9 1.4-3-.1 0-2.9-1.1-3-4.4zM11.5 3c.7-.9 1.2-2 1.1-3.2-1 0-2.3.7-3 1.6-.7.8-1.2 2-1.1 3.1 1.2.1 2.3-.6 3-1.5z"/></svg>`;
function drawOnb(){
  if(ob.g&&ob.g!=="Kadın"&&ob.g!=="Erkek")ob.g=null;
  const s=ob.step;let body="",cta="Devam",ok=true;
  // Kayıt adım sayacı (21 Ara 2026): hesap açıp profili bitirmeyenler hangi adımda bırakıyor
  if(REMOTE&&!ob.editing&&window.KDB&&KDB.uid&&typeof msfSay==="function"&&(s>0||(ob.provider&&ob.provider!=="eposta"&&ob.provider!=="kod"&&ob.provider!=="girisMail")))try{msfSay("obAdim"+s)}catch(e){}
  if(s===0){const emOk=/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(ob.email.trim()),nameOk=adSoyadOk();
    if(!ob.provider&&REMOTE){
      body=kapiGovde(ob.kapi);cta="";ok=false;
    } else if(ob.provider==="eposta"&&!ob.kodRef){
      ob.kimMod=ob.kapi==="giris"?"takma":"eposta"; // girişte tek kutu: e-posta da takma ad da yazılabilir
      body=kapiEposta(ob.kapi);
      cta="Kod gönder";ok=kimGecerli(ob.kim);
    } else if(ob.provider==="eposta"){
      const ms=MS_MAIL.test(ob.kodHedef||"");
      body=`<h1>Kodu yaz</h1><p class="lead"><b>${esc(ob.kodHedef||"")}</b> adresine 6 haneli bir giriş kodu gönderdik.</p>
      <input class="city-search kp-kod" id="epIn" inputmode="numeric" autocomplete="one-time-code" maxlength="60" aria-label="Giriş kodu" value="${esc(ob.kod||"")}">${KAPI_CTA}
      <p class="hint" id="kodSure" style="margin-top:8px;text-align:center">${kodSureMetni()}</p>
      <div class="kod-spam" role="note"><b>Kod gelmedi mi?</b> ${ms?`Hotmail/Outlook kullanıyorsun, mail çoğu zaman <b>Gereksiz E-posta</b> klasörüne düşüyor. Gelen kutunda yoksa mutlaka oraya bak.`:`Mail bazen <b>Spam</b> ya da <b>Gereksiz</b> klasörüne düşüyor. Gelen kutunda yoksa mutlaka oraya bak.`}<small>Maile bakıp geri döndüğünde bu ekran seni bekliyor olacak.</small></div>
      <div style="display:grid;gap:4px;margin-top:8px;justify-items:center"><button class="dice" id="kodYeni" ${kodYeniKalan()>0?"disabled":""}>${kodYeniKalan()>0?`Tekrar gönder (${kodYeniKalan()})`:"Tekrar gönder"}</button>
      <button class="dice" id="kodDegis">${ob.kapi==="giris"?"Farklı e-posta ya da takma ad yaz":"Farklı e-posta yaz"}</button>
      <button class="dice" id="chg">Başka yöntemle ${ob.kapi==="giris"?"giriş yap":"kaydol"}</button></div>`;
      cta=ob.kapi==="giris"?"Giriş yap":"Devam";ok=/^\d{6}$/.test(ob.kod||"");
    } else if(!ob.provider){
      body=`${welcomeHero()}
      <p class="lead wel-lead">Adın ve e-postan gizli kalır, herkes seni takma adınla görür.</p>
      <div style="display:grid;gap:10px;margin-top:12px">
       <button class="btn line wide" data-prov="google" style="height:54px;gap:12px"><svg width="20" height="20" viewBox="0 0 48 48"><path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z"/><path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"/><path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z"/><path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z"/></svg>Google ile devam et</button>
       <button class="btn line wide" data-prov="apple" style="height:54px;gap:12px"><svg width="18" height="20" viewBox="0 0 17 20" fill="currentColor"><path d="M14.1 10.6c0-2.6 2.1-3.8 2.2-3.9-1.2-1.8-3.1-2-3.7-2-1.6-.2-3.1.9-3.9.9-.8 0-2.1-.9-3.4-.9C3.6 4.8 2 5.8 1.1 7.3c-1.9 3.2-.5 8 1.3 10.6.9 1.3 1.9 2.7 3.3 2.6 1.3-.1 1.8-.8 3.4-.8 1.6 0 2 .8 3.4.8 1.4 0 2.3-1.3 3.2-2.6 1-1.5 1.4-2.9 1.4-3-.1 0-2.9-1.1-3-4.3zM11.5 3c.7-.9 1.2-2 1.1-3.2-1 0-2.3.7-3 1.6-.7.8-1.2 2-1.1 3.1 1.1.1 2.3-.6 3-1.5z"/></svg>Apple ile devam et</button>
       <div style="display:flex;align-items:center;gap:10px;color:var(--soluk);font-size:13px;margin:6px 0"><i style="flex:1;height:1px;background:var(--cizgi)"></i>veya<i style="flex:1;height:1px;background:var(--cizgi)"></i></div>
       <button class="btn line wide" data-prov="email" style="height:54px">E-posta ile üye ol</button>
       <button class="btn line wide" data-prov="girisMail" style="height:54px">Zaten üyeyim, e-postayla giriş yap</button>
       ${REMOTE?`<button class="dice" data-prov="kod" style="margin:2px auto 0">Giriş kodum var</button>`:""}</div>
      <p class="hint" style="margin-top:18px">Devam ederek <a href="kosullar.html" data-legal="kosullar">kullanım koşullarını</a> kabul etmiş olursun. Verilerinin nasıl işlendiğini <a href="gizlilik.html" data-legal="kvkk">KVKK aydınlatma metninde</a> bulabilirsin.</p>
      `;
      cta="";ok=false;
    } else if(ob.provider==="kod"){
      body=`<h1>Giriş kodu</h1><p class="lead">Kulis'e girişli olduğun başka bir telefonda ya da tarayıcıda <b>Profilim → Ayarlar → Başka cihazda giriş kodu</b>'na bas, çıkan 6 haneli kodu 1 dakika içinde buraya yaz.</p>
      <input class="city-search kp-kod" id="gkIn" inputmode="numeric" autocomplete="one-time-code" maxlength="60" aria-label="Giriş kodu" value="${esc(ob.kod||"")}">${KAPI_CTA}
      <p class="hint" style="margin-top:12px">Kod maile geldiyse burası değil, <button class="lnk" type="button" id="gkMail">E-posta ile giriş</button> ekranı.</p>
      <button class="dice" id="chg" style="margin:10px auto 0">Başka yöntemle giriş yap</button>`;
      cta="Giriş yap";ok=/^\d{6}$/.test(ob.kod||"");
    } else if(ob.provider==="girisMail"){
      body=`<h1>E-postayla giriş</h1><p class="lead">Üye olurken kullandığın e-posta adresini yaz. Şifre yok, mailine bir giriş bağlantısı gelecek.</p>
      <label class="lbl" for="email">E-posta</label><input class="city-search" style="margin-top:6px" id="email" type="email" value="${esc(ob.email)}" autocomplete="email" inputmode="email" maxlength="80">
      <button class="dice" id="chg" style="margin-top:10px">Başka yöntemle giriş yap</button>`;
      cta="Giriş bağlantısı gönder";ok=emOk;
    } else {
      const pn={google:"Google",apple:"Apple",email:"E-posta"}[ob.provider];
      body=`<h1>Bilgilerin</h1><p class="lead">${ob.provider==="email"?(REMOTE?(window.KDB&&KDB.uid?"E-postan doğrulandı.":"E-postana bir giriş bağlantısı göndereceğiz."):"E-postana bir doğrulama kodu göndereceğiz."):`${pn} hesabından gelen bilgileri kontrol et.`} Bu bilgiler hiçbir kullanıcıya gösterilmez.</p>
      <label class="lbl" for="ad">Ad</label><input class="city-search" style="margin-top:6px" id="ad" value="${esc(ob.ad)}" autocomplete="given-name" maxlength="30">
      <label class="lbl" for="soyad">Soyad</label><input class="city-search" style="margin-top:6px" id="soyad" value="${esc(ob.soyad)}" autocomplete="family-name" maxlength="30">
      <label class="lbl" for="email">E-posta</label><input class="city-search" style="margin-top:6px" id="email" type="email" value="${esc(ob.email)}" autocomplete="email" maxlength="80" ${(ob.provider!=="email"||(REMOTE&&window.KDB&&KDB.uid))&&ob.email?"readonly":""}>
      ${ob.provider==="email"&&ob.codeSent&&!REMOTE?`<label class="lbl" for="kod">E-postana gelen 6 haneli kod</label><input class="city-search" style="margin-top:6px;letter-spacing:.4em;font-size:20px;text-align:center" id="kod" inputmode="numeric" maxlength="6" value="${esc(ob.kod)}">`:""}
      <p class="hint" style="margin-top:12px" ${REMOTE?"hidden":""}>Prototip: gerçek sürümde ${ob.provider==="email"?"kod e-postana gelir":`bu alanlar ${pn} hesabından otomatik dolar`}. ${ob.provider==="email"?"Şimdilik herhangi 6 rakam kabul edilir.":""}</p>
      <button class="dice" id="chg" style="margin-top:6px">Başka yöntemle giriş yap</button>${ob.provider==="email"&&REMOTE&&!(window.KDB&&KDB.uid)?`<button class="dice" id="girisGec" style="margin-top:6px">Zaten üyeyim, sadece giriş yapacağım</button>`:""}`;
      if(ob.provider==="email"&&!ob.codeSent){cta=REMOTE?"Giriş bağlantısı gönder":"Doğrulama kodu gönder";ok=nameOk&&emOk}
      else if(ob.provider==="email"){cta=REMOTE&&window.KDB&&KDB.uid?"Devam":"Doğrula";ok=nameOk&&emOk&&/^\d{6}$/.test(ob.kod)}
      else {cta="Devam";ok=nameOk&&emOk}
    }}
  if(s===1){body=`<h1>Söyleyemediklerin burada.</h1><p class="lead">Takma adınla itiraf et, başkalarının itiraflarını oku, seni anlayanla özelden yazış. Gerçek adın hiçbir yerde görünmez.</p>
    <label class="lbl" for="nk">Takma adın</label><div class="nick"><input id="nk" maxlength="16" placeholder="Takma adını yaz" value="${esc(ob.n)}" autocomplete="off"></div><p class="hint${nickYasak(ob.n)?" nk-dolu":""}" id="nkBilgi" style="margin-top:6px" aria-live="polite">${nickSebep(ob.n)||NICK_BILGI}</p>
    <label class="lbl">Profil rengin</label><div class="swatches">${COLORS.map(c=>`<button class="sw" style="background:${c}" data-c="${c}" aria-pressed="${ob.c===c}" aria-label="Renk"></button>`).join("")}</div>
    <p class="hint" style="margin-top:16px">Profil fotoğrafını ve kapak görselini kayıttan sonra Profilim'den seçebilirsin.</p>`;ok=nickUygun(ob.n);}
  if(s===2){const days=tarihGun();if(ob.d>days)ob.d=0;const SEC=[0,"Seç"];
    body=`<h1>Doğum tarihin</h1><p class="lead">Burcun profilinde görünür. Doğum tarihin ve yaşın kimseye gösterilmez.</p>
    <div class="wheels" style="grid-template-columns:1fr 2fr 1.3fr">${wheel("gun",[SEC,...range(1,days)],ob.d)}${wheel("ay",[SEC,...range(1,12,i=>AYLAR[i-1])],ob.m)}${wheel("yil",[SEC,...range(1950,new Date().getFullYear()-18).reverse()],ob.y)}</div>
    <div class="wlab" style="grid-template-columns:1fr 2fr 1.3fr"><span>Gün</span><span>Ay</span><span>Yıl</span></div>
    <div class="sign-big" id="sb">${burcKutu()}</div>
    <p class="warn" id="ageWarn" ${!tarihTam()||yasTamam()?"hidden":""} style="margin-top:12px">Kulis'i kullanmak için 18 yaşını doldurmuş olman gerekiyor.</p>
    `;ok=yasTamam();cta=tarihEksik()||cta;}// neyin eksik olduğu butonda yazar: küçük ekranda da görünür
  if(s===3){body=`<h1>Biraz daha</h1><p class="lead">Cinsiyetin profilinde görünür, sohbet önerilerinde kullanılır.</p>
    <label class="lbl">Cinsiyet</label><div class="choice">${["Kadın","Erkek"].map(g=>`<button data-g="${g}" aria-pressed="${ob.g===g}">${g}</button>`).join("")}</div>${ob.editing||!REMOTE?"":sehirBolum(ob.sh)}`;ok=obUcTamam();cta=obUcEksik()||cta;}
  if(s===4){body=`<h1>Burada kurallar kısa</h1>
    <div class="rules"><div>${IC.chk}<span>Numara, Instagram ve benzeri iletişim bilgileri otomatik engellenir.</span></div>
    <div>${IC.chk}<span>Kimsenin gerçek adını, okulunu, iş yerini yazma. Başkasını ifşa eden itiraf silinir.</span></div>
    <div>${IC.chk}<span>Cinsel içerik ve müstehcen paylaşım yasak, görülen içerik kaldırılır.</span></div>
    <div>${IC.chk}<span>Rahatsız olursan tek dokunuşla engelle ve şikâyet et.</span></div></div>
    <button class="check" id="ck" role="checkbox" aria-checked="${ob.ok}"><span class="bx">${ob.ok?'<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="3"><path d="M5 12.5l4.2 4.2L19 7"/></svg>':""}</span><span style="font-size:14.5px">18 yaşından büyüğüm. <a href="kosullar.html" data-legal="kosullar">Kullanım Koşulları ve Üyelik Sözleşmesi</a>'ni ve <a href="kurallar.html" data-legal="kurallar">Topluluk Kuralları</a>'nı okudum, kabul ediyorum. <a href="gizlilik.html" data-legal="kvkk">KVKK Aydınlatma Metni</a>'ni okudum.</span></button>${!ob.editing&&!isStandalone()&&(instEvt||isIOS())?`<button class="check" id="ckI" role="checkbox" aria-checked="${ob.inst}" style="margin-top:10px"><span class="bx">${ob.inst?'<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="3"><path d="M5 12.5l4.2 4.2L19 7"/></svg>':""}</span><span style="font-size:14.5px">Kulis'i ana ekranıma ekle<small style="display:block;color:var(--soluk,#8a8f98);font-size:13px;margin-top:3px;line-height:1.4">Uygulama gibi tam ekran açılır, tek dokunuşla girersin. Bildirimler de telefonuna gelir.</small></span></button>`:""}`;
    ok=ob.ok;cta=ob.editing?"Değişiklikleri kaydet":"İtiraflara gir";}
  const kp=REMOTE&&!ob.editing&&s===0&&(!ob.provider||ob.provider==="eposta"||ob.provider==="kod");
  $("#onb").classList.toggle("duz",!ob.editing);$("#onb").classList.toggle("kapi",kp);$("#onb").classList.toggle("kapi-ic",kp&&!!ob.provider);
  $("#onbIn").classList.toggle("wel",s===0&&!ob.provider&&!kp);
  if(kp)$("#onbIn").innerHTML=kapiSar(body,cta,ok);
  else $("#onbIn").innerHTML=`${ob.editing?`<button class="ob-back show" id="obX" style="float:right">Vazgeç</button>`:""}<button class="ob-back ${(s>0||ob.provider)&&!(ob.editing&&s===1)?"show":""}" id="obB">${IC.back}Geri</button><div class="steps">${Array.from({length:STEPS},(_,i)=>`<i class="${i<=s?"on":""}"></i>`).join("")}</div>
   <div class="step">${body}</div><div class="ob-foot">${cta?`<button class="btn wide" id="obN" ${ok?"":"disabled"}>${cta}</button>`:`<button id="obN" hidden></button>`}</div>`;
  $("#obB").onclick=()=>{if(ob.step===0){clearInterval(kodSaat);if(ob.provider==="eposta"&&ob.kodRef){ob.kodRef=null;ob.kod=""}else ob.provider=null}else{ob.step--;if(ob.step===0&&ob.provider==="guest")ob.provider=null}drawOnb()};
  const sk=$("#skipBtn");if(sk)sk.onclick=()=>{ob.provider="guest";ob.ad="";ob.soyad="";ob.email="";ob.step=1;drawOnb();$("#onb").scrollTop=0};
  const ox=$("#obX");if(ox)ox.onclick=()=>{const box=$("#onbIn");box.innerHTML=`<div class="step" style="padding-top:40px"><h1>Değişiklikler kaydedilmedi</h1><p class="lead">Hesap bilgilerinde yaptığın değişiklikleri kaydetmeden çıkarsan hepsi kaybolur.</p></div>
      <div class="ob-foot" style="display:grid;gap:8px"><button class="btn wide" id="oq1">Düzenlemeye dön</button><button class="btn line wide" id="oq2">Kaydetmeden çık</button></div>`;
    $("#oq1").onclick=drawOnb;$("#oq2").onclick=()=>{ob.editing=false;$("#onb").hidden=true;toast("Değişiklikler kaydedilmedi")}};$("#obN").onclick=obNext;
  if(s===0){document.querySelectorAll("[data-prov]").forEach(b=>b.onclick=()=>{ob.provider=b.dataset.prov;ob.codeSent=false;ob.kod="";ob.kodRef=null;drawOnb();if(REMOTE)$("#onb").scrollTop=0});
    document.querySelectorAll("#onbIn [data-kapi]").forEach(b=>b.onclick=()=>kapiGec(b.dataset.kapi));
    if(ob.provider==="eposta"&&!ob.kodRef){const k=$("#kim");k.oninput=()=>{ob.kim=k.value;$("#obN").disabled=!kimGecerli(ob.kim);const u=$("#kimUyari");if(u){kimUyariCiz(u)}};
      {const u=$("#kimUyari");if(u&&ob.kim)kimUyariCiz(u)}
      k.onkeydown=x=>{if(x.key==="Enter"&&!$("#obN").disabled)$("#obN").click()};setTimeout(()=>k.focus(),120)}
    else if(ob.provider==="eposta"){const k=$("#epIn");k.oninput=()=>{ob.kod=kodAl(k.value);k.value=ob.kod;const n=$("#obN");if(!n.dataset.gid)n.disabled=ob.kod.length!==6;if(ob.kod.length===6)n.click()};
      $("#kodYeni").onclick=()=>kodIste(true);$("#kodDegis").onclick=()=>{ob.kodRef=null;ob.kod="";clearInterval(kodSaat);drawOnb()};
      $("#chg").onclick=()=>{ob.provider=null;ob.kodRef=null;ob.kod="";clearInterval(kodSaat);drawOnb()};kodSaatKur();setTimeout(()=>k.focus(),120)}
    else if(ob.provider==="kod"){const k=$("#gkIn");k.oninput=()=>{ob.kod=kodAl(k.value);k.value=ob.kod;$("#obN").disabled=ob.kod.length!==6;if(ob.kod.length===6)$("#obN").click()};$("#gkMail").onclick=()=>{const b=kodBekleyen();ob.kod="";ob.kodRef=null;ob.provider="eposta";if(b)Object.assign(ob,b);drawOnb()};$("#chg").onclick=()=>{ob.provider=null;ob.kod="";drawOnb()};setTimeout(()=>k.focus(),120)}
    else     if(ob.provider==="girisMail"){const e=$("#email");e.oninput=()=>{ob.email=e.value;$("#obN").disabled=!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(ob.email.trim())};
      e.onkeydown=x=>{if(x.key==="Enter"&&!$("#obN").disabled)$("#obN").click()};$("#chg").onclick=()=>{ob.provider=null;drawOnb()};setTimeout(()=>e.focus(),120)}
    else if(ob.provider){const upd=()=>{const emOk=/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(ob.email.trim()),nameOk=adSoyadOk();$("#obN").disabled=!(nameOk&&emOk&&(ob.provider!=="email"||!ob.codeSent||/^\d{6}$/.test(ob.kod)))};
      $("#ad").oninput=e=>{ob.ad=e.target.value;upd()};$("#soyad").oninput=e=>{ob.soyad=e.target.value;upd()};
      $("#email").oninput=e=>{ob.email=e.target.value;if(ob.codeSent){ob.codeSent=false;ob.kod="";drawOnb();return}upd()};
      const k=$("#kod");if(k)k.oninput=e=>{ob.kod=e.target.value.replace(/\D/g,"");e.target.value=ob.kod;upd()};
      $("#chg").onclick=()=>{ob.provider=null;drawOnb()};
      const gg=$("#girisGec");if(gg)gg.onclick=()=>{ob.provider="girisMail";drawOnb()};
      if(!ob.ad)setTimeout(()=>{const a=$("#ad");a&&a.focus()},120)}}
  if(s===1){const n=$("#nk");n.oninput=()=>{ob.n=nickTemiz(n.value);if(n.value!==ob.n)n.value=ob.n;$("#obN").disabled=!nickUygun(ob.n);const h=$("#nkBilgi");if(h&&nickYasak(ob.n)){h.classList.add("nk-dolu");h.textContent=nickSebep(ob.n);n.setAttribute("aria-invalid","true")}else if(h&&h.classList.contains("nk-dolu")){h.classList.remove("nk-dolu");h.textContent=NICK_BILGI;n.removeAttribute("aria-invalid")}};
    document.querySelectorAll("[data-c]").forEach(b=>b.onclick=()=>{ob.c=b.dataset.c;drawOnb()});if(!ob.n)setTimeout(()=>n.focus(),120)}
  if(s===2){const ds=$("#dgSaat"),di=$("#dgIl"),dy=$("#dgYok");
    const dgUpd=()=>{const nb=$("#obN");if(nb)nb.disabled=!yasTamam()};
    if(ds){ds.oninput=ds.onchange=()=>{ob.saat=ds.value;dgUpd()}}
    if(di)di.onchange=()=>{ob.il=di.value;dgUpd()};
    if(dy)dy.onclick=()=>{ob.saatYok=!ob.saatYok;if(ob.saatYok)ob.saat="";drawOnb()};
    const upd=()=>{if(!$("#sb"))return;const w=$("#ageWarn");if(w)w.hidden=!tarihTam()||yasTamam();const nb=$("#obN");if(nb){nb.disabled=!yasTamam();nb.textContent=tarihEksik()||"Devam"}$("#sb").innerHTML=burcKutu()};
    bindWheel("gun",v=>{ob.d=v;upd()});bindWheel("ay",v=>{ob.m=v;fixDays();upd()});bindWheel("yil",v=>{ob.y=v;fixDays();upd()})}
  if(s===3){document.querySelectorAll("[data-g]").forEach(b=>b.onclick=()=>{ob.g=b.dataset.g;drawOnb()});
    if(!ob.editing&&REMOTE)sehirBagla(ob.sh,()=>{const n=$("#obN");n.disabled=!obUcTamam();n.textContent=obUcEksik()||"Devam"},true)}
  if(s===4){$("#ck").onclick=()=>{ob.ok=!ob.ok;drawOnb()};const ci=$("#ckI");if(ci)ci.onclick=()=>{ob.inst=!ob.inst;drawOnb()}}
}
// cinsiyet ve şehir ekranı: ikisi de seçilmeden geçilmez (31 Aralık 2026, Berk); hesap bilgisi düzenlerken şehir sorulmaz
const obUcTamam=()=>!!ob.g&&(ob.editing||!REMOTE||!!ob.sh.il),obUcEksik=()=>ob.g&&!obUcTamam()?"Şehrini seç":"";
function fixDays(){const days=tarihGun(),w=$("#gun");if(w&&w.querySelectorAll("button").length!==days+1){if(ob.d>days)ob.d=0;drawOnb()}}
function confirmIdentity(){
  const g=document.createElement("div");g.className="cf-scrim";g.setAttribute("role","dialog");g.setAttribute("aria-modal","true");
  g.innerHTML=`<div class="cf"><div class="cf-ic">${IC.lock}</div><h2>Bilgilerin doğru mu?</h2>
    <p class="muted" style="font-size:14px;margin:6px 0 14px">Aşağıdaki bilgileri <b style="color:var(--kagit)">daha sonra değiştiremezsin</b>. Doğruluğundan emin misin?</p>
    <div class="cf-list">${ob.provider==="guest"?"":`${(ob.ad.trim()+ob.soyad.trim())?`<div><span>Ad soyad</span><b>${esc(ob.ad.trim())} ${esc(ob.soyad.trim())}</b></div>`:""}<div><span>E-posta</span><b>${esc(ob.email.trim())}</b></div>`}<div><span>Doğum tarihi</span><b>${ob.d} ${AYLAR[ob.m-1]} ${ob.y}</b></div><div><span>Cinsiyet</span><b>${esc(ob.g)}</b></div></div>
    <p class="hint" style="margin:10px 0 14px">Bu bilgiler diğer kullanıcılara gösterilmez. Takma adın, profil fotoğrafın ve profil cümlen ise istediğin zaman değiştirilebilir.</p>
    <div style="display:grid;gap:8px"><button class="btn wide" id="cfY">Evet, eminim</button><button class="btn line wide" id="cfN">Geri dön ve düzelt</button></div></div>`;
  document.body.appendChild(g);
  g.querySelector("#cfY").onclick=()=>{g.remove();ob.confirmed=true;obNext()};
  g.querySelector("#cfN").onclick=()=>{g.remove();ob.step=0;drawOnb();$("#onb").scrollTop=0};
  setTimeout(()=>g.querySelector("#cfY").focus(),50);
}
// "Mailine bak" ekranı: Hotmail/Outlook için Gereksiz klasörü uyarısı, 30 sn sonra tekrar gönder
const MS_MAIL=/@(hotmail|outlook|live|msn|windowslive)\./i;
function mailBakEkrani(em,giris){
  const ms=MS_MAIL.test(em);
  $("#onbIn").innerHTML=`<div class="step" style="padding-top:40px"><h1>Mailine bak</h1>
    <p class="lead">${esc(em)} adresine bir giriş bağlantısı gönderdik. Bağlantıya <b>bu cihazda</b> tıklayınca ${giris?"hesabına girersin":"kayıt kaldığın yerden devam eder"}.</p>
    ${ms?`<p class="warn" style="margin-top:12px">Hotmail/Outlook kullanıyorsun: mail çoğu zaman <b>Gereksiz E-posta</b> klasörüne düşüyor. Oradaysa "Gereksiz değil" deyip bağlantıya bas.</p>`:`<p class="hint">Gelmediyse spam klasörüne de bak.</p>`}
    <p class="hint">Bağlantı tek kullanımlık. İşe yaramazsa ya da birden fazla mail geldiyse en son gelene bas, olmazsa yenisini iste.</p></div>
    <div class="ob-foot" style="display:grid;gap:8px"><button class="btn wide" id="obYeni" disabled>Tekrar gönder (30)</button><button class="btn line wide" id="obRe">Başka yöntemle giriş yap</button></div>`;
  $("#obRe").onclick=()=>{ob.provider=null;drawOnb()};
  const b=$("#obYeni");let s=30;const t=setInterval(()=>{if(!document.body.contains(b)){clearInterval(t);return}s--;b.textContent=s>0?`Tekrar gönder (${s})`:"Tekrar gönder";if(s<=0){clearInterval(t);b.disabled=false}},1000);
  b.onclick=()=>{b.disabled=true;KDB.sendLink(em).then(()=>{toast("Yeni bağlantı gönderildi, en son gelen maile bas");mailBakEkrani(em,giris)}).catch(e=>{b.disabled=false;toast("Gönderilemedi. "+hataNeden(e))})};
}
function obNext(){
  if(ob.step===STEPS-1&&!ob.editing&&!ob.confirmed){confirmIdentity();return}
  if(REMOTE&&ob.step===0&&ob.provider==="eposta"){if(ob.kodRef)kodIleGir();else kodIste(false);return}
  if(REMOTE&&ob.step===0&&ob.provider==="kod"){const b=$("#obN");if(b.disabled&&b.dataset.gk)return;b.disabled=true;b.dataset.gk=1;
    girisKoduDene(ob.kod).then(u=>{ob.kod="";$("#onb").hidden=true;const g=$("#msfGeri");g&&g.remove();remoteAfterAuth(u,"google")})
    .catch(e=>{b.disabled=false;delete b.dataset.gk;if(banDetay(e)){ob.kod="";showBanned(e.details);return}const c=String(e&&(e.code||"")+" "+(e.message||"")||""),i=$("#gkIn");ob.kod="";b.disabled=true;if(i){i.value="";i.focus()}
      toast(/not-found|gecersiz/.test(c)?"Kod yanlış ya da süresi dolmuş. Diğer cihazdan yeni kod al.":/resource-exhausted|cok/.test(c)?"Çok fazla deneme oldu, biraz sonra tekrar dene.":/ban/.test(c)?"Bu hesap kapatılmış.":"Giriş olmadı. İnternetini kontrol edip tekrar dene.")});return}
  if(REMOTE&&ob.step===0&&(ob.provider==="email"||ob.provider==="girisMail")&&!(window.KDB&&KDB.uid)){const em=ob.email.trim(),giris=ob.provider==="girisMail";$("#obN").disabled=true;
    KDB.sendLink(em).then(()=>{if(!giris)LSset("kulis_ob",{ad:ob.ad,soyad:ob.soyad,email:em});mailBakEkrani(em,giris)})
    .catch(e=>{$("#obN").disabled=false;toast(e&&e.code==="auth/invalid-email"?"Bu e-posta adresi geçersiz görünüyor, kontrol et.":e&&e.code==="auth/quota-exceeded"?"Şu an çok fazla giriş isteği var, birkaç dakika sonra tekrar dene.":"Bağlantı gönderilemedi. "+hataNeden(e))});return}
  if(ob.step===0&&ob.provider==="email"&&!ob.codeSent){ob.codeSent=true;drawOnb();toast("Doğrulama kodu e-postana gönderildi");setTimeout(()=>{const k=$("#kod");k&&k.focus()},150);return}
  if(REMOTE&&ob.step===1&&!ob.editing&&window.KDB&&KDB.uid){nickKontrol();return}
  if(ob.step<STEPS-1){ob.step++;drawOnb();$("#onb").scrollTop=0;return}
  const bio=state.me?state.me.bio:"";
  if(!tarihTam()){ob.step=2;ob.confirmed=false;drawOnb();toast("Doğum tarihini seç");return}
  if(ageOf(ob.y,ob.m,ob.d)<18){try{msfSay("obGenc")}catch(e){}ob.step=2;drawOnb();toast("18 yaşından küçükler kayıt olamaz");return}
  if(!ob.editing&&ob.inst&&!isStandalone()){
    if(instEvt){const ev=instEvt;instEvt=null;try{ev.prompt();ev.userChoice.then(r=>{if(r&&r.outcome==="accepted")toast("Kulis ana ekranına ekleniyor")}).catch(()=>{})}catch(e){}}
    else if(isIOS()){try{sessionStorage.setItem("kulis_ios_now","1")}catch(e){}}
  }
  if(REMOTE&&!ob.editing){remoteFinishOnb();return}
  if(!ob.editing)track("kayit",{yontem:ob.provider});
  state.me={n:ob.n,c:ob.c,s:signOf(ob.m,ob.d),g:ob.g,age:ageBand(ageOf(ob.y,ob.m,ob.d)),bio,b:{d:ob.d,m:ob.m,y:ob.y},dogum:ob.editing&&state.me?state.me.dogum:{saat:ob.saatYok?null:ob.saat,il:ob.il},ad:ob.ad.trim(),soyad:ob.soyad.trim(),email:ob.email.trim(),provider:ob.provider,photo:state.me?state.me.photo:undefined,banner:state.me?state.me.banner:undefined,dg:!!(state.me&&state.me.dg)};
  save();$("#onb").hidden=true;render();toast(ob.editing?"Bilgilerin kaydedildi":`Hoş geldin ${ob.n}`);ob.editing=false;seedDemo();
}
let seeded=false;
function seedDemo(){ if(seeded)return;seeded=true;
  if(!DEMO){notify("sys",null,"Kulis'e hoş geldin. İlk itirafını yaz, insanlar seni yazdıklarınla tanısın.",{confess:1});render();return}
  // 20 mesaj sınırını görmek için neredeyse dolmuş örnek sohbet
  const t=["Selam, Mardin itirafını okudum. Ben de aynısını Kapadokya için yapmıştım.","Ciddi mi? Kime ne dedin?","Arkadaşımın düğünü var dedim, üç gün balon izledim.","Hahaha klasik. Yakalandın mı peki?","Annem fotoğrafları Instagram'da gördü. Tabii ki yakalandım.","Ben bu yüzden hiçbir şey paylaşmıyorum zaten.","Akıllıca. Sen nerede yaşıyorsun, il söyle yeter.","Ankara. Sen?","İzmir. Ama Ankara'ya çok geliyorum iş için.","Ankara'da gece gezilecek yer yok, uyarayım.","Kızılay'da bir yer biliyorum ama, gece 2'ye kadar açık.","Bak bu ilginç. Neresi?","Söylersem gelirsin diye korkuyorum şimdi.","Haha korkma, sadece merak ettim.","Peki. Bir dahaki gelişinde anlatırım.","Anlaştık. Bu arada burcun ne?","Yay. Belli değil mi?",`Çok belli. Ben ${Z[state.me.s].n}, bakalım anlaşabilecek miyiz.`];
  state.chats.push({u:"kedikahve",from:POSTS[7].t,msgs:t.map((x,i)=>({me:i%2===1,t:x})),status:"open",unread:false});
  state.requests.push({u:"gecekusu",first:"Profilini gördüm, burçlarımız uyumlu çıktı. Selam :)",from:null});
  const now=Date.now();
  notify("sys",null,"Kulis'e hoş geldin. İlk itirafını yaz, insanlar seni yazdıklarınla tanısın.",{confess:1},now-60000);
  const tg=swTarget();if(tg){const n=[...LIKED_ME].filter(k=>U[k].g===tg).length;notify("like",null,`${n} kişi seni beğendi. Eşleş'te kartlarını kaydır, eşleşirsen sohbet açılır.`,{tab:"kesfet"},now-40000)}
  notify("req","gecekusu","sana mesaj isteği gönderdi",{tab:"mesajlar"},now-20000);
  render();
}

