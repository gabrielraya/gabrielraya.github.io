import assert from 'node:assert/strict';
import { performance } from 'node:perf_hooks';
import {
  advance, coefficients, criticalTime, curvature, drift, endTime, frameTimes,
  initialSample, intervalGrid, modelAt, pathsForSeed, positiveRoot, potential,
  randomStream, score, stepSize, thetaCritical,
} from '../../assets/v3/ssb/model.mjs';

function close(actual, expected, tolerance) {
  assert.ok(Math.abs(actual - expected) <= tolerance, actual + ' vs ' + expected);
}

function logDensity(x, { theta, variance }) {
  const below = -((x - theta) ** 2) / (2 * variance);
  const above = -((x + theta) ** 2) / (2 * variance);
  const max = Math.max(below, above);
  return max + Math.log(Math.exp(below - max) + Math.exp(above - max));
}

close(modelAt(criticalTime).theta, thetaCritical, 1e-14);
close(curvature(0, modelAt(criticalTime)), 0, 1e-12);
assert.ok(curvature(0, modelAt(criticalTime - 1e-5)) > 0);
assert.ok(curvature(0, modelAt(criticalTime + 1e-5)) < 0);
const checkpoints = [0.25, criticalTime, 0.80, 0.97, 0.999, endTime];

for (const t of [0, ...checkpoints]) {
  const model = modelAt(t);
  for (const x of [-1.17, -0.02, 0, 0.21, 0.87]) {
    const epsilon = 1e-6 * Math.sqrt(model.variance);
    const numericalScore = (logDensity(x + epsilon, model) - logDensity(x - epsilon, model)) / (2 * epsilon);
    const numericalDrift = -(potential(x + epsilon, model) - potential(x - epsilon, model)) / (2 * epsilon);
    close(score(x, model), numericalScore, 6e-7 * Math.max(1, Math.abs(numericalScore)));
    close(drift(x, model), numericalDrift, 6e-7 * Math.max(1, Math.abs(numericalDrift)));
  }
  const dx = 1e-5 * model.variance;
  close(curvature(0, model), -(drift(dx, model) - drift(-dx, model)) / (2 * dx),
    1e-8 * Math.max(1, Math.abs(curvature(0, model))));
  const root = positiveRoot(model);
  close(drift(0, model), 0, 1e-14);
  close(potential(0, model), 0, 1e-14);
  if (t <= criticalTime) {
    close(root, 0, 1e-14);
  } else {
    assert.ok(root > 0 && curvature(root, model) > 0);
    for (const x of [-root, root]) close(drift(x, model), 0, 1e-8);
  }

  if (t !== endTime) {
    const h = Math.min(1e-8, (1 - t) / 100000);
    const grid = intervalGrid(t, t + h);
    const step = coefficients(grid[0], grid[1]);
    close(step.noise ** 2 / h, model.beta, 4e-4);
    close((advance(0.35, 0, step) - 0.35) / h, drift(0.35, model),
      4e-4 * Math.max(1, Math.abs(drift(0.35, model))));
  }
}
assert.deepEqual(pathsForSeed(43, 3), pathsForSeed(43, 3));
assert.notDeepEqual(pathsForSeed(43, 3), pathsForSeed(44, 3));
console.log('Critical theta = %s, reverse time = %s', thetaCritical.toFixed(9), criticalTime.toFixed(9));
console.log('Score, potential gradient, curvature, stable roots, and one-step SDE moments verified.');

function gaussianCdf(x) {
  // Standard normal CDF, Abramowitz & Stegun 26.2.17 (absolute error below 8e-8).
  const a = Math.abs(x);
  const k = 1 / (1 + 0.2316419 * a);
  const poly = k * (0.31938153 + k * (-0.356563782 + k * (1.781477937 + k * (-1.821255978 + k * 1.330274429))));
  const tail = Math.exp(-a * a / 2) * poly / Math.sqrt(2 * Math.PI);
  return x < 0 ? tail : 1 - tail;
}

function marginalSummary(samples, t) {
  const model = modelAt(t);
  const sigma = Math.sqrt(model.variance);
  let sum = 0;
  let squareSum = 0;
  let foldMoment = 0;
  let ks = 0;
  let positives = 0;
  const sorted = samples.slice().sort((a, b) => a - b);
  for (let i = 0; i < sorted.length; i++) {
    const x = sorted[i];
    sum += x;
    squareSum += x * x;
    foldMoment += ((Math.abs(x) - model.theta) / sigma) ** 2;
    positives += x > 0 ? 1 : 0;
    const cdf = (gaussianCdf((x - model.theta) / sigma) + gaussianCdf((x + model.theta) / sigma)) / 2;
    ks = Math.max(ks, Math.abs(i / sorted.length - cdf), Math.abs((i + 1) / sorted.length - cdf));
  }
  const mean = sum / sorted.length;
  return { ks, mean, variance: squareSum / sorted.length - mean ** 2,
    positiveFraction: positives / sorted.length, foldMoment: foldMoment / sorted.length };
}

const N = 8192;
const exactFrameTimes = [0, ...checkpoints];
const seed = 80917;
const productionStart = performance.now();
const productionPaths = pathsForSeed(seed, N);
console.log('Production integrator, %d paths, %d frames, %d ms', N, frameTimes.length,
  Math.round(performance.now() - productionStart));
const marginalRows = exactFrameTimes.map(t => {
  const i = frameTimes.reduce((best, current, j) =>
    Math.abs(current - t) < Math.abs(frameTimes[best] - t) ? j : best, 0);
  const summary = marginalSummary(productionPaths.map(path => path[i]), frameTimes[i]);
  assert.ok(summary.ks < 0.025);
  close(summary.mean, 0, 0.05);
  close(summary.variance, 1, 0.07);
  close(summary.positiveFraction, 0.5, 0.025);
  if (frameTimes[i] >= 0.97) close(summary.foldMoment, 1, 0.07);
  return { t: frameTimes[i].toFixed(4), ...summary };
});
console.table(marginalRows.map(row => Object.fromEntries(Object.entries(row)
  .map(([key, value]) => [key, typeof value === 'number' ? value.toFixed(4) : value]))));

// Couple Gaussian innovations across the three grids via the shared linear VP bridge.
// This keeps stochastic sampling noise from obscuring the strong-error comparison.
const hierarchy = checkpoints.map((end, i) => {
  const coarse = intervalGrid(exactFrameTimes[i], end, 2 * stepSize);
  return coarse.slice(1).map((after, j) => {
    const before = coarse[j];
    const r0 = Math.log(Math.expm1(before));
    const r1 = Math.log(Math.expm1(after));
    const levels = Array.from({ length: 5 }, (_, k) => Math.log1p(Math.exp(r0 + (r1 - r0) * k / 4)));
    return {
      fine: levels.slice(1).map((b, k) => coefficients(levels[k], b)),
      medium: [coefficients(levels[0], levels[2]), coefficients(levels[2], levels[4])],
      coarse: coefficients(before, after),
    };
  });
});

const errors = checkpoints.map(() => [0, 0, 0, 0]);
const rng = randomStream(931);
for (let particle = 0; particle < N; particle++) {
  let fine = initialSample(rng);
  let medium = fine;
  let coarse = fine;
  for (let i = 0; i < hierarchy.length; i++) {
    for (const interval of hierarchy[i]) {
      let coarseInnovation = 0;
      for (let j = 0; j < 2; j++) {
        let mediumInnovation = 0;
        for (let k = 0; k < 2; k++) {
          const step = interval.fine[2 * j + k];
          const z = rng.normal();
          fine = advance(fine, z, step);
          mediumInnovation = step.persistence * mediumInnovation + step.noise * z;
        }
        const step = interval.medium[j];
        medium = advance(medium, mediumInnovation / step.noise, step);
        coarseInnovation = step.persistence * coarseInnovation + mediumInnovation;
      }
      coarse = advance(coarse, coarseInnovation / interval.coarse.noise, interval.coarse);
    }
    errors[i][0] += (coarse - fine) ** 2;
    errors[i][1] += (medium - fine) ** 2;
    errors[i][2] += Number((coarse > 0) !== (fine > 0));
    errors[i][3] += Number((medium > 0) !== (fine > 0));
  }
}
console.table(errors.map(([coarse, medium, coarseSign, mediumSign], i) => {
  const coarseRmse = Math.sqrt(coarse / N);
  const mediumRmse = Math.sqrt(medium / N);
  assert.ok(mediumRmse < coarseRmse);
  return { t: checkpoints[i].toFixed(4), coarseVsFine: coarseRmse.toFixed(5), mediumVsFine: mediumRmse.toFixed(5),
    coarseSignDisagreement: (coarseSign / N).toFixed(5), mediumSignDisagreement: (mediumSign / N).toFixed(5) };
}));
