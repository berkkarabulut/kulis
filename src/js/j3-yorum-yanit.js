/* ============ YORUM YANITI (1 Ocak 2027) ============
   Yanıt, cevap verdiği yoruma çizgiyle bağlanır; içinde kime yazıldığı ve o yorumun bir satırı durur. Admin yanıtı altın, üye yanıtı sade.
   yorumAgaci (76) sıralamayı yapar, burası sadece görünümü ekler. Görünüm: css/96-yorum-yanit.css */
const YY_IC='<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 7 4 12l5 5"/><path d="M4 12h10a6 6 0 0 1 6 6v1"/></svg>';
function yorumYanit(id){
  const p=allPosts().find(x=>x.id===id),l=$("#sheet #cmListe");if(!p||!l||!Array.isArray(p.cm))return;
  const kim={};cmListe(p).forEach(({c,i})=>{kim[String(c.id||i)]=c});
  l.querySelectorAll(".cm").forEach(e=>{const c=kim[e.dataset.cid],to=e.querySelector(".cm-to");if(!c||!c.re||!to||to.classList.contains("yy"))return;
    const h=kim[String(c.re.id)],ben=h&&(h.u==="me"||h.benim),ad=h&&h.adm?h.adm.n:c.re.n;
    to.classList.add("yy");to.innerHTML=`<b>${YY_IC}<span>${ben?"Sana yanıt":esc(ad)+" kişisine yanıt"}</span></b>${h?`<span class="yy-m">${esc(h.t)}</span>`:""}`;
    if(c.adm){const s=e.querySelector(".am-who small");if(s)s.insertAdjacentHTML("afterbegin",'<span class="yy-r">Resmi yanıt</span> ')}});
  // bağlantı çizgisi: kök yorumdan son görünen yanıta kadar iner
  const k=[...l.querySelectorAll(".cm")].filter(e=>!e.hidden);
  k.forEach((e,j)=>{const ic=e.classList.contains("cm-ic"),s=k[j+1],dv=!!s&&s.classList.contains("cm-ic");e.classList.toggle("yy-kok",!ic&&dv);e.classList.toggle("yy-son",ic&&!dv)});
}
{const a0=yorumAgaci;yorumAgaci=function(id){const r=a0.apply(this,arguments);try{yorumYanit(id);document.querySelectorAll("#sheet .cm-daha").forEach(b=>{const f=b.onclick;b.onclick=function(){f.apply(this,arguments);yorumYanit(id)}})}catch(e){console.warn("yorum-yanit",e)}return r}}
