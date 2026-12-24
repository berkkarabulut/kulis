/* ============ KİŞİYE ÖZEL UYUM (24 Aralık 2026) ============
   Eskiden yüzde sadece iki burca bakıyordu, aynı burçtaki herkes aynı çıkıyordu. Artık dört şey sayılır:
   burçlar (uyum), gökyüzü (Ay, Venüs, Mars: sunucudan gelir, functions/uyum.js), ortak ilgi alanları, Kulis'e geliş nedeni.
   İlgi ya da niyet boşsa puan düşmez, kalanların payı büyür; gökyüzü bilinmiyorsa ortalama sayılır. İki taraf da aynı yüzdeyi görür. Rastgele sayı eklenmez.
   Sadece burç bilinen yerlerde (uyum linki, burç sayfası, Burç Uyumu oyunu) eski uyum() sürer. */
const UYK_G=new Map(),UYK_S=new Set();
function uyumGokYaz(g){for(const k in g||{}){const v=g[k];UYK_G.set(k,Array.isArray(v)&&+v[0]>=0&&+v[0]<=100?[+v[0],v[1]==="duygu"||v[1]==="cekim"?v[1]:""]:null)}}
const UYK_ES={sirdas:["kulak"],kulak:["sirdas","pusula"],pusula:["kulak"],gonul:[],muhabbet:[]};
function uyumDetay(k){
  const me=state.me||{},u=U[k];if(!u||!Z[me.s]||!Z[u.s])return null;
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
  KDB.eslesYas([k],[]).then(r=>{uyumGokYaz(r&&r.g);if(UYK_G.has(k)&&sonra)sonra()}).catch(()=>{}).finally(()=>UYK_S.delete(k))}
function uyumKart(k){const me=state.me,u=U[k],d=uyumDetay(k);if(!d)return "";const zB=Z[me.s],zU=Z[u.s],p=d.p;
  return `<div class="uyum2" id="uyumKart"><div class="cift"><div class="burc"><span class="g">${zB.g}</span><span><small>Sen</small><b>${zB.n}</b></span></div><div class="hat"><em>%${p}</em></div><div class="burc sag"><span class="g">${zU.g}</span><span><small>${esc(u.n)}</small><b>${zU.n}</b></span></div></div>
    <p><b>Uyumunuz.</b> ${d.neden.slice(0,3).map(esc).join(". ")}.</p>
    <div class="uyk">${d.parca.map(([a,v])=>`<div><span>${a}</span><i><s style="width:${v}%"></s></i><b>%${v}</b></div>`).join("")}</div></div>`}
