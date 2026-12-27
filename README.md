# Folio for Mac

Folio is an offline English editor that lives in the macOS menu bar. Paste a paragraph, compare the highlighted edits with your original, and keep the changes that sound like you.

[Download for Apple silicon](https://github.com/laxdrip/folio-mac/releases/latest/download/Folio-Mac.zip) · [Release notes](https://github.com/laxdrip/folio-mac/releases/latest) · [Build from source](#build-from-source) · [Report an issue](https://github.com/laxdrip/folio-mac/issues/new)

## Try the same sentence three ways

Select **Try example** in the empty panel. Here’s how Folio edits the first sentence.

| Mode | Wording |
| --- | --- |
| Original | In today’s fast-paced world, it is important to note that we do not need to utilize every new tool. |
| Light | In today’s fast-paced world, it is important to note that we do not need to use every new tool. |
| Natural | We do not need to use every new tool. |
| Casual | We don't need to use every new tool. |

Folio applies a set of [English wording rules](src/wording.js) through JavaScriptCore. The interface uses AppKit. No AI model, account or network connection is required.

## Get started

The packaged app runs on **Apple silicon with macOS 14 or later**. It is signed locally and has no Apple notarization. If macOS blocks the download, you can [build the app yourself](#build-from-source).

1. Unzip **Folio-Mac.zip**, move **Folio.app** into Applications and open it. Look for the pencil in your menu bar. If the bar is hidden, move your pointer to the top of the display.
2. Click **Paste** to replace the original, or use **⌘V** in the top field. Folio accepts up to 30,000 characters.
3. Pick a mode. Orange highlights show what changed in the original. Green highlights show the replacements.
4. Use **Review edits** to keep individual phrases. You can also type directly in the rewrite box. Copy manual edits before changing the source, sample or mode, as these actions regenerate the rewrite.
5. Click **Copy rewrite** or press **⌘Return**. Click outside the panel to hide it and click the pencil to bring it back.

## Your voice and privacy

**My voice** takes an optional sample of up to 4,000 characters. It checks a small set of spelling and contraction preferences. For example, a sample containing “colour” can steer “color” toward that spelling. Casual mode favors contractions.

- Folio holds your draft and sample in memory. Closing the panel hides them. **Clear draft** clears both editing fields. **Clear all** also removes your writing sample. Quitting discards the session.
- Folio reads the clipboard when you paste. Copying replaces the clipboard contents. System clipboard history, synced clipboards and third-party clipboard managers operate separately.
- Check each change for meaning. The rules skip many common quotations, numbers, links and code spans, but unusual formats can slip through. Folio cannot determine who wrote a passage or predict a detector score.

## Can Folio tell whether AI wrote a passage?

The released app only edits wording. The [offline authorship experiment](experiments/authorship) contains source for a small classifier that could learn from labeled examples. It is disabled, untrained and excluded from the app. It has no access to your draft.

## Build from source

Use a Mac with the Xcode command line tools and a macOS 15 or newer SDK. From the repository root, run

```sh
sh build.sh
```

The script compiles for the current Mac, applies an ad hoc signature, verifies it, runs five native engine tests and creates `build/Folio-Mac.zip`. It prints the temporary build directory. To run the optional panel tests from that directory, use `Folio.app/Contents/MacOS/Folio --ui-test` in a logged-in desktop session.

Run the wording tests and the checks that keep the classifier disabled with Node.js 24 on macOS or Linux.

```sh
node --test tests/wording.test.js tests/authorship-off.test.js
```

## Found a bad edit?

[Open an issue](https://github.com/laxdrip/folio-mac/issues/new) with a short, fictional sentence, the selected mode, the actual rewrite and the result you expected. Leave private drafts, names and screenshots of personal writing out of public reports.

## License

Folio is available under the [MIT License](LICENSE). Copyright © 2026 laxdrip.
