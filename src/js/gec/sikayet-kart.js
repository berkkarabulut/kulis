/* ============ ŞİKÂYET KARTI (22 Aralık 2026) ============
   İstek (Berk): "şikâyetin ayrıntısı çok az. turuncu ne demek anlamadım. inceleniyor ve kapandı gibi statü verelim."
   - Durumlar: Yeni → İnceleniyor → Kapandı. Kapanışta sonuç yazılır (içerik kaldırıldı, üye banlandı, gereken yapıldı, sorun yok). Kapanan yeniden açılabilir.
   - Her bilginin başında ne olduğu yazar; renk tek başına anlam taşımaz.
   - Kart; sebebi, şikâyet edenin açıklamasını, içeriğin tamamını, iki üyenin geçmişini ve konuşmayı gösterir.
   Eski panel, yeni görünüm ve moderatör aynı kartı kullanır.
   23 Aralık 2026. İstek (Berk): "şikâyetin konusunu, açıklamasını anlayamıyoruz." Sıra artık şöyle: kim kimi neden şikâyet etti (tek cümle) →
   kendi anlatımı → kanıt (açık durur, işaretlediği mesaj vurgulu) → karar → üyeler (kapalı). Açıklama yoksa en üstte "şikâyet edene sor". */
const SK_SONUC={kaldirildi:"İçerik kaldırıldı",banlandi:"Üye banlandı",kapandi:"Gereken yapıldı",yoksayildi:"Kural ihlali bulunmadı"};
const skKapali=r=>Object.prototype.hasOwnProperty.call(SK_SONUC,(r&&r.status)||"");
const skDurum=r=>skKapali(r)?"kapali":r&&r.status==="inceleniyor"?"ince":"yeni";
const SK_DURUM={yeni:"Yeni",ince:"İnceleniyor",kapali:"Kapandı"};
const skCip=r=>`<span class="syk-cip syk-${skDurum(r)}">${SK_DURUM[skDurum(r)]}</span>`;
const skAcil=r=>/taciz|tehdit|çocuk|cocuk|reşit|resit|18 yaş|şiddet|siddet|intihar|zarar verme|cinsel/i.test((r&&r.reason)||"")||!!(r&&r.konu==="Bize anlat");
const SK_TUR={k:"Konuşma",p:"İtiraf",c:"Yorum",u:"Profil",b:"Bize anlat"};
const skDikkat=r=>!!(r&&r.dikkat);// 2 farklı kadının engellediği üye: şikâyet yok, sunucu düşürür (functions/kadin.js)
const skAnlat=r=>r&&r.konu==="Bize anlat";// kadın üyelerin "Bize anlat" formu (h7-bize-anlat.js)
const skTur=r=>String(r.key||"").split(":")[0];
const skHedef=r=>r.target||((skTur(r)==="u"||skTur(r)==="k")?String(r.key).split(":")[1]:null);
const skIsim=id=>{if(!id)return "?";if(id===R.uid&&state.me)return state.me.n;const u=(R.usersRaw||[]).find(x=>x.id===id);return u?u.n:(U[id]&&U[id].n)||"Silinmiş üye"};
const skEkip=id=>(R.mods||[]).includes(id)||(R.moderators||[]).includes(id)||(R.owners||[]).includes(id)||id===R.uid;
// şikâyet anında kaydedilen önizleme: "Tür: kim | metin"
function skOnizleme(r){const m=r.preview&&String(r.preview).match(/^([^:]*): ([^|]*) \| ([\s\S]*)$/);
  if(m&&m[2].trim()!=="?")return {who:m[2].trim(),text:m[3]};return {who:"",text:""}}
function skBaslik(r){const t=skTur(r),h=skHedef(r),o=skOnizleme(r);return {tur:SK_TUR[t]||"İçerik",kim:h?skIsim(h):o.who||"Anonim"}}
// neyi şikâyet etti: üyenin seçtiği konu; eski kayıtlarda türden yazılır
const skKonu=r=>r.konu||({k:"Yazdığı mesajlar",p:"İtirafı",c:"Yorumu",u:/foto/i.test(r.reason||"")?"Gerçek fotoğrafı":"Profili"})[skTur(r)]||"İçerik";
const skAnon=r=>!skHedef(r)&&skTur(r)!=="b";
function skOzet(r){const t=skTur(r),b=x=>`<b>${esc(x)}</b>`,eden=r.by?b(skIsim(r.by)):"Bir üye",kim=b(skBaslik(r).kim);
  if(skDikkat(r))return `${b((r.sayi||2)+" farklı kadın")} üye, ${kim} adlı üyeyi engelledi.`;
  if(t==="b")return `${eden} “Bize anlat” ekranından yazdı, kimle ilgili olduğunu seçmedi.`;
  if(skAnlat(r))return `${eden}, ${kim} hakkında “Bize anlat” ekranından yazdı.`;
  if(r.yeniden)return `Yeni üye ${kim}, banlı birine benziyor.`;
  if(r.ekip){const ne=t==="c"?"yorumu":t==="p"?"itirafı":r.fk==="banner"?"kapağı":r.fk?"profil fotoğrafı":"profil yazısı";return skAnon(r)?`Düzenli kontrolde anonim yazılmış bir ${t==="c"?"yorum":"itiraf"} işaretlendi.`:`Düzenli kontrolde ${kim} adlı üyenin ${ne} işaretlendi.`}
  if(t==="p"||t==="c"){const ne=t==="c"?"yorumu":"itirafı";return skAnon(r)?`${eden}, anonim yazılmış bir ${ne} şikâyet etti.`:`${eden}, ${kim} adlı üyenin ${t==="c"?"yorumunu":"itirafını"} şikâyet etti.`}
  return `${eden}, ${kim} adlı üyeyi şikâyet etti.`}
const skKisa=(t,n)=>{t=String(t||"").replace(/\s+/g," ").trim();return t.length>n?t.slice(0,n-1).trim()+"…":t};
// listelerde iki satır: kim hakkında + sebep, altında şikâyet eden, konu ve kendi cümlesi
const skListe=r=>skDikkat(r)?{b:skBaslik(r).kim,s:`${r.sayi||2} farklı kadın engelledi · Kimlerin engellediği görünmez`}:skTur(r)==="b"?{b:`${skIsim(r.by)} bize yazdı`,s:`Bize anlat${r.detay?` · “${skKisa(r.detay,70)}”`:""}`}:({b:`${skAnon(r)?"Anonim yazar":skBaslik(r).kim} hakkında: ${r.reason||"Sebep yazılmamış"}`,s:`${r.yeniden?"Kayıt kontrolü · ":r.ekip?"Düzenli kontrol · ":r.by?skIsim(r.by)+" şikâyet etti · ":""}${skKonu(r)}${r.detay?` · “${skKisa(r.detay,70)}”`:" · Açıklama yok"}`});
// Nereye bakmalı: sebebe göre tek cümlelik yol gösterme
function skIpucu(r){const s=r.reason||"";
  if(skDikkat(r))return "Otomatik ceza yok. Attığı istek sayısına, itiraflarına ve hakkındaki şikâyetlere bak. Rahatsız edici bir şey görürsen uyar ya da banla, görmezsen “Sorun yok” deyip kapat. Yeni bir kadın daha engellerse yeniden buraya düşer.";
  if(skTur(r)==="b")return "24 saat içinde ona yaz: kiminle ilgili olduğunu ve ne istediğini sor. Konuştuktan sonra kapat.";
  if(skAnlat(r))return "Bu üyeye 24 saat içinde dönme sözümüz var. Aşağıdaki kanıta bak, gerekirse ona yaz. Karar verince kapat.";
  if(r.yeniden)return "Aynı kişi olduğundan eminsen banla. Emin değilsen “Sorun yok” deyip kapat, otomatik ceza yok.";
  if(r.ekip&&r.fk)return "Fotoğraf kurallara aykırıysa sil, normal bir fotoğrafsa “Sorun yok” deyip kapat. O zamana kadar diğer üyeler göremez.";
  if(/zarar verme/i.test(s))return `Silip geçme, bu kişi zor durumda olabilir. ${skAnon(r)?"Anonim yazdığı için altına yorum yaz":"Kulis Ekibi olarak ona yaz"}: iyi olup olmadığını sor, tehlikedeyse 112'yi aramasını ve yanına güvendiği birini çağırmasını söyle.`;
  if(skAnon(r))return `Kurallara aykırıysa ${skTur(r)==="c"?"yorumu":"itirafı"} kaldır, değilse kapat. Anonim yazıldığı için yazarını buradan uyaramaz ya da banlayamazsın, ama kaldırırsan sebebi ona bildirim olarak gider.`;
  if(/spam|reklam|dolandır|para|sahte/i.test(s))return "Çok kişiye istek atıp atmadığına, link, para ya da telefon numarası isteyip istemediğine bak.";
  if(/18 yaş|reşit|çocuk/i.test(s))return "Yaşını ya da okulunu yazmış mı, ona bak. Şüphen varsa beklemeden banla.";
  if(/taciz|zorbalık|tehdit|şantaj|nefret|hakaret/i.test(s))return "Hakaret, tehdit ya da ısrar var mı, ona bak. Tehdit varsa banla. Tek seferlik kabalıksa üyeyi uyar.";
  if(/cinsel/i.test(s))return "Karşı taraf istemediği hâlde cinsel mesaj ya da fotoğraf gönderilmiş mi, ona bak.";
  if(/ifşa/i.test(s))return "Gerçek ad, telefon, semt, adres, okul, iş yeri ya da fotoğraf geçiyor mu, ona bak. Geçiyorsa kaldır.";
  if(/foto/i.test(s))return "Şikâyet, üyenin perde arkasındaki gerçek fotoğrafı için.";
  return "Anlattığı ile yukarıdaki kanıt birbirini tutuyor mu, ona bak. Emin olamıyorsan şikâyet edene sor."}
/* İçeriğin tamamı ve sunucudaki sayılar kart açılınca bir kez okunur */
function skYukle(r){ADM.skB=ADM.skB||{};if(ADM.skB[r.id])return ADM.skB[r.id];const b=ADM.skB[r.id]={};const t=skTur(r),[,pid]=String(r.key).split(":");
  const bitti=()=>{if($("#adm.open")&&ADM.tab==="sikayet"&&!ADM.dm&&!ADM.msecMod&&document.querySelector(`[data-skkart="${r.id}"]`))openAdminRemote()};
  if((t==="p"||t==="c")&&pid&&KDB.sikayetIcerik)Promise.resolve(KDB.sikayetIcerik(pid,t==="c"?r.cid:null)).then(x=>{if(!x||!("p" in x))return;b.p=x.p&&x.p.t?x.p:null;b.c=x.c&&x.c.t?x.c:null;b.ic=true;bitti()}).catch(()=>{b.hata=true;bitti()});
  if(KDB.sikayetOzet)Promise.resolve(KDB.sikayetOzet(r.id)).then(o=>{if(o&&typeof o==="object"&&"istek" in o){b.oz=o;bitti()}}).catch(()=>{});
  return b}
const skSat=(a,b)=>b?`<div><dt>${a}</dt><dd>${b}</dd></div>`:"";
// aynı üye için diğer şikâyetler: kaç tane, kaçı haklı çıkmış (kaldırıldı, banlandı, gereken yapıldı)
function skGecmis(l){const kap=l.filter(skKapali),hak=kap.filter(x=>x.status!=="yoksayildi").length,acik=l.length-kap.length;
  if(l.length===1)return acik?"1 tane, hâlâ açık":hak?"1 tane, haklı çıktı":"1 tane, kural ihlali bulunmadı";
  return `${l.length} tane<small>${[hak?`Haklı çıkan: ${hak}`:"",kap.length-hak?`İhlal bulunmayan: ${kap.length-hak}`:"",acik?`Açık olan: ${acik}`:""].filter(Boolean).join(" · ")}</small>`}
function skKisi(r,id,rol,oz){
  const u=(R.usersRaw||[]).find(x=>x.id===id),bas=rol==="hedef"?"Şikâyet edilen":"Şikâyet eden";
  if(!u&&!R.usersEk&&KDB.tumUyeler)return `<section class="syk-b"><h4>${bas}</h4><p class="syk-kisi"><b>${esc((U[id]&&U[id].n)||"…")}</b></p><p class="syk-n">Bilgileri yükleniyor…</p></section>`;
  if(!u)return `<section class="syk-b"><h4>${bas}</h4><p class="syk-kisi"><b>${esc(skIsim(id))}</b></p><p class="syk-n">Bu üyenin hesabı artık yok.</p></section>`;
  const tum=(R.reports||[]).filter(x=>x.id!==r.id),l=rol==="hedef"?tum.filter(x=>skHedef(x)===id):tum.filter(x=>x.by===id),kac=rol==="hedef"?new Set([r,...l].map(x=>x.by)).size:0;
  const ban=R.bans&&R.bans.has(id),son=Math.max(tms0(u.lastSeen),tms0(u.createdAt)),z=Z[u.s]&&Z[u.s].n;
  const itr=rol==="hedef"?(R.posts||[]).filter(p=>p.uid===id&&!p.anon&&p.t).slice(0,3):[];
  return `<section class="syk-b"><h4>${bas}</h4><p class="syk-kisi"><b>${esc(u.n||"?")}</b>${ban?`<span class="syk-cip syk-ban">Banlı</span>`:""}${skEkip(id)?`<span class="syk-cip">Ekip</span>`:""}<button type="button" class="dice" data-skuye="${esc(id)}">Üye kartı</button></p>
    <dl class="syk-dl">${skSat("Bilgileri",esc([u.g,z].filter(Boolean).join(", ")))}${skSat("Üye olduğu tarih",tms0(u.createdAt)?fmtDate(tms0(u.createdAt)):"")}${skSat("Son girişi",son?relTime(son):"")}
    ${rol==="hedef"?skSat("Hakkındaki diğer şikâyetler",l.length?`${skGecmis(l)}${kac>1?`<small>${kac} ayrı üye şikâyet etti</small>`:""}`:"Yok, bu ilk şikâyet")
      +(oz?skSat("Mesaj istekleri",oz.istek?`Son 30 günde ${oz.istek} kişiye istek attı${oz.kabul?`, ${oz.kabul} kişi kabul etti`:", kabul eden yok"}`:"Son 30 günde kimseye istek atmadı"):"")
      :skSat("Gönderdiği diğer şikâyetler",l.length?skGecmis(l):"Yok, bu ilk şikâyeti")}</dl>
    ${itr.length?`<details class="syk-itr"><summary>Son itirafları (${itr.length})</summary>${itr.map(p=>`<p class="ym-alinti">${esc(p.t)}<small>${relTime(tms0(p.ts))}</small></p>`).join("")}</details>`:""}</section>`}
function skIcerik(r,b){const t=skTur(r),o=skOnizleme(r),h=skHedef(r),alinti=x=>`<p class="ym-alinti">${esc(x)}</p>`;
  const say=p=>{const n=Object.values(p.r||{}).reduce((a,x)=>a+(+x||0),0);return [fmtDate(p.ts),n?`${n} tepki`:"",p.cm?`${p.cm} yorum`:""].filter(Boolean).join(" · ")};
  if(t==="p"){const m=(b.p&&b.p.t)||o.text;return `<section class="syk-b"><h4>Kanıt: şikâyet edilen itiraf</h4>${m&&m!=="(silinmiş itiraf)"?alinti(m):`<p class="syk-n">Metin kaydedilmemiş.</p>`}
    <p class="syk-n">${!b.ic?(b.hata?"Hâlâ yayında mı, şu an bakılamadı.":"Bakılıyor…"):b.p?`Hâlâ yayında. ${esc(say(b.p))}.`:"Bu itiraf artık sitede yok."}${!h?" Anonim yazılmış, yazanın kim olduğu burada da görünmez.":""}</p></section>`}
  if(t==="c"){const m=(b.c&&b.c.t)||(/^c:/.test(o.text)?"":o.text);return `<section class="syk-b"><h4>Kanıt: şikâyet edilen yorum</h4>${m?alinti(m):`<p class="syk-n">${b.ic?"Yorumun metni okunamadı, silinmiş olabilir.":b.hata?"Yorumun metni şu an okunamadı.":"Yükleniyor…"}</p>`}${m&&b.ic?`<p class="syk-n">${b.c?"Hâlâ yayında.":"Bu yorum artık sitede yok."}</p>`:""}
    ${b.p?`<p class="syk-n" style="margin-top:10px">Bu yorum şu itirafın altına yazılmış:</p><p class="ym-alinti syk-kucuk">${esc(b.p.t)}</p>`:""}</section>`}
  if(t==="u"&&(skDikkat(r)||skAnlat(r)||r.yeniden))return "";// engellenme sayısı ve “Bize anlat”ta profil yazısı kanıt değil
  if(t==="u"){const u=(R.usersRaw||[]).find(x=>x.id===h),m=(u&&u.bio)||o.text,k=r.konu||"";
    if(k===SIK_K.mesaj||k===SIK_K.medya||k===SIK_K.arama)return "";// kanıt mesajlarda
    if(/foto/i.test(r.reason||"")||k===SIK_K.foto)return `<section class="syk-b"><h4>Kanıt: gerçek fotoğrafı</h4><p class="syk-n">${r.ekip?"Otomatik kontrol bazen yanılır, karar vermeden önce fotoğrafa bak.":"Üyenin, perdesini açtığı kişilere görünen gerçek fotoğrafı şikâyet edildi. Aşağıdan silebilirsin."}</p>${R.admin&&h?`<button type="button" class="btn line wide" data-skfoto="${esc(h)}" style="margin-top:10px">Fotoğrafa bak</button>`:""}</section>`;
    if(k===SIK_K.diger||k===SIK_K.itiraf)return (r.msgs||[]).length?"":`<section class="syk-b"><h4>Kanıt</h4><p class="syk-n syk-yok">Bu şikâyetin kanıtı burada yok, elindeki tek bilgi yukarıdaki anlatım. Emin olmadan banlama: şikâyet edene ${k===SIK_K.itiraf?"hangi itiraf ya da yorum olduğunu":"nerede ve ne zaman olduğunu"} sor.</p></section>`;
    return `<section class="syk-b"><h4>Kanıt: profilinde yazanlar</h4><dl class="syk-dl">${skSat("Takma adı",esc((u&&u.n)||o.who||"?"))}${skSat("Hakkında yazısı",m?esc(m):"Boş")}</dl></section>`}
  return ""}
function skKonusma(r){const t=skTur(r);if(t!=="k"&&t!=="u")return "";const sec=ADM.msecMod===r.id,n=(r.msgs||[]).length;
  if(!n)return t==="k"||[SIK_K.mesaj,SIK_K.medya,SIK_K.arama].includes(r.konu)?`<section class="syk-b"><h4>Kanıt: aralarındaki mesajlar</h4><p class="syk-n">Bu şikâyetle birlikte mesaj gelmemiş.</p></section>`:"";
  const s=(r.sec||[]).filter(x=>r.msgs.some(m=>m.id===x)).length;
  return `<section class="syk-b"><h4>${t==="k"||r.konu===SIK_K.mesaj?"Kanıt: aralarındaki":"Aralarındaki"} son ${n} mesaj</h4>${sec?`<p class="adm-secbilgi">Silinecek mesajlara dokunarak seç. Sadece seçtiklerin silinir, kişiler "Moderatör tarafından silindi" görür.</p>`:`<p class="syk-n">Solda <b>${esc(skIsim(r.target))}</b> (şikâyet edilen), sağda <b>${esc(skIsim(r.by))}</b> (şikâyet eden).${s?` Kırmızı çerçeveli ${s===1?"mesajı":s+" mesajı"} şikâyet eden işaretledi.`:""}</p>`}${convHTML(r,skIsim)}</section>`}
function skAdimlar(r){const d=skDurum(r),s=["yeni","ince","kapali"],i=s.indexOf(d),kim=id=>id?skIsim(id):"",kisa=v=>new Date(tms0(v)).toLocaleString("tr-TR",{timeZone:TRZ,day:"numeric",month:"short",hour:"2-digit",minute:"2-digit"});
  const alt=[r.ts?kisa(r.ts):"",r.incAt||r.incBy?[kim(r.incBy),r.incAt?kisa(r.incAt):""].filter(Boolean).join(", "):"",d==="kapali"?[kim(r.doneBy),r.doneAt?kisa(r.doneAt):""].filter(Boolean).join(", "):""];
  return `<ol class="syk-ad syk-${d}">${s.map((k,j)=>`<li class="${j<i?"gec":j===i?"simdi":""}"${j===i?' aria-current="step"':""}><b>${SK_DURUM[k]}</b><small>${esc(alt[j]||"")}</small></li>`).join("")}</ol>`}
function skKart(r){
  const b=skYukle(r),t=skTur(r),h=skHedef(r),bs=skBaslik(r),kap=skKapali(r),ince=skDurum(r)==="ince",sec=ADM.msecMod===r.id,ekipten=h&&skEkip(h),banli=h&&R.bans&&R.bans.has(h);
  const msjSil=(t==="k"||t==="u")&&r.cid&&(r.msgs||[]).some(m=>m.id&&!m.mod&&m.w!=="b"),icSil=(t==="p"&&!(b.ic&&!b.p))||(t==="c"&&!(b.ic&&!b.c)),fotoSil=t==="u"&&R.admin&&/foto/i.test(r.reason||"");
  const is=(a,ad,alt,cls)=>`<button type="button" class="syk-is ${cls||""}" data-adm="${a}:${r.id}"><b>${ad}</b><small>${alt}</small></button>`;
  const ban=h&&!ekipten&&!banli,sorB=r.by&&r.by!==R.uid,eksik=!r.detay&&!kap;
  const sor=(cls)=>`<button type="button" class="${cls}" data-sksor="${esc(r.by)}">Şikâyet edene ne olduğunu sor</button>`;
  const karar=sec?`<div class="adm-acts"><button class="btn syk-sil" data-adm="msil:${r.id}" id="msilGo" ${(ADM.msecSet&&ADM.msecSet.size)?"":"disabled"}>${(ADM.msecSet&&ADM.msecSet.size)?`Seçilen ${ADM.msecSet.size} mesajı sil`:"Mesaj seç"}</button>${ban?`<button class="btn line syk-silban" data-adm="msilban:${r.id}" id="msilBan" ${(ADM.msecSet&&ADM.msecSet.size)?"":"disabled"}>Sil ve üyeyi banla</button>`:""}<button class="btn line" data-adm="msecvaz:${r.id}">Vazgeç</button></div>`
    :kap?""
    :`<h4>Kararın ne?</h4><p class="syk-n">${skIpucu(r)}</p><div class="syk-isler">
      ${icSil?is("kaldir",t==="c"?"Yorumu kaldır":"İtirafı kaldır","Sebebini seçersin, üyeye haber gider","sil"):""}${icSil&&ban?is("kaldirban",(t==="c"?"Yorumu":"İtirafı")+" kaldır ve üyeyi banla","Ban süresini sonraki ekranda seçersin","sil"):""}${msjSil?is("msec","Mesajlardan seçip sil","Seçince istersen üyeyi de banlayabilirsin","sil"):""}${fotoSil?is("foto","Gerçek fotoğrafını sil","Sebebini seçersin, üyeye haber gider","sil"):""}
      ${ban?is("ban","Üyeyi banla",`${icSil?(t==="c"?"Yorum yayında kalır":"İtiraf yayında kalır"):msjSil?"Mesajlar silinmez":"Süreyi sonraki ekranda seçersin"}, şikâyet kapanır`,"sil"):""}
      ${h&&!ekipten?`<button type="button" class="syk-is" data-skuyar="${esc(h)}"><b>Üyeyi uyar</b><small>Hazır mesaj açılır. Şikâyet açık kalır, sonra kapatırsın</small></button>`:""}
      ${is("bitir","Gerekeni yaptım, kapat",h&&!ekipten?"Uyardıysan ya da başka türlü çözdüysen":"Başka türlü çözdüysen")}${is("yoksay","Sorun yok, kapat","Kural ihlali bulmadıysan")}</div>
      <p class="syk-n">${skDikkat(r)?"Kapatınca kimseye bildirim gitmez.":r.yeniden?"Kapatınca kimseye bildirim gitmez.":r.ekip?(r.fk?"“Sorun yok” dersen fotoğraf yeniden görünür.":"Bunu ekip işaretledi, kapatınca kimseye bildirim gitmez."):"Kapanınca şikâyet edene sonuç bildirimi gider. Kimin şikâyet ettiği karşı tarafa söylenmez."}</p>`;
  const uyeOzet=(id,rol)=>{const u=(R.usersRaw||[]).find(x=>x.id===id),l=(R.reports||[]).filter(x=>x.id!==r.id&&(rol==="hedef"?skHedef(x)===id:x.by===id)).length,g=u&&tms0(u.createdAt)?Math.max(0,Math.floor((Date.now()-tms0(u.createdAt))/864e5)):null;
    return [rol==="hedef"?(l?`hakkında ${l} şikâyet daha var`:"hakkındaki ilk şikâyet"):(l?`${l} şikâyet daha göndermiş`:"ilk şikâyeti"),g===null?"":g?`${g} gündür üye`:"bugün üye oldu"].filter(Boolean).join(", ")};
  const uye=(id,rol)=>`<details class="syk-uye" data-skd="${rol}"${ADM.skAcik&&ADM.skAcik[r.id+rol]?" open":""}><summary><span><small>${rol==="hedef"?"Şikâyet edilen":"Şikâyet eden"}</small><b>${esc(skIsim(id))}</b><small>${uyeOzet(id,rol)}</small></span></summary>${skKisi(r,id,rol,rol==="hedef"?b.oz:null)}</details>`;
  return `<div class="adm-rep syk-kart ${kap?"done":""}" data-skkart="${esc(r.id)}">
    ${skAdimlar(r)}
    <section class="syk-ozet"><p class="syk-cumle">${skOzet(r)}</p>
      <dl class="syk-dl">${skSat("Neyi",esc(skKonu(r)))}${skSat("Sebebi",`${esc(r.reason||"Yazılmamış")}${skAcil(r)&&!kap?` <span class="syk-cip syk-acil">Acil, önce buna bak</span>`:""}`)}${skSat("Ne zaman",r.ts?`${relTime(tms0(r.ts))}`:"")}</dl></section>
    ${sec?"":kap?`<div class="syk-ust"><p class="syk-sonuc">Sonuç: <b>${SK_SONUC[r.status]}</b></p><button type="button" class="btn line wide" data-adm="ac:${r.id}">Yeniden aç</button></div>`:""}
    <section class="syk-b"><h4>${skDikkat(r)?"Neden burada?":r.ekip?"Neden işaretlendi?":r.by?esc(skIsim(r.by))+" ne diyor?":"Şikâyet eden ne diyor?"}</h4>
      ${r.detay?`<p class="syk-det">“${esc(r.detay)}”</p>`:`<p class="syk-n syk-yok">Ne olduğunu yazmamış.${eksik&&sorB?" Aşağıdaki kanıt yetmiyorsa karar vermeden önce sor.":""}</p>${eksik&&sorB&&!sec?sor("btn wide"):""}`}</section>
    ${skIcerik(r,b)}${skKonusma(r)}
    ${karar?`<section class="syk-b syk-karar">${karar}</section>`:""}
    ${sec?"":`<section class="syk-b"><h4>Üyeler</h4>${h?uye(h,"hedef"):""}${r.by?uye(r.by,"eden"):""}</section>
    <div class="syk-yaz">${!kap&&!ince?`<button type="button" class="dice" data-adm="al:${r.id}">İncelemeye al</button>`:""}${sorB&&!eksik?sor("dice"):""}</div>${!kap&&!ince?`<p class="syk-not">İncelemeye alınca ekip, bu şikâyetle senin ilgilendiğini görür.</p>`:""}`}</div>`}
const skSatir=r=>{const l=skListe(r);return `<button type="button" class="ym-is syk-sat" data-skac="${esc(r.id)}">${skCip(r)}<span class="ym-it"><b>${skAcil(r)&&!skKapali(r)?`<span class="syk-kir">Acil</span> · `:""}${esc(l.b)}</b><small>${esc(l.s)}</small><small>${skKapali(r)?SK_SONUC[r.status]+" · ":""}${relTime(tms0(r.ts))}</small></span><span class="ym-ok">›</span></button>`};
function skBagla(){const el=$("#adm");if(!el)return;
  el.querySelectorAll("[data-skac]").forEach(b=>b.onclick=()=>{ADM.skAc=b.dataset.skac;ADM.conv=b.dataset.skac;openAdminRemote();el.scrollTop=0});
  const g=el.querySelector("[data-skgeri]");if(g)g.onclick=()=>{ADM.skAc=null;ADM.msecMod=null;ADM.msecSet=null;openAdminRemote();el.scrollTop=0};
  el.querySelectorAll("[data-skfoto]").forEach(b=>b.onclick=()=>uyeFotoAc(b.dataset.skfoto));
  el.querySelectorAll("[data-skuye]").forEach(b=>b.onclick=()=>yonetimKart(b.dataset.skuye));
  el.querySelectorAll("[data-skd]").forEach(d=>d.ontoggle=()=>{const k=d.closest("[data-skkart]");(ADM.skAcik=ADM.skAcik||{})[(k?k.dataset.skkart:"")+d.dataset.skd]=d.open});
  el.querySelectorAll("[data-skuyar]").forEach(b=>b.onclick=()=>{const id=b.dataset.skuyar;if(!ADM.dmAc)return;ADM.dmAc(id);
    const m="Merhaba, Kulis Topluluk Kuralları'na uymayan bir davranışın bize bildirildi. Diğer üyelere saygılı davranmanı, istemeyen kişiye yazmamanı rica ederiz. Tekrarlanırsa hesabın kapatılabilir.";ADM.dmDraft=m;const i=$("#admEkIn");if(i&&!i.value)i.value=m});
  el.querySelectorAll("[data-sksor]").forEach(b=>b.onclick=()=>{const id=b.dataset.sksor,k=b.closest("[data-skkart]"),r=(R.reports||[]).find(x=>k&&x.id===k.dataset.skkart);if(!ADM.dmAc||!r)return;
    ADM.dmAc(id);const bs=skBaslik(r),m=`Merhaba, ${skHedef(r)?bs.kim+" hakkındaki":"gönderdiğin"} şikâyetini inceliyoruz. Ne olduğunu, nerede ve ne zaman olduğunu biraz anlatabilir misin?`;ADM.dmDraft=m;const i=$("#admEkIn");if(i&&!i.value)i.value=m})}
