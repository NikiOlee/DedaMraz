// Вся графика рисуется кодом: толстый "дрожащий" контур, как в мультике от руки.
const cv = document.getElementById('game');
const g = cv.getContext('2d');
const W = 1280, H = 720, INK = '#2a1f3d';
let boil = 0; // меняется несколько раз в секунду, контур чуть "живёт"

function rnd(seed) { const s = Math.sin(seed * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); }
function jit(seed, a) { return (rnd(seed + boil * 17.3) - 0.5) * a; }

function paint(fill, lw, stroke) {
  if (fill) { g.fillStyle = fill; g.fill(); }
  if (lw !== 0) {
    g.lineWidth = lw || 4; g.strokeStyle = stroke || INK;
    g.lineJoin = g.lineCap = 'round'; g.stroke();
  }
}

function poly(pts, fill, lw, seed = 1, stroke) {
  g.beginPath();
  for (let i = 0; i < pts.length; i++) {
    const [x1, y1] = pts[i], [x2, y2] = pts[(i + 1) % pts.length];
    if (i === 0) g.moveTo(x1, y1);
    g.quadraticCurveTo((x1 + x2) / 2 + jit(seed + i, 5), (y1 + y2) / 2 + jit(seed + i + 50, 5), x2, y2);
  }
  g.closePath(); paint(fill, lw, stroke);
}

function box(x, y, w, h, fill, seed, lw) { poly([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], fill, lw, seed); }

function blob(x, y, rx, ry, fill, seed = 1, lw, stroke) {
  const n = 14, p = [];
  for (let i = 0; i < n; i++) {
    const a = i / n * Math.PI * 2, k = 1 + jit(seed + i, 0.05);
    p.push([x + Math.cos(a) * rx * k, y + Math.sin(a) * ry * k]);
  }
  g.beginPath();
  g.moveTo((p[n - 1][0] + p[0][0]) / 2, (p[n - 1][1] + p[0][1]) / 2);
  for (let i = 0; i < n; i++) {
    const q = p[(i + 1) % n];
    g.quadraticCurveTo(p[i][0], p[i][1], (p[i][0] + q[0]) / 2, (p[i][1] + q[1]) / 2);
  }
  g.closePath(); paint(fill, lw, stroke);
}

function line(pts, lw = 4, color = INK) {
  g.beginPath(); g.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) g.lineTo(pts[i][0], pts[i][1]);
  g.lineWidth = lw; g.strokeStyle = color; g.lineCap = g.lineJoin = 'round'; g.stroke();
}

function text(s, x, y, size, color = '#fff', align = 'center', outline = true) {
  g.font = `bold ${size}px "Comic Sans MS", "Segoe Print", cursive`;
  g.textAlign = align; g.textBaseline = 'middle';
  if (outline) { g.lineWidth = size / 5 + 2; g.strokeStyle = INK; g.lineJoin = 'round'; g.strokeText(s, x, y); }
  g.fillStyle = color; g.fillText(s, x, y);
}

function wrap(s, maxW, size) {
  g.font = `bold ${size}px "Comic Sans MS", "Segoe Print", cursive`;
  const out = [];
  let cur = '';
  for (const word of s.split(' ')) {
    const t = cur ? cur + ' ' + word : word;
    if (g.measureText(t).width > maxW && cur) { out.push(cur); cur = word; } else cur = t;
  }
  out.push(cur);
  return out;
}

function star(x, y, r, fill, rot = 0, lw = 3) {
  const p = [];
  for (let i = 0; i < 10; i++) {
    const a = rot - Math.PI / 2 + i * Math.PI / 5, k = i % 2 ? r * 0.45 : r;
    p.push([x + Math.cos(a) * k, y + Math.sin(a) * k]);
  }
  poly(p, fill, lw, 3);
}

function at(x, y, s, rot, fn) { g.save(); g.translate(x, y); g.rotate(rot); g.scale(s, s); fn(); g.restore(); }

const GIFT_COLORS = [['#e5484d', '#ffe066'], ['#4c8dff', '#fff'], ['#59b85c', '#ff8fab'], ['#a66cff', '#7fe3c8']];
function drawGift(x, y, s, c, rot = 0) {
  const [a, b] = GIFT_COLORS[c % 4];
  at(x, y, s, rot, () => {
    box(-18, -14, 36, 30, a, 31, 3);
    box(-5, -14, 10, 30, b, 32, 2);
    blob(-9, -20, 9, 6, b, 33, 3); blob(9, -20, 9, 6, b, 34, 3);
  });
}

// ---------- люди ----------
function drawElf(x, y, s, t, i) {
  at(x, y + Math.abs(Math.sin(t * 4 + i)) * -5, s, 0, () => {
    line([[-14, 45], [-18, 80]], 10); line([[14, 45], [18, 80]], 10);
    poly([[-30, 55], [-18, 0], [18, 0], [30, 55]], '#3f9e62', 4, 60 + i);
    box(-25, 28, 50, 9, '#8a5a3b', 61, 2);
    poly([[-28, -30], [-55, -45], [-28, -10]], '#ffd2b3', 3, 62);
    poly([[28, -30], [55, -45], [28, -10]], '#ffd2b3', 3, 63);
    blob(0, -25, 30, 29, '#ffd2b3', 64 + i);
    poly([[-32, -40], [32, -40], [20, -95 + i * 6]], '#e5484d', 4, 65);
    blob(20, -95 + i * 6, 8, 8, '#ffe066', 66, 3);
    blob(-10, -26, 3, 5, INK, 67, 0); blob(10, -26, 3, 5, INK, 68, 0);
    line([[-9, -12], [0, -7], [9, -12]], 3);
    const w = Math.sin(t * 6 + i) * 10;
    line([[20, 10], [45, -15 + w]], 7); blob(47, -18 + w, 8, 8, '#ffd2b3', 69, 3);
    line([[-20, 10], [-40, 30]], 7);
    blob(-48, 46, 22, 20, '#c9995a', 70);                                  // узелок
  });
}

// ---------- город ----------
const HOUSE_COLORS = ['#ff9f80', '#ffd27f', '#9fd0ff', '#c9b6ff', '#a8e6a3', '#ffb3c7'];
const GROUND = 650;
function drawHouse(h, t) {
  const { x, w, hh, c, seed } = h, top = GROUND - hh, rh = 80;
  const cx = x + w * h.chim;
  box(cx - 24, h.cy, 48, top - h.cy, '#c4604a', seed + 1);
  box(cx - 30, h.cy - 4, 60, 16, h.done ? '#ffe066' : '#8d3f34', seed + 2);
  box(x, top, w, hh, HOUSE_COLORS[c], seed);
  poly([[x - 22, top + 6], [x + w / 2, top - rh], [x + w + 22, top + 6]], '#6b4e8f', 4, seed + 3);
  line([[x - 18, top + 4], [x + w / 2, top - rh + 2], [x + w + 18, top + 4]], 13, '#fff');
  const lit = h.done || h.wants;
  for (let i = 0; i < 2; i++) {
    const wx = x + 22 + i * (w - 92);
    box(wx, top + 30, 48, 46, lit ? '#ffe680' : '#4b5a86', seed + 4 + i);
    line([[wx + 24, top + 30], [wx + 24, top + 76]], 3); line([[wx, top + 53], [wx + 48, top + 53]], 3);
  }
  box(x + w / 2 - 20, GROUND - 62, 40, 62, '#8a5a3b', seed + 7);
  for (let i = 0; i < w; i += 24) blob(x + i + 12, top + 10 + Math.sin(i) * 3, 5, 6,
    ['#ff5d5d', '#ffe066', '#6be38a', '#6bc8ff'][(i / 24 + Math.floor(t * 3)) % 4], seed + i, 2);
  if (h.wants && !h.done) {
    const by = h.cy - 56 + Math.sin(t * 5 + seed) * 6;
    blob(cx, by, 30, 27, '#fff', seed + 9);
    poly([[cx - 8, by + 23], [cx + 8, by + 23], [cx, by + 40]], '#fff', 3, seed);
    drawGift(cx, by + 2, 0.85, seed);
  }
  if (h.done) star(cx, h.cy - 40 + Math.sin(t * 4) * 5, 20, '#ffe066', t);
}

const SKIES = [['#1b2255', '#5663b8'], ['#2a1650', '#a0569b'], ['#08122e', '#2f7f91']];
function drawSky(level, scroll, t) {
  const gr = g.createLinearGradient(0, 0, 0, H);
  gr.addColorStop(0, SKIES[level][0]); gr.addColorStop(1, SKIES[level][1]);
  g.fillStyle = gr; g.fillRect(0, 0, W, H);
  for (let i = 0; i < 70; i++) {
    g.globalAlpha = 0.4 + 0.6 * Math.abs(Math.sin(t * 2 + i));
    g.fillStyle = '#fff'; g.fillRect(rnd(i) * W, rnd(i + 99) * 400, 3, 3);
  }
  g.globalAlpha = 1;
  blob(1090, 115, 55, 55, '#fff3b0', 80);
  blob(1072, 100, 10, 10, '#e8d98a', 81, 0); blob(1108, 132, 14, 14, '#e8d98a', 82, 0);
  for (let layer = 0; layer < 2; layer++) {
    const off = (scroll * (0.12 + layer * 0.2)) % 400;
    for (let i = -1; i < 5; i++) {
      const bx = i * 400 - off;
      blob(bx + 200, 690 - layer * 20, 300, 170 - layer * 60, layer ? '#b9c6ee' : '#7f8ac6', 83 + layer, 3);
      if (layer) for (const [dx, k] of [[60, 1], [330, 0.7]])
        for (let j = 0; j < 3; j++)
          poly([[bx + dx - (44 - j * 10) * k, 600 - j * 30 * k], [bx + dx, 540 - j * 30 * k], [bx + dx + (44 - j * 10) * k, 600 - j * 30 * k]], '#2f6b5e', 3, j + 90);
    }
  }
}

function drawGround(scroll) {
  box(-20, GROUND, W + 40, 90, '#eef3ff', 95);
  for (let i = 0; i < 9; i++) blob(((i * 170 - scroll) % 1530 + 1530) % 1530 - 100, GROUND + 28 + (i % 3) * 12, 40, 8, '#d3ddf7', 96 + i, 0);
}

function drawSnow(t, scroll) {
  g.fillStyle = 'rgba(255,255,255,.85)';
  for (let i = 0; i < 90; i++) {
    const x = ((rnd(i + 5) * W - scroll * 0.4 + Math.sin(t + i) * 20) % W + W) % W;
    const y = (rnd(i + 7) * H + t * (25 + rnd(i) * 45)) % H;
    g.beginPath(); g.arc(x, y, 1.5 + rnd(i + 3) * 2.5, 0, 7); g.fill();
  }
}

// ---------- препятствия и бонусы ----------
function drawCrow(x, y, t) {
  const f = Math.sin(t * 14) * 22;
  poly([[x - 5, y], [x + 25, y - 12 - f], [x + 30, y + 2]], '#3b3355', 3, 100);
  blob(x, y, 30, 20, '#4a4168', 101);
  blob(x - 26, y - 8, 17, 16, '#4a4168', 102);
  poly([[x - 40, y - 12], [x - 62, y - 4], [x - 40, y]], '#ffb347', 3, 103);
  blob(x - 30, y - 11, 5, 5, '#fff', 104, 2); blob(x - 31, y - 11, 2, 2, INK, 105, 0);
  line([[x - 38, y - 22], [x - 24, y - 16]], 4);
}

function drawRocket(x, y, t) {
  poly([[x - 9, y + 22], [x + 9, y + 22], [x, y + 45 + Math.sin(t * 40) * 9]], '#ffb347', 3, 110);
  box(x - 11, y - 18, 22, 40, '#4c8dff', 111, 3);
  poly([[x - 16, y - 18], [x, y - 44], [x + 16, y - 18]], '#e5484d', 3, 112);
}

function drawBalloon(x, y, kind, t) {
  line([[x, y - 20], [x + Math.sin(t * 3) * 6, y + 18]], 2, '#fff');
  blob(x, y - 45, 24, 29, kind === 'sack' ? '#ff8fab' : '#6bc8ff', 120);
  if (kind === 'sack') {
    blob(x, y + 38, 27, 24, '#c9995a', 121);
    box(x - 10, y + 10, 20, 9, '#e5484d', 122, 2);
    text('+6', x, y + 40, 22);
  } else {
    blob(x, y + 34, 23, 20, '#ff9f1c', 123);
    poly([[x, y + 14], [x + 20, y + 6], [x + 9, y + 20]], '#59b85c', 3, 124);
    text('-2 мин', x, y + 68, 20);
  }
}
