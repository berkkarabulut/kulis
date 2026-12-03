# Kulis uygulaması (Capacitor)

Aralık 2026'da TWA'dan Capacitor'a geçiş başladı (iPhone için de tek proje).

- Site **kulistr.com**'dan yüklenir (`server.url`), yani site güncellenince uygulama da güncellenir. `?src=cap` ile site uygulama içinde olduğunu anlar.
- `android/` klasörü depoda tutulmaz; GitHub Actions (`capacitor-android.yml`) her derlemede `npx cap add android` ile üretir, ayarları `yamalar/` üzerinden uygular.
- Aşamalar: 1) iskelet + Android (bu) 2) giriş (Google/Apple/e-posta, native) 3) bildirim, foto, arama izinleri 4) iPhone 5) ödeme (en son, sunucu doğrulamalı).
- Eski TWA sürümü (`../android`, 1.0.6) kapalı testte geri dönüş için duruyor.
