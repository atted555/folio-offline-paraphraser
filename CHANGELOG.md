# Folio changes

## Unreleased

- Add a public roadmap and starter issues for contributors.
- Prepare a debug-signed Android test APK for the next release. The current published release does not include that file.

## 0.3.1

- Preserve negation and auxiliaries in phrases such as “I do not have the ability to dance,” including with a tight word target.
- Protect nested curly quotes, single quotes containing contractions, and words next to accented letters or hyphens.
- Ask before replacing manual edits in more Mac and browser actions. Reapplying an unchanged Mac sample keeps the manual rewrite.
- Keep the original and explain what happened if an automatic rewrite would exceed 30,000 characters.
- Prevent a slow file read from replacing a newer browser import. Clear stale word-limit errors after a valid submission.
- Add regression tests, clearer download instructions and a public issue form for app problems.

## 0.3.0

Introduced word targets, writing checks, sample comparisons, file import and export, a Windows desktop preview and mobile source previews. [Release notes](https://github.com/laxdrip/folio-offline-paraphraser/releases/tag/v0.3.0)
