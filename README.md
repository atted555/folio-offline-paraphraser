# Folio

Folio is a free, offline editor for English writing. It highlights wordy phrases and repeated openings, then lets you keep or skip each suggested change. Your draft stays on your device. No account, subscription or AI model required.

## Download Folio 0.2

| Device | Download | Open it |
| --- | --- | --- |
| Apple silicon Mac with macOS 14 or later | [Folio-Mac-0.2.zip](https://github.com/laxdrip/folio-mac/releases/download/v0.2.0/Folio-Mac-0.2.zip) | Unzip, move **Folio.app** to Applications and click the pencil in the menu bar. |
| Windows, Linux, Chromebook or Mac | [Folio-Offline.html](https://github.com/laxdrip/folio-mac/releases/download/v0.2.0/Folio-Offline.html) | Save the file and open it in a modern desktop browser. It works offline. |

The Mac app has a local signature and no Apple notarization. If macOS blocks it, use the browser file or [build from source](#build-from-source). On a managed device, local files may be restricted. There is no native Windows, iOS or Android app in this release.

[Release notes and checksums](https://github.com/laxdrip/folio-mac/releases/tag/v0.2.0) · [Source code](https://github.com/laxdrip/folio-mac/tree/v0.2.0) · [Report a bad edit](https://github.com/laxdrip/folio-mac/issues/new?template=bad-edit.yml)

## See what changes

Choose **Try example** with an empty draft and switch between modes. The first sentence changes like this.

| Mode | Text |
| --- | --- |
| Original | In today’s fast-paced world, it is important to note that we do not need to utilize every new tool. |
| Light | In today’s fast-paced world, it is important to note that we do not need to use every new tool. |
| Natural | We do not need to use every new tool. |
| Casual | We don't need to use every new tool. |

### Review your writing

1. Paste up to 30,000 characters. Choose **Light**, **Natural** or **Casual**. The original stays visible.
2. On Mac, choose **Check** (⇧⌘K), then **Next** and **Go to text**. In the browser, click a note below the editors. Switch between **Original** and **Rewrite** to compare word counts and sentence length.
3. Use **Review edits** on Mac or **Edits** in the browser to keep individual phrases. You can also type directly in the rewrite.
4. Choose **Copy rewrite** (⌘Return on Mac) or **Save .txt** in the browser. Save any manual changes before you switch modes, change the original or apply a new sample. These actions regenerate the rewrite.

**My voice** takes an optional sample of up to 4,000 characters to guide spelling and contractions. A sample containing “colour” can steer “color” toward that spelling. The panel also compares average sentence length.

### What the checks mean

Folio uses [English wording rules](src/wording.js). It can flag long introductions, broad claims, three consecutive sentences with the same two-word opening, and sentences of 32 words or more. The review displays up to 80 notes. Counts are estimates. Check each suggestion for meaning, especially around quotations and technical text.

Folio cannot tell who wrote a passage, predict a detector score or verify facts. The [authorship experiment](experiments/authorship) is disabled, untrained and excluded from both downloads.

### Privacy

- The editor keeps drafts in memory. Hiding the Mac panel leaves the draft open. **Clear draft** removes the draft and rewrite. **Clear all** removes your writing sample too.
- Folio has no draft upload, tracking or clipboard monitoring. Copying a rewrite replaces your clipboard. Clipboard managers, browser extensions and synced clipboards operate independently.
- Save work you want to keep before quitting, refreshing or closing the tab. Clearing the editor leaves downloaded files and clipboard history alone.

## Build from source

For the browser file, use Node.js 24 from the repository root. The second command runs the wording, simulated browser and isolation tests.

```sh
node build-web.js
node --test tests/*.test.js
```

Open `build/Folio-Offline.html`. The build bundles the editor, the wording rules and the MIT license in one file.

The Windows checks use ChromeDriver and EdgeDriver to open the built HTML file from disk in a fresh browser session. To reproduce them on a Windows test machine, point `CHROMEWEBDRIVER` and `EDGEWEBDRIVER` at the directories containing the matching drivers. After building the HTML file, run

```powershell
node tests/windows-browser.js chrome
node tests/windows-browser.js edge
```

For the Mac app, use the Xcode command line tools and a macOS 15 or newer SDK.

```sh
sh build.sh
```

The script compiles for the current Mac, applies and verifies an ad hoc signature, runs eight native engine checks and writes `build/Folio-Mac.zip`. To run the optional panel tests, change to the temporary directory printed by the build and run `Folio.app/Contents/MacOS/Folio --ui-test` in a logged-in desktop session.

## Contribute

[Report a bad edit](https://github.com/laxdrip/folio-mac/issues/new?template=bad-edit.yml) with a short, invented sentence. Public issues are visible to everyone. Keep personal details, real drafts, screenshots and private links out of reports. For a wording fix, add a fictional example to [the tests](tests/wording.test.js) and check all three modes.

Folio is free to use, share and modify under the [MIT License](LICENSE).
