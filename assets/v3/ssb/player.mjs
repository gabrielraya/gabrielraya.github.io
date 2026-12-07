import {
  branches, criticalFrame, criticalTime, curvature, frameModels, frameTimes,
  pathsForSeed, potential, thetaCritical,
} from './model.mjs';

const $ = id => document.getElementById('ssb-' + id);
const timeline = $('time');
const play = $('play');
const follow = $('follow');
const seedEntry = $('seed');
const landscape = $('potential');
const pathsCanvas = $('trajectories');
const selectionReadouts = [$('potential-selection'), $('path-selection')];
const motion = matchMedia('(prefers-reduced-motion: reduce)');
const lastFrame = frameTimes.length - 1;
const count = 18;
const playbackMs = 10000;
const colors = {
  grid: '#242b51', label: '#bac1e2', axis: '#717aa6', violet: '#cca8ff',
  stable: '#e0c3ff', unstable: '#9285ad', samples: '#7593dd', selected: '#ffac92',
  critical: '#efbb79', clean: '#eef7ff', surface: '#0c102e',
};
const contexts = [landscape, pathsCanvas].map(canvas => canvas.getContext('2d'));

let frame = 0;
let seed = Number(seedEntry.value);
let trajectories = pathsForSeed(seed, count);
let pathLimit = rangeForPaths(trajectories);
let selected = -1;
let running = false;
let startMs = 0;
let startFrame = 0;
let animationId;
let lastPaintMs = 0;

timeline.max = String(lastFrame);
$('critical-tick').style.left = 'calc(8px + (100% - 16px) * ' + criticalFrame / lastFrame + ')';
for (let i = 0; i < count; i++) follow.add(new Option('Path ' + String(i + 1).padStart(2, '0'), String(i)));

function rangeForPaths(paths) {
  let bound = 2.5;
  for (const path of paths) {
    for (const value of path) bound = Math.max(bound, Math.abs(value) + 0.1);
  }
  return Math.ceil(bound * 2) / 2;
}

function plot(canvas, context, xMin, xMax, yMin, yMax, bottomMargin = 44) {
  const width = canvas.clientWidth;
  const height = canvas.clientHeight;
  const pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
  const bufferWidth = Math.round(width * pixelRatio);
  const bufferHeight = Math.round(height * pixelRatio);
  if (canvas.width !== bufferWidth || canvas.height !== bufferHeight) {
    canvas.width = bufferWidth;
    canvas.height = bufferHeight;
  }
  context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
  context.clearRect(0, 0, width, height);
  context.font = '12px ui-monospace, Consolas, monospace';
  const left = 51;
  const right = width - 18;
  const top = 23;
  const bottom = height - bottomMargin;
  const x = value => left + (value - xMin) / (xMax - xMin) * (right - left);
  const y = value => bottom - (value - yMin) / (yMax - yMin) * (bottom - top);
  return { c: context, x, y, left, right, top, bottom, height };
}

function segment(g, x0, y0, x1, y1, color, width = 1, dash = []) {
  const { c } = g;
  c.strokeStyle = color;
  c.lineWidth = width;
  c.setLineDash(dash);
  c.beginPath();
  c.moveTo(x0, y0);
  c.lineTo(x1, y1);
  c.stroke();
  c.setLineDash([]);
}

function label(g, value, x, y, alignment = 'left', color = colors.label) {
  g.c.textAlign = alignment;
  g.c.fillStyle = color;
  g.c.fillText(value, x, y);
}

function dot(g, x, y, size, fill, ring) {
  const { c } = g;
  c.beginPath();
  c.arc(x, y, size, 0, 2 * Math.PI);
  c.fillStyle = fill;
  c.fill();
  if (ring) {
    c.strokeStyle = ring;
    c.lineWidth = 1.6;
    c.stroke();
  }
}

function equilibriumMarker(g, x, y, stability) {
  const { c } = g;
  if (stability === 'stable') {
    c.beginPath();
    c.moveTo(x, y - 5);
    c.lineTo(x + 5, y);
    c.lineTo(x, y + 5);
    c.lineTo(x - 5, y);
    c.closePath();
    c.fillStyle = colors.stable;
    c.fill();
  } else {
    c.fillStyle = colors.surface;
    c.fillRect(x - 4, y - 4, 8, 8);
    c.strokeStyle = stability === 'critical' ? colors.critical : colors.unstable;
    c.lineWidth = 1.6;
    c.setLineDash(stability === 'critical' ? [] : [2, 2]);
    c.strokeRect(x - 4, y - 4, 8, 8);
    c.setLineDash([]);
  }
}

function tickLabel(value) {
  if (Math.abs(value) < 1e-10) return '0';
  if (Math.abs(value) >= 1000) return Number((value / 1000).toPrecision(2)) + 'k';
  return String(Number(value.toPrecision(2)));
}

function drawAxes(g, xTicks, yTicks, axisLabel, showZero = true) {
  for (const value of xTicks) {
    const x = g.x(value);
    segment(g, x, g.top, x, g.bottom, colors.grid);
    label(g, tickLabel(value), x, g.bottom + 18, 'center');
  }
  for (const value of yTicks) {
    const y = g.y(value);
    if (value !== 0 || showZero) segment(g, g.left, y, g.right, y, value === 0 ? colors.axis : colors.grid);
    label(g, tickLabel(value), g.left - 8, y + 4, 'right');
  }
  segment(g, g.left, g.bottom, g.right, g.bottom, colors.axis);
  label(g, axisLabel, g.right, g.height - 4, 'right');
}

function drawPotential(selection) {
  const model = frameModels[frame];
  const root = branches[frame];
  const currentLimit = Math.max(2, ...trajectories.map(path => Math.ceil((Math.abs(path[frame]) + 0.12) * 2) / 2));
  const bound = potential(currentLimit, model);
  const minimum = potential(root, model);
  const span = Math.max(bound, 0) - minimum;
  const ymin = minimum - span * 0.07;
  const ymax = minimum + span * 1.08;
  const tickStep = 10 ** Math.floor(Math.log10(span / 3));
  const candidates = [1, 2, 2.5, 5, 10].map(multiplier => multiplier * tickStep);
  const spacing = candidates.find(value => value >= span / 4) ?? tickStep;
  const yTicks = [];
  for (let i = Math.ceil(ymin / spacing); i <= Math.floor(ymax / spacing); i++) yTicks.push(i * spacing);

  const g = plot(landscape, contexts[0], -currentLimit, currentLimit, ymin, ymax, 66);
  const { c } = g;
  drawAxes(g, [-2, -1, 0, 1, 2], yTicks, 'Position x');
  segment(g, g.x(0), g.top, g.x(0), g.bottom, colors.axis, 1, [2, 5]);

  const curve = new Path2D();
  for (let i = 0; i <= 180; i++) {
    const x = currentLimit * (2 * i / 180 - 1);
    const method = i ? 'lineTo' : 'moveTo';
    curve[method](g.x(x), g.y(potential(x, model)));
  }
  const area = new Path2D(curve);
  area.lineTo(g.right, g.bottom);
  area.lineTo(g.left, g.bottom);
  area.closePath();
  const fill = c.createLinearGradient(0, g.top, 0, g.bottom);
  fill.addColorStop(0, '#805dce4d');
  fill.addColorStop(1, '#805dce07');
  c.fillStyle = fill;
  c.fill(area);
  c.strokeStyle = colors.violet;
  c.lineWidth = 2.5;
  c.stroke(curve);

  const central = frame === criticalFrame ? 'critical' : frame > criticalFrame ? 'unstable' : 'stable';
  equilibriumMarker(g, g.x(0), g.y(0), central);
  if (root > 0) {
    equilibriumMarker(g, g.x(root), g.y(minimum), 'stable');
    equilibriumMarker(g, g.x(-root), g.y(minimum), 'stable');
  }

  trajectories.forEach((path, i) => {
    if (i !== selection?.index) dot(g, g.x(path[frame]), g.bottom + 34 + (i % 3) * 6, 2.6, '#7593dd99');
  });
  if (selection) {
    const x = g.x(selection.x);
    const curveY = g.y(potential(selection.x, model));
    const particleY = g.bottom + 34 + (selection.index % 3) * 6;
    segment(g, x, curveY, x, particleY, colors.surface, 4);
    segment(g, x, curveY, x, particleY, colors.selected, 1.8, [4, 3]);
    dot(g, x, curveY, 4.5, colors.surface, colors.selected);
    dot(g, x, particleY, 6, colors.selected, colors.surface);
  }
}

function trace(g, first, last, valueAt, color, width, dash = []) {
  const { c } = g;
  c.beginPath();
  for (let i = first; i <= last; i++) {
    const method = i === first ? 'moveTo' : 'lineTo';
    c[method](g.x(frameTimes[i]), g.y(valueAt(i)));
  }
  c.strokeStyle = color;
  c.lineWidth = width;
  c.setLineDash(dash);
  c.stroke();
  c.setLineDash([]);
}

function drawPaths(selection) {
  const g = plot(pathsCanvas, contexts[1], 0, 1, -pathLimit, pathLimit);
  drawAxes(g, [0, 0.25, 0.5, 0.75, 1], [-2, -1, 0, 1, 2], 'Reverse time t', false);
  label(g, 'Position x', g.left, 13);
  const criticalX = g.x(criticalTime);
  segment(g, criticalX, g.top, criticalX, g.bottom, '#efbb7990', 1, [4, 5]);
  label(g, 't_c ≈ ' + criticalTime.toFixed(4), criticalX, 13, 'center', colors.critical);

  const timeX = g.x(frameTimes[frame]);
  if (frame !== criticalFrame) segment(g, timeX, g.top, timeX, g.bottom, '#b8c5f8aa');
  trajectories.forEach((path, i) => {
    if (i !== selection?.index) {
      trace(g, 0, frame, j => path[j], selection ? '#7593dd45' : '#7593dd68', 0.9);
      dot(g, timeX, g.y(path[frame]), 2.4, colors.samples);
    }
  });
  trace(g, 0, criticalFrame, () => 0, colors.stable, 2.2);
  trace(g, criticalFrame, lastFrame, () => 0, colors.unstable, 1.7, [4, 5]);
  trace(g, criticalFrame, lastFrame, i => branches[i], colors.stable, 2.2);
  trace(g, criticalFrame, lastFrame, i => -branches[i], colors.stable, 2.2);

  // t = 1 is the clean endpoint, just beyond the last simulated frame.
  for (const x of [-1, 1]) dot(g, g.x(1), g.y(x), 8, colors.surface, colors.clean);
  if (selection) {
    const valueAt = i => selection.path[i];
    trace(g, 0, frame, valueAt, colors.surface, 6);
    trace(g, 0, frame, valueAt, colors.selected, 3.2);
    dot(g, timeX, g.y(selection.x), 6, colors.selected, colors.surface);
  }
}

const messages = [
  ['The center restores', 'Small displacements are pulled back toward the origin. Noise keeps the particles moving.'],
  ['The linear restoring force vanishes', 'The curvature at the origin is zero. Higher-order forces and noise still shape the motion.'],
  ['The center repels', 'The drift pushes small displacements away from the origin. Noise still acts, so paths can cross between sides after the transition.'],
];

function render() {
  const path = trajectories[selected];
  const selection = path && { index: selected, path, x: path[frame] };
  const t = frameTimes[frame];
  const theta = frameModels[frame].theta;
  const k = frame === criticalFrame ? 0 : curvature(0, frameModels[frame]);
  const [regime, explanation] = messages[Math.sign(frame - criticalFrame) + 1];
  timeline.value = String(frame);
  timeline.setAttribute('aria-valuetext', 't ' + t.toFixed(4) + ', theta ' + theta.toFixed(5) + ', ' + regime);
  $('clock').textContent = 't ' + t.toFixed(4) + ' · θ ' + theta.toFixed(5);
  $('curvature').textContent = 'U″(0) ' + (k === 0 ? '= 0' : (k > 0 ? '= +' : '= −') +
    (Math.abs(k) < 0.01 || Math.abs(k) > 999 ? Math.abs(k).toExponential(2) : Math.abs(k).toFixed(2)));
  $('regime').textContent = regime;
  $('explanation').textContent = explanation;
  const position = selection ? 'x = ' + selection.x.toFixed(3) : '';
  $('position').textContent = position || count + ' particles';
  const selectionLabel = selection ? follow.selectedOptions[0].text + ' · ' + position : '';
  for (const readout of selectionReadouts) readout.textContent = selectionLabel;
  drawPotential(selection);
  drawPaths(selection);
}

function pause() {
  running = false;
  cancelAnimationFrame(animationId);
  play.textContent = frame === lastFrame ? 'Replay' : 'Play';
}

function tick(now) {
  const next = Math.min(lastFrame, startFrame + Math.floor((now - startMs) / playbackMs * lastFrame));
  if (next !== frame && (next === lastFrame || now - lastPaintMs >= (motion.matches ? 220 : 1000 / 30))) {
    frame = next;
    render();
    lastPaintMs = now;
  }
  if (frame === lastFrame) pause();
  if (running) animationId = requestAnimationFrame(tick);
}

function goTo(next) {
  frame = next;
  pause();
  render();
}

function reset(newSeed) {
  seed = newSeed;
  seedEntry.value = String(seed);
  trajectories = pathsForSeed(seed, count);
  pathLimit = rangeForPaths(trajectories);
  goTo(0);
  $('announcement').textContent = 'Ensemble reset with seed ' + seed + '.';
}

play.addEventListener('click', () => {
  if (running) {
    pause();
    return;
  }
  if (frame === lastFrame) goTo(0);
  running = true;
  startFrame = frame;
  startMs = lastPaintMs = performance.now();
  play.textContent = 'Pause';
  animationId = requestAnimationFrame(tick);
});
timeline.addEventListener('input', () => goTo(Number(timeline.value)));
$('jump').addEventListener('click', () => {
  goTo(criticalFrame);
  $('announcement').textContent = 'Critical point. Reverse time ' + criticalTime.toFixed(4) +
    ', theta ' + thetaCritical.toFixed(5) + '.';
});
$('seed-form').addEventListener('submit', event => {
  event.preventDefault();
  reset(seedEntry.valueAsNumber);
});
$('new-seed').addEventListener('click', () => reset(crypto.getRandomValues(new Uint32Array(1))[0]));
follow.addEventListener('change', () => {
  selected = Number(follow.value);
  render();
});
document.addEventListener('visibilitychange', () => { if (document.hidden && running) pause(); });
new IntersectionObserver(([entry]) => { if (!entry.isIntersecting && running) pause(); })
  .observe(document.querySelector('.ssb-experiment'));
const resize = new ResizeObserver(render);
resize.observe(landscape);
resize.observe(pathsCanvas);
render();
