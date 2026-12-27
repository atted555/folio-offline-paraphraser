# Offline authorship experiment

**Disabled · source only · no trained weights or accuracy results**

The menu bar app never loads this code. Opening Folio, pasting a draft, choosing a rewrite or running the normal build cannot start a classifier. The [entry point](index.js) exports only a frozen `{ enabled: false }` object. No preference or environment variable switches it on.

The code is a small supervised classifier for English prose. It needs labeled examples before it can learn anything. This repository contains no corpus, weights, background task, network client or model download. There is no connection to Folio’s drafts, clipboard or **My voice** sample.

## What it would measure

[The classifier](classifier.js) fits a class-balanced logistic regression on 14 measurements. These include sentence length and variation, repeated openings, word length, vocabulary diversity in 50-word windows, punctuation, contractions and function words. Training computes the means and scales used for normalization. It learns a weight for each feature from the labels. The holdout contributes only to the report.

A prediction can be `human`, `ai` or `inconclusive`. The first two labels mean similarity to one group of examples. A label cannot establish who wrote a passage. The classifier abstains for fewer than 100 recognized words or four sentences, more than 30,000 UTF-16 code units, a high share of unsupported letters or a weak signal. The cutoff of 1 in absolute logit units is provisional. No score is presented as a probability or percentage of AI-written words.

Use only English prose. The alphabet check cannot identify languages. Mixed or edited drafts, formulaic genres, unfamiliar writing styles and new generators can produce misleading results. Never use this to accuse, grade or penalize a writer.

## Check that it stays off

From the repository root with Node.js 24, run

```sh
node --test tests/authorship-off.test.js
```

These checks evaluate the locked entry point with a stub that rejects any attempt to load code, parse the remaining source without executing it, and check the editor’s build inputs. They do not measure accuracy.

## Development contract

For a future experiment, work in a separate offline copy. Enabling requires editing the source constant in `index.js`. Keep it false in the repository. The optional `verify-enabled.js` is a manual test with deliberately artificial contrasts. It exercises fitting, abstention and rejection of leaked examples only in an enabled copy. A pass says nothing about real writing.

In an enabled copy, `fit(training, holdout)` takes two arrays and returns `{ predict, report }`. Each row has three fields.

| Field | Meaning |
| --- | --- |
| `text` | A single passage with known provenance, used with permission |
| `label` | Exactly `human` or `ai` |
| `group` | A nonempty, anonymous string shared by related passages |

Keep real examples outside the repository and cloud-synced folders. The module works on in-memory values. It never reads files or saves weights. The returned predictor retains numeric parameters and aggregate counts. The caller controls the original arrays and their lifetime.

1. Match both classes by topic, length, genre and editing conditions. Assign related authors, prompts, revisions and source documents to one group before splitting. Keep mixed or uncertain examples separate.
2. Reserve independent groups for evaluation. The code rejects overlapping groups and repeated normalized token sequences. It cannot identify all paraphrases. Each class needs at least ten training groups and five holdout groups. These are input checks only. Each split accepts at most 2,000 passages.
3. Inspect `report.human.wrong` for human passages labeled AI and `report.ai.wrong` for the reverse. Each row also records `total`, `correct` and `inconclusive`. Coverage is the fraction of all holdout passages that received a class label. Report errors and abstentions together, including differences across genres and writer groups.
4. Evaluate any changes to the cutoff on separate development data. Reserve a fresh, untouched test set for claims about performance. Compare against simpler baselines before considering any app integration.

## Version 0.2 evaluation changes

The source now records coverage, accuracy among decisions, and false positives and false negatives among decisions, both overall and by length. The bands cover 100–199, 200–499 and 500+ recognized words. An empty denominator returns `null`. A false positive means a known human passage was assigned the AI label. Read the count of undecided passages alongside each error rate.

The source also declines a prediction when three or more varying features exceed four training standard deviations from their means. This provisional rule is unvalidated. The report counts these separately from weak signals. No classifier was run, no trained weights are supplied and no accuracy is claimed.
