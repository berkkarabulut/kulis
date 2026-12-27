/* ============ BİLDİRİME DOKUNUNCA HER ZAMAN BİR YERE GİT (20 Aralık 2026) ============
   İstek: "Bildirimde ne varsa üzerine tıkladığında oraya götürsün."
   Eskiden gidecek yeri olmayan bildirimler (duyuru, şikâyet sonucu, Kulis Saati) bildirim listesini yeniden açıyordu: dokununca bir şey olmuyor gibiydi.
   - Kulis Saati → Akış'ın en üstü (günün sorusu orada).
   - Duyuru, şikâyet sonucu ve yeri olmayan diğerleri → bildirimin tamamını gösteren küçük pencere.
   - Sohbet bildirimi (mesaj, arama, perde, seri, eşleşme) gelip sohbet listesi henüz yüklenmemişse birkaç saniye beklenip sohbet açılır. */
function bildirimDetay(n){
  if(n.type==="uyari"){uyariDetay(n);return}if(n.type==="ekipsoru"){ekipSoruDetay(n);return}
  if(n.type==="kaldirildi"){kaldirmaDetay(n);return}// kaldırılan içerik: sebebi ve notuyla (e12-kaldirma-sebebi.js)
  const ic=(typeof NIC!=="undefined"&&IC[NIC[n.type]])||IC.spark;
  const bas={duyuru:"Kulis'ten duyuru",rapor:n.bas||"Şikâyetiniz hakkında",engelban:"Kulis Destek Ekibi",kulissaati:"Kulis Saati"}[n.type]||"Bildirim";
  openSheet(`<div class="nf-detay"><div class="nf-detay-ust"><span class="nf-sys">${ic}</span><div><h2>${bas}</h2><small class="muted">${typeof agoOf==="function"?agoOf(n.ts):""}</small></div></div>
    <p class="nf-detay-t kal-yazi">${esc(n.text||"")}</p>
    <button class="btn wide" id="nfdTamam" type="button">Tamam</button><button class="btn line wide" id="nfdHepsi" type="button">Tüm bildirimler</button></div>`);
  $("#nfdTamam").onclick=closeSheet;$("#nfdHepsi").onclick=()=>showNotifs();
}
{const bgH=bildirimeGit;bildirimeGit=function(n){
  try{
    if(!n)return bgH.apply(this,arguments);
    const g=n.go||{},okundu=()=>{if(!n.read){n.read=true;if(REMOTE&&window.KDB&&KDB.markNotifsRead)KDB.markNotifsRead([n.id]).catch(()=>{})}};
    if(n.type==="kulissaati"&&!Object.keys(g).length){okundu();closeSheet();if(openIdx>=0)closeChat();state.tab="akis";render();scrollTo(0,0);return}
    // sohbete giden bildirim: sohbet listede yoksa (henüz yüklenmedi) bekle, sonra aç
    if(g.chat&&n.type!=="req"&&!(state.chats||[]).some(c=>c.u===g.chat||(n.u&&c.u===n.u))){
      okundu();closeSheet();let d=0;
      const t=setInterval(()=>{d++;if((state.chats||[]).some(c=>c.u===g.chat||(n.u&&c.u===n.u))||d>=16){clearInterval(t);bgH(n)}},250);
      return}
    // gidecek yeri olmayan bildirim: metnin tamamı gösterilir
    const yeriVar=g.chat||g.post||g.soru||g.confess||g.tab||g.kesfet||g.fm||g.play||g.sahne||g.mektup||g.astro||g.duyuruGit||g.ad;
    const ozel=["like","req","soru","mektup","astro","astromasa","fm"].includes(n.type);
    if(!yeriVar&&!ozel){okundu();if(n.type==="duyuru"&&n.did&&REMOTE&&window.KDB&&KDB.duyuruAcildi&&!n._say){n._say=1;KDB.duyuruAcildi(n.did,"bildirim")}closeSheet();setTimeout(()=>bildirimDetay(n),200);return}
  }catch(e){}
  return bgH.apply(this,arguments)}}
