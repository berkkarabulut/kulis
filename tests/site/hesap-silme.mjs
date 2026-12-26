// Hesap silme (26 Aralık 2026): önce askıya alma teklifi, sonra zorunlu sebep ve açıklama, en son SİL onayı. İki panelde "Neden gittiler".
// Sahte veriyle, sunucuya bağlanmaz. Elle: HEDEF_URL=http://localhost:8765/ CHROME=/usr/bin/google-chrome node tests/site/hesap-silme.mjs
import { chromium } from "playwright";
const b=await chromium.launch(process.env.CHROME?{executablePath:process.env.CHROME}:{}),S=process.env.HEDEF_URL||"https://kulistr.com/beta/";let kotu=0;const k=(a,o,n="")=>{if(!o)kotu++;console.log((o?"✅ ":"❌ ")+a+(o?"":" — "+String(n).slice(0,400)))};
for(const [ad,vp,tema] of [["390",{width:390,height:844},""],["320",{width:320,height:568},"light"],["yatay",{width:740,height:360},""],["pc",{width:1280,height:800},""],["ipad",{width:820,height:1180},"light"]]){const on=`[${ad}] `;
 const ctx=await b.newContext({viewport:vp,locale:"tr-TR",timezoneId:"Europe/Istanbul",serviceWorkers:"block",isMobile:ad!=="pc",hasTouch:ad!=="pc"});await ctx.route("**/*",r=>{const u=r.request().url();if(/kulis-db/.test(u))return r.fulfill({status:200,contentType:"text/javascript",body:""});return u.startsWith(new URL(S).origin)||/^(data|blob):/.test(u)?r.continue():r.abort()});
 await ctx.addInitScript(()=>{const s=document.createElement("style");s.textContent="#ckb{display:none!important}";document.addEventListener("DOMContentLoaded",()=>document.head.append(s))});// çerez bandı test ortamında geç çıkıp butonları örtmesin
 const p=await ctx.newPage(),h=[];p.on("pageerror",e=>h.push(String(e.stack).slice(0,300)));
 const kur=async()=>{await p.goto(S+"?_="+Date.now());await p.waitForFunction(()=>typeof confirmDeleteAccount==="function"&&typeof R!=="undefined"&&typeof openAdminRemote==="function");
 await p.evaluate(t=>{if(t)document.documentElement.setAttribute("data-theme",t);document.querySelector("#onb").hidden=true;document.querySelectorAll("#ckb,.ply-bant,#msfDuvar").forEach(x=>x.remove());window.G=[];const n=Date.now(),D=864e5;
  const pat=ad=>{if(window.PATLA===ad){window.PATLA=0;throw Object.assign(new Error("x"),{code:"unavailable"})}};
  const d={uid:"ben1",hesapAskiya:async s=>{pat("aski");G.push(["aski",s])},ayrilisYaz:async(...a)=>{G.push(["neden",...a])},deleteEverything:async()=>{pat("sil");G.push(["sil"])},signOut:async()=>{G.push(["cik"]);await new Promise(()=>{})},
   silinenler:async()=>[{id:"s1",n:"giden",g:"Kadın",s:"koc",gun:0,kim:"kendisi",neden:"rahatsiz",not:"Biri sürekli <img src=x onerror=window.KOTU=1> yazdı",ts:n-D},{id:"s2",n:"spamci",g:"Erkek",gun:5,kim:"yonetici",ts:n-2*D},{id:"s3",n:"iki",g:"Kadın",gun:3,kim:"kendisi",neden:"rahatsiz",not:"",ts:n-3*D},{id:"s4",n:"",g:"Kadın",gun:12,kim:"kendisi",neden:"bildirim",not:"",ts:n-40*D}],
   silmeyipDonduran:async()=>[{id:"d1",ts:n-D,don:n},{id:"d2",ts:n-D,don:0}]};
  window.KDB=new Proxy(d,{get:(o,k)=>k==="then"?undefined:k in o?o[k]:typeof k==="string"?()=>{const s=Promise.resolve([]),f=()=>{};f.then=s.then.bind(s);f.catch=s.catch.bind(s);f.finally=s.finally.bind(s);return f}:undefined});
  R.uid="ben1";state.me={n:"ben",s:"koc",g:"Kadın",c:"#f80",age:"25-29",bio:"",b:{d:1,m:1,y:1998}}},tema)};
 await kur();
 const bek=ms=>p.waitForTimeout(ms),G=()=>p.evaluate(()=>window.G.splice(0)),foto=async n=>{if(process.env.EKRAN_DIR){await bek(300);await p.screenshot({path:`${process.env.EKRAN_DIR}/${n}-${ad}.png`})}},acik=()=>p.evaluate(()=>!!document.querySelector(".hs-scrim")),ac=async()=>{await p.evaluate(()=>confirmDeleteAccount());await bek(350)};
 // yana taşma yok, bütün butonlara (gerekirse kaydırarak) ulaşılıyor ve üstünde başka şey yok
 const sag=()=>p.evaluate(async()=>{const g=document.querySelector(".hs-scrim"),c=g.querySelector(".cf"),r=c.getBoundingClientRect();if(r.left<0||r.right>innerWidth+.5||c.scrollWidth>c.clientWidth+1||g.scrollWidth>g.clientWidth+1)return"taşma";
   for(const e of g.querySelectorAll("button,textarea,input")){e.scrollIntoView({block:"center"});const q=e.getBoundingClientRect(),z=document.elementFromPoint(q.x+q.width/2,q.y+q.height/2);if(q.height<43)return"küçük "+e.textContent+q.height;if(z!==e&&!e.contains(z))return"ulaşılmıyor "+(e.id||e.textContent)}g.scrollTop=0;if(c.getBoundingClientRect().top<0)return"üstü kesik";return""});
 // 1. teklif
 await ac();let x=await p.evaluate(()=>({t:document.querySelector(".hs").innerText,s:!!document.querySelector("#delTx"),b:document.querySelector(".hs .btn").id}));
 k(on+"Silmeye basınca önce askıya alma çıkıyor, büyük buton o",/ara vermeyi dene/.test(x.t)&&!x.s&&x.b==="hsDon",x.t);let y=await sag();k(on+"Teklif ekrana sığıyor",!y,y);await foto("1-teklif");
 await p.click("#hsN");k(on+"Vazgeç kapatıyor, hiçbir şey olmuyor",!(await acik())&&!(await G()).length);
 await ac();await p.evaluate(()=>ustKapat("geri"));k(on+"Geri tuşu kapatıyor",!(await acik()));
 // 2. sebep
 await ac();await p.click("#hsDevam");await bek(150);x=await p.evaluate(()=>({d:document.querySelector("#hsDevam").disabled,t:document.querySelector("#hsDevam").textContent,l:[...document.querySelectorAll("[data-hsn]")].map(e=>e.textContent)}));
 k(on+"Sebep seçmeden devam edilemiyor, 'söylemek istemiyorum' yok",x.d&&x.t==="Bir sebep seç"&&x.l.length===8&&!/istemiyorum$/.test(x.l.filter(a=>/söyle/i.test(a)).join()),JSON.stringify(x));y=await sag();k(on+"Sebep ekranı sığıyor",!y,y);
 const dur=()=>p.evaluate(()=>[document.querySelector("#hsDevam").disabled,document.querySelector("#hsDevam").textContent,(document.querySelector("#hsCz")||{}).innerText].join("|"));
 for(const n of ["ara","bildirim","rahatsiz","gizlilik","kimse","hata","yeni"]){await p.click(`[data-hsn="${n}"]`);x=await dur();y=await sag();if(!/^false\|Devam et\|.{20}/s.test(x)||y)k(on+n+" seçilince çözüm çıkıyor ve devam açılıyor",false,x+y)}
 k(on+"Yedi sebebin hepsinde çözüm var, açıklama isteğe bağlı",true);await p.click('[data-hsn="bildirim"]');await foto("2-sebep");
 await p.click('[data-hsn="baska"]');x=await dur();await p.fill("#hsNot","kısa     .   ");const x2=await dur();await p.fill("#hsNot","Artık vaktim yok, sınavım var.");const x3=await dur();k(on+"Başka bir sebep: açıklama zorunlu",/^true\|Sebebini yaz/.test(x)&&/^true/.test(x2)&&/^false\|Devam et/.test(x3),[x,x2,x3].join(" / "));
 await p.mouse.click(2,2);k(on+"Yazı varken boşluğa dokununca kaybolmuyor",await acik());await p.evaluate(()=>ustKapat("geri"));k(on+"Yazı varken geri tuşu yine kapatıyor",!(await acik()));
 // çözüm butonları doğru yeri açıyor
 for(const [n,bak] of [["bildirim",()=>{const e=document.querySelector('#scrim.open .ayar-grup[data-grup="bildirim"]');return!!(e&&e.open)}],["kimse",()=>{const e=document.querySelector('#scrim.open .ayar-grup[data-grup="gizlilik"]');return!!(e&&e.open)}],["rahatsiz",()=>!!document.querySelector("#scrim.open #kdT")],["hata",()=>!!document.querySelector("#dsIc")],["yeni",()=>!!document.querySelector("#scrim.open")]]){
  await ac();await p.click("#hsDevam");await p.click(`[data-hsn="${n}"]`);await p.click("#hsCzB");await bek(500);k(on+`Çözüm butonu (${n}) doğru ekranı açıyor, silme penceresi kapanıyor`,!(await acik())&&await p.evaluate(bak));await p.evaluate(()=>{try{closeSheet()}catch(e){}});await bek(300)}
 await G();
 // 3. onay
 await ac();await p.click("#hsDevam");await p.click('[data-hsn="hata"]');await p.fill("#hsNot","  Sohbet \n geç   açılıyor ");await p.click("#hsDevam");await bek(200);y=await sag();k(on+"Onay ekranı sığıyor",!y,y);await foto("3-onay");
 k(on+"SİL yazmadan silinemiyor, sebep henüz gitmedi",await p.evaluate(()=>document.querySelector("#delY").disabled)&&!(await G()).length);await p.fill("#delTx","sil");await p.evaluate(()=>{window.PATLA="sil"});await p.click("#delY");await bek(200);
 x=await p.evaluate(()=>({t:document.querySelector("#toast").textContent,d:document.querySelector("#delY").disabled}));k(on+"Hata olursa haber veriyor, yeniden denenebiliyor",/Silinemedi/.test(x.t)&&!x.d,JSON.stringify(x));await G();
 await p.click("#delY");await bek(200);x=await G();k(on+"Önce sebep ve temizlenmiş açıklama, sonra silme gidiyor",JSON.stringify(x)==='[["neden","hata","Sohbet geç açılıyor"],["sil"]]',JSON.stringify(x));await p.waitForLoadState("load");await bek(1500);
 // askıya alma yolu
 await kur();await ac();await p.evaluate(()=>{window.PATLA="aski"});await p.click("#hsDon");await bek(200);k(on+"Askıya alma hatasında pencere açık kalıyor",await acik()&&await p.evaluate(()=>!document.querySelector("#hsDon").disabled&&/Askıya alınamadı/.test(document.querySelector("#toast").textContent)));
 await p.click("#hsDon");await bek(200);x=await p.evaluate(()=>document.querySelector(".cf").innerText);k(on+"Askıya alınıyor, silerken geldiği yazılıyor, hiçbir şey silinmiyor",/Hesabın askıda/.test(x)&&JSON.stringify(await G())==='[["aski",true]]',x);
 await kur();await p.evaluate(()=>askiyaAlOnay());await p.click("#askiY");await bek(200);k(on+"Ayarlardan askıya alma eskisi gibi",JSON.stringify(await G())==='[["aski",false]]');
 // sözleşmeyi onaylamayan: çözüm butonu çıkmaz (onay ekranı üstüne gelirdi)
 await kur();await p.evaluate(()=>confirmDeleteAccount({ipucu:false}));await p.click("#hsDevam");await p.click('[data-hsn="bildirim"]');k(on+"Sözleşme ekranından gelince ayar butonu çıkmıyor",await p.evaluate(()=>!document.querySelector("#hsCzB")));await p.click("#hsN");
 // paneller
 if(ad!=="yatay"){await p.evaluate(async()=>{R.admin=true;R.owners=["ben1"];R.mods=[];R.moderators=[];R.usersRaw=[];R.bans=new Set();R.reports=[];await openAdminRemote();ADM.tab="silinen";await openAdminRemote()});await bek(900);x=await p.evaluate(()=>{const e=document.querySelector("#adm");return{t:e.innerText,y:e.scrollWidth-e.clientWidth}});
  k(on+"Eski panel: sebepler, açıklama, vazgeçen sayısı",/NEDEN GİTTİLER/.test(x.t)&&/Biri beni rahatsız etti\s*2/.test(x.t)&&/Biri sürekli <img/.test(x.t)&&/askıya alan: 2, geri dönen: 1/.test(x.t)&&x.y<=1,x.t.slice(330)+x.y);await foto("4-eski-panel");
  await p.evaluate(()=>yeniPanelAc("2"));let f;for(let i=0;i<60&&!f;i++){f=p.frames().find(q=>q!==p.mainFrame()&&!q.isDetached());if(f&&!(await f.evaluate(()=>!!document.querySelector("#v2oz b")).catch(()=>false)))f=null;await bek(150)}
  await f.evaluate(()=>[...document.querySelectorAll('[data-v2="silinen"]')][0].click());await bek(1200);x=await f.evaluate(()=>({t:document.querySelector(".main").innerText,y:document.documentElement.scrollWidth-innerWidth}));
  k(on+"V2: sebepler, açıklama, vazgeçen sayısı",/Neden gittiler, son 30 gün/.test(x.t)&&/Biri beni rahatsız etti\s*2/.test(x.t)&&/Biri sürekli <img/.test(x.t)&&/vazgeçen 2 üye/.test(x.t)&&/1 tanesi geri döndü/.test(x.t)&&x.y<=1,JSON.stringify(x));await foto("5-v2");k(on+"Açıklamadaki kod çalışmıyor",!(await p.evaluate(()=>window.KOTU))&&!(await f.evaluate(()=>window.KOTU)))}
 k(on+"Sayfa hatası yok",!h.length,h.join(" | "));await ctx.close()}
await b.close();console.log(kotu?"SORUN "+kotu:"HEPSİ TEMİZ");process.exit(kotu?1:0)
