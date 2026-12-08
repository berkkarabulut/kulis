/* ============ PROFİLİM DÜZENİ (8 Aralık 2026) ============
   Dağınık görünen Profilim sayfası toparlandı (sadece yerleşim; özelliklerin kendisi değişmedi):
   - Kapağın sağ üstünde simge düğmeler: Görünüm ve Ayarlar. Kapaktaki "Çıkış" kalktı (en altta duruyor).
   - Ad ve rozetlerin hemen altında hakkımda yazısı, onun altında yan yana "Profili düzenle" ve "Profilini paylaş".
   - Sayılar tek kartta: üstte itiraf/yorum/tepki, altta seri/anonim soru/ziyaret/beğenen.
   - "Senin için" başlığı altında Perde arkası ve Kurucu görevleri.
   - En altta tek grup: Ana ekrana ekle, Gizli bilgilerin; sonra yasal linkler, Çıkış yap, Hesabımı sil. */
function profilDuzenle(){
  const w=$("#view .pro-wrap");if(!w||w.dataset.duzen)return;w.dataset.duzen="1";
  const q=s=>w.querySelector(s);
  // kapak: simge düğmeler
  const cov=q(".cover"),set=q("#setBtn"),gor=q("#gorAc"),out=q("#outTop");
  if(out)out.remove();
  if(cov&&(set||gor)){
    const g=document.createElement("div");g.className="pro-ust-d";
    if(gor){const b=document.createElement("button");b.className="pro-ic";b.type="button";b.setAttribute("aria-label","Görünüm");b.title="Görünüm";b.innerHTML=(gor.querySelector("svg")||{}).outerHTML||"";b.onclick=()=>gor.click();g.appendChild(b)}
    if(set){const b=document.createElement("button");b.className="pro-ic";b.type="button";b.setAttribute("aria-label","Ayarlar");b.title="Ayarlar";b.innerHTML=(set.querySelector("svg")||{}).outerHTML||"";b.onclick=()=>set.click();g.appendChild(b)}
    cov.appendChild(g);
  }
  const ayarUst=q(".ayar-ust");if(ayarUst)ayarUst.classList.add("pro-gizli");
  // ad, rozet, hakkımda; perde kartı aşağı taşınacak
  const pro2=q(".pro2"),bio=q(".bio"),badges=q(".badges"),perde=q("#perdeCard");
  if(badges&&bio)badges.after(bio);
  // düğmeler: Profili düzenle + Profilini paylaş (burç uyum linki)
  const btns=q(".pro-btns"),uy=q("#uyPro");
  if(btns&&pro2){
    pro2.after(btns);btns.classList.add("pro-btns2");
    if(uy){const p=document.createElement("button");p.className="btn line sm";p.type="button";p.innerHTML=`${IC.share.replace('<svg','<svg width="16" height="16"')}Profilini paylaş`;p.onclick=()=>uy.click();btns.appendChild(p);uy.classList.add("pro-gizli")}
  }
  // sayılar tek kartta
  const stats=q(".stats"),pk=q("#pkRow");
  if(stats){const k=document.createElement("div");k.className="pro-istat";stats.before(k);k.appendChild(stats);if(pk)k.appendChild(pk);(btns||pro2).after(k)}
  // senin için
  const gv=q("#gvKart"),ist=q(".pro-istat");
  if((perde||gv)&&ist){const s=document.createElement("section");s.className="pro-bolum";s.innerHTML=`<h3 class="pro-bh">Senin için</h3>`;if(perde)s.appendChild(perde);if(gv)s.appendChild(gv);ist.after(s)}
  // alt grup
  const inst=q("#instPro"),priv=q("details.private"),lg=q(".lg-links");
  if((inst||priv)&&lg){const s=document.createElement("section");s.className="pro-bolum pro-hesap";s.innerHTML=`<h3 class="pro-bh">Hesap</h3>`;if(inst)s.appendChild(inst);if(priv)s.appendChild(priv);lg.before(s)}
}
// Kurucu görevleri kartı gibi sonradan (sunucudan veri gelince) eklenen kartları da "Senin için"e taşı
function profilYerlestir(){const s=$("#view .pro-bolum:not(.pro-hesap)"),ist=$("#view .pro-istat");if(!ist)return;
  const gv=$("#gvKart");if(gv&&gv.parentElement!==s){if(s)s.appendChild(gv);else{const y=document.createElement("section");y.className="pro-bolum";y.innerHTML=`<h3 class="pro-bh">Senin için</h3>`;y.appendChild(gv);ist.after(y)}}
  const uy=$("#uyPro");if(uy&&!uy.classList.contains("pro-gizli"))uy.classList.add("pro-gizli")}
{const vBenDuzen=vBen;vBen=function(){vBenDuzen();try{profilDuzenle();profilYerlestir();setTimeout(profilYerlestir,300);setTimeout(profilYerlestir,1500)}catch(e){console.warn(e)}}}
