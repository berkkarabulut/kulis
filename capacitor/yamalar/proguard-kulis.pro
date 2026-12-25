# Kulis Android: kod sıkıştırma (R8) kuralları, 25 Aralık 2026.
# Capacitor kendi eklentilerini zaten koruyor; buraya sadece onun kapsamadıkları yazılır.
# "-keep class com.getcapacitor.** { *; }" gibi geniş kurallar yazma: Google'ın istediği oranı düşürür.
# Yeni eklenti eklenince .github/workflows/cap-sikistir-test.yml geçmeden mağazaya gönderme.

# Mağazadaki çökme raporlarında dosya ve satır görünsün
-keepattributes SourceFile,LineNumberTable

# İZİN İSTEYİNCE ÇÖKME: R8, Capacitor'ın izin bilgisini tutan etiketleri "kullanılmıyor" sanıp siliyor, Android 13+'ta
# bildirim izni istenince uygulama kapanıyordu (25 Aralık 2026, testte yakalandı; Capacitor hata kaydı #8589, 8.6.0'da düzeldi).
# Capacitor 8.6+'a geçilse bile silme, zararı yok.
-keep @interface com.getcapacitor.annotation.** { *; }

# Google ile giriş: Credential Manager, Play Hizmetleri tarafını adından bulup açıyor
-if class androidx.credentials.CredentialManager
-keep class androidx.credentials.playservices.** { *; }
# Giriş başarılı olunca dönen hesap bilgisi (emülatörde Google hesabı olmadığı için denenemiyor, o yüzden bütünüyle korunuyor)
-keep class com.google.android.libraries.identity.googleid.** { *; }
-keep class com.google.android.gms.auth.api.signin.** { *; }

# Facebook girişi kullanılmıyor, kütüphanesi pakette yok; giriş eklentisinin içinde adı geçiyor
-dontwarn com.facebook.**
