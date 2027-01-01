/* ============ SOHBET SERİSİ (iki kişi arasında) ============
   İki taraf da aynı gün birbirine yazınca seri büyür (sunucu sayar: sohbetSeri). 3. günden itibaren görünür:
   - Mesajlar listesinde ismin yanında ince ateş ve gün sayısı; akşam 18:00'den sonra bugün tamamlanmamışsa kum saati
     ve listenin üstünde tek satır uyarı.
   - Sohbet başlığında ismin yanında aynı işaret; 3, 7, 14, 30… günde mesajların arasında ince bir satır.
   - Dün kaçmış seri için sohbet açılınca alttan "Seriniz koptu" paneli: ayda 1 "Seriyi kurtar" hakkı. */
const SERI_ATES='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 21c-3.9 0-7-2.8-7-6.6 0-2.6 1.4-4.6 3-6.2.3 1.6 1.1 2.7 2.3 3.2C10 7.6 11.6 5 14.5 3c-.3 2.6.6 4.4 2 6.1 1.4 1.6 2.5 3.2 2.5 5.4C19 18.3 15.9 21 12 21z"/></svg>';
const SERI_KUM='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M7 3h10M7 21h10M8 3c0 5 8 6 8 9s-8 4-8 9M16 3c0 5-8 6-8 9"/></svg>';
const SERI_HEDEF=[3,7,14,30,50,100,150,200,365,500,1000];
function sohbetSeriSayi(c){const s=c&&c.seri;if(!s||!s.n||s.n<3)return 0;return s.gun===trGun()||s.gun===trGun(-1)?s.n:0}
function sohbetSeriTehlike(c){const s=c&&c.seri;if(!sohbetSeriSayi(c)||s.gun!==trGun(-1))return false;
  const saat=new Date(Date.now()+3*36e5).getUTCHours();return saat>=18}
function sohbetSeriKurtarilir(c){const s=c&&c.seri;if(!s)return 0;
  if((s.n||0)>=3&&s.gun===trGun(-2))return s.n;
  if(s.kopan&&s.kopan.gun===trGun()&&(s.kopan.n||0)>=3)return s.kopan.n;
  return 0}
function sohbetSeriRozet(c){const n=sohbetSeriSayi(c);if(!n)return "";const t=sohbetSeriTehlike(c);
  return `<span class="sseri${t?" tehlike":""}" title="${n} günlük seri${t?", bu gece bitiyor":""}" aria-label="${n} günlük seri${t?", bu gece bitiyor":""}">${SERI_ATES}<b>${n}</b>${t?`<i class="sseri-kum">${SERI_KUM}</i>`:""}</span>`}
// Mesajlar listesi: satırlara işaret, en üste bitmek üzere olan seri uyarısı
function sohbetSeriListe(){
  if(state.tab!=="mesajlar")return;
  document.querySelectorAll("#view .row[data-chat]").forEach(r=>{
    const c=state.chats[+r.dataset.chat];const b=r.querySelector(".t b");if(!c||!b)return;
    const eski=b.querySelector(".sseri");if(eski)eski.remove();
    const h=sohbetSeriRozet(c);if(!h)return;
    const ad=b.querySelector(".ad");
    if(ad)ad.insertAdjacentHTML("afterend",h);
    else{const k=document.createElement("span");k.innerHTML=h;b.insertBefore(k.firstChild,b.firstChild?b.firstChild.nextSibling:null)}
  });
  const u=$("#sseriUyari");if(u)u.remove();
  const c=state.chats.find(sohbetSeriTehlike);if(!c)return;
  const ilk=document.querySelector("#view .row[data-chat]");if(!ilk)return;
  ilk.insertAdjacentHTML("beforebegin",`<button class="sseri-uyari" id="sseriUyari" type="button">${SERI_ATES}<span><b>${esc((U[c.u]||{}).n||"")}</b> ile seriniz bu gece bitiyor</span></button>`);
  $("#sseriUyari").onclick=()=>{const i=state.chats.indexOf(c);if(i>=0)openChat(i)};
}
{const vmSeri=vMesajlar;vMesajlar=function(){const r=vmSeri.apply(this,arguments);try{sohbetSeriListe()}catch(e){}return r}}
// Sohbet ekranı: başlıkta işaret, mesajların arasında hedef günü satırı, kopan seri paneli
function sohbetSeriEkran(){
  const c=state.chats[openIdx];if(!c||!REMOTE)return;
  const b=$("#chatIn .chat-h .who b");
  if(b){const e=b.querySelector(".sseri");if(e)e.remove();const h=sohbetSeriRozet(c);if(h){const ad=b.querySelector(".ad");ad?ad.insertAdjacentHTML("afterend",h):b.insertAdjacentHTML("beforeend",h)}if(typeof durumSigdir==="function")durumSigdir()}
  const m=$("#msgs"),s=c.seri;
  if(m&&s&&s.gun===trGun()&&SERI_HEDEF.includes(s.n)&&!m.querySelector(".sseri-sys")&&!sysKapali(c,"seri")){
    const y=m.querySelector(".typing");const h=`<div class="sys sseri-sys sys-kp">${SERI_ATES}<span>${s.n} gündür her gün konuşuyorsunuz</span>${sysX("seri")}</div>`;
    y?y.insertAdjacentHTML("beforebegin",h):m.insertAdjacentHTML("beforeend",h)}
  sohbetSeriKopanSor(c);
}
{const dcSeri=drawChat;drawChat=function(){const r=dcSeri.apply(this,arguments);try{sohbetSeriEkran()}catch(e){}return r}}
const SERI_SORULDU=new Set();
function sohbetSeriKopanSor(c){
  const n=sohbetSeriKurtarilir(c);if(!n||c.status!=="open")return;
  const anahtar=c.id+"|"+trGun();if(SERI_SORULDU.has(anahtar))return;
  const kapali=LS("kulis_seri_kapat",{});if(kapali[c.id]===trGun())return;
  if($("#scrim").classList.contains("open"))return;// başka bir pencere açıksa üstüne açılmasın
  SERI_SORULDU.add(anahtar);
  setTimeout(()=>{if(state.chats[openIdx]!==c||$("#scrim").classList.contains("open"))return;sohbetSeriKopanPencere(c,n)},600);
}
function sohbetSeriKopanPencere(c,n){
  openSheet(`<div class="sseri-p"><div class="sseri-p-ic">${SERI_ATES}</div>
    <h2>${n} günlük seriniz koptu</h2>
    <p class="muted">Dün ikinizden biri yazmadı. İstersen seriyi kurtarabilirsin, kaldığınız yerden devam edersiniz.</p>
    <button class="btn wide" id="sseriKurtar">Seriyi kurtar</button>
    <p class="sseri-hak muted" id="sseriHak">Ayda 1 kurtarma hakkın var. ${esc((U[c.u]||{}).n||"Karşı taraf")} de haberdar olur.</p>
    <button class="sseri-sifir" id="sseriSifir" type="button">Sıfırdan başlasın</button></div>`);
  track("seri_koptu_gor");
  const ay=trGun().slice(0,7);
  KDB.seriHakKullandi().then(a=>{if(a!==ay)return;const b=$("#sseriKurtar"),h=$("#sseriHak");if(b){b.disabled=true;b.textContent="Bu ayki hakkını kullandın"}if(h)h.textContent="Kurtarma hakkın ay başında yenilenir."}).catch(()=>{});
  $("#sseriSifir").onclick=()=>{const k=LS("kulis_seri_kapat",{});k[c.id]=trGun();LSset("kulis_seri_kapat",k);closeSheet();track("seri_sifir")};
  $("#sseriKurtar").onclick=async()=>{const b=$("#sseriKurtar");b.disabled=true;b.textContent="Kurtarılıyor…";
    try{const r=await KDB.seriKurtar(c.id);closeSheet();toast(`Seri kurtarıldı: ${r&&r.n?r.n:n} gün, devam!`);track("seri_kurtar")}
    catch(e){const m=String(e&&e.message||"");b.disabled=false;b.textContent="Seriyi kurtar";
      if(/hak/.test(m)){b.disabled=true;b.textContent="Bu ayki hakkını kullandın";const h=$("#sseriHak");if(h)h.textContent="Kurtarma hakkın ay başında yenilenir."}
      else if(/kurtarilamaz/.test(m)){closeSheet();toast("Bu seri artık kurtarılamıyor")}
      else toast("Şu an olmadı, birazdan tekrar dene")}};
}
