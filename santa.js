// Дед Мороз: объёмные градиенты, борода из отдельных прядей, морщины, лоскутное одеяло.
function radial(x, y, r, inner, outer) {
  const q = g.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.05, x, y, r * 1.15);
  q.addColorStop(0, inner); q.addColorStop(1, outer); return q;
}
function linear(x1, y1, x2, y2, a, b) {
  const q = g.createLinearGradient(x1, y1, x2, y2);
  q.addColorStop(0, a); q.addColorStop(1, b); return q;
}
function shape(start, curves, fill, lw = 2.5, stroke = '#4a3346') {
  g.beginPath(); g.moveTo(...start);
  for (const c of curves) g.bezierCurveTo(...c);
  g.closePath(); paint(fill, lw, stroke);
}
function oval(x, y, rx, ry, fill, lw = 0, stroke = '#4a3346', rot = 0) {
  g.beginPath(); g.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2); paint(fill, lw, stroke);
}
function strand(x1, y1, cx, cy, x2, y2, color, lw) {
  g.beginPath(); g.moveTo(x1, y1); g.quadraticCurveTo(cx, cy, x2, y2);
  g.strokeStyle = color; g.lineWidth = lw; g.lineCap = 'round'; g.stroke();
}
function fur(x1, y1, x2, y2, r) {
  for (let i = 0; i <= 16; i++) {
    const k = i / 16, x = x1 + (x2 - x1) * k, y = y1 + (y2 - y1) * k - Math.sin(k * Math.PI) * 12;
    const rr = r * (0.8 + rnd(i + 200) * 0.45);
    oval(x, y, rr, rr, radial(x, y, rr, '#ffffff', '#c7cfe6'));
  }
}

function drawSanta(x, y, s, t) {
  const breath = Math.sin(t * 1.8) * 2.5;
  at(x, y, s, 0, () => {
    // кровать из резного дерева
    shape([-220, 110], [[-222, 0, -224, -90, -212, -140], [-195, -170, -165, -160, -166, -130], [-165, -60, -170, 30, -172, 110]], linear(-220, 0, -170, 0, '#a86b43', '#5c3824'));
    oval(-192, -152, 16, 16, radial(-192, -152, 16, '#d8955f', '#5c3824'), 2.5);
    shape([-185, 25], [[-60, 15, 90, 20, 205, 30], [208, 50, 208, 70, 205, 85], [80, 92, -60, 92, -185, 85]], linear(0, 20, 0, 90, '#f7f4ff', '#bdb6da'));
    // подушки
    shape([-178, -10], [[-185, -85, -120, -105, -60, -88], [0, -80, 5, -30, -8, 20], [-60, 38, -140, 40, -172, 28]], radial(-95, -40, 100, '#ffffff', '#c3bedd'));
    // рубаха и плечи
    shape([-160, 40], [[-165, -10, -140, -30 - breath, -100, -32 - breath], [-50, -34 - breath, -20, -10, -12, 40], [-60, 55, -120, 55, -160, 40]], linear(-160, -30, -20, 50, '#c8434f', '#6e1f36'));
    // волосы
    for (let i = 0; i < 46; i++) {
      const side = i % 2 ? 1 : -1, k = rnd(i + 300);
      const sx = -92 + side * (42 + k * 8), sy = -78 + k * 30;
      strand(sx, sy, sx + side * 30, sy + 25, sx + side * (10 + k * 20), sy + 55 + k * 20, i % 3 ? '#e4e8f4' : '#b9c0d8', 4);
    }
    // лицо
    oval(-92, -62, 49, 54, radial(-92, -62, 56, '#ffdcc4', '#c98670'), 2.5);
    for (const side of [-1, 1]) {
      const ex = -92 + side * 20;
      oval(ex, -48, 17, 12, radial(ex, -48, 17, 'rgba(235,90,90,.55)', 'rgba(235,90,90,0)'));
      oval(ex, -71, 10, 5.5, '#fbf6f2', 1.5);                        // усталые глаза
      oval(ex + 1, -70, 4, 4, '#4a7391'); oval(ex + 1, -70, 2, 2, '#14202c'); oval(ex - 1, -72, 1.2, 1.2, '#fff');
      shape([ex - 11, -72], [[ex - 6, -81, ex + 6, -81, ex + 11, -72], [ex + 5, -73, ex - 5, -73, ex - 11, -72]], '#e2a48d', 1.5);
      strand(ex - 9, -63, ex, -59, ex + 9, -63, 'rgba(120,60,60,.45)', 1.5);
      strand(ex + side * 13, -72, ex + side * 19, -70, ex + side * 21, -66, 'rgba(120,60,60,.45)', 1.3);
      for (let i = 0; i < 15; i++) {                                  // густые брови
        const bx = ex - 13 + i * 1.8;
        strand(bx, -84 + side * (i - 7) * 0.35, bx + side * 3, -92, bx + side * 7, -85 + rnd(i) * 4, i % 2 ? '#ffffff' : '#cfd5e8', 2.2);
      }
    }
    for (let i = 0; i < 3; i++) strand(-115, -97 + i * 7, -92, -103 + i * 7, -69, -97 + i * 7, 'rgba(140,70,60,.35)', 1.5);
    // нос
    shape([-97, -70], [[-99, -56, -111, -48, -105, -41], [-98, -33, -84, -34, -79, -42], [-74, -50, -87, -57, -87, -70]], radial(-92, -46, 20, '#ff9b8a', '#c5413f'), 1.5, '#9c4a46');
    oval(-97, -48, 3.5, 2.5, 'rgba(255,255,255,.75)');
    // борода
    const beard = [[-142, -55], [[-160, -5, -150, 40, -112, 58 + breath], [-100, 85 + breath, -78, 80 + breath, -72, 56 + breath], [-35, 40, -25, -8, -42, -56], [-55, -20, -75, -25, -92, -30], [-108, -25, -128, -22, -142, -55]]];
    shape(beard[0], beard[1], linear(-140, -30, -50, 70, '#ffffff', '#c2c9e0'), 2.5, '#77708f');
    for (let i = 0; i < 90; i++) {
      const sx = -137 + rnd(i + 400) * 90, sy = -28 + rnd(i + 500) * 55, len = 20 + rnd(i + 600) * 26, w = Math.sin(i + t) * 1.5;
      strand(sx, sy, sx + (rnd(i) - 0.5) * 26, sy + len * 0.6, sx + (-92 - sx) * 0.18 + w, sy + len, i % 4 === 0 ? '#aab2cf' : i % 2 ? '#ffffff' : '#dde2f2', 1.6);
    }
    oval(-92, -22, 13, 6 + Math.max(0, Math.sin(t * 3.8)) * 2, '#6d2b39');   // рот
    for (const side of [-1, 1]) {                                     // усы
      shape([-92, -38], [[-92 + side * 22, -46, -92 + side * 45, -30, -92 + side * 60, -38], [-92 + side * 55, -12, -92 + side * 20, -14, -92, -29]], linear(-92, -42, -92, -18, '#ffffff', '#cdd3e8'), 1.8, '#77708f');
      for (let i = 0; i < 8; i++) strand(-92 + side * 3, -36 + i, -92 + side * 28, -38 + i * 3, -92 + side * (38 + i * 2), -32 + i * 1.5, '#b4bcd6', 1);
    }
    // ночной колпак с мехом и снежинками
    shape([-143, -92], [[-130, -160, -70, -172, -46, -120], [-20, -135, 15, -105, 12, -70], [0, -100, -22, -105, -38, -92], [-70, -110, -110, -112, -143, -92]], linear(-140, -160, 0, -80, '#3f6fd1', '#1c2f6e'));
    for (let i = 0; i < 6; i++) star(-120 + i * 18, -122 - Math.sin(i * 2) * 12, 4, '#e8f0ff', i, 0);
    fur(-146, -91, -38, -92, 11);
    oval(13, -66, 17, 17, radial(13, -66, 17, '#ffffff', '#b9c3e0'), 1.5);
    // одеяло из лоскутов
    const quilt = () => { g.beginPath(); g.moveTo(-80, 40); g.bezierCurveTo(-40, -5 - breath, 20, -38 - breath, 70, -20 - breath); g.bezierCurveTo(130, 0, 185, -5, 208, 22); g.bezierCurveTo(218, 60, 214, 85, 208, 98); g.bezierCurveTo(100, 112, -30, 108, -95, 92); g.closePath(); };
    g.save(); quilt(); g.clip();
    const cloth = ['#b83b52', '#2f6f8f', '#3f8a63', '#caa04a', '#7b4f9e'];
    for (let i = 0; i < 9; i++) for (let j = 0; j < 5; j++) {
      g.save(); g.translate(-110 + i * 40, -45 + j * 34 + Math.sin(i * 0.9) * 8); g.rotate(0.07);
      g.fillStyle = cloth[(i + j * 2) % 5]; g.fillRect(0, 0, 39, 33);
      g.setLineDash([4, 4]); g.strokeStyle = 'rgba(255,240,210,.6)'; g.lineWidth = 1.3; g.strokeRect(3, 3, 33, 27); g.restore();
    }
    g.fillStyle = linear(0, -30, 0, 110, 'rgba(255,240,200,.22)', 'rgba(20,0,40,.55)'); g.fillRect(-110, -60, 340, 180);
    for (const [a, b] of [[-30, 10], [50, 0], [130, 30]]) strand(a, b, a + 35, b + 35, a + 30, b + 95, 'rgba(30,0,40,.3)', 9);
    g.restore();
    quilt(); paint(null, 3, '#4a3346');
    // рука с кружкой чая
    shape([-55, 22], [[-35, 0, -5, 15, 22, 2], [34, 10, 34, 28, 24, 34], [-5, 45, -40, 52, -58, 42]], linear(-55, 0, 20, 45, '#c8434f', '#6e1f36'));
    fur(20, 5, 24, 33, 6);
    shape([34, -16], [[34, 20, 38, 30, 52, 30], [68, 30, 72, 20, 72, -16], [60, -20, 46, -20, 34, -16]], linear(34, 0, 72, 0, '#f4f6ff', '#8f9bc4'));
    oval(53, -16, 19, 5, '#8a4a1f', 2);
    oval(76, 2, 9, 11, null, 5, '#aab4d6');
    oval(36, 14, 14, 11, radial(36, 14, 14, '#ffd2b8', '#c98670'), 2);
    for (let i = 0; i < 3; i++) strand(42 + i * 11, -24, 32 + i * 13 + Math.sin(t * 3 + i) * 12, -46, 46 + i * 9, -68 - Math.sin(t * 2 + i) * 6, 'rgba(255,255,255,.35)', 3);
    // термометр и изножье
    strand(-76, -23, -50, -32, -28, -46, '#5b5470', 8); strand(-76, -23, -50, -32, -28, -46, '#f4f8ff', 5);
    strand(-72, -25, -55, -31, -42, -37, '#e23b3b', 2.5);
    shape([200, 115], [[198, 40, 196, 0, 206, -18], [218, -38, 240, -30, 238, -8], [240, 30, 238, 80, 236, 115]], linear(200, 0, 238, 0, '#a86b43', '#4f2f1e'));
    // пот на лбу
    const d = (t * 0.5) % 1;
    oval(-52, -92 + d * 22, 3.5, 5, 'rgba(170,220,255,.9)', 1, '#5b86ad');
  });
  const k = (t * 0.45) % 1;
  if (k < 0.3) text('Апчхи!', x - 40 * s + k * 90, y - 190 * s - k * 60, 34, '#bfe9ff');
}
