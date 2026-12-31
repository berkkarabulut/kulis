/* ============ ŞİKÂYET KARTI (22 Aralık 2026) ============
   İstek (Berk): "şikâyetin ayrıntısı çok az. turuncu ne demek anlamadım. inceleniyor ve kapandı gibi statü verelim."
   - Her bilginin başında ne olduğu yazar; renk tek başına anlam taşımaz.
   23 Aralık 2026. İstek (Berk): "şikâyetin konusunu, açıklamasını anlayamıyoruz." Tek cümlelik özet, kendi anlatımı, kanıt.
   27 Aralık 2026: karar ve pencere karar.js'e taşındı. Burada üç panelin ortak okuduğu liste satırı, özet ve kanıt metinleri kaldı. */
const SK_SONUC={uyarildi:"Üye uyarıldı",kaldirildi:"İçerik kaldırıldı",banlandi:"Üye banlandı",kapandi:"Elle kapatıldı",yoksayildi:"Kural ihlali bulunmadı"};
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
  if(t==="b"&&!skHedef(r))return `${eden} “Bize anlat” ekranından yazdı, kimle ilgili olduğunu seçmedi.`;
  if(skAnlat(r))return `${eden}, ${kim} hakkında “Bize anlat” ekranından yazdı.`;
  if(r.yeniden)return `Yeni üye ${kim}, banlı birine benziyor.`;
  if(r.ekip){const ne=t==="c"?"yorumu":t==="p"?"itirafı":r.fk==="banner"?"kapağı":r.fk?"profil fotoğrafı":"profil yazısı";return skAnon(r)?`Düzenli kontrolde anonim yazılmış bir ${t==="c"?"yorum":"itiraf"} işaretlendi.`:`Düzenli kontrolde ${kim} adlı üyenin ${ne} işaretlendi.`}
  if(t==="p"||t==="c"){const ne=t==="c"?"yorumu":"itirafı";return skAnon(r)?`${eden}, anonim yazılmış bir ${ne} şikâyet etti.`:`${eden}, ${kim} adlı üyenin ${t==="c"?"yorumunu":"itirafını"} şikâyet etti.`}
  return `${eden}, ${kim} adlı üyeyi şikâyet etti.`}
const skKisa=(t,n)=>{t=String(t||"").replace(/\s+/g," ").trim();return t.length>n?t.slice(0,n-1).trim()+"…":t};
// listelerde iki satır: kim hakkında + sebep, altında şikâyet eden, konu ve kendi cümlesi
// açık işin hâli: listelerde satırın sonuna yazılır (üç panel de buradan okur)
const skHal=r=>skKapali(r)?"":r.yeniCevap?"Cevap geldi":r.silindi?"Silindi, karar bekliyor":r.kimde?r.kimde===R.uid?"Sana aktarıldı":skIsim(r.kimde)+" bakıyor":r.bekCevap?"Cevap bekleniyor":"";
const skListe=r=>{const x=skListe0(r),h=skHal(r);return h?{b:x.b,s:h+" · "+x.s}:x};
const skListe0=r=>skDikkat(r)?{b:skBaslik(r).kim,s:`${r.sayi||2} farklı kadın engelledi · Kimlerin engellediği görünmez`}:skTur(r)==="b"&&!skHedef(r)?{b:`${skIsim(r.by)} bize yazdı`,s:`Bize anlat${r.detay?` · “${skKisa(r.detay,70)}”`:""}`}:({b:`${skAnon(r)?"Anonim yazar":skBaslik(r).kim} hakkında: ${r.reason||"Sebep yazılmamış"}`,s:`${r.yeniden?"Kayıt kontrolü · ":r.ekip?"Düzenli kontrol · ":r.by?skIsim(r.by)+" şikâyet etti · ":""}${skKonu(r)}${r.detay?` · “${skKisa(r.detay,70)}”`:" · Açıklama yok"}`});
/* İçeriğin tamamı ve sunucudaki sayılar kart açılınca bir kez okunur */
function skYukle(r){ADM.skB=ADM.skB||{};if(ADM.skB[r.id])return ADM.skB[r.id];const b=ADM.skB[r.id]={};const t=skTur(r),[,pid]=String(r.key).split(":");
  const bitti=()=>krTazele();
  if((t==="p"||t==="c")&&pid&&KDB.sikayetIcerik)Promise.resolve(KDB.sikayetIcerik(pid,t==="c"?r.cid:null)).then(x=>{if(!x||!("p" in x))return;b.p=x.p&&x.p.t?x.p:null;b.c=x.c&&x.c.t?x.c:null;b.ic=true;bitti()}).catch(()=>{b.hata=true;bitti()});
  if(KDB.sikayetOzet)Promise.resolve(KDB.sikayetOzet(r.id)).then(o=>{if(o&&typeof o==="object"&&"istek" in o){b.oz=o;bitti()}}).catch(()=>{});
  return b}
const skSat=(a,b)=>b?`<div><dt>${a}</dt><dd>${b}</dd></div>`:"";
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
const skSatir=r=>{const l=skListe(r);return `<button type="button" class="ym-is syk-sat" data-skac="${esc(r.id)}">${skCip(r)}<span class="ym-it"><b>${skAcil(r)&&!skKapali(r)?`<span class="syk-kir">Acil</span> · `:""}${esc(l.b)}</b><small>${esc(l.s)}</small><small>${skKapali(r)?krSon(r)+" · ":""}${relTime(tms0(r.ts))}</small></span><span class="ym-ok">›</span></button>`};
function skBagla(){const el=$("#adm");if(el)el.querySelectorAll("[data-skac]").forEach(b=>b.onclick=()=>krAc(b.dataset.skac))}
