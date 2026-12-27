// Gökyüzü destesi ve oyun havuzları: tekrar etmiyor mu, yazılar yasaklı kelimeye takılıyor mu, şıklar tam mı (27 Aralık 2026)
// Emülatör istemez. Kullanım: HEDEF_URL=http://localhost:8765/ CHROME=/usr/bin/google-chrome node cesit.mjs
import pw from "playwright";import fs from "node:fs";
const b=await pw.chromium.launch({executablePath:process.env.CHROME||undefined}),c=await b.newContext({viewport:{width:390,height:844},deviceScaleFactor:2,serviceWorkers:"block",locale:"tr-TR"}),p=await c.newPage(),E=process.env.EKRAN_DIR;if(E)fs.mkdirSync(E,{recursive:true});
await p.goto(process.env.HEDEF_URL||"http://localhost:8765/");await p.waitForFunction(()=>typeof kartAl==="function"&&typeof EMOJI_BUL!=="undefined");await p.waitForTimeout(1500);
const r=await p.evaluate(async()=>{const o=[],k=(ad,ok,not)=>o.push([ad,!!ok,not===undefined?"":String(not).slice(0,400)]);await gkYukle();
  const K=[];for(let v=0;v<SOZ_N;v++)for(let i=0;i<DESTE_N;i++)K.push(i+100*v);const kart=K.map(kartAl);
  k("78 kart, 312 söz, hepsi dolu",kart.every(x=>x&&x[0]&&x[1]&&x[2]&&x.cizim),kart.length);
  k("Sözler birbirinden farklı",new Set(kart.map(x=>x[2])).size===312,new Set(kart.map(x=>x[2])).size);k("Kart adları farklı",new Set(kart.slice(0,78).map(x=>x[0])).size===78);
  k("Kart çizimleri geçerli",kart.slice(0,78).every(x=>!/NaN|undefined/.test(x.cizim)));k("Olmayan kart kodları tanınmıyor",[78,178,399,400,-1,1.5].every(x=>!kartVar(x)&&kartAl(x)===null));
  k("Eski paylaşımların kartı aynı",TAROT.every((t,i)=>kartAl(i)[0]===t[0]&&kartAl(i)[2]===t[2]));
  const yasak=t=>modCheck(t,"itiraf")||contactBlock(t);const y=K.map(x=>kartMetin(x)).filter(yasak);k("Kart metinleri süzgece takılmıyor",!y.length,y.join(" / "));
  // 2 yıl boyunca her gün 4 kart çeken 30 üye
  let ayni=0,enAz=1e9,yorum=0;for(let u=0;u<30;u++){const son={},gor={};for(let g=20000;g<20730;g++){const gun=new Set();for(let n=0;n<4;n++){const s=g*4+n,{i,tur}=destedenCek("uye"+u,s);if(gun.has(i))ayni++;gun.add(i);if(son[i]!=null)enAz=Math.min(enAz,g-son[i]);son[i]=g;
    const kod=i+100*((tur+hsh("uye"+u+":"+i))%SOZ_N),a=kod+gkyYorum(kod,tur,[kartAl(kod)[3],kartAl(kod)[4],kartAl(kod)[5]]).join("|");if(gor[a]!=null&&g-gor[a]<200)yorum++;gor[a]=g}}}
  k("Aynı gün aynı kart çıkmıyor",ayni===0,ayni);k("Aynı kart en erken 5 gün sonra dönüyor",enAz>=5,enAz);k("Aynı kart aynı yorumla 200 gün içinde dönmüyor",yorum===0,yorum);
  k("Her kartın yorumu dolu",K.every(x=>[0,1,2,3,4].every(t=>gkyYorum(x,t).every(z=>z&&z.length>4))));
  k("Sayı, saat ve ay sözleri dolu",Object.keys(SAYI).every(x=>gkyGunluk("sayi",x,5))&&GEZ.every(x=>gkyGunluk("saat",x[0],5))&&["Yeni ay","Hilal","İlk dördün","Şişkin ay","Dolunay","Küçülen ay","Son dördün","Balsamik ay"].every(x=>gkyGunluk("ay",x,3)));
  // oyunlar
  const H={bumu:BUMU_SORU,acil:ACIL_SORU,tani:TANI_SORU,dcd:DC_D,dcc:DC_C,emoji:EMOJI_BUL,ciz:CZ_KELIME,balon:BL_ONER};k("Havuz sayıları",true,Object.entries(H).map(([a,l])=>a+" "+l.length).join(", "));
  k("Bu mu Şu mu: her soruda iki şık",BUMU_SORU.every(x=>x.length===2&&x[0]&&x[1]&&x[0]!==x[1]));k("Tanıyorsun: şıklar tam",TANI_SORU.every(x=>x[0]&&x[1].length>=2&&x[1].every(Boolean)));
  const kotu=[...EMOJI_BUL.map(x=>x[1]),...CZ_KELIME,...BL_ONER.flat()].filter(x=>modCheck(x,"mesaj")||contactBlock(x));k("Oyuna yazılan kelimeler süzgece takılmıyor",!kotu.length,kotu.join(", "));
  const eksik=[];EMOJI_BUL.forEach((x,i)=>{for(let z=0;z<25;z++){const l=emojiSiklar({id:"oyun"+z,st:{q:[i]}},0);if(l.length!==4||new Set(l).size!==4||!l.includes(x[1])){eksik.push(x[1]);break}}});k("Emojiyle Bul: her bulmacada 4 farklı şık",!eksik.length,eksik.join(", "));
  k("Balon önerileri klavyede yazılabiliyor",BL_ONER.every(([w,ip])=>BL_KELIME.test(oyBuyuk(w))&&[...oyBuyuk(w)].every(h=>BL_HARF.includes(h))&&ip.length<=40));
  // art arda oyunlarda tekrar: havuz bitene kadar aynı soru gelmemeli
  R.uid=R.uid||"ben";LSset(OY_GOR,{});SOY.liste=[];
  const dene=(tur,n)=>{const g=new Set();let t=0;const top=H[tur].length;for(let i=0;(i+1)*n<=(tur==="acil"?ACIL_SORU.filter(x=>!x[1]).length:top);i++){const o={id:tur+i,k:tur,du:"aktif",...OY_KURAL[tur].bas("ben","o")};oyGorYaz(o);o.st.q.forEach(x=>{if(g.has(x))t++;g.add(x)})}return t+" tekrar / "+g.size+" soru"};
  for(const [a,n] of [["bumu",10],["acil",5],["tani",5],["emoji",6],["ciz",4]]){const s=dene(a,n);k(a+": havuz bitmeden tekrar yok",s.startsWith("0 "),s)}
  // sınırsız XOX: rastgele 400 oyun
  {let cok=0,ber=0,berK=0,eski=0,uzun=0,yanlis=0;const uid0=R.uid;for(let g=0;g<400;g++){let o={by:"a",to:"c",du:"aktif",...OY_KURAL.xox.bas("a")},son={a:[],c:[]};if(g%4===0)o={...o,st:{b:"XO_XO____",x:"a"}};
      for(let z=0;z<2000&&o.du==="aktif";z++){R.uid=o.sira;const bos=[...o.st.b].map((x,i)=>x==="_"?i:-1).filter(i=>i>=0),i=bos[Math.floor(Math.random()*bos.length)],me=o.sira,t=o.st.x===me?"X":"O",gid=xoxGidecek(o.st,t);
        const y=OY_KURAL.xox.hamle(o,i);if(!y){yanlis++;break}if(gid>=0&&y.st.b[gid]!=="_")eski++;for(const k of "XO")if([...y.st.b].filter(x=>x===k).length>3)cok++;if(y.kaz==="b"){ber++;if(y.st.n!==XOX_SINIR)berK++}if(y.st.n>XOX_SINIR)uzun++;o={...o,...y};if(z===1999)uzun++}}
    R.uid=uid0;k("Sınırsız XOX: en fazla 3 taş, en eskisi kalkıyor, berabere sadece 30. hamlede",!cok&&!berK&&!eski&&!yanlis&&!uzun&&ber<200,"400 oyunda "+ber+" berabere; "+[cok,berK,eski,yanlis,uzun].join());
    R.uid="a";const z={by:"a",to:"c",du:"aktif",...OY_KURAL.xox.bas("a")},g1=OY_KURAL.xox.gec({...z,st:{...z.st,n:5}},5),g2=OY_KURAL.xox.gec({...z,st:{...z.st,n:6}},5),g3=OY_KURAL.xox.gec({...z,sira:"c",st:{...z.st,n:5}},5),g4=OY_KURAL.xox.gec({...z,st:{...z.st,n:29}},29);R.uid=uid0;k("XOX süresi: sıra geçiyor, kaybettirmiyor, eski ya da başkasının sırasına dokunmuyor",g1&&g1.sira==="c"&&!g1.du&&g2===null&&g3===null&&g4.kaz==="b")}
  const t=[];for(let i=0;i<60;i++)t.push(OY_KURAL.zincir.bas("a","b").st.l);k("Kelime Zinciri: başlangıç harfi değişiyor",new Set(t).size>8);LSset(OY_GOR,{});return o});
r.forEach(([a,ok,n])=>console.log((ok?"✅ ":"❌ ")+a+(n?" · "+n:"")));
if(E){for(const d of [0,56]){await p.evaluate(d=>{document.body.innerHTML='<div style="display:grid;grid-template-columns:repeat(4,1fr);gap:8px;padding:8px;background:#1a1420">'+Array.from({length:d?22:56},(_,i)=>gkKartHTML(kartAl((d?0:22)+i),true,true)).join("")+"</div>";scrollTo(0,0)},d);await p.waitForTimeout(400);await p.screenshot({path:`${E}/deste-${d}.png`,fullPage:true})}}
await b.close();process.exit(r.every(x=>x[1])?0:1);
