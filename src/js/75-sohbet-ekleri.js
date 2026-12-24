/* ============ SOHBET EKLERİ (Aralık 2026) ============
   1) Mesaj düzenleme: kendi yazı mesajını 15 dakika içinde düzenle, altında "düzenlendi" yazar.
   2) Sohbet listesi: sabitle (en fazla 3), arşivle, sessize al (telefona bildirim ve ses gelmez).
   3) Sohbette arama: yüklü mesajlar içinde kelime ara, eşleşmeler arasında gezin.
   4) Sesli mesaj hızı: 1x / 1,5x / 2x (bu cihazda hatırlanır).
   Her parça kendi try/catch'i içinde: biri hata verirse sadece o özellik susar, sohbet çalışmaya devam eder. */
const DUZ_SURE=15*60e3;
let DUZ=null;// {id,cid}
let SAYAR={},SAYAR_GELDI=false;// sohbet kimliği -> {sb,ar,ss,g} (g: en son gördüğüm mesajın/eşleşmenin zamanı, h4-gorulen.js)
let ARSIV_AC=false;
const SES_HIZLAR=[1,1.5,2];
let SES_HIZ=(()=>{try{const v=+localStorage.getItem("kulis_ses_hiz");return SES_HIZLAR.includes(v)?v:1}catch(e){return 1}})();
const hizYazi=v=>(v===1.5?"1,5":String(v))+"x";
const sAyar=cid=>(cid&&SAYAR[cid])||{};

/* ---------- 1) Mesaj düzenleme ---------- */
const duzenlenebilir=m=>REMOTE&&m&&m.me&&m.id&&!m.sil&&!m.mod&&!m.kind&&!m.g&&typeof m.t==="string"&&m.t.length>0&&m.ts&&(Date.now()-m.ts<DUZ_SURE-15e3);
{const mhD=msgHTML;msgHTML=function(m,lk){
  let h=mhD(m,lk);
  try{if(m&&m.ed&&!m.sil&&!m.mod&&!m.kind&&!lk){const i=h.indexOf("</div>");if(i>0)h=h.slice(0,i)+'<span class="m-ed">düzenlendi</span>'+h.slice(i)}}catch(e){}
  return h}}
{const mmD=mesajMenu;mesajMenu=function(el){
  const r=mmD.apply(this,arguments);
  try{const c=state.chats[openIdx];const m=c&&el&&c.msgs.find(x=>x.id===el.dataset.mid);
    const menu=$("#sheet .menu");
    if(menu&&duzenlenebilir(m)&&c.id&&!$("#mmDz")){
      const b=document.createElement("button");b.id="mmDz";b.innerHTML=`${IC.edit}Düzenle`;
      const kp=$("#mmKp");if(kp)kp.after(b);else menu.prepend(b);
      b.onclick=()=>{closeSheet();duzenleBasla(m)}}
  }catch(e){}
  return r}}
function duzenleBasla(m){
  const c=state.chats[openIdx];if(!c||!m)return;
  DUZ={id:m.id,cid:c.id};CEVAP=null;const cv=$("#cvBar");if(cv)cv.remove();
  duzenleCubuk();const t=$("#mIn");if(t){t.value=m.t;t.dispatchEvent(new Event("input"));t.focus();try{t.setSelectionRange(t.value.length,t.value.length)}catch(e){}}
  duzenleBagla();track("mesaj_duzenle_ac");
}
function duzenleBitir(){DUZ=null;const b=$("#dzBar");if(b)b.remove();const t=$("#mIn");if(t){t.value="";t.dispatchEvent(new Event("input"))}}
function duzenleCubuk(){
  const kutu=$("#chatIn .composer .box");if(!kutu||!DUZ)return;
  let b=$("#dzBar");if(!b){b=document.createElement("div");b.id="dzBar";b.className="cv-bar dz-bar";kutu.before(b)}
  b.innerHTML=`<div><b>Mesajı düzenliyorsun</b><span>Kaydedince karşı taraf “düzenlendi” yazısını görür</span></div><button id="dzX" aria-label="Düzenlemekten vazgeç">${IC.close}</button>`;
  $("#dzX").onclick=duzenleBitir;
}
function duzenleBagla(){
  const g=$("#mGo"),t=$("#mIn");if(!g||!t||!DUZ)return;
  if(g.onclick&&!g.onclick._dz)g._orj=g.onclick;
  const fn=()=>{
    if(!DUZ){if(g._orj)g._orj();return}
    const c=state.chats[openIdx];const m=c&&c.msgs.find(x=>x.id===DUZ.id);
    if(!c||c.id!==DUZ.cid||!m){duzenleBitir();return}
    const v=t.value.trim();if(!v)return;
    if(v===m.t){duzenleBitir();return}
    if(!duzenlenebilir(m)){toast("Mesajı ancak gönderdikten sonraki 15 dakika içinde düzenleyebilirsin");duzenleBitir();return}
    const mc=modCheck(v,"mesaj");if(mc){$("#mWarn").innerHTML=`<p class="warn">${mc}</p>`;return}
    const bad=contactBlock(v);if(bad){$("#mWarn").innerHTML=`<p class="warn">Bu mesaj kaydedilmedi: ${bad} paylaşılamaz. Sohbetler sitede kalır, böylece iki taraf da güvende olur.</p>`;return}
    const eski=m.t,sonMu=c.msgs[c.msgs.length-1]===m;
    m.t=v;m.ed=true;duzenleBitir();drawChat();track("mesaj_duzenle");
    KDB.mesajDuzenle(c.id,m.id,v,sonMu).then(()=>toast("Mesaj düzenlendi")).catch(e=>{m.t=eski;m.ed=false;drawChat();toast(e.code==="permission-denied"?"Düzenlenemedi, süresi dolmuş olabilir.":"Düzenlenemedi. "+hataNeden(e))});
  };
  fn._dz=1;g.onclick=fn;
}

/* ---------- 3) Sohbette arama ---------- */
let SOHARA={acik:false,q:"",i:0};
const araNorm=s=>String(s||"").toLocaleLowerCase("tr").normalize("NFC");
function araButon(){
  const h=$("#chatIn .chat-h");if(!h||$("#cAra"))return;
  const b=document.createElement("button");b.className="hb";b.id="cAra";b.setAttribute("aria-label","Sohbette ara");b.title="Sohbette ara";
  b.innerHTML='<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/></svg>';
  const rep=$("#cRep");if(rep)rep.before(b);else h.appendChild(b);
  b.onclick=()=>{SOHARA.acik?araKapat():araAc()};
}
function araAc(){
  SOHARA={acik:true,q:"",i:0};
  const h=$("#chatIn .chat-h");if(!h)return;
  let bar=$("#araBar");if(!bar){bar=document.createElement("div");bar.id="araBar";bar.className="ara-bar";h.after(bar)}
  bar.innerHTML=`<input id="araIn" type="search" enterkeyhint="search" autocomplete="off" placeholder="Bu sohbette ara" aria-label="Bu sohbette ara"><span id="araSay" aria-live="polite"></span><button id="araYuk" aria-label="Önceki eşleşme">‹</button><button id="araAsa" aria-label="Sonraki eşleşme">›</button><button id="araX" aria-label="Aramayı kapat">${IC.close}</button>`;
  const inp=$("#araIn");inp.focus();
  inp.oninput=()=>{SOHARA.q=inp.value.trim();SOHARA.i=-1;araUygula(true)};
  inp.onkeydown=e=>{if(e.key==="Enter"){e.preventDefault();araGit(e.shiftKey?-1:1)}else if(e.key==="Escape"){e.stopPropagation();araKapat()}};
  $("#araYuk").onclick=()=>araGit(-1);$("#araAsa").onclick=()=>araGit(1);$("#araX").onclick=araKapat;
  araUygula(false);track("sohbet_ara");
}
function araKapat(){SOHARA={acik:false,q:"",i:0};const b=$("#araBar");if(b)b.remove();document.querySelectorAll("#msgs .ara-es,#msgs .ara-akt").forEach(x=>x.classList.remove("ara-es","ara-akt"))}
function araEslesen(){
  const c=state.chats[openIdx];if(!c||!SOHARA.q)return [];const q=araNorm(SOHARA.q);
  return [...document.querySelectorAll("#msgs .m[data-mid]")].filter(el=>{const m=c.msgs.find(x=>x.id===el.dataset.mid);return m&&!m.sil&&!m.mod&&araNorm(m.t).includes(q)});
}
function araUygula(sonaGit){
  if(!SOHARA.acik)return;
  document.querySelectorAll("#msgs .ara-es,#msgs .ara-akt").forEach(x=>x.classList.remove("ara-es","ara-akt"));
  const l=araEslesen(),say=$("#araSay");
  l.forEach(x=>x.classList.add("ara-es"));
  if(!l.length){if(say)say.textContent=SOHARA.q?"Yok":"";return}
  if(sonaGit||SOHARA.i<0||SOHARA.i>=l.length)SOHARA.i=l.length-1;
  const a=l[SOHARA.i];a.classList.add("ara-akt");if(sonaGit)a.scrollIntoView({block:"center"});
  if(say)say.textContent=`${SOHARA.i+1}/${l.length}`;
}
function araGit(d){const l=araEslesen();if(!l.length)return;SOHARA.i=(SOHARA.i+d+l.length)%l.length;araUygula(false);const a=l[SOHARA.i];if(a)a.scrollIntoView({block:"center",behavior:"smooth"})}

/* ---------- 4) Sesli mesaj hızı ---------- */
{const mhH=msgHTML;msgHTML=function(m,lk){
  let h=mhH(m,lk);
  try{if(m&&m.kind==="voice"&&m.src&&!lk&&h.includes('class="voice"'))h=h.replace('<span class="wave">',`<button class="v-hiz" type="button" data-hiz aria-label="Dinleme hızı">${hizYazi(SES_HIZ)}</button><span class="wave">`)}catch(e){}
  return h}}
{const pvH=playVoice;playVoice=function(b){const r=pvH.apply(this,arguments);try{if(vAudio){vAudio.playbackRate=SES_HIZ;vAudio.onratechange=null}}catch(e){}return r}}
document.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest("[data-hiz]");if(!b)return;e.preventDefault();e.stopPropagation();
  SES_HIZ=SES_HIZLAR[(SES_HIZLAR.indexOf(SES_HIZ)+1)%SES_HIZLAR.length];try{localStorage.setItem("kulis_ses_hiz",String(SES_HIZ))}catch(x){}
  document.querySelectorAll("[data-hiz]").forEach(x=>x.textContent=hizYazi(SES_HIZ));
  try{if(vAudio)vAudio.playbackRate=SES_HIZ}catch(x){}track("ses_hiz",{v:SES_HIZ})},true);

/* drawChat sonrası: düzenleme çubuğu, arama düğmesi ve vurgular yerinde kalsın */
{const dcE=drawChat;drawChat=function(){const r=dcE.apply(this,arguments);
  try{const c=state.chats[openIdx];if(DUZ&&(!c||c.id!==DUZ.cid))DUZ=null;if(DUZ){duzenleCubuk();duzenleBagla()}}catch(e){}
  try{if(REMOTE)araButon();if(SOHARA.acik){if(!$("#araBar")){const q=SOHARA.q;araAc();const i=$("#araIn");if(i&&q){i.value=q;SOHARA.q=q}}araUygula(false)}}catch(e){}
  return r}}
{const ccE=closeChat;closeChat=function(){try{DUZ=null;SOHARA={acik:false,q:"",i:0}}catch(e){}return ccE.apply(this,arguments)}}

/* ---------- 2) Sabitle / arşivle / sessize al ---------- */
const SABIT_MAX=3;
function sohbetAyarDegis(cid,v,mesaj){
  if(!REMOTE||!cid)return;
  if(v.sb===true&&Object.entries(SAYAR).filter(([k,x])=>x.sb&&k!==cid&&state.chats.some(c=>c.id===k)).length>=SABIT_MAX){toast(`En fazla ${SABIT_MAX} sohbet sabitlenebilir`);return}
  const eski=Object.assign({},SAYAR[cid]||{});SAYAR[cid]=Object.assign({},eski,v);render();
  KDB.sohbetAyar(cid,v).then(()=>mesaj&&toast(mesaj)).catch(e=>{SAYAR[cid]=eski;render();toast("Kaydedilemedi. "+hataNeden(e))});
}
const SA_IC={
  pin:'<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M9 4h6l-1 5 3 3v2H7v-2l3-3z"/><path d="M12 14v6"/></svg>',
  ses:'<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9h4l5-4v14l-5-4H4z"/><path d="M17 9l5 6M22 9l-5 6"/></svg>',
  ars:'<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="5" rx="1.5"/><path d="M5 9v10a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V9M10 13h4"/></svg>'
};
{const vmA=vMesajlar;vMesajlar=function(){const r=vmA.apply(this,arguments);try{sohbetListeDuzen()}catch(e){}return r}}
function sohbetListeDuzen(){
  if(!REMOTE)return;
  const satir=[...view.querySelectorAll("[data-chat]")];if(!satir.length){ARSIV_AC=false;return}
  const ilk=satir[0],kap=ilk.parentNode;
  const bilgi=satir.map(r=>{const c=state.chats[+r.dataset.chat];return {r,c,a:sAyar(c&&c.id)}}).filter(x=>x.c);
  // simgeler
  bilgi.forEach(({r,a})=>{const mt=r.querySelector(".meta");if(!mt)return;mt.querySelectorAll(".sa-ic").forEach(x=>x.remove());
    if(a.ss)mt.insertAdjacentHTML("afterbegin",`<span class="sa-ic" title="Sessizde" aria-label="Sessizde">${SA_IC.ses}</span>`);
    if(a.sb&&!a.ar)mt.insertAdjacentHTML("afterbegin",`<span class="sa-ic" title="Sabitlendi" aria-label="Sabitlendi">${SA_IC.pin}</span>`)});
  const arsiv=bilgi.filter(x=>x.a.ar),normal=bilgi.filter(x=>!x.a.ar);
  if(!arsiv.length)ARSIV_AC=false;
  const bas=view.querySelector(".ss-h")||[...view.querySelectorAll("h3")].find(x=>/Sohbetler/.test(x.textContent));
  // yer tutucu: satırların başladığı yer
  const yer=document.createElement("span");yer.hidden=true;kap.insertBefore(yer,ilk);
  bilgi.forEach(x=>x.r.remove());
  const ekle=el=>kap.insertBefore(el,yer);
  if(ARSIV_AC){
    const geri=document.createElement("button");geri.className="row sa-geri";geri.id="saGeri";
    geri.innerHTML=`<span class="sa-ars-av">${IC.back}</span><span class="t"><b>Arşivlenmiş sohbetler</b><div>Yeni mesaj gelse de burada kalır. Basılı tutup arşivden çıkarabilirsin.</div></span>`;
    geri.onclick=()=>{ARSIV_AC=false;render()};ekle(geri);
    arsiv.forEach(x=>ekle(x.r));
    if(bas&&bas.firstChild)bas.firstChild.textContent="Arşiv";
  }else{
    normal.filter(x=>x.a.sb).concat(normal.filter(x=>!x.a.sb)).forEach(x=>ekle(x.r));
    if(arsiv.length){
      const ok=arsiv.some(x=>sohbetOkunmamis(x.c));
      const b=document.createElement("button");b.className="row sa-ars";b.id="saArs";
      b.innerHTML=`<span class="sa-ars-av">${SA_IC.ars}</span><span class="t"><b>Arşivlenmiş</b><div>${arsiv.length} sohbet</div></span><span class="meta">${ok?'<span class="dot"></span>':""}</span>`;
      b.onclick=()=>{ARSIV_AC=true;render();window.scrollTo(0,0)};
      kap.insertBefore(b,kap.querySelector("[data-chat]")||yer);
    }
  }
  yer.remove();
}
// basılı tutunca açılan sohbet menüsüne (47-mesaj-tepki.js) sabitle / arşivle / sessize al eklenir
let SA_SON=null;
document.addEventListener("pointerdown",e=>{try{const r=e.target.closest&&e.target.closest("[data-chat]");if(r&&r.dataset.cid)SA_SON=r.dataset.cid}catch(x){}},true);
{const osA=openSheet;openSheet=function(){const r=osA.apply(this,arguments);try{
  const tek=$("#ssTek");if(!tek||!REMOTE||!SA_SON||!state.chats.some(c=>c.id===SA_SON))return r;const cid=SA_SON,a=sAyar(cid);
  const grup=document.createElement("div");grup.className="sa-menu";
  grup.innerHTML=`${a.ar?"":`<button id="saSb">${SA_IC.pin}${a.sb?"Sabitlemeyi kaldır":"Sabitle"}</button>`}<button id="saAr">${SA_IC.ars}${a.ar?"Arşivden çıkar":"Arşivle"}</button><button id="saSs">${SA_IC.ses}${a.ss?"Sesi aç":"Sessize al"}</button>`;
  tek.before(...grup.childNodes);
  const sb=$("#saSb");if(sb)sb.onclick=()=>{closeSheet();sohbetAyarDegis(cid,{sb:!a.sb},a.sb?"Sabitleme kaldırıldı":"Sohbet en üste sabitlendi")};
  $("#saAr").onclick=()=>{closeSheet();sohbetAyarDegis(cid,a.ar?{ar:false}:{ar:true,sb:false},a.ar?"Sohbet arşivden çıkarıldı":"Sohbet arşivlendi")};
  $("#saSs").onclick=()=>{closeSheet();sohbetAyarDegis(cid,{ss:!a.ss},a.ss?"Bildirimler yeniden açık":"Sohbet sessizde: telefonuna bildirim ve ses gelmez")};
}catch(e){}return r}}
// sessizdeki sohbetler mesaj sesi çalmaz
{const msK=mesajSesiKontrol;mesajSesiKontrol=function(list,me,acikId){try{list=(list||[]).filter(c=>!sAyar(c&&c.id).ss)}catch(e){}return msK.call(this,list,me,acikId)}}
// ayarları dinle (giriş yapıldıktan sonra bir kez)
{let basladi=false;const t=setInterval(()=>{try{if(basladi)return;if(REMOTE&&window.KDB&&KDB.listenSohbetAyar&&R.uid){basladi=true;clearInterval(t);
  KDB.listenSohbetAyar(o=>{SAYAR=o||{};SAYAR_GELDI=true;if(state.tab==="mesajlar")render();else hafifCiz()})}}catch(e){basladi=true;clearInterval(t)}},1500)}
