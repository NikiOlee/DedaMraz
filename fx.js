// Озвучка, фоновая музыка, салют.
const VOICE = {};
for (const n of ['s0', 's1', 's2', 's3', 's4', 'win', 'lose']) VOICE[n] = new Audio(`voice/${n}.mp3`);
let speaking = null;
function hush() { if (speaking) speaking.pause(); speaking = null; }
function say(name) {
  hush();
  if (muted) return;
  speaking = VOICE[name]; speaking.currentTime = 0;
  const p = speaking.play(); if (p) p.catch(() => {});
}
// скорость печати подстраивается под длину записи
function typeSpeed(i, chars) { const d = VOICE['s' + i].duration; return d > 0.5 ? chars / (d * 0.92) : 18; }

// своя простая мелодия, играет только во время полёта
const MELODY = [523, 0, 659, 784, 0, 698, 659, 0, 587, 0, 698, 880, 0, 784, 587, 0];
let musicWait = 0, musicStep = 0;
function music(dt) {
  musicWait -= dt;
  if (state !== 'play' || musicWait > 0) return;
  musicWait = 0.22;
  const n = MELODY[musicStep % MELODY.length];
  if (n) beep(n, 0.24, 'sine', 0, 0.045);
  if (musicStep % 4 === 0) beep([131, 147, 175, 196][(musicStep >> 4) % 4], 0.5, 'triangle', 0, 0.06);
  musicStep++;
}

function drawFireworks(t) {
  for (let i = 0; i < 6; i++) {
    const k = (t * 0.6 + i * 0.37) % 1, round = Math.floor(t * 0.6 + i * 0.37);
    const cx = 100 + rnd(i * 7 + round) * 1080, cy = 70 + rnd(i * 13 + round) * 260;
    const color = ['#ffe066', '#ff8fab', '#7fe3c8', '#9fd0ff'][(i + round) % 4];
    g.globalAlpha = 1 - k;
    for (let j = 0; j < 18; j++) {
      const a = j / 18 * Math.PI * 2, r = 130 * Math.sqrt(k);
      line([[cx + Math.cos(a) * r * 0.7, cy + Math.sin(a) * r * 0.7 + k * k * 60], [cx + Math.cos(a) * r, cy + Math.sin(a) * r + k * k * 60]], 4, color);
    }
    g.globalAlpha = 1;
  }
}
