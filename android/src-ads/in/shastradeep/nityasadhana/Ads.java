package in.shastradeep.nityasadhana;

import android.app.Activity;
import android.util.DisplayMetrics;
import android.view.View;
import android.widget.FrameLayout;
import com.google.android.gms.ads.AdError;
import com.google.android.gms.ads.AdRequest;
import com.google.android.gms.ads.AdSize;
import com.google.android.gms.ads.AdView;
import com.google.android.gms.ads.FullScreenContentCallback;
import com.google.android.gms.ads.LoadAdError;
import com.google.android.gms.ads.MobileAds;
import com.google.android.gms.ads.interstitial.InterstitialAd;
import com.google.android.gms.ads.interstitial.InterstitialAdLoadCallback;
import com.google.android.gms.ads.rewarded.RewardedAd;
import com.google.android.gms.ads.rewarded.RewardedAdLoadCallback;
import com.google.android.ump.ConsentInformation;
import com.google.android.ump.ConsentRequestParameters;
import com.google.android.ump.UserMessagingPlatform;

/**
 * AdMob: an anchored banner under the page, an interstitial when the page asks for one, and a rewarded video the
 * user chooses to watch (the page unlocks something small in return).
 * The Google consent form (UMP) runs first; it appears only where the law asks for it (EEA, UK).
 * Unit ids live in res/values/ads.xml. Nothing about the user's birth data reaches the ad SDK.
 */
final class Ads {
    interface Host { void bannerShown(boolean on); }
    interface Reward { void done(boolean earned); }

    private final Activity a;
    private final FrameLayout box;
    private final Host host;
    private AdView banner;
    private InterstitialAd inter;
    private RewardedAd rewarded;
    private boolean started, inited, ready, wantBanner;

    Ads(Activity a, FrameLayout box, Host host) { this.a = a; this.box = box; this.host = host; }

    void start() {
        if (started) return;
        started = true;
        final ConsentInformation ci = UserMessagingPlatform.getConsentInformation(a);
        ci.requestConsentInfoUpdate(a, new ConsentRequestParameters.Builder().build(),
                () -> UserMessagingPlatform.loadAndShowConsentFormIfRequired(a, err -> { if (ci.canRequestAds()) init(); }),
                err -> { if (ci.canRequestAds()) init(); });
        if (ci.canRequestAds()) init();
    }

    private void init() {
        if (inited) return;
        inited = true;
        MobileAds.initialize(a, st -> a.runOnUiThread(() -> { ready = true; loadInter(); loadRewarded(); if (wantBanner) banner(true); }));
    }

    void banner(boolean on) {
        wantBanner = on;
        if (!on || !ready) { box.setVisibility(View.GONE); host.bannerShown(false); return; }
        if (banner == null) {
            banner = new AdView(a);
            banner.setAdUnitId(a.getString(R.string.ad_banner));
            DisplayMetrics dm = a.getResources().getDisplayMetrics();
            banner.setAdSize(AdSize.getCurrentOrientationAnchoredAdaptiveBannerAdSize(a, (int) (dm.widthPixels / dm.density)));
            box.addView(banner, new FrameLayout.LayoutParams(FrameLayout.LayoutParams.MATCH_PARENT, FrameLayout.LayoutParams.WRAP_CONTENT));
            banner.loadAd(new AdRequest.Builder().build());
        }
        box.setVisibility(View.VISIBLE);
        host.bannerShown(true);
    }

    /** true when an interstitial is shown now; false when none is ready (the page simply goes on) */
    boolean interstitial() {
        if (!ready) return false;
        final InterstitialAd ad = inter;
        if (ad == null) { loadInter(); return false; }
        inter = null;
        ad.setFullScreenContentCallback(new FullScreenContentCallback() {
            @Override public void onAdDismissedFullScreenContent() { loadInter(); }
            @Override public void onAdFailedToShowFullScreenContent(AdError e) { loadInter(); }
        });
        ad.show(a);
        return true;
    }

    private void loadInter() {
        InterstitialAd.load(a, a.getString(R.string.ad_interstitial), new AdRequest.Builder().build(), new InterstitialAdLoadCallback() {
            @Override public void onAdLoaded(InterstitialAd ad) { inter = ad; }
            @Override public void onAdFailedToLoad(LoadAdError e) { inter = null; }
        });
    }

    /** shows a rewarded video if one is ready; r.done(true) once the reward is earned, r.done(false) otherwise.
     *  Returns false when none is ready (the page then decides what to do). */
    boolean rewarded(final Reward r) {
        if (!ready) return false;
        final RewardedAd ad = rewarded;
        if (ad == null) { loadRewarded(); return false; }
        rewarded = null;
        final boolean[] earned = { false };
        ad.setFullScreenContentCallback(new FullScreenContentCallback() {
            @Override public void onAdDismissedFullScreenContent() { r.done(earned[0]); loadRewarded(); }
            @Override public void onAdFailedToShowFullScreenContent(AdError e) { r.done(false); loadRewarded(); }
        });
        ad.show(a, item -> earned[0] = true);
        return true;
    }

    private void loadRewarded() {
        RewardedAd.load(a, a.getString(R.string.ad_rewarded), new AdRequest.Builder().build(), new RewardedAdLoadCallback() {
            @Override public void onAdLoaded(RewardedAd ad) { rewarded = ad; }
            @Override public void onAdFailedToLoad(LoadAdError e) { rewarded = null; }
        });
    }

    void pause() { if (banner != null) banner.pause(); }
    void resume() { if (banner != null) banner.resume(); }
    void destroy() { if (banner != null) banner.destroy(); }
}
