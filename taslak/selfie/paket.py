# denemeden siteye: src/js/gec/kare-*.js, kare-stil.html üretir
import re
D='/home/claude/selfie/';G='/home/claude/kulis/src/js/gec/'
rd=lambda f:open(D+f).read()
def w(f,s):open(G+f,'w').write(s.rstrip()+'\n')
w('kare-eller.js',rd('eller2.js'))
s1=rd('sahne1.js');s2=rd('sahne2.js').replace('const SM=(()=>','const SM1=(()=>',1);s3=rd('sahne3.js').replace('SM.push(...(()=>','const SM2=(()=>',1)
assert s3.rstrip().endswith(']})());');s3=s3.rstrip()[:-3]+');'
w('kare-sahne.js',re.sub(r'\bSA\b','KSA','/* Avatar selfie: 20 mekân. Numara gönderiyle kaydedilir, yenisi hep SONA eklenir. Taslak: taslak/selfie */\n'+s1+'\n'+s2+'\n'+s3.replace(']})();)',']})()')+'\nconst SM=[...SM1,...SM2];'))
w('kare-cizim.js',rd('selfie-cizim.js'))
h=rd('index.html');js=h[h.rindex('<script>')+8:h.rindex('</script>')].split('\n')
css=''.join(re.findall(r'<style>(.*?)</style>',h,re.S))+rd('ekler.css')
css=css.replace(':root{',':host{').replace('html,body{height:100%}body{margin:0;background:var(--bg);color:var(--ink);font:16px/1.5 Figtree,system-ui,sans-serif;overflow:hidden}','').replace('#uyg{position:relative;max-width:480px;height:100dvh;margin:auto;overflow:hidden;background:var(--bg)}','#uyg{position:fixed;inset:0;max-width:480px;margin:auto;overflow:hidden;color:var(--ink);font:16px/1.5 Figtree,system-ui,sans-serif;text-align:left}')
css=css.replace('calc(64px + env(safe-area-inset-bottom))}','env(safe-area-inset-bottom)}')
css+='''
.skc{border-radius:16px 16px 4px 4px;background:linear-gradient(140deg,#20164A,#6B2F5E);color:#fff;padding:14px 18px;text-align:center}.skc small{color:#DCCBEF;font-size:13.5px}.skc b{display:block;font:italic 500 23px/1.25 Newsreader,serif;text-wrap:balance}
.cvz{width:262px;border-radius:20px;overflow:hidden;background:#fff;box-shadow:0 8px 26px #0004;white-space:normal;text-align:center}.cvz small{display:block;background:linear-gradient(90deg,#E8505B,#8A3B8F);color:#fff;font-size:14.5px;font-weight:600;padding:9px 14px}.cvz b{display:block;padding:15px 16px 18px;font:500 23px/1.28 Newsreader,serif;color:#14201C;overflow-wrap:anywhere}
.cvk{border-radius:18px;background:#fff;border:1px solid var(--ciz);padding:14px;margin-bottom:10px}.cvk header{display:flex;gap:9px;align-items:center;justify-content:flex-start;margin:0 0 8px}.cvk header i{width:30px;height:30px;border-radius:50%;overflow:hidden}.cvk header button{width:auto;height:auto;background:none;display:flex;gap:9px;align-items:center;font-weight:700;font-size:14.5px}.cvk p{font:500 20px/1.32 Newsreader,serif;margin:0 0 10px;overflow-wrap:anywhere}.cvk>button{min-height:44px;padding:0 15px;border-radius:99px;background:#E1F3EC;color:#0E6B53;font-weight:700;font-size:14.5px}
'''
w('kare-stil.html',css)
L=lambda a,b:'\n'.join(js[a:b])
k=L(4,7)+'\nlet kim="me",d={poz:0,ifade:0,yer:0,fil:0,x:0,y:0,z:1,ayna:0},sure=0,sek="Hazır",foto=null,mesgul=false;\n'+js[8]+'\n'+js[9]+'\n'+L(13,49)
k=k.replace("const tam=(k,o)=>{","const tam=(k,o)=>{o=NO(o);")
k=k.replace('addEventListener(\'resize\',()=>$(\'#kam\').hidden||boy());','addEventListener("resize",()=>$("#kam").hidden||boy());')
k+='\n'+js[50]+'\nconst kacan=t=>String(t==null?"":t).replace(/[&<>"\']/g,c=>`&#${c.charCodeAt()};`),yuz=k=>A.ciz({...KISI[k],agiz:1},true).replace(/^/,\'<svg viewBox="0 0 200 200">\')+"</svg>";\n'+js[55]
IS=L(58,61);i=IS.index(',paylas(){')
IS=IS[:i]+''',paylas(){if(nere==="h"){$("#pay").hidden=true;EK.duzenle(foto);return}const o=foto.o,y=$("#yazi").value.trim(),q=soru;$("#pay").hidden=true;soru=null;krGonderi({o,y,q})}};'''
IS=IS.replace('kapat(){$("#kam").hidden=true}','kapat(){$("#kam").hidden=true;soru=null}')
k+='\n'+IS
t=L(61,65)
i=t.index('if(b.id==="ac"){');j=t.index('}else if(b.id==="cek")');t=t[:i]+'if(b.id==="cek")'+t[j+len('}else if(b.id==="cek")'):]
i=t.index('else if(t.kim){');j=t.index('else if(t.on)');t=t[:i]+t[j:]
k+='\n'+t.replace('document.addEventListener("click"','KOK.addEventListener("click"')
k=k.replace('document.querySelectorAll','KOK.querySelectorAll').replace('$("#kam").hidden=false;','goster();$("#kam").hidden=false;')
# soruya cevap sadece gönderi
a='$("#pay").hidden=false;$("#pay").scrollTop=0;';assert a in k
k=k.replace(a,a+'$(".nere").hidden=!!soru;$(".skc").hidden=!soru;$(".skc").innerHTML=soru?`<small>Günün sorusu</small><b>${kacan(soru)}</b>`:"";$("#pay h2").textContent=soru?"Cevabın hazır":"Güzel çıktın";$("#yazi").placeholder=soru?"Cevabını yaz ya da boş bırak":"İstersen boş bırak";$("#gonder").textContent=soru?"Cevabı paylaş":"Akışta paylaş";')
k=k.replace('$(".onr").innerHTML=(ONERI[o.yer]||[])','$(".onr").innerHTML=(soru?[]:ONERI[o.yer]||[])')
e=rd('ekler.js')
def q(a,b,n=1):
    global e
    assert e.count(a)==n,(a[:90],e.count(a));e=e.replace(a,b)
q('const uyg=()=>document.getElementById("uyg")','const uyg=()=>$("#uyg")')
i=e.index('// kişiler: X.KISI');j=e.index('const tost=');e=e[:i]+'''const AD=new Proxy({},{get:(_,k)=>{const u=userOf(k)||{};return [u.n||"üye",(Z[u.s]||{}).n||"",u.bio||""]}}),ad=k=>k==="me"?"sen":AD[k][0];
let S={soru:null,cvp:null};
'''+e[j:]
q('const tost=t=>{const e=','const tost=t=>{if(!acikMi()){toast(t);return}const e=')
e=e.replace('S.tk','KR.tk')
q('E={k:X.kim,ben:1,ad:"sen"','E={k:"me",ben:1,ts:Date.now(),ad:"sen"')
q('if(S.soru){E.og.push({t:"gs",y:S.soru,x:180,yy:92,k:1,r:0});E.fo.yy=372;E.fo.k=.9;S.soru=null}','if(S.cvp){E.og.push({t:"cvp",y:S.cvp[0],c:S.cvp[1],x:180,yy:100,k:1,r:0});E.fo.yy=392;E.fo.k=.9;S.cvp=null}')
q('case"gs":','case"cvp":return`<div class="cvz"><small>${esc(o.y)}</small><b>${esc(o.c)}</b></div>`;case"gs":')
q('y:"Başak"})},rad()','y:AD.me[1]})},rad()')
q('[4,6].map(k=>`<button class="sec" data-e="kb"','KR.tk.slice(0,6).map(k=>`<button class="sec" data-e="kb"')
q('kb(v){ekle({t:"bahset",y:AD[v][0],k:+v})}','kb(v){ekle({t:"bahset",y:AD[v][0],k:v})}')
q('izle(+v===X.kim&&grK(X.kim)?.ben?"ben":+v)','izle(v==="me"?"ben":v)');q('izle(v==="ben"?"ben":+v)','izle(v)')
q('pro(v){if(V)izKapa();kgKapa();profil(+v)}','pro(v){if(V)izKapa();kgKapa();meydanKapa();setTimeout(()=>showProfile(v),60)}')
q('tak(v){takip(+v)}','tak(v){krTakip(v)}');q('tak2(v){kgKapa();takip(+v)}','tak2(v){kgKapa();krTakip(v)}')
q('const grK=k=>grup().find(g=>k===X.kim?g.ben:g.a===k);','')
q('hgiz(v){(S.gizli??=[]).push(+v)','hgiz(v){(S.gizli??=[]).push(v)')
# profil, sohbet ve eski ekranlar sitenin kendisinde
i=e.index('/* ---- profil ve takip */');j=e.index('/* ---- Meydan');e=e[:i]+e[j:]
i=e.index('/* ---- ekranlar */');j=e.index('const A={');e=e[:i]+'function meydanKapa(){if(MY)clearInterval(MY.z);MY=null;$("#myd").hidden=true}\n'+e[j:]
q('akisa(){goster("","ak")},ak(){goster("","ak");$("#akis").scrollTo({top:0,behavior:"smooth"})},mey:meydan,soh:sohbet,sohb:sohbet,ben(){profil(X.kim)},cekb(){X.nereSec("g");X.kamera({})},hyeni(){X.nereSec("h");X.kamera({})},yok(){tost("Şu an hikâyesi yok")},','mkapa:meydanKapa,')
q('meydan(){MY&&clearInterval(MY.z);MY=null;goster("myd","mey");','meydan(){MY&&clearInterval(MY.z);MY=null;$("#myd").hidden=false;')
q('`<h2>Meydan</h2>','`<div class="grb"><h2>Meydan</h2><button class="geri" data-e="mkapa" aria-label="Kapat">${U(I.x)}</button></div>')
q("const bas=no===1?[4,5,6,9]:[7,8,5,9]","const hs=UYELER(),bas=no===1?hs.slice(0,4):[6,7,8,1].map(i=>hs[i%hs.length])")
q('hp' if False else 'X.hk.unshift(h);$("#sus").hidden=true;X.hikaye();X.liste();profil(X.kim);tost(','$("#sus").hidden=true;krHikaye(h);toast(')
q('V=null;$("#izl").hidden=true;$("#izl").innerHTML="";X.hikaye();X.liste();if(!$("#prf").hidden)profil(PK)}','V=null;$("#izl").hidden=true;$("#izl").innerHTML="";krTaze()}')
q('X.hk.splice(X.hk.indexOf(ogE()),1);izKapa()','KR.hk.splice(KR.hk.indexOf(ogE()),1);izKapa()')
q('hayni(){const{poz,ifade,yer:y,fil}=ogE().o;','hayni(){const{poz,ifade,yer:y,fil}=NO(ogE().o);')
e=e.replace('const X_','');e=e.replace('of X.hk','of KR.hk')
q('{const p=X.post[v];disari(p.g,p.y)}','{}');
# sek, soru, profil eylemleri düşer
i=e.index(' sek(v){');j=e.index(' mgir(){');e=e[:i]+e[j:]
q('avs(){avTepsi("avy")},async avy(v){const g=await cikart(X.kim,+v);kgKapa();yolla({c:g,n:+v})},','')
q(',msj(f){if(f.m.trim())yolla({m:f.m.trim()})}','')
q('<h4>${esc(s.y)}</h4><p>gecekusu: En son neye güldün?</p><p>maviperde: Hep mi bu kadar neşelisin?</p>','<h4>${esc(s.y)}</h4>${(s.cv||[]).map(([k,c],i)=>`<div class="cvk"><header><button data-e="pro" data-v="${k}"><i>${X.yuz(k)}</i>${AD[k][0]}</button></header><p>${esc(c)}</p><button data-e="cvh" data-v="${i}">Hikâyede cevapla</button></div>`).join("")||`<p class="ac2">Cevap gelince burada çıkar.</p>`}')
q('[[4,"😍"],[6,""],[5,"👏"]].map','(h.gor2||[]).map')
q('${h.gs||3} kişi gördü','${(h.gor2||[]).length} kişi gördü')
q(' ig(){const h=ogE()',' cvh(v){const h=ogE(),s=h.og.find(o=>o.t==="soru");S.cvp=[s.y,s.cv[v][1]];kgKapa();izKapa();X.nereSec("h");X.kamera({})},\n ig(){const h=ogE()')
q('disari(h.g,t?t.y:"")','X.kare(NO(h.o)).then(g=>disari(g,t?t.y:""))')
q('tut' if False else 'async function disari(g,y,adli){IG={g,y,adli};','async function disari(g,y,adli,sr){IG={g,y,adli,sr};')
q('disari(IG.g,IG.y,!IG.adli)','disari(IG.g,IG.y,!IG.adli,IG.sr)')
q('x.fillText((adli?"@sen','x.fillText((adli?"@"+AD.me[0]+"  ·')if False else None
q('"@sen  ·  "','"@"+AD.me[0]+"  ·  "')
q("await resim(\"logo.svg\")","await resim(\"icons/logo.svg\")")
q('if(y){x.font="italic 500 52px','if(sr){x.fillStyle="#DCCBEF";x.font="700 34px Figtree,sans-serif";x.fillText("Günün sorusu",540,108);x.fillStyle="#fff";x.font="italic 500 46px Newsreader,serif";x.fillText(sr,540,176,940)}if(y){x.font="italic 500 52px')
# kur
i=e.index(' uyg().insertAdjacentHTML("beforeend",`<section id="prf"');j=e.index(' for(const i of["kam","pay"])');e=e[:i]+''' uyg().insertAdjacentHTML("beforeend",`<section id="myd" class="ekr" hidden aria-label="Meydan"></section>`);uyg().append($("#kam"),$("#pay"));uyg().insertAdjacentHTML("beforeend",`<section id="sus" hidden aria-label="Hikâyeni süsle"></section><section id="izl" hidden aria-label="Hikâye"></section><div id="kgt" hidden></div><div id="tst" role="status"></div>`);
'''+e[j:]
q('const sig=a=>{','const sig=a=>{goster();')
e=e.replace('document.addEventListener("click"','KOK.addEventListener("click"').replace('document.addEventListener("submit"','KOK.addEventListener("submit"').replace('document.addEventListener("keydown",e=>{if(e.key!=="Escape")return;','document.addEventListener("keydown",e=>{if(e.key!=="Escape"||!acikMi())return;').replace('document.querySelectorAll','KOK.querySelectorAll')
i=e.index('/* akışın parçaları');e=e[:i]+'return{kur,duzenle,izle:k=>izle(k==="me"?"ben":k),meydan,cikart,CS,disari,sakla:()=>V}})();'
e=e.replace('"Kahve içen"],["Uykusuz"','"Kahve içen"],["Uykusuz"')
i=h.index('<section id="kam"');kam=h[i:h.index('</section>',i)+10];i=h.index('<section id="pay"');pay=h[i:h.index('</section>',i)+10].replace('<div class="bas">','<div class="skc" hidden></div><div class="bas">',1)
out='''/* ============ AVATAR SELFİE, HİKÂYE, ÇIKARTMA, MEYDAN (1 Ocak 2027) ============
   Kendi gölge ağacında (shadow DOM) durur: sitenin stilleri buraya, buranınki siteye karışmaz. Sitedeki parçalar: j3-kare.js.
   Selfie resim değil kısa bilgi olarak durur ({poz, ifade, yer, fil, x, y, z, ayna}), her telefonda çizilir. Poz, ifade ve mekân sıra numarasıdır: yenisi hep SONA.
   Bu dosya taslak/selfie'den üretilir (taslak/selfie/paket.py), elle değiştirme. */
function kareKur(){if(kareKur.x)return kareKur.x;
const KUTU=document.createElement("div");KUTU.id="kareKutu";KUTU.style.cssText="position:fixed;inset:0;z-index:240;display:none";document.body.append(KUTU);
const KOK=KUTU.attachShadow({mode:"open"});KOK.innerHTML="<style>"+KARE_STIL_HTML+"</style>"+`<div id="uyg">'''+(kam+pay).replace('`','\\`').replace('${','\\${')+'''</div>`;
const $=s=>KOK.querySelector(s),A=AVY,S=n=>A.SAC.findIndex(x=>x[0]===n);
const acikMi=()=>["kam","pay","sus","izl","myd","kgt"].some(i=>{const e=$("#"+i);return e&&!e.hidden});
new MutationObserver(()=>{const a=acikMi();if((KUTU.style.display!=="none")===a)return;KUTU.style.display=a?"block":"none";KUTU.style.background=a?"rgba(5,8,10,.82)":"";document.documentElement.style.overflow=a?"hidden":""}).observe(KOK,{subtree:true,attributes:true,attributeFilter:["hidden"]});
const KISI=new Proxy({},{get:(_,k)=>{const u=typeof k==="string"?userOf(k):null,f=u&&String(u.photo||"");return f&&f.startsWith("preset:y1")?A.coz(f.slice(7)):k==="me"?{...A.TABAN}:undefined}});
const{POZ,IFADE,HAZIR}=SFC;let soru=null;const UYELER=()=>krAvatarli(),goster=()=>{KUTU.style.display="block";KUTU.style.background="rgba(5,8,10,.82)"};
const NO=o=>{if(!o.hz)return o;const{ad,...z}=HAZIR.find(z=>z.ad===o.hz)||HAZIR[0];return{fil:0,x:0,y:0,z:1,ayna:0,...z,...(o.iz?{ifade:IFADE.findIndex(x=>x[0]===o.iz)}:{})}};
'''+k+'\n'+e+'''
EK.kur({$,sv,tam,govde,renkF,SM,POZ,IFADE,KISI,yuz,kacan,ik,hkG,kim:"me",kamera,nereSec,kare});
return kareKur.x={gonderi(o){soru=null;nereSec("g");kamera(o?(({poz,ifade,yer,fil})=>({poz,ifade,yer,fil}))(NO(o)):{})},hikaye(){soru=null;nereSec("h");kamera({})},soru(q){nereSec("g");soru=q;kamera({})},izle:EK.izle,meydan:EK.meydan,
 resim:(k,o)=>KISI[k]?tam(k,o):"",fil:o=>fcss(NO(o).fil),cikart:(k,i)=>KISI[k]?EK.cikart(k,i):Promise.resolve(""),sayi:EK.CS.length,disari:p=>kare(NO(p.kare)).then(g=>EK.disari(g,p.t,false,p.q))};
}
function kareAc(ne,v){kareKur()[ne](v)}
function kareResim(k,o){const x=kareKur();return{h:x.resim(k,o),f:x.fil(o)}}
function kareCikart(k,i){return kareKur().cikart(k,i)}
'''
w('kare.js',out)
