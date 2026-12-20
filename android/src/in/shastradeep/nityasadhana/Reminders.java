package in.shastradeep.nityasadhana;

import android.app.AlarmManager;
import android.app.Notification;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.os.Build;
import org.json.JSONArray;
import org.json.JSONObject;

/**
 * Timed notifications prepared by the page: the start of each good or hard period of the day (rāhukāla, abhijit …)
 * and each sādhanā slot ten minutes before it begins. The page sends the next few days at a time, with the
 * texts already in the user's language; a last one asks to open the app so the list can be renewed.
 * Inexact alarms only (setAndAllowWhileIdle) — no exact-alarm permission is needed.
 */
final class Reminders {
    static final String CHANNEL = "times";
    private static final String PREFS = "reminders";
    private static final int MAX = 150, BASE = 300;
    private static final String[] CHANNEL_NAME = { "সময় ও সাধনা", "समय और साधना", "Times and practice" };

    private Reminders() {}

    static SharedPreferences prefs(Context c) { return c.getSharedPreferences(PREFS, Context.MODE_PRIVATE); }

    /** json from the page: {"on":true,"lang":"bn","ev":[{"t":epochMs,"title":"…","body":"…"}, …]} */
    static void save(Context c, String json) {
        try {
            JSONObject o = new JSONObject(json);
            JSONArray ev = o.optJSONArray("ev");
            prefs(c).edit().putBoolean("on", o.optBoolean("on", false)).putString("lang", o.optString("lang", "bn"))
                    .putString("ev", ev == null ? "[]" : ev.toString()).apply();
        } catch (Exception ignored) { /* bad input — keep the old settings */ }
    }

    static boolean isOn(Context c) { return prefs(c).getBoolean("on", false); }

    static int lang(Context c) {
        String l = prefs(c).getString("lang", "bn");
        return "hi".equals(l) ? 1 : "en".equals(l) ? 2 : 0;
    }

    static JSONArray events(Context c) {
        try { return new JSONArray(prefs(c).getString("ev", "[]")); } catch (Exception e) { return new JSONArray(); }
    }

    private static PendingIntent pending(Context c, int i) {
        Intent in = new Intent(c, ReminderReceiver.class).putExtra("ev", i);
        return PendingIntent.getBroadcast(c, BASE + i, in, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
    }

    /** cancel every earlier alarm and set one for each coming event (none when notifications are off) */
    static void schedule(Context c) {
        AlarmManager am = (AlarmManager) c.getSystemService(Context.ALARM_SERVICE);
        for (int i = 0; i < 3; i++) {   // the three fixed daily alarms of versions before 1.20
            am.cancel(PendingIntent.getBroadcast(c, 100 + i, new Intent(c, ReminderReceiver.class), PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE));
        }
        for (int i = 0; i < MAX; i++) am.cancel(pending(c, i));
        if (!isOn(c)) return;
        JSONArray ev = events(c);
        long now = System.currentTimeMillis();
        for (int i = 0; i < ev.length() && i < MAX; i++) {
            long t = ev.optJSONObject(i).optLong("t", 0);
            if (t > now + 30000) am.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, t, pending(c, i));
        }
    }

    /** API 26+ needs a channel; called through reflection so the code also compiles against the API 23 jar used locally */
    static void ensureChannel(Context c) {
        if (Build.VERSION.SDK_INT < 26) return;
        try {
            Class<?> ch = Class.forName("android.app.NotificationChannel");
            Object channel = ch.getConstructor(String.class, CharSequence.class, int.class)
                    .newInstance(CHANNEL, CHANNEL_NAME[lang(c)], 3 /* IMPORTANCE_DEFAULT */);
            NotificationManager nm = (NotificationManager) c.getSystemService(Context.NOTIFICATION_SERVICE);
            NotificationManager.class.getMethod("createNotificationChannel", ch).invoke(nm, channel);
        } catch (Exception ignored) { /* no channel → the system drops the notification; nothing else to do */ }
    }

    @SuppressWarnings("deprecation")
    static void show(Context c, int idx) {
        if (Build.VERSION.SDK_INT >= 33
                && c.checkSelfPermission("android.permission.POST_NOTIFICATIONS") != android.content.pm.PackageManager.PERMISSION_GRANTED) return;
        JSONObject e = events(c).optJSONObject(idx);
        if (e == null) return;
        ensureChannel(c);
        Notification.Builder b;
        if (Build.VERSION.SDK_INT >= 26) {
            try {
                b = Notification.Builder.class.getConstructor(Context.class, String.class).newInstance(c, CHANNEL);
            } catch (Exception ex) { return; }
        } else {
            b = new Notification.Builder(c);
        }
        Intent open = new Intent(c, MainActivity.class).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_CLEAR_TOP);
        PendingIntent tap = PendingIntent.getActivity(c, 10, open, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
        String body = e.optString("body", "");
        b.setSmallIcon(R.drawable.ic_stat).setColor(0xFF9B0A0F).setContentTitle(e.optString("title", "")).setContentText(body)
                .setStyle(new Notification.BigTextStyle().bigText(body)).setContentIntent(tap).setAutoCancel(true);
        ((NotificationManager) c.getSystemService(Context.NOTIFICATION_SERVICE)).notify(1000 + idx, b.build());
    }
}
