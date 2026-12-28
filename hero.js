// Герой: картинка игрока, уменьшенная до исходных пикселей 16x16, белый фон убран.
const HERO = new Image();
HERO.src = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABAAAAAQCAYAAAAf8/9hAAAASUlEQVR42mNgGAUDDxhhjBvl4f9J0ajRuZKRgYGBgYlSFzBhMRmfrYQNoNgFN8rDcSrGJsdIauBR3QsURyO6H//jMgyXHMVeAACYyRtJZ4fASgAAAABJRU5ErkJggg==';

function drawBip(x, y, s, t, tilt = 0) {
  at(x, y, s, tilt, () => {
    g.imageSmoothingEnabled = false;          // чёткие пиксели без размытия
    g.drawImage(HERO, 0, 6, 16, 10, -56, -35, 112, 70);
    g.imageSmoothingEnabled = true;
  });
}
