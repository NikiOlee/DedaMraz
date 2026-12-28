// Логика: заставка -> история -> три района -> финал.
const LEVELS = [
  { name: 'Деревня Снежки', goal: 8, speed: 210, crow: 4.2, rocket: 0 },
  { name: 'Городские крыши', goal: 10, speed: 250, crow: 3.2, rocket: 5.5 },
  { name: 'Праздничный проспект', goal: 12, speed: 290, crow: 2.6, rocket: 3.2 }
];
const TOTAL_TIME = 200; // секунд реального времени = час игрового (23:00 -> 00:00)
const DROP_V = 80, GRAV = 900, DRIFT = 90;

let state = 'title', t = 0, sceneT = 0, scene = 0;
let level, scroll = 0, timeUsed, delivered, total, score, combo, ammo, muted = false;
let bip, houses, gifts, foes, bonuses, timers, nextHouse;
let sparks = [], floats = [];
const keys = {};
let pointer = null;

// ---------- звук ----------
let ac;
function beep(freq, dur = 0.12, type = 'triangle', delay = 0, vol = 0.12) {
  if (muted || !ac) return;
  const o = ac.createOscillator(), v = ac.createGain(), s = ac.currentTime + delay;
  o.type = type; o.frequency.setValueAtTime(freq, s);
  v.gain.setValueAtTime(vol, s); v.gain.exponentialRampToValueAtTime(0.001, s + dur);
  o.connect(v); v.connect(ac.destination); o.start(s); o.stop(s + dur);
}
const tune = (notes, step = 0.1) => notes.forEach((n, i) => beep(n, 0.2, 'triangle', i * step));

// ---------- история ----------
const STORY = [
  { who: 'Рассказчик', say: '31 декабря, 23:00. Дед Мороз слёг с температурой 39,5. Подарки ещё не разнесены!' },
  { who: 'Эльфы', say: 'Дедушка, мы приняли ислам и уходим. Новый год теперь без нас. Поправляйся и не болей!' },
  { who: 'Дед Мороз', say: 'Доброй вам дороги, ребята... Апчхи! Ладно. Где мой ноутбук?' },
  { who: 'Дед Мороз печатает', say: 'Привет, Claude Opus 9.5! Я болею, эльфы ушли, до полуночи час. Разнеси, пожалуйста, подарки!' },
  { who: 'Clawd', say: 'Промпт принят. Я выпрыгиваю! Где мешок и какая труба первая?' }
];

let shake = 0;
function startStory() { state = 'story'; scene = 0; sceneT = 0; say('s0'); }
function nextScene() {
  const len = STORY[scene].say.length;
  if (sceneT * typeSpeed(scene, len) < len) { sceneT = 99; return; }
  scene++; sceneT = 0; hush();
  if (scene < STORY.length) say('s' + scene);
  if (scene === 4) tune([330, 440, 550, 660, 880], 0.07);
  if (scene >= STORY.length) state = 'help';
}

// ---------- игра ----------
function newGame() { total = 0; score = 0; timeUsed = 0; startLevel(0); }
function startLevel(n) {
  level = n; delivered = 0; combo = 0; ammo = 12;
  bip = { x: 260, y: 240, vx: 0, vy: 0, hurt: 0, cool: 0, joy: 0 };
  houses = []; gifts = []; foes = []; bonuses = []; sparks = []; floats = [];
  timers = { crow: 3, rocket: 4, sack: 9, mandarin: 14 };
  nextHouse = 700;
  state = 'banner'; sceneT = 0;
}

function spawnHouse(x) {
  const hh = 120 + Math.random() * 80, w = 180 + Math.random() * 60;
  const h = { x, w, hh, chim: Math.random() < 0.5 ? 0.22 : 0.78, c: Math.random() * 6 | 0,
    seed: Math.random() * 900 | 0, wants: Math.random() < 0.72, done: false };
  h.cy = GROUND - hh - 90;
  houses.push(h);
}

function drop() {
  if (state !== 'play' || bip.cool > 0 || bip.hurt > 0.8) return;
  if (ammo <= 0) { pop(bip.x, bip.y - 70, 'Мешок пуст! Лови шарик', '#ffb3c7'); bip.cool = 0.6; timers.sack = Math.min(timers.sack, 0.5); return; }
  ammo--; bip.cool = 0.28;
  gifts.push({ x: bip.x, y: bip.y + 35, vy: DROP_V, c: Math.random() * 4 | 0, rot: 0 });
  beep(520, 0.08, 'square', 0, 0.05);
}

function pop(x, y, s, color = '#ffe066') { floats.push({ x, y, s, color, life: 1.3 }); }
function burst(x, y, n = 18) {
  for (let i = 0; i < n; i++) sparks.push({ x, y, vx: (Math.random() - 0.5) * 380, vy: -Math.random() * 380,
    life: 0.9, c: ['#ffe066', '#ff8fab', '#7fe3c8', '#fff'][i % 4] });
}

function update(dt) {
  const L = LEVELS[level], sp = L.speed;
  timeUsed += dt; scroll += sp * dt;
  if (timeUsed >= TOTAL_TIME) { state = 'lose'; sceneT = 0; say('lose'); tune([392, 330, 262, 196], 0.2); return; }

  let ax = (keys.ArrowRight || keys.KeyD ? 1 : 0) - (keys.ArrowLeft || keys.KeyA ? 1 : 0);
  let ay = (keys.ArrowDown || keys.KeyS ? 1 : 0) - (keys.ArrowUp || keys.KeyW ? 1 : 0);
  if (pointer) { ax = Math.max(-1, Math.min(1, (pointer.x - bip.x) / 80)); ay = Math.max(-1, Math.min(1, (pointer.y - bip.y) / 80)); }
  const k = Math.min(1, dt * 9);
  bip.vx += (ax * 420 - bip.vx) * k; bip.vy += (ay * 380 - bip.vy) * k;
  bip.x = Math.max(70, Math.min(950, bip.x + bip.vx * dt));
  bip.y = Math.max(110, Math.min(430, bip.y + bip.vy * dt));
  bip.cool -= dt; bip.hurt -= dt; bip.joy -= dt;
  if (keys.Space) drop();

  nextHouse -= sp * dt;
  if (nextHouse <= 0) { spawnHouse(W + 40); nextHouse = houses[houses.length - 1].w + 90 + Math.random() * 120; }
  for (const h of houses) h.x -= sp * dt;
  houses = houses.filter(h => h.x + h.w > -60);

  for (const p of gifts) {
    const py = p.y;
    p.vy += GRAV * dt; p.y += p.vy * dt; p.x += DRIFT * dt; p.rot += dt * 3;
    for (const h of houses) {
      const cx = h.x + h.w * h.chim;
      if (p.dead) break;
      if (py <= h.cy && p.y >= h.cy && Math.abs(p.x - cx) < 46) {
        p.dead = true;
        if (h.wants && !h.done) {
          h.done = true; delivered++; total++; combo++;
          const pts = 100 * Math.min(combo, 5); score += pts;
          pop(cx, h.cy - 70, combo > 1 ? `+${pts}  серия x${combo}!` : `+${pts}`);
          burst(cx, h.cy); bip.joy = 0.8; tune([660, 880, 1100], 0.06);
        } else { pop(cx, h.cy - 60, 'Тут не ждали', '#cfd8ff'); combo = 0; }
      }
    }
    if (!p.dead && p.y > GROUND) { p.dead = true; combo = 0; pop(p.x, GROUND - 30, 'Мимо!', '#ff9a9a'); beep(150, 0.15, 'sawtooth', 0, 0.06); }
  }
  gifts = gifts.filter(p => !p.dead);

  for (const n in timers) timers[n] -= dt;
  if (timers.crow <= 0) { timers.crow = L.crow * (0.7 + Math.random() * 0.6); foes.push({ type: 'crow', x: W + 60, y: 130 + Math.random() * 280, p: Math.random() * 6 }); }
  if (L.rocket && timers.rocket <= 0) { timers.rocket = L.rocket * (0.7 + Math.random() * 0.6); foes.push({ type: 'rocket', x: 450 + Math.random() * 750, y: H + 40, warn: 1 }); beep(900, 0.3, 'sine', 0, 0.05); }
  if (timers.sack <= 0 || (ammo < 4 && timers.sack > 3)) { timers.sack = ammo < 4 && timers.sack > 3 ? 2 : 10; if (!bonuses.some(b => b.type === 'sack')) bonuses.push({ type: 'sack', x: W + 60, y: 180 + Math.random() * 200 }); }
  if (timers.mandarin <= 0) { timers.mandarin = 22; bonuses.push({ type: 'mandarin', x: W + 60, y: 150 + Math.random() * 240 }); }

  for (const f of foes) {
    if (f.type === 'crow') { f.x -= (sp + 90) * dt; f.y += Math.sin(t * 3 + f.p) * 60 * dt; }
    else if (f.warn > 0) f.warn -= dt;
    else { f.y -= 430 * dt; f.x -= sp * 0.5 * dt; }
    const visible = f.type === 'crow' || f.warn <= 0;
    if (visible && bip.hurt <= 0 && Math.hypot(f.x - bip.x, f.y - bip.y) < 58) {
      bip.hurt = 1.6; shake = 0.35; combo = 0; const lost = Math.min(2, ammo); ammo -= lost;
      pop(bip.x, bip.y - 70, lost ? `Ой! -${lost} подарка` : 'Ой!', '#ff9a9a');
      burst(bip.x, bip.y, 10); beep(110, 0.35, 'sawtooth');
    }
  }
  foes = foes.filter(f => f.x > -90 && f.y > -90);

  for (const b of bonuses) {
    b.x -= sp * 0.55 * dt;
    if (Math.hypot(b.x - bip.x, b.y + 20 - bip.y) < 72) {
      b.dead = true; tune([523, 784], 0.08);
      if (b.type === 'sack') { ammo = Math.min(20, ammo + 6); pop(b.x, b.y, '+6 подарков', '#ffb3c7'); }
      else { timeUsed = Math.max(0, timeUsed - TOTAL_TIME / 30); pop(b.x, b.y, 'Мандарин! +2 минуты', '#ffb347'); }
    }
  }
  bonuses = bonuses.filter(b => !b.dead && b.x > -60);

  if (delivered >= L.goal) {
    state = level === LEVELS.length - 1 ? 'win' : 'next'; sceneT = 0;
    if (state === 'win') { score += Math.round(TOTAL_TIME - timeUsed) * 20; say('win'); }
    tune([523, 659, 784, 1047, 784, 1047], 0.13);
  }
}

function effects(dt) {
  for (const s of sparks) { s.vy += 700 * dt; s.x += s.vx * dt; s.y += s.vy * dt; s.life -= dt; }
  for (const f of floats) { f.y -= 40 * dt; f.life -= dt; }
  sparks = (sparks || []).filter(s => s.life > 0); floats = (floats || []).filter(f => f.life > 0);
}

// ---------- отрисовка ----------
function clock() {
  const min = Math.min(60, Math.floor(timeUsed / TOTAL_TIME * 60));
  return min >= 60 ? '00:00' : '23:' + String(min).padStart(2, '0');
}

function panel(x, y, w, h, fill = '#fff8e8') {
  poly([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], fill, 6, 130);
}

function button(label, y) {
  const k = 1 + Math.sin(t * 4) * 0.02;
  at(W / 2, y, k, 0, () => { panel(-190, -34, 380, 68, '#e5484d'); text(label, 0, 2, 30); });
}

function drawWorld() {
  drawSky(level, scroll, t);
  for (const h of houses) drawHouse(h, t);
  drawGround(scroll);
  for (const h of houses) for (let i = 0; i < 3; i++) { // дым из труб
    const k = (t * 0.5 + i / 3 + h.seed * 0.01) % 1;
    g.globalAlpha = 0.35 * (1 - k); g.fillStyle = '#e6e9ff'; g.beginPath();
    g.arc(h.x + h.w * h.chim - k * 45, h.cy - 8 - k * 55, 7 + k * 15, 0, 7); g.fill(); g.globalAlpha = 1;
  }

  if (state === 'play') { // пунктир: куда полетит подарок относительно домов
    for (let i = 1; i < 16; i++) {
      const s = i * 0.06, x = bip.x + DRIFT * s, y = bip.y + 35 + DROP_V * s + GRAV * s * s / 2;
      const rx = x + LEVELS[level].speed * s;
      if (y > GROUND) break;
      g.fillStyle = 'rgba(255,255,255,.55)'; g.beginPath(); g.arc(rx, y, 4, 0, 7); g.fill();
    }
  }
  for (const p of gifts) drawGift(p.x, p.y, 1, p.c, p.rot);
  for (const b of bonuses) drawBalloon(b.x, b.y, b.type, t);
  for (const f of foes) {
    if (f.type === 'crow') drawCrow(f.x, f.y, t);
    else if (f.warn > 0) text('!', f.x - LEVELS[level].speed * 0.3, H - 60, 70, '#ff5d5d');
    else drawRocket(f.x, f.y, t);
  }
  if (!(bip.hurt > 0 && Math.floor(t * 12) % 2)) drawBip(bip.x, bip.y + Math.sin(t * 4) * 4, 1, t, bip.vx / 1800, bip.joy > 0);
  for (const s of sparks) star(s.x, s.y, 9 * s.life, s.c, s.life * 6, 2);
  for (const f of floats) text(f.s, f.x, f.y, 28, f.color);
  drawSnow(t, scroll);
}

function drawHud() {
  box(24, 88, 214, 14, '#3a2f55', 160, 3); // сколько часа уже прошло
  g.fillStyle = timeUsed > TOTAL_TIME * 0.8 ? '#ff5d5d' : '#ffe066'; g.fillRect(28, 91, 206 * Math.min(1, timeUsed / TOTAL_TIME), 8);
  panel(16, 14, 230, 66); text('🕚 ' + clock(), 130, 49, 36, timeUsed > TOTAL_TIME * 0.8 ? '#ff5d5d' : '#fff');
  panel(266, 14, 330, 66); drawGift(304, 50, 1, 1); text(`Дома: ${delivered} / ${LEVELS[level].goal}`, 450, 48, 30);
  panel(616, 14, 200, 66); drawGift(654, 50, 1, 0); text('× ' + ammo, 740, 48, 32, ammo < 4 ? '#ff9a9a' : '#fff');
  panel(1000, 14, 264, 66); text('★ ' + score, 1132, 48, 32, '#ffe066');
  if (muted) text('звук выкл. (M)', 908, 48, 18);
}

function drawRoom() {
  const gr = g.createLinearGradient(0, 0, 0, H);
  gr.addColorStop(0, '#5a3a6e'); gr.addColorStop(1, '#8a5570');
  g.fillStyle = gr; g.fillRect(0, 0, W, H);
  box(-20, 520, W + 40, 220, '#a9744f', 140);
  box(520, 90, 240, 190, '#1b2255', 141, 8);
  line([[640, 90], [640, 280]], 8); line([[520, 185], [760, 185]], 8);
  blob(575, 135, 22, 22, '#fff3b0', 142);
  for (let i = 0; i < 12; i++) { g.fillStyle = '#fff'; g.fillRect(530 + rnd(i) * 220, 100 + (rnd(i + 4) * 170 + t * 20) % 170, 4, 4); }
  blob(1140, 130, 58, 58, '#fff8e8', 143, 8);
  line([[1140, 130], [1140, 88]], 6); line([[1140, 130], [1118, 108]], 8);
  text('23:00', 1140, 215, 28);
}

function drawLaptop(x, y, typed) {
  box(x - 170, y - 210, 340, 210, '#4a4a68', 150, 6);
  box(x - 152, y - 193, 304, 176, '#eef7ff', 151, 3);
  poly([[x - 180, y], [x + 180, y], [x + 215, y + 42], [x - 215, y + 42]], '#8c8cb0', 6, 152);
  text('Claude Opus 9.5', x, y - 170, 22, '#2a1f3d', 'center', false);
  wrap(typed, 280, 19).slice(0, 5).forEach((s, i) => text(s, x - 140, y - 135 + i * 25, 19, '#2a1f3d', 'left', false));
}

function drawStory() {
  const s = STORY[scene], shown = s.say.slice(0, Math.floor(sceneT * typeSpeed(scene, s.say.length)));
  drawRoom();
  if (scene < 3) drawSanta(scene === 1 ? 340 : 620, scene === 1 ? 425 : 390, scene === 1 ? 1.15 : 1.5, t);
  if (scene === 1) for (let i = 0; i < 3; i++) drawElf(750 + i * 170 + Math.min(60, Math.max(0, sceneT - 3) * 12), 440, 1.2, t, i);
  if (scene === 3) { drawSanta(330, 430, 1.05, t); drawLaptop(880, 440, shown); }
  if (scene === 4) {
    drawLaptop(640, 480, '✨✨✨');
    const k = Math.min(1, sceneT / 0.9);
    drawBip(640 + k * 190, 340 - Math.sin(k * Math.PI * 0.75) * 190, 0.4 + k * 1.6, t, (1 - k) * 6, k >= 1);
    for (let i = 0; i < 14; i++) star(640 + Math.cos(i + t) * (110 + i * 14 * k), 320 + Math.sin(i * 2 + t) * 150, 12, '#ffe066', t + i);
  }
  panel(140, 530, 1000, 165);
  text(s.who, 170, 562, 26, '#ff9f1c', 'left');
  wrap(shown, 930, 28).forEach((q, i) => text(q, 170, 605 + i * 36, 28, '#2a1f3d', 'left', false));
  text('Пробел / клик — дальше,  Esc — пропустить', 1120, 560, 17, '#7a6a90', 'right', false);
}

function draw() {
  if (state === 'title') {
    drawSky(0, t * 40, t); drawGround(t * 80); drawSnow(t, t * 40);
    text('НОВОГОДНЯЯ ДОСТАВКА', W / 2, 150, 76, '#ffe066');
    text('Clawd спасает 31 декабря', W / 2, 230, 34);
    drawBip(W / 2, 390 + Math.sin(t * 2) * 14, 1.9, t);
    drawGift(360, 610, 2.2, 0, -0.1); drawGift(450, 625, 1.6, 2, 0.15); drawGift(900, 615, 2, 1, 0.1);
    button('Начать (Пробел)', 560);
  } else if (state === 'story') drawStory();
  else if (state === 'help') {
    drawSky(1, t * 20, t); drawSnow(t, 0);
    panel(230, 80, 820, 460);
    text('Как разносить подарки', W / 2, 130, 42, '#e5484d');
    ['Стрелки или WASD: лететь', 'Пробел: бросить подарок в трубу', 'Дари домам, над трубой которых есть пузырь с подарком',
      'Пунктир подсказывает, куда упадёт подарок', 'Уворачивайся от ворон и салютов',
      'Шарики: мешок даёт подарки, мандарин даёт время', 'P: пауза,  M: звук'].forEach((s, i) => text(s, W / 2, 190 + i * 47, 26, '#2a1f3d', 'center', false));
    button('Полетели! (Пробел)', 620);
  } else {
    drawWorld(); drawHud();
    if (state === 'banner') { text(`Район ${level + 1}: ${LEVELS[level].name}`, W / 2, 300, 56, '#ffe066'); text(`Порадуй домов: ${LEVELS[level].goal}`, W / 2, 370, 32); }
    if (state === 'pause') { panel(440, 270, 400, 140); text('Пауза', W / 2, 320, 50, '#4c8dff'); text('P — продолжить', W / 2, 375, 24); }
    if (state === 'next') { panel(290, 220, 700, 220); text('Район готов!', W / 2, 285, 54, '#59b85c'); text(`На часах ${clock()}`, W / 2, 360, 30); button('Дальше (Пробел)', 500); }
    if (state === 'win' || state === 'lose') {
      const win = state === 'win';
      if (win) drawFireworks(t);
      panel(240, 150, 800, 370);
      text(win ? 'С НОВЫМ ГОДОМ!' : 'Куранты пробили...', W / 2, 215, win ? 62 : 50, win ? '#e5484d' : '#4c8dff');
      wrap(win ? 'Все подарки на месте. Дед Мороз выздоравливает и шлёт тебе мандарин!' : 'Не все дома дождались подарков. Clawd готов попробовать ещё раз!', 700, 28)
        .forEach((s, i) => text(s, W / 2, 285 + i * 38, 28, '#2a1f3d', 'center', false));
      text(`Домов: ${total} из 30    Очки: ${score}`, W / 2, 390, 32, '#ffe066');
      if (win) { const n = timeUsed < TOTAL_TIME * 0.6 ? 3 : timeUsed < TOTAL_TIME * 0.8 ? 2 : 1; for (let i = 0; i < 3; i++) star(560 + i * 80, 460, 32, i < n ? '#ffe066' : '#bbb'); drawBip(150, 360, 1.5, t, 0, true); }
      button('Ещё раз (Пробел)', 600);
    }
  }
}

// ---------- управление ----------
function confirmAction() {
  if (!ac) { const A = window.AudioContext || window.webkitAudioContext; if (A) ac = new A(); }
  if (state === 'title') startStory();
  else if (state === 'story') nextScene();
  else if (state === 'help') newGame();
  else if (state === 'next' && sceneT > 0.6) startLevel(level + 1);
  else if ((state === 'win' || state === 'lose') && sceneT > 1) newGame();
}

addEventListener('keydown', e => {
  if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code)) e.preventDefault();
  keys[e.code] = true;
  if ((e.code === 'Space' || e.code === 'Enter') && !e.repeat) confirmAction();
  if (e.code === 'Escape' && state === 'story') { state = 'help'; hush(); }
  if (e.code === 'KeyM') { muted = !muted; if (muted) hush(); }
  if (e.code === 'KeyP') state = state === 'play' ? 'pause' : state === 'pause' ? 'play' : state;
});
addEventListener('keyup', e => keys[e.code] = false);
addEventListener('blur', () => { for (const k in keys) keys[k] = false; pointer = null; if (state === 'play') state = 'pause'; });

// мышь / палец: держи, чтобы лететь за курсором; отпусти — подарок
function pos(e) { const r = cv.getBoundingClientRect(); return { x: (e.clientX - r.left) * W / r.width, y: (e.clientY - r.top) * H / r.height }; }
cv.addEventListener('pointerdown', e => { if (state === 'play') pointer = pos(e); else if (state === 'pause') state = 'play'; else confirmAction(); });
cv.addEventListener('pointermove', e => { if (pointer) pointer = pos(e); });
addEventListener('pointerup', () => { if (pointer) { pointer = null; drop(); } });

function resize() { const k = Math.min(innerWidth / W, innerHeight / H); cv.style.width = W * k + 'px'; cv.style.height = H * k + 'px'; }
addEventListener('resize', resize); resize();

// ---------- цикл ----------
let last = performance.now();
function frame(now) {
  const dt = Math.max(0, Math.min(0.033, (now - last) / 1000)); last = now;
  if (state !== 'pause') {
    t += dt; sceneT += dt; boil = Math.floor(t * 6) % 3;
    if (state === 'banner' && sceneT > 2) state = 'play';
    if (state === 'play') update(dt);
    effects(dt); music(dt); shake = Math.max(0, shake - dt);
  }
  g.save();
  if (shake > 0) g.translate((Math.random() - 0.5) * shake * 30, (Math.random() - 0.5) * shake * 30);
  draw();
  g.restore();
  requestAnimationFrame(frame);
}

// для проверки: index.html?demo=story1 / play / help
const demo = new URLSearchParams(location.search).get('demo');
if (/^story\d$/.test(demo)) { startStory(); scene = +demo.slice(5); sceneT = 99; }
if (demo === 'help') state = 'help';
if (demo === 'play') {
  newGame(); state = 'play';
  for (let i = 0; i < 4; i++) spawnHouse(80 + i * 320);
  foes.push({ type: 'crow', x: 900, y: 220, p: 0 }); bonuses.push({ type: 'sack', x: 640, y: 250 });
  gifts.push({ x: 300, y: 380, vy: 100, c: 2, rot: 0.3 });
}
draw();
requestAnimationFrame(frame);
