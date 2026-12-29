# Folio roadmap

This is the near-term plan for a small, MIT-licensed offline editor. Dates are omitted on purpose. Folio stays free. It does not add accounts, tracking, analytics, network calls or a model download.

## Now

- **Wording rules.** Add common English substitutions only when a regression test shows the new rewrite and a nearby sentence that should stay unchanged. Quotes, links, code and hyphenated words stay protected.
- **Accessibility.** Keyboard access, visible focus, readable contrast, VoiceOver labels on Mac, and screen-reader names in the browser editor.
- **Mac install.** Keep the current first-open instructions. A notarized build needs a paid Apple Developer ID, which this project does not have yet.
- **Android test build.** CI already assembles a debug APK. The next release can attach `Folio-Android-debug.apk` for sideloading. That file is debug-signed, not a Play Store package, and not a phone compatibility claim.
- **Windows polish.** Keep the desktop preview usable: extract-and-run layout, WebView2 requirement, and the offline editor.

## How to help

Read [CONTRIBUTING.md](CONTRIBUTING.md). Start with a [good first issue](https://github.com/laxdrip/folio-offline-paraphraser/issues?q=is%3Aissue+is%3Aopen+label%3A%22good+first+issue%22) or a fictional wording report. Keep private drafts out of public issues.
