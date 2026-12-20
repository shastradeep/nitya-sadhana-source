package in.shastradeep.nityasadhana;

import android.app.PendingIntent;
import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.widget.RemoteViews;
import java.text.SimpleDateFormat;
import java.util.Date;
import java.util.Locale;
import org.json.JSONArray;
import org.json.JSONObject;

/**
 * Home-screen widget. The page computes the coming seven days (in the user's language) and hands them over with
 * setWidget(json): {"days":[{"d":"2026-12-20","date":"…","tithi":"…","line":"…","slots":[{"t":epochMs,"s":"…"}],"done":"…"}]}.
 * The widget only picks today's entry and the next slot; it never computes anything itself.
 */
public class TodayWidget extends AppWidgetProvider {
    static final String PREFS = "widget";

    static void save(Context c, String json) {
        c.getSharedPreferences(PREFS, Context.MODE_PRIVATE).edit().putString("json", json).apply();
        AppWidgetManager m = AppWidgetManager.getInstance(c);
        int[] ids = m.getAppWidgetIds(new ComponentName(c, TodayWidget.class));
        for (int id : ids) m.updateAppWidget(id, render(c));
    }

    @Override
    public void onUpdate(Context c, AppWidgetManager m, int[] ids) {
        for (int id : ids) m.updateAppWidget(id, render(c));
    }

    static RemoteViews render(Context c) {
        RemoteViews v = new RemoteViews(c.getPackageName(), R.layout.widget_today);
        Intent open = new Intent(c, MainActivity.class).setFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_CLEAR_TOP);
        v.setOnClickPendingIntent(R.id.w_root, PendingIntent.getActivity(c, 0, open, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE));
        String today = new SimpleDateFormat("yyyy-MM-dd", Locale.US).format(new Date());
        long now = System.currentTimeMillis();
        try {
            JSONArray days = new JSONObject(c.getSharedPreferences(PREFS, Context.MODE_PRIVATE).getString("json", "{}")).optJSONArray("days");
            for (int i = 0; days != null && i < days.length(); i++) {
                JSONObject d = days.getJSONObject(i);
                if (!today.equals(d.optString("d"))) continue;
                v.setTextViewText(R.id.w_date, d.optString("date"));
                v.setTextViewText(R.id.w_tithi, d.optString("tithi"));
                v.setTextViewText(R.id.w_line, d.optString("line"));
                String next = d.optString("done");
                JSONArray s = d.optJSONArray("slots");
                for (int j = 0; s != null && j < s.length(); j++) {
                    JSONObject x = s.getJSONObject(j);
                    if (x.optLong("end", x.optLong("t")) > now) { next = x.optString("s"); break; }
                }
                v.setTextViewText(R.id.w_next, next);
                return v;
            }
        } catch (Exception e) { /* fall through to the hint */ }
        v.setTextViewText(R.id.w_date, c.getString(R.string.app_name));
        v.setTextViewText(R.id.w_tithi, "");
        v.setTextViewText(R.id.w_line, "");
        v.setTextViewText(R.id.w_next, c.getString(R.string.widget_open));
        return v;
    }
}
