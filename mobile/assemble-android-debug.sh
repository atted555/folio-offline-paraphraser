#!/bin/sh
# Build a debug-signed Folio APK for sideload testing. Not a Play Store package.
set -eu
root=$(CDPATH= cd -- "$(dirname "$0")/.." && pwd)
cd "$root"
node mobile/build.js

if [ -n "${JAVA_HOME_17_X64:-}" ] && [ -z "${JAVA_HOME:-}" ]; then
  JAVA_HOME=$JAVA_HOME_17_X64
  export JAVA_HOME
fi

gradle_bin=
if [ -x "$root/mobile/android/gradlew" ]; then
  gradle_bin="$root/mobile/android/gradlew"
else
  bootstrap=${RUNNER_TEMP:-"$root/build/gradle-bootstrap"}
  mkdir -p "$bootstrap"
  cd "$bootstrap"
  touch settings.gradle build.gradle
  gradle wrapper --gradle-version 8.10.2 --no-daemon
  gradle_bin="$bootstrap/gradlew"
  cd "$root"
fi

attempt=1
max=4
while :; do
  if "$gradle_bin" -p "$root/mobile/android" :app:assembleDebug --no-daemon --stacktrace; then
    break
  fi
  if [ "$attempt" -ge "$max" ]; then
    echo "Android debug build failed after $max attempts." >&2
    exit 1
  fi
  delay=$((attempt * 20))
  echo "Android debug build failed (attempt $attempt/$max). Retrying in ${delay}s, including Maven Central 429 responses." >&2
  sleep "$delay"
  attempt=$((attempt + 1))
done

apk="$root/mobile/android/app/build/outputs/apk/debug/app-debug.apk"
test -s "$apk"
unzip -p "$apk" assets/Folio.html | cmp - "$root/build/mobile/Folio.html"
mkdir -p "$root/build"
cp "$apk" "$root/build/Folio-Android-debug.apk"
echo "Created build/Folio-Android-debug.apk (debug-signed test build for sideloading)"
