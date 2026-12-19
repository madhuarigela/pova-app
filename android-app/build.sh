#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
SDK="${ANDROID_SDK_ROOT:-${ANDROID_HOME:-}}"
PLATFORM="${ANDROID_PLATFORM_DIR:-$SDK/platforms/android-35}"
TOOLS="${ANDROID_BUILD_TOOLS_DIR:-$SDK/build-tools/35.0.0}"
JAR="$PLATFORM/android.jar"
test -f "$JAR" && test -x "$TOOLS/aapt2"
npx --no-install vite build --config android-web/vite.config.mts
OUT="$PWD/android-app/build"
mkdir -p "$OUT"
rm -rf "$OUT/classes" "$OUT/dex" "$OUT/assets"
mkdir -p "$OUT/classes" "$OUT/dex" "$OUT/assets/web"
cp -R android-web/dist/. "$OUT/assets/web/"
"$TOOLS/aapt2" compile --dir android-app/res -o "$OUT/resources.zip"
"$TOOLS/aapt2" link -I "$JAR" --manifest android-app/AndroidManifest.xml -A "$OUT/assets" -o "$OUT/unsigned.apk" "$OUT/resources.zip"
if [[ -n "${ECJ_JAR:-}" ]]; then
  java -jar "$ECJ_JAR" -source 8 -target 8 -bootclasspath "$JAR" -d "$OUT/classes" $(find android-app/java -name '*.java')
else
  javac -source 8 -target 8 -classpath "$JAR" -d "$OUT/classes" $(find android-app/java -name '*.java')
fi
"$TOOLS/d8" --lib "$JAR" --min-api 26 --output "$OUT/dex" $(find "$OUT/classes" -name '*.class')
(cd "$OUT/dex" && zip -q "$OUT/unsigned.apk" classes.dex)
"$TOOLS/zipalign" -f 4 "$OUT/unsigned.apk" "$OUT/aligned.apk"
KEY="${POVA_KEYSTORE:-$HOME/.android/pova-test.keystore}"
mkdir -p "$(dirname "$KEY")"
if [[ ! -f "$KEY" ]]; then
  keytool -genkeypair -keystore "$KEY" -storepass android -keypass android -alias pova-test -keyalg RSA -keysize 2048 -validity 10000 -dname "CN=Pova Test"
fi
"$TOOLS/apksigner" sign --ks "$KEY" --ks-key-alias pova-test --ks-pass pass:android --key-pass pass:android --out "$OUT/Pova.apk" "$OUT/aligned.apk"
"$TOOLS/apksigner" verify --verbose "$OUT/Pova.apk"
