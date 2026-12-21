# Kulis giriş kuralları

Giriş (Google, Apple, e-posta kodu) Kulis'in temel taşıdır. Girişte çıkan bir hata doğrudan üye kaybıdır. Bu dosyadaki kurallar her giriş değişikliğinde geçerlidir.

## 1. Kimse girişte takılıp kalmaz
- Uygulamada (Android/iPhone) Google girişi patlarsa kişi hata yazısıyla bırakılmaz. Doğrudan "E-posta ile giriş" ekranına geçer.
  Test: `tests/site/google-hata-eposta.mjs`
- Kişi seçiciyi kendisi kapattıysa hiçbir şey gösterilmez.

## 2. "Tamam" demeden önce gerçek kullanıcının yolu denenir
- Emülatör ve senaryo testi yetmez. Play Store'dan inen uygulamayı Google kendi anahtarıyla imzalar, emülatördeki sürüm ise bizim yükleme anahtarımızla imzalıdır. Google girişi bu imzaya bağlıdır.
- Bu yüzden giriş değişikliği, **Play Store'dan indirilmiş sürümde, gerçek bir telefonda** (mümkünse eski Android'li ucuz bir modelde de) denenmeden kapanmaz.
- Denenemediyse günlükte "denenmedi" diye açıkça yazılır. "Çalışıyor" denmez.

## 3. İmza izleri
- Firebase'deki Android uygulamasında (com.kulistr.app) şunların SHA-1 izi kayıtlı olmalı: yükleme anahtarı, Play uygulama imzalama anahtarı ve (anahtar yükseltildiyse) önceki Play imzalama anahtarı.
- Play Console'da imza anahtarı değişirse (Uygulama imzalama sayfası) aynı gün Firebase'e yeni SHA-1 eklenir ve google-services.json yenilenir.

## Hatalardan alınan dersler
- 19 Ara 2026: Android'de Google girişine "No credentials available" düzeltmesi yapıldı. Sadece emülatörde ve senaryo testinde denendi, Play sürümünde denenmedi. Gerçek kullanıcılarda giriş patlamaya devam etti (Play yorumu, 20 Ara). Kural 2 bu yüzden var.
