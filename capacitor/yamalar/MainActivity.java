package com.kulistr.app;

import android.app.Activity;
import android.os.Build;
import android.os.Bundle;
import android.view.ViewGroup;
import android.view.WindowManager;
import android.webkit.JavascriptInterface;
import android.webkit.WebView;
import androidx.core.graphics.Insets;
import androidx.core.view.ViewCompat;
import androidx.core.view.WindowInsetsCompat;
import com.getcapacitor.BridgeActivity;
import com.getcapacitor.Plugin;
import com.getcapacitor.annotation.CapacitorPlugin;

/*
 * Klavye düzeltmesi (Aralık 2026):
 * Android 15+ (hedef API 36) uygulamayı kenardan kenara açıyor. Capacitor 7'nin kendi ayarı
 * (adjustMarginsForEdgeToEdge) sadece durum/gezinme çubuklarını hesaba katıyor, KLAVYEYİ katmıyor;
 * bu yüzden klavye açılınca site küçülmüyor, klavye sohbetin altını kapatıyordu.
 * Burada aynı işi klavyeyi de sayarak yapıyoruz: klavye açıkken alt boşluk = klavye yüksekliği.
 * SADECE Android 15+ (24 Aralık 2026): daha eski sürümlerde ekranı telefon zaten kendisi küçültüyor (adjustResize).
 * Android 10 ve öncesinde klavye boyu burada ikinci kez görünüyor, site iki kat küçülüyor, klavyenin üstünde koyu boş
 * bir alan kalıp yazı kutusunu kapatıyordu (Galaxy A31). Test: .github/workflows/cap-klavye-test.yml
 * Site küçülünce sohbet ekranı (60-sohbet-akici.js, 83-klavye-sabit.js) mesajları kendisi yukarı kaydırıyor.
 *
 * Sohbette ekran görüntüsü (25 Aralık 2026): site sohbeti açınca KulisEkran.koru(true), kapatınca koru(false) der
 * (src/js/h9-ekran-goruntusu.js). Koruma açıkken ekran görüntüsü ve ekran kaydı alınamaz, son uygulamalar listesinde içerik görünmez.
 * Test: .github/workflows/ekran-goruntusu-test.yml
 */
public class MainActivity extends BridgeActivity {
    @Override
    protected void onCreate(Bundle savedInstanceState) {
        registerPlugin(EkranEklentisi.class); // super'den önce: site yüklenirken KulisEkran hazır olsun
        super.onCreate(savedInstanceState);
        KulisArama.kanal(this);
        aramaBildirimiKalksin(getIntent());
        if (getBridge() == null) return;
        WebView wv = getBridge().getWebView();
        if (wv == null) return;
        KulisRadyo.bagla(wv);
        ViewCompat.setOnApplyWindowInsetsListener(wv, (v, ins) -> {
            Insets bars = ins.getInsets(WindowInsetsCompat.Type.systemBars() | WindowInsetsCompat.Type.displayCutout());
            Insets ime = Build.VERSION.SDK_INT >= 35 ? ins.getInsets(WindowInsetsCompat.Type.ime()) : Insets.NONE;
            ViewGroup.MarginLayoutParams mlp = (ViewGroup.MarginLayoutParams) v.getLayoutParams();
            int alt = Math.max(bars.bottom, ime.bottom);
            if (mlp.leftMargin != bars.left || mlp.topMargin != bars.top || mlp.rightMargin != bars.right || mlp.bottomMargin != alt) {
                mlp.leftMargin = bars.left;
                mlp.topMargin = bars.top;
                mlp.rightMargin = bars.right;
                mlp.bottomMargin = alt;
                v.setLayoutParams(mlp);
            }
            return WindowInsetsCompat.CONSUMED;
        });
        ViewCompat.requestApplyInsets(wv);
    }

    // Gelen arama (KulisArama.java): uygulama ekrandayken zili ve arama ekranını site gösterir, telefonun bildirimi kalkar
    @Override
    public void onResume() { super.onResume(); KulisArama.ekranda = true; KulisArama.bitir(this, null); }

    @Override
    public void onPause() { KulisArama.ekranda = false; super.onPause(); }

    // Site kapanıyor: radyo bildirimi ortada kalmasın (KulisRadyo.java)
    @Override
    public void onDestroy() { KulisRadyo.bitir(); super.onDestroy(); }

    @Override
    protected void onNewIntent(android.content.Intent i) { super.onNewIntent(i); aramaBildirimiKalksin(i); }

    private void aramaBildirimiKalksin(android.content.Intent i) { if (i != null && i.getBooleanExtra("kulisArama", false)) KulisArama.bitir(this, null); }

    /**
     * KulisEkran'ı siteye takar. Eklenti olarak duruyor, çünkü Capacitor eklentileri siteyi açmadan ÖNCE yüklüyor.
     * Android, sayfa yüklendikten sonra takılan köprüyü o sayfaya göstermiyor (addJavascriptInterface belgesi).
     */
    @CapacitorPlugin(name = "KulisEkranKabuk")
    public static class EkranEklentisi extends Plugin {
        @Override
        public void load() {
            getBridge().getWebView().addJavascriptInterface(new Ekran(getActivity()), "KulisEkran");
        }
    }

    /** Siteye açılan tek komut: ekran görüntüsü engelini aç/kapat. Hiçbir bilgi döndürmez. */
    private static final class Ekran {
        private final Activity ekran;
        Ekran(Activity ekran) { this.ekran = ekran; }

        /** Site, bu sürümün aramayı kendi zil sesiyle gösterebildiğini buradan bilir (bildirim kaydına "ar1" yazar). */
        @JavascriptInterface
        public int arama() { return 1; }

        /** Kulis FM'in durumu: 2 çalıyor, 1 duraklatıldı, 0 kapandı. Kilit ekranında da çalması için (KulisRadyo.java). */
        @JavascriptInterface
        public void radyo(int durum, String yazi) { KulisRadyo.ayarla(ekran, durum, yazi); }

        @JavascriptInterface
        public void koru(final boolean acik) {
            ekran.runOnUiThread(() -> {
                if (acik) ekran.getWindow().addFlags(WindowManager.LayoutParams.FLAG_SECURE);
                else ekran.getWindow().clearFlags(WindowManager.LayoutParams.FLAG_SECURE);
            });
        }
    }
}
