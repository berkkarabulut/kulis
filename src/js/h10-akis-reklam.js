/* ============ AKIŞTA INSTAGRAM ŞERİDİ (26 Aralık 2026) ============
   Berk: "Akışa Instagram hesabımızı koyalım", "metinler Instagram'dan gelsin, Reels metinlerinin özeti olsun, 3 Reels yan yana, kaydırılabilir olsun."
   - Sadece üyeye, "Senin için" ve "Yeni"de, 3. itirafın altında, akışta bir tane. Misafire çıkmaz (onun işi üye olmak), aramada ve kategoride çıkmaz.
   - Üç Reels, her gün başka üçlü (29 Aralık 2026, Berk: "hep aynı videolar geliyor"). Hiç görülmeyen önce gelir, sonra en eski görülen; dünküler bugün gelmez.
     Eskiden ilk kart hep "en yeni"ydi, listeye yeni video eklenmeyince günlerce aynı video durdu. Ne görüldüğü telefonda tutulur (kulis_rk_son).
     Gün içinde yeni video çıkarsa sayfa bir dahaki açılışta onu başa koyar. Dokununca o Reels açılır, "Takip et" profile gider.
   - Kapak yüklenemezse kendiliğinden yeniden denenir (rkResim). Eskiden bir kere takılan kapak sayfa kapanana kadar boş kalıyordu.
   - Üye olduğu gün çıkmaz. Kapatan 14 gün, "Takip et"e basan 30 gün görmez. Yönetici her zaman görür, kapatırsa sayfayı yenileyene kadar gider.
   - YENİ REELS PLANLANINCA: RK_REELS'in en başına satırı eklenir: Instagram kodu, kapak, açıklamanın en fazla 85 harflik özeti, çıkış saati.
     Saati gelmeyen video görünmez, gelince kendiliğinden girer. Kod paylaşılmadan belli olmaz: "" bırakılır, kart hesabın Reels sayfasını açar, paylaşılınca kod yazılır;
     kapak 216x288 webp, icons/reklam/ ve beta/icons/reklam/ içine konur.
   - etiket: kendi hesabımız olduğu için "Kulis'ten". Dışarıdan alınan reklamda "Reklam" yazılır ve Play Console'daki reklam beyanı değişir.
   - Şerit bir kez kurulur, akış yeniden çizilince aynısı yerine konur (resim yanıp sönmez, kaydırdığın yerde kalır). f3-canli-ekran.js'ten önce yüklenir ki okurken sayfa kaymasın.
   Sayaçlar: rkGor (yarısı 1 sn ekranda kaldı, cihaz başına günde bir), rkTik (Reels açtı), rkTakip, rkKapat. Test: tests/site/akis-sira.mjs (BOLUM=reklam) */
// üstteki not: metni Berk seçti (26 Aralık), aynen kalır.
const RK_NOT="Bazı hikâyeler itiraf olarak kalmıyor, Reels oluyor. Instagram'a da bekliyoruz 🧡";
const RK_ETIKET="Kulis'ten",RK_REELS=[
  ["Dhs6sUbDMlz","corap","Kemal çamaşır makinesinden döndü, yanında puantiyeli bir çorap: “Kardeşim.”"],
  ["DhqV-0wjCrj","buzdolabi","Dolabı açıp “yiyecek bir şey yok” dedi. Üç gündür orada duran tencere bunu duydu.","2027-01-01T20:30+03:00"],
  ["Dhpe-4BkZ4z","merve","1 Ocak'ta “her gün gelecekmiş” dediler. 20 Ocak'ta ağırlıklar ağ bağlamış, Merve yok.","2027-01-01T12:30+03:00"],
  ["Dhn4DyugSt7","son-on","“Ona bu gece yazmayacağım.” Karar geri sayımda betondan sabun köpüğüne döndü.","2026-12-31T21:30+03:00"],
  ["Dhm6Pt4gKT2","tombala","Şarj aleti soran, 22:30'da uyuyakalan, toplu mesaj atan… Birinci çinko kimde?","2026-12-31T12:30+03:00"],
  ["DhlMVhTE8bW","bahane","“Kedim hasta” diyor, kedisi yok. “Canım istemiyor” topu makinede tozlanmış."],
  ["DhkVaroCc_c","odul","En iyi kurgu ödülü ekran görüntüsünü kırpıp atana gitti. Almaya kimse çıkmadı."],
  ["DhiniMgCMJ-","tabela","Gece 02:00, gar tabelası: Gurur iptal, mantık 3 yıl geç, eskisine yazmak zamanında."],
  ["DhhwmcPlGm3","yalan","Sevgilini yalan makinesine bağladık. “Kuzenim o” deyince iğne yerinden fırladı."],
  ["DhgCy3FEXyo","mars","“Napıyon” yazdık. Mars 15 dakikada döndü, 4 kilometre ötedeki Emre hâlâ yok."],
  ["DhfL4LZEcWw","fis","2026'nın fişini istedik. 214 tane “yoldayım” çıktı, hepsi evden yazılmış."],
  ["DhdhZicH3Oo","avokado","Muz bir hafta bekledi. Avokado gece 03:12'de hazır oldu, kimse görmedi."],
  ["DhcKJ3RRoo0","bir-kisi","Pazartesi birinden hoşlandığını söyledi. Cuma günü iki çocukla boşanmıştı."],
  ["DhYbsO4ub7D","doktor","Teyze, gülünce yer kaydıran doktoru üç aydır arıyor. Adam meğer Kulis'teymiş."],
  ["DhVxSPiBkyr","deniz","Engellendiği gece sohbeti en başa kadar kaydırıyor. 02:11'e iki kere bak."],
  ["DhTQ_fKgKUO","dort-kere","Saat 02:13. Yazıyor, siliyor, yine yazıyor. En son kime yazıp sildin?"],
  ["DhQvalEB8E5","metro","Metroda ağlayana peçeteyi uzatamadı, akşam yazdı. Altına biri “o bendim” dedi."],
  ["DhIYZdFRpTu","perde","Bir hafta her akşam 22.10'da yazıştılar. Yedinci akşam perde isteği geldi."],
  ["DhIYTXNxXGc","balkon","Gece 03:04, iki yabancı iki ayrı balkonda. Yıldız kayınca aynı anda yazdılar."],
  ["DhIYFX0xl-_","sarki","Her gece aynı şarkıyla uyuyordu. Bir yabancı “söyleme, tahmin edicem” dedi."],
  ["Dg-m7B4xZAA","olu-sohbet","“Selam”, “iyi sen”, “hmm”, “aynen”… Sohbet ölmeden araya bir oyun giriyor."],
  ["Dg-nEUDA9Fm","nokta","Saat 23:58, seri bitti bitecek. Tek bir nokta atıp kurtarıyor."]];
const RK={SIRA:3,el:null,gun:-1,kapali:false,t:0};
const RK_KAPAT="kulis_rk_kapat",RK_TAKIP="kulis_rk_takip",RK_GOR="kulis_rk_gor";
const RK_BUGUN="kulis_rk_bugun",RK_SON="kulis_rk_son";
const rkListe=t=>RK_REELS.filter(x=>!x[3]||Date.parse(x[3])<=(t||Date.now()));
// günün üçlüsü: hiç görülmeyen, sonra en eski görülen; eşitse yeni olan. Gün boyu aynı kalır, araya yeni video çıkarsa başa geçer.
function rkUclu(gun,t){
  const h=rkListe(t),son=LS(RK_SON,null)||{},b=LS(RK_BUGUN,null);
  let l=b&&b.g===gun&&Array.isArray(b.l)?b.l.map(r=>h.find(x=>x[1]===r)).filter(Boolean):[];
  if(l.length===3){if(!son[h[0][1]]&&!l.includes(h[0]))l=[h[0],l[0],l[1]]}
  else l=h.map((x,i)=>[son[x[1]]||0,i,x]).sort((a,b)=>a[0]-b[0]||a[1]-b[1]).slice(0,3).map(x=>x[2]);
  LSset(RK_BUGUN,{g:gun,l:l.map(x=>x[1])});return l}
const rkGorduIsle=()=>{const b=LS(RK_BUGUN,null),s=LS(RK_SON,null)||{};if(!b||!Array.isArray(b.l)||b.l.every(r=>s[r]===b.g))return;b.l.forEach(r=>s[r]=b.g);LSset(RK_SON,s)};
// kapak takılırsa (hata ya da 8 sn cevap yok) yeniden ister; dört denemede gelmezse internet dönünce ya da akış yeniden çizilince bir daha başlar
const RK_BEKLE=[700,2500,8000,20000];
function rkResim(im){const ad=im.dataset.src;let n=0,z=0,bekler=false;
  const kos=ek=>{bekler=false;clearTimeout(z);im.src=ad+ek;z=setTimeout(tekrar,8000)};
  const tekrar=()=>{clearTimeout(z);if(im.naturalWidth||bekler||n>=RK_BEKLE.length)return;bekler=true;z=setTimeout(()=>kos("?y="+Date.now()),RK_BEKLE[n++])};
  im.onload=()=>clearTimeout(z);im.onerror=tekrar;
  im.rkYine=()=>{if(!im.naturalWidth&&!bekler&&n>=RK_BEKLE.length){n=0;tekrar()}};
  kos("")}
const rkResimYine=()=>{if(RK.el)RK.el.querySelectorAll("img").forEach(i=>i.rkYine&&i.rkYine())};
addEventListener("online",rkResimYine);
function rkGoster(){
  if(!RK_REELS.length||RK.kapali||!state.me||state.tab!=="akis"||state.cat!=="hepsi"||(typeof ARA==="string"&&ARA)||(typeof MSF!=="undefined"&&MSF.on))return false;
  if(REMOTE&&R.admin)return true;
  const s=Date.now();if(s-(+LS(RK_KAPAT,0)||0)<14*864e5||s-(+LS(RK_TAKIP,0)||0)<30*864e5)return false;
  if(REMOTE){const t=+LS("kulis_uye_ts_"+R.uid,0)||0;if(!t){rkGunSor();return false}if(trGunNo(s)<=trGunNo(t))return false}
  return true;
}
// üyelik günü cihazda yoksa bir kez sorulur (tek okuma, sonra saklanır)
function rkGunSor(){if(RK.soruldu||!window.KDB||!KDB.userPub||!R.uid)return;RK.soruldu=true;uyeGunu().then(g=>{if(g>0)rkYerlestir()}).catch(()=>{RK.soruldu=false})}
const rkSay=(o,id)=>{try{if(typeof msfSay==="function")msfSay(o)}catch(e){}try{track("akis_reklam",{o,id:id||""})}catch(e){}};
function rkKur(){
  const e=document.createElement("section");e.className="rk";e.setAttribute("aria-label",RK_ETIKET+": Instagram videolarımız");
  e.innerHTML=`<div class="rk-ust"><span class="rk-kim"><b>@kulistrsohbet</b><small>${esc(RK_ETIKET)}</small></span><a class="rk-takip" href="${IG_URL}" target="_blank" rel="noopener" aria-label="Instagram'da takip et">Takip et</a><button type="button" class="rk-x" aria-label="Instagram videolarını kapat">${IC.close}</button></div>
    <p class="rk-not">${esc(RK_NOT)}</p>
    <div class="rk-ray">${rkUclu(RK.gun).map(([k,r,m])=>`<a class="rk-kart" data-rk="${k||r}" href="${k?`https://www.instagram.com/reel/${k}/`:IG_URL+"reels/"}" target="_blank" rel="noopener"><span class="rk-res"><img data-src="icons/reklam/${r}.webp" width="216" height="288" alt="" decoding="sync" draggable="false"><i aria-hidden="true"><svg viewBox="0 0 24 24" width="14" height="14" fill="currentColor"><path d="M8 5.2v13.6a.8.8 0 0 0 1.2.7l10.6-6.8a.8.8 0 0 0 0-1.4L9.2 4.5A.8.8 0 0 0 8 5.2z"/></svg></i></span><span class="rk-m"><span>${esc(m)}</span><b>Videoyu izle</b></span></a>`).join("")}</div>`;
  e.querySelectorAll(".rk-res img").forEach(rkResim);
  e.querySelectorAll(".rk-kart").forEach(a=>a.addEventListener("click",()=>{rkSay("rkTik",a.dataset.rk);igTiklandi("akis")}));
  e.querySelector(".rk-takip").addEventListener("click",()=>{LSset(RK_TAKIP,Date.now());rkSay("rkTakip");igTiklandi("akis_takip")});
  e.querySelector(".rk-x").addEventListener("click",()=>{RK.kapali=true;LSset(RK_KAPAT,Date.now());rkSay("rkKapat");e.remove()});
  if("IntersectionObserver" in window)new IntersectionObserver(l=>{clearTimeout(RK.t);
    if(l[l.length-1].intersectionRatio>=.5)RK.t=setTimeout(()=>{if(document.hidden||!e.isConnected)return;rkGorduIsle();if(LS(RK_GOR,"")!==yerelGun()){LSset(RK_GOR,yerelGun());rkSay("rkGor")}},1000)},{threshold:[0,.5]}).observe(e);
  return e}
function rkYerlestir(){try{
  const v=$("#view");if(!v)return;
  if(!rkGoster()){if(RK.el&&RK.el.isConnected)RK.el.remove();return}
  const yer=v.querySelectorAll("article.it")[RK.SIRA-1];if(!yer){if(RK.el)RK.el.remove();return}
  const hedef=yer.closest(".boost-wrap,.feat")||yer,g=trGunNo(Date.now());
  if(!RK.el||RK.gun!==g){if(RK.el)RK.el.remove();RK.gun=g;RK.el=rkKur()}else rkResimYine();
  if(RK.el.previousElementSibling!==hedef){const r=RK.el.querySelector(".rk-ray"),x=RK.kay||0;hedef.after(RK.el);r.scrollLeft=x;r.onscroll=()=>{if(r.isConnected)RK.kay=r.scrollLeft}}
}catch(e){}}
{const vAkisRk=vAkis;vAkis=function(){const r=vAkisRk.apply(this,arguments);rkYerlestir();return r}}
