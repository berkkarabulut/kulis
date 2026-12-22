/* ============ ŞİKÂYET KARTI (22 Aralık 2026) ============
   İstek (Berk): "şikâyetin ayrıntısı çok az. turuncu ne demek anlamadım. inceleniyor ve kapandı gibi statü verelim."
   - Durumlar: Yeni → İnceleniyor → Kapandı. Kapanışta sonuç yazılır (içerik kaldırıldı, üye banlandı, gereken yapıldı, sorun yok). Kapanan yeniden açılabilir.
   - Her bilginin başında ne olduğu yazar; renk tek başına anlam taşımaz.
   - Kart; sebebi, şikâyet edenin açıklamasını, içeriğin tamamını, iki üyenin geçmişini ve konuşmayı gösterir.
   Eski panel, yeni görünüm ve moderatör aynı kartı kullanır. */
const SK_SONUC={kaldirildi:"İçerik kaldırıldı",banlandi:"Üye banlandı",kapandi:"Gereken yapıldı",yoksayildi:"Kural ihlali bulunmadı"};
const skKapali=r=>Object.prototype.hasOwnProperty.call(SK_SONUC,(r&&r.status)||"");
const skDurum=r=>skKapali(r)?"kapali":r&&r.status==="inceleniyor"?"ince":"yeni";
const SK_DURUM={yeni:"Yeni",ince:"İnceleniyor",kapali:"Kapandı"};
const skCip=r=>`<span class="syk-cip syk-${skDurum(r)}">${SK_DURUM[skDurum(r)]}</span>`;
const skAcil=r=>/taciz|tehdit|çocuk|cocuk|reşit|resit|18 yaş|şiddet|siddet|intihar|cinsel/i.test((r&&r.reason)||"");
const SK_TUR={k:"Konuşma",p:"İtiraf",c:"Yorum",u:"Profil"};
const skTur=r=>String(r.key||"").split(":")[0];
const skHedef=r=>r.target||((skTur(r)==="u"||skTur(r)==="k")?String(r.key).split(":")[1]:null);
const skIsim=id=>{if(!id)return "?";if(id===R.uid&&state.me)return state.me.n;const u=(R.usersRaw||[]).find(x=>x.id===id);return u?u.n:(U[id]&&U[id].n)||"Silinmiş üye"};
const skEkip=id=>(R.mods||[]).includes(id)||(R.moderators||[]).includes(id)||(R.owners||[]).includes(id)||id===R.uid;
// şikâyet anında kaydedilen önizleme: "Tür: kim | metin"
function skOnizleme(r){const m=r.preview&&String(r.preview).match(/^([^:]*): ([^|]*) \| ([\s\S]*)$/);
  if(m&&m[2].trim()!=="?")return {who:m[2].trim(),text:m[3]};return {who:"",text:""}}
function skBaslik(r){const t=skTur(r),h=skHedef(r),o=skOnizleme(r);return {tur:SK_TUR[t]||"İçerik",kim:h?skIsim(h):o.who||"Anonim"}}
// Nereye bakmalı: sebebe göre tek cümlelik yol gösterme
function skIpucu(r){const s=r.reason||"";
  if(/spam|dolandır|para|sahte/i.test(s))return "Çok kişiye istek atıp atmadığına, link, para ya da telefon numarası isteyip istemediğine bak.";
  if(/18 yaş|reşit|çocuk/i.test(s))return "Yaşını ya da okulunu yazmış mı, ona bak. Şüphen varsa beklemeden banla.";
  if(/taciz|zorbalık|tehdit|şantaj|nefret/i.test(s))return "Hakaret, tehdit ya da ısrar var mı, ona bak. Tehdit varsa önce banla, sonra şikâyet edene yaz.";
  if(/cinsel/i.test(s))return "Karşı taraf istemediği hâlde cinsel mesaj ya da fotoğraf gönderilmiş mi, ona bak.";
  if(/ifşa/i.test(s))return "Gerçek ad, telefon, okul, iş yeri ya da fotoğraf geçiyor mu, ona bak.";
  if(/foto/i.test(s))return "Şikâyet, üyenin perde arkasındaki gerçek fotoğrafı için.";
  return "Sebep tek başına yetmiyorsa şikâyet edene ne olduğunu sor."}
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
  if(t==="p"){const m=(b.p&&b.p.t)||o.text;return `<section class="syk-b"><h4>Şikâyet edilen itiraf</h4>${m&&m!=="(silinmiş itiraf)"?alinti(m):`<p class="syk-n">Metin kaydedilmemiş.</p>`}
    <p class="syk-n">${!b.ic?(b.hata?"Hâlâ yayında mı, şu an bakılamadı.":"Bakılıyor…"):b.p?`Hâlâ yayında. ${esc(say(b.p))}.`:"Bu itiraf artık sitede yok."}${!h?" Anonim yazılmış, yazanın kim olduğu burada da görünmez.":""}</p></section>`}
  if(t==="c"){const m=(b.c&&b.c.t)||(/^c:/.test(o.text)?"":o.text);return `<section class="syk-b"><h4>Şikâyet edilen yorum</h4>${m?alinti(m):`<p class="syk-n">${b.ic?"Yorumun metni okunamadı, silinmiş olabilir.":b.hata?"Yorumun metni şu an okunamadı.":"Yükleniyor…"}</p>`}${m&&b.ic?`<p class="syk-n">${b.c?"Hâlâ yayında.":"Bu yorum artık sitede yok."}</p>`:""}
    ${b.p?`<details class="syk-itr"><summary>Yorumun yazıldığı itiraf</summary>${alinti(b.p.t)}</details>`:""}</section>`}
  if(t==="u"){const u=(R.usersRaw||[]).find(x=>x.id===h),m=(u&&u.bio)||o.text;
    return `<section class="syk-b"><h4>Şikâyet edilen profil</h4>${/foto/i.test(r.reason||"")?`<p class="syk-n">Perde arkasındaki gerçek fotoğraf şikâyet edildi.</p>`:m?`<p class="syk-n">Hakkında yazısı:</p>${alinti(m)}`:`<p class="syk-n">Profilin tamamı şikâyet edildi. Üyenin hakkında yazısı boş, bu yüzden burada okunacak bir metin yok.</p>`}</section>`}
  return ""}
function skKonusma(r){const t=skTur(r);if(t!=="k"&&t!=="u")return "";const sec=ADM.msecMod===r.id,n=(r.msgs||[]).length;
  if(!n)return t==="k"?`<section class="syk-b"><h4>Konuşma</h4><p class="syk-n">Bu şikâyetle birlikte mesaj gelmemiş.</p></section>`:`<section class="syk-b"><h4>Konuşma</h4><p class="syk-n">Şikâyetle birlikte mesaj gelmedi. Aralarında geçeni bilmiyorsan şikâyet edene sor.</p></section>`;
  const ac=sec||ADM.conv===r.id;
  return `<section class="syk-b"><h4>Aralarındaki son ${n} mesaj</h4>${sec?`<p class="adm-secbilgi">Silinecek mesajlara dokunarak seç. Sadece seçtiklerin silinir, kişiler "Moderatör tarafından silindi" görür.</p>`:`<p class="syk-n">Solda şikâyet edilenin, sağda şikâyet edenin yazdıkları var.</p>`}${ac?convHTML(r,skIsim):""}${sec?"":`<button type="button" class="dice" data-adm="konus:${r.id}">${ac?"Mesajları gizle":"Mesajları göster"}</button>`}</section>`}
function skAdimlar(r){const d=skDurum(r),s=["yeni","ince","kapali"],i=s.indexOf(d),kim=id=>id?skIsim(id):"",kisa=v=>new Date(tms0(v)).toLocaleString("tr-TR",{timeZone:TRZ,day:"numeric",month:"short",hour:"2-digit",minute:"2-digit"});
  const alt=[r.ts?kisa(r.ts):"",r.incAt||r.incBy?[kim(r.incBy),r.incAt?kisa(r.incAt):""].filter(Boolean).join(", "):"",d==="kapali"?[kim(r.doneBy),r.doneAt?kisa(r.doneAt):""].filter(Boolean).join(", "):""];
  return `<ol class="syk-ad syk-${d}">${s.map((k,j)=>`<li class="${j<i?"gec":j===i?"simdi":""}"${j===i?' aria-current="step"':""}><b>${SK_DURUM[k]}</b><small>${esc(alt[j]||"")}</small></li>`).join("")}</ol>`}
function skKart(r){
  const b=skYukle(r),t=skTur(r),h=skHedef(r),bs=skBaslik(r),kap=skKapali(r),ince=skDurum(r)==="ince",sec=ADM.msecMod===r.id,ekipten=h&&skEkip(h),banli=h&&R.bans&&R.bans.has(h);
  const msjSil=(t==="k"||t==="u")&&r.cid&&(r.msgs||[]).some(m=>m.id&&!m.mod&&m.w!=="b"),icSil=(t==="p"&&!(b.ic&&!b.p))||(t==="c"&&!(b.ic&&!b.c)),fotoSil=t==="u"&&R.admin&&/foto/i.test(r.reason||"");
  const is=(a,ad,alt,cls)=>`<button type="button" class="syk-is ${cls||""}" data-adm="${a}:${r.id}"><b>${ad}</b><small>${alt}</small></button>`;
  const karar=sec?`<div class="adm-acts"><button class="btn syk-sil" data-adm="msil:${r.id}" id="msilGo" ${(ADM.msecSet&&ADM.msecSet.size)?"":"disabled"}>${(ADM.msecSet&&ADM.msecSet.size)?`Seçilen ${ADM.msecSet.size} mesajı sil`:"Mesaj seç"}</button><button class="btn line" data-adm="msecvaz:${r.id}">Vazgeç</button></div>`
    :kap?""
    :`<h4>Karar verince şikâyet kapanır</h4><div class="syk-isler">
      ${icSil?is("kaldir",t==="c"?"Yorumu kaldır":"İtirafı kaldır","Siteden silinir, geri gelmez","sil"):""}${msjSil?is("msec","Silinecek mesajları seç","Sadece seçtiğin mesajlar silinir","sil"):""}${fotoSil?is("foto","Perde fotoğrafını sil","Üye isterse yenisini yükler","sil"):""}
      ${h&&!ekipten&&!banli?is("ban","Üyeyi banla","Süreyi ve sebebi sonraki ekranda seçersin","sil"):""}
      ${is("bitir","Gerekeni yaptım, kapat","Uyardıysan ya da başka türlü çözdüysen")}${is("yoksay","Sorun yok, kapat","Kural ihlali bulmadıysan")}</div>
      <p class="syk-n">Kapanınca şikâyet edene sonuç bildirim olarak gider. Kimin şikâyet ettiği karşı tarafa söylenmez.</p>`;
  return `<div class="adm-rep syk-kart ${kap?"done":""}" data-skkart="${esc(r.id)}">
    ${skAdimlar(r)}
    ${sec?"":kap?`<div class="syk-ust"><p class="syk-sonuc">Sonuç: <b>${SK_SONUC[r.status]}</b></p><button type="button" class="btn line wide" data-adm="ac:${r.id}">Yeniden aç</button></div>`:ince?"":`<div class="syk-ust"><button type="button" class="btn wide" data-adm="al:${r.id}">İncelemeye al</button><p>Ekip, bu şikâyetle senin ilgilendiğini görür.</p></div>`}
    <section class="syk-b"><h4>Şikâyetin sebebi</h4><p class="syk-kisi"><b>${esc(r.reason||"Sebep yazılmamış")}</b>${skAcil(r)&&!kap?`<span class="syk-cip syk-acil">Acil, önce buna bak</span>`:""}</p>
      ${r.detay?`<p class="syk-n">Şikâyet edenin anlattığı:</p><p class="ym-alinti">${esc(r.detay)}</p>`:`<p class="syk-n">Şikâyet eden ayrıca bir şey yazmamış.</p>`}
      ${kap?"":`<p class="syk-n syk-ip">${skIpucu(r)}</p>`}</section>
    ${skIcerik(r,b)}${skKonusma(r)}
    ${sec?"":(h?skKisi(r,h,"hedef",b.oz):"")+(r.by?skKisi(r,r.by,"eden"):"")}
    ${sec?"":`<div class="syk-yaz">${r.by&&r.by!==R.uid?`<button type="button" class="dice" data-sksor="${esc(r.by)}">Şikâyet edene ne olduğunu sor</button>`:""}${h&&!ekipten?`<button type="button" class="dice" data-admdm="${esc(h)}">Şikâyet edilene yaz</button>`:""}</div>`}
    ${karar?`<section class="syk-b syk-karar">${karar}</section>`:""}</div>`}
const skSatir=r=>{const b=skBaslik(r);return `<button type="button" class="ym-is syk-sat" data-skac="${esc(r.id)}">${skCip(r)}<span class="ym-it"><b>${esc(b.tur)}: ${esc(r.reason||"Şikâyet")}</b><small>${skAcil(r)&&!skKapali(r)?"Acil · ":""}${esc(b.kim)} · ${skKapali(r)?SK_SONUC[r.status]+" · ":""}${relTime(tms0(r.ts))}</small></span><span class="ym-ok">›</span></button>`};
function skBagla(){const el=$("#adm");if(!el)return;
  el.querySelectorAll("[data-skac]").forEach(b=>b.onclick=()=>{ADM.skAc=b.dataset.skac;ADM.conv=b.dataset.skac;openAdminRemote();el.scrollTop=0});
  const g=el.querySelector("[data-skgeri]");if(g)g.onclick=()=>{ADM.skAc=null;ADM.msecMod=null;ADM.msecSet=null;openAdminRemote();el.scrollTop=0};
  el.querySelectorAll("[data-skuye]").forEach(b=>b.onclick=()=>yonetimKart(b.dataset.skuye));
  el.querySelectorAll("[data-sksor]").forEach(b=>b.onclick=()=>{const id=b.dataset.sksor,k=b.closest("[data-skkart]"),r=(R.reports||[]).find(x=>k&&x.id===k.dataset.skkart);if(!ADM.dmAc||!r)return;
    ADM.dmAc(id);const bs=skBaslik(r),m=`Merhaba, ${skHedef(r)?bs.kim+" hakkındaki":"gönderdiğin"} şikâyetini inceliyoruz. Ne olduğunu biraz anlatabilir misin?`;ADM.dmDraft=m;const i=$("#admEkIn");if(i&&!i.value)i.value=m})}
