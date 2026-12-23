/* ============ DENETİM MERKEZİ: ÜYENİN AÇIK EKRANI (23 Aralık 2026) ============
   Yönetim panelindeki "kim nerede" sayıları için açık olan ekranın adı yazılır: akış, Keşfet, mesajlar, sohbet, arama, Kulis FM, Astrolog, profil.
   Kiminle konuştuğu, ne yazdığı, hangi itirafa baktığı YAZILMAZ; anonim itiraf ekranı ayrı gösterilmez (akış sayılır).
   "Son görülmemi göster" kapalıysa hiç kayıt tutulmaz. Sadece ekran değişince yazar, sayfa arka plana geçince kaydı siler. */
const NRD={son:null,t:null};
function neredeyim(){
  if(document.hidden||!state.me)return "";
  if((R.settings||{}).songor===false)return "";
  if($("#callscr.open"))return "arama";
  if(document.body.classList.contains("yp-acik")||$("#adm.open"))return "panel";
  if(typeof openIdx!=="undefined"&&openIdx>=0)return "sohbet";
  if($("#scrim.open")){if($("#sheet #asSayfa"))return "astro";if($("#sheet #fmCp"))return "fm"}
  return ["akis","kesfet","mesajlar","ben"].includes(state.tab)?state.tab:"akis"}
function neredeYaz(){if(!REMOTE||!R.uid||!window.KDB||!KDB.nerede||!R.settingsOk)return;const e=neredeyim();if(e===NRD.son)return;NRD.son=e;KDB.nerede(e)}
if(REMOTE){setInterval(neredeYaz,2500);document.addEventListener("visibilitychange",neredeYaz)}
