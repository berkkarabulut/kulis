package com.kulistr.app;
import android.content.*;
import java.util.*;
/** Sadece emülatör testinde pakete girer: Firebase yerine komutla "arama geldi / bitti" der. */
public class AramaDeneme extends BroadcastReceiver {
    @Override public void onReceive(Context c, Intent i) {
        if (i.hasExtra("bitti")) { KulisArama.bitir(c, i.getStringExtra("bitti")); return; }
        Map<String, String> d = new HashMap<>();
        d.put("call", i.getStringExtra("call")); d.put("kim", "gecekusu"); d.put("title", "Sesli arama"); d.put("tur", "voice"); d.put("link", "https://kulistr.com/?call=" + i.getStringExtra("call")); d.put("red", "https://europe-west1-kulis-1647d.cloudfunctions.net/aramaReddet?c=x&t=y");
        KulisArama.goster(c.getApplicationContext(), d);
    }
}
