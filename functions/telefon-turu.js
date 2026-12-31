// Tarayıcı bilgisinden telefonun türü: "Android 14 uygulama", "iPhone 18 tarayıcı", "Android 13 sosyal medya içi", "Windows" (27 Aralık 2026).
// Sadece tür döner; telefonun modeli ve tarayıcı bilgisinin kendisi dönmez. Kullanan: denetim.js (dnHata) ve build/teshis/hata-denetim.mjs.
// "sosyal medya içi": Instagram, TikTok gibi uygulamaların kendi tarayıcısı. Android'de Kulis uygulamasıyla aynı işareti (wv) taşır, karışmasın diye önce ona bakılır.
const SOSYAL = /Instagram|FBAN|FBAV|FB_IAB|TikTok|musical_ly|BytedanceWebview|WhatsApp|Snapchat|Twitter/i;
module.exports = ua => {
  ua = typeof ua === "string" ? ua : "";
  const a = /Android (\d{1,2})/.exec(ua), i = /OS (\d{1,2})[\d_]* like/.exec(ua), nerede = uyg => SOSYAL.test(ua) ? "sosyal medya içi" : uyg ? "uygulama" : "tarayıcı";
  if (a) return `Android ${a[1]} ${nerede(/; wv\)/.test(ua))}`;
  if (i) return `${/iPad/.test(ua) ? "iPad" : "iPhone"} ${i[1]} ${nerede(/KulisIOS/.test(ua))}`;
  return !ua ? "" : /KulisIOS/.test(ua) ? "iPad uygulama" : /Windows/.test(ua) ? "Windows" : /Macintosh/.test(ua) ? "Mac" : "başka";
};
