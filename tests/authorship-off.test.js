'use strict';
// These checks never import the classifier, fit weights or score a passage.
const test = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { join } = require('node:path');
const { Script, runInNewContext } = require('node:vm');

const root = join(__dirname, '..');
const read = path => readFileSync(join(root, path), 'utf8');
const dir = 'experiments/authorship/';

test('the public entry point is locked and cannot load anything', () => {
  const loads = [];
  const mod = { exports: {} };
  runInNewContext(read(dir + 'index.js'), {
    module: mod,
    require(id) { loads.push(id); throw new Error('Unexpected module load'); }
  }, { timeout: 1000 });
  assert.deepEqual(loads, []);
  assert.deepEqual(Object.keys(mod.exports), ['enabled']);
  assert.equal(mod.exports.enabled, false);
  assert.ok(Object.isFrozen(mod.exports));
});

test('the experiment is absent from the menu bar and its package inputs', () => {
  for (const file of ['src/main.m', 'src/wording.js', 'build.sh']) {
    assert.doesNotMatch(read(file), /experiments\/|authorship|classifier\.js/i);
  }
  const resources = read('build.sh').split('\n').filter(s => /^cp .*Contents\/Resources/.test(s));
  assert.deepEqual(resources, [
    'cp src/wording.js "$app/Contents/Resources/"',
    'cp LICENSE "$app/Contents/Resources/LICENSE.txt"'
  ]);
});

test('classifier source parses and has no external services or file access', () => {
  const code = read(dir + 'classifier.js');
  new Script(code); // Parse only. Never evaluate the classifier in this suite.
  assert.doesNotMatch(code, /\b(?:fetch|XMLHttpRequest|WebSocket|process|globalThis|import|eval|Function|require)\b|https?:\/\//);
  new Script(read(dir + 'verify-enabled.js'));
});
