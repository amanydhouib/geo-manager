// The right-hand page of each spread as a collage: the evidence for the step on torn strips,
// receipts and sticky notes, plus a cut-out object turned into a character with drawn eyes and a
// speech bubble. Called from diaryPages.js with the page's seeded random and its ruled-line helper.
import { stick, gem, spill, photoImage, tagImage } from './diaryArt';
import {
  HAND, TYPE, INKS, PAPERS, ink, lines, scrap, washi, crayon, scribbleRing, starDoodle, heartDoodle,
  arrow, tally, eyes, wobble, seg, coffeeStain,
} from './diaryCollage';

const LEFT = 140;

// A cut-out object with drawn eyes, little arms and a speech bubble.
function character(ctx, ch, x, y, h, rand) {
  const img = ch && photoImage(ch.cutout);
  if (!img) return;
  const w = (img.width / img.height) * h;
  stick(ctx, img, x, y, h, -0.06);
  wobble(ctx, [[x - w / 2 + 6, y + 10], [x - w / 2 - 36, y + 50], [x - w / 2 - 20, y + 84]], rand, INKS.pen, 4, 2);
  wobble(ctx, [[x + w / 2 - 6, y + 4], [x + w / 2 + 34, y + 40], [x + w / 2 + 20, y + 78]], rand, INKS.pen, 4, 2);
  eyes(ctx, x - 6, y - h * 0.22, 46, 13, INKS.pen);
  if (ch.says) {
    ctx.font = `46px ${HAND}`;
    const tw = ctx.measureText(ch.says).width;
    const bx = Math.min(x + 40, 860 - tw / 2 - 30);
    const by = y - h / 2 - 70;
    scribbleRing(ctx, bx, by, tw / 2 + 34, 42, rand, INKS.pen);
    wobble(ctx, [[bx - 20, by + 40], [bx - 40, by + 78], [bx + 6, by + 42]], rand, INKS.pen, 3, 2);
    ink(ctx, ch.says, bx - tw / 2, by + 14, 46, INKS.pen);
  }
}

// A typed slip: torn receipt paper with typewriter lines; mark(line) lines get a crayon swipe.
function receipt(ctx, items, x, y, w, angle, rand, mark = () => false) {
  ctx.font = `32px ${TYPE}`;
  const rows = items.map((l) => lines(ctx, l, w - 70));
  const h = 70 + rows.reduce((n, r) => n + r.length * 42 + 30, 0);
  scrap(ctx, x, y, w, h, angle, PAPERS.receipt, rand, { rough: 4 });
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  let yy = 70;
  rows.forEach((r, i) => {
    if (mark(items[i])) crayon(ctx, [[30, yy - 10], [40 + ctx.measureText(r[0]).width, yy - 12]], rand, 'rgba(255, 216, 77, 0.95)', 26);
    ctx.font = `32px ${TYPE}`;
    ctx.fillStyle = '#0f1014';
    r.forEach((l) => { ctx.strokeStyle = '#0f1014'; ctx.lineWidth = 0.8; ctx.strokeText(l, 35, yy); ctx.fillText(l, 35, yy); yy += 42; });
    yy += 30;
  });
  ctx.restore();
  return y + h;
}

// The right-hand page for each step: ask (questions), read (an answer), brief (the memo),
// act (the tasks), track (the chart).
function questions(ctx, w, e, rand) {
  const [q1, q2, q3, q4] = e.items;
  scrap(ctx, LEFT - 20, 230, 640, 110, -0.03, PAPERS.white, rand, { ruled: true });
  washi(ctx, LEFT, 236, 90, -0.6, 'rgba(247, 168, 216, 0.8)', rand);
  ink(ctx, `“${q1}”`, LEFT + 10, 300, 50, INKS.pen, -0.03);
  starDoodle(ctx, w - 120, 250, 26, rand, INKS.pink);
  if (q2) receipt(ctx, [q2], LEFT + 30, 380, 500, 0.025, rand);
  if (q3) {
    ctx.font = `54px ${HAND}`;
    const l3 = lines(ctx, `“${q3}”`, 370);
    scrap(ctx, LEFT - 10, 530, 420, 60 + l3.length * 56, -0.05, PAPERS.pink, rand, { rough: 4 });
    l3.forEach((l, i) => ink(ctx, l, LEFT + 20 + i * 4, 595 + i * 56, 54, INKS.pen, -0.05));
  }
  character(ctx, e.character, w - 190, 660, 180, rand);
  if (q4) {
    ctx.font = `60px ${HAND}`;
    lines(ctx, `“${q4}”`, 640).forEach((l, i) => ink(ctx, l, LEFT, 830 + i * 64, 60, INKS.pen));
    crayon(ctx, [[LEFT, 910], [LEFT + 360, 916]], rand, 'rgba(255, 216, 77, 0.9)', 20);
  }
  ink(ctx, 'x 6 engines, 6 times each', LEFT, 1010, 64, INKS.pink, -0.02);
  for (let k = 0; k < 6; k += 1) gem(ctx, 'pearl', LEFT + 30 + k * 62, 1070, 44, rand);
  tally(ctx, LEFT + 440, 1040, rand, INKS.pen);
  coffeeStain(ctx, w - 160, 1120, 90);
  gem(ctx, 'flower', w - 120, 1120, 100, rand);
}

function answer(ctx, w, e, rand) {
  const bottom = receipt(ctx, e.lines, LEFT - 10, 240, 600, -0.025, rand, (l) => l.includes('SMU'));
  washi(ctx, LEFT + 290, 238, 160, 0.05, 'rgba(155, 231, 196, 0.85)', rand);
  ink(ctx, 'that’s us!!', LEFT + 330, bottom + 110, 76, INKS.pink, -0.05);
  arrow(ctx, LEFT + 380, bottom + 50, LEFT + 260, 380, rand, INKS.pink, -0.25);
  heartDoodle(ctx, LEFT + 640, bottom + 80, 2, rand, INKS.pink, 4);
  ink(ctx, e.tally, LEFT, bottom + 220, 60, INKS.pen);
  tally(ctx, LEFT + 10, bottom + 260, rand, INKS.pen);
  tally(ctx, LEFT + 160, bottom + 260, rand, INKS.pen);
  character(ctx, e.character, w - 200, 1100, 180, rand);
  spill(ctx, LEFT + 380, 1180, 60, rand, 6);
}

function memo(ctx, w, e, rand) {
  const bottom = receipt(ctx, e.lines, LEFT - 10, 240, 620, 0.02, rand, (l) => l === e.lines[0]);
  washi(ctx, LEFT + 300, 238, 170, -0.04, 'rgba(247, 168, 216, 0.8)', rand);
  starDoodle(ctx, w - 90, 260, 30, rand, INKS.purple);
  ink(ctx, 'read it Monday,', LEFT, bottom + 110, 66, INKS.pink, -0.03);
  ink(ctx, 'with coffee', LEFT + 30, bottom + 180, 66, INKS.pink, -0.03);
  coffeeStain(ctx, LEFT + 420, bottom + 150, 80);
  heartDoodle(ctx, LEFT + 360, bottom + 175, 1.6, rand, INKS.purple, 3);
  character(ctx, e.character, w - 210, 1010, 200, rand);
  gem(ctx, 'star', LEFT + 60, 1120, 64, rand);
  spill(ctx, LEFT + 220, 1150, 60, rand, 6);
}

function tasks(ctx, w, e, rand) {
  e.items.forEach((t, i) => {
    const y = 250 + i * 170;
    scrap(ctx, LEFT - 20, y, 600, 130, (i % 2 ? 0.02 : -0.02), PAPERS.white, rand, { ruled: true });
    wobble(ctx, [[LEFT + 10, y + 30], [LEFT + 54, y + 28], [LEFT + 56, y + 72], [LEFT + 12, y + 74], [LEFT + 10, y + 30]], rand, INKS.pen, 4, 2);
    const tw = ink(ctx, t.label, LEFT + 80, y + 72, 60, INKS.pen);
    if (t.done) {
      crayon(ctx, [[LEFT + 14, y + 50], [LEFT + 30, y + 70], [LEFT + 70, y + 14]], rand, INKS.pink, 10);
      wobble(ctx, seg(LEFT + 76, y + 52, LEFT + 90 + tw, y + 48, 8), rand, INKS.pink, 4, 2);
    }
    ink(ctx, `→ ${t.owner}`, LEFT + 90, y + 116, 44, INKS.grey);
  });
  stick(ctx, tagImage(), w - 130, 330, 190, 0.18);
  const done = e.items.filter((t) => t.done).length;
  const y = 250 + e.items.length * 170 + 40;
  const dw = ink(ctx, `${done} down, ${e.items.length - done} to go`, LEFT, y, 70, INKS.pink, -0.02);
  scribbleRing(ctx, LEFT + dw / 2, y - 22, dw / 2 + 30, 46, rand, INKS.purple);
  ink(ctx, 'due Friday!', LEFT + 20, y + 110, 64, INKS.purple, -0.04);
  character(ctx, e.character, w - 190, y + 140, 200, rand);
  spill(ctx, LEFT + 120, y + 200, 60, rand, 5);
}

function chart(ctx, w, e, rand) {
  // Graph paper glued on, the line in crayon, the points as pearls.
  const gx = LEFT - 20;
  const gy = 230;
  const gw = 640;
  const gh = 520;
  scrap(ctx, gx, gy, gw, gh, -0.02, PAPERS.white, rand, { rough: 5 });
  ctx.save();
  ctx.translate(gx, gy);
  ctx.rotate(-0.02);
  ctx.fillStyle = 'rgba(80, 170, 140, 0.22)';
  for (let x = 20; x < gw; x += 32) ctx.fillRect(x, 0, 1.5, gh);
  for (let y = 20; y < gh; y += 32) ctx.fillRect(0, y, gw, 1.5);
  ctx.restore();
  washi(ctx, gx + 40, gy + 6, 110, -0.5, 'rgba(255, 216, 77, 0.85)', rand);
  const left = gx + 60;
  const bottom = gy + gh - 70;
  const cw = gw - 120;
  const ch = gh - 160;
  const min = Math.min(...e.points) - 4;
  const max = Math.max(...e.points) + 4;
  wobble(ctx, seg(left, bottom - ch, left, bottom, 10), rand, INKS.pen, 4, 2);
  wobble(ctx, seg(left, bottom, left + cw, bottom, 14), rand, INKS.pen, 4, 2);
  const pts = e.points.map((v, i) => [left + (i / (e.points.length - 1)) * cw, bottom - ((v - min) / (max - min)) * ch]);
  crayon(ctx, pts, rand, INKS.purple, 10);
  pts.slice(0, -1).forEach(([x, y]) => gem(ctx, 'pearl', x, y, 36, rand));
  const [lx, ly] = pts[pts.length - 1];
  gem(ctx, 'star', lx, ly - 6, 70, rand);
  ink(ctx, 'weeks →', left + cw - 140, bottom + 50, 44, INKS.grey);
  const sw = ink(ctx, `${e.stamp}!`, LEFT, 900, 120, INKS.pink, -0.06);
  scribbleRing(ctx, LEFT + sw / 2, 860, sw / 2 + 40, 74, rand, INKS.purple, 4);
  character(ctx, e.character, w - 190, 1040, 200, rand);
  spill(ctx, LEFT + 120, 1120, 70, rand, 7);
}

const KINDS = { questions, answer, memo, tasks, chart };

// Draws the right-hand page for one step, chosen by evidence.kind.
export function drawEvidence(ctx, w, h, evidence, rand) {
  const draw = KINDS[evidence.kind];
  if (draw) draw(ctx, w, evidence, rand);
}
