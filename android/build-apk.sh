#!/bin/sh
# Ubuntu/Debian: sudo apt install default-jdk-headless aapt apksigner zipalign dalvik-exchange android-sdk-platform-23
# Loyiha asosiy papkasidan:  sh android/build-apk.sh
set -eu
: "${KSPASS:?KSPASS muhit o‘zgaruvchisida kalit parolini bering}"; export KSPASS
JAR=/usr/lib/android-sdk/platforms/android-23/android.jar
B=android/build
APK=1 npx vite build
rm -rf $B && mkdir -p $B/classes $B/assets
cp -r dist-apk $B/assets/www
javac -nowarn -source 8 -target 8 -bootclasspath $JAR -d $B/classes android/src/uz/mibtestpro/app/*.java
dalvik-exchange --dex --output=$B/classes.dex $B/classes
aapt package -f -M android/AndroidManifest.xml -S android/res -A $B/assets -I $JAR -F $B/unsigned.apk
(cd $B && aapt add unsigned.apk classes.dex >/dev/null)
zipalign -f 4 $B/unsigned.apk $B/aligned.apk
[ -f android/release.keystore ] || keytool -genkeypair -keystore android/release.keystore -storepass:env KSPASS -keypass:env KSPASS -alias mib -keyalg RSA -keysize 2048 -validity 10000 -dname "CN=MIB TEST PRO"
apksigner sign --ks android/release.keystore --ks-pass env:KSPASS --out "MIB TEST PRO.apk" $B/aligned.apk
apksigner verify "MIB TEST PRO.apk" && echo "Tayyor: MIB TEST PRO.apk"
