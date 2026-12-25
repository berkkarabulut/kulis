# Kulis Android: kod sıkıştırma (R8) kuralları, 25 Aralık 2026.
# Capacitor kendi eklentilerini zaten koruyor; buraya sadece onun kapsamadıkları yazılır.
# "-keep class com.getcapacitor.** { *; }" gibi geniş kurallar yazma: Google'ın istediği oranı düşürür.
# Yeni eklenti eklenince .github/workflows/cap-sikistir-test.yml geçmeden mağazaya gönderme.

# Mağazadaki çökme raporlarında dosya ve satır görünsün
-keepattributes SourceFile,LineNumberTable

# Google ile giriş: Credential Manager, Play Hizmetleri tarafını adından bulup açıyor
-if class androidx.credentials.CredentialManager
-keep class androidx.credentials.playservices.** { *; }

# Facebook girişi kullanılmıyor, kütüphanesi pakette yok; giriş eklentisinin içinde adı geçiyor
-dontwarn com.facebook.**
