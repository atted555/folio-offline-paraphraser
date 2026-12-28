#!/bin/sh
set -eu
cd "$(dirname "$0")"
stage=$(mktemp -d /private/tmp/folio-build.XXXXXXXX)
app="$stage/Folio.app"
echo "$stage"
mkdir -p "$app/Contents/MacOS" "$app/Contents/Resources"
cp src/Info.plist "$app/Contents/"
cp src/wording.js "$app/Contents/Resources/"
cp LICENSE "$app/Contents/Resources/LICENSE.txt"
xcrun --sdk macosx clang -arch arm64 -arch x86_64 -Os -fobjc-arc -mmacosx-version-min=14.0 -framework AppKit -framework JavaScriptCore -framework QuartzCore -framework Carbon -framework UniformTypeIdentifiers src/main.m -o "$app/Contents/MacOS/Folio"
/usr/bin/codesign --force --sign - --timestamp=none "$app"
/usr/bin/lipo "$app/Contents/MacOS/Folio" -verify_arch arm64 x86_64
/usr/bin/codesign --verify --all-architectures --strict "$app"
"$app/Contents/MacOS/Folio" --self-test
mkdir -p build
( cd "$stage"; /usr/bin/zip -X -q -r Folio-Mac.zip Folio.app )
unzip -p "$stage/Folio-Mac.zip" Folio.app/Contents/Resources/LICENSE.txt | cmp - LICENSE
cp "$stage/Folio-Mac.zip" build/Folio-Mac.zip
echo 'Created build/Folio-Mac.zip'
