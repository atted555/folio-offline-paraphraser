# Contributing to Folio

Start with a fictional sentence and a small change. A useful bug report can be as short as “In Natural mode with no target, ‘I do not have the ability to dance’ should keep the negative wording.”

See the [roadmap](ROADMAP.md) for near-term goals. New contributors can start with a [good first issue](https://github.com/laxdrip/folio-offline-paraphraser/issues?q=is%3Aissue+is%3Aopen+label%3A%22good+first+issue%22). Those tasks name the files to touch, the acceptance checks and how to test.

Starter tasks:

- [Fix receive typo variants](https://github.com/laxdrip/folio-offline-paraphraser/issues/4)
- [Cover should of went](https://github.com/laxdrip/folio-offline-paraphraser/issues/5)
- [Add owing to → because of](https://github.com/laxdrip/folio-offline-paraphraser/issues/6)
- [Raise contrast of unselected mode tabs](https://github.com/laxdrip/folio-offline-paraphraser/issues/7)
- [Add VoiceOver labels to Mac segmented controls](https://github.com/laxdrip/folio-offline-paraphraser/issues/8)
- [Add a skip link to the original draft](https://github.com/laxdrip/folio-offline-paraphraser/issues/9)

## Pick the right place

- [Report an incorrect rewrite](https://github.com/laxdrip/folio-offline-paraphraser/issues/new?template=bad-edit.yml) with the mode, word limit and expected result.
- [Report an app problem](https://github.com/laxdrip/folio-offline-paraphraser/issues/new?template=app-problem.yml) with steps someone else can repeat.
- Keep private drafts, names, emails, screenshots of your desktop, account tokens and full file paths out of public issues and pull requests.

## Run the shared tests

Use Node.js 24. There is no package installation step.

```sh
node build-web.js
node --test tests/*.test.js
```

`node mobile/build.js` also rebuilds the offline editor, then writes the mobile HTML files.

Open `build/Folio-Offline.html` locally. Try the built-in example, reject one edit, type your own ending and cancel a mode change. Confirm that the ending survives. Test with Wi-Fi off and a narrow window.

## Change a rule

1. Add a failing example to `tests/paraphraser.test.js` or `tests/wording.test.js`. Include a similar sentence that should stay unchanged.
2. Change `src/wording.js`. Keep UTF-16 ranges relative to the original. Check alternatives with a word limit, a negative, a quotation and an emoji.
3. Exercise the editor with a fictional draft. Keep suggestions individually reversible. Add a browser regression test for interface changes.
4. Run the tests again. For native changes, follow the [build instructions](README.md#build-from-source) and list the platforms you actually tested.

Keep generated binaries, samples and personal signing settings out of commits. Folio works without accounts, network calls, tracking or a model. The experimental directory stays separate from the shipping editor.
