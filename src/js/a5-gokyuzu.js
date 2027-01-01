/* ============ GÖKYÜZÜ PANELİ (13 Aralık 2026) ============
   Günün kartı (tarot, kişiye ve güne özel), üç kart açılımı, ay evresi, yaşam yolu sayısı, gezegen saati
   (üyenin yaşadığı şehre göre; seçmeyende ve yurt dışında Ankara), 4-7-8 nefes, sessizlik (meditasyon) ve Gökyüzü okulu.
   Kart ve sayı yorumları Kulis'in kendi yazısıdır; hepsi eğlence amaçlıdır. */
const TAROT=[
 ["Deli","0","Bilmediğin yola adım atmak cesaret ister, plan değil.","Kalbin bir maceraya hazır, kendini tutma.","Yeni bir şeye başlamak için mükemmel bir boşluk var.","En son ne zaman sonunu bilmeden bir şeye başladın?"],
 ["Büyücü","I","Elinde ihtiyacın olan her şey var, sadece kullan.","Ne istediğini açıkça söylersen karşılık bulur.","Bir fikrini bugün somut bir adıma çevir.","Hangi yeteneğini kimseye göstermiyorsun?"],
 ["Başrahibe","II","Cevap içeride, sessiz kalınca duyulur.","Söylenmeyenlere dikkat et, her şey sözle anlatılmaz.","Bilgiyi hemen paylaşma, önce tart.","İçinden geçen ama söylemediğin şey ne?"],
 ["İmparatoriçe","III","Bakım verdiğin şey büyür, kendin dahil.","Şefkat bugün en güçlü dilin.","Bereket var, ama acele etme.","Kendine en son ne zaman iyi baktın?"],
 ["İmparator","IV","Sınır çizmek sevgisizlik değil, düzendir.","Güven veren tavrın çekici geliyor.","Kuralı koy, sonra esnet.","Hayatında neyin kontrolü sende değil?"],
 ["Aziz","V","Bir bilenden akıl almak seni küçültmez.","Gelenek ve güven bugün önemli.","Bildik yoldan gitmek kazandırır.","Kimin tavsiyesini dinlemekten çekiniyorsun?"],
 ["Âşıklar","VI","Bir seçim var ve kalbinle aklın aynı yere bakmalı.","Bağ güçleniyor, açık ol.","Değerlerine uyan teklifi seç.","Gerçekten neyi seçmek istiyorsun?"],
 ["Savaş Arabası","VII","Odaklanırsan hiçbir şey seni durduramaz.","İlk adımı atan sen ol.","Hedefe kilitlen, dağılma.","Seni geride tutan tek şey ne?"],
 ["Güç","VIII","Gerçek güç yumuşak olandır.","Sabırla sevmek bugün kazandırır.","Sakin kal, üstünlük sende.","Hangi öfkeni şefkate çevirebilirsin?"],
 ["Ermiş","IX","Biraz geri çekilmekle bir şey kaybetmezsin, aksine kendini bulursun.","Yalnız kalmak istemen normal.","Derin düşün, sonra karar ver.","Kalabalıkta neyi duyamıyorsun?"],
 ["Kader Çarkı","X","Çark dönüyor, sıra sana geliyor.","Tesadüf gibi görünen bir karşılaşma olabilir.","Değişime direnme, akışına bırak.","Hangi döngüyü kırmanın zamanı geldi?"],
 ["Adalet","XI","Ne ekersen onu biçersin, bugün dürüst ol.","Dengeli bir ilişki eşit emek ister.","Sözleşmeleri, sözleri dikkatle oku.","Kime karşı tam dürüst değilsin?"],
 ["Asılan Adam","XII","Bakış açını değiştir, her şey değişsin.","Beklemek bazen en güzel cevaptır.","Durmak geri gitmek değil.","Neye ters taraftan bakmayı denemedin?"],
 ["Ölüm","XIII","Bir kapı kapanıyor ki yenisi açılsın.","Bitmesi gereken bir şeyi uzatma.","Eskiyi bırak, yer aç.","Neyi bırakmaktan korkuyorsun?"],
 ["Denge","XIV","Ölçüyü bulunca her şey yerine oturur.","Sakinlik ilişkine iyi gelecek.","Aşırılıklardan uzak dur.","Hayatında neyi fazla, neyi az yapıyorsun?"],
 ["Şeytan","XV","Seni bağlayan zincirin anahtarı sende.","Tutku ile bağımlılık arasındaki çizgiye dikkat.","Kolay yolun bedelini düşün.","Bırakamadığın alışkanlık ne?"],
 ["Kule","XVI","Sarsılan şey zaten sağlam değildi.","Ani bir itiraf her şeyi temizleyebilir.","Plan değişse de panik yapma.","Hangi gerçekle yüzleşmeyi erteliyorsun?"],
 ["Yıldız","XVII","Umut geri dönüyor, ışığına güven.","İyileşen bir kalp yeniden açılıyor.","Uzun vadeli hayaline bir adım at.","Seni en çok neye inanmak iyileştirir?"],
 ["Ay","XVIII","Her şey göründüğü gibi değil, sezgine kulak ver.","Belirsizlik var, acele karar verme.","Bilgiyi doğrulamadan adım atma.","Hangi korkun aslında bir hayal?"],
 ["Güneş","XIX","Saklamadığın şey seni hafifletir. Bugün açık ol.","İçini açtığın kişi sandığından daha yakın.","Emeğin görünür oluyor, geri çekilme.","En son ne zaman kimseye hesap vermeden güldün?"],
 ["Mahkeme","XX","Kendine ikinci bir şans ver.","Geçmişten biri yeniden belirebilir.","Eski bir işi yeniden değerlendir.","Kendini neden hâlâ affetmedin?"],
 ["Dünya","XXI","Bir döngü tamamlanıyor, kutlamayı hak ettin.","İlişkide bir olgunluk dönemi.","Bitirdiğin iş seni bir üst seviyeye taşır.","Neyi bitirdiğin için kendine teşekkür etmedin?"]];
const SAYI={1:["Öncü","Kendi yolunu açan, başlatan kişisin."],2:["Arabulucu","Uyum kuran, ince düşünen kişisin."],3:["Anlatıcı","Söz, neşe ve yaratıcılık seninle."],4:["Mimar","Sağlam temel atan, güvenilir kişisin."],
  5:["Gezgin","Değişimi ve özgürlüğü seven ruhsun."],6:["Koruyucu","Sevdiklerini kollayan, sorumluluk alansın."],7:["Arayıcı","Derine inen, soran, düşünen kişisin."],8:["Yönetici","Hedef koyan ve başaran güçsün."],
  9:["Bilge","Herkesi kucaklayan, veren kişisin."],11:["Işık","Sezgisi güçlü, ilham veren kişisin. (Usta sayı)"],22:["Usta Yapıcı","Büyük hayalleri gerçeğe çevirirsin. (Usta sayı)"],33:["Usta Öğretmen","Şefkatinle yol gösterirsin. (Usta sayı)"]};
const GEZ=[["Satürn","Disiplin ve düzen. Ertelediğin sorumlu işi bitir."],["Jüpiter","Bolluk ve şans. Bir şey iste, cömert ol."],["Mars","Enerji ve cesaret. Spor, zor bir konuşma, ilk adım."],
  ["Güneş","Görünürlük. Kendini göster, sunum yap, fotoğraf paylaş."],["Venüs","Güzellik ve gönül. Mesaj at, kendine bir şey al."],["Merkür","Söz ve zihin. Yaz, ara, öğren, plan yap."],["Ay","Duygu ve ev. Dinlen, sevdiğini ara, iç dök."]];
const GEZ_GUN=[3,6,2,5,1,4,0];// Pazar Güneş, Pazartesi Ay, Salı Mars, Çarşamba Merkür, Perşembe Jüpiter, Cuma Venüs, Cumartesi Satürn (Kalde sırası indeksleri)
const OKUL=[["Burç nedir?","Doğduğun anda Güneş'in gökyüzünde önünden geçtiği takımyıldıza göre belirlenen işarettir. Halk arasında “burcun” denilen şey Güneş burcudur. Kişiliğin genel tonunu anlatır, ama tek başına bütün hikâye değildir."],
 ["Element ve tempo","12 burç dört elemente ayrılır: Ateş (coşku), Toprak (sağlamlık), Hava (fikir) ve Su (duygu). Ayrıca üç tempo vardır: Öncü burçlar başlatır, Sabit burçlar sürdürür, Değişken burçlar uyum sağlar."],
 ["Yükselen burç","Doğduğun anda doğu ufkunda yükselen burçtur. Doğum saati gerektirir. İnsanların sende ilk gördüğü tavrı, dışarıya taktığın maskeyi anlatır."],
 ["Ay burcu","Doğduğunda Ay'ın bulunduğu burç. Duygularını, neyle rahatladığını, sevildiğini nasıl hissettiğini gösterir. Ay hızlı hareket ettiği için yaklaşık iki buçuk günde bir burç değiştirir."],
 ["Evler","Doğum haritası 12 eve bölünür. Her ev hayatın bir alanıdır: 1. ev sen, 2. ev para, 7. ev ilişkiler, 10. ev kariyer gibi. Bir gezegen hangi evden geçiyorsa o alan hareketlenir."],
 ["Gezegenler","Güneş kimliğin, Ay duyguların, Merkür zihnin, Venüs sevgin, Mars enerjin, Jüpiter şansın, Satürn sınavların. Uranüs, Neptün ve Plüton yavaş gezegenlerdir, bütün bir kuşağı etkilerler."],
 ["Retro ne demek?","Bir gezegen Dünya'dan bakınca geri gidiyormuş gibi göründüğünde retro olur. Gerçekte geri gitmez, ama astrolojide o gezegenin konularının yeniden gözden geçirildiği bir dönem sayılır. En bilineni Merkür retrosudur."],
 ["Tutulmalar","Güneş, Ay ve Dünya aynı hizaya gelince tutulma olur. Yılda birkaç kez yaşanır ve astrolojide hızlanan değişimlerin, ani kapanış ve açılışların işareti sayılır."],
 ["Ay evreleri","Yeni ay başlangıç, ilk dördün harekete geçiş, dolunay doruk ve farkındalık, son dördün bırakma zamanı olarak görülür. Ay döngüsü yaklaşık 29,5 gün sürer."],
 ["Uyum nasıl hesaplanır?","Kulis önce burçlarınıza ve doğum tarihinize göre Ay, Venüs ve Mars'ın yerine bakar. Sonra aynı itiraflara tepki verip vermediğinize, aynı saatlerde burada olup olmadığınıza, birbirinizin itirafına tepki ve yorumlarınıza, ortak ilgi alanlarınıza ve geliş nedeninize bakar. Özel mesajlar ve anonim yazdıkların hesaba girmez. Kulis'te vakit geçirdikçe yüzde netleşir. Burç uyum linkinde ve oyunda sadece burçlara bakılır. Eğlence amaçlıdır."],
 ["Gezegen saatleri","Eski bir gelenekte günün her saati bir gezegene ayrılır. Gün doğumundan batımına kadar olan süre 12'ye bölünür, gece de öyle. Her saatin gezegeni o saatte hangi işin daha kolay olacağını anlatır."],
 ["Numeroloji","Doğum tarihindeki rakamlar toplanıp tek haneye indirilir. Çıkan sayıya yaşam yolu sayısı denir. 11, 22 ve 33 indirgenmez, usta sayı kabul edilir."]];
const gkGun=()=>Math.floor((Date.now()+3*36e5)/864e5);
// n: 0 günün kartı, 1-3 Dün/Bugün/Yarın. Kart kişinin karılmış destesinden (h3a) sırayla gelir, sözü ve yorumu her turda değişir
function gkKart(n){const kim=R.uid||"misafir",{i,tur}=destedenCek(kim,gkGun()*4+n),v=(tur+hsh(kim+":"+i))%SOZ_N,k=kartAl(i+100*v);return Object.assign(k.slice(),{kod:k.kod,cizim:k.cizim,tur})}
/* Yorumların uzun kısmı geç parçada (gec/gokyuzu.js): pencere açılınca iner. İnmezse eski kısa yorum kalır, pencere yine çalışır. */
const gkHazir=()=>window.gkyYorum!==__ilk.gkyYorum;
const gkYukle=()=>gkHazir()?Promise.resolve():__yukle2("gokyuzu");
const gkSoz=(ne,ad,yedek)=>gkHazir()?gkyGunluk(ne,ad,gkGun())||yedek:yedek;
function gkSeri(){let s=LS("kulis_gk_seri",{g:0,n:0});const g=gkGun();if(s.g===g)return s.n;s={g,n:s.g===g-1?s.n+1:1};LSset("kulis_gk_seri",s);return s.n}
function gkYasamYolu(){const b=state.me&&state.me.b;if(!b||!b.y)return null;const t=String(b.d).padStart(2,"0")+String(b.m).padStart(2,"0")+String(b.y);
  let n=[...t].reduce((a,c)=>a+(+c||0),0);while(n>9&&![11,22,33].includes(n))n=[...String(n)].reduce((a,c)=>a+(+c),0);return n}
// ŞEHRİNİN GÖKYÜZÜ (31 Aralık 2026): gün doğumu, batımı ve gezegen saati üyenin yaşadığı şehre göre. Şehir a2b-sehir.js'ten gelir, burada da seçilir.
// Enlem ve boylam DOGUM_IL sırasıyla, functions/index.js ASTRO_IL ile aynı (tests/site/gokyuzu-sehir.mjs karşılaştırır)
const GK_YER="37,35.32;37.76,38.28;38.76,30.54;39.72,43.05;38.37,34.03;40.65,35.83;39.93,32.86;36.89,30.71;41.11,42.7;41.18,41.82;37.85,27.85;39.65,27.88;41.63,32.34;37.88,41.13;40.26,40.23;40.14,29.98;38.88,40.5;38.4,42.11;40.74,31.61;37.72,30.29;40.19,29.06;40.15,26.41;40.6,33.62;40.55,34.95;37.78,29.09;37.91,40.24;40.84,31.16;41.68,26.56;38.67,39.22;39.75,39.49;39.9,41.27;39.78,30.52;37.07,37.38;40.91,38.39;40.46,39.48;37.58,43.74;36.2,36.16;39.92,44.05;37.76,30.55;41.01,28.98;38.42,27.14;37.58,36.94;41.2,32.63;37.18,33.22;40.6,43.1;41.38,33.78;38.73,35.48;39.85,33.51;41.73,27.22;39.15,34.16;36.72,37.12;40.77,29.92;37.87,32.48;39.42,29.98;38.35,38.31;38.61,27.43;37.31,40.74;36.81,34.64;37.22,28.36;38.74,41.49;38.62,34.71;37.97,34.68;40.98,37.88;37.07,36.25;41.02,40.52;40.78,30.4;41.29,36.33;37.93,41.94;42.03,35.15;39.75,37.02;37.16,38.79;37.52,42.46;40.98,27.51;40.31,36.55;41,39.72;39.11,39.55;38.68,29.41;38.49,43.38;40.65,29.27;39.82,34.81;41.45,31.79;35.19,33.36".split(";").map(x=>x.split(",").map(Number));
const gkIl=()=>{const i=sehrim().il;return i&&GK_YER[DOGUM_IL.indexOf(i)]?i:"Ankara"};
// bulunma eki: Van'da, İzmir'de, Muş'ta, Gaziantep'te
const gkEk=i=>{if(i==="KKTC")return i+"'de";const k=i.toLocaleLowerCase("tr"),u=(k.match(/[aeıioöuü]/g)||["e"]).pop();return i+"'"+("fstkçşhp".includes(k.at(-1))?"t":"d")+("aıou".includes(u)?"a":"e")};
// Gün doğumu ve batımı, t'nin UTC gününde. y: [enlem, boylam], verilmezse üyenin şehri. Sitede güneş saati yazan her yer bunu kullanır.
// Güneş'in o andaki yeri hesaplanır, ufka değdiği an yarılayarak bulunur; astronomi tablolarından farkı birkaç saniye
function gkGunes(t,y){const [la,lo]=y||GK_YER[DOGUM_IL.indexOf(gkIl())],D=Math.PI/180,gun=Math.floor(t/864e5)*864e5,
  yuk=x=>{const n=x/864e5-10957.5,g=(357.529+.98560028*n)*D,l=(280.459+.98564736*n+1.915*Math.sin(g)+.02*Math.sin(2*g))*D,e=23.439*D,ra=Math.atan2(Math.cos(e)*Math.sin(l),Math.cos(l)),dec=Math.asin(Math.sin(e)*Math.sin(l)),h=(280.46061837+360.98564736629*n+lo)*D-ra;
    return Math.asin(Math.sin(la*D)*Math.sin(dec)+Math.cos(la*D)*Math.cos(dec)*Math.cos(h))/D},
  bul=(a,b,artan)=>{for(let i=0;i<20;i++){const o=(a+b)/2;(yuk(o)>-.833)===artan?b=o:a=o}return a},ogle=gun+(12-lo/15)*36e5;
  return {dogus:bul(ogle-9*36e5,ogle,true),batis:bul(ogle,ogle+9*36e5,false)}}
function gkSaat(t){t=t||Date.now();let g=gkGunes(t);if(t<g.dogus){const o=gkGunes(t-864e5);g={dogus:o.dogus,batis:o.batis,sonraki:gkGunes(t).dogus,gece:true}}
  else if(t>=g.batis){g={...g,sonraki:gkGunes(t+864e5).dogus,gece:true}}
  const gunGezegeni=GEZ_GUN[new Date(g.dogus+3*36e5).getUTCDay()];
  let bas,son,sira;if(!g.gece){const u=(g.batis-g.dogus)/12;sira=Math.floor((t-g.dogus)/u);bas=g.dogus+sira*u;son=bas+u}
  else{const u=(g.sonraki-g.batis)/12;sira=12+Math.floor((t-g.batis)/u);bas=g.batis+(sira-12)*u;son=bas+u}
  const gz=GEZ[(gunGezegeni+sira)%7];const hh=x=>{const d=new Date(x+3*36e5);return String(d.getUTCHours()).padStart(2,"0")+":"+String(d.getUTCMinutes()).padStart(2,"0")};
  const bg=gkGunes(t);return {ad:gz[0],not:gz[1],bitis:hh(son),dogus:hh(bg.dogus),batis:hh(bg.batis),oran:Math.max(0,Math.min(1,(t-bg.dogus)/(bg.batis-bg.dogus)))}}
// en üstte: şehrini seçmemiş üyeye. Kayıt okunmadan çıkmaz, seçmiş üyeye bir an görünüp kaybolmasın
const gkSorHTML=()=>!REMOTE||!R.uid||!state.me||!SHR.v||SHR.uid!==R.uid||sehrim().il?"":`<button type="button" class="gk-sor" data-gksehir><span><b>Sen hangi şehirdesin?</b><small>Şu an Ankara'nın gökyüzüne bakıyorsun. Şehrini seç, saatler sana göre değişsin.</small></span><em>Seç</em></button>`;
function gkYerHTML(){const gs=gkSaat(),il=gkIl(),s=sehrim().il,uye=REMOTE&&R.uid&&state.me;
  return `<div class="gk-yer-b"><h4 class="bs-h">${gkEk(il)} bugün gökyüzü</h4>${uye?`<button type="button" data-gksehir>${s?"Şehri değiştir":"Şehrini seç"}</button>`:""}</div>
    <div class="gk-kutu"><div class="gk-gun"><span style="left:${Math.round(gs.oran*100)}%"></span></div><div class="gk-gun-y"><span>Gün doğumu ${gs.dogus}</span><span>Gün batımı ${gs.batis}</span></div>
      <div class="gk-satir"><span>Şu anki gezegen saati</span><b>${gs.ad} · ${gs.bitis}'e kadar</b></div><p class="gk-not" id="gkSaatNot">${esc(gkSoz("saat",gs.ad,gs.not))}</p>${s==="Yurt dışı"?`<p class="gk-not">Yurt dışındaki şehirleri henüz hesaplayamıyoruz, saatler Ankara'ya göre.</p>`:""}</div>`}
const gkSaatKutu=()=>{const gs=gkSaat();return `<small>Gezegen saati</small><b>${gs.ad} saati</b><span>${gs.bitis}'e kadar · ${gkIl()}</span>`};
// şehre bağlı üç yeri çizer, pencerenin kalanına (dönen kartlara) dokunmaz
function gkYerCiz(){const a=$("#gkSor"),b=$("#gkYer"),c=$("#gkSaatK");if(!a||!b||!c)return;a.innerHTML=gkSorHTML();b.innerHTML=gkYerHTML();c.innerHTML=gkSaatKutu();
  $("#sheet").querySelectorAll("[data-gksehir]").forEach(x=>x.onclick=gkSehirSec);if(gkHazir())gokKur()}
function gkSehirSec(){
  const t={...sehrim()},ilk=JSON.stringify([t.il,t.gor]),degisti=()=>{const o=$("#gkSOk");if(o)o.disabled=!t.il||JSON.stringify([t.il,t.gor])===ilk};
  try{track("gk_sehir",{o:"acti"})}catch(e){}
  openSheet(`<div class="sheet-head"><h2>Hangi şehirdesin?</h2><button class="x" id="gkX" aria-label="Kapat">${IC.close}</button></div>
    <p class="muted" style="margin:0 0 14px;line-height:1.5">Gün doğumu, gün batımı ve gezegen saati seçtiğin şehre göre hesaplanır. Şehrin profiline de kaydedilir.</p>
    ${sehirBolum(t)}
    <div class="ed-foot"><button type="button" class="btn line" style="flex:1" id="gkGeri">Vazgeç</button><button type="button" class="btn" style="flex:1" id="gkSOk" disabled>Kaydet</button></div>`);
  const ok=$("#gkSOk");sehirBagla(t,degisti);$("#gkX").onclick=closeSheet;$("#gkGeri").onclick=()=>showGokyuzu();
  ok.onclick=()=>{if(!t.il||ok.disabled)return;ok.disabled=true;ok.textContent="Kaydediliyor…";
    sehirYaz({il:t.il,gor:!!t.gor}).then(()=>{try{track("gk_sehir",{o:"kaydetti"})}catch(e){}if(state.tab==="ben")render();if(ok.isConnected)showGokyuzu();toast("Şehrin kaydedildi")})
      .catch(e=>{toast("Şehrin kaydedilemedi. "+hataNeden(e));if(ok.isConnected){ok.disabled=false;ok.textContent="Kaydet"}})};
}
function showGokyuzu(){
  const d=new Date(),ay=bsAyEvresi(),yy=gkYasamYolu(),k=gkKart(0),acti=LS("kulis_gk_acik",0)===gkGun(),seri=gkSeri();
  openSheet(`<div class="sheet-head"><h2 class="gk-bas">Gökyüzü</h2><button class="x" id="gkX" aria-label="Kapat">${IC.close}</button></div>
    <p class="muted" style="font-size:13px;margin:-4px 0 14px">${d.getDate()} ${AYLAR[d.getMonth()]} ${GUNLER[d.getDay()]} · her sabah yenilenir</p>
    <div id="gokUst" class="gok-yer"></div>
    <div id="gkSor">${gkSorHTML()}</div>
    <div class="gk-izgara">
      <button class="gk-t gk-kartt" id="gkKart" type="button"><small>Günün kartı</small>${gkKartHTML(k,acti)}<b>${acti?esc(k[0]):"Kartını çevir"}</b><span>${acti?esc(k[2]):"Dokun, bugünün sözünü oku."}</span></button>
      <button class="gk-t" type="button" data-gk="ay"><small>Ay</small><span class="gk-ay">${bsAySvg(ay.yas,34)}<b>${ay.ad}</b></span><span>%${ay.ill} aydınlık · dolunaya ${ay.dolunay} gün</span></button>
      <button class="gk-t" type="button" data-gk="sayi"><small>Sayın</small><b class="gk-sayi">${yy||"?"}</b><span>${yy?esc(SAYI[yy][0])+" · yaşam yolu":"Doğum tarihinden hesaplanır"}</span></button>
      <div id="gkKartAlan">${acti?gkAcikHTML(k):""}</div>
      <button class="gk-t" type="button" data-gk="saat" id="gkSaatK">${gkSaatKutu()}</button>
      <button class="gk-t" type="button" data-gk="nefes"><small>Nefes</small><b>4 · 7 · 8</b><span>Uyumadan önce 1 dakika</span></button>
      <button class="gk-t" type="button" data-gk="sessiz"><small>Sessizlik</small><b>Meditasyon</b><span>5, 10 ya da 15 dakika</span></button>
      <button class="gk-t" type="button" data-gk="okul"><small>Gökyüzü okulu</small><b>${OKUL.length} kısa ders</b><span>Yükselen nedir, ev nedir…</span></button>
    </div>
    <div class="gk-kutu gk-seri"><div><b>${seri} gündür kart çekiyorsun</b><small>${seri>=7?"Gizli kartın açıldı: üç kart açılımı her gün senin.":"7. günde üç kart açılımı her gün açık olur."}</small></div><span aria-label="7 günden ${Math.min(7,seri)}">${[1,2,3,4,5,6,7].map(i=>`<i class="${i<=seri?"dolu":""}"></i>`).join("")}</span></div>
    <h4 class="bs-h">Üç kart açılımı</h4>
    <div class="gk-kutu" id="gkUc">${gkUcHTML()}</div>
    <div id="gkYer"></div>
    <div id="gokAlt"></div>
    <p class="hint" style="text-align:center;margin-top:14px">Ay, gün doğumu ve gezegen saati hesaplanır. Kart ve sayı yorumları eğlence amaçlıdır.</p>`);
  $("#gkX").onclick=closeSheet;
  $("#gkKart").onclick=()=>gkGunCevir(k);
  $("#sheet").querySelectorAll("[data-gk]").forEach(b=>b.onclick=()=>gkDetay(b.dataset.gk));
  gkUcBagla();
  gkPaylasBagla(k);
  gkYerCiz();if(REMOTE&&R.uid&&state.me&&(!SHR.v||SHR.uid!==R.uid))sehirYukle().then(ok=>{if(ok)gkYerCiz()});
  if(!gkHazir())gkYukle().then(()=>{gokKur();gkYorumDoldur(k);const n=$("#gkSaatNot"),s=gkSaat();if(n)n.textContent=gkSoz("saat",s.ad,s.not)}).catch(e=>{console.warn("gökyüzü yorumları",e);gkYorumDoldur(k)});
}
function gkDetay(ne){
  const geri=`<button class="dice" id="gkGeri" type="button" style="margin-top:14px">Gökyüzü'ne dön</button>`;
  if(ne==="ay"){const a=bsAyEvresi();openSheet(`<div class="sheet-head"><h2>Ay</h2><button class="x" id="gkX" aria-label="Kapat">${IC.close}</button></div>
      <div class="gk-ay-buyuk">${bsAySvg(a.yas,120)}<b>${a.ad}</b><span>%${a.ill} aydınlık · Ay ${Math.floor(a.yas)} günlük</span></div>
      <p class="bs-p">${a.not}${gkHazir()?" "+esc(gkSoz("ay",a.ad,"")):""}</p><p class="bs-p">Dolunaya yaklaşık ${a.dolunay} gün var. Bir ay döngüsü yaklaşık 29,5 gün sürer.</p>${geri}`)}
  else if(ne==="sayi"){const y=gkYasamYolu();openSheet(`<div class="sheet-head"><h2>Sayın</h2><button class="x" id="gkX" aria-label="Kapat">${IC.close}</button></div>
      ${y?`<div class="gk-ay-buyuk"><b class="gk-sayi buyuk">${y}</b><b>${SAYI[y][0]}</b></div><p class="bs-p">${SAYI[y][1]}</p>${gkHazir()?`<p class="bs-p"><b>Bugün sana:</b> ${esc(gkSoz("sayi",y,""))}</p>`:""}<p class="hint">Doğum tarihindeki bütün rakamlar toplanıp tek haneye indirilir. 11, 22 ve 33 usta sayıdır, indirgenmez.</p>`:`<p class="bs-p">Doğum tarihin bu cihazda bulunamadı.</p>`}${geri}`)}
  else if(ne==="saat"){const s=gkSaat();openSheet(`<div class="sheet-head"><h2>Gezegen saati</h2><button class="x" id="gkX" aria-label="Kapat">${IC.close}</button></div>
      <div class="gk-ay-buyuk"><b class="gk-sayi">${s.ad}</b><span>${s.bitis}'e kadar</span></div><p class="bs-p">${esc(s.not)}${gkHazir()?" "+esc(gkSoz("saat",s.ad,"")):""}</p>
      <p class="hint">${gkEk(gkIl())} bugün gün doğumu ${s.dogus}, gün batımı ${s.batis}. Gündüz ve gece 12'şer eşit parçaya bölünür, her parçanın bir gezegeni vardır.</p>${geri}`)}
  else if(ne==="nefes")gkNefes();
  else if(ne==="sessiz")gkSessiz();
  else if(ne==="okul"){openSheet(`<div class="sheet-head"><h2>Gökyüzü okulu</h2><button class="x" id="gkX" aria-label="Kapat">${IC.close}</button></div>
      <div class="gk-okul">${OKUL.map(([b,t],i)=>`<details><summary><span>${i+1}</span>${esc(b)}</summary><p>${esc(t)}</p></details>`).join("")}</div>${geri}`)}
  const x=$("#gkX");if(x)x.onclick=closeSheet;const g=$("#gkGeri");if(g)g.onclick=()=>{gkDurdur();showGokyuzu()};
}
let GK_T=null,GK_SES=null;
function gkDurdur(){clearTimeout(GK_T);clearInterval(GK_T);GK_T=null;try{GK_SES&&GK_SES.close()}catch(e){}GK_SES=null}
function gkCan(){try{const C=window.AudioContext||window.webkitAudioContext;if(!C)return;const a=GK_SES||(GK_SES=new C());const o=a.createOscillator(),g=a.createGain();o.type="sine";o.frequency.value=528;
  g.gain.setValueAtTime(0.0001,a.currentTime);g.gain.exponentialRampToValueAtTime(0.25,a.currentTime+0.05);g.gain.exponentialRampToValueAtTime(0.0001,a.currentTime+3.2);o.connect(g).connect(a.destination);o.start();o.stop(a.currentTime+3.3)}catch(e){}}
function gkNefes(){
  openSheet(`<div class="sheet-head"><h2>Nefes</h2><button class="x" id="gkX" aria-label="Kapat">${IC.close}</button></div>
    <div class="gk-nefes"><div class="gk-daire" id="gkDaire"></div><b id="gkNY">Hazır olunca başla</b><span id="gkNS">4 saniye al, 7 tut, 8 ver · 4 tur</span></div>
    <button class="btn wide" id="gkNBas" type="button">Başla</button><button class="dice" id="gkGeri" type="button" style="margin-top:12px">Gökyüzü'ne dön</button>`);
  const d=$("#gkDaire"),y=$("#gkNY"),s=$("#gkNS"),b=$("#gkNBas");
  $("#gkX").onclick=()=>{gkDurdur();closeSheet()};$("#gkGeri").onclick=()=>{gkDurdur();showGokyuzu()};
  b.onclick=()=>{b.disabled=true;let tur=0;const adim=[["Nefes al",4,"buyu"],["Tut",7,"tut"],["Ver",8,"kucul"]];let i=0;
    const git=()=>{if(!$("#gkDaire")){gkDurdur();return}if(i===0)tur++;if(tur>4){y.textContent="Tamam. Nasıl hissediyorsun?";s.textContent="İstersen bir kez daha";d.className="gk-daire";b.disabled=false;b.textContent="Tekrar";return}
      const [ad,sn,cl]=adim[i];y.textContent=ad;d.className="gk-daire "+cl;d.style.transitionDuration=sn+"s";let k=sn;s.textContent=`${k} · tur ${tur}/4`;
      clearInterval(GK_T);GK_T=setInterval(()=>{k--;if(k>0)s.textContent=`${k} · tur ${tur}/4`;else{clearInterval(GK_T);i=(i+1)%3;git()}},1000)};git()};
}
function gkSessiz(){
  openSheet(`<div class="sheet-head"><h2>Sessizlik</h2><button class="x" id="gkX" aria-label="Kapat">${IC.close}</button></div>
    <div class="gk-nefes"><div class="gk-daire yavas" id="gkDaire"></div><b id="gkSY" class="gk-sure">05:00</b><span id="gkSS">Gözlerini kapat, sadece nefesini izle. Başında ve sonunda yumuşak bir zil çalar.</span></div>
    <div class="gk-sec" role="group" aria-label="Süre">${[5,10,15].map(m=>`<button type="button" data-dk="${m}" aria-pressed="${m===5}">${m} dk</button>`).join("")}</div>
    <button class="btn wide" id="gkSBas" type="button">Başla</button><button class="dice" id="gkGeri" type="button" style="margin-top:12px">Gökyüzü'ne dön</button>`);
  let dk=5;const yz=$("#gkSY"),b=$("#gkSBas"),fmt=s=>String(Math.floor(s/60)).padStart(2,"0")+":"+String(s%60).padStart(2,"0");
  $("#gkX").onclick=()=>{gkDurdur();closeSheet()};$("#gkGeri").onclick=()=>{gkDurdur();showGokyuzu()};
  $("#sheet").querySelectorAll("[data-dk]").forEach(x=>x.onclick=()=>{if(GK_T)return;dk=+x.dataset.dk;yz.textContent=fmt(dk*60);$("#sheet").querySelectorAll("[data-dk]").forEach(z=>z.setAttribute("aria-pressed",z===x))});
  b.onclick=()=>{if(GK_T){gkDurdur();b.textContent="Başla";yz.textContent=fmt(dk*60);$("#gkDaire").classList.remove("nefes-al");return}
    gkCan();let kal=dk*60;const bit=Date.now()+kal*1000;b.textContent="Durdur";$("#gkDaire").classList.add("nefes-al");try{track("gk_sessizlik",{dk})}catch(e){}
    GK_T=setInterval(()=>{if(!$("#gkSY")){gkDurdur();return}kal=Math.max(0,Math.round((bit-Date.now())/1000));yz.textContent=fmt(kal);if(kal<=0){gkCan();clearInterval(GK_T);GK_T=null;b.textContent="Başla";$("#gkSS").textContent="Bitti. Biraz daha otur, acele yok.";$("#gkDaire").classList.remove("nefes-al")}},500)};
}
{const csG=closeSheet;closeSheet=function(){gkDurdur();return csG.apply(this,arguments)}}
// Giriş yerleri: burç sayfasının en üstünde ve Keşfet'in üstünde küçük bant
function gkBantHTML(){const ay=bsAyEvresi();return `<button type="button" class="gk-bant" id="gkBant">${bsAySvg(ay.yas,30)}<span><b>Gökyüzü</b><small>Günün kartı, ay, sayın, gezegen saati</small></span><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg></button>`}
{const bsG=showBurcSayfa;showBurcSayfa=function(){const r=bsG.apply(this,arguments);try{const g=$("#sheet .bs-govde");if(g&&!$("#gkBant")){g.insertAdjacentHTML("beforebegin",gkBantHTML());$("#gkBant").onclick=()=>{try{track("gk_ac",{n:"burc"})}catch(e){}showGokyuzu()}}}catch(e){}return r}}
{const vkG=vKesfet;vKesfet=function(){const r=vkG.apply(this,arguments);try{if(!document.querySelector("#view #gkBant")){const v=$("#view");if(v){v.insertAdjacentHTML("afterbegin",gkBantHTML());$("#gkBant").onclick=()=>{try{track("gk_ac",{n:"kesfet"})}catch(e){}showGokyuzu()}}}}catch(e){}return r}}
