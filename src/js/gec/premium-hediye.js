/* ============ YÖNETİM > PREMİUM HEDİYESİ VE PREMİUMLAR (2 Ocak 2027) ============
   Berk: "hak edenlerin sağına, oradaki tüm üyelerin sağına, paneldeki herkese hediye et butonu", "1 ile 12 arasında ay seçip hediye edeceğiz", "ayrı bir ekranda toplarsın, Premiumlar diye".
   İki panel de AYNI butonu (phBtn), pencereyi (phAc) ve listeyi (phHTML) kullanır. Pano bunlara YP_KOPRU üzerinden erişir.
   Sunucu: functions/premium-hediye.js. Açılış dönemi sürerken hediye bekler, Premium satışı başlayınca üyenin hesabında kendiliğinden başlar.
   Banlı üyede buton çıkmaz. Pencere .ym-ort sınıfındadır: geri tuşu ve Esc kendiliğinden çalışır. */
const PH={d:null,at:0,yuk:false,hata:false,ac:false};
const PH_IK='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="4" y="11" width="16" height="9.500" rx="1.500"/><path d="M3 7.500h18V11H3zM12 7.500v13M12 7.500C9 7.500 7.500 6.300 7.500 5S9 3 10 3.700 12 7.500 12 7.500zM12 7.500c3 0 4.500-1.200 4.500-2.500S15 3 14 3.700 12 7.500 12 7.500z"/></svg>';
const phBtn=(uid,ad)=>R.bans&&R.bans.has(uid)?"":`<button type="button" class="phB" data-ph="${esc(uid)}" aria-label="${esc(ad||"Üye")} adlı üyeye Premium hediye et">${PH_IK}<span>Hediye et</span></button>`;
function phYen(){if($("#adm.open")&&["premium","gorev"].includes(ADM.tab)&&!document.activeElement.closest("#adm input"))openAdminRemote();ypHaber()}
// 5 dakika saklanır; okunamazsa 1 dakika sonra yeniden denenir
function phYukle(zorla){if(!window.KDB||!KDB.adminPremiumlar||PH.yuk||!zorla&&Date.now()-PH.at<(PH.hata?6e4:3e5))return;PH.yuk=true;
  KDB.adminPremiumlar().then(d=>{if(!d||!Array.isArray(d.l))throw 0;PH.d=d;PH.hata=false}).catch(()=>{PH.hata=true}).then(()=>{PH.yuk=false;PH.at=Date.now();phYen()})}
const phBul=uid=>PH.d&&PH.d.l.find(x=>x.uid===uid)||null;
// "3 ay hediye edildi" ya da boş
const phVerildi=uid=>{const x=phBul(uid);return x&&x.ay?`${x.ay} ay hediye edildi`:""};
const phTarih=t=>new Date(t).toLocaleDateString("tr-TR",{timeZone:"Europe/Istanbul",day:"numeric",month:"long",year:"numeric"});
const PH_CSS=`.ph{--p1:var(--s1,var(--yuzey));--pl:var(--ln,var(--cizgi));--pi:var(--ink,var(--kagit));--pm:var(--mu,var(--soluk));--pc:var(--ac,var(--nar));color:var(--pi)}
.ph button{font:inherit;color:inherit;background:none;border:0;cursor:pointer}.ph-o{margin:0 0 14px;font-size:16px;line-height:1.45}
.ph-f{display:flex;gap:8px;overflow-x:auto;scrollbar-width:none;margin:0 -16px 14px;padding:0 16px}.ph-f::-webkit-scrollbar{display:none}
.ph .ph-f button{flex:none;min-height:44px;padding:0 14px;border:1px solid var(--pl);border-radius:12px;background:var(--p1);font-size:14.5px;font-weight:600}.ph .ph-f [aria-pressed=true]{border-color:var(--pc);box-shadow:inset 0 0 0 1px var(--pc)}
.ph-l{border:1px solid var(--pl);border-radius:12px;background:var(--p1);overflow:hidden}.ph-s{display:flex;align-items:stretch;border-bottom:1px solid var(--pl)}.ph-s:last-child{border-bottom:0}
.ph-i{flex:1;min-width:0;padding:12px 14px}.ph-i b{display:block;font-size:15.5px;font-weight:600;overflow-wrap:anywhere}.ph-i span{display:block;margin-top:2px;font-size:14px;line-height:1.4}.ph-i small{display:block;margin-top:3px;font-size:13.5px;line-height:1.4;color:var(--pm);overflow-wrap:anywhere}
.ph-y{margin:0;padding:18px 14px;color:var(--pm);font-size:14.5px}.ph-n{margin:14px 0 0;color:var(--pm);font-size:13.5px;line-height:1.5}.ph .phB{color:var(--pc);font:600 12.5px/1.15 Figtree,system-ui,sans-serif}`;
const PH_F=[["hepsi","Hepsi",()=>true],["hediye","Hediye edilen",x=>x.ay>0],["sahne","Görevden kazanan",x=>x.sahne>0],["davet","Davetten kazanan",x=>x.davet],["satin","Satın alan",x=>x.satin]];
// olay: süzgeç butonunun hangi panelin tıklamasına bağlanacağı ("v2f" = Pano, "phf" = Klasik Panel)
function phHTML(sec,olay){phYukle();
  const d=PH.d;if(!d)return `<style>${PH_CSS}</style><div class="ph"><div class="ph-l"><p class="ph-y">${PH.hata?"Liste şu an okunamadı. Bir dakika sonra kendiliğinden yeniden denenir.":"Yükleniyor…"}</p></div></div>`;
  const s=Date.now(),f=PH_F.find(x=>x[0]===sec)||PH_F[0],sonTs=x=>x.v.length?x.v[0].ts:0,l=d.l.filter(f[2]).sort((a,b)=>sonTs(b)-sonTs(a)||b.until-a.until||b.bekleyen-a.bekleyen),hd=d.l.filter(x=>x.ay>0),ay=hd.reduce((t,x)=>t+x.ay,0);
  const satir=x=>{const dr=[x.until>s?`Premium açık, ${phTarih(x.until)} tarihinde bitiyor`:"",x.bekleyen>0?`${x.bekleyen} gün bekliyor, satış başlayınca başlayacak`:""].filter(Boolean).join(". ")||"Süresi bitti";
    return `<div class="ph-s"><div class="ph-i"><b>${esc(x.n||"?")}</b><span>${dr}</span>${x.v.map(v=>`<small>${v.ay} ay hediye, ${phTarih(v.ts||s)}, ${v.by==="gorev"?"Kurucu görevlerini bitirdi":v.by==="eksik"?"Kurucu görevlerinde bir eksiği vardı":v.by==="ekip"?"Yönetici":"veren: "+esc(admName(v.by)||"Ekip")}</small>`).join("")}${x.sahne?`<small>Sahne Görevleri'nden ${x.sahne} hafta</small>`:""}${x.davet?"<small>Davet ödülü var</small>":""}${x.satin?"<small>Satın aldı</small>":""}</div>${phBtn(x.uid,x.n)}</div>`};
  return `<style>${PH_CSS}</style><div class="ph"><p class="ph-o">${hd.length?`<b>${hd.length} üyeye</b> toplam ${ay} ay Premium hediye edildi.`:"Henüz kimseye Premium hediye edilmedi."}${d.acilis?" Premium satışı daha başlamadı, hediyeler bekliyor.":""}</p>
  <div class="ph-f scroll" role="group" aria-label="Süz">${PH_F.map(([k,n,t])=>`<button type="button" data-${olay}="${olay==="v2f"?"premium:":""}${k}" aria-pressed="${k===f[0]}">${n} (${d.l.filter(t).length})</button>`).join("")}</div>
  <div class="ph-l">${l.length?l.map(satir).join(""):`<p class="ph-y">Burada üye yok.</p>`}</div>
  <p class="ph-n">Hediye etmek için üyenin yanındaki “Hediye et”e bas. Üyeler ve Kurucu görevleri ekranlarında da var.</p></div>`}
function phKlasik(){setTimeout(()=>document.querySelectorAll("#adm [data-phf]").forEach(b=>b.onclick=()=>{ADM.phf=b.dataset.phf;openAdminRemote()}),0);
  return `<p class="ym-ara">Premium hediye edilen, davetten kazanan ve satın alan üyeler.</p>`+phHTML(ADM.phf,"phf")}
const phMetin=ay=>`Kulis'te olduğun için teşekkür ederiz. Sana ${ay} ay Kulis Premium hediye ettik. ${R.acilis?"Premium açıldığı gün hesabında kendiliğinden başlayacak. Senden ödeme ya da kart bilgisi istemeyeceğiz.":"Hemen kullanmaya başlayabilirsin, hesabında açık."}`;
const PH_HATA={ban:"Bu üye banlı, hediye edilemez",uye:"Bu üye bulunamadı, hesabını silmiş olabilir",yetki:"Bunu sadece yöneticiler yapabilir"};
async function phAc(uid){
  if(PH.ac)return;PH.ac=true;phYukle();
  const ad=admName(uid)||"Üye",on=phVerildi(uid),id=[...crypto.getRandomValues(new Uint8Array(12))].map(x=>x.toString(16).padStart(2,"0")).join("");
  let ay=1,elle=false,is=false;
  const son=admPencere(`<h3>${esc(ad)} adlı üyeye Premium hediye et</h3><p>${on?`Bu üyeye daha önce ${esc(on)}. Yenisi üstüne eklenir. `:""}${R.acilis?"Premium satışı başlayınca hesabında kendiliğinden başlar.":"Hemen başlar. Premium'u varsa süresine eklenir."}</p>
    <div class="ph-ay" role="radiogroup" aria-label="Kaç ay">${[...Array(12)].map((_,i)=>`<button type="button" role="radio" data-phay="${i+1}" aria-checked="${!i}">${i+1} ay</button>`).join("")}</div>
    <label class="ph-hb"><input type="checkbox" checked data-phhb> Üyeye bildirim gitsin</label>
    <textarea class="ph-mt" data-phmt rows="5" maxlength="500" aria-label="Üyeye gidecek yazı">${esc(phMetin(1))}</textarea>
    <button class="btn wide ym-p-ana" data-phok>1 ay hediye et</button><button class="ym-p-vaz" data-ympv>Vazgeç</button>`),o=admPencere.son,q=s=>o.querySelector(s),mt=q("[data-phmt]"),hb=q("[data-phhb]"),ok=q("[data-phok]");
  const ciz=()=>{o.querySelectorAll("[data-phay]").forEach(b=>b.setAttribute("aria-checked",+b.dataset.phay===ay));mt.hidden=!hb.checked;if(!elle)mt.value=phMetin(ay);ok.textContent=`${ay} ay hediye et`;ok.disabled=is||hb.checked&&!mt.value.trim()};
  o.querySelectorAll("[data-phay]").forEach(b=>b.onclick=()=>{if(is)return;ay=+b.dataset.phay;ciz()});
  mt.oninput=()=>{elle=!!mt.value.trim()&&mt.value!==phMetin(ay);ok.disabled=is||!mt.value.trim()};hb.onchange=ciz;
  ok.onclick=async()=>{if(is)return;const m=hb.checked?mt.value.trim():"";is=true;ok.disabled=true;ok.textContent="Hediye ediliyor…";mt.disabled=hb.disabled=true;o.querySelectorAll("[data-phay]").forEach(b=>b.disabled=true);
    try{await KDB.premiumHediye({uid,ay,id,metin:m});o._kapa(true);toast(`${ad}: ${ay} ay Premium hediye edildi`);phYukle(true)}
    // id ve ay aynı kalır: cevap yolda kaybolduysa yeniden basmak ikinci hediye yazmaz. Bu yüzden hatadan sonra ay değiştirilemez.
    catch(e){is=false;const n=PH_HATA[String(e&&e.message||"").trim()];if(n){o._kapa(null);toast(n)}else{ok.disabled=false;ok.textContent="Yeniden dene";toast("Olmadı. İnternetini kontrol edip yeniden dene, hediye iki kez yazılmaz.")}}};
  try{await son}finally{PH.ac=false}}
// Klasik Panel: bütün "Hediye et" butonları tek yerden dinlenir (openAdminRemote bir kez bağlar)
function phDinle(el){if(el.phHazir)return;el.phHazir=true;el.addEventListener("click",e=>{const b=e.target.closest("[data-ph]");if(b)phAc(b.dataset.ph)})}
