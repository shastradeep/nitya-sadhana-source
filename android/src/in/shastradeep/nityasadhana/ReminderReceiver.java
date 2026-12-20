package in.shastradeep.nityasadhana;

import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;

/** An alarm went off: show that event's notification. */
public class ReminderReceiver extends BroadcastReceiver {
    @Override
    public void onReceive(Context c, Intent i) {
        int idx = i.getIntExtra("ev", -1);
        if (Reminders.isOn(c) && idx >= 0) Reminders.show(c, idx);
    }
}
