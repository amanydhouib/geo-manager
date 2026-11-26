// The cast as cut-paper figures: flat colour, torn edges, dot eyes, a small smile, a bit clumsy.
// The sketchbook versions of the glossy 3D toys (same colours as lib/cast.js). Canvas 2D only,
// so the book pages and the site's paper stickers can share them.
import { seeded } from './deskDoodles';

export const PAPER_COLORS = {
  lavender: '#a88bfa', pink: '#f7a8d8', butter: '#ffd84d', mint: '#9be7c4', white: '#ffffff',
  ink: '#25262c', chocolate: '#502b1a', red: '#e2533f', sky: '#8ec5ff',
};
const C = PAPER_COLORS;

// Walk the outline in small steps and push each point in or out a little: a torn paper edge.
function torn(ctx, pts, rand, fill, { tear = 5, outline = false } = {}) {
  const out = [];
  for (let i = 0; i < pts.length; i += 1) {
    const [x1, y1] = pts[i];
    const [x2, y2] = pts[(i + 1) % pts.length];
    const len = Math.hypot(x2 - x1, y2 - y1);
    const steps = Math.max(1, Math.round(len / 9));
    const nx = -(y2 - y1) / (len || 1);
    const ny = (x2 - x1) / (len || 1);
    for (let k = 0; k < steps; k += 1) {
      const t = k / steps;
      const j = (rand() - 0.5) * tear;
      out.push([x1 + (x2 - x1) * t + nx * j, y1 + (y2 - y1) * t + ny * j]);
    }
  }
  ctx.beginPath();
  out.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
  if (outline) {
    ctx.strokeStyle = C.ink;
    ctx.lineWidth = 5;
    ctx.lineJoin = 'round';
    ctx.stroke();
  }
}

function ellipse(cx, cy, rx, ry, n = 36) {
  return Array.from({ length: n }, (_, i) => {
    const a = (i / n) * Math.PI * 2;
    return [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry];
  });
}

function roundRect(x, y, w, h, r) {
  const pts = [];
  const corner = (cx, cy, a0) => {
    for (let i = 0; i <= 6; i += 1) {
      const a = a0 + (i / 6) * (Math.PI / 2);
      pts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]);
    }
  };
  corner(x + w - r, y + r, -Math.PI / 2);
  corner(x + w - r, y + h - r, 0);
  corner(x + r, y + h - r, Math.PI / 2);
  corner(x + r, y + r, Math.PI);
  return pts;
}

// A limb: a thick strip from a to b with rounded ends.
function limb(ax, ay, bx, by, w) {
  const a = Math.atan2(by - ay, bx - ax);
  const pts = [];
  for (let i = 0; i <= 8; i += 1) {
    const t = a - Math.PI / 2 + (i / 8) * Math.PI;
    pts.push([bx + Math.cos(t) * (w / 2), by + Math.sin(t) * (w / 2)]);
  }
  for (let i = 0; i <= 8; i += 1) {
    const t = a + Math.PI / 2 + (i / 8) * Math.PI;
    pts.push([ax + Math.cos(t) * (w / 2), ay + Math.sin(t) * (w / 2)]);
  }
  return pts;
}

function face(ctx, cx, cy, s, { googly = false } = {}) {
  [-1, 1].forEach((side) => {
    const x = cx + side * 22 * s;
    if (googly) {
      ctx.fillStyle = C.white;
      ctx.beginPath();
      ctx.ellipse(x, cy, 15 * s, 19 * s, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = C.ink;
      ctx.lineWidth = 3.5 * s;
      ctx.stroke();
    }
    ctx.fillStyle = C.ink;
    ctx.beginPath();
    ctx.arc(x + 3 * s, cy + 3 * s, (googly ? 7 : 7.5) * s, 0, Math.PI * 2);
    ctx.fill();
  });
  ctx.strokeStyle = C.ink;
  ctx.lineWidth = 4.5 * s;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(cx, cy + 22 * s, 13 * s, 0.25 * Math.PI, 0.75 * Math.PI);
  ctx.stroke();
}

const DRAW = {
  // The manager: a tall lavender slab with a chocolate tie, holding the memo.
  maestro(ctx, x, y, s, rand) {
    torn(ctx, limb(x - 40 * s, y + 90 * s, x - 52 * s, y + 160 * s, 30 * s), rand, C.lavender);
    torn(ctx, limb(x + 40 * s, y + 90 * s, x + 60 * s, y + 156 * s, 30 * s), rand, C.lavender);
    torn(ctx, roundRect(x - 80 * s, y - 120 * s, 160 * s, 230 * s, 70 * s), rand, C.lavender);
    torn(ctx, [[x - 12 * s, y + 6 * s], [x + 12 * s, y + 6 * s], [x + 18 * s, y + 70 * s], [x, y + 86 * s], [x - 18 * s, y + 70 * s]], rand, C.chocolate);
    torn(ctx, limb(x + 66 * s, y - 4 * s, x + 128 * s, y - 40 * s, 30 * s), rand, C.lavender);
    torn(ctx, roundRect(x + 104 * s, y - 120 * s, 84 * s, 108 * s, 6 * s), rand, C.white, { outline: true });
    ctx.strokeStyle = C.ink;
    ctx.lineWidth = 3 * s;
    [-90, -72, -54, -36].forEach((dy) => { ctx.beginPath(); ctx.moveTo(x + 118 * s, y + dy * s); ctx.lineTo(x + 172 * s, y + dy * s); ctx.stroke(); });
    face(ctx, x, y - 50 * s, s, { googly: true });
  },
  // Pip asks the questions: pink, antenna, a sign held up high.
  pip(ctx, x, y, s, rand) {
    torn(ctx, limb(x - 70 * s, y - 10 * s, x - 112 * s, y - 112 * s, 28 * s), rand, C.pink);
    torn(ctx, limb(x + 70 * s, y - 10 * s, x + 112 * s, y - 112 * s, 28 * s), rand, C.pink);
    torn(ctx, roundRect(x - 150 * s, y - 230 * s, 300 * s, 120 * s, 8 * s), rand, C.white, { outline: true });
    ctx.fillStyle = C.ink;
    ctx.font = `700 ${96 * s}px "Caveat", cursive`;
    ctx.textAlign = 'center';
    ctx.fillText('???', x, y - 140 * s);
    ctx.textAlign = 'left';
    torn(ctx, ellipse(x, y + 30 * s, 104 * s, 96 * s), rand, C.pink);
    torn(ctx, limb(x - 34 * s, y + 116 * s, x - 44 * s, y + 160 * s, 26 * s), rand, C.pink);
    torn(ctx, limb(x + 34 * s, y + 116 * s, x + 50 * s, y + 158 * s, 26 * s), rand, C.pink);
    face(ctx, x, y + 14 * s, s);
  },
  // Zuzu reads the answers: butter round, ink hat, a magnifying glass.
  zuzu(ctx, x, y, s, rand) {
    torn(ctx, ellipse(x, y + 20 * s, 110 * s, 100 * s), rand, C.butter);
    torn(ctx, roundRect(x - 120 * s, y - 92 * s, 240 * s, 24 * s, 10 * s), rand, C.ink);
    torn(ctx, roundRect(x - 64 * s, y - 160 * s, 128 * s, 80 * s, 10 * s), rand, C.ink);
    torn(ctx, limb(x + 90 * s, y + 40 * s, x + 150 * s, y + 6 * s, 28 * s), rand, C.butter);
    torn(ctx, limb(x + 150 * s, y + 6 * s, x + 196 * s, y - 40 * s, 14 * s), rand, C.chocolate);
    ctx.strokeStyle = C.ink;
    ctx.lineWidth = 9 * s;
    ctx.fillStyle = 'rgba(142, 197, 255, 0.45)';
    ctx.beginPath();
    ctx.arc(x + 220 * s, y - 68 * s, 40 * s, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    face(ctx, x, y + 6 * s, s, { googly: true });
  },
  // Orbit scouts the competitors: mint, a lavender ring, mid-jump.
  orbit(ctx, x, y, s, rand) {
    torn(ctx, limb(x - 40 * s, y + 80 * s, x - 100 * s, y + 140 * s, 26 * s), rand, C.mint);
    torn(ctx, limb(x + 40 * s, y + 80 * s, x + 70 * s, y + 154 * s, 26 * s), rand, C.mint);
    torn(ctx, ellipse(x, y, 96 * s, 96 * s), rand, C.mint);
    ctx.save();
    ctx.translate(x, y + 6 * s);
    ctx.rotate(-0.25);
    ctx.strokeStyle = C.lavender;
    ctx.lineWidth = 16 * s;
    ctx.beginPath();
    ctx.ellipse(0, 0, 150 * s, 34 * s, 0, 0.1, Math.PI - 0.1);
    ctx.stroke();
    ctx.restore();
    face(ctx, x, y - 20 * s, s);
  },
  // Bea is the brand: white with a butter crown, waving a small flag.
  bea(ctx, x, y, s, rand) {
    torn(ctx, limb(x + 80 * s, y, x + 130 * s, y - 70 * s, 26 * s), rand, C.white, { outline: true });
    torn(ctx, [[x + 130 * s, y - 70 * s], [x + 136 * s, y - 210 * s], [x + 140 * s, y - 210 * s], [x + 134 * s, y - 70 * s]], rand, C.ink, { tear: 2 });
    torn(ctx, [[x + 138 * s, y - 210 * s], [x + 240 * s, y - 186 * s], [x + 138 * s, y - 150 * s]], rand, C.red);
    torn(ctx, ellipse(x, y + 20 * s, 100 * s, 104 * s), rand, C.white, { outline: true });
    torn(ctx, [[x - 60 * s, y - 70 * s], [x - 48 * s, y - 130 * s], [x - 20 * s, y - 92 * s], [x, y - 140 * s], [x + 20 * s, y - 92 * s], [x + 48 * s, y - 130 * s], [x + 60 * s, y - 70 * s]], rand, C.butter);
    face(ctx, x, y + 8 * s, s);
  },
};

// Draw one agent standing around (x, y). s = 1 is about 300px tall.
export function paperAgent(ctx, id, x, y, s = 1, seed = 7) {
  const draw = DRAW[id];
  if (!draw) return;
  ctx.save();
  draw(ctx, x, y, s, seeded(seed + id.length * 31));
  ctx.restore();
}

export const PAPER_AGENTS = Object.keys(DRAW);
