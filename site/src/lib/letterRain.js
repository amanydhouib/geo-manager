// A shower of physical letter tiles, dropped when a puzzle is solved. matter.js does the
// physics, a 2D canvas draws the tiles. Returns a stop() function.
import Matter from 'matter-js';

const { Engine, Bodies, Body, Composite } = Matter;
const TILE_COLORS = ['#a88bfa', '#ffd84d', '#f7a8d8', '#9be7c4', '#fafafa'];

// Drops the solved word as physical letter tiles over the page; they fade away by themselves.
// Returns stop(), to clear them early (e.g. when the page closes).
export function startLetterRain(canvas, word) {
  const ctx = canvas.getContext('2d');
  const dpr = Math.min(window.devicePixelRatio, 2);
  const w = window.innerWidth;
  const h = window.innerHeight;
  canvas.width = w * dpr;
  canvas.height = h * dpr;
  ctx.scale(dpr, dpr);

  const engine = Engine.create({ gravity: { x: 0, y: 1.2 } });
  const size = Math.max(40, Math.min(72, w / 16));
  Composite.add(engine.world, [
    Bodies.rectangle(w / 2, h + 40, w * 2, 80, { isStatic: true }),
    Bodies.rectangle(-40, h / 2, 80, h * 3, { isStatic: true }),
    Bodies.rectangle(w + 40, h / 2, 80, h * 3, { isStatic: true }),
  ]);

  const letters = (word.repeat(Math.ceil(36 / word.length))).slice(0, 36).split('');
  const tiles = letters.map((ch, i) => {
    const body = Bodies.rectangle(
      Math.random() * (w - size) + size / 2,
      -size - i * (size * 0.55),
      size, size,
      { restitution: 0.35, friction: 0.5, chamfer: { radius: size * 0.18 } },
    );
    Body.setAngularVelocity(body, (Math.random() - 0.5) * 0.25);
    return { body, ch, color: TILE_COLORS[i % TILE_COLORS.length] };
  });
  Composite.add(engine.world, tiles.map((t) => t.body));

  const started = performance.now();
  let frame = 0;
  function tick(now) {
    frame = requestAnimationFrame(tick);
    Engine.update(engine, 1000 / 60);
    const age = now - started;
    const fade = age > 6000 ? Math.max(0, 1 - (age - 6000) / 900) : 1;
    ctx.clearRect(0, 0, w, h);
    ctx.globalAlpha = fade;
    tiles.forEach(({ body, ch, color }) => {
      ctx.save();
      ctx.translate(body.position.x, body.position.y);
      ctx.rotate(body.angle);
      ctx.fillStyle = '#2f2f2f';
      ctx.beginPath();
      ctx.roundRect(-size / 2 + 4, -size / 2 + 5, size, size, size * 0.18);
      ctx.fill();
      ctx.fillStyle = color;
      ctx.strokeStyle = '#2f2f2f';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.roundRect(-size / 2, -size / 2, size, size, size * 0.18);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#2f2f2f';
      ctx.font = `800 ${size * 0.58}px "Inter", -apple-system, sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(ch, 0, size * 0.04);
      ctx.restore();
    });
    if (fade === 0) stop();
  }
  frame = requestAnimationFrame(tick);

  function stop() {
    cancelAnimationFrame(frame);
    Engine.clear(engine);
    ctx.clearRect(0, 0, w, h);
  }
  return stop;
}
