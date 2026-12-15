// Collage pieces for the diary: torn paper scraps, washi tape, Polaroids with doodles drawn over
// the photo, a label-maker strip, a worn rubber stamp, and imperfect pen and crayon marks.
// Every function takes the page's seeded random, so a page looks the same on every load.

export const HAND = '"Nanum Pen Script", "Caveat", cursive';
export const TYPE = '"Special Elite", ui-monospace, monospace';
const STAMP = '"Anton", Impact, sans-serif';

export const INKS = { pen: '#141a4a', pink: '#c81f7c', purple: '#5b37d6', red: '#d6352b', grey: '#353a55' };
export const PAPERS = {
  lavender: '#c9b6ff', butter: '#ffe27a', mint: '#a9ecc9', pink: '#ffb3d9', sky: '#a9d3ff',
  white: '#ffffff', receipt: '#f7f5ef', sticky: '#ffe873',
};

// ---- imperfect marks --------------------------------------------------------------------------

export function wobble(ctx, pts, rand, color, width = 4, jitter = 3, alpha = 1) {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.globalAlpha = alpha;
  ctx.beginPath();
  pts.forEach(([x, y], i) => {
    const jx = (rand() - 0.5) * jitter;
    const jy = (rand() - 0.5) * jitter;
    if (i) ctx.lineTo(x + jx, y + jy); else ctx.moveTo(x + jx, y + jy);
  });
  ctx.stroke();
  ctx.restore();
}

// n + 1 points evenly spaced on a straight line, for the wobbly pen to follow.
export const seg = (x1, y1, x2, y2, n = 12) => Array.from({ length: n + 1 }, (_, i) => [x1 + ((x2 - x1) * i) / n, y1 + ((y2 - y1) * i) / n]);

// A loop drawn around something, overshooting where the pen comes back.
export function scribbleRing(ctx, cx, cy, rx, ry, rand, color, width = 3) {
  const pts = [];
  const turns = 1.25 + rand() * 0.2;
  const a0 = rand() * 6;
  for (let i = 0; i <= 50; i += 1) {
    const a = a0 + (i / 50) * Math.PI * 2 * turns;
    const k = 1 + (i / 50) * 0.08;
    pts.push([cx + Math.cos(a) * rx * k, cy + Math.sin(a) * ry * k]);
  }
  wobble(ctx, pts, rand, color, width, 4);
}

// Wax crayon: several thin, translucent passes that never quite line up.
export function crayon(ctx, pts, rand, color, width = 14) {
  for (let i = 0; i < 5; i += 1) {
    wobble(ctx, pts.map(([x, y]) => [x + (rand() - 0.5) * 4, y + (rand() - 0.5) * 5]), rand, color, width * (0.5 + rand() * 0.5), 5, 0.35);
  }
}

// A curved hand-drawn arrow; bend = how much it curves.
export function arrow(ctx, x1, y1, x2, y2, rand, color, bend = 0.3) {
  const mx = (x1 + x2) / 2 + (y2 - y1) * bend;
  const my = (y1 + y2) / 2 - (x2 - x1) * bend;
  const pts = [];
  for (let i = 0; i <= 20; i += 1) {
    const t = i / 20;
    pts.push([(1 - t) ** 2 * x1 + 2 * (1 - t) * t * mx + t * t * x2, (1 - t) ** 2 * y1 + 2 * (1 - t) * t * my + t * t * y2]);
  }
  wobble(ctx, pts, rand, color, 4, 3);
  const a = Math.atan2(y2 - my, x2 - mx);
  wobble(ctx, seg(x2, y2, x2 - Math.cos(a - 0.5) * 28, y2 - Math.sin(a - 0.5) * 28, 4), rand, color, 4, 2);
  wobble(ctx, seg(x2, y2, x2 - Math.cos(a + 0.55) * 24, y2 - Math.sin(a + 0.55) * 24, 4), rand, color, 4, 2);
}

// Small doodles: a star, a heart, tally marks.
export function starDoodle(ctx, cx, cy, r, rand, color) {
  const pts = [];
  for (let i = 0; i <= 10; i += 1) {
    const a = -Math.PI / 2 + (i * Math.PI) / 5 + (rand() - 0.5) * 0.15;
    const rr = (i % 2 ? r * 0.42 : r) * (0.9 + rand() * 0.2);
    pts.push([cx + Math.cos(a) * rr, cy + Math.sin(a) * rr]);
  }
  wobble(ctx, pts, rand, color, 3.5, 2);
}

export function heartDoodle(ctx, cx, cy, s, rand, color, width = 4) {
  const pts = [];
  for (let i = 0; i <= 30; i += 1) {
    const t = (i / 30) * Math.PI * 2;
    pts.push([cx + 16 * Math.sin(t) ** 3 * s, cy - (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) * s]);
  }
  wobble(ctx, pts, rand, color, width, 3);
}

export function tally(ctx, x, y, rand, color) {
  for (let i = 0; i < 4; i += 1) wobble(ctx, seg(x + 15 + i * 26, y, x + 11 + i * 26, y + 60, 5), rand, color, 5, 3);
  wobble(ctx, seg(x, y + 55, x + 125, y + 5, 6), rand, color, 5, 3);
}

// Two drawn eyes, to turn a cut-out object into a character.
export function eyes(ctx, x, y, gap, r, color) {
  [[x - gap / 2, y], [x + gap / 2, y]].forEach(([ex, ey]) => {
    ctx.save();
    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = color;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(ex, ey, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(ex + r * 0.3, ey + r * 0.2, r * 0.38, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  });
}

// The pen font has no accented letters: write the plain letter, then add the accent by hand.
const ACCENTS = { '\u0301': [-0.04, 0.08], '\u0300': [0.04, -0.08] };
// Adds the accents by hand (é, è...) since the handwriting font has none.
function accents(ctx, text, size) {
  let drawn = '';
  [...text.normalize('NFD')].forEach((ch) => {
    const a = ACCENTS[ch];
    if (ch === '\u0302') return;
    if (!a) { drawn += ch; return; }
    const cx = ctx.measureText(drawn.slice(0, -1)).width + ctx.measureText(drawn.slice(-1)).width / 2;
    const top = -size * 0.5;
    ctx.beginPath();
    ctx.moveTo(cx + size * a[0], top);
    ctx.lineTo(cx + size * a[1], top - size * 0.13);
    ctx.stroke();
  });
  return drawn;
}

// Handwriting, traced as well as filled so the thin pen font reads like real ink.
export function ink(ctx, text, x, y, size, color, angle = 0, font = HAND) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.font = `${size}px ${font}`;
  ctx.fillStyle = color;
  let out = text;
  if (font === HAND) {
    ctx.strokeStyle = color;
    ctx.lineWidth = size * 0.045;
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    out = accents(ctx, text, size);
    ctx.strokeText(out, 0, 0);
  }
  ctx.fillText(out, 0, 0);
  const w = ctx.measureText(out).width;
  ctx.restore();
  return w;
}

// Split text into lines no wider than maxW in the current font.
export function lines(ctx, text, maxW) {
  const out = [];
  let current = '';
  text.split(' ').forEach((word) => {
    const test = current ? `${current} ${word}` : word;
    if (ctx.measureText(test).width > maxW && current) {
      out.push(current);
      current = word;
    } else current = test;
  });
  if (current) out.push(current);
  return out;
}

// ---- collage pieces ---------------------------------------------------------------------------

function tornPath(ctx, w, h, rand, rough) {
  ctx.beginPath();
  ctx.moveTo(0, 0);
  for (let x = 0; x <= w; x += 12) ctx.lineTo(x, (rand() - 0.5) * rough);
  for (let y = 0; y <= h; y += 12) ctx.lineTo(w + (rand() - 0.5) * rough, y);
  for (let x = w; x >= 0; x -= 12) ctx.lineTo(x, h + (rand() - 0.5) * rough);
  for (let y = h; y >= 0; y -= 12) ctx.lineTo((rand() - 0.5) * rough, y);
  ctx.closePath();
}

// A torn piece of paper glued down at (x, y), turned by angle. ruled = blue notebook lines.
export function scrap(ctx, x, y, w, h, angle, fill, rand, { ruled = false, rough = 8 } = {}) {
  const shape = [];
  const r2 = () => { const v = rand(); shape.push(v); return v; };
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.shadowColor = 'rgba(40, 20, 20, 0.25)';
  ctx.shadowBlur = 12;
  ctx.shadowOffsetY = 5;
  tornPath(ctx, w, h, r2, rough);
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.shadowColor = 'transparent';
  let k = 0;
  tornPath(ctx, w, h, () => shape[k++], rough);
  ctx.clip();
  for (let i = 0; i < 700; i += 1) {
    ctx.fillStyle = `rgba(0, 0, 0, ${rand() * 0.05})`;
    ctx.fillRect(rand() * w, rand() * h, 2, 2);
  }
  if (ruled) {
    ctx.fillStyle = 'rgba(96, 150, 214, 0.35)';
    for (let yy = 40; yy < h; yy += 44) ctx.fillRect(0, yy, w, 2);
  }
  ctx.restore();
}

// A strip of washi tape.
export function washi(ctx, x, y, w, angle, color, rand) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(-w / 2, -18);
  for (let i = 0; i <= 8; i += 1) ctx.lineTo(-w / 2 + (w * i) / 8, -18 + (rand() - 0.5) * 3);
  for (let i = 0; i <= 5; i += 1) ctx.lineTo(w / 2 + (i % 2 ? 5 : -2), -18 + i * 7.2);
  for (let i = 8; i >= 0; i -= 1) ctx.lineTo(-w / 2 + (w * i) / 8, 18 + (rand() - 0.5) * 3);
  for (let i = 5; i >= 0; i -= 1) ctx.lineTo(-w / 2 + (i % 2 ? -5 : 2), -18 + i * 7.2);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

// A Polaroid: the photo (cropped to fill, or a cut-out on a coloured backdrop), a handwritten
// caption, and doodles drawn over the photo by draw(ctx, x, y, w, h).
export function polaroid(ctx, photo, x, y, w, angle, caption, { backdrop = null, crop = null, draw = null } = {}) {
  const ph = w * 0.82;
  const h = ph + w * 0.32;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.shadowColor = 'rgba(20, 10, 10, 0.35)';
  ctx.shadowBlur = 22;
  ctx.shadowOffsetY = 10;
  ctx.fillStyle = '#fbfaf7';
  ctx.fillRect(-w / 2, -h / 2, w, h);
  ctx.shadowColor = 'transparent';
  const px = -w / 2 + w * 0.06;
  const py = -h / 2 + w * 0.06;
  const pw = w * 0.88;
  ctx.save();
  ctx.beginPath();
  ctx.rect(px, py, pw, ph * 0.97);
  ctx.clip();
  if (backdrop) {
    ctx.fillStyle = backdrop;
    ctx.fillRect(px, py, pw, ph);
  }
  if (photo) {
    if (backdrop) {
      const s = Math.min((pw * 0.8) / photo.width, (ph * 0.85) / photo.height);
      ctx.drawImage(photo, px + (pw - photo.width * s) / 2, py + (ph - photo.height * s) / 2, photo.width * s, photo.height * s);
    } else {
      const [cx, cy, cw, chh] = crop || [0, 0, 1, 1];
      const sx = photo.width * cx;
      const sy = photo.height * cy;
      const sw = photo.width * cw;
      const sh = photo.height * chh;
      const s = Math.max(pw / sw, ph / sh);
      ctx.drawImage(photo, sx, sy, sw, sh, px + (pw - sw * s) / 2, py + (ph - sh * s) / 2, sw * s, sh * s);
    }
  }
  ctx.fillStyle = 'rgba(255, 200, 150, 0.08)';
  ctx.fillRect(px, py, pw, ph);
  if (draw) draw(ctx, px, py, pw, ph);
  ctx.restore();
  ink(ctx, caption, -w / 2 + w * 0.1, h / 2 - w * 0.1, w * 0.11, INKS.pen, -0.01);
  ctx.restore();
}

// A label-maker strip: white embossed capitals on black tape.
export function dymo(ctx, text, x, y, angle) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.font = `32px ${STAMP}`;
  ctx.letterSpacing = '6px';
  const w = ctx.measureText(text).width + 40;
  ctx.shadowColor = 'rgba(0, 0, 0, 0.35)';
  ctx.shadowBlur = 6;
  ctx.shadowOffsetY = 3;
  ctx.fillStyle = '#1d1d1f';
  ctx.beginPath();
  ctx.roundRect(0, -30, w, 52, 6);
  ctx.fill();
  ctx.shadowColor = 'transparent';
  ctx.fillStyle = 'rgba(255, 255, 255, 0.08)';
  ctx.fillRect(0, -30, w, 14);
  ctx.fillStyle = '#f4f4f0';
  ctx.fillText(text, 20, 8);
  ctx.restore();
  return w;
}

// A rubber stamp pressed a little unevenly: the ink is missing in specks.
export function stamp(ctx, text, x, y, angle, color, rand) {
  const c = document.createElement('canvas');
  c.width = 560;
  c.height = 200;
  const s = c.getContext('2d');
  s.strokeStyle = color;
  s.fillStyle = color;
  s.lineWidth = 8;
  s.beginPath();
  s.roundRect(14, 14, 532, 172, 18);
  s.stroke();
  s.lineWidth = 3;
  s.beginPath();
  s.roundRect(28, 28, 504, 144, 12);
  s.stroke();
  s.font = `100px ${STAMP}`;
  s.textAlign = 'center';
  s.letterSpacing = '6px';
  s.fillText(text, 280, 140, 470);
  s.globalCompositeOperation = 'destination-out';
  for (let i = 0; i < 2200; i += 1) {
    s.globalAlpha = rand();
    s.fillRect(rand() * 560, rand() * 200, 1 + rand() * 4, 1 + rand() * 3);
  }
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.globalAlpha = 0.82;
  ctx.globalCompositeOperation = 'multiply';
  ctx.drawImage(c, -140, -50, 280, 100);
  ctx.restore();
}

// A coffee stain on the page.
export function coffeeStain(ctx, cx, cy, r) {
  ctx.save();
  ctx.strokeStyle = 'rgba(120, 78, 40, 0.18)';
  for (let i = 0; i < 3; i += 1) {
    ctx.lineWidth = 6 - i * 2;
    ctx.beginPath();
    ctx.arc(cx + i * 2, cy - i, r - i * 3, 0.3, 6.1);
    ctx.stroke();
  }
  ctx.restore();
}
