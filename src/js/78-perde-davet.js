/* ============ PERDE DAVETİ ============
   "Perdeyi aç" en az fark edilen özellik. Sohbet ısınınca (en az 12 mesaj, ikiniz de yazmışsınız) yazı kutusunun üstünde
   küçük bir kadife perde bir kez, yavaşça aralanır ve tek satır çıkar: "İkiniz de isterseniz perdeyi açabilirsiniz".
   Her sohbette sadece bir kez (bu cihazda hatırlanır). Kapatılabilir; "Perdeyi aç" düğmesi var olan perde isteğini gönderir. */
const PD_DAVET_ESIK=12,PD_DAVET_LS="kulis_perde_davet";
function perdeDavet(){
  const c=state.chats[openIdx];if(!REMOTE||!c||c.status!=="open"||!c.id)return;
  const eski=$("#pdDavet");
  if(perdeState(c.u)!=="yok"){if(eski)eski.remove();return}
  if(eski)return;
  const gor=LS(PD_DAVET_LS,{});if(gor[c.id])return;
  const ms=(c.msgs||[]).filter(m=>!m.sil&&!m.mod&&m.kind!=="call");
  if(ms.length<PD_DAVET_ESIK||!ms.some(m=>m.me)||!ms.some(m=>!m.me))return;
  const kutu=$("#chatIn .composer .box");if(!kutu||$("#dzBar")||$("#cvBar"))return;
  const u=U[c.u]||{n:"O"};
  const el=document.createElement("div");el.id="pdDavet";el.className="pd-davet";el.setAttribute("role","note");
  el.innerHTML=`<div class="pdd-sahne" aria-hidden="true"><i class="pdd-l"></i><i class="pdd-r"></i></div>
    <div class="pdd-t"><b>İkiniz de isterseniz perdeyi açabilirsiniz</b><span>Açılınca ${esc(u.n)} ile birbirinizin gerçek fotoğrafını görürsünüz.</span></div>
    <button class="btn gold sm pdd-ac" id="pddAc">Perdeyi aç</button><button class="pdd-x" id="pddX" aria-label="Kapat">${IC.close}</button>`;
  kutu.before(el);
  gor[c.id]=Date.now();LSset(PD_DAVET_LS,gor);track("perde_davet_goster");
  requestAnimationFrame(()=>requestAnimationFrame(()=>el.classList.add("acik")));
  $("#pddAc").onclick=()=>{el.remove();track("perde_davet_tikla");perdeAction(c)};
  $("#pddX").onclick=()=>{el.remove();track("perde_davet_kapat")};
}
{const dcP=drawChat;drawChat=function(){const r=dcP.apply(this,arguments);try{perdeDavet()}catch(e){}return r}}
