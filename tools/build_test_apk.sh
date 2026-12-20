#!/bin/sh
# Local TEST build of the Android app with Ubuntu's tools (aapt, dalvik-exchange, android-23 jar) and a throw-away key.
# For checking on a phone only — the Play upload (AAB, API 36) is built by .github/workflows/android.yml.
#   apt-get install aapt dalvik-exchange zipalign apksigner android-sdk-platform-23
set -e
cd "$(dirname "$0")/.."; ROOT=$(pwd); OUT=${1:-$ROOT/build/nitya-sadhana-test.apk}
JAR=/usr/lib/android-sdk/platforms/android-23/android.jar
VC=$(sed -n 's/.*versionCode *\([0-9]*\).*/\1/p' android/app/build.gradle | head -1)
VN=$(sed -n 's/.*versionName *"\(.*\)".*/\1/p' android/app/build.gradle | head -1)
sh tools/build_www.sh >/dev/null
B=$(mktemp -d); mkdir -p "$B/assets" "$B/obj" "$B/gen"
cp -r build/www "$B/assets/www"
# the source manifest has no package/SDK (AGP 8 takes them from build.gradle) — add them for aapt
sed "s#<manifest xmlns:android=\"http://schemas.android.com/apk/res/android\">#<manifest xmlns:android=\"http://schemas.android.com/apk/res/android\" package=\"in.shastradeep.nityasadhana\" android:versionCode=\"$VC\" android:versionName=\"$VN\">\n  <uses-sdk android:minSdkVersion=\"24\" android:targetSdkVersion=\"36\"/>#" android/AndroidManifest.xml > "$B/AndroidManifest.xml"
aapt package -f -m -J "$B/gen" -M "$B/AndroidManifest.xml" -S android/res -A "$B/assets" -I "$JAR" -F "$B/unsigned.apk" -0 wasm -0 se1
javac -nowarn --release 8 -cp "$JAR" -d "$B/obj" $(find android/src android/src-stub "$B/gen" -name '*.java') 2>&1 | grep -v "bootstrap\|^warning\|^1 warning\|Picked up\|^Note:" || true
dalvik-exchange --dex --output="$B/classes.dex" "$B/obj"
(cd "$B" && aapt add unsigned.apk classes.dex >/dev/null)
zipalign -f 4 "$B/unsigned.apk" "$B/aligned.apk"
KS="$ROOT/build/test.keystore"   # throw-away; never used for Play
[ -f "$KS" ] || keytool -genkeypair -keystore "$KS" -storepass testtest -keypass testtest -alias test \
  -keyalg RSA -keysize 2048 -validity 10000 -dname "CN=test" >/dev/null 2>&1
mkdir -p "$(dirname "$OUT")"
apksigner sign --ks "$KS" --ks-pass pass:testtest --key-pass pass:testtest --out "$OUT" "$B/aligned.apk" 2>/dev/null
apksigner verify "$OUT" 2>/dev/null && echo "built $OUT ($(du -h "$OUT" | cut -f1))"
rm -rf "$B"
