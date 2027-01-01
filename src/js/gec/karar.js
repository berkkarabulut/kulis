/* ============ KARAR PENCERELERİ (27 Aralık 2026) ============
   İstek (Berk): "canlı destekle şikâyet karışmasın, kapanınca aynı yere düşsün. Uyarı ya da ban şikâyeti kendiliğinden kapatsın.
   Sebep seçilince metin hazır gelsin, ceza alana ve şikâyet edene ayrı metin gitsin. Mesajı silince kapanmasın, banlansın mı diye sorsun."
   Eski panel, V1, V2 ve moderatör aynı pencereleri kullanır. Veriyi sunucu yazar (functions/karar.js, icerikKaldir, banla).
   krAc(rid): şikâyet ya da Bize anlat penceresi · krUye(id): üye bilgisi · krKarar(tür,o): uyar, ban, sil, kapat, aktar… · krDm…: canlı destek
   Pencereler .ym-ort sınıfındadır: geri tuşu, Esc ve "yazı varken sayfayı yenileme" koruması kendiliğinden çalışır. */
const KR_TEK=" Tekrarı hâlinde hesabınız kapatılabilir.";
// b: banlanana, u: uyarılana. Silinene giden metinler e12-kaldirma-sebebi.js içinde (akıştan silerken de kullanılır)
const KR_SEB={
taciz:{b:"Merhaba, başka bir üyemizi rahatsız eden davranışlarınız nedeniyle hesabınız {S} kapatıldı. Kulis'te istemediğini söyleyen ya da cevap vermeyen birine yazmaya devam etmek yasak.",u:"Merhaba, yazdıklarınız bir üyemizi rahatsız ettiği için uyarı aldınız. İstemediğini söyleyen ya da cevap vermeyen birine lütfen yeniden yazmayın."+KR_TEK},
tehdit:{b:"Merhaba, başka bir üyemize yönelik tehdit içeren ifadeleriniz nedeniyle hesabınız {S} kapatıldı. Kulis'te tehdit ve şantaj yasak.",u:"Merhaba, yazdıklarınızda tehdit sayılan ifadeler olduğu için uyarı aldınız. Kulis'te tehdit ve şantaj yasak."+KR_TEK},
cinsel:{b:"Merhaba, karşı tarafın isteği dışında cinsel içerik paylaştığınız için hesabınız {S} kapatıldı.",u:"Merhaba, karşı tarafın isteği dışında cinsel içerik paylaştığınız için uyarı aldınız. Lütfen istemeyen birine bu tür mesaj ya da fotoğraf göndermeyin."+KR_TEK},
ifsa:{b:"Merhaba, başka birinin kişisel bilgilerini izni olmadan paylaştığınız için hesabınız {S} kapatıldı.",u:"Merhaba, başka birinin kişisel bilgilerini izni olmadan paylaştığınız için uyarı aldınız. Ad, telefon, adres, okul ve iş yeri bilgisi paylaşmak yasak."+KR_TEK},
iletisim:{b:"Merhaba, uyarılara rağmen telefon numarası ya da sosyal medya hesabı paylaştığınız için hesabınız {S} kapatıldı.",u:"Merhaba, telefon numarası ya da sosyal medya hesabı paylaştığınız için uyarı aldınız. Kendi güvenliğiniz için bu bilgileri Kulis'te yazmayın."+KR_TEK},
hakaret:{b:"Merhaba, hakaret içeren ifadeleriniz nedeniyle hesabınız {S} kapatıldı. Kulis'te birbirimizle saygılı bir dille konuşuyoruz.",u:"Merhaba, yazdıklarınızda hakaret olduğu için uyarı aldınız. Anlaşamadığınız kişiyi engelleyebilirsiniz ama hakaret etmek yasak."+KR_TEK},
para:{b:"Merhaba, üyelerimizden para ya da kişisel bilgi istediğiniz için hesabınız {S} kapatıldı. Kulis'te para istemek yasak.",u:"Merhaba, bir üyemizden para ya da kişisel bilgi istediğiniz için uyarı aldınız. Kulis'te para istemek yasak."+KR_TEK},
sahte:{b:"Merhaba, hesabınızda başka birine ait bilgi ya da fotoğraf kullanıldığı için hesabınız {S} kapatıldı.",u:"Merhaba, profilinizde başka birine ait bilgi ya da fotoğraf olduğu için uyarı aldınız. Lütfen profilinizi kendi bilgilerinizle güncelleyin."+KR_TEK},
reklam:{b:"Merhaba, üyelerimize reklam ya da toplu mesaj gönderdiğiniz için hesabınız {S} kapatıldı.",u:"Merhaba, reklam ya da toplu mesaj gönderdiğiniz için uyarı aldınız. Kulis'te link, grup daveti ve satış paylaşımı yapmak yasak."+KR_TEK},
uyus:{b:"Merhaba, uyuşturucuya özendiren paylaşımlarınız nedeniyle hesabınız {S} kapatıldı.",u:"Merhaba, uyuşturucuya özendiren paylaşımınız nedeniyle uyarı aldınız. Bu tür içerikler Kulis'te yasak."+KR_TEK},
yas:{b:"Merhaba, Kulis'i sadece 18 yaşını doldurmuş kişiler kullanabiliyor. Bu nedenle hesabınız {S} kapatıldı. Bu konuda istisna yapamıyoruz.",u:"Merhaba, Kulis'i sadece 18 yaşını doldurmuş kişiler kullanabiliyor. Yaşınızla ilgili bir yanlışlık varsa lütfen bize yazın, birlikte düzeltelim."},
cocuk:{b:"Merhaba, çocuk güvenliği kurallarımıza aykırı davranışınız nedeniyle hesabınız {S} kapatıldı."},
diger:{b:"Merhaba, Topluluk Kuralları'mıza ve üyelerimizin güvenliğine aykırı davranışlarınız nedeniyle hesabınız {S} kapatıldı.",u:"Merhaba, Topluluk Kuralları'mıza uymayan bir davranışınız nedeniyle uyarı aldınız. Kuralları Ayarlar'dan okuyabilirsiniz, bundan sonra dikkat etmenizi rica ederiz."+KR_TEK}};
const KR_SURE={"1s":"1 saatliğine","12s":"12 saatliğine","1g":"1 günlüğüne","3g":"3 günlüğüne","1h":"1 haftalığına","1a":"1 aylığına","1y":"1 yıllığına",sinirsiz:"süresiz olarak"};
// manuel kapatma: [ad, şikâyet edene giden, ekip notu]
const KR_NAS={konus:["Üyelerle konuştum","şikâyetinizle ilgili görüşmeleri yaptık ve konuyu çözdük. Yeniden yaşarsanız bize yazmanız yeterli.","İki tarafla da konuşuldu, sorun çözüldü. Ceza verilmedi."],vaz:["Şikâyet eden vazgeçti","isteğiniz üzerine şikâyetinizi kapattık. Fikriniz değişirse yeniden şikâyet edebilirsiniz.","Şikâyet eden kendi isteğiyle vazgeçti, incelemeye devam edilmedi."],ayni:["Aynı konu zaten kapandı","bu konuyu daha önce inceleyip sonuçlandırdık. Yeniden yaşarsanız bize yazmanız yeterli.","Aynı konu önceki şikâyette karara bağlandı, tekrar işlem yapılmadı."],yok:["İçerik zaten silinmiş","şikâyetinizi inceledik, bildirdiğiniz içerik artık Kulis'te yer almıyor. Bildirdiğiniz için teşekkür ederiz.","İçerik biz bakmadan önce silinmiş, kaldırılacak bir şey kalmadı."],hesap:["Üyenin hesabı zaten kapalı","şikâyetinizi inceledik, bu konuda gereken daha önce yapılmıştı. Bildirdiğiniz için teşekkür ederiz.","Şikâyet edilen üyenin hesabı zaten kapalı, yeni işlem gerekmedi."],diger:["Başka bir yolla","şikâyetinizi inceledik ve sonuçlandırdık. Bildirdiğiniz için teşekkür ederiz.","Konu panel dışında çözüldü, burada ek işlem yapılmadı."]};
const KR_DNAS={coz:["Sorun çözüldü","talebinizi çözüldü olarak kapattık. Bize yazdığınız için teşekkür ederiz, başka bir şey olursa buradayız.","Üyenin sorunu çözüldü."],don:["Üye cevap vermedi","sizden cevap alamadığımız için görüşmeyi şimdilik kapattık. Sorun devam ederse tekrar yazmanız yeterli.","Üyeye yazıldı, cevap gelmedi."],not:["Öneri, not aldık","öneriniz için teşekkür ederiz, ekibimize ilettik.","Öneri ekibe iletildi."],mail:["Mail ile devam edilecek","konuya info@kulistr.com adresinden devam ediyoruz. Mail kutunuzu kontrol etmenizi rica ederiz.","Yazışma info@kulistr.com üzerinden sürüyor."],saygi:["Küfür ettiği için","bu şekilde devam edemediğimiz için görüşmeyi sonlandırdık. Daha sonra tekrar yazabilirsiniz.","Üye uyarıya rağmen küfür etti, görüşme sonlandırıldı."],diger:["Diğer","talebinizi inceledik ve kapattık. Başka bir konu olursa bize yazabilirsiniz.","Talep incelendi ve kapatıldı."]};
const KR_TUR={k:"Konuşma şikâyeti",p:"İtiraf şikâyeti",c:"Yorum şikâyeti",u:"Profil şikâyeti",b:"Bize anlat"};
const krX='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>';
const krSebAd=k=>k==="diger"?"Diğer":(KAL_SEBEP.find(x=>x[0]===k)||[])[1]||"";
const krKucuk=t=>t.charAt(0).toLocaleLowerCase("tr")+t.slice(1);
const krRep=id=>(R.reports||[]).find(r=>r.id===id)||(R.krEski||{})[id]||null;
const krZarar=r=>/zarar verme|intihar/i.test(r.reason||"");
const krOf=t=>/kanit/.test(t)?"Bu kayda yazışmaları ekli, kişi değiştirilemez.":/zaten|kapali/.test(t)?"Bu iş az önce başka biri tarafından kapatılmış.":/ekip$|: ekip/.test(t)?"Ekipten birine ceza verilemez.":/not-found|uye$/.test(t)?"Bu üyenin hesabı artık yok.":/yetki|permission/.test(t)?"Buna yetkin yok.":"Olmadı, tekrar dene. ("+t+")";
const krHata=e=>krOf(String(e&&(e.message||e.code)||"hata"));
const krDk=r=>Math.floor((Date.now()-tms0(r.ts))/6e4);
const krSure=dk=>dk<60?Math.max(1,dk)+" dk":dk<1440?Math.floor(dk/60)+" saat":Math.floor(dk/1440)+" gün";
// şikâyet edene giden metin: ceza söylenmez, sadece "gerekeni yaptık" (Berk, 27 Aralık 2026)
function krEdenM(t,r){const a=skAnlat(r);return imzaKoy(t==="yok"?(a?"Merhaba, bize yazdığınız konuyu inceledik, Topluluk Kuralları'mıza aykırı bir durum bulamadık.":"Merhaba, şikâyetinizi inceledik, Topluluk Kuralları'mıza aykırı bir durum bulamadık.")+" Rahatsız olduğunuz kişiyi profilinden engelleyebilirsiniz.":a?"Merhaba, bize yazdığınız konuyu inceledik ve gerekeni yaptık. Sizi yeniden rahatsız eden olursa hemen yazın, buradayız.":"Merhaba, şikâyetinizi inceledik ve gerekeni yaptık. Bildirdiğiniz için teşekkür ederiz.")}
const krKisi=id=>{const u=(R.usersRaw||[]).find(x=>x.id===id);return {u,ekip:skEkip(id),ban:!!(R.bans&&R.bans.has(id)),yok:!u&&!!R.usersEk}};
const krCeza=id=>{if(!id)return false;const k=krKisi(id);return !k.ekip&&!k.ban&&!k.yok};
const krDiger=r=>{const h=skHedef(r);return h?(R.reports||[]).filter(x=>x.id!==r.id&&x.target===h&&!skKapali(x)&&skAnlat(x)===skAnlat(r)):[]};

/* ---- pencere iskeleti: ciz() HTML döner, is[ad](değer, öğe) düğmeler, yaz[ad](değer) yazı kutuları ---- */
function krPen(o){R.krT=krTazele;const w=document.createElement("div");w.className="ym-ort kr-ort";document.body.appendChild(w);let son="";
  w._tur=o.tur;w._id=o.id;
  w._kapa=v=>{if(!w.isConnected)return;w.remove();if(o.kapandi)o.kapandi(v);krHaber()};
  w._ciz=()=>{const h=o.ciz();if(h===son)return;son=h;const p=w.querySelector(".kr-pg"),y=p?p.scrollTop:0,ac=[...w.querySelectorAll("details")].map(d=>d.open),f=document.activeElement&&w.contains(document.activeElement)?document.activeElement.dataset.krb||document.activeElement.id:null;
    w.innerHTML=h;const p2=w.querySelector(".kr-pg");if(p2)p2.scrollTop=y;[...w.querySelectorAll("details")].forEach((d,i)=>{if(ac[i])d.open=true});
    if(f){const e=[...w.querySelectorAll("[data-krb],[id]")].find(x=>x.dataset.krb===f||x.id===f);if(e)e.focus({preventScroll:true})}
    if(o.bagla)o.bagla(w)};
  w.onclick=e=>{if(e.target===w){if(!o.kilit||!o.kilit())w._kapa(null);return}if(e.target.closest("[data-ympv]")){w._kapa(null);return}
    const gb=e.target.closest("[data-krgor]");if(gb){zoomImg(gb.dataset.krgor);const z=[...document.querySelectorAll(".cf-scrim")].pop();if(z)z.style.zIndex=900;return}
    const b=e.target.closest("[data-krb]");if(!b||b.disabled)return;const i=b.dataset.krb.indexOf(":"),ad=i<0?b.dataset.krb:b.dataset.krb.slice(0,i);if(o.is[ad])o.is[ad](i<0?"":b.dataset.krb.slice(i+1),b)};
  w.oninput=e=>{const a=e.target.dataset.kry;if(a&&o.yaz&&o.yaz[a])o.yaz[a](e.target.value,w)};
  w._ciz();const d=w.querySelector(".kr-pn");if(d){d.tabIndex=-1;d.focus({preventScroll:true})}return w}
const krBas=(b,alt,ek)=>`<div class="kr-pb"><h2>${esc(b)}${alt?`<small>${esc(alt)}</small>`:""}</h2>${ek||""}<button type="button" class="kr-x" data-ympv aria-label="Kapat">${krX}</button></div>`;
const krBt=(is,ad,c,ek)=>`<button type="button" class="kr-bt ${c||""}" data-krb="${esc(is)}"${ek||""}>${esc(ad)}</button>`;
const krCip=(is,ad,on,ek)=>`<button type="button" class="kr-cp" data-krb="${esc(is)}" aria-pressed="${!!on}"${ek||""}>${esc(ad)}</button>`;
const krBol=(b,ic)=>`<div><p class="kr-h">${b}</p>${ic}</div>`;
// arkadaki listeler tazelensin (eski panel açıksa o, değilse V1/V2)
function krHaber(){if($("#adm.open")&&!document.activeElement.closest("#adm textarea"))openAdminRemote();else if($("#admYeni")&&!ADM.gom)ypHaber()}
function krTazele(){document.querySelectorAll(".kr-ort").forEach(w=>{if(["vaka","uye"].includes(w._tur))w._ciz()})}
const krKapat=tur=>document.querySelectorAll(".kr-ort").forEach(w=>{if(!tur||w._tur===tur)w._kapa(null)});

/* ---- şikâyet / Bize anlat penceresi ---- */
const krSilinmis=(r,m)=>!!m.mod||(r.silMids||[]).includes(m.id);
// silinecek içerik: {o: sunucuya giden, ne: "itirafınızı", ad: buton}. Mesajda seçilenler gerekir
function krSilNe(r,b,sec){const t=skTur(r),pid=String(r.key).split(":")[1],an=skAnon(r),h=skHedef(r);
  if(t==="p")return b.ic&&!b.p||r.silindi?null:{o:{tur:"itiraf",pid},ne:an?KAL_NE.anonItiraf:KAL_NE.itiraf,ad:"İtirafı sil"};
  if(t==="c")return !r.cid||b.ic&&!b.c||r.silindi?null:{o:{tur:"yorum",pid,cid:r.cid},ne:an?KAL_NE.anonYorum:KAL_NE.yorum,ad:"Yorumu sil"};
  if(t==="u"&&(/foto/i.test(r.reason||"")||r.konu===SIK_K.foto))return R.admin&&h&&!r.silindi?{o:{tur:"foto",uid:h},ne:KAL_NE.foto,ad:"Fotoğrafı sil"}:null;
  if((t==="k"||t==="u")&&r.cid&&(r.msgs||[]).some(m=>m.id&&m.w!=="b"&&!krSilinmis(r,m))){const n=sec.size;return{o:{tur:"mesaj",cid:r.cid,mids:[...sec]},ne:n>1?n+" mesajınızı":"bir mesajınızı",ad:n?n+" mesajı sil":"Mesajları sil",msj:1}}
  const u=krKisi(h).u;if(t==="u"&&!r.silindi&&u&&u.bio&&!skDikkat(r)&&!skAnlat(r)&&!r.yeniden&&(!r.konu||r.konu===SIK_K.yazi))return{o:{tur:"profil",uid:h},ne:KAL_NE.profil,ad:"Yazısını sil"};
  return null}
function krMesajlar(r,sec,acik){if(!(r.msgs||[]).length)return "";const kim=m=>m.w==="b"?skIsim(r.by):skIsim(r.target);
  return krBol("Kanıt: aralarındaki mesajlar",`<p class="kr-kc">${acik&&r.cid?"Kırmızı çerçeveliler işaretlenenler. Silmek istediklerine dokun.":"Solda şikâyet edilen, sağda yazan kişi."}</p><div class="kr-bl">${r.msgs.map(m=>{const sil=krSilinmis(r,m),o=m.w!=="b",isa=(r.sec||[]).includes(m.id)&&!sil,sc=sec.has(m.id),ok=acik&&r.cid&&o&&m.id&&!sil;
    const ic=sil?"Moderatör tarafından silindi":m.img?`<img src="${esc(m.img)}" alt="Gönderilen fotoğraf" loading="lazy">${m.t?esc(m.t):""}`:m.aud?`<audio controls preload="none" src="${esc(m.aud)}"></audio>`:esc(m.t||"");
    return `<div class="kr-bal ${o?"sol":"sag"}${isa?" isr":""}${sc?" sec":""}${sil?" sln":""}">${ok?`<button type="button" class="kr-bsec" data-krb="msj:${esc(m.id)}" aria-pressed="${sc}" aria-label="Silmek için seç: ${esc(skKisa(m.t||"fotoğraf ya da ses",60))}"></button>`:""}${ic}<small>${esc(kim(m))}${m.ts?", "+relTime(m.ts):""}${isa?", şikâyet eden işaretledi":""}</small></div>`}).join("")}</div>`)}
function krKisiKart(id,rol,r){const k=krKisi(id),n=(R.reports||[]).filter(x=>x.id!==r.id&&skHedef(x)===id&&!skAnlat(x)).length,g=k.u&&tms0(k.u.createdAt)?Math.floor((Date.now()-tms0(k.u.createdAt))/864e5):null;
  return `<button type="button" class="kr-kisi" data-krb="uye:${esc(id)}"><small>${rol}</small><b>${esc(skIsim(id))}</b><small>${k.yok?"Hesabı artık yok":k.ekip?"Kulis ekibinden":[k.ban?"Banlı":"",n?`hakkında ${n} şikâyet daha`:"",g===null?"":g?g+" gündür üye":"bugün üye oldu"].filter(Boolean).join(", ")}</small></button>`}
function krIpucu(r,h){const K=h?krKisi(h):{},yap=krCeza(h),kal=1440-krDk(r);
  return r.silindi?`${r.silindi}, üyeye haber gitti. ${yap&&!krZarar(r)?"Banlamak istersen banla, silmek yetiyorsa kapat.":"Başka işlem yoksa kapat."}`:krZarar(r)?"Bu kişi zor durumda olabilir. Önce ona yaz, ceza verme.":skTur(r)==="b"&&!h?krAra.get(r.id)?"Kiminle ilgili olduğuna bakıyoruz, birkaç saniye sürer.":"Kiminle ilgili olduğunu yazmamış. Önce ona sor. Adı öğrenince kişiyi seç, uyar ve banla açılır.":skDikkat(r)?"Otomatik ceza yok. İtiraflarına ve hakkındaki şikâyetlere bak. Rahatsız edici bir şey yoksa “Sorun yok” deyip kapat.":r.yeniden?"Aynı kişi olduğundan eminsen banla, emin değilsen “Sorun yok” deyip kapat.":r.ekip&&r.fk?"Otomatik kontrol bazen yanılır, önce fotoğrafa bak. Kurallara aykırıysa sil, normal bir fotoğrafsa “Sorun yok” de, yeniden görünür.":skAnlat(r)?(kal>0?"Ona dönmek için "+krSure(kal)+" kaldı. ":"24 saatlik sözümüzün süresi geçti, hemen dön. ")+"Uyarırsan ya da banlarsan konu kendiliğinden kapanır.":!h?"Yazan kişi anonim. İçeriği silince ona haber gider, adı sana görünmez.":K.yok?"Bu üyenin hesabı artık yok, manuel kapatabilirsin.":K.ekip?"Ekipten birine buradan ceza verilmez. Başka bir admine aktar.":K.ban?"Bu üye zaten banlı.":"Uyarır ya da banlarsan kendiliğinden kapanır. Silince banlansın mı diye sorar."}
function krGecmis(r){const z=v=>v?new Date(tms0(v)).toLocaleString("tr-TR",{timeZone:TRZ,day:"numeric",month:"short",hour:"2-digit",minute:"2-digit"}):"",kim=id=>id===R.uid?"Sen":skIsim(id),l=[[z(r.ts),r.by?skIsim(r.by)+(skAnlat(r)?" yazdı":" şikâyet etti"):"Sistem işaretledi"]];
  (r.hedefler||[]).forEach(x=>l.push([z(x.ts),`${kim(x.by)} ${x.eski?`kişiyi değiştirdi: ${skIsim(x.eski)} yerine ${skIsim(x.u)}`:`kişiyi seçti: ${skIsim(x.u)}`}`]));
  if(r.incBy)l.push([z(r.incAt),kim(r.incBy)+" ilgilenmeye başladı"]);(r.yaz||[]).forEach(m=>l.push([z(m.ts),m.k==="ekip"?`${kim(m.by)} ${m.kime==="hedef"?"yazan üyeye":"şikâyet edene"} yazdı`:"Üye cevap yazdı"]));
  if(r.kimde)l.push([z(r.aktarAt),`${kim(r.aktarBy)}, ${r.kimde===R.uid?"sana":skIsim(r.kimde)+" adlı admine"} aktardı`]);if(r.silindi)l.push(["",r.silindi]);if(skKapali(r))l.push([z(r.doneAt),`${kim(r.doneBy)} kapattı: ${krSon(r).toLocaleLowerCase("tr")}`]);
  return `<details><summary class="kr-h">Bugüne kadar ne yapıldı?</summary><ol class="kr-zm">${l.map(([a,b])=>`<li><span>${esc(a)}</span>${esc(b)}</li>`).join("")}</ol></details>`}
// Bize anlat: sunucu kişiyi bulduysa nereden bulduğu yazar; yanlışsa ekip değiştirir (functions/anlat-kisi.js, 29 Aralık 2026)
const krDegisir=r=>(skAnlat(r)||r.destek===true)&&!(r.msgs||[]).length&&!!r.by;
const krOto=r=>!r.oto?"":r.oto.y==="gor"?`${r.oto.n?`Eklediği görüntüdeki ${r.oto.n} mesaj`:"Eklediği görüntü"} bu kişiyle konuşmasında geçiyor, kendiliğinden seçildi.`:"Adını yazdığı için kendiliğinden seçildi.";
const krAra=new Map();
// kişi yazılmamış kayıt açılınca bir kez aranır (yeni kayıtta sunucu zaten bulmuş olur)
function krKisiAra(rid){const r=krRep(rid);if(!r||krAra.has(rid)||!skAnlat(r)||skHedef(r)||skKapali(r)||r.otoAt||r.hedefBy||!KDB.anlatKisiBul)return;
  krAra.set(rid,1);krTazele();Promise.resolve(KDB.anlatKisiBul(rid)).then(v=>{const x=krRep(rid);if(x&&v&&!skHedef(x)&&!skKapali(x))["target","oto","aday"].forEach(a=>{if(v[a])x[a]=v[a]})}).catch(()=>{}).then(()=>{krAra.set(rid,0);krTazele()})}
const krBagli=r=>{const d=(R.ekipList||[]).filter(x=>((R.dsEk||{})[x.id]||{}).bag===r.id);return [...krDiger(r).map(x=>[`vaka:${x.id}`,skListe(x).b,`${skAnlat(x)?"Bize anlat":"Şikâyet"}, ${relTime(tms0(x.ts))}`,"Açık"]),...d.map(x=>[`dm:${x.id}`,"Canlı destek yazışması",admName(x.id),cdDurum(x)==="kapali"?"Kapandı":"Açık"])]};
const krSat=([is,b,s,e])=>`<button type="button" class="kr-st" data-krb="${esc(is)}"><span><b>${esc(b)}</b><small>${esc(s)}</small></span><span class="kr-et">${esc(e)}</span></button>`;
function krVakaHTML(rid,S){const r=krRep(rid);
  if(!r)return `<section class="kr-pn" role="dialog" aria-modal="true" aria-label="Şikâyet">${krBas("Şikâyet","")}<div class="kr-pg"><p class="kr-kt">${S.yok?"Bu şikâyet bulunamadı.":"Yükleniyor…"}</p></div></section>`;
  const b=skYukle(r),kap=skKapali(r),h=skHedef(r),an=skAnlat(r),yap=krCeza(h),zar=krZarar(r),sil=krSilNe(r,b,S.sec),yaz=r.yaz||[],et=(t,c)=>`<span class="kr-et ${c||""}">${esc(t)}</span>`,is=[];
  const ek=(a,ad,c)=>is.push(krBt("karar:"+a,ad,c));
  if(!kap){
    if(an&&r.by)ek("cevap","Ona cevap yaz",yaz.length?"":"an");
    if(an&&!h&&r.by)ek("kisi","Kişiyi seç");
    if(zar)ek("destek","Destek mesajı gönder","an");
    if(!zar&&!an&&r.by&&!krKisi(r.by).yok&&(!r.detay||(skTur(r)==="k"&&!(r.msgs||[]).length)))ek("sor","Ne olduğunu sor",yaz.length?"":"an");
    if(yap&&!zar){if(kalSebepBul(r.reason)!=="cocuk"&&!r.silindi)ek("uyar","Üyeyi uyar");ek("ban","Banla","kc")}
    if(sil)ek("sil",sil.ad,zar?"":"kc");
    r.silindi?ek("yeter","Silmek yeterli, kapat"):ek("yok","Sorun yok");ek("manuel","Manuel kapat")}
  const kim=r.kimde&&!kap?(r.kimde===R.uid?", sana aktarıldı":", "+skIsim(r.kimde)+" bakıyor"):"",bg=krBagli(r),ic=skIcerik(r,b);
  const gid=kap?[r.hedefMetin&&[h?skIsim(h):"Yazan kişi",r.hedefMetin],r.silMetin&&[h?skIsim(h):"Yazan kişi",r.silMetin],r.edenMetin&&r.by&&!r.haberYok&&[skIsim(r.by),r.edenMetin]].filter(Boolean):[];
  return `<section class="kr-pn" role="dialog" aria-modal="true" aria-label="${esc(an?"Bize anlat":KR_TUR[skTur(r)]||"Şikâyet")}" data-krvaka="${esc(rid)}">
    ${krBas(an?"Bize anlat":skDikkat(r)?"Dikkat edilecek üye":r.ekip?"Düzenli kontrol":KR_TUR[skTur(r)]||"Şikâyet",relTime(tms0(r.ts))+kim,kap?"":krBt("karar:devret","Aktar","kk"))}
    <div class="kr-pg">
    ${kap?`<div class="kr-kt"><p class="kr-h">Sonuç: ${esc(krSon(r))}</p><p>${esc([r.doneBy?`Kapatan: ${r.doneBy===R.uid?"Sen":skIsim(r.doneBy)}${tms0(r.doneAt)?", "+relTime(tms0(r.doneAt)):""}.`:"",r.kapNas?r.kapNas+".":"",r.kapNot?"Not: "+r.kapNot:"",r.konusKapali?"İkisinin konuşması kapalı, birbirlerine yazamıyorlar.":"",r.haberYok?"Kimseye haber verilmedi.":""].filter(Boolean).join(" "))}</p></div>`:""}
    <div><p class="kr-cum">${skOzet(r)}</p><div class="kr-ets">${!kap&&skAcil(r)?et("Acil","kr-e1"):""}${an?et("Kadın üye","kr-e3"):r.reason?et(r.reason):""}${an?"":et(skKonu(r))}${b.oz&&b.oz.istek?et(`30 günde ${b.oz.istek} kişiye istek attı`):""}${b.oz&&b.oz.uyari?et(`${b.oz.uyari} uyarısı var`,"kr-e2"):""}</div></div>
    ${!kap&&r.silindi?`<div class="kr-kt ac"><b>${esc(r.silindi)}, üyeye haber gitti.</b>${r.konusKapali?" İkisi artık birbirine yazamıyor.":""} ${an?"Konu":"Şikâyet"} açık, kararını aşağıdan ver.</div>`:""}
    ${!kap&&r.kimde&&r.aktarNot?`<div class="kr-kt"><b>Aktarma notu:</b> ${esc(r.aktarNot)}</div>`:""}
    ${r.by||r.detay?krBol(r.by?esc(skIsim(r.by))+" ne diyor?":skDikkat(r)?"Neden burada?":"Neden işaretlendi?",r.detay?`<p class="kr-kt kr-det">“${esc(r.detay)}”</p>`:`<p class="kr-kt uy">Ne olduğunu yazmamış.${kap?"":" Karar vermeden önce ona sor."}</p>`):""}
    ${(r.gor||[]).length?krBol("Eklediği görüntüler",`<div class="kr-gor">${r.gor.slice(0,3).map((u,i)=>`<button type="button" class="ek-gor" data-krgor="${esc(u)}" aria-label="${i+1}. görüntüyü büyüt"><img src="${esc(u)}" alt="Üyenin eklediği ${i+1}. görüntü" loading="lazy"></button>`).join("")}</div>`):""}
    ${yaz.length?krBol("Yazışma",`<div class="kr-bl">${yaz.map(m=>`<div class="kr-bal ${m.k==="ekip"?"sag":"sol"}">${esc(m.t)}<small>${m.k==="ekip"?`Kulis Destek Ekibi (${esc(m.by===R.uid?"sen":skIsim(m.by))})`:m.k==="hedef"&&!h?"Yazan kişi":esc(skIsim(m.k==="hedef"?h:r.by))}, ${relTime(m.ts)}</small></div>`).join("")}</div>${!kap&&r.bekCevap?`<p class="kr-kc" style="margin-top:8px">Cevabını bekliyoruz. Gelince telefonuna bildirim düşer.</p>`:""}`):""}
    ${krMesajlar(r,S.sec,!kap)}${ic?`<div class="kr-kanit">${ic}</div>`:""}
    ${h||r.by?krBol("Üyeler",`<div class="kr-ik">${h?krKisiKart(h,an?"Hakkında yazılan":r.by?"Şikâyet edilen":"Üye",r):""}${r.by?krKisiKart(r.by,an?"Yazan":"Şikâyet eden",r):""}</div>${h&&r.oto?`<p class="kr-kc" style="margin-top:9px">${esc(krOto(r))}</p>`:""}${h&&!kap&&krDegisir(r)?`<div style="margin-top:9px">${krBt("karar:kisi","Kişiyi değiştir","kk")}</div>`:""}`):""}
    ${bg.length?krBol("Bununla ilgili diğer işler",`<div class="kr-lst">${bg.map(krSat).join("")}</div>`):""}
    ${gid.length?krBol("Kime ne gitti?",`<div class="kr-bl">${gid.map(([k,t])=>`<div class="kr-bn"><small>Kime: ${esc(k)}</small><p>${esc(t)}</p></div>`).join("")}</div>`):""}
    ${krGecmis(r)}</div>
    <div class="kr-pa">${kap?krBt("yenidenAc","Yeniden aç"):`<p class="kr-ip">${esc(krIpucu(r,h))}</p><div class="kr-krl">${is.join("")}</div>`}</div></section>`}
function krAc(rid){if(!rid)return;document.querySelectorAll(".kr-ort").forEach(w=>{if(w._tur==="vaka"||w._tur==="sonuc")w._kapa(null)});krBasla();
  const S={sec:new Set(),yok:false};
  if(!krRep(rid)&&KDB.sikayetOku)KDB.sikayetOku(rid).then(r=>{if(r)(R.krEski=R.krEski||{})[rid]=r;else S.yok=true;krTazele();krKisiAra(rid)}).catch(()=>{S.yok=true;krTazele()});
  const w=krPen({tur:"vaka",id:rid,ciz:()=>krVakaHTML(rid,S),bagla:w=>w.querySelectorAll("[data-skfoto]").forEach(b=>b.onclick=()=>uyeFotoAc(b.dataset.skfoto)),is:{
    msj:id=>{S.sec.has(id)?S.sec.delete(id):S.sec.add(id);w._ciz()},uye:id=>krUye(id,rid),vaka:id=>krAc(id),dm:id=>{w._kapa(null);krDmAc(id)},
    yenidenAc:async(_,b)=>{b.disabled=true;try{await KDB.sikayetIslem("ac",{rid});const r=krRep(rid);if(r){r.status="inceleniyor";["silindi","edenMetin","kapNas","kapNot","haberYok","doneBy","doneAt"].forEach(k=>delete r[k])}toast("Yeniden açıldı");w._ciz();krKisiAra(rid)}catch(e){b.disabled=false;toast(krHata(e))}},
    karar:a=>{const r=krRep(rid);if(!r)return;const b=skYukle(r);
      if(a==="sil"){const n=krSilNe(r,b,S.sec);if(!n)return;if(n.msj&&!S.sec.size){(r.sec||[]).forEach(id=>{const m=r.msgs.find(x=>x.id===id);if(m&&m.w!=="b"&&!krSilinmis(r,m))S.sec.add(id)});w._ciz();if(!S.sec.size){toast("Önce silinecek mesajlara dokun");const k=w.querySelector(".kr-bsec");if(k)k.scrollIntoView({block:"center"});return}}
        krKarar("sil",{rid,sil:krSilNe(r,b,S.sec)}).then(v=>{if(!v)return;S.sec.clear();w._ciz();krBanSor(rid,v.sebep)});return}
      krKarar(a,{rid,uye:skHedef(r)}).then(v=>{if(!v)return;if(skKapali(r)){w._kapa(null);krSonuc(rid,v)}else w._ciz()})}}});krKisiAra(rid);return w}
// silince: "X banlansın mı?" Çarpı: şikâyet açık kalır, listede "Silindi, karar bekliyor" yazar
function krBanSor(rid,seb){const r=krRep(rid);if(!r)return;const h=skHedef(r),y=krCeza(h)&&!krZarar(r),an=skAnlat(r);
  const kapat=async b=>{b.disabled=true;try{const m=r.by?krEdenM("yeter",r):"";await KDB.sikayetIslem("kapat",{rid,sonuc:"kaldirildi",metin:m});Object.assign(r,{status:"kaldirildi",doneBy:R.uid,doneAt:Date.now(),edenMetin:m||null});w._kapa(null);krKapat("vaka");krSonuc(rid,{})}catch(e){b.disabled=false;toast(krHata(e))}};
  const w=krPen({tur:"soru",ciz:()=>`<section class="kr-pn k3" role="alertdialog" aria-modal="true" aria-label="${y?"Banlansın mı?":"Kapatalım mı?"}">${krBas(r.silindi||"Silindi",(h&&y?skIsim(h)+" adlı üyeye":"Yazan kişiye")+" sebebiyle haber gitti."+(r.konusKapali?" İkisinin konuşması da kapandı.":""))}
    <div class="kr-pg" style="gap:6px"><p class="kr-cum">${y?esc(skIsim(h))+" banlansın mı?":"Kapatalım mı?"}</p><p class="kr-kc">${r.by?`Kapanınca ${an?"yazan üyeye":"şikâyet edene"} haber gider.`:"Kapanınca kimseye bildirim gitmez."}</p></div>
    <div class="kr-pa"><div class="kr-sr">${y?krBt("kapat","Hayır, kapat")+krBt("ban","Evet, banla","kr"):krBt("kal","Açık kalsın")+krBt("kapat","Kapat","an")}</div></div></section>`,
    is:{kapat:(_,b)=>kapat(b),kal:()=>w._kapa(null),ban:()=>{w._kapa(null);krKarar("ban",{rid,uye:h,seb}).then(v=>{if(v){krKapat("vaka");krSonuc(rid,v)}})}}})}
// kapandıktan sonra: kime ne gitti, sıradaki
function krSonuc(rid,v){const r=krRep(rid);if(!r)return;const an=skAnlat(r),h=skHedef(r),l=(R.reports||[]).filter(x=>!skKapali(x)&&skAnlat(x)===an).sort((a,b)=>skAcil(b)-skAcil(a)||tms0(a.ts)-tms0(b.ts)),s=l[0];
  const gid=[v.hedefMetin&&[h?skIsim(h):"Yazan kişi",v.hedefMetin],r.by&&r.edenMetin&&[skIsim(r.by),r.edenMetin]].filter(Boolean);
  const w=krPen({tur:"sonuc",ciz:()=>`<section class="kr-pn k3" role="dialog" aria-modal="true" aria-label="Kapandı">${krBas(an?"Konu kapandı":"Şikâyet kapandı",krSon(r)+(v.diger?`, ${v.diger} şikâyet daha kapandı`:""))}
    <div class="kr-pg">${gid.length?krBol("Kime ne gitti?",`<div class="kr-bl">${gid.map(([k,t])=>`<div class="kr-bn"><small>Kime: ${esc(k)}</small><p>${esc(t)}</p></div>`).join("")}</div>`):`<p class="kr-kt">Kimseye bildirim gitmedi.</p>`}</div>
    <div class="kr-pa"><div class="kr-sr">${krBt("tamam","Tamam",s?"":"an")}${s?krBt("sira",an?"Sıradaki konu":"Sıradaki şikâyet","an"):""}</div></div></section>`,is:{tamam:()=>w._kapa(null),sira:()=>krAc(s.id)}})}

/* ---- üye bilgisi ---- */
function krUye(id,rid){let uy=null;
  const ciz=()=>{const k=krKisi(id),u=k.u||{},ad=skIsim(id),hk=(R.reports||[]).filter(x=>skHedef(x)===id&&!skAnlat(x)),gn=(R.reports||[]).filter(x=>x.by===id&&!skAnlat(x)),son=Math.max(tms0(u.lastSeen),tms0(u.createdAt)),sat=(a,b)=>`<div class="kr-sat"><span>${a}</span><b>${esc(b)}</b></div>`;
    const dm=(R.ekipList||[]).find(x=>x.id===id),is=[...hk,...(R.reports||[]).filter(x=>x.by===id)].filter((x,i,l)=>l.indexOf(x)===i&&!(skAnlat(x)&&skHedef(x)===id&&x.by!==id)).slice(0,12).map(x=>[`vaka:${x.id}`,skListe(x).b,`${skAnlat(x)?"Bize anlat":"Şikâyet"}, ${relTime(tms0(x.ts))}`,skKapali(x)?krSon(x):"Açık"]);if(dm)is.push([`dm:${id}`,"Canlı destek yazışması",relTime(cdMs(dm.lastAt)),cdDurum(dm)==="kapali"?"Kapandı":"Açık"]);
    const itr=(R.posts||[]).filter(p=>p.uid===id&&!p.anon&&p.t).slice(0,3);
    return `<section class="kr-pn k3" role="dialog" aria-modal="true" aria-label="Üye bilgisi" data-kruye="${esc(id)}">${krBas(ad,k.yok?"Hesabı artık yok":[u.g,tms0(u.createdAt)?Math.floor((Date.now()-tms0(u.createdAt))/864e5)+" gündür üye":""].filter(Boolean).join(", "))}
      <div class="kr-pg"><div class="kr-lst">${k.yok?sat("Durumu","Hesabını sildi"):sat("Durumu",k.ban?`Banlı${banKalan(id)?", "+banKalan(id):""}`:k.ekip?"Kulis ekibinden":"Hesabı açık")+(son?sat("Son girişi",relTime(son)):"")}${sat("Aldığı uyarı",uy===null?"…":uy?uy+" uyarı":"Yok")}${sat("Hakkındaki şikâyet",hk.length?hk.length+" şikâyet":"Yok")}${sat("Gönderdiği şikâyet",gn.length?String(gn.length):"Yok")}</div>
      ${itr.length?`<details><summary class="kr-h">Son itirafları (${itr.length})</summary><div class="kr-bl">${itr.map(p=>`<p class="kr-kt">${esc(p.t)}</p>`).join("")}</div></details>`:""}
      ${is.length?krBol("Bu üyenin işleri",`<div class="kr-lst">${is.map(krSat).join("")}</div>`):""}</div>
      <div class="kr-pa">${krCeza(id)?`<div class="kr-sr">${krBt("uyar","Uyar")}${krBt("ban","Banla","kc")}</div>`:`<p class="kr-ip">${k.ekip?"Ekipten birine buradan ceza verilmez.":k.ban?"Banı “Banlı üyeler” ekranından kaldırabilirsin.":"Yapılacak bir işlem yok."}</p>`}</div></section>`};
  const ver=t=>{const r=rid&&krRep(rid),bu=r&&!skKapali(r)&&skHedef(r)===id;w._kapa(null);krKarar(t,bu?{rid,uye:id}:{uye:id}).then(v=>{if(v&&bu){krKapat("vaka");krSonuc(rid,v)}})};
  const w=krPen({tur:"uye",id,ciz,is:{uyar:()=>ver("uyar"),ban:()=>ver("ban"),vaka:x=>{w._kapa(null);krAc(x)},dm:x=>{w._kapa(null);krKapat("vaka");krDmAc(x)}}});
  Promise.resolve(KDB.sikayetIslem&&KDB.sikayetIslem("uye",{uid:id})).then(x=>{uy=x&&x.uyari||0}).catch(()=>{uy=0}).then(()=>{if(w.isConnected)w._ciz()});return w}

/* ---- karar penceresi ---- */
// o: {rid, uye, seb, sil, dm}. Onaylanınca {sebep, hedefMetin, diger}, vazgeçilirse null döner
function krKarar(t,o){return new Promise(bitti=>{o=o||{};
  const r=o.rid?krRep(o.rid):null,h=o.uye||(r&&skHedef(r)),an=r&&skAnlat(r),eB=!!(r&&r.by),ad=h?skIsim(h):"Yazan kişi",kos=["ban","uyar","sil"].includes(t),yz=["sor","cevap","destek"].includes(t),dg=r&&["ban","uyar"].includes(t)?krDiger(r):[];
  const k={seb:o.seb&&KR_SEB[o.seb]?o.seb:r&&kalSebepBul(r.reason)||"diger",sure:null,a:"",b:"",not:"",nas:null,hab:true,eng:false,hep:false,adm:null,kimi:null,ara:"",el:false,mesgul:false};
  if(t==="uyar"&&k.seb==="cocuk")k.seb="diger";if(t==="ban"&&(k.seb==="yas"||k.seb==="cocuk"))k.sure="sinirsiz";
  const oto=()=>t==="ban"?k.seb?imzaKoy(KR_SEB[k.seb].b.replace("{S}",KR_SURE[k.sure]||"[süre]")):"":t==="uyar"?k.seb?imzaKoy(KR_SEB[k.seb].u):"":t==="sil"?kalMetin(k.seb,o.sil&&o.sil.ne):k.a;
  if(kos)k.a=oto();if(eB&&t!=="manuel")k.b=krEdenM(t,r);
  if(t==="sor")k.a=imzaKoy(`Merhaba, ${h?skIsim(h)+" hakkındaki ":""}şikâyetinizi inceliyoruz. Sizi doğru anlamak istiyoruz. Ne olduğunu ve ne zaman olduğunu biraz daha detaylı anlatabilir misiniz?`);
  if(t==="cevap")k.a=imzaKoy(!h?"Merhaba, bunu yaşadığınız için üzgünüz, yazmanız iyi oldu. İnceleyebilmemiz için o kişinin takma adını yazar mısınız? Bize yazdığınızı karşı tarafa söylemeyiz.":/tehdit|şantaj/i.test(r.reason+" "+(r.detay||""))?"Merhaba, yaşadığınız şey ciddi, yazmanız iyi oldu. Konuyu öncelikli inceliyoruz. Yazışmaları silmeyin. Savcılığa ya da polise de başvurabilirsiniz. Tehlikedeyseniz lütfen hemen 112'yi arayın. Bize yazdığınızı karşı tarafa söylemeyiz.":"Merhaba, bunu yaşadığınız için üzgünüz. Yazdıklarınızı okuduk ve konuyu inceliyoruz. Bize yazdığınızı karşı tarafa söylemeyiz. Eklemek istediğiniz bir şey varsa buraya yazabilirsiniz.");
  if(t==="destek")k.a=imzaKoy("Merhaba, yazdıklarınızı okuduk, yaşadıklarınız çok ağır geliyor olmalı. Şu an güvende misiniz? Tehlikedeyseniz lütfen hemen 112'yi arayın ve yanınıza güvendiğiniz birini çağırın. İsterseniz buraya yazın, okuyoruz.");
  if(t==="devret")k.not="Buna sen bakar mısın?";
  if(t==="kapat"){k.nas="coz";k.a=imzaKoy("Merhaba, "+KR_DNAS.coz[1]);k.not=KR_DNAS.coz[2]}
  if(t==="cevir"){k.seb="taciz";k.not=(ADM.dmMsgs||[]).filter(m=>!m.staff&&m.t).map(m=>m.t).join(" ").slice(0,500)}
  const nl=t==="manuel"?KR_NAS:t==="kapat"?KR_DNAS:null,n10=s=>imzasiz(s).length<10;
  const bas={ban:h?`${ad} banlansın mı?`:"Üyeyi banla",uyar:"Üyeyi uyar",sil:o.sil?o.sil.ad:"Sil",yok:"Sorun yok, kapat",yeter:"Silmek yeterli, kapat",manuel:"Manuel kapat",sor:"Ne olduğunu sor",cevap:"Ona cevap yaz",destek:"Destek mesajı gönder",devret:"Başka admine aktar",kapat:"Yazışmayı kapat",cevir:"Şikâyete çevir",kisi:"Kiminle ilgili?"}[t];
  const eksik=()=>{const bG=eB&&(["ban","uyar","yok","yeter"].includes(t)||(t==="manuel"&&k.hab)),bE=bG&&n10(k.b)?(an?"Yazana metin yaz":"Şikâyet edene metin yaz"):"";
    if(t==="devret")return k.adm?"":"Admin seç";if(t==="cevir"||t==="kisi")return k.kimi?"":"Üyeyi seç";if(t==="manuel")return !k.nas?"Nasıl çözüldü, seç":k.not.trim().length<10?"Not yaz":bE;if(t==="kapat")return k.hab&&n10(k.a)?"Üyeye metin yaz":"";
    if(t==="yok"||t==="yeter")return bE;if(kos&&!k.seb)return "Sebep seç";if(t==="ban"&&!k.sure)return "Süre seç";if(n10(k.a))return "Metni yaz";return bE};
  const okAd=()=>({ban:"Banla ve gönder",uyar:"Uyar ve gönder",sil:"Sil ve gönder",yok:eB?"Kapat ve haber ver":"Kapat",yeter:eB?"Kapat ve haber ver":"Kapat",manuel:eB&&k.hab?"Kapat ve haber ver":"Kapat",sor:"Gönder",cevap:"Gönder",destek:"Gönder",devret:"Aktar",kapat:k.hab?"Kapat ve haber ver":"Kapat",cevir:"Şikâyet oluştur",kisi:"Bu kişi"})[t];
  const etk=(id,b,s,rows,deg,ad2,max)=>`<label class="kr-lb" for="${id}"><span class="kr-etk">${esc(b)}<small id="${id}S">${esc(s)}</small></span><textarea id="${id}" class="ym-ban-t" rows="${rows}" maxlength="${max||500}" data-kry="${ad2}">${esc(deg)}</textarea></label>`;
  const sw=(is,on,b,s)=>`<button type="button" role="switch" class="kr-sw" aria-checked="${!!on}" data-krb="${is}"><span><b>${esc(b)}</b><small>${esc(s)}</small></span><i></i></button>`;
  const aSag=()=>kos?!k.seb?"sebep seçince hazır gelir":k.el?"sen düzelttin":k.seb==="diger"?"genel metin geldi, istersen düzelt":"sebebe göre hazır geldi":"değiştirebilirsin";
  const bul=()=>{const q=lowTR(k.ara.trim()),me=t==="cevir"?o.dm:r&&r.by;let l=(R.usersRaw||[]).filter(u=>u.id!==me&&u.n&&!skEkip(u.id)&&!(t==="kisi"&&u.id===h));
    // yazıda adı kelime olarak geçenler, sonra yazanın son yazıştıkları. Kelimenin içinde geçen ad sayılmaz ("ısrarla" içindeki "sra" gibi)
    if(!q){const dz=s=>" "+lowTR(String(s)).replace(/[^\p{L}\p{N}]+/gu," ").trim()+" ",m=dz(k.not+" "+(r&&r.detay||"")+" "+((r&&r.yaz)||[]).filter(x=>x.k==="eden").map(x=>x.t).join(" ")),g=l.filter(u=>u.n.length>2&&dz(u.n).trim()&&m.includes(dz(u.n))),a=(t==="kisi"&&r&&r.aday||[]).map(id=>l.find(u=>u.id===id)).filter(u=>u&&!g.includes(u));l=[...g,...a]}else l=l.filter(u=>lowTR(u.n).includes(q)).sort((a,b)=>lowTR(b.n).startsWith(q)-lowTR(a.n).startsWith(q));return l.slice(0,8)};
  const kisiL=()=>{const l=bul();return l.length?l.map(u=>krCip("kimi:"+u.id,u.n,k.kimi===u.id)).join(""):`<p class="kr-kc">${k.ara.trim()?"Bu adla üye bulunamadı.":"Takma adını yazmaya başla."}</p>`};
  const ekL=()=>{const l=KR_EK.l;if(!l)return `<p class="kr-kc">${KR_EK.hata?"Ekip listesi alınamadı, pencereyi kapatıp yeniden aç.":"Ekip yükleniyor…"}</p>`;const on=o.dm?((R.dsEk||{})[o.dm]||{}).kimde:r&&r.kimde;return l.length?l.map(x=>`<button type="button" class="kr-kisi${k.adm===x.uid?" sec":""}" data-krb="adm:${esc(x.uid)}" aria-pressed="${k.adm===x.uid}"><b>${esc(x.n)}</b><small>${esc(x.rol)}${on===x.uid?", şu an onda":""}</small></button>`).join(""):`<p class="kr-kc">Ekipte senden başka kimse yok.</p>`};
  const dip=()=>t==="sil"?`${an?"Konu":"Şikâyet"} henüz kapanmaz, silince banlansın mı diye sorulur.`:t==="devret"?"Herkes bu işi görmeye ve bakmaya devam eder. Seçtiğin kişinin telefonuna bildirim gider.":kos&&eB?`Kimin şikâyet ettiği karşı tarafa yazılmaz. ${an?"Konu":"Şikâyet"} gönderince kendiliğinden kapanır.`:kos&&r?"Gönderince kendiliğinden kapanır.":t==="ban"?"Ban süresince giriş yapsa da hiçbir şey okuyamaz, yazamaz. Kayıtlı maili varsa süresiz banda bu metin mail olarak da gider.":yz?"Cevabı bu pencereye düşer, canlı desteğe karışmaz.":t==="cevir"?"Yazışma canlı destekte açık kalır, şikâyet ayrı ekranda takip edilir.":(t==="yok"||t==="yeter")&&!eB?"Şikâyet eden olmadığı için kimseye bildirim gitmez.":t==="kisi"?h?`Şu an ${ad} seçili. Değiştirince uyar ve banla yeni seçtiğin kişiye gider.`:(r.aday||[]).length&&!k.ara?"Yukarıdakiler son yazıştığı kişiler. Seçince uyar ve banla açılır.":"Seçince uyar ve banla açılır.":"";
  const ciz=()=>{const e=eksik(),bGor=eB&&(["ban","uyar","yok","yeter"].includes(t)||(t==="manuel"&&k.hab));return `<section class="kr-pn k2" role="dialog" aria-modal="true" aria-label="${esc(bas)}" data-krkarar="${t}">${krBas(bas,o.dm?admName(o.dm):yz?(t==="destek"?ad:skIsim(r.by)):t==="ban"?"":kos?ad:r?skListe(r).b:"")}
    <div class="kr-pg">
    ${t==="devret"?krBol("Kime aktarılsın?",`<div class="kr-bl" id="krEkip">${ekL()}</div>`):""}
    ${t==="cevir"||t==="kisi"?krBol(t==="cevir"?"Kimin hakkında?":"Üyeyi seç",`<input class="kr-in" id="krAra" data-kry="ara" placeholder="Takma ad" autocomplete="off" aria-label="Takma ad ara" value="${esc(k.ara)}"><div class="kr-cip" id="krKisi" style="margin-top:9px">${kisiL()}</div>`):""}
    ${t==="ban"?krBol("Ne kadar süre?",`<div class="kr-cip" role="group" aria-label="Ban süresi">${BAN_SURE.map(([q,n])=>krCip("sure:"+q,n,k.sure===q,` data-bsure="${q}"`)).join("")}</div>`):""}
    ${kos||t==="cevir"?krBol("Sebep",`<div class="kr-cip" role="group" aria-label="Sebep">${KAL_SEBEP.filter(([q])=>!(t==="uyar"&&q==="cocuk")).map(([q])=>krCip("seb:"+q,krSebAd(q),k.seb===q,` data-bseb="${q}"`)).join("")}</div>`):""}
    ${nl?krBol("Nasıl çözüldü?",`<div class="kr-cip">${Object.entries(nl).map(([q,x])=>krCip("nas:"+q,x[0],k.nas===q)).join("")}</div>`):""}
    ${["manuel","devret","kapat","cevir"].includes(t)?etk("krNot",t==="cevir"?"Ne oldu?":t==="devret"?"Not":"Ekip notu",t==="cevir"?"üyenin yazdığı, düzeltebilirsin":t==="devret"?"istersen":t==="manuel"&&!k.nas?"seçince hazır gelir":"hazır geldi, üyeler görmez",t==="cevir"?4:2,k.not,"not",t==="cevir"?500:300):""}
    ${kos||yz||(t==="kapat"&&k.hab)?etk("ymBanT",t==="ban"?"Banlanan kişiye gidecek":t==="uyar"?"Uyarılan kişiye gidecek":t==="sil"?"Yazan kişiye gidecek":"Üyeye gidecek",aSag(),7,k.a,"a"):""}
    ${(t==="manuel"&&eB)||t==="kapat"?sw("hab",k.hab,t==="kapat"?"Üyeye haber ver":"Şikâyet edene haber ver","Kapatırsan hiçbir bildirim gitmez."):""}
    ${bGor?etk("krEden",an?"Yazan üyeye gidecek":"Şikâyet edene gidecek",skIsim(r.by),6,k.b,"b"):""}
    ${t==="sil"&&o.sil&&o.sil.msj&&r&&r.by&&h?sw("eng",k.eng,"İkisinin konuşmasını da kapat","Kapalıysa mesajlar silinir ama birbirlerine yazmaya devam edebilirler."):""}
    ${dg.length?sw("hep",k.hep,`Hakkındaki diğer ${dg.length} şikâyeti de kapat`,"Onları şikâyet edenlere de aynı haber gider."):""}
    ${dip()?`<p class="kr-kc">${esc(dip())}</p>`:""}</div>
    <div class="kr-pa"><div class="kr-sr"><button type="button" class="kr-bt" style="flex:0 1 120px" data-ympv>Vazgeç</button><button type="button" class="kr-bt ${t==="ban"||t==="sil"?"kr":"an"}" data-krb="ok" data-ympok${e||k.mesgul?" disabled":""}>${esc(k.mesgul?"Gönderiliyor…":e||okAd())}</button></div></div></section>`};
  const ok2=()=>{const b=w.querySelector("[data-ympok]"),e=eksik();b.disabled=!!e||k.mesgul;b.textContent=k.mesgul?"Gönderiliyor…":e||okAd()};
  async function uygula(){if(eksik()||k.mesgul)return;k.mesgul=true;ok2();const a=imzaKoy(k.a),b=imzaKoy(k.b),kapali=(st,ek)=>{if(r)Object.assign(r,{status:st,doneBy:R.uid,doneAt:Date.now(),edenMetin:eB&&k.hab?b:null},ek||{});if(k.hep)dg.forEach(x=>{x.status=st;x.doneBy=R.uid;x.doneAt=Date.now()})};
    try{let v={sebep:k.seb},ts="";
      if(t==="ban"){const et=k.seb==="diger"?"Topluluk Kuralları'na uymuyor":krSebAd(k.seb);await KDB.ban(h,et,a,k.sure);if(R.bans&&R.bans.add)R.bans.add(h);
        const s=(BAN_SURE.find(x=>x[0]===k.sure)||[])[1];
        if(r){const c=await KDB.sikayetIslem("kapat",{rid:r.id,sonuc:"banlandi",metin:b,hepsi:k.hep}).catch(e=>{throw new Error("üye banlandı ama şikâyet kapanmadı, manuel kapat")});v.diger=c&&c.diger||0;kapali("banlandi",{hedefMetin:a})}else ts=`${ad} banlandı (${s})`;v.hedefMetin=a}
      else if(t==="uyar"){const c=await KDB.sikayetIslem("uyar",r?{rid:r.id,sebep:krSebAd(k.seb),metin:a,...(eB?{eden:b}:{}),hepsi:k.hep}:{uid:h,sebep:krSebAd(k.seb),metin:a});v.diger=c&&c.diger||0;v.hedefMetin=a;if(r)kapali("uyarildi",{hedefMetin:a});else ts=`${ad} uyarıldı, bildirimi gitti`}
      else if(t==="sil"){const c=await KDB.icerikKaldir({...o.sil.o,rid:r.id,...(k.eng?{engelle:true}:{})},{sebep:k.seb,metin:a});const n=o.sil.msj?o.sil.o.mids.length+" mesaj silindi":{itiraf:"İtiraf silindi",yorum:"Yorum silindi",foto:"Fotoğraf silindi",profil:"Profil yazısı silindi"}[o.sil.o.tur];
        Object.assign(r,{silindi:r.silindi?r.silindi+", "+krKucuk(n):n,status:"inceleniyor",konusKapali:r.konusKapali||k.eng,silMetin:a});if(o.sil.msj)r.silMids=[...(r.silMids||[]),...o.sil.o.mids];else if(ADM.skB)delete ADM.skB[r.id];if(c&&c.yok)ts="İçerik zaten silinmiş"}
      else if(t==="yok"||t==="yeter"){const st=t==="yok"?"yoksayildi":"kaldirildi";await KDB.sikayetIslem("kapat",{rid:r.id,sonuc:st,...(eB?{metin:b}:{})});kapali(st)}
      else if(t==="manuel"){const nas=KR_NAS[k.nas][0];await KDB.sikayetIslem("kapat",{rid:r.id,sonuc:"kapandi",haber:k.hab,nas,not:k.not.trim(),...(eB&&k.hab?{metin:b}:{})});kapali("kapandi",{kapNas:nas,kapNot:k.not.trim(),haberYok:eB&&!k.hab})}
      else if(yz){const kime=t==="destek"?"hedef":"eden";await KDB.sikayetIslem("yaz",{rid:r.id,kime,metin:a});r.yaz=[...(r.yaz||[]),{k:"ekip",kime,by:R.uid,t:a,ts:Date.now()}];r.bekCevap=true;r.yeniCevap=false;r.status="inceleniyor";ts="Üyeye gönderildi"}
      else if(t==="devret"){await KDB.sikayetIslem("aktar",{...(o.dm?{dm:o.dm}:{rid:r.id}),kime:k.adm,not:k.not.trim()});const al={kimde:k.adm,aktarNot:k.not.trim(),aktarBy:R.uid,aktarAt:Date.now()};if(o.dm)(R.dsEk=R.dsEk||{})[o.dm]={...((R.dsEk||{})[o.dm]||{}),...al};else Object.assign(r,al);ts=`${(KR_EK.l.find(x=>x.uid===k.adm)||{}).n||"Admin"} adlı kişiye bildirim gitti`}
      else if(t==="kapat"){await KDB.sikayetIslem("dmkapat",{uid:o.dm,haber:k.hab,metin:a,nas:KR_DNAS[k.nas][0],not:k.not.trim(),rol:R.admin?"Yönetici":"Moderatör"});const th=(R.ekipList||[]).find(x=>x.id===o.dm);if(th)th.durum="kapali";(R.dsEk=R.dsEk||{})[o.dm]={...((R.dsEk||{})[o.dm]||{}),kapNas:KR_DNAS[k.nas][0],kapNot:k.not.trim(),kapBy:R.uid};ts=k.hab?"Yazışma kapandı, üyeye bildirim gitti":"Yazışma kapandı, kimseye bildirim gitmedi"}
      else if(t==="cevir"){const c=await KDB.sikayetIslem("cevir",{uid:o.dm,kimi:k.kimi,sebep:krSebAd(k.seb),detay:k.not.trim()});(R.dsEk=R.dsEk||{})[o.dm]={...((R.dsEk||{})[o.dm]||{}),bag:c&&c.rid};ts="Şikâyetler ekranına düştü"}
      else if(t==="kisi"){await KDB.sikayetIslem("hedef",{rid:r.id,uid:k.kimi});r.hedefler=[...(r.hedefler||[]),{by:R.uid,u:k.kimi,eski:h||null,ts:Date.now()}];r.target=k.kimi;r.hedefBy=R.uid;delete r.oto;ts=skIsim(k.kimi)+" seçildi"}
      if(ts)toast(ts);son=v;w._kapa(v)}
    catch(e){k.mesgul=false;ok2();toast(/^üye banlandı ama/.test(e.message||"")?"Olmadı: "+e.message:krHata(e))}}
  let son=null;
  const w=krPen({tur:"karar",ciz,kilit:()=>k.el||k.mesgul,kapandi:()=>bitti(son),
    is:{ok:uygula,sure:q=>{const e=KR_SURE[k.sure]||"[süre]";k.sure=q;k.a=k.el?k.a.replace(e,KR_SURE[q]):oto();w._ciz()},seb:q=>{k.seb=q;if(kos){k.el=false;k.a=oto()}w._ciz()},
      nas:q=>{k.nas=q;const x=nl[q];k.not=x[2];if(t==="kapat")k.a=imzaKoy("Merhaba, "+x[1]);else k.b=eB?imzaKoy("Merhaba, "+(an?x[1].replace(/şikâyetinizle/g,"konunuzla").replace(/şikâyetinizi/g,"yazdığınız konuyu"):x[1])):"";w._ciz()},
      hab:()=>{k.hab=!k.hab;w._ciz()},eng:()=>{k.eng=!k.eng;w._ciz()},hep:()=>{k.hep=!k.hep;w._ciz()},adm:q=>{k.adm=q;w._ciz()},kimi:q=>{k.kimi=q;w._ciz()}},
    yaz:{a:v=>{k.a=v;k.el=true;const s=w.querySelector("#ymBanTS");if(s)s.textContent=aSag();ok2()},b:v=>{k.b=v;ok2()},not:v=>{k.not=v;ok2()},ara:v=>{k.ara=v;const x=w.querySelector("#krKisi");if(x)x.innerHTML=kisiL()}}});
  if(t==="devret")krEkipYukle().then(()=>{if(w.isConnected)w._ciz()});})}
const KR_EK={l:null,at:0,hata:false};
async function krEkipYukle(){if(KR_EK.l&&Date.now()-KR_EK.at<5*6e4)return;try{KR_EK.l=(await KDB.sikayetIslem("ekip",{})).l||[];KR_EK.at=Date.now();KR_EK.hata=false}catch(e){KR_EK.hata=true}}

/* ---- canlı destek ---- */
// ekip notları (kimde, hangi şikâyete bağlı, neden kapandı) üyenin okuyamadığı destekEkip belgesinden gelir
function krBasla(){if(R.dsEkD||!KDB.destekEkipDinle)return;R.dsEkD=true;KDB.destekEkipDinle(o=>{R.dsEk=o;if($("#adm.open")&&ADM.tab==="destek"&&!(ADM.dm&&document.activeElement&&document.activeElement.id==="admEkIn"))openAdminRemote()})}
function krDmAc(uid){if($("#admYeni"))ypGomAc("destek",{dm:uid});else{ADM.tab="destek";openAdminRemote();if(ADM.dmAc)ADM.dmAc(uid)}}
const krDmEk=uid=>(R.dsEk||{})[uid]||{};
const krKimde=e=>e.kimde?e.kimde===R.uid?"Sana aktarıldı":skIsim(e.kimde)+" bakıyor":"";
// Kaldırılan yazısına itiraz eden üyenin ne yazdığı (1 Ocak 2027). Sunucudan bir kez okunur; gelince sadece kutu değişir, yarım cevap ve odak bozulmaz.
// Destek balonundan yazanda da son 7 günde kaldırılan yazısı varsa çıkar; yoksa kutu hiç görünmez.
const krKalItz=uid=>!!krDmEk(uid).itiraz,krKalVar=(uid,th)=>!!th.id&&(!krKalItz(uid)||/^Kaldırılan/.test(th.neden||"")),krKalK=(uid,th)=>uid+":"+(krKalItz(uid)?"i"+(krDmEk(uid).itirazN||cdMs(th.ozetAt)||""):"d"+Math.floor((cdMs(th.lastAt)||0)/36e5)),KR_KAL={};
const KR_KALAD={itiraf:"itirafı",yorum:"yorumu",mesaj:"mesajı",foto:"gerçek fotoğrafı",astro:"astroloğa sorusu",profil:"hakkında yazısı"};
function krKalIc(uid,th){const x=KR_KAL[krKalK(uid,th)],itz=krKalItz(uid);if(!itz&&!(x&&x.tur))return "";
  if(!x||x.yuk)return `<p class="muted">Kaldırılan yazısı yükleniyor…</p>`;
  if(x.hata)return `<p>Kaldırılan yazısı okunamadı.</p><button type="button" class="kr-bt kk" data-krkal>Tekrar dene</button>`;
  if(!x.tur)return `<p class="muted">Kaldırılan yazısı burada açılamıyor.${R.admin?" Bildirimi silinmiş olabilir.":" Gerekirse bir yöneticiye aktar."}</p>`;
  const ad=x.soru?"cevabı (Günün sorusu)":(x.anon?"anonim ":"")+(KR_KALAD[x.tur]||"yazısı");
  return `<p><b>${itz?"Kaldırılan":"Son kaldırılan"} ${esc(ad)}</b></p>${x.metin?`<blockquote>${esc(x.metin)}</blockquote>`:`<p class="muted">${x.tur==="foto"?"Fotoğraf silindiği için gösterilemiyor.":/^Çocuk/.test(x.sebep)?"Çocuk güvenliği sebebiyle kaldırılan yazı burada gösterilmez.":"Yazısı kayıtta yok."}</p>`}<small>${x.sebep?`Sebep: ${esc(x.sebep)}. `:""}${x.ts?`Kaldırıldı: ${esc(new Date(x.ts).toLocaleString("tr-TR",{day:"numeric",month:"long",hour:"2-digit",minute:"2-digit"}))}`:""}</small>`}
function krKalYukle(uid){const bul=()=>(R.ekipList||[]).find(x=>x.id===uid)||{},th=bul();if(!krKalVar(uid,th))return;const k=krKalK(uid,th),ciz=()=>{const e=$("#krKal"),t=bul();if(e&&ADM.dm===uid&&krKalVar(uid,t)){e.innerHTML=krKalIc(uid,t);bag()}},
  bag=()=>{const b=$("#krKal [data-krkal]");if(b)b.onclick=()=>{delete KR_KAL[k];krKalYukle(uid);ciz()}};bag();
  if(KR_KAL[k])return;KR_KAL[k]={yuk:true};KDB.sikayetIslem("kalan",{uid}).then(r=>{KR_KAL[k]=r&&typeof r==="object"?r:{yok:true}}).catch(()=>{KR_KAL[k]={hata:true}}).then(ciz)}
function krDmHTML(uid,th){const e=krDmEk(uid),oz=Array.isArray(th.ozet)?th.ozet:[],kap=cdDurum(th)==="kapali",r=e.bag&&krRep(e.bag);
  const neden=e.itiraz?`${th.neden||"Kaldırılan içeriğine itiraz etti"}. Bildirimdeki “Desteğe yaz” ile doğrudan bize yazdı.`:th.neden?th.neden+".":oz.length?"Asistan çözemedi, bize aktarıldı.":"Üye ekibe yazdı.";
  const ilk=oz.find(m=>m.k==="u"),et=cdEtk(uid),ac=!!ADM.krAc;
  // üstte tek sıra buton, altında kısa bilgi. Uzunu "Tamamını gör" ile açılır ki yer yazışmaya kalsın.
  return `<div class="kr-dm"><div class="kr-dmb"><button type="button" class="kr-bt kk" data-krdm="uye">Üye bilgisi</button>${kap?"":`<button type="button" class="kr-bt kk" data-krdm="devret">Aktar</button>${e.bag?"":`<button type="button" class="kr-bt kk" data-krdm="cevir">Şikâyete çevir</button>`}`}<button type="button" class="kr-bt kk" data-cdetac aria-expanded="${!!ADM.etkAc}">${et.length?"Etiket: "+esc(et.join(", ")):"Etiket ekle"}</button>${e.bag?`<button type="button" class="kr-bt kk" data-krdm="bag:${esc(e.bag)}">Bahse konu şikâyeti gör${r?": "+esc(skKisa(skListe(r).b,44)):""}</button>`:""}</div>
    ${ADM.etkAc?`<div class="kr-etk-p">${cdEtkDmHTML(uid)}</div>`:""}
    <div class="kr-dmk${ac?" ac":""}" id="krBil"><button type="button" class="kr-tum" data-krbil aria-expanded="${ac}">${ac?"Kısalt":"Tamamını gör"}</button>${krKalVar(uid,th)?`<div class="kr-kal" id="krKal">${krKalIc(uid,th)}</div>`:""}<p class="kr-ned"><b>Neden burada?</b> ${esc(neden)}</p>${e.kimde?`<p><b>${esc(krKimde(e))}.</b>${e.aktarNot?` Not: ${esc(e.aktarNot)}`:""}</p>`:""}${kap&&(e.kapNas||e.kapNot)?`<p><b>Sonuç: ${esc(e.kapNas||"Kapandı")}.</b>${e.kapBy?` Kapatan: ${esc(e.kapBy===R.uid?"Sen":skIsim(e.kapBy))}.`:""}${e.kapNot?` Not: ${esc(e.kapNot)}`:""}</p>`:""}${ilk?`<p class="kr-ilk"><b>Asistana ilk sorusu:</b> ${esc(ilk.t)}</p>`:""}${oz.length?`<div class="cd-ozet"><b>Asistanla konuşması (${oz.length} mesaj)</b>${oz.map(m=>`<p class="${m.k==="u"?"u":""}"><b>${m.k==="u"?esc(admName(uid)):"Asistan"}:</b> ${esc(m.t)}</p>`).join("")}</div>`:""}</div></div>`}
function krDmBagla(el){if(ADM.dm)krKalYukle(ADM.dm);
  const bl=el.querySelector("[data-krbil]");if(bl)bl.onclick=()=>{ADM.krAc=!ADM.krAc;const k=$("#krBil");k.classList.toggle("ac",ADM.krAc);k.scrollTop=0;bl.textContent=ADM.krAc?"Kısalt":"Tamamını gör";bl.setAttribute("aria-expanded",ADM.krAc)};
  const ea=el.querySelector("[data-cdetac]");if(ea)ea.onclick=()=>{ADM.etkAc=!ADM.etkAc;openAdminRemote()};
  el.querySelectorAll("[data-krdm]").forEach(b=>b.onclick=()=>{const[a,id]=b.dataset.krdm.split(":"),uid=ADM.dm;if(a==="bag")krAc(id);else if(a==="uye")krUye(uid);else krKarar(a,{dm:uid}).then(v=>{if(v)openAdminRemote()})})}
function krDmKapat(uid){return krKarar("kapat",{dm:uid}).then(v=>{if(!v)return false;ADM.dm=null;try{KDB.stopEkipMsgs()}catch(e){}openAdminRemote();return true})}

/* ---- kapananlar: şikâyet, Bize anlat ve canlı destek aynı listede ---- */
const krSon=r=>r.status==="kapandi"&&!r.kapNas?"Gereken yapıldı":SK_SONUC[r.status]||"Kapandı";
function krKapananlar(f,ara){const l=[...(R.reports||[]).filter(skKapali).map(r=>{const s=skListe(r);return {tur:skAnlat(r)?"a":"s",rep:r.id,ts:tms0(r.doneAt)||tms0(r.ts),b:s.b,s:`${skAnlat(r)?"Bize anlat":skDikkat(r)?"Dikkat listesi":"Şikâyet"}${r.doneBy?`, kapatan: ${r.doneBy===R.uid?"sen":skIsim(r.doneBy)}`:""}${r.kapNot?`. Not: ${r.kapNot}`:""}`,son:krSon(r)}}),
    ...(R.ekipList||[]).filter(x=>cdDurum(x)==="kapali").map(x=>{const e=krDmEk(x.id);return {tur:"d",dm:x.id,ts:cdMs(x.kapAt)||cdMs(x.lastAt)||0,b:admName(x.id),s:`Canlı destek${e.kapBy||x.kapBy?`, kapatan: ${(e.kapBy||x.kapBy)===R.uid?"sen":skIsim(e.kapBy||x.kapBy)}`:""}${e.kapNot?`. Not: ${e.kapNot}`:""}`,son:e.kapNas||"Çözüldü"}})].sort((a,b)=>b.ts-a.ts);
  const q=lowTR(String(ara||"").trim());return {l:l.filter(x=>(!f||f==="hepsi"||x.tur===f)&&(!q||lowTR(x.b+" "+x.s+" "+x.son).includes(q))),say:{hepsi:l.length,s:l.filter(x=>x.tur==="s").length,d:l.filter(x=>x.tur==="d").length,a:l.filter(x=>x.tur==="a").length}}}
const KR_KF=[["hepsi","Hepsi"],["s","Şikâyet"],["d","Canlı destek"],["a","Bize anlat"]];
function krKapananHTML(){krBasla();const k=krKapananlar(ADM.kpf,ADM.kpq),n=ADM.kpHep?300:40;
  return `<p class="hint ym-ac">Kapanan şikâyetler, Bize anlat konuları ve canlı destek yazışmaları burada. Dokununca açılır, istersen yeniden açabilirsin.</p>
    <div class="au-chips ym-chips">${KR_KF.map(([a,b])=>`<button class="c" data-krkf="${a}" aria-pressed="${(ADM.kpf||"hepsi")===a}">${b} <span>${k.say[a]}</span></button>`).join("")}</div>
    <input type="search" class="city-search" id="krKq" placeholder="Takma ad ya da not ara" aria-label="Kapananlarda ara" autocomplete="off" value="${esc(ADM.kpq||"")}">
    <div id="krKl" style="margin-top:10px">${krKapananL(k.l,n)}</div>`}
const krKapananL=(l,n)=>l.length?l.slice(0,n).map(x=>`<button type="button" class="ym-is syk-sat" data-krkp="${x.rep?"rep:"+esc(x.rep):"dm:"+esc(x.dm)}"><span class="ym-it"><b>${esc(x.b)}</b><small>${esc(x.s)}</small><small>${x.ts?relTime(x.ts):""}</small></span><span class="kr-et">${esc(x.son)}</span></button>`).join("")+(l.length>n?`<button type="button" class="adm-geri" data-krhep>Hepsini göster (${l.length})</button>`:""):`<p class="muted" style="padding:18px 4px">Burada kapanan iş yok.</p>`;
function krKapananBagla(){const el=$("#adm");if(!el)return;const kp=()=>{el.querySelectorAll("[data-krkp]").forEach(b=>b.onclick=()=>{const[a,id]=b.dataset.krkp.split(":");a==="rep"?krAc(id):ADM.dmAc&&ADM.dmAc(id)});const h=el.querySelector("[data-krhep]");if(h)h.onclick=()=>{ADM.kpHep=1;openAdminRemote()}};kp();
  el.querySelectorAll("[data-krkf]").forEach(b=>b.onclick=()=>{ADM.kpf=b.dataset.krkf;openAdminRemote()});const q=$("#krKq");if(q)q.oninput=()=>{ADM.kpq=q.value;$("#krKl").innerHTML=krKapananL(krKapananlar(ADM.kpf,ADM.kpq).l,ADM.kpHep?300:40);kp()}}
// eski adıyla çağıran yerler (üye listesi, yönetim kartı, hazır cevaplar, V1 ve V2) aynı pencereyi açar. Banlanırsa true döner
async function admBanPencere(id,hazir){const v=await krKarar("ban",{uye:id,seb:kalSebepBul(hazir)});return !!v}
