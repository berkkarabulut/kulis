/* ============ SAHNE YOLCULUĞU (13 Aralık 2026, v2: roller + hediye alkış) ============
   Kalıcı basamak: Seyirci → Figüran → Oyuncu → Başrol → Yıldız → Usta → Efsane. Puanın adı alkış.
   Alkışı ve rolleri sunucu (sahneDurum) hesaplar; günlük sınırlar var, basamak düşmez.
   Roller ayrı işlerle açılır; biri profile takılır. Hediye alkış: haftalık 30'luk keseden, itiraflara dokunarak 1'er alkış (itiraf başına en fazla 5).
   Başkaları sadece basamağın adını ve taktığın rolü görür. */
const SAHNE_AD=["Seyirci","Figüran","Oyuncu","Başrol","Yıldız","Usta","Efsane"];
const SAHNE_YON=["Seyirci'ye","Figüran'a","Oyuncu'ya","Başrol'e","Yıldız'a","Usta'ya","Efsane'ye"];// basamak adına -e/-a eki
const SAHNE_ESIK=[0,100,500,1100,2000,3300,5000];
const SAHNE_KAYNAK=[["gun","Kulis'e girdiğin her gün","Günde bir kez sayılır","+5"],["itiraf","Paylaştığın her itiraf","Günde en fazla 2 itiraf sayılır","+10"],
  ["sohbet","Yeni biriyle gerçek sohbet","İkinizin de yazdığı, en az 6 mesajlık sohbet","+10"],["tepki","İtiraflarına gelen tepkiler","2 tepki 1 alkış, bir itiraftan en fazla 10 alkış","+½"],
  ["rol","Açtığın her rol","Yukarıdaki rollerden biri","+25"],["hediye","İtiraflarına gelen alkışlar","Haftada en fazla 50","👏"]];
// [kimlik, ad, simge, sayaç, eşik, şart metni]
const SAHNE_ROL=[
  ["mudavim","Müdavim","🎟️","gun",7,"Kulis'e 7 farklı gün gir"],["demirbas","Kulis'in Demirbaşı","🪑","gun",30,"Kulis'e 30 farklı gün gir"],["perdearkasi","Perde Arkası Sakini","🎭","gun",100,"Kulis'e 100 farklı gün gir"],
  ["ilkreplik","İlk Replik","✍️","itiraf",1,"İlk itirafını paylaş"],["anlatici","Hikâye Anlatıcı","📖","itiraf",10,"10 itiraf paylaş"],["yazar","Kulis Yazarı","🖋️","itiraf",50,"50 itiraf paylaş"],
  ["buzkiran","Buz Kıran","🧊","sohbet",1,"Biriyle ilk gerçek sohbetini yap (ikinizin de yazdığı, en az 6 mesaj)"],["sohbetustasi","Sohbet Ustası","💬","sohbet",10,"10 farklı kişiyle gerçek sohbet et"],["herkesindostu","Herkesin Dostu","🤝","sohbet",30,"30 farklı kişiyle gerçek sohbet et"],
  ["alkisalan","İlgi Odağı","👏","tepki",50,"İtiraflarına toplam 50 tepki al"],["sahneninyildizi","Sahnenin Yıldızı","🌟","tepki",300,"İtiraflarına toplam 300 tepki al"],["ayaktaalkis","Ayakta Alkış","🏆","tepki",1000,"İtiraflarına toplam 1.000 tepki al"]];
const SAHNE_BIRIM={gun:"gün",itiraf:"itiraf",sohbet:"sohbet",tepki:"tepki"};
const sahneRol=id=>SAHNE_ROL.find(r=>r[0]===id)||null;
R.sahne=LS("kulis_sahne",null);
{const puS=putUser;putUser=function(uid,d){const r=puS.apply(this,arguments);try{if(uid&&U[uid]&&d&&typeof d==="object"){if(typeof d.sahne==="number")U[uid].sahne=Math.max(0,Math.min(6,d.sahne|0));if(typeof d.alkis==="number")U[uid].alkis=Math.max(0,d.alkis|0);U[uid].rol=typeof d.rol==="string"&&sahneRol(d.rol)?d.rol:null}}catch(e){}return r}}
let SAHNE_SON=0;
function sahneYukle(zorla,sonra){
  if(!REMOTE||!KDB.sahneDurum||!R.uid)return;if(!zorla&&Date.now()-SAHNE_SON<10*6e4)return;SAHNE_SON=Date.now();
  KDB.sahneDurum().then(d=>{if(!d)return;R.sahne=d;R.sahneHata=false;LSset("kulis_sahne",d);if(state.tab==="ben"&&!$("#sheet.open .sh-buyuk"))render();if(sonra)sonra();else if($("#sheet.open .sh-buyuk"))sahneDetay(R.shSecili)}).catch(()=>{const ilk=!R.sahneHata;SAHNE_SON=Date.now()-9*6e4;R.sahneHata=true;if(ilk&&state.tab==="ben")render()});
}
function sahneAmpuller(b){return SAHNE_AD.map((_,i)=>`<span class="sh-amp${i<=b?" yan":""}"></span>`).join("")}
const sahneAcik=(d,id)=>!!(d&&d.roller&&d.roller.includes(id));
function sahneKartHTML(){
  const d=R.sahne;if(!d)return `<button class="sh-kart sh-bos" id="shKart" type="button"><span class="sh-k-ust">Sahne yolculuğun</span><b>${R.sahneHata?"Şu an hesaplanamadı, tekrar denemek için dokun":"Hesaplanıyor…"}</b></button>`;
  const kalan=d.sonraki?d.sonraki-d.alkis:0,rol=d.rol&&sahneRol(d.rol),acik=(d.roller||[]).length;
  return `<button class="sh-kart" id="shKart" type="button" aria-label="Sahne yolculuğun: ${SAHNE_AD[d.b]}${rol?", rolün "+rol[1]:""}, ${d.alkis} alkış. Ayrıntılar">
    <span class="sh-k-ust">Sahne yolculuğun · ${d.b+1}. basamak</span>
    <span class="sh-k-orta"><b>${SAHNE_AD[d.b]}</b>${rol?`<span class="sh-rolcip">${rol[2]} ${esc(rol[1])}</span>`:""}<small>${d.alkis} alkış${d.sonraki?` · ${SAHNE_YON[d.b+1]} ${kalan} alkış kaldı`:" · en üst basamak"}</small></span>
    <span class="sh-amps" aria-hidden="true">${sahneAmpuller(d.b)}</span>
    <span class="sh-k-alt">Roller ${acik}/${SAHNE_ROL.length} · Alkış keseni ${d.kese?d.kese.kalan:30}/30</span></button>`;
}
function sahneRolDetay(d,id){
  const r=sahneRol(id);if(!r)return "";const n=(d.sayac&&d.sayac[r[3]])||0,ac=sahneAcik(d,id),takili=d.rol===id,y=Math.min(100,Math.round(n*100/r[4]));
  return `<div class="sh-rd${ac?" acik":""}" id="shRd"><span class="sh-rd-ic" aria-hidden="true">${r[2]}</span><div class="sh-rd-m"><b>${esc(r[1])}</b><p>${esc(r[5])}</p>
    ${ac?`<small class="sh-rd-ok">Açıldı ✓</small>`:`<div class="sh-bar" role="progressbar" aria-valuemin="0" aria-valuemax="${r[4]}" aria-valuenow="${Math.min(n,r[4])}"><i style="width:${y}%"></i></div><small>${Math.min(n,r[4])}/${r[4]} ${SAHNE_BIRIM[r[3]]} · ${r[4]-n} ${SAHNE_BIRIM[r[3]]} kaldı</small>`}</div>
    ${ac?`<button class="btn ${takili?"line":""} sh-tak" id="shTak" data-rol="${takili?"":id}">${takili?"Profilimden çıkar":"Profilime tak"}</button>`:""}</div>`;
}
function sahneDetay(secili){
  const d=R.sahne;if(!d)return;R.shSecili=secili||null;
  const rol=d.rol&&sahneRol(d.rol),acik=(d.roller||[]).length,parca=d.parca||{};
  const kutu=SAHNE_ROL.map(r=>{const ac=sahneAcik(d,r[0]),n=(d.sayac&&d.sayac[r[3]])||0,y=Math.min(100,Math.round(n*100/r[4]));
    return `<button class="sh-rol${ac?" acik":""}${d.rol===r[0]?" takili":""}${secili===r[0]?" secili":""}" data-shrol="${r[0]}" aria-label="${esc(r[1])}: ${ac?"açık":"kilitli, "+Math.min(n,r[4])+"/"+r[4]}"><span class="sh-rol-ic" aria-hidden="true">${ac?r[2]:"🔒"}</span><b>${esc(r[1])}</b><small>${d.rol===r[0]?"Profilinde":ac?"Açık":Math.min(n,r[4])+"/"+r[4]}</small>${ac?"":`<i class="sh-mini"><i style="width:${y}%"></i></i>`}</button>`}).join("");
  openSheet(`<div class="sheet-head"><h2>Sahne yolculuğun</h2><button class="x" id="shX" aria-label="Kapat">${IC.close}</button></div>
    <div class="sh-buyuk"><small>${d.b+1}. basamak</small><b>${SAHNE_AD[d.b]}</b>${rol?`<span class="sh-rolcip buyuk">${rol[2]} ${esc(rol[1])}</span>`:""}<p>${d.alkis} alkış${d.sonraki?` · ${SAHNE_YON[d.b+1]} ${d.sonraki-d.alkis} alkış kaldı`:" · en üst basamaktasın"}</p>
      <div class="sh-amps buyuk" aria-label="7 basamaktan ${d.b+1}'i">${sahneAmpuller(d.b)}</div><div class="sh-uclar"><span>Seyirci</span><span>Efsane</span></div></div>
    <button type="button" class="sh-sira-ac" id="shSiraAc"><span aria-hidden="true">🏆</span><span><b>Alkış sıralaması</b><small>En çok alkış toplayanları gör, kaçıncı olduğunu öğren</small></span>${IC.chev||"›"}</button>
    <div class="sh-merdiven">${SAHNE_AD.map((a,i)=>`<span class="${i<=d.b?"gecti":""}${i===d.b?" simdi":""}"><b>${a}</b><small>${SAHNE_ESIK[i].toLocaleString("tr-TR")}</small></span>`).join("")}</div>
    <h3 class="sh-bas">Rollerin <span class="muted">${acik}/${SAHNE_ROL.length}</span></h3>
    <p class="muted sh-ac">Her rolü bir görevi tamamlayarak açarsın, açtığın her rol 25 alkış kazandırır. İstediğin rolü profiline takabilirsin. Kilitli bir role dokunursan ne kadar kaldığını görürsün.</p>
    <div class="sh-roller">${kutu}</div>${secili?sahneRolDetay(d,secili):""}
    <div class="sh-kese"><span>👏</span><div><b>Alkış keseni: ${d.kese?d.kese.kalan:30}/30</b><small>Kesen her pazartesi yeniden dolar. Beğendiğin itiraflardaki alkış ikonuna dokunarak alkış gönderirsin, her dokunuş 1 alkış. Bir itirafa en fazla 5 alkış verebilirsin. Gönderdiğin alkış kendi alkışından düşmez.</small></div></div>
    <h3 class="sh-bas">Nasıl alkış toplarsın?</h3>
    <p class="muted" style="font-size:13px;margin:0 0 6px">Her şeyin günlük bir sınırı var, mesaj yağdırarak kimse öne geçemez. Bir basamağa çıktığında bir daha düşmezsin.</p>
    <ul class="sh-liste">${SAHNE_KAYNAK.map(([k,a,b,p])=>`<li><span>${a}<small>${b}</small></span><b>${p}</b><em>${parca[k]||0}</em></li>`).join("")}</ul>
    <p class="hint" style="text-align:center;margin-top:12px">Profiline bakanlar basamağını, taktığın rolü ve toplam alkışını görür. Alkışlarını nereden topladığını bir tek sen görürsün.</p>`);
  $("#shX").onclick=closeSheet;
  {const sa=$("#shSiraAc");if(sa)sa.onclick=()=>alkisSiralama(()=>sahneDetay(R.shSecili))}
  document.querySelectorAll("[data-shrol]").forEach(b=>b.onclick=()=>{const id=b.dataset.shrol;sahneDetay(R.shSecili===id?null:id);const rd=$("#shRd");if(rd)rd.scrollIntoView({block:"nearest",behavior:"smooth"})});
  const tk=$("#shTak");if(tk)tk.onclick=()=>{const rol=tk.dataset.rol||null;tk.disabled=true;
    (KDB.sahneRolTak?KDB.sahneRolTak(rol):Promise.reject(new Error("yok"))).then(()=>{R.sahne.rol=rol;LSset("kulis_sahne",R.sahne);if(U[R.uid])U[R.uid].rol=rol;toast(rol?"Rolün profiline takıldı":"Rol profilinden çıkarıldı");sahneDetay(R.shSecili);try{track("sahne_rol")}catch(e){}})
    .catch(e=>{tk.disabled=false;toast(/kilitli/.test(String(e&&e.message))?"Bu rol henüz açılmamış":"Kaydedilemedi, tekrar dene")})};
}
// ---- İtirafa alkış (15 Aralık 2026): her dokunuş 1 alkış, bir itirafa en fazla 5, haftalık 30'luk keseden ----
const ALK={v:null,bekle:{},z:Promise.resolve()};
function alkVerdim(){if(!ALK.v){try{ALK.v=JSON.parse(localStorage.getItem("kulis_alkis_v")||"{}")||{}}catch(e){ALK.v={}}}return ALK.v}
function alkKaydet(){try{const v=alkVerdim(),k=Object.keys(v);if(k.length>500)k.slice(0,k.length-500).forEach(x=>delete v[x]);localStorage.setItem("kulis_alkis_v",JSON.stringify(v))}catch(e){}}
function alkisButon(p){
  if(!REMOTE||!p||!p.id||typeof KDB==="undefined"||!KDB.itirafAlkis)return "";
  const n=(p.al||0)+(ALK.bekle[p.id]||0),ben=(alkVerdim()[p.id]||0)+(ALK.bekle[p.id]||0);
  if(p.u==="me")return n?`<span class="r r-alkis benim" title="İtirafına gelen alkış" aria-label="İtirafına ${n} alkış geldi">${IC.alkis}<span class="n">${tepkiSayi(n)}</span></span>`:"";
  return `<button class="r r-alkis" type="button" data-alkis="${p.id}" aria-pressed="${ben>0}" title="Alkışla" aria-label="Alkışla${n?", "+n+" alkış":""}">${IC.alkis}<span class="r-yz">Alkışla</span>${n?`<span class="n">${tepkiSayi(n)}</span>`:""}</button>`;
}
function alkPost(id){return (R.mapped||[]).find(x=>x.id===id)||(typeof allPosts==="function"?allPosts().find(x=>x.id===id):null)}
function alkCiz(id){const p=alkPost(id);if(!p)return;document.querySelectorAll(`[data-alkis="${CSS.escape(id)}"]`).forEach(b=>{const t=document.createElement("span");t.innerHTML=alkisButon(p);const y=t.firstElementChild;if(y)b.replaceWith(y)})}
function alkArti(id){
  try{const b=document.querySelector(`[data-alkis="${CSS.escape(id)}"]`);if(!b)return;b.classList.remove("r-zipla");void b.offsetWidth;b.classList.add("r-zipla");setTimeout(()=>b.classList.remove("r-zipla"),500);
    if(window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches)return;
    const r=b.getBoundingClientRect();if(!r.width)return;const e=document.createElement("span");e.className="alk-arti";e.setAttribute("aria-hidden","true");e.textContent="+1";
    e.style.left=(r.left+r.width/2)+"px";e.style.top=r.top+"px";document.body.appendChild(e);setTimeout(()=>e.remove(),900)}catch(x){}
}
function alkisTikla(b){
  const id=b.dataset.alkis,p=alkPost(id);if(!id||!p||p.u==="me")return;
  const ben=(alkVerdim()[id]||0)+(ALK.bekle[id]||0);
  if(ben>=5){toast("Bu itirafa en fazla 5 alkış verebilirsin");return}
  const bekleyen=Object.values(ALK.bekle).reduce((a,x)=>a+x,0),kese=R.sahne&&R.sahne.kese&&typeof R.sahne.kese.kalan==="number"?R.sahne.kese.kalan:null;
  if(kese!==null&&kese-bekleyen<=0){toast("Bu haftalık alkış kesen boşaldı, pazartesi yeniden dolar");return}
  ALK.bekle[id]=(ALK.bekle[id]||0)+1;alkCiz(id);alkArti(id);
  ALK.z=ALK.z.then(()=>KDB.itirafAlkis(id).then(r=>{
    ALK.bekle[id]=Math.max(0,(ALK.bekle[id]||1)-1);if(!ALK.bekle[id])delete ALK.bekle[id];
    const v=alkVerdim();v[id]=r&&r.n||((v[id]||0)+1);alkKaydet();
    const pp=alkPost(id);if(pp&&r&&typeof r.al==="number")pp.al=Math.max(pp.al||0,r.al);
    if(R.sahne&&r&&typeof r.kalan==="number"){R.sahne.kese={kalan:r.kalan,toplam:30};LSset("kulis_sahne",R.sahne)}
    alkCiz(id);try{track("alkis_ver")}catch(e){}
  }).catch(e=>{
    ALK.bekle[id]=Math.max(0,(ALK.bekle[id]||1)-1);if(!ALK.bekle[id])delete ALK.bekle[id];
    const s=String(e&&e.message||"");
    if(/itirafsiz/.test(s)){if(typeof itkPencere==="function")itkPencere("alkis");alkCiz(id);return}
    if(/itiraf/.test(s)){const v=alkVerdim();v[id]=5;alkKaydet()}
    if(/kese/.test(s)&&R.sahne){R.sahne.kese={kalan:0,toplam:30};LSset("kulis_sahne",R.sahne)}
    alkCiz(id);
    toast(/itiraf/.test(s)?"Bu itirafa en fazla 5 alkış verebilirsin":/kese/.test(s)?"Bu haftalık alkış kesen boşaldı, pazartesi yeniden dolar":/kisi/.test(s)?"Aynı kişiye haftada en fazla 10 alkış gönderebilirsin":/dolu/.test(s)?"Bu itirafın sahibi bu hafta yeterince alkış aldı":/kendine/.test(s)?"Kendi itirafına alkış gönderemezsin":/engel/.test(s)?"Bu itirafa alkış gönderemezsin":/ban/.test(s)?"Hesabın kısıtlı olduğu için alkış gönderemezsin":/yok/.test(s)?"Bu itiraf şu an alkış alamıyor":"Alkış gönderilemedi, tekrar dene");
  }));
}
document.addEventListener("click",e=>{const b=e.target&&e.target.closest&&e.target.closest("[data-alkis]");if(!b)return;e.preventDefault();e.stopPropagation();alkisTikla(b)});
{const vbS=vBen;vBen=function(){const r=vbS.apply(this,arguments);try{
  if(!REMOTE||!state.me||view.querySelector("#shKart"))return r;sahneYukle();
  const yer=view.querySelector(".pro-btns")||view.querySelector(".pro2 .badges");if(!yer)return r;
  yer.insertAdjacentHTML("afterend",sahneKartHTML());const k=$("#shKart");if(k)k.onclick=()=>{if(!R.sahne){R.sahneHata=false;sahneYukle(true);render();return}try{track("sahne_ac")}catch(e){}sahneDetay();sahneYukle(true)};
}catch(e){}return r}}
try{NIC.alkis="alkis"}catch(e){}
{const bgS=bildirimeGit;bildirimeGit=function(n){if(n&&n.go&&n.go.sahne){try{if(!n.read){n.read=true;if(REMOTE&&KDB.markNotifsRead)KDB.markNotifsRead([n.id]).catch(()=>{})}closeSheet();state.tab="ben";render();setTimeout(()=>{if(R.sahne)sahneDetay();sahneYukle(true)},260)}catch(e){}return}return bgS.apply(this,arguments)}}
setTimeout(()=>{try{sahneYukle()}catch(e){}},8000);

// ---- Alkış sıralaması (herkes görür) ----
let SIRA_ON=null;
const siraAcik=()=>!!$("#sheet #srX")&&$("#scrim").classList.contains("open");
function alkisSiralama(geri){
  if(!REMOTE||!KDB.alkisSirasi){toast("Sıralamayı görmek için giriş yapmalısın");return}
  const ciz=(v,hata)=>{
    const l=v&&v.liste||[],ben=v&&v.ben||{};
    const satir=(x,i)=>{const rol=x.rol&&sahneRol(x.rol),benim=x.u===R.uid;
      return `<li class="${benim?"benim":""}"><button type="button" ${benim?"":`data-sirau="${x.u}"`}><span class="sr-no${i<3?" s"+(i+1):""}">${i+1}</span>${sahneSiraAv(x)}<span class="sr-ad"><b>${esc(x.n||"kullanıcı")}${benim?" (sen)":""}</b><small>${SAHNE_AD[x.b]||SAHNE_AD[0]}${rol?" · "+rol[2]+" "+esc(rol[1]):""}</small></span><span class="sr-alk">${(x.alkis||0).toLocaleString("tr-TR")}<small>alkış</small></span></button></li>`};
    openSheet(`<div class="sheet-head"><h2>Alkış sıralaması</h2><button class="x" id="srX" aria-label="Kapat">${IC.close}</button></div>
      <p class="muted sh-ac">En çok alkış toplayan 50 kişi. Liste birkaç dakikada bir yenilenir.</p>
      ${hata?`<p class="empty">Sıralama şu an yüklenemedi. <button class="dice" id="srTekrar" type="button">Tekrar dene</button></p>`:!v?`<p class="empty">Yükleniyor…</p>`:l.length?`<ol class="sh-sira">${l.map(satir).join("")}</ol>`:`<p class="empty">Henüz sıralamada kimse yok.</p>`}
      ${v&&!hata?`<div class="sh-sira-ben">${ben.sira?`Sen <b>${ben.sira.toLocaleString("tr-TR")}.</b> sıradasın · ${(ben.alkis||0).toLocaleString("tr-TR")} alkış`:"Alkış topladıkça sen de bu listeye girersin."}</div>`:""}
      ${geri?`<button class="btn line wide" id="srGeri" type="button" style="margin-top:12px">Geri dön</button>`:""}`);
    $("#srX").onclick=closeSheet;const g=$("#srGeri");if(g)g.onclick=geri;const t=$("#srTekrar");if(t)t.onclick=()=>alkisSiralama(geri);
    document.querySelectorAll("#sheet [data-sirau]").forEach(b=>b.onclick=()=>{const x=l.find(y=>y.u===b.dataset.sirau);if(!x)return;
      if(!U[x.u])putUser(x.u,{n:x.n,c:x.c,s:x.s,g:x.g,av:x.av,sahne:x.b,rol:x.rol,alkis:x.alkis});else{U[x.u].alkis=x.alkis;U[x.u].sahne=x.b;U[x.u].rol=x.rol||null}
      showProfile(x.u)});
  };
  if(SIRA_ON&&Date.now()-SIRA_ON.ts<60e3){ciz(SIRA_ON.v);return}
  ciz(null);try{track("alkis_sira")}catch(e){}
  KDB.alkisSirasi().then(v=>{SIRA_ON={ts:Date.now(),v};if(siraAcik())ciz(v)}).catch(()=>{if(siraAcik())ciz(null,true)});
}
function sahneSiraAv(x){
  const harf=esc((x.n||"?").charAt(0).toLocaleUpperCase("tr"));
  return x.av?`<span class="sr-av"><img src="${esc(presetURI(x.av))}" alt="" loading="lazy"></span>`:`<span class="sr-av" style="background:${/^#[0-9a-fA-F]{6}$/.test(x.c||"")?x.c:"#7CC4FF"}">${harf}</span>`;
}
