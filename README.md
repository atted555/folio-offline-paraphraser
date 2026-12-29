# Folio · Free offline paraphraser for Mac, Windows and the web

Rewrite English sentences, trim a draft to a word limit and keep the changes that sound like you. Folio runs on your device with no account, subscription, model download or draft upload.

**[Try Folio in your browser](https://laxdrip.github.io/folio-offline-paraphraser/)** · **[Download Folio](https://github.com/laxdrip/folio-offline-paraphraser/releases/latest)** · [Watch the 19-second demo](docs/folio.gif) · [Report an edit](https://github.com/laxdrip/folio-offline-paraphraser/issues/new?template=bad-edit.yml) · [What changed](CHANGELOG.md) · [MIT license](LICENSE)

> **Try it in 30 seconds.** Open the [live demo](https://laxdrip.github.io/folio-offline-paraphraser/) on a phone or computer and click **Try example**. Choose **Edits** and uncheck a suggestion to put your words back. For offline use, save the [single HTML file](https://github.com/laxdrip/folio-offline-paraphraser/releases/latest/download/Folio-Offline.html) and open it locally. You can turn Wi-Fi off after that download.

<p align="center">
  <img src="docs/folio.gif" width="420" alt="The built-in example switches from Light to Natural to Casual. Writing check locates a lead-in and a wordy phrase, then compares both versions.">
</p>

| Original | Folio in Natural mode |
| --- | --- |
| It is important to note that the dog ate my homework. | The dog ate my homework. |
| We will commence filming prior to sunrise. | We will start filming before sunrise. |

Folio offers specific edits you can review. It cannot tell whether a person or AI wrote your draft or promise a different detector score.

## Download

| Device | File | How to use it |
| --- | --- | --- |
| Phone, tablet or computer browser | [Live demo](https://laxdrip.github.io/folio-offline-paraphraser/) | Open the page and tap **Try example**. The draft stays in the tab. Use this when you want to try Folio immediately. |
| Windows, Mac, Linux or Chromebook | [Offline browser file](https://github.com/laxdrip/folio-offline-paraphraser/releases/latest/download/Folio-Offline.html) | Save the HTML file and open it locally in a modern browser. No server or install needed. Tested in Chrome and Edge on Windows. |
| Mac with Apple silicon or Intel, macOS 14+ | [Mac menu bar app](https://github.com/laxdrip/folio-offline-paraphraser/releases/latest/download/Folio-Mac.zip) | Unzip, move Folio to Applications and click the pencil. Press **Control + Option + F** to toggle the panel when the shortcut is available. |
| Windows x64 | [Windows desktop preview](https://github.com/laxdrip/folio-offline-paraphraser/releases/latest/download/Folio-Windows-x64.zip) | Extract the entire ZIP into its own folder and open Folio.exe. Keep the DLLs beside the app. Requires .NET Framework 4.8 and Microsoft Edge WebView2 Runtime. **Ctrl + Alt + F** brings the window forward when available. |
| Android | [Mobile source preview](mobile/README.md) and, from the next release, `Folio-Android-debug.apk` | Debug test build for sideloading only. Not a Play Store package. Until that file is on a release, use the [live demo](https://laxdrip.github.io/folio-offline-paraphraser/) or [build from source](mobile/README.md). |
| iPhone or iPad | [Mobile source preview](mobile/README.md) | For developers with Xcode. No store install or phone compatibility claim yet. |

The Mac build is signed locally and has no Apple notarization. The Windows preview has no publisher signature. If system policy blocks an app, use the offline HTML file or [build from source](#build-from-source). Never turn off system protections to install Folio.

The Android file, when a release includes it, is a debug-signed test APK named `Folio-Android-debug.apk`. It is for sideloading on a device you control. Android will warn that the installer is unknown. Compare the SHA-256 in the release notes before you open it. Folio does not request internet permission. This is not a store listing, and it is not a substitute for the browser editor if you do not want to sideload.

### First time opening Folio on Mac?

macOS may say Apple could not verify that Folio is free of malware, or that the developer cannot be verified. Folio is free and open-source. The Mac app is signed on the build machine without a paid Apple Developer ID or Apple notarization, so Gatekeeper shows that warning. It is not malware. You can inspect the source in this repository or [check the SHA-256](#common-questions) of the download.

**System Settings (macOS 14 and 15, no Terminal needed)**

1. Unzip `Folio-Mac.zip`, drag `Folio.app` into **Applications**, and double-click it once.
2. When macOS shows the warning, click **Done**. Do not click **Move to Trash**.
3. Open **System Settings → Privacy & Security**, scroll down to **Security**, click **Open Anyway** next to Folio, and confirm with Touch ID or your password.

**Terminal one-liner**

```sh
xattr -dr com.apple.quarantine /Applications/Folio.app
```

Then open Folio from Applications. Do not disable macOS system protections globally. [Folio-Offline.html](https://github.com/laxdrip/folio-offline-paraphraser/releases/latest/download/Folio-Offline.html) or building from source with `sh build.sh` avoids the popup completely.

## See a real rewrite

Choose **Try example** in an empty editor. The full example goes from 35 words to 21 in Natural mode. Here’s what happens to the first sentence.

| Mode | Result |
| --- | --- |
| Original | In today’s fast-paced world, it is important to note that we do not need to utilize every new tool. |
| Light | In today’s fast-paced world, it is important to note that we do not need to use every new tool. |
| Natural | We do not need to use every new tool. |
| Casual | We don't need to use every new tool. |

<p align="center">
  <img src="docs/natural.png" width="41%" alt="Folio shortens the sample in four highlighted edits.">
  <img src="docs/tools.png" width="41%" alt="Mac writing tools showing a 22-word limit, a style profile and export controls.">
</p>

## Try a word limit

Paste “We are able to provide assistance to students.” Choose **Natural**, set the limit to **4** and select **Apply**. The rewrite becomes “We can help students.” On Mac, the word limit is under **Tools**.

If a target is too tight, Folio reports how many words remain above the limit. It never slices off the end of the draft. The limit adds extra phrase substitutions. Read each one before accepting it.

## Review and adjust

- **Review edits** on Mac or **Edits** in the browser lets you keep or reject each suggested change. You can type your own rewrite. Copy or save manual edits before changing the draft, mode, samples or target, since these actions can rebuild the rewrite.
- **Writing check** flags long sentences, repeated openings, overused words and broad claims. On Mac choose **Check** (⇧⌘K), **Next** and **Go to text**. In the browser, select a note to highlight it.
- **My voice** takes multiple example paragraphs separated by blank lines, up to 4,000 characters total. Spelling and contraction preferences can change a rewrite. Casual favors contractions. The other style measures are for review.
- **Style profile** compares sentence length, long words, transitions and punctuation. The approximate US grade uses Flesch–Kincaid with estimated syllables. It appears for passages with at least 30 English words and two sentences. Short samples, abbreviations and technical terms can distort the estimate.
- **Files** accepts UTF-8 plain text and Markdown up to 30,000 characters. Export saves just the rewrite. Markdown is treated as text and formatting may change. Mac file controls and themes live in **Tools**.

## Common questions

**What if I do not see a rewrite?** Folio keeps your original when none of the rules apply. Check that Natural or Casual is selected. Try the built-in example with the word limit removed.

**Which download should I use?** The browser file works on all four desktop platforms listed above. Choose the Mac app for the menu bar or the Windows preview for a separate desktop window. If a system shortcut is already in use, open the app directly.

**How do I update?** Export your rewrite and save your original first. Download the latest file, close the old version and open the new one. Folio has no background updater.

**Can I verify a download?** Compare the SHA-256 value in the release notes with the value for your file. In the folder containing the download, run `shasum -a 256 Folio-Mac.zip` on macOS or `Get-FileHash .\Folio-Windows-x64.zip -Algorithm SHA256` in Windows PowerShell.

## Privacy and limits

Folio uses [local writing rules](src/wording.js). It covers common wording, grammar, spacing and typo patterns. Suggestions can change meaning, especially in quotes, technical prose or unusual punctuation. The editor limits each pass to 240 edits and 80 review notes.

The [authorship experiment](experiments/authorship) is disabled and untrained. None of the distributed apps include it.

Folio keeps the draft in memory. Hiding the Mac panel leaves it open. **Clear all** clears the draft, rewrite, samples and word target. Save work before quitting or refreshing. Clipboard history, keyboards, browser extensions, system backups and exported files are separate. The apps contain no analytics or ad scripts.

## Build from source

Use Node.js 24 to build the single HTML file and run the automated tests. No npm dependencies are needed.

```sh
node build-web.js
node --test tests/*.test.js
```

Open `build/Folio-Offline.html`. Browser unit tests use a simulated interface. The [GitHub workflow](.github/workflows/checks.yml) also opens the local file in Chrome and Edge on Windows. Pushes to `main` publish the same editor to the [live demo](https://laxdrip.github.io/folio-offline-paraphraser/) through [GitHub Pages](.github/workflows/pages.yml).

**Mac** · Use Xcode command line tools with a macOS 15 or newer SDK. Run `sh build.sh` to compile and verify both architectures, run the engine checks and create `build/Folio-Mac.zip`. Run `Folio.app/Contents/MacOS/Folio --ui-test` in the printed build folder in a desktop session to exercise the panel with fictional text.

**Windows** · From the repository root run `pwsh -File windows/build.ps1` on Windows x64 with a .NET SDK, .NET Framework 4.8 development tools and the WebView2 Runtime. The build restores the pinned WebView2 SDK, embeds the HTML editor, opens a temporary test window and creates `build/Folio-Windows-x64.zip`. Building requires internet access for dependencies. The installed editor works offline.

**Mobile** · See [the mobile build guide](mobile/README.md). From the repository root, `sh mobile/assemble-android-debug.sh` writes `build/Folio-Android-debug.apk` when JDK 17, Gradle 8.10.2 and Android SDK 35 are available. That APK is a debug test build.

## Roadmap

Near-term work, kept small enough for a solo maintainer and new contributors:

- Add wording rules with a regression test and a nearby sentence that should stay unchanged.
- Improve accessibility: keyboard use, visible focus, contrast, VoiceOver labels and screen-reader names.
- Make the Mac install easier. Notarization can wait until a paid Apple Developer ID is available.
- Attach an installable Android debug APK to the next release for sideload testing.
- Polish the Windows preview.

Folio stays free, offline, and free of accounts, tracking and network calls. Details live in [ROADMAP.md](ROADMAP.md). Small starter tasks are listed in [CONTRIBUTING.md](CONTRIBUTING.md) and as [good first issues](https://github.com/laxdrip/folio-offline-paraphraser/issues?q=is%3Aissue+is%3Aopen+label%3A%22good+first+issue%22).

## Contributing

[Read the contributor guide](CONTRIBUTING.md) for tests and privacy checks. [Report an app problem](https://github.com/laxdrip/folio-offline-paraphraser/issues/new?template=app-problem.yml) if a file, window or control does not work.

[Report an edit](https://github.com/laxdrip/folio-offline-paraphraser/issues/new?template=bad-edit.yml) with a short, fictional sentence and the result you expected. Issues are public. Keep real drafts, names and identifying screenshots out of them. For a wording fix, add a regression test for the affected phrase and check that quotes and links remain intact.

Folio is available under the [MIT license](LICENSE). The Windows ZIP includes separate WebView2 redistributable terms.
