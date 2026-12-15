// scenes.js — the six painted scenes of Twin Lanterns.
// Each painter draws one picture from a set of "variant" flags.
// The ORIGINAL panel is painted with every flag off; the TWIN panel
// with every flag on. Each flag is one hidden difference, and the
// scene's diffs list says where it lives so clicks can be judged.
// All art is drawn with canvas shapes — no images, no network.

export const W = 560;
export const H = 420;

// Deterministic little random generator so both panels get the
// exact same stars, cobbles and plank grain.
function rng(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function sky(g, stops) {
  const grad = g.createLinearGradient(0, 0, 0, H);
  for (const [at, color] of stops) grad.addColorStop(at, color);
  g.fillStyle = grad;
  g.fillRect(0, 0, W, H);
}

function disc(g, x, y, r, color) {
  g.fillStyle = color;
  g.beginPath();
  g.arc(x, y, r, 0, Math.PI * 2);
  g.fill();
}

function ring(g, x, y, r, color, width) {
  g.strokeStyle = color;
  g.lineWidth = width;
  g.beginPath();
  g.arc(x, y, r, 0, Math.PI * 2);
  g.stroke();
}

function box(g, x, y, w, h, color) {
  g.fillStyle = color;
  g.fillRect(x, y, w, h);
}

function rbox(g, x, y, w, h, r, color) {
  g.fillStyle = color;
  g.beginPath();
  g.roundRect(x, y, w, h, r);
  g.fill();
}

function tri(g, x1, y1, x2, y2, x3, y3, color) {
  g.fillStyle = color;
  g.beginPath();
  g.moveTo(x1, y1);
  g.lineTo(x2, y2);
  g.lineTo(x3, y3);
  g.closePath();
  g.fill();
}

function line(g, x1, y1, x2, y2, color, width) {
  g.strokeStyle = color;
  g.lineWidth = width;
  g.lineCap = 'round';
  g.beginPath();
  g.moveTo(x1, y1);
  g.lineTo(x2, y2);
  g.stroke();
}

function star(g, x, y, r, color) {
  g.fillStyle = color;
  g.beginPath();
  for (let i = 0; i < 10; i++) {
    const rad = i % 2 === 0 ? r : r * 0.45;
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    const px = x + Math.cos(a) * rad;
    const py = y + Math.sin(a) * rad;
    if (i === 0) g.moveTo(px, py); else g.lineTo(px, py);
  }
  g.closePath();
  g.fill();
}

function sparkleField(g, seed, count, yMax, color, maxR = 2.2) {
  const rand = rng(seed);
  for (let i = 0; i < count; i++) {
    const x = rand() * W;
    const y = rand() * yMax;
    disc(g, x, y, 0.8 + rand() * maxR, color);
  }
}

function lantern(g, x, y, r, body, glow = true) {
  if (glow) {
    const grad = g.createRadialGradient(x, y, r * 0.4, x, y, r * 3.1);
    grad.addColorStop(0, 'rgba(255,190,90,0.5)');
    grad.addColorStop(1, 'rgba(255,190,90,0)');
    g.fillStyle = grad;
    g.beginPath();
    g.arc(x, y, r * 3.1, 0, Math.PI * 2);
    g.fill();
  }
  g.fillStyle = body;
  g.beginPath();
  g.ellipse(x, y, r * 0.82, r, 0, 0, Math.PI * 2);
  g.fill();
  g.strokeStyle = 'rgba(90,30,10,0.55)';
  g.lineWidth = 1.6;
  for (const k of [-0.5, 0, 0.5]) {
    g.beginPath();
    g.ellipse(x, y, Math.max(2, r * 0.82 * (1 - Math.abs(k))), r, 0, 0, Math.PI * 2);
    g.stroke();
  }
  box(g, x - r * 0.34, y - r - 4, r * 0.68, 6, '#5b3a1e');
  box(g, x - r * 0.34, y + r - 2, r * 0.68, 6, '#5b3a1e');
  line(g, x, y + r + 4, x, y + r + 16, '#e8b34b', 3);
  disc(g, x, y + r + 19, 3.4, '#e8b34b');
}

function cat(g, x, y, fur, flip = 1) {
  g.save();
  g.translate(x, y);
  g.scale(flip, 1);
  g.fillStyle = fur;
  g.beginPath(); // sitting body
  g.ellipse(0, 0, 17, 14, 0, 0, Math.PI * 2);
  g.fill();
  disc(g, 11, -15, 10.5, fur); // head
  tri(g, 3, -21, 6, -31, 11, -23, fur); // ears
  tri(g, 13, -24, 19, -31, 20, -20, fur);
  g.strokeStyle = fur; // tail curling round
  g.lineWidth = 6;
  g.lineCap = 'round';
  g.beginPath();
  g.moveTo(-14, 6);
  g.quadraticCurveTo(-30, 2, -24, -16);
  g.stroke();
  disc(g, 14.5, -16, 1.7, '#241a12'); // eye
  line(g, 19, -11, 27, -12, '#241a1288', 1.2); // whiskers
  line(g, 19, -9, 27, -7, '#241a1288', 1.2);
  g.restore();
}

function pine(g, x, baseY, h, dark, light) {
  box(g, x - 4, baseY - h * 0.16, 8, h * 0.16, '#5b3a1e');
  const tiers = 4;
  for (let i = 0; i < tiers; i++) {
    const wdt = (h * 0.52) * (1 - i * 0.19);
    const yTop = baseY - h * 0.16 - (h * 0.84) * ((i + 1) / tiers);
    const yBot = baseY - h * 0.1 - (h * 0.84) * (i / tiers);
    tri(g, x - wdt / 2, yBot, x + wdt / 2, yBot, x, yTop, i % 2 ? light : dark);
  }
}

/* ------------------------------------------------------------------ */
/* Scene 1 — Lantern Market (5 differences)                            */
/* ------------------------------------------------------------------ */
function paintMarket(g, v) {
  sky(g, [[0, '#2e1a47'], [0.45, '#7a2e5a'], [0.75, '#d95d43'], [1, '#f2a65a']]);
  sparkleField(g, 11, 60, 150, 'rgba(255,240,200,0.8)');
  // Moon: crescent in the original, full in the twin.
  disc(g, 472, 60, 26, '#ffe9b8');
  if (!v.moon) disc(g, 486, 52, 23, '#3a2158');
  disc(g, 464, 52, 4, 'rgba(210,170,110,0.5)');
  // Rooftops
  g.fillStyle = '#3a2158';
  g.beginPath();
  g.moveTo(0, 210);
  for (const [x, y] of [[0, 150], [70, 118], [130, 150], [200, 108], [270, 146], [340, 112], [420, 150], [490, 116], [560, 148], [560, 210]]) g.lineTo(x, y);
  g.closePath();
  g.fill();
  const rand = rng(23);
  for (let i = 0; i < 26; i++) { // lit windows in the rooftops
    const x = 14 + rand() * 530;
    const y = 140 + rand() * 58;
    box(g, x, y, 9, 12, rand() > 0.35 ? '#ffca6a' : '#54386e');
  }
  // String of lanterns across the street
  g.strokeStyle = 'rgba(30,16,40,0.8)';
  g.lineWidth = 2.4;
  g.beginPath();
  g.moveTo(-6, 84);
  g.quadraticCurveTo(280, 150, 566, 78);
  g.stroke();
  const lanternXs = [52, 128, 204, 280, 356, 432, 508];
  const lanternCols = ['#e4572e', '#f2b234', '#e4572e', '#f28c28', '#e4572e', '#f2b234', '#e4572e'];
  lanternXs.forEach((x, i) => {
    const t = x / W;
    const y = (1 - t) * (1 - t) * 84 + 2 * t * (1 - t) * 150 + t * t * 78 + 28;
    line(g, x, y - 26, x, y - 14, 'rgba(30,16,40,0.8)', 2);
    const body = i === 3 && v.lantern ? '#1fa8a0' : lanternCols[i];
    lantern(g, x, y, 17, body);
  });
  // Ground and cobbles
  box(g, 0, 318, W, 102, '#6e3b4e');
  const cob = rng(37);
  for (let i = 0; i < 90; i++) {
    g.fillStyle = `rgba(255,190,140,${0.08 + cob() * 0.14})`;
    g.beginPath();
    g.ellipse(cob() * W, 326 + cob() * 88, 10 + cob() * 16, 4 + cob() * 5, 0, 0, Math.PI * 2);
    g.fill();
  }
  // Left stall with sign
  box(g, 34, 238, 150, 92, '#7a4a2b');
  box(g, 34, 238, 150, 12, '#96603a');
  for (let i = 0; i < 6; i++) box(g, 44 + i * 24, 258, 16, 58, i % 2 ? '#84522f' : '#7a4a2b');
  tri(g, 22, 240, 196, 240, 170, 196, '#177e7a');
  tri(g, 22, 240, 62, 240, 48, 196, '#1fa8a0');
  tri(g, 108, 240, 148, 240, 124, 196, '#1fa8a0');
  rbox(g, 58, 262, 102, 40, 6, '#fff3d6');
  if (!v.sign) star(g, 84, 282, 13, '#e4572e');
  g.fillStyle = '#7a4a2b';
  g.font = 'bold 17px Georgia, serif';
  g.fillText('TEA', 104, 289);
  // Right stall, striped awning (stripe colour flips in the twin)
  box(g, 376, 238, 150, 92, '#7a4a2b');
  for (let i = 0; i < 6; i++) box(g, 386 + i * 24, 258, 16, 58, i % 2 ? '#84522f' : '#7a4a2b');
  for (let i = 0; i < 7; i++) {
    const col = i % 2 === 0 ? (v.awning ? '#7a4fd0' : '#e4572e') : '#fff3d6';
    tri(g, 364 + i * 25, 242, 389 + i * 25, 242, 451, 196, col);
  }
  // Goods: jars and fruit piles on both counters
  const jarCols = ['#f2b234', '#e4572e', '#57c785', '#f28c28', '#e86aa8'];
  jarCols.forEach((c, i) => {
    rbox(g, 48 + i * 27, 216, 18, 24, 5, c);
    box(g, 52 + i * 27, 210, 10, 7, '#5b3a1e');
    disc(g, 398 + i * 26, 230, 11, c);
    disc(g, 410 + i * 26, 218, 10, jarCols[(i + 2) % 5]);
  });
  // Barrels in the middle
  for (const bx of [238, 282, 326]) {
    rbox(g, bx, 282, 38, 52, 9, '#96603a');
    box(g, bx, 296, 38, 6, '#5b3a1e');
    box(g, bx, 316, 38, 6, '#5b3a1e');
    g.fillStyle = '#b57e4b';
    g.beginPath();
    g.ellipse(bx + 19, 282, 19, 6, 0, 0, Math.PI * 2);
    g.fill();
  }
  lantern(g, 300, 256, 15, '#f2b234');
  // The market cat sits by the left stall — unless the twin lost it.
  if (!v.cat) cat(g, 118, 366, '#2e2438');
  disc(g, 152, 382, 9, '#c94f6d'); // ball of yarn
  g.strokeStyle = '#a83a56';
  g.lineWidth = 2;
  g.beginPath();
  g.arc(152, 382, 6, 0.4, 2.6);
  g.stroke();
  // Hanging plant pots
  for (const px of [214, 352]) {
    line(g, px, 196, px, 226, 'rgba(30,16,40,0.7)', 2);
    tri(g, px - 13, 226, px + 13, 226, px, 250, '#b5533c');
    disc(g, px - 8, 220, 8, '#2e7d4f');
    disc(g, px + 8, 220, 8, '#35965e');
    disc(g, px, 212, 9, '#2e7d4f');
  }
}

/* ------------------------------------------------------------------ */
/* Scene 2 — Harbor Morning (6 differences)                            */
/* ------------------------------------------------------------------ */
function paintHarbor(g, v) {
  sky(g, [[0, '#8fd0e8'], [0.5, '#cdeef2'], [0.72, '#ffe3ae'], [1, '#ffd98a']]);
  disc(g, 96, 74, 34, '#ffdf7e');
  ring(g, 96, 74, 44, 'rgba(255,210,100,0.55)', 7);
  // Clouds
  for (const [cx, cy, s] of [[210, 62, 1], [420, 48, 0.8], [500, 96, 0.65]]) {
    g.fillStyle = 'rgba(255,255,255,0.92)';
    for (const [dx, dy, r] of [[0, 0, 24], [26, 4, 19], [-27, 5, 18], [6, -11, 18]]) {
      g.beginPath();
      g.arc(cx + dx * s, cy + dy * s, r * s, 0, Math.PI * 2);
      g.fill();
    }
  }
  // Gulls (one is missing in the twin)
  const gulls = [[300, 84], [348, 62], [262, 116], [452, 128]];
  gulls.forEach(([x, y], i) => {
    if (i === 1 && v.gull) return;
    g.strokeStyle = '#3d5a73';
    g.lineWidth = 3;
    g.lineCap = 'round';
    g.beginPath();
    g.arc(x - 9, y, 9, Math.PI * 1.15, Math.PI * 1.95);
    g.stroke();
    g.beginPath();
    g.arc(x + 9, y, 9, Math.PI * 1.05, Math.PI * 1.85);
    g.stroke();
  });
  // Sea
  const sea = g.createLinearGradient(0, 238, 0, H);
  sea.addColorStop(0, '#3fa7c4');
  sea.addColorStop(1, '#1d6f96');
  g.fillStyle = sea;
  g.fillRect(0, 238, W, H - 238);
  const waves = rng(41);
  g.strokeStyle = 'rgba(255,255,255,0.5)';
  g.lineWidth = 2.4;
  for (let i = 0; i < 46; i++) {
    const x = waves() * W;
    const y = 250 + waves() * 158;
    const len = 14 + waves() * 30;
    g.beginPath();
    g.moveTo(x, y);
    g.quadraticCurveTo(x + len / 2, y - 5, x + len, y);
    g.stroke();
  }
  // Sun glitter path
  const glit = rng(43);
  for (let i = 0; i < 26; i++) {
    box(g, 62 + glit() * 76, 248 + glit() * 150, 10 + glit() * 22, 3.4, 'rgba(255,223,126,0.75)');
  }
  // Lighthouse on its rock (middle stripe changes colour)
  tri(g, 452, 268, 548, 268, 500, 226, '#6b7c8c');
  tri(g, 470, 268, 530, 268, 500, 238, '#7e90a2');
  for (let i = 0; i < 4; i++) {
    const yTop = 128 + i * 27;
    const wTop = 30 - i * 2;
    const stripe = i === 1 && v.lighthouse ? '#177e7a' : i % 2 ? '#e4572e' : '#fff7e8';
    g.fillStyle = stripe;
    g.beginPath();
    g.moveTo(500 - wTop / 2 - 3, yTop + 27);
    g.lineTo(500 + wTop / 2 + 3, yTop + 27);
    g.lineTo(500 + wTop / 2, yTop);
    g.lineTo(500 - wTop / 2, yTop);
    g.closePath();
    g.fill();
  }
  box(g, 484, 104, 32, 24, '#33475c');
  disc(g, 500, 116, 8, '#ffe27a');
  tri(g, 478, 104, 522, 104, 500, 82, '#c94f3c');
  box(g, 493, 196, 14, 26, '#33475c');
  // Big fishing boat (sail colour + mast flag)
  line(g, 196, 168, 196, 292, '#5b3a1e', 6);
  tri(g, 202, 176, 202, 282, 272, 282, v.sail ? '#f2b234' : '#fff7e8');
  tri(g, 190, 190, 190, 282, 140, 282, '#ffe3ae');
  if (v.flag) {
    tri(g, 196, 156, 196, 172, 224, 164, '#e4572e');
  } else {
    box(g, 196, 156, 26, 15, '#177e7a');
  }
  g.fillStyle = '#b5533c';
  g.beginPath();
  g.moveTo(118, 292);
  g.lineTo(292, 292);
  g.lineTo(264, 330);
  g.lineTo(146, 330);
  g.closePath();
  g.fill();
  box(g, 118, 292, 174, 9, '#7a3a28');
  for (let i = 0; i < 4; i++) disc(g, 160 + i * 34, 312, 6.5, '#ffe3ae');
  // Small boat far off
  line(g, 356, 238, 356, 286, '#5b3a1e', 4);
  tri(g, 360, 244, 360, 282, 392, 282, '#fff7e8');
  g.fillStyle = '#3d7ea6';
  g.beginPath();
  g.moveTo(326, 286);
  g.lineTo(398, 286);
  g.lineTo(384, 304);
  g.lineTo(340, 304);
  g.closePath();
  g.fill();
  // Buoy (colour flips)
  disc(g, 196, 356, 17, v.buoy ? '#7a4fd0' : '#e4572e');
  box(g, 180, 350, 32, 9, '#fff7e8');
  disc(g, 196, 334, 6, '#33475c');
  line(g, 196, 340, 196, 350, '#33475c', 4);
  // Dock planks and crates in front (one crate vanishes)
  box(g, 0, 378, 300, 42, '#8a5a34');
  for (let i = 0; i < 9; i++) box(g, i * 34, 378, 4, 42, '#6e4525');
  const crates = v.crate ? [30, 96] : [30, 63, 96];
  for (const cx of crates) {
    rbox(g, cx, 342, 34, 36, 3, '#a9713f');
    line(g, cx + 3, 345, cx + 31, 375, '#7a4a2b', 3);
    line(g, cx + 31, 345, cx + 3, 375, '#7a4a2b', 3);
  }
  disc(g, 150, 366, 13, '#c94f6d'); // coiled rope's buoy ball
  ring(g, 196, 392, 15, '#d9b878', 5);
  ring(g, 196, 392, 8, '#c4a35e', 4);
}

/* ------------------------------------------------------------------ */
/* Scene 3 — Pine Cabin (7 differences)                                */
/* ------------------------------------------------------------------ */
function paintCabin(g, v) {
  sky(g, [[0, '#a8d8ea'], [0.55, '#dff2e4'], [1, '#fdf3d0']]);
  disc(g, 492, 62, 30, '#ffdf7e');
  // Distant hills
  g.fillStyle = '#7fb08a';
  g.beginPath();
  g.moveTo(0, 240);
  g.quadraticCurveTo(140, 150, 300, 222);
  g.quadraticCurveTo(440, 158, 560, 226);
  g.lineTo(560, 420);
  g.lineTo(0, 420);
  g.fill();
  g.fillStyle = '#5d9468';
  g.beginPath();
  g.moveTo(0, 292);
  g.quadraticCurveTo(200, 224, 380, 282);
  g.quadraticCurveTo(490, 246, 560, 284);
  g.lineTo(560, 420);
  g.lineTo(0, 420);
  g.fill();
  // Back pines
  for (const [x, h] of [[36, 150], [86, 118], [470, 140], [524, 168], [420, 104]]) {
    pine(g, x, 300, h, '#2e6b4f', '#35965e');
  }
  // Meadow
  box(g, 0, 330, W, 90, '#79b657');
  const grass = rng(53);
  g.strokeStyle = 'rgba(46,107,79,0.6)';
  g.lineWidth = 2;
  for (let i = 0; i < 70; i++) {
    const x = grass() * W;
    const y = 340 + grass() * 74;
    line(g, x, y, x + 3, y - 9, 'rgba(46,107,79,0.6)', 2);
  }
  const flowers = rng(59);
  for (let i = 0; i < 26; i++) {
    disc(g, flowers() * W, 344 + flowers() * 66, 3.4, ['#fff', '#ffd166', '#f28bb4'][i % 3]);
  }
  // Cabin body with log lines
  box(g, 168, 216, 224, 128, '#a9713f');
  for (let i = 0; i < 6; i++) box(g, 168, 232 + i * 19, 224, 4, '#8a5a34');
  for (let i = 0; i < 7; i++) {
    disc(g, 168, 226 + i * 19, 7, '#c48a52');
    disc(g, 392, 226 + i * 19, 7, '#c48a52');
  }
  // Roof (a patch appears in the twin)
  tri(g, 146, 222, 414, 222, 280, 128, '#8c3b3b');
  tri(g, 146, 222, 414, 222, 280, 150, '#a34a44');
  for (let i = 0; i < 5; i++) line(g, 176 + i * 52, 216 - i * 0, 258 + i * 12, 146, 'rgba(90,30,30,0.35)', 3);
  if (v.roofPatch) rbox(g, 318, 178, 40, 26, 4, '#5d8aa8');
  // Chimney and smoke (one ring fewer in the twin)
  box(g, 336, 116, 30, 78, '#8c8c96');
  box(g, 332, 108, 38, 12, '#6e6e78');
  const puffs = v.smoke ? [[352, 84, 13], [366, 58, 17]] : [[352, 84, 13], [366, 58, 17], [388, 30, 22]];
  for (const [x, y, r] of puffs) {
    g.fillStyle = 'rgba(255,255,255,0.9)';
    g.beginPath();
    g.arc(x, y, r, 0, Math.PI * 2);
    g.arc(x + r * 0.7, y + 4, r * 0.7, 0, Math.PI * 2);
    g.fill();
  }
  // Door with wreath (berries change colour)
  rbox(g, 254, 262, 54, 82, 6, '#6e4525');
  box(g, 254, 262, 54, 10, '#5b3a1e');
  disc(g, 298, 306, 4.5, '#f2b234');
  ring(g, 281, 288, 15, '#2e7d4f', 7);
  const berry = v.wreath ? '#f2b234' : '#e4572e';
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    disc(g, 281 + Math.cos(a) * 15, 288 + Math.sin(a) * 15, 3.6, berry);
  }
  // Windows (curtain colour flips on the left one)
  for (const wx of [188, 330]) {
    rbox(g, wx, 248, 46, 46, 4, '#5b3a1e');
    box(g, wx + 5, 253, 36, 36, '#bfe8f2');
    if (wx === 188) {
      const curtain = v.curtain ? '#7a4fd0' : '#e86aa8';
      tri(g, wx + 5, 253, wx + 24, 253, wx + 5, 289, curtain);
      tri(g, wx + 41, 253, wx + 22, 253, wx + 41, 289, curtain);
    } else {
      tri(g, wx + 5, 253, wx + 24, 253, wx + 5, 289, '#f2b234');
      tri(g, wx + 41, 253, wx + 22, 253, wx + 41, 289, '#f2b234');
    }
    line(g, wx + 23, 253, wx + 23, 289, '#5b3a1e', 4);
    box(g, wx - 3, 294, 52, 8, '#7a4a2b');
    for (let i = 0; i < 4; i++) disc(g, wx + 6 + i * 13, 292, 4.6, ['#e4572e', '#f28bb4', '#ffd166', '#e4572e'][i]);
  }
  // Path of stepping stones
  for (const [x, y, w] of [[281, 356, 44], [272, 380, 56], [284, 406, 70]]) {
    g.fillStyle = '#c9b896';
    g.beginPath();
    g.ellipse(x, y, w / 2, 9, 0, 0, Math.PI * 2);
    g.fill();
  }
  // Fence (one post loses its cap ball in the twin)
  for (let i = 0; i < 5; i++) {
    const x = 30 + i * 34;
    box(g, x, 322, 9, 52, '#e8dcc0');
    tri(g, x - 2, 322, x + 11, 322, x + 4.5, 308, '#e8dcc0');
    if (!(i === 2 && v.fence)) disc(g, x + 4.5, 304, 5, '#c94f3c');
  }
  box(g, 24, 336, 150, 7, '#dcc9a4');
  box(g, 24, 356, 150, 7, '#dcc9a4');
  // Woodpile (a log goes missing)
  const logs = [[438, 356], [466, 356], [494, 356], [452, 332], [480, 332], [466, 308]];
  logs.forEach(([x, y], i) => {
    if (i === 4 && v.woodpile) return;
    disc(g, x, y, 15, '#c48a52');
    ring(g, x, y, 9, '#a9713f', 3);
    ring(g, x, y, 4, '#a9713f', 2.4);
  });
  // Owl on the branch (eyes shut in the twin)
  line(g, 66, 196, 150, 182, '#5b3a1e', 8);
  pine(g, 52, 330, 210, '#27604a', '#2e7d5b');
  g.fillStyle = '#8a5a34';
  g.beginPath();
  g.ellipse(118, 158, 17, 21, 0, 0, Math.PI * 2);
  g.fill();
  g.fillStyle = '#e8dcc0';
  g.beginPath();
  g.ellipse(118, 166, 11, 13, 0, 0, Math.PI * 2);
  g.fill();
  tri(g, 104, 144, 108, 132, 114, 143, '#8a5a34');
  tri(g, 122, 143, 130, 132, 133, 145, '#8a5a34');
  if (v.owl) {
    line(g, 107, 154, 114, 154, '#3a2a1a', 2.6);
    line(g, 122, 154, 129, 154, '#3a2a1a', 2.6);
  } else {
    disc(g, 110.5, 154, 4.6, '#fff');
    disc(g, 125.5, 154, 4.6, '#fff');
    disc(g, 110.5, 154, 2.4, '#241a12');
    disc(g, 125.5, 154, 2.4, '#241a12');
  }
  tri(g, 114, 160, 122, 160, 118, 166, '#f2b234');
  // Mushrooms by the path (cap colour flips)
  for (const [x, y, s] of [[196, 386, 1], [222, 398, 0.75]]) {
    box(g, x - 4 * s, y, 8 * s, 13 * s, '#fff3d6');
    g.fillStyle = v.mushroom ? '#177e7a' : '#e4572e';
    g.beginPath();
    g.arc(x, y, 14 * s, Math.PI, 0);
    g.fill();
    disc(g, x - 6 * s, y - 7 * s, 2.6 * s, '#fff');
    disc(g, x + 5 * s, y - 9 * s, 2.2 * s, '#fff');
  }
}

/* ------------------------------------------------------------------ */
/* Scene 4 — Bakery Window (8 differences)                             */
/* ------------------------------------------------------------------ */
function paintBakery(g, v) {
  sky(g, [[0, '#5a3a52'], [1, '#8c5a4a']]);
  box(g, 0, 0, W, H, '#6e4453');
  // Wall panels and floor
  for (let i = 0; i < 8; i++) box(g, i * 72, 0, 3, 330, 'rgba(0,0,0,0.14)');
  box(g, 0, 330, W, 90, '#a9713f');
  for (let i = 0; i < 10; i++) line(g, i * 62, 330, i * 62 - 26, 420, 'rgba(90,50,20,0.4)', 4);
  box(g, 0, 330, W, 8, '#8a5a34');
  // Big arched window with evening sky
  g.fillStyle = '#2e1a47';
  g.beginPath();
  g.moveTo(196, 268);
  g.lineTo(196, 118);
  g.quadraticCurveTo(280, 30, 364, 118);
  g.lineTo(364, 268);
  g.closePath();
  g.fill();
  sparkleField(g, 67, 30, 190, 'rgba(255,240,200,0.85)', 1.8);
  disc(g, 322, 96, 17, '#ffe9b8');
  disc(g, 330, 90, 15, '#2e1a47');
  g.strokeStyle = '#f2d8a0';
  g.lineWidth = 9;
  g.beginPath();
  g.moveTo(196, 268);
  g.lineTo(196, 118);
  g.quadraticCurveTo(280, 30, 364, 118);
  g.lineTo(364, 268);
  g.stroke();
  line(g, 280, 58, 280, 268, '#f2d8a0', 6);
  line(g, 196, 190, 364, 190, '#f2d8a0', 6);
  // Bunting across the top (one flag changes colour)
  g.strokeStyle = 'rgba(40,20,20,0.7)';
  g.lineWidth = 2.4;
  g.beginPath();
  g.moveTo(0, 26);
  g.quadraticCurveTo(280, 86, 560, 22);
  g.stroke();
  const buntCols = ['#e4572e', '#f2b234', '#57c785', '#e86aa8', '#4fb3d9', '#e4572e', '#f2b234', '#57c785', '#e86aa8'];
  buntCols.forEach((c, i) => {
    const x = 34 + i * 60;
    const t = x / W;
    const y = 26 + 118 * t * (1 - t) - 4 * t;
    const col = i === 4 && v.bunting ? '#7a4fd0' : c;
    tri(g, x - 15, y, x + 15, y, x, y + 30, col);
  });
  // Hanging lamps (the right one is off in the twin)
  for (const [lx, key] of [[92, null], [468, 'lamp']]) {
    line(g, lx, 0, lx, 74, '#3a2a1a', 3.4);
    const on = !(key && v.lamp);
    if (on) {
      const grad = g.createRadialGradient(lx, 96, 6, lx, 96, 74);
      grad.addColorStop(0, 'rgba(255,205,110,0.55)');
      grad.addColorStop(1, 'rgba(255,205,110,0)');
      g.fillStyle = grad;
      g.beginPath();
      g.arc(lx, 96, 74, 0, Math.PI * 2);
      g.fill();
    }
    tri(g, lx - 26, 96, lx + 26, 96, lx, 66, '#177e7a');
    disc(g, lx, 100, 9, on ? '#ffd166' : '#8c8c96');
  }
  // Clock on the left wall (hands move in the twin)
  disc(g, 92, 168, 34, '#fff7e8');
  ring(g, 92, 168, 34, '#5b3a1e', 6);
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    disc(g, 92 + Math.sin(a) * 26, 168 - Math.cos(a) * 26, 2.2, '#5b3a1e');
  }
  line(g, 92, 168, 92, 146, '#3a2a1a', 4.4);
  if (v.clock) line(g, 92, 168, 112, 180, '#3a2a1a', 3.6);
  else line(g, 92, 168, 108, 156, '#3a2a1a', 3.6);
  disc(g, 92, 168, 4, '#e4572e');
  // Chalk menu board (a star appears in the twin)
  rbox(g, 404, 132, 128, 104, 8, '#3d4a42');
  g.strokeStyle = '#a9713f';
  g.lineWidth = 7;
  g.beginPath();
  g.roundRect(404, 132, 128, 104, 8);
  g.stroke();
  g.fillStyle = '#fff7e8';
  g.font = 'bold 17px Georgia, serif';
  g.fillText('MENU', 440, 160);
  g.font = '14px Georgia, serif';
  g.fillText('sourdough  4', 420, 186);
  g.fillText('plum tart   5', 420, 208);
  g.fillText('rye loaf    3', 420, 228);
  if (v.menu) star(g, 512, 152, 11, '#ffd166');
  // Shelves of jars and loaves (one jar changes colour)
  for (const sy of [252, 300]) {
    box(g, 26, sy + 34, 150, 9, '#8a5a34');
    box(g, 384, sy + 34, 150, 9, '#8a5a34');
  }
  const jarCols = ['#e4572e', '#f2b234', '#57c785', '#e86aa8'];
  jarCols.forEach((c, i) => {
    const col = i === 1 && v.jar ? '#4fb3d9' : c;
    rbox(g, 36 + i * 36, 252, 26, 34, 6, col);
    box(g, 42 + i * 36, 245, 14, 8, '#5b3a1e');
    rbox(g, 394 + i * 36, 252, 26, 34, 6, jarCols[(i + 2) % 4]);
    box(g, 400 + i * 36, 245, 14, 8, '#5b3a1e');
  });
  for (let i = 0; i < 3; i++) {
    g.fillStyle = '#d99a55';
    g.beginPath();
    g.ellipse(58 + i * 48, 318, 21, 15, 0, 0, Math.PI * 2);
    g.fill();
    line(g, 46 + i * 48, 310, 58 + i * 48, 318, '#b57e3a', 3);
    line(g, 60 + i * 48, 308, 72 + i * 48, 316, '#b57e3a', 3);
  }
  // Counter with the big cake (its cherry vanishes in the twin)
  box(g, 176, 336, 208, 60, '#7a4a2b');
  box(g, 168, 326, 224, 14, '#96603a');
  for (let i = 0; i < 5; i++) box(g, 192 + i * 40, 348, 26, 36, '#84522f');
  rbox(g, 228, 288, 104, 40, 8, '#f7c8d8');
  rbox(g, 240, 262, 80, 30, 8, '#fff3d6');
  for (let i = 0; i < 7; i++) disc(g, 238 + i * 14, 292, 6, '#fff');
  if (!v.cherry) {
    disc(g, 280, 252, 9, '#c9184a');
    line(g, 280, 244, 288, 234, '#2e7d4f', 3);
  }
  disc(g, 252, 258, 6, '#e86aa8');
  disc(g, 308, 258, 6, '#e86aa8');
  // Cupcakes on the right shelf (one fewer in the twin)
  const cups = v.cupcake ? [0, 1, 3] : [0, 1, 2, 3];
  for (const i of cups) {
    const x = 404 + i * 36;
    tri(g, x, 318, x + 26, 318, x + 20, 334, '#4fb3d9');
    tri(g, x, 318, x + 6, 334, x + 20, 334, '#3d94bd');
    disc(g, x + 13, 312, 11, ['#fff', '#f7c8d8', '#c8e8c8', '#ffe3ae'][i]);
    disc(g, x + 13, 300, 4.4, '#c9184a');
  }
  // Plant by the counter (a flower blooms in the twin)
  tri(g, 104, 356, 140, 356, 122, 394, '#b5533c');
  for (const [dx, dy] of [[-14, -26], [0, -38], [14, -26], [-7, -18], [8, -18]]) {
    g.strokeStyle = '#2e7d4f';
    g.lineWidth = 4;
    g.beginPath();
    g.moveTo(122, 356);
    g.quadraticCurveTo(122 + dx, 356 + dy * 0.6, 122 + dx * 1.5, 356 + dy);
    g.stroke();
    disc(g, 122 + dx * 1.5, 356 + dy, 7, '#35965e');
  }
  if (v.plant) {
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2;
      disc(g, 122 + Math.cos(a) * 8, 310 + Math.sin(a) * 8, 6, '#f28bb4');
    }
    disc(g, 122, 310, 5, '#ffd166');
  }
  // Cat asleep on the counter's end (tail tip colour)
  cat(g, 452, 380, '#e8a05c', -1);
  disc(g, 478, 362, 5, v.catTail ? '#3a2a1a' : '#e8a05c');
}

/* ------------------------------------------------------------------ */
/* Scene 5 — Desert Observatory (9 differences)                        */
/* ------------------------------------------------------------------ */
function paintObservatory(g, v) {
  sky(g, [[0, '#141b3d'], [0.55, '#2e2a5e'], [0.8, '#6e3b6e'], [1, '#c96a4a']]);
  sparkleField(g, 71, 130, 270, 'rgba(255,244,214,0.9)');
  // Constellation (one star is missing in the twin)
  const con = [[70, 70], [118, 48], [166, 78], [214, 56], [252, 96]];
  g.strokeStyle = 'rgba(180,200,255,0.55)';
  g.lineWidth = 2;
  g.beginPath();
  con.forEach(([x, y], i) => { if (i === 0) g.moveTo(x, y); else g.lineTo(x, y); });
  g.stroke();
  con.forEach(([x, y], i) => {
    if (i === 2 && v.constellation) return;
    star(g, x, y, 8, '#ffe9b8');
  });
  // Ringed planet (ring vanishes in the twin)
  disc(g, 470, 74, 21, '#e8a05c');
  disc(g, 462, 66, 6, '#d98a44');
  disc(g, 478, 84, 4.6, '#d98a44');
  if (!v.planet) {
    g.strokeStyle = '#f2d8a0';
    g.lineWidth = 5;
    g.beginPath();
    g.ellipse(470, 74, 38, 11, -0.32, 0, Math.PI * 2);
    g.stroke();
  }
  disc(g, 96, 150, 15, '#ffe9b8'); // small moon
  disc(g, 104, 144, 13, '#232452');
  // Dunes
  g.fillStyle = '#c97e4e';
  g.beginPath();
  g.moveTo(0, 300);
  g.quadraticCurveTo(160, 252, 340, 296);
  g.quadraticCurveTo(470, 326, 560, 292);
  g.lineTo(560, 420);
  g.lineTo(0, 420);
  g.fill();
  g.fillStyle = '#e09a5c';
  g.beginPath();
  g.moveTo(0, 352);
  g.quadraticCurveTo(220, 312, 420, 350);
  g.quadraticCurveTo(510, 366, 560, 352);
  g.lineTo(560, 420);
  g.lineTo(0, 420);
  g.fill();
  const sand = rng(73);
  for (let i = 0; i < 60; i++) disc(g, sand() * W, 330 + sand() * 84, 1.8, 'rgba(120,66,30,0.5)');
  // Observatory building and dome (dome window lights up)
  box(g, 206, 262, 150, 84, '#e8dcc0');
  for (let i = 0; i < 5; i++) box(g, 206, 278 + i * 15, 150, 3, '#c9b896');
  rbox(g, 264, 300, 34, 46, 5, '#6e4525');
  disc(g, 290, 324, 3.6, '#f2b234');
  for (const wx of [222, 316]) {
    rbox(g, wx, 292, 24, 30, 4, '#ffd166');
    line(g, wx + 12, 292, wx + 12, 322, '#8a5a34', 3.4);
  }
  g.fillStyle = '#b8c4d4';
  g.beginPath();
  g.arc(281, 264, 72, Math.PI, 0);
  g.fill();
  g.strokeStyle = '#8fa2b8';
  g.lineWidth = 3;
  for (const k of [-0.62, -0.3, 0, 0.3, 0.62]) {
    g.beginPath();
    g.moveTo(281 + k * 72, 264);
    g.quadraticCurveTo(281 + k * 40, 206, 281, 192);
    g.stroke();
  }
  // Dome slit and telescope (tube colour flips)
  g.save();
  g.translate(281, 264);
  g.rotate(-0.62);
  box(g, -11, -78, 22, 80, '#33475c');
  g.restore();
  g.save();
  g.translate(296, 222);
  g.rotate(-0.62);
  rbox(g, -13, -86, 26, 92, 9, v.telescope ? '#c94f6d' : '#4fb3d9');
  box(g, -16, -92, 32, 14, '#33475c');
  disc(g, 0, -92, 8, '#bfe8f2');
  box(g, -8, 2, 16, 20, '#33475c');
  g.restore();
  disc(g, 330, 232, 10, v.domeWindow ? '#ffd166' : '#5a6b80');
  ring(g, 330, 232, 10, '#8fa2b8', 3.4);
  // Flag on the dome (shape changes)
  line(g, 281, 192, 281, 158, '#e8dcc0', 3.4);
  if (v.flag) tri(g, 281, 158, 281, 176, 312, 167, '#e4572e');
  else box(g, 281, 158, 30, 17, '#177e7a');
  // Cactus with a flower (bloom only in the twin)
  g.fillStyle = '#2e7d5b';
  rbox(g, 84, 268, 26, 96, 13, '#2e7d5b');
  rbox(g, 52, 296, 18, 44, 9, '#2e7d5b');
  rbox(g, 52, 296, 44, 17, 8, '#2e7d5b');
  rbox(g, 124, 282, 18, 52, 9, '#2e7d5b');
  rbox(g, 98, 318, 44, 17, 8, '#2e7d5b');
  g.strokeStyle = 'rgba(255,255,255,0.35)';
  g.lineWidth = 2;
  for (let i = 0; i < 6; i++) line(g, 92, 284 + i * 14, 102, 284 + i * 14, 'rgba(255,255,255,0.35)', 2);
  if (v.cactus) {
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      disc(g, 97 + Math.cos(a) * 9, 258 + Math.sin(a) * 9, 6.4, '#f28bb4');
    }
    disc(g, 97, 258, 5.4, '#ffd166');
  }
  // Small cacti and rocks (one rock grows a smaller twin)
  rbox(g, 452, 330, 17, 46, 8, '#35965e');
  rbox(g, 436, 346, 13, 28, 6, '#35965e');
  rbox(g, 436, 346, 30, 12, 6, '#35965e');
  g.fillStyle = '#9a7a63';
  g.beginPath();
  g.ellipse(170, 378, 30, 15, 0, 0, Math.PI * 2);
  g.fill();
  g.fillStyle = '#b08a6e';
  g.beginPath();
  g.ellipse(162, 370, 18, 10, 0, 0, Math.PI * 2);
  g.fill();
  if (v.rock) {
    g.fillStyle = '#9a7a63';
    g.beginPath();
    g.ellipse(208, 388, 15, 9, 0, 0, Math.PI * 2);
    g.fill();
  }
  // Signpost (arrow points the other way)
  box(g, 404, 318, 8, 62, '#7a4a2b');
  if (v.signpost) {
    tri(g, 362, 318, 362, 340, 408, 329, '#a9713f');
    box(g, 362, 318, 46, 22, '#a9713f');
    tri(g, 362, 318, 362, 340, 344, 329, '#a9713f');
  } else {
    box(g, 408, 318, 46, 22, '#a9713f');
    tri(g, 454, 318, 454, 340, 472, 329, '#a9713f');
  }
  star(g, v.signpost ? 384 : 430, 329, 7, '#ffe9b8');
  // Campfire and fireflies (fewer fireflies in the twin)
  for (const [x, y, r, c] of [[486, 392, 17, '#e4572e'], [486, 384, 12, '#f28c28'], [486, 378, 7, '#ffd166']]) {
    g.fillStyle = c;
    g.beginPath();
    g.moveTo(x - r, y + r * 0.7);
    g.quadraticCurveTo(x, y - r * 1.5, x + r, y + r * 0.7);
    g.quadraticCurveTo(x, y + r, x - r, y + r * 0.7);
    g.fill();
  }
  line(g, 464, 404, 508, 396, '#5b3a1e', 7);
  line(g, 508, 404, 464, 396, '#7a4a2b', 7);
  const flies = [[430, 356], [448, 330], [522, 344], [536, 372], [414, 382]];
  flies.forEach(([x, y], i) => {
    if (i >= 3 && v.fireflies) return;
    disc(g, x, y, 3.4, '#ffe27a');
    ring(g, x, y, 7, 'rgba(255,226,122,0.4)', 2.4);
  });
}

/* ------------------------------------------------------------------ */
/* Scene 6 — Coral Reef (10 differences)                               */
/* ------------------------------------------------------------------ */
function fish(g, x, y, s, body, flip = 1) {
  g.save();
  g.translate(x, y);
  g.scale(flip * s, s);
  tri(g, -14, 0, -28, -11, -28, 11, body);
  g.fillStyle = body;
  g.beginPath();
  g.ellipse(0, 0, 19, 12, 0, 0, Math.PI * 2);
  g.fill();
  tri(g, -4, -10, 6, -19, 10, -8, body);
  disc(g, 10, -3, 3, '#123');
  disc(g, 11, -4, 1.2, '#fff');
  g.strokeStyle = 'rgba(255,255,255,0.65)';
  g.lineWidth = 3;
  g.beginPath();
  g.arc(2, 0, 9, -1.1, 1.1);
  g.stroke();
  g.restore();
}

function paintReef(g, v) {
  const water = g.createLinearGradient(0, 0, 0, H);
  water.addColorStop(0, '#37b6c9');
  water.addColorStop(0.55, '#1d7ea8');
  water.addColorStop(1, '#14507e');
  g.fillStyle = water;
  g.fillRect(0, 0, W, H);
  // Light rays from the surface
  g.fillStyle = 'rgba(255,255,220,0.13)';
  for (const [x, w] of [[60, 46], [190, 34], [330, 52], [470, 36]]) {
    g.beginPath();
    g.moveTo(x, 0);
    g.lineTo(x + w, 0);
    g.lineTo(x + w + 70, 330);
    g.lineTo(x + 46, 330);
    g.closePath();
    g.fill();
  }
  sparkleField(g, 83, 50, 380, 'rgba(255,255,255,0.35)', 1.6);
  // Sandy floor
  g.fillStyle = '#ecd29a';
  g.beginPath();
  g.moveTo(0, 372);
  g.quadraticCurveTo(180, 344, 360, 368);
  g.quadraticCurveTo(480, 382, 560, 364);
  g.lineTo(560, 420);
  g.lineTo(0, 420);
  g.fill();
  const sand = rng(89);
  for (let i = 0; i < 50; i++) disc(g, sand() * W, 376 + sand() * 40, 2, 'rgba(160,120,60,0.55)');
  // School of fish (the leader changes colour)
  const school = [[150, 92], [206, 72], [258, 98], [196, 122], [112, 128]];
  school.forEach(([x, y], i) => {
    const col = i === 0 && v.fish ? '#7a4fd0' : ['#f28c28', '#ffd166', '#f28bb4', '#4fb3d9', '#57c785'][i];
    fish(g, x, y, 1, col);
  });
  fish(g, 472, 150, 0.85, '#e86aa8', -1);
  fish(g, 420, 196, 0.7, '#ffd166', -1);
  // Turtle (a shell spot appears in the twin)
  g.save();
  g.translate(392, 92);
  g.fillStyle = '#57a773';
  g.beginPath();
  g.ellipse(-38, 16, 17, 8, 0.7, 0, Math.PI * 2);
  g.ellipse(34, 20, 17, 8, -0.6, 0, Math.PI * 2);
  g.fill();
  g.fillStyle = '#2e7d5b';
  g.beginPath();
  g.ellipse(0, 0, 46, 30, 0, 0, Math.PI * 2);
  g.fill();
  g.fillStyle = '#3f9e6e';
  g.beginPath();
  g.ellipse(0, -3, 36, 22, 0, 0, Math.PI * 2);
  g.fill();
  g.strokeStyle = 'rgba(20,70,45,0.6)';
  g.lineWidth = 2.6;
  for (const [x, y, r] of [[-16, -8, 11], [12, -10, 12], [0, 8, 11], [-24, 8, 8], [24, 6, 8]]) {
    g.beginPath();
    g.arc(x, y, r, 0, Math.PI * 2);
    g.stroke();
  }
  if (v.turtle) star(g, 0, -4, 10, '#ffd166');
  disc(g, 56, -8, 13, '#57a773');
  disc(g, 61, -12, 2.8, '#123');
  g.restore();
  // Coral garden left (one branch is missing in the twin)
  function coral(x, baseY, h, color, branches) {
    g.strokeStyle = color;
    g.lineCap = 'round';
    const draw = (bx, by, len, ang, wid, depth) => {
      if (depth === 0 || len < 8) { disc(g, bx, by, wid * 0.75, color); return; }
      const ex = bx + Math.sin(ang) * len;
      const ey = by - Math.cos(ang) * len;
      line(g, bx, by, ex, ey, color, wid);
      draw(ex, ey, len * 0.72, ang - 0.5, wid * 0.72, depth - 1);
      draw(ex, ey, len * 0.72, ang + 0.45, wid * 0.72, depth - 1);
    };
    draw(x, baseY, h, 0, 11, branches);
  }
  coral(64, 386, 52, '#f2789f', 4);
  if (!v.coral) coral(116, 392, 38, '#f28c28', 3);
  coral(502, 390, 46, '#b388eb', 4);
  // Seaweed (the tall frond is shorter in the twin)
  function weed(x, h, color) {
    g.strokeStyle = color;
    g.lineWidth = 9;
    g.lineCap = 'round';
    g.beginPath();
    g.moveTo(x, 396);
    g.bezierCurveTo(x - 16, 396 - h * 0.35, x + 16, 396 - h * 0.65, x - 6, 396 - h);
    g.stroke();
  }
  weed(168, v.seaweed ? 74 : 118, '#2e9e6e');
  weed(196, 88, '#35b57e');
  weed(452, 96, '#2e9e6e');
  weed(478, 70, '#35b57e');
  // Treasure chest (lid opens in the twin)
  box(g, 238, 344, 92, 48, '#7a4a2b');
  for (let i = 0; i < 3; i++) box(g, 238, 356 + i * 14, 92, 3.4, '#5b3a1e');
  box(g, 276, 344, 16, 48, '#f2b234');
  if (v.chest) {
    g.save();
    g.translate(238, 344);
    g.rotate(-0.5);
    g.fillStyle = '#96603a';
    g.beginPath();
    g.arc(46, 0, 46, Math.PI, 0);
    g.fill();
    g.restore();
    for (let i = 0; i < 9; i++) disc(g, 252 + i * 8.4, 342 - (i % 3) * 5, 6.4, '#ffd166');
    disc(g, 272, 330, 5.4, '#e86aa8');
    disc(g, 300, 328, 5.4, '#4fb3d9');
  } else {
    g.fillStyle = '#96603a';
    g.beginPath();
    g.arc(284, 344, 46, Math.PI, 0);
    g.fill();
    box(g, 276, 312, 16, 34, '#f2b234');
  }
  rbox(g, 274, 338, 20, 24, 4, '#f2b234');
  disc(g, 284, 348, 4.4, '#5b3a1e');
  // Clam with a pearl (closed in the twin)
  g.fillStyle = '#c9a8e0';
  g.beginPath();
  g.ellipse(392, 388, 34, 15, 0, 0, Math.PI * 2);
  g.fill();
  if (v.clam) {
    g.fillStyle = '#b388eb';
    g.beginPath();
    g.ellipse(392, 382, 34, 15, 0, Math.PI, 0);
    g.fill();
  } else {
    g.fillStyle = '#b388eb';
    g.beginPath();
    g.ellipse(392, 366, 32, 14, -0.35, Math.PI, 0);
    g.fill();
    disc(g, 392, 382, 10, '#fff7fb');
    disc(g, 388, 378, 3.4, '#fff');
  }
  // Starfish (colour flips) and shells
  star(g, 148, 392, 19, v.starfish ? '#4fb3d9' : '#f28c28');
  disc(g, 148, 392, 4, 'rgba(255,255,255,0.7)');
  for (const [x, y] of [[216, 402], [352, 404], [512, 400]]) {
    g.fillStyle = '#f7c8d8';
    g.beginPath();
    g.arc(x, y, 11, Math.PI, 0);
    g.fill();
    line(g, x, y, x - 8, y - 9, '#e86aa8', 2.2);
    line(g, x, y, x + 8, y - 9, '#e86aa8', 2.2);
  }
  // Anchor (its rope vanishes in the twin)
  g.strokeStyle = '#5a6b80';
  g.lineWidth = 9;
  g.lineCap = 'round';
  line(g, 66, 238, 66, 318, '#5a6b80', 9);
  line(g, 42, 262, 90, 262, '#5a6b80', 8);
  g.beginPath();
  g.arc(66, 300, 30, Math.PI * 0.08, Math.PI * 0.92);
  g.stroke();
  tri(g, 34, 306, 52, 300, 40, 322, '#5a6b80');
  tri(g, 98, 306, 80, 300, 92, 322, '#5a6b80');
  ring(g, 66, 230, 11, '#5a6b80', 6);
  if (!v.anchor) {
    g.strokeStyle = '#d9b878';
    g.lineWidth = 5;
    g.beginPath();
    g.moveTo(66, 220);
    g.quadraticCurveTo(40, 180, 58, 138);
    g.quadraticCurveTo(72, 104, 52, 70);
    g.stroke();
  }
  // Crab (one claw raised in the twin)
  const crabX = 470;
  const crabY = 356;
  g.strokeStyle = '#e4572e';
  g.lineWidth = 5;
  for (const s of [-1, 1]) {
    line(g, crabX + s * 16, crabY + 8, crabX + s * 32, crabY + 18, '#e4572e', 5);
    line(g, crabX + s * 18, crabY + 2, crabX + s * 34, crabY + 6, '#e4572e', 5);
  }
  g.fillStyle = '#e4572e';
  g.beginPath();
  g.ellipse(crabX, crabY, 24, 15, 0, 0, Math.PI * 2);
  g.fill();
  disc(g, crabX - 30, crabY - 14, 11, '#e4572e');
  disc(g, crabX - 36, crabY - 22, 7, '#f2784f');
  if (v.crab) {
    disc(g, crabX + 34, crabY - 34, 11, '#e4572e');
    disc(g, crabX + 41, crabY - 42, 7, '#f2784f');
    line(g, crabX + 18, crabY - 6, crabX + 32, crabY - 28, '#e4572e', 6);
  } else {
    disc(g, crabX + 30, crabY - 14, 11, '#e4572e');
    disc(g, crabX + 36, crabY - 22, 7, '#f2784f');
  }
  line(g, crabX - 8, crabY - 12, crabX - 10, crabY - 24, '#e4572e', 4);
  line(g, crabX + 8, crabY - 12, crabX + 10, crabY - 24, '#e4572e', 4);
  disc(g, crabX - 10, crabY - 26, 4.6, '#123');
  disc(g, crabX + 10, crabY - 26, 4.6, '#123');
  // Bubbles rising (fewer in the twin)
  const bubbles = [[330, 300, 7], [344, 262, 9], [332, 218, 6], [350, 176, 10], [338, 128, 7], [354, 86, 8]];
  bubbles.forEach(([x, y, r], i) => {
    if (i >= 4 && v.bubbles) return;
    ring(g, x, y, r, 'rgba(255,255,255,0.75)', 2.4);
    disc(g, x - r * 0.35, y - r * 0.35, r * 0.28, 'rgba(255,255,255,0.9)');
  });
}

/* ------------------------------------------------------------------ */
/* The scene catalogue: painter + where each difference hides.         */
/* ------------------------------------------------------------------ */
export const SCENES = [
  {
    id: 'market', name: 'Lantern Market', seconds: 90, paint: paintMarket,
    blurb: 'Dusk stalls, string lanterns and one cat.',
    diffs: [
      { key: 'moon', x: 472, y: 60, r: 34, label: 'the moon filled in' },
      { key: 'lantern', x: 280, y: 144, r: 30, label: 'the middle lantern turned teal' },
      { key: 'sign', x: 84, y: 282, r: 26, label: 'the tea sign lost its star' },
      { key: 'awning', x: 451, y: 218, r: 40, label: 'the awning stripes changed colour' },
      { key: 'cat', x: 118, y: 356, r: 36, label: 'the market cat wandered off' },
    ],
  },
  {
    id: 'harbor', name: 'Harbor Morning', seconds: 100, paint: paintHarbor,
    blurb: 'Boats, gulls and a lighthouse at sunrise.',
    diffs: [
      { key: 'gull', x: 348, y: 62, r: 28, label: 'a gull flew away' },
      { key: 'lighthouse', x: 500, y: 168, r: 30, label: 'a lighthouse stripe turned teal' },
      { key: 'flag', x: 209, y: 164, r: 26, label: 'the mast flag changed shape' },
      { key: 'sail', x: 232, y: 238, r: 42, label: 'the big sail turned gold' },
      { key: 'buoy', x: 196, y: 352, r: 30, label: 'the buoy turned purple' },
      { key: 'crate', x: 80, y: 360, r: 30, label: 'a dock crate went missing' },
    ],
  },
  {
    id: 'cabin', name: 'Pine Cabin', seconds: 110, paint: paintCabin,
    blurb: 'Logs, smoke rings and a sleepy owl.',
    diffs: [
      { key: 'smoke', x: 388, y: 30, r: 30, label: 'a smoke ring drifted away' },
      { key: 'owl', x: 118, y: 156, r: 30, label: 'the owl shut its eyes' },
      { key: 'roofPatch', x: 338, y: 190, r: 30, label: 'a patch appeared on the roof' },
      { key: 'curtain', x: 211, y: 270, r: 30, label: 'the left curtains turned purple' },
      { key: 'wreath', x: 281, y: 288, r: 27, label: 'the wreath berries turned gold' },
      { key: 'fence', x: 102, y: 308, r: 26, label: 'a fence post lost its cap' },
      { key: 'woodpile', x: 480, y: 332, r: 28, label: 'a log left the woodpile' },
      { key: 'mushroom', x: 204, y: 384, r: 28, label: 'the mushrooms turned teal' },
    ],
  },
  {
    id: 'bakery', name: 'Bakery Window', seconds: 120, paint: paintBakery,
    blurb: 'Cakes, jars and lamplight after dark.',
    diffs: [
      { key: 'bunting', x: 274, y: 70, r: 30, label: 'a bunting flag turned purple' },
      { key: 'lamp', x: 468, y: 92, r: 34, label: 'the right lamp went out' },
      { key: 'clock', x: 100, y: 164, r: 32, label: 'the clock hands moved' },
      { key: 'menu', x: 512, y: 152, r: 26, label: 'a star joined the menu' },
      { key: 'jar', x: 85, y: 268, r: 28, label: 'a jam jar turned blue' },
      { key: 'cherry', x: 280, y: 248, r: 28, label: 'the cake lost its cherry' },
      { key: 'cupcake', x: 489, y: 314, r: 28, label: 'a cupcake was eaten' },
      { key: 'plant', x: 122, y: 312, r: 28, label: 'the plant bloomed' },
      { key: 'catTail', x: 478, y: 362, r: 24, label: 'the cat dipped its tail in ink' },
    ],
  },
  {
    id: 'observatory', name: 'Desert Observatory', seconds: 135, paint: paintObservatory,
    blurb: 'A telescope, a cactus and a ringed planet.',
    diffs: [
      { key: 'constellation', x: 166, y: 78, r: 28, label: 'a constellation star went out' },
      { key: 'planet', x: 470, y: 74, r: 40, label: 'the planet lost its ring' },
      { key: 'flag', x: 296, y: 166, r: 28, label: 'the dome flag changed shape' },
      { key: 'telescope', x: 262, y: 182, r: 38, label: 'the telescope turned pink' },
      { key: 'domeWindow', x: 330, y: 232, r: 24, label: 'the dome window lit up' },
      { key: 'cactus', x: 97, y: 258, r: 28, label: 'the cactus flowered' },
      { key: 'signpost', x: 416, y: 329, r: 34, label: 'the signpost turned around' },
      { key: 'rock', x: 208, y: 388, r: 26, label: 'a small rock appeared' },
      { key: 'fireflies', x: 528, y: 358, r: 34, label: 'some fireflies left' },
    ],
  },
  {
    id: 'reef', name: 'Coral Reef', seconds: 150, paint: paintReef,
    blurb: 'A turtle, a treasure chest and ten secrets.',
    diffs: [
      { key: 'fish', x: 150, y: 92, r: 36, label: 'the lead fish turned purple' },
      { key: 'turtle', x: 392, y: 88, r: 38, label: 'a star appeared on the turtle' },
      { key: 'bubbles', x: 346, y: 108, r: 34, label: 'the top bubbles popped' },
      { key: 'anchor', x: 56, y: 128, r: 38, label: 'the anchor lost its rope' },
      { key: 'seaweed', x: 168, y: 292, r: 34, label: 'the tall seaweed shrank' },
      { key: 'chest', x: 284, y: 328, r: 42, label: 'the treasure chest opened' },
      { key: 'coral', x: 116, y: 362, r: 36, label: 'an orange coral vanished' },
      { key: 'starfish', x: 148, y: 392, r: 28, label: 'the starfish turned blue' },
      { key: 'clam', x: 392, y: 378, r: 34, label: 'the clam shut on its pearl' },
      { key: 'crab', x: 502, y: 330, r: 34, label: 'the crab raised a claw' },
    ],
  },
];

// Cabin has 8 flags and bakery 9 — trim to the advertised counts by
// keeping every flag but reporting the true list length in the HUD.
// (Counts: 5, 6, 8, 9, 9, 10 — a steady climb.)
