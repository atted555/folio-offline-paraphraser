'use strict';
// Dependency-free binary logistic regression for English prose.
// Pure in-memory functions. Loading this module does no work with text.
const labels = ['human', 'ai'];
const tokenize = text => text.match(/[a-z]+(?:'[a-z]+)*/g) || [];
const mean = xs => xs.reduce((a, b) => a + b, 0) / xs.length;
const deviation = (xs, m) => Math.sqrt(mean(xs.map(x => (x - m) ** 2)));
const clipping = x => Math.max(-4, Math.min(4, x));

function extract(text) {
  if (typeof text !== 'string' || text.length > 30000) return { reason: 'invalid-or-too-long' };
  const clean = text.normalize('NFKC').toLowerCase().replace(/[’‘]/g, "'");
  const letters = (clean.match(/\p{L}/gu) || []).length;
  const latin = (clean.match(/[a-z]/g) || []).length;
  if (latin < 0.9 * letters) return { reason: 'unsupported-script' };

  const sentences = clean.split(/[.!?]+(?:\s+|$)|\n+/).map(tokenize).filter(s => s.length);
  const words = sentences.flat();
  const n = words.length;
  if (n < 100 || sentences.length < 4) return { reason: 'too-short' };
  const lengths = sentences.map(s => s.length);
  const pace = mean(lengths);
  const starts = sentences.map(s => s[0]);
  const rates = pattern => words.filter(w => pattern.test(w)).length / n;
  const marks = pattern => (clean.match(pattern) || []).length / n;
  // Fixed-size windows reduce the effect of total length on lexical diversity.
  const diversity = [];
  for (let i = 0; i + 50 <= n; i += 50) {
    diversity.push(new Set(words.slice(i, i + 50)).size / 50);
  }
  return {
    key: words.join(' '),
    lengthBand: n<200?'short':n<500?'medium':'long',
    vector: [
      pace, deviation(lengths, pace) / pace,
      new Set(starts).size / starts.length, mean(diversity),
      mean(words.map(w => w.length)), rates(/^[a-z]{7,}$/), rates(/'/),
      marks(/,/g), marks(/[:;—–]/g), marks(/[?!]/g),
      rates(/^(?:i|me|my|we|us|our|you|your)$/),
      rates(/^(?:a|an|the)$/), rates(/^(?:and|or|but|so|yet|nor)$/),
      rates(/^(?:in|at|of|from|by|to|for|with|on)$/)
    ]
  };
}

// Reject data leakage before fitting. Groups identify related authors, prompts
// or source documents. Normalized duplicate checks cannot detect paraphrases.
function prepare(training, holdout) {
  const seen = new Set();
  const trainedGroups = new Set();
  function read(rows, isTraining) {
    if (!Array.isArray(rows) || rows.length > 2000) throw new Error('Invalid split size');
    const groups = { human: new Set(), ai: new Set() };
    const data = Array.from(rows, row => {
      if (!row || !labels.includes(row.label)) throw new Error('Invalid label');
      if (typeof row.group !== 'string' || !row.group.trim()) throw new Error('Missing group');
      const group = row.group.trim().toLowerCase();
      if (isTraining) trainedGroups.add(group);
      else if (trainedGroups.has(group)) throw new Error('Training and test group overlap');
      groups[row.label].add(group);
      const { key, vector, reason, lengthBand } = extract(row.text);
      if (reason) throw new Error('Unusable example: ' + reason);
      if (seen.has(key)) throw new Error('Normalized duplicate example');
      seen.add(key);
      return { x: vector, y: Number(row.label === 'ai'), lengthBand };
    });
    if (labels.some(label => groups[label].size < (isTraining ? 10 : 5))) {
      throw new Error('Too few independent groups for one or both labels');
    }
    return data;
  }
  return [read(training, true), read(holdout, false)];
}

function learn(rows) {
  const count = rows.length;
  const columns = rows[0].x.map((_, j) => rows.map(r => r.x[j]));
  const center = columns.map(mean);
  const scale = columns.map((col, j) => deviation(col, center[j]));
  const normalize = x => x.map((v, j) =>
    scale[j] < 1e-8 ? 0 : clipping((v - center[j]) / scale[j]));
  const positives = rows.filter(r => r.y === 1).length;
  const batch = rows.map(({ x, y }) => ({
    x: normalize(x), y, weight: 0.5 / (y ? positives : count - positives)
  }));
  const weights = center.map(() => 0);
  let bias = 0;
  const margin = x => x.reduce((total, v, j) => total + v * weights[j], bias);
  // Full-batch descent on class-balanced log loss with L2 regularization.
  for (let step = 0; step < 160; step++) {
    const gradient = weights.map(w => 0.03 * w);
    let intercept = 0;
    for (const { x, y, weight } of batch) {
      const error = (1 / (1 + Math.exp(-margin(x))) - y) * weight;
      intercept += error;
      for (let j = 0; j < x.length; j++) gradient[j] += error * x[j];
    }
    bias -= 0.1 * intercept;
    for (let j = 0; j < weights.length; j++) weights[j] -= 0.1 * gradient[j];
  }
  // Keep only numeric summaries. Do not expose raw scores as probabilities.
  return { center, scale, weights, bias };
}

function decide(model, vector) {
  let score = model.bias;
  let extreme = 0;
  for (let j = 0; j < vector.length; j++) {
    if (model.scale[j] < 1e-8) continue;
    const z = (vector[j] - model.center[j]) / model.scale[j];
    if (Math.abs(z)>4) extreme++;
    score += model.weights[j] * clipping(z);
  }
  // Avoid a confident label for passages far outside the training examples.
  // This heuristic and the margin below both need independent validation.
  if (extreme >= 3) return { label: 'inconclusive', reason: 'outside-training-range' };
  // Provisional margin for abstention. This requires independent validation.
  if (!Number.isFinite(score) || Math.abs(score) < 1) {
    return { label: 'inconclusive', reason: 'weak-signal' };
  }
  return { label: score > 0 ? 'ai' : 'human' };
}

function evaluate(model, rows) {
  const counts = () => ({ total: 0, correct: 0, wrong: 0, inconclusive: 0 });
  const table = () => ({ human: counts(), ai: counts() });
  const report = table();
  const byLength = { short: table(), medium: table(), long: table() };
  const abstentions = { weakSignal: 0, outsideTrainingRange: 0 };
  for (const { x, y, lengthBand } of rows) {
    const actual = labels[y];
    const { label, reason } = decide(model, x);
    const outcome = label === 'inconclusive' ? 'inconclusive' :
      label === actual ? 'correct' : 'wrong';
    if (reason === 'weak-signal') abstentions.weakSignal++;
    if (reason === 'outside-training-range') abstentions.outsideTrainingRange++;
    for (const group of [report, byLength[lengthBand]]) {
      group[actual].total++;
      group[actual][outcome]++;
    }
  }
  function summarize(group) {
    const { human, ai } = group;
    const total = human.total + ai.total;
    const classified = total - human.inconclusive - ai.inconclusive;
    const decidedHumans = human.total - human.inconclusive;
    const decidedAI = ai.total - ai.inconclusive;
    // null keeps empty buckets and abstentions distinct from zero errors.
    group.coverage = total ? classified / total : null;
    group.accuracyAmongDecisions = classified ? (human.correct+ai.correct)/classified : null;
    group.falsePositiveRateAmongDecisions = decidedHumans ? human.wrong/decidedHumans : null;
    group.falseNegativeRateAmongDecisions = decidedAI ? ai.wrong/decidedAI : null;
  }
  for (const group of [report, ...Object.values(byLength)]) summarize(group);
  return { ...report, byLength, abstentions };
}

function experiment(model, report) {
  return {
    report,
    predict(text) {
      const { vector, reason } = extract(text);
      return reason ? { label: 'inconclusive', reason } : decide(model, vector);
    }
  };
}

function fit(training, holdout) {
  const [train, test] = prepare(training, holdout);
  const model = learn(train);
  return experiment(model, evaluate(model, test));
}

module.exports = { fit };
