/* ============ GÖKYÜZÜ DESTESİ: 78 KART (27 Aralık 2026) ============
   Site sahibi: "kartlar ve yorumları çeşitlendirelim, hayvan gibi çeşit olsun." Eskiden 22 kart ve kart başına tek yorum vardı.
   Şimdi 22 büyük kart (TAROT, a5-gokyuzu.js) + 4 takımdan 56 kart. Her kartın 4 sözü burada (paylaşılan kart akışta da görünür);
   gönül, iş ve soru yorumları gec/gokyuzu.js'te, Gökyüzü açılınca iner.
   KART KODU: kart numarası (0-77) + 100 × söz numarası (0-3). Eski paylaşımlar (0-21) aynen ilk sözle görünür.
   Kural ve sunucu en fazla 377 kabul eder. Yeni kart ya da söz SONA eklenir, sıra değişirse eski paylaşımların kartı değişir. */
const DESTE_TAKIM=["Kupa","Kılıç","Değnek","Tılsım"],DESTE_SIRA=["Ası","İkilisi","Üçlüsü","Dörtlüsü","Beşlisi","Altılısı","Yedilisi","Sekizlisi","Dokuzlusu","Onlusu","Ulağı","Şövalyesi","Kraliçesi","Kralı"],DESTE_NO=["I","II","III","IV","V","VI","VII","VIII","IX","X","XI","XII","XIII","XIV"];
const DESTE_N=78,SOZ_N=4;
// 0-21: ilk söz TAROT'ta, burada diğer üçü. 22-77: dört sözün hepsi.
const DESTE_SOZ=[
 "Valizin hafifse yol kısalır.|Acemi olmak ayıp değil, başlamamak yazık.|Haritası olmayan yerde güzel şeyler çıkar karşına.",
 "Beklediğin işaret elindeki alet çantası.|Söz ağızdan çıkınca iş başlar.|Az malzemeyle iyi sofra kurulur, sen de bilirsin.",
 "Her soruya cevap vermek zorunda değilsin.|İçine sinmiyorsa bir sebebi vardır.|Susan herkes boş değildir, biraz izle.",
 "Toprağa su verirsen çiçek kendi bilir.|Kendine yaptığın iyilik boşa gitmez.|Güzel şeyler acele ettirilmeyi sevmez.",
 "Kapıya kilit takmak evi sevmemek demek değil.|Sözünü tutan insan az, sen onlardan ol.|Düzen kurarsan kafan da toparlanır.",
 "Eski usul bazen en kısa yol çıkar.|Büyüğün lafı kulağında kalsın, kararı sen ver.|Öğrenmenin yaşı da ayıbı da yok.",
 "İki yol da güzelse, evin hangisinde?|Seçmek, öbürüne veda etmektir.|Kalbin evet derken ayağın geri gitmesin.",
 "Direksiyonu sıkı tut, manzaraya sonra bakarsın.|İki ata birden kamçı vurma.|Vazgeçmeye en yakın yer bitişe de yakındır.",
 "Bağırmadan da duyulursun.|Aslanı okşayan el, yumruk olandan güçlüdür.|Kendini tutabildiğin gün kazandığın gündür.",
 "Fenerin küçük olsa da önünü gösterir.|Kapıyı kapat, kendi sesini aç.|Yalnız yürünen yolda insan kendine rastlar.",
 "Dibe vuran çark yukarı çıkar.|Şans kapıyı bir kere tıklatır, kulağın orada olsun.|Her şey değişir, sıkıntı da buna dahil.",
 "Terazinin iki kefesine de sen bak.|Geç gelen hak da haktır.|Söylediğin yalanın bakımı zordur.",
 "Bazı düğümler çekiştirdikçe sıkılaşır.|Tavana bakarken gelen fikir masada gelmez.|Vazgeçtiğin şey yük müydü, ona bak.",
 "Kuru dalı kes, ağaç nefes alsın.|Son sayfa gelmeden yeni kitap açılmaz.|Dolabı boşaltınca yer açılır, hayat da öyle.",
 "Çayın demi gibi, azı da fazlası da tadı bozar.|İki uç arasında rahat bir yer var.|Yavaş karıştır, taşmasın.",
 "Canın çekiyor diye ihtiyacın sayılmaz.|Zincir gevşek, sen alışmışsın.|Tatlı gelen her şey iyi gelmez.",
 "Çatı uçtuysa gökyüzü göründü.|Yıkılanın yerine daha sağlamı yapılır.|Gerçek, geldiği gün can yakar, sonra rahatlatır.",
 "En karanlık yerde yıldız daha çok görünür.|Dilek tut, yanına bir de iş ekle.|Yara kapandı, izi güzel dursun.",
 "Gölge büyük görünür, sahibi küçüktür.|Gece verilen kararı gündüz bir daha oku.|Kafandaki senaryo film olur, haber olmaz.",
 "Perdeyi aç, gerisi kendiliğinden gelir.|İyi haber saklanmaz, yüzünden okunur.|Çocuk gibi sevinmek serbest.",
 "Geçmişin seni çağırmıyor, ders veriyor.|Aynı sınava ikinci kez girmek utanç değil.|Uyandın, tekrar uykuya dalma.",
 "Çember kapandı, ortasında sen varsın.|Bitirmenin tadını çıkar, sonra yenisine geç.|Uzak sandığın yer bir bilet kadar.",
 "Kalbin doldu, taşmasından korkma.|İlk damla düştü, gerisi gelir.|Yeni bir his kapıda ayakkabısını çıkarıyor.|İçinden geçen iyi sözü söyle.",
 "İki bardak çay, bir uzun sohbet.|Karşındaki de senin kadar çekiniyor.|Ortada buluşmak iki kişinin işi.|Aynı şakaya gülmek iyi başlangıçtır.",
 "Sofraya bir tabak daha koy.|Paylaşılan sevinç eksilmez.|Eski dost bir telefon uzakta.|Kutlamak için bahane arama.",
 "Önündekine bakmıyorsun, bir daha bak.|Canın sıkkınsa dünya soluk görünür.|Uzatılan eli fark et.|Her teklife dudak bükme.",
 "Dökülene ağla, sonra duran bardaklara bak.|Üzülmek serbest, orada oturup kalmak yasak.|Giden gitti, kalanlar seni bekliyor.|Yas bitince köprü görünür.",
 "Eski bir koku seni yıllar öncesine götürür.|Çocukluğun kapıdan başını uzatıyor.|Mahallenin sokağı hâlâ aklında.|Eski fotoğraf yüzünü güldürür.",
 "Yedi hayal güzel, biriyle başla.|Vitrindeki her şey sana göre değil.|Kararsızlık da yorar.|Bulutlar güzel ama ev kurulmaz.",
 "Gitmek bazen kendine dönmektir.|Tamam dediğin yerde kal, eksik dediğin yerde yürü.|Arkana baktın, yeter.|Sessizce kalkılan sofralar da vardır.",
 "Dilek kabul, tabağın dolu.|Memnun olmayı öğren, sana yakışıyor.|Keyfin yerindeyse açıklama yapma.|İstediğin şey sandığından yakın.",
 "Eve girince ayakkabını attığın o his.|Huzur gürültüsüz gelir.|Gökkuşağı yağmurdan sonra çıkar.|Seni seven bir kalabalığın var.",
 "Beklemediğin tatlı bir haber yolda.|İçindeki çocuk bir şey söylüyor.|Balık bile konuşabilir, sen dinle.|Şiir yazmak için şair olma.",
 "Güzel söz güzel, arkası da gelsin.|Kalbinin peşinden git, yola da bak.|Davet var, süslen.|Romantik olmak ayıp değil.",
 "Herkesi dinledin, seni kim dinliyor?|Hislerin güvenilir, kulak ver.|Şefkatinden kendine de ayır.|Bir bardak su, bir derin nefes.",
 "Deniz dalgalı, kaptan sakin.|Duygunu bil, ona direksiyonu verme.|Sakin kalan, odayı da yatıştırır.|Olgunluk susmak değil, zamanında konuşmaktır.",
 "Sis kalktı, yol ortada.|Tek net cümle on imadan iyidir.|Gerçeği sen söyle, başkasından duyulmasın.|Kafandaki düğümü bir soru çözer.",
 "Gözünü kapatınca seçenek kaybolmaz.|İki ucu da tutarsan kolun yorulur.|Seçmemek de bir seçim, bedeli var.|Bandajı çöz, bak.",
 "Yağmur yağsın, sonra hava açar.|Can yakan söz, çıkınca iyileşir.|Kalp kırılır, yine atar.|Acının adını koy, küçülsün.",
 "Kılıcı duvara as, biraz uzan.|Dinlenmek de iştir.|Telefonu bırak, tavanı izle.|Zihnin de uyumak istiyor.",
 "Kazandın, peki kutlama tek kişilik mi?|Her tartışma kazanılmaya değmez.|Laf soktun, rahatladın mı?|Geri çekilmek de akıldır.",
 "Karşı kıyı daha sakin.|Yükünü kayığa koy, küreğe asıl.|Geride kalan ses azalıyor.|Uzaklaştıkça küçülür.",
 "Parmak ucunda yürüyorsan bir şey saklıyorsun.|Kurnazlık kısa, güven uzun sürer.|Her planını anlatma.|Eksik söylenen de söylenmiştir.",
 "Bağlar gevşek, çekince çözülür.|Çıkış arkanda, dönüp bak.|Yapamam dediğin şeyi denedin mi?|Korku duvar çizer, kapı çizmez.",
 "Gece büyüttüğünü sabah küçültür.|Kaygı prova yapar, gösteri çıkmaz.|Kafandaki sesin sesini kıs.|Işığı aç, canavar sandalye çıkar.",
 "Dipteysen tek yön yukarısı.|Bu kadar da olmaz dedin, bitti.|Gün en karanlık anda ağarır.|Perde indi, salonu terk et.",
 "Merak et, ama burnunu sokma.|Haber aldın, doğrula.|Dilin hızlı, bir nefes ver.|Soru soran yolunu kaybetmez.",
 "Hızın iyi, frenin de olsun.|Lafı ok gibi atma, geri dönmez.|Koşarken yönüne bak.|Cesur ol, kırıcı olma.",
 "Kibar ol, net ol, geç.|Çok şey gördün, kolay kanmazsın.|Hayır tek başına tam bir cümledir.|Zekân en keskin yerin.",
 "Akıl masaya, duygu yanına otursun.|Kararın sağlam, sesin sakin.|Bilgi arkanda, rahat ol.|Adil olan sevilmese de sayılır.",
 "Kıvılcım çaktı, üflemeyi unutma.|İçin içine sığmıyorsa başla.|Fikir sıcakken güzeldir.|İlk adım için sabah olmasını bekleme.",
 "Dünya elinde, pencereden bakıyorsun.|Plan güzel, bavul nerede?|Uzağı gör, yakını ihmal etme.|Ya burası ya orası, ikisi de senin.",
 "Gemilerin yolda, ufka bak.|Ektiğin uzaktan görünmeye başladı.|Acele etme, rüzgâr senden yana.|Bir adım geri çekil, manzara büyüsün.",
 "Kapıya süs as, misafir var.|Küçük zafer de zaferdir.|Emeğin çatısı kapandı.|Dans etmek için düğün bekleme.",
 "Herkes konuşuyor, kimse duymuyor.|Tatlı rekabet insanı diri tutar.|Şakayla kavga arasında ince bir çizgi var.|Gürültüden iyi fikir de çıkar.",
 "Alkış geldi, başını eğme.|Kazandın, inan artık.|Omuzlar üstünde de yere bak.|İyi haber senin adını taşıyor.",
 "Tepede durmak da emek ister.|Yerini bırakma, haklısın.|Herkes karşı çıkıyorsa bir daha düşün, sonra dur.|Yoruldun ama hâlâ ayaktasın.",
 "Haberler peş peşe, telefonunu aç.|Her şey bir anda hızlandı.|Ok yaydan çıktı, izle.|Trafik açıldı, yürü.",
 "Yaran var ama nöbettesin.|Son tepe en yorucu olandır.|Gardını biraz indir.|Bu kadar geldin, bir adım daha.",
 "Hepsini tek seferde taşıma.|Yükün yarısı senin bile değil.|Yere koy, dünya dönmeye devam eder.|Sırtın ağrıyorsa kalbin de yorgundur.",
 "Heyecanın bulaşıcı, saklama.|Yeni bir haber yüzünü aydınlatır.|Denemediğin şeyin ustası olunmaz.|Elinde küçük bir ateş var, koru.",
 "Gaza bastın, kemer takılı mı?|Macera çağırıyor, valiz küçük olsun.|Heves çabuk yanar, odun at.|Yolda karar veren birisin.",
 "Girdiğin oda ısınıyor.|Kendin ol, yer açılır.|Kedin bile sana güveniyor.|Işığını kısmanı isteyene uyma.",
 "Yolu gösteren önden yürür.|Büyük resmi gördün, boyamaya başla.|Karizma, sözünü tutmaktır.|Emir verme, heves ver.",
 "Avucuna bir tohum düştü.|Küçük başla, sağlam başla.|Bereket kapıda, ayakkabılığı topla.|Somut bir fırsat var, elinle tut.",
 "İki topu da havada tutuyorsun, bravo.|Sallanmak düşmek değil.|Önce acil olan, sonra güzel olan.|Ritmini bulursan yorulmazsın.",
 "Usta da bir zaman çıraktı.|Üç kişi bir duvarı güzel örer.|İşini gösteren, kendini anlatmış olur.|Emeğine saygı duy, başkası da duysun.",
 "Sıkı tutan el yeni bir şey alamaz.|Cebini koru, kalbini kilitleme.|Biriktirmek iyi, yaşamak da lazım.|Kaybetme korkusu da masraftır.",
 "Pencerede ışık var, kapıyı çal.|Zor günler insanı tanıtır.|Üşüyorsan söyle, battaniye çok.|Cebin boş olabilir, sen değilsin.",
 "Veren el de alan el de senin.|İyilik döner, adresini bilir.|Terazin ayarlıysa rahat uyursun.|Yardım ederken yüksekten bakma.",
 "Domates kızarmadan koparılmaz.|Durup emeğine bak, az değil.|Beklemek de tarla işidir.|Toprağı eşeleyip durma, tutar.",
 "Yüzüncü tekrar ustalık getirir.|Başını eğ, işine bak, büyüyorsun.|Küçük ayrıntı işi güzel gösterir.|Çalışan el paslanmaz.",
 "Kendi bahçende kahve içiyorsun.|Kimseye muhtaç olmamak güzel his.|Zevkine laf ettirme.|Tek başına da masa güzel.",
 "Kök salan ağaç rüzgârı sevmeye başlar.|Emeğin bir gün masal gibi anlatılır.|Aile sofrası dünyanın en eski bankası.|Kalıcı olanı kur.",
 "Defterini aç, öğrenecek şey var.|Yavaş yürüyen de varır.|Küçük bir fırsat, büyük bir öğretmen.|Hayalinin ilk taksitini öde.",
 "Yavaş at, uzun yol.|Her gün aynı saatte, işte sır bu.|Gösterişsiz olan güvenilir çıkar.|Sıkıcı işi bitiren kazanır.",
 "Mutfaktan güzel koku geliyor.|Hem işini hem kalbini doyur.|Pratik zekân altın değerinde.|Evini topla, zihnin toplansın.",
 "Sabırla kurdun, sağlam duruyor.|Zenginlik, telaşsız bir sabah.|Sözün senet gibi, kıymetini bil.|Emek veren el titremez."];
// ---- takım kartlarının çizimi: takım simgesi kart sayısı kadar dizilir, son dört kartta üstte rütbe işareti var
const kartSay=x=>+x.toFixed(1);
const DESTE_CIZ=[
 (x,y,s)=>`M${kartSay(x-.8*s)} ${kartSay(y-.9*s)}h${kartSay(1.6*s)}c0 ${kartSay(s)} ${kartSay(-.35*s)} ${kartSay(1.3*s)} ${kartSay(-.8*s)} ${kartSay(1.3*s)}s${kartSay(-.8*s)} ${kartSay(-.3*s)} ${kartSay(-.8*s)} ${kartSay(-1.3*s)}zM${kartSay(x)} ${kartSay(y+.4*s)}v${kartSay(.55*s)}M${kartSay(x-.5*s)} ${kartSay(y+.95*s)}h${kartSay(s)}`,
 (x,y,s)=>`M${kartSay(x-.45*s)} ${kartSay(y+.2*s)}L${kartSay(x+.6*s)} ${kartSay(y-.85*s)}l${kartSay(.35*s)} ${kartSay(-.1*s)} ${kartSay(-.1*s)} ${kartSay(.35*s)}L${kartSay(x-.2*s)} ${kartSay(y+.45*s)}M${kartSay(x-.75*s)} ${kartSay(y-.05*s)}l${kartSay(.8*s)} ${kartSay(.8*s)}M${kartSay(x-.35*s)} ${kartSay(y+.35*s)}l${kartSay(-.55*s)} ${kartSay(.55*s)}`,
 (x,y,s)=>`M${kartSay(x-.4*s)} ${kartSay(y+s)}L${kartSay(x+.4*s)} ${kartSay(y-s)}M${kartSay(x)} ${kartSay(y)}c${kartSay(-.1*s)} ${kartSay(-.6*s)} ${kartSay(-.5*s)} ${kartSay(-.7*s)} ${kartSay(-.8*s)} ${kartSay(-.6*s)}c0 ${kartSay(.4*s)} ${kartSay(.3*s)} ${kartSay(.7*s)} ${kartSay(.8*s)} ${kartSay(.6*s)}`,
 (x,y,s)=>`M${kartSay(x-.9*s)} ${kartSay(y)}a${kartSay(.9*s)} ${kartSay(.9*s)} 0 1 0 ${kartSay(1.8*s)} 0a${kartSay(.9*s)} ${kartSay(.9*s)} 0 1 0 ${kartSay(-1.8*s)} 0zM${kartSay(x)} ${kartSay(y-.45*s)}l${kartSay(.45*s)} ${kartSay(.45*s)} ${kartSay(-.45*s)} ${kartSay(.45*s)} ${kartSay(-.45*s)} ${kartSay(-.45*s)}z`];
const DESTE_YER=[[15,24,25],[9,24,12,24,36],[8,24,11,13,35,35,35],[8,13,13,35,13,13,35,35,35],[7,12,12,36,12,24,24,12,36,36,36],[6.2,15,9,33,9,15,24,33,24,15,39,33,39],[5.8,12,9,36,9,12,24,36,24,12,39,36,39,24,16],
 [5.6,12,9,36,9,12,24,36,24,12,39,36,39,24,16,24,32],[5.6,10,9,24,9,38,9,10,24,24,24,38,24,10,39,24,39,38,39],[5,12,8,24,8,36,8,6,24,18,24,30,24,42,24,12,40,24,40,36,40]];
const DESTE_RUTBE=["M12 5h24v14H12zM12 5l12 8 12-8","M24 4l10 3v5c0 5-5 8-10 10-5-2-10-5-10-10V7zM24 9v8M20 13h8","M14 19L11 8l7 5 6-9 6 9 7-5-3 11zM24 22v0","M13 19V7l5 5 6-7 6 7 5-5v12zM13 15h22"];
function desteCizim(i){const t=Math.floor((i-22)/14),r=(i-22)%14,f=DESTE_CIZ[t];
  if(r>9)return DESTE_RUTBE[r-10]+f(24,34,t===2?11:10);
  const Y=DESTE_YER[r];let d="";for(let j=1;j<Y.length;j+=2)d+=f(Y[j],Y[j+1],Y[0]);
  return r?d:d+"M24 3v3M8 8l2 2M40 8l-2 2"}
const kartNo=kod=>kod%100,kartVar=kod=>Number.isInteger(kod)&&kod>=0&&kod%100<DESTE_N&&kod<100*SOZ_N;
// kart: [ad, no, söz, gönül, iş, soru]; .kod paylaşırken yazılan kod, .cizim kartın sembolü
const DESTE_BELLEK={};
function kartAl(kod){if(!kartVar(kod))return null;if(DESTE_BELLEK[kod])return DESTE_BELLEK[kod];
  const i=kartNo(kod),v=Math.floor(kod/100),s=DESTE_SOZ[i].split("|"),b=TAROT[i],r=i-22;
  const k=b?[b[0],b[1],v?s[v-1]:b[2],b[3],b[4],b[5]]:[DESTE_TAKIM[Math.floor(r/14)]+" "+DESTE_SIRA[r%14],DESTE_NO[r%14],s[v],"","",""];
  k.kod=kod;k.cizim=b?KART_IC[i]:desteCizim(i);return DESTE_BELLEK[kod]=k}
/* ---- Kişinin destesi: 78 kart kişiye özel karılır, bitince yeniden karılır. Günde 4 kart (günün kartı + üç kart) gittiği için
   aynı kart yaklaşık 19 günde bir gelir, geldiğinde de sözü ve yorumları değişmiştir. */
function desteKar(kim,tur){const a=Array.from({length:DESTE_N},(_,i)=>i);let h=hsh(kim+":deste:"+tur)||1;const r=()=>{h^=h<<13;h>>>=0;h^=h>>>17;h^=h<<5;h>>>=0;return h/4294967296};
  for(let i=DESTE_N-1;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
function destedenCek(kim,sira){const tur=Math.floor(sira/DESTE_N),yer=sira-tur*DESTE_N,a=desteKar(kim,tur);
  // önceki turun sonunda çıkan kart yeni turun başında gelmesin
  const son=new Set(desteKar(kim,tur-1).slice(-20));let y=20;for(let i=0;i<20;i++)if(son.has(a[i])){while(son.has(a[y]))y++;[a[i],a[y]]=[a[y],a[i]];y++}
  return {i:a[yer],tur}}
