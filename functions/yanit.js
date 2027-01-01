// Yoruma gelen yanıtın telefonda ve mailde kendi başlığı (1 Ocak 2027). Berk: "yorumuna yanıt geldi falan diye de gelsin bildirim".
// Yanıt da yorum da aynı türle ("cm") yazılır: telefonda ikisi de "Yeni yorum", mailde "İtirafına yeni bir yorum geldi" diye gidiyordu.
// Ayrım cümlenin tırnaktan önceki kısmından yapılır, üyenin yazdığı metin sonucu değiştirmez. Test: tests/sunucu/yorum-begeni.cjs
const yanitMi = n => !!n && n.type === "cm" && /^[^“]*yorumuna cevap verdi: “/.test(String(n.text || ""));
module.exports = {
  yanitMi,
  telBaslik: (n, basliklar) => (yanitMi(n) ? "Yorumuna yanıt geldi" : basliklar[n.type] || "Kulis"),
  mailYazi: (n, baslik, metin) => (yanitMi(n) ? { baslik: "Yorumuna yanıt geldi", metin: "Biri yorumuna yanıt yazdı. Ne dediğini görmek için Kulis'e gir." } : { baslik, metin }),
};
