/* ============ BAŞKASININ PROFİLİ: YENİ DÜZEN (13 Aralık 2026) ============
   Akışta fotoğrafa / ada dokununca açılan profil. Profilim'deki yeni düzenle aynı dil: kapak, avatar, ad, çevrimiçi durumu,
   etiketler (burç, cinsiyet, sahne basamağı, takılı rol, niyet), cümle, ilgi/şarkı, Özelden yaz + 👏 Alkışla,
   sayılar (itiraf, yorum, tepki, alkış), burç uyumu, itirafları/yorumları sekmesi. Engelle ve şikâyet en altta.
   Önceki katmanların (ziyaret izi, ilgi, niyet, sahne rozeti) işi burada tek seferde yapılır; sekme değişince sheet baştan
   açılmaz, sadece liste değişir (eskiden sekme değişince ilgi/niyet/rozetler kayboluyordu). */
const PK={sekme:"itiraf"};
const PK_MSJ='<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z"/></svg>';
function pkSayi(n){return (n||0).toLocaleString("tr-TR")}
function pkListe(k,sekme){
  const posts=POSTS.filter(x=>x.u===k);
  if(sekme==="itiraf"){
    if(!posts.length)return `<p class="kp-bos">Henüz adıyla paylaştığı bir itiraf yok.</p>`;
    return posts.map(x=>`<button type="button" class="kp-it" data-open="${x.id}"><q>“${esc(x.t.length>220?x.t.slice(0,218)+"…":x.t)}”</q>
      <span class="kp-it-a">${x.cat==="soru"?"<span>Günün sorusu</span>":""}<span>${x.ago||""}</span><span>${reactTotal(x)} tepki</span><span>${x.cm.length||x.cmCount||0} yorum</span></span></button>`).join("");
  }
  const cms=[...POSTS.flatMap(x=>x.cm.filter(c=>c.u===k&&!c.anon).map(c=>({id:x.id,on:x.t,t:c.t}))),...(EXTRA_COMMENTS[k]||[])];
  if(!cms.length)return `<p class="kp-bos">Henüz bir yorumu yok.</p>`;
  return cms.map(c=>`<${c.id?`button type="button" data-open="${c.id}"`:"div"} class="kp-cm"><small>Şu itirafa yazdı: “${esc((c.on||"").slice(0,60))}${(c.on||"").length>60?"…":""}”</small><span>${esc(c.t)}</span></${c.id?"button":"div"}>`).join("");
}
function pkSayilar(k){
  const u=U[k],st=u.stat||[0,0,0],posts=POSTS.filter(x=>x.u===k);
  const yorum=Math.max(st[1]||0,POSTS.reduce((a,x)=>a+x.cm.filter(c=>c.u===k&&!c.anon).length,0)+(EXTRA_COMMENTS[k]||[]).length);
  const l=[[Math.max(st[0]||0,posts.length),"itiraf"],[yorum,"yorum"],[Math.max(st[2]||0,posts.reduce((a,x)=>a+reactTotal(x),0)),"tepki"]];
  if(REMOTE&&typeof u.alkis==="number")l.push([u.alkis,"alkış","sira"]);
  return l;
}
showProfile=function(k){
  if(k==="me"){closeSheet();state.tab="ben";render();scrollTo(0,0);return}
  const u=U[k];if(!u){toast("Bu profil şu an açılamıyor");return}
  try{ziyaretBirak(k)}catch(e){}
  const me=state.me||{},zU=Z[u.s],zB=Z[me.s];
  const chatIdx=state.chats.findIndex(c=>c.u===k);
  const durum=(()=>{try{return durumYazi(k)}catch(e){return ""}})();
  const sahne=REMOTE&&typeof u.sahne==="number"&&typeof SAHNE_AD!=="undefined"?SAHNE_AD[u.sahne]:null;
  const rol=REMOTE&&u.rol&&typeof sahneRol==="function"?sahneRol(u.rol):null;
  const niy=REMOTE&&typeof niyetTemiz==="function"?niyetTemiz(u.niyet):[];
  const ilgi=REMOTE&&typeof ilgiBlok==="function"?ilgiBlok(u,false):"";
  const p=zU&&zB?uyum(me.s,u.s):null;
  const alkisAcik=REMOTE&&!!KDB.alkisVer&&!u.guest;
  const sayi=pkSayilar(k);
  const draw=()=>{
    openSheet(`<div class="pro-wrap kprof" style="--acc:${u.c}"><div class="cover kp-kapak" style="${coverCSS(u)}"></div>
      <div class="kp-ic">
        <div class="pf-bas"><div class="pf-av">${av(k,92,true)}</div>
          <div class="pf-ad"><h2>${esc(u.n)}${pb(k)}${dgb(k)}</h2><small>${durum==="çevrimiçi"?`<i class="kp-on" aria-hidden="true"></i>Şu an çevrimiçi`:durum?esc(durum.charAt(0).toLocaleUpperCase("tr")+durum.slice(1)):u.since?`Üyelik: ${esc(u.since)}`:"Kulis üyesi"}</small></div></div>
        <div class="pf-etiket">${zU?`<span>${zU.g} ${zU.n}</span>`:""}${u.g&&u.g!=="Belirtmeyeyim"?`<span>${esc(u.g)}</span>`:""}${sahne?`<button type="button" class="nar" id="pkSahne">${sahne}</button>`:""}${rol?`<span class="mavi">${rol[2]} ${esc(rol[1])}</span>`:""}${niy.map(n=>`<span class="kesik">${esc(NIYET_AD[n][3])}</span>`).join("")}</div>
        ${u.bio?`<p class="pf-bio">${esc(u.bio)}</p>`:""}
        ${ilgi?`<div class="pf-ilgi">${ilgi}</div>`:""}
        <div class="kp-dugme${alkisAcik?"":" tek"}">${chatIdx>=0?`<button class="btn" data-chat="${chatIdx}">${PK_MSJ}Sohbete git</button>`:`<button class="btn" data-dm="${k}" data-from="">${PK_MSJ}Özelden yaz</button>`}${alkisAcik?`<button class="btn line kp-alk" id="pkAlk" type="button"><span aria-hidden="true">👏</span>Alkışla</button>`:""}</div>
        <div class="pf-sayi" style="grid-template-columns:repeat(${sayi.length},minmax(0,1fr))">${sayi.map(([v,t,x])=>`<button type="button" ${x?`data-pks="${x}"`:"tabindex=\"-1\""}><b>${pkSayi(v)}</b><span>${t}</span></button>`).join("")}</div>
        ${p!=null?`<div class="kp-uyum">${ringSVG(p)}<div><b>Seninle burç uyumu</b><p>${zB.n} ve ${zU.n}. ${uyumText(me.s,u.s,p)}</p></div></div>`:""}
        <div class="pf-baslik"><h3>Paylaştıkları</h3><span class="pf-sec"><button type="button" data-pkt="itiraf" aria-pressed="${PK.sekme==="itiraf"}">İtirafları</button><button type="button" data-pkt="yorum" aria-pressed="${PK.sekme==="yorum"}">Yorumları</button></span></div>
        <div class="kp-liste" id="pkListe">${pkListe(k,PK.sekme)}</div>
        <div class="kp-alt"><button class="dice" data-block="${k}" type="button">Engelle ya da şikâyet et</button>${REMOTE&&(u.realAv||u.realBn)?`<button class="dice" id="rpPhoto" type="button">Fotoğrafı şikâyet et</button>`:""}</div>
      </div></div>`);
    const sh=$("#sheet");
    sh.querySelectorAll("[data-pkt]").forEach(b=>b.onclick=()=>{PK.sekme=b.dataset.pkt;sh.querySelectorAll("[data-pkt]").forEach(x=>x.setAttribute("aria-pressed",x===b));$("#pkListe").innerHTML=pkListe(k,PK.sekme)});
    const al=$("#pkAlk");if(al)al.onclick=()=>{if(typeof sahneYukle==="function")sahneYukle();alkisPenceresi({u:k,geri:()=>showProfile(k)})};
    const sb=$("#pkSahne");if(sb)sb.onclick=()=>alkisSiralama(()=>showProfile(k));
    sh.querySelectorAll('[data-pks="sira"]').forEach(b=>b.onclick=()=>alkisSiralama(()=>showProfile(k)));
    const rpp=$("#rpPhoto");if(rpp)rpp.onclick=()=>{rpp.disabled=true;logReport("u:"+k,"Uygunsuz perde fotoğrafı").then(()=>toast("Şikâyetin alındı. Fotoğraf incelenecek.")).catch(()=>{rpp.disabled=false})};
  };
  PK.sekme="itiraf";draw();
};
