#!/bin/bash
# Fabrique Ramure.apk : bash android.sh cle.jks mot-de-passe. Il faut aapt, dalvik-exchange, zipalign, apksigner et un JDK.
# La clé signe toutes les versions : sans elle, une nouvelle version ne peut plus remplacer l'ancienne.
set -e
cd "$(dirname "$0")"; J=${ANDROID_JAR:-/usr/lib/android-sdk/platforms/android-23/android.jar}; O=out/android; V=$(node -p "require('./app/package.json').version")
C=$(node -p "'$V'.split('.').reduce((a,b)=>a*1000+ +b,0)"); rm -rf $O; mkdir -p $O/classes $O/gen $O/assets; cp -r web $O/assets/web; rm -f $O/assets/web/sw.js $O/assets/web/manifest.webmanifest
aapt package -f -m -J $O/gen -M android/AndroidManifest.xml -S android/res -I $J -A $O/assets -F $O/a.apk --min-sdk-version 26 --target-sdk-version 34 --version-code $C --version-name $V
javac -nowarn -Xlint:-options -source 8 -target 8 -bootclasspath $J -d $O/classes $(find android/src $O/gen -name '*.java') 2>&1 | grep -v "^Picked\|^Note" || true
dalvik-exchange --dex --min-sdk-version=26 --output=$O/classes.dex $O/classes
(cd $O && aapt add a.apk classes.dex >/dev/null); zipalign -f 4 $O/a.apk $O/b.apk
apksigner sign --ks "$1" --ks-pass "pass:$2" --out Ramure.apk $O/b.apk; rm -f Ramure.apk.idsig; apksigner verify --verbose Ramure.apk | grep -i "^verif"; ls -l Ramure.apk
