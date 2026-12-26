/* ============ FOTOĞRAF KAYDETMEYİ ENGELLE (26 Aralık 2026) ============
   Berk iPhone'da perdesi açık bir üyenin fotoğrafına basılı tuttu, "Save to Photos" çıktı.
   iPhone: menüyü 81-foto-koruma.css kapatır. Android ve bilgisayar: menü buradan kapanır, resim sürüklenip masaüstüne de atılamaz.
   Serbest kalan: üyenin kendi paylaşım görseli (.sh-prev). Yazı alanları ve bağlantıların menüsüne dokunmaz.
   Ekran görüntüsü ayrı iş: h9-ekran-goruntusu.js. Testler: tests/site/foto-koruma.mjs, tests/ios/foto.swift */
{const foto=e=>{const t=e.target;return !!(t&&t.closest&&!t.closest(".sh-prev")&&t.closest("img,video,.av,.sr-av,#perdeOv,.media,.cover"))};
  for(const o of ["contextmenu","dragstart"])document.addEventListener(o,e=>{if(foto(e))e.preventDefault()},true)}
