/* Hazır cevapları Excel'den (.xlsx) yükleme (24 Aralık 2026). Dış kütüphane yok: xlsx bir zip'tir, tarayıcının kendi açıcısı kullanılır. */
async function hzZip(ab){
  const d=new DataView(ab),u8=new Uint8Array(ab),yz=new TextDecoder();let e=ab.byteLength-22;while(e>=0&&d.getUint32(e,true)!==0x06054b50)e--;
  if(e<0)throw new Error("Bu dosya bir Excel (.xlsx) dosyası değil");
  const o={};let p=d.getUint32(e+16,true);
  for(let i=d.getUint16(e+10,true);i>0&&d.getUint32(p,true)===0x02014b50;i--){const nl=d.getUint16(p+28,true);o[yz.decode(u8.subarray(p+46,p+46+nl))]={m:d.getUint16(p+10,true),c:d.getUint32(p+20,true),b:d.getUint32(p+24,true),y:d.getUint32(p+42,true)};p+=46+nl+d.getUint16(p+30,true)+d.getUint16(p+32,true)}
  return async ad=>{const f=o[ad];if(!f)return null;if(f.b>2e7)throw new Error("Dosya çok büyük");const s=f.y+30+d.getUint16(f.y+26,true)+d.getUint16(f.y+28,true),v=u8.subarray(s,s+f.c);
    if(f.m===0)return yz.decode(v);return new Response(new Blob([v]).stream().pipeThrough(new DecompressionStream("deflate-raw"))).text()}}
const hzXml=t=>new DOMParser().parseFromString(t,"application/xml");
const hzEt=(n,ad)=>[...n.getElementsByTagNameNS("*",ad)];
const hzYaziAl=n=>hzEt(n,"t").filter(t=>t.parentNode.localName!=="rPh").map(t=>t.textContent).join("");
// [{ad, s:[[hücre,…],…]}]
async function hzExcelOku(ab){
  const al=await hzZip(ab),wb=await al("xl/workbook.xml"),rl=await al("xl/_rels/workbook.xml.rels");if(!wb||!rl)throw new Error("Bu dosya bir Excel (.xlsx) dosyası değil");
  const yol={};hzEt(hzXml(rl),"Relationship").forEach(r=>{const t=r.getAttribute("Target")||"";yol[r.getAttribute("Id")]=t[0]==="/"?t.slice(1):"xl/"+t});
  const ss=await al("xl/sharedStrings.xml"),ort=ss?hzEt(hzXml(ss),"si").map(hzYaziAl):[],out=[];
  for(const s of hzEt(hzXml(wb),"sheet")){
    const id=s.getAttributeNS("http://schemas.openxmlformats.org/officeDocument/2006/relationships","id")||s.getAttribute("r:id"),x=yol[id]&&await al(yol[id]);if(!x)continue;
    const st=hzEt(hzXml(x),"row").map(r=>{const c=[];let sira=0;hzEt(r,"c").forEach(h=>{const m=/^([A-Z]+)/.exec(h.getAttribute("r")||"");let i=sira;if(m){i=0;for(const ch of m[1])i=i*26+ch.charCodeAt(0)-64;i--}sira=i+1;if(i>60)return;
      const t=h.getAttribute("t"),v=hzEt(h,"v")[0];c[i]=(t==="s"?ort[+(v&&v.textContent)]||"":t==="inlineStr"?hzYaziAl(h):v?v.textContent:"").replace(/\r\n?/g,"\n").trim()});return c});
    out.push({ad:s.getAttribute("name")||"",s:st})}
  return out}
// Sayfalardaki satırları hazır cevaba çevirir. Sütunlar başlığından tanınır, sırası önemli değil.
function hzExcelCevap(sayfalar){
  const out=[];
  sayfalar.forEach(sf=>{const bi=sf.s.findIndex(r=>r.some(h=>hzDuz(h).startsWith("gonderilecek")));if(bi<0)return;
    const bas=sf.s[bi],kol=f=>{for(let i=0;i<bas.length;i++)if(bas[i]&&f(hzDuz(bas[i])))return i;return -1},sa=hzDuz(sf.ad);
    const M=kol(h=>h.startsWith("gonderilecek")),B=kol(h=>h.startsWith("ne zaman")),G=kol(h=>h.startsWith("kategori")||h.startsWith("konu")),K=kol(h=>h.startsWith("kisayol")),N=kol(h=>/^(ekip )?noi?t/.test(h));
    sf.s.slice(bi+1).forEach(r=>{const t=(r[M]||"").trim();if(t.length<2)return;const b=((B>=0&&r[B])||t).slice(0,60).trim();
      out.push({k:K>=0?hzKod(r[K]):"",b,t:t.slice(0,600),kes:t.length>600,g:(sa.startsWith("ban")?"Ban ve mesaj silme":(G>=0&&r[G])||"Diğer").slice(0,40),n:N>=0?(r[N]||"").slice(0,300):null,p:/premium.*acil/.test(sa)?1:0})})});
  return out}
// Eldeki listeyle birleştirir: aynı kısayol ya da aynı başlık güncellenir, yeni olan eklenir, Excel'de olmayan SİLİNMEZ
function hzExcelBirlestir(l,gelen){
  const y=l.map(x=>({...x})),dgs=[],yeni=[],kul=new Set();
  gelen.forEach(c=>{let i=c.k?y.findIndex((x,j)=>x.k===c.k&&!kul.has(j)):-1;if(i<0)i=y.findIndex((x,j)=>!kul.has(j)&&hzDuz(x.b)===hzDuz(c.b));
    if(i>=0){kul.add(i);const e=y[i],z={...e,b:c.b,g:c.g,t:c.t,n:c.n===null?e.n:c.n,p:c.p};if(["b","g","t","n","p"].some(a=>(z[a]||"")!==(e[a]||""))){y[i]=z;dgs.push(z)}}
    else{const z={k:c.k&&!y.some(x=>x.k===c.k)?c.k:hzBosKod(y,c.b),g:c.g,b:c.b,t:c.t,n:c.n||"",i:"",p:c.p};y.push(z);kul.add(y.length-1);yeni.push(z)}});
  return {l:y,dgs,yeni}}
async function hzExcelAl(d){
  try{
    if(d.size>5e6)throw new Error("Dosya çok büyük");if(typeof DecompressionStream==="undefined")throw new Error("Bu tarayıcı Excel açamıyor, güncelle ya da bilgisayardan dene");
    const g=hzExcelCevap(await hzExcelOku(await d.arrayBuffer()));if(!g.length)throw new Error('İçinde "Gönderilecek mesaj" sütunu olan sayfa bulunamadı');
    const b=hzExcelBirlestir(R.hazir,g),kes=g.filter(x=>x.kes).length;if(!b.dgs.length&&!b.yeni.length){toast("Excel'deki cevapların hepsi zaten aynı");return}
    const l=[...b.yeni.map(x=>["Yeni",x]),...b.dgs.map(x=>["Değişti",x])];
    const p=admPencere(`<h3>Excel yüklensin mi?</h3><p>${[b.yeni.length?`${b.yeni.length} yeni cevap eklenecek`:"",b.dgs.length?`${b.dgs.length} cevap değişecek`:""].filter(Boolean).join(", ")}. Excel'de olmayan cevaplar silinmez.${kes?` ${kes} mesaj 600 harften uzun, sonu kesilecek.`:""}</p>
      <div class="hzc-xl">${l.slice(0,60).map(([a,x])=>`<div><i>${a}</i><b>${esc(x.b)}</b><small>/${esc(x.k)}</small></div>`).join("")}${l.length>60?`<p class="hint">ve ${l.length-60} cevap daha</p>`:""}</div>
      <button class="btn wide ym-p-ana" data-ympok>Yükle</button><button class="ym-p-vaz" data-ympv>Vazgeç</button>`);
    const o=admPencere.son;o.querySelector("[data-ympok]").onclick=()=>o._kapa(true);if((await p)!==true)return;
    if(await hzKaydet(x=>hzExcelBirlestir(x,g).l,"Excel yüklendi, bütün ekipte geçerli")){ADM.hzF=null;ADM.hzFk=null;openAdminRemote()}
  }catch(e){toast("Yüklenemedi: "+(e.message||e))}}
