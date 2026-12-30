package com.kulistr.app;

import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.app.Service;
import android.content.Context;
import android.content.Intent;
import android.content.pm.ServiceInfo;
import android.media.MediaMetadata;
import android.media.session.MediaSession;
import android.media.session.PlaybackState;
import android.net.wifi.WifiManager;
import android.os.Build;
import android.os.Handler;
import android.os.IBinder;
import android.os.Looper;
import android.os.PowerManager;
import android.util.Log;
import android.webkit.WebView;
import java.lang.ref.WeakReference;

/*
 * Kulis FM telefon kilitliyken de çalsın (30 Aralık 2026). Ses sitede çalar; burası sadece Android'e "müzik çalıyor" der:
 * ön plan servisi (mediaPlayback) olmadan Android arka plandaki uygulamayı bir süre sonra donduruyor, radyo susuyordu.
 * Bildirimde ve kilit ekranında Kulis FM görünür, oradan ve kulaklıktan durdurulup başlatılır.
 * Site KulisEkran.radyo(durum, yazi) der (src/js/h18-fm-android.js): 2 çalıyor, 1 duraklatıldı, 0 kapandı.
 * Servis sadece kişi Oynat'a basınca, uygulama ekrandayken başlar. Duraklatılmış radyo 10 dakika sonra bildirimden kalkar.
 * Test: .github/workflows/radyo-kilit-test.yml
 */
public final class KulisRadyo extends Service {
    static final String KANAL = "kulis_radyo";
    static final int NO = 4201;
    static final long BEKLE = 10 * 60 * 1000L;
    private static final Handler EL = new Handler(Looper.getMainLooper());
    private static volatile int durum = 0;
    private static volatile String yazi = "";
    private static KulisRadyo servis = null;
    private static WeakReference<WebView> site = new WeakReference<>(null);

    private MediaSession oturum;
    private PowerManager.WakeLock uyanik;
    private WifiManager.WifiLock wifi;
    private final Runnable vazgec = () -> { if (durum != 2) kapat(); };

    static void bagla(WebView w) { site = new WeakReference<>(w); }

    /** Siteden gelir (herhangi bir iş parçacığı). */
    static void ayarla(Context c, int yeni, String y) {
        final Context u = c.getApplicationContext();
        final int d = yeni == 2 || yeni == 1 ? yeni : 0;
        final String m = y == null ? "" : y.length() > 80 ? y.substring(0, 80) : y;
        EL.post(() -> {
            durum = d;
            yazi = m;
            if (servis != null) { if (d == 0) servis.kapat(); else servis.yenile(); return; }
            if (d != 2) return;
            Intent i = new Intent(u, KulisRadyo.class);
            try { if (Build.VERSION.SDK_INT >= 26) u.startForegroundService(i); else u.startService(i); }
            catch (RuntimeException e) { Log.w("KulisRadyo", "servis başlatılamadı", e); } // arka plandan başlatmaya izin yok: radyo yine çalar
        });
    }

    static void bitir() { EL.post(() -> { durum = 0; if (servis != null) servis.kapat(); }); }

    private static void komut(String k) {
        WebView w = site.get();
        Log.i("KulisRadyo", "tuş: " + k + (w == null ? ", site yok" : ""));
        if (w != null) w.evaluateJavascript("window.kulisRadyoKomut&&window.kulisRadyoKomut('" + k + "')", null);
    }

    @Override
    public void onCreate() {
        super.onCreate();
        servis = this;
        if (Build.VERSION.SDK_INT >= 26) {
            NotificationChannel k = new NotificationChannel(KANAL, "Kulis FM", NotificationManager.IMPORTANCE_LOW);
            k.setDescription("Radyo çalarken görünen oynatıcı");
            k.setShowBadge(false);
            ((NotificationManager) getSystemService(NOTIFICATION_SERVICE)).createNotificationChannel(k);
        }
        oturum = new MediaSession(this, "KulisFM");
        oturum.setCallback(new MediaSession.Callback() {
            @Override public void onPlay() { komut("cal"); }
            @Override public void onPause() { komut("dur"); }
            @Override public void onStop() { komut("kapat"); }
        }, EL);
        uyanik = ((PowerManager) getSystemService(POWER_SERVICE)).newWakeLock(PowerManager.PARTIAL_WAKE_LOCK, "kulis:radyo");
        uyanik.setReferenceCounted(false);
        WifiManager wm = (WifiManager) getApplicationContext().getSystemService(Context.WIFI_SERVICE);
        if (wm != null) { wifi = wm.createWifiLock(WifiManager.WIFI_MODE_FULL_HIGH_PERF, "kulis:radyo"); wifi.setReferenceCounted(false); }
    }

    @Override
    public int onStartCommand(Intent i, int bayrak, int no) {
        String k = i == null ? null : i.getAction();
        if (yenile()) { // Android servis başlar başlamaz bildirimi bekler, o yüzden kapanacaksa bile önce gösterilir
            if (k != null) komut(k);
            if (durum == 0) kapat();
        }
        return START_NOT_STICKY;
    }

    private boolean yenile() {
        boolean cal = durum == 2;
        oturum.setMetadata(new MediaMetadata.Builder().putString(MediaMetadata.METADATA_KEY_TITLE, "Kulis FM")
            .putString(MediaMetadata.METADATA_KEY_ARTIST, yazi).putLong(MediaMetadata.METADATA_KEY_DURATION, -1L).build());
        oturum.setPlaybackState(new PlaybackState.Builder()
            .setActions(PlaybackState.ACTION_PLAY | PlaybackState.ACTION_PAUSE | PlaybackState.ACTION_PLAY_PAUSE | PlaybackState.ACTION_STOP)
            .setState(cal ? PlaybackState.STATE_PLAYING : PlaybackState.STATE_PAUSED, PlaybackState.PLAYBACK_POSITION_UNKNOWN, cal ? 1f : 0f).build());
        oturum.setActive(true);
        EL.removeCallbacks(vazgec);
        if (cal) { uyanik.acquire(12 * 60 * 60 * 1000L); if (wifi != null) wifi.acquire(); }
        else { birak(); EL.postDelayed(vazgec, BEKLE); }
        try {
            if (Build.VERSION.SDK_INT >= 29) startForeground(NO, bildirim(cal), ServiceInfo.FOREGROUND_SERVICE_TYPE_MEDIA_PLAYBACK);
            else startForeground(NO, bildirim(cal));
            return true;
        } catch (RuntimeException e) { Log.w("KulisRadyo", "bildirim gösterilemedi", e); kapat(); return false; }
    }

    private Notification bildirim(boolean cal) {
        int f = PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE;
        Intent ac = new Intent(this, MainActivity.class).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_SINGLE_TOP);
        String k = cal ? "dur" : "cal";
        PendingIntent tus = PendingIntent.getService(this, cal ? 1 : 2, new Intent(this, KulisRadyo.class).setAction(k), f);
        Notification.Builder b = Build.VERSION.SDK_INT >= 26 ? new Notification.Builder(this, KANAL) : new Notification.Builder(this).setPriority(Notification.PRIORITY_LOW);
        int simge = getResources().getIdentifier("ic_notification", "drawable", getPackageName());
        return b.setSmallIcon(simge != 0 ? simge : getApplicationInfo().icon).setContentTitle("Kulis FM").setContentText(yazi)
            .setContentIntent(PendingIntent.getActivity(this, 0, ac, f)).setOngoing(cal).setShowWhen(false)
            .setVisibility(Notification.VISIBILITY_PUBLIC).setCategory(Notification.CATEGORY_TRANSPORT)
            .addAction(new Notification.Action.Builder(cal ? android.R.drawable.ic_media_pause : android.R.drawable.ic_media_play, cal ? "Durdur" : "Oynat", tus).build())
            .setStyle(new Notification.MediaStyle().setMediaSession(oturum.getSessionToken()).setShowActionsInCompactView(0)).build();
    }

    private void birak() {
        try { if (uyanik != null && uyanik.isHeld()) uyanik.release(); } catch (RuntimeException e) { /* süresi dolmuş */ }
        if (wifi != null && wifi.isHeld()) wifi.release();
    }

    private void kapat() {
        EL.removeCallbacks(vazgec);
        birak();
        if (servis == this) servis = null;
        stopForeground(true);
        stopSelf();
    }

    /** Uygulama son kullanılanlardan atıldı: site de kapanır, bildirim ortada kalmasın. */
    @Override public void onTaskRemoved(Intent i) { durum = 0; kapat(); }

    @Override
    public void onDestroy() {
        EL.removeCallbacks(vazgec);
        birak();
        if (oturum != null) { oturum.setActive(false); oturum.release(); }
        if (servis == this) servis = null;
        super.onDestroy();
    }

    @Override public IBinder onBind(Intent i) { return null; }
}
