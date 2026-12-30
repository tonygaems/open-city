#!/bin/sh
# Ubuntu: apt-get install aapt apksigner zipalign android-sdk-platform-23 dalvik-exchange default-jdk-headless unzip
# Needs: open-city-key.jks (owner keeps it, never commit) and, if assets are missing, the last open-city.apk
set -e; cd "$(dirname "$0")"; J=/usr/lib/android-sdk/platforms/android-23/android.jar
[ -f assets/freya.glb ] || unzip -n open-city.apk 'assets/*'
[ -f open-city-key.jks ] || cp k.jks open-city-key.jks
rm -rf cls classes.dex u.apk a.apk; mkdir cls
javac --release 8 -cp $J -d cls src/c/city/*.java
dalvik-exchange --dex --min-sdk-version=26 --output=classes.dex cls
aapt package -f -M AndroidManifest.xml -A assets -I $J -F u.apk; aapt add u.apk classes.dex
zipalign -f 4 u.apk a.apk
apksigner sign --ks open-city-key.jks --ks-pass pass:${KS_PASS:?set KS_PASS} --out open-city.apk a.apk
