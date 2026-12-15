// Hand-drawn marks for the process book: wobbly pen lines, crayon strokes, washi tape, a coffee
// ring and five small doodles. A seeded random keeps every page the same on every load.

export const INK = '#2a2b33';
export const PENCIL = '#4c4e5c';
export const CRAYON = '#9a7cf4';
export const BLUSH = '#ff9ec7';
export const SUN = '#ffd84d';

// A random-number generator that always gives the same numbers for the same seed, so the
// hand-drawn marks look identical on every visit.
export function seeded(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

// A line through points, nudged a little at every step, like a hand that isn't a ruler.
export function wobble(ctx, pts, { rand, color = INK, width = 4, jitter = 2.4, passes = 1, alpha = 1 }) {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.globalAlpha = alpha;
  for (let p = 0; p < passes; p += 1) {
    ctx.beginPath();
    pts.forEach(([x, y], i) => {
      const jx = (rand() - 0.5) * jitter;
      const jy = (rand() - 0.5) * jitter;
      if (i) ctx.lineTo(x + jx, y + jy); else ctx.moveTo(x + jx, y + jy);
    });
    ctx.stroke();
  }
  ctx.restore();
}

// Points along a straight line, for wobbly drawing.
function segment(x1, y1, x2, y2, n = 10) {
  const pts = [];
  for (let i = 0; i <= n; i += 1) pts.push([x1 + ((x2 - x1) * i) / n, y1 + ((y2 - y1) * i) / n]);
  return pts;
}

// A wobbly hand-drawn line.
export function line(ctx, x1, y1, x2, y2, opts) {
  wobble(ctx, segment(x1, y1, x2, y2), opts);
}

// Crayon: several thin, semi-transparent passes, so the stroke looks waxy and uneven.
export function crayon(ctx, pts, rand, color = CRAYON, width = 10) {
  wobble(ctx, pts, { rand, color, width, jitter: 5, passes: 4, alpha: 0.45 });
}

// A hand-drawn circle around something, overshooting a little like a real pen.
export function ring(ctx, cx, cy, rx, ry, opts, turns = 1.08) {
  const pts = [];
  const n = 40;
  for (let i = 0; i <= n * turns; i += 1) {
    const a = (i / n) * Math.PI * 2 - 0.4;
    pts.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
  }
  wobble(ctx, pts, opts);
}

// A hand-drawn box.
export function box(ctx, x, y, w, h, opts) {
  wobble(ctx, [...segment(x, y, x + w, y, 6), ...segment(x + w, y, x + w, y + h, 6), ...segment(x + w, y + h, x, y + h, 6), ...segment(x, y + h, x, y + 2, 6)], opts);
}

// Marker swipe behind a word.
export function marker(ctx, x, y, w, rand, color = 'rgba(168, 139, 250, 0.38)') {
  ctx.save();
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(x - 10, y - 34 + rand() * 6);
  ctx.lineTo(x + w + 12, y - 38 + rand() * 6);
  ctx.lineTo(x + w + 6, y + 12 + rand() * 6);
  ctx.lineTo(x - 6, y + 14 + rand() * 6);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

// A strip of translucent tape.
export function tape(ctx, x, y, w, angle, color = 'rgba(168, 139, 250, 0.55)') {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(-w / 2, -20);
  for (let i = 0; i <= 6; i += 1) ctx.lineTo(-w / 2 + (w * i) / 6, -20 + (i % 2 ? 4 : 0));
  ctx.lineTo(w / 2, 20);
  for (let i = 6; i >= 0; i -= 1) ctx.lineTo(-w / 2 + (w * i) / 6, 20 - (i % 2 ? 4 : 0));
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.35)';
  ctx.lineWidth = 3;
  for (let i = -w / 2 + 14; i < w / 2; i += 18) {
    ctx.beginPath();
    ctx.moveTo(i, -16);
    ctx.lineTo(i + 8, 16);
    ctx.stroke();
  }
  ctx.restore();
}

// A faint coffee-cup ring.
export function coffeeRing(ctx, cx, cy, r) {
  ctx.save();
  ctx.strokeStyle = 'rgba(120, 78, 40, 0.16)';
  for (let i = 0; i < 3; i += 1) {
    ctx.lineWidth = 6 - i * 2;
    ctx.beginPath();
    ctx.arc(cx + i * 2, cy - i, r - i * 3, 0.3, Math.PI * 2 - 0.2);
    ctx.stroke();
  }
  ctx.restore();
}

// A hand-drawn arrow from (x1, y1) to (x2, y2).
export function arrow(ctx, x1, y1, x2, y2, rand) {
  const mx = (x1 + x2) / 2 + (y2 - y1) * 0.25;
  const my = (y1 + y2) / 2 - (x2 - x1) * 0.25;
  const pts = [];
  for (let i = 0; i <= 16; i += 1) {
    const t = i / 16;
    pts.push([(1 - t) ** 2 * x1 + 2 * (1 - t) * t * mx + t * t * x2, (1 - t) ** 2 * y1 + 2 * (1 - t) * t * my + t * t * y2]);
  }
  const o = { rand, color: PENCIL, width: 4 };
  wobble(ctx, pts, o);
  const a = Math.atan2(y2 - my, x2 - mx);
  line(ctx, x2, y2, x2 - Math.cos(a - 0.5) * 26, y2 - Math.sin(a - 0.5) * 26, o);
  line(ctx, x2, y2, x2 - Math.cos(a + 0.5) * 26, y2 - Math.sin(a + 0.5) * 26, o);
}

// The points of a five-pointed star.
function starPts(cx, cy, r) {
  const pts = [];
  for (let i = 0; i <= 10; i += 1) {
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    const rr = i % 2 ? r * 0.45 : r;
    pts.push([cx + Math.cos(a) * rr, cy + Math.sin(a) * rr]);
  }
  return pts;
}

// A hand-drawn filled star.
export function star(ctx, cx, cy, r, rand, fill = SUN) {
  ctx.save();
  ctx.fillStyle = fill;
  ctx.beginPath();
  starPts(cx, cy, r).forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
  ctx.fill();
  ctx.restore();
  wobble(ctx, starPts(cx, cy, r), { rand, width: 4 });
}

// The page's doodle, drawn about 180px wide around (cx, cy).
export function doodle(ctx, kind, cx, cy, rand) {
  const o = { rand, width: 5 };
  if (kind === 'bubble') {
    ring(ctx, cx, cy, 90, 66, o);
    wobble(ctx, [[cx - 40, cy + 58], [cx - 64, cy + 104], [cx - 6, cy + 64]], o);
    ctx.fillStyle = CRAYON;
    ctx.font = '700 96px "Caveat", cursive';
    ctx.textAlign = 'center';
    ctx.fillText('?', cx, cy + 30);
    ctx.textAlign = 'left';
  }
  if (kind === 'eye') {
    wobble(ctx, [[cx - 100, cy], [cx - 50, cy - 50], [cx, cy - 62], [cx + 50, cy - 50], [cx + 100, cy], [cx + 50, cy + 48], [cx, cy + 58], [cx - 50, cy + 48], [cx - 100, cy]], o);
    crayon(ctx, [[cx - 18, cy], [cx + 18, cy], [cx, cy - 18], [cx, cy + 18], [cx - 14, cy - 12], [cx + 14, cy + 12]], rand, CRAYON, 14);
    ring(ctx, cx, cy, 34, 34, o);
    [-60, -20, 20, 60].forEach((dx) => line(ctx, cx + dx, cy - 72, cx + dx * 1.3, cy - 100, o));
  }
  if (kind === 'mug') {
    box(ctx, cx - 60, cy - 50, 110, 120, o);
    ring(ctx, cx + 66, cy + 6, 26, 32, o, 0.6);
    [-30, 0, 30].forEach((dx) => wobble(ctx, [[cx + dx - 6, cy - 64], [cx + dx + 6, cy - 84], [cx + dx - 6, cy - 104]], { rand, color: PENCIL, width: 4 }));
    crayon(ctx, [[cx - 50, cy + 30], [cx + 40, cy + 30]], rand, BLUSH, 16);
  }
  if (kind === 'star') {
    star(ctx, cx, cy, 80, rand);
    star(ctx, cx + 96, cy - 64, 26, rand, BLUSH);
    star(ctx, cx - 92, cy + 58, 18, rand, CRAYON);
  }
  if (kind === 'smile') {
    ctx.save();
    ctx.fillStyle = SUN;
    ctx.beginPath();
    ctx.arc(cx, cy, 80, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    ring(ctx, cx, cy, 80, 80, o);
    ring(ctx, cx - 28, cy - 18, 6, 10, o);
    ring(ctx, cx + 28, cy - 18, 6, 10, o);
    const smile = [];
    for (let i = 0; i <= 12; i += 1) smile.push([cx - 40 + (80 * i) / 12, cy + 18 + Math.sin((i / 12) * Math.PI) * 26]);
    wobble(ctx, smile, o);
    crayon(ctx, [[cx - 62, cy + 14], [cx - 46, cy + 16]], rand, BLUSH, 14);
    crayon(ctx, [[cx + 46, cy + 16], [cx + 62, cy + 14]], rand, BLUSH, 14);
  }
}
