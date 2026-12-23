/* ============ ŞİKÂYET ============ */
/* 23 Aralık 2026. İstek (Berk): "şikâyetin konusunu, açıklamasını anlayamıyoruz; eden kişi neyi şikâyet ettiğini yazsın, en az kaç kelime ayarla."
   Tek pencere, üç soru: neyi (konu), sebebi, ne oldu. Üçü de zorunlu. Açıklama en az 5 kelime, "Diğer" seçilirse 10 kelime.
   Şikâyet edilen itiraf, yorum ve kişi pencere AÇILIRKEN sabitlenir: yazarken araya yorum girerse başka yorum gitmesin.
   Sunucu kuralı açıklamayı zorunlu tutmaz (eski sürümdeki üyenin şikâyeti kaybolmasın); şartı bu pencere koyar. */
const SIK_KELIME=5,SIK_KELIME_DIGER=10;
// anlamlı kelime sayısı: tek harf, "aaaa" ve ikiden fazla tekrarlanan aynı kelime sayılmaz
function sikKelime(t){const g={};let n=0;(String(t||"").toLocaleLowerCase("tr").match(/[\p{L}\p{N}]{2,}/gu)||[]).forEach(k=>{if(/^(.)\1+$/u.test(k))return;g[k]=(g[k]||0)+1;if(g[k]<=2)n++});return n}
const SIK_SEBEP=["Taciz veya rahatsız etme","Tehdit veya şantaj","Cinsel içerik","Başkasını ifşa ediyor","Hakaret veya nefret söylemi","Para veya kişisel bilgi istiyor","Sahte hesap veya dolandırıcılık","Spam veya reklam","18 yaşından küçük olabilir","Çocuk istismarı","Diğer"];
const SIK_ORNEK={"Taciz veya rahatsız etme":"Örnek: Cevap vermediğim hâlde üç gündür arka arkaya yazıyor.","Tehdit veya şantaj":"Örnek: Fotoğraf atmazsam kim olduğumu herkese söyleyeceğini yazdı.","Cinsel içerik":"Örnek: İstemediğimi söylediğim hâlde cinsel mesaj atmaya devam ediyor.","Başkasını ifşa ediyor":"Örnek: Yorumda arkadaşımın adını ve oturduğu semti yazmış.","Hakaret veya nefret söylemi":"Örnek: İtirafımın altına bana küfür eden bir yorum yazdı.","Para veya kişisel bilgi istiyor":"Örnek: İkinci mesajında IBAN atıp borç para istedi.","Sahte hesap veya dolandırıcılık":"Örnek: Profilindeki fotoğraf ünlü birine ait, başkası gibi davranıyor.","Spam veya reklam":"Örnek: Herkese aynı Telegram grubunun reklamını yapıyor.","18 yaşından küçük olabilir":"Örnek: Lise ikinci sınıfta okuduğunu kendisi yazdı.","Diğer":"Örnek: Ne yaptı, nerede yaptı ve seni neden rahatsız etti, sırayla anlat."};
function sikPencere(o){
  const uye=o.uye,ad=uye&&U[uye]?U[uye].n:"",konular=o.konular||[],s={konu:o.konu||(konular.length===1?konular[0]:""),sebep:"",det:"",sec:new Set(),it:null};
  const secKonu=konular.length>1,no=n=>secKonu?n:n-1,cip=(v,at,on)=>`<button type="button" class="sik-cip" ${at}="${esc(v)}" aria-pressed="${!!on}">${esc(v)}</button>`;
  openSheet(`<div class="sik"><h2>Şikâyet et</h2>
    ${o.alinti?`<p class="sik-neyi">${o.alintiAd}</p><blockquote class="sik-al">${esc(o.alinti)}</blockquote>`:ad?`<p class="sik-neyi"><b>${esc(ad)}</b> adlı üyeyi şikâyet ediyorsun.</p>`:""}
    ${secKonu?`<h3 id="skB1">1. Neyi şikâyet ediyorsun?</h3><div class="sik-cips" role="group" aria-labelledby="skB1">${konular.map(k=>cip(k,"data-sk",k===s.konu)).join("")}</div><div id="skEk"></div>`:`<div id="skEk"></div>`}
    <h3 id="skB2">${no(2)}. Sebebi ne?</h3><div class="sik-cips" role="group" aria-labelledby="skB2">${SIK_SEBEP.map(r=>cip(r,"data-rs",false)).join("")}</div>
    <h3><label for="skDet">${no(3)}. Ne oldu, anlat</label></h3>
    <textarea id="skDet" rows="4" maxlength="500" placeholder="Ne yaptı ya da ne yazdı, ne zaman oldu?" aria-describedby="skSay skOrn"></textarea>
    <p class="sik-say" id="skSay" aria-live="polite"></p><p class="sik-orn" id="skOrn"></p>
    <p class="warn" id="skUyar" role="alert" hidden></p>
    <button class="btn wide" id="rpGo">Şikâyeti gönder</button>
    <p class="hint sik-alt">24 saat içinde bakarız. Kimin şikâyet ettiğini karşı tarafa söylemeyiz.${o.mesajGider?" Aranızdaki son mesajlar da ekibe gider.":""} Acil bir tehlike varsa 112'yi ara.</p></div>`);
  const sh=$("#sheet"),ta=$("#skDet"),q=x=>sh.querySelectorAll(x),alt=()=>s.sebep==="Diğer"?SIK_KELIME_DIGER:SIK_KELIME;
  const uyar=(t,git)=>{const u=$("#skUyar");if(!u)return;u.hidden=!t;u.textContent=t||"";if(t&&git)git.scrollIntoView({block:"center",behavior:"smooth"})};
  const say=()=>{const n=sikKelime(s.det),k=alt()-n,e=$("#skSay");e.classList.toggle("ok",k<=0);e.textContent=k<=0?"Teşekkürler, bu kadarı yeterli. İstersen devam edebilirsin.":n?`${k} kelime daha yaz (en az ${alt()} kelime).`:`En az ${alt()} kelime yaz ki ne olduğunu anlayalım.`;$("#skOrn").textContent=SIK_ORNEK[s.sebep]||""};
  // konuya göre ek: sohbette hangi mesaj, profilde hangi itiraf
  const ek=()=>{const e=$("#skEk");if(!e)return;s.sec.clear();s.it=null;let h="";
    if(s.konu===SIK_K.mesaj||s.konu===SIK_K.medya){const l=(o.mesajlar||[]).filter(m=>s.konu===SIK_K.medya?m.kind==="img"||m.kind==="voice":true).slice(-8);
      if(l.length)h=`<p class="sik-ip">Rahatsız olduğun mesajlara dokun (istersen).</p><div class="sik-liste">${l.map(m=>`<button type="button" class="sik-sat" data-skm="${esc(m.id)}" aria-pressed="false">${m.kind==="img"?"📷 Fotoğraf":m.kind==="voice"?"🎤 Ses kaydı":esc(String(m.t||"").slice(0,140))}</button>`).join("")}</div>`}
    if(s.konu===SIK_K.itiraf){const l=(o.itiraflar||[]).slice(0,6);
      h=l.length?`<p class="sik-ip">Hangi itirafı? Dokunup seç.</p><div class="sik-liste">${l.map(p=>`<button type="button" class="sik-sat" data-ski="${esc(p.id)}" aria-pressed="false">${esc(String(p.t||"").slice(0,140))}</button>`).join("")}</div><p class="sik-ip">Şikâyetin bir yorumsa yorumun yanındaki bayrağa dokun. Bulamıyorsan aşağıda anlat.</p>`:`<p class="sik-ip">Yorumsa yorumun yanındaki bayrağa, itirafsa üç noktaya dokunup oradan şikâyet edebilirsin. Bulamıyorsan nerede gördüğünü aşağıda yaz.</p>`}
    e.innerHTML=h;
    e.querySelectorAll("[data-skm]").forEach(b=>b.onclick=()=>{const v=b.dataset.skm,on=!s.sec.has(v);on?s.sec.add(v):s.sec.delete(v);b.setAttribute("aria-pressed",on)});
    e.querySelectorAll("[data-ski]").forEach(b=>b.onclick=()=>{s.it=s.it===b.dataset.ski?null:b.dataset.ski;e.querySelectorAll("[data-ski]").forEach(x=>x.setAttribute("aria-pressed",x.dataset.ski===s.it))})};
  ek();say();
  q("[data-sk]").forEach(b=>b.onclick=()=>{s.konu=b.dataset.sk;q("[data-sk]").forEach(x=>x.setAttribute("aria-pressed",x===b));uyar("");ek()});
  q("[data-rs]").forEach(b=>b.onclick=()=>{s.sebep=b.dataset.rs;q("[data-rs]").forEach(x=>x.setAttribute("aria-pressed",x===b));uyar("");say()});
  ta.oninput=()=>{s.det=ta.value;say();if(sikKelime(s.det)>=alt())uyar("")};
  $("#rpGo").onclick=()=>{
    if(!s.konu)return uyar("Önce neyi şikâyet ettiğini seç.",$("#skB1"));
    if(!s.sebep)return uyar("Şikâyetinin sebebini seç.",$("#skB2"));
    const eksik=alt()-sikKelime(s.det);if(eksik>0){uyar(`Ne olduğunu anlayabilmemiz için ${eksik} kelime daha yaz.`,ta);ta.focus({preventScroll:true});return}
    const g=$("#rpGo");g.disabled=true;g.textContent="Gönderiliyor…";uyar("");
    let key=o.key,x={...(o.ek||{})};
    if(s.it){key="p:"+s.it;const p=(o.itiraflar||[]).find(y=>y.id===s.it);x={target:uye,pv:`İtiraf: ${ad||"?"} | ${p?p.t:""}`}}
    const is=logReport(key,s.sebep,{...x,detay:s.det.trim(),konu:s.konu,sec:[...s.sec]});
    Promise.resolve(is).then(()=>{(s.it?["p:"+s.it]:o.gizle||[]).forEach(k=>icerikGizle(k));render();
      const engelli=!uye||(typeof R!=="undefined"&&(R.blocks||[]).includes(uye));
      openSheet(`<h2>Şikâyetin bize ulaştı</h2><p class="muted" style="font-size:15px;margin:8px 0 16px">24 saat içinde bakıp sonucu bildirimle yazacağız.${s.it||o.alinti?" Bu içeriği artık görmeyeceksin.":""}${engelli?"":` ${esc(ad||"Bu kişi")} seni rahatsız etmeye devam edemesin istersen engelle: itiraflarını göremez, sana yazamaz, seni arayamaz.`}</p>
        <div style="display:grid;gap:8px"><button class="btn wide" id="crOk">Tamam</button>${engelli?"":`<button class="btn line wide" id="crEng">Engelle</button>`}</div>`);
      $("#crOk").onclick=closeSheet;const en=$("#crEng");if(en)en.onclick=()=>{en.disabled=true;if(!REMOTE){closeSheet();toast("Engellendi");return}KDB.block(uye).then(()=>{closeSheet();toast("Engellendi")}).catch(e=>{en.disabled=false;toast("Olmadı. "+hataNeden(e))})}})
      .catch(()=>{const g2=$("#rpGo");if(g2){g2.disabled=false;g2.textContent="Tekrar gönder";uyar("Gönderilemedi, yazdıkların duruyor. İnternetine bakıp tekrar dene.")}})};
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
    sikPencere({key,uye,konular:[t==="c"?"Yorumu":"İtirafı"],alinti:pv.text,alintiAd:`${uye&&U[uye]?`<b>${esc(U[uye].n)}</b> adlı üyenin`:"Şikâyet ettiğin"} ${t==="c"?"yorumu":"itirafı"}:`,ek,gizle:[t==="c"&&c&&c.id&&REMOTE?"ci:"+c.id:key]});return}
  const c=state.chats.find(x=>x.u===id&&x.msgs&&x.msgs.length),u=U[id]||{},l=sikMesajlar(c),foto=REMOTE&&(u.realAv||u.realBn);
  const it=(typeof pkItiraflar==="function"&&REMOTE?pkItiraflar(id):allPosts().filter(p=>p.u===id)).filter(p=>!p.anon);
  sikPencere({key,uye:id,konu:sec,konular:[...(c?[SIK_K.mesaj]:[]),...(l.some(m=>m.kind==="img"||m.kind==="voice")?[SIK_K.medya]:[]),SIK_K.itiraf,SIK_K.yazi,...(foto?[SIK_K.foto]:[]),SIK_K.diger],mesajlar:l,itiraflar:it,mesajGider:!!c&&REMOTE,gizle:[key]});
}
