'use strict';
// Manual developer checks only. These invented patterns test mechanics, not accuracy.
const assert = require('node:assert/strict');
const api = require('./index.js');

function fixture(i, label) {
  const phrase = label === 'human'
    ? "We didn't go far, but I brought the map. Did you bring the bag?"
    : 'The expedition continued along the elevated pathway toward several magnificent destinations.';
  // Alphabetic suffix keeps these synthetic fixtures distinct after normalization.
  const suffix = String.fromCharCode(97 + i % 26, 97 + Math.floor(i / 26));
  return { text: (phrase + ' ').repeat(11) + 'Route ' + suffix + '.',
    group: 'batch-' + Math.floor(i / 2), label };
}

function run() {
  const rows = Array.from({ length: 60 }, (_, i) => fixture(i, i % 2 ? 'ai' : 'human'));
  const train = rows.slice(0, 40), heldOut = rows.slice(40);
  const check = api.fit(train, heldOut);
  assert.equal(check.predict('Just a few words.').label, 'inconclusive');
  assert.equal(check.predict('x'.repeat(30001)).label, 'inconclusive');
  for (const label of ['human', 'ai']) {
    assert.equal(check.predict(fixture(70, label).text).label, label);
    assert.equal(check.report[label].total, 10);
    assert.equal(check.report[label].correct, 10);
    assert.equal(check.report[label].wrong, 0);
  }
  assert.equal(check.report.coverage, 1);
  assert.equal(check.report.byLength.short.falsePositiveRateAmongDecisions, 0);
  assert.equal(check.report.byLength.long.coverage, null);
  // No separation between classes should give undecided results.
  const neutral = rows.map((row, i) => ({ ...fixture(i, 'human'), label: row.label }));
  const unsure = api.fit(neutral.slice(0, 40), neutral.slice(40));
  assert.equal(unsure.report.coverage, 0);
  assert.equal(unsure.report.accuracyAmongDecisions, null);
  assert.equal(unsure.report.falsePositiveRateAmongDecisions, null);
  assert.equal(unsure.report.abstentions.weakSignal, 20);
  assert.equal(unsure.predict(fixture(70, 'human').text).label, 'inconclusive');
  assert.throws(() => api.fit(train, [{ ...heldOut[0], group: train[0].group }, ...heldOut.slice(1)]), /group overlap/);
  assert.throws(() => api.fit(train, [{ ...heldOut[0], text: train[0].text.toUpperCase() }, ...heldOut.slice(1)]), /duplicate/);
  assert.throws(() => api.fit(train.slice(0, 2), heldOut), /groups/);
  assert.throws(() => api.fit(train.filter(r => r.label === 'ai'), heldOut), /groups/);
  assert.throws(() => api.fit([{ ...train[0], label: 'mixed' }, ...train.slice(1)], heldOut), /label/);
  console.log('Synthetic mechanics checks passed. No real-world accuracy estimate.');
}

if (require.main === module) {
  if (api.enabled) run();
  else console.log('Authorship experiment disabled.');
}
