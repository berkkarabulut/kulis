/* ============ İÇERİK FİLTRESİ ============ */
const TR_NAMES=new Set("Mehmet Mustafa Ahmet Ali Hüseyin Hasan İbrahim İsmail Osman Yusuf Murat Ömer Ramazan Halil Süleyman Abdullah Mahmut Recep Emre Burak Kemal Fatih Serkan Hakan Kadir Orhan Can Cem Deniz Berk Arda Kerem Emir Eren Efe Mert Onur Tolga Volkan Uğur Okan Barış Batuhan Furkan Enes Yasin Oğuz Serdar Selim Tuncay Yiğit Kaan Alp Ege Baran Umut Sinan Erkan Gökhan Taner Cengiz Levent Erdem Engin Ercan Tarık Anıl Berkay Doğukan Görkem Halit Emirhan Metehan Alperen Ozan Tuna Koray Sercan Fatma Ayşe Emine Hatice Zeynep Elif Meryem Şerife Zehra Sultan Hanife Merve Esra Özlem Büşra Kübra Ebru Gizem Tuğba Ece Ceren Selin Cansu İrem Damla Buse Dilara Melis Ezgi Derya Seda Sibel Gamze Aslı Burcu Pınar Yasemin Gül Gülşen Nur Esma Beyza Sude Nisa Ecrin Defne Duru Eylül Azra Asya Ela Melike Sevgi Hande Tuba Nihan Nazlı Başak Didem Şeyma Rabia Hilal Aylin Berna Dilek Filiz Songül Yeliz Neslihan Gülay Hülya Serpil Sevda Şule Tuğçe Yağmur Begüm İpek Nehir Ada Lara".split(" "));
const NAME_OK_NEXT=new Set(["Bey","Hanım","Abi","Abla","Hoca","Hocam","Teyze","Amca","Dayı","Enişte","Yenge"]);
const DEFAULT_BANNED=["orospu","orospl","oruspu","ibne","yarrak","yarak","amcık","sikiş","sikerim","sikeyim","pezevenk","kahpe","porno","nude","çıplak foto"];
function bannedList(){if(REMOTE&&typeof R!=="undefined"&&R.mod&&Array.isArray(R.mod.words))return R.mod.words;try{const l=JSON.parse(localStorage.getItem("arcana_banned")||"null");if(Array.isArray(l))return l}catch(e){}return DEFAULT_BANNED}
const lowTR=t=>t.toLocaleLowerCase("tr");
// sunucu kuralının kullandığı düzenli ifade: kelimenin başı eşleşir (istemci filtresiyle aynı mantık)
/* Gizlenmiş yazımlar (24 Aralık 2026, Berk: "amk yazabilsin ama orospu yazamasın"): listedeki kelime harf arasına nokta, yıldız, tire
   konarak (o.r.o.s.p.u), harf uzatılarak (orosspu), rakamla (0r0spu) ya da en fazla iki harfi yıldızlanarak (oro*pu) yazılsa da yakalanır.
   Üç noktayla biten cümleler, "k****" gibi ilk harften sonrası kapalı yazılar ve boşlukla ayrılmış normal kelimeler yakalanmaz.
   Kısaltmalar (amk, aq) listede olmadığı sürece serbesttir. Bu düzenli ifade sunucuda ve Firestore kurallarında (RE2) da aynen çalışır. */
const KF_HARF={a:"a4@",e:"e3",i:"i1!","ı":"ıi",o:"o0",s:"s5$","ş":"şs",u:"u"};
function kelimeKalip(k){
  const q=h=>h.replace(/[.*+?^${}()|[\]\\]/g,"\\$&"),h=[...k];
  if(!/^[a-zçğıöşü]{4,}$/.test(k))return q(k);// kısa kelime, boşluklu ya da işaretli kayıt aynen aranır
  // "sikiş" için ı kabul edilmez: "sıkışık", "sıkıldım" gibi normal kelimeler takılırdı. ı ve ş ise i ve s diye de yazılabilir (amcik).
  const hs=x=>{const c=KF_HARF[x]||x;return c.length>1?"["+c+"]":c},ara="[._*-]{0,2}";
  const acik=h.map(x=>hs(x)+"+").join(ara);
  // yıldızlı: ilk harf açık, sonra art arda bir ya da iki harf yıldız/diyez; kalanlar açık
  const kapali=[];for(let i=1;i<h.length;i++)for(const n of [1,2])if(i+n<=h.length&&h.length-n>=3)kapali.push([...h.slice(0,i).map(x=>hs(x)+"+"),"[*#]{"+n+"}",...h.slice(i+n).map(x=>hs(x)+"+")].join(""));
  return [acik,...kapali].join("|")}
function bannedRegex(words){const ks=[...new Set(words.map(w=>lowTR(w).trim()).filter(Boolean))].map(kelimeKalip);return ks.length?"(^|[^a-zçğıöşü0-9])("+ks.join("|")+")":""}
// Firestore kuralları 4096 karakterden uzun kalıbı çalıştırmaz ve BÜTÜN yazmaları reddeder (24 Aralık 2026 10:06-10:31 kimse itiraf atamadı; emülatörde bu sınır yok).
// Uzun kalıp sınıra sığmazsa sunucuya düz kelime listesi gider; gizlenmiş yazımları site (bannedHit) yine yakalar.
const KALIP_SINIR=3900;
function sunucuKalip(words){const u=bannedRegex(words);if(u.length<=KALIP_SINIR)return u;
  const ks=[...new Set(words.map(w=>lowTR(w).trim()).filter(Boolean))].map(k=>k.replace(/[.*+?^${}()|[\]\\]/g,"\\$&"));
  const d="(^|[^a-zçğıöşü0-9])("+ks.join("|")+")";if(d.length>KALIP_SINIR)throw new Error("Kelime listesi çok uzun, birkaç kelime çıkar.");return d}
async function saveBanned(list){if(!REMOTE){LSset("arcana_banned",list);return}try{await KDB.setModeration(list,sunucuKalip(list));toast("Kelime listesi herkese uygulandı")}catch(e){toast("Kaydedilemedi. "+hataNeden(e))}}
// sunucunun reddettiği yazmalar için anlaşılır mesaj
function writeErr(e,kind){const c=e&&e.code||"";if(c==="permission-denied")return {itiraf:"İki itiraf arasında en az 15 dakika olmalı. Biraz sonra tekrar dene.",yorum:"Biraz yavaş ol, iki yorum arasında birkaç saniye bekle.",mesaj:"Mesajın gitmedi. Biraz yavaş yaz ya da karşı taraf seni engellemiş olabilir.",istek:"İstek gönderilemedi. Bu kişi seni engellemiş ya da mesaj isteklerini kapatmış olabilir.",perde:"Perde isteği gönderilemedi. Sohbet henüz kabul edilmemiş ya da zaten bir istek var."}[kind]||"Bu işlem şu an yapılamadı.";return "Olmadı: "+(c||e&&e.message||"bilinmeyen hata")}
function bannedHit(t){
  const low=lowTR(t);
  for(const w of bannedList()){const k=lowTR(w).trim();if(!k)continue;
    if(new RegExp(bannedRegex([k])).test(low))return w}
  return null;
}
function nameHit(t){
  const words=t.split(/[\s,.;:!?()"“”'’…-]+/).filter(Boolean);
  for(let i=0;i<words.length-1;i++){const a=words[i],b=words[i+1];
    if(TR_NAMES.has(a)&&/^[A-ZÇĞİÖŞÜ][a-zçğıöşü]{2,}$/.test(b)&&!NAME_OK_NEXT.has(b)&&!TR_NAMES.has(b))return a+" "+b;
    if(TR_NAMES.has(a)&&TR_NAMES.has(b)&&i+2<words.length&&/^[A-ZÇĞİÖŞÜ][a-zçğıöşü]{2,}$/.test(words[i+2])&&!NAME_OK_NEXT.has(words[i+2]))return a+" "+b+" "+words[i+2];}
  return null;
}
const INST_RE=/(?:[A-ZÇĞİÖŞÜ][A-Za-zÇĞİÖŞÜçğıöşü]+\s+){1,4}(?:Lisesi|Koleji|Üniversitesi|Ortaokulu|İlkokulu|Okulları|Okulu|Hastanesi|Holding|Bankası|Belediyesi|Fakültesi|Yurdu|Dershanesi|Kursu|Şirketi|Mağazası|Market|Kafe|Cafe)(?![a-zçğıöşü])|\bA\.?Ş\.?(?=\s|$)/;
// Yasaklı kelime denetim kaydına düşer. Anonim yazılıyorsa (ya da emin değilsek) ad gönderilmez.
function anonimYaziyor(kind){
  if(kind==="mesaj"||kind==="profil")return false;
  if(kind==="yorum")return typeof CM_ANON==="undefined"||CM_ANON;
  const k=$("#cfAnon");return !k||k.checked}
/* kind: "itiraf" | "yorum" | "mesaj". Uygunsa null, değilse kullanıcıya gösterilecek açıklama döner. */
function modCheck(t,kind){
  const w=bannedHit(t);
  if(w){track("filtre_kelime");if(REMOTE&&window.KDB&&KDB.kelimeYakala&&KDB.uid){const i=bannedList().indexOf(w);if(i>=0)KDB.kelimeYakala(i,anonimYaziyor(kind))}return `“${esc(w)}” Kulis'te kullanılamıyor. Cinsel içerik ve hakaret içeren kelimeler engelleniyor.`}
  if(kind==="mesaj")return null;
  if(/(^|\s)@[A-Za-z0-9_.]{3,}/.test(t)){track("filtre_kullaniciadi");return "Başka birinin kullanıcı adını yazamazsın. Kimseyi etiketleme, ifşa etme."}
  const n=nameHit(t);
  if(n){track("filtre_isim");return `“${esc(n)}” gerçek bir ad soyad gibi görünüyor. ${kind==="itiraf"?"İtiraflarda":"Yorumlarda"} kimsenin adını soyadını yazamazsın, kimseyi ifşa etmeden anlat.`}
  const m=t.match(INST_RE);
  if(m){track("filtre_kurum");return `“${esc(m[0].trim())}” bir okul ya da iş yeri adı gibi görünüyor. Kimsenin tanınmasına yol açacak yer adı yazma.`}
  return null;
}

