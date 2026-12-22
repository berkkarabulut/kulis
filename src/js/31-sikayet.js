/* ============ ŞİKÂYET ============ */
// "Ne oldu?" kutusu (22 Aralık 2026): isteğe bağlı. Sebep seçince pencere yeniden çizilir, yazılan ve kaydırma yeri korunur.
const SIK_YAZ=ph=>`<label class="sik-yaz"><span>Ne oldu? (isteğe bağlı)</span><textarea id="skDet" rows="3" maxlength="500" placeholder="${ph}"></textarea></label>`;
function sikCiz(html,det){const s=$("#sheet"),y=$("#skDet")&&s?s.scrollTop:0;openSheet(html);const t=$("#skDet");if(t)t.value=det;if(y)s.scrollTop=y;return t}
// Konuşmayı bildir: sohbetteki karşı tarafı ve son mesajlarını yöneticiye iletir
function showChatReport(c){
  const u=U[c.u]||{n:"Bu kişi"};
  const reasons=["Taciz veya rahatsız edici mesajlar","İstenmeyen cinsel içerik veya fotoğraf","Tehdit veya şantaj","Para, hediye veya kişisel bilgi istiyor","Sahte hesap veya dolandırıcılık","18 yaşından küçük olabilir","Nefret söylemi","Diğer"];let sel=null,det="";
  const draw=()=>{const ta=sikCiz(`<h2>Konuşmayı bildir</h2><p class="muted" style="font-size:14px;margin:6px 0 14px">${esc(u.n)} ile konuşmanda neyi bildirmek istiyorsun? Son mesajlar yöneticiye iletilir ve 24 saat içinde incelenir. Kimin bildirdiği karşı tarafa gösterilmez.</p>
    <div class="plans">${reasons.map(r=>`<button class="plan" data-crs="${r}" aria-pressed="${sel===r}"><b style="font-weight:600">${r}</b></button>`).join("")}</div>
    ${SIK_YAZ("Kısaca anlatırsan daha çabuk çözeriz.")}<button class="btn wide" id="crGo" ${sel?"":"disabled"}>Bildir</button>
    <p class="hint" style="text-align:center;margin-top:10px">Acil bir tehlike varsa 112'yi ara.</p>`,det);ta.oninput=()=>{det=ta.value};
    $("#sheet").querySelectorAll("[data-crs]").forEach(b=>b.onclick=()=>{sel=b.dataset.crs;draw()});
    $("#crGo").onclick=()=>{const g=$("#crGo");g.disabled=true;g.textContent="Gönderiliyor…";logReport("k:"+c.u,sel,{detay:det}).then(()=>{
      openSheet(`<h2>Bildirimin alındı</h2><p class="muted" style="font-size:14px;margin:8px 0 16px">Teşekkürler. Konuşma incelenecek. İstersen ${esc(u.n)} kişisini engelleyebilirsin; engellediğin kişi sana yazamaz ve seni arayamaz.</p>
        <div style="display:grid;gap:8px"><button class="btn line wide" data-block="${c.u}">Engelle</button><button class="btn wide" id="crOk">Tamam</button></div>`);
      $("#crOk").onclick=closeSheet}).catch(()=>{const g2=$("#crGo");if(g2){g2.disabled=false;g2.textContent="Bildir"}})}};
  draw();
}
function showReport(key){
  const reasons=["Taciz veya zorbalık","Cinsel içerik","Başkasını ifşa ediyor","Nefret söylemi","Spam veya dolandırıcılık","18 yaşından küçük olabilir","Çocuk istismarı veya reşit olmayan","Diğer"];let sel=null,det="";const uye=key.startsWith("u:"),sohbet=uye&&REMOTE&&state.chats.some(c=>c.u===key.slice(2)&&c.msgs&&c.msgs.length);
  const draw=()=>{const ta=sikCiz(`<h2>Neden şikâyet ediyorsun?</h2><p class="muted" style="font-size:14px;margin:6px 0 14px">Şikâyetler 24 saat içinde incelenir. Kimin şikâyet ettiği gösterilmez.${sohbet?" Aranızdaki son mesajlar da ekibe iletilir.":""}</p>
    <div class="plans">${reasons.map(r=>`<button class="plan" data-rs="${r}" aria-pressed="${sel===r}"><b style="font-weight:600">${r}</b></button>`).join("")}</div>
    ${SIK_YAZ(uye?"Bu üye ne yaptı, kısaca anlatır mısın?":"Kısaca anlatırsan daha çabuk çözeriz.")}<button class="btn wide" id="rpGo" ${sel?"":"disabled"}>Şikâyeti gönder</button>`,det);ta.oninput=()=>{det=ta.value};
    $("#sheet").querySelectorAll("[data-rs]").forEach(b=>b.onclick=()=>{sel=b.dataset.rs;draw()});
    $("#rpGo").onclick=()=>{icerikGizle(key);const pr=logReport(key,sel,{detay:det});if(pr&&pr.catch)pr.catch(()=>{});closeSheet();toast("Şikâyetin alındı. Bu içerik artık sana gösterilmeyecek.");render()}};
  draw();
}
