/* ============ ŞİKÂYET ============ */
/* 23 Aralık 2026. İstek (Berk): "şikâyetin konusunu, açıklamasını anlayamıyoruz; eden kişi neyi şikâyet ettiğini yazsın, en az kaç kelime ayarla."
   Üç soru: sebebi, neyi (konu), ne oldu. Üçü de zorunlu. Açıklama en az 5 kelime, "Diğer" seçilirse 10 kelime.
   Şikâyet edilen itiraf, yorum ve kişi pencere AÇILIRKEN sabitlenir: yazarken araya yorum girerse başka yorum gitmesin.
   Sunucu kuralı açıklamayı zorunlu tutmaz (eski sürümdeki üyenin şikâyeti kaybolmasın); şartı bu pencere koyar. */
const SIK_KELIME=5,SIK_KELIME_DIGER=10;
// anlamlı kelime sayısı: tek harf, "aaaa" ve ikiden fazla tekrarlanan aynı kelime sayılmaz
function sikKelime(t){const g={};let n=0;(String(t||"").toLocaleLowerCase("tr").match(/[\p{L}\p{N}]{2,}/gu)||[]).forEach(k=>{if(/^(.)\1+$/u.test(k))return;g[k]=(g[k]||0)+1;if(g[k]<=2)n++});return n}
const SIK_SEBEP=["Taciz veya rahatsız etme","Tehdit veya şantaj","Cinsel içerik","Başkasını ifşa ediyor","Hakaret veya nefret söylemi","Para veya kişisel bilgi istiyor","Sahte hesap veya dolandırıcılık","Spam veya reklam","18 yaşından küçük olabilir","Çocuk istismarı","Diğer"];
const SIK_ORNEK={"Taciz veya rahatsız etme":"Örnek: Cevap vermediğim hâlde üç gündür arka arkaya yazıyor.","Tehdit veya şantaj":"Örnek: Fotoğraf atmazsam kim olduğumu herkese söyleyeceğini yazdı.","Cinsel içerik":"Örnek: İstemediğimi söylediğim hâlde cinsel mesaj atmaya devam ediyor.","Başkasını ifşa ediyor":"Örnek: Yorumda arkadaşımın adını ve oturduğu semti yazmış.","Hakaret veya nefret söylemi":"Örnek: İtirafımın altına bana küfür eden bir yorum yazdı.","Para veya kişisel bilgi istiyor":"Örnek: İkinci mesajında IBAN atıp borç para istedi.","Sahte hesap veya dolandırıcılık":"Örnek: Profilindeki fotoğraf ünlü birine ait, başkası gibi davranıyor.","Spam veya reklam":"Örnek: Herkese aynı Telegram grubunun reklamını yapıyor.","18 yaşından küçük olabilir":"Örnek: Lise ikinci sınıfta okuduğunu kendisi yazdı.","Diğer":"Örnek: Ne yaptı, nerede yaptı ve sizi neden rahatsız etti, sırayla anlatın."};
const SIK_ILK=["Taciz veya rahatsız etme","Tehdit veya şantaj","Cinsel içerik","Çocuk istismarı","Para veya kişisel bilgi istiyor","Hakaret veya nefret söylemi","Başkasını ifşa ediyor","Sahte hesap veya dolandırıcılık"];// ilk bakışta görünenler, gerisi "Diğer sebepler"in altında
const SIK_IC={geri:'<path d="m15 18-6-6 6-6"/>',tik:'<path d="M20 6 9 17l-5-5"/>',engel:'<circle cx="12" cy="12" r="9"/><path d="m5.600 5.600 12.800 12.800"/>'};
const sikIc=(k,w=20,c=2)=>`<svg viewBox="0 0 24 24" width="${w}" height="${w}" fill="none" stroke="currentColor" stroke-width="${c}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${SIK_IC[k]}</svg>`;
// 29 Aralık 2026 (Berk: "şikâyet ve bana anlat kısımlarını da güzelleştirebilirsin"): tek uzun pencere yerine üç kısa adım: sebep, hangi mesaj ya da neyi, anlatma.
// Yarım kalan şikâyet yarım saat durur: ekran görüntüsü almaya gidip dönünce ya da pencere yanlışlıkla kapanınca baştan yazılmaz.
let SIK_T=null;
const sikSat=(at,v,on,ad)=>`<button type="button" class="sk2-sat" ${at}="${esc(v)}" aria-pressed="${!!on}"><span>${esc(ad||v)}</span><i>${sikIc("tik",15,3)}</i></button>`;
// gönderildikten sonraki yol: [başlık, açıklama, ok | simdi | son]
const sikYol=l=>`<ol class="sk2-yol">${l.map(([b,s,d])=>`<li class="${d}"><i>${d==="ok"?sikIc("tik",15,3):""}</i><span><b>${esc(b)}</b><small>${esc(s)}</small></span></li>`).join("")}</ol>`;
const sikNeden=e=>hataNeden(e).replace("İnternetini ","İnternetinizi ").replace("denedin,","denediniz,").replace("Oturumun ","Oturumunuz ").replace(/dene\.$/,"deneyin.");
const sikSimdi=()=>"Bugün "+new Date().toLocaleTimeString("tr-TR",{hour:"2-digit",minute:"2-digit"});
function sikPencere(o){
  const uye=o.uye,ad=uye&&U[uye]?U[uye].n:"",konular=o.konular||[],msj=o.mesajlar||[],neVar=konular.length>1&&!o.konu;
  const eski=SIK_T&&SIK_T.key===o.key&&SIK_T.b===R.uid&&Date.now()-SIK_T.t<18e5?SIK_T.s:null;
  const s=eski||{adim:"sebep",konu:o.konu||(konular.length===1?konular[0]:""),sebep:"",det:"",sec:new Set(),it:null,gor:[],hepsi:false,ne:msj.length?"mesaj":"konu"};SIK_T={key:o.key,s,t:Date.now(),b:R.uid};
  const adimlar=["sebep",...(neVar?["ne"]:[]),"anlat"],alt=()=>s.sebep==="Diğer"?SIK_KELIME_DIGER:SIK_KELIME;
  if(!adimlar.includes(s.adim))s.adim="sebep";
  openSheet(`<div class="sk2" id="skIc"></div>`);const ic=()=>$("#skIc"),q=x=>ic().querySelectorAll(x);
  const uyar=t=>{const u=$("#skUyar");if(!u)return;u.hidden=!t;u.textContent=t||"";if(t)u.scrollIntoView({block:"nearest"})};
  const kim=o.alinti?`<p class="sk2-alt">${o.alintiAd}</p><blockquote class="sk2-al">${esc(o.alinti)}</blockquote>`:ad?`<p class="sk2-alt"><b>${esc(ad)}</b> adlı üyeyi şikâyet ediyorsunuz.</p>`:"";
  const govde={
    sebep:()=>{const l=s.hepsi||(s.sebep&&!SIK_ILK.includes(s.sebep))?[...SIK_ILK,...SIK_SEBEP.filter(x=>!SIK_ILK.includes(x))]:SIK_ILK;
      return [`<h2>Sizi ne rahatsız etti?</h2>${kim}`,`<div class="sk2-liste" role="group" aria-label="Sebep">${l.map(r=>sikSat("data-rs",r,r===s.sebep)).join("")}</div>${l===SIK_ILK?`<button type="button" class="sk2-dahasi" id="skHepsi">Diğer sebepler</button>`:""}`,
        `<button type="button" class="btn wide" id="skDevam">Devam</button>`]},
    ne:()=>s.ne==="mesaj"?[`<h2>Hangi mesajlar?</h2><p class="sk2-alt">Rahatsız olduğunuz mesajlara dokunun. Seçmeden de geçebilirsiniz.</p>`,mesajHTML(),
        `<p class="sk2-say" id="skSec" aria-live="polite">${secYazi()}</p><button type="button" class="btn wide" id="skDevam">Devam</button><button type="button" class="btn line wide" id="skBaska">Mesajla ilgili değil</button>`]
      :[`<h2>Neyi şikâyet ediyorsunuz?</h2>`,`<div class="sk2-liste" role="group" aria-label="Konu">${konular.filter(k=>!msj.length||k!==SIK_K.medya).map(k=>sikSat("data-sk",k,k===s.konu)).join("")}</div><div id="skEk">${itirafHTML()}</div>`,`<button type="button" class="btn wide" id="skDevam">Devam</button>`],
    anlat:()=>[`<h2><label for="skDet">Ne oldu, anlatın</label></h2><p class="sk2-alt">Ne yaptı ve ne zaman oldu? Birkaç cümle yeter.</p>`,
      `<textarea id="skDet" rows="5" maxlength="500" placeholder="${esc(SIK_ORNEK[s.sebep]||"Ne yaptı ya da ne yazdı?")}" aria-describedby="skSay">${esc(s.det)}</textarea><p class="sk2-yeter" id="skSay" aria-live="polite"></p>
       <p class="warn" id="skUyar" role="alert" hidden></p><div id="skGor"></div>
       <dl class="sk2-ozet"><div><dt>Sebep</dt><dd>${esc(s.sebep)}</dd></div>${s.konu&&neVar?`<div><dt>Konu</dt><dd>${esc(s.konu)}</dd></div>`:""}${s.sec.size?`<div><dt>Seçilen</dt><dd>${s.sec.size} mesaj</dd></div>`:""}</dl><p class="sk2-not">24 saat içinde bakarız. Kimin şikâyet ettiğini karşı tarafa söylemeyiz.${o.mesajGider?" Aranızdaki son mesajlar da ekibe gider.":""} Acil bir tehlike varsa 112'yi arayın.</p>`,
      `<button type="button" class="btn wide" id="rpGo">Şikâyeti gönder</button>`]};
  const secYazi=()=>s.sec.size?`${s.sec.size} mesaj seçildi`:"Mesaj seçilmedi";
  function mesajHTML(){let son="";return `<div class="sk2-msj">${msj.slice(-12).map(m=>{const t=m.ts?new Date(m.ts):null,g=t?t.toLocaleDateString("tr-TR",{day:"numeric",month:"long"}):"",a=g&&g!==son?`<p class="sk2-gun">${g}</p>`:"";son=g||son;
    return `${a}<button type="button" class="sk2-m" data-skm="${esc(m.id)}" aria-pressed="${s.sec.has(m.id)}"><i>${sikIc("tik",15,3)}</i><span>${m.kind==="img"?"Fotoğraf":m.kind==="voice"?"Ses kaydı":esc(String(m.t||"").slice(0,220))}${t?`<small>${t.toLocaleTimeString("tr-TR",{hour:"2-digit",minute:"2-digit"})}</small>`:""}</span></button>`}).join("")}</div>`}
  function itirafHTML(){if(s.konu!==SIK_K.itiraf)return "";const l=(o.itiraflar||[]).slice(0,6);
    return l.length?`<p class="sk2-ip">Hangi itirafı? Dokunup seçin.</p><div class="sk2-liste">${l.map(p=>sikSat("data-ski",p.id,p.id===s.it,String(p.t||"").slice(0,140))).join("")}</div><p class="sk2-ip">Şikâyetiniz bir yorumsa yorumun yanındaki bayrağa dokunun. Bulamıyorsanız sonraki adımda anlatın.</p>`:`<p class="sk2-ip">Yorumsa yorumun yanındaki bayrağa, itirafsa üç noktaya dokunup oradan şikâyet edebilirsiniz. Bulamıyorsanız nerede gördüğünüzü sonraki adımda yazın.</p>`}
  const git=a=>{s.adim=a;ciz();const h=ic().querySelector("h2");if(h){h.tabIndex=-1;h.focus({preventScroll:true})}};
  const ileri=()=>git(adimlar[adimlar.indexOf(s.adim)+1]);
  const gorCiz=()=>{const e=$("#skGor");if(!e)return;e.innerHTML=gorFormHTML(s.gor);gorFormBagla(e,s.gor,{kap:ic,kapat:closeSheet,don:()=>{SIK_T={key:o.key,s,t:Date.now(),b:R.uid};sikPencere(o)}},gorCiz)};
  function ciz(){
    const i=adimlar.indexOf(s.adim),[bas,orta,son]=govde[s.adim]();
    ic().innerHTML=`<header class="sk2-ust">${i?`<button type="button" class="sk2-geri" id="skGeri" aria-label="Önceki adım">${sikIc("geri",22)}</button>`:""}<span>Şikâyet et</span></header>
      <div class="sk2-bar" role="img" aria-label="${adimlar.length} adımın ${i+1}. adımı">${adimlar.map((a,n)=>`<i class="${n<=i?"on":""}"></i>`).join("")}</div>
      <div class="sk2-orta" id="skOrta">${bas}${orta}${s.adim==="anlat"?"":`<p class="warn" id="skUyar" role="alert" hidden></p>`}</div><footer class="sk2-son">${son}</footer>`;
    const or=$("#skOrta"),kay=()=>or.toggleAttribute("data-no-drag",or.scrollTop>4);or.onscroll=kay;kay();
    const g=$("#skGeri");if(g)g.onclick=()=>s.adim==="ne"&&s.ne==="konu"&&msj.length?(s.ne="mesaj",git("ne")):git(adimlar[i-1]);
    q("[data-rs]").forEach(b=>b.onclick=()=>{s.sebep=b.dataset.rs;q("[data-rs]").forEach(x=>x.setAttribute("aria-pressed",x===b));uyar("")});
    const h=$("#skHepsi");if(h)h.onclick=()=>{s.hepsi=true;const y=or.scrollTop;ciz();$("#skOrta").scrollTop=y};
    q("[data-skm]").forEach(b=>b.onclick=()=>{const v=b.dataset.skm,on=!s.sec.has(v);if(on&&s.sec.size>=10){toast("En fazla 10 mesaj seçebilirsiniz");return}on?s.sec.add(v):s.sec.delete(v);b.setAttribute("aria-pressed",on);$("#skSec").textContent=secYazi()});
    q("[data-sk]").forEach(b=>b.onclick=()=>{if(b.dataset.sk===SIK_K.mesaj&&msj.length){s.ne="mesaj";git("ne");return}s.konu=b.dataset.sk;s.it=null;s.sec.clear();q("[data-sk]").forEach(x=>x.setAttribute("aria-pressed",x===b));uyar("");$("#skEk").innerHTML=itirafHTML();itBagla()});
    const itBagla=()=>q("[data-ski]").forEach(b=>b.onclick=()=>{s.it=s.it===b.dataset.ski?null:b.dataset.ski;q("[data-ski]").forEach(x=>x.setAttribute("aria-pressed",x.dataset.ski===s.it))});itBagla();
    const bs=$("#skBaska");if(bs)bs.onclick=()=>{s.ne="konu";s.sec.clear();s.konu="";git("ne")};
    const dv=$("#skDevam");if(dv)dv.onclick=()=>{
      if(s.adim==="sebep"){if(!s.sebep)return uyar("Devam etmek için bir sebep seçin.");return ileri()}
      if(s.ne==="mesaj"){const l=msj.filter(m=>s.sec.has(m.id));s.it=null;s.konu=l.length&&l.every(m=>m.kind==="img"||m.kind==="voice")?SIK_K.medya:SIK_K.mesaj}
      if(!s.konu)return uyar("Neyi şikâyet ettiğinizi seçin.");ileri()};
    if(s.adim!=="anlat")return;
    const ta=$("#skDet"),say=()=>{const n=sikKelime(s.det),k=alt()-n,e=$("#skSay");e.classList.toggle("ok",k<=0);e.innerHTML=k<=0?`${sikIc("tik",16,2.6)}Bu kadarı yeterli, isterseniz devam edin.`:esc(n?`${k} kelime daha yazın.`:`En az ${alt()} kelime yazın ki ne olduğunu anlayalım.`)};
    say();gorCiz();ta.oninput=()=>{s.det=ta.value;SIK_T={key:o.key,s,t:Date.now(),b:R.uid};say();if(sikKelime(s.det)>=alt())uyar("")};
    $("#rpGo").onclick=()=>gonder(ta)}
  async function gonder(ta){
    const eksik=alt()-sikKelime(s.det);if(eksik>0){uyar(`Ne olduğunu anlayabilmemiz için ${eksik} kelime daha yazın.`);ta.focus({preventScroll:true});return}
    const g=$("#rpGo");if(g.disabled)return;g.disabled=true;g.textContent="Gönderiliyor";uyar("");
    let key=o.key,x={...(o.ek||{})};
    if(s.it){key="p:"+s.it;const p=(o.itiraflar||[]).find(y=>y.id===s.it);x={target:uye,pv:`İtiraf: ${ad||"?"} | ${p?p.t:""}`}}
    try{const gor=await gorFormYukle(s.gor);await logReport(key,s.sebep,{...x,detay:s.det.trim(),konu:s.konu,sec:[...s.sec],...(gor.length?{gor}:{})})}
    catch(e){const g2=$("#rpGo");if(g2){g2.disabled=false;g2.textContent="Tekrar gönder";uyar("Gönderilemedi, yazdıklarınız duruyor. "+sikNeden(e))}return}
    SIK_T=null;s.gor.forEach(y=>URL.revokeObjectURL(y.src));(s.it?["p:"+s.it]:o.gizle||[]).forEach(k=>icerikGizle(k));render();if(!ic())return;
    const engelli=!uye||(typeof R!=="undefined"&&(R.blocks||[]).includes(uye)),kisi=ad||"Bu kişi";
    openSheet(`<div class="sk2"><div class="sk2-orta sk2-bitti"><i class="sk2-buyuk">${sikIc("tik",34,2.8)}</i><h2>Şikâyetiniz bize ulaştı</h2>${sikYol([["Aldık",sikSimdi(),"ok"],["Ekip inceliyor","En geç 24 saat içinde bakılır.","simdi"],["Sonuç bildirimle gelir","Bildirimler ekranında da durur.","son"]])}
      ${s.it||o.alinti?`<p class="sk2-alt">Bu içeriği artık görmeyeceksiniz.</p>`:""}${engelli?"":`<div class="sk2-kutu"><i>${sikIc("engel",24)}</i><span><b>${esc(kisi)} size yazmasın mı?</b><small>Engellerseniz itiraflarınızı göremez, size yazamaz ve arayamaz. Engellediğinizi ona söylemeyiz.</small></span></div>`}</div>
      <footer class="sk2-son">${engelli?`<button type="button" class="btn wide" id="crOk">Tamam</button>`:`<button type="button" class="btn wide" id="crEng">Engelle</button><button type="button" class="btn line wide" id="crOk">Şimdilik gerek yok</button>`}</footer></div>`);
    $("#crOk").onclick=closeSheet;const en=$("#crEng");if(en)en.onclick=()=>{en.disabled=true;if(!REMOTE){closeSheet();toast("Engellendi");return}KDB.block(uye).then(()=>{closeSheet();toast("Engellendi")}).catch(e=>{en.disabled=false;toast("Olmadı. "+hataNeden(e))})}}
  ciz();
}
// konu adları panelde de aynen görünür (kim yazdığına göre değişmeyen biçimde)
const SIK_K={mesaj:"Yazdığı mesajlar",medya:"Gönderdiği fotoğraf ya da ses",arama:"Sesli ya da görüntülü araması",yazi:"Adı ya da hakkında yazısı",foto:"Gerçek fotoğrafı",itiraf:"İtirafı ya da yorumu",diger:"Başka bir davranışı"};
const sikMesajlar=c=>((c&&c.msgs)||[]).filter(m=>!m.me&&m.id&&!m.mod&&!m.sil&&(m.t||m.kind==="img"||m.kind==="voice"));
// Konuşmayı bildir: sohbetteki karşı taraf ve son mesajlar
function showChatReport(c){
  const l=sikMesajlar(c),ms=l.some(m=>m.kind==="img"||m.kind==="voice");
  sikPencere({key:"k:"+c.u,uye:c.u,konular:[SIK_K.mesaj,...(ms?[SIK_K.medya]:[]),SIK_K.arama,SIK_K.diger],mesajlar:l,mesajGider:true});
}
function showReport(key,sec){
  const [t,id]=key.split(":");let pv={who:"?",text:"",kind:""};try{pv=reportPreview(key)}catch(e){}
  if(t==="p"||t==="c"){const p=(typeof postBul==="function"?postBul(id):allPosts().find(x=>x.id===id))||(typeof R!=="undefined"&&R.mapped||[]).find(x=>x.id===id),c=t==="c"&&p&&p.cm?p.cm[+key.split(":")[2]]:null,y=t==="c"?c:p,uye=y&&!y.anon&&y.u&&y.u!=="me"&&y.u!=="anon"?y.u:null;
    const ek={pv:`${pv.kind}: ${pv.who} | ${pv.text}`};if(uye)ek.target=uye;if(c&&c.id)ek.cid=String(c.id).slice(0,60);
    sikPencere({key,uye,konular:[t==="c"?"Yorumu":"İtirafı"],alinti:pv.text,alintiAd:`${uye&&U[uye]?`<b>${esc(U[uye].n)}</b> adlı üyenin`:"Şikâyet ettiğiniz"} ${t==="c"?"yorumu":"itirafı"}:`,ek,gizle:[t==="c"&&c&&c.id&&REMOTE?"ci:"+c.id:key]});return}
  const c=state.chats.find(x=>x.u===id&&x.msgs&&x.msgs.length),u=U[id]||{},l=sikMesajlar(c),foto=REMOTE&&(u.realAv||u.realBn);
  const it=(typeof pkItiraflar==="function"&&REMOTE?pkItiraflar(id):allPosts().filter(p=>p.u===id)).filter(p=>!p.anon);
  sikPencere({key,uye:id,konu:sec,konular:[...(c?[SIK_K.mesaj]:[]),...(l.some(m=>m.kind==="img"||m.kind==="voice")?[SIK_K.medya]:[]),SIK_K.itiraf,SIK_K.yazi,...(foto?[SIK_K.foto]:[]),SIK_K.diger],mesajlar:l,itiraflar:it,mesajGider:!!c&&REMOTE,gizle:[key]});
}
