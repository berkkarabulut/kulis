/* ============ UYGULAMA KURULUM SAYACI: ön kontrol (19 Aralık 2026) ============
   Bu dosya bütün koddan ÖNCE çalışır: cihazda daha önce hiç Kulis verisi var mı, başka kod bir şey yazmadan bakılır.
   Boşsa ve uygulamanın içindeysek bu yeni bir kurulumdur (sayım d4-uyg-sayac.js'te). */
var KULIS_ILK_ACILIS=(function(){try{return localStorage.length===0}catch(e){return false}})();
