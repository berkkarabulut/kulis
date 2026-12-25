package com.kulistr.app;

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
        super.onCreate(savedInstanceState);
        if (getBridge() == null) return;
        WebView wv = getBridge().getWebView();
        if (wv == null) return;
        wv.addJavascriptInterface(new Ekran(), "KulisEkran");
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

    /** Siteye açılan tek komut: ekran görüntüsü engelini aç/kapat. Hiçbir bilgi döndürmez. */
    private final class Ekran {
        @JavascriptInterface
        public void koru(final boolean acik) {
            runOnUiThread(() -> {
                if (acik) getWindow().addFlags(WindowManager.LayoutParams.FLAG_SECURE);
                else getWindow().clearFlags(WindowManager.LayoutParams.FLAG_SECURE);
            });
        }
    }
}
