package com.kulistr.app;

import android.app.Activity;
import android.app.KeyguardManager;
import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.graphics.Color;
import android.graphics.drawable.GradientDrawable;
import android.media.AudioAttributes;
import android.media.RingtoneManager;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.Handler;
import android.os.Looper;
import android.view.Gravity;
import android.view.View;
import android.view.WindowManager;
import android.widget.Button;
import android.widget.LinearLayout;
import android.widget.TextView;
import androidx.annotation.NonNull;
import androidx.core.app.NotificationCompat;
import androidx.core.app.Person;
import com.google.firebase.messaging.RemoteMessage;
import io.capawesome.capacitorjs.plugins.firebase.messaging.MessagingService;
import java.net.HttpURLConnection;
import java.net.URL;
import java.util.Map;

/*
 * Gelen arama, WhatsApp gibi (28 Aralık 2026): Kulis kapalıyken telefon kendi zil sesiyle çalar, bildirimde yeşil Cevapla ve
 * kırmızı Reddet çıkar, ekran kilitliyse tam ekran açılır. Sunucu (functions/index.js sendPush) bu sürüme aramayı "sadece veri" olarak yollar,
 * eski sürümler düz bildirim almaya devam eder. Reddet, uygulamayı açmadan imzalı adrese (aramaReddet) gider.
 * Kilit ekranında Kulis'in içi AÇILMAZ: sadece bu küçük ekran görünür, cevaplayınca telefon kilidi sorulur.
 * Test: .github/workflows/arama-bildirim-test.yml
 */
public final class KulisArama {
    static final String KANAL = "kulis_cagri";
    static final int NO = 4101;
    static final long SURE = 45000L;
    /** Uygulama şu an ekranda mı (MainActivity yazar): ekrandaysa arama ekranını ve zili site gösterir. */
    static volatile boolean ekranda = false;
    static volatile String calan = "";
    static volatile Activity ekran = null;

    private KulisArama() {}

    static NotificationManager nm(Context c) { return (NotificationManager) c.getSystemService(Context.NOTIFICATION_SERVICE); }

    static void kanal(Context c) {
        if (Build.VERSION.SDK_INT < 26) return;
        NotificationChannel k = new NotificationChannel(KANAL, "Gelen aramalar", NotificationManager.IMPORTANCE_HIGH);
        k.setDescription("Sesli ve görüntülü aramalar");
        k.setSound(RingtoneManager.getDefaultUri(RingtoneManager.TYPE_RINGTONE), new AudioAttributes.Builder()
            .setUsage(AudioAttributes.USAGE_NOTIFICATION_RINGTONE).setContentType(AudioAttributes.CONTENT_TYPE_SONIFICATION).build());
        k.enableVibration(true);
        k.setVibrationPattern(new long[] { 0, 800, 800, 800, 800 });
        k.setLockscreenVisibility(Notification.VISIBILITY_PUBLIC);
        nm(c).createNotificationChannel(k);
    }

    static Uri adres(String link, String ek) {
        Uri u = Uri.parse(link == null ? "" : link);
        // sadece kendi adresimiz açılır
        if (!"https".equals(u.getScheme()) || !"kulistr.com".equals(u.getHost())) u = Uri.parse("https://kulistr.com/");
        return ek == null ? u : u.buildUpon().appendQueryParameter(ek, "1").build();
    }

    static Intent ac(Context c, String link, boolean cevap) {
        return new Intent(Intent.ACTION_VIEW, adres(link, cevap ? "cevap" : null), c, MainActivity.class)
            .addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_SINGLE_TOP).putExtra("kulisArama", true);
    }

    static void goster(Context c, Map<String, String> d) {
        String id = d.get("call");
        android.util.Log.i("KulisArama", "arama geldi, uygulama ekranda: " + ekranda);
        if (id == null || !id.matches("[A-Za-z0-9]{10,40}") || ekranda) return;
        kanal(c);
        calan = id;
        String kim = d.get("kim") == null || d.get("kim").isEmpty() ? "Kulis" : d.get("kim"), tur = d.get("title") == null ? "Arama" : d.get("title");
        boolean video = "video".equals(d.get("tur"));
        int f = PendingIntent.FLAG_UPDATE_CURRENT | (Build.VERSION.SDK_INT >= 23 ? PendingIntent.FLAG_IMMUTABLE : 0);
        PendingIntent cevap = PendingIntent.getActivity(c, 1, ac(c, d.get("link"), true), f);
        PendingIntent icerik = PendingIntent.getActivity(c, 2, ac(c, d.get("link"), false), f);
        PendingIntent red = PendingIntent.getBroadcast(c, 3, new Intent(c, Reddet.class).putExtra("red", d.get("red")).putExtra("call", id), f);
        PendingIntent tam = PendingIntent.getActivity(c, 4, new Intent(c, Ekran.class).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
            .putExtra("call", id).putExtra("kim", kim).putExtra("tur", tur).putExtra("link", d.get("link")).putExtra("red", d.get("red")), f);
        Person kisi = new Person.Builder().setName(kim).setImportant(true).build();
        Notification n = new NotificationCompat.Builder(c, KANAL)
            .setSmallIcon(c.getResources().getIdentifier("ic_notification", "drawable", c.getPackageName()))
            .setColor(0xFFFF8A65).setContentTitle(kim).setContentText(tur)
            .setCategory(NotificationCompat.CATEGORY_CALL).setPriority(NotificationCompat.PRIORITY_MAX).setVisibility(NotificationCompat.VISIBILITY_PUBLIC)
            .setOngoing(true).setAutoCancel(false).setTimeoutAfter(SURE).setContentIntent(icerik)
            .setSound(RingtoneManager.getDefaultUri(RingtoneManager.TYPE_RINGTONE))
            .setFullScreenIntent(tam, true)
            .setStyle(NotificationCompat.CallStyle.forIncomingCall(kisi, red, cevap).setIsVideo(video)
                .setAnswerButtonColorHint(0xFF2FBF71).setDeclineButtonColorHint(0xFFE5484D))
            .build();
        n.flags |= Notification.FLAG_INSISTENT; // cevaplanana ya da kapanana kadar çalar
        nm(c).notify(NO, n);
        // Android 14 bazen ilk bildirimi kendi hatasıyla düşürüyor ("Cannot fix notification", emülatörde görüldü): ekrana gelmediyse yeniden ver
        final Handler h = new Handler(Looper.getMainLooper());
        for (long ms : new long[] { 500L, 1500L, 3500L }) h.postDelayed(() -> { if (id.equals(calan) && !ekranda && !gorunuyor(c)) nm(c).notify(NO, n); }, ms);
    }

    static boolean gorunuyor(Context c) {
        try { for (android.service.notification.StatusBarNotification s : nm(c).getActiveNotifications()) if (s.getId() == NO) return true; } catch (Exception e) { return true; }
        return false;
    }

    static void bitir(Context c, String id) {
        if (id != null && !id.isEmpty() && !id.equals(calan)) return;
        calan = "";
        nm(c).cancel(NO);
        Activity e = ekran;
        if (e != null) new Handler(Looper.getMainLooper()).post(e::finish);
    }

    static void reddet(Context c, String url, Runnable son) {
        new Thread(() -> {
            try {
                if (url != null && url.startsWith("https://europe-west1-kulis-1647d.cloudfunctions.net/aramaReddet?")) {
                    HttpURLConnection b = (HttpURLConnection) new URL(url).openConnection();
                    b.setRequestMethod("POST"); b.setConnectTimeout(6000); b.setReadTimeout(6000); b.setDoOutput(true); b.setFixedLengthStreamingMode(0);
                    b.getOutputStream().close(); b.getResponseCode(); b.disconnect();
                }
            } catch (Exception ignored) {} finally { if (son != null) son.run(); }
        }).start();
    }

    /** Bildirimdeki kırmızı Reddet. */
    public static class Reddet extends BroadcastReceiver {
        @Override
        public void onReceive(Context c, Intent i) {
            final PendingResult p = goAsync();
            bitir(c, i.getStringExtra("call"));
            reddet(c, i.getStringExtra("red"), p::finish);
        }
    }

    /** Firebase'den gelen her şey: arama buraya, kalanı eskisi gibi eklentiye. */
    public static class Servis extends MessagingService {
        @Override
        public void onMessageReceived(@NonNull RemoteMessage m) {
            Map<String, String> d = m.getData();
            if (m.getNotification() == null && "call".equals(d.get("tag"))) {
                if (m.getSentTime() <= 0 || System.currentTimeMillis() - m.getSentTime() < SURE) goster(getApplicationContext(), d);
                return;
            }
            if (m.getNotification() == null && "call-bitti".equals(d.get("tag"))) { bitir(getApplicationContext(), d.get("call")); return; }
            super.onMessageReceived(m);
        }
    }

    /** Ekran kilitliyken açılan tam ekran: ad, tür, Reddet ve Cevapla. */
    public static class Ekran extends Activity {
        private int dp(int v) { return Math.round(v * getResources().getDisplayMetrics().density); }

        private Button buton(String yazi, int renk, View.OnClickListener t) {
            Button b = new Button(this);
            GradientDrawable z = new GradientDrawable(); z.setColor(renk); z.setCornerRadius(dp(32));
            b.setBackground(z); b.setText(yazi); b.setAllCaps(false); b.setTextColor(Color.WHITE); b.setTextSize(18); b.setOnClickListener(t);
            LinearLayout.LayoutParams p = new LinearLayout.LayoutParams(0, dp(64), 1); p.setMargins(dp(12), 0, dp(12), 0); b.setLayoutParams(p);
            return b;
        }

        private TextView yazi(String s, int boy, int renk) {
            TextView t = new TextView(this); t.setText(s); t.setTextSize(boy); t.setTextColor(renk); t.setGravity(Gravity.CENTER); t.setPadding(dp(24), dp(6), dp(24), dp(6)); return t;
        }

        @Override
        protected void onCreate(Bundle b) {
            super.onCreate(b);
            if (Build.VERSION.SDK_INT >= 27) { setShowWhenLocked(true); setTurnScreenOn(true); }
            else getWindow().addFlags(WindowManager.LayoutParams.FLAG_SHOW_WHEN_LOCKED | WindowManager.LayoutParams.FLAG_TURN_SCREEN_ON);
            getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
            final Intent i = getIntent(); final String id = i.getStringExtra("call");
            if (id == null || !id.equals(calan)) { finish(); return; }
            ekran = this;
            LinearLayout k = new LinearLayout(this); k.setOrientation(LinearLayout.VERTICAL); k.setGravity(Gravity.CENTER_HORIZONTAL);
            k.setBackground(new GradientDrawable(GradientDrawable.Orientation.TOP_BOTTOM, new int[] { 0xFF2A2233, 0xFF14101A })); k.setPadding(dp(12), dp(96), dp(12), dp(64));
            k.addView(yazi("Kulis", 16, 0xFFFF8A65)); k.addView(yazi(i.getStringExtra("kim"), 34, Color.WHITE)); k.addView(yazi(i.getStringExtra("tur"), 17, 0xCCFFFFFF));
            View bos = new View(this); k.addView(bos, new LinearLayout.LayoutParams(1, 0, 1));
            LinearLayout s = new LinearLayout(this); s.setOrientation(LinearLayout.HORIZONTAL);
            s.addView(buton("Reddet", 0xFFE5484D, v -> { bitir(getApplicationContext(), id); reddet(getApplicationContext(), i.getStringExtra("red"), null); finish(); }));
            s.addView(buton("Cevapla", 0xFF2FBF71, v -> cevapla(i)));
            k.addView(s, new LinearLayout.LayoutParams(-1, -2));
            setContentView(k);
            new Handler(Looper.getMainLooper()).postDelayed(this::finish, SURE);
        }

        private void cevapla(final Intent i) {
            final Runnable git = () -> { bitir(getApplicationContext(), i.getStringExtra("call")); startActivity(ac(this, i.getStringExtra("link"), true)); finish(); };
            KeyguardManager km = (KeyguardManager) getSystemService(KEYGUARD_SERVICE);
            if (Build.VERSION.SDK_INT >= 26 && km != null && km.isKeyguardLocked())
                km.requestDismissKeyguard(this, new KeyguardManager.KeyguardDismissCallback() { @Override public void onDismissSucceeded() { git.run(); } });
            else git.run();
        }

        @Override
        protected void onDestroy() { if (ekran == this) ekran = null; super.onDestroy(); }
    }
}
