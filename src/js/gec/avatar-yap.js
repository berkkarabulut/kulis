/* ============ KENDİN YAP AVATAR: SEÇİM EKRANI (1 Ocak 2027) ============
   Profili düzenle'deki "Kendin yap" açar: avatarYap({g:"Kadın"|"Erkek"|null, photo, ad}, bitti). "Bu avatarı kullan" bitti("preset:y1…") çağırır.
   Kadın ve erkek ayrı seçenek görür: saç, sakal, bıyık, makyaj, askılı kıyafet, fiyonk ve çiçek tacı ayrıdır. Küpe ikisinde de var (Berk).
   Kaydedilmemiş değişiklik varken geri tuşu, Esc ve Vazgeç önce sorar. Parçalar ve kısa kod: 04c-avatar-yap.js. Test: tests/site/avatar-yap.mjs */
function avatarYap(o,bitti){
  const A=AVY,YUZVB="52 54 96 92",GOZVB="62 73 76 42",ad=x=>Array.isArray(x)?x[0]:x,kopya=x=>JSON.parse(JSON.stringify(x));
  const S=n=>A.SAC.findIndex(x=>x[0]===n),K=n=>A.KIYAFET.findIndex(x=>x[0]===n),P=n=>A.POZ.findIndex(x=>x[0]===n);
  const E={f:0,kirpik:0,kas:2},T=x=>({...A.TABAN,...x}),HAZIR={1:[
    {sac:S("Perde kakül"),sacr:4,kiy:K("Hırka"),kiyr:6,kupe:2,kolye:1,zeminr:2,agiz:1},
    {sac:S("Başörtüsü"),ortur:5,ten:2,kiy:K("Boğazlı kazak"),kiyr:7,zeminr:0},
    {sac:S("Kıvırcık"),ten:6,agiz:1,det:["cil"],kupe:3,kiy:K("Çiçekli gömlek"),kiyr:10,zeminr:4,sahne:8,poz:P("El sallayan")},
    {sac:S("İki topuz"),sacr:13,goz:9,agiz:7,sapka:12,sapkar:11,kiy:K("Çizgili tişört"),kiyr:1,kiyr2:3,zeminr:9,sahne:2},
    {sac:S("Küt, kaküllü"),sacr:0,ten:1,gozluk:2,dudakr:4,kiy:K("Blazer"),kiyr:0,kiyr2:1,zeminr:11,sahne:3,poz:P("Kahve içen")},
    {sac:S("Yarım toplu"),sacr:8,ten:4,goz:7,agiz:1,kiy:K("Omuz açık"),kiyr:13,kupe:1,zeminr:1,sahne:4}],0:[
    {...E,sac:S("Yanlar sıfır"),sacr:1,ten:4,sakal:3,biyik:1,kiy:K("Deri ceket"),kiyr:0,zeminr:6,sahne:7},
    {...E,sac:S("Kıvırcık üst"),sacr:0,ten:8,agiz:1,gozluk:1,gozlukr:0,kupe:7,kiy:K("Kapüşonlu"),kiyr:9,zeminr:7,goz:1,poz:P("Zafer işareti")},
    {...E,sac:S("Ağırbaşlı"),sacr:10,sakal:3,biyik:1,det:["kirisik"],kiy:K("Takım, kravat"),kiyr:3,kiyr2:12,zeminr:10},
    {...E,sac:S("Erkek topuzu"),sacr:2,ten:5,sakal:5,biyik:4,kiy:K("Kareli gömlek"),kiyr:12,kiyr2:0,zeminr:3,sahne:3,poz:P("Kolları bağlı")},
    {...E,sac:S("Dökümlü perçem"),sacr:1,ten:2,kiy:K("Tişört"),kiyr:1,kolye:1,zeminr:5,poz:P("Telefona bakan")},
    {...E,sac:S("Kel"),ten:3,biyik:2,agiz:1,kiy:K("Gömlek"),kiyr:4,zeminr:8,sahne:5,poz:P("Beğendim")}]};
  // bir tarafa özel parçalar; burada olmayan herkese açık
  const KADIN={kiy:["Askılı","Omuz açık"],sapka:["Fiyonk","Çiçek tacı"]};
  const izin=(k,i,f)=>k==="sac"?(f?A.SAC[i][1]!=="e":A.SAC[i][1]==="e"):!(KADIN[k]&&!f&&KADIN[k].includes(ad(({kiy:A.KIYAFET,sapka:A.SAPKA})[k][i])));
  // ekrandaki sıra; kayıttaki numara değişmez. Burada olmayan liste kendi sırasıyla çıkar
  const sirala=(k,f)=>k==='sakal'?[0,1,2,10,3,4,5,6,7,8,9]:k==='kupe'?(f?[0,1,2,3,4,15,16,17,5,18,19,6,20,8,21,22,23,7,10,9,11,12,13,14]:[0,9,10,2,7,8,21,22,23,4,11,12,13,14,1,3,5,6,16,15,17,18,19,20]):null;
  const ortu=s=>A.SAC[s.sac][1]==="o",kad=s=>!!s.f;
  // bölüm: [anahtar, başlık, tür (g resimli, r renk, b yazılı, c çoklu), liste, {vb yakın görünüm, ayni, ozelsiz, kos}]
  const BOLUM={
   "Yüz":[["ten","Ten rengi","r",A.TEN.map(t=>t[1]),{ozelsiz:1}],["yuz","Yüz şekli","g",["Oval","Yuvarlak","İnce uzun","Köşeli","Kalp"],{vb:YUZVB}],["burun","Burun","g",A.BURUN,{vb:"70 88 60 42"}],["det","Detaylar, birkaçını birden seçebilirsin","c",Object.keys(A.DETAY).map(k=>[A.DETAY[k][0],k]),{vb:YUZVB}],["allik","Yanak","b",["Allıksız","Hafif","Belirgin"]],["aci","Başın duruşu","b",A.ACI]],
   "Göz":[["goz","Göz şekli","g",A.GOZ,{vb:GOZVB}],["gozr","Göz rengi","r",A.GOZR],["kas","Kaş","g",A.KAS,{vb:GOZVB}],["kasr","Kaş rengi","r",A.SACR,{ayni:"Saçla aynı"}],["bakis","Bakış","b",A.BAKIS],["kirpik","Kirpik","b",A.KIRPIK,{kos:kad}],["far","Göz farı","r",A.FARR,{kos:kad}]],
   "Ağız":[["agiz","İfade","g",A.AGIZ,{vb:"74 106 52 38"}],["dudak","Dudak kalınlığı","b",A.DUDAK],["dudakr","Ruj","r",A.DUDAKR,{kos:kad}]],
   "Saç":[["sacr","Saç rengi","r",A.SACR,{kos:s=>!ortu(s)}],["ortur","Örtü rengi","r",A.KUMAS,{kos:ortu}],["sac","Saç modeli","g",A.SAC,{}]],
   "Sakal":[["sakal","Sakal","g",A.SAKAL,{vb:YUZVB}],["biyik","Bıyık","g",A.BIYIK,{vb:"66 92 68 52"}],["sakalr","Sakal rengi","r",A.SACR,{ayni:"Saçla aynı"}]],
   "Kıyafet":[["kiy","Model","g",A.KIYAFET,{vb:"30 100 140 100"}],["kiyr","Renk","r",A.KUMAS],["kiyr2","İkinci renk","r",A.KUMAS,{kos:s=>A.KIYAFET[s.kiy][2]}]],
   "Poz":[["poz","Poz","g",A.POZ,{}]],
   "Aksesuar":[["sapka","Başına ne takalım?","g",A.SAPKA,{kos:s=>!ortu(s)}],["sapkar","Şapka, taç ve kulaklık rengi","r",A.KUMAS,{kos:s=>s.sapka&&!ortu(s)}],["gozluk","Gözlük","g",A.GOZLUK,{vb:GOZVB}],["gozlukr","Çerçeve rengi","r",A.METAL,{kos:s=>s.gozluk}],["kupe","Küpe","g",A.KUPE,{vb:YUZVB,kos:s=>!ortu(s)}],["kolye","Kolye","g",A.KOLYE,{vb:"52 124 96 66",kos:s=>!ortu(s)}],["metal","Takı rengi","r",A.METAL,{kos:s=>(s.kupe||s.kolye)&&!ortu(s)}]],
   "Arka plan":[["sahne","Sahne","g",A.SAHNE,{}],["zeminr","Renk","r",A.ZEMINR],["kad","Kadraj","b",["Omuzdan","Yakın çekim"],{kos:s=>!s.poz}]]};
  const sabit=o.g==="Kadın"?1:o.g==="Erkek"?0:null,eski=o.photo&&/^preset:y/.test(o.photo)?A.coz(o.photo.slice(7)):null;
  let s=eski&&(sabit===null||eski.f===sabit)?eski:T(HAZIR[sabit===null?1:sabit][0]),ilk=A.kodla(s),gecmis=[],sek="Başla",zam=0,rk=null,kapali=false;
  const sekmeler=()=>["Başla",...Object.keys(BOLUM).filter(k=>k!=="Sakal"||!s.f)];
  const svg=(x,vb)=>`<svg viewBox="${vb||"0 0 200 200"}" aria-hidden="true">${A.ciz(x,true)}</svg>`;
  const w=document.createElement("div");w.id="avYap";w.setAttribute("role","dialog");w.setAttribute("aria-modal","true");w.setAttribute("aria-label","Avatarını yap");
  w.innerHTML=`<div class="ay-ust"><div class="ay-sahne"><div class="ay-buyuk" role="img" aria-label="Avatarın"></div><div class="ay-yan"><h2>Avatarını yap</h2><button type="button" class="btn" data-ay="karistir">Karıştır</button><button type="button" class="btn line" data-ay="geri" disabled>Geri al</button></div></div><div class="ay-sekme" role="tablist" aria-label="Bölümler"></div></div>
    <div class="ay-ic" tabindex="-1"></div>
    <div class="ay-alt"><button type="button" class="btn line" data-ay="vazgec">Vazgeç</button><button type="button" class="btn" data-ay="tamam">Bu avatarı kullan</button></div>
    <div class="ay-sor" role="alertdialog" aria-label="Kaydedilmedi" hidden><div><h3>Yaptığın avatar kaybolacak</h3><p>Çıkarsan seçtiklerin silinir.</p><button type="button" class="btn wide" data-ay="don">Düzenlemeye dön</button><button type="button" class="btn line wide" data-ay="cik">Çık</button></div></div>`;
  const q=x=>w.querySelector(x),buyukEl=q(".ay-buyuk"),ic=q(".ay-ic"),sekEl=q(".ay-sekme"),sor=q(".ay-sor"),geriB=q('[data-ay="geri"]');
  function buyuk(){buyukEl.innerHTML=svg(s);geriB.disabled=!gecmis.length;q(".ay-ust").style.setProperty("--ayz",A.renk(A.ZEMINR,s.zeminr))}
  function dene(k,i,vb){const d={...s,[k]:i};if(vb){d.kad=0;d.aci=0;d.poz=0}if(k==="det")d.det=[i];
    if(k==="kupe"&&A.SAC[d.sac][2](A.uclu("#222222")).kulaksiz)d.sac=S(s.f?"Topuz":"Yandan ayrık");return d}
  function bolum([k,b,t,l,x]){x=x||{};if(x.kos&&!x.kos(s))return"";let h;
    const bt=(i,icerik,sinif)=>`<button type="button"${sinif||""} data-k="${k}" data-i="${i}" aria-pressed="${s[k]===i}">${icerik}</button>`;
    if(t==="g"||t==="c"){const liste=t==="c"?l:l.map((y,i)=>[ad(y),i]).filter(y=>izin(k,y[1],s.f));
      const si=sirala(k,s.f);if(si)liste.sort((a,c)=>si.indexOf(a[1])-si.indexOf(c[1]));
      h=`<div class="ay-iz${x.vb?" yak":""}">${liste.map(([a,i])=>t==="c"?`<button type="button" data-k="det" data-c="${i}" aria-pressed="${s.det.includes(i)}"><i>${svg(dene(k,i,x.vb),x.vb)}</i>${a}</button>`:bt(i,`<i>${svg(dene(k,i,x.vb),x.vb)}</i>${a}`)).join("")}</div>`}
    else if(t==="b")h=`<div class="ay-cip">${l.map((y,i)=>bt(i,ad(y))).join("")}</div>`;
    else{const oz=typeof s[k]==="string";h=`<div class="ay-rk">${x.ayni?bt(-1,x.ayni,' class="yz"'):""}${l.map((c,i)=>c?bt(i,"",` style="background:${c}" aria-label="${b} ${i+1}"`):bt(0,"Yok",' class="yz"')).join("")}${x.ozelsiz?"":`<label class="${oz?"secili":""}" style="--k:${oz?s[k]:"var(--yuzey)"}"><span></span><input type="color" data-k="${k}" aria-label="${b}, kendi rengini seç" value="${oz?s[k]:"#ff8a65"}"></label>`}</div>`}
    return `<section><h3>${b}</h3>${h}</section>`}
  function icerik(){
    if(sek==="Başla")ic.innerHTML=`${sabit===null?`<section><h3>Hangisi?</h3><div class="ay-cip"><button type="button" data-tip="1" aria-pressed="${!!s.f}">Kadın</button><button type="button" data-tip="0" aria-pressed="${!s.f}">Erkek</button></div></section>`:""}<section><h3>Birinden başla, sonra kendine benzet</h3><div class="ay-iz">${HAZIR[s.f].map((x,i)=>`<button type="button" data-h="${i}" aria-label="Başlangıç avatarı ${i+1}"><i>${svg(T(x))}</i></button>`).join("")}</div></section>`;
    else ic.innerHTML=(ortu(s)&&sek==="Aksesuar"?'<p class="ay-not">Başörtüsü seçiliyken şapka, küpe ve kolye kapalı.</p>':"")+BOLUM[sek].map(bolum).join("")}
  function sekCiz(){if(!sekmeler().includes(sek))sek="Başla";sekEl.innerHTML=sekmeler().map(x=>`<button type="button" role="tab" data-s="${x}" aria-selected="${x===sek}">${x}</button>`).join("")}
  function koru(){if(kapali)return;const y=ic.scrollTop,y2=w.scrollTop,a=document.activeElement,d=a&&a.dataset||{},sc=d.k?`[data-k="${d.k}"]${d.i!=null?`[data-i="${d.i}"]`:d.c?`[data-c="${d.c}"]`:""}`:"";
    icerik();ic.scrollTop=y;w.scrollTop=y2;if(sc){const e=ic.querySelector(sc);if(e)try{e.focus({preventScroll:true})}catch(x){}}}
  function degis(f){gecmis.push(kopya(s));if(gecmis.length>60)gecmis.shift();f();buyuk()}
  function tazele(k){ic.querySelectorAll(`[data-k="${k}"][data-i]`).forEach(b=>b.setAttribute("aria-pressed",String(s[k])===b.dataset.i));clearTimeout(zam);zam=setTimeout(koru,90)}
  const rs=n=>Math.floor(Math.random()*n),san=p=>Math.random()<p,sec=l=>l[rs(l.length)];
  function rasgele(f){const x=T({f,det:[],kirpik:0}),L=(k,l)=>l.map((_,i)=>i).filter(i=>izin(k,i,f));
    x.sac=f&&san(.12)?S(sec(["Başörtüsü","Şal"])):sec(L("sac",A.SAC).filter(i=>A.SAC[i][1]!=="o"));
    x.sacr=san(.85)?rs(12):12+rs(4);x.ten=rs(A.TEN.length);x.yuz=rs(5);x.burun=rs(A.BURUN.length);x.goz=san(.85)?rs(7):7+rs(3);x.gozr=rs(A.GOZR.length);x.kas=sec(f?[0,1,2,5]:[1,2,3,4]);x.agiz=san(.75)?rs(4):rs(A.AGIZ.length);x.dudak=rs(3);
    if(f){x.kirpik=1+rs(2);x.dudakr=san(.6)?rs(A.DUDAKR.length):0;x.far=san(.3)?rs(A.FARR.length):0}
    else if(san(.6)){x.sakal=rs(A.SAKAL.length);x.biyik=x.sakal>2&&x.sakal<6?1+rs(5):san(.3)?rs(A.BIYIK.length):0}
    if(san(.35))x.det=[sec(["cil","ben1","ben2","gamze"])];
    x.kiy=ortu(x)?K(sec(["Tişört","Gömlek","Boğazlı kazak","Desenli kazak","Kapüşonlu","Hırka","Trençkot"])):sec(L("kiy",A.KIYAFET));
    x.kiyr=rs(A.KUMAS.length);do x.kiyr2=rs(A.KUMAS.length);while(x.kiyr2===x.kiyr);x.ortur=rs(A.KUMAS.length);
    if(!ortu(x)&&san(.28)){x.sapka=sec(L("sapka",A.SAPKA).slice(1));x.sapkar=rs(A.KUMAS.length)}
    if(san(.3)){x.gozluk=1+rs(A.GOZLUK.length-1);x.gozlukr=rs(A.METAL.length)}
    if(san(f?.55:.25))x.kupe=f?sec([1,2,3,4,5,6,15,16,17,18,19,20,21,22,23]):sec([9,10,2,7,8,11,12,13,14,21,22,23]);if(san(f?.4:.15))x.kolye=1+rs(f?6:3);
    x.metal=rs(3);x.zeminr=rs(A.ZEMINR.length);x.sahne=san(.45)?rs(A.SAHNE.length):0;x.aci=rs(3);x.poz=san(.5)?rs(A.POZ.length):0;return x}
  const kirli=()=>A.kodla(s)!==ilk;
  function kapat(){if(kapali)return;kapali=true;clearTimeout(zam);document.removeEventListener("keydown",tus,true);w.remove()}
  function vazgec(){if(!sor.hidden){sor.hidden=true;return}if(!kirli())return kapat();sor.hidden=false;try{q('[data-ay="don"]').focus()}catch(e){}}
  w._vazgec=vazgec;// geri tuşu ve Esc: g1-ust-pencere.js
  function tus(e){if(e.key!=="Tab")return;const l=[...(sor.hidden?w:sor).querySelectorAll("button:not(:disabled),input")].filter(x=>x.offsetParent);if(!l.length)return;
    const a=l[0],z=l[l.length-1],d=document.activeElement;if(!w.contains(d)||(e.shiftKey&&d===a)){e.preventDefault();(w.contains(d)?z:a).focus()}else if(!e.shiftKey&&d===z){e.preventDefault();a.focus()}}
  w.addEventListener("click",e=>{const b=e.target.closest("button");if(!b)return;const d=b.dataset;
    if(d.ay==="karistir"){degis(()=>s=rasgele(s.f));koru()}
    else if(d.ay==="geri"){if(gecmis.length){const f=s.f;s=gecmis.pop();if(f!==s.f)sekCiz();buyuk();koru()}}
    else if(d.ay==="vazgec")vazgec();
    else if(d.ay==="don")sor.hidden=true;
    else if(d.ay==="cik")kapat();
    else if(d.ay==="tamam"){if(kapali)return;const k="preset:"+A.kodla(s);kapat();try{track("avatar_yap_sec")}catch(x){}bitti(k)}
    else if(d.s){sek=d.s;sekEl.querySelectorAll("button").forEach(x=>x.setAttribute("aria-selected",x===b));sekEl.scrollTo({left:b.offsetLeft-sekEl.clientWidth/2+b.offsetWidth/2,behavior:"smooth"});icerik();ic.scrollTop=0;w.scrollTop=0}
    else if(d.h){degis(()=>s=T(kopya(HAZIR[s.f][+d.h])));koru()}
    else if(d.tip){const f=+d.tip;if(f===s.f)return;degis(()=>s=T(kopya(HAZIR[f][0])));sekCiz();koru()}
    else if(d.c){degis(()=>s.det=s.det.includes(d.c)?s.det.filter(x=>x!==d.c):[...s.det,d.c]);b.setAttribute("aria-pressed",s.det.includes(d.c))}
    else if(d.k){if(s[d.k]===+d.i)return;degis(()=>s[d.k]=+d.i);tazele(d.k)}});
  ic.addEventListener("input",e=>{const k=e.target.dataset.k;if(!k)return;if(rk!==k){gecmis.push(kopya(s));rk=k}s[k]=A.yuvar(e.target.value);e.target.parentNode.style.setProperty("--k",s[k]);buyuk()});
  ic.addEventListener("change",()=>{rk=null;koru()});
  document.querySelectorAll("#avYap").forEach(x=>x.remove());
  document.body.appendChild(w);document.addEventListener("keydown",tus,true);sekCiz();buyuk();icerik();
  try{track("avatar_yap_ac")}catch(x){}setTimeout(()=>{try{ic.focus({preventScroll:true})}catch(x){}},30);
}
