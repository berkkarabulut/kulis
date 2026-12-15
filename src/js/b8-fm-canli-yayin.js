/* ============ KULİS FM: CANLI YAYIN KONUSU, BİLDİRİMİ VE İPUCU (15 Aralık 2026) ============
   - Yönetici "benim yayınım"ı açarken konuyu yazar (panel > Kulis FM). Konu config/genel.fmKonu'da, yayının açıldığı an fmBas'ta.
   - Radyo penceresinde başlığın altında konu görünür.
   - "fm" bildirimine dokunan radyo penceresine gelir; yayın bitmişse kısa bir not görür.
   - Canlı yayın (benim yayınım) açıkken akışa giren herkese, o yayın boyunca bir kez "canlı yayın var" baloncuğu çıkar.
     Dinleyen sayısı yazmaz. Dinliyorsa, yazı yazıyorsa ya da pencere açıksa çıkmaz; kapatan o yayında bir daha görmez. */
R.fmKonu="";R.fmBas=0;
function fmKonuGeldi(d){
  const k=d&&typeof d.fmKonu==="string"?d.fmKonu.slice(0,80):"",b=d&&typeof d.fmBas==="number"?d.fmBas:0;
  if(k===R.fmKonu&&b===R.fmBas)return;R.fmKonu=k;R.fmBas=b;
  fmKonuBas();try{fmAkisHap()}catch(e){}
}
function fmKonuMetni(){return R.fm==="kendi"&&R.fmKonu?R.fmKonu:""}
// radyo penceresi açıksa konuyu başlığın altına yaz (pencere her çizildiğinde de)
function fmKonuBas(){try{
  const cp=$("#fmCp");if(!cp)return;const h=cp.querySelector("h2");if(!h)return;
  let p=cp.querySelector(".fm-p-konu");const m=fmKonuMetni();
  if(!m){if(p)p.remove();return}
  if(!p){p=document.createElement("p");p.className="fm-p-konu";h.after(p)}
  p.innerHTML=`<span aria-hidden="true">🎙️</span> ${esc(m)}`;
}catch(e){}}
{const eskiCP=fmCanliPencere;fmCanliPencere=function(){const r=eskiCP.apply(this,arguments);fmKonuBas();return r}}

// bildirim listesinde ve ayarlarda
try{NIC.fm="spark"}catch(e){}
try{if(!NOTIF_KINDS.some(k=>k[0]==="fm")){const i=NOTIF_KINDS.findIndex(k=>k[0]==="duyuru");NOTIF_KINDS.splice(i<0?NOTIF_KINDS.length:i,0,["fm","Kulis FM canlı yayınları"])}}catch(e){}
{const eskiRow=notifRow;notifRow=function(n){if(n&&n.type==="fm"&&!n.u)n=Object.assign({},n,{text:"Kulis FM canlı yayında: "+(n.text||"")});return eskiRow(n)}}
// bildirime dokununca radyo penceresi
{const bgF=bildirimeGit;bildirimeGit=function(n){
  if(n&&(n.type==="fm"||(n.go&&n.go.fm))){try{
    if(!n.read){n.read=true;if(REMOTE&&KDB.markNotifsRead)KDB.markNotifsRead([n.id]).catch(()=>{})}
    closeSheet();try{track("fm_bildirim_tik")}catch(e){}
    setTimeout(()=>{if(fmKanal()){fmIpucuGordu();fmCanliPencere()}else toast("Bu canlı yayın bitti. Bir sonrakinde görüşürüz 🎧")},260);
  }catch(e){}return}
  return bgF.apply(this,arguments)}}

// ---- akışta "canlı yayın var" baloncuğu ----
const FMI={acilis:Date.now()};
function fmIpucuGordu(){if(R.fmBas)LSset("kulis_fm_canli_ip",R.fmBas)}
function fmIpucuBak(){try{
  if(R.fm!=="kendi"||!R.fmBas||!REMOTE||!state.me||state.tab!=="akis")return;
  if(LS("kulis_fm_canli_ip",0)===R.fmBas)return;
  if(FM.caliyor||FM.yukleniyor){fmIpucuGordu();return}// zaten dinliyor
  if(Date.now()-FMI.acilis<2500||IPB_ACIK||ipbMesgul())return;
  const tus=$("#fmAkis");if(!tus||!ipbGorunur(tus))return;
  fmIpucuGordu();try{track("fm_canli_ipucu")}catch(e){}
  const el=document.createElement("div");el.className="ipb fm-ipb";el.setAttribute("role","status");el.style.setProperty("--sure","9000ms");
  const k=fmKonuMetni();
  el.innerHTML=`<b><span class="fm-ipb-n" aria-hidden="true"></span>Şu an canlı yayındayız</b><p>${k?esc(k):"Kulis FM'de canlı yayın var."} <u>Dokun, dinle</u></p><i class="ipb-cizgi" aria-hidden="true"><i></i></i>`;
  document.body.appendChild(el);tus.classList.add("ipb-parla");
  IPB_ACIK={k:"fmcanli",el,tus,t:setTimeout(ipbKapat,9000)};
  ipbYerlestir();setTimeout(()=>{el.classList.add("acik");ipbYerlestir()},30);
  el.onclick=e=>{e.stopPropagation();ipbKapat();try{track("fm_canli_ipucu_tik")}catch(er){}if(!(FM.caliyor||FM.yukleniyor))fmCal();fmCanliPencere()};
}catch(e){}}
setInterval(fmIpucuBak,2000);
