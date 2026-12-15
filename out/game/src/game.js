// Spot-the-difference logic: dual panels, synced markers, counter, replay.
import { W, H, DIFFERENCES, drawScene } from './scene.js';

const state = {
  found: new Set(),
  misses: 0,
  hints: 0,
  startedAt: null,
  finishedAt: null,
  zoom: 1,
  cursor: { x: W / 2, y: H / 2, panel: 'left' },
};

const $ = (id) => document.getElementById(id);
const panels = { left: $('panel-left'), right: $('panel-right') };

export function remaining() { return DIFFERENCES.length - state.found.size; }
export function foundCount() { return state.found.size; }

// Pure hit test in panel coordinates; exported for the acceptance checks.
export function hitDifference(x, y) {
  return DIFFERENCES.find((d) => Math.hypot(x - d.x, y - d.y) <= d.r) || null;
}

// Convert a click to panel coordinates using the canvas's displayed rect,
// so zoom / window size / device pixel ratio never shift the hit test.
export function toPanelCoords(canvas, clientX, clientY) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((clientX - rect.left) / rect.width) * W,
    y: ((clientY - rect.top) / rect.height) * H,
  };
}

// One guess. Re-clicking a found difference counts nothing (acceptance 1).
export function guess(x, y) {
  if (state.finishedAt) return 'done';
  if (!state.startedAt) state.startedAt = Date.now();
  const hit = hitDifference(x, y);
  if (hit && state.found.has(hit.id)) return 'already';
  if (hit) {
    state.found.add(hit.id);
    state.lastFound = hit.label;
    if (remaining() === 0) state.finishedAt = Date.now();
    render();
    return 'found';
  }
  state.misses += 1;
  render();
  return 'miss';
}

export function resetGame() {
  state.found.clear();
  state.misses = 0;
  state.hints = 0;
  state.startedAt = null;
  state.finishedAt = null;
  render();
}

function drawPanel(canvas, variant) {
  const c = canvas.getContext('2d');
  c.clearRect(0, 0, W, H);
  drawScene(c, variant);
  // Synced markers: every found difference is ringed on BOTH panels.
  for (const d of DIFFERENCES) {
    if (!state.found.has(d.id)) continue;
    c.strokeStyle = '#ff4757'; c.lineWidth = 4;
    c.beginPath(); c.arc(d.x, d.y, d.r * 0.78, 0, Math.PI * 2); c.stroke();
    c.strokeStyle = 'rgba(255,255,255,0.9)'; c.lineWidth = 1.6;
    c.beginPath(); c.arc(d.x, d.y, d.r * 0.78 + 4, 0, Math.PI * 2); c.stroke();
    c.fillStyle = '#ff4757';
    c.beginPath(); c.arc(d.x + d.r * 0.55, d.y - d.r * 0.55, 11, 0, Math.PI * 2); c.fill();
    c.fillStyle = '#fff'; c.font = 'bold 13px sans-serif'; c.textAlign = 'center';
    c.fillText('✓', d.x + d.r * 0.55, d.y - d.r * 0.55 + 4.5);
  }
  // Keyboard crosshair on the active panel.
  if (state.cursor.panel === variant && document.activeElement === canvas) {
    const { x, y } = state.cursor;
    c.strokeStyle = '#ffe14d'; c.lineWidth = 2.5;
    c.beginPath(); c.arc(x, y, 16, 0, Math.PI * 2); c.stroke();
    c.beginPath();
    c.moveTo(x - 22, y); c.lineTo(x - 8, y); c.moveTo(x + 8, y); c.lineTo(x + 22, y);
    c.moveTo(x, y - 22); c.lineTo(x, y - 8); c.moveTo(x, y + 8); c.lineTo(x, y + 22);
    c.stroke();
  }
}

function elapsedText() {
  if (!state.startedAt) return '0:00';
  const end = state.finishedAt || Date.now();
  const s = Math.floor((end - state.startedAt) / 1000);
  return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
}

function render() {
  drawPanel(panels.left, 'left');
  drawPanel(panels.right, 'right');
  $('counter').textContent = remaining() + ' left';
  $('found').textContent = 'Found ' + foundCount() + ' / ' + DIFFERENCES.length;
  $('misses').textContent = 'Misses ' + state.misses;
  $('timer').textContent = '⏱ ' + elapsedText();
  $('dots').innerHTML = DIFFERENCES
    .map((d) => '<span class="dot' + (state.found.has(d.id) ? ' on' : '') + '"></span>').join('');
  const win = $('win');
  if (state.finishedAt) {
    win.hidden = false;
    $('win-stats').textContent =
      'All 7 found in ' + elapsedText() + ' · ' + state.misses + ' misses · ' + state.hints + ' hints';
  } else {
    win.hidden = true;
  }
}

function flash(canvas, ok) {
  canvas.classList.remove('shake', 'pop');
  void canvas.offsetWidth;
  canvas.classList.add(ok ? 'pop' : 'shake');
}

for (const [name, canvas] of Object.entries(panels)) {
  canvas.addEventListener('click', (ev) => {
    const p = toPanelCoords(canvas, ev.clientX, ev.clientY);
    const result = guess(p.x, p.y);
    if (result === 'found') flash(canvas, true);
    if (result === 'miss') flash(canvas, false);
    $('message').textContent =
      result === 'found' ? (remaining() ? 'Found: ' + state.lastFound + ' — ' + remaining() + ' to go.' : 'That was the last one: ' + state.lastFound + '!')
      : result === 'already' ? 'Already found that one.'
      : result === 'miss' ? 'Nothing different there — keep looking.'
      : '';
  });
  canvas.addEventListener('keydown', (ev) => {
    const step = ev.shiftKey ? 4 : 14;
    const cur = state.cursor;
    cur.panel = name;
    if (ev.key === 'ArrowLeft') cur.x = Math.max(0, cur.x - step);
    else if (ev.key === 'ArrowRight') cur.x = Math.min(W, cur.x + step);
    else if (ev.key === 'ArrowUp') cur.y = Math.max(0, cur.y - step);
    else if (ev.key === 'ArrowDown') cur.y = Math.min(H, cur.y + step);
    else if (ev.key === ' ' || ev.key === 'Enter') { guess(cur.x, cur.y); }
    else if (ev.key === 'Tab') { panels[name === 'left' ? 'right' : 'left'].focus(); }
    else return;
    ev.preventDefault();
    render();
  });
  canvas.addEventListener('focus', render);
  canvas.addEventListener('blur', render);
}

$('replay').addEventListener('click', () => { resetGame(); $('message').textContent = 'Fresh hunt — 7 differences hidden again.'; });
$('win-replay').addEventListener('click', () => { resetGame(); $('message').textContent = ''; });
$('hint').addEventListener('click', () => {
  const left = DIFFERENCES.filter((d) => !state.found.has(d.id));
  if (!left.length) return;
  state.hints += 1;
  const d = left[0];
  const zone = (d.y < H / 3 ? 'top' : d.y > (2 * H) / 3 ? 'bottom' : 'middle')
    + '-' + (d.x < W / 3 ? 'left' : d.x > (2 * W) / 3 ? 'right' : 'centre');
  $('message').textContent = 'Hint: look at the ' + zone + ' of the picture.';
  render();
});
$('zoom').addEventListener('click', () => {
  state.zoom = state.zoom === 1 ? 1.5 : 1;
  document.querySelector('.boards').style.setProperty('--zoom', state.zoom);
  $('zoom').textContent = state.zoom === 1 ? '🔍 Zoom in' : '🔍 Zoom out';
});

// Demo state for screenshots: ?demo=3 pre-finds three differences so the
// cover shot shows markers, several unfound, and the remaining counter.
const demo = new URLSearchParams(location.search).get('demo');
if (demo !== null) {
  const n = Math.max(0, Math.min(DIFFERENCES.length, parseInt(demo, 10) || 0));
  state.startedAt = Date.now() - 84000;
  for (let i = 0; i < n; i++) state.found.add(DIFFERENCES[i].id);
  if (remaining() === 0) state.finishedAt = Date.now();
}

setInterval(() => { if (state.startedAt && !state.finishedAt) $('timer').textContent = '⏱ ' + elapsedText(); }, 500);
render();

// Exposed for local acceptance checks (not used by the page itself).
window.__spotGame = { guess, resetGame, remaining, foundCount, hitDifference, toPanelCoords, DIFFERENCES, state };
