// NeurIPS 2023, §3.1 and Appendices A.1–A.2, E.2. t advances from noise to data.
export const betaMin = 0.1;
export const betaMax = 20;
const delta = betaMax - betaMin;
export const thetaCritical = Math.sqrt(Math.SQRT2 - 1);
export const endTime = 0.9999; // Forward variance tends to zero at t = 1.
export const stepSize = 0.0075; // Maximum step in log odds of noise variance.

function integratedBeta(t) {
  const s = 1 - t;
  return s * (betaMin + 0.5 * delta * s);
}

export const criticalTime = 1 - (-4 * Math.log(thetaCritical)) /
  (Math.sqrt(betaMin ** 2 - 4 * delta * Math.log(thetaCritical)) + betaMin);

export function modelAt(t) {
  const integrated = integratedBeta(t);
  return {
    theta: Math.exp(-integrated / 2),
    variance: -Math.expm1(-integrated),
    beta: betaMin + delta * (1 - t),
  };
}

function posteriorMean(x, model) {
  return Math.tanh(model.theta * x / model.variance);
}

export function score(x, model) {
  return (model.theta * posteriorMean(x, model) - x) / model.variance;
}

export function drift(x, model) {
  return model.beta * (x / 2 + score(x, model));
}

export function potential(x, model) {
  // U(x,t) - U(0,t). logcosh uses a small-argument form near the flat origin.
  const z = Math.abs(model.theta * x / model.variance);
  const logCosh = z < 1 ? Math.log1p(2 * Math.sinh(z / 2) ** 2) :
    z + Math.log1p(Math.exp(-2 * z)) - Math.LN2;
  return model.beta * ((1 / model.variance - 0.5) * x * x / 2 - logCosh);
}

export function curvature(x, model) {
  const mean = posteriorMean(x, model);
  return model.beta * (1 / model.variance - 0.5 -
    (model.theta / model.variance) ** 2 * (1 - mean ** 2));
}

export function positiveRoot(model) {
  if (model.theta <= thetaCritical) return 0;
  // x = scale * tanh(theta*x/v). Concavity yields one positive root.
  const scale = 2 * model.theta / (1 + model.theta ** 2);
  let lower = 0;
  let upper = scale;
  for (let i = 0; i < 50; i++) {
    const x = (lower + upper) / 2;
    if (scale * posteriorMean(x, model) > x) lower = x;
    else upper = x;
  }
  return (lower + upper) / 2;
}

// A deterministic 32-bit uniform stream and paired Box–Muller normals.
export function randomStream(seed) {
  let state = seed >>> 0;
  let spare;
  function uniform() {
    state = (state + 0x6d2b79f5) >>> 0;
    let n = Math.imul(state ^ (state >>> 15), state | 1);
    n ^= n + Math.imul(n ^ (n >>> 7), n | 61);
    return (((n ^ (n >>> 14)) >>> 0) + 0.5) / 4294967296;
  }
  function normal() {
    if (spare !== undefined) {
      const result = spare;
      spare = undefined;
      return result;
    }
    const radius = Math.sqrt(-2 * Math.log(uniform()));
    const angle = 2 * Math.PI * uniform();
    spare = radius * Math.sin(angle);
    return radius * Math.cos(angle);
  }
  return { uniform, normal };
}

export function initialSample(rng) {
  const { theta, variance } = modelAt(0);
  return theta * (rng.uniform() < 0.5 ? -1 : 1) + Math.sqrt(variance) * rng.normal();
}

export function coefficients(before, after) {
  // Integrate the linear part with the posterior mean frozen at the left endpoint.
  // before and after are forward integrated beta, which decreases in reverse time.
  const variance = -Math.expm1(-before);
  const nextVariance = -Math.expm1(-after);
  const alpha = Math.exp((after - before) / 2);
  const innovation = -Math.expm1(after - before) / variance;
  return {
    persistence: alpha * nextVariance / variance,
    attraction: Math.exp(-after / 2) * innovation,
    noise: Math.sqrt(nextVariance * innovation),
    posterior: Math.exp(-before / 2) / variance,
  };
}

export function advance(x, normal, step) {
  return step.persistence * x + step.attraction * Math.tanh(step.posterior * x) + step.noise * normal;
}

export function intervalGrid(start, end, maxStep = stepSize) {
  // log(v/(1-v)) = log(expm1(B)); spacing here resolves both high and low noise.
  const first = Math.log(Math.expm1(integratedBeta(start)));
  const last = Math.log(Math.expm1(integratedBeta(end)));
  const steps = Math.ceil((first - last) / maxStep);
  return Array.from({ length: steps + 1 }, (_, i) =>
    Math.log1p(Math.exp(first + (last - first) * i / steps)));
}

export const frameTimes = Array.from({ length: 401 }, (_, i) => endTime * i / 400);
frameTimes.push(criticalTime, 0.99, 0.995, 0.999, 0.9995);
frameTimes.sort((a, b) => a - b);
export const criticalFrame = frameTimes.indexOf(criticalTime);
export const frameModels = frameTimes.map(modelAt);
export const branches = frameModels.map(positiveRoot);
const playbackSteps = frameTimes.slice(1).map((t, i) => {
  const grid = intervalGrid(frameTimes[i], t);
  return grid.slice(1).map((after, j) => coefficients(grid[j], after));
});

export function pathsForSeed(seed, count) {
  const rng = randomStream(seed);
  return Array.from({ length: count }, () => {
    const frames = new Float64Array(frameTimes.length);
    let x = initialSample(rng);
    frames[0] = x;
    for (let i = 0; i < playbackSteps.length; i++) {
      for (const step of playbackSteps[i]) x = advance(x, rng.normal(), step);
      frames[i + 1] = x;
    }
    return frames;
  });
}
