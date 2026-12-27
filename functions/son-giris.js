// Üyenin gerçek son girişi (27 Aralık 2026). Son görülmesini kapatan üyenin users.lastSeen değeri kapattığı günde kalır, gerçek saati gizliSon'dadır.
// Mail ve bildirim işleri son girişe buradan bakar. Gizleyen üyenin saati hiç bilinmiyorsa "girmiyor" sayılmaz, ona geri çağırma maili gitmez.
const G = 864e5;
const gercekSon = (uid, ls, gz) => Math.max(ls || 0, (gz && gz[uid]) || 0);
// Geri çağırma: 14 gündür girmeyene geri1, ondan 30 gün sonra hâlâ girmediyse geri2. "bastan": geri dönüp yine kaybolmuş, seri baştan başlar. "" = mail yok.
function geriKarar(son, d, simdi) {
  if (!son || simdi - son < 14 * G || simdi - son > 120 * G) return "";
  if (!d.geri1) return "geri1";
  if (d.geri1 < son) return "bastan";
  return !d.geri2 && simdi - d.geri1 >= 30 * G ? "geri2" : "";
}
module.exports = { gercekSon, geriKarar };
