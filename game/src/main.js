// main.js — Twin Lanterns game logic.
// Paints each scene twice (original + twin), judges clicks against
// the hidden differences, runs the lantern clock, score, streaks,
// hints, magnifier, keyboard ring and the menu / end screens.
import { SCENES, W, H } from './scenes.js';
import {
  playFound, playWrong, playHint, playClick, playTick, playWin, playLose,
  setMuted, isMuted,
} from './audio.js';

const $ = (id) => document.getElementById(id);
const panels = [
  { canvas: $('panelLeft'), box: $('boxLeft'), twin: false },
  { canvas: $('panelRight'), box: $('boxRight'), twin: true },
];
for (const p of panels) p.ctx = p.canvas.getContext('2d');

// Offscreen paintings of the current scene, one per panel.
const paintings = panels.map(() => {
  const c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  return c;
});

const state = {
  sceneIndex: 0,
  scene: SCENES[0],
  found: new Set(),
  score: 0,
  streak: 0,
  mistakes: 0,
  hintsLeft: 3,
  timeLeft: SCENES[0].seconds,
  playing: false,
  paused: false,
  over: false,
  hintKey: null,
  hintUntil: 0,
  wrongMark: null, // {x, y, panel, until}
  popMarks: new Map(), // diff key -> start time, for the ring pop
  cursor: { x: W / 2, y: H / 2, show: false },
  hover: null, // {x, y, panel}
  lens: false,
  lastTickSecond: -1,
  stars: loadStars(),
};

function loadStars() {
  try {
    return JSON.parse(localStorage.getItem('twin-lanterns-stars') || '{}');
  } catch {
    return {};
  }
}

function saveStars() {
  try {
    localStorage.setItem('twin-lanterns-stars', JSON.stringify(state.stars));
  } catch {
    /* storage may be unavailable; stars just won't persist */
  }
}

function variantFor(scene, twin) {
  const v = {};
  for (const d of scene.diffs) v[d.key] = twin;
  return v;
}

function paintScene() {
  panels.forEach((p, i) => {
    const g = paintings[i].getContext('2d');
    g.clearRect(0, 0, W, H);
    state.scene.paint(g, variantFor(state.scene, p.twin));
  });
}

function remaining() {
  return state.scene.diffs.length - state.found.size;
}

function fmtTime(sec) {
  const s = Math.max(0, Math.ceil(sec));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

function say(text) {
  $('message').textContent = text;
}

function refreshHud() {
  $('sceneName').textContent = state.scene.name;
  $('foundCount').textContent = `${state.found.size} / ${state.scene.diffs.length}`;
  $('remainCount').textContent = remaining() === 1 ? '1 left' : `${remaining()} left`;
  $('score').textContent = String(state.score);
  $('streak').textContent = `×${1 + Math.min(state.streak, 4)}`;
  $('hintCount').textContent = `(${state.hintsLeft})`;
  $('hintBtn').disabled = !state.playing || state.hintsLeft <= 0;
  const frac = Math.max(0, state.timeLeft / state.scene.seconds);
  $('timerBar').style.width = `${frac * 100}%`;
  $('timerBar').classList.toggle('low', state.timeLeft <= 15 && state.playing);
  $('timerText').textContent = `⏳ ${fmtTime(state.timeLeft)}`;
  const dots = $('dots');
  dots.innerHTML = '';
  state.scene.diffs.forEach((d) => {
    const el = document.createElement('div');
    el.className = 'dot' + (state.found.has(d.key) ? ' found' : '');
    dots.appendChild(el);
  });
}

function drawMarker(g, d, now, revealed) {
  const popStart = state.popMarks.get(d.key);
  let scale = 1;
  if (popStart && now - popStart < 380) {
    const t = (now - popStart) / 380;
    scale = 1.9 - 0.9 * (1 - Math.pow(1 - t, 3));
  }
  const r = Math.max(20, d.r * 0.82) * scale;
  g.save();
  g.strokeStyle = revealed ? '#ffffff' : '#ffd166';
  g.lineWidth = 5;
  g.setLineDash(revealed ? [8, 7] : []);
  g.shadowColor = 'rgba(0,0,0,0.55)';
  g.shadowBlur = 5;
  g.beginPath();
  g.arc(d.x, d.y, r, 0, Math.PI * 2);
  g.stroke();
  g.strokeStyle = revealed ? '#d64545' : '#e4572e';
  g.lineWidth = 2.4;
  g.beginPath();
  g.arc(d.x, d.y, r + 4.5, 0, Math.PI * 2);
  g.stroke();
  if (!revealed) {
    g.setLineDash([]);
    g.fillStyle = '#e4572e';
    g.beginPath();
    g.arc(d.x + r * 0.72, d.y - r * 0.72, 10, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = '#fff';
    g.font = 'bold 13px sans-serif';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillText('✓', d.x + r * 0.72, d.y - r * 0.72 + 0.5);
  }
  g.restore();
}

function drawPanel(panel, index, now) {
  const g = panel.ctx;
  g.clearRect(0, 0, W, H);
  g.drawImage(paintings[index], 0, 0);
  // Found markers appear on both pictures.
  for (const d of state.scene.diffs) {
    if (state.found.has(d.key)) drawMarker(g, d, now, false);
    else if (state.over && !state.playing) drawMarker(g, d, now, true);
  }
  // Hint pulse around one unfound difference.
  if (state.hintKey && now < state.hintUntil) {
    const d = state.scene.diffs.find((x) => x.key === state.hintKey);
    if (d && !state.found.has(d.key)) {
      const pulse = 1 + 0.16 * Math.sin(now / 130);
      g.save();
      g.strokeStyle = '#57c7bd';
      g.lineWidth = 5;
      g.setLineDash([10, 8]);
      g.lineDashOffset = -now / 28;
      g.beginPath();
      g.arc(d.x, d.y, Math.max(30, d.r) * pulse, 0, Math.PI * 2);
      g.stroke();
      g.restore();
    }
  }
  // Wrong-guess X.
  if (state.wrongMark && state.wrongMark.panel === index && now < state.wrongMark.until) {
    const { x, y } = state.wrongMark;
    g.save();
    g.strokeStyle = '#d64545';
    g.lineWidth = 6;
    g.lineCap = 'round';
    g.shadowColor = 'rgba(0,0,0,0.5)';
    g.shadowBlur = 4;
    g.beginPath();
    g.moveTo(x - 15, y - 15);
    g.lineTo(x + 15, y + 15);
    g.moveTo(x + 15, y - 15);
    g.lineTo(x - 15, y + 15);
    g.stroke();
    g.restore();
  }
  // Keyboard ring, mirrored on both panels.
  if (state.cursor.show && state.playing && !state.paused) {
    g.save();
    g.strokeStyle = '#ffffff';
    g.lineWidth = 3.4;
    g.setLineDash([7, 6]);
    g.shadowColor = 'rgba(0,0,0,0.6)';
    g.shadowBlur = 4;
    g.beginPath();
    g.arc(state.cursor.x, state.cursor.y, 26, 0, Math.PI * 2);
    g.stroke();
    g.setLineDash([]);
    g.fillStyle = '#ffd166';
    g.beginPath();
    g.arc(state.cursor.x, state.cursor.y, 4, 0, Math.PI * 2);
    g.fill();
    g.restore();
  }
  // Magnifier lens following the mouse.
  if (state.lens && state.hover && state.hover.panel === index && state.playing) {
    const { x, y } = state.hover;
    const R = 74;
    const zoom = 1.9;
    g.save();
    g.beginPath();
    g.arc(x, y, R, 0, Math.PI * 2);
    g.clip();
    g.fillStyle = '#fff';
    g.fillRect(x - R, y - R, R * 2, R * 2);
    g.drawImage(
      paintings[index],
      x - R / zoom, y - R / zoom, (R * 2) / zoom, (R * 2) / zoom,
      x - R, y - R, R * 2, R * 2,
    );
    g.restore();
    g.save();
    g.strokeStyle = '#3a2a1a';
    g.lineWidth = 6;
    g.beginPath();
    g.arc(x, y, R, 0, Math.PI * 2);
    g.stroke();
    g.strokeStyle = '#f2b234';
    g.lineWidth = 2.4;
    g.beginPath();
    g.arc(x, y, R - 5, 0, Math.PI * 2);
    g.stroke();
    g.restore();
  }
}

let lastFrame = performance.now();
function frame(now) {
  const dt = Math.min(0.1, (now - lastFrame) / 1000);
  lastFrame = now;
  if (state.playing && !state.paused) {
    state.timeLeft -= dt;
    const whole = Math.ceil(state.timeLeft);
    if (whole <= 10 && whole > 0 && whole !== state.lastTickSecond) {
      state.lastTickSecond = whole;
      playTick();
    }
    if (state.timeLeft <= 0) {
      state.timeLeft = 0;
      endScene(false);
    }
    refreshHud();
  }
  panels.forEach((p, i) => drawPanel(p, i, now));
  requestAnimationFrame(frame);
}

function startScene(index) {
  state.sceneIndex = index;
  state.scene = SCENES[index];
  state.found = new Set();
  state.score = 0;
  state.streak = 0;
  state.mistakes = 0;
  state.hintsLeft = 3;
  state.timeLeft = state.scene.seconds;
  state.playing = true;
  state.paused = false;
  state.over = false;
  state.hintKey = null;
  state.wrongMark = null;
  state.popMarks.clear();
  state.cursor = { x: W / 2, y: H / 2, show: false };
  state.lastTickSecond = -1;
  $('menuOverlay').hidden = true;
  $('endOverlay').hidden = true;
  $('pauseOverlay').hidden = true;
  paintScene();
  refreshHud();
  say(`${state.scene.name}: find ${state.scene.diffs.length} differences!`);
}

function endScene(won) {
  state.playing = false;
  state.over = true;
  let stars = 0;
  if (won) {
    const timeBonus = Math.round(state.timeLeft) * 10;
    state.score += timeBonus;
    stars = 1 + (state.mistakes <= 2 ? 1 : 0) + (state.timeLeft >= state.scene.seconds * 0.3 ? 1 : 0);
    if (stars > (state.stars[state.scene.id] || 0)) {
      state.stars[state.scene.id] = stars;
      saveStars();
    }
    $('endTitle').textContent = `🎉 ${state.scene.name} cleared!`;
    $('endText').textContent =
      `Every difference found with ${fmtTime(state.timeLeft)} to spare ` +
      `(+${timeBonus} time bonus). Score ${state.score}, ${state.mistakes} wrong guess${state.mistakes === 1 ? '' : 'es'}.`;
    playWin();
  } else {
    $('endTitle').textContent = '🕯️ The lanterns burned out…';
    $('endText').textContent =
      `${remaining()} difference${remaining() === 1 ? ' was' : 's were'} still hiding — ` +
      `the dashed rings show where. Score ${state.score}.`;
    playLose();
  }
  $('endStars').textContent = '★★★'.slice(0, stars) + '☆☆☆'.slice(0, 3 - stars);
  $('nextBtn').style.display = state.sceneIndex < SCENES.length - 1 ? '' : 'none';
  $('endOverlay').hidden = false;
  refreshHud();
  buildMenu();
}

function guess(x, y, panelIndex) {
  if (!state.playing || state.paused) return;
  // Nearest unfound difference whose ring contains the click.
  let best = null;
  let bestDist = Infinity;
  for (const d of state.scene.diffs) {
    if (state.found.has(d.key)) continue;
    const dist = Math.hypot(x - d.x, y - d.y);
    if (dist <= Math.max(30, d.r) && dist < bestDist) {
      best = d;
      bestDist = dist;
    }
  }
  if (best) {
    state.found.add(best.key);
    state.popMarks.set(best.key, performance.now());
    if (state.hintKey === best.key) state.hintKey = null;
    const gained = 100 * (1 + Math.min(state.streak, 4));
    state.score += gained;
    state.streak += 1;
    playFound(state.streak);
    say(`✓ Found it — ${best.label}! +${gained} · ${remaining()} left`);
    if (remaining() === 0) {
      refreshHud();
      setTimeout(() => endScene(true), 650);
      state.playing = false; // freeze the clock during the celebration
      state.over = false;
    }
  } else {
    state.mistakes += 1;
    state.streak = 0;
    state.timeLeft = Math.max(0, state.timeLeft - 5);
    state.wrongMark = { x, y, panel: panelIndex, until: performance.now() + 650 };
    const box = panels[panelIndex].box;
    box.classList.remove('shake');
    void box.offsetWidth;
    box.classList.add('shake');
    playWrong();
    say('✗ Nothing there — 5 seconds gone!');
    if (state.timeLeft <= 0) endScene(false);
  }
  refreshHud();
}

function useHint() {
  if (!state.playing || state.paused || state.hintsLeft <= 0) return;
  const unfound = state.scene.diffs.filter((d) => !state.found.has(d.key));
  if (!unfound.length) return;
  const pick = unfound[Math.floor(Math.random() * unfound.length)];
  state.hintsLeft -= 1;
  state.score = Math.max(0, state.score - 150);
  state.hintKey = pick.key;
  state.hintUntil = performance.now() + 2400;
  playHint();
  say('💡 The teal ring is circling one of them… (−150)');
  refreshHud();
}

function setPaused(value) {
  if (!state.playing) return;
  state.paused = value;
  $('pauseOverlay').hidden = !value;
  $('pauseBtn').textContent = value ? '▶ Resume' : '⏸ Pause';
}

function buildMenu() {
  const grid = $('levelGrid');
  grid.innerHTML = '';
  SCENES.forEach((scene, i) => {
    const btn = document.createElement('button');
    btn.className = 'levelBtn';
    const stars = state.stars[scene.id] || 0;
    btn.innerHTML =
      `<b>${i + 1}. ${scene.name}</b>` +
      `<span>${scene.diffs.length} differences · ${fmtTime(scene.seconds)}</span><br>` +
      `<span>${scene.blurb}</span><br>` +
      `<span class="stars">${'★'.repeat(stars)}${'☆'.repeat(3 - stars)}</span>`;
    btn.addEventListener('click', () => {
      playClick();
      startScene(i);
    });
    grid.appendChild(btn);
  });
}

function panelPoint(event, canvas) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * W,
    y: ((event.clientY - rect.top) / rect.height) * H,
  };
}

panels.forEach((panel, index) => {
  panel.canvas.addEventListener('pointerdown', (event) => {
    const p = panelPoint(event, panel.canvas);
    state.cursor = { x: p.x, y: p.y, show: false };
    guess(p.x, p.y, index);
  });
  panel.canvas.addEventListener('pointermove', (event) => {
    const p = panelPoint(event, panel.canvas);
    state.hover = { x: p.x, y: p.y, panel: index };
  });
  panel.canvas.addEventListener('pointerleave', () => {
    if (state.hover && state.hover.panel === index) state.hover = null;
  });
});

$('hintBtn').addEventListener('click', useHint);
$('pauseBtn').addEventListener('click', () => setPaused(!state.paused));
$('resumeBtn').addEventListener('click', () => setPaused(false));
$('restartBtn').addEventListener('click', () => startScene(state.sceneIndex));
$('scenesBtn').addEventListener('click', () => {
  state.playing = false;
  buildMenu();
  $('menuOverlay').hidden = false;
});
$('againBtn').addEventListener('click', () => startScene(state.sceneIndex));
$('nextBtn').addEventListener('click', () => startScene(Math.min(SCENES.length - 1, state.sceneIndex + 1)));
$('menuBtn').addEventListener('click', () => {
  buildMenu();
  $('endOverlay').hidden = true;
  $('menuOverlay').hidden = false;
});
$('lensBtn').addEventListener('click', () => {
  state.lens = !state.lens;
  $('lensBtn').textContent = state.lens ? '🔍 Magnifier: on' : '🔍 Magnifier: off';
  playClick();
});
$('soundBtn').addEventListener('click', () => {
  const nowMuted = setMuted(!isMuted());
  $('soundBtn').textContent = nowMuted ? '🔇 Muted' : '🔊 Sound';
  if (!nowMuted) playClick();
});

document.addEventListener('keydown', (event) => {
  const step = event.shiftKey ? 42 : 16;
  const key = event.key.toLowerCase();
  if (['arrowleft', 'arrowright', 'arrowup', 'arrowdown', ' '].includes(key)) event.preventDefault();
  if (key === 'arrowleft' || key === 'a') { state.cursor.x = Math.max(0, state.cursor.x - step); state.cursor.show = true; }
  else if (key === 'arrowright' || key === 'd') { state.cursor.x = Math.min(W, state.cursor.x + step); state.cursor.show = true; }
  else if (key === 'arrowup' || key === 'w') { state.cursor.y = Math.max(0, state.cursor.y - step); state.cursor.show = true; }
  else if (key === 'arrowdown' || key === 's') { state.cursor.y = Math.min(H, state.cursor.y + step); state.cursor.show = true; }
  else if (key === 'enter' || key === ' ') {
    if (state.cursor.show) guess(state.cursor.x, state.cursor.y, 1);
  } else if (key === 'h') useHint();
  else if (key === 'p' || key === 'escape') setPaused(!state.paused);
  else if (key === 'm') $('lensBtn').click();
  else if (key === 'r' && state.playing) startScene(state.sceneIndex);
});

/* Screenshot staging: ?shot=cover|bakery|menu|win poses the game
   mid-hunt so the maker can photograph real renders of it. */
function stageShot(kind) {
  if (kind === 'menu') {
    buildMenu();
    paintScene();
    refreshHud();
    return;
  }
  const scenePose = { harbor: 1, cabin: 2, observatory: 4, reef: 5 }[kind];
  if (scenePose !== undefined) {
    startScene(scenePose);
    for (const d of state.scene.diffs.slice(0, 2)) state.found.add(d.key);
    state.score = 300;
    state.streak = 2;
    state.timeLeft = Math.round(state.scene.seconds * 0.68);
    say(`✓ Found it — ${state.scene.diffs[1].label}! +200 · ${remaining()} left`);
  } else if (kind === 'bakery') {
    startScene(3);
    for (const d of state.scene.diffs.slice(0, 3)) state.found.add(d.key);
    state.score = 700;
    state.streak = 3;
    state.timeLeft = 74;
    say('✓ Found it — the clock hands moved! +400 · 6 left');
  } else if (kind === 'win') {
    startScene(1);
    for (const d of state.scene.diffs) state.found.add(d.key);
    state.score = 2100;
    state.mistakes = 1;
    state.timeLeft = 41;
    endScene(true);
    return;
  } else {
    // cover: first scene, two found, three still hiding
    startScene(0);
    for (const d of state.scene.diffs.slice(0, 2)) state.found.add(d.key);
    state.score = 300;
    state.streak = 2;
    state.timeLeft = 63;
    say('✓ Found it — the middle lantern turned teal! +200 · 3 left');
  }
  state.playing = false; // hold the pose; the clock stays put
  refreshHud();
  $('hintBtn').disabled = false; // pose as mid-hunt, not game-over
}

buildMenu();
paintScene();
refreshHud();
const shot = new URLSearchParams(location.search).get('shot');
if (shot) stageShot(shot);
requestAnimationFrame(frame);
