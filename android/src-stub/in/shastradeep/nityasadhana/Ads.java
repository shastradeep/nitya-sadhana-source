package in.shastradeep.nityasadhana;

import android.app.Activity;
import android.widget.FrameLayout;

/** Stand-in for local test builds (tools/build_test_apk.sh has no Google libraries): no ads. */
final class Ads {
    interface Host { void bannerShown(boolean on); }
    Ads(Activity a, FrameLayout box, Host host) {}
    void start() {}
    void banner(boolean on) {}
    boolean interstitial() { return false; }
    void pause() {}
    void resume() {}
    void destroy() {}
}
