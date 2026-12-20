# Android অংশ — নিত্য সাধনা

- প্যাকেজ `in.shastradeep.nityasadhana`; minSdk 24, targetSdk/compileSdk 36; AGP 8.13, Gradle 8.13, JDK 17; androidx নেই।
- WebView-এ অ্যাপের ভেতরের `www/` (build/assets/www) — `https://nitya.local/` ঠিকানায়, বাইরের সব URL বন্ধ; INTERNET-অনুমতি নেই।
- অনুমতি: POST_NOTIFICATIONS (মনে করানো চালু করলে তখনই চাওয়া হয়), RECEIVE_BOOT_COMPLETED (রিবুটের পরে মনে করানো আবার বসানো)।
- মনে করানো: দিনে তিনবার, `AlarmManager.setAndAllowWhileIdle` (exact-alarm অনুমতি লাগে না); লেখা বাংলা/হিন্দি/ইংরেজি — অ্যাপের ভাষা অনুযায়ী। সেতু: `window.SadhanaAndroid.setReminders(json)`।
- edge-to-edge (API 35+ বাধ্যতামূলক): সিস্টেম-বারের উচ্চতা পাতায় `--safe-top`/`--safe-bottom` হিসেবে যায়।
- আইকন: `node tools/make_icons.js <puppeteer-core>` → `res/mipmap-*`, `store/icon-512.png`।

## Play-র জন্য AAB (GitHub Actions)
1. রিপো GitHub-এ তুলুন (পাবলিক — AGPL)।
2. Settings → Secrets → চারটি secret: `UPLOAD_KEYSTORE_BASE64`, `UPLOAD_STORE_PASSWORD`, `UPLOAD_KEY_ALIAS`, `UPLOAD_KEY_PASSWORD` (upload-চাবির zip-এর README-তে)।
3. Actions → android → Run workflow (বা `v1.0` ধরনের tag push)। শেষে "nitya-sadhana" artifact-এ `.aab` (Play-তে তোলার) ও `.apk`।
4. প্রতিটি নতুন সংস্করণে `app/build.gradle`-এর `versionCode` বাড়াতে হবে।

## এখানে পরীক্ষার APK
`sh tools/build_test_apk.sh` — Ubuntu-র aapt, dalvik-exchange, android-23 jar দিয়ে, ফেলনা চাবিতে সই (`build/test.keystore`)। শুধু ফোনে দেখার জন্য; Play-তে নয়। API 26+-এর notification channel reflection দিয়ে ডাকা, যাতে একই কোড API 23-এর jar-এও কম্পাইল হয়।
