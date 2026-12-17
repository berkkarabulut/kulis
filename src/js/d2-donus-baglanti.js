/* ============ UYGULAMAYA DÖNÜŞTE BAĞLANTI (17 Aralık 2026) ============
   Instagram'a gidip Kulis'e dönünce sohbet ve yeni mesajlar geç geliyordu: iPhone arka plandaki bağlantıyı kesiyor,
   Firebase bunu kendisi geç fark ediyordu. Kulis birkaç saniyeden uzun arka planda kaldıysa dönüşte bağlantı hemen yeniden kurulur.
   Çevrim dışıyken denenmez; bağlantı gelince (online) bir kez daha tazelenir. */
{let gizlendi=0;
  const tazele=()=>{try{if(REMOTE&&window.KDB&&KDB.uid&&KDB.baglantiTazele&&navigator.onLine!==false)KDB.baglantiTazele()}catch(e){}};
  document.addEventListener("visibilitychange",()=>{if(document.hidden){gizlendi=Date.now();return}
    if(gizlendi&&Date.now()-gizlendi>=3000)tazele();gizlendi=0});
  addEventListener("pageshow",e=>{if(e.persisted)tazele()});
  addEventListener("online",tazele);
}
