#!/bin/bash
set -euo pipefail
cd "$(dirname "$0")"
: "${ANDROID_HOME:?}" "${JAVA_HOME:?}" "${KEYSTORE:?}" "${PASSFILE:?}"
export PATH="$JAVA_HOME/bin:$ANDROID_HOME/build-tools/36.0.0:$PATH"
jar="$ANDROID_HOME/platforms/android-36/android.jar"
work=$(mktemp -d)
mkdir -p "$work/classes"
node ../../tools/local.cjs "$work/web"
aapt2 compile --dir res -o "$work/res.zip"
aapt2 link -I "$jar" --manifest AndroidManifest.xml -A "$work/web" -0 m4a -0 mp4 -o "$work/raw.apk" "$work/res.zip"
javac --release 8 -classpath "$jar" -d "$work/classes" Carrera.java
d8 --min-api 26 --lib "$jar" --output "$work" "$work"/classes/es/soyleyenda/piloto/*.class
zip -q -j -0 "$work/raw.apk" "$work/classes.dex"
zipalign -f -p 4 "$work/raw.apk" "$work/aligned.apk"
mkdir -p ../../entregas
out=../../entregas/Soy-Leyenda-0.19.apk
apksigner sign --v4-signing-enabled false --ks "$KEYSTORE" --ks-pass "file:$PASSFILE" --out "$out" "$work/aligned.apk"
apksigner verify --verbose "$out"
aapt dump permissions "$out"
unzip -tq "$out"
