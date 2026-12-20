package in.shastradeep.nityasadhana;

import android.app.Activity;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.view.View;
import android.view.WindowInsets;
import android.widget.FrameLayout;
import android.widget.LinearLayout;
import android.webkit.JavascriptInterface;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import java.io.InputStream;
import java.util.HashMap;
import java.util.Map;

/**
 * WebView shell: serves the bundled www/ from https://nitya.local/ (assets only; the page itself never goes online —
 * the network is used only by the AdMob SDK). Bridge `SadhanaAndroid` for notifications and ads; system-bar insets
 * are handed to the page as CSS variables.
 */
public class MainActivity extends Activity {
    static final String HOST = "nitya.local";
    private static final String NOTIFY = "android.permission.POST_NOTIFICATIONS";   // API 33
    private WebView web;
    private int insetTop, insetBottom;
    private FrameLayout adBox;
    private Ads ads;
    private boolean bannerOn;

    private static String mime(String path) {
        String p = path.toLowerCase();
        if (p.endsWith(".html")) return "text/html";
        if (p.endsWith(".js")) return "application/javascript";
        if (p.endsWith(".css")) return "text/css";
        if (p.endsWith(".json")) return "application/json";
        if (p.endsWith(".wasm")) return "application/wasm";
        if (p.endsWith(".png")) return "image/png";
        if (p.endsWith(".svg")) return "image/svg+xml";
        if (p.endsWith(".woff2")) return "font/woff2";
        if (p.endsWith(".tsv") || p.endsWith(".txt")) return "text/plain";
        return "application/octet-stream";
    }

    /** Called from the page (Settings → reminders). */
    public class Bridge {
        @JavascriptInterface
        public void setReminders(String json) {
            Reminders.save(MainActivity.this, json);
            if (Reminders.isOn(MainActivity.this) && Build.VERSION.SDK_INT >= 33
                    && checkSelfPermission(NOTIFY) != PackageManager.PERMISSION_GRANTED) {
                runOnUiThread(new Runnable() { public void run() { requestPermissions(new String[] { NOTIFY }, 1); } });
            }
            Reminders.schedule(MainActivity.this);
        }

        /** "1" shows the banner under the page, "0" hides it (prayer, japa and stotra screens) */
        @JavascriptInterface
        public void banner(final String on) { runOnUiThread(new Runnable() { public void run() { ads.start(); ads.banner("1".equals(on)); } }); }

        /** shows an interstitial if one is ready; the page does not wait for it */
        @JavascriptInterface
        public void interstitial() { runOnUiThread(new Runnable() { public void run() { ads.start(); ads.interstitial(); } }); }

        /** a rewarded video the user asked for; the page hears window.__reward(earned) — or "none" back now when no
         *  video is ready, and then unlocks anyway (nobody is kept out for want of an ad) */
        @JavascriptInterface
        public String rewarded() {
            final String[] res = { "wait" };
            final java.util.concurrent.CountDownLatch latch = new java.util.concurrent.CountDownLatch(1);
            runOnUiThread(new Runnable() { public void run() {
                ads.start();
                boolean shown = ads.rewarded(new Ads.Reward() { public void done(final boolean earned) {
                    web.evaluateJavascript("window.__reward && window.__reward(" + earned + ")", null);
                } });
                if (!shown) res[0] = "none";
                latch.countDown();
            } });
            try { latch.await(2, java.util.concurrent.TimeUnit.SECONDS); } catch (InterruptedException e) { /* treat as none */ }
            return res[0];
        }

        /** the home-screen widget's days, prepared by the page (see TodayWidget) */
        @JavascriptInterface
        public void setWidget(String json) { TodayWidget.save(MainActivity.this, json); }

        /** shares a PNG the page drew (data: URL) with a line of text, through Android's share sheet */
        @JavascriptInterface
        public void shareImage(String dataUrl, final String text) {
            try {
                byte[] png = android.util.Base64.decode(dataUrl.substring(dataUrl.indexOf(',') + 1), android.util.Base64.DEFAULT);
                java.io.File dir = new java.io.File(getCacheDir(), ShareProvider.DIR);
                dir.mkdirs();
                java.io.FileOutputStream out = new java.io.FileOutputStream(new java.io.File(dir, "nitya-sadhana.png"));
                try { out.write(png); } finally { out.close(); }
                final Uri uri = Uri.parse("content://" + getPackageName() + ".share/nitya-sadhana.png");
                runOnUiThread(new Runnable() { public void run() {
                    Intent send = new Intent(Intent.ACTION_SEND).setType("image/png")
                            .putExtra(Intent.EXTRA_STREAM, uri).putExtra(Intent.EXTRA_TEXT, text)
                            .addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
                    startActivity(Intent.createChooser(send, null));
                } });
            } catch (Exception e) { /* nothing to share */ }
        }

        @JavascriptInterface
        public boolean canNotify() {
            return Build.VERSION.SDK_INT < 33 || checkSelfPermission(NOTIFY) == PackageManager.PERMISSION_GRANTED;
        }
    }

    @Override
    protected void onCreate(Bundle state) {
        super.onCreate(state);
        // draw behind the status and navigation bars (required from API 35); the page pads itself
        getWindow().getDecorView().setSystemUiVisibility(View.SYSTEM_UI_FLAG_LAYOUT_STABLE
                | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION);
        web = new WebView(this);
        web.setBackgroundColor(0xFF2A0005);
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setAllowFileAccess(false);
        s.setAllowContentAccess(false);
        s.setMediaPlaybackRequiresUserGesture(true);
        web.addJavascriptInterface(new Bridge(), "SadhanaAndroid");
        web.setWebViewClient(new WebViewClient() {
            @Override
            public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest req) {
                Uri u = req.getUrl();
                if (!HOST.equals(u.getHost())) return blocked();
                String path = u.getPath() == null ? "" : u.getPath().replaceFirst("^/+", "");
                if (path.isEmpty()) path = "index.html";
                if (path.contains("..")) return blocked();
                try {
                    InputStream in = getAssets().open("www/" + path);
                    Map<String, String> h = new HashMap<>();
                    h.put("Cache-Control", "no-cache");
                    String m = mime(path);
                    boolean text = m.startsWith("text") || m.endsWith("javascript") || m.endsWith("json") || m.endsWith("xml");
                    return new WebResourceResponse(m, text ? "utf-8" : null, 200, "OK", h, in);
                } catch (Exception e) {
                    return new WebResourceResponse("text/plain", "utf-8", 404, "Not Found", null, null);
                }
            }

            @Override
            @SuppressWarnings("deprecation")
            public boolean shouldOverrideUrlLoading(WebView view, String url) {
                Uri u = Uri.parse(url);
                if (HOST.equals(u.getHost())) return false;   // the app's own pages
                // a YouTube search (stotra recitations, exercise demonstrations) opens outside, in YouTube or the browser
                String h = u.getHost() == null ? "" : u.getHost();
                if ("https".equals(u.getScheme()) && (h.equals("www.youtube.com") || h.equals("m.youtube.com") || h.equals("play.google.com") || h.equals("shastradeep.github.io"))) {
                    try { startActivity(new Intent(Intent.ACTION_VIEW, u)); } catch (Exception e) { /* no app to open it */ }
                }
                return true;   // nothing else leaves the app
            }

            @Override
            public void onPageFinished(WebView view, String url) { pushInsets(); }
        });
        web.setOnApplyWindowInsetsListener(new View.OnApplyWindowInsetsListener() {
            @SuppressWarnings("deprecation")
            public WindowInsets onApplyWindowInsets(View v, WindowInsets insets) {
                insetTop = insets.getSystemWindowInsetTop();
                insetBottom = insets.getSystemWindowInsetBottom();
                pushInsets();
                return insets.consumeSystemWindowInsets();
            }
        });
        // the page above, the banner (when shown) below it, clear of the navigation bar
        LinearLayout root = new LinearLayout(this);
        root.setOrientation(LinearLayout.VERTICAL);
        root.setBackgroundColor(0xFF2A0005);
        root.addView(web, new LinearLayout.LayoutParams(LinearLayout.LayoutParams.MATCH_PARENT, 0, 1f));
        adBox = new FrameLayout(this);
        adBox.setVisibility(View.GONE);
        root.addView(adBox, new LinearLayout.LayoutParams(LinearLayout.LayoutParams.MATCH_PARENT, LinearLayout.LayoutParams.WRAP_CONTENT));
        ads = new Ads(this, adBox, new Ads.Host() { public void bannerShown(boolean on) { bannerOn = on; pushInsets(); } });
        setContentView(root);
        // Android 13+ (and always from targetSdk 36) routes the back gesture through OnBackInvokedDispatcher,
        // where onBackPressed() is no longer called: step back in the app's own history, leave only at the first screen
        // (by reflection, so the same source also builds against older SDK jars)
        if (Build.VERSION.SDK_INT >= 33) {
            try {
                Object disp = Activity.class.getMethod("getOnBackInvokedDispatcher").invoke(this);
                final Class<?> cb = Class.forName("android.window.OnBackInvokedCallback");
                Object handler = java.lang.reflect.Proxy.newProxyInstance(cb.getClassLoader(), new Class<?>[] { cb }, new java.lang.reflect.InvocationHandler() {
                    @Override public Object invoke(Object proxy, java.lang.reflect.Method m, Object[] a) {
                        String n = m.getName();
                        if ("onBackInvoked".equals(n)) { if (web.canGoBack()) web.goBack(); else finish(); return null; }
                        if ("hashCode".equals(n)) return System.identityHashCode(proxy);
                        if ("equals".equals(n)) return proxy == a[0];
                        if ("toString".equals(n)) return "BackCallback";
                        return null;
                    }
                });
                disp.getClass().getMethod("registerOnBackInvokedCallback", int.class, cb).invoke(disp, 0, handler);
            } catch (Exception e) { /* older behaviour: onBackPressed() below */ }
        }
        if (state != null) web.restoreState(state);
        else web.loadUrl("https://" + HOST + "/index.html");
    }

    /** system-bar heights → --safe-top / --safe-bottom (CSS px) */
    private void pushInsets() {
        if (web == null) return;
        float d = getResources().getDisplayMetrics().density;
        if (adBox != null) adBox.setPadding(0, 0, 0, insetBottom);
        int bottom = bannerOn ? 0 : insetBottom;   // with the banner shown, the banner box keeps clear of the navigation bar
        String js = "document.documentElement.style.setProperty('--safe-top','" + Math.round(insetTop / d) + "px');"
                + "document.documentElement.style.setProperty('--safe-bottom','" + Math.round(bottom / d) + "px');";
        web.evaluateJavascript(js, null);
    }

    private static WebResourceResponse blocked() {
        return new WebResourceResponse("text/plain", "utf-8", 403, "Blocked", null, null);
    }

    @Override protected void onSaveInstanceState(Bundle out) { super.onSaveInstanceState(out); web.saveState(out); }
    @Override public void onBackPressed() { if (web.canGoBack()) web.goBack(); else super.onBackPressed(); }
    @Override protected void onPause() { if (ads != null) ads.pause(); super.onPause(); }
    @Override protected void onResume() { super.onResume(); if (ads != null) ads.resume(); }
    @Override protected void onDestroy() { if (ads != null) ads.destroy(); web.destroy(); super.onDestroy(); }
}
