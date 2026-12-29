# Folio on phones and tablets

These are source previews for developers. They bundle the same editor as the browser download. The mobile wrapper replaces browser export buttons with **Save rewrite as text**. No sign-in or model is required. Test with a fictional passage first.

## Prepare the shared document

From the repository root, run with Node.js 24.

```sh
node mobile/build.js
```

This creates `build/mobile/Folio.html` for Android and `mobile/ios/Folio.swiftpm/Folio.html` for Apple devices. The release’s mobile source ZIP already contains both files.

## Android

Open `mobile/android` in Android Studio. Use JDK 17, Gradle 8.10.2 and Android SDK 35. If the IDE asks for a local Gradle distribution, choose Gradle 8.10.2. From the repository root you can also run `sh mobile/assemble-android-debug.sh`. That script writes `build/Folio-Android-debug.apk`. Gradle downloads build dependencies. The app itself has no internet permission.

Run on a test device with a recent Android System WebView. Choose **Try example**, change modes, and use **Save rewrite as text** to choose a destination. The system document picker controls access. This preview disables screenshots and app backups. Your keyboard and file provider are separate apps.

### Debug APK for sideloading

When a GitHub release includes `Folio-Android-debug.apk`, that file is a **debug-signed test build** for sideloading. It is not a Play Store package, not production-signed, and not a compatibility claim for every phone.

1. Download `Folio-Android-debug.apk` from the release page.
2. Compare its SHA-256 with the value in the release notes.
3. On the phone, allow installs from the browser or file manager you used. Leave other unknown-source settings unchanged.
4. Open the APK, confirm the warning, and install Folio.
5. Turn on airplane mode and try the checks below.

Caveats:

- Android will say the installer is unknown because the APK uses the debug key, not a store key.
- Debug builds can be replaced by a later debug build with the same package name `org.folio.offline`. Uninstall first if the signatures differ.
- The preview disables screenshots. Use a fictional draft.
- If you do not want to sideload, use the [live demo](https://laxdrip.github.io/folio-offline-paraphraser/) or the offline HTML file.

Until a release lists that APK, build it locally or use the browser editor.

## iPhone and iPad

Open `mobile/ios/Folio.swiftpm` in Xcode on a Mac. The preview targets iOS 17 or later. Select a simulator for a first run. Installation on your own device requires your own signing team and unique bundle ID. Keep personal signing settings out of public commits.

If you prefer a standard Xcode project, create a SwiftUI app, remove the generated app entry point and content view, then add `Folio.swift` and `Folio.html` to the application target. Confirm that the HTML file is in Copy Bundle Resources. The code uses a nonpersistent WebKit data store.

## What to check on a device

- Switch to airplane mode and start Folio. Select **Try example** and confirm that Natural mode returns 21 words.
- Set a target of 10 words. Check that Folio reports the remaining excess and keeps the last sentence.
- Open **My voice**, add two fictional paragraphs and verify the comparison in the style profile.
- Save a rewrite, open it as text, and confirm there is no sample inside. Choose a local folder when you want to avoid cloud storage.
- Choose **Clear all**, quit and reopen. The editor should be empty.

The build workflow assembles an Android debug package and compiles the Swift source for the iOS simulator. It does not test touch interactions, store installation, keyboard privacy or system file pickers on real phones. Avoid sensitive drafts during testing. Save before leaving the app because the OS can discard the session.
