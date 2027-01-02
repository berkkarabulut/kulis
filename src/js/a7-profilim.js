/* ============ PROFİLİM YENİ DÜZEN (13 Aralık 2026) ============
   Beğenilen taslağa göre: üstte kapak, avatar, ad, etiketler (burç, cinsiyet, sahne basamağı, niyet), cümle, ilgi/şarkı,
   Perde arkası satırı, Düzenle + Profilini paylaş, 4 sayı. Sonra (ana ekrana eklenmemişse) uzun "Ana ekrana ekle" düğmesi,
   "Sahnen" kutuları (sahne yolculuğu, seni beğenenler, geleceğe mektup, kurucu görevleri, anonim sorular),
   yana kayan itiraflar ve "Bütün itiraflarım" sayfası. Hesap, yasal linkler, çıkış, askıya al ve sil Ayarlar'a taşındı.
   Önceki katmanların (sahne kartı, niyet, mektup, kurucu görevleri) işlevleri aynen kullanılır, sadece yerleşim yeni. */
const PF_IC={kalem:'<path d="M4 20h4L19 9l-4-4L4 16z"/>',paylas:'<path d="M12 15V3M7 8l5-5 5 5"/><path d="M5 13v6a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-6"/>',
  kalp:'<path d="M12 20s-7-4.5-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.5-7 10-7 10z"/>',zarf:'<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3.5 6.5L12 13l8.5-6.5"/>',
  hediye:'<rect x="3.5" y="8" width="17" height="4" rx="1"/><path d="M5 12v8.5h14V12M12 8v12.5M12 8C9 8 7.5 6.800 7.5 5.300S9.200 3 10.300 4 12 8 12 8s.6-3 1.700-4 2.800-.2 2.800 1.300S15 8 12 8z"/>',
  gorev:'<circle cx="12" cy="12" r="9"/><path d="M8.5 12l2.5 2.5 4.5-5"/>',soru:'<circle cx="12" cy="12" r="9"/><path d="M9.5 9a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .9-1 1.7M12 17h.01"/>',
  sag:'<path d="M9 6l6 6-6 6"/>',arti:'<path d="M12 5v14M5 12h14"/>',tel:'<rect x="7" y="2.5" width="10" height="19" rx="2.5"/><path d="M11 18.5h2"/>'};
const pfIc=(k,w=18)=>`<svg viewBox="0 0 24 24" width="${w}" height="${w}" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${PF_IC[k]}</svg>`;
const PF={itFiltre:"hepsi",kay:false};
function pfSayilar(){const mine=state.myPosts||[];let seri=0,ziy=0;try{seri=seriSimdi()}catch(e){}try{ziy=ziyaretSon7().length}catch(e){}
  return [[mine.length,"itiraf","itiraf"],[mine.reduce((a,p)=>a+reactTotal(p),0),"tepki","tepki"],[seri,"günlük seri","seri"],[ziy,"profil bakışı",REMOTE?"ziyaret":""]]}
function pfItKart(p){const anon=!!(R.myAnon&&R.myAnon.has(p.id))||p.anon;const tur=p.cat==="soru"?"Günün sorusu":p.gs?"Gökyüzü sorusu":anon?"Anonim":"Adınla";
  return `<div class="pf-it ${karoRenk(p.id,anon?"":(state.me||{}).s)}"><small class="${tur==="Adınla"?"":"mavi"}">${tur}</small><button type="button" class="pf-it-m" data-open="${p.id}">${alinti(p,140)}</button>
    <span class="pf-it-a"><span>${reactTotal(p)} tepki · ${p.ago||""}</span><button type="button" data-share="${p.id}">Paylaş</button></span></div>`}
/* 2 Ocak 2027: üye profiliyle (b4-profil-yeni.js pkTanit) aynı düzen. Burç, cinsiyet, şehir düz satır; sahne "Kurucu üye"nin yanında;
   niyet, ilgi alanları ve şarkı başlıklı satırlarda. Burada satırlar dokununca düzenlenir, boş olan da çizilir ki üye doldurabilsin. */
const PF_YER='<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 21s7-6.2 7-11.5a7 7 0 0 0-14 0C5 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/></svg>';
function pfTanit(me,niy){
  const l=typeof ilgiTemiz==="function"?ilgiTemiz(me.ilgi):[],s=typeof sarkiTemiz==="function"?sarkiTemiz(me.sarki):"";
  const sat=(c,oz,ad,ic,bos)=>`<button type="button" class="${c}" ${oz}><span class="ad">${ad}</span><span class="ic${ic?"":" pf-doldur"}">${ic||bos}</span>${pfIc("sag",15)}</button>`;
  return `<div class="pf-tanit">${typeof niyetDuzenle==="function"?sat("niy","data-pfniyet","Niyetin",niy.map(k=>`<i>${esc(NIYET_AD[k][3])}</i>`).join(""),"Niyetini seç"):""}${typeof ilgiDuzenle==="function"?sat("ilg",'id="ilgiDz"',"Sevdiklerin",l.map(k=>`<i>${esc(ILGI_AD[k])}</i>`).join(""),"İlgi alanlarını ekle")+sat("srk","data-pfsarki","Dinlediğin",s?`<i>${esc(s)}</i>`:"","Şarkını ekle"):""}</div>`;
}
function pfDuzen(){
  const w=$("#view .pro-wrap");if(!w||!state.me||w.dataset.pf)return;w.dataset.pf="1";w.classList.add("pf");
  const me=state.me,z=Z[me.s]||{g:"",n:""},mine=state.myPosts||[];
  const sahne=R.sahne&&typeof SAHNE_AD!=="undefined"?SAHNE_AD[R.sahne.b]:null;
  const niy=typeof niyetTemiz==="function"?niyetTemiz(me.niyet):[];
  const cov=w.querySelector(".cover");
  ["#shKart","#mkSatir","#perdeCard"].forEach(i=>{const e=w.querySelector(i);if(e)e.remove()});
  const perdeVar=!!(me.real&&me.real.av);
  const gv=R.gorev,gvN=gv&&typeof gorevSay==="function"?gorevSay(gv):null;
  const beg=typeof begenenler==="function"?begenenler().length:0;
  const mk=(R.mektup||[]),mkKap=mk.filter(m=>m.ac>Date.now()).length,mkYeni=mk.filter(m=>m.ac<=Date.now()&&!m.okundu).length;
  const soruN=typeof SORULAR!=="undefined"?SORULAR.filter(s=>!s.cevap).length:0;
  const kutu=(id,ic,b,s,rozet,renk)=>`<button type="button" class="pf-kutu" id="${id}"><span class="pf-k-ic ${renk||""}">${pfIc(ic,20)}</span><b>${b}</b><small>${s}</small>${rozet?`<i>${rozet}</i>`:""}</button>`;
  const yeni=document.createElement("div");yeni.className="pf-icerik";
  yeni.innerHTML=`<div class="pf-bas"><div class="pf-av">${av("me",92,true)}<button class="cam" id="pfCam" aria-label="Profil görselini değiştir">${IC.camera}</button></div>
      <div class="pf-ad"><h2>${esc(me.n)}${pb("me")}${dgb("me")}</h2><span class="pf-alt"><small>${R.acilis?"Kurucu üye":"Kulis üyesi"}</small>${sahne?`<button type="button" class="pf-snh" id="pfSahneEt">${sahne}</button>`:""}</span></div></div>
    <div class="pf-etiket">${z.n?`<span>${z.g} ${z.n}</span>`:""}${me.g?`<span>${esc(me.g)}</span>`:""}${REMOTE&&SHR.v&&SHR.uid===R.uid?(SHR.v.il?`<button type="button" data-pfsehir>${PF_YER}${esc(SHR.v.il)}${SHR.v.gor?"":" (gizli)"}</button>`:`<button type="button" class="pf-doldur" data-pfsehir>${PF_YER}Şehrini seç</button>`):""}</div>
    <p class="pf-bio">${me.bio?esc(me.bio):'<span class="muted">Profiline kendini anlatan tek bir cümle ekle.</span>'}</p>
    ${REMOTE?pfTanit(me,niy):""}
    ${REMOTE?`<button type="button" class="pf-perde" id="pfPerde"><span class="pf-p-ic">${PERDE_IC}</span><span><b>Perde arkası</b><small>${perdeVar?"Gerçek fotoğrafını sadece perdeyi birlikte açtığın kişiler görür":"Gerçek fotoğrafını ekle, sadece perdeyi açtıkların görsün"}</small></span>${perdeVar?`<img src="${me.real.av}" alt="">`:`<em>Ekle</em>`}</button>`:""}
    <div class="pf-dugme"><button type="button" class="btn line" id="pfDuzenle">${pfIc("kalem",16)}Düzenle</button><button type="button" class="btn" id="pfPaylas">${pfIc("paylas",16)}Profilini paylaş</button></div>
    <div class="pf-sayi">${pfSayilar().map(([v,t,k])=>`<button type="button" ${k?`data-pk="${k}"`:""}><b>${v}</b><span>${t}</span></button>`).join("")}</div>
    ${!isStandalone()?`<button type="button" class="pf-anaekran" id="pfAna"><span>${pfIc("tel",22)}</span><span><b>Kulis'i ana ekranına ekle</b><small>Uygulama gibi tek dokunuşla açılır, bildirimler daha iyi çalışır</small></span>${pfIc("sag",16)}</button>`:""}
    <div class="pf-baslik"><h3>Sahnen</h3><small>Sadece sen görürsün</small></div>
    <div class="pf-izgara">
      ${REMOTE&&typeof sahneKartHTML==="function"?`<div class="pf-sahne">${sahneKartHTML()}</div>`:""}
      ${kutu("pfBeg","kalp","Seni beğenenler",beg?`${beg} kişi itirafını beğendi`:"Henüz yok, itiraf yazdıkça gelir",beg||"","nar")}
      ${REMOTE?kutu("pfMk","zarf","Geleceğe mektup",mkYeni?`${mkYeni} mektubun açıldı`:mkKap?`${mkKap} mühürlü mektup`:"Gelecekteki sana bir mektup bırak",mkYeni?"Yeni":""):""}
      ${REMOTE&&R.acilis&&R.hediyeGun>0?kutu("pfHd","hediye","Premium hediyen",`${hediyeSure(R.hediyeGun)} Gold, Premium açılınca başlar`,hediyeSure(R.hediyeGun),"yesil"):""}
      ${typeof sgVar==="function"&&sgVar()?kutu("pfSg","gorev","Kulis Sahne Görevleri",R.sg.bitti?"Hepsi tamam, 1 hafta Gold kazandın":R.sg.dolu?"4 hafta Gold topladın":`1 hafta Premium Gold kazan, ${sgKalan().toLocaleLowerCase("tr")}`,`${sgSay()}/7`,"yesil"):""}
      ${REMOTE&&R.acilis&&!R.gorevKapali?kutu("pfGv","gorev","Kurucu görevleri",gvN==null?"Görevlerine bak":gvN>=6?"Hepsi tamam, Premium hakkın hazır":`${gvN}/6 tamam`,gvN!=null&&gvN<6?`${gvN}/6`:"","yesil"):""}
      ${REMOTE?kutu("pfSoru","soru","Anonim sorular",soruN?`${soruN} cevapsız soru`:"Linkini paylaş, sorsunlar",soruN||""):""}
    </div>
    <div class="pf-baslik"><h3>İtiraflarım</h3><span class="pf-sec"><button type="button" aria-pressed="true" id="pfBenim">Benim ${mine.length}</button><button type="button" aria-pressed="false" id="pfKay">Kaydettiklerim</button></span></div>
    ${mine.length?`<div class="pf-kaydir">${mine.slice(0,9).map(pfItKart).join("")}</div><button type="button" class="btn line wide pf-hepsi" id="pfHepsi">Bütün itiraflarım (${mine.length})</button>`
      :bosHTML(IC.edit,"","Henüz itirafın yok. İlk itirafını yazınca burada durur.",'<button class="btn bos-b" id="pfIlk">İlk itirafını yaz</button>')}`;
  // eski içerik: kapak kalır, gerisi gizlenir (işlevleri Ayarlar'da)
  [...w.children].forEach(c=>{if(c!==cov)c.classList.add("pf-eski")});
  w.querySelectorAll(".pf-eski [id]").forEach(e=>{if(e.id==="ilgiDz"||e.id==="niyetDz")e.removeAttribute("id")});// gizli eski kopyalar yeni butonların yerine geçmesin
  w.appendChild(yeni);
  const q=s=>yeni.querySelector(s);
  q("#pfCam").onclick=()=>showEditProfile("photo");
  q("#pfDuzenle").onclick=()=>showEditProfile();
  const ps=q("[data-pfsehir]");if(ps)ps.onclick=()=>showEditProfile("sehir");
  q("#pfPaylas").onclick=()=>{if(typeof uyumPaylas==="function")uyumPaylas();else if(typeof profilPaylas==="function")profilPaylas()};
  const pp=q("#pfPerde");if(pp)pp.onclick=()=>showEditProfile("perde");
  yeni.querySelectorAll("[data-pfniyet]").forEach(b=>b.onclick=()=>niyetDuzenle());
  const se=q("#pfSahneEt");if(se)se.onclick=()=>{if(typeof sahneDetay==="function")sahneDetay()};
  const sk=yeni.querySelector("#shKart");if(sk)sk.onclick=()=>{if(!R.sahne){R.sahneHata=false;sahneYukle(true);return}sahneDetay()};
  yeni.querySelectorAll("#ilgiDz,[data-pfsarki]").forEach(b=>{if(typeof ilgiDuzenle==="function")b.onclick=ilgiDuzenle});
  const pa=q("#pfAna");if(pa)pa.onclick=()=>installApp();
  const bg=q("#pfBeg");if(bg)bg.onclick=()=>showBegenenler();
  const mkB=q("#pfMk");if(mkB)mkB.onclick=()=>showMektup();
  const hdB=q("#pfHd");if(hdB)hdB.onclick=hediyePencere;if(typeof hediyeGetir==="function")hediyeGetir();
  const sgB=q("#pfSg");if(sgB)sgB.onclick=()=>showSahneGorev();if(typeof sgGetir==="function")sgGetir();
  const gvB=q("#pfGv");if(gvB)gvB.onclick=()=>showGorevler();
  const so=q("#pfSoru");if(so)so.onclick=()=>showSorular();
  const hp=q("#pfHepsi");if(hp)hp.onclick=pfHepsi;
  const il=q("#pfIlk");if(il)il.onclick=()=>showConfess();
  q("#pfKay").onclick=()=>showSaved();
  if(REMOTE&&R.acilis&&!R.gorev&&typeof gorevGetir==="function"&&!PF.gvIstendi){PF.gvIstendi=1;gorevGetir()}
  if(REMOTE&&typeof mkYukle==="function"&&R.mektup===null)mkYukle().then(()=>{if(state.tab==="ben")render()});
}
function pfHepsi(){
  const mine=state.myPosts||[];const tur=p=>p.cat==="soru"?"soru":((R.myAnon&&R.myAnon.has(p.id))||p.anon)?"anonim":"adiyla";
  const say={hepsi:mine.length,adiyla:mine.filter(p=>tur(p)==="adiyla").length,anonim:mine.filter(p=>tur(p)==="anonim").length,soru:mine.filter(p=>tur(p)==="soru").length};
  const f=PF.itFiltre,l=f==="hepsi"?mine:mine.filter(p=>tur(p)===f);
  openSheet(`<div class="sheet-head"><h2>İtiraflarım</h2></div><p class="muted" style="font-size:13px;margin:-6px 0 12px">${mine.length} itiraf · toplam ${mine.reduce((a,p)=>a+reactTotal(p),0)} tepki</p>
    <div class="pf-filtre">${[["hepsi","Hepsi"],["adiyla","Adınla"],["anonim","Anonim"],["soru","Günün sorusu"]].map(([k,a])=>`<button type="button" data-pff="${k}" aria-pressed="${f===k}">${a} ${say[k]}</button>`).join("")}</div>
    <ul class="pf-liste">${l.map(p=>`<li><div class="pf-l-ust"><span class="${tur(p)==="adiyla"?"":"mavi"}">${{adiyla:"Adınla",anonim:"Anonim",soru:"Günün sorusu"}[tur(p)]}</span><span>${p.ago||""}</span></div>
      <button type="button" class="pf-l-m" data-pfo="${p.id}">${alinti(p)}</button><div class="pf-l-alt"><span>${reactTotal(p)} tepki</span><span>${p.cm.length||p.cmCount||0} yorum</span><button type="button" data-share="${p.id}">Hikâyede paylaş</button></div></li>`).join("")||`<li class="muted">Bu süzgeçte itiraf yok.</li>`}</ul>`);
  $("#sheet").querySelectorAll("[data-pff]").forEach(b=>b.onclick=()=>{PF.itFiltre=b.dataset.pff;pfHepsi()});
  $("#sheet").querySelectorAll("[data-pfo]").forEach(b=>b.onclick=()=>{closeSheet();setTimeout(()=>showPost(b.dataset.pfo),220)});
}
{const vBenPf=vBen;vBen=function(){const r=vBenPf.apply(this,arguments);try{pfDuzen()}catch(e){console.warn("profilim",e);const w=$("#view .pro-wrap");if(w&&!w.querySelector(".pf-icerik"))w.querySelectorAll(".pf-eski").forEach(x=>x.classList.remove("pf-eski"))}/* yeni düzen eklendiyse sonradan çıkan hata iki profili alt alta göstermesin */return r}}
// Ayarlar'a Hesap grubu: gizli bilgiler, ana ekrana ekle, yasal linkler, çıkış, askıya al, sil
function pfHesapKur(){
  const sh=$("#sheet");if(!sh||!sh.querySelector(".ayar-grup")||sh.querySelector('[data-grup="hesap"]'))return;
  const me=state.me||{};const son=[...sh.querySelectorAll(".ayar-grup")].pop();
  const d=document.createElement("details");d.className="ayar-grup";d.dataset.grup="hesap";
  d.innerHTML=`<summary><span class="ag-ic">${pfIc("tel",20).replace(PF_IC.tel,'<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>')}</span><span class="ag-t"><b>Hesap</b><small>Gizli bilgilerin, ana ekrana ekle, çıkış</small></span><span class="chev">${IC.chev}</span></summary>
    <div class="ag-ic2">${me.ad?`<div class="set-row"><span><b>Gizli bilgilerin</b><small>${esc(me.ad)} ${esc(me.soyad||"")} · ${esc(me.email||"")}<br>Bunları sadece sen görürsün.</small></span></div>`:""}
      ${!isStandalone()?`<button class="set-row" id="hsAna" type="button"><span><b>Ana ekrana ekle</b><small>Uygulama gibi tek dokunuşla açılır</small></span></button>`:""}
      <div class="pf-yasal"><a href="kurallar.html" data-legal="kurallar">Topluluk kuralları</a><a href="kosullar.html" data-legal="kosullar">Kullanım koşulları</a><a href="gizlilik.html" data-legal="kvkk">KVKK ve gizlilik</a>${GA_ID?'<a href="#" id="hsCk">Çerez tercihleri</a>':""}</div>
      <button class="btn line wide pf-cikis" id="hsCik" type="button">${LOGOUT}Çıkış yap</button>
      ${REMOTE?`<div class="pf-tehlike"><button class="dice" id="hsAski" type="button">Hesabımı askıya al</button><button class="dice" id="hsSil" type="button">Hesabımı sil</button></div>`:""}</div>`;
  son.after(d);
  d.addEventListener("toggle",()=>{if(!d.open)return;sh.querySelectorAll(".ayar-grup").forEach(x=>{if(x!==d)x.open=false})});
  const b=(i,f)=>{const e=d.querySelector(i);if(e)e.onclick=f};
  b("#hsAna",()=>installApp());b("#hsCik",()=>{closeSheet();confirmLogout()});b("#hsAski",()=>{closeSheet();askiyaAlOnay()});b("#hsSil",()=>{closeSheet();confirmDeleteAccount()});
  b("#hsCk",e=>{e.preventDefault();showConsent(true)});
}
{const ssPf=showSettings;showSettings=function(){const r=ssPf.apply(this,arguments);try{pfHesapKur()}catch(e){}return r}}
// Ana ekrana ekle: tarayıcı kendi penceresini açamıyorsa (iPhone, Instagram içi vb.) adımların altında "Videolu anlat" düğmesi Ana ekran hikâyesini açar
{const iaPf=installApp;installApp=async function(){const varmi=typeof instEvt!=="undefined"&&!!instEvt;const r=await iaPf.apply(this,arguments);
  try{if(varmi||typeof hkGruplar!=="function")return r;const gi=hkGruplar().findIndex(g=>g.id==="nasil_ana_ekran");const sh=$("#sheet");if(gi<0||!sh||sh.querySelector("#instVid"))return r;
    const t=sh.querySelector(".btn.wide");if(!t)return r;
    t.insertAdjacentHTML("beforebegin",`<button type="button" class="btn line wide" id="instVid" style="margin-top:14px">▶ Videolu anlatımı izle</button>`);
    $("#instVid").onclick=()=>{closeSheet();setTimeout(()=>{try{track("inst_video")}catch(e){}hkAc(gi,0)},220)}}catch(e){}return r}}
// ---- (19 Aralık 2026) Bütün itiraflarım: akış sadece son 150 itirafı dinliyor, kişinin daha eski itirafları Profilim'den düşüyordu.
// Kişinin bütün itirafları (adıyla + anonim) ayrıca bir kez çekilir, akıştakilerle birleştirilir. Akışın kendisi değişmez.
function benimBirlestir(mapped){
  const ana=(mapped||[]).filter(p=>p.u==="me"),gor=new Set(ana.map(p=>p.id)),sil=R.benimSil||new Set();
  const ek=(R.benimEk||[]).filter(p=>!gor.has(p.id)&&!sil.has(p.id)&&!(typeof askidaMi==="function"&&askidaMi(p))).map(mapPost).filter(p=>p.u==="me");
  return ana.filter(p=>!sil.has(p.id)).concat(ek).sort((a,b)=>(b.ts||0)-(a.ts||0));
}
function postBul(id){return allPosts().find(x=>x.id===id)||(state.myPosts||[]).find(x=>x.id===id)||null}
function benimEskiYukle(anonIds){
  if(!REMOTE||!window.KDB||!KDB.benimItiraflar||!KDB.uid)return;
  if(KDB.deletePost&&!KDB._pfSil){const d0=KDB.deletePost.bind(KDB);KDB._pfSil=true;KDB.deletePost=function(id){(R.benimSil||(R.benimSil=new Set())).add(id);return d0(id).catch(e=>{R.benimSil.delete(id);throw e})}}
  const anah=(anonIds||[]).slice().sort().join(",");if(R.benimAnah===anah&&R.benimEk)return;R.benimAnah=anah;
  KDB.benimItiraflar(anonIds).then(l=>{R.benimEk=l;if(R.mapped){state.myPosts=benimBirlestir(R.mapped);try{rerender()}catch(e){}}}).catch(e=>console.warn("benimItiraflar",e&&e.code));
}
