/* ============ KİŞİYE ÖZEL UYUM (24 Aralık 2026) ============
   Eskiden yüzde sadece iki burca bakıyordu, aynı burçtaki herkes aynı çıkıyordu. Artık dört şey sayılır:
   burçlar (uyum), gökyüzü (Ay, Venüs, Mars: sunucudan gelir, functions/uyum.js), ortak ilgi alanları, Kulis'e geliş nedeni.
   İlgi ya da niyet boşsa puan düşmez, kalanların payı büyür; gökyüzü bilinmiyorsa ortalama sayılır. İki taraf da aynı yüzdeyi görür. Rastgele sayı eklenmez.
   Sadece burç bilinen yerlerde (uyum linki, burç sayfası, Burç Uyumu oyunu) eski uyum() sürer. */
const UYK_G=new Map(),UYK_S=new Set();
function uyumGokYaz(g){for(const k in g||{}){const v=g[k];UYK_G.set(k,Array.isArray(v)&&+v[0]>=0&&+v[0]<=100?[+v[0],v[1]==="duygu"||v[1]==="cekim"?v[1]:""]:null)}}
const UYK_ES={sirdas:["kulak"],kulak:["sirdas","pusula"],pusula:["kulak"],gonul:[],muhabbet:[]};
// ETKİLEŞİMDEN UYUM (1 Ocak 2027, Berk: "kimseye bir şey sormadan mevcut etkileşimleri ile yapabiliriz"). Sunucudan kişi başı üç puan gelir:
// s: aynı saatlerde burada olma, z: aynı itiraflara tepki, i: birbirinin adlı itirafına tepki ve yorum (k: iki taraf da yaptıysa 1).
// Paylar (Berk, 1 Ocak 23:44): burç ve gökyüzü 30, ortak zevk 25, saatler 20, birbirinize ilgi 15, geliş nedeni 10.
// Bilinmeyen 50 sayılır, yüzde ortada kalır. Puan gelmezse (eski sunucu) aşağıdaki eski hesap sürer. Paylar gerçek sohbetlerle ölçüldü: build/teshis/uyum-olc.mjs
const UYK_E=new Map(),UYK_EGRI=[[43.5,30],[45,36],[48,45],[52.5,55],[55.5,63],[58,71],[60.5,78],[68.5,90],[78,97]];
function uyumIzYaz(e){for(const k in e||{}){const v=e[k],o=x=>typeof x==="number"&&x>=0&&x<=100?x:null;UYK_E.set(k,v&&typeof v==="object"?{s:o(v.s),z:o(v.z),i:o(v.i),k:v.k===1}:null)}}
function uyumEgri(v){const L=UYK_EGRI;if(v<=L[0][0])return L[0][1];for(let i=1;i<L.length;i++)if(v<=L[i][0]){const[a,b]=L[i-1],[c,d]=L[i];return b+(v-a)/(c-a)*(d-b)}return L[L.length-1][1]}
function uyumIzDetay(k,e){
  const me=state.me,u=U[k],g=UYK_G.get(k),b=uyum(me.s,u.s),gok=Math.round((b+(g?g[0]:60))/2);
  const i1=ilgiTemiz(me.ilgi),i2=ilgiTemiz(u.ilgi),or=i1.filter(x=>i2.includes(x)),il=i1.length&&i2.length?[34,64,82,92,98,98][or.length]:null;
  const n1=niyetTemiz(me.niyet),n2=niyetTemiz(u.niyet),ay=n1.filter(x=>n2.includes(x)),es=n1.some(x=>(UYK_ES[x]||[]).some(y=>n2.includes(y))),ni=n1.length&&n2.length?(ay.length?94:es?86:42):null;
  const z=e.z==null&&il==null?null:((e.z==null?50:e.z)*3+(il==null?(e.z==null?50:e.z):il))/4;
  const L=[["Burç ve gökyüzü",gok,30,"gok"],["Ortak zevkiniz",z,25,"zevk"],["Saatleriniz",e.s,20,"saat"],["Birbirinize ilginiz",e.i,15,"ilgi"],["Geliş nedeniniz",ni,10,"niyet"]];
  const p=Math.round(uyumEgri(L.reduce((a,x)=>a+(x[1]==null?(x[3]==="ilgi"?45:50):x[1])*x[2],0)/100)),neden=[],zor=[];
  if(e.k)neden.push("İtiraflarınız karşılıklı ilgi görüyor");
  if(e.s>=70)neden.push("Aynı saatlerde buradasınız");
  if(e.z>=70)neden.push("Aynı itiraflara tepki veriyorsunuz");
  if(or.length)neden.push(or.length>2?`${or.length} ortak ilgi alanınız var`:`Ortak ilginiz: ${or.map(x=>ILGI_AD[x].toLocaleLowerCase("tr")).join(", ")}`);
  if(ay.length)neden.push({sirdas:"İkiniz de sırdaş arıyorsunuz",gonul:"İkiniz de gönül işleri için buradasınız",muhabbet:"İkiniz de muhabbete geldiniz",pusula:"İkiniz de fikir danışacak birini arıyorsunuz",kulak:"İkiniz de dinlemeyi seviyorsunuz"}[ay[0]]);
  else if(es)neden.push("Biriniz anlatmaya, biriniz dinlemeye gelmiş");
  if(g&&g[1]==="duygu")neden.push("Ay burçlarınıza göre duygularınız benziyor");
  if(b>=75)neden.push(me.s===u.s?"Aynı burçtansınız":"Burçlarınız iyi anlaşır");
  if(e.s!=null&&e.s<45)zor.push("Farklı saatlerde giriyorsunuz, cevaplar gecikebilir");
  if(z!=null&&z<50)zor.push("Farklı itiraflar ilginizi çekiyor");
  if(ni===42)zor.push("Kulis'e farklı şeyler için geldiniz");
  if(b<40)zor.push("Burçlarınız farklı tempoda");
  const az=e.s==null&&e.z==null&&e.i==null;
  if(!neden.length)neden.push(az?"Kulis'te vakit geçirdikçe netleşir":"Tanıdıkça açılırsınız");
  // etkileşimi olmayan kişi sadece burcuyla listenin tepesine çıkmasın
  return {p:az?Math.min(70,p):p,parca:L.filter(x=>x[1]!=null).map(x=>[x[0],Math.round(x[1]),x[3]]),neden,zor,az,yeni:true};
}
function uyumDetay(k){
  const me=state.me||{},u=U[k];if(!u||!Z[me.s]||!Z[u.s])return null;
  const e=UYK_E.get(k);if(e)return uyumIzDetay(k,e);
  const L=[],neden=[],b=uyum(me.s,u.s),g=UYK_G.get(k);L.push(["Burçlar",b,40]);
  if(g)L.push(["Gökyüzü",g[0],35]);
  const i1=typeof ilgiTemiz==="function"?ilgiTemiz(me.ilgi):[],i2=typeof ilgiTemiz==="function"?ilgiTemiz(u.ilgi):[],or=i1.filter(x=>i2.includes(x));
  if(i1.length&&i2.length)L.push(["İlgi alanları",Math.min(98,[34,64,82,92,98,98][or.length]+(or.length&&or.length===Math.min(i1.length,i2.length)?6:0)),15]);
  const n1=typeof niyetTemiz==="function"?niyetTemiz(me.niyet):[],n2=typeof niyetTemiz==="function"?niyetTemiz(u.niyet):[],ay=n1.filter(x=>n2.includes(x)),es=n1.some(x=>(UYK_ES[x]||[]).some(y=>n2.includes(y)));
  if(n1.length&&n2.length)L.push(["Geliş nedeni",ay.length?94:es?86:42,10]);
  // gökyüzü bilinmiyorsa ortalama sayılır: sadece burcu bilinen kişi listenin tepesine çıkmasın
  const S=g?L:[...L,["",60,35]],t=S.reduce((a,x)=>a+x[2],0),p=Math.max(12,Math.min(97,Math.round(S.reduce((a,x)=>a+x[1]*x[2],0)/t)));
  if(or.length)neden.push(or.length>2?`${or.length} ortak ilgi alanınız var`:`Ortak ilginiz: ${or.map(x=>ILGI_AD[x].toLocaleLowerCase("tr")).join(", ")}`);
  if(ay.length)neden.push({sirdas:"İkiniz de sırdaş arıyorsunuz",gonul:"İkiniz de gönül işleri için buradasınız",muhabbet:"İkiniz de muhabbete geldiniz",pusula:"İkiniz de fikir danışacak birini arıyorsunuz",kulak:"İkiniz de dinlemeyi seviyorsunuz"}[ay[0]]);
  else if(es)neden.push("Biriniz anlatmaya, biriniz dinlemeye gelmiş");
  if(g&&g[1])neden.push(g[1]==="duygu"?"Duygularınız aynı dilden":me.g&&u.g&&me.g!==u.g?"Aranızda çekim var":"Enerjiniz birbirine uyuyor");
  if(b>=75)neden.push(me.s===u.s?"Aynı burçtansınız":"Burçlarınız iyi anlaşır");
  if(!neden.length)neden.push(p<45?"Zıt karakterlersiniz":"Tanıdıkça açılırsınız");
  return {p,parca:L.map(x=>[x[0],Math.round(x[1])]),neden};
}
function uyumKisi(k){const d=uyumDetay(k);if(d)return d.p;const u=U[k]||{};return uyum((state.me||{}).s,u.s)}
// Listede olmayan birinin profili açılınca gökyüzü puanı bir kez sorulur, gelince sonra() çağrılır
function uyumSor(k,sonra){if(!REMOTE||UYK_G.has(k)||UYK_S.has(k)||!KDB.uid||!KDB.eslesYas)return;UYK_S.add(k);
  KDB.eslesYas([k],[]).then(r=>{uyumGokYaz(r&&r.g);uyumIzYaz(r&&r.e);if(UYK_G.has(k)&&sonra)sonra()}).catch(()=>{}).finally(()=>UYK_S.delete(k))}
function uyumKart(k){const me=state.me,u=U[k],d=uyumDetay(k);if(!d)return "";const zB=Z[me.s],zU=Z[u.s],p=d.p;
  if(d.yeni)return `<div class="uyum2 uyd" id="uyumKart"><div class="uyd-ust">${ringSVG(p)}<div><b>${p>=85?"Uyumunuz çok yüksek":p>=70?"Uyumunuz yüksek":p>=50?"Uyumunuz fena değil":"Uyumunuz düşük"}</b><small>${zB.g} ${zB.n} ve ${zU.g} ${zU.n}</small></div></div>
    <div class="uyk">${d.parca.map(([a,v,t])=>`<div class="t-${t}"><span>${a}</span><i><s style="width:${v}%"></s></i><b>${v>=75?"Yüksek":v>=50?"Orta":"Düşük"}</b></div>`).join("")}</div>
    <div class="uyd-not"><b>Sizi yakınlaştıran</b><ul>${d.neden.slice(0,3).map(x=>`<li>${esc(x)}</li>`).join("")}</ul></div>${d.zor.length?`<div class="uyd-not zor"><b>Zorlayabilecek</b><ul>${d.zor.slice(0,2).map(x=>`<li>${esc(x)}</li>`).join("")}</ul></div>`:""}</div>`;
  return `<div class="uyum2" id="uyumKart"><div class="cift"><div class="burc"><span class="g">${zB.g}</span><span><small>Sen</small><b>${zB.n}</b></span></div><div class="hat"><em>%${p}</em></div><div class="burc sag"><span class="g">${zU.g}</span><span><small>${esc(u.n)}</small><b>${zU.n}</b></span></div></div>
    <p><b>Uyumunuz.</b> ${d.neden.slice(0,3).map(esc).join(". ")}.</p>
    <div class="uyk">${d.parca.map(([a,v])=>`<div><span>${a}</span><i><s style="width:${v}%"></s></i><b>%${v}</b></div>`).join("")}</div></div>`}
