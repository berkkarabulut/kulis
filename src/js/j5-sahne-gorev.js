/* ============ KULİS SAHNE GÖREVLERİ (2 Ocak 2027) ============
   10 günde yedi görev, hepsini bitirene 1 hafta Premium Gold. 10 gün üyeye göre başlar, dolunca yenilenir. Sayan ve ödülü veren sunucu (sahneGorev).
   Yerleri: Profilim > Sahnen kutusu (a7), akışın üstünde sıradaki görev şeridi, bildirim. Görmeyen üyede (hediyesi olan, açılış dönemi dışı) hiçbir iz yok. Görünüm Kurucu görevlerinin sınıflarını kullanır. */
R.sg=null;let sgSon=0,sgBek=null;
const SG_LISTE=[
  {k:"profil",t:"Profilini tamamla",d:"Avatarını yap, kapağını, şehrini ve ilgi alanlarını seç, kendini bir cümleyle anlat.",b:"Profili düzenle",kb:"Düzenle"},
  {k:"itiraf",t:"5 ayrı gün itiraf yaz",d:"Anonim itiraflar da sayılır.",h:5,b:"İtiraf et",kb:"Yaz"},
  {k:"tepki",t:"5 ayrı gün tepki bırak",d:"Günde bir itirafa tepki vermen yeterli.",h:5,b:"Akışa git",kb:"Git"},
  {k:"yorum",t:"5 ayrı gün yorum yaz",d:"Günde bir yorum, en az 10 harf.",h:5,b:"Akışa git",kb:"Git"},
  {k:"soru",t:"3 ayrı gün Günün sorusunu cevapla",d:"Cevabın o günün itirafı yerine de geçer.",h:3,b:"Soruya git",kb:"Cevapla"},
  {k:"hikaye",t:"Profiline hikâye koy",d:"Bir tane yeterli.",b:"Hikâye paylaş",kb:"Paylaş"},
  {k:"takip",t:"3 kişiyi takip et",d:"İtiraflarını beğendiğin üyelerden başla.",h:3,b:"Akışa git",kb:"Git"}];
const SG_EKSIK={avatar:"kendi avatarın",kapak:"kapak",sehir:"şehir",ilgi:"ilgi alanları",cumle:"kendini anlatan cümle"};
const sgVar=()=>!!(REMOTE&&state.me&&R.sg&&!R.sg.yok&&R.sg.gorevler);
const sgSay=()=>sgVar()?SG_LISTE.filter(x=>R.sg.gorevler[x.k]).length:0;
const sgTarih=t=>new Date(t).toLocaleDateString("tr-TR",{day:"numeric",month:"long",timeZone:"Europe/Istanbul"});
const sgKalan=()=>{const g=Math.ceil((R.sg.son-Date.now())/864e5);return g<=1?"Son gün":`${g} gün kaldı`};
const sgSiradaki=()=>sgVar()?SG_LISTE.find(x=>!R.sg.gorevler[x.k]):null;
function sgGetir(zorla){
  if(!REMOTE||!R.uid||!window.KDB||!KDB.sahneGorev||!R.acilis||!R.gorevKapali)return Promise.resolve(null);
  if(sgBek)return sgBek;if(!zorla&&Date.now()-sgSon<6e4)return Promise.resolve(R.sg);
  sgBek=Promise.resolve(KDB.sahneGorev()).then(g=>{sgBek=null;sgSon=Date.now();if(!g)return R.sg;const o=R.sg;R.sg=g;
    if(o&&o.gorevler&&g.gorevler&&o.tur===g.tur){
      if(!o.bitti&&g.bitti){R.hediyeTs=0;sgKutu("Görevler tamam, 1 hafta Premium Gold kazandın","Yeni görevlerin "+sgTarih(g.son)+" günü başlıyor");track("sahne_gorev_bitti")}
      else{const y=SG_LISTE.find(x=>!o.gorevler[x.k]&&g.gorevler[x.k]),a=SG_LISTE.find(x=>x.h&&!g.gorevler[x.k]&&(g.sayi[x.k]||0)>(o.sayi[x.k]||0));
        if(y)sgKutu("Görev tamam: "+y.t,`Kulis Sahne Görevleri · ${sgSay()}/7`);else if(a)sgKutu(`${a.t}: ${g.sayi[a.k]}/${a.h}`,`Kulis Sahne Görevleri · ${sgSay()}/7`)}}
    if(state.tab==="ben"||state.tab==="akis"){if(JSON.stringify(o)!==JSON.stringify(g)&&openIdx<0)render()}if($("#sgIc"))sgCiz();return g}).catch(()=>{sgBek=null;return R.sg});
  return sgBek}
function sgKutu(b,s){
  $("#gvToast")&&$("#gvToast").remove();const el=document.createElement("div");el.id="gvToast";el.setAttribute("role","status");
  el.innerHTML=`<span class="gvt-i" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></span><span class="gvt-m"><b>${b}</b><small>${s}</small></span><button class="gvt-b" id="gvtB">Gör</button><button class="gvt-x" id="gvtX" aria-label="Kapat">${IC.close}</button>`;
  document.body.appendChild(el);requestAnimationFrame(()=>el.classList.add("show"));const kapat=()=>{el.classList.remove("show");setTimeout(()=>el.remove(),300)};
  $("#gvtX").onclick=kapat;$("#gvtB").onclick=()=>{kapat();showSahneGorev()};setTimeout(kapat,8000)}
function sgCiz(){
  const box=$("#sgIc");if(!box||!sgVar())return;const g=R.sg,n=sgSay();
  const ust=g.bitti?`<div class="gv-odul">${IC.spark}<span><b>1 hafta Premium Gold kazandın.</b> Premium açıldığı gün sana haber vereceğiz. ${g.dolu?"Biriken 4 haftanla üst sınıra ulaştın.":`Yeni görevlerin ${sgTarih(g.son)} günü başlıyor.`}</span></div>`
    :g.ekip?`<p class="muted gv-acik">Yönetici olduğun için görevleri görüyorsun. 1 aylık hediyen olduğu için ayrıca hafta yazılmaz.</p>`
    :g.dolu?`<p class="muted gv-acik">Görevlerden en fazla <b>4 hafta</b> Premium Gold birikiyor, sen hepsini topladın.</p>`
    :`<p class="muted gv-acik">Görevlerin hepsini bitirirsen <b>1 hafta Premium Gold</b> kazanırsın. 10 gün dolunca görevler yenilenir, yeniden kazanabilirsin. En fazla 4 hafta birikir.</p>`;
  box.innerHTML=`<div class="gv-ust">${gorevHalka(n,7,84)}<div><b>${n}/7</b><span>${g.bitti?"Hepsini bitirdin":sgKalan()+", "+sgTarih(g.son-1)+" gecesi biter"}</span></div></div>${ust}
    <ol class="gv-l">${SG_LISTE.map((x,i)=>{const ok=!!g.gorevler[x.k],alt=x.h?`${Math.min(g.sayi[x.k]||0,x.h)}/${x.h} ${x.k==="takip"?"kişi":"gün"}`:x.k==="profil"&&g.eksik.length?"Eksik: "+g.eksik.map(e=>SG_EKSIK[e]||e).join(", "):"";
      return `<li class="gv-g${ok?" ok":""}"><span class="gv-tik" aria-hidden="true">${ok?'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.500 4.500L19 7.500"/></svg>':i+1}</span>
        <div class="gv-m"><b>${x.t}</b><small>${ok?"Tamamlandı":x.d}</small>${!ok&&alt?`<em>${alt}</em>`:""}</div>${ok?"":`<button class="btn sm gv-b" data-sg="${x.k}">${x.b}</button>`}<span class="sr-only">${ok?"tamamlandı":"yapılmadı"}</span></li>`}).join("")}</ol>
    <p class="hint gv-not">Yaptığın bir görev görünmüyorsa bir dakika sonra bu ekranı yeniden aç.</p>`;
  box.querySelectorAll("[data-sg]").forEach(b=>b.onclick=()=>sgYap(b.dataset.sg));
}
function sgYap(k){
  track("sahne_gorev_"+k);closeSheet();
  if(k==="profil"){showEditProfile(R.sg.eksik.length===1&&R.sg.eksik[0]==="sehir"?"sehir":undefined);return}
  if(k==="itiraf"){showConfess();return}
  if(k==="hikaye"&&typeof krAvatar==="function"){krAvatar(()=>kareAc("hikaye"));return}
  if(openIdx>=0)closeChat();state.tab="akis";render();
  if(k==="soru"){const q=$("#view .qc .btn,#view .qc button");if(q){q.scrollIntoView({block:"center"});return}}
  scrollTo(0,0)}
function showSahneGorev(){
  if(!sgVar()){sgGetir(true).then(()=>{if(sgVar())showSahneGorev();else if(R.hediyeGun>0)hediyePencere();else toast("Görevler şu an açık değil")});return}
  openSheet(`<div class="sheet-head"><h2>Kulis Sahne Görevleri</h2></div><div id="sgIc"></div>`);sgCiz();sgGetir(true);track("sahne_gorev_ac")}
// akışın üstünde sıradaki görev; çarpıya basan o gün bir daha görmez
{const r0=render;render=function(){r0.apply(this,arguments);
  if(!sgVar()||R.sg.bitti||R.sg.dolu||state.tab!=="akis"||LS("kulis_sg_serit","")===yerelGun()||$("#sgSerit"))return;
  const s=sgSiradaki(),v=$("#view");if(!s||!v)return;const n=sgSay();
  v.insertAdjacentHTML("afterbegin",`<div class="gv-serit" id="sgSerit"><button class="gvs-a" id="sgsAc"><span class="gvs-h">${gorevHalka(n,7,34)}<b>${n}</b></span><span class="gvs-m"><b>Kulis Sahne Görevleri</b><small>${s.t}${s.h?` (${R.sg.sayi[s.k]||0}/${s.h})`:""}</small></span></button><button class="btn sm" id="sgsYap">${s.kb}</button><button class="gvs-x" id="sgsX" aria-label="Bugünlük kapat">${IC.close}</button></div>`);
  $("#sgsAc").onclick=showSahneGorev;$("#sgsYap").onclick=()=>sgYap(s.k);$("#sgsX").onclick=()=>{LSset("kulis_sg_serit",yerelGun());$("#sgSerit").remove();track("sahne_gorev_serit_kapat")}}}
// üye bir şey yapınca sayım yenilenir (sunucunun işaretlemesi birkaç saniye sürer)
{let z=0;const yenile=()=>{if(!sgVar()||R.sg.bitti)return;clearTimeout(z);z=setTimeout(()=>sgGetir(true),5000)};
  const t0=track;track=function(ad){const r=t0.apply(this,arguments);if(["itiraf_yazildi","yorum","yorum_anonim","hikaye_uye"].includes(ad))yenile();return r};
  document.addEventListener("click",e=>{if(e.target.closest&&e.target.closest("[data-react],[data-krt]"))yenile()},true)}
// bildirimden
{const b0=bildirimeGit;bildirimeGit=function(n){if(n&&n.type==="sahne"){if(!n.read){n.read=true;if(REMOTE&&window.KDB&&KDB.markNotifsRead)KDB.markNotifsRead([n.id]).catch(()=>{})}closeSheet();showSahneGorev();return}return b0.apply(this,arguments)}}
// açılışta ve görevler kapanınca bir kez
{let ilk=0;const t=setInterval(()=>{if(ilk)return;if(REMOTE&&R.uid&&state.me&&R.acilis&&R.gorevKapali&&window.KDB&&KDB.sahneGorev){ilk=1;clearInterval(t);setTimeout(()=>sgGetir(true),2500)}},2000)}
