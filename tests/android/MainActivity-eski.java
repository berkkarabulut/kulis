package com.kulistr.app;

import android.os.Bundle;
import android.view.ViewGroup;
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
 * Site küçülünce sohbet ekranı (60-sohbet-akici.js, 83-klavye-sabit.js) mesajları kendisi yukarı kaydırıyor.
 */
public class MainActivity extends BridgeActivity {
    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        if (getBridge() == null) return;
        WebView wv = getBridge().getWebView();
        if (wv == null) return;
        ViewCompat.setOnApplyWindowInsetsListener(wv, (v, ins) -> {
            Insets bars = ins.getInsets(WindowInsetsCompat.Type.systemBars() | WindowInsetsCompat.Type.displayCutout());
            Insets ime = ins.getInsets(WindowInsetsCompat.Type.ime());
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
}
