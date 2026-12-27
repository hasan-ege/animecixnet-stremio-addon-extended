#!/bin/bash
# Eklentiyi Node.js ile birlikte tek bir APK'ya paketler: android/build/animecix-<abi>.apk
# Kullanım: android/build.sh [arm64-v8a|armeabi-v7a|x86_64]
# Gerekenler: JDK 17+, npm, zip, Android SDK (platforms;android-36, build-tools;36.0.0, ndk;27.2.12479018)
set -euo pipefail
cd "$(dirname "$0")"
ROOT=$(cd .. && pwd)
SDK=${ANDROID_HOME:-$HOME/Android/Sdk}
ABI=${1:-arm64-v8a}
TOOLS=$SDK/build-tools/36.0.0
JAR=$SDK/platforms/android-36/android.jar
NDK=$SDK/ndk/27.2.12479018/toolchains/llvm/prebuilt/linux-x86_64
MIN=26
case $ABI in
  arm64-v8a) TRIPLE=aarch64-linux-android; CLANG=aarch64-linux-android$MIN ;;
  armeabi-v7a) TRIPLE=arm-linux-androideabi; CLANG=armv7a-linux-androideabi$MIN ;;
  x86_64) TRIPLE=x86_64-linux-android; CLANG=x86_64-linux-android$MIN ;;
  *) echo "Bilinmeyen ABI: $ABI" >&2; exit 1 ;;
esac

NODE=build/nodejs-mobile
if [ ! -d $NODE ]; then
  mkdir -p build
  curl -fL -o build/node.zip https://github.com/nodejs-mobile/nodejs-mobile/releases/download/v18.20.4/nodejs-mobile-v18.20.4-android.zip
  echo "bd7321eaa1a7602fbe0bb87302df2d79d87835cf4363fbdd17c350dbb485c2af  build/node.zip" | sha256sum -c
  unzip -q build/node.zip -d $NODE.tmp && mv $NODE.tmp $NODE && rm build/node.zip
fi

OUT=build/$ABI
rm -rf "$OUT"
mkdir -p "$OUT"/{app/static,assets,apk/lib/$ABI,classes,gen}

# Eklenti dosyaları tek tek seçilir; .env gibi kişisel dosyalar APK'ya girmesin
cp -r "$ROOT"/{index.js,header.js,package.json,package-lock.json,src,addons} "$OUT/app/"
cp -r "$ROOT/static/images" "$OUT/app/static/"
npm ci --omit=dev --ignore-scripts --no-audit --no-fund --prefix "$OUT/app"
(cd "$OUT/app" && zip -qr ../assets/app.zip .)

cp "$NODE/bin/$ABI/libnode.so" "$NDK/sysroot/usr/lib/$TRIPLE/libc++_shared.so" "$OUT/apk/lib/$ABI/"
"$NDK/bin/$CLANG-clang" -shared -fPIC -O2 -Wall -o "$OUT/apk/lib/$ABI/libbridge.so" jni/bridge.c -L"$OUT/apk/lib/$ABI" -lnode

"$TOOLS/aapt2" compile --dir res -o "$OUT/res.zip"
"$TOOLS/aapt2" link -o "$OUT/raw.apk" -I "$JAR" --manifest AndroidManifest.xml -A "$OUT/assets" --java "$OUT/gen" \
  --min-sdk-version $MIN --target-sdk-version 34 \
  --version-code "$(git rev-list --count HEAD)" \
  --version-name "$(node -p "require('$ROOT/addons/animecix/manifest').version")" "$OUT/res.zip"

javac --release 17 -Xlint:-options -cp "$JAR" -d "$OUT/classes" $(find java "$OUT/gen" -name '*.java')
"$TOOLS/d8" --release --min-api $MIN --lib "$JAR" --output "$OUT/apk" $(find "$OUT/classes" -name '*.class')
(cd "$OUT/apk" && zip -qr ../raw.apk .)

# Güncellemelerin üzerine kurulabilmesi için hep aynı anahtar gerekir
KEY=${KEYSTORE:-$HOME/.android/debug.keystore}
"$TOOLS/zipalign" -f 4 "$OUT/raw.apk" "$OUT/aligned.apk"
"$TOOLS/apksigner" sign --ks "$KEY" --ks-pass "pass:${KEYSTORE_PASS:-android}" --out "build/animecix-$ABI.apk" "$OUT/aligned.apk"
ls -lh "build/animecix-$ABI.apk"
